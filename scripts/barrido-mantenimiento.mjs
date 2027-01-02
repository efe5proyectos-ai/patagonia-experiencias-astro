// ─────────────────────────────────────────────────────────────
// BARRIDO DE MANTENIMIENTO — pendiente 13 de docs/seo-bitacora.md
//
// Es el trabajo que se repite todas las noches y que hasta el 16/11/2026 se
// reescribía de cero en cada corrida. Se corre sin credenciales:
//
//   node scripts/barrido-mantenimiento.mjs
//
// Qué controla, y por qué cada cosa está como está:
//
//  1. Fichas sin meta description en `src/data/meta-es.json`.
//     **La fuente del cruce es Firestore, no el sitemap.** Lección del
//     15/11: el admin publica cuando quiere y el sitemap se regenera en el
//     deploy, así que una ficha cargada después del último build existe en
//     Firestore y no en el sitemap. El sitemap sirve para verificar después
//     de publicar, no para encontrar lo nuevo.
//
//  2. Fichas sin traducción en `src/data/traducciones-pt.json`.
//     **El cruce es sólo por slug único.** Si se acepta la clave base
//     (`pt[slug] || pt[slugBase]`) una ficha hermana queda tapada por su
//     principal: así `trekking-laguna-esmeralda-vertice-expediciones` no
//     aparecía como faltante el 14/11 aunque no tenía página en portugués.
//
//  3. `slugPt` con sufijo `-\d+`. El script de traducción resuelve las
//     colisiones agregando un número, y ahí la URL pierde justo la palabra
//     que distingue una ficha de la otra (caso del 10/11:
//     `rota-galesa-represa-futaleufu-trevelin-2`, que perdió "campo de
//     peônias"). Cambiarlo pide un 301 en `public/_redirects`.
//
//  4. `slugPt` duplicados o faltantes, que serían dos fichas peleándose la
//     misma URL en portugués.
//
//  5. `slugPt` con palabras que quedaron en español o con erratas en los
//     topónimos (caso del 08/11: "puerto-madrid" por "puerto-madryn"). Esto
//     tira falsos positivos a propósito: los nombres propios de lugares van
//     en español igual ("Parque Nacional Los Alerces", "Nant y Fall"). Hay
//     que leerlos, no corregirlos a ciegas.
//
// NO toca nada: sólo lee e imprime. No escribe archivos ni llama a Firebase
// con credenciales (usa la misma API REST pública que `src/lib/contenido.js`).
// ─────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { conSlugsUnicos } from '../src/lib/slugs.js';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API_KEY = process.env.FB_API_KEY || 'AIzaSyDZkeRgN45FkOF8pO2rGxDJA28VZnZ8Ntg';
const BASE = 'https://firestore.googleapis.com/v1/projects/patagonia-experiencias/databases/(default)/documents/artifacts/patagonia-experiencias-app/public/data';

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

const slugificar = (t) => String(t || '').toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const leerJson = (rel) => JSON.parse(fs.readFileSync(path.join(RAIZ, rel), 'utf8'));

/* `src/lib/titulos.js` importa un JSON sin `with { type: 'json' }`: Astro lo
   resuelve por Vite, pero Node a secas lo rechaza. En vez de tocar un archivo
   de producción por una necesidad de tooling, se lo carga acá reemplazando esa
   única línea por la constante leída del mismo JSON. Así el barrido usa SIEMPRE
   el código que publica el sitio, sin copiarlo ni dejarlo derivar. */
async function cargarTitulos() {
  const fuente = fs.readFileSync(path.join(RAIZ, 'src/lib/titulos.js'), 'utf8')
    .replace(/^import escritos from .*$/m,
             `const escritos = ${JSON.stringify(leerJson('src/data/titulos-es.json'))};`);
  const tmp = path.join(RAIZ, 'node_modules', '.titulos-barrido.mjs');
  fs.writeFileSync(tmp, fuente);
  try { return await import('file://' + tmp + '?v=' + Date.now()); }
  finally { fs.rmSync(tmp, { force: true }); }
}
const { tituloLegible, prestadorLegible, ACENTOS_BARRIDO } = await cargarTitulos();

const tours = await leerColeccion('tours');
const activos = tours.filter((d) => d.activo !== false);
const exps = conSlugsUnicos(activos.map((d) => ({
  slug: d.slug || slugificar(d.titulo || d.id),
  titulo: d.titulo,
  proveedor: d.proveedorNombre || '',
  destino: d.destino || '',
  tourId: d.id,
})));

