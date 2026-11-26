# Base de verdad — auditoría de fuentes y plan de conservación

**Fecha:** 22 de noviembre de 2026
**Estado:** auditoría cerrada · plan ejecutado el 23 de noviembre de 2026

> **Nota posterior (26-11-2026):** este documento es un registro con fecha. Desde
> entonces el sitio se redujo a cuatro secciones (Entrevistas, Encuentros, Vídeos
> y Ediciones), Instagram y TikTok se eliminaron por decisión del responsable, el
> gestor pasó de pnpm a npm y las fichas del archivo viven en
> `/entrevistas/[slug]/` y `/encuentros/[slug]/`. Los conteos de piezas sociales
> de este informe ya no se corresponden con el sitio actual.

**Objetivo:** que el sitio pueda construirse y reconstruirse sin WordPress, sin HOY, sin Instagram, sin YouTube y sin TikTok, sin perder una sola pieza ni un solo asset.

## Estado de ejecución (23-11-2026)

| Fase | Estado | Resultado |
|---|---|---|
| 0. Congelar WordPress | Hecho | 183 posts, 8 páginas, 185 originales, 210 archivos con hash |
| 1. Recuperar HOY | Hecho | 38 piezas (22 recuperadas), 221 noticias |
| 2. Localizar media | Hecho | 0 imágenes remotas, 1.915 assets con hash |
| 3. Enlaces y Vimeo | Hecho | 0 enlaces al WP viejo, 89 ediciones, 89 fachadas de Vimeo |
| 4. Redes y eventos | Parcial | 243 IG, 133 YT, 72 TikTok; sin API, documentado en `gaps.json` |
| 5. Controles | Hecho | `audit:data` y `verify:offline` en verde y en CI |
| 6. Copias y cutover | Parcial | Copia local de 127 MB + SHA-256; falta commit, copia externa y prueba de restauración |

La fuente de verdad está en `src/data/` y se explica en `src/data/README.md`.

---

## 0. Resumen y corrección

Lo que se verificó el 20 de noviembre fue que **el sitio renderizaba con los datos que había en el repo**. No se verificó que **la captura estuviera completa y fuera autosuficiente**. Son dos cosas distintas y la segunda es la que importa para producción. Tienes razón: no está controlado.

Hallazgos principales de esta auditoría:

1. **Faltan 22 artículos de HOY** (2025-06-02 → 2026-04-07). El `sync` solo lee la primera página del autor y la temática, que únicamente expone las 16 piezas más recientes. El total real conocido es **221 noticias** (183 + 38), no 199.
2. **No hay capa de conservación**: no existen snapshots crudos, ni manifiesto de assets, ni hashes, ni procedencia por registro, ni prueba de build offline.
3. **160 imágenes siguen siendo remotas**: 133 miniaturas de YouTube (`i.ytimg.com`) y 27 imágenes dentro del contenido del archivo (9 del WordPress antiguo y 18 de CDN de HOY).
4. **11 enlaces internos apuntan al WordPress antiguo**; al borrarlo, se rompen.
5. **89 iframes de Vimeo** cargan al abrir las fichas y sus datos (ponente, título, fecha, vídeo) no están estructurados.
6. **TikTok está congelado en abril de 2025**: 72 de 225 vídeos, sin títulos reales.
7. **El workflow dice “Sync HOY + YouTube” pero solo ejecuta HOY**. Instagram, YouTube y TikTok no se actualizan solos.
8. **Si HOY falla, el build no falla**: conserva el JSON anterior y publica datos viejos sin avisar.

Nada de esto se arregla “repasando el diseño”. Hace falta una capa de datos nueva.

---

## 1. Inventario actual: qué hay, dónde y de dónde sale

### 1.1 Datos canónicos (`src/data/`, 872 KB)

| Fichero | Registros | Cobertura temporal | Origen | Método | ¿Congelado? |
|---|---:|---|---|---|---|
| `articles.json` | 16 | 2026-04-28 → 2026-11-17 | HOY | HTML + JSON-LD | No, diario |
| `archive.json` | 183 | 2021-12-16 → 2025-03-20 | WordPress antiguo | REST API | Sí |
| `social.json` | 243 | 2024-11-04 → 2026-11-17 | Caché Smash Balloon del WP | HTML + `admin-ajax.php` | Sí |
| `youtube.json` | 133 | 2025-03-13 → 2026-11-17 | Caché Smash Balloon del WP | HTML + `admin-ajax.php` | Sí |
| `tiktok.json` | 72 | 2024-11-06 → 2025-04-03 | Caché del plugin TikTok del WP | IDs hardcodeados + imágenes | Sí |
| `events.json` | 7 | 2024-11-07 → 2026-11-23 | Curación manual | A mano | Sí |
| `sync-status.json` | 1 | 2026-11-19 | HOY | Log del último sync | — |

