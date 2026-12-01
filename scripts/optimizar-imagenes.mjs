#!/usr/bin/env node
/**
 * optimizar-imagenes.mjs — convierte a WebP las imágenes que una página de
 * `public/` carga, redimensionándolas al ancho que realmente se muestra.
 *
 * Uso:
 *   node scripts/optimizar-imagenes.mjs <ruta-al-html> [opciones]
 *
 * Opciones:
 *   --ancho-max N        ancho máximo por defecto (px). Default: 1200.
 *   --calidad N          calidad WebP 1–100. Default: 80.
 *   --cap <regex>=<N>    ancho máximo distinto para los archivos cuyo nombre
 *                        matchea el regex. Se puede repetir.
 *   --escribir           escribe los .webp. Sin esto sólo informa (dry run).
 *
 * Qué hace y qué NO hace:
 *   - Lee el HTML, junta todo lo que parezca una imagen local referenciada
 *     (`url('...')` de CSS en línea, `src=`, `content=` de Open Graph,
 *     `"image":` de JSON-LD) y genera el .webp al lado del original.
 *   - **No toca el HTML.** El reemplazo de la extensión se hace aparte, para
 *     que se vea en el diff y se pueda revertir solo. Mismo criterio que
 *     `compilar-tailwind.mjs`.
 *   - **No borra los originales.** Quedan en el repo; si algo sale mal, se
 *     revierte el HTML y vuelven a servirse.
 *
 * Trampas aprendidas (01/12/2026):
 *   - Estas guías no usan `<img>`: cargan todo como `background-image` en
 *     estilos en línea, así que no hay `loading="lazy"` y el navegador se
 *     baja casi todo. Por eso el ancho real de display es lo que importa.
 *   - El `og:image` y el `image` del JSON-LD conviene dejarlos en un formato
 *     que WhatsApp y Facebook previsualicen seguro (JPEG), no en WebP.
 *   - El contenedor de texto de estas guías mide 720 px: una card en grilla
 *     de tres columnas se muestra a ~224 px, así que 1.200 px de fuente es
 *     tirar bytes. De ahí los `--cap`.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const args = process.argv.slice(2);
const htmlPath = args.find((a) => !a.startsWith('--'));
if (!htmlPath) {
  console.error('Falta la ruta al HTML. Ej: node scripts/optimizar-imagenes.mjs public/guias-de-viaje/esquel-trevelin/index.html');
  process.exit(1);
}
const opt = (nombre, def) => {
  const i = args.indexOf('--' + nombre);
  return i === -1 ? def : args[i + 1];
};
const anchoMax = Number(opt('ancho-max', 1200));
const calidad = Number(opt('calidad', 80));
const escribir = args.includes('--escribir');
const caps = [];
args.forEach((a, i) => {
  if (a === '--cap') {
    const [re, n] = String(args[i + 1] || '').split('=');
    if (re && n) caps.push([new RegExp(re), Number(n)]);
  }
});

const html = fs.readFileSync(htmlPath, 'utf8');
const dir = path.dirname(htmlPath);

const refs = new Set();
// Ojo: las referencias pueden llevar cache-buster (`...jpg?v=2`), asi que la
// extension no siempre cierra la cadena.
const patrones = [
  /url\(\s*['"]?([^'")]+\.(?:png|jpe?g))(?:\?[^'")]*)?['"]?\s*\)/gi,
  /src\s*=\s*['"]([^'"]+\.(?:png|jpe?g))(?:\?[^'"]*)?['"]/gi,
  /content\s*=\s*['"]([^'"]+\.(?:png|jpe?g))(?:\?[^'"]*)?['"]/gi,
  /"image"\s*:\s*"([^"]+\.(?:png|jpe?g))(?:\?[^"]*)?"/gi,
];
for (const p of patrones) {
  let m;
  while ((m = p.exec(html))) refs.add(m[1]);
}

const aLocal = (ref) => {
  let r = ref.replace(/^https?:\/\/[^/]+/, '');
  if (r.startsWith('/')) return path.join('public', r.slice(1));
  return path.join(dir, r);
};

const archivos = [];
const vistos = new Set();
for (const ref of refs) {
  const file = aLocal(ref);
  if (!fs.existsSync(file) || vistos.has(file)) continue;
  vistos.add(file);
  archivos.push({ ref, file });
}

const faltan = [...refs].filter((ref) => !fs.existsSync(aLocal(ref)));
if (faltan.length) {
  console.log('OJO — referenciadas y ausentes del repo:');
  faltan.forEach((f) => console.log('  ', f));
}

const anchoDe = (file) => {
  for (const [re, n] of caps) if (re.test(path.basename(file))) return n;
  return anchoMax;
};

let antes = 0;
let despues = 0;
const filas = [];

for (const { file } of archivos.sort()) {
  const origen = fs.statSync(file).size;
  const meta = await sharp(file).metadata();
  const cap = anchoDe(file);
  const destino = file.replace(/\.(png|jpe?g)$/i, '.webp');
  let pipe = sharp(file);
  if (meta.width > cap) pipe = pipe.resize({ width: cap, withoutEnlargement: true });
  const buf = await pipe.webp({ quality: calidad, effort: 6 }).toBuffer();
  if (escribir) fs.writeFileSync(destino, buf);
  antes += origen;
  despues += buf.length;
  const anchoFinal = Math.min(meta.width, cap);
  filas.push([
    path.basename(file),
    `${meta.width}x${meta.height}`,
    `${anchoFinal}px`,
    (origen / 1024).toFixed(0) + ' KB',
    (buf.length / 1024).toFixed(0) + ' KB',
    '-' + (100 - (buf.length / origen) * 100).toFixed(0) + '%',
  ]);
}

const ancho = (i) => Math.max(...filas.map((f) => f[i].length));
for (const f of filas) {
  console.log(
    f[0].padEnd(ancho(0)),
    f[1].padStart(ancho(1)),
    '->',
    f[2].padStart(ancho(2)),
    f[3].padStart(ancho(3)),
    '->',
    f[4].padStart(ancho(4)),
    f[5].padStart(ancho(5))
  );
}
console.log(
  `\n${filas.length} imágenes · ${(antes / 1048576).toFixed(2)} MB -> ${(despues / 1048576).toFixed(2)} MB` +
    ` (-${(100 - (despues / antes) * 100).toFixed(0)}%)` +
    (escribir ? '' : '  [dry run: agregá --escribir]')
);
