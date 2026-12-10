# 📰 Extremadura es Futuro HOY — Hub editorial y social

[![Astro](https://img.shields.io/badge/Astro-7-FF5D01?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind](https://img.shields.io/badge/Tailwind-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![SEO](https://img.shields.io/badge/SEO-JSON--LD%20%2B%20Sitemaps-brightgreen?style=flat-square)](https://schema.org)
[![A11y](https://img.shields.io/badge/A11y-WCAG%202.2%20AA-blue?style=flat-square)](https://www.w3.org/WAI/WCAG22/quickref/)
[![Release](https://img.shields.io/badge/Release-v1.4.1-brightgreen?style=flat-square)](https://github.com)

> Hub editorial de **Extremadura es Futuro HOY**, el proyecto de **Diario HOY**, la **Universidad de Extremadura** y su **Consejo Social** para contar el talento, la empresa y el territorio extremeño. Sitio estático construido con Astro, TypeScript, Tailwind CSS y Pagefind, con build diario en GitHub Actions y despliegue en IONOS.

---

## 🚀 Release v1.4.1 — 10 de diciembre de 2026

Corrección de la sincronización diaria de YouTube y del manejo de imágenes
locales en `npm run sync`, con captura de los **2 nuevos vídeos** del canal
(135 vídeos en total con miniatura local).

### Novedades de la v1.4.1

- **RSS de YouTube (`scripts/sync.ts`)**: lectura correcta de los atributos XML (`@_href` y `@_url`) de `fast-xml-parser`, soporte para `link` y `media:thumbnail` como objeto o array y fallback automático a `hqdefault.jpg` para no dejar nunca `thumbnail` vacío.
- **Imágenes locales (`downloadImage`)**: si el `.webp` ya existe en disco se reutiliza y se devuelven sus metadatos (`path`, `bytes`, `sha256`) en lugar de caer a la URL remota; en `syncHoy()` se conserva además la URL original de HOY en `media[0].sourceUrl` y no se regeneran variantes `480`/`800` ya existentes.
- **Contenido incorporado**: 2 vídeos nuevos capturados del canal (`45c3OXhBaFE` y `ddI8xgXLqKA`) con sus miniaturas WebP en `public/media/youtube/`.

### Contenido publicado

- **222 piezas**: 39 de HOY (2025–2026) con enlace al artículo original y 183 del archivo 2021–2025 con ficha propia.
- **93 entrevistas** en `/entrevistas/`, con ficha en `/entrevistas/[slug]/` para el archivo.
- **129 encuentros**, **89 ediciones con vídeo** y **7 eventos** con página propia en `/encuentros/`.
- **Carteles**: los 7 carteles de las citas, a lo grande, en `/carteles/`.
- **135 vídeos** en `/videos/`, con miniatura local y enlace a la reproducción; el canal se consulta por RSS cada día.
- **Ediciones**: el archivo completo de 2021–2026, agrupado por año; crece solo con lo nuevo de HOY.
- **185 reglas de redirección 301** generadas automáticamente para las URLs antiguas.
- **205 páginas** construidas en total.

### Encuentros

- Cada pieza de encuentro se ve como noticia: en la portada, en `/encuentros/` y en su ficha.
- La crónica de un evento se enlaza **sola** al cartel y a la ficha por ponente y fecha; cuando HOY la publica, el siguiente build la incorpora.
- La firma también clasifica: las entrevistas las firma Daniel Vaquerizo; los encuentros y foros, Alba, Isabel o Javier.
- El anuncio de próximas citas está retirado hasta rediseñarlo.

### Sistema

- `npm run sync`: un comando incremental que añade las piezas nuevas de HOY y los vídeos nuevos del canal. Nunca borra nada.
- Workflow diario: `sync → validate → commit de los datos [skip ci] → build → deploy`.
- Lo capturado cada día queda guardado en el repositorio, no solo publicado.

### Diseño y experiencia

- Dirección visual **“Revista-cartel”**, basada en las caps de Instagram del proyecto.
- Cabeceras de sección con campo amarillo y títulos grandes alineados.
- Nombres de protagonistas en amarillo/dorado, pills blancas, corchetes, cintas y marcos.
- Hover unificado en todos los enlaces: solo cambio de color, sin subrayado.
- Búsqueda estática con Pagefind y navegación sin dependencias de JavaScript.

### Calidad

- `npm run check`: **0 errores y 0 warnings**.
- Auditoría interna: **0 incidencias** de H1, JSON-LD, descripciones, imágenes sin `alt` o enlaces internos.
- Lighthouse en portada (última medición, v1.0.0): **92 Performance · 100 Accesibilidad · 100 Buenas prácticas · 100 SEO**.

> **Tag pendiente:** `v1.4.1`. El tag lo crea el responsable del repositorio; este README solo documenta la release.

### Limitaciones conocidas

- Instagram y TikTok están fuera del sitio como secciones desde el 26-11-2026: no hay datos, imágenes ni scripts. Los enlaces externos a las tres redes se mantienen en el footer.
- Los vídeos se actualizan por el RSS del canal (últimos 15); para reponer el historial completo haría falta API o importación manual.
- El formulario de contacto y los textos legales definitivos quedan pendientes de la siguiente fase.
- Las fichas de protagonistas y empresas (entidades) están planificadas, pero no forman parte de esta primera release.
- El despliegue a IONOS requiere configurar los secretos FTP en GitHub.

---

## 🎯 Propósito del proyecto

`hoy.es` publica las entrevistas y los encuentros del proyecto. Este sitio no pretende duplicar el diario: ordena ese contenido, lo separa por tipo y lo completa con:

- **Entrevistas** con contexto, empresa, aprendizajes y vídeo.
- **Encuentros** con fecha, lugar, ponentes, crónica, galería y vídeo.
- **Archivo histórico** de 2021–2025 con ficha propia y redirecciones.
- **Búsqueda** y navegación pensadas para SEO y lectura.

El objetivo es que el lector que llega desde Google o desde YouTube encuentre la historia completa y llegue al contenido original con atribución.

---

## ✨ Características principales

### Contenido

- **222 piezas** repartidas en **93 entrevistas** y **129 encuentros**, sin tercer tipo.
- **Entrevistas y encuentros separados** en secciones propias e indexables.
- **183 fichas de archivo** con el contenido recuperado del WordPress original, en `/entrevistas/[slug]/` o `/encuentros/[slug]/` según su tipo.
- **7 eventos** con página de detalle, ponentes, fecha, lugar, mapa y calendario.
- **135 vídeos de YouTube** en `/videos/`, con miniatura local.
- **Archivo completo por año** en `/ediciones/`.

### Diseño

- Sistema **“Revista-cartel”** con paleta crema, amarillo, negro, cian, magenta y verde.
- Tipografías autoalojadas: Bebas Neue, Bodoni Moda, Archivo y Caveat.
- Componentes: `Masthead`, `Ticker`, `LeadStory`, `NewsRow`, `InterviewCard`, `EventPoster`, `VideoCard`, `SectionHeader`.
- Hover unificado en todos los enlaces de texto.
- Bloques de color coherentes y títulos de sección alineados.

### SEO y rendimiento

- HTML estático, sin islas de React.
- Canonicals, Open Graph, Twitter Cards y JSON-LD por tipo de página.
- Sitemap, `robots.txt`, RSS y redirecciones 301.
- Imágenes AVIF/WebP con variantes 480/800/1200 y `srcset`.
- Pagefind para búsqueda estática.
- Presupuesto de rendimiento y auditoría Lighthouse.

### Automatización

- Build diario a la **01:00 (Europe/Madrid)** para que el sitio esté listo a las 08:00.
- `workflow_dispatch` para relanzar a mano.
- Build al hacer push de contenido.
- Generación automática de `.htaccess` con las redirecciones del WordPress.
- Deploy estático a IONOS por FTP/SFTP.

---

## 🧱 Stack

| Capa | Tecnología |
| :--- | :--- |
| Framework | Astro 7 (estático) |
| Lenguaje | TypeScript estricto |
| Estilos | Tailwind CSS 4 + tokens CSS |
| Iconos | Lucide (`@lucide/astro`) |
| Búsqueda | Pagefind |
| Validación | Zod |
| Imágenes | Sharp |
| Fechas | date-fns |
| Automatización | GitHub Actions |
| Hosting | IONOS (estático) |
| Runtime | Node.js 22 + npm 10 |

---

## 🏗️ Arquitectura

```text
                         ┌─────────────────────────────┐
                         │  Fuentes                    │
                         │  HOY · WordPress · Redes    │
                         └─────────────┬───────────────┘
                                       │
                         ┌─────────────▼───────────────┐
                         │  Scripts Node/TS            │
                         │  sync · import · validate   │
                         └─────────────┬───────────────┘
                                       │
                         ┌─────────────▼───────────────┐
                         │  JSON + imágenes locales    │
                         │  noticias · youtube ·       │
                         │  encuentros                 │
                         └─────────────┬───────────────┘
                                       │
                         ┌─────────────▼───────────────┐
                         │  Astro build                │
                         │  205 páginas + sitemaps     │
                         │  Pagefind + .htaccess       │
                         └─────────────┬───────────────┘
                                       │
                         ┌─────────────▼───────────────┐
                         │  IONOS / CDN                │
                         │  HTML estático + media      │
                         └─────────────────────────────┘
```

No hay backend, base de datos ni sesiones. El sitio se genera por completo antes de publicarse.

---

## 📂 Estructura del repositorio

```text
ExtremaduraEsFuturoHoy/
├── .github/
│   └── workflows/
│       └── build.yml                  # Sync, build, Pagefind y deploy
├── docs/
│   └── plans/
│       └── plan-maestro.md            # Plan de producto, SEO y diseño
├── public/
│   ├── fonts/                         # Bebas, Bodoni, Archivo y Caveat
│   ├── media/
│   │   ├── articles/                  # Imágenes de las piezas de HOY
│   │   ├── archive/                   # Imágenes del archivo 2021–2025
│   │   ├── archive-content/           # Imágenes dentro del contenido
│   │   ├── youtube/                  # Miniaturas de los 135 vídeos
│   │   ├── ediciones/               # Retratos de las 89 sesiones
│   │   ├── encuentros/               # Carteles de los 7 eventos
│   │   ├── vimeo/                    # Miniaturas de los 89 vídeos
│   │   ├── demo/                      # Material de demostración
│   │   └── partners/                  # Logos institucionales
│   ├── .htaccess                      # Generado en cada build
│   ├── robots.txt
│   ├── logo.png
│   ├── logo-header.webp
│   └── logo-light.webp
├── scripts/
│   ├── sync.ts                        # HOY (temática + autor) + RSS de YouTube
│   ├── build-htaccess.ts              # Redirecciones 301
│   └── validate.ts                    # Validación Zod y media local
├── src/
│   ├── components/                    # Sistema de diseño
│   ├── data/                          # JSON de contenido
│   ├── layouts/                       # BaseLayout
│   ├── lib/                           # data, schema, seo, format, media, url
│   ├── pages/                         # Rutas del sitio
│   └── styles/                        # Tailwind + tokens + componentes
├── AGENTS.md                          # Guía para agentes y desarrollo
├── PRODUCT.md                         # Contexto de producto
├── README.md
├── astro.config.mjs
├── package.json
├── package-lock.json
└── tsconfig.json
```

---

## 📊 Datos y fuentes

| Fuente | Uso | Volumen |
| :--- | :--- | ---: |
| Temática de HOY | Piezas 2025–2026 | 16 visibles |
| Página de autor de HOY | Piezas 2025–2026 | 39 en 3 páginas |
| WordPress original | Archivo 2021–2025 | 183 |
| WordPress + RSS de YouTube | Vídeos | 135 |
| WordPress · Ediciones anteriores | Sesiones con vídeo | 89 |
| WordPress + HOY + curación | Eventos | 7 |

### Ficheros de datos

| Fichero | Contenido |
| :--- | :--- |
| `src/data/noticias-hoy.json` | Piezas de HOY; crece con el sync diario |
| `src/data/ediciones.json` | 183 piezas de 2021–2025 con contenido, congeladas |
| `src/data/videos.json` | Vídeos del canal; crece con el sync diario |
| `src/data/encuentros.json` | 99 registros: 7 eventos, 89 ediciones y 3 crónicas |
| `src/data/sync-status.json` | Última sincronización |
| `src/data/raw/` | Evidencia cruda de la gran captura de noviembre |

Todos los JSON se validan con Zod. Las imágenes se guardan localmente para no depender de URLs caducadas de redes sociales. La carpeta `src/data/README.md` explica cada fichero y sus reglas.

---

## 💻 Puesta en marcha en local

Requisitos: Node.js 22+ y npm 10+.

```bash
npm install
npm run dev
```

Abre **http://localhost:4321**.

### Comandos

```bash
npm run dev        # Servidor de desarrollo
npm run sync       # HOY + RSS de YouTube: añade lo nuevo, nunca borra
npm run validate   # Esquemas, duplicados, imágenes y mínimos
npm run check      # Tipos y componentes Astro
npm run build      # .htaccess, dist/ y el índice Pagefind
npm run preview    # Sirve el build final
```

---

## 🔄 Flujo de contenido

### Piezas de HOY (diario)

1. `npm run sync` lee la temática del proyecto y **todas las páginas** del perfil del autor.
2. Compara con `noticias-hoy.json` y **solo entra a buscar las piezas nuevas**.
3. Cada pieza se clasifica en `entrevista` o `encuentro` y se descarga su imagen principal.
4. Se guarda con procedencia (URL de HOY, fecha de captura) y sin tocar lo ya guardado.

### Vídeos del canal (diario)

1. El mismo `npm run sync` lee el **RSS oficial del canal** de YouTube.
2. Añade los vídeos que no estén en `videos.json` y descarga su miniatura.
3. La reproducción se abre en YouTube: el sitio no carga scripts de terceros.

### Ediciones y encuentros (congelados)

- `ediciones.json` conserva las 183 piezas recuperadas del WordPress original, con su contenido y ficha propia en `/entrevistas/[slug]/` o `/encuentros/[slug]/` según el tipo. Las 185 redirecciones del `.htaccess` apuntan a esas fichas.
- `encuentros.json` conserva el catálogo: 7 eventos con página, 89 ediciones con vídeo y 3 crónicas.
- `/ediciones/` lista todo —congelado más lo nuevo de HOY— agrupado por año, así que crece solo con el sync.

### Encuentros

El catálogo canónico es `encuentros.json` y distingue tres tipos:

- **`evento`**: cita con página propia, cartel, ponentes y estado (`upcoming` / `past`).
- **`edicion`**: sesión histórica grabada, con ponente, cargo, ficha y vídeo de Vimeo.
- **`cronica`**: pieza publicada sobre un foro o encuentro sin sesión grabada.

Las 89 ediciones están contrastadas con la página “Ediciones anteriores” del WordPress. Los iframes de Vimeo se han sustituido por una miniatura local y un enlace al vídeo original.

---

## 🌐 Publicación y despliegue

El workflow `.github/workflows/build.yml`:

1. Instala dependencias con npm (`npm ci`).
2. Ejecuta `npm run sync` (HOY + RSS de YouTube).
3. Valida los datos con `npm run validate`.
4. Si hay novedades, **commitea los JSON y las imágenes nuevas al repositorio** con `[skip ci]`: lo capturado queda guardado en Git, no solo publicado.
5. Construye con `npm run build`:
   - genera `public/.htaccess` con **185 redirecciones**;
   - construye las **205 páginas**;
   - indexa con Pagefind.
6. Sube el artefacto `dist` a GitHub Actions.
7. Despliega en IONOS por FTP/SFTP.

### Secretos de GitHub

```text
FTP_SERVER
FTP_USERNAME
FTP_PASSWORD
FTP_REMOTE_DIR
```

Ejemplo de `FTP_REMOTE_DIR`: `/public_html/`.

### Horario

- **01:00 Europe/Madrid** (00:00 UTC en invierno; 02:00 en verano).
- `workflow_dispatch` para lanzarlo a mano.
- Push a `main` para contenido editorial.

Si IONOS permite SSH, se puede sustituir el paso FTP por `rsync` para un despliegue atómico.

---

## 🔍 SEO

- Una sola URL canónica por página.
- Títulos y descripciones únicos, con límite de 160 caracteres en las descripciones.
- `Organization`, `WebSite`, `CollectionPage`, `ItemList`, `NewsArticle`, `Event`, `VideoObject` y `BreadcrumbList`.
- Sitemap automático; se excluyen búsqueda y textos legales en borrador.
- `robots.txt` con sitemap.
- RSS con las últimas 30 piezas.
- Redirecciones 301 del WordPress antiguo a las nuevas fichas.
- Open Graph image 1200×630.
- Imágenes con `alt`, dimensiones, `srcset` y crédito.
- Búsqueda Pagefind indexada en cada build.

---

## 🎨 Sistema de diseño

### Paleta

```css
--paper:   #FEF6E3;
--ink:     #141110;
--lemon:   #F9EC2E;
--gold:    #FFD400;
--cyan:    #13C1DB;
--magenta: #F81D97;
--green:   #0E7A3C;
```

### Tipografía

- **Bebas Neue** — titulares y nombres.
- **Bodoni Moda** — entradillas, citas y textos editoriales.
- **Archivo** — interfaz, metadatos y navegación.
- **Caveat** — anotaciones y guiños.

### Reglas visuales

- Las cabeceras de sección usan una banda de color con el título grande.
- El titular principal de la portada va completo sobre un bloque amarillo.
- Todos los enlaces de texto comparten el mismo hover: solo cambio de color, sin subrayado.
- Los botones mantienen su propio hover de fondo.
- Los nombres de protagonistas usan dorado; la empresa va en pill blanca.
- Fotografías con crédito, recortes y marcos; sin autoplay ni embeds pesados.

---

## 🧩 Modelo de contenido

| Tipo | Dónde aparece | Origen |
| :--- | :--- | :--- |
| `entrevista` | `/entrevistas/` y `/entrevistas/[slug]/` | HOY 2025–2026 + archivo WordPress |
| `encuentro` | `/encuentros/` y `/encuentros/[slug]/` | Categoría “Encuentros” + convocatorias + crónicas |
| `evento` | `/encuentros/[slug]/` | `encuentros.json` |
| `edicion` | `/encuentros/` y su ficha | “Ediciones anteriores” del WordPress |
| `video` | `/videos/` | Archivo inicial + RSS diario de YouTube |

---

## 🏛️ Organización y créditos

- **Proyecto:** Extremadura es Futuro HOY.
- **Impulsa:** Universidad de Extremadura y su Consejo Social.
- **Desarrolla:** Diario HOY.
- **Apoyo:** Fundación MAPFRE, Junta de Extremadura y Alianza Extremadura.
- **Dirección y contenido:** Daniel Vaquerizo.
- **Tecnología:** Astro, TypeScript, Tailwind CSS, Pagefind y GitHub Actions.

---

## 📋 Historial de versiones

### [v1.4.1] — 2026-12-10

- Corregida la lectura de atributos XML (`@_href`, `@_url`) en el RSS de YouTube de `scripts/sync.ts`, que dejaba `thumbnail` vacío y rompía `npm run validate` en GitHub Actions al entrar vídeos nuevos.
- Soporte para `link` y `media:thumbnail` como objeto o array y fallback a `hqdefault.jpg`.
- Corregida `downloadImage()` para reutilizar imágenes `.webp` ya existentes en disco devolviendo sus metadatos locales, preservando `sourceUrl` original en `syncHoy()` y evitando regenerar variantes `480`/`800` existentes.
- Capturados 2 nuevos vídeos del canal con miniatura local: 135 vídeos en total (222 piezas, 205 páginas, 185 redirecciones).

### [v1.4.0] — 2026-11-27

- Nueva sección **Carteles** con los 7 carteles a lo grande, y enlace **Inicio** en el menú.
- Las piezas de encuentro se ven como noticias: portada y listado completo de 129 piezas.
- La crónica de cada encuentro se enlaza sola por ponente y fecha; la firma clasifica entrevistas y encuentros.
- Fuera el sistema de anuncio de próximas citas hasta rediseñarlo.
- La búsqueda avisa en desarrollo de que el índice se genera al construir.
- 222 piezas (93 entrevistas + 129 encuentros), 133 vídeos, 205 páginas.

### [v1.3.0] — 2026-11-26

- Sistema de captura simplificado a un solo comando: `npm run sync` añade las
  piezas nuevas de HOY (temática + autor) y los vídeos nuevos del canal por RSS.
- Cuatro ficheros canónicos: `noticias-hoy.json`, `ediciones.json`,
  `videos.json` y `encuentros.json`.
- Eliminados los scripts de snapshot, catálogo, localización, auditoría y
  verificación: el flujo diario queda en sync → validate → build.
- `noticias-archivo.json` pasa a llamarse `ediciones.json` y `youtube.json` a
  `videos.json`, alineados con las secciones del sitio.
- El workflow commitea lo capturado (`[skip ci]`): la fuente de verdad crece sola en Git.
- Primera pieza capturada por el nuevo sistema: la entrevista a Diego Arturo
  Hernández (222 piezas en total).

### [v1.2.0] — 2026-11-26

- El sitio se reduce a cuatro secciones: Entrevistas, Encuentros, Vídeos y Ediciones.
- Solo hay dos tipos de pieza: 94 entrevistas y 127 encuentros.
- Las fichas del archivo pasan a `/entrevistas/[slug]/` y `/encuentros/[slug]/`;
  las 185 redirecciones apuntan a las nuevas rutas.
- Instagram y TikTok eliminados: páginas, datos, 41 MB de imágenes y scripts.
- YouTube pasa a `/videos/` con redirección desde `/youtube/`.
- Gestor de paquetes cambiado de pnpm a npm con `package-lock.json`.

### [v1.1.0] — 2026-11-23

- Fuente de verdad completa en `src/data/`: 221 noticias, 448 piezas sociales y
  99 registros de encuentros.
- Recuperadas las 22 piezas de HOY que faltaban (2025-06 → 2026-04).
- WordPress congelado con 183 posts, 8 páginas y 185 archivos originales.
- 99 encuentros catalogados: 7 eventos, 89 ediciones con vídeo y 3 crónicas.
- 295 imágenes remotas localizadas y 89 iframes de Vimeo sustituidos por
  miniatura + enlace.
- `npm run audit:data` y `npm run verify:offline` en el workflow diario.

### [v1.0.0] — 2026-11-20

- Primera release completa del hub editorial y social.
- 199 noticias, 183 fichas de archivo y 184 redirecciones 301.
- 53 entrevistas, 94 piezas de encuentros y 7 eventos.
- 243 publicaciones de Instagram, 133 vídeos de YouTube y 72 de TikTok.
- Diseño “Revista-cartel” con cabeceras de color, títulos alineados y hover unificado.
- Búsqueda Pagefind, sitemap, RSS, JSON-LD y auditoría Lighthouse 92/100/100/100.
- Build diario en GitHub Actions y despliegue estático en IONOS.

---

## 📄 Licencia

Copyright © 2026 Vocento. Todos los derechos reservados. Consulta [`LICENSE.txt`](LICENSE.txt).

---

## 📚 Documentación

- [`AGENTS.md`](AGENTS.md) — arquitectura, diseño y reglas de desarrollo.
- [`PRODUCT.md`](PRODUCT.md) — contexto de producto.
- [`docs/plans/plan-maestro.md`](docs/plans/plan-maestro.md) — plan de producto, SEO y diseño.