### 1.2 Assets (`public/media/`, 63 MB, 1.563 archivos)

| Carpeta | Archivos | Peso | Contenido | Local |
|---|---:|---:|---|---|
| `archive/` | 549 | 17,3 MB | 183 portadas × 3 variantes | Sí |
| `archive-content/` | 9 | 1,0 MB | Imágenes dentro del contenido | Parcial |
| `articles/` | 48 | 2,7 MB | 16 portadas × 3 variantes | Sí |
| `instagram/` | 729 | 37,9 MB | 243 publicaciones × 3 variantes | Sí |
| `tiktok/` | 216 | 3,2 MB | 72 portadas × 3 variantes | Sí |
| `demo/` | 5 | 0,7 MB | 2 carteles reales + material de apoyo | Sí |
| `partners/` | 6 | 0,1 MB | Logos institucionales | Sí |

### 1.3 Fuente WordPress: lo que existe y lo que se capturó

Consulta en vivo del 22-11-2026:

| Recurso | En WordPress | Capturado | Observación |
|---|---:|---:|---|
| Posts publicados | 183 | 183 | Completo |
| Páginas | 8 | 0 | 6 son login/registro/reset/perfil; 2 relevantes: portada y “Ediciones anteriores” |
| Media | 245 | 183 portadas + 1 imagen de contenido | 75 listadas públicamente; el resto requiere ID |
| Categorías | 2 | 2 | Noticias / Encuentros |
| Etiquetas | 0 | 0 | — |
| Usuarios | 2 | 2 | `admin@exfu` y `hoy@exfu`: no hay firmas reales |
| Comentarios | 0 | 0 | — |
| Página “Ediciones anteriores” | 89 sesiones con “ver video” | 0 estructuradas | Coincide con los 89 iframes de Vimeo |

### 1.4 Fuente HOY: el agujero

La temática (`/tematicas/extremadura-es-futuro-hoy.html`) solo devuelve **16 URLs** y no tiene paginación (`/pagina-1.html` → 404). El perfil del autor tiene **3 páginas y 39 URLs**. El `sync` solo lee la página 0 del autor: nunca ve las páginas 1 y 2.

Comparación exacta:

- Artículos de HOY capturados: **16**
- Artículos de HOY publicados por el autor: **39**
- Artículos del proyecto no capturados: **22**
- No son del proyecto (serie “Líderes” y cambio de piel de HOY): **3**
- Total real de noticias: **183 + 38 = 221**

Los 22 ausentes, todos del proyecto:

```text
2025-06-02  Eugenio Garrido (PanContigo)
2025-09-16  Mónica Tierno (Valle del Jerte)
2025-09-16  José Luis Llerena (CAEX)
2025-09-23  Álvaro Indias
2025-09-29  Michel Romero (Motorfest)
2025-10-07  Diego Hernández (Grúas Eugenio)
2025-10-21  David Martín (Escape Room Badajoz)
2025-11-04  Alfonso Vallejo (Cerex)
2025-11-10  Patricia Mora (Innogestiona)
2025-11-11  Daniel Morán (Glamping El Regajo)
2025-11-18  Javier Jiménez (AJE)
2025-11-24  Glow
2025-12-02  José Luis Huertas (Mobbeel)
2025-12-09  José Manuel Muñoz
2026-01-12  Juan Manuel Fernández
2026-01-26  Javier Oliva (La Chinata)
2026-02-02  Ignacio García (La Hormiga Verde)
2026-02-10  Dehesia
2026-02-23  Álvaro Muñoz (La Puerta de Tannhäuser)
2026-03-09  Augusto Sánchez (Sirocografía)
2026-03-16  José Manuel Ceberino
2026-04-07  Ramón Huertas (RH Gourmet)
```

### 1.5 Contenido heredado que aún depende de terceros

| Elemento | Cantidad | Riesgo |
|---|---:|---|
| Imágenes remotas en `contentHtml` | 27 | 9 en el WP antiguo (desaparecen al borrarlo) + 18 en CDN de HOY |
| Enlaces internos al WP antiguo | 11 | 404 al borrar WordPress |
| Iframes de Vimeo | 89 | Dependencia de Vimeo y carga de terceros al abrir la ficha |
| Miniaturas YouTube remotas | 133 | Dependencia de `i.ytimg.com` |
| Enlaces externos varios | 20 | `forms.gle`, webs de terceros; aceptable con revisión |

