#!/usr/bin/env node
/* ============================================================================
   compilar-tailwind.mjs — reemplaza el CDN de Tailwind por una hoja compilada
   ----------------------------------------------------------------------------
   POR QUÉ. Las páginas de `public/` cargaban `https://cdn.tailwindcss.com`, que
   descarga ~400 KB de JavaScript y compila las clases EN EL NAVEGADOR en cada
   visita. Eso bloquea el pintado y castiga LCP y CLS, que son dos de los tres
   Core Web Vitals (pendiente 10 de la bitácora). Una hoja compilada con sólo
   las clases que la página usa pesa 15–25 KB, se cachea y no ejecuta nada.

   QUÉ HACE. Lee una página de `public/`, le saca el objeto `tailwind.config`
   que trae escrito adentro (las fuentes y los colores de marca), compila con
   el CLI de Tailwind v3 —la misma versión que sirve el CDN— apuntando el
   `content` a esa página, y escribe `public/assets/css/<pagina>.css`.
   NO toca el HTML: el reemplazo del `<script>` del CDN por el `<link>` se hace
   a mano, para verlo en el diff.

   CÓMO SE USA.
     node scripts/compilar-tailwind.mjs index
     node scripts/compilar-tailwind.mjs prestadores guias ecosistema

   OJO, TRES TRAMPAS DEL MÉTODO:
   - Tailwind v3, no v4. El repo tiene v4 en `node_modules` porque lo usa Astro,
     pero el CDN sirve v3 y las dos no generan lo mismo (cambian el preflight y
     el color de borde por defecto). Este script instala v3 aparte, en el
     directorio temporal del sistema, y NO toca el `node_modules` del repo, que
     está versionado entero.
   - Clases armadas en tiempo de ejecución (`` `text-${x}` ``) no las ve el
     escáner. Antes de pushear hay que renderizar la página antes y después y
     comparar los píxeles; si cambia algo que no sea una foto que rota, falta
     una clase y hay que sumarla al `safelist` del config de la página.
   - Si se agregan clases nuevas de Tailwind al HTML, hay que volver a correr
     esto. Está anotado en el comentario que queda en el `<head>` de la página.
   - El `content` tiene que incluir los .js locales que la página carga, no sólo
     el HTML. `public/footer.js` arma el pie de cinco páginas con clases de
     Tailwind escritas adentro: si se compila sin él, el pie se publica sin
     estilos. Esto lo resuelve solo el script, leyendo los `src=` del HTML.
   ========================================================================== */
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
const TALLER = join(tmpdir(), 'tailwind3-patagonia');

/* El objeto `tailwind.config = { … }` escrito en el <head> de la página.
   Se recorta contando llaves, no con una expresión regular: adentro hay
   llaves anidadas y comillas con almohadillas de color. */
function configDeLaPagina(htmlCrudo) {
  /* Los comentarios de <head> se sacan primero: desde que el reemplazo deja
     escrito en la pagina por que ya no esta el CDN, la palabra `tailwind.config`
     puede aparecer adentro de un comentario y el recorte por llaves agarraba
     texto en prosa y rompia el config generado. */
  const html = htmlCrudo.replace(/<!--[\s\S]*?-->/g, '');
  const i = html.indexOf('tailwind.config');
  if (i === -1) return null;
  const abre = html.indexOf('{', i);
  if (abre === -1) return null;
  let nivel = 0;
  for (let j = abre; j < html.length; j++) {
    if (html[j] === '{') nivel++;
    else if (html[j] === '}' && --nivel === 0) return html.slice(abre, j + 1);
  }
  return null;
}

/* Los .js locales que la página carga: ahí también hay clases de Tailwind
   (`public/footer.js` arma el pie de cinco páginas). Se ignoran los de
   Cloudflare (`/cdn-cgi/`), que no existen en el repo. */
function jsLocales(html) {
  const rutas = [];
  for (const m of html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)) {
    const src = m[1];
    if (/^https?:|^\/\/|^\/cdn-cgi\//.test(src)) continue;
    const ruta = join(RAIZ, 'public', src.replace(/^\//, ''));
    if (existsSync(ruta)) rutas.push(ruta);
  }
  return rutas;
}

function prepararTaller() {
  if (existsSync(join(TALLER, 'node_modules', 'tailwindcss', 'package.json'))) return;
  mkdirSync(TALLER, { recursive: true });
  writeFileSync(join(TALLER, 'package.json'), JSON.stringify({ name: 'taller-tw3', private: true }));
  console.log('Instalando el CLI de Tailwind v3 en ' + TALLER + ' (una sola vez)…');
  execSync('npm install tailwindcss@3 --no-audit --no-fund', { cwd: TALLER, stdio: 'inherit' });
}

function compilar(pagina) {
  const htmlRuta = join(RAIZ, 'public', pagina + '.html');
  if (!existsSync(htmlRuta)) { console.error(`✗ ${pagina}: no existe public/${pagina}.html`); return false; }
  const html = readFileSync(htmlRuta, 'utf8');
  /* El tema sale del <head> de la página mientras el CDN siga ahí. Una vez
     reemplazado por la hoja compilada, el objeto ya no está en el HTML y vive
     en scripts/tailwind/tema-<pagina>.cjs, que es lo que se lee entonces. */
  const guardado = join(RAIZ, 'scripts', 'tailwind', `tema-${pagina}.cjs`);
  const tema = configDeLaPagina(html);
  const temaGuardado = !tema && existsSync(guardado);

  writeFileSync(join(TALLER, 'entrada.css'), '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
  const base = tema ? tema : temaGuardado ? `require(${JSON.stringify(guardado)})` : '{}';
  const fuentes = [htmlRuta, ...jsLocales(html)];
  const cfg = `module.exports = Object.assign(${base}, { content: ${JSON.stringify(fuentes)} });\n`;
  writeFileSync(join(TALLER, `tw.${pagina}.cjs`), cfg);

  const salida = join(RAIZ, 'public', 'assets', 'css', pagina + '.css');
  mkdirSync(join(RAIZ, 'public', 'assets', 'css'), { recursive: true });
  execSync(`npx tailwindcss -c tw.${pagina}.cjs -i entrada.css -o ${JSON.stringify(salida)} --minify`,
           { cwd: TALLER, stdio: ['ignore', 'ignore', 'pipe'] });
  const kb = (statSync(salida).size / 1024).toFixed(1);
  const extra = fuentes.length > 1 ? ` · +${fuentes.length - 1} js` : '';
  console.log(`✓ ${pagina}: public/assets/css/${pagina}.css · ${kb} KB${extra}` + (tema ? '' : temaGuardado ? `  (tema de scripts/tailwind/tema-${pagina}.cjs)` : '  (sin tema propio: valores por defecto de Tailwind)'));
  return true;
}

const paginas = process.argv.slice(2);
if (!paginas.length) {
  console.error('Uso: node scripts/compilar-tailwind.mjs <pagina> [pagina…]   (sin el .html)');
  process.exit(1);
}
prepararTaller();
let fallo = false;
for (const p of paginas) if (!compilar(p)) fallo = true;
process.exit(fallo ? 1 : 0);
