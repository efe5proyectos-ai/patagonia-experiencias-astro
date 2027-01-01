// ─────────────────────────────────────────────────────────────
// FECHAS REALES PARA EL SITEMAP (`lastmod` por URL)
//
// Hasta el 01/01/2027 el sitemap declaraba `lastmod: new Date()`: las 331
// URLs decían haberse modificado en el momento del build, o sea todas las
// noches. Google toma el `lastmod` sólo si es "consistente y verificable";
// un archivo donde todo cambia siempre no aporta nada y el buscador lo
// ignora, así que el sitio perdía la única señal que tiene para decirle a
// Google qué página mirar primero.
//
// Acá se arma el mapa `pathname → fecha ISO` con la fecha de verdad:
//   · Fichas (`/experiencias/…` y `/pt-br/experiencias/…`): el
//     `fechaActualizacion` del tour en Firestore. La página en portugués usa
//     la misma fecha a propósito: su precio, sus fotos y su título salen del
//     mismo documento, así que cuando el prestador toca la ficha, la página
//     pt también cambia.
//   · Guías de la revista (`/guias/…`): el `fechaActualizacion` del artículo.
//   · Páginas del repo (las de `public/` y las `.astro` escritas a mano): la
//     fecha del último commit que tocó el archivo, leída de
//     `src/data/fechas-repo.json` porque el git del build de Cloudflare es un
//     clone shallow y miente (ver `scripts/fechas-repo.mjs`).
//   · Listados (`/experiencias/`, `/guias/`, …): la más nueva entre la fecha
//     de su plantilla y la del ítem más reciente que muestran.
//
// REGLAS QUE CONVIENE NO VOLVER A DESCUBRIR:
//  1. Este archivo lo importa `astro.config.mjs`, así que **no puede importar
//     `contenido.js` ni `traducciones.js`**: esos dos leen `import.meta.env`,
//     que en el contexto del config no tiene las variables del build. Por eso
//     lee Firestore por su cuenta (las mismas 20 líneas de `contenido.js`) y
//     los JSON con `readFileSync`, no con `import`.
//  2. Si algo falla —Firestore caído, git sin historia— la función devuelve
//     lo que pudo armar y el resto de las URLs se queda con el `lastmod`
//     global del build, que es el comportamiento viejo. Nunca rompe el build.
//  3. El slug de ficha tiene que salir de `conSlugsUnicos`, igual que en las
//     páginas: si se calcula a mano, las fichas hermanas quedan sin fecha.
// ─────────────────────────────────────────────────────────────
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { conSlugsUnicos } from './slugs.js';

