# Resolución: fuente de verdad y conservación de datos

**Fecha:** 23 de noviembre de 2026
**Proyecto:** Extremadura es Futuro HOY
**Ámbito:** auditoría de fuentes, captura completa, catálogo de encuentros y controles de integridad
**Estado:** ejecutado y verificado · pendiente de commit, copia externa y apagado de WordPress

> **Nota posterior (26-11-2026):** este documento es un registro con fecha. Desde
> entonces el sitio se redujo a cuatro secciones (Entrevistas, Encuentros, Vídeos
> y Ediciones), Instagram y TikTok se eliminaron por decisión del responsable, el
> gestor pasó de pnpm a npm y las fichas del archivo viven en
> `/entrevistas/[slug]/` y `/encuentros/[slug]/`. Los conteos de piezas sociales
> de este informe ya no se corresponden con el sitio actual.


---

## 1. Motivo

La revisión del 20 de noviembre verificó que el sitio funcionaba con los datos
del repositorio, pero no que la captura estuviera completa ni que el sitio
pudiera reconstruirse sin el WordPress antiguo. La auditoría del 23 de noviembre
confirmó que faltaban datos y que no existía una capa de conservación.

Este documento registra el problema, las decisiones tomadas, la arquitectura
resultante, la ejecución y las comprobaciones.

---

## 2. Hallazgos de la auditoría

### 2.1 Faltaban 22 piezas de HOY

El script `sync` solo leía la primera página del perfil del autor y la temática,
que únicamente expone las 16 piezas más recientes. El perfil tenía tres páginas
y 39 URLs.

| Concepto | Antes | Real |
|---|---:|---:|
| Piezas de HOY capturadas | 16 | 38 |
| Piezas de HOY no capturadas | — | 22 |
| Noticias totales | 199 | 221 |
| Cobertura de HOY | 2026-04-28 → 2026-11-17 | 2025-06-02 → 2026-11-17 |

Las 22 ausentes estaban publicadas entre junio de 2025 y abril de 2026 y siguen
disponibles en HOY. No se perdió contenido de forma irreversible.

### 2.2 Dependencias remotas y enlaces rotos

| Elemento | Cantidad | Consecuencia |
|---|---:|---|
| Miniaturas de YouTube en `i.ytimg.com` | 133 | Dependencia externa |
| Imágenes remotas dentro del contenido | 27 | 9 del WordPress antiguo y 18 de CDN de HOY |
| Iframes de Vimeo | 89 | Carga de terceros al abrir la ficha |
| Enlaces al WordPress antiguo | 11 | 404 al borrar WordPress |
| Imágenes con `srcset` remoto | 9 | Cargas al WordPress antiguo |

### 2.3 Datos sin conservación

- No había snapshots crudos de las fuentes.
- No había ID de WordPress, shortcode de Instagram ni ID de TikTok en los JSON.
- No había fecha de captura en Instagram, YouTube ni TikTok.
- No había manifiesto de assets ni hashes.
- No había procedencia por registro.
- No había prueba de build sin red.
- El workflow se llamaba “Sync HOY + YouTube”, pero solo ejecutaba HOY.
- Si HOY fallaba, el build continuaba con datos antiguos sin avisar.
- TikTok estaba congelado en abril de 2025: 72 de 225 vídeos.

### 2.4 Estado del WordPress

Consulta directa del 23 de noviembre:

| Recurso | Total | Capturado |
|---|---:|---:|
| Posts | 183 | 183 |
| Páginas | 8 | 8 |
| Media accesible | 185 | 185 originales |
| Categorías | 2 | 2 |
| Usuarios | 2 | 2 |
| Comentarios | 0 | 0 |
| “Ediciones anteriores” | 89 sesiones | 89 |

La API declara 245 adjuntos, pero solo 185 son accesibles sin autenticación.
Los 60 restantes no son públicos o pertenecen a la plantilla.