const metaEs = leerJson('src/data/meta-es.json');
const pt = leerJson('src/data/traducciones-pt.json');
const titulosEs = leerJson('src/data/titulos-es.json');
const metaGuias = leerJson('src/data/meta-guias.json');

const bloque = (titulo, filas) => {
  console.log(`\n### ${titulo} (${filas.length})`);
  if (!filas.length) console.log('  — nada —');
  else filas.forEach((f) => console.log('  -', f));
};

console.log(`tours en Firestore: ${tours.length} · activos: ${activos.length} · publicables: ${exps.length}`);
console.log(`claves meta-es.json: ${Object.keys(metaEs).length} · claves traducciones-pt.json: ${Object.keys(pt).length}`);

bloque('Fichas SIN meta description en español — hay que escribirlas',
  exps.filter((e) => !metaEs[e.slug]).map((e) => `${e.slug} | ${e.titulo} | ${e.proveedor} | ${e.destino}`));

bloque('Fichas SIN traducción al portugués (cruce por slug único)',
  exps.filter((e) => !pt[e.slug]).map((e) => `${e.slug} | ${e.destino} | ${e.proveedor}`));

// Guías de la revista sin title ni description escritos a mano (12/12/2026).
// La capa de `src/data/meta-guias.json` pisa el `<title>` y la meta
// description de /guias/<slug>/. Sin entrada, la guía vuelve al fallback: el
// título editorial completo (hasta 133 caracteres, que Google corta) y la
// description recortada del cuerpo. Una guía nueva del admin aparece acá.
const articulos = await leerColeccion('articulos');
const guias = articulos
  .filter((d) => d.activo !== false && d.publicado !== false)
  .map((d) => ({ slug: d.slug || slugificar(d.titulo || d.id), titulo: d.titulo, destino: d.destino || d.categoria || '' }));

console.log(`\nguías publicadas: ${guias.length} · claves meta-guias.json: ${Object.keys(metaGuias).length}`);

bloque('Guías de la revista SIN title/description escritos a mano — hay que escribirlos',
  guias.filter((g) => !metaGuias[g.slug]).map((g) => `${g.slug} | ${g.destino} | ${g.titulo}`));

bloque('Claves de meta-guias.json que ya no corresponden a ninguna guía publicada',
  Object.keys(metaGuias).filter((k) => !guias.some((g) => g.slug === k)));

bloque('Entradas de meta-guias.json fuera de rango — title >72 o description fuera de 125-160',
  Object.entries(metaGuias)
    .filter(([, v]) => (v.titulo || '').length + 25 > 72 || (v.descripcion || '').length < 125 || (v.descripcion || '').length > 160)
    .map(([k, v]) => `${k} → title ${(v.titulo || '').length + 25} · desc ${(v.descripcion || '').length}`));

const slugsPt = Object.entries(pt).map(([k, v]) => [k, v.slugPt || '']);

bloque('slugPt con sufijo numérico — la URL perdió la palabra que distingue la ficha',
  slugsPt.filter(([, s]) => /-\d+$/.test(s)).map(([k, s]) => `${k} → ${s}`));

bloque('Entradas de traducciones-pt.json SIN slugPt',
  slugsPt.filter(([, s]) => !s).map(([k]) => k));

const porSlugPt = new Map();
for (const [k, s] of slugsPt) {
  if (!s) continue;
  porSlugPt.set(s, [...(porSlugPt.get(s) || []), k]);
}
bloque('slugPt DUPLICADOS — dos fichas peleándose la misma URL en portugués',
  [...porSlugPt].filter(([, v]) => v.length > 1).map(([s, v]) => `${s} ← ${v.join(', ')}`));

// A propósito tira falsos positivos: los nombres propios de lugares van en
// español igual. Hay que leerlos, no corregirlos a ciegas.
const sospechoso = /(paseo|excursion|navegacion|pinguinera|caminata|visita|medio-dia|dia-completo|avistaje|cabalgata|salida|desde|madrid)/;
bloque('slugPt con palabras posiblemente en español o con errata — LEER, no corregir a ciegas',
  slugsPt.filter(([, s]) => sospechoso.test(s)).map(([k, s]) => `${s}   (${k})`));

