# 🤖 AGENTS.md — Arquitectura, contenido y guía de desarrollo

Este documento define la arquitectura, las restricciones y las decisiones de diseño de **Extremadura es Futuro HOY** para cualquier persona o agente de IA que trabaje en el repositorio.

---

## 1. Principios y restricciones

> [!IMPORTANT]
> El sitio es **estático**. No hay backend, base de datos, sesiones ni panel de administración.

- **Astro 7** con salida estática. **No React**, no islas, no SPA.
- **TypeScript estricto**, **Tailwind CSS 4**, **Lucide**, **Pagefind**, **Zod** y **Sharp**.
- **Node.js 22+** y **npm 10+**.
- El contenido vive en JSON versionado. Las imágenes viven en `public/media/` y también se versionan.
- El build diario **no depende del WordPress antiguo**. Los scripts `import:*` son de recuperación puntual.
- No se inventan cifras, testimonios, clientes, premios ni resultados.
- No se republica el texto íntegro de HOY sin acuerdo. Las piezas de 2026 enlazan al artículo original.
- El archivo 2021–2025 sí tiene ficha propia porque se recuperó del WordPress del proyecto.
- El tag `v1.0.0` lo crea el responsable del repositorio. El agente **no debe crear tags**.

---

## 2. Arquitectura

```text
HOY (temática + autor) ──┐
RSS del canal de YouTube ─┴─► npm run sync ─► src/data/*.json
                                              + public/media/
WordPress 2021-2025 ──► ediciones.json (congelado)
Encuentros ──► encuentros.json (congelado)

npm run validate ─► npm run build ─► dist/ ─► GitHub Actions ─► IONOS
```

### Flujo de publicación

1. GitHub Actions se ejecuta a las **01:00 Europe/Madrid**, con `workflow_dispatch` o push.
2. `npm run sync` añade las **piezas nuevas de HOY** y los **vídeos nuevos del canal**. Nunca borra lo ya guardado.
3. `npm run validate` comprueba esquemas, duplicados, imágenes y mínimos.
4. Si hay cambios, el workflow **commitea los JSON y las imágenes nuevas** al repositorio con `[skip ci]`. Sin este paso, lo capturado solo viviría en la web publicada y podría perderse cuando HOY retire la pieza.
5. `npm run build` genera `.htaccess`, HTML, sitemaps, RSS y Pagefind.
6. El artefacto `dist` se despliega en IONOS por FTP/SFTP.

### Regla de oro

**Solo hay dos capturas automáticas: HOY y el RSS de YouTube.** Todo lo demás
(`ediciones.json`, `encuentros.json`) está congelado y se edita a mano si algún
día hace falta. Instagram y TikTok están fuera del sitio como secciones: no hay
scripts ni datos para ellos. Los enlaces externos a las tres redes se mantienen
en el footer y en el menú móvil.

---

## 3. Stack y comandos

| Capa | Tecnología |
| :--- | :--- |
| Framework | Astro 7 |
| Lenguaje | TypeScript 6 |
| Estilos | Tailwind CSS 4 |
| Iconos | `@lucide/astro` |
| Búsqueda | Pagefind 1.6 |
| Validación | Zod 4 |
| Imágenes | Sharp |
| Fechas | date-fns 4 |
| Automatización | GitHub Actions |
| Hosting | IONOS estático |

```bash
npm install        # instala con package-lock.json
npm run dev        # http://localhost:4321
npm run sync       # HOY + RSS de YouTube (diario, incremental)
npm run validate   # esquemas, duplicados, imágenes y mínimos
npm run check      # Astro + TypeScript
npm run build      # .htaccess + Astro + Pagefind
npm run preview    # sirve el build final
```

Antes de terminar cualquier cambio:

```bash
npm run check && npm run validate && npm run build
```

---

## 4. Datos y modelos

### Ficheros

| Fichero | Contenido | Volumen |
| :--- | :--- | ---: |
| `src/data/noticias-hoy.json` | HOY, crece con el sync diario | 39 |
| `src/data/ediciones.json` | Archivo WordPress 2021–2025, congelado | 183 |
| `src/data/videos.json` | Vídeos del canal, crece con el sync diario | 135 |
| `src/data/encuentros.json` | Catálogo de encuentros, congelado | 99 |
| `src/data/sync-status.json` | Última sincronización | — |
| `src/data/raw/` | Evidencia cruda de la gran captura de noviembre | — |