---

## 3. Decisiones tomadas

1. **WordPress se apaga cuando todo esté capturado, copiado y probado.**
2. **Vimeo:** solo enlace y miniatura. No se descargan los vídeos.
3. **TikTok:** sin API. Se guardan las portadas disponibles y se enlaza al vídeo.
4. **Instagram:** sin API. Se guarda la imagen y se enlaza a la publicación.
5. **HOY:** el contenido es propio. Se guardan titular, extracto e imagen, y la
   noticia se lee en `hoy.es`.
6. **`src/data` es la fuente de verdad**, con un fichero por conjunto de datos y
   nombres explícitos.
7. **Los encuentros se catalogan por tipo**, sin mezclar sesiones, eventos y
   crónicas.

---

## 4. Arquitectura resultante

### 4.1 Capas

```text
L0  src/data/raw/        Respuestas crudas e inmutables
L1  src/data/*.json      Registros normalizados, con procedencia
L2  public/media/        Assets locales, con manifiesto y hash
L3  dist/                Derivado; se puede borrar y reconstruir
```

La fuente de verdad es **L0 + L1 + L2**. `dist/` nunca lo es.

### 4.2 Ficheros canónicos

| Fichero | Contenido | Registros | Origen | Actualización |
|---|---|---:|---|---|
| `noticias-hoy.json` | HOY 2025–2026 | 38 | `hoy.es` | `npm run sync` |
| `noticias-archivo.json` | WordPress 2021–2025 | 183 | REST del WordPress | Manual |
| `instagram.json` | Instagram | 243 | Caché de Smash Balloon | Manual |
| `youtube.json` | YouTube | 133 | Caché de Smash Balloon | Manual |
| `tiktok.json` | TikTok | 72 | Caché del plugin | Manual |
| `encuentros.json` | Catálogo de encuentros | 99 | WordPress + HOY + manual | Manual |
| `sync-status.json` | Última sincronización | 1 | Script | `npm run sync` |
| `media-manifest.json` | Assets con hash y dimensiones | 1.915 | `public/media` | `npm run localize:media` |
| `manifest.json` | Totales y comprobaciones | — | `npm run audit:data` | `npm run audit:data` |
| `gaps.json` | Huecos conocidos | 6 | Auditoría | Manual |

La explicación operativa está en `src/data/README.md`.

### 4.3 Procedencia

Cada registro incorpora:

```jsonc
"provenance": {
  "source": "hoy | wordpress | instagram | youtube | tiktok | vimeo | manual",
  "sourceId": "1834",
  "sourceUrl": "https://...",
  "capturedAt": "2026-11-23T00:00:00.000Z",
  "method": "rest | html-jsonld | ajax-cache | html-parse | manual",
  "rawRef": "src/data/raw/...",
  "contentHash": "sha256:..."
}
```

Y cada asset referencia su ruta local, hash, bytes y dimensiones.

### 4.4 Capa cruda

```text
src/data/raw/
├── wordpress/2026-11-23/     183 posts, 8 páginas, 185 media originales,
│                             categorías, usuarios, HTML de Ediciones anteriores
├── hoy/2026-11-23/           temática, 3 páginas de autor, HTML de 38 piezas
├── vimeo/2026-11-23/         89 respuestas oEmbed
└── encuentros-eventos-manual.json
```

- 210 archivos de WordPress con hash y 62,3 MB.
- 343 archivos crudos en total.
- El manifiesto `capture.json` se reconstruye sobre todos los archivos presentes,
  no solo sobre los descargados en la última pasada.

---

## 5. Catálogo de encuentros

`encuentros.json` distingue tres tipos:

| Tipo | Registros | Descripción | Enlace |
|---|---:|---|---|
| `evento` | 7 | Cita con página propia, cartel y ponentes | `/encuentros/[slug]/` |
| `edicion` | 89 | Sesión histórica grabada, con ponente, cargo y Vimeo | `/noticias/[slug]/` + Vimeo |
| `cronica` | 3 | Pieza sobre un foro o encuentro sin sesión grabada | `/noticias/[slug]/` |

