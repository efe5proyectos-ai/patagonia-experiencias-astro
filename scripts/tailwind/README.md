# Las hojas de Tailwind compiladas de `public/`

Las páginas sueltas de `public/` cargaban `https://cdn.tailwindcss.com`: unos
400 KB de JavaScript que **compilan las clases en el navegador en cada visita**,
bloqueando el pintado. Eso castiga LCP y CLS, que son dos de los tres Core Web
Vitals, y es el pendiente 10 de `docs/seo-bitacora.md`.

Hoy cada una de esas páginas carga su propia hoja compilada desde
`public/assets/css/<pagina>.css`: entre 6 y 28 KB sin minificar, 2 a 6 KB
comprimidos, y sin ejecutar nada.

## Regenerar una hoja

Hay que hacerlo **cada vez que se agregan clases nuevas de Tailwind al HTML de
la página** (o al `.js` que la página carga): si no, la clase nueva no tiene
regla y el estilo no aparece.

    node scripts/compilar-tailwind.mjs <pagina>          # sin el .html
    node scripts/compilar-tailwind.mjs index prestadores # o varias juntas

Páginas con hoja propia (al 30/11/2026): `index`, `prestadores`, `ecosistema`,
`privacidad`, `terminos`, `aike`, `billetera-turista`, `manual-prestador`,
`guias`.

## El tema de cada página

El objeto `tailwind.config` (las fuentes y los colores de marca) venía escrito
en el `<head>` junto al `<script>` del CDN. Cuando el CDN se saca, ese objeto
deja de estar en el HTML, así que se muda a `scripts/tailwind/tema-<pagina>.cjs`
y el script lo lee de ahí. **No hay que cambiarle ningún valor al mudarlo.**
`aike` no tenía objeto propio: usa el tema por defecto de Tailwind, igual que
con el CDN.

## Zona prohibida

`public/patagonia-experiencias.html` (el buscador y el checkout) y
`pago-confirmado`/`pago-pendiente`/`pago-rechazado` **siguen con el CDN y no se
tocan**: son el flujo de pago. La copia vieja `patagonia-experiencias_v11.html`
responde 301 y tampoco hace falta tocarla.

## Las cinco trampas del método, todas aprendidas rompiendo algo

1. **Tailwind v3, no v4.** El CDN sirve v3; el `node_modules` del repo tiene v4
   porque la usa Astro, y las dos no generan lo mismo (cambian el preflight y el
   color de borde por defecto). El script instala v3 aparte, en el directorio
   temporal del sistema, y **no toca el `node_modules` del repo**, que está
   versionado entero.
2. **El `content` tiene que incluir los `.js` locales que la página carga.**
   `public/footer.js` arma el pie de cinco páginas con clases escritas adentro:
   compilado sin él, el pie se publica sin estilos. El script lo resuelve solo,
   leyendo los `src=` del HTML.
3. **El `<link>` va DESPUÉS de Font Awesome.** El CDN inyectaba su `<style>` al
   final del `<head>`, así que le ganaba el empate de especificidad; con la hoja
   antes, los iconos cambian de alto.
4. **El comentario que queda en el `<head>` no debe nombrar ninguna clase ni
   decir `tailwind.config`.** El escáner de Tailwind lee el archivo entero,
   comentarios incluidos, así que una clase nombrada en prosa se mete en la hoja;
   y el recorte del config por llaves agarraba el texto del comentario y
   generaba un config roto (desde el 30/11 el script saca los comentarios antes
   de buscarlo, pero la regla sigue valiendo).
5. **Hay que verificar con píxeles, no leyendo.** Las clases armadas en tiempo
   de ejecución (`` `text-${x}` ``) no las ve el escáner. Antes de pushear:
   renderizar la página con Chromium **antes y después** a 1280 y 390 px,
   comparar alturas y conteo de enlaces, y listar las clases del DOM que no
   tienen ninguna regla CSS — recorriendo también las reglas de adentro de los
   `@media`, si no da falsos positivos con todas las `sm:`/`md:`/`lg:`. Si falta
   una clase, va al `safelist` del tema de esa página.

## Caché

`public/_headers` le pone `Cache-Control: public, max-age=3600, must-revalidate`
a `/assets/css/*`. Es una hora a propósito y no más: **los archivos no llevan
hash en el nombre**, así que un caché largo deja estilos viejos servidos después
de regenerar una hoja. Si alguna vez se les pone hash, ahí sí conviene un año
con `immutable`.
