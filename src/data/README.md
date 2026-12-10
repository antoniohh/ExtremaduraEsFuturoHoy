# Fuente de verdad

Todo lo que se publica en el sitio sale de esta carpeta. Cuatro ficheros de
datos, un comando de captura y una comprobación.

## Ficheros

| Fichero | Qué es | Se actualiza |
|---|---|---|
| `noticias-hoy.json` | Piezas de HOY: entrevistas y encuentros de 2025–2026 (39). | `npm run sync`, cada día |
| `ediciones.json` | Las 183 piezas del WordPress original (2021–2025), con su contenido. | Congelado |
| `videos.json` | Vídeos del canal de YouTube, con miniatura local (135). | `npm run sync`, cada día |
| `encuentros.json` | Catálogo de encuentros: 7 eventos, 89 ediciones con vídeo y 3 crónicas. | Congelado |
| `sync-status.json` | Última ejecución del sync. | `npm run sync` |
| `raw/` | Evidencia cruda de la gran captura de noviembre (WordPress, HOY y Vimeo). | No se toca |

## Cómo funciona el sync

`npm run sync` hace dos cosas y nada más:

1. **HOY.** Lee la temática del proyecto y todas las páginas del perfil del
   autor, compara con `noticias-hoy.json` y solo entra a buscar las piezas
   nuevas. Cada pieza se clasifica en `entrevista` o `encuentro`, se descarga
   su imagen y se guarda con procedencia. Lo ya guardado no se toca nunca.
2. **YouTube.** Lee el RSS oficial del canal (atributos XML `@_href` y `@_url`, con fallback a `hqdefault.jpg`) y añade los vídeos que falten, descargando o reutilizando su miniatura local en `public/media/youtube/`.

Si una fuente falla, se conserva lo que hay y se deja un aviso en
`sync-status.json`. Ninguna ejecución puede reducir el número de registros.

## Clasificación

Solo hay dos tipos de pieza. La URL de cada ficha del archivo sale del tipo:

```text
entrevista → /entrevistas/[slug]/
encuentro  → /encuentros/[slug]/
```

`/ediciones/` lista todo —congelado más lo nuevo de HOY— agrupado por año, así
que la sección crece sola con el sync.

## Reglas

1. Los JSON son la fuente de verdad: viven en Git.
2. `npm run sync` nunca borra un registro ya guardado.
3. Toda pieza y todo vídeo nuevo llevan `provenance` con su URL de origen y su
   fecha de captura.
4. Las imágenes servidas viven en `public/media/`.
5. Si `npm run validate` falla, no se publica.

## Comandos

```bash
npm run sync      # HOY + RSS de YouTube
npm run validate  # esquemas, duplicados, imágenes y mínimos
npm run build     # .htaccess + Astro + Pagefind
```