### 1.6 Lo que no se guarda hoy

- La respuesta HTTP cruda de ninguna fuente.
- El ID original de WordPress de cada post.
- El ID/shortcode de Instagram y el ID de TikTok en el JSON.
- La fecha de captura de Instagram, YouTube y TikTok.
- Un mapa `URL origen → archivo local`.
- Hashes de integridad.
- Una lista explícita de huecos.

---

## 2. Arquitectura objetivo

### 2.1 Cuatro capas

```text
L0  data/raw/            Respuestas crudas e inmutables. Nunca se editan.
L1  src/data/            Registros normalizados y validados. Es lo que lee Astro.
L2  public/media/        Assets servidos, con manifiesto y hash.
L3  dist/                Derivado. Se puede borrar y reconstruir.
```

La fuente de verdad es **L0 + L1 + L2**. `dist/` nunca lo es.

### 2.2 Árbol propuesto

```text
data/
├── manifest.json                 # índice maestro: counts, fechas, hashes, checks
├── baseline.json                 # conteos mínimos que nunca deben bajar
├── gaps.json                     # huecos conocidos y su causa
├── media-manifest.json           # URL origen → archivo local + sha256 + licencia
└── raw/
    ├── wordpress/2026-11-22/
    │   ├── posts.json
    │   ├── pages.json
    │   ├── media.json
    │   ├── categories.json
    │   ├── users.json
    │   ├── ediciones-anteriores.html
    │   └── capture.json          # endpoints, status, bytes, sha256, fetchedAt
    ├── hoy/2026-11-22/
    │   ├── tematica.html
    │   ├── autor-pagina-0.html
    │   ├── autor-pagina-1.html
    │   ├── autor-pagina-2.html
    │   └── articulos/<slug>.html
    ├── instagram/2026-11-22/
    │   ├── feed-home.html
    │   ├── page-2.json
    │   └── ...
    ├── youtube/2026-11-22/
    ├── tiktok/2026-11-22/
    └── vimeo/2026-11-22/
        └── oembed/<id>.json
```

### 2.3 Procedencia obligatoria por registro

Se añade a cada registro (artículo, post social, vídeo, evento):

```jsonc
"provenance": {
  "source": "hoy | wordpress | instagram | youtube | tiktok | vimeo | manual",
  "sourceId": "1234",                    // ID WP, shortcode IG, ID YT/TikTok
  "sourceUrl": "https://...",
  "capturedAt": "2026-11-22T12:00:00Z",
  "method": "rest | html-jsonld | ajax-cache | oembed | manual",
  "rawRef": "data/raw/wordpress/2026-11-22/posts.json#1234",
  "contentHash": "sha256:..."
}
```

Y un campo `media[]` por registro con cada asset: URL original, ruta local, `sha256`, bytes, ancho, alto y licencia.

### 2.4 Identidad estable

| Dataset | ID actual | ID objetivo |
|---|---|---|
| Artículos HOY | slug de URL | slug + `sourceUrl` |
| Archivo | slug WP | slug + `sourceId` (ID WP) |
| Instagram | no tiene | shortcode |
| YouTube | ID de vídeo | ID de vídeo |
| TikTok | no tiene | ID numérico |
| Eventos | slug manual | slug + referencias de origen |

No se cambian las URLs públicas. Solo se añade identidad de origen.

---

## 3. Plan exacto por fases

### Fase 0 — Congelar WordPress (prioridad máxima, 1–2 h)

**Antes de tocar nada más.** Si el WordPress se apaga mañana, esto es lo que no se puede recuperar.

1. `npm run snapshot:wordpress` (script nuevo) que descarga y guarda en `data/raw/wordpress/<fecha>/`:
   - `/wp/v2/posts?per_page=100&page=1..2` con `content.rendered`, `excerpt`, `title`, `date`, `modified`, `slug`, `link`, `categories`, `featured_media`, `author`.
   - `/wp/v2/pages?per_page=100` (8 páginas).
   - `/wp/v2/media?per_page=100` y, por IDs de `featured_media`, el resto.
   - `/wp/v2/categories`, `/wp/v2/users`.
   - HTML íntegro de `/ediciones-anteriores/`.
2. Descargar **toda** la media accesible (245) a `data/raw/wordpress/<fecha>/media/`, aunque luego no se sirva.
3. Escribir `capture.json` con URL, método, status, bytes, `sha256` y fecha de cada respuesta.
4. Verificar: 183 posts, 8 páginas, ≥245 media referenciados, 0 errores.