### Totales editoriales

- **222 piezas** = 39 HOY + 183 ediciones.
- **93 entrevistas**.
- **129 encuentros**.
- Solo existen esos dos tipos: no hay “reportaje”.
- **99 registros de encuentro**: 7 eventos con página, 89 ediciones con vídeo y 3 crónicas.
- **205 páginas** generadas.

### Esquema de artículo

Campos principales en `src/lib/schema.ts`:

```ts
type Article = {
  id: string;
  source: "hoy" | "archive";
  sourceUrl: string;
  href: string;              // externo en HOY; interno en archivo
  title: string;
  excerpt: string;
  contentHtml: string;       // solo archivo
  image: string;
  imageWidth: number;
  imageHeight: number;
  authorName: string;
  authorUrl: string;
  section: string;
  categories: string[];
  publishedAt: string;
  modifiedAt: string;
  kind: "entrevista" | "encuentro";
  tags: string[];
  featured: boolean;
  fetchedAt: string;
};
```

### Clasificación

Solo hay dos tipos de pieza: `entrevista` y `encuentro`.

- **HOY 2025–2026**
  - `encuentro` si la URL o el título contienen `encuentro` o `foro`, termina en `-ga.html` o el título incluye “así fue el encuentro” / “charla-coloquio”.
  - `entrevista` en el resto.
- **Archivo WordPress**
  - categoría `Encuentros` → `encuentro`.
  - títulos con “encuentro”, “foro”, “jornada”, “charla”, “coloquio” o señales de convocatoria (premios, inscripciones, programas, ferias) → `encuentro`.
  - `entrevista` en el resto.
- La URL de cada ficha del archivo sale del tipo: `/entrevistas/[slug]/` o `/encuentros/[slug]/`.

### Encuentros

`encuentros.json` es el catálogo canónico y distingue tres tipos:

- **`evento`** (7): cita con página `/encuentros/[slug]/`, cartel, ponentes y estado.
- **`edicion`** (89): sesión histórica grabada, con ponente, cargo, ficha y vídeo de Vimeo.
- **`cronica`** (3): pieza sobre un foro o encuentro sin sesión grabada.

Campos principales: `id`, `tipo`, `slug`, `title`, `speaker`, `role`, `date`, `time`, `place`, `city`, `province`, `description`, `speakers`, `articleSlug`, `videoUrl`, `vimeoId`, `videoThumbnail`, `image`, `status`, `registrationUrl`, `sourceRefs`, `provenance` y `media`.

Las 89 ediciones están contrastadas con la página “Ediciones anteriores” del WordPress. Los iframes de Vimeo se sustituyen por miniatura local + enlace.

---

## 5. Rutas

| Ruta | Contenido |
| :--- | :--- |
| `/` | Portada: lead, último, río, voces, vídeos, archivo |
| `/entrevistas/` | 93 entrevistas |
| `/entrevistas/[slug]/` | Ficha local de las entrevistas del archivo |
| `/encuentros/` | 129 piezas de encuentro + 89 ediciones con vídeo + 3 crónicas |
| `/encuentros/[slug]/` | Detalle de evento o ficha de encuentro del archivo |
| `/carteles/` | Los 7 carteles de las citas, a lo grande |
| `/videos/` | 135 vídeos de YouTube con miniatura local |
| `/ediciones/` | Archivo completo por año: 222 piezas |
| `/sobre-el-proyecto/` | Proyecto y equipo |
| `/colaboradores/` | Instituciones |
| `/contacto/` | Canales de contacto |
| `/buscar/` | Pagefind (`noindex`) |
| `/rss.xml` | Últimas 30 piezas |
| `/sitemap-index.xml` | Sitemap |

Las páginas legales (`/aviso-legal/`, `/privacidad/`, `/cookies/`, `/accesibilidad/`) son borradores `noindex` y están excluidas del sitemap.

---

## 6. Sistema de diseño

### Paleta

