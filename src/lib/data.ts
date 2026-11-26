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

export const events = encuentros.filter((item) => item.tipo === "evento");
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
export const latestArticles = articles.slice(1, 6);

export const upcomingEvent = events.find(
  (event) => event.status === "upcoming",
);
export const pastEvents = events
  .filter((event) => event.status === "past")
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((article) => article.id === slug);
}

export function getEventBySlug(slug: string): Encuentro | undefined {
  return events.find((event) => event.slug === slug);
}

export function getRelatedArticles(event: Encuentro): Article[] {
  if (event.articleSlug) {
    const direct = articles.find((article) => article.id === event.articleSlug);
    if (direct) return [direct];
  }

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
