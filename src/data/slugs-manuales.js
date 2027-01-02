// ─────────────────────────────────────────────────────────────
// LA URL DE UNA FICHA NO SE MUEVE CUANDO EL ADMIN LE CAMBIA EL TÍTULO
//
// La URL de una ficha se arma desde su título (`contenido.js`:
// `slug: doc.slug || slugificar(doc.titulo)`). Eso está bien mientras el
// título no cambie, pero cuando el admin lo edita —aunque sea para agregarle
// una palabra— el slug cambia con él: **la URL vieja, que es la que Google
// tiene indexada, deja de generarse y pasa a 404**, y el mismo contenido
// reaparece en una dirección nueva sin historia.
//
// Caso real, encontrado el 02/01/2027 por el barrido de mantenimiento
// ("URLs de ficha publicadas que DESAPARECERÍAN en el próximo deploy"): el
// admin editó esa misma madrugada los títulos de las dos excursiones a los
// campos de tulipanes de Trevelin y les agregó el año de la temporada nueva
// ("… CON CAMPO DE TULIPANES **2027**"). Con eso:
//
//   /experiencias/trevelin-full-day-con-campo-de-tulipanes/            (indexada)
//     → /experiencias/trevelin-full-day-con-campo-de-tulipanes-2027/   (sin historia)
//
// Las dos fichas son los mismos documentos de Firestore de siempre (creados
// en junio y agosto de 2026), con el mismo texto, el mismo prestador y el
// mismo paseo: sólo les cambió el año del título. No corresponde que cambie
// la URL, y menos que la cambie todas las temporadas.
//
// Esta tabla ancla el slug de la página al que la ficha ya tiene publicado.
// Clave: el `tourId` de Firestore. Valor: el slug que la URL tiene que
// conservar. El `<title>`, el `<h1>` y el cuerpo siguen saliendo del título
// de hoy —o sea que el "2027" se ve en la página, que es lo que el prestador
// quiere—; lo único que queda clavado es la dirección.
//
// NO es lo mismo que `slugs-fijos.js`, que resuelve otra cosa: allá dos
// prestadores distintos se pelean la misma URL y hay que decidir de quién es;
// acá la ficha es una sola y lo que cambió es su propio título.
//
// Cuándo se suma una entrada: cuando el barrido avisa que una URL publicada
// desaparecería y la causa es un cambio de título de la misma ficha. Si la
// ficha se despublicó de verdad, no va acá: va un 301 en `public/_redirects`.
// Nunca se usa para "mejorar" un slug: mover una URL indexada es otra
// decisión y pide su 301.
// ─────────────────────────────────────────────────────────────
export default {
  // MerakiSur — "TREVELIN FULL DAY CON CAMPO DE TULIPANES 2027" (02/01/2027).
  bKxuJH1vZEWkE9ONLOWi: 'trevelin-full-day-con-campo-de-tulipanes',
  // LIMITS ADVENTURE — "RUTA GALESA CON COMPLEJO HIDROELÉCTRICO FUTALEUFU –
  // CON VISITA AL CAMPO DE TULIPANES 2027" (02/01/2027).
  eUumTFrhhmrfnjFgysjE: 'ruta-galesa-con-complejo-hidroelectrico-futaleufu-con-visita-al-campo-de-tulipanes',
};