Las 89 ediciones se extrajeron de la página “Ediciones anteriores” y se
cruzaron una a una con su ficha del archivo:

- 89/89 con `articleSlug`.
- 89/89 con `vimeoId`.
- 89/89 con miniatura local.
- 0 duplicados.
- 0 iframes de Vimeo en el sitio construido.

La página `/encuentros/` muestra los 7 eventos, las 89 ediciones agrupadas por
año y las 3 crónicas. El contador de citas es 96 (89 ediciones + 7 eventos); las
crónicas se muestran aparte.

---

## 6. Ejecución

### 6.1 Scripts nuevos

| Script | Función |
|---|---|
| `snapshot-wordpress.ts` | Congela posts, páginas, media, categorías, usuarios y HTML de ediciones |
| `build-encuentros.ts` | Construye el catálogo de 99 registros |
| `enrich-data.ts` | Añade IDs, procedencia y hashes |
| `localize-media.ts` | Localiza imágenes, reescribe enlaces y genera el manifiesto |
| `localize-vimeo.ts` | Sustituye iframes por miniatura + enlace y guarda oEmbed |
| `audit-data.ts` | Valida conteos, procedencia, assets, enlaces y huecos |
| `verify-offline.ts` | Comprueba que `dist/` no tenga assets remotos |

### 6.2 Scripts actualizados

- `sync.ts`: paginación del autor, *upsert* por URL, HTML crudo, procedencia,
  fallo explícito si HOY no devuelve datos y prohibición de reducir el número de
  piezas.
- `validate.ts`: valida los seis conjuntos y el estado de sincronización.
- `build-htaccess.ts`, `import-archive.ts`, `import-social.ts`,
  `import-tiktok.ts` y `localize-content-images.ts`: adaptados a los nuevos
  nombres.
- `src/lib/schema.ts`: añade `provenance`, `media`, `Encuentro` y los tipos
  `evento` / `edicion` / `cronica`.
- `src/lib/data.ts`: carga los nuevos ficheros y deriva eventos, ediciones y
  crónicas.
- `src/pages/encuentros/index.astro`: nueva página basada en el catálogo.
- `src/styles/global.css`: fachada visual de Vimeo.

### 6.3 Workflow diario

```text
npm run sync
npm run localize:media
npm run validate
npm run audit:data
npm run build
npm run verify:offline
```

El paso “Sync HOY + YouTube” se sustituyó por “Sync HOY”. El workflow falla si
la fuente no responde o si la integridad no se cumple.

---

## 7. Resultado

### 7.1 Conteos finales

| Concepto | Total |
|---|---:|
| Noticias | 221 |
| HOY | 38 |
| Archivo WordPress | 183 |
| Entrevistas | 73 |
| Reportajes | 54 |
| Piezas de encuentros (noticias) | 94 |
| Registros de encuentro | 99 |
| Eventos | 7 |
| Ediciones con vídeo | 89 |
| Crónicas | 3 |
| Instagram | 243 |
| YouTube | 133 |
| TikTok | 72 |
| Piezas sociales | 448 |
| Assets locales | 1.915 |
| Peso del media | 73,2 MB |
| Páginas HTML | 207 |
| Redirecciones 301 | 184 |

### 7.2 Medios locales

- 0 imágenes remotas en el sitio construido.
- 0 iframes remotos.
- 0 `srcset` remoto.
- 0 enlaces al WordPress antiguo dentro del contenido.
- 295 URLs de origen mapeadas a archivos locales.
- 27 imágenes de contenido, 133 miniaturas de YouTube, 49 retratos de edición y
  89 miniaturas de Vimeo.

### 7.3 Comprobaciones

