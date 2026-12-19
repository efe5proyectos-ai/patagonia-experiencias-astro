// ─────────────────────────────────────────────────────────────
// FAQ DE LAS FICHAS EN ESPAÑOL — pendiente 9 de docs/seo-bitacora.md
//
// Las 95 fichas en portugués traen `faq` dentro de `traducciones-pt.json`
// desde el 02/11/2026. Las 132 en español no tenían de dónde sacarlo: la
// plantilla `src/pages/experiencias/[slug].astro` ni siquiera renderizaba un
// bloque de preguntas. Este archivo es la capa que faltaba.
//
// POR QUÉ, con el motivo corregido el 07/11: Google dio de baja el resultado
// enriquecido de FAQ para todos los sitios, así que declarar `FAQPage` ya no
// trae el acordeón en el buscador. El valor es OTRO y es el texto en sí:
// preguntas y respuestas reales suman a la página las palabras exactas con
// las que la gente busca ("¿cuánto dura?", "¿incluye la entrada?", "¿en qué
// mes hay pingüinos?") y son lo que citan las respuestas generadas por IA.
// El `FAQPage` se declara igual porque no penaliza y lo leen otros
// consumidores de datos estructurados.
//
// REGLAS DE ESCRITURA, y son las que hacen que esto no invente nada:
//  1. La respuesta sale SÓLO de lo que dice el cuerpo de la ficha. Si la
//     ficha no dice el horario, no hay pregunta de horario.
//  2. Nada de precios, señas ni porcentajes: la fórmula de venta es zona
//     prohibida y además los números envejecen solos (pendiente 13b).
//  3. La clave es el SLUG ÚNICO de la ficha (el de la URL de Astro, con
//     sufijo de prestador cuando lo lleva), nunca el slug base: si no, una
//     ficha hermana queda tapada por su principal, que es la trampa del
//     cruce de traducciones corregida el 15/11.
//  4. Una ficha sin entrada no muestra bloque y no declara `FAQPage`: el
//     fallback es no mostrar nada, nunca una pregunta genérica.
// ─────────────────────────────────────────────────────────────
import escritas from '../data/faq-es.json';

export function faqDe(slug) {
  const items = escritas[slug];
  if (!Array.isArray(items)) return [];
  return items.filter((f) => f && f.pregunta && f.respuesta);
}