```css
--paper:   #FEF6E3;
--ink:     #141110;
--lemon:   #F9EC2E;
--gold:    #FFD400;
--cyan:    #13C1DB;
--magenta: #F81D97;
--green:   #0E7A3C;
--line:    #D9CDB8;
--muted:   #6B625A;
```

### Tipografía

- **Bebas Neue** — display y titulares.
- **Bodoni Moda** — serif editorial.
- **Archivo Variable** — interfaz y texto.
- **Caveat** — anotaciones.

Las fuentes se autoalojan en `public/fonts/`. No cargar Google Fonts en producción.

### Cabeceras

- `SectionHeader` (Entrevistas, Encuentros, Carteles, Vídeos, Ediciones, Buscar): banda de color con **solo el título grande**; descripción y acciones debajo.

### Título principal de portada

- El H1 completo va dentro de un bloque `bg-lemon` con padding coherente.
- No volver a resaltar solo el nombre: la cobertura debe ser total.
- Los enlaces sobre el bloque amarillo cambian a verde en el hover: debe seguir leyéndose bien.

### Hovers

Todos los enlaces de texto usan `.u-link`, sin subrayado y sin bloque de fondo.
El hover es **solo cambio de color**, con una transición corta:

```css
.u-link {
  --u-link-hover-fg: var(--color-green);
  text-decoration: none;
  transition: color 160ms ease;
}

footer .u-link,
.bg-ink .u-link {
  --u-link-hover-fg: var(--color-lemon);
}

.bg-cyan .u-link,
.bg-magenta .u-link {
  --u-link-hover-fg: var(--color-ink);
}

.bg-green .u-link {
  --u-link-hover-fg: var(--color-lemon);
}
```

El color debe vivir en `@layer utilities` para ganar a las clases `text-*` de
Tailwind:

```css
@layer utilities {
  .u-link:hover,
  .u-link:focus-visible,
  .group:hover .u-link {
    color: var(--u-link-hover-fg);
  }
}
```

No volver a meter bloques de tinta o limón detrás del texto: en la cabecera
quedan como chips y resultan demasiado pesados. Tampoco subrayados con offsets.
Los botones mantienen su hover de fondo propio.

### Componentes

- `Masthead`, `Ticker`, `Footer`
- `SectionHeader`
- `LeadStory`, `NewsRow`, `InterviewCard`
- `EventPoster`, `VideoCard`
- `TypeChip`, `ArrowLink`, `Breadcrumbs`, `ArticleMeta`

---

## 7. SEO

- Canonical autorreferente en todas las páginas indexables.
- Un solo `H1` por página.
- Descripciones ≤ 160 caracteres.
- JSON-LD: `Organization`, `WebSite`, `CollectionPage`, `ItemList`, `NewsArticle`, `Event`, `VideoObject`, `BreadcrumbList`.
- Sitemap automático; se excluyen `/buscar/` y legales.
- `robots.txt` con sitemap.
- `.htaccess` generado con **185 redirecciones 301** (183 piezas + `/ediciones-anteriores/` + `/youtube/` → `/videos/`).
- Imágenes con `alt`, dimensiones, `srcset` y crédito.
- Pagefind indexa 205 páginas.
- No crear páginas de etiquetas vacías ni duplicar listados por query.

---

## 8. Rendimiento y accesibilidad

- Objetivo: LCP ≤ 2,0 s, INP ≤ 200 ms, CLS ≤ 0,05.
- JS inicial mínimo: no hay islas de React.
- Imágenes locales en AVIF/WebP; variantes 480/800/1200 en artículos y archivo.
- `loading="lazy"` salvo la imagen principal; `fetchpriority="high"` en el lead.
- Sin autoplay ni iframes de redes hasta interacción.
- WCAG 2.2 AA: foco visible, teclado, contraste, alt, `prefers-reduced-motion`.
- Lighthouse actual: 92 Performance / 100 Accesibilidad / 100 Buenas prácticas / 100 SEO.

---

## 9. Operación y despliegue

### Workflow

`.github/workflows/build.yml`:

