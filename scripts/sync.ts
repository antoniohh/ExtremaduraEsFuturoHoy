import { createHash } from "node:crypto";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { load } from "cheerio";
import { XMLParser } from "fast-xml-parser";
import sharp from "sharp";
import type { Article, SyncStatus, YouTubeVideo } from "../src/lib/schema";

/**
 * Sistema de captura. Dos fuentes, un solo comando:
 *
 *   1. HOY: la temática del proyecto y todas las páginas del autor.
 *      Se capturan solo las piezas nuevas; las ya guardadas no se tocan.
 *   2. YouTube: el RSS oficial del canal. Se capturan solo los vídeos nuevos.
 *
 * Los JSON nunca pierden registros: si una fuente falla, se conserva lo que hay
 * y se avisa. `npm run sync` escribe `noticias-hoy.json`, `videos.json` y
 * `sync-status.json`, y descarga las imágenes nuevas a `public/media/`.
 */

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "data");
const MEDIA_DIR = path.join(ROOT, "public", "media");

const TEMATICA_URL =
  "https://www.hoy.es/tematicas/extremadura-es-futuro-hoy.html";
const AUTHOR_BASE = "https://www.hoy.es/autor/daniel-vaquerizo-7580";
const YOUTUBE_RSS =
  "https://www.youtube.com/feeds/videos.xml?channel_id=UC1I4SH_7zLg7ILl7Ens1rsA";

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "es-ES,es;q=0.9",
};

const PROJECT_TAG = "Extremadura Es Futuro HOY";
const avisos: string[] = [];
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(path.join(DATA_DIR, file), "utf8")) as T;
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await writeFile(
    path.join(DATA_DIR, file),
    `${JSON.stringify(value, null, 2)}\n`,
    "utf8",
  );
}

