import hoyJson from "../data/noticias-hoy.json";
import edicionesJson from "../data/ediciones.json";
import videosJson from "../data/videos.json";
import encuentrosJson from "../data/encuentros.json";
import syncStatusJson from "../data/sync-status.json";
import {
  ArticleSchema,
  EncuentroSchema,
  SyncStatusSchema,
  YouTubeVideoSchema,
  type Article,
  type Encuentro,
  type YouTubeVideo,
} from "./schema";

const byPublishedAt = (a: Article, b: Article) =>
  new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();

/** Piezas de HOY: se actualizan solas con `npm run sync`. */
export const noticias: Article[] = ArticleSchema.array()
  .parse(hoyJson)
  .sort(byPublishedAt);

/** Archivo del WordPress 2021-2025: congelado. */
export const ediciones: Article[] = ArticleSchema.array()
  .parse(edicionesJson)
  .sort(byPublishedAt);

export const articles: Article[] = [...noticias, ...ediciones].sort(
  byPublishedAt,
);

/** Vídeos del canal: se actualizan solas desde el RSS. */
export const videos: YouTubeVideo[] = YouTubeVideoSchema.array()
  .parse(videosJson)
  .sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );

/** Catálogo de encuentros: eventos, ediciones con vídeo y crónicas. */
export const encuentros: Encuentro[] = EncuentroSchema.array()
  .parse(encuentrosJson)
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export const events: Encuentro[] = encuentros.filter(
  (item) => item.tipo === "evento",
);
export const catalogEditions = encuentros.filter(
  (item) => item.tipo === "edicion",
);
export const chronicles = encuentros.filter(
  (item) => item.tipo === "cronica",
);

export const syncStatus = SyncStatusSchema.parse(syncStatusJson);

export const interviews = articles.filter(
  (article) => article.kind === "entrevista",
);
export const encounters = articles.filter(
  (article) => article.kind === "encuentro",
);

/** Encuentros publicados en HOY: los que hace crecer el sync diario. */
export const hoyEncounters = noticias.filter(
  (article) => article.kind === "encuentro",
);

export const leadArticle = articles[0];
export const latestArticles = articles.slice(1, 8);

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((article) => article.id === slug);
}

export function getEventBySlug(slug: string): Encuentro | undefined {
  return events.find((event) => event.slug === slug);
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

/**
 * Encuentra la crónica de un encuentro sin que nadie la enlace a mano.
 *
 * HOY titula las crónicas como entrevistas del protagonista, así que se buscan
 * TODAS las piezas publicadas alrededor del evento (3 días antes, 30 después)
 * y puntúa lo que mencionen: el ponente pesa más que nada, luego la ciudad y
 * luego el nombre del encuentro. `articleSlug` sigue siendo el atajo manual.
 */
export function findEventArticle(event: Encuentro): Article | undefined {
  if (event.articleSlug) {
    const direct = articles.find((article) => article.id === event.articleSlug);
    if (direct) return direct;
  }

  const eventDate = new Date(event.date).getTime();
  const from = eventDate - 3 * 86400000;
  const to = eventDate + 30 * 86400000;

  const speakers = [...event.speakers, event.speaker]
    .filter((speaker) => speaker && speaker.length > 3)
    .map(normalizeText);
  const city = event.city ? normalizeText(event.city) : "";
  const titlePart = normalizeText(event.title.split(":")[0]);

  let best: { article: Article; score: number } | undefined;

  for (const article of articles) {
    const time = new Date(article.publishedAt).getTime();
    if (time < from || time > to) continue;

    const title = normalizeText(article.title);
    const speakerHits = speakers.filter((speaker) =>
      title.includes(speaker),
    ).length;
    const titleHit = titlePart.length > 3 && title.includes(titlePart);

    // La ciudad sola no basta: "Badajoz" aparece en muchas noticias.
    // Como mínimo, la pieza debe mencionar al ponente o al encuentro.
    if (speakerHits === 0 && !titleHit) continue;

    const score =
      speakerHits * 3 +
      (titleHit ? 1 : 0) +
      (city && title.includes(city) ? 2 : 0) +
      (time >= eventDate ? 1 : 0);
    if (!best || score > best.score) best = { article, score };
  }

  return best?.article;
}

export function getRelatedArticles(event: Encuentro): Article[] {
  const cronica = findEventArticle(event);
  if (cronica) return [cronica];

  const related = articles.filter(
    (article) =>
      article.kind === "encuentro" &&
      (article.id.includes(event.slug.split("-")[0]) ||
        article.title
          .toLowerCase()
          .includes(event.title.split(":")[0].toLowerCase())),
  );

  return related.length > 0 ? related : encounters.slice(0, 2);
}
