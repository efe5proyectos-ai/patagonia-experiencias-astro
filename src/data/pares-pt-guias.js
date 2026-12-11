// ─────────────────────────────────────────────────────────────
// PARES DE IDIOMA DE LAS GUÍAS DE LA REVISTA
//
// Las guías de /guias/ salen del admin y son todas en español, así que el
// layout nunca les emitía hreflang: cada una vivía como página suelta.
// Cuando una página de /pt-br/ responde la misma pregunta que una guía ya
// publicada, lo correcto NO es escribir una segunda guía en español para
// emparejarla —eso fabrica el duplicado del pendiente 2— sino declarar el
// par acá.
//
// Clave: el slug de la guía tal como lo publica el admin.
// Valor: la URL absoluta de su par en portugués.
//
// El layout arma el recíproco solo: la guía declara es-AR + pt-BR + x-default,
// y la página pt ya declara los mismos dos en su `alternos`.
// ─────────────────────────────────────────────────────────────
export const PARES_PT_GUIAS = {
  'puerto-piramides-el-pueblo-sonado-escondido-entre-acantilados-y-ballenas':
    'https://patagoniaexperiencias.com/pt-br/avistagem-de-baleias-puerto-piramides/',
};

export function parPtDeGuia(slug) {
  return PARES_PT_GUIAS[slug] || null;
}
