import { z } from "zod";

export const ArticleKindSchema = z.enum(["entrevista", "encuentro"]);
export type ArticleKind = z.infer<typeof ArticleKindSchema>;

export const MediaRefSchema = z.object({
  sourceUrl: z.string().default(""),
  localPath: z.string().default(""),
  sha256: z.string().default(""),
  bytes: z.number().int().nonnegative().default(0),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  license: z.string().default(""),
});
export type MediaRef = z.infer<typeof MediaRefSchema>;

export const ProvenanceSchema = z.object({
  source: z.enum(["hoy", "wordpress", "youtube", "vimeo", "manual"]),
  sourceId: z.string().default(""),
  sourceUrl: z.string().default(""),
  capturedAt: z.string().default(""),
  method: z.string().default(""),
  rawRef: z.string().default(""),
  contentHash: z.string().default(""),
});
export type Provenance = z.infer<typeof ProvenanceSchema>;

export const ArticleSchema = z.object({
  id: z.string().min(1),
  source: z.enum(["hoy", "archive"]),
  sourceId: z.string().optional().default(""),
  sourceUrl: z.string().min(1),
  href: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().default(""),
  contentHtml: z.string().default(""),
  image: z.string().min(1),
  imageWidth: z.number().int().positive().default(1200),
  imageHeight: z.number().int().positive().default(840),
  authorName: z.string().default("Redacción"),
  authorUrl: z.string().default(""),
  section: z.string().default(""),
  categories: z.array(z.string()).default([]),
  publishedAt: z.string().min(1),
  modifiedAt: z.string().default(""),
  kind: ArticleKindSchema,
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  fetchedAt: z.string().min(1),
  provenance: ProvenanceSchema.optional(),
  media: z.array(MediaRefSchema).default([]),
});
export type Article = z.infer<typeof ArticleSchema>;

export const EncuentroSchema = z.object({
  id: z.string().min(1),
  tipo: z.enum(["evento", "edicion", "cronica"]),
  slug: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().optional().default(""),
  speaker: z.string().optional().default(""),
  role: z.string().optional().default(""),
  date: z.string().min(1),
  time: z.string().optional().default(""),
  place: z.string().optional().default(""),
  city: z.string().optional().default(""),
  province: z.string().optional().default(""),
  description: z.string().optional().default(""),
  speakers: z.array(z.string()).default([]),
  articleSlug: z.string().optional().default(""),
  articleUrl: z.string().optional().default(""),
  videoUrl: z.string().optional().default(""),
  vimeoId: z.string().optional().default(""),
  videoTitle: z.string().optional().default(""),
  videoThumbnail: z.string().optional().default(""),
  videoDuration: z.number().optional().default(0),
  image: z.string().min(1),
  status: z.enum(["upcoming", "past"]).default("past"),
  registrationUrl: z.string().optional().default(""),
  sourceRefs: z.array(z.string()).default([]),
  provenance: ProvenanceSchema.optional(),
  media: z.array(MediaRefSchema).default([]),
});
export type Encuentro = z.infer<typeof EncuentroSchema>;

// Alias de compatibilidad con las páginas y componentes existentes.
export const EventSchema = EncuentroSchema;
export type Event = Encuentro;

export const YouTubeVideoSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.string().min(1),
  thumbnail: z.string().min(1),
  publishedAt: z.string().min(1),
  author: z.string().min(1),
  description: z.string().optional().default(""),
  duration: z.string().optional().default(""),
  provenance: ProvenanceSchema.optional(),
  media: z.array(MediaRefSchema).default([]),
});
export type YouTubeVideo = z.infer<typeof YouTubeVideoSchema>;

export const SyncStatusSchema = z.object({
  generatedAt: z.string().min(1),
  sources: z.record(
    z.string(),
    z.object({
      url: z.string(),
      count: z.number(),
    }),
  ),
  total: z.number(),
  errors: z.array(z.string()),
});
export type SyncStatus = z.infer<typeof SyncStatusSchema>;