**Salida:** snapshot inmutable. A partir de aquí, WordPress es opcional.

### Fase 1 — Recuperar las 22 piezas de HOY (2–3 h)

1. Añadir paginación al perfil del autor en `scripts/sync.ts` (`pagina-1.html`, `pagina-2.html`… hasta 404).
2. Cambiar el modelo de `sync`: **upsert por `sourceUrl`**, nunca reemplazar. `MAX_ARTICLES` solo limita la portada, no el archivo.
3. Filtrar por `keywords` que contengan `Extremadura Es Futuro HOY`; el patrón de slugs queda como respaldo, no como criterio principal.
4. Capturar el HTML crudo de cada artículo en `data/raw/hoy/<fecha>/articulos/`.
5. Ejecutar y verificar: **38 piezas de HOY**, cobertura 2025-06-02 → 2026-11-17 sin huecos.
6. Revisar si hay piezas de otros autores: rastrear el sitemap de HOY y la búsqueda del diario para `extremadura-es-futuro`.

**Salida:** `articles.json` con 38 registros. Total del sitio: 221.

### Fase 2 — Localizar todo el media (1–2 h)

1. Descargar las **27 imágenes remotas** del contenido:
   - 9 del WordPress antiguo (reintentar; el script anterior falló).
   - 18 de CDN de HOY (`ppllstatics`, `static1.hoy.es`, `static2.hoy.es`).
2. Descargar las **133 miniaturas de YouTube** a `public/media/youtube/<id>.webp` + variantes.
3. Generar `data/media-manifest.json` con URL origen, ruta local, `sha256`, bytes y dimensiones.
4. Verificar: **0 imágenes remotas** en todos los JSON.

### Fase 3 — Reescribir enlaces y estructurar Vimeo (2 h)

1. Mapear los 11 enlaces `hoyextremaduraesfuturo.es/AAAA/MM/DD/slug/` a `/noticias/<slug>/`. Si el destino no existe, capturarlo primero.
2. Verificar: **0 enlaces al dominio antiguo** en `contentHtml`.
3. Extraer de `/ediciones-anteriores/` las **89 sesiones**: ponente, cargo, título, fecha y vídeo.
4. Guardar en `data/raw/vimeo/<fecha>/oembed/<id>.json` el oEmbed de cada vídeo (título, miniatura, duración) y una miniatura local.
5. Decidir política de vídeo: enlace + fachada con imagen (recomendado) o descarga de los 89 vídeos (peso alto).
6. Convertir las 89 sesiones en un dataset `editions.json` o en `events.json` ampliado.

### Fase 4 — Completar redes (2–4 h según API)

1. **Instagram:** añadir `id` (shortcode), `type` (imagen/vídeo/carrusel), caption real y `capturedAt`. Guardar el HTML crudo del feed. Verificar 243.
2. **YouTube:** miniaturas locales + descripción y duración vía oEmbed/API. Verificar 133 frente al canal.
3. **TikTok:** guardar IDs, títulos y portadas de los 72; documentar en `gaps.json` los ~153 que faltan. Decidir API oficial o curación manual.
4. **Eventos:** enlazar los 7 eventos con su artículo (`articleSlug`) y su fuente (`sourceRefs`).

### Fase 5 — Controles automáticos (2 h)

Nuevos comandos:

```bash
npm run audit:data     # integridad, procedencia, conteos, huecos, enlaces
npm run verify:offline # build sin red + escaneo del HTML generado
npm run snapshot:wordpress  # congela el WordPress completo
```

`audit:data` falla si:

- un registro no tiene `provenance`;
- un asset local no existe o su `sha256` no coincide;
- hay IDs o URLs duplicadas;
- un dataset baja de `baseline.json` sin `--allow-decrease`;
- hay una imagen remota o un enlace al dominio antiguo;
- un evento apunta a un artículo inexistente;
- aparece un hueco de fechas no documentado en `gaps.json`.

`verify:offline` falla si el build necesita red o si `dist/` contiene `<img src="http…">`.

### Fase 6 — Copia, restauración y cutover (1 h)

1. `npm run audit:data` en verde.
2. `tar --zstd` de `data/`, `src/data/` y `public/media/` → `data-snapshot-v1.tar.zst` + `sha256`.
3. Tres copias:
   - Git (repo).
   - Release de GitHub como asset.
   - Disco externo / NAS.
4. Prueba de restauración: clon limpio, `npm install --offline`, `npm run build`, comparar 207+ páginas y conteos.
5. Solo entonces: apuntar el dominio y apagar WordPress.
6. Mantener WordPress en solo lectura 90 días como red de seguridad.

