import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import {
  ArticleSchema,
  EncuentroSchema,
  SyncStatusSchema,
  YouTubeVideoSchema,
} from "../src/lib/schema";

/**
 * Comprobación de la fuente de verdad: esquemas Zod, sin duplicados,
 * imágenes en disco y mínimos por conjunto. Si algo falla, no se publica.
 */

const DATA_DIR = path.join(process.cwd(), "src", "data");
const PUBLIC_DIR = path.join(process.cwd(), "public");

const MINIMOS: Record<string, number> = {
  "noticias-hoy.json": 38,
  "ediciones.json": 183,
  "videos.json": 133,
  "encuentros.json": 99,
};

const problemas: string[] = [];

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(
    await readFile(path.join(DATA_DIR, file), "utf8"),
  ) as T;
}

async function exists(relative: string): Promise<boolean> {
  if (relative.startsWith("http")) return true;
  try {
    await stat(path.join(PUBLIC_DIR, relative.replace(/^\//, "")));
    return true;
  } catch {
    return false;
  }
}

function checkUnicos(label: string, items: any[], key: string): void {
  const vistos = new Set<string>();
  for (const item of items) {
    const value = String(item[key] ?? "");
    if (!value) {
      problemas.push(`${label}: ${key} vacío`);
      continue;
    }
    if (vistos.has(value)) problemas.push(`${label}: ${key} duplicado (${value})`);
    vistos.add(value);
  }
}

async function main() {
  const noticias = ArticleSchema.array().parse(
    await readJson("noticias-hoy.json"),
  );
  const ediciones = ArticleSchema.array().parse(
    await readJson("ediciones.json"),
  );
  const videos = YouTubeVideoSchema.array().parse(await readJson("videos.json"));
  const encuentros = EncuentroSchema.array().parse(
    await readJson("encuentros.json"),
  );
  SyncStatusSchema.parse(await readJson("sync-status.json"));

  const datasets: Array<[string, any[]]> = [
    ["noticias-hoy.json", noticias],
    ["ediciones.json", ediciones],
    ["videos.json", videos],
    ["encuentros.json", encuentros],
  ];

  for (const [file, items] of datasets) {
    if (items.length < MINIMOS[file]) {
      problemas.push(
        `${file}: ${items.length} registros, mínimo ${MINIMOS[file]}`,
      );
    }
  }

  checkUnicos("HOY", noticias, "sourceUrl");
  checkUnicos("Ediciones", ediciones, "id");
  checkUnicos("Vídeos", videos, "id");
  checkUnicos("Encuentros", encuentros, "id");

  for (const article of [...noticias, ...ediciones]) {
    if (!(await exists(article.image))) {
      problemas.push(`Pieza ${article.id}: falta ${article.image}`);
    }
  }
  for (const video of videos) {
    if (!(await exists(video.thumbnail))) {
      problemas.push(`Vídeo ${video.id}: falta ${video.thumbnail}`);
    }
  }
  for (const encuentro of encuentros) {
    if (!(await exists(encuentro.image))) {
      problemas.push(`Encuentro ${encuentro.id}: falta ${encuentro.image}`);
    }
  }

  const articles = [...noticias, ...ediciones];
  const entrevistas = articles.filter((item) => item.kind === "entrevista");
  const encuentrosPiezas = articles.filter(
    (item) => item.kind === "encuentro",
  );

  console.log(
    `Datos válidos: ${articles.length} piezas = ${entrevistas.length} entrevistas + ${encuentrosPiezas.length} encuentros · ${videos.length} vídeos · ${encuentros.length} registros de encuentro.`,
  );

  if (problemas.length > 0) {
    console.error(`\nIncidencias (${problemas.length}):`);
    for (const problema of problemas) console.error(`  - ${problema}`);
    process.exit(1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