- cron `0 0 * * *` (01:00 en invierno, 02:00 en verano).
- `workflow_dispatch`.
- push a `main`.
- `npm run sync` → `npm run validate` → commit de los datos → `npm run build`.
- artefacto `dist` + deploy FTP.
- El paso de commit usa `permissions: contents: write` y `[skip ci]` en el mensaje para no disparar otra build. Si `main` tiene protección de rama, hay que permitir el push de `github-actions[bot]`.

### Secretos

```text
FTP_SERVER
FTP_USERNAME
FTP_PASSWORD
FTP_REMOTE_DIR
```

### Generación de `.htaccess`

`scripts/build-htaccess.ts` lee `src/data/ediciones.json` y escribe `public/.htaccess` con:
- `ErrorDocument 404`.
- redirección de `/ediciones-anteriores/`.
- 410 para login/register/resetpass.
- 183 redirecciones de piezas antiguas.
- caché y cabeceras de seguridad.

No editar `public/.htaccess` a mano: se regenera en cada build.

---

## 10. Guía para agentes

### Antes de tocar

1. Lee este documento, `PRODUCT.md` y `docs/plans/plan-maestro.md`.
2. Ejecuta `git status` y no sobrescribas cambios ajenos.
3. Comprueba los conteos actuales en `src/data/`.
4. Si el cambio afecta a contenido, revisa si debe actualizarse `README.md` y este archivo.

### Al modificar

- Mantén el estilo visual y los tokens existentes.
- No introduzcas React, jQuery, Bootstrap ni un backend.
- No cambies las fuentes ni los colores sin aprobación.
- No rompas la alineación de `SectionHeader`.
- No cambies el sistema `.u-link`.
- No elimines páginas de archivo ni redirecciones.
- No borres imágenes de `public/media/` sin revisar referencias.
- No añadas dependencias pesadas sin justificarlo.
- No crees tags ni releases en GitHub.

### Después de tocar

```bash
npm run check
npm run validate
npm run build
```

Y revisa:

- 205 páginas.
- 0 incidencias de H1/JSON-LD/descripciones/alt/enlaces.
- 185 redirecciones en `.htaccess`.
- Que `/entrevistas/` no incluya encuentros.
- Que `/encuentros/` incluya los eventos de `encuentros.json` y el archivo.

### Checklist de contenido

- [ ] La noticia tiene título, extracto, fecha, imagen y tipo.
- [ ] La imagen está local y optimizada.
- [ ] La URL no duplica otra.
- [ ] La clasificación es correcta.
- [ ] La redirección antigua existe si viene del WordPress.
- [ ] El JSON valida con Zod.
- [ ] El build genera la página.

---

## 11. Limitaciones conocidas

- **Anuncio de próximas citas:** retirado hasta rediseñar cómo se anuncia sin cartel fijo.
- **Formulario de contacto:** pendiente de conectar.
- **Textos legales:** borradores `noindex`.
- **Fichas de protagonistas y empresas:** planificadas, no implementadas.
- **CMS:** no hay CMS; el contenido editorial se edita en JSON/MDX y Git.
- **Despliegue:** pendiente de configurar los secretos FTP de IONOS.
- **Tamaño del build:** ~35 MB de media local (980 archivos). Las listas usan `loading="lazy"`.

---

## 12. Criterio de aceptación de la v1.4.1

- 222 piezas: 39 HOY + 183 ediciones, repartidas en 93 entrevistas y 129 encuentros.
- 99 registros de encuentro: 7 eventos, 89 ediciones y 3 crónicas.
- 135 vídeos con miniatura local.
- 205 páginas y 185 redirecciones.
- Los 7 carteles visibles en `/carteles/`, con su crónica enlazada sola cuando existe.
- El anuncio de próximas citas está retirado hasta rediseñarlo.
- El sync diario incorpora piezas de HOY y vídeos del canal por RSS (atributos `@_href`/`@_url`, reutilización de imágenes locales y fallback de miniatura) sin borrar nada.
- Cabeceras alineadas y hover unificado.
- `npm run check`, `npm run validate` y `npm run build` en verde.
- Lighthouse: 92/100/100/100.
- Sin incidencias de H1, JSON-LD, descripciones, alt o enlaces internos.

El tag queda reservado al responsable del repositorio.