// ─────────────────────────────────────────────────────────────
//  6. URLS YA PUBLICADAS QUE CAMBIARÍAN DE FICHA EN EL PRÓXIMO DEPLOY
//
// Agregado el 25/11/2026, después de encontrarlo a mano. `conSlugsUnicos`
// resuelve el choque de dos prestadores con el mismo título quedándose con la
// última ficha del grupo en el orden en que llegan los tours, que es el orden
// de los IDs de documento de Firestore. Si el admin carga una ficha nueva con
// un título que ya existe y su ID ordena después, la ficha nueva se queda con
// la URL limpia —que ya está indexada, con su meta description y su
// traducción al portugués— y la vieja se va a `{slug}-{prestador}`.
//
// El chequeo es el único que mira el sitemap servido, y acá sí corresponde:
// la pregunta no es qué fichas hay nuevas (eso sale de Firestore) sino qué
// URLs están publicadas hoy.
//
// Ampliado el 02/01/2027: el choque entre dos prestadores no es la única
// forma de perder una URL indexada. Ese día aparecieron cuatro de golpe, por
// dos causas distintas, y cada una tiene su arreglo:
//
//   a) El admin le EDITÓ EL TÍTULO a una ficha que sigue activa (les agregó
//      el año "2027" a las dos excursiones a los campos de tulipanes). El
//      slug sale del título, así que la URL indexada deja de generarse y el
//      mismo contenido reaparece en una dirección nueva y sin historia. Se
//      ancla el slug en `src/data/slugs-manuales.js` (tourId → slug), y con
//      eso la página conserva su URL aunque el título cambie cada temporada.
//   b) La ficha SE DESPUBLICÓ de verdad (`activo: false` en Firestore). Acá
//      no hay nada que anclar: va un 301 en `public/_redirects`, a la ficha
//      equivalente si existe y si no a la página del destino. Ojo con las
//      traducciones: si la ficha base se cae, la URL de `/pt-br/` también,
//      así que el 301 va por duplicado.
//
// Por eso el bloque descuenta lo que `public/_redirects` ya cubre: una URL
// con su 301 escrito está resuelta y no tiene que volver a aparecer acá
// todas las noches. Nunca se deja que una URL indexada cambie de dueño.
// ─────────────────────────────────────────────────────────────
let vivas = null;
let xmlSitemap = '';
try {
  const res = await fetch('https://patagoniaexperiencias.com/sitemap-0.xml');
  xmlSitemap = await res.text();
  vivas = new Set([...xmlSitemap.matchAll(/https:\/\/patagoniaexperiencias\.com\/experiencias\/([a-z0-9-]+)\//g)].map((m) => m[1]));
} catch (e) {
  console.log(`\n### URLs publicadas que cambiarían de ficha\n  — no se pudo leer el sitemap servido (${e.message}) —`);
}
if (vivas) {
  const calculadas = new Set(exps.map((e) => e.slug));
  // Las que ya tienen su 301 escrito están resueltas: no vuelven a avisar.
  let redirigidas = new Set();
  try {
    const txt = fs.readFileSync(path.join(RAIZ, 'public/_redirects'), 'utf8');
    redirigidas = new Set(
      txt.split('\n').filter((l) => !l.trimStart().startsWith('#'))
        .map((l) => /^\/experiencias\/([a-z0-9-]+)\/?\s/.exec(l)?.[1]).filter(Boolean),
    );
  } catch { /* sin _redirects no hay nada que descontar */ }
  bloque('URLs de ficha publicadas que DESAPARECERÍAN en el próximo deploy — anclar en slugs-manuales.js (título editado) o 301 en _redirects (despublicada)',
    [...vivas].filter((s) => !calculadas.has(s) && !redirigidas.has(s)));
  bloque('URLs de ficha nuevas que todavía no están en el sitemap servido',
    [...calculadas].filter((s) => !vivas.has(s)));
}

// ─────────────────────────────────────────────────────────────
// EL `lastmod` DEL SITEMAP TIENE QUE SER CREÍBLE
//
// Hasta el 01/01/2027 las 331 URLs declaraban la fecha del build: todas
// decían haber cambiado todas las noches, así que Google ignoraba el dato.
// Desde entonces cada URL lleva su fecha real (`src/lib/fechas-sitemap.js`).
// Si esto se rompe —Firestore caído en el build, clone sin historia de git—
// el sitemap vuelve en silencio a la fecha única y nadie se entera. Este
// chequeo es el que avisa.
// ─────────────────────────────────────────────────────────────
if (xmlSitemap) {
  const fechas = [...xmlSitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  const distintas = new Set(fechas).size;
  const dias = new Set(fechas.map((f) => f.slice(0, 10))).size;
  console.log(`\nsitemap servido: ${fechas.length} lastmod · ${distintas} valores distintos · ${dias} días distintos`);
  const avisos = [];
  if (!fechas.length) avisos.push('el sitemap servido no trae ningún <lastmod>');
  else if (distintas <= 3) avisos.push(`sólo ${distintas} valor(es) de lastmod en ${fechas.length} URLs: volvió a la fecha del build y Google lo va a ignorar`);
  const futuras = fechas.filter((f) => new Date(f) > new Date());
  if (futuras.length) avisos.push(`${futuras.length} lastmod en el futuro (la más adelantada: ${futuras.sort().pop()})`);
  bloque('El lastmod del sitemap servido dejó de ser creíble', avisos);
}

// ─────────────────────────────────────────────────────────────
// `fechas-repo.json` TIENE QUE ESTAR AL DÍA
//
// Las páginas escritas a mano sacan su `lastmod` de ese JSON y no de git,
// porque Cloudflare clona sin historia. Si una corrida toca una página y se
// olvida de regenerarlo, esa página publica una fecha vieja: no rompe nada,
// pero miente. El arreglo es `node scripts/fechas-repo.mjs` y commitear.
// ─────────────────────────────────────────────────────────────
try {
  const guardadas = JSON.parse(fs.readFileSync(path.join(RAIZ, 'src/data/fechas-repo.json'), 'utf8'));
  const { execFileSync } = await import('node:child_process');
  const atrasadas = [];
  for (const [rel, fecha] of Object.entries(guardadas)) {
    const real = execFileSync('git', ['log', '-1', '--format=%cI', '--', rel], { cwd: RAIZ, encoding: 'utf8' }).trim();
    if (!real) continue;
    if (new Date(real) > new Date(fecha)) {
      atrasadas.push(`${rel} → el JSON dice ${fecha.slice(0, 10)} y el último commit es ${real.slice(0, 10)}`);
    }
  }
  bloque('Páginas con la fecha atrasada en fechas-repo.json — correr node scripts/fechas-repo.mjs', atrasadas);
} catch (e) {
  console.log(`\n### fechas-repo.json\n  — no se pudo verificar (${e.message}) —`);
}

// ─────────────────────────────────────────────────────────────
//  7. TÍTULOS SIN TILDE QUE EL RESPALDO ALGORÍTMICO NO ARREGLA
//
// Agregado el 29/11/2026. Hasta hoy el chequeo de títulos era "¿está
// gritado?", porque `titulos.js` sólo aplica la tabla ACENTOS adentro de un
// tramo en mayúsculas. El 28/11 apareció el caso opuesto: el admin cargó
// "Glaciar Perito Moreno con Safari Nautico" bien capitalizado y sin tilde, y
// como "Safari Nautico" no es un tramo gritado, el respaldo no lo tocaba. Y
// "náutico", "aéreo" o "panorámico" son justo las palabras con las que se
// busca. Esto pasa CADA título publicado por la tabla ACENTOS sin exigir
// grito y lista los que cambiarían. NO se corrigen a ciegas: hay que leerlos
// (un nombre propio puede ir sin tilde a propósito) y escribir el que
// corresponda a mano en `src/data/titulos-es.json`.
// ─────────────────────────────────────────────────────────────
const sinTilde = [];
for (const e of exps) {
  const publicado = (titulosEs[e.slug] || tituloLegible(e.titulo, e.slug) || '');
  const sugerido = publicado.replace(/[a-záéíóúñü]+/gi, (p) => {
    const limpio = p.toLowerCase();
    const con = ACENTOS_BARRIDO.get(limpio);
    if (!con) return p;
    return p[0] === p[0].toUpperCase() ? con[0].toUpperCase() + con.slice(1) : con;
  });
  if (sugerido !== publicado) sinTilde.push(`${e.slug}\n      publica:  ${publicado}\n      sería:    ${sugerido}`);
}
bloque('Títulos publicados a los que la tabla ACENTOS les cambiaría algo — LEER, no corregir a ciegas', sinTilde);

// ─────────────────────────────────────────────────────────────
//  8. NOMBRES DE PRESTADOR SUCIOS
//
// Agregado el 29/11/2026, después del hallazgo del 28/11: dos de los catorce
// prestadores tenían el nombre cargado con un espacio al final, y ese espacio
// viajaba al `seller.name` del Offer de los datos estructurados de 16 fichas.
// `prestadorLegible()` ya lo recorta al publicar, pero la fuente sigue sucia y
// conviene verlo: un nombre nuevo con el mismo problema aparece acá el día que
// se carga. Lo que se arregla desde el código es la tabla PROPIOS de
// `titulos.js`; el resto se corrige en el admin.
// ─────────────────────────────────────────────────────────────
const sucios = [];
const vistos = new Map();
for (const d of activos) {
  const crudo = d.proveedorNombre;
  if (!crudo || vistos.has(crudo)) continue;
  vistos.set(crudo, true);
  const motivos = [];
  if (crudo !== crudo.trim()) motivos.push('espacio al borde');
  if (/\s{2,}/.test(crudo)) motivos.push('espacios dobles');
  const legible = prestadorLegible(crudo);
  if (legible !== crudo.trim()) motivos.push(`se publica como "${legible}"`);
  if (motivos.length) sucios.push(`"${crudo}" → ${motivos.join(' · ')}`);
}
bloque('Nombres de prestador sucios en el admin (el código ya los publica limpios)', sucios);

// ─────────────────────────────────────────────────────────────
//  9. TÍTULO Y META DESCRIPTION DE LAS PÁGINAS DE `public/`
//
// Agregado el 31/12/2026 — pendiente 10c. Hasta hoy el barrido controlaba el
// largo del `<title>` y de la description de las 59 guías de la revista
// (`meta-guias.json`) y de las 132 fichas, pero **las páginas sueltas de
// `public/` no las miraba nadie**: lo que se escribió a mano el día que nació
// una landing se quedaba así para siempre. El 30/12 se midieron a mano y tres
// estaban fuera de rango; el 31/12, mirando también las carpetas con
// `index.html`, aparecieron ocho más —las ocho guías de micrositio, con
// descriptions de 189 a 201 caracteres, o sea cortadas en el buscador—.
//
// La lista NO se copia: se lee de `astro.config.mjs`, que es la lista blanca
// del sitemap. Así una página nueva entra a este chequeo el mismo día que
// entra al sitemap, sin que haya que acordarse de sumarla en dos lados.
//
// Rangos: título hasta 65 caracteres (Google corta cerca de 60 en escritorio
// y 70 en móvil) y description de 125 a 160, el mismo rango que ya se le
// exige a `meta-guias.json`.
//
// Zona prohibida: `patagonia-experiencias` y las tres páginas de pago se
// informan igual —el barrido sólo lee— pero quedan marcadas para que nadie
// las toque desde una corrida.
// ─────────────────────────────────────────────────────────────
const PROHIBIDAS = new Set(['patagonia-experiencias', 'pago-confirmado', 'pago-pendiente', 'pago-rechazado']);
const configAstro = fs.readFileSync(path.join(RAIZ, 'astro.config.mjs'), 'utf8');
const listaDe = (nombre) => {
  const m = configAstro.match(new RegExp(`const ${nombre} = \\[([\\s\\S]*?)\\n\\];`));
  return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : [];
};
const paginasHtml = [
  ['index', 'public/index.html'],
  ...listaDe('PAGINAS_PUBLICAS').map((n) => [n, `public/${n}.html`]),
  ...listaDe('GUIAS_DE_VIAJE').map((r) => [r, `public/${r}index.html`]),
];
const textoDe = (html, re) => { const m = html.match(re); return m ? m[1].trim() : ''; };
const fueraDeRango = [];
for (const [nombre, rel] of paginasHtml) {
  const abs = path.join(RAIZ, rel);
  if (!fs.existsSync(abs)) { fueraDeRango.push(`${nombre} → el archivo no existe (${rel})`); continue; }
  const html = fs.readFileSync(abs, 'utf8');
  const titulo = textoDe(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const desc = textoDe(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i)
            || textoDe(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const motivos = [];
  if (!titulo) motivos.push('SIN <title>');
  else if (titulo.length > 65) motivos.push(`título ${titulo.length} (>65, Google lo corta)`);
  if (!desc) motivos.push('SIN meta description');
  else if (desc.length < 125) motivos.push(`description ${desc.length} (<125, desaprovechada)`);
  else if (desc.length > 160) motivos.push(`description ${desc.length} (>160, se corta)`);
  if (motivos.length) fueraDeRango.push(`${nombre}${PROHIBIDAS.has(nombre) ? ' [ZONA PROHIBIDA, no tocar]' : ''} → ${motivos.join(' · ')}`);
}
console.log(`\npáginas de public/ en el sitemap: ${paginasHtml.length}`);
bloque('Páginas de public/ con título o description fuera de rango (título >65 · desc 125-160)', fueraDeRango);