| Comprobación | Resultado |
|---|---|
| `npm run check` | 0 errores, 0 avisos |
| `npm run validate` | 221 noticias y 99 encuentros válidos con Zod |
| `npm run audit:data` | Fuente de verdad íntegra |
| `npm run build` | 207 páginas, Pagefind operativo |
| `npm run verify:offline` | 0 imágenes y 0 iframes remotos |
| Build con red bloqueada | Correcto |

La prueba de red se hizo con `NODE_OPTIONS=--require` y un bloqueador de
`fetch`, `http` y `https`. El build terminó sin acceder a ninguna fuente.

---

## 8. Huecos conocidos

Están registrados en `src/data/gaps.json`:

| Conjunto | Situación | Decisión |
|---|---|---|
| TikTok | 72 de 225 vídeos | Sin API no se puede listar el resto; se conservan los 72 con portada y enlace |
| Instagram / YouTube | No se guardaron las respuestas AJAX originales | La copia de conservación es el JSON canónico y las imágenes locales |
| Vimeo | 2 vídeos privados sin miniatura | Se usa la imagen de la ficha como fachada |
| Media WordPress | 60 adjuntos no accesibles | No afectan al sitio; los 185 usados están locales |
| HOY | Sin cuerpo completo | Se lee en `hoy.es`, como se acordó |

No se ha inventado ningún dato para cubrir estos huecos.

---

## 9. Copia de seguridad

Copia local creada fuera del repositorio:

```text
../extremadura-es-futuro-hoy-data-v1.1.0-2026-11-23.tar.zst   (127 MB)
../extremadura-es-futuro-hoy-data-v1.1.0-2026-11-23.tar.zst.sha256
```

SHA-256:

```text
e4adc4df872447ce0cb3f3e16d421a4923b6f7c707367987144d6156fe2213ed
```

Contenido: `src/data/` y `public/media/` (2.291 entradas en el tar).

Restauración:

```bash
sha256sum -c extremadura-es-futuro-hoy-data-v1.1.0-2026-11-23.tar.zst.sha256
tar --zstd -xf extremadura-es-futuro-hoy-data-v1.1.0-2026-11-23.tar.zst
npm run audit:data && npm run build && npm run verify:offline
```

---

## 10. Pendiente para apagar WordPress

1. **Commit** de los cambios (125 entradas en el working tree en el momento de
   la auditoría). No se ha creado ningún tag.
2. **Segunda copia** del tar en disco externo o como asset de un release.
3. **Prueba de restauración** en un clon limpio, sin red.
4. **Comprobación final** de conteos y páginas.
5. **Apagado de WordPress**, manteniéndolo en solo lectura 90 días.
6. **Verificación** de que las 184 redirecciones siguen activas y de que ningún
   enlace interno apunta al WordPress.

WordPress sigue intacto. No se debe apagar hasta completar los puntos 1 a 4.

---

## 11. Criterios que quedan establecidos

- Ninguna captura puede reducir el número de registros existentes.
- `sync` falla si HOY no devuelve datos; no publica datos viejos en silencio.
- Todo registro nuevo debe llevar procedencia.
- Todo asset nuevo debe entrar en `media-manifest.json`.
- El build debe funcionar sin red.
- `npm run audit:data` y `npm run verify:offline` son obligatorios en CI.
- Las URLs públicas no cambian al renombrar ficheros de datos.
- Los huecos se documentan; no se rellenan con suposiciones.

---

## 12. Referencias

- `docs/plans/base-de-verdad.md` — plan original y estado de ejecución.
- `src/data/README.md` — guía de la fuente de verdad.
- `src/data/manifest.json` — totales y comprobaciones.
- `src/data/gaps.json` — huecos conocidos.
- `src/data/media-manifest.json` — inventario de assets.
- `src/data/raw/` — evidencia cruda.
- `AGENTS.md` y `README.md` — documentación actualizada.