async function fetchText(url: string, attempt = 1): Promise<string> {
  try {
    const response = await fetch(url, { headers: HEADERS, redirect: "follow" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.text();
  } catch (error) {
    if (attempt < 3) {
      await sleep(1200 * attempt);
      return fetchText(url, attempt + 1);
    }
    throw error;
  }
}

function clean(value: unknown): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .replace(/^["“]|["”]$/g, "")
    .trim();
}

function slugFromUrl(url: string): string {
  const basename =
    new URL(url).pathname.split("/").filter(Boolean).pop() ?? "articulo";
  return basename
    .replace(/\.html$/i, "")
    .replace(/[^a-z0-9-]/gi, "-")
    .toLowerCase()
    .slice(0, 90);
}

function jsonLdBlocks(html: string): any[] {
  const $ = load(html);
  const blocks: any[] = [];
  $('script[type="application/ld+json"]').each((_, element) => {
    try {
      const parsed = JSON.parse($(element).text());
      for (const value of Array.isArray(parsed) ? parsed : [parsed]) {
        if (value?.["@graph"]) blocks.push(...value["@graph"]);
        else if (value) blocks.push(value);
      }
    } catch {
      // HOY mezcla bloques de tracking que no son JSON válido.
    }
  });
  return blocks;
}

function itemListUrls(html: string): string[] {
  const urls = new Set<string>();
  for (const block of jsonLdBlocks(html)) {
    if (block?.["@type"] !== "CollectionPage") continue;
    const list = block.mainEntity;
    if (list?.["@type"] !== "ItemList") continue;
    for (const item of list.itemListElement ?? []) {
      if (typeof item?.url === "string") urls.add(item.url.split("#")[0]);
    }
  }
  if (urls.size === 0) {
    const $ = load(html);
    $("article a[href]").each((_, element) => {
      const href = $(element).attr("href");
      if (href?.startsWith("https://www.hoy.es/")) urls.add(href.split("#")[0]);
    });
  }
  return [...urls];
}

function isOffProject(article: any): boolean {
  return (
    String(article.section ?? "").toLowerCase().includes("lideresenextremadura") ||
    String(article.title ?? "").toLowerCase() === "hoy cambia de piel"
  );
}

function extractArticle(html: string, url: string): Article | null {
  const news = jsonLdBlocks(html).find((block) =>
    ["NewsArticle", "ReportageNewsArticle", "Article", "BlogPosting"].includes(
      block?.["@type"],
    ),
  );
  if (!news) return null;

  const title = clean(news.headline ?? news.name ?? "");
  if (!title) return null;

  const excerpt = clean(news.description ?? "");
  const tags = Array.isArray(news.keywords)
    ? news.keywords.map((tag: unknown) => clean(tag)).filter(Boolean)
    : [];
  const image = Array.isArray(news.image) ? news.image[0] : news.image;
  const imageUrl =
    typeof image === "string"
      ? image
      : String(image?.url ?? image?.["@id"] ?? "");
  const author = (Array.isArray(news.author) ? news.author[0] : news.author) ?? {};

  // Los encuentros y foros los firman Alba, Isabel o Javier;
  // las entrevistas, Daniel Vaquerizo. La firma es la señal más fiable.
  const FIRMA_ENCUENTROS = ["alba", "isabel", "javier"];
  const firma = String(author.name ?? "")
    .split(" ")[0]
    ?.toLowerCase();

  const urlValue = url.toLowerCase();
  const titleValue = title.toLowerCase();
  const kind =
    urlValue.includes("encuentro") ||
    urlValue.includes("foro") ||
    urlValue.endsWith("-ga.html") ||
    titleValue.includes("así fue el encuentro") ||
    titleValue.includes("charla-coloquio") ||
    titleValue.includes("foro") ||
    (firma ? FIRMA_ENCUENTROS.includes(firma) : false)
      ? "encuentro"
      : "entrevista";

  const id = slugFromUrl(url);
  return {
    id,
    source: "hoy",
    sourceId: id,
    sourceUrl: url,
    href: url,
    title,
    excerpt,
    contentHtml: "",
    image: imageUrl,
    imageWidth: Number(image?.width ?? 1200) || 1200,
    imageHeight: Number(image?.height ?? 840) || 840,
    authorName: clean(author.name ?? "Redacción") || "Redacción",
    authorUrl: String(author.url ?? ""),
    section: clean(news.articleSection ?? ""),
    categories: [],
    publishedAt: String(news.datePublished ?? new Date().toISOString()),
    modifiedAt: String(news.dateModified ?? ""),
    kind,
    tags,
    featured: false,
    fetchedAt: new Date().toISOString(),
    provenance: {
      source: "hoy",
      sourceId: id,
      sourceUrl: url,
      capturedAt: new Date().toISOString(),
      method: "html-jsonld",
      rawRef: "",
      contentHash: "",
    },
    media: [],
  };
}

async function downloadImage(
  url: string,
  target: string,
  maxWidth: number,
): Promise<{ path: string; bytes: number; sha256: string } | null> {
  try {
    const existing = await readFile(target);
    return {
      path: target,
      bytes: existing.byteLength,
      sha256: createHash("sha256").update(existing).digest("hex"),
    };
  } catch {
    // Se descarga a continuación.
  }

  try {
    const response = await fetch(url, { headers: HEADERS });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    await sharp(buffer)
      .rotate()
      .resize({ width: maxWidth, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(target);
    return {
      path: target,
      bytes: buffer.byteLength,
      sha256: createHash("sha256").update(buffer).digest("hex"),
    };
  } catch (error) {
    avisos.push(
      `imagen ${url}: ${error instanceof Error ? error.message : error}`,
    );
    return null;
  }
}

async function syncHoy(): Promise<{ total: number; nuevas: number }> {
  const existing = await readJson<Article[]>("noticias-hoy.json").catch(
    () => [] as Article[],
  );
  const known = new Set(existing.map((article) => article.sourceUrl));

  let tematicaHtml = "";
  try {
    tematicaHtml = await fetchText(TEMATICA_URL);
  } catch (error) {
    avisos.push(
      `HOY temática no accesible: ${
        error instanceof Error ? error.message : error
      }. Se conservan las ${existing.length} piezas guardadas.`,
    );
    return { total: existing.length, nuevas: 0 };
  }

  const urls = new Set(itemListUrls(tematicaHtml));
  for (let page = 0; page <= 10; page++) {
    const url =
      page === 0 ? `${AUTHOR_BASE}.html` : `${AUTHOR_BASE}/pagina-${page}.html`;
    try {
      const html = await fetchText(url);
      const batch = itemListUrls(html);
      if (batch.length === 0) break;
      batch.forEach((item) => urls.add(item));
      await sleep(600);
    } catch {
      break;
    }
  }

  const nuevas: Article[] = [];
  for (const url of urls) {
    if (known.has(url)) continue;

    try {
      const html = await fetchText(url);
      const article = extractArticle(html, url);
      if (!article) continue;
      if (isOffProject(article)) continue;
      if (
        !article.tags.includes(PROJECT_TAG) &&
        !article.title.toLowerCase().includes("extremadura es futuro") &&
        !article.excerpt.toLowerCase().includes("extremadura es futuro")
      ) {
        // La temática y la firma del autor delimitan el proyecto; si una pieza
        // nueva no menciona el proyecto, se descarta.
        if (!urls.has(url)) continue;
      }

      const file = path.join(MEDIA_DIR, "articles", `${article.id}.webp`);
      await mkdir(path.dirname(file), { recursive: true });
      const sourceImageUrl = article.image;
      const saved = sourceImageUrl
        ? await downloadImage(sourceImageUrl, file, 1200)
        : null;

      if (saved) {
        for (const width of [480, 800]) {
          const variant = path.join(
            MEDIA_DIR,
            "articles",
            `${article.id}-${width}.webp`,
          );
          const variantExists = await access(variant)
            .then(() => true)
            .catch(() => false);
          if (!variantExists) {
            await sharp(file)
              .resize({ width, withoutEnlargement: true })
              .webp({ quality: 76 })
              .toFile(variant)
              .catch(() => {});
          }
        }
        const localPath = `/media/articles/${article.id}.webp`;
        article.image = localPath;
        article.media = [
          {
            sourceUrl: sourceImageUrl,
            localPath,
            sha256: saved.sha256,
            bytes: saved.bytes,
            license: "",
          },
        ];
      }

      nuevas.push(article);
      known.add(url);
      console.log(`  HOY + ${article.title.slice(0, 70)}`);
      await sleep(900);
    } catch (error) {
      avisos.push(
        `${url}: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  const all = [...existing, ...nuevas].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  await writeJson("noticias-hoy.json", all);
  return { total: all.length, nuevas: nuevas.length };
}

type FeedLink = {
  "@_rel"?: string;
  "@_href"?: string;
  rel?: string;
  href?: string;
};

type FeedThumbnail = {
  "@_url"?: string;
  url?: string;
};

type FeedEntry = {
  "yt:videoId"?: string;
  "videoId"?: string;
  title?: string;
  link?: FeedLink | FeedLink[] | string;
  published?: string;
  "media:group"?: {
    "media:description"?: string;
    "media:thumbnail"?: FeedThumbnail | FeedThumbnail[];
  };
};

async function syncVideos(): Promise<{ total: number; nuevas: number }> {
  const existing = await readJson<YouTubeVideo[]>("videos.json").catch(
    () => [] as YouTubeVideo[],
  );
  const known = new Set(existing.map((video) => video.id));

  let xml = "";
  try {
    xml = await fetchText(YOUTUBE_RSS);
  } catch (error) {
    avisos.push(
      `YouTube RSS no accesible: ${
        error instanceof Error ? error.message : error
      }. Se conservan los ${existing.length} vídeos guardados.`,
    );
    return { total: existing.length, nuevas: 0 };
  }

  const parser = new XMLParser({ ignoreAttributes: false });
  const feed = parser.parse(xml)?.feed ?? {};
  const entries: FeedEntry[] = Array.isArray(feed.entry)
    ? feed.entry
    : feed.entry
      ? [feed.entry]
      : [];

  const nuevas: YouTubeVideo[] = [];
  for (const entry of entries) {
    const id = String(entry["yt:videoId"] ?? entry["videoId"] ?? "");
    if (!id || known.has(id)) continue;

    const links = Array.isArray(entry.link)
      ? entry.link
      : entry.link
        ? [entry.link]
        : [];
    const alternateLink =
      links.find(
        (item) =>
          typeof item !== "string" && (item["@_rel"] ?? item.rel) === "alternate",
      ) ?? links[0];
    const url =
      typeof alternateLink === "string"
        ? alternateLink
        : String(
            alternateLink?.["@_href"] ??
              alternateLink?.href ??
              `https://www.youtube.com/watch?v=${id}`,
          );
    const title = clean(entry.title ?? "");
    if (!title) continue;

    const rawThumbnail = entry["media:group"]?.["media:thumbnail"];
    const firstThumbnail = Array.isArray(rawThumbnail)
      ? rawThumbnail[0]
      : rawThumbnail;
    const thumbnailUrl =
      firstThumbnail?.["@_url"] ??
      firstThumbnail?.url ??
      `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    const file = path.join(MEDIA_DIR, "youtube", `${id}.webp`);
    await mkdir(path.dirname(file), { recursive: true });
    const saved = await downloadImage(thumbnailUrl, file, 1280);

    const video: YouTubeVideo = {
      id,
      title,
      url,
      thumbnail: saved ? `/media/youtube/${id}.webp` : thumbnailUrl,
      publishedAt: String(entry.published ?? new Date().toISOString()),
      author: "Extremadura Es Futuro HOY",
      description: clean(entry["media:group"]?.["media:description"] ?? ""),
      duration: "",
      provenance: {
        source: "youtube",
        sourceId: id,
        sourceUrl: url,
        capturedAt: new Date().toISOString(),
        method: "rss",
        rawRef: YOUTUBE_RSS,
        contentHash: "",
      },
      media: saved
        ? [
            {
              sourceUrl: thumbnailUrl,
              localPath: `/media/youtube/${id}.webp`,
              sha256: saved.sha256,
              bytes: saved.bytes,
              license: "",
            },
          ]
        : [],
    };

    nuevas.push(video);
    known.add(id);
    console.log(`  Vídeo + ${title.slice(0, 70)}`);
  }

  const all = [...nuevas, ...existing].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
  await writeJson("videos.json", all);
  return { total: all.length, nuevas: nuevas.length };
}

async function main() {
  console.log("Sincronizando HOY…");
  const hoy = await syncHoy();
  console.log(
    `HOY: ${hoy.total} piezas (${hoy.nuevas} nuevas). Sincronizando vídeos…`,
  );
  const videos = await syncVideos();
  console.log(`Vídeos: ${videos.total} (${videos.nuevas} nuevos).`);

  const status: SyncStatus = {
    generatedAt: new Date().toISOString(),
    sources: {
      hoy: { url: TEMATICA_URL, count: hoy.total },
      youtube: { url: YOUTUBE_RSS, count: videos.total },
    },
    total: hoy.total,
    errors: avisos,
  };
  await writeJson("sync-status.json", status);

  if (avisos.length > 0) {
    console.warn(`Avisos (${avisos.length}):`);
    for (const aviso of avisos) console.warn(`  - ${aviso}`);
  }
  console.log("Listo.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
