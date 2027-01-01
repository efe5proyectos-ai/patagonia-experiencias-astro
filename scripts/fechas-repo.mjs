#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────
// FECHAS DE COMMIT DE LAS PÁGINAS ESCRITAS A MANO
//
// Por qué existe este archivo y no se lee git en el build: **Cloudflare Pages
// clona el repo con profundidad 1**, y en un clone shallow el commit de HEAD
// no tiene padre, así que `git log --name-only` informa todos los archivos
// del árbol como si ese commit los hubiera creado. O sea que git, en
// producción, le pone a todas las páginas la fecha del último commit: el
// mismo problema que el lastmod real venía a arreglar, pero disfrazado de
// dato bueno. Medido el 01/01/2027: 43 páginas con la fecha del commit de esa
// misma corrida, dos deploys seguidos.
//
// La solución es tener la fecha escrita en el repo: este script la saca del
// git de verdad —el de acá, que tiene los 521 commits— y la deja en
// `src/data/fechas-repo.json`, que el build lee sin necesitar git y que le
// gana a git por esto mismo.
//
// CUÁNDO CORRERLO: cada vez que una corrida toca el HTML de una página de
// `public/` o un `.astro` de `src/pages/`, antes de commitear. Los archivos
// que ya están modificados en el árbol de trabajo se anotan con la fecha de
// ahora, porque el commit que los va a llevar todavía no existe.
// `barrido-mantenimiento.mjs` avisa cuando el JSON quedó atrasado.
//
// Uso: node scripts/fechas-repo.mjs
// ─────────────────────────────────────────────────────────────
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SALIDA = path.join(RAIZ, 'src/data/fechas-repo.json');
const git = (args) => execFileSync('git', args, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

// Las páginas que importan: la lista blanca del sitemap más los .astro de ruta
// fija. Se lee del config para que no haya dos listas que se desfasen.
const config = readFileSync(path.join(RAIZ, 'astro.config.mjs'), 'utf8');
const listaDe = (nombre) => {
  const m = config.match(new RegExp(`const ${nombre} = \\[([\\s\\S]*?)\\n\\];`));
  return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : [];
};
const astroFijas = git(['ls-files', 'src/pages']).split('\n')
  .filter((r) => r.endsWith('.astro') && !r.includes('['));
const archivos = [
  'public/index.html',
  ...listaDe('PAGINAS_PUBLICAS').map((n) => `public/${n}.html`),
  ...listaDe('GUIAS_DE_VIAJE').map((r) => `public/${r}index.html`),
  ...astroFijas,
].filter((r) => existsSync(path.join(RAIZ, r)));

// Lo que está tocado y sin commitear lleva la fecha de ahora: el commit que lo
// va a llevar todavía no existe y si no, el JSON sale un commit atrasado.
const sucios = new Set(git(['status', '--porcelain']).split('\n')
  .map((l) => l.slice(3).trim()).filter(Boolean));

const ahora = new Date().toISOString();
const fechas = {};
for (const rel of archivos) {
  if (sucios.has(rel)) { fechas[rel] = ahora; continue; }
  const f = git(['log', '-1', '--format=%cI', '--', rel]).trim();
  if (f) fechas[rel] = new Date(f).toISOString();
}

const ordenado = Object.fromEntries(Object.keys(fechas).sort().map((k) => [k, fechas[k]]));
const previo = existsSync(SALIDA) ? readFileSync(SALIDA, 'utf8') : '';
const texto = `${JSON.stringify(ordenado, null, 2)}\n`;
writeFileSync(SALIDA, texto);
console.log(`${Object.keys(ordenado).length} páginas fechadas → src/data/fechas-repo.json${previo === texto ? ' (sin cambios)' : ''}`);