---

## 4. Criterios de aceptación

- [ ] 221 noticias: 183 de archivo + 38 de HOY.
- [ ] 0 piezas del proyecto sin capturar en las fuentes verificadas.
- [ ] 0 imágenes remotas en `articles`, `archive`, `social`, `youtube`, `tiktok`, `events`.
- [ ] 0 enlaces a `hoyextremaduraesfuturo.es` dentro del contenido.
- [ ] 100 % de registros con `provenance` y `capturedAt`.
- [ ] 100 % de assets con `sha256` y entrada en `media-manifest.json`.
- [ ] `npm run audit:data` y `npm run verify:offline` en verde en CI.
- [ ] Build reproducible sin red desde un clon limpio.
- [ ] Dos copias independientes verificadas.
- [ ] `gaps.json` sin huecos distintos de los aceptados por escrito (TikTok, Vimeo).

---

## 5. Decisiones que necesito de ti

1. **Vídeos de Vimeo (89):** ¿enlace + fachada con miniatura, o descarga de los archivos? Descargarlos puede suponer varios GB.
2. **TikTok:** ¿API oficial (requiere aprobación) o asumimos 72 y lo documentamos?
3. **Instagram:** ¿mantenemos la curación manual o solicitamos API con cuenta profesional?
4. **Imágenes de HOY:** ¿hay acuerdo para reutilizarlas? Si no, la política sería miniatura + enlace y revisar las 38 portadas.
5. **Fecha límite de WordPress:** ¿cuándo se apaga? La Fase 0 debe ejecutarse antes.

---

## Anexo A — Endpoints exactos

```text
HOY temática     https://www.hoy.es/tematicas/extremadura-es-futuro-hoy.html
HOY autor p0     https://www.hoy.es/autor/daniel-vaquerizo-7580.html
HOY autor pN     https://www.hoy.es/autor/daniel-vaquerizo-7580/pagina-N.html
WP posts         https://www.hoyextremaduraesfuturo.es/wp-json/wp/v2/posts?per_page=100&page=N
WP pages         https://www.hoyextremaduraesfuturo.es/wp-json/wp/v2/pages?per_page=100
WP media         https://www.hoyextremaduraesfuturo.es/wp-json/wp/v2/media?include=<ids>
WP categories    https://www.hoyextremaduraesfuturo.es/wp-json/wp/v2/categories?per_page=100
WP users         https://www.hoyextremaduraesfuturo.es/wp-json/wp/v2/users?per_page=100
IG feed          https://www.hoyextremaduraesfuturo.es/  (.sbi_item)
IG paginación    POST /wp-admin/admin-ajax.php  action=sbi_load_more_clicked
YT feed          https://www.hoyextremaduraesfuturo.es/  (.sby_item)
YT paginación    POST /wp-admin/admin-ajax.php  action=sby_load_more_clicked
TikTok portadas  https://www.hoyextremaduraesfuturo.es/wp-content/uploads/sb-tiktok-feeds-images/<id>-full.webp
Vimeo oEmbed     https://vimeo.com/api/oembed.json?url=https://vimeo.com/<id>
```

## Anexo B — Campos por dataset

**Artículo:** `id`, `source`, `sourceId`, `sourceUrl`, `href`, `title`, `excerpt`, `contentHtml`, `image`, `imageWidth`, `imageHeight`, `authorName`, `authorUrl`, `section`, `categories`, `publishedAt`, `modifiedAt`, `kind`, `tags`, `featured`, `fetchedAt`, `provenance`, `media[]`.

**Social:** `id`, `platform`, `url`, `date`, `image`, `caption`, `type`, `relatedPerson`, `relatedCompany`, `relatedEvent`, `featured`, `provenance`, `media[]`.

**YouTube:** `id`, `title`, `url`, `thumbnail`, `publishedAt`, `author`, `description`, `duration`, `provenance`, `media[]`.

**Evento:** `slug`, `title`, `subtitle`, `date`, `time`, `place`, `city`, `province`, `description`, `speakers`, `articleSlug`, `videoUrl`, `image`, `status`, `registrationUrl`, `sourceRefs[]`, `provenance`.

## Anexo C — Baseline

```json
{
  "articles": 38,
  "archive": 183,
  "instagram": 243,
  "youtube": 133,
  "tiktok": 72,
  "events": 7,
  "editions": 89,
  "mediaFiles": 1563,
  "remoteImages": 0,
  "oldDomainLinks": 0
}
```