const PROJECT_ID = 'patagonia-experiencias';
const API_KEY = 'AIzaSyDZkeRgN45FkOF8pO2rGxDJA28VZnZ8Ntg';
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/artifacts/patagonia-experiencias-app/public/data`;

const slugificar = (texto) => String(texto || '').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Una fecha sirve si parsea y no está en el futuro (un `fechaActualizacion`
// adelantado haría que Google desconfíe de todo el archivo).
function normalizarFecha(valor) {
  if (!valor) return null;
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return null;
  const ahora = Date.now();
  return new Date(Math.min(d.getTime(), ahora)).toISOString();
}

const masNueva = (a, b) => (!a ? b : !b ? a : (new Date(a) > new Date(b) ? a : b));

// ── Firestore (REST pública, igual que contenido.js) ──
function aplanar(campos = {}) {
  const out = {};
  for (const [k, v] of Object.entries(campos)) {
    const tipo = Object.keys(v)[0];
    if (tipo === 'arrayValue') out[k] = (v.arrayValue.values || []).map((x) => aplanar({ _: x })._);
    else if (tipo === 'mapValue') out[k] = aplanar(v.mapValue.fields);
    else if (tipo === 'integerValue' || tipo === 'doubleValue') out[k] = Number(v[tipo]);
    else out[k] = v[tipo];
  }
  return out;
}

async function leerColeccion(nombre) {
  const docs = [];
  let pageToken = '';
  do {
    const url = `${BASE}/${nombre}?key=${API_KEY}&pageSize=300${pageToken ? `&pageToken=${pageToken}` : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Firestore ${nombre}: HTTP ${res.status}`);
    const json = await res.json();
    for (const d of json.documents || []) docs.push({ id: d.name.split('/').pop(), ...aplanar(d.fields) });
    pageToken = json.nextPageToken || '';
  } while (pageToken);
  return docs;
}

// ── Última fecha de commit de cada archivo del repo ──
//
// **Cloudflare Pages clona con profundidad 1**, y eso es peor que no tener
// git: en un clone shallow el commit de HEAD no tiene padre, así que
// `git log --name-only` informa **todos** los archivos del árbol como si ese
// commit los hubiera creado. O sea que git, en producción, le pone a las 331
// páginas la fecha del último commit — el mismo problema que este archivo
// viene a arreglar, disfrazado de dato bueno. Se midió dos noches seguidas el
// 01/01/2027: 43 páginas con la fecha del commit de esa misma corrida.
//
// Por eso **manda `src/data/fechas-repo.json`**, que genera
// `scripts/fechas-repo.mjs` con el git de verdad de este repo (y con las
// páginas sin commitear fechadas al momento). Git queda sólo para rellenar lo
// que el JSON no tenga, y nunca para pisarlo.
function fechasDelRepo() {
  const mapa = new Map();
  try {
    if (existsSync('./src/data/fechas-repo.json')) {
      const guardadas = JSON.parse(readFileSync('./src/data/fechas-repo.json', 'utf8'));
      for (const [ruta, fecha] of Object.entries(guardadas)) mapa.set(ruta, fecha);
    }
  } catch (e) {
    console.warn(`[sitemap] no se pudo leer fechas-repo.json (${e.message})`);
  }
  // Relleno: páginas que el JSON no lista todavía. En un clone shallow esto
  // devuelve la fecha del último commit para todo, así que sólo se usa para
  // lo que falta.
  try {
    const salida = execFileSync('git', ['log', '--format=%x00%cI', '--name-only', '--no-renames'], {
      encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
    });
    let fecha = null;
    for (const linea of salida.split('\n')) {
      if (linea.startsWith('\0')) { fecha = linea.slice(1).trim(); continue; }
      const ruta = linea.trim();
      if (ruta && fecha && !mapa.has(ruta)) mapa.set(ruta, fecha);
    }
  } catch {
    // Sin git: queda el JSON, que es el caso de producción.
  }
  return mapa;
}

/**
 * @param {{ paginasPublicas?: string[], guiasDeViaje?: string[] }} opciones
 *   Las mismas listas blancas de `astro.config.mjs`, para no repetirlas.
 * @returns {Promise<Map<string,string>>} pathname (con barra como lo escribe
 *   el sitemap) → fecha ISO.
 */
export async function mapaDeFechas({ paginasPublicas = [], guiasDeViaje = [] } = {}) {
  const mapa = new Map();
  const repo = fechasDelRepo();
  const delRepo = (ruta) => normalizarFecha(repo.get(ruta));

  // 1. Páginas sueltas de public/ (el sitemap las escribe SIN barra final).
  for (const nombre of paginasPublicas) {
    const f = delRepo(`public/${nombre}.html`);
    if (f) mapa.set(`/${nombre}`, f);
  }
  // 2. Carpetas de public/ con index.html (con barra final).
  for (const ruta of guiasDeViaje) {
    const f = delRepo(`public/${ruta}index.html`);
    if (f) mapa.set(`/${ruta}`, f);
  }
  // 3. La home: la sirve public/index.html.
  const home = delRepo('public/index.html');
  if (home) mapa.set('/', home);

  // 4. Páginas .astro escritas a mano (las dinámicas [slug] van abajo).
  const astroFijas = [...repo.keys()].filter((r) =>
    r.startsWith('src/pages/') && r.endsWith('.astro') && !r.includes('['));
  for (const ruta of astroFijas) {
    const f = delRepo(ruta);
    if (!f) continue;
    const sinPrefijo = ruta.replace(/^src\/pages\//, '').replace(/\.astro$/, '');
    const pathname = sinPrefijo === 'index' ? '/' : `/${sinPrefijo.replace(/\/index$/, '')}/`;
    if (pathname === '/') continue; // la home la sirve public/index.html
    mapa.set(pathname, f);
  }

  // 5. Fichas y guías, desde Firestore.
  let fichaMasNueva = null;
  let guiaMasNueva = null;
  try {
    const [tours, articulos] = await Promise.all([leerColeccion('tours'), leerColeccion('articulos')]);

    const traducciones = existsSync('./src/data/traducciones-pt.json')
      ? JSON.parse(readFileSync('./src/data/traducciones-pt.json', 'utf8')) : {};

    const activos = tours.filter((d) => d.activo !== false);
    const paraSlugs = activos.map((d) => ({
      slug: d.slug || slugificar(d.titulo || d.id),
      titulo: d.titulo,
      proveedor: d.proveedorNombre || '',
      tourId: d.id || '',
      fecha: normalizarFecha(d.fechaActualizacion) || normalizarFecha(d.fechaCreacion),
    }));
    for (const e of conSlugsUnicos(paraSlugs)) {
      if (!e.fecha) continue;
      mapa.set(`/experiencias/${e.slug}/`, e.fecha);
      fichaMasNueva = masNueva(fichaMasNueva, e.fecha);
      const pt = traducciones[e.slug];
      if (pt?.slugPt) mapa.set(`/pt-br/experiencias/${pt.slugPt}/`, e.fecha);
    }

    for (const a of articulos) {
      if (a.activo === false || a.publicado === false) continue;
      const f = normalizarFecha(a.fechaActualizacion) || normalizarFecha(a.fechaCreacion);
      if (!f) continue;
      mapa.set(`/guias/${a.slug || slugificar(a.titulo || a.id)}/`, f);
      guiaMasNueva = masNueva(guiaMasNueva, f);
    }
  } catch (e) {
    console.warn(`[sitemap] no se pudieron leer las fechas de Firestore (${e.message}): esas URLs usan la fecha del build`);
  }

  // 6. Listados: cambian cuando cambia lo que listan, no cuando se toca la
  //    plantilla. Se quedan con la más nueva de las dos.
  const listado = (pathname, itemMasNuevo) => {
    const f = masNueva(mapa.get(pathname) || null, itemMasNuevo);
    if (f) mapa.set(pathname, f);
  };
  listado('/experiencias/', fichaMasNueva);
  listado('/pt-br/experiencias/', fichaMasNueva);
  listado('/guias/', guiaMasNueva);
  listado('/guias-de-viaje/', guiaMasNueva);

  return mapa;
}
