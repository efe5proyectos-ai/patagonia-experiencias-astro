# Bitácora de SEO — Patagonia Experiencias

Este archivo lo lee y lo escribe la tarea automática de SEO que corre todas las
madrugadas. **Es el estado compartido entre una corrida y la siguiente**: sin esto,
cada corrida volvería a arrancar de cero y a repetir el mismo trabajo.

Reglas de la bitácora:
- Cada corrida **lee primero** "Pendientes" y "Hecho", elige lo de más arriba que
  todavía no esté hecho, y trabaja en eso.
- Al terminar, **mueve** lo resuelto a "Hecho" con la fecha, y agrega abajo de
  todo en "Registro" un párrafo de qué hizo, qué midió y qué quedó pendiente.
- Si encuentra algo nuevo, lo suma a "Pendientes" en el lugar que corresponda
  por impacto.
- Si algo necesita una decisión de Marcelo o toca zona prohibida, va a
  "Para Marcelo" y **no se toca**.

## Zona prohibida (no tocar nunca sin preguntar)

- Los escenarios de Make y los webhooks que los disparan.
- La fórmula de venta: cálculo de precio de lista, precio final, seña y saldo
  (`src/lib/contenido.js` y lo que dependa de eso). Los porcentajes salen del
  nivel de bonificación de cada prestador: no se tocan.
- El checkout y el flujo de pago (`public/patagonia-experiencias.html`,
  Mercado Pago, `pago-confirmado/pendiente/rechazado`).
- Reglas de Firebase y credenciales.

## Contexto que no hay que volver a averiguar

- Producción: Cloudflare Pages, deploy automático al pushear a `main` del repo
  `efe5proyectos-ai/patagonia-experiencias-astro`. Tarda 2–3 minutos.
- El sitio es mitad Astro (`src/pages/` → `/experiencias/`, `/guias/`, `/pt-br/`)
  y mitad HTML suelto en `public/` (home, app de reservas, guías de viaje, landings).
- El build local necesita `DATOS_LOCALES=1 npx astro build` (sin credenciales de
  Firestore usa los datos de `src/data/`, así que genera menos páginas que producción;
  sirve igual para verificar que no se rompió nada).
- Sitemap: `/sitemap-index.xml` → `/sitemap-0.xml`. La lista de páginas de `public/`
  es **lista blanca** en `astro.config.mjs`: si una página nueva no se agrega ahí,
  no se indexa.
- Medición: GA4 `G-NF2R0BJG34` y Pixel de Meta `1501384968138883`, en todas las
  páginas (en las de Astro desde el 28/10/2026).
- WhatsApp: español `5492804687904`; portugués en la variable `WHATSAPP_PT` de
  Cloudflare Pages. Los mensajes llevan una línea `Ref: PE-ES-…` / `PE-PT-…`.
- El repo **no ignora `node_modules/`**: está versionado entero. Compilar en
  local modifica `node_modules/.vite/deps/_metadata.json` (cache de Vite): hay
  que dejarlo como estaba (`git checkout -- node_modules/.vite`) antes de
  cerrar la corrida, no commitearlo. `dist/` sí está ignorado desde el 1/11.
- **El slug de una ficha sale de su título, así que editar el título en el
  admin mueve la URL indexada** (encontrado el 02/01/2027). Hay dos tablas y
  no son lo mismo: `src/data/slugs-fijos.js` decide de qué prestador es una
  URL cuando dos fichas distintas se la pelean, y `src/data/slugs-manuales.js`
  ancla la URL de **una** ficha a la que ya tiene publicada, para que no se
  mueva cuando el admin le edita el título. Si la ficha se despublicó de
  verdad (`activo: false`), no va en ninguna de las dos: va un 301 en
  `public/_redirects`, **y por duplicado**, porque la URL de `/pt-br/` cae
  junto con su ficha base. El barrido avisa de los tres casos.
- IndexNow: clave `a4f06ee8d893fb82ce246ac52e04022a`, publicada en la raíz.
  Se avisa con `node scripts/indexnow.mjs [filtro]`.
- **El `lastmod` del sitemap es por URL desde el 01/01/2027** y no sale de git
  en el build: el de Cloudflare es un clone shallow y le pone a todo la fecha
  del último commit. Sale de `src/data/fechas-repo.json` (páginas escritas a
  mano) y de Firestore (fichas y guías). **Si una corrida toca el HTML de una
  página de `public/` o un `.astro` de `src/pages/`, tiene que correr
  `node scripts/fechas-repo.mjs` antes de commitear**; el barrido de
  mantenimiento avisa cuál quedó atrasada.

## Estado al 28/10/2026 (Search Console, propiedad de dominio)

- 240 páginas indexadas · 147 no indexadas.
- 61 URLs en portugués en el sitemap (home, listado y 59 fichas traducidas).
- hreflang es-AR / pt-BR recíproco y correcto en las fichas.

Tamaño del sitio al 11/12/2026: **329 URLs** (328 el 10/12 + la página
portuguesa de Puerto Pirámides).
Detalle histórico al 28/11/2026: **326 URLs** (321 el 27/11 + las cuatro
fichas nuevas de All patagonia —el Perito Moreno con safari náutico de El
Calafate, el Parque Nacional Tierra del Fuego con tren, la navegación del
Beagle en yate y el trekking a la Laguna Esmeralda— y la página pt del
Perito Moreno). Detalle histórico al 27/11/2026: **321 URLs** (319 el 26/11 +
las dos navegaciones del Canal Beagle de All patagonia).
Detalle histórico al 16/11/2026: **305 URLs** (303 el 15/11 + las dos
guías de El Calafate). Detalle histórico al 13/11/2026: **292 URLs** en el sitemap — 112 fichas en
español, 84 fichas en portugués, 60 guías de viaje, **seis páginas
informativas en portugués** (calendario de fauna, Puerto Madryn, la puerta de
entrada general, Esquel–Trevelin, la gastronómica y Ushuaia), **la guía de
Ushuaia en español** (13/11, en Astro) y el resto de `public/`.
En Firestore hay 113 tours activos y ahora se publican los 113 menos uno: el
único que queda afuera es un duplicado de carga del mismo prestador
(`navegacion-rio-grande-full-day`), que hay que borrar en el admin.

## Para Marcelo

- **`/preregistro` y `/preregistrotdf` siguen anunciando una promoción que
  venció hace cinco meses, y las dos están en el sitemap (31/12).**
  `/preregistro` dice, en el cartel grande arriba del formulario, **"Sin cargo
  — hasta el 15 de julio de 2026"**, y lo repite abajo del todo
  ("Preregistro sin cargo hasta el 15/07/2026"). `/preregistrotdf`, la de
  Tierra del Fuego, dice lo mismo con el **31 de julio de 2026**. Hoy es 31 de
  diciembre: las dos páginas le prometen al prestador que entra un beneficio
  cuya fecha ya pasó, y el que lee la fecha se va. Son páginas de captación de
  prestadores, o sea de oferta nueva para el catálogo, así que el costo no es
  sólo de imagen. **Esto no lo toco por dos razones**: la fecha es una decisión
  comercial tuya, y el bloque `BENEFICIO` de esas páginas lleva
  `mesesBonificados: 6`, que es nivel de bonificación y cae en la fórmula de
  venta. **Decime una de tres y lo hago en la corrida siguiente:** fecha nueva,
  "sin fecha de cierre", o bajar las dos páginas del sitemap si la promoción se
  terminó. *(La description de `/preregistro` tiene además 113 caracteres, 12
  menos del mínimo útil: la reescribo en el mismo viaje, con la fecha que me
  digas.)*

- **El encabezado grande de `/valle-del-chubut` dice `CORREDOR Ruta 7`, y eso
  no lo busca nadie (30/12).** Es la única de las tres landings de destino cuyo
  `<h1>` no nombra el destino: `/puerto-madryn` dice "Excursiones en Puerto
  Madryn" y `/esquel-trevelin` "Qué hacer en Esquel y Trevelin". El `<h1>` es la
  línea más importante que lee Google de una página, y "corredor ruta 7" no es
  una consulta que exista; lo que la gente escribe es "valle del Chubut", "qué
  hacer en Gaiman", "Trelew turismo". **El cambio es una línea** y el texto
  natural es `Qué hacer en el Valle del Chubut`, que es lo que desde hoy dice el
  título de la página. **No lo toqué porque se ve**: es el encabezado blanco
  grande arriba de la foto del hero, y cambiar lo que se ve en una página de
  destino no es decisión mía. Decime que sí y lo hago en la corrida siguiente.
  *(En la misma corrida sí corregí, sin preguntar, "Ruta de los **Galeces**" →
  "Galeses", que estaba siete veces en esa página y era un error de tipeo: la
  palabra no existe y no devuelve un solo resultado en Google. Si era a
  propósito, avisame y lo vuelvo atrás.)*

- **Hay una ficha de raquetas cargada dos veces por el mismo prestador, y una
  de las dos sobra (28/12).** MerakiSur tiene publicadas `CAMINATA CON
  RAQUETAS` (683 caracteres) y `Senderismo con raquetas de nieve por La Curva
  de los Guanacos` (1.592): es **la misma excursión** —el mismo circuito de La
  Curva de los Guanacos, los mismos 7 kilómetros camino a La Hoya, el mismo
  traslado en 4x4, el mismo refrigerio—, cargada dos veces con otras palabras.
  Las dos páginas compiten entre ellas por "raquetas de nieve Esquel". **La
  buena es la larga**, que tiene itinerario y equipo incluido. **Despublicar la
  corta en el admin es un minuto** y no se pierde nada: ya la dejé afuera del
  bloque nuevo de `/esquel-trevelin`, que enlaza la larga. Si querés, en la
  corrida siguiente armo el 301 de la vieja a la nueva.

- **Las tres fichas de Caviahue–Copahue están publicadas casi sin texto, y eso
  se arregla en el admin en diez minutos (24/12).** Son `salto-del-agrio`
  (**143 caracteres** de descripción), `ascenso-crater-volcan-copahue` (**142**)
  y `ascenso-cumbre-volcan-copahue` (**363**), contra los 1.000 a 2.400 de una
  ficha normal del catálogo. **Con eso no se puede escribir nada**: no tienen
  FAQ en español ni traducción al portugués, no porque falte una decisión tuya
  —que es lo que esta bitácora venía anotando en el pendiente 3b— sino porque
  **no hay texto de dónde sacarlo sin inventarlo**, y la regla es que ninguna
  palabra que publicamos salga de otro lado que no sea lo que carga el
  prestador. Son el único destino de Neuquén del catálogo y dos de las tres son
  ascensos a un volcán activo, o sea búsquedas que no tiene nadie más.
  **Pedile a Geoturismo Caviahue un par de párrafos por ficha** —qué se
  recorre, cuánto dura la caminata, qué dificultad tiene, qué hay que llevar—
  y en la corrida siguiente les escribo las descripciones, las preguntas y la
  versión en portugués. Sin eso, las tres se quedan como están.

- **RESUELTO SOLO el 17/12: de las 16 notas sin enlace quedó UNA, y no hizo
  falta ninguna página nueva.** El bullet de ayer te pedía decidir si
  abríamos una informativa de la costa sur para levantar cinco notas
  huérfanas. **Ya no hace falta y la decisión queda sin objeto:** la página
  que podía enlazarlas existía desde siempre y era `/que-hacer-patagonia/`,
  el índice nacional de 85 actividades, que hasta hoy no enlazaba ni una
  sola de las 59 guías de la revista. Enlazándolas desde ahí, **15 de las 16
  dejaron de ser huérfanas** (ver "Hecho" del 17/12). **La única que queda es
  Puerto San Julián**, porque la página no tiene ningún bloque que la nombre
  —la Ría Deseado y San Julián son dos rías distintas y no corresponde
  mezclarlas—. Por una sola nota no vale abrir una informativa: se queda así,
  y si algún día sumás oferta en la costa de Santa Cruz la levantamos con
  ella. **No necesitás decidir nada**; lo dejo anotado para que no quede la
  pregunta de ayer dando vueltas.

- **Dos fichas de MerakiSur traen HTML de Word pegado en el campo de términos,
  y una de las dos muestra texto basura en la app de reservas (23/12).** Son
  *Lago Bagillt* (**35,8 KB** de XML de Word dentro del campo
  `terminosExcursion`, contra los 450 bytes que trae una ficha normal) y
  *Ruta Galesa con Complejo Hidroeléctrico Futaleufú* (1,4 KB con la hoja de
  estilos de Word adentro). En el caso del Lago Bagillt, parte de esa basura
  **se lee en pantalla**: el bloque de términos de la app muestra "Normal 0 21
  false false false ES-AR X-NONE X-NONE" en el medio de la frase que explica
  qué cubre la tarifa. **No lo toqué porque el campo se renderiza dentro de
  `public/patagonia-experiencias.html`, que es zona prohibida**, y porque el
  texto bueno está ahí mismo mezclado y borrar a ciegas podría llevarse una
  condición de venta. **No afecta al SEO**: ese campo no sale en las páginas
  de `/experiencias/`, sólo en la app. **El arreglo es de admin y lleva dos
  minutos:** copiar el texto de términos de esas dos fichas, pegarlo como
  texto plano (Ctrl+Shift+V) y volver a guardarlo. Si preferís que lo haga yo
  desde el código, decímelo y armo una limpieza que saque sólo los comentarios
  condicionales de Word sin tocar una palabra del texto.

- **Dos textos de guías de la revista tienen erratas que se ven en el sitio, y
  se arreglan desde el admin en dos minutos (12/12).** Las dos están en la
  guía *"Escultura del Dragón"* de Esquel: *(a)* una oración queda cortada en
  seco —"uno de los nuevos íconos turísticos más fotografiados cerca de ."—,
  le falta el lugar al final; y *(b)* un párrafo arranca con "a impresionante
  Escultura del Dragón", sin la "L". El cuerpo de las guías lo escribe el
  admin y no está en el repo, así que no lo puedo tocar yo. **No es urgente
  pero sí visible:** es una de las dos guías del dragón y la página se usa
  para compartir en redes. Dato que conviene saber: **el dragón de Esquel
  (Laguna Carao, 17 metros) y el de Trevelin (4,5 metros, techo de la oficina
  de turismo) son dos esculturas distintas del mismo artista**, no un
  duplicado; las dos guías quedan, y les escribí títulos que las distinguen.


- **Dos cosas chicas del 03/12, las dos de una respuesta tuya y cero
  trabajo mío.** *(a)* **Cuatro fotos del valle del Chubut están subidas y no
  las usa ninguna página**: `trelew-eisteddfod.jpg`, `trelew-mef-2.jpg`,
  `trelew-mef-3.jpg` y `trelew-mef-4.jpg`, 735 KB en total, en
  `public/guias-de-viaje/valle-del-chubut/img/`. O las sumamos a la guía de
  Trelew (hoy muestra 9 y hay lugar) o las borro. No las toco sin que me
  digas. *(b)* **La landing `/guias` no tiene ningún `h1`** y resulta que no
  se puede arreglar sin tocar el diseño: la página no tiene ningún título
  escrito, lo pinta todo el JavaScript desde la pila de fotos hacia el
  checkout. El `h1` natural sería el nombre de la guía arriba de las fotos,
  pero es agregar un encabezado visible a una página de venta, y la página
  ni siquiera está en el sitemap. Decime si lo querés y lo hago en cinco
  minutos; si no, lo dejo cerrado.


- **Un ajuste del panel de Cloudflare le está pisando las cabeceras de caché
  al sitio, y hay que cambiarlo ahí, no en el código.** Medido el 30/11: toda
  respuesta del dominio sale con `Cache-Control: public, max-age=14400,
  must-revalidate` —**cuatro horas para todo**—, y sale así incluso en
  `/robots.txt`, que no tiene ninguna regla escrita. O sea que no viene del
  repo: es el **Browser Cache TTL** del panel de Cloudflare (Caching →
  Configuration), que reescribe el `max-age` de cualquier respuesta. **Dos
  consecuencias concretas:** *(a)* la regla que puse hoy en `public/_headers`
  para las hojas de Tailwind pide una hora y en producción sirve cuatro; no
  rompe nada, pero después de regenerar una hoja puede quedar servida la vieja
  hasta cuatro horas; *(b)* más importante, **la caché corta del widget de
  Quimey nunca funcionó**: `public/_headers` le pide 600 segundos a
  `/js/aike-chat.js` "para que los cambios lleguen rápido" y en realidad
  también son cuatro horas. **El arreglo es un clic tuyo**: poner Browser Cache
  TTL en "Respect Existing Headers". Con eso cada archivo usa el plazo que el
  repo le escribe y las reglas de `_headers` empiezan a valer. No lo toco yo
  porque es el panel de Cloudflare y afecta a todo el dominio, incluido el
  checkout.

- **ACTUALIZADO EL 28/11: All patagonia ya tiene ONCE fichas, salió de
  Ushuaia y entró a El Calafate.** El admin publicó cuatro más: *Glaciar
  Perito Moreno con Safari Nautico* (El Calafate, Santa Cruz), *Parque
  Nacional Tierra del Fuego con Tren*, *Navegación Canal Beagle en Yate* y
  *Trekking Laguna Esmeralda*. Las cuatro tienen texto propio, ya tienen su
  meta description escrita a mano y están publicadas. **La del Perito Moreno
  es una gran noticia y ya la trabajé entera** (está traducida al portugués y
  enlazada en las dos guías de El Calafate): era el hueco de catálogo más
  grande que tenía el sitio. **Lo que necesita tu mirada son tres
  solapamientos nuevos, los tres del mismo prestador:** *(a)* "Parque Nacional
  Tierra del Fuego con Tren" se pisa con "Parque Nacional Tierra del Fuego y
  Tren del Fin del Mundo (opcional)" de **Explore Tierra del Fuego** — es el
  mismo paseo, con la diferencia de que en el de All patagonia el tren va
  incluido y en el de Explore es opcional; los textos son distintos, no es
  duplicado, pero compiten. *(b)* "Trekking Laguna Esmeralda" es **el tercero**
  del catálogo: ya estaban el de Noelia Ferrario (6 horas) y el de VÉRTICE
  (5 horas, con crampones), y éste son 4 horas de caminata con bastones y box
  lunch. Tres fichas del mismo trekking es mucho. *(c)* "Navegación Canal
  Beagle en Yate" es **la tercera navegación del Beagle de All patagonia**,
  después de la Pinguinera y la de Lobos: ésta es en yate, 4 horas, con
  caminata en la isla Bridges, así que se diferencia bien de las otras dos
  suyas, pero entre las tres y "Sabores del Beagle" de Noelia ya son cuatro
  navegaciones del mismo canal. **Si alguna sobra, decime cuál y la saco de los
  bloques de las guías.** Y una cosa que ya NO te molesta: el nombre cargado
  como "All patagonia " con la p minúscula y el espacio al final **lo arreglé
  desde el código** el 28/11 (`prestadorLegible()`), así que se publica
  "All Patagonia" en todos lados. Igual conviene corregirlo en el admin alguna
  vez, para que la fuente diga lo correcto.

- **Entró un prestador nuevo en Ushuaia, All patagonia, con cinco fichas, y
  dos cosas de catálogo quedan para vos.** Visto el 25/11. Las cinco fichas
  están bien, tienen texto propio y ya les escribí la meta description a mano,
  así que están publicadas y funcionando. Lo que necesita tu decisión es:
  **(a) el nombre del prestador está cargado como "All patagonia " —con la p
  minúscula y un espacio al final—**, y ese nombre se publica en el título de
  las fichas que comparten URL con otro prestador y en los datos
  estructurados; el espacio ya lo recorta el código, pero la "p" minúscula
  sólo se arregla en el admin (debería ser "All Patagonia"). **(b) All
  patagonia cargó dos excursiones que ya vendía Noelia Ferrario**: "Parque
  Nacional Tierra del Fuego" (mismo título exacto) y "Lagos 4x4 Off Road",
  que es el mismo paseo que "Lagos Off Road". Los textos son distintos —no es
  contenido duplicado— pero son dos fichas del mismo paseo compitiendo entre
  ellas en Google. Si las dos se quedan, está bien; si una sobra, decime cuál
  y la saco de los bloques de la guía. **(c) Sumado el 27/11: All patagonia
  cargó dos fichas más, las dos navegaciones del Canal Beagle** —"Navegación
  Canal Beagle Pinguinera" (5 h en catamarán hasta la isla Martillo) y
  "Navegación Canal Beagle Lobos" (la corta, 2.30 h)—. Las dos están bien, con
  texto propio, y ya tienen su meta description escrita a mano. Lo que hay que
  mirar es que **la Pinguinera se superpone con "Avistaje de pingüinos en barco
  pequeño" de Explore Tierra del Fuego**: las dos son de 5 horas y las dos
  llegan a la isla Martillo, con la diferencia real de que una es catamarán
  grande y la otra barco chico. No es contenido duplicado —los textos son
  distintos— y la diferencia de embarcación justifica que convivan, pero es el
  tercer solapamiento que trae este prestador. Si querés que compitan lo menos
  posible, el arreglo es de catálogo y de una línea: que el título de la de
  All patagonia diga "en catamarán" y la de Explore siga diciendo "en barco
  pequeño", y cada una se queda con su búsqueda.

- **La ficha nueva del Hotel Gema se llama "Alojamiento" y por eso su URL es
  `/experiencias/alojamiento/`. Conviene renombrarla en el admin HOY, antes de
  que Google la indexe.** Apareció el 20/11: un prestador nuevo de Comodoro
  Rivadavia, Gema Hotel Cr. La URL de una ficha se arma con su título, así que
  un título de una palabra genérica deja la dirección más pobre del catálogo:
  `/experiencias/alojamiento/` no dice ni el hotel ni la ciudad, y es la que
  queda indexada para siempre. **Lo que hay que hacer es un renombre en el
  admin**, por ejemplo "Alojamiento para grupos y empresas — Hotel Gema": con
  eso la URL pasa a `/experiencias/alojamiento-para-grupos-y-empresas-hotel-gema/`
  sola. Mientras tanto el título y el `h1` que se publican ya están corregidos
  desde el código ("Hotel Gema, alojamiento para grupos y empresas en Comodoro
  Rivadavia") y la meta description está escrita a mano, así que **la página no
  está rota**: lo único que no se puede arreglar desde acá es la URL. **Ojo
  también: la ficha está cargada dos veces** (ids `RiV0GqfYMCOPpbfwYJPL` y
  `h40W75qxG8LaAiiMEj1Q`, texto idéntico); se publica una sola, pero conviene
  borrar la sobrante en el admin. Es el segundo duplicado de carga del
  catálogo, junto con `navegacion-rio-grande-full-day` de MerakiSur, que
  seguís teniendo anotado.

- **¿Neuquén entra al sistema? El catálogo estrenó Caviahue y el volcán
  Copahue, y necesito que me digas si se queda.** Visto el 19/11: el sitemap
  pasó de 305 a 308 URLs y las tres nuevas son de un prestador de geoturismo de
  **Caviahue, Neuquén** —el ascenso al cráter del volcán más activo del país, el
  ascenso a la cumbre (2.960 msnm, con glaciar) y el Salto del Agrio—. Es la
  primera vez que el catálogo sale de Chubut, Tierra del Fuego y Santa Cruz. Las
  tres fichas están bien y ya les escribí la meta description a mano, pero están
  **sueltas**: ninguna guía ni página de destino del sitio nombra Caviahue, así
  que cuelgan sólo del listado, y el bloque de "seguí explorando la zona" les
  pone al lado Trevelin, Valdés y Ushuaia, que están a mil kilómetros. Si el
  prestador se queda, el trabajo es claro y lo hago en una corrida: una página
  informativa de Caviahue–Copahue en español (el volcán, el salto, las termas y
  la nieve), el destino sumado al menú y al footer, y después la versión en
  portugués. **Si fue una prueba, decime y las dejo como están** sin gastar
  corridas en tejerlas. No lo decido yo porque el sitio se presenta como
  experiencias "de todo el Chubut y la región" y abrir provincia es tu decisión.

- **Faltan 35 fotos del micrositio del valle del Chubut, y cuatro guías
  publicadas se ven con todas las imágenes rotas.** Medido el 18/11
  renderizando las seis páginas. En
  `public/guias-de-viaje/valle-del-chubut/img/` están subidas las de Trelew
  (9 de 9) y las dos del valle, y **no está ninguna de las otras cuatro
  localidades**: Gaiman pide 10, Dolavon 9, Rawson 9 y 28 de Julio 7. Además,
  en la portada del micrositio las tarjetas de esas cuatro localidades piden
  `28julio-hero.jpg`, `dolavon-hero.jpg`, `gaiman-hero.jpg` y
  `rawson-hero.jpg`, que tampoco están: la portada se ve con un hueco por
  tarjeta. Son **cuatro páginas que están en el sitemap y que Google ya
  rastrea**, sirviendo con todas las fotos en 404. El nombre de cada archivo
  que falta sale de correr
  `node scripts/barrido-render.mjs --fallos <url>` sobre cada una. **Esto no se
  arregla con código: hacen falta las fotos.** Van en esa carpeta, con
  exactamente ese nombre. Mientras tanto, la `og:image` de las cuatro apunta a
  `valle-hero.jpg` para que al menos se compartan con una foto del valle.
- **NUEVO (02/12) — `/que-hacer-patagonia/` muestra 36 tarjetas con la foto
  rota, y `/calendario-fauna/` una.** Medido hoy renderizando las dos páginas
  enteras, con scroll, contra producción y contra el repo: las dos arman la
  foto de cada tarjeta con el `id` de la actividad
  (`/assets/actividades/<id>.jpg` y `/assets/fauna/<id>.jpg`). En
  `/que-hacer-patagonia/` hay **85 actividades y 49 fotos subidas**, así que
  **36 dan 404**: `rappel`, `sandboard`, `kayak-rio`, `kite`, `surf`,
  `pesca-embarcada`, `steelhead`, `cuatriciclos`, `mtb`, `cicloturismo`,
  `circuito-bici`, `estancias`, `esquila`, `turismo-ancestral`, `bryn-gwyn`,
  `bosques-petrificados`, `dinos-neuquen`, `ruta-galesa`, `museos-ciudad`,
  `punta-cuevas`, `fiestas`, `cordero`, `cervecerias`, `chocolate`, `bodegas`,
  `mariscos`, `playas-patagonicas`, `termas`, `astroturismo`,
  `tren-fin-mundo`, `tren-patagonico`, `siete-lagos`, `circuito-chico`,
  `ruta-azul`, `peninsula-valdes-area` y `dique-ameghino`. En
  `/calendario-fauna/` falta una sola, `mara.jpg`. **Es el mismo caso que las
  35 del valle y los 26 logos: hacen falta los archivos, no código.** Van en
  `public/assets/actividades/` y `public/assets/fauna/` con exactamente ese
  nombre y extensión `.jpg`. Pesa más que los otros dos casos porque
  `/que-hacer-patagonia/` es, después de la home, la página con más enlaces
  internos del sitio (328 renderizados) y la que recibe al que todavía no sabe
  qué quiere hacer.
- **26 de los 40 logos de prestadores de `/ecosistema` no existen.** Medido el
  18/11: la página pide `assets/logos/Logo 01.png` a `Logo 40.png` y en el repo
  sólo están 01–09 y 12–16, así que **26 imágenes dan 404** y se ven como
  huecos. O se suben los 26 logos que faltan, o se sacan de la página las
  tarjetas que no tienen logo; lo que no conviene es dejarla así, porque es la
  página que muestra el ecosistema a un prestador que está decidiendo si entra.
- **`/sumar-gastronomia` es el tercer callejón sin salida, además de `/aike` y
  `/cuotas`.** Medido el 18/11: renderiza **cero enlaces** y tampoco tiene Open
  Graph, así que al compartirla no muestra tarjeta. Es una página de captación
  de restaurantes y está en el sitemap. Mismo arreglo que las otras dos: el
  footer compartido. Lo anoto junto a ellas y no lo toco por lo mismo —es una
  landing de captación y no quiero cambiarle el diseño sin tu OK—, pero las tres
  juntas son un arreglo de una corrida.
- **Corrección sobre los seis `.html` del buscador de reservas: viven en un
  archivo aparte, no adentro del checkout.** El 17/11 te los anoté como "seis
  `href` dentro de `public/patagonia-experiencias.html`". Revisado el 18/11:
  están en **`public/footer.js`**, el footer compartido que inyectan cinco
  páginas (`patagonia-experiencias`, `prestadores`, `ecosistema`,
  `manual-prestador` y la copia vieja `_v11`). O sea que **el arreglo es más
  barato de lo que te dije**: se cambian seis `href` en un solo archivo, que no
  tiene una línea de precios, de seña y saldo, de Mercado Pago ni de los
  webhooks de Make —sólo arma el HTML del pie—, y quedan arregladas las cinco
  páginas de una vez. No lo hice igual, porque ese archivo se inyecta en el
  checkout y vos todavía no me contestaste. Decime que sí y va en la próxima
  corrida, con el diff a la vista. (De paso: el footer compartido enlaza hoy
  sólo siete páginas internas, y no enlaza `/experiencias/`, ni las páginas de
  destino, ni `/pt-br/`. Si querés, en la misma corrida le sumo esos enlaces y
  el footer pasa a repartir autoridad en todo el ecosistema, que es lo que
  pediste.)

- **El footer del buscador de reservas sigue enlazando con `.html`, y es zona
  prohibida.** El 17/11 se sacaron los `.html` de los enlaces internos de nueve
  páginas de `public/` (ver "Hecho"), pero `public/patagonia-experiencias.html`
  no se tocó porque es el checkout. Esa página enlaza `prestadores.html`,
  `manual-prestador.html`, `ecosistema.html`, `terminos.html`,
  `privacidad.html` y `patagonia-experiencias.html` —seis enlaces que pasan por
  una redirección 308 cada vez que un buscador la rastrea—, y es la página con
  más tráfico del sitio. **Es cambiar seis `href`: no toca precios, ni el
  cálculo de seña y saldo, ni Mercado Pago, ni los webhooks de Make.** Decime
  si lo hago y lo hago en una corrida, con el diff a la vista antes de pushear.
- **`/aike` y `/cuotas` son callejones sin salida para Google.** Medido el
  17/11 renderizando las dos con Chromium: la página ya montada **no tiene un
  solo enlace** (`<a href>` = 0), ni al buscador de reservas, ni a la home, ni
  al footer del resto del sitio. El rastreador entra, lee y no tiene por dónde
  seguir, y ninguna de las dos le pasa autoridad a nada. No es un bug —las dos
  funcionan— pero las dos están fuera del tejido del sitio. El arreglo es el
  mismo footer que ya tienen las demás páginas, que es justo lo que pediste
  para todo el ecosistema; lo dejo anotado porque `/cuotas` es una landing de
  venta y prefiero no tocarle el diseño sin tu OK.

- **Hueco de catálogo en Santa Cruz: tenemos una sola ficha en todo El
  Calafate.** Anotado el 16/11 al publicar la guía de destino en los dos
  idiomas. Lo único publicado es `tour-alternativo-al-glaciar-moreno`, y es una
  ficha buena —la ruta de las estancias y la playa de icebergs, que casi nadie
  vende—, pero **"Perito Moreno" es probablemente la búsqueda más grande del
  brasileño en toda la Patagonia** y de todo lo que la página cuenta no
  vendemos nada más. Las tres que más valdrían, por orden: el **minitrekking**
  sobre el glaciar (es lo que todo el mundo busca después de ver las
  pasarelas), la **navegación Todo Glaciares** a Upsala y Spegazzini, y
  cualquier prestador de **El Chaltén** (las caminatas son gratis, pero el
  traslado El Calafate–El Chaltén, las cabalgatas y las salidas guiadas sí se
  venden). Con la guía ya publicada en las dos lenguas, una ficha nueva en
  Santa Cruz empieza con enlace interno desde una página de destino el mismo
  día en que se carga: es el lugar del catálogo donde un prestador nuevo rinde
  más rápido.
- **Dos fichas más publican el mismo texto que otra ficha nuestra, y éstas no
  son hermanas de slug.** Revisado el 16/11 (ver "Hecho"):
  `comarca-andina-full-day` de MerakiSur es palabra por palabra `comarca-andina`
  de LIMITS ADVENTURE, y `astroturismo-y-aventura-en-lago-rosario` de MerakiSur
  es la versión recortada de `astroturismo-en-lago-rosario-lodge` de LIMITS.
  Las dos agencias cargaron el texto del mismo operador. **Son dos páginas
  nuestras compitiendo entre ellas en Google hoy**, y a diferencia de los otros
  seis casos acá no hay nada en el código que lo detecte, porque los títulos
  son distintos. Decidir: una se queda con el texto y la otra se reescribe en
  el admin, o se despublica la repetida.
- Confirmar que el número de `WHATSAPP_PT` (+54 9 2945 64-2052) es el del guía
  que atiende en portugués.
- **Hueco de catálogo en Ushuaia: no vendemos la navegación del canal Beagle.**
  Encontrado el 12/11 escribiendo la guía de Ushuaia en portugués. De los 15
  tours de Tierra del Fuego que hay en Firestore, **sólo 8 están activos**, y
  entre los 7 inactivos están las dos navegaciones del canal Beagle
  (`Navegación Canal Beagle Pinguinera` y `Navegación Canal Beagle Lobos`), los
  dos Lagos Escondido y Fagnano viejos, la cabalgata en Lago Escondido, un
  Parque Nacional duplicado y el HELIEXPERIENCE de Laguna Esmeralda. **La
  navegación del Beagle es la búsqueda número uno del destino** —"navegação
  canal Beagle", "lobos marinos Ushuaia", "farol do fim do mundo"— y es lo
  primero que compra el que llega. Tampoco tenemos nada de nieve (Cerro Castor,
  trineo con perros, raquetas) ni de Antártida, que son las otras dos cosas por
  las que a Ushuaia se la busca. La página nueva las cuenta igual, porque una
  guía de destino que las omite no sirve, pero **sin enlace: estamos contando
  un paseo que después no podemos vender**. Si alguna de las dos navegaciones
  del Beagle se puede reactivar con el prestador, es la ficha de más valor por
  hora de trabajo que queda en todo el catálogo.
- **`www.patagoniaexperiencias.com` sirve el sitio entero con 200, no redirige.**
  Encontrado el 08/11 probando lo de Bing. En `public/_redirects` hay una regla
  `https://www.patagoniaexperiencias.com/* → https://patagoniaexperiencias.com/:splat 301`
  que **no se está aplicando**: el `www` devuelve 200 en la home, en
  `/puerto-madryn` y en `/pt-br/`, y tiene su propio `robots.txt`. No es grave
  —todas las páginas declaran el `<link rel="canonical">` al dominio sin `www`,
  así que Google consolida ahí— pero es el sitio entero duplicado en un segundo
  hostname. **El arreglo no es de código:** el `www` está enganchado al proyecto
  de Cloudflare Pages y Pages lo sirve antes de mirar `_redirects`. Se resuelve
  en el panel de Cloudflare, con una Redirect Rule de `www` al dominio sin `www`,
  o sacando el `www` de los dominios personalizados del proyecto. Eso necesita
  tu acceso a Cloudflare.
- Conectar Google Analytics para el informe semanal automático de consultas.
- Conectar Search Console, para que la tarea de la madrugada pueda ver el detalle
  de las páginas no indexadas y las búsquedas reales de Argentina y Brasil.
- Reclamar el sitio en Bing Webmaster Tools (se importa desde Search Console),
  para destrabar IndexNow en Bing.
- **Pasame el token de verificación por archivo XML de Bing.** Dijiste que ya
  reclamaste el sitio, pero IndexNow sigue devolviendo 403 el 08/11 y otra vez
  el 09/11, 24 horas después, con la clave publicada y accesible. En Bing
  Webmaster Tools, en Settings → Verify ownership → **Option 1 (XML file)**,
  hay un archivo `BingSiteAuth.xml` para descargar: pasame su contenido (o el
  código que trae adentro) y la corrida lo sube a la raíz del sitio. Eso cierra
  la verificación sin depender de la importación desde Search Console, que es
  lo que sospecho que quedó a medias.
- **Borrar en el admin el tour cargado dos veces.** `NAVEGACION RIO GRANDE |
  FULL-DAY` de MerakiSur está cargado dos veces, idéntico y con precio 0: ids
  `fZ0VBHDYqMvwDDBeDUuI` y `tgm3Dss1qfqQdiiyQ4hc`. El sitio publica uno solo
  (el build avisa en el log), así que no molesta para el SEO, pero conviene
  borrar el sobrante en el admin para que no reaparezca. De paso: el precio 0
  hace que la ficha se publique sin precio.
- **Dos fichas hermanas publican precios distintos.** Desde el 02/11 cada
  prestador tiene su propia URL, así que ahora se ven las dos en Google y la
  diferencia queda a la vista: `piedra-parada` de LIMITS ADVENTURE ($210.000)
  contra `piedra-parada-merakisur` ($250.000, y la de MerakiSur dice "día
  completo" contra las "10 horas" de la otra); y `peninsula-valdes` de
  Forastero tour ($160.000) contra `peninsula-valdes-sussanich-turismo`
  ($150.000, que sale de Puerto Pirámides en vez de Puerto Madryn y dura 11
  horas). No hay nada roto —son dos productos de dos agencias— pero si querés
  que no compitan por precio, eso se arregla en el admin, no en el código.
- **Seis pares de fichas hermanas publican el mismo texto.** Distinto de la
  nota de abajo: acá son las 14 fichas que el 02/11 pasaron a tener URL propia
  por prestador, y en 6 de esos 14 casos las dos agencias cargaron **palabra por
  palabra el mismo texto** (el del operador que presta el servicio). En español
  ya están las dos publicadas y compitiendo entre ellas:
  `trevelin-full-day-con-visita-al-campo-de-peonias-merakisur`,
  `ruta-galesa-con-complejo-hidroelectrico-futaleufu-merakisur`,
  `parque-nacional-los-alerces-portada-centro-y-complejo-hidroelectrico-futaleufu-merakisur`,
  `ruta-galesa-con-complejo-hidroelectrico-futaleufu-con-visita-al-campo-de-peonias-limits-adventure`,
  `alquiler-de-bicicletas-merakisur` y
  `parque-nacional-los-alerces-half-day-limits-adventure`. En portugués decidí
  **no** traducirlas, para no duplicar el problema en el otro idioma. Lo que hace
  falta es que cada prestador cuente lo suyo (qué incluye, qué no, desde dónde
  sale, cuánto dura), y eso se carga en el admin. Las otras 8 hermanas sí tienen
  texto propio y 5 ya tienen su página en portugués.

- **Dos fichas distintas venden El Doradillo.** `doradillo` y
  `el-doradillo-avistaje-costero-ballena-franca-austral` son el mismo lugar y
  el mismo producto (avistaje costero de ballena franca en el área protegida de
  El Doradillo), de dos prestadores distintos. **No es el caso de los
  duplicados de abajo: los textos son propios de cada uno**, con datos que ni
  siquiera coinciden (una dice 18 km de Puerto Madryn, la otra 19 km y 30 km de
  costa desde Punta Arco hasta el Cerro Prismático). Están las dos publicadas
  en español y en portugués, así que compiten entre ellas por la misma
  búsqueda. No hay nada roto y no hace falta tocar nada; si querés que no se
  pisen, lo que diferencia de verdad es que cada ficha diga desde dónde sale,
  cuánto dura y qué incluye, y eso se carga en el admin.

- **Las dos astroturismo de Lago Rosario son el mismo paseo, cargado dos
  veces.** `astroturismo-y-aventura-en-lago-rosario` (MerakiSur) y
  `astroturismo-en-lago-rosario-lodge` cuentan el mismo día, con el mismo
  itinerario, el mismo lodge a 48 km de Esquel y las mismas tres actividades a
  elección: la segunda es la versión larga de la primera. No son fichas
  hermanas (tienen títulos distintos, así que no las agrupa `slugs.js`) y por
  eso no aparecían en la lista de duplicados de abajo, pero para Google son dos
  páginas del mismo producto compitiendo entre ellas. En portugués tradujimos
  **sólo la versión larga** (06/11) para no repetir el problema. Habría que
  dejar una sola en el admin, o diferenciarlas de verdad.
- **`PASEOS AEREOS Y DE BAUTISMO` está cargada con la categoría `trekking`.**
  Es un vuelo en avión sobre el valle de Trevelin: la categoría que se ve en la
  ficha y la que usa el filtro de la app dicen "trekking". En la versión en
  portugués se publicó como "passeios aéreos", así que hoy las dos lenguas
  dicen cosas distintas. Se arregla en el admin, en un campo.

- **Tours repetidos en el catálogo.** Hay 7 grupos de fichas distintas que
  publican exactamente el mismo texto, así que para Google son la misma página
  y compiten entre ellas. Hay que decidir, grupo por grupo, si se consolidan en
  una ficha o si cada una cuenta algo propio (qué incluye, qué no, qué prestador):
  1. `bosque-de-alerces-milenarios-glaxiar` / `safari-lacustre-bosque-de-alerces-milenarios-glaxiar` / `safari-lacustre-al-alerce-milenario-cleona`
  2. `comarca-andina-full-day` / `comarca-andina` / `valle-de-cholila`
  3. `ruta-galesa-con-complejo-hidroelectrico-futaleufu` / `…-con-visita-al-campo-de-tulipanes` / `…-con-visita-al-campo-de-peonias`
  4. `ruta-galesa-con-peonias` / `ruta-galesa-medio-dia-con-visita-al-campo-de-peonias`
  5. `ruta-galesa-half-day` / `ruta-galesa-trevelin`
  6. `turismo-ancestral-sierra-colorada-lago-rosario` / `turismo-ancestral-sierra-colorada-y-lago-rosario`
  7. `alquiler-equipo-de-ski-por-1-dia` / `alquiler-equipo-de-ski-por-3-dias`
  Es catálogo, no código: la corrida automática no lo toca.
- **Localidades que la app de reservas no reconoce.** La tabla de localidades y
  alias (`GEO_PROVINCIAS`) vive dentro de `public/patagonia-experiencias.html`,
  que es zona prohibida, así que no la toqué. Le faltan: **Corcovado**,
  **Cholila**, **Comarca Andina**, **Pueblo Alto Lodge**, **Lago Rosario**,
  **Gualjaina** y **Aldea Escolar** — hay fichas publicadas en cada uno de esos
  lugares y el filtro por destino de la app no las encuentra. El arreglo es
  sumar una entrada por localidad en el array de `localidades` de Chubut, con
  sus alias; no toca precios ni checkout, pero está en el archivo del checkout.
  Decime si lo hago y lo hago en una corrida. (Del lado de Astro ya está
  cubierto: el cruce guía ↔ ficha usa su propia tabla, `src/lib/geo.js`.)
- **Las guías de viaje no tienen destino propio.** En Firestore las 60 guías no
  traen el campo `destino`, así que el código cae en `categoria` y la etiqueta
  que se ve arriba del título dice "Recomendado", "Aventura" o "Inspiración" en
  lugar del lugar. Si en el admin se les carga el destino, las guías se pueden
  agrupar y enlazar por lugar igual que las fichas. Es carga de datos, no código.
- **Las tres páginas de pago** (`pago-confirmado`, `pago-pendiente`, `pago-rechazado`)
  sirven 200 y son rastreables, sin `noindex`. Deberían llevar `noindex, follow`:
  son pantallas de resultado de una compra, no tienen nada que buscar y pueden
  aparecer en Google con un pedido ajeno. El cambio es una sola línea de `<meta>`
  en el `<head>` y no toca el flujo de Mercado Pago, pero son zona prohibida:
  hace falta tu OK para tocarlas.
- **Estrellas en el resultado de Google (`aggregateRating`).** Las fichas
  guardan un `rating` (4.8, 4.9…) que hoy se muestra en la página pero no se
  declara como dato estructurado. Declararlo haría aparecer estrellas en Google,
  que es lo que más sube el porcentaje de clics de todo lo que queda por hacer.
  **No lo hice y no lo voy a hacer solo:** Google exige que la calificación
  venga de reseñas reales de clientes, verificables, y las penas por inventarla
  son manuales y caras (se cae todo el sitio del resultado enriquecido). Si el
  rating de hoy lo carga el prestador o el admin a mano, no se puede publicar.
  El camino bueno es pedirle la reseña al cliente después del tour (hay email y
  WhatsApp del comprador) y recién con eso declarar `aggregateRating` con la
  cantidad real de reseñas. Decime si querés que arme el circuito de reseñas.
- `guia-peninsula-valdes-lite.html` tenía el `<link rel="canonical">` apuntando a
  **patagoniamagazine.com.ar**. Quedó en `noindex`, así que ya no regala
  autoridad, pero conviene revisar si quedaron más canónicas cruzadas entre los
  dos dominios.

## Pendientes (en orden de impacto)

1. **Las 147 páginas no indexadas.** Sin Search Console conectado no se puede
   sacar el detalle por motivo. Lo que sí se hizo (28/10) es la auditoría desde
   el otro lado: cruzar las 49 páginas de `public/` contra las 240 del sitemap.
   Aparecieron 13 rastreables fuera del sitemap y sin ningún enlace interno; ya
   están resueltas (ver "Hecho"). **Lo que queda del 147 es casi seguro el
   contenido duplicado del catálogo**: ver los 7 grupos anotados en
   "Para Marcelo". Hasta tener Search Console, ése es el camino.
2. **Las 7 fichas repetidas del catálogo siguen compitiendo entre ellas.**
   Resuelto el síntoma visible (31/10: cada ficha tiene su propia meta
   description escrita a mano, cero duplicadas), pero el cuerpo de la página
   sigue siendo idéntico en los 7 grupos y Google juzga el duplicado por el
   contenido, no por la description. **Esto no se arregla desde el código:**
   la decisión de catálogo está en "Para Marcelo" con los slugs grupo por
   grupo. Mientras siga abierta, cada grupo le resta posiciones al otro.

   **MEDIDO DE NUEVO EL 22/12/2026, y el problema es más grande de lo que dice
   este pendiente: no son 7 grupos, son 18.** El barrido comparó el cuerpo de
   las 132 fichas publicables entre sí, normalizado (sin HTML, sin acentos,
   sin mayúsculas). Resultado: **7 parejas publican el texto EXACTO, palabra
   por palabra** —`comarca-andina-full-day`/`comarca-andina`,
   `trevelin-full-day-con-visita-al-campo-de-peonias-merakisur`/`…-peonias`,
   `ruta-galesa-con-complejo-hidroelectrico-futaleufu-merakisur`/`…-futaleufu`,
   `parque-nacional-los-alerces-portada-centro-…-merakisur`/`…-centro-…`,
   `ruta-galesa-…-peonias-limits-adventure`/`ruta-galesa-…-peonias`,
   `alquiler-de-bicicletas-merakisur`/`alquiler-de-bicicletas` y
   `parque-nacional-los-alerces-half-day-limits-adventure`/`…-half-day`— y
   **18 grupos arrancan con los mismos 200 caracteres, que entre todos son 43
   fichas, o sea un tercio del catálogo**. Las 7 parejas exactas son todas
   MerakiSur ↔ LIMITS ADVENTURE: el mismo paseo cargado por los dos
   prestadores con el mismo texto. **Ojo que la lista de 7 grupos que está en
   "Para Marcelo" no es ésta**: aquélla se armó a ojo en octubre y sólo dos de
   sus grupos aparecen acá. La lista de arriba es la medida y es la que
   conviene usar cuando se tome la decisión de catálogo.

   **SUMADO EL 28/12/2026 — dos pares más, y los dos los pasa por alto el
   método de los 200 caracteres iniciales.** Los encontró el 11g al leer el
   texto de lo que iba a enlazar, que es la regla escrita el 27/12. *(a)*
   `caminata-con-raquetas` (683 caracteres) y
   `senderismo-con-raquetas-de-nieve-por-la-curva-de-los-guanacos` (1.592) son
   **del mismo prestador, MerakiSur**, y cuentan la misma excursión: el mismo
   circuito de La Curva de los Guanacos, los mismos 7 kilómetros camino a La
   Hoya, el mismo traslado en 4x4 y el mismo refrigerio al final. Arrancan
   distinto, así que ningún barrido de prefijo los agrupa. **La buena es la
   larga** —tiene itinerario, equipo incluido y está escrita para el lector—;
   la corta es una carga vieja que conviene despublicar en el admin. *(b)*
   `navegacion-canal-beagle-lobos` y `navegacion-canal-beagle-pinguinera`, de
   **All patagonia**, comparten palabra por palabra los primeros tres párrafos
   (92% de coincidencia): son la misma navegación, una de 2 h 30 que vuelve
   desde el faro y otra de 5 h que sigue hasta la isla Martillo. **Acá no hay
   nada que despublicar** —son dos productos y dos precios reales— pero el
   texto habría que diferenciarlo desde el admin, porque hoy las dos páginas
   compiten por la misma consulta con el mismo texto.

   **SUMADO EL 29/12/2026 — dos grupos más, encontrados por el mismo método:
   leer el texto antes de enlazarlo (11h).** *(a)* **El alerzal milenario está
   cargado TRES veces.** `bosque-de-alerces-milenarios-glaxiar` (LIMITS
   ADVENTURE, 5 horas) y `safari-lacustre-bosque-de-alerces-milenarios-glaxiar`
   (MerakiSur, 5 horas) publican **el mismo texto palabra por palabra** —la
   pasarela del río Arrayanes, los 2.000 m hasta Puerto Chucao, el cruce del
   Menéndez, Puerto Sagrario—, y `safari-lacustre-al-alerce-milenario-cleona`,
   del grupo duplicado 1, es la tercera. **Son la misma excursión de la misma
   embarcación vendida por tres prestadores**, y la diferencia que el lector ve
   es sólo el precio: $175.750, $316.825 y la de Cleona. Para "alerce milenario
   Parque Nacional Los Alerces", que es la consulta más grande del destino, el
   sitio presenta tres páginas idénticas. Por eso el bloque del 11h enlazó
   `expedicion-menendez-glaxiar`, que combina el alerzal con el Torrecillas y
   tiene texto propio, y dejó las tres afuera. *(b)* **`cabalgatas-en-esquel`
   (LIMITS, 2 horas) y `cabalgatas-familiares` (MerakiSur, de 1 a 2 horas)
   comparten el párrafo entero de Chacra Los Álamos** —los senderos que
   ascienden entre los cerros, las vistas de la cordillera y los valles, la
   vida cotidiana de los pobladores— y cuestan los dos $50.000: son el mismo
   paseo de la misma chacra. Arrancan con oraciones distintas, así que **el
   barrido de los 200 caracteres iniciales no las ve**, igual que el par de
   raquetas del 28/12. Las dos quedaron afuera del bloque del 11h.
3. **19 fichas no tienen versión en portugués, y de las 19 ninguna es de
   impacto alto.** (Eran 28 al 06/11 y 20 al 14/11.) **Revisión del 16/11: las
   dos variantes que encabezaban este pendiente —`comarca-andina-full-day` y
   `astroturismo-y-aventura-en-lago-rosario`— resultaron calcos de su ficha
   principal y no se traducen** (ver "Hecho" del 16/11): pasan a la decisión de
   catálogo. Con eso **la cola de este pendiente queda sin nada de valor alto**:
   quedan los 6 restaurantes de Comodoro y Rada Tilly (texto propio pero
   Comodoro no es destino brasileño), las 6 habitaciones del AGUADA HOTEL de
   Trelew (casi calcos entre ellas: conviene traducir una o dos y no las seis,
   y ahora el valle tiene guía pt que las enlazaría), las 4 variantes de Ruta
   Galesa, tulipanes y peonías colgadas de la decisión de catálogo, y
   `safari-lacustre-al-alerce-milenario-cleona`, del grupo duplicado 1.
   **Recomendación para la corrida que agarre esto:** traducir una o dos
   habitaciones del AGUADA (la doble y la matrimonial superior) y cerrar;
   los restaurantes de Comodoro rinden menos que casi cualquier otra cosa de
   esta cola.

   **HECHO el 21/11/2026, y el pendiente queda prácticamente cerrado.** Se
   tradujeron **dos habitaciones del AGUADA HOTEL** —la matrimonial superior
   (casal) y la triple twin superior (família ou grupo)—, que son las dos más
   diferenciadas de las seis: una cubre la búsqueda de pareja y la otra la de
   familia, y entre ellas no se pisan. **Las otras cuatro no se traducen a
   propósito** (son casi calcos entre sí: cambia el tipo de cama y la ducha
   por la bañera, y seis páginas pt casi iguales serían contenido duplicado
   en portugués). Con eso, **lo que queda de este pendiente no tiene nada que
   valga una corrida entera**: los 6 restaurantes de Comodoro y Rada Tilly
   (texto propio pero Comodoro no es destino brasileño), las 4 variantes de
   Ruta Galesa/tulipanes/peonías y `safari-lacustre-al-alerce-milenario-cleona`
   —todas colgadas de la decisión de catálogo— y las tres de Caviahue, que
   están en el pendiente 3b esperando a Marcelo. **Se puede dar por cerrado
   salvo que el admin publique fichas nuevas con texto propio**, que es el
   chequeo del pendiente 13.

   **REABIERTO el 25/11/2026, y con la cola mejor que nunca: las cinco fichas
   nuevas de All patagonia en Ushuaia son hoy lo de más valor para traducir
   que hay en todo el catálogo.** Son `parque-nacional-tierra-del-fuego-all-patagonia`,
   `lagos-escondido-y-fagnano`, `lagos-4x4-off-road`,
   `cabalgata-en-lago-escondido-1-hora` y `heliexperience-laguna-esmeralda`.
   Tres razones, las mismas tres del 14/11 cuando se tradujeron las de
   VÉRTICE: Ushuaia es de los destinos más buscados por el brasileño, la guía
   pt de Ushuaia ya está publicada y las enlazaría, y **dos de las cinco no
   compiten con nada del catálogo** —la cabalgata al lago Escondido y el
   sobrevuelo en helicóptero a la Laguna Esmeralda son actividades que no
   existían—. El helicóptero además es la clase de búsqueda que el brasileño
   hace entera en portugués ("sobrevoo de helicóptero Ushuaia"). **Ojo con dos
   claves:** la del Parque Nacional va con el slug único
   (`...-all-patagonia`), porque la base la tiene la ficha de Noelia Ferrario,
   que ya está en portugués; y `lagos-4x4-off-road` se pisa con
   `lagos-off-road`, que ya tiene pt, así que si se traduce hay que escribirle
   un texto que no sea el mismo. **Recomendación: traducir tres —la cabalgata,
   el helicóptero y los Lagos Escondido y Fagnano— y dejar las otras dos
   colgadas de la decisión de catálogo del bullet de "Para Marcelo".**
   (El barrido cuenta 35 fichas sin pt por slug único; las otras 30 son las
   que ya estaban anotadas acá como de valor bajo o colgadas de catálogo.)

   **HECHO el 26/11/2026: se tradujeron las tres de valor y el pendiente vuelve
   a quedar sin nada que valga una corrida entera.** Las tres son
   `cavalgada-no-lago-escondido-ushuaia`,
   `sobrevoo-de-helicoptero-laguna-esmeralda-ushuaia` y
   `lagos-escondido-e-fagnano-passo-garibaldi-ushuaia`, escritas a mano (no por
   el script), con cuerpo completo, meta description de 147 a 154 caracteres,
   alt de foto y tres FAQ cada una, y `hreflang` recíproco verificado contra su
   ficha en español. **Las otras dos se dejaron sin traducir a propósito**, como
   recomendaba este pendiente: `parque-nacional-tierra-del-fuego-all-patagonia`
   y `lagos-4x4-off-road` cuelgan de la decisión de catálogo de Marcelo (las dos
   pisan un paseo que ya vende Noelia Ferrario y que ya tiene su página pt).
   **Ojo con el texto de los lagos:** se escribió desde el cuerpo en español de
   la ficha de All patagonia —Velo de Novia, Valle Carbajal, Rancho Hambre,
   paso Garibaldi, cordero fueguino, almuerzo no incluido— y no se reusó nada
   de `lagos-off-road`, que es el 4x4 de Noelia y ya tenía pt: son dos páginas
   del mismo mirador contando dos paseos distintos, no un calco.
   Con eso el barrido cuenta **32 fichas sin pt** (eran 35): las 32 son las ya
   anotadas como de valor bajo (6 restaurantes de Comodoro, 4 habitaciones del
   AGUADA, las variantes de Ruta Galesa/tulipanes/peonías) o colgadas de
   catálogo, más las tres de Caviahue del pendiente 3b, que esperan a Marcelo.

   **REABIERTO Y VUELTO A CERRAR el 28/11/2026, con la traducción de más valor
   que tenía el catálogo.** El admin publicó cuatro fichas de All patagonia y
   una es **el Perito Moreno clásico de El Calafate**
   (`glaciar-perito-moreno-con-safari-nautico`). Se tradujo a mano en la misma
   corrida, porque es el caso que este pendiente venía esperando desde el
   16/11: la guía pt de El Calafate se publicó con **una sola** ficha a la que
   derivar el clic, y "Perito Moreno" es la búsqueda más grande del brasileño
   en toda la Patagonia argentina. Publicada en
   `/pt-br/experiencias/glaciar-perito-moreno-passarelas-safari-nautico-el-calafate/`.
   **Las otras tres no se traducen todavía, y por una razón:** las tres se
   pisan con fichas que ya tienen página pt —el Parque Nacional con tren con la
   de Explore Tierra del Fuego, el trekking a la Laguna Esmeralda con las de
   Noelia y VÉRTICE, y la navegación en yate con las otras dos del Beagle del
   mismo prestador—, así que cuelgan de la decisión de catálogo del bullet de
   "Para Marcelo" del 28/11. **Con eso el barrido cuenta 38 fichas sin pt**
   (eran 32 el 26/11: +4 nuevas y −1 traducida, más las tres que ya venían),
   y de las 38 ninguna es de valor alto sin que antes Marcelo decida.

   *(Detalle del pendiente, que sigue valiendo como molde de trabajo.)*

   **Detalle anterior — 19 fichas no tienen versión en portugués.** (Eran 28 al 06/11 y 20 al
   14/11.) **Las cinco de Ushuaia de VÉRTICE se tradujeron el 15/11** y están
   en "Hecho": con eso Ushuaia pasó de 8 a 13 fichas pt y es el destino pt
   mejor cubierto después del valle. **De las 19 que quedan, por orden de
   impacto para Brasil:** las dos variantes que aparecieron en el barrido del
   15/11 y que **hay que revisar antes de traducir**
   (`comarca-andina-full-day` y `astroturismo-y-aventura-en-lago-rosario`:
   tienen description propia en español y su ficha principal —`comarca-andina`
   y `astroturismo-en-lago-rosario-lodge`— ya está en portugués, así que
   primero hay que leer si el texto es propio o un calco, como pasó con las
   tres de MerakiSur); después los 6 restaurantes de Comodoro Rivadavia y Rada
   Tilly (`tunet-restaurante`, `molle-verde`, `puerto-cangrejo`, `cordano`,
   `hilario`, `in-rada-tilly` — texto propio y bien escrito, pero Comodoro no
   es destino brasileño: valor bajo); las 6 habitaciones del AGUADA HOTEL de
   Trelew (**ojo: entre ellas son casi calcos**, conviene traducir una o dos y
   no las seis, y ahora el valle tiene guía pt que las enlazaría); las 4
   variantes de Ruta Galesa, tulipanes y peonías, colgadas de la decisión de
   catálogo; y `safari-lacustre-al-alerce-milenario-cleona`, del grupo
   duplicado 1.

   **Ojo con el método del barrido, corregido el 15/11:** el cruce contra
   `traducciones-pt.json` que da "fichas sin pt" **tiene falsos negativos con
   las hermanas**. Si se acepta como traducida una ficha cuya clave *base*
   existe en el JSON (`pt[slugUnico] || pt[slugificar(titulo)]`), la hermana
   queda tapada por la principal: así
   `trekking-laguna-esmeralda-vertice-expediciones` no aparecía como faltante
   aunque no tenía página pt. **El cruce tiene que ser sólo por slug único.**

   *(Lo de abajo es el detalle histórico del pendiente, que sigue valiendo
   como molde de trabajo.)*

   **Detalle anterior — 28 fichas no tienen versión en portugués.** Al 06/11 hay 112 fichas en
   español y 84 en portugués. Una ficha sin traducir **no puede posicionar en
   Brasil**: no existe en `/pt-br/` y no recibe hreflang. De las 28 que faltan,
   **18 se pueden traducir ya** y **10 no conviene traducirlas**: 6 son fichas
   hermanas que publican exactamente el mismo texto en español que su principal
   (ver el pendiente 4), 3 son las hermanas de MerakiSur que **revisadas el
   06/11 resultaron casi calcos** de su principal (`lago-bagillt-merakisur` es
   el mismo texto salvo el último párrafo; `rafting-en-corcovado-merakisur` es
   la primera mitad del texto de LIMITS, sin el bloque de qué incluye;
   `panoramicas-de-esquel-merakisur` repite el párrafo de LIMITS y le suma
   recomendaciones propias — ésa es la única de las tres que vale la pena, y
   recién después de la decisión de catálogo) y 1 es
   `safari-lacustre-al-alerce-milenario-cleona`, del grupo duplicado 1.
   Lo de más impacto ya está hecho: glaciares y aves (04/11) y vuelo panorámico
   de Trevelin, astroturismo de Lago Rosario, los dos paquetes de 3 noches
   (ski week en La Hoya y peonías en Trevelin) y Cantina Marcelino (06/11).
   **Novedad del 14/11: son 20, y las dos nuevas van primero.** El admin
   publicó dos fichas de VÉRTICE EXPEDICIONES en Ushuaia —
   `packrafting-rio-olivia` (actividad nueva: no había packrafting en el
   catálogo) y `trekking-laguna-esmeralda-vertice-expediciones` (hermana con
   texto propio de verdad, 5 horas con bastones y crampones incluidos contra
   las 6 horas de la de Noelia Ferrario)—. Las dos ya tienen su meta
   description en español. **Son las dos de más valor para traducir que hay
   hoy**, por tres razones: Ushuaia es de los destinos más buscados por el
   brasileño, la guía pt de Ushuaia ya está publicada y las enlazaría, y el
   packrafting no compite con nada del catálogo. **Ojo con la clave de la
   hermana:** va con el slug único
   (`trekking-laguna-esmeralda-vertice-expediciones`), no con el base, porque
   la base la tiene la ficha de Noelia Ferrario, que ya está en portugués.
   **De las otras 18, por orden de impacto para Brasil:** 6 restaurantes de
   Comodoro Rivadavia y Rada Tilly (`tunet-restaurante`, `molle-verde`,
   `puerto-cangrejo`, `cordano`, `hilario`, `in-rada-tilly` — texto propio y
   bien escrito, pero Comodoro no es destino brasileño: valor bajo), las 6
   habitaciones del AGUADA HOTEL de Trelew (**ojo: entre ellas son casi
   calcos**, conviene traducir una o dos y no las seis) y las variantes de Ruta
   Galesa, tulipanes y peonías que quedan colgadas de la decisión de catálogo. El resto son 7 habitaciones y paquetes de
   alojamiento, 6 restaurantes y varias variantes de Ruta Galesa, tulipanes y
   peonías. **Se traducen a mano, de a 5 por corrida** (como el 02, 03 y 04/11):
   escribir la entrada en `src/data/traducciones-pt.json` **con el slug único de
   la ficha como clave**, con título, meta description, cuerpo, destino,
   categoría, duración, alt y 2–3 FAQ. El `hash` sale de la huella de la ficha
   en Firestore (`huella()` de `scripts/traducir-pt.mjs`): con el hash correcto
   el script no vuelve a traducir por arriba de lo escrito a mano. Los tours se
   leen sin credenciales con la API REST pública de Firestore que usa
   `src/lib/contenido.js`, así que el cuerpo en español se saca de ahí y no hay
   que rasparlo del HTML. El script `scripts/traducir-pt.mjs` hace lo mismo con
   la API de Anthropic, pero pide `ANTHROPIC_API_KEY`, que la corrida de la
   madrugada no tiene.
3b. **NUEVO — el catálogo estrenó un destino, Caviahue y el volcán Copahue
   (Neuquén), y está suelto del resto del sitio.** Encontrado el 19/11 midiendo
   el sitemap: pasó de 305 a **308 URLs**, y las tres nuevas son
   `ascenso-crater-volcan-copahue`, `ascenso-cumbre-volcan-copahue` y
   `salto-del-agrio`, de un prestador de geoturismo de Caviahue. Es la primera
   vez que el catálogo sale de Chubut, Tierra del Fuego y Santa Cruz. Lo que les
   falta, por orden: **ninguna página informativa del sitio nombra Caviahue ni
   Copahue**, así que las tres cuelgan sólo del listado `/experiencias/` y del
   bloque "seguí explorando la zona", que les ofrece Trevelin, Valdés y Ushuaia
   —a mil kilómetros— porque no hay nada cerca; **ninguna tiene versión en
   portugués** (con eso el hueco pt del pendiente 3 pasa de 19 a 22 fichas, y
   éstas tres sí tienen texto propio); y **el footer y el menú no ofrecen
   Neuquén** como destino. Las descriptions escritas a mano ya se resolvieron
   hoy (ver "Hecho"). Lo que sigue, cuando Marcelo confirme que Neuquén es
   destino y no una prueba: una página informativa corta de Caviahue–Copahue en
   español que las enlace (el volcán activo, el salto multicolor, las termas y
   la nieve de Caviahue), y recién después la traducción pt. **Antes de
   escribirla hay que preguntarle a Marcelo** si el prestador se queda, porque
   el sitio se vende como "experiencias de todo el Chubut y la región" y abrir
   un destino nuevo es decisión suya, no de SEO.

3c. **Las páginas informativas de `public/` no enlazaban ni una sola ficha.
   — CERRADO el 24/11/2026.** Las ocho páginas del problema ya tienen su
   bloque de enlaces indexables: `/calendario-fauna/` (22/11, 17 fichas),
   `/que-hacer-patagonia/` (23/11, 19), `/guias-de-viaje/peninsula-valdes/`
   (24/11, 11), las cinco del micrositio del valle del Chubut (24/11: portada
   6, Dolavon 5, Rawson 4, Gaiman 3 y 28 de Julio 3, más Trelew que ya estaba
   del 21/11) y `/que-comer-patagonia/` (24/11, 21). **Los 130 enlaces a
   `/patagonia-experiencias#tour/` siguen intactos**: en las ocho páginas se
   sumó, nunca se reemplazó, así que el camino a la venta no cambió en
   ninguna. Lo que cambió es que ahora hay **87 enlaces internos nuevos a
   fichas de `/experiencias/`** desde las páginas con más texto y más visitas
   del sitio. Las dos copias viejas de la guía de Valdés que figuraban en la
   tabla (`/guia-peninsula-valle-2026` y `.../peninsula-valdes/peninsula-valle`)
   **no hacían falta: las dos responden 301** a la guía buena por
   `public/_redirects`. **Lo que queda de este pendiente para las corridas que
   vienen es sólo mantenimiento:** cada vez que el admin publique una ficha
   nueva en un destino que ya tiene página informativa, sumarla al bloque de
   esa página. Y el método no cambia: el mapeo sale del cruce
   `urlReserva`/`urlFicha` de `/aike/catalogo.json`, nunca del slug pelado del
   ancla.

   **Hallazgo de la corrida del 24/11, para Marcelo o para una corrida de
   contenido: la página de Rawson del micrositio del valle tiene un enlace
   mal rotulado.** Su único enlace de excursión dice "Avistaje de toninas
   overas · desde el Puerto de Rawson, los 365 días del año" y apunta a
   `#tour/el-doradillo-avistaje-costero-ballena-franca-austral`, que es el
   avistaje de **ballenas** desde Puerto Madryn: ni el animal ni la ciudad
   coinciden. **No se tocó**, porque es el único camino a la oferta que tiene
   esa página y cambiarlo es tocar la venta. El catálogo **no tiene hoy
   ninguna ficha de avistaje de toninas**: el prestador de Rawson
   (Estación Marítima) está sólo como beneficio de Patagonia Puntos. Las dos
   salidas son: que Marcelo sume esa excursión al catálogo, o reescribir el
   rótulo para que diga lo que el enlace realmente vende.

   *(Lo de abajo es el detalle histórico del pendiente, que sigue valiendo
   como molde de trabajo.)*

   **Detalle anterior — las páginas informativas de
   `public/` no enlazan ni una sola ficha: mandan los 130 enlaces a un ancla
   de la app de reservas.** Encontrado el 21/11 al sumarle el bloque de
   alojamiento a la guía de Trelew. Las guías y landings de `public/` enlazan
   cada tour como
   `href="/patagonia-experiencias#tour/<slug>" target="_blank"`, o sea **a un
   fragmento (`#tour/...`) de la app de reservas**. Para Google un `#` no es
   una URL distinta: los 130 enlaces cuentan como 130 enlaces a
   `/patagonia-experiencias` y **cero** a las 121 fichas de `/experiencias/`.
   O sea que las mejores páginas informativas del sitio —las que tienen el
   texto largo, los datos estructurados y las visitas— no le pasan
   absolutamente nada de autoridad interna a las páginas que venden, y toda
   la fuerza interna se concentra en una sola URL, que además es la de la app.
   El reparto medido hoy:

   | Página | enlaces a la app | enlaces a ficha |
   |---|---|---|
   | `/calendario-fauna/` | 44 | **17** (22/11) |
   | `/que-hacer-patagonia/` | 39 | **19** (23/11) |
   | `/guias-de-viaje/peninsula-valdes/` | 13 | 0 |
   | `/guia-peninsula-valle-2026` | 13 | 0 |
   | `.../peninsula-valdes/peninsula-valle` | 13 | 0 |
   | `/guias-de-viaje/valle-del-chubut/` (las 4 de localidad) | 2 c/u | 0 |
   | `/que-comer-patagonia/` | 1 | 0 |
   | `/guias-de-viaje/valle-del-chubut/trelew/` | 5 | **6** (21/11) |

   **OJO — CORRECCIÓN DEL 22/11: el reemplazo mecánico `#tour/<slug>` →
   `/experiencias/<slug>/` ES INCORRECTO y manda a la ficha del prestador
   equivocado.** El slug del ancla de la app es el `slugReserva`
   (`slugApp(titulo)` + sufijo `-2`, `-3` cuando dos prestadores cargaron el
   mismo título), y **no es el slug de la URL de Astro**, que desde el 02/11
   lleva sufijo de prestador. Medido hoy sobre los 17 slugs de
   `/calendario-fauna/`: **5 de 17 apuntaban a otra ficha**. El peor caso es
   `#tour/peninsula-valdes`, el más enlazado de la página (12 veces), que es
   el tour de SUSSANICH y cuya ficha es
   `/experiencias/peninsula-valdes-sussanich-turismo/` — mientras que
   `/experiencias/peninsula-valdes/` es **de otro prestador**. También estaban
   mal `piedra-parada`, `parque-nacional-los-alerces-full-day`,
   `panoramicas-de-esquel` y `trekking-laguna-esmeralda`.
   **El mapeo correcto sale de `/aike/catalogo.json`**, que publica
   `urlReserva` (el ancla de la app) y `urlFicha` (la URL de Astro) del mismo
   tour: se cruza `urlReserva` que termine en `#tour/<slug>` y se lee
   `urlFicha`. Cualquier corrida que siga con este pendiente tiene que usar
   ese cruce, nunca el slug pelado.

   **Avance al 23/11: van dos páginas de ocho, y son las dos más grandes.**
   `/calendario-fauna/` (22/11, 17 fichas) y `/que-hacer-patagonia/` (23/11,
   19 fichas). Entre las dos eran 83 de los 130 enlaces del problema, o sea
   **el grueso ya está**. Lo que queda son páginas chicas: las dos de
   Península Valdés (13 enlaces cada una, pero las dos son copias de la misma
   guía y una de ellas, `/guia-peninsula-valle-2026`, ya responde 301), la
   portada del micrositio del valle y las cuatro de localidad (2 enlaces cada
   una) y `/que-comer-patagonia/` (1). El método quedó probado dos veces y no
   tiene vueltas: cruzar `/aike/catalogo.json`, verificar 200 con `curl`,
   sumar la sección al final sin tocar un solo enlace existente, renderizar
   con Playwright a 1280 y a 390 px, y recién ahí pushear.

   **Y sobre reemplazar o sumar: el 22/11 se eligió SUMAR, y conviene seguir
   así.** En `/calendario-fauna/` los 44 enlaces `#tour/` **son el único
   camino a la oferta que tiene la página** (no hay ningún otro CTA de
   reserva), así que cambiarles el destino es tocar la venta. Lo que se hizo
   es lo que ya había funcionado en la guía de Trelew el 21/11: **un bloque
   nuevo al final que enlaza las fichas**, sin tocar un solo enlace existente.
   Cero riesgo de venta, reversible, y la página pasa de 0 a 17 enlaces a
   ficha. **Cómo hacerlo, que es lo que pide cuidado:**
   una página por corrida, verificando con `curl` que cada slug sirva 200
   antes de tocarlo (los slugs de ficha llevan sufijo de prestador desde el
   02/11 y el ancla de la app puede quedar viejo), renderizando después con
   `scripts/barrido-render.mjs` para confirmar que los enlaces sobreviven al
   JavaScript, y **sin tocar `public/patagonia-experiencias.html`**, que es
   zona prohibida: acá no se toca la app, sólo los enlaces que apuntan a
   ella desde las guías. El orden por impacto es el de la tabla:
   `/calendario-fauna/` y `/que-hacer-patagonia/` primero, que son 85 de los
   130. **Ojo con no romper la venta:** la ficha tiene su propio botón de
   reserva que lleva a la app, así que el camino a la compra sigue existiendo
   y gana un paso con contenido indexable en el medio; si Marcelo prefiere
   que el clic siga yendo derecho a la app, la alternativa es dejar el CTA
   como está y **sumar** un enlace de texto a la ficha, pero eso es decisión
   suya y conviene preguntarlo antes de hacer las dos páginas grandes.

4. **Seis fichas hermanas publican el mismo texto que su principal.** Resuelto
   el lado del código el 03/11 (ver "Hecho"): las traducciones se indexan por
   slug único y una hermana publica en `/pt-br/` en cuanto se le escribe su
   entrada. Lo que queda es de catálogo: de las 14 hermanas, 8 tienen texto
   propio y **6 publican en español, palabra por palabra, el mismo texto que su
   ficha principal** —dos agencias cargaron el texto del mismo operador—. Son
   `trevelin-full-day-con-visita-al-campo-de-peonias-merakisur`,
   `ruta-galesa-con-complejo-hidroelectrico-futaleufu-merakisur`,
   `parque-nacional-los-alerces-portada-centro-y-complejo-hidroelectrico-futaleufu-merakisur`,
   `ruta-galesa-con-complejo-hidroelectrico-futaleufu-con-visita-al-campo-de-peonias-limits-adventure`,
   `alquiler-de-bicicletas-merakisur` y
   `parque-nacional-los-alerces-half-day-limits-adventure`. Para Google son dos
   páginas iguales compitiendo entre ellas, en español ya hoy; en portugués no
   se traducen a propósito, para no repetir el problema. **Va en "Para Marcelo":
   es decisión de catálogo**, no de código.

   **Sumado el 16/11: son ocho, no seis, y dos de ellas no comparten slug.**
   `comarca-andina-full-day` (MerakiSur) publica palabra por palabra el texto
   de `comarca-andina` (LIMITS ADVENTURE), y
   `astroturismo-y-aventura-en-lago-rosario` (MerakiSur) es la versión
   condensada de `astroturismo-en-lago-rosario-lodge` (LIMITS), con un solo
   párrafo propio al final. **Estos dos casos son peores que los seis
   anteriores**, porque no son fichas hermanas de un mismo slug —tienen títulos
   distintos, así que `conSlugsUnicos` no los agrupa— y las dos se publican con
   URL limpia y compiten de verdad en español, hoy, sin que nada en el código
   lo marque. Revisarlos fue lo que pedía la bitácora del 15/11.
5. **`/pt-br/` casi no tiene contenido informativo. — CERRADO el 16/11/2026
   en cobertura; REABIERTO Y VUELTO A CERRAR el 04/12/2026 por el lado de la
   profundidad; y otra vez el 11/12/2026, ya con la primera de sub-destino.**

   **Lo del 11/12: la primera página de sub-destino, y una decisión que vale
   más que la página.** Se publicó
   `/pt-br/avistagem-de-baleias-puerto-piramides/`, que era literalmente el
   primer nombre de la lista que este pendiente venía arrastrando desde el
   16/11 ("Puerto Pirámides, Gaiman, El Chaltén propio"). Se eligió Pirámides
   y no El Chaltén por una razón de catálogo y no de volumen: **acá hay a
   dónde derivar el clic** —una excursión que sale del propio Puerto
   Pirámides (`excursao-peninsula-valdes-puerto-piramides`) y cuatro fichas pt
   más de Valdés y ballenas— y en El Chaltén el catálogo todavía no vende
   nada. Una página de sub-destino sin oferta propia es sólo embudo de arriba.

   **Lo importante de la corrida no fue la página portuguesa sino lo que se
   decidió NO publicar.** La página en español ya estaba escrita cuando, al
   verificar canibalización contra producción, apareció
   `/guias/puerto-piramides-el-pueblo-sonado-escondido-entre-acantilados-y-ballenas/`:
   **una guía de la revista de 1.230 palabras sobre el mismo pueblo**, que ya
   cubre el avistaje embarcado, el semisumergible, el kayak, Punta Pirámide,
   dónde dormir, los 100 km por la RP-2 y la tasa de acceso. Publicar la
   segunda página en español era **fabricar a mano el duplicado del
   pendiente 2**, así que se tiró. El `hreflang` empareja la portuguesa con
   esa guía, que es la página en español del pueblo.

   **Y de ahí salió un mecanismo reusable que antes no existía:**
   `src/data/pares-pt-guias.js` declara `slug de guía → URL en portugués` y
   `src/pages/guias/[slug].astro` le pasa `alternos` al layout. **Las 60
   guías de la revista nunca habían emitido `hreflang`**: cada una vivía como
   página suelta. Ahora, cada vez que una página pt responda la misma
   pregunta que una guía ya publicada, el par se declara en una línea en vez
   de escribir una guía nueva en español. Sin par, `alternos` queda en `null`
   y la guía sigue exactamente como antes: las otras 59 no cambiaron en nada.

   **Lo que queda de este pendiente:** las otras de sub-destino —**El Chaltén
   propio** (ojo: sin oferta en el catálogo, ver arriba) y **Gaiman**— y la de
   costos, con la misma advertencia de siempre. Y antes de escribir cualquiera
   de las dos, **el chequeo nuevo que esta corrida aprendió a los golpes:
   buscar primero si la revista ya tiene una guía del mismo lugar**, porque
   son 60 notas en español y ninguna estaba cruzada contra `/pt-br/`.

   **Lo del 04/12: la primera página de tema de `/pt-br/`.** El 16/11 este
   pendiente quedó cerrado en *cobertura* (los cuatro destinos grandes, el
   país, el calendario de fauna y la gastronómica) y dejó escrito que, si se
   reabría, no era por cobertura sino por **profundidad**: páginas de
   sub-destino o informacionales de tema, del tipo "quanto custa viajar pela
   Patagônia" o "roteiro de 7 dias". El 03/12 la recomendación de la corrida
   siguiente fue justamente ésa. **Se hizo el roteiro**, publicado en
   `/pt-br/roteiro-patagonia-argentina/`.

   **Por qué el roteiro y no "quanto custa".** "roteiro Patagônia argentina",
   "roteiro 7 dias Patagônia" y "quantos dias na Patagônia" son de las
   consultas más grandes del brasileño que todavía no eligió destino, y la
   página se escribe entera sin tocar un solo precio. "Quanto custa" obliga a
   escribir números que se vuelven viejos solos, que hay que mantener y que
   además rozan la fórmula de venta: queda anotada abajo como opción, pero la
   recomendación es no hacerla mientras no haya alguien que la actualice.

   **Cómo se evitó que se pelee con la página de país.** El riesgo real era
   canibalizar `/pt-br/o-que-fazer-na-patagonia-argentina/`, que ya tenía una
   sección `#roteiros` con 7/10/15/20 días resumidos en cuatro párrafos. Se
   resolvió como hub → spoke: **la de país se queda con la intención "o que
   fazer / qué regiones hay"** y su sección de roteiros ahora enlaza hacia la
   nueva; **la nueva se queda con "roteiro dia a dia / quantos dias"** y
   desarrolla 29 días uno por uno. **No se repite ni un párrafo entre las
   dos** — eso se verificó a mano, no es una suposición.

   **Lo que queda de este pendiente, si alguna vez se reabre otra vez:**
   páginas de sub-destino (Puerto Pirámides, Gaiman, El Chaltén propio) y la
   de costos, con la advertencia de arriba. Antes de escribir otra conviene
   ver en Search Console, cuando esté conectado, qué consultas traen ya las
   nueve que hay.

   *(Lo de abajo es el detalle del cierre del 16/11, que sigue valiendo.)*

   **Detalle del 16/11/2026.**
   Las ocho páginas informativas en portugués están publicadas y las ocho
   tienen su par en español con `hreflang` recíproco: calendario de fauna
   (07/11), Puerto Madryn (08/11), la puerta de entrada general (09/11),
   Esquel–Trevelin (10/11), la gastronómica (11/11), Ushuaia (12/11, par en
   español el 13/11), el valle del Chubut (14/11) y **El Calafate y los
   glaciares (16/11, las dos lenguas en la misma corrida)**. Con eso
   `/pt-br/` cubre los cuatro destinos grandes de la Patagonia argentina,
   el país, el calendario de fauna y la gastronomía. **Lo que sigue de este
   pendiente, si se reabre, no es cobertura sino profundidad:** páginas de
   sub-destino (Puerto Pirámides, Gaiman, El Chaltén propio) o informacional
   de tema (quanto custa viajar pela Patagônia, roteiros de 7/10/15 dias en
   página propia). Antes de escribir una nueva conviene ver en Search
   Console, cuando esté conectado, qué consultas ya traen las ocho que hay.
   El molde quedó probado ocho veces y está descrito abajo.

   *(Lo de abajo es el detalle histórico del pendiente.)*

   **Detalle anterior.** Encontrado el 07/11:
   el español tiene 60 guías de viaje más 7 páginas informativas
   (`/calendario-fauna/`, `/que-hacer-patagonia/`, `/que-comer-patagonia/`,
   `/puerto-madryn`, `/valle-del-chubut`, `/esquel-trevelin`,
   `/guias-de-viaje/…`); el portugués tenía **84 fichas de venta y cero
   contenido informativo**. El brasileño que todavía no sabe cuándo viajar
   busca en informacional ("o que fazer em Puerto Madryn", "melhor época para
   ver baleias", "quanto tempo ficar em Puerto Madryn") y ahí no existíamos.
   Ya están hechas **dos**: el calendario de fauna (07/11) y la guía de
   destino de Puerto Madryn y Península Valdés (08/11), las dos en "Hecho".
   Ya están hechas **cinco**: el calendario de fauna (07/11), la guía de
   destino de Puerto Madryn y Península Valdés (08/11), la puerta de entrada
   general "o que fazer na Patagônia argentina" (09/11), la guía de **Esquel,
   Trevelin y Los Alerces** (10/11, con 32 fichas pt enlazadas) y la
   **gastronómica** "o que comer na Patagônia" (11/11, con 20 fichas pt
   enlazadas), las cinco en "Hecho". Con eso `/pt-br/` ya cubre los dos
   destinos grandes —costa y cordillera—, el país, el calendario de fauna y
   la gastronomía.
   Ya están hechas **seis**: con la guía de **Ushuaia y Tierra del Fuego**
   (12/11, las 8 fichas pt del destino enlazadas) `/pt-br/` cubre los tres
   destinos grandes de la Patagonia argentina.
   Ya están hechas **siete**: el 14/11 se publicó el **valle del Chubut**
   (`/pt-br/o-que-fazer-em-trelew-e-gaiman/`), con las 17 fichas pt del valle
   enlazadas y `hreflang` recíproco contra `/valle-del-chubut`.
   **Lo que queda es una sola: El Calafate y los glaciares.** Hoy tiene una
   ficha publicada (`tour-alternativo-al-glaciar-moreno`) y nada más, así que
   una guía de destino de allá no tiene a dónde derivar el clic: por eso el
   14/11 se eligió el valle, que tenía 17. Pero **"Perito Moreno" es
   probablemente la búsqueda más grande del brasileño en toda la Patagonia**,
   y la página se sostiene sola con contenido informativo (cuántos días, cómo
   llegar desde Brasil, la pasarela del glaciar, el minitrekking, El Chaltén y
   las dos caminatas que se hacen sin guía ni entrada, cuándo se rompe el
   frente de hielo). Dos caminos, los dos válidos: hacerla igual con la ficha
   que hay y aceptar que casi todo el clic se va a ir a `/pt-br/experiencias/`,
   o esperar a que Marcelo sume prestadores en Santa Cruz. **Si se hace, el
   molde ya está probado siete veces y el trabajo es de una corrida.**
   El molde: página Astro en
   `src/pages/pt-br/`, datos del mismo archivo que usa la página en español
   (una sola verdad), `hreflang` recíproco agregado a mano en el `<head>` de
   la página española de `public/`, FAQPage con las preguntas con las que
   busca un brasileño y enlaces a las fichas pt que correspondan. **Ojo:** las
   páginas informativas en español viven en `public/`, así que la versión en
   portugués conviene hacerla en Astro (como el calendario) y no duplicando
   HTML de 200 KB.
   **La excepción del 12/11 —la guía de Ushuaia sin hreflang— quedó cerrada
   el 13/11**: se publicó `/que-hacer-en-ushuaia/` en español, en Astro, y las
   dos páginas se declaran mutuamente. Las seis páginas informativas en
   portugués tienen hoy su par en español.
5b. **NUEVO — la guía de Puerto Pirámides de la revista no tiene la capa
   práctica, y es un arreglo de admin, no de código.** Encontrado el 11/12 al
   leerla entera para emparejarla con la portuguesa. La nota está bien escrita
   y cubre el pueblo —avistaje embarcado, el semisumergible, kayak, Punta
   Pirámide, dónde dormir, los 100 km por la RP-2, la tasa de acceso— pero
   **no responde lo que se busca antes de reservar**: en qué mes conviene ir
   (la temporada mes por mes), **cuánto dura la navegación** (una hora y
   media), que el viento la cancela algunos días por temporada y conviene
   dejar un día de reserva, y que hay **tarifa de residente** en la entrada al
   área protegida. Son cuatro párrafos y dos o tres FAQ que **van al cuerpo de
   esa guía desde el admin**, no en una página nueva: ésa es justamente la
   decisión que se tomó el 11/12 para no duplicar. El material ya está escrito
   y verificado —es el de la página portuguesa hermana— y se puede copiar de
   `/pt-br/avistagem-de-baleias-puerto-piramides/` adaptándolo al lector
   argentino. **Impacto esperado:** es la página en español del pueblo y hoy
   deja afuera las consultas de planificación, que son las de más volumen.

6. **Contenido pt-BR traducido a máquina.** Google Brasil premia el texto que
   suena nativo. Revisar las fichas con más impresiones y reescribirlas. Las 22
   del 02, 03 y 04/11 ya están escritas a mano; las 57 anteriores salieron del
   script. El primer caso concreto —la pt de `rafting-en-corcovado`, que se
   cortaba antes de "LA ACTIVIDAD INCLUYE"— quedó resuelto el 04/11 (ver
   "Hecho"). **Cómo buscar más casos del mismo tipo, que es lo que conviene
   hacer en la próxima corrida de este pendiente:** comparar, entrada por
   entrada, el largo del `descricao` en portugués contra el largo del cuerpo en
   español de la ficha en Firestore. Una traducción sana queda entre el 90% y
   el 115% del original; muy por debajo de eso es texto cortado. Vale también
   revisar que los bloques en mayúsculas del original ("LA ACTIVIDAD INCLUYE",
   "NO INCLUYE", "SUGERENCIAS") tengan su equivalente en la traducción.

   **El barrido se corrió el 06/11 sobre las 84 traducciones y dio seis casos
   por debajo del 90%** (ninguno por encima del 115%):
   `tour-alternativo-al-glaciar-moreno` 64%,
   `parque-nacional-los-alerces-full-day-merakisur` 70%,
   `pinguinera-punta-tombo` 73%, `peninsula-valdes` 76%,
   `trevelin-full-day-limits-adventure` 86% y `piedra-parada-merakisur` 86%.
   **Corrección importante al método:** se verificaron los tres peores y
   **ninguno está cortado** — los tres terminan en el mismo punto que el
   español. Lo que hacen es *resumir*: la máquina condensó párrafos enteros, así
   que la página en portugués dice lo mismo con menos detalle y, sobre todo, con
   menos palabras de las que el brasileño escribe en Google. O sea: el ratio
   bajo no marca truncado, marca **traducción condensada**, que igual conviene
   reescribir pero no es una urgencia. El caso de `rafting-en-corcovado` del
   04/11 (que sí estaba cortado) se detectaba por el bloque en mayúsculas
   faltante, no por el ratio. **Las tres de más valor para reescribir son
   `peninsula-valdes`, `pinguinera-punta-tombo` y
   `tour-alternativo-al-glaciar-moreno`**: son las tres búsquedas más grandes
   del mercado brasileño y son justo las tres más condensadas. El script del
   barrido no quedó en el repo (son 30 líneas: lee `tours` por la API REST
   pública, replica `conSlugsUnicos`, limpia el HTML de las dos versiones y
   divide los largos).

   **Segunda corrección, del 07/11: las tres no hay que reescribirlas.** Se
   leyeron las tres traducciones enteras contra el cuerpo en español de su
   ficha en Firestore, párrafo por párrafo. **Las tres están completas**: dicen
   todo lo que dice el original —itinerario, qué incluye, qué no incluye,
   fauna por época, horarios— y además están bien escritas en portugués de
   Brasil, con el vocabulario con el que busca un brasileño
   (`pinguins-de-magalhães`, `lobos-marinhos`, `toninha-overa`,
   `praia de icebergs`). El ratio bajo sale de que **el español es verboso**,
   no de que el portugués falte: el cuerpo de
   `tour-alternativo-al-glaciar-moreno` viene envuelto en `<div>` y con
   repeticiones del prestador, y los de Valdés y Punta Tombo tienen frases
   larguísimas que en portugués quedan más cortas diciendo lo mismo. Dos de
   las tres (`peninsula-valdes` y `pinguinera-punta-tombo`) además son de las
   escritas a mano el 03/11. **Conclusión: el ratio de largos no sirve para
   nada en este sitio** y este pendiente baja de prioridad: no hay traducción
   que reescribir identificada hoy. Si aparece una sospecha nueva, el único
   método que funcionó es el del 04/11 —buscar los bloques en mayúsculas del
   original ("LA ACTIVIDAD INCLUYE", "NO INCLUYE", "SUGERENCIAS") que no
   tengan equivalente en la traducción—. Lo que sí rinde para Brasil es el
   pendiente 5: contenido informativo nuevo en portugués.
7. **Guías sin oferta propia que enlazar.** Resuelto el enlazado automático
   (ver "Hecho" del 29/10), quedan **26 de las 60 guías sin ningún enlace a
   ficha** porque no hay nada publicado en ese lugar: 5 de Bariloche, 4 de El
   Calafate / El Chaltén, 4 de Santa Cruz (Cueva de las Manos, Lago Posadas,
   Puerto San Julián, Jaramillo, Perito Moreno), y Camarones, Sarmiento, Dique
   Ameghino, Los Altares, Piedra Parada, Río Senguer, Siete Lagos. Son páginas
   que traen visitas y no tienen nada para vender. Es decisión de catálogo
   (sumar prestadores ahí) o de contenido (despublicar las que no aportan), no
   de código. **Novedad del 02/11:** El Calafate ya tiene una ficha publicada
   (`tour-alternativo-al-glaciar-moreno`) y las guías de El Calafate ya la
   enlazan solas; quedan 25.
8. **Datos estructurados.** Validar Product/Offer, FAQPage y BreadcrumbList con
   la herramienta de resultados enriquecidos; corregir lo que tire error.
   Revisado el 30/10 en fichas de las dos lenguas: el JSON-LD parsea bien y los
   tipos salen completos (Organization, Product con `offers`, BreadcrumbList y,
   en portugués, FAQPage). Lo que falta es `priceValidUntil` en el `Offer`, que
   Google pide como recomendado y hoy no está en ninguna ficha; sin él los
   resultados con precio se muestran igual, pero la validación tira aviso. El
   campo tiene que salir de una fecha de vigencia del precio, y el precio es
   zona prohibida: hay que definir de dónde sale esa fecha antes de tocarlo.

   **Avance del 27/11/2026, y con esto el hueco de tipos queda cerrado.** Las
   cinco páginas de localidad del valle, que eran lo último que declaraba
   `Article` sin decir qué lugar describe, tienen hoy `TouristDestination` con
   coordenadas, área administrativa, perfiles de viajero y atracciones (ver
   "Hecho"). **Y se revisó `/que-hacer-patagonia/`, que esta bitácora venía
   anotando desde el 23/11 como "le falta el `Article`/`BreadcrumbList`": la
   anotación estaba vieja.** La página declara un solo `<script>` pero con un
   `@graph` de cinco nodos —`Organization`, `WebPage`, `BreadcrumbList`,
   `FAQPage` y un `ItemList` de 85 `TouristAttraction`—, que es exactamente lo
   que corresponde a un índice de actividades: un `Article` ahí sería peor, no
   mejor, porque la página no es un artículo. **Lo único que le quedaba mal era
   el `og:image`**, resuelto en la misma corrida. Lo que sigue abierto de este
   pendiente es sólo el `priceValidUntil`, que depende de una decisión de
   Marcelo sobre la vigencia del precio y no se toca.

   **Hallazgo menor anotado el 27/11, para la corrida que pase cerca:** el
   `WebPage` de `/que-hacer-patagonia/` y de `/calendario-fauna/` declara
   `isPartOf` apuntando al `@id` de la `Organization` (`#org`), y `isPartOf`
   debería apuntar a un `WebSite`. No rompe nada ni tira error en la
   herramienta de resultados enriquecidos —el nodo existe y se resuelve—, pero
   es semánticamente flojo. El arreglo es sumar un nodo `WebSite` al `@graph`
   de las dos páginas y mover el `publisher` a la `Organization`, el mismo
   molde que ya usan las ocho guías de `public/guias-de-viaje/`. Cinco minutos,
   cero riesgo, valor bajo: va después de lo que mueve la aguja.
   **HECHO el 02/12/2026.** Las dos páginas declaran hoy el nodo `WebSite` con
   el `@id` `.../#sitio` —el mismo que ya usaban la home y las ocho guías, así
   que el identificador del sitio es uno solo en todo el dominio— con su
   `publisher` colgando de la `Organization` del mismo `@graph`, y el
   `isPartOf` del `WebPage` apunta ahí. **Ojo con el detalle de los `@id`:** la
   home y las guías llaman `#organizacion` a la `Organization` y estas dos la
   llaman `#org`; el `publisher` del `WebSite` nuevo tiene que apuntar al que
   existe en **ese** grafo, o queda una referencia colgada. Con esto el
   pendiente 8 queda sólo con el `priceValidUntil`, que depende de Marcelo.
9. **Las fichas en español no tienen FAQ.** Las 84 en portugués traen `faq` en
   `traducciones-pt.json`; las 112 en español no tienen de dónde sacarlo.
   **Corrección del 07/11 al motivo:** este pendiente estaba justificado en
   "pierden el bloque de preguntas en el resultado de Google", y eso ya no
   existe — **Google dio de baja el resultado enriquecido de FAQ para todos
   los sitios**, completando el recorte que había empezado en 2023 (antes
   quedaba sólo para sitios de gobierno y salud). O sea: declarar `FAQPage` no
   trae más el acordeón de preguntas en el buscador, ni acá ni en las páginas
   en portugués que ya lo declaran. **No hay que sacar el FAQPage que ya está**
   (no penaliza y lo leen otros consumidores de datos estructurados), pero el
   valor de sumarlo en español ya no es el resultado enriquecido: es el texto
   en sí —preguntas y respuestas reales suman las palabras exactas con las que
   la gente busca, y son lo que citan las respuestas generadas por IA—. Con
   ese motivo más flaco, este pendiente baja por debajo del contenido nuevo.
   Sigue siendo carga de datos: un `faq-es.json` espejo del portugués, 2–3
   preguntas por ficha, escritas sólo con lo que dice la ficha, de a 10 por
   corrida.

   **ARRANCADO EL 19/12/2026: la capa ya existe y van 13 fichas de 132.** El
   pendiente decía "carga de datos" y era menos que eso y más a la vez: **la
   plantilla en español ni siquiera renderizaba un bloque de preguntas ni
   declaraba `FAQPage`** —a diferencia de la portuguesa, que lo tiene desde el
   02/11—, así que no había dónde cargar nada. Se escribió la capa entera:
   `src/data/faq-es.json` (los datos, **con el slug único como clave**),
   `src/lib/faq.js` (resuelve la ficha y deja escritas las reglas) y el bloque
   de `<details>` + el `FAQPage` en `src/pages/experiencias/[slug].astro`.
   **Primer lote: 13 fichas, 47 preguntas**, las 13 de alto volumen —Punta
   Tombo (las dos fichas), el Perito Moreno con safari náutico, el tour
   alternativo al Moreno, El Doradillo, la Laguna Esmeralda, el Parque
   Nacional Tierra del Fuego, Punta Loma, Piedra Parada, Solo Ballenas en
   Valdés, la navegación del Beagle con pingüinera, Los Alerces full day y el
   bosque de alerces milenarios—.

   **Las cuatro reglas de escritura, que están también adentro de
   `src/lib/faq.js` y son las que hacen que esto no invente nada:** *(a)* la
   respuesta sale **sólo del cuerpo de la ficha** —si la ficha no dice el
   horario, no hay pregunta de horario—; *(b)* **ningún número de precio,
   seña ni porcentaje**: es zona prohibida y además envejece solo
   (pendiente 13b); *(c)* la clave es el **slug único**, nunca el base, o una
   hermana queda tapada por su principal (la trampa del 15/11); *(d)* una
   ficha sin entrada **no muestra bloque y no declara `FAQPage`**: el fallback
   es no mostrar nada, nunca una pregunta genérica.

   **Lo que rinde más, para la corrida que siga:** las preguntas que mejor
   salieron son las que la gente escribe tal cual en Google y que el cuerpo de
   la ficha contesta sin que se note —"¿en qué meses hay pingüinos en Punta
   Tombo?", "¿la entrada al parque está incluida?", "¿cuántos kilómetros tiene
   el trekking?", "¿qué pasa si el clima no permite hacer la caminata?"—. Las
   fichas que más lo necesitan son las que tienen **cuerpo largo con datos
   sueltos** (horarios, qué incluye, qué no incluye), porque ahí la pregunta
   sólo reordena lo que ya está.

   **SEGUNDO LOTE, 20/12/2026: Ushuaia queda al 100% y van 33 fichas de 132.**
   Se escribieron **20 fichas y 78 preguntas**: todas las de Ushuaia que
   quedaban sin FAQ, o sea el destino entero cubierto de una. Son las cinco de
   VÉRTICE EXPEDICIONES (Balcones del Susana, Laguna Esmeralda, Lagunas
   Gemelas, Ojo del Albino y packrafting del río Olivia), las nueve de All
   Patagonia (las dos navegaciones del Beagle —lobos y yate—, los dos Parques
   Nacionales —con tren y sin—, la Laguna Esmeralda, los lagos Escondido y
   Fagnano, el 4x4 off road, la cabalgata y el helicóptero), las cuatro de
   Explore Tierra del Fuego (Parque by hike, Parque con tren opcional y los
   dos avistajes de pingüinos desde Puerto Almanza) y las dos de Noelia
   Ferrario (Lagos Off Road y Sabores del Beagle).

   **Por qué Ushuaia entera y no las de más volumen sueltas:** son fichas de
   cuerpo largo con datos sueltos —horarios de salida, qué incluye, qué no
   incluye, menú del almuerzo, ropa recomendada, meses de operación—, que es
   justo el caso que este pendiente marcó como el que más rinde, porque la
   pregunta sólo reordena lo que ya está escrito. Además, cerrar un destino
   completo deja los once prestadores de Ushuaia parejos: ninguna ficha del
   destino queda sin el bloque mientras su competidora directa lo tiene.

   **Dos cosas que conviene saber para el lote que siga.** *(a)* Las preguntas
   que mejor salen en este catálogo son cuatro y se repiten: qué dura / cuánto
   se camina, qué incluye, qué NO incluye, y qué ropa o condición hace falta.
   Las dos últimas casi nunca están en el `<title>` ni en la description, así
   que no canibalizan nada. *(b)* **Ojo con los reintegros:** la ficha del
   helicóptero dice "se reintegra el 100% del valor" y eso **no se copió** —un
   porcentaje es zona prohibida—: la respuesta dice "se reintegra el valor
   abonado", que es lo mismo sin número.

   **TERCER LOTE, 21/12/2026: el eje Madryn–Valdés–valle del Chubut y los
   combos de La Hoya. Van 45 fichas de 132.** Se escribieron **12 fichas y 48
   preguntas**, siguiendo el orden sugerido por el lote anterior. Nueve son el
   eje **Puerto Madryn – Península Valdés – valle inferior del Chubut**, que es
   la región más buscada del catálogo en español: las **dos Península Valdés
   del grupo duplicado** (`peninsula-valdes` de Forastero tour y
   `peninsula-valdes-sussanich-turismo`), `doradillo` de SUSSANICH, los **dos
   valle inferior** (`valle-inferior` de SUSSANICH y
   `tour-valle-inferior-rio-chubut` de Forastero tour), `finca-caballo-blanco`,
   `abelino-puerto-madryn`, `el-viejo-molino-de-dolavon` y
   `la-queseria-pastas-artesanales`. Las otras tres son el **cluster de
   logística de La Hoya**: `traslados-a-la-hoya-ida-y-vuelta-desde-esquel` y
   los dos combos de dos días (`combo-2-dias-de-nieve-con-traslado` y
   `combo-2-dias-de-esqui-o-snowboard-con-traslado`).

   **Tres cosas que conviene saber para el lote que siga.** *(a)* **Las fichas
   repetidas se escriben con preguntas distintas a propósito.** Las dos de
   Península Valdés y las dos del valle inferior son el mismo paseo vendido
   por dos prestadores: si el bloque se calca, lo que se suma es contenido
   duplicado, que es justo lo que el pendiente 2 viene peleando. Se escribió
   cada una desde su propio cuerpo —la de Forastero tour tiene el istmo, el
   puesto El Desempeño y el corte de mayo-octubre contra noviembre-abril; la
   de SUSSANICH tiene los meses del avistaje embarcado y la fauna de la
   estepa— y no comparten ni una pregunta. *(b)* **Los restaurantes de Trelew
   no se tocaron, y no por falta de tiempo: no tienen de dónde sacar la
   respuesta.** Los diez (`sugar`, `blest-cerveceria`, `jyglo-bar`, `bulevu`,
   `roselli-pizza-bar`, `genesis-resto-bar`, `maximino-bistro-cafe`,
   `fidel-cafe-concert`, `delicias-de-la-fuente-cafe`, `super-magic`) y
   `cantina-marcelino` tienen cuerpo de folleto —adjetivos, ningún horario,
   ninguna dirección, ningún plato con nombre—, y la regla (a) de
   `src/lib/faq.js` dice que la respuesta sale sólo del cuerpo. Escribirles
   FAQ sería inventar. **Quedan esperando que el admin les cargue datos
   duros.** Los dos de Dolavon sí entraron en este lote justamente porque los
   tienen: El Viejo Molino trae horarios día por día, dirección y platos, y La
   Quesería trae las fechas del edificio y el nombre del maestro quesero.
   *(c)* **Los cuatro alquileres de equipo de La Hoya tampoco se tocaron, y es
   el mismo caso que las habitaciones del AGUADA:** `alquiler-equipo-de-ski-por-1-dia`,
   `...-por-3-dias`, `alquiler-equipo-de-snowboard-por-1-dia` y `...-por-3-dias`
   son calcos entre sí —cambia la lista de tres o cuatro ítems y el número de
   días—, y el único dato propio que traen es que el equipo se prueba la tarde
   anterior. Cuatro bloques de FAQ casi iguales serían contenido duplicado. Los
   combos sí entraron porque tienen qué incluye y qué NO incluye completos.

   **Quedan 87 fichas**, y el orden sugerido pasa a ser: **Trevelin con sus 24**
   (el bloque más grande que queda, aunque buena parte son las variantes de
   ruta galesa, tulipanes y peonías que cuelgan de la decisión de catálogo),
   **el Parque Nacional Los Alerces con sus 6**, **Esquel con las de montaña**
   (cabalgatas, raquetas de nieve, panorámicas, bicicletas), **las sueltas de
   Chubut** (dique Ameghino, bird watching, turismo ancestral, astroturismo de
   Lago Rosario) y las dos de El Calafate. Al final, y sólo si el admin les
   carga datos duros, los restaurantes y las habitaciones.

   **CUARTO LOTE, 22/12/2026: Parque Nacional Los Alerces, Esquel de montaña
   y las sueltas de Chubut. Van 59 fichas de 132.** Se escribieron **14 fichas
   y 48 preguntas**, siguiendo el orden que dejó sugerido el tercer lote y
   salteando Trevelin, que es el bloque más grande pero también el que más
   cuelga de la decisión de catálogo. Las 14 son: del **Parque Nacional Los
   Alerces**, `trekking-glaciar-torrecillas-glaxiar`,
   `expedicion-menendez-glaxiar` y
   `parque-nacional-los-alerces-full-day-merakisur`; de **Esquel de montaña**,
   `senderismo-con-raquetas-de-nieve-por-la-curva-de-los-guanacos`,
   `cabalgatas-en-esquel`, `cabalgatas-familiares`, `panoramicas-de-esquel`,
   `panoramicas-de-esquel-merakisur` y
   `panoramicas-de-esquel-con-degustacion-de-yerba-mate`; y de las **sueltas de
   Chubut**, `dique-florentino-ameghino-lugar-de-ensueno`,
   `bird-watching-half-day`, `canopy-tour`, `paseos-aereos-y-de-bautismo` y
   `astroturismo-en-lago-rosario-lodge`.

   **Lo nuevo del método, y es lo que conviene llevarse de este lote: el
   bloque de preguntas es la única herramienta que tiene el código para
   diferenciar dos fichas que publican el mismo texto.** Tres de las 14 son la
   hermana de una ficha que ya tenía FAQ —el full day del parque de MerakiSur
   contra el de LIMITS, y las dos panorámicas de Esquel— y en las tres se
   escribió el bloque **sólo desde lo que la hermana tiene de propio**: el
   full day de MerakiSur trae un bloque entero que el de LIMITS no tiene
   (modalidad terrestre sin navegación, entrada al parque no incluida, vianda,
   picnic en la temporada de tulipanes y peonías), y la panorámica de MerakiSur
   trae los dos turnos (9:30 y 15:00) y las recomendaciones de abrigo y
   binoculares que la de LIMITS no trae. Resultado: ninguna de las tres parejas
   comparte una sola pregunta, y cada página tiene hoy un párrafo que la otra
   no tiene. **No arregla el duplicado de fondo —eso sigue siendo catálogo—
   pero lo afloja sin tocar nada de venta.**

   **Lo que quedó afuera a propósito.** *(a)* Las dos **safari lacustre**
   (`safari-lacustre-al-alerce-milenario-cleona` y
   `safari-lacustre-bosque-de-alerces-milenarios-glaxiar`): son el grupo 1 de
   los repetidos y su texto es el mismo que el de
   `bosque-de-alerces-milenarios-glaxiar`, que ya tiene FAQ del primer lote;
   escribirles preguntas sería calcarlas. *(b)* Las dos **portada centro y
   complejo hidroeléctrico** y las dos **Los Alerces half day**: texto
   idéntico palabra por palabra entre MerakiSur y LIMITS, sin un solo dato
   propio del que sacar preguntas distintas. *(c)* **`caminata-con-raquetas`**:
   es del mismo prestador que el senderismo por La Curva de los Guanacos y
   cuenta el mismo circuito más corto; se escribió el largo, que es el que
   trae el equipo incluido y el refrigerio. *(d)* Las dos **turismo ancestral**
   y las dos **astroturismo**: se escribió sólo la principal de cada par
   (`astroturismo-en-lago-rosario-lodge`), el resto cuelga del catálogo.

   **Quedan 73 fichas**, y el orden sugerido pasa a ser: **Trevelin con sus 24**
   (que ahora es lo único grande que queda, y conviene agarrarlo con el método
   de este lote: escribir cada hermana sólo desde lo que tiene de propio),
   las **sueltas que quedaron de Chubut** (Piedra Parada de MerakiSur, rafting
   en Corcovado, comarca andina y valle de Cholila, lago Bagillt, observación
   de aves full day, mini ski week), y al final, **sólo si el admin les carga
   datos duros**, los once restaurantes de Trelew y Comodoro y las seis
   habitaciones del AGUADA.
   **QUINTO LOTE, 23/12/2026: Trevelin y la Ruta Galesa, el bloque grande que
   faltaba. Van 72 fichas de 132.** Se escribieron **13 fichas y 45
   preguntas**, agarrando lo que el lote anterior dejó sugerido y con el
   método que dejó escrito: cada hermana sólo desde lo que tiene de propio.
   Las 13 son los **dos Trevelin Full Day** (`trevelin-full-day-limits-adventure`
   y `trevelin-full-day`), la **Ruta Galesa** de MerakiSur (`ruta-galesa-trevelin`)
   y la **half day** de LIMITS (`ruta-galesa-half-day`), el **Lago Baggilt** de
   LIMITS (`lago-bagillt`), el **turismo ancestral de Sierra Colorada**
   (`turismo-ancestral-sierra-colorada-lago-rosario`), la **observación de aves
   full day** (`observacion-de-aves-full-day`), el **paquete de peonías de 3
   noches** (`peonias-3-noches-de-alojamiento`) y las **cinco variantes de
   tulipanes y peonías con texto propio**:
   `ruta-galesa-con-complejo-hidroelectrico-futaleufu-con-visita-al-campo-de-tulipanes`,
   `trevelin-full-day-con-campo-de-tulipanes`,
   `trevelin-full-day-con-visita-al-campo-de-tulipanes`,
   `ruta-galesa-medio-dia-con-visita-al-campo-de-peonias` y
   `ruta-galesa-medio-dia-con-visita-al-campo-de-tulipanes`.

   **Lo que quedó afuera a propósito, y conviene leerlo antes de volver a
   Trevelin: de las 25 fichas del destino sin FAQ, 12 no se pueden escribir
   sin duplicar.** Son **cuatro parejas de texto exacto** entre MerakiSur y
   LIMITS —Trevelin full day con peonías, ruta galesa con complejo
   hidroeléctrico, la misma con peonías, y Los Alerces half day (ésta ya
   estaba anotada el 22/12)—, más **dos calcos con una línea de diferencia**:
   `lago-bagillt-merakisur`, que sólo agrega la caminata al "Falso Baggilt",
   y `turismo-ancestral-sierra-colorada-y-lago-rosario` de LIMITS, que sólo
   agrega la aclaración de que la visita depende de la disponibilidad de los
   pobladores de la comunidad. Las 12 **cuelgan de la decisión de catálogo**
   del pendiente 2 y no de falta de tiempo: con una sola línea propia no hay
   de dónde sacar tres preguntas que no sean las de la otra.

   **Dos cosas del método que vale la pena guardar.** *(a)* **Cuatro fichas
   del mismo destino se pelean los mismos cuatro atractivos** (Cascadas Nant
   y Fall, Molino Nant Fach, Viñas Nant y Fall y el Museo del Molino Andes),
   así que cada atractivo se explicó en UNA sola ficha y las demás lo nombran
   de pasada: el Museo Histórico quedó en el full day de LIMITS, el Molino
   Nant Fach también, las tres cascadas por su nombre en el full day con
   tulipanes de MerakiSur y la Capilla Bethel en la half day. Sin ese reparto,
   trece bloques nuevos habrían sido trece veces el mismo párrafo. *(b)* El
   chequeo de calcos **encontró un duplicado viejo, del segundo lote**: la
   respuesta de ropa de `lagos-4x4-off-road` era casi palabra por palabra la
   de `trekking-laguna-esmeralda-all-patagonia`, las dos de All Patagonia en
   Ushuaia. Se reescribió la del 4x4 con los mismos datos y otra redacción.
   Conviene correr ese chequeo contra TODO el archivo, no sólo contra el lote
   nuevo.

   **Quedan 60 fichas**, y ya no queda ningún bloque grande: el orden sugerido
   pasa a ser **las sueltas de Chubut que siguen abiertas** (Piedra Parada de
   MerakiSur, rafting en Corcovado, comarca andina y valle de Cholila, mini ski
   week), **las dos de El Calafate**, **las tres de Caviahue–Copahue** (que
   esperan la decisión del pendiente 3b) y, al final, **sólo si el admin les
   carga datos duros**, los once restaurantes de Trelew y Comodoro, las seis
   habitaciones del AGUADA y los cuatro alquileres de equipo de La Hoya. El
   resto de las 60 son las parejas de texto exacto del pendiente 2: ésas no se
   escriben hasta que haya decisión de catálogo.

   **SEXTO LOTE, 24/12/2026: las sueltas del noroeste de Chubut y el primer
   bloque gastronómico del catálogo. Van 82 fichas de 132.** Se escribieron
   **10 fichas y 35 preguntas**, en dos mitades. *(a)* **Cuatro excursiones
   con texto propio de verdad**, que eran las que el lote anterior dejó
   sugeridas: el **Mini Ski Week de La Hoya**
   (`mini-ski-week-3-noches-de-alojamiento-base-doble-triple-cuadruple`), la
   **Piedra Parada de MerakiSur** (`piedra-parada-merakisur`), el **rafting en
   Corcovado de LIMITS** (`rafting-en-corcovado`) y la **navegación full day
   del Río Grande** (`navegacion-rio-grande-full-day`). *(b)* **El bloque
   gastronómico de Comodoro Rivadavia y Rada Tilly**, que hasta hoy no tenía
   ni una pregunta escrita: `hilario`, `molle-verde`, `tunet-restaurante`,
   `cordano`, `puerto-cangrejo` e `in-rada-tilly`.

   **La lección del lote, y cambia el orden de la cola: los restaurantes no
   eran "valor bajo".** Este pendiente los venía mandando al final "sólo si el
   admin les carga datos duros", y resulta que **seis ya los tienen**:
   dirección exacta, horarios, si hace falta reservar, qué probar y hasta el
   sitio donde se reserva. Son justo los datos que se buscan en lenguaje
   natural —"¿a qué hora abre?", "¿hay que reservar?", "¿dónde comer pescado
   en Comodoro?"— y que una ficha de venta nunca contesta en el cuerpo. **Las
   seis que quedaron afuera** (`cantina-marcelino`, `blest-cerveceria`,
   `super-magic` y los de Trelew) **no es que no sirvan: entran en el séptimo
   lote**; se cortó en diez para no escribir de apuro.

   **Lo que quedó afuera a propósito, con el motivo medido.** *(a)* **Cuatro
   calcos nuevos**, los cuatro confirmados leyendo el cuerpo contra el de su
   hermana: `astroturismo-y-aventura-en-lago-rosario` de MerakiSur es la
   versión condensada de `astroturismo-en-lago-rosario-lodge` de LIMITS, que
   ya tiene FAQ; `caminata-con-raquetas` es la versión corta de
   `senderismo-con-raquetas-de-nieve-por-la-curva-de-los-guanacos`, **del
   mismo prestador** (MerakiSur cargó el mismo circuito dos veces);
   `turismo-ancestral-sierra-colorada-y-lago-rosario` y la pareja exacta de
   `comarca-andina` ya estaban anotadas. *(b)* **Las dos del safari lacustre
   del lago Menéndez** (`…-glaxiar` y `…-cleona`) publican el mismo texto
   salvo una palabra ("escalones") y el bloque de SUGERENCIAS: son las dos
   embarcaciones, no dos paseos, y hasta que no haya decisión de catálogo
   escribirles FAQ sería escribir dos veces lo mismo. *(c)* **Las tres de
   Caviahue–Copahue no se pueden escribir y no es por el pendiente 3b:** sus
   cuerpos tienen **142, 143 y 363 caracteres**. Con eso no hay de dónde sacar
   una respuesta sin inventarla, que es la regla *(a)*. **Necesitan texto del
   admin antes que una decisión.**

   **Trampa del chequeo de calcos, nueva:** el paquete de Mini Ski Week y el
   `peonias-3-noches-de-alojamiento` **usan el mismo alojamiento** (Alvear
   Suites), así que las primeras respuestas sobre el hotel salieron calcadas
   de las del lote anterior y el chequeo las marcó al 57%. Se reescribieron
   dejando el hotel en una sola pregunta y usando las otras tres para lo que
   el paquete de nieve tiene de propio (el equipo, los traslados a La Hoya,
   los pases que no incluye y los meses de temporada). **Cuando dos fichas
   comparten un proveedor de servicio —hotel, embarcación, cerro—, el calco
   no está en el paseo sino en el servicio compartido.**

   **Quedan 50 fichas.** El orden que queda: **el séptimo lote es
   gastronomía** (`cantina-marcelino` en el puerto de Rawson,
   `blest-cerveceria`, `super-magic`, `genesis-resto-bar`, `fidel-cafe-concert`,
   `roselli-pizza-bar`, `bulevu`, `maximino-bistro-cafe`, `sugar`, `jyglo-bar`
   y `delicias-de-la-fuente-cafe`, los de Trelew, más `alojamiento` del Gema
   Hotel), después las **seis habitaciones del AGUADA** y los **cuatro
   alquileres de equipo** (cuerpos de 300 a 550 caracteres: puede que no
   alcancen) y, sólo con decisión de catálogo, las parejas exactas del
   pendiente 2 y las tres de Caviahue, que además necesitan texto.

   **SÉPTIMO LOTE, 25/12/2026: la gastronomía de Trelew entera, el hotel de
   grupos de Comodoro, y seis calcos viejos corregidos. Van 94 fichas de 132.**
   Se escribieron **12 fichas y 35 preguntas**: los **once gastronómicos que
   faltaban** —`super-magic`, `blest-cerveceria`, `jyglo-bar`,
   `fidel-cafe-concert`, `bulevu`, `maximino-bistro-cafe`, `roselli-pizza-bar`,
   `genesis-resto-bar`, `delicias-de-la-fuente-cafe` y `sugar` en Trelew, más
   `cantina-marcelino` en el puerto de Rawson— y `alojamiento`, el hotel para
   grupos y empresas del Gema Hotel de Comodoro. Con esto **el bloque
   gastronómico del catálogo queda cerrado: los 17 restaurantes, bares y
   cafeterías tienen preguntas frecuentes**.

   **Lo que corrige este lote de lo que decía el pendiente, y conviene leerlo:
   el tercer lote (21/12) dio por sentado que los de Trelew "no tienen de dónde
   sacar la respuesta" y eso era cierto para una sola pregunta, no para todas.**
   Ninguno de los diez trae horarios, pero **todos traen la dirección exacta en
   el campo `destino`, que la ficha muestra en pantalla** junto al cuerpo, así
   que "¿dónde queda?" —que es de las búsquedas más frecuentes de un
   gastronómico— se contesta sin inventar nada. Y varios sí traen dato duro:
   Blest tiene días y horarios (martes a sábado desde las 19:00, domingos desde
   las 19:30) y happy hour de 19 a 21; Jyglo tiene happy hour de 17 a 20:30 y
   sus 16 canillas; Super Magic abre del mediodía a las 21:30, está dentro del
   Carrefour de Soberanía Nacional y tiene el límite de 10 años para los juegos;
   Roselli tiene la pizza a la piedra y las pastas caseras; Fidel tiene el piano
   de cola y la música en vivo; Génesis está pegado al cine. **La regla (a) no
   dice "sólo el cuerpo": dice sólo lo que la ficha publica**, y la dirección es
   parte de lo que la ficha publica.

   **`sugar` quedó con dos preguntas y no con tres, a propósito:** su cuerpo
   tiene 425 caracteres y, sacando los adjetivos, lo único duro es la dirección
   (25 de Mayo 247, frente a la plaza principal) y que es un restaurante
   gourmet. Dos preguntas verdaderas valen más que una tercera de relleno.

   **Lo otro que hizo este lote: correr el chequeo de calcos contra TODO el
   archivo, como pedía el quinto lote, y aparecieron seis de lotes anteriores.**
   El quinto lote (23/12) dejó anotado que había que hacerlo y hasta hoy se
   venía corriendo sólo contra el lote nuevo. Medido con similitud de palabras
   sobre la respuesta normalizada, aparecieron **cinco pares entre 0,78 y 0,91**
   —las dos navegaciones del Beagle de All Patagonia (`…-pinguinera` /
   `…-lobos`, 0,91 en "qué incluye"), las dos Ruta Galesa de medio día de
   LIMITS (peonías / tulipanes, 0,88 en "qué cubre la tarifa"), la half day
   contra la de peonías (0,87), las dos de Puerto Almanza (0,82 en "qué
   pingüinos se ven") y las dos de GLAXIAR del glaciar Torrecillas (0,78 en
   "qué dificultad tiene")— **más uno de este mismo lote** (0,72 entre las dos
   direcciones de una línea de Roselli y Delicias de la Fuente). Las seis se
   reescribieron desde lo que cada ficha tiene de propio: el descenso a la Isla
   Karelo y la vista panorámica del regreso en la de lobos, las Viñas Nant y
   Fall en la de peonías, la Ruta 259 en la de tulipanes, el pueblo pesquero en
   la de Puerto Almanza, y el encadenado de los tres tramos en la Expedición
   Menéndez. **El par más alto que queda hoy es 0,70 y son dos respuestas de
   una línea ("la entrada no está incluida") de destinos distintos**, que no es
   contenido duplicado sino una frase corta que se parece a otra.

   **Hallazgo de método, y es el que conviene llevarse:** el calco no se mete
   por el paseo, se mete por el dato compartido. Los cinco pares viejos son los
   cinco casos en que dos fichas comparten *el mismo dato administrativo* —qué
   incluye la tarifa, qué especie se ve, qué dificultad tiene el ascenso—, y la
   respuesta a esa pregunta sale casi igual por más que las fichas sean
   distintas. **La regla práctica: cuando dos fichas hermanas comparten el
   bloque de "incluye / no incluye", esa pregunta se escribe en UNA sola y en
   la otra se usa el lugar para algo que sólo ella tiene.**

   **Quedan 38 fichas, y de las 38 sólo diez se pueden escribir hoy.** Las
   otras 28 son: **21 fichas de las parejas del pendiente 2** (las dos del
   complejo hidroeléctrico, las de ruta galesa con peonías y con tulipanes, las
   dos de Los Alerces portada-centro, las dos half day, las dos del safari
   lacustre, las dos de comarca andina, las dos del valle de Cholila, las dos de
   alquiler de bicicletas, `turismo-ancestral-sierra-colorada-y-lago-rosario`,
   `astroturismo-y-aventura-en-lago-rosario`, `lago-bagillt-merakisur`,
   `caminata-con-raquetas` y `rafting-en-corcovado-merakisur`), que **cuelgan de
   la decisión de catálogo**; y **las tres de Caviahue**, que necesitan texto del
   admin antes que una decisión (ver "Para Marcelo"). **Las diez escribibles son
   las seis habitaciones del AGUADA HOTEL** (cuerpos de 604 a 767 caracteres) **y
   los cuatro alquileres de equipo de La Hoya** (425 a 462), y las dos familias
   son calcos entre sí, así que el octavo lote tiene que escribir **una o dos de
   cada familia y no las diez**, con el criterio del 21/11 para el AGUADA:
   la matrimonial superior cubre la búsqueda de pareja y la triple twin la de
   familia, y entre ellas no se pisan. **Una excepción vale la pena mirar:**
   `valle-de-cholila` de MerakiSur no es un calco redondo de la de LIMITS —le
   suma un párrafo entero (lago Mosquito o Pellegrini, río Carrileufú y lago
   Cholila) y dura 8 horas contra 10—, así que la principal se puede escribir
   desde eso y dejar la hermana sin bloque.

   **OCTAVO LOTE, 26/12/2026: el AGUADA HOTEL, los alquileres de La Hoya y el
   Valle de Cholila. Van 99 fichas de 132, y con eso se termina lo que se puede
   escribir sin una decisión de Marcelo.** Se escribieron **5 fichas y 15
   preguntas**, una o dos por familia y no las diez, como pedía el séptimo lote:
   `habitacion-matrimonial-superior` y `habitacion-triple-twin-superior` del
   AGUADA (el criterio del 21/11: una cubre la búsqueda de pareja y la otra la
   de familia o equipo de trabajo), `alquiler-equipo-de-ski-por-1-dia` y
   `alquiler-equipo-de-snowboard-por-3-dias`, y `valle-de-cholila` de MerakiSur.
   **Las cinco verificadas 200 en producción antes de escribirlas**, y
   verificadas después: las cinco declaran `FAQPage` y muestran el bloque, y las
   hermanas que se dejaron afuera a propósito —`valle-de-cholila-limits-adventure`,
   `habitacion-doble-twin-superior` y `alquiler-equipo-de-ski-por-3-dias`— siguen
   sin declararlo, que es el fallback de la regla (d) funcionando.

   **Cómo se evitó el calco dentro de cada familia, que era todo el riesgo de
   este lote.** Las seis habitaciones del AGUADA dicen casi lo mismo (cambia la
   cama, y la ducha por la bañera) y los cuatro alquileres son el mismo párrafo
   con otro deporte y otra cantidad de días. Se aplicó la regla del séptimo lote
   —**el dato compartido se escribe en UNA sola ficha**—: la pregunta del baño
   va en la matrimonial y la del equipamiento del cuarto en la triple twin; la
   de "qué incluye el equipo" va en la de ski, y la de snowboard usa el lugar
   para lo único propio que tiene, **que no lleva bastones**, más los tres días
   consecutivos. **La de snowboard quedó con dos preguntas y no con tres, a
   propósito**, igual que `sugar` en el séptimo lote: la tercera habría sido el
   calco de la de ski. El chequeo de similitud se corrió contra **todo** el
   archivo, no sólo contra el lote: **el par más alto que toca a una ficha nueva
   queda por debajo de 0,50**, contra el 0,70 que es hoy el máximo del archivo.

   **El Valle de Cholila es el caso que vale guardar como método.** Es una de las
   18 parejas del pendiente 2, o sea contenido duplicado esperando decisión de
   catálogo, y aun así se pudo escribir **sin tocar la decisión**: la FAQ se
   escribió entera desde lo único que la ficha de MerakiSur tiene y la de LIMITS
   no —el lago Mosquito o Pellegrini, el río Carrileufú, el lago Cholila— y desde
   sus 8 horas contra las 10 de la hermana. **O sea que una FAQ bien escrita es
   una herramienta contra el duplicado, no sólo contenido nuevo**: le suma a una
   de las dos páginas gemelas texto propio que la otra no tiene. Si alguna vez
   se decide atacar las 18 parejas desde el código y no desde el catálogo, éste
   es el camino que no rompe nada: escribirle FAQ a la que tiene algo propio y
   dejar sin bloque a la que es calco.

   **Quedan 33 fichas y NINGUNA se puede escribir hoy**, así que el pendiente 9
   queda cerrado hasta que se destrabe algo de afuera. El desglose medido:
   **24 son fichas de las parejas del pendiente 2** (cuelgan de la decisión de
   catálogo), **3 son las de Caviahue** (necesitan texto del admin: 142, 143 y
   363 caracteres, ver "Para Marcelo") y **6 se dejaron afuera a propósito en
   este lote** —las otras cuatro habitaciones del AGUADA y los otros dos
   alquileres—, porque serían seis páginas con las mismas preguntas. **Lo único
   que reabre este pendiente es que el admin publique fichas nuevas con texto
   propio**, que es el chequeo del pendiente 13.

9b. **MANTENIMIENTO NUEVO — lo que Google ve de una página de `public/` es
   lo que queda DESPUÉS de que corre el JavaScript, y no siempre es lo que
   dice el HTML.** Encontrado el 17/11 en la home: el bloque de respaldo
   `pe-seo` tenía 16 enlaces internos escritos en el HTML y React los
   **borraba** al montar, así que lo que se indexaba eran 8 (ver "Hecho").
   La auditoría que se hacía hasta ahora —leer el HTML servido con `curl`— no
   podía verlo. **El chequeo nuevo, que conviene hacer cada vez que se toca o
   se mira una página de `public/`:** renderizarla con Chromium, esperar a que
   monte, y contar `document.querySelectorAll('a[href]')` y los `h1`. Son 15
   líneas de Playwright, que ya está instalado en la corrida. Lo que apareció
   en el primer barrido, por orden: **`/aike` y `/cuotas` renderizan CERO
   enlaces** (callejones sin salida, anotado en "Para Marcelo"),
   `/billetera-turista` tiene uno solo, y `/prestadores`, `/ecosistema` y
   `/patagonia-experiencias` enlazaban con `.html` (resuelto el 17/11 en las
   dos primeras; la tercera es zona prohibida). **Ojo con el método:** no sirve
   `waitUntil: 'networkidle'` —Firestore y el píxel de Meta dejan conexiones
   abiertas y nunca resuelve—; hay que usar `'load'` y después esperar unos
   3,5 segundos a que React monte.

   **El barrido quedó versionado el 18/11** en `scripts/barrido-render.mjs`:
   ya no hay que reescribirlo cada corrida. Se corre
   `node scripts/barrido-render.mjs` (todo el sitemap servido) o con URLs
   sueltas, y `--fallos <url>` lista los recursos en 404. Por cada URL informa
   enlaces totales e internos, enlaces `.html`, `h1`, datos estructurados,
   `hreflang`, Open Graph, largo del texto renderizado y recursos que no
   cargan, y cierra con la lista de lo que hay que revisar. **Sumale al método
   una trampa más, descubierta el 18/11:** las imágenes con `loading="lazy"` no
   se piden hasta que se scrollea, así que el conteo de 404 **subcuenta** lo que
   hay abajo del pliegue —Gaiman informaba 3 recursos caídos y en realidad le
   faltan 10 fotos—; para el inventario real hay que cruzar las referencias del
   HTML contra los archivos del repo, no fiarse del render.

   **Lo que encontró el barrido completo del 18/11, sobre las 37 URLs del
   sitemap que no son fichas ni guías de Firestore:** los 124 enlaces `.html`
   inyectados por JavaScript (resueltos, ver "Hecho"); la home sin datos
   estructurados ni Open Graph (resuelto); **`/sumar-gastronomia` con cero
   enlaces renderizados**, el tercer callejón sin salida después de `/aike` y
   `/cuotas` (va a "Para Marcelo" con las otras dos); **26 logos en 404 en
   `/ecosistema`** y **35 fotos faltantes en el micrositio del valle del
   Chubut** (las dos cosas en "Para Marcelo": hacen falta archivos, no código);
   y el hueco de datos estructurados del pendiente 9c. Lo que dio bien: las
   37 páginas tienen **exactamente un `h1`**, las 37 tienen meta description, y
   las 8 informativas de `/pt-br/` tienen sus 2 bloques de JSON-LD y su
   `hreflang` recíproco. Las tres copias viejas que parecían contenido
   duplicado —`/patagonia-experiencias_v11`,
   `/guias-de-viaje/peninsula-valdes/peninsula-valle` y
   `/guia-peninsula-valle-2026`— **ya responden 301 a la página buena** por
   `public/_redirects`: no hay nada que hacer ahí y no hace falta volver a
   revisarlo.

9c. **Las guías de `public/guias-de-viaje/` no declaraban ningún dato
   estructurado. — CERRADO el 19/11/2026** (ver "Hecho"; son **ocho**, no
   siete: la portada del valle, las cinco de localidad, Península Valdés y
   Esquel–Trevelin). Encontrado el 18/11 con el barrido renderizado: la portada
   del micrositio del valle y las cinco de localidad, más Península Valdés y
   Esquel–Trevelin, renderizan **cero** bloques de JSON-LD, mientras las páginas
   equivalentes en Astro (`/que-hacer-en-ushuaia/`, las ocho de `/pt-br/`)
   declaran dos cada una. Son páginas largas y buenas —entre 9.000 y 33.000
   caracteres de texto renderizado— que hoy no le dicen a Google qué son. Lo que
   corresponde es un `Article` (o `TravelGuide`) con `headline`, `image`,
   `datePublished`, `author`/`publisher` colgando del `@id` de la
   `Organization` que la home declara desde el 18/11, más un `BreadcrumbList`
   con la jerarquía que ya tienen (`/guias-de-viaje/` → valle → localidad).
   **Es una página por corrida y en el `<head>`**, nunca dentro del bloque que
   React reemplaza. Ojo con `image`: en cuatro de las siete la foto de cabecera
   no existe (ver "Para Marcelo"), así que ahí hay que esperar las fotos o
   declarar una que sí esté.

   **Y de paso, las descriptions de estas siete son las más cortas del sitio**
   (92, 102, 109, 122, 123, 125 y 131 caracteres contra los 140–200 del resto):
   es el mismo problema del pendiente 12 pero en las guías de `public/`, y acá
   sí se arregla en el código, porque la description está escrita a mano en
   cada archivo.

10. **Core Web Vitals.** Las páginas de `public/` cargan Tailwind por CDN y
   compilan en el navegador; las guías tienen imágenes pesadas. Eso sigue
   abierto y es lo que queda de este pendiente.

   **AVANCE GRANDE DEL 29/11/2026: cinco páginas dejaron de cargar el CDN de
   Tailwind, y el método quedó en un script.** Eran 451 KB de JavaScript que
   compilaban las clases en el navegador en cada visita, bloqueando el
   pintado. Ahora cada una carga su hoja compilada: entre 2 y 6 KB
   comprimidos, y sin ejecutar nada. Las cinco son la home, `/prestadores`,
   `/ecosistema`, `/privacidad` y `/terminos` (ver "Hecho"). **Lo que queda
   del CDN, por orden:** `/aike` (80 KB de HTML, sin `tailwind.config`
   propio), `/billetera-turista`, `/manual-prestador` y `/guias` —las tres
   fuera del sitemap, así que valen por el usuario y no por Google—, la copia
   vieja `_v11` (que responde 301 y no hace falta tocar) y, en zona
   prohibida y sin tocar, `patagonia-experiencias.html` y las tres páginas de
   pago.

   **El método ya no hay que inventarlo**: `node scripts/compilar-tailwind.mjs
   <pagina>` compila la hoja, y el reemplazo del `<script>` por el `<link>` se
   hace a mano para verlo en el diff. **Tres trampas, las tres aprendidas el
   29/11 y escritas adentro del script:** hay que compilar con Tailwind **v3**
   (la que sirve el CDN), no con la v4 que usa Astro, y sin tocar el
   `node_modules` del repo, que está versionado; el `content` tiene que
   incluir los `.js` locales que la página carga —`public/footer.js` arma el
   pie de cinco páginas con clases escritas adentro, y sin él el pie sale sin
   estilos—; y el `<link>` va **después** de Font Awesome, porque el CDN
   inyectaba su `<style>` al final del `<head>` y le ganaba el empate de
   especificidad (con la hoja antes, los iconos de `text-lg` perdían 10 px de
   alto). **Y la verificación es la que hace que esto no sea riesgoso:**
   renderizar la página antes y después a 1280 y 390 px y comparar los
   píxeles, más el chequeo de clases del DOM que no tienen ninguna regla CSS
   (hay que recorrer también las reglas de adentro de los `@media`, si no da
   falsos positivos con todas las `sm:`/`md:`/`lg:`).

   **EL TRAMO DE TAILWIND QUEDÓ CERRADO EL 30/11/2026.** Las cuatro páginas
   que faltaban —`/aike`, `/billetera-turista`, `/manual-prestador` y
   `/guias`— cargan hoy su hoja compilada (18, 25, 17 y 12 KB sin minificar) y
   ninguna ejecuta ya el CDN. **Con eso el CDN de Tailwind queda únicamente
   donde no se toca**: `public/patagonia-experiencias.html`, las tres páginas
   de pago y la copia vieja `_v11`, que responde 301. De las nueve páginas
   convertidas, la única del sitemap que quedaba era `/aike`.
   **Y el `Cache-Control` también se hizo**: `public/_headers` le pone
   `public, max-age=3600, must-revalidate` a `/assets/css/*`. Una hora y no
   más, a propósito, porque los archivos **no llevan hash en el nombre** y un
   caché largo serviría estilos viejos después de regenerar una hoja; si
   alguna vez se les pone hash, ahí sí corresponde un año con `immutable`.

   **Dos trampas nuevas del método, las dos aprendidas rompiendo algo el
   30/11, y las dos escritas en `scripts/tailwind/README.md`** —que es el
   archivo que el `<head>` de las nueve páginas venía citando desde el 29/11 y
   **que no existía**, también resuelto—: *(a)* el comentario que el reemplazo
   deja escrito en el `<head>` **no puede decir `tailwind.config`**, porque el
   recorte del config por llaves lo agarraba y generaba un config roto —`/aike`
   dejaba de compilar—; el script ahora saca los comentarios antes de buscarlo,
   pero la regla sigue valiendo. *(b)* ese comentario **tampoco puede nombrar
   ninguna clase**, porque el escáner de Tailwind lee el archivo entero,
   comentarios incluidos: el comentario del 29/11 nombraba `text-lg` y metía
   esa regla en hojas que no la usaban (se vio en `privacidad.css` y
   `terminos.css`, 48 bytes de más). Las nueve páginas quedaron reescritas sin
   nombrar clases, y **las cinco hojas del 29/11 recompilan byte a byte iguales
   a lo que estaba en `main`**, que es la prueba de que el script es
   idempotente.

   **EL TRAMO DE IMÁGENES ARRANCÓ EL 01/12/2026 POR LA GUÍA MÁS PESADA, Y EL
   MÉTODO QUEDÓ EN UN SCRIPT.** La guía de Esquel–Trevelin cargaba **33,07 MB
   en 25 fotos** y las cargaba **todas**, porque no usa `<img>` sino
   `background-image` en estilos en línea: ahí no hay `loading="lazy"` que
   contenga nada. Hoy sirve **3,83 MB en WebP** (−88%), medido contra
   producción en **3,96 MB de página entera**. El método es
   `node scripts/optimizar-imagenes.mjs <html>`: tiene dry run por defecto,
   `--cap <regex>=<ancho>` para bajar cada imagen al ancho que **realmente se
   muestra**, no toca el HTML y no borra los originales.

   **Tres cosas del método que conviene no volver a descubrir:** *(a)* el
   ancho de display manda más que la calidad — las cuatro miniaturas del
   índice de estaciones se muestran a **100 px** (`flex: 0 0 100px`) y pesaban
   de 1,7 a 2 MB cada una; bajadas a 300 px de fuente quedan en 8–24 KB, que es
   el 99% menos; *(b)* el `og:image` y el `image` del JSON-LD **no van a
   WebP**, porque WhatsApp y Facebook no lo previsualizan con fiabilidad: van a
   un JPEG (acá, 47 KB contra el PNG de 1,17 MB que había, que encima era
   demasiado pesado para que WhatsApp lo levantara); *(c)* el `url()` del CSS
   y el `src` pueden llevar cache-buster (`...jpg?v=2`) y la extensión no
   cierra la cadena — el script ya lo contempla, pero cualquier barrido escrito
   a mano se come ese falso negativo (pasó con Península Valdés, que informaba
   1 imagen cuando referencia 39).

   **PENÍNSULA VALDÉS, HECHA EL 02/12/2026.** Las 39 fotos pasaron de **5,94
   MB a 2,89 MB** en WebP (−51%), y la transferencia real medida con el render
   bajó de **2,39 a 1,21 MB** a 1280 px y de **3,34 a 1,58 MB** a 390 px.
   **Esta guía sí usa `<img>` con `alt` y `loading="lazy"`**, así que el
   reemplazo fue del `src` y no hizo falta `<picture>`: una sola fuente WebP
   alcanza, porque WebP lo sirve todo lo que importa hoy y los JPEG quedan en
   el repo para revertir. **Lo nuevo del método, y es lo que conviene no volver
   a discutir:** las imágenes de **ancho completo** (portadas, héroes de
   estación y bandas) **no se bajan a 1.200 px**. Se miden con `deviceScaleFactor`
   2 a 1.440 de ancho y se ven a 1.440 CSS px: con fuente de 1.200 quedan por
   debajo del display. Acá se dejaron en **1.400 px**, que es su ancho nativo o
   casi, y las que sí se bajaron fueron las que van dentro de una columna —las
   tarjetas de estación a **900 px** (se ven a 528 en escritorio y 390 en
   teléfono) y las galerías a **750 px** (356 y 296)—. La diferencia entre las
   dos decisiones son 415 KB y vale pagarlos: el ancho de display manda, pero
   hacia arriba también.

   **EL MICROSITIO DEL VALLE Y LAS DOS LANDINGS DE DESTINO, HECHOS EL
   03/12/2026, Y CON ESO EL TRAMO DE IMÁGENES SE QUEDA SIN NADA GRANDE.**
   Cuatro páginas en una corrida, las cuatro verificadas igual que las dos
   guías anteriores. *(a)* **La portada del valle: 1,94 MB → 0,64 MB** en 3
   fotos, con las dos de ancho completo (`valle-hero` y `valle-hendre-otono`)
   en **1.400 px** —se muestran a 1.440— y `trelew-hero` también en 1.400,
   porque la portada lo usa en tarjeta a 1.086. *(b)* **Trelew: 2,22 MB →
   0,86 MB** en 9, con el héroe a 1.400 y las ocho de columna a 1.200 (se ven
   a 668 y 338 css). *(c)* **`/esquel-trevelin`: 1,41 MB → 0,60 MB** y
   *(d)* **`/valle-del-chubut`: 0,96 MB → 0,45 MB**, las dos landings de
   destino en español que hacen `hreflang` con las guías de `/pt-br/`: sus
   tarjetas se muestran a 334/340 px y bajan de 1.200 a **750**, el mismo
   criterio de galería que Valdés; el héroe del valle se queda en su nativo de
   1.200 porque se muestra a 1.440 (bajarlo sería empeorarlo). Transferencia
   medida contra producción después del deploy: **0,84 MB** la portada del
   valle, **1,20 MB** Trelew, **0,95 MB** Esquel–Trevelin y **0,88 MB** el
   valle, contra 2,37 / 2,21 / 1,75 / 1,38 antes en local.

   **Tres lecciones nuevas del método, las tres del 03/12:**
   *(a)* **Las dos landings de destino no se arreglan sólo en el `src`.** El
   contenido vive en un objeto de datos adentro del HTML (`"imagen"`,
   `"heroImage"`) y el JavaScript lo vuelve a pintar encima: si se cambia sólo
   el `src` estático, el render sigue pidiendo el JPEG y no cambia nada. Es el
   pendiente 9b aplicado a imágenes, y el chequeo que lo detecta es contar
   `img.currentSrc` que terminen en `.webp` después del render, no leer el HTML.
   *(b)* **La anotación del 01/12 sobre las otras cuatro páginas del valle
   —Gaiman, Dolavon, Rawson y 28 de Julio, "0,63 MB → 0,16 MB"— estaba mal y
   queda cerrada sin trabajo.** Esa imagen única que referencian es
   `valle-hero.jpg`, y no la muestran: la usan sólo como `og:image` y como
   `"image"` del JSON-LD, que **no van a WebP** por la regla del 01/12. Lo que
   sí se hizo ahí es mejor: las seis páginas del valle pasaron a un JPEG social
   propio de 1.080 px (`valle-hero-og.jpg` 157 KB y `trelew-hero-og.jpg`
   149 KB) en vez del de 648/548 KB que servían, que era demasiado pesado para
   que WhatsApp lo levantara. O sea que las cuatro no tenían nada que comprimir
   y sí tenían la foto social rota de hecho.
   *(c)* **Correr el script después de cambiar el HTML genera un `-og.webp`
   que no usa nadie**, porque ya no quedan JPEG visibles y el único que
   encuentra es el social. Se borra y listo; es la misma trampa anotada el
   02/12.

   **Lo que queda vivo del pendiente 10 después del 03/12, y es poco:** las
   cuatro páginas de localidad del valle **no tienen nada que comprimir hasta
   que lleguen las 35 fotos** anotadas en "Para Marcelo";
   `guia-peninsula-valdes-lite.html` (8 fotos, 1,05 MB) y
   `peninsula-valle.html` (38 fotos, 5,81 MB) **están fuera del sitemap y la
   segunda responde 301**, así que no valen una corrida; y `/puerto-madryn`,
   `/que-hacer-patagonia/`, `/calendario-fauna/` y la home **referencian una
   sola imagen local cada una** (el social de 0,09 MB) y no tienen fotos
   propias que pesen. El barrido que lo midió es correr
   `node scripts/optimizar-imagenes.mjs` en seco sobre los 49 HTML de
   `public/` y leer la última línea de cada uno: ahí está la foto del tramo
   entero y no hay que volver a inventarlo. Siguen afuera los 451 KB que el
   checkout y las páginas de pago cargan y que **no se tocan**.

   La mitad grave ya está resuelta (1/11): `/aike`, `/prestadores` y
   `/calendario-fauna/` servían su contenido sólo por JavaScript y ahora traen
   el H1, la bajada y los H2 escritos en el HTML (ver "Hecho"). Lo que falta es
   rendimiento puro: reemplazar el CDN de Tailwind por una hoja compilada en
   las páginas de `public/` y comprimir las imágenes de las guías. **Ojo:** el
   CDN de Tailwind está en `public/patagonia-experiencias.html`, que es zona
   prohibida; en las demás páginas se puede cambiar, pero conviene una página
   por corrida y verificando que no se rompa ningún estilo.

10b. **HALLAZGOS MENORES DEL BARRIDO DEL 30/11, los tres de valor bajo y
   ninguno de código urgente.** Salieron de renderizar las cuatro páginas con
   Chromium para verificar el cambio de Tailwind, así que ya están medidos:
   *(a)* **`/guias` renderiza CERO `h1`.** Es una landing de venta de la guía
   digital, está fuera del sitemap y no la enlaza nadie salvo
   `/guias-de-viaje/`, así que el daño real es chico, pero una página sin `h1`
   no le dice a Google de qué es; el arreglo es convertir en `h1` el título
   grande que ya tiene escrito arriba, sin tocar el diseño.
   **CORRECCIÓN DEL 03/12/2026, y por eso no se hizo: ese título grande no
   existe.** Se leyó el archivo entero. El `<body>` estático de `guias.html`
   tiene cabecera, un `#loader`, un `<main id="app">` vacío y el pie; **todo
   el contenido lo inyecta el JavaScript** desde `render(guia)`, que arranca
   con la pila de imágenes y sigue derecho al bloque de checkout. No hay
   ningún texto de título escrito en la página que se pueda promover a `h1`:
   el único nombre de la guía que aparece es el `document.title`, que el
   script arma con `guia.region`. O sea que el arreglo **no es cambiar una
   etiqueta, es agregar un encabezado visible que hoy no está**, arriba de una
   landing de conversión que calcula `precioFinal` a partir de `precioLista`
   y `descuentoPct` y cuyo formulario cobra. **Eso es tocar el diseño de una
   página de venta por una página que ni siquiera está en el sitemap, así que
   queda para Marcelo**: si quiere, el `h1` natural es el nombre de la guía
   (`Guía de <región>`) arriba de la pila de fotos, y es una línea en
   `render()`. Mientras no lo decida él, este punto **no se vuelve a mirar
   cada corrida**: ya está diagnosticado. *(b)* **`/aike` y
   `/billetera-turista` renderizan 0 y 1 enlace.** Ya están anotadas en "Para
   Marcelo" como callejones sin salida junto con `/cuotas` y
   `/sumar-gastronomia`: el arreglo de las cuatro es el footer compartido y es
   una sola corrida, pero toca el diseño de landings de captación y espera el
   OK. *(c)* **`border-white/12` y `border-white/8` no existen**, ni en el CDN
   ni en la hoja compilada: la escala de opacidad de Tailwind v3 no tiene 8 ni
   12, así que esas clases nunca pintaron nada y los bordes salen con el color
   por defecto. Están en `/aike` y en `/guias`. No es una regresión del cambio
   de Tailwind —se midió idéntico antes y después— y se arregla escribiendo
   `border-white/10` o la sintaxis de valor arbitrario; es cosmético y no toca
   SEO.

   *(d)* **Sumado el 03/12: cuatro fotos del valle del Chubut están subidas y
   no las usa nadie.** `trelew-eisteddfod.jpg` (182 KB), `trelew-mef-2.jpg`
   (179 KB), `trelew-mef-3.jpg` (251 KB) y `trelew-mef-4.jpg` (122 KB) viven
   en `public/guias-de-viaje/valle-del-chubut/img/` y **ningún HTML, `.astro`,
   `.js` ni JSON del repo las referencia**: son 735 KB de peso muerto que
   Cloudflare publica y nadie pide. No se borraron porque pueden ser las fotos
   que la guía de Trelew iba a usar y quedaron a mitad de camino —y porque
   borrar archivos del repo no es reversible con un `git checkout` de una
   corrida—. **Decisión de Marcelo:** o se usan en la guía de Trelew (que hoy
   muestra 9 fotos y tiene lugar para más) o se borran. El cruce que las
   encontró es `grep -rl <nombre> public/ src/` sobre cada archivo de una
   carpeta de imágenes, y conviene correrlo cada vez que se toca una carpeta.

   *(e)* **Sumado el 14/12: `/esquel-trevelin` y `/valle-del-chubut` se
   desbordan 30 px a lo ancho en un celular de 390 px.** Medido con Chromium:
   las dos páginas tienen `scrollWidth` 420 contra un `innerWidth` de 390, o
   sea que el lector tiene que arrastrar la página de costado. **No lo trajo
   el bloque de la revista** —se midió igual en la versión de ayer, antes de
   tocar nada, y el bloque nuevo mide exactamente 390—, así que es algo que ya
   estaba y que conviene buscar cuando una corrida pase cerca: el sospechoso
   habitual en estas dos plantillas es la tabla de temporadas o las fotos del
   hero sin `max-width`. Valor bajo pero real: las dos son páginas de destino
   con intención de compra y el tráfico de destino es mayoritariamente móvil.

   **RESUELTO EL 30/12/2026, y eran tres páginas, no dos.** El barrido de las
   42 URLs del sitemap que no son fichas ni notas de la revista, renderizadas a
   390 y a 360 px, encontró que `/puerto-madryn` tenía el mismo problema y que
   **no hay ninguna otra página del sitio con desborde**. Las causas eran dos y
   las dos están en la plantilla compartida de las tres landings: *(1)* el botón
   `Ver excursiones` de la cabecera, que a 390 px terminaba en el píxel 420 —o
   sea 30 px afuera de la pantalla— y además partía su texto en dos renglones, y
   *(2)* la `.season-table`, que a 360 px mide entre 347 y 358 px de ancho
   mínimo contra los 312 que le deja el `.wrap`. **El arreglo no achica la
   marca: la apila.** `Patagonia` y `Experiencias` pasan a dos líneas en
   celular (17 px, contra los 19 de escritorio), con lo que el logo baja de 275
   a 162 px y el botón entra entero en un renglón; la tabla baja a 13 px con
   11/8 de padding. Medido con Chromium a 320/360/390/412/480/520/521/768 y
   1280 px: **desborde 0 en todos**, y arriba de 520 px no cambia un píxel.
   Verificado contra producción después del deploy.

   **Y el método quedó en el script, que es lo que evita que vuelva a pasar.**
   El motivo por el que esto estuvo anotado desde el 14/12 sin que ningún
   barrido lo levantara es que `scripts/barrido-render.mjs` renderiza a 1.280
   px, que es ancho de escritorio, y **a 1.280 px ninguna página del sitio
   desborda**. Ahora acepta `--movil`: renderiza a 390 px e informa cuántos
   píxeles se sale la página y los cuatro primeros elementos que la sacan.
   Conviene correrlo así cada vez que se toca una página de `public/`.

10c. **CERRADO el 31/12/2026.** El chequeo quedó adentro de
   `scripts/barrido-mantenimiento.mjs`, leyendo la lista blanca de
   `astro.config.mjs` (25 páginas), y las diez descriptions fuera de rango
   quedaron adentro de 125–160 —incluidas **las ocho guías de micrositio**, que
   este pendiente no había visto porque el barrido del 30/12 sólo miró los
   `.html` sueltos y no las carpetas con `index.html`—. Ver "Hecho".
   **Queda una sola fuera de rango y es de valor bajo:** `/preregistro`, con
   113 caracteres (desaprovechada, no cortada). `/registro-agencias`, que este
   pendiente nombraba con 179, **está fuera del sitemap**, así que no cuenta.
   *(Texto original del pendiente, abajo.)*

   **El `<title>` y la meta description de `public/` no los mira
   nadie, y tres páginas los tenían fuera de rango.** El barrido de
   mantenimiento controla el largo del título y de la description **de las 59
   guías de la revista** (`meta-guias.json`, rango 125–160) y de las 132 fichas,
   pero **las 30 páginas sueltas de `public/` no las controla nada**: lo que se
   escribió a mano el día que se creó la página se queda así para siempre. El
   30/12 se midieron las 30 y aparecieron tres fuera de rango, las tres
   arregladas en la misma corrida (ver "Hecho"): `/valle-del-chubut` (título de
   93 caracteres y description de 275), `/puerto-madryn` (74 y 198) y
   `/esquel-trevelin` (69 y 196). **Lo que queda, por orden y todo de valor
   bajo:** `/cuotas` tiene description de 198 (pero es una landing de captación
   fuera del interés orgánico), la home tiene 173 —17 de más, se corta la última
   frase— y `/registro-agencias` 179. **Lo que convendría es sumarle el chequeo
   al `scripts/barrido-mantenimiento.mjs`**, que es el que corre todas las
   noches: leer el `<title>` y la `description` de los HTML de `public/` y
   avisar si el título pasa de 65 o la description se va de 125–160. Son veinte
   líneas y cierra el agujero para siempre.

   **Y un hallazgo aparte del mismo barrido, que sí vale una decisión:** el
   `<h1>` de `/valle-del-chubut` dice **`CORREDOR Ruta 7`**. Es la única página
   de destino cuyo H1 no nombra el destino —`/puerto-madryn` dice "Excursiones
   en Puerto Madryn" y `/esquel-trevelin` "Qué hacer en Esquel y Trevelin"—, y
   "corredor ruta 7" no lo busca nadie: lo que se busca es "valle del Chubut",
   "qué hacer en Gaiman", "Trelew turismo". El H1 es el encabezado grande que se
   ve arriba de la foto, así que cambiarlo **se ve en la página** y por eso no
   se tocó: va a "Para Marcelo". El cambio natural es `Qué hacer en el Valle del
   Chubut`, que es lo que ahora dice el título.

11. **Bing rechaza IndexNow.** Yandex acepta las URLs (200 OK); Bing y el
    endpoint compartido devuelven 403 `UserForbiddedToAccessSite` aunque la
    clave esté bien publicada y accesible. Falta reclamar el sitio en Bing
    Webmaster Tools (se importa desde Search Console en dos minutos). Es tarea
    de Marcelo: está anotada arriba. Mientras tanto el script sigue avisando a
    Yandex, que funciona (02/11: aceptó las 251 URLs).

    **Probado otra vez el 08/11, después de que Marcelo dijera que ya reclamó el
    sitio: sigue 403.** Se probó con `host` sin `www` y con `www`, y las dos
    devuelven el mismo `UserForbiddedToAccessSite`, así que **no es un
    desajuste de forma del dominio**. La clave está publicada y accesible
    (`/a4f06ee8d893fb82ce246ac52e04022a.txt` sirve 200 y su contenido es
    exactamente la clave), así que tampoco es la clave. Quedan dos
    explicaciones: que el alta en Bing Webmaster Tools no haya terminado de
    verificarse, o que el servicio de IndexNow de Bing todavía no la haya
    tomado (puede tardar horas desde el alta). **La corrida siguiente tiene que
    volver a probar antes de hacer cualquier otra cosa con esto**, y si sigue en
    403, el camino determinista es la verificación por archivo XML: Marcelo pasa
    el token y la corrida lo sube a `public/`.

    **Probado otra vez el 09/11, 24 horas después: sigue 403** en los dos
    endpoints (Bing y el compartido), con la clave sirviendo 200 en la raíz.
    Ya no es "puede tardar horas desde el alta": pasó un día entero. **Se deja
    de reintentar a ciegas y queda a la espera de Marcelo**, por el camino
    determinista: el token de verificación por archivo XML de Bing Webmaster
    Tools (Settings → Verify ownership → Option 1, BingSiteAuth.xml). Con ese
    token la corrida sube el archivo a `public/` y la verificación deja de
    depender de que la importación desde Search Console haya quedado bien.
    Yandex sigue aceptando todo (09/11: 200 OK con las 87 URLs de `/pt-br/`).

    **10/11: sigue 403**, 48 horas después del primer reintento. Se avisó en la
    corrida sin dedicarle trabajo (es un envío que el script hace igual) y
    **no se vuelve a probar hasta que Marcelo pase el token XML**: tres
    reintentos en tres días con el mismo error ya son evidencia suficiente.
    Yandex aceptó las tres tandas del día (200 OK).

11b. **El roteiro no tiene par en español. — CERRADO el 10/12/2026.** Se
    publicó `/itinerario-patagonia/` en Astro y el `hreflang` es-AR / pt-BR /
    x-default quedó recíproco en los dos lados, verificado en producción. Con
    eso **las nueve informativas en portugués tienen par** y no queda ninguna
    sin `hreflang`. El detalle está en "Hecho" y en el "Registro" del 10/12.
    **Lo que dejó escrito como molde, y vale para el próximo par:** la página
    en español **no se traduce de la portuguesa**, se escribe para el lector
    argentino, que es otro lector —ya sabe las distancias, baja en auto por la
    Ruta 3, viaja en fines de semana largos y en vacaciones de invierno, y
    tiene tarifa de residente en los parques nacionales—. De ahí salieron las
    tres secciones que la portuguesa no tiene (itinerario de 4 días, el bloque
    de auto / micro / avión, y la variante de invierno), y por eso la española
    tiene cinco itinerarios y la portuguesa cuatro. Un par de `hreflang` no
    obliga a un calco: obliga a que las dos páginas respondan la misma
    pregunta en su idioma.

11c. **NUEVO — 27 de las 59 guías de la revista reciben UN SOLO enlace
   interno en todo el sitio: el del listado `/guias/`.** Medido el 12/12
   cruzando los enlaces `href="/guias/<slug>"` de las 305 páginas del build
   contra las páginas informativas de `public/`. Las que más reciben son la de
   Puerto Pirámides (201, porque entró al pie del `BaseLayout` el 11/12), el
   campo de tulipanes y el dragón de Trevelin (29 cada una) y el Canal Beagle
   y Tierra Mayor (24). Las 27 sueltas quedan colgadas de una sola página, y
   **una página que recibe un único enlace desde un listado paginado es, para
   Google, casi una huérfana**: es el mismo problema que el pendiente 3c
   resolvió al revés (las informativas que no enlazaban ni una ficha).
   **El caso más grande y el más fácil está medido:**
   `/guias-de-viaje/peninsula-valdes/` tiene **7.790 palabras —es la página
   más larga del sitio— y enlaza CERO guías de la revista**, aunque existen
   las de Península Valdés, el Istmo Carlos Ameghino, El Doradillo, Punta
   Loma y Puerto Pirámides, las cinco sobre sub-temas suyos. `/puerto-madryn`
   enlaza 2, `/valle-del-chubut` 1 y `/esquel-trevelin` 1.
   **AVANCE DEL 13/12/2026: las dos páginas más grandes ya reparten, y van 14
   enlaces nuevos a 12 guías.** *(a)* `/guias-de-viaje/peninsula-valdes/`
   pasó de **0 a 11** enlaces a la revista con un bloque nuevo al final,
   "Para seguir leyendo", agrupado por zona: Valdés, el istmo y Pirámides;
   Madryn, El Doradillo y Punta Loma; Punta Tombo y las toninas de Rawson; y
   el MEF, el Tyrannotitan de la Chiquichano y Bryn Gwyn. *(b)* `/puerto-madryn`
   pasó de **2 a 5**: se le sumaron tres chips al bloque "Seguí explorando"
   que ya existía —El Doradillo, Punta Loma y las toninas—, las tres de
   lugares que la página ya nombra en el texto y no enlazaba. **De las 27
   guías huérfanas, 9 dejaron de serlo**: Valdés, el istmo, El Doradillo,
   Punta Loma, las toninas de Rawson, el MEF, el Tyrannotitan, Bryn Gwyn y la
   guía de Puerto Madryn.
   **Lo que queda de este pendiente:** `/valle-del-chubut` (1 enlace) y
   `/esquel-trevelin` (1), que son las dos siguientes de la tabla, y después
   las guías que ninguna informativa puede enlazar porque no hay página
   informativa del destino —Bariloche, Santa Cruz, Comodoro, la estepa—, que
   son otra conversación: ahí lo que falta no es enlace, es una informativa.

   **AVANCE DEL 14/12/2026: la cordillera y el valle también reparten, y
   aparecieron dos callejones sin salida nuevos.** Van **33 enlaces nuevos a
   16 guías** en cuatro páginas que entre las cuatro enlazaban la revista dos
   veces: `/esquel-trevelin` pasó de **1 a 11**, `/valle-del-chubut` de **1 a
   7**, `/guias-de-viaje/esquel-trevelin/` de **0 a 10** y
   `/guias-de-viaje/valle-del-chubut/` de **0 a 7**. **Doce guías más dejan de
   ser huérfanas**: Los Alerces, La Hoya, Laguna La Zeta, el dragón de la
   Laguna Carao, Piedra Parada, los tulipanes de Trevelin, el dragón de
   Trevelin, Sierra Colorada, Lago Baguilt, Huemul Hielo, el Patagotitan del
   acceso norte de Trelew y el dique Florentino Ameghino. **El hallazgo del
   día:** `/guias-de-viaje/esquel-trevelin/` tiene **5.848 palabras** y hasta
   hoy **no enlazaba ni una sola página del sitio** —sus nueve enlaces
   internos iban todos al buscador de reservas con hash de prestador—, o sea
   que era un callejón sin salida como `/aike` y `/cuotas`; la portada del
   micrositio del valle estaba igual, con seis enlaces a fichas y nada más.
   Las dos siguen sin footer compartido, pero ya reparten.
   **Lo que queda de este pendiente, en orden (al 15/12 sigue abierto todo
   esto menos Ushuaia):** *(a)* **las cinco páginas de
   localidad del micrositio del valle** —Trelew, Gaiman, Dolavon, Rawson y 28
   de Julio— enlazan **cero** guías de la revista cada una, y las cinco están
   en el sitemap: Trelew tiene al MEF, al Patagotitan y al Tyrannotitan;
   Gaiman, a Bryn Gwyn; Rawson, a las toninas. Es el mismo molde y es media
   corrida. *(b)* **`/puerto-piramides` y las otras informativas chicas de
   `public/`**, que todavía no se cruzaron. *(c)* Las guías que ninguna
   informativa puede enlazar porque no existe la informativa del destino
   —Bariloche, Santa Cruz, Comodoro, la estepa—, que son otra conversación.

   **AVANCE DEL 15/12/2026: la guía de Ushuaia reparte, y son once guías
   huérfanas de un saque — el bloque más grande que quedaba.**
   `/que-hacer-en-ushuaia/` pasó de **0 a 11** enlaces a la revista. Las once
   son las guías del destino: Parque Nacional Tierra del Fuego, el Tren del
   Fin del Mundo, el Museo del Fin del Mundo y antiguo presidio, la pingüinera
   de isla Martillo, el canal Beagle, la isla de los Lobos y de los Pájaros,
   el faro Les Éclaireurs, la laguna Esmeralda, el glaciar Martial, el Cerro
   Castor y el valle de Tierra Mayor. **Las once las nombraba el texto de la
   página y ninguna estaba enlazada.** No se escribió marcado nuevo: se le
   sumó a cada bloque de "Qué hacer" la lista `guias` que **ya existía en
   `/que-hacer-en-el-calafate/`**, con el mismo componente, así que el molde de
   las informativas en Astro es copiar ese campo y su render.

   **CORRECCIÓN DEL MÉTODO, y es la que hizo aparecer este caso:** el barrido
   de huérfanas que se venía haciendo buscaba `href="/guias/<slug>"` en el
   HTML, y **en las páginas de Astro el enlace no se escribe así**: vive como
   `url:` dentro de un array de datos y recién el componente lo convierte en
   `href`. Por eso `/que-hacer-en-el-calafate/` figuraba como que no enlazaba
   nada cuando en realidad enlaza ocho guías, y por eso las once de Ushuaia no
   habían salido en el cruce del 12/12, que miró sólo `public/`. **El barrido
   correcto es buscar la cadena `/guias/<slug>/` en `public/` y en `src/`, sin
   pedir `href=`.** Hecho así, al 15/12 quedan **28 guías huérfanas**:
   las 11 de Ushuaia que se resolvieron hoy y **17 que siguen abiertas**.

   **Las 17 que quedan, agrupadas por lo que les falta:** *(a)* **siete de la
   cordillera de Río Negro y Neuquén** (Circuito Chico, Cerro Catedral, Cerro
   Otto, Colonia Suiza, joyas lacustres, Lago Puelo y el camino de los Siete
   Lagos), *(b)* **cinco de la costa sur** (Comodoro Rivadavia, Rada Tilly,
   Punta Marqués, Rocas Coloradas y Cabo Dos Bahías), *(c)* **dos de Santa
   Cruz** (Puerto San Julián y los bosques petrificados de Jaramillo) y *(d)*
   **tres de la estepa y la Ruta 25** (Los Altares, el bosque petrificado de
   Sarmiento y la pesca en el río Senguer). **De las 17, las únicas que puede resolver una página
   que ya existe son Los Altares y el dique —el corredor de la Ruta 25— desde
   el micrositio del valle;** para las otras 15 no hay informativa del destino
   y lo que falta no es el enlace, es la página: eso es el punto (c) de abajo
   y es otra conversación.

   **AVANCE DEL 16/12/2026: las cinco páginas de localidad del valle reparten,
   y con eso se cierra todo lo que el 11c podía resolver con páginas que ya
   existen.** Trelew, Gaiman, Dolavon, Rawson y 28 de Julio enlazaban **cero**
   notas de la revista cada una, estando las cinco en el sitemap. Ahora suman
   **24 enlaces nuevos**: Trelew 7 (MEF, Patagotitan, Tyrannotitan, Punta
   Tombo, toninas, El Doradillo y Valdés), Gaiman 4 (Bryn Gwyn, MEF, Punta
   Tombo, toninas), Dolavon 4 (el dique Florentino Ameghino —que regula el río
   que llena sus canales—, MEF, Punta Tombo, toninas), Rawson 4 (toninas, El
   Doradillo, Valdés, MEF) y 28 de Julio 5 (los tulipanes de Trevelin que su
   propio texto compara con los suyos, el dique, Los Altares, Valdés,
   toninas). Mismo bloque "Para seguir leyendo" y mismo marcado `.tour` de la
   portada del micrositio: cero diseño nuevo. **Los Altares deja de ser
   huérfana y quedan 16.** El dique ya había dejado de serlo el 14/12: la nota
   del 15/12 que lo contaba entre los dos resolubles estaba desactualizada.

   **Lo que queda del 11c, al 16/12:** *(a)* las informativas chicas de
   `public/` que todavía no se cruzaron —`/puerto-piramides` y compañía—, que
   es trabajo chico; y *(b)* **las 16 huérfanas, que ya no las resuelve ningún
   enlace**: ninguna tiene una página informativa del destino de la que
   colgarse. Las 16 son siete de la cordillera de Río Negro y Neuquén, cinco
   de la costa sur de Chubut (Comodoro, Rada Tilly, Punta Marqués, Rocas
   Coloradas y Cabo Dos Bahías), dos de Santa Cruz y dos de la estepa (el
   bosque petrificado de Sarmiento y la pesca en el río Senguer). **Eso ya no
   es un pendiente de enlazado sino una decisión de contenido** y está anotada
   en "Para Marcelo": la costa sur es el grupo más compacto —cinco guías de un
   mismo destino, Comodoro–Rada Tilly— y es el candidato natural a la próxima
   página informativa.

   **Recomendación para la corrida que lo agarre:** el molde ya está escrito y
   probado en el pendiente 3c —bloque de enlaces en el HTML, nunca por
   JavaScript (pendiente 9b), sumando y sin reemplazar ningún enlace a
   `/patagonia-experiencias#tour/`—. Arrancar por Valdés, que es donde el
   desbalance es absurdo, y seguir por Madryn y el valle. **Ojo:** antes de
   enlazar hay que leer si la informativa ya cuenta el mismo tema con el
   mismo texto; ahí no es enlace lo que falta, es el solapamiento del
   pendiente 11d.

   **CERRADO el 17/12/2026, y con la conclusión de ayer dada vuelta.** La
   corrida de ayer cerró el tramo de enlaces diciendo que las 16 huérfanas
   que quedaban "ya no son un problema de enlazado sino de contenido" y que
   hacía falta una informativa nueva. **Era falso, y el que lo desmintió fue
   el barrido:** faltaba cruzar `/que-hacer-patagonia/`, que es el punto (b)
   que este mismo pendiente venía anotando desde el 14/12 como "trabajo
   chico" y que resultó ser el más grande de todos. Es un índice de **85
   actividades de toda la Patagonia** y no enlazaba ni una guía: cruzarlo
   bajó las huérfanas **de 16 a 1** (ver "Hecho" del 17/12). **La lección,
   que vale para la próxima vez que una cola parezca cerrada:** antes de
   concluir que hace falta una página nueva, cruzar TODAS las páginas que ya
   existen, incluidas las que uno archivó mentalmente como "chicas". La que
   parecía chica tenía 85 ganchos.

11e. **NUEVO — `/calendario-fauna/` y `/que-comer-patagonia/` tampoco enlazan
   ni una guía de la revista.** Encontrado el 17/12 en el mismo cruce que
   resolvió el 11c. Las dos están en el sitemap y las dos son páginas de tema
   con mucho texto. **`/calendario-fauna/` es la más clara:** publica 33
   fichas de especie (`#ficha-ballena-franca`, `#ficha-pinguino-magallanes`,
   `#ficha-orca`, `#ficha-tonina-overa`, `#ficha-lobo-marino`,
   `#ficha-elefante-marino`…) más cuatro bloques de zona (Madryn y Valdés,
   Trelew y el valle, Esquel y la cordillera, Ushuaia y Tierra del Fuego), y
   existen las guías de El Doradillo, Punta Tombo, Cabo Dos Bahías, Isla
   Martillo, las toninas de Rawson, Punta Loma, Península Valdés y el istmo:
   es el mismo molde que se acaba de aplicar y entra en media corrida.
   **Ojo con el método antes de escribir nada:** esa página arma parte de las
   fichas por JavaScript (se ven plantillas `'+s.nombre+'` en el HTML), así
   que hay que mirar primero qué bloques están escritos en el HTML y cuáles
   los pinta el JS, y verificar con `scripts/barrido-render.mjs` que los
   enlaces nuevos sobrevivan al montaje —es exactamente la trampa del
   pendiente 9b—. `/que-comer-patagonia/` es más chica y da para menos: la
   ruta galesa, las casas de té y el cordero.

   **HECHO EL CALENDARIO DE FAUNA el 18/12/2026; queda sólo
   `/que-comer-patagonia/`, y da menos de lo que este pendiente suponía.**
   `/calendario-fauna/` pasó de **cero enlaces a la revista a 42**, repartidos
   en 26 de sus 33 fichas de especie (ver "Hecho" del 18/12). **La advertencia
   del método resultó medio falsa alarma y conviene dejarla corregida:** las 33
   fichas de `#fichas` **están escritas en el HTML**, no las pinta el JS; lo
   que el JavaScript arma son otras tres zonas de la misma página
   (`#destacados`, `#lista` y las fichas que se abren al tocar una especie).
   **Lo que sí es una trampa real, y es distinta:** el HTML de `#fichas` lo
   **regenera el admin** desde el array `FAUNA` con el botón "Copiar HTML
   SEO" (`htmlFichas()`), así que un enlace escrito sólo en el HTML estático
   se perdería la próxima vez que alguien toque el calendario. Por eso los
   enlaces se guardaron en un campo `guias` de cada especie de `FAUNA` **y el
   generador emite la línea `Para leer:`**: el HTML y el generador dicen lo
   mismo. Cualquier página de `public/` con un generador parecido hay que
   tratarla igual.

   **Lo que queda del 11e: `/que-comer-patagonia/`, y es poco.** Se revisó en
   la misma corrida: sus 34 bloques son **platos y productos** (cordero al
   asador, centolla, té galés, calafate, rosa mosqueta…), no lugares, y las 59
   guías de la revista son todas de lugares. Los únicos ganchos honestos son
   tres o cuatro —la sal marina de Península Valdés, los mariscos del Golfo
   Nuevo con la guía de Madryn y la centolla con la del canal Beagle— y
   ninguno es un gancho fuerte. **Además la página no es un pozo:** ya enlaza
   el valle del Chubut, Puerto Madryn, Comodoro, el calendario de fauna y
   `/que-hacer-patagonia/`. **Recomendación: hacerlo de yapa dentro de otra
   corrida, no como trabajo propio**, y no forzar ningún enlace más que esos.

   **CERRADO el 27/12/2026, y la recomendación se cumplió al pie de la letra.**
   `/que-comer-patagonia/` pasó de **cero enlaces a la revista a ocho**, en 6 de
   sus 34 fichas, hechos de yapa dentro de la corrida del 11f y con el molde
   `Para leer:` del calendario de fauna (ver "Hecho" del 27/12). Los ganchos
   salieron todos de lo que la ficha dice: centolla → canal Beagle; mariscos del
   Golfo Nuevo → Puerto Madryn y Cabo Dos Bahías (la ficha nombra Camarones);
   sal marina y recorrida por las salinas → istmo Carlos Ameghino y Península
   Valdés; trucha ahumada de arroyo → pesca con mosca en el río Senguer; frutos
   finos → Parque Nacional Lago Puelo. **Aparecieron dos ganchos que este
   pendiente no había visto** —la pesca del Senguer por la trucha de arroyo y el
   Lago Puelo por la fruta fina de El Hoyo—, y son justamente dos de las siete
   guías enlazadas que recibían **un solo enlace en todo el sitio**. El té galés
   y el cordero quedaron sin enlace a propósito: ninguna guía habla de ellos.
   **A diferencia de `/calendario-fauna/`, esta página no tiene generador de
   HTML en el admin** (su array `GASTRO` vive adentro del HTML y no hay botón
   que regenere `#fichas`), así que los enlaces escritos en el HTML no se
   pierden; lo que sigue valiendo es el pendiente 14, que pide regenerar
   `src/data/gastronomia-es.json` si alguna vez se toca el array.

11f. **NUEVO — 12 de las 95 fichas en portugués no reciben enlace desde
   ninguna de las 11 páginas informativas de `/pt-br/`.** Medido el 19/12
   cruzando contra producción los `href="/pt-br/experiencias/<slug>/"` de las
   11 páginas pt (índice, las nueve de tema y destino, y la de Pirámides)
   contra los 95 `slugPt` de `traducciones-pt.json`: **83 de 95 reciben al
   menos uno** —el roteiro reparte 46, la de país 36 y la de Esquel 32—, y
   **12 no reciben ninguno**. Son `aluguel-equipamento-esqui-esquel`,
   `aluguel-equipamento-snowboard-esquel`,
   `aluguel-equipamento-snowboard-3-dias-esquel`,
   `combo-2-dias-de-neve-com-traslado-esquel`, `cabalgatas-familiares-esquel`,
   `voo-panoramico-trevelin-patagonia`,
   `turismo-ancestral-sierra-colorada-lago-rosario-chubut`,
   `observacao-de-passaros-dia-inteiro-los-alerces-e-piedra-parada`,
   `parque-nacional-los-alerces-portada-centro-represa-futaleufu`,
   `rota-galesa-trevelin-half-day`,
   `rota-galesa-meio-dia-trevelin-campo-de-peonias` y
   `rota-galesa-represa-futaleufu-trevelin-2`: **las 12 son de la cordillera
   de Chubut**, justo el destino cuya página pt es la que más reparte.

   **El motivo no es un bug, es que la lista es a mano:** las páginas pt
   enlazan con `paseos('slug-es', …)`, una lista escrita de slugs en español,
   no un filtro por destino, así que una ficha que nadie escribió en la lista
   no aparece nunca. **Y no son huérfanas de verdad:** las 12 siguen
   recibiendo el enlace del listado `/pt-br/experiencias/` y el del bloque
   "Outros passeios na região" de sus hermanas, que es más de lo que tenían
   las 16 del 11c.

   **Valor: bajo, y conviene hacerlo de yapa.** Cinco de las doce son
   alquiler de equipo de esquí y snowboard y combos de nieve, que no son lo
   que busca un brasileño en informacional; las que sí valen una línea en
   `/pt-br/o-que-fazer-em-esquel-e-trevelin/` son **el vuelo panorámico de
   Trevelin, las cabalgatas familiares, el turismo ancestral de Sierra
   Colorada y la observación de aves de Los Alerces y Piedra Parada**, que
   son actividades propias y no calcos. Las tres de la ruta galesa cuelgan de
   la decisión de catálogo del pendiente 4.

   **CERRADO el 27/12/2026: entraron las tres que valían y la cuarta resultó un
   calco.** `/pt-br/o-que-fazer-em-esquel-e-trevelin/` pasó de **32 a 35 fichas
   pt enlazadas** y el barrido bajó de **12 a 9** (ver "Hecho" del 27/12). Las
   tres son el vuelo panorámico de Trevelin, las cabalgatas familiares de Esquel
   y la observación de aves de día entero en Los Alerces y Piedra Parada, cada
   una con su media frase en el texto del bloque que la aloja, para que el
   enlace llegue con la palabra con la que se busca (*voo panorâmico*,
   *observação de pássaros*). **La cuarta que este pendiente proponía —el
   turismo ancestral de Sierra Colorada— NO se enlazó, y conviene dejar escrito
   por qué:** `turismo-ancestral-sierra-colorada-y-lago-rosario` es el **calco**
   de `turismo-ancestral-sierra-colorada-lago-rosario`, que ya estaba enlazada
   en el bloque `cultura-ceu` de esa misma página — el mismo paseo del mismo
   operador cargado por dos agencias, 1.665 y 1.737 caracteres que cuentan lo
   mismo—. O sea que este pendiente, armado por cruce de slugs, **contaba como
   "falta enlazar" algo que en realidad era un duplicado del pendiente 4**: la
   lección para el próximo barrido de huecos es leer el texto antes de contar el
   hueco. **De las 9 que quedan ninguna se puede hacer hoy:** cuatro son
   alquiler de equipo y combos de nieve (valor bajo) y cuatro cuelgan de la
   decisión de catálogo.

11g. **36 de las 132 fichas en español no reciben enlace desde ninguna
   página que no sea otra ficha, y es el espejo en español del 11f.
   — CERRADO el 28/12/2026** (ver "Hecho"): se enlazaron 9 de las 11 que el
   pendiente listaba como accionables, y las otras dos se dejaron afuera a
   propósito por ser caras de un duplicado. Lo que sigue abierto de este
   problema es la página hermana, el 11h de acá arriba. Medido el
   27/12 sobre el `dist` completo (305 páginas), cruzando las 132 fichas
   publicadas contra los `href="/experiencias/<slug>/"` de **todas** las páginas
   que no son fichas ni `/pt-br/`: 96 reciben al menos uno y **36 no reciben
   ninguno**. No son huérfanas —les llega el enlace del listado `/experiencias/`
   y el del bloque "seguí explorando la zona" de sus hermanas—, pero **no
   reciben nada de las páginas con texto largo, datos estructurados y visitas**,
   que es lo que el pendiente 3c vino a arreglar para las otras 96.
   **De las 36, la mitad no se toca:** 16 son las variantes de ruta galesa,
   tulipanes y peonías y los calcos de los pendientes 2 y 4 (decisión de
   catálogo), 3 son las de Caviahue sin texto, y `navegacion-rio-grande-full-day`
   es el duplicado de carga que hay que borrar en el admin.
   **Las que sí se pueden enlazar hoy, agrupadas por la informativa que las
   recibiría:** *(a)* **Ushuaia**, desde `/que-hacer-en-ushuaia/` —
   `navegacion-canal-beagle-en-yate`, `navegacion-canal-beagle-lobos`,
   `parque-nacional-tierra-del-fuego-con-tren` y
   `trekking-laguna-esmeralda-all-patagonia`, las cuatro de All patagonia, que
   son justamente las que el 28/11 quedaron sin traducir por pisarse con otras:
   **en español el solapamiento es de catálogo y el enlace no lo empeora**, y la
   página ya nombra el Beagle, el tren y la Esmeralda en su texto; y *(b)* **la
   cordillera de Chubut**, desde `/esquel-trevelin` y
   `/guias-de-viaje/esquel-trevelin/` — `expedicion-menendez-glaxiar` (el
   alerzal, que es la visita más buscada del destino),
   `paseos-aereos-y-de-bautismo`, `caminata-con-raquetas`,
   `traslados-a-la-hoya-ida-y-vuelta-desde-esquel`,
   `combo-2-dias-de-esqui-o-snowboard-con-traslado`,
   `mini-ski-week-3-noches-de-alojamiento-base-doble-triple-cuadruple` y
   `peonias-3-noches-de-alojamiento`. **Ojo con dos:** `alojamiento` es una
   ficha con nombre genérico que conviene mirar en el admin antes de enlazarla,
   y `expedicion-menendez-glaxiar` ya está enlazada desde la página **pt** de
   Esquel pero no desde ninguna española, que es el desbalance al revés del
   habitual. **Impacto esperado: medio-alto y barato**, porque es el mismo molde
   del 3c y del 11c y las páginas que reparten ya existen. Una corrida.

11g-bis / 11h. **`/guias-de-viaje/esquel-trevelin/` no enlazaba ni una ficha,
   y es la página más grande del destino. — CERRADO el 29/12/2026** (ver
   "Hecho"): se sumó el bloque "Para reservar" con **doce fichas** agrupadas en
   los cuatro ejes que la propia guía desarrolla, y de paso quedó verificado
   que las otras dos guías de micrositio —`/guias-de-viaje/peninsula-valdes/`
   (11 fichas) y `/guias-de-viaje/valle-del-chubut/` (6)— **ya enlazaban bien**,
   así que esta era la única de las tres con el hueco y **el problema del 3c
   queda cerrado en todo `public/`**. Medido el 28/12 al
   cerrar el 11g: la guía de revista del micrositio de la cordillera (101 KB,
   la de texto largo, mapas y fotos) tiene **cero** `href="/experiencias/…"` y
   sus dos únicos enlaces a la oferta son `#prestador/limits-adventure` y
   `#prestador/merakisur`, o sea anclas de la app, que para Google son una
   sola URL. Es exactamente el problema del pendiente 3c, en la página que
   quedó afuera de aquella tabla de ocho. **El molde ya está probado y las
   fichas ya están elegidas:** sirve el mismo bloque que se le puso hoy a
   `/esquel-trevelin` —una ficha por producto, los grupos duplicados afuera—
   adaptado a los lugares que esa guía desarrolla (el Alerce Abuelo, el lago
   Futalaufquen, el glaciar Torrecillas, la Trochita, el molino, las casas de
   té). **Impacto esperado: medio-alto**, porque es la página con más texto y
   más datos estructurados del destino. Media corrida.

11d. **NUEVO — dos solapamientos en español entre una guía de la revista y una
   informativa, los dos descubiertos en el cruce del 12/12 y ninguno
   fabricado por el sitio.** *(a)* **Puerto Madryn tiene dos páginas en
   español:** la informativa `/puerto-madryn` (2.042 palabras, title
   "Excursiones en Puerto Madryn 2026", intención de compra) y la guía
   `/guias/puerto-madryn-el-portal-al-oceano-salvaje…` (1.781 palabras,
   editorial). **Mitigado el 12/12, no resuelto:** se le escribió a la guía el
   title "Puerto Madryn: la guía de la revista" justamente para que no pelee
   la consulta "qué hacer / excursiones en Puerto Madryn", que es la que
   convierte y la que tiene que ganar la informativa. Si en Search Console
   aparecen las dos alternándose en la misma consulta, lo correcto es
   `canonical` de la guía a la informativa, pero **eso no se toca sin ver el
   dato**, porque la guía tiene 1.781 palabras propias. *(b)* **Península
   Valdés también tiene dos:** la informativa de 7.790 palabras y la guía de
   796. Ahí el desbalance es tan grande que lo que corresponde es enlazar, no
   canonicalizar (pendiente 11c). **La lección del método, que ya valió el
   11/12 con Pirámides:** antes de escribir una página nueva en español hay
   que cruzar el tema contra las 59 guías de la revista, no sólo contra
   `public/`.

12. **Seis guías con la description corta. — CERRADO el 12/12/2026**, y de
    paso las 59. Se escribieron a mano el `<title>` y la meta description de
    **las 59 guías de la revista** en `src/data/meta-guias.json`, con el mismo
    molde de dos capas que `meta-es.json` + `titulos-es.json` de las fichas.
    El problema era más grande de lo que decía este pendiente: además de las
    seis cortas, **33 de las 59 descriptions terminaban en "…"** (recorte del
    cuerpo) y **25 arrancaban en minúscula o con un signo**, o sea en mitad de
    una oración; y **58 de los 59 títulos pasaban los 60 caracteres** que
    Google muestra, con un máximo de 130. Ahora los títulos miden entre 47 y
    72 con la marca (62 de promedio) y las descriptions entre 132 y 153, cero
    repetidas. El `h1` y el diseño no se tocaron: la capa sólo pisa `<title>`,
    `og:title` y la meta description, y el `headline` del `Article` sigue
    siendo el título editorial, que es el que coincide con el `h1`. Una guía
    nueva del admin sin entrada vuelve sola al fallback de antes, y el barrido
    de mantenimiento la lista (ver pendiente 13).

    *Detalle anterior del pendiente, que ya no aplica:* el recorte cerraba en
    fin de oración y en 6 de las 60 guías la primera oración era muy corta, así
    que quedaban entre 81 y 109 caracteres.
13. **MANTENIMIENTO DE CADA CORRIDA — fichas nuevas sin description ni
    traducción.** Cruzar el sitemap contra las claves de `src/data/meta-es.json`
    y de `src/data/traducciones-pt.json` y escribir lo que falte. Una ficha que
    el admin publique hoy cae al respaldo automático de
    `src/lib/descripciones.js` (limpio pero genérico, y si el prestador empieza
    el texto con un encabezado la description arranca con esa palabra suelta) y
    no tiene página en portugués. Es el trabajo de mantenimiento más barato y
    de mayor retorno que queda. Hecho el 02/11 con las 5 fichas nuevas y con
    las 14 de "una URL por prestador"; verificado otra vez el 03/11 y el 04/11,
    con **112 de 112 meta descriptions escritas** las dos veces; verificado
    otra vez el 06/11, también 112 de 112: el admin no publicó fichas nuevas
    desde el 02/11. **Ojo con el conteo:** desde el 02/11 el
    sitemap tiene más fichas que claves "base" en Firestore, porque las fichas
    de un prestador llevan el sufijo del prestador en el slug. **Y sumale el barrido
    de slugs:** el 08/11 apareció un `slugPt` que decía "puerto-madrid" en vez
    de "puerto-madryn" (ver "Hecho"). Cada vez que el script de traducción
    genere slugs nuevos conviene leerlos buscando palabras en español y
    erratas en los nombres de los destinos, antes de que la URL se indexe y
    haya que redirigirla.

    **Hallazgo del 10/11, del mismo barrido: un `slugPt` con sufijo numérico.**
    La ficha `ruta-galesa-con-complejo-hidroelectrico-futaleufu-con-visita-al-campo-de-peonias`
    publica en `/pt-br/experiencias/rota-galesa-represa-futaleufu-trevelin-2/`.
    El `-2` sale de que el script evitó la colisión con
    `rota-galesa-represa-futaleufu-trevelin`, que es la ficha sin peonías: o
    sea, **la URL perdió justo la palabra que distingue a esta ficha de la
    otra** (`campo de peônias`) y quedó con un número que no significa nada
    para Google ni para el que lo lee. No está roto y no es urgente —la página
    sirve 200 y ya está indexada—, pero conviene cambiarla a
    `rota-galesa-represa-futaleufu-trevelin-campo-de-peonias` **con su 301 en
    `public/_redirects`**, igual que se hizo con el "puerto-madrid" del 08/11.
    Es el único caso del barrido: los otros 13 slugs que la búsqueda marcó como
    sospechosos son nombres propios de lugares (`Parque Nacional Los Alerces`,
    `Tierra del Fuego`, `La Curva de los Guanacos`, `Nant y Fall`,
    `Delicias de la Fuente`) y se quedan como están. **Y hay que sumarle al
    barrido la búsqueda de sufijos `-\d+`**, que es la que lo encontró.
    Ojo también con el método: el cruce del sitemap contra `meta-es.json` tiene
    que filtrar las URLs **por el prefijo completo** `https://.../experiencias/`,
    porque un `/experiencias/<slug>/` al final del patrón matchea también las
    84 de `/pt-br/experiencias/` y da 83 falsos positivos de "ficha sin meta
    description".

    **Hallazgo del 12/11: dos grafías del mismo parque en los slugs pt.** Las
    tres fichas del Parque Nacional Tierra del Fuego publican con dos nombres
    distintos: `passeio-parque-nacional-tierra-del-fuego-ushuaia` usa el
    nombre propio en español y las otras dos
    (`parque-nacional-terra-do-fogo-a-pe-ushuaia` y
    `parque-terra-do-fogo-e-trem-do-fim-do-mundo-ushuaia`) lo traducen. No está
    roto —las tres sirven 200 y están indexadas, y el nombre oficial del parque
    *es* en español— pero el brasileño busca las dos formas y conviene que las
    URLs de un mismo lugar no se contradigan. Prioridad baja: cambiarlo cuesta
    un 301 sobre una URL ya indexada, igual que el `-2`. Lo que sí conviene es
    **sumar al barrido de cada corrida la búsqueda de grafías inconsistentes
    para un mismo topónimo**, no sólo las erratas y los sufijos numéricos.

    **Sumado al barrido el 14/11, y es el más barato de todos: contar las
    fichas del sitemap contra las claves de `meta-es.json`.** Ese cruce fue el
    que encontró las dos fichas nuevas del 14/11 (el sitemap había pasado de
    292 a 295 URLs y una sola era la página nueva). El script del barrido
    completo —fichas sin description, URLs pt huérfanas, entradas sin
    `slugPt`, sufijos `-\d+` y palabras en español en los slugs pt— son 25
    líneas y lee el sitemap servido más los dos JSON del repo.

    **Hallazgo del 15/11 — el admin publica de a tandas y el conteo del
    sitemap no las ve el mismo día.** Las tres fichas nuevas
    (`trekking-balcones-del-susana`, `trekking-lagunas-gemelas`,
    `trekking-glaciar-ojo-del-albino`) estaban en Firestore desde el 14/11 a
    las 20:11–20:46 UTC, o sea **después** del build de esa corrida: el sitemap
    servido no las tenía y el cruce contra el sitemap no las habría encontrado.
    Lo que sí las encontró fue **cruzar los tours activos de Firestore contra
    las claves de `meta-es.json`** (118 activos contra 114 claves). Conclusión
    para el barrido: **la fuente del cruce es Firestore, no el sitemap**; el
    sitemap sólo sirve para verificar después del deploy. Y el mismo cruce
    contra `traducciones-pt.json` tiene que hacerse **sólo por slug único**,
    por el falso negativo de las hermanas que está anotado en el pendiente 3.

    **El barrido de mantenimiento quedó versionado el 16/11** en
    `scripts/barrido-mantenimiento.mjs`: hace los cinco cruces de este
    pendiente (fichas sin description, fichas sin pt por slug único, sufijos
    `-\d+`, `slugPt` duplicados o faltantes y palabras en español en los
    slugs) con las advertencias del método escritas adentro. Se corre con
    `node scripts/barrido-mantenimiento.mjs` y no necesita credenciales.
    **Hallazgo de su primera corrida:** el `slugPt` de `cabalgatas-familiares`
    es `cabalgatas-familiares-esquel`, con "cabalgatas" en español — en
    portugués de Brasil es `cavalgadas`. Tercer caso del mismo tipo después del
    "puerto-madrid" (08/11) y las dos grafías del Parque Nacional Tierra del
    Fuego (12/11). Prioridad baja: cambiarlo cuesta un 301 sobre una URL ya
    indexada.

    **Hallazgo del 25/11/2026, el más grave que encontró este pendiente hasta
    hoy: una ficha nueva le saca la URL limpia a una ya indexada.** El admin
    publicó cinco fichas de All patagonia en Ushuaia, y una de ellas se llama
    "Parque Nacional Tierra del Fuego", **el mismo título exacto** que la de
    Noelia Ferrario, dueña de `/experiencias/parque-nacional-tierra-del-fuego/`
    y de `/pt-br/experiencias/passeio-parque-nacional-tierra-del-fuego-ushuaia/`.
    La regla 1 de `src/lib/slugs.js` dice que la URL ya indexada no cambia, y
    la implementaba quedándose con **la última ficha del grupo en el orden en
    que llegan los tours** — pero ese orden es el de los **IDs de documento de
    Firestore**, no el de publicación. El ID de la ficha nueva
    (`wcBT3PyU5H1ly403nSNe`) ordena después del de Noelia
    (`OlG4wkZ16iYXYS5oiHSv`), así que en el deploy siguiente la URL indexada
    habría pasado a mostrar el tour de otro prestador, con la meta description
    y la traducción al portugués del tour viejo encima. **Arreglado el 25/11
    con `src/data/slugs-fijos.js`**, que ancla un slug ya publicado a su
    `tourId` (ver "Hecho"). Es un archivo de datos, no una regla nueva: si el
    tour anclado se despublica, la tabla no hace nada.

    **Y el chequeo quedó en el barrido**, como sexto cruce: lee el sitemap
    **servido** y compara las URLs de ficha publicadas contra las que calcula
    el código con los datos de Firestore de hoy. Lo que aparezca en "URLs de
    ficha publicadas que DESAPARECERÍAN en el próximo deploy" se ancla en
    `slugs-fijos.js` antes de pushear, nunca se deja pasar. Es el único cruce
    del barrido que mira el sitemap y no Firestore, y ahí corresponde: la
    pregunta no es qué hay nuevo sino **qué URLs están publicadas hoy**.

    **Y el barrido de enlaces internos ya no hay que reescribirlo**: quedó en
    `scripts/barrido-enlaces.mjs` el 14/11, con las dos advertencias del
    método anotadas adentro (no conoce `_redirects`, ignora `/cdn-cgi/` y las
    URLs protocol-relative). Se corre con
    `DATOS_LOCALES=1 npx astro build && node scripts/barrido-enlaces.mjs`.

    **Sumado al barrido el 13/11: los enlaces internos rotos.** Se recorren
    los 316 HTML del `dist` y se resuelve cada `href`/`src` interno contra el
    árbol compilado. La primera corrida encontró **17 enlaces muertos** en las
    tres landings en español (ver "Hecho" del 13/11) y nada más: los otros
    diez avisos son artefactos de Cloudflare (`/cdn-cgi/…`, que existen en
    producción y no en el `dist`), una ruta que tiene su 301 en `_redirects`
    y un `src="/assets/logos/NOMBRE.png"` que está dentro de un comentario de
    `ecosistema.html`, no en un `<img>` real. **Ojo con el método:** el
    chequeo contra el `dist` no conoce `public/_redirects`, así que todo lo
    que marque hay que contrastarlo con un `curl` antes de tocarlo. El script
    son 20 líneas y no quedó en el repo.

13b. **MANTENIMIENTO NUEVO — números del catálogo escritos a mano en páginas
    de `public/` que envejecen solos.** Encontrado el 10/12 al tocar
    `/que-hacer-patagonia/`: el botón del final decía "VER LAS **121**
    EXPERIENCIAS DEL CATÁLOGO" y el catálogo publica hoy 132. Se arregló en la
    misma corrida **sacando el número** en vez de actualizarlo, que es el
    arreglo que no hay que repetir nunca más. **Lo que queda por revisar, sin
    urgencia:** el "85 actividades en 93 destinos" que aparece en cinco
    páginas (`patagonia-experiencias.html`, `calendario-fauna`,
    `que-comer-patagonia` y dos veces en `que-hacer-patagonia`) **no es el
    catálogo sino el índice de actividades escrito a mano de esa página**, así
    que hoy es correcto; lo mismo las seis cuentas por provincia y el "Las 19
    excursiones con prestador habilitado". Si alguna corrida suma actividades
    a ese índice, hay que tocar los cinco lugares. **Regla para adelante: un
    número del catálogo escrito a mano en `public/` es un error que todavía no
    se nota.** Valor bajo, costo casi cero.

14. **MANTENIMIENTO — `gastronomia-es.json` es una copia, no la fuente.** La
    guía gastronómica en portugués (11/11) lee los 34 platos, productos y
    experiencias de `src/data/gastronomia-es.json`, que es la copia exacta del
    array `GASTRO` que vive **adentro** de `public/que-comer-patagonia/index.html`.
    La página en español sigue usando su copia propia, así que **las dos pueden
    derivar**: si se agrega, se saca o se cambia un plato en la página
    española, hay que regenerar el JSON. Se regenera leyendo el HTML y
    parseando el array que va entre `let GASTRO = ` y el cierre `];` siguiente.
    Es el mismo arreglo que ya tenía `public/datos-fauna.json` con
    `/calendario-fauna/`, y la salida limpia de los dos casos sería que la
    página en español leyera el JSON en vez de llevar el array adentro — pero
    eso es tocarle el JavaScript a dos páginas de producción y conviene hacerlo
    una por corrida, con tiempo.

15. **MANTENIMIENTO DE CADA CORRIDA — títulos gritados y datos sucios que
    entran por el admin.** Resuelto el fondo el 20/11 (ver "Hecho"): las 53
    fichas con el título TODO EN MAYÚSCULAS ya se publican en mayúscula de
    oración, y `src/lib/titulos.js` arregla solo lo que el admin cargue
    mañana. **Lo que queda es el chequeo**, que es barato y hay que hacerlo
    con el barrido de mantenimiento: después de cada tanda del admin,
    controlar si apareció un título gritado nuevo y, si el respaldo
    algorítmico no lo deja bien (nombres propios raros, marcas, erratas),
    escribirlo a mano en `src/data/titulos-es.json`. **Dos trampas del
    método:** el respaldo sólo mira las letras, así que un título gritado a
    medias ("TREVELIN Full Day") no es un `esGrito` completo y se arregla por
    tramos; y **no todo lo que parece errata lo es** — "(GLAXIAR)" y
    "(CLEONA)" son los nombres de las dos embarcaciones del lago Menéndez, no
    "glaciar" mal escrito, y por eso van escritos a mano. Lo mismo vale para
    el campo `destino`, que también viene gritado ("ESQUEL", "Esquel, CHUBUT")
    y con la barra pegada ("Caviahue/ Neuquén  "): eso ya lo limpia
    `lugarLegible()` antes de pegarlo al `<title>`.

    **Chequeo del 25/11: apareció uno gritado nuevo y se escribió a mano.**
    `HELIEXPERIENCE LAGUNA ESMERALDA`, de All patagonia. El respaldo
    algorítmico lo dejaba en "Heliexperience Laguna Esmeralda", que está bien
    escrito pero **no dice qué es**: es un sobrevuelo en helicóptero de 15
    minutos, y "helicóptero" es la palabra con la que se busca. Quedó escrito
    a mano en `titulos-es.json` como "HeliExperience: sobrevuelo en
    helicóptero a la Laguna Esmeralda". Es el mismo caso que "ALOJAMIENTO" del
    Hotel Gema: cuando el título original no dice qué se vende, el JSON
    escrito a mano puede sumar palabras; el respaldo automático nunca.

    **Chequeo del 28/11: cero títulos gritados nuevos, pero apareció el caso
    opuesto y el respaldo no lo cubre.** Las cuatro fichas nuevas de All
    patagonia vienen con el título en mayúscula de oración —el prestador
    aprendió— así que `esGrito` no marca ninguna. El problema fue otro:
    *"Glaciar Perito Moreno con Safari Nautico"* publica **"Nautico" sin
    tilde** y el respaldo algorítmico no lo arregla, porque la tabla `ACENTOS`
    sólo se aplica dentro de un tramo gritado y `TRAMO_GRITADO` pide dos
    mayúsculas seguidas: "Safari Nautico" no es un tramo. **Lección para el
    barrido:** el chequeo de títulos no puede ser sólo "¿está gritado?", porque
    un título bien capitalizado puede venir igual sin tildes, y "náutico",
    "aéreo" o "panorámico" son justo las palabras con las que se busca. Quedó
    escrito a mano en `titulos-es.json`. Lo que conviene sumarle al barrido es
    pasar cada título nuevo por la tabla `ACENTOS` **sin exigir que esté
    gritado** y listar los que cambiarían, para leerlos y decidir.

    **CERRADO EL 29/11: el agujero de los acentos se tapó desde el código, y
    los dos cruces que pedía esta bitácora quedaron en el barrido.** Lo que
    faltaba no era la tabla sino **dónde se aplicaba**: `conNombresPropios()`
    —que ya existía y escribía bien "Península Valdés" o "Futaleufú"— sólo
    corría sobre el campo `destino`, nunca sobre el título, y la tabla
    `ACENTOS` sólo adentro de un tramo gritado. Por eso un título bien
    capitalizado podía publicar un topónimo sin tildes. Ahora
    `tituloLegible()` pasa **todos** los títulos por `conNombresPropios()`,
    estén gritados o no; sólo toca las palabras de la tabla y no recapitaliza
    el resto, y un título escrito a mano en `titulos-es.json` sigue ganando
    porque sale antes. Cambiaron 4 de 132, dos de ellos de los que importan:
    `Tour y Traslados a Peninsula Valdes` → `… a Península Valdés` y
    `Complejo Hidroelectrico Futaleufu` → `Complejo Hidroeléctrico Futaleufú`
    (se sumó "Complejo Hidroeléctrico" a la tabla de nombres propios). Los
    otros dos son `Half day` → `Half Day` y `Full day` → `Full Day`. **Ninguna
    URL se movió**: el slug se resuelve antes que el título.
    **Y el barrido suma los cruces 7 y 8:** pasa cada título publicado por
    `ACENTOS` sin exigir grito y lista los que cambiarían (es el que encontró
    estos dos; hoy da cero), y lista los `proveedorNombre` con espacios al
    borde o grafías en minúscula (hoy da tres: "VERTICE EXPEDICIONES ",
    "All patagonia " y "Forastero tour", los tres ya publicados limpios por el
    código). **Ojo con el método:** `titulos.js` importa un JSON sin
    `with { type: 'json' }`, así que Node a secas no lo puede importar; el
    barrido lo carga reemplazando esa única línea, para no tocar un archivo de
    producción por una necesidad de tooling y para no copiarse la tabla, que
    derivaría.

    **Y el nombre del prestador dejó de ser un problema del admin: se arregló
    desde el código el 28/11.** El barrido de nombres de prestador —los catorce
    activos— encontró **dos con un espacio al final**: "All patagonia " (11
    fichas) y "VERTICE EXPEDICIONES " (5). Ese espacio se publicaba en el
    `seller.name` del `Offer` de los datos estructurados y en el chip visible de
    las 16 fichas; `prestadorEnTitulo` lo recortaba, pero sólo para el
    `<title>`, y por eso la bitácora lo tenía anotado como "ya lo recorta el
    código". Ahora `prestadorLegible()` lo recorta en los cuatro lugares y
    aplica la tabla `PROPIOS` al nombre, lo que de paso arregla las dos marcas
    que el admin cargó en minúscula ("All patagonia" → "All Patagonia",
    "Forastero tour" → "Forastero Tour"). **Sumale al barrido de cada corrida
    el listado de `proveedorNombre` buscando espacios al borde y grafías en
    minúscula**, que es el cruce que lo encontró.

    **Y el campo `destino` dio tres variantes nuevas del mismo lugar.** Las
    cinco fichas nuevas lo traen escrito de cuatro maneras distintas —
    "Ushuaia, Tierra del Fuego", "Ushuaia-Tierra del Fuego",
    "Ushuaia - Tierra del Fuego" y "Ushuaia. Tierra del Fuego"—, y las cuatro
    se publicaban tal cual en el `<title>`. Desde el 25/11 `lugarLegible()`
    unifica los separadores en la coma (sólo cuando el destino no tiene
    números, para no tocar las direcciones de calle, que `destinoParaTitulo`
    ya resuelve por localidad) y además escribe bien los topónimos de la tabla
    `PROPIOS` aunque no vengan gritados: eso arregló de paso
    "Peninsula Valdes, Chubut" → "Península Valdés, Chubut" y
    "Cholila, chubut" → "Cholila, Chubut", que venían del admin desde antes.
    **Lo que queda sucio en el admin y no se arregla desde el código:** el
    nombre del prestador "All patagonia " (ver "Para Marcelo").

16. **MENOR — `sitemap-imagens.xml` no está en `sitemap-index.xml`.** Visto el
    01/01/2027. El sitemap de imágenes sirve 200 con sus 631 fotos y está
    declarado en `robots.txt`, que es una de las dos formas en que Google
    descubre un sitemap, así que **hoy no está roto**: sumarlo al índice es
    prolijidad, no una corrección. Vale la línea sólo si alguna vez se cambia
    la forma en que se arma el índice (hoy lo genera `@astrojs/sitemap` y meter
    un sitemap propio adentro pide un hook). **Valor bajo: va último.**

## Hecho

- **02/01/2027** — **Cuatro URLs indexadas estaban a un deploy de quedar en
  404, y las cuatro se salvaron.** El barrido de mantenimiento las marcó:
  sirven 200 hoy, están en el sitemap y el build local ya no las generaba.
  Eran **dos causas distintas**, y de ahí salieron dos arreglos. *(a)* **El
  admin editó los títulos de las dos excursiones a los campos de tulipanes de
  Trevelin a las 00:21 y 00:23 UTC de esta misma madrugada** y les agregó el
  año de la temporada nueva ("… CON CAMPO DE TULIPANES **2027**"). El slug de
  una ficha sale de su título, así que
  `/experiencias/trevelin-full-day-con-campo-de-tulipanes/` y
  `/experiencias/ruta-galesa-…-con-visita-al-campo-de-tulipanes/` dejaban de
  generarse y el mismo contenido reaparecía en dos direcciones nuevas,
  terminadas en `-2027`, sin historia en Google y **sin la meta description
  escrita a mano**, que quedaba colgada de la clave vieja. Son los mismos
  documentos de Firestore de siempre —creados en junio y agosto de 2026—, con
  el mismo texto, el mismo prestador y el mismo paseo: lo único que cambió es
  el año del título. Se agregó **`src/data/slugs-manuales.js`**, que ancla el
  slug de la página al que la ficha ya tiene publicado (`tourId` → slug),
  aplicado dentro de `conSlugsUnicos` **antes** de agrupar, para que el
  agrupamiento trabaje sobre la URL real. El `<title>`, el `<h1>` y el cuerpo
  siguen saliendo del título de hoy, o sea que **el "2027" se ve en la
  página** —que es lo que el prestador quiere, y además es justo la palabra
  con la que se busca una excursión de temporada—; lo único que queda clavado
  es la dirección, y ya no se mueve ninguna temporada más. *(b)* **Las otras
  dos las despublicó el prestador**: `navegacion-rio-grande-full-day`
  (MerakiSur, Aldea Escolar) y `observacion-de-aves-full-day` (LIMITS
  ADVENTURE, Parque Nacional Los Alerces) figuran en Firestore con
  `activo: false`. Acá no hay nada que anclar, así que van **cuatro 301 en
  `public/_redirects`**: las dos en español y **las dos traducidas al
  portugués**, que caen junto con su ficha base y que es el detalle que se
  pasa por alto. Aterrizan en la página del destino —`/esquel-trevelin` y
  `/pt-br/o-que-fazer-em-esquel-e-trevelin/`— porque el catálogo no tiene
  ninguna otra navegación del río Grande ni ninguna otra salida de
  observación de aves. Si el prestador las reactiva, se borran esas cuatro
  líneas y las URLs vuelven solas. **Y el barrido aprendió las dos causas:**
  descuenta lo que `_redirects` ya cubre, para no repetir el aviso todas las
  noches, y el título del bloque dice ahora cuál es el arreglo de cada caso.
  Medido antes y después: **de 4 URLs que desaparecerían a 0, de 2 fichas sin
  meta description a 0, de 2 URLs nuevas fuera del sitemap a 0.**

- **01/01/2027** — **El sitemap dejó de decir que las 331 páginas cambian
  todas las noches.** El sitemap declaraba `lastmod: new Date()`, o sea la hora
  del build: **las 331 URLs publicaban la misma fecha y esa fecha se renovaba
  en cada deploy**. Google usa el `lastmod` sólo cuando le resulta creíble, así
  que un archivo donde todo cambia siempre lo hace ignorar el campo entero: el
  sitio venía tirando a la basura la única señal que tiene para decirle al
  buscador qué página mirar primero, justo con 147 páginas sin indexar.
  **Ahora cada URL lleva su fecha de verdad** (`src/lib/fechas-sitemap.js`):
  las fichas en español y en portugués, el `fechaActualizacion` del tour en
  Firestore —la pt usa la misma a propósito, porque su precio, sus fotos y su
  título salen del mismo documento—; las 59 guías de la revista, el
  `fechaActualizacion` del artículo; las 43 páginas escritas a mano, la fecha
  del commit que las tocó; y los cuatro listados, la más nueva entre su
  plantilla y el ítem más reciente que muestran. **Medido en producción
  después del deploy: 331 de 331 URLs con fecha propia, 209 valores distintos
  repartidos en 59 días, de 2026-05-18 a 2026-12-31, y ninguna con la fecha del
  build.**
  **Las dos trampas de Cloudflare, las dos encontradas midiendo producción y no
  el build local:** *(a)* el build de Pages **clona con profundidad 1**, y en un
  clone shallow el commit de HEAD no tiene padre, así que
  `git log --name-only` informa **todos** los archivos del árbol como si ese
  commit los hubiera creado. O sea que git no falla —sería mejor que fallara—:
  le pone a las 43 páginas del repo la fecha del último commit, que es la de la
  corrida de esa misma noche. Se vio porque el `lastmod` de las 43 era, al
  segundo, la fecha del commit recién pusheado. *(b)* Por eso la fecha de esas
  páginas vive en **`src/data/fechas-repo.json`**, que genera
  `scripts/fechas-repo.mjs` con el git de verdad de este repo, viaja commiteado
  y **le gana a git** en el build; git quedó sólo para rellenar lo que el JSON
  no liste. Verificado simulando el build sin git.
  **Y los dos chequeos, que son la mitad del trabajo:**
  `scripts/barrido-mantenimiento.mjs` cuenta desde hoy los `lastmod` distintos
  del sitemap **servido** y avisa si quedan tres o menos (o si alguno quedó en
  el futuro, que es la otra forma de que Google desconfíe), y compara
  `fechas-repo.json` contra git para avisar qué página quedó con la fecha
  atrasada. El primero es el que habría levantado este problema el día uno.

- **31/12/2026** — **CERRADO el pendiente 10c: diez descriptions que Google
  cortaba, y el chequeo que evita que vuelva a pasar.** El barrido del 30/12
  midió las **30 páginas sueltas** de `public/` y encontró tres fuera de rango.
  Mirando también **las carpetas con `index.html`** —que el barrido de ayer no
  miró— aparecieron **ocho más, y son las ocho guías de micrositio**, con
  descriptions de 189 a 201 caracteres: `/guias-de-viaje/esquel-trevelin/` 191,
  `/guias-de-viaje/peninsula-valdes/` 200, `/guias-de-viaje/valle-del-chubut/`
  200 y sus cinco localidades (Trelew 194, Gaiman 189, Dolavon 191, Rawson 201,
  28 de Julio 197). Google corta cerca de 160: las ocho terminaban en puntos
  suspensivos, y en varias el corte se comía justo lo que la gente busca (en
  Rawson, "el puerto de la Flota Amarilla"; en Trelew, "las casas de té de
  Gaiman"). Las diez quedaron dentro de 125–160 **sin perder ningún término de
  búsqueda**: las ocho guías, la home (169 → 157, que además tenía el mismo
  texto largo en `og:description` y `twitter:description`) y `/cuotas`
  (190 → 146). Verificado contra producción después del deploy.
  **Y el chequeo, que es la otra mitad:** `scripts/barrido-mantenimiento.mjs`
  controla desde hoy el `<title>` y la meta description de **las 25 páginas de
  `public/` que están en el sitemap** (título hasta 65, description 125–160, el
  mismo rango que ya se le exige a `meta-guias.json`). **La lista no se copia:
  se lee de la lista blanca de `astro.config.mjs`**, así que una landing nueva
  entra al chequeo el mismo día que entra al sitemap, sin que haya que
  acordarse de sumarla en dos lados. Las de zona prohibida
  (`patagonia-experiencias` y las tres de pago) se informan marcadas, para que
  nadie las toque desde una corrida.

- **30/12/2026** — **Las tres landings de destino dejaron de desbordarse a lo
  ancho en celular (pendiente 10b-e), y el barrido aprendió a detectarlo.**
  `/puerto-madryn`, `/esquel-trevelin` y `/valle-del-chubut` tenían
  `scrollWidth` 420 contra 390 de pantalla: el lector tenía que arrastrar la
  página de costado y el botón `Ver excursiones` se salía partido en dos
  renglones. Eran el botón de la cabecera y la `.season-table`. La marca pasa a
  dos líneas en celular en vez de achicarse y la tabla baja padding y cuerpo
  sólo abajo de 520 px. Desborde 0 a 320/360/390/412/480/520/521/768/1280,
  verificado contra producción. `scripts/barrido-render.mjs --movil` renderiza
  ahora a 390 px e informa el desborde y quién lo causa, que es lo que faltaba
  para que esto no se escapara: el barrido corría a 1.280 px, donde no desborda
  ninguna página.

- **30/12/2026** — **Títulos y meta descriptions de las tres landings, que
  Google venía cortando (pendiente 10c).** `/valle-del-chubut` tenía título de
  93 caracteres —se cortaba antes de nombrar Trelew, Gaiman y Dolavon— y
  description de 275, casi el doble del límite; `/puerto-madryn` 74 y 198;
  `/esquel-trevelin` 69 y 196. Quedaron en 64/154, 63/150 y 59/143, con el
  destino al principio y los nombres propios que se buscan. Se actualizaron
  también `og:title` y `twitter:title`, que repetían el título largo; el
  `og:description` quedó como estaba porque es el corto y es el que se ve al
  compartir. **Y se corrigió un error de tipeo que estaba siete veces en
  `/valle-del-chubut`:** "Ruta de los **Galeces**" por "Galeses", una de ellas
  adentro de una pregunta del `FAQPage`. Es una palabra que no existe y que no
  busca nadie —cero resultados en Google—, así que no se perdió ninguna
  consulta al cambiarla.

- **29/12/2026** — **Pendiente 11h cerrado: la guía de revista de la cordillera
  pasó de CERO a DOCE fichas enlazadas, y con eso no queda ninguna página de
  `public/` que no reparta.** `/guias-de-viaje/esquel-trevelin/` es la página
  con más texto y más datos estructurados del destino —101 KB, cuatro
  estaciones, mapas y las diez notas de la revista— y sus dos únicos caminos a
  la oferta eran `#prestador/limits-adventure` y `#prestador/merakisur`, o sea
  anclas de la app, que para Google son **una sola URL**. Se sumó el bloque
  **"Para reservar"**, con el molde del 3c, del 11c y del bloque que ayer
  recibió `/esquel-trevelin`, agrupado en los cuatro ejes que la propia guía
  desarrolla: **Parque Nacional Los Alerces** (`expedicion-menendez-glaxiar` y
  `trekking-glaciar-torrecillas-glaxiar`), **La Hoya y la nieve**
  (`traslados-a-la-hoya-ida-y-vuelta-desde-esquel`,
  `combo-2-dias-de-esqui-o-snowboard-con-traslado`,
  `mini-ski-week-3-noches-de-alojamiento-base-doble-triple-cuadruple` y
  `senderismo-con-raquetas-de-nieve-por-la-curva-de-los-guanacos`), **Trevelin
  y el valle 16 de Octubre** (`paseos-aereos-y-de-bautismo`, `lago-bagillt` y
  `peonias-3-noches-de-alojamiento`) y **Esquel, la estepa y la cultura**
  (`panoramicas-de-esquel-con-degustacion-de-yerba-mate`,
  `turismo-ancestral-sierra-colorada-lago-rosario` y `piedra-parada`). **Tres
  de los enlaces caen justo sobre una nota que la misma guía ya publica** —Lago
  Baguilt, Sierra Colorada y Piedra Parada tienen su nota de revista arriba, y
  ahora abajo tienen la excursión que las visita, con precio y reserva—, que es
  el par que al lector le faltaba. Cada enlace lleva una o dos frases de
  contexto escritas desde el texto que cargó el prestador, nunca inventadas.
  **No se tocó ni se reemplazó un solo enlace, botón ni estilo**: el bloque
  reutiliza las clases `.revista` y `.nota` de la sección de notas, no agrega
  CSS y el camino a la venta es el mismo de antes. **Los duplicados quedaron
  afuera a propósito** (ruta galesa, Trevelin full day, tulipanes y peonías
  full day, los dos full day y half day del parque, las tres cargas del
  alerzal, las dos cabalgatas de Chacra Los Álamos y las dos panorámicas de
  Esquel), y de las dos panorámicas se eligió la de la degustación de yerba
  mate porque es la que recorre la Laguna La Zeta y la capilla Seion, que la
  guía desarrolla. Verificado en producción: 12 `href="/experiencias/…"`, los
  doce slugs existen en el sitemap, el `ld+json` sigue parseando y el build
  local compila. IndexNow: Yandex 200, Bing 403 (pendiente 11).

- **28/12/2026** — **Pendiente 11g cerrado, y de paso se corrigió una página
  que le decía al lector que no vendíamos lo que sí vendemos.**
  *(a)* **`/esquel-trevelin` pasó de CERO a SIETE fichas enlazadas.** Hasta hoy
  la informativa del destino cordillerano mandaba todos sus caminos a la oferta
  —las seis tarjetas de "Las experiencias imperdibles" y el CTA final— a
  `/patagonia-experiencias` con filtro de destino, que para Google es **una
  sola URL**: la página con más texto y más visitas de la cordillera no le
  pasaba un gramo de autoridad interna a ninguna de las 55 fichas de la zona.
  Se sumó un bloque indexable, con el molde del 3c y del 11c, agrupado en tres
  zonas que son las de la propia página: **Parque Nacional Los Alerces**
  (`expedicion-menendez-glaxiar`, la única de las tres variantes del alerzal
  que combina el bosque milenario con el glaciar Torrecillas), **La Hoya y la
  nieve** (`traslados-a-la-hoya-ida-y-vuelta-desde-esquel`,
  `combo-2-dias-de-esqui-o-snowboard-con-traslado`,
  `mini-ski-week-3-noches-de-alojamiento-base-doble-triple-cuadruple` y
  `senderismo-con-raquetas-de-nieve-por-la-curva-de-los-guanacos`) y **Trevelin
  y el valle 16 de Octubre** (`paseos-aereos-y-de-bautismo` y
  `peonias-3-noches-de-alojamiento`). Cada enlace lleva su media frase de
  contexto escrita desde el texto que cargó el prestador, nunca inventada. **No
  se tocó ni se reemplazó un solo enlace existente**: el camino a la venta es
  el mismo de antes y la app sigue recibiendo todo lo que recibía.
  *(b)* **`/que-hacer-en-ushuaia/` decía que no vendíamos la navegación por el
  canal Beagle.** Era verdad cuando la página se escribió, el 13/11 —las fichas
  estaban inactivas en Firestore y el comentario del archivo lo dejaba
  anotado—, y dejó de serlo cuando All patagonia publicó tres navegaciones
  activas. El bloque y la FAQ mandaban al lector a comprarla "en el puerto o en
  las agencias de la avenida Maipú". Se reescribieron los dos con lo que
  diferencia a cada salida y se enlazaron **Lobos** (2 h 30, catamarán, con la
  posible bajada de media hora en la isla Karelo) y **en Yate** (4 h, grupo
  chico, con desembarco en la isla Bridges y el sendero de interpretación hasta
  el punto panorámico). Es, de las once del 11g, la que más vale: la navegación
  por el Beagle es la búsqueda más grande del destino.
  *(c)* **Las mismas dos navegaciones, traducidas a mano al portugués.** La
  página pt de Ushuaia arrastraba el mismo error —"Não vendemos essa
  navegação"— y en portugués pesa todavía más, porque "passeio de barco canal
  Beagle Ushuaia" es de las consultas más grandes que hace el brasileño en toda
  la Patagonia argentina. Se escribieron
  `navegacao-canal-beagle-ilha-dos-lobos-ushuaia` y
  `navegacao-canal-beagle-de-iate-isla-bridges-ushuaia`, las dos con cuerpo
  completo, meta description de 147 caracteres, alt de foto y tres FAQ, con la
  clave del slug único y el hash de la huella de Firestore para que el script
  no las pise. `hreflang` recíproco verificado contra producción en los dos
  pares. El sitemap pasó a **331 URLs**.
  *(d)* **Las dos que NO se enlazaron, que es la parte que importa del método.**
  `parque-nacional-tierra-del-fuego-con-tren` comparte **palabra por palabra el
  primer párrafo** con `parque-nacional-tierra-del-fuego-all-patagonia`, del
  mismo prestador, que ya estaba enlazada en esa misma página —y la página ya
  ofrece cuatro puertas al mismo parque, una de ellas con el tren—.
  `trekking-laguna-esmeralda-all-patagonia` habría sido el **tercer** enlace a
  la misma laguna desde la misma página. En los dos casos la regla del 27/12
  manda no enlazar: tapar el hueco habría sido fabricar competencia interna.
  Quedan anotadas como no accionables, no como pendientes.
  IndexNow: **Yandex 200 OK**; **Bing 403 por trigésima cuarta vez**.

- **27/12/2026** — **Los dos últimos pendientes de enlazado interno que se
  podían tocar desde el repo quedan cerrados: 11f (portugués) y 11e (español).**
  *(a)* **Pendiente 11f.** `/pt-br/o-que-fazer-em-esquel-e-trevelin/` pasó de
  **32 a 35 fichas pt enlazadas** y el barrido de fichas pt sin enlace desde
  ninguna informativa portuguesa bajó de **12 a 9**. Las tres que entraron son
  las que el pendiente marcaba como de valor real: el vuelo panorámico de
  Trevelin (`voo-panoramico-trevelin-patagonia`, media hora desde el aeródromo,
  por encima de los tulipanes y las peonías), las cabalgatas familiares de
  Esquel (`cabalgatas-familiares-esquel`, aptas para principiantes y menores) y
  la observación de aves de día entero en Los Alerces y Piedra Parada
  (`observacao-de-passaros-dia-inteiro-los-alerces-e-piedra-parada`). A cada
  una se le sumó además su media frase en el texto del bloque que la aloja, así
  que el enlace llega con contexto y con la palabra con la que se busca
  (*voo panorâmico*, *observação de pássaros*). **La cuarta que proponía el
  pendiente NO se enlazó, y es el hallazgo de la corrida:**
  `turismo-ancestral-sierra-colorada-y-lago-rosario` resultó ser el **calco**
  de `turismo-ancestral-sierra-colorada-lago-rosario`, que ya estaba enlazada
  en el bloque `cultura-ceu` de esa misma página — el mismo paseo del mismo
  operador (la Ruka Küwu de Daniela, el guiso de maíz, los descendientes
  mapuche-tehuelches de Sierra Colorada) cargado por dos agencias, 1.665 y
  1.737 caracteres que dicen lo mismo con otras palabras—. Enlazar las dos
  desde el mismo bloque era reforzar la competencia interna que esa página
  evita por regla escrita desde el 10/11. **De las 9 que quedan no se puede
  hacer ninguna hoy:** cuatro son alquiler de equipo de esquí y snowboard y
  combos de nieve (valor bajo, dejadas afuera a propósito) y cuatro cuelgan de
  la decisión de catálogo del pendiente 4 (las tres de ruta galesa y la portada-centro
  de Los Alerces).
  *(b)* **Pendiente 11e.** `/que-comer-patagonia/` pasó de **cero enlaces a la
  revista a ocho**, repartidos en 6 de sus 34 fichas y **con el molde `Para
  leer:` del calendario de fauna**: centolla fueguina → el canal Beagle;
  mariscos del Golfo Nuevo → Puerto Madryn y Cabo Dos Bahías (Camarones, que la
  propia ficha nombra); sal marina y recorrida por las salinas → el istmo
  Carlos Ameghino y Península Valdés; trucha ahumada de arroyo → pesca con
  mosca en el río Senguer; frutos finos → el Parque Nacional Lago Puelo.
  **Los ocho salen de lo que la ficha dice, no de una asociación de tema**, y
  no se forzó ninguno más: el té galés y el cordero al asador quedaron sin
  enlace porque ninguna de las 59 guías habla de ellos, que es exactamente lo
  que el pendiente recomendaba. Dos de las siete guías enlazadas —la pesca en
  el río Senguer y el Parque Nacional Lago Puelo— **recibían un solo enlace en
  todo el sitio** y ahora reciben dos.
  **Verificado antes y después:** las siete URLs de guía responden 200 en
  producción; el build completo compila 305 páginas; el barrido de enlaces
  muertos sobre el `dist` da **cero** (las dos líneas que marca son plantillas
  de JavaScript, no enlaces); el render con Playwright confirma que **los ocho
  enlaces y las seis líneas sobreviven al montaje del JavaScript** de
  `/que-comer-patagonia/`, que era la trampa del pendiente 9b; y en producción,
  después del deploy, las seis líneas y las tres fichas pt están. **No se tocó
  ni un enlace a `/patagonia-experiencias#tour/`, ni el diseño, ni la app.**
  El sitemap sigue en **329 URLs**. IndexNow: Yandex 200/202, Bing 403 por
  trigésima tercera vez (pendiente 11).

- **24/12/2026** — **Las sueltas del noroeste de Chubut y el primer bloque
  gastronómico del catálogo estrenan preguntas frecuentes.** Sexto lote del
  pendiente 9: **10 fichas y 35 preguntas** escritas a mano, de 72 a **82
  fichas de 132** con bloque y con `FAQPage`. Las cuatro excursiones son
  `mini-ski-week-3-noches-de-alojamiento-base-doble-triple-cuadruple` (4),
  `piedra-parada-merakisur` (4), `rafting-en-corcovado` (4) y
  `navegacion-rio-grande-full-day` (4); las seis gastronómicas de Comodoro
  Rivadavia y Rada Tilly son `hilario` (3), `molle-verde` (4),
  `tunet-restaurante` (3), `cordano` (3), `puerto-cangrejo` (3) e
  `in-rada-tilly` (3). **La Piedra Parada de MerakiSur no comparte ni una
  pregunta con la de LIMITS**, que ya tenía FAQ: son el mismo lugar con dos
  recorridos distintos —140 km de ruta y ripio, 8 km de cañadón y los
  chinchillones en una, 240 metros de piedra y 4 km de ida en la otra—.
  **Cordano y Puerto Cangrejo tampoco**, aunque los dos vendan mariscos en
  Comodoro. **Ningún precio, seña ni porcentaje**: verificado con un chequeo
  automático antes de escribir el archivo (la ficha del rafting trae un precio
  escrito a mano en el cuerpo y no se copió). Verificado en producción con
  `curl`: **10 de 10**, 200 OK y con la cantidad de preguntas esperada.
  IndexNow avisó por `experiencias`: Yandex 202, Bing 403 (pendiente 11).

- **21/12/2026** — **El eje Puerto Madryn – Península Valdés – valle inferior
  del Chubut estrena preguntas frecuentes, y con él los combos de La Hoya.**
  Tercer lote del pendiente 9: **12 fichas y 48 preguntas** escritas a mano,
  de 33 a **45 fichas de 132** con bloque y con `FAQPage`. Las nueve del eje
  son `peninsula-valdes` (Forastero tour, 5 preguntas),
  `peninsula-valdes-sussanich-turismo` (4), `doradillo` (SUSSANICH, 5),
  `valle-inferior` (SUSSANICH, 6), `tour-valle-inferior-rio-chubut`
  (Forastero tour, 4), `finca-caballo-blanco` (4), `abelino-puerto-madryn`
  (3), `el-viejo-molino-de-dolavon` (4) y `la-queseria-pastas-artesanales`
  (4); las tres de La Hoya son
  `traslados-a-la-hoya-ida-y-vuelta-desde-esquel` (3),
  `combo-2-dias-de-nieve-con-traslado` (3) y
  `combo-2-dias-de-esqui-o-snowboard-con-traslado` (3). **Las dos fichas de
  Península Valdés y las dos del valle inferior no comparten ni una
  pregunta**: son el mismo paseo de dos prestadores y un bloque calcado sería
  contenido duplicado. **Ningún precio ni porcentaje**: los términos de
  Forastero tour dicen "seña del 20%" en las dos fichas y eso no se copió.
  Diff de un solo archivo (`src/data/faq-es.json`), reversible borrando las
  claves. Verificado con build de datos reales (305 páginas, 45 con bloque y
  45 con `FAQPage`), JSON-LD parseado en cuatro
  (`Organization, Product, BreadcrumbList, FAQPage`), render con Chromium a
  1280 y 390 px sobre seis fichas (un solo `h1`, cero desbordes, cero errores
  de consola, un solo enlace a la app de reservas por ficha) y las 12
  verificadas contra producción con `curl`.

- **20/12/2026** — **Las fichas de Ushuaia estrenan preguntas frecuentes: el
  destino queda al 100%.** Segundo lote del pendiente 9: **20 fichas y 78
  preguntas**, todas las de Ushuaia que quedaban sin FAQ, con lo que el
  destino pasa a tener el bloque en las 23 fichas que publica y van **33 de
  132** en todo el catálogo. Cubre los cuatro prestadores de Ushuaia: VÉRTICE
  EXPEDICIONES (`trekking-balcones-del-susana`,
  `trekking-laguna-esmeralda-vertice-expediciones`, `trekking-lagunas-gemelas`,
  `trekking-glaciar-ojo-del-albino`, `packrafting-rio-olivia`), All Patagonia
  (`navegacion-canal-beagle-lobos`, `navegacion-canal-beagle-en-yate`,
  `parque-nacional-tierra-del-fuego-con-tren`,
  `parque-nacional-tierra-del-fuego-all-patagonia`,
  `trekking-laguna-esmeralda-all-patagonia`, `lagos-escondido-y-fagnano`,
  `lagos-4x4-off-road`, `cabalgata-en-lago-escondido-1-hora`,
  `heliexperience-laguna-esmeralda`), Explore Tierra del Fuego
  (`parque-nacional-tierra-del-fuego-by-hike`,
  `parque-nacional-tierra-del-fuego-y-tren-del-fin-del-mundo-opcional`,
  `avistaje-de-pinguinos-en-barco-pequeno`,
  `puerto-almanza-ruta-de-la-centolla-y-avistaje-de-pinguinos-en-barco-pequeno`)
  y Noelia Ferrario (`lagos-off-road`, `sabores-del-beagle`). **Un solo
  archivo tocado** (`src/data/faq-es.json`): la capa de código ya estaba del
  19/12, así que no hubo diff de plantilla y el cambio es reversible borrando
  las claves. **Las cuatro reglas se respetaron**: respuestas sólo del cuerpo
  de cada ficha, clave en slug único, cero precios/señas/porcentajes —incluido
  el "100% del valor" del helicóptero, que se escribió "el valor abonado"— y
  ninguna ficha sin entrada muestra bloque. **Verificado**: build con datos
  reales (305 páginas, 33 con `FAQPage`), JSON-LD parseado en tres fichas
  (`Organization, Product, BreadcrumbList, FAQPage`), render en Chromium a
  1280 y 390 px sobre cuatro fichas (un solo `h1`, 3 y 4 `<details>` donde
  corresponde, `scrollWidth` = `innerWidth`, cero errores de consola, **un
  solo enlace a la app de reservas por ficha, igual que antes**), y las 20
  comprobadas una por una contra producción con `curl` después del deploy.

- **18/12/2026** — **El calendario de fauna empieza a enlazar la revista: 42
  enlaces nuevos a 19 guías.** `/calendario-fauna/` publica **33 fichas de
  especie** y no enlazaba **ninguna** guía: sólo mandaba al checkout
  (`#tour/`) y a `/experiencias/`. **26 de las 33 fichas** llevan ahora una
  línea `Para leer:` con la guía o guías **del lugar que la propia ficha
  nombra en "Dónde"**, con el mismo marcado de la línea `Excursiones:` que la
  página ya usaba: cero CSS nuevo, cero diseño nuevo y **ningún enlace
  existente tocado** (los 44 a `#tour/` y los 17 a `/experiencias/` siguen
  intactos, contados contra producción antes y después). Las 19 guías de
  destino: El Doradillo, Puerto Pirámides, Península Valdés, Punta Tombo,
  Cabo Dos Bahías, Isla Martillo, Punta Loma, las toninas de Playa Unión,
  Puerto Madryn, Piedra Parada, Los Alerces, Cueva de las Manos, canal
  Beagle, la laguna Chiquichano, el dique Ameghino, Isla de los Lobos e Isla
  de los Pájaros, PN Tierra del Fuego, Laguna Esmeralda y PN Perito Moreno.
  **Las 7 fichas sin enlace son a propósito:** pingüino de penacho, loro
  barranquero, ciervo colorado, cauquenes, vizcacha, zorro y piche, o porque
  el lugar que nombran no tiene guía (Isla Pingüino, El Cóndor, La Pampa) o
  porque dicen "toda la estepa" y cualquier enlace sería de relleno.
  **Durabilidad:** los enlaces van en un campo `guias` del array `FAUNA` y
  `htmlFichas()` —el generador que usa el admin para rearmar las fichas
  indexables— emite la misma línea, así que no se pierden si el calendario se
  regenera. **Verificación:** las 19 URLs con `curl` contra producción,
  **200 las 19**; la página renderizada con Chromium a 1280 y 390 px, **los
  42 enlaces sobreviven al montaje del JavaScript**, un solo `h1`, sin
  desborde horizontal y sin errores de consola.

- **17/12/2026** — **`/que-hacer-patagonia/` empieza a enlazar la revista, y
  de 16 guías huérfanas quedan 1.** El índice nacional de 85 actividades
  —una de las páginas más fuertes del sitio, con `@graph` de cinco nodos y un
  `ItemList` de 85 `TouristAttraction`— **no enlazaba ni una sola de las 59
  guías de la revista**. Se le sumó a **33 de los 85 bloques** una línea
  `Para leer:` con la guía o guías que hablan de lo que ese bloque ya nombra,
  con el **mismo marcado de la línea `Excursiones:`** que la página ya usaba:
  cero CSS nuevo, cero diseño nuevo, ningún enlace existente tocado y la
  línea siempre al final del `<article>`. **53 enlaces nuevos a 46 guías
  distintas.** **De las 16 que no recibían ningún enlace interno en todo el
  sitio, 15 dejaron de serlo:** Cabo Dos Bahías (bloque "Visita a
  pingüineras", que la nombra), el bosque petrificado de Sarmiento y
  Jaramillo ("Bosques petrificados", que nombra los dos), Cerro Catedral
  ("Esquí alpino"), Circuito Chico, Colonia Suiza y Cerro Otto ("Circuito
  Chico"), los Siete Lagos ("Camino de los Siete Lagos"), Isla Victoria y el
  bosque de arrayanes ("Navegación lacustre", cuyo texto dice literalmente
  que sólo se llega navegando), Lago Puelo ("Parques nacionales"), la pesca
  con mosca del río Senguer ("Pesca con mosca"), y Comodoro Rivadavia, Rocas
  Coloradas y Punta Marqués ("Ruta Azul y costa chubutense") más Rada Tilly
  ("Playas y balnearios patagónicos"). **Verificación:** las 53 URLs con
  `curl` contra producción, **200 las 53**; la página renderizada con
  Chromium a 1280 y 390 px, **los 53 enlaces sobreviven al JavaScript** (el
  chequeo del pendiente 9b), un solo `h1`, sin desborde horizontal y sin
  errores de consola. IndexNow: Yandex 202, Bing 403 por vigésima tercera vez.
  **Ojo con un detalle del método:** 52 de los 53 enlaces cuelgan de un lugar
  que el texto del bloque ya nombra; el único que no es **Cerro Otto**, que
  va en el bloque "Circuito Chico" por ser de Bariloche y no por estar en el
  circuito. Si alguna vez se audita el enlazado, ése es el que hay que mirar.

- **12/12/2026** — **Las 59 guías de la revista pasan a tener title y meta
  description escritos a mano, y se cierra el cruce que pedía la corrida
  anterior.** Capa nueva `src/data/meta-guias.json` (59 entradas, una por
  guía) más 15 líneas en `src/pages/guias/[slug].astro` y tres controles
  nuevos en `barrido-mantenimiento.mjs`. **Qué estaba mal, medido antes de
  tocar:** 58 de los 59 títulos pasaban los 60 caracteres que Google muestra
  (máximo 130, promedio 87 con la marca), **33 descriptions terminaban en
  "…"** porque salían recortadas del cuerpo y **25 arrancaban en minúscula o
  con un signo**, o sea en mitad de una oración —la de Lago Puelo abría con
  "¿El motivo de su emancipación? Proteger un ecosistema…"—. **Después:**
  títulos de 47 a 72 caracteres con la marca, palabra clave y lugar adelante;
  descriptions de 132 a 153 escritas desde el cuerpo real de cada guía, con
  el dato concreto que tiene cada una (los 26 km de Cerro Castor, las 30
  pistas de La Hoya, los 240 metros de Piedra Parada, los 2.500 metros de
  Punta Marqués, septiembre a abril en Punta Tombo); cero títulos y cero
  descriptions repetidos. **El `h1`, el cuerpo y el diseño no se tocaron.**
  Verificado con build real contra Firestore y **después del deploy leyendo
  las 59 URLs de producción una por una: las 59 publican exactamente el title
  y la description escritos, y las 59 siguen teniendo su `h1`.** Sitemap sin
  cambios (329 URLs, no se agregó ninguna página). IndexNow para las 59:
  Yandex 200, Bing 403 por decimoctava vez (pendiente 11).

- **12/12/2026** — **Cruce de las 60 guías de la revista contra `/pt-br/` y
  contra las informativas en español. Del lado del portugués no hay nada que
  declarar: ya está todo emparejado.** Las **11 páginas informativas de
  `/pt-br/`** (home, fauna, gastronomía, las cinco de destino, la Patagonia
  general, el roteiro y Puerto Pirámides) **declaran las 11 su par en
  español, y las 11 son recíprocas leídas desde los dos lados en producción**:
  seis apuntan a páginas de `public/` (`/calendario-fauna/`,
  `/que-comer-patagonia/`, `/que-hacer-patagonia/`, `/esquel-trevelin`,
  `/puerto-madryn`, `/valle-del-chubut`), tres a páginas Astro
  (`/que-hacer-en-el-calafate/`, `/que-hacer-en-ushuaia/`,
  `/itinerario-patagonia/`), una a la home y una a la guía de la revista de
  Pirámides, que es el par declarado el 11/12. **`pares-pt-guias.js` queda con
  una sola entrada a propósito: no hay ninguna otra guía de la revista cuyo
  tema responda una página pt existente.** Lo que sí salió del cruce fueron
  dos hallazgos del lado español, los dos anotados como pendientes 11c y 11d:
  **27 de las 59 guías reciben un único enlace interno** (el del listado) y
  **hay dos solapamientos en español** (Puerto Madryn y Península Valdés,
  informativa contra guía). Y **dos esculturas que parecían una guía
  duplicada no lo son**: el dragón de Esquel y el de Trevelin son obras
  distintas del mismo artista, igual que el Patagotitan del acceso norte de
  Trelew y el Tyrannotitan de la Laguna Chiquichano. Las cuatro guías quedan,
  con títulos que ahora las distinguen.

- **11/12/2026** — **Puerto Pirámides pasa a existir en portugués, y la guía
  de la revista pasa a ser su par en español.** Un commit, una página nueva
  (`/pt-br/avistagem-de-baleias-puerto-piramides/`) y seis archivos tocados.
  La página abre la capa de sub-destino de `/pt-br/`: **seis bloques** (la
  navegación, el circuito de la península desde el pueblo, Punta Pirámide y
  los lobos, buceo/snorkel/kayak, qué es el pueblo fuera del barco y El
  Doradillo sin embarcar), **la temporada mes a mes** en cuatro tarjetas,
  **cómo chegar** desde Brasil y **ocho preguntas frecuentes** con las
  consultas reales del brasileño ("onde sai a navegação", "quanto tempo dura",
  "melhor mês", "Pirámides ou Puerto Madryn", "precisa pagar entrada", "pode
  ser cancelada", "precisa falar espanhol"). Datos estructurados:
  `TouristAttraction` + `FAQPage` + `BreadcrumbList`, los tres parsean.
  **Enlaza 5 fichas pt** y recibe enlace del pie en portugués —o sea todas
  las páginas pt—, de la tarjeta nueva de `/pt-br/` y del cuerpo de
  `/pt-br/o-que-fazer-em-puerto-madryn/`. **La página en español que iba con
  ella se descartó a propósito** (ver pendiente 5): ya existía la guía de la
  revista, y publicar la segunda era duplicar. Mecanismo nuevo para eso:
  `src/data/pares-pt-guias.js`, que le deja declarar a una guía de la revista
  su par en portugués; la guía de Pirámides es la primera de las 60 que emite
  `hreflang`. **Verificado en producción:** las dos URLs responden 200, el
  `hreflang` es recíproco leído desde las dos, los **20 enlaces internos de
  la portuguesa responden 200**, render a 1280 y 390 px con **un solo `h1`,
  6 `h2`, 10 `h3`, las siete anclas resueltas, cero errores de consola y cero
  desborde horizontal**, y el sitemap pasó de 328 a **329 URLs**. IndexNow:
  **Yandex 200 OK, Bing 403 por decimoséptima vez** (pendiente 11).

- **10/12/2026** — **El roteiro portugués dejó de ser la única informativa sin
  par: se publicó `/itinerario-patagonia/`.** Un commit, una página nueva y
  tres archivos tocados. La página abre **cinco itinerarios día por día** —4
  días de fin de semana largo en la costa de Chubut, 7 en la costa, 7 en la
  cordillera, 10 con las dos y 15 en el clásico Madryn / Perito Moreno / El
  Chaltén / Ushuaia—, con **26 bloques de día** desarrollados uno por uno, los
  seis errores de planificación, el bloque de **auto / micro / avión** con los
  kilómetros reales desde Buenos Aires, la **variante de vacaciones de
  invierno** y **8 preguntas frecuentes** con las consultas largas del
  argentino ("cuántos días hacen falta", "qué itinerario para un finde largo",
  "se puede hacer la Patagonia en auto desde Buenos Aires", "qué itinerario
  sirve para las vacaciones de invierno"). Datos estructurados: `Article` +
  `FAQPage` + `BreadcrumbList` de tres niveles. **Enlaza 54 fichas en
  español**, todas por slug publicado, así que una ficha despublicada en el
  admin desaparece del enlace y no deja un 404 adentro. **`hreflang` es-AR /
  pt-BR / x-default recíproco** con `/pt-br/roteiro-patagonia-argentina/`,
  verificado en los dos lados en producción. Enlazada desde el **pie en
  español de `BaseLayout`** (todas las páginas Astro en español: fichas,
  listado, revista y guías de destino) y desde un **bloque estático nuevo en
  `/que-hacer-patagonia/`**. Verificado en producción: **200**, los **78
  enlaces internos de la página responden 200**, un solo `h1`, 10 `h2`, 35
  `h3`, las cinco anclas del índice resuelven, cero errores de consola y cero
  desborde horizontal a 390 px. El sitemap pasó de **327 a 328 URLs**.
  IndexNow: Yandex 202 y 200 OK en las tres URLs, **Bing 403 por
  decimosexta vez** (pendiente 11).

- **04/12/2026** — **`/pt-br/` estrenó su primera página de tema: el roteiro
  día por día.** Un commit, una página nueva y tres archivos tocados para
  enlazarla. `/pt-br/roteiro-patagonia-argentina/` abre **cuatro roteiros
  completos** —7 días en la costa de Chubut, 7 en la cordillera, 10 con las
  dos y 15 en el clásico Madryn / Perito Moreno / El Chaltén / Ushuaia—, con
  **29 días desarrollados uno por uno**, los seis errores de planificación que
  arruinan un viaje, los vuelos y las distancias que importan, y **8 FAQ** con
  las preguntas largas del brasileño ("quantos dias", "qual o melhor roteiro
  de 7 dias", "dá para ver o Perito Moreno e as baleias na mesma viagem",
  "vale a pena incluir Bariloche"). Datos estructurados: `Article` + `FAQPage`
  + `BreadcrumbList` de tres niveles. **Enlaza 47 fichas pt**, todas sacadas
  de las traducciones reales (`obtenerExperienciasPt`), así que una ficha sin
  página en portugués no se enlaza y la que se traduzca mañana aparece sola.
  **Enlazada desde cuatro lados:** la portada de `/pt-br/` con tarjeta propia,
  el pie de las 105 páginas en portugués, y dos veces desde la página de país.
  **Sin par en español a propósito** (ver pendiente 11b). Verificado en
  producción: 200, un solo `h1`, los 47 enlaces a fichas responden 200, cero
  errores de consola, cero desborde horizontal a 390 px y el sitemap pasó de
  326 a **327 URLs**.

- **01/12/2026** — **La guía de Esquel–Trevelin pasó de 33 MB a 3,8 MB de
  imágenes, y el método de compresión quedó en un script.** Un commit. Las 25
  fotos de `public/guias-de-viaje/esquel-trevelin/imagenes/` —varias
  fotografías guardadas como **PNG de 2 MB**— se sirven ahora en WebP calidad
  80, redimensionadas al ancho real de display: **33,07 MB → 3,83 MB (−88%)**,
  y la página entera medida en producción pesa **3,96 MB** contra los ~33,5 MB
  de antes. La guía las cargaba todas en cada visita porque las pide como
  `background-image` en estilos en línea, donde no existe el lazy loading. El
  caso extremo son las cuatro miniaturas del índice de estaciones, que se
  muestran a 100 px y pesaban de 1,7 a 2 MB: quedaron en 8–24 KB.
  **`scripts/optimizar-imagenes.mjs`** hace el trabajo (dry run por defecto,
  `--cap <regex>=<ancho>`, no toca el HTML, no borra los originales), el
  `og:image` y el `image` del JSON-LD se mudaron a un **JPEG de 47 KB** (antes
  un PNG de 1,17 MB, demasiado pesado para que WhatsApp lo previsualizara) y
  **se precarga la portada**, que es el LCP de la página. **Verificado**:
  render con Chromium a 1280 y 390 px antes y después —mismos 74 enlaces,
  mismo `h1`, misma altura de página, cero recursos en 404— y comparación de
  píxeles con diferencia media de **0,5 sobre 255**; en producción, las WebP
  sirven 200 con `image/webp` y la página renderiza 25 imágenes y ningún 404.
  Los originales quedan versionados por si hay que volver atrás.

- **30/11/2026** — **El CDN de Tailwind salió de las cuatro páginas que le
  quedaban, y con eso el pendiente 10 cierra su tramo de rendimiento de
  `public/`.** Un commit. `/aike`, `/billetera-turista`, `/manual-prestador` y
  `/guias` cargaban `https://cdn.tailwindcss.com`: ~400 KB de JavaScript que
  compilan las clases **en el navegador en cada visita**, bloqueando el
  pintado. Ahora cada una carga su hoja compilada —18, 25, 17 y 12 KB sin
  minificar, con sólo las clases que usa— y no ejecuta nada. **De las cuatro,
  la única del sitemap era `/aike`**; las otras tres valen por el usuario. Con
  esto el CDN queda **sólo en zona prohibida**: el checkout
  (`public/patagonia-experiencias.html`, verificado que lo sigue trayendo), las
  tres páginas de pago, y la copia vieja `_v11` que responde 301. El tema de
  cada página (fuentes y colores de marca) se mudó del `<head>` a
  `scripts/tailwind/tema-<pagina>.cjs` **sin cambiarle un valor**; `/aike` no
  tenía tema propio y usa el de Tailwind por defecto, igual que con el CDN.
  **Se hizo además el `Cache-Control` de `/assets/css/*`** en
  `public/_headers` (una hora con `must-revalidate`, no más, porque los
  archivos no llevan hash en el nombre), **y se escribió
  `scripts/tailwind/README.md`**, que el `<head>` de las nueve páginas venía
  citando desde el 29/11 y que no existía. **Dos errores del método aparecieron
  en la verificación, los dos del propio comentario que el reemplazo deja en el
  `<head>`:** decía `tailwind.config` y el recorte por llaves lo agarraba como
  si fuera el objeto, así que `/aike` dejaba de compilar (el script ahora saca
  los comentarios antes de buscarlo); y nombraba la clase `text-lg`, que el
  escáner de Tailwind lee **de adentro del comentario** y metía en hojas que no
  la usan. Las nueve páginas quedaron reescritas sin nombrar clases y **las
  cinco hojas del 29/11 recompilan byte a byte iguales a lo que estaba en
  `main`**. **Verificación:** Chromium a 1280 y 390 px antes y después — las
  cuatro páginas dan exactamente el mismo alto (`/aike` 900/911,
  `/billetera-turista` 900/844, `/manual-prestador` 5224/7754, `/guias`
  1812/1638), el mismo conteo de enlaces y el mismo `h1`, **y tres de las
  cuatro dan cero píxeles de diferencia**; `/guias` difiere sólo en el halo
  animado del botón de compra y en el reloj de la oferta, comprobado corriendo
  dos renders del mismo build, que difieren en la misma banda.

- **29/11/2026** — **Cinco páginas dejaron de cargar los 451 KB del CDN de
  Tailwind, y los títulos escriben bien los nombres propios aunque no vengan
  gritados.** Dos commits. **(1) Core Web Vitals (pendiente 10).** La home,
  `/prestadores`, `/ecosistema`, `/privacidad` y `/terminos` cargaban
  `https://cdn.tailwindcss.com`, que son **451 KB de JavaScript que compilan
  las clases en el navegador en cada visita**, bloqueando el pintado y
  castigando LCP y CLS. Ahora cada una carga su hoja compilada, con sólo las
  clases que usa: 4,2 KB la home, 5,7 `/prestadores`, 4,3 `/ecosistema` y 2,1
  cada página legal, comprimidas, **y sin ejecutar nada**. El checkout
  (`public/patagonia-experiencias.html`) y las tres páginas de pago **no se
  tocaron**: son zona prohibida. El método quedó en
  `scripts/compilar-tailwind.mjs` y los temas de cada página en
  `scripts/tailwind/tema-<pagina>.cjs`, que es a donde se mudó el objeto
  `tailwind.config` sin cambiarle un valor. **Verificado renderizando las
  cinco con Chromium a 1280 y 390 px antes y después:** `/privacidad` y
  `/terminos` son **idénticas píxel a píxel**; en la home, `/prestadores` y
  `/ecosistema` la única diferencia es la foto que rota y el ruido de
  antialiasing de los degradados (delta máximo de 1 a 9 sobre 255, con las
  alturas de página coincidiendo exactamente). El chequeo de clases del DOM
  sin regla CSS da cero en las cinco. **(2) Títulos (pendiente 15).**
  `tituloLegible()` pasa ahora todos los títulos por `conNombresPropios()`,
  no sólo los tramos gritados: `Peninsula Valdes` → `Península Valdés`,
  `Complejo Hidroelectrico Futaleufu` → `Complejo Hidroeléctrico Futaleufú`, y
  dos `Half day`/`Full day` capitalizados. 4 de 132, cero URLs movidas.
  **(3) El barrido de mantenimiento suma dos cruces**, los que pedía la
  corrida del 28/11: títulos a los que la tabla `ACENTOS` les cambiaría algo
  sin exigir grito, y `proveedorNombre` sucios. Verificado en producción
  después de los dos deploys: las cinco páginas sirven su `.css` con 200 y
  `text/css`, ninguna trae ya el `<script>` del CDN, el checkout sí lo trae
  (como tiene que ser), las alturas renderizadas en producción coinciden
  exactamente con las de antes del cambio, y los cuatro títulos nuevos se
  publican con sus tildes en el `<title>` y en el `h1`.

- **28/11/2026** — **El Calafate dejó de tener una sola ficha, y el Perito
  Moreno clásico quedó publicado en las dos lenguas.** Un commit. El barrido
  de mantenimiento encontró **cuatro fichas nuevas de All patagonia**, y una
  de ellas es la más valiosa que entró al catálogo en meses: *Glaciar Perito
  Moreno con Safari Nautico*, en **El Calafate, Santa Cruz**. Hasta hoy Santa
  Cruz tenía una sola ficha publicada (`tour-alternativo-al-glaciar-moreno`) y
  las dos guías de El Calafate —la de español del 16/11 y la pt de la misma
  fecha— lo decían con todas las letras en su bloque de honestidad de
  catálogo: "vendemos un solo paseo del parque". **(1) Las cuatro
  descriptions escritas a mano**, de 142 a 144 caracteres:
  `glaciar-perito-moreno-con-safari-nautico`,
  `parque-nacional-tierra-del-fuego-con-tren`,
  `navegacion-canal-beagle-en-yate` y
  `trekking-laguna-esmeralda-all-patagonia`. **(2) El título del Perito Moreno
  escrito a mano en `titulos-es.json`**: el admin lo cargó como "Safari
  Nautico", sin tilde, y el respaldo algorítmico **no lo arregla** porque el
  título no viene gritado y `TRAMO_GRITADO` pide dos mayúsculas seguidas —
  "Safari Nautico" no es un tramo gritado—. "Safari náutico" es la palabra con
  la que se busca, así que va escrito. **(3) La ficha del Perito Moreno
  traducida al portugués a mano**, con cuerpo completo, meta description de
  141 caracteres, `altImagem` y tres FAQ, publicada en
  `/pt-br/experiencias/glaciar-perito-moreno-passarelas-safari-nautico-el-calafate/`
  con `hreflang` recíproco verificado. Es la traducción de más valor que había
  en todo el catálogo: "Perito Moreno" es la búsqueda más grande del brasileño
  en la Patagonia argentina y la guía pt de El Calafate tenía **una sola**
  ficha a la que derivar el clic. **(4) Las dos guías de El Calafate suman la
  ficha nueva** en el bloque del glaciar (junto con la del tour alternativo, que
  no se pisan: una va por la Ruta 11 con 2.30 h libres en pasarelas, la otra por
  el camino viejo de ripio con la senda a la playa de icebergs) y en el bloque de
  navegaciones, porque **el safari náutico ahora sí es nuestro**, como opcional.
  Se corrigieron los tres textos de las dos páginas que decían que vendemos un
  solo paseo. Las dos guías pasan de 2 a 4 enlaces a ficha.
  **(5) Y un arreglo de datos sucios del admin que se estaba publicando en los
  datos estructurados:** dos prestadores tienen el nombre cargado **con un
  espacio al final** —"All patagonia " (11 fichas) y "VERTICE EXPEDICIONES "
  (5)— y ese espacio viajaba al `seller.name` del `Offer` y al chip visible de
  **16 fichas**. La bitácora daba por hecho que "el espacio ya lo recorta el
  código", y era verdad sólo del `<title>`, por `prestadorEnTitulo`. Ahora
  `prestadorLegible()` de `src/lib/titulos.js` lo recorta en los cuatro lugares
  donde el nombre se publica (título, `og:title`, `seller.name` y el chip) y de
  paso arregla la grafía de las marcas que el admin cargó en minúscula:
  **"All patagonia" → "All Patagonia"** (lo que cierra la mitad (a) del bullet
  de "Para Marcelo" del 25/11, que decía que eso sólo se arreglaba en el admin)
  y "Forastero tour" → "Forastero Tour" (6 fichas). **No mueve ningún slug:** la
  URL de una ficha hermana se arma con `slugificar(proveedor)` dentro de
  `conSlugsUnicos`, que baja a minúsculas y saca los espacios, así que las tres
  grafías dan el mismo slug. `/aike/catalogo.json` sigue publicando el nombre
  crudo, a propósito, para no tocar nada que lea por nombre de prestador.
  **Verificado antes de pushear:** el sitemap del build pasa de **321 a 326
  URLs**, las cinco nuevas son las cuatro fichas más la página pt, y el cruce
  contra el sitemap servido da **cero URLs publicadas que desaparezcan**. Cero
  enlaces internos rotos nuevos (el único aviso del barrido es el
  `/assets/logos/NOMBRE.png` de siempre, que está dentro de un comentario).

- **27/11/2026** — **Las cinco guías del valle ya le dicen a Google que son un
  destino, y cinco páginas indexadas dejaron de publicar una imagen social que
  no existía.** Un commit. **(1) `TouristDestination` en las cinco páginas de
  localidad del valle del Chubut** (Trelew, Gaiman, Dolavon, 28 de Julio y
  Rawson), que desde el 19/11 declaraban `Article` + `BreadcrumbList` pero no
  decían *qué lugar* son. Cada nodo lleva `geo` con las coordenadas de la
  localidad (Trelew −43,2489/−65,3051; Gaiman −43,2903/−65,4933; Dolavon
  −43,3083/−65,7119; 28 de Julio −43,3667/−65,8000 —verificadas contra
  Wikipedia, que es la única de las cinco que no estaba a mano—; Rawson
  −43,3002/−65,1023), `containedInPlace` en Chubut, `touristType` con los
  perfiles de viajero de cada pueblo y `includesAttraction` **escrito desde lo
  que la página realmente describe**, no desde una lista genérica: el MEF y el
  Patagotitan en Trelew, las casas de té y Bryn Gwyn en Gaiman, las norias y el
  molino de 1927 en Dolavon, el campo de tulipanes y el trigo de las medallas
  de oro en 28 de Julio, las toninas y Playa Unión en Rawson. El `Article` de
  cada página queda enlazado al destino con `about`, así que el grafo es uno
  solo y no dos bloques sueltos. **(2) Barrido de `og:image` sobre todo el
  sitio, que encontró cinco páginas del sitemap publicando una imagen social
  que las redes no pueden resolver:** `/que-hacer-patagonia/` y
  `/calendario-fauna/` apuntaban a `/og-default.jpg`, que **nunca existió**
  (404 verificado); `/puerto-madryn` a `/og-puerto-madryn.jpg` (404);
  `/esquel-trevelin` a `/og-esquel-trevelin.jpg` (404); y `/valle-del-chubut`
  tenía la ruta **relativa** (`img/destinos/...`), que Facebook y WhatsApp
  descartan porque Open Graph pide URL absoluta. Las cuatro primeras pasan a
  `/og-image.jpg` salvo Esquel–Trevelin, que tenía su propia portada en el repo
  (`/img/destinos/esquel-trevelin/esquel-trevelin-og.jpg`), y la del valle pasó
  a absoluta sobre el archivo que ya tenía. Las cinco imágenes sirven 200 en
  producción. **Ojo con el método, que vale para la próxima:** el cruce útil no
  es mirar página por página sino sacar todos los valores de `og:image` del
  repo con un `grep -rhoP` y pasarle `curl` a cada uno — en dos minutos
  aparecieron cinco páginas que llevaban meses compartiéndose sin foto.
  **(3) Mantenimiento del pendiente 13:** dos fichas nuevas de **All patagonia**
  en Ushuaia (`navegacion-canal-beagle-pinguinera`, 5 h en catamarán hasta la
  isla Martillo, y `navegacion-canal-beagle-lobos`, la corta de 2.30 h) con su
  meta description en español escrita a mano, 151 y 154 caracteres.

- **25/11/2026** — **Las cinco fichas nuevas de Ushuaia, y una URL indexada
  que estuvo a un deploy de cambiar de prestador.** Un commit. **(1)** El
  barrido de mantenimiento encontró 126 fichas publicables contra 121 meta
  descriptions: el admin había cargado cinco fichas de **All patagonia**,
  prestador nuevo en Ushuaia. Las cinco descriptions quedaron escritas a mano
  (150–159 caracteres, con el dato que diferencia a cada una: los 15 km fuera
  de ruta de los Lagos 4x4, los 15 minutos de sobrevuelo del helicóptero, la
  cascada Velo de Novia de los Lagos Escondido y Fagnano). **(2)** Una de las
  cinco se llama "Parque Nacional Tierra del Fuego", el mismo título exacto
  que la de Noelia Ferrario, y **se iba a quedar con
  `/experiencias/parque-nacional-tierra-del-fuego/`**, que está indexada desde
  antes y tiene además su página en portugués: el criterio de
  `conSlugsUnicos` ("gana la última del grupo") ordena por ID de documento de
  Firestore, no por fecha de publicación. Se agregó
  **`src/data/slugs-fijos.js`**, que ancla un slug ya publicado a su `tourId`;
  la ficha nueva pasó a `/experiencias/parque-nacional-tierra-del-fuego-all-patagonia/`
  y la vieja no se movió (verificado en producción: la URL sigue sirviendo el
  tour de Noelia Ferrario). **(3)** El chequeo quedó en
  `scripts/barrido-mantenimiento.mjs` como sexto cruce —sitemap servido contra
  slugs calculados—, así que esto no vuelve a pasar sin aviso. **(4)** Dos
  limpiezas de título: `prestadorEnTitulo` se recorta (el admin tenía
  "All patagonia " con espacio al final, que quedaba pegado al `<title>`) y
  `lugarLegible()` unifica los separadores del campo `destino` —las cinco
  fichas traían el mismo lugar escrito de cuatro maneras— y escribe bien los
  topónimos de la tabla `PROPIOS` aunque no vengan gritados, lo que arregló de
  paso "Peninsula Valdes, Chubut" y "Cholila, chubut". **(5)** El título
  gritado `HELIEXPERIENCE LAGUNA ESMERALDA` quedó escrito a mano como
  "HeliExperience: sobrevuelo en helicóptero a la Laguna Esmeralda". **(6)**
  Las cinco fichas quedaron enlazadas desde `/que-hacer-en-ushuaia/`, que pasó
  de 14 a **18 enlaces a ficha**, con dos frases nuevas en los bloques de las
  sendas y de los lagos para que el enlace tenga contexto y no cuelgue solo.
  Sitemap: 311 → **316 URLs**. No se tocó precio, seña, checkout ni Make.

- **24/11/2026** — **Cerrado el pendiente 3c: las seis páginas que quedaban
  ya enlazan fichas, y son 38 enlaces internos nuevos.** Tres commits.
  **(1) `/guias-de-viaje/peninsula-valdes/`**: tenía 13 enlaces a la app y
  cero a ficha. Se le sumó, justo después del bloque de reservas, la sección
  "Las 11 experiencias de Valdés y el Valle con prestador habilitado",
  agrupada por zona de salida —Península Valdés y Pirámides (3), Puerto
  Madryn y su costa (3), Punta Tombo (2) y las tres mesas de la zona—, con
  prestador, destino y duración de cada una, más su entrada en el índice
  lateral. **(2) El micrositio del valle del Chubut**, las cinco páginas que
  faltaban: la portada estrenó "Las experiencias del valle con prestador
  habilitado" (6 fichas: los dos tours del valle inferior, Punta Tombo desde
  Trelew y las tres mesas) y las cuatro de localidad sumaron sus fichas en la
  sección de excursiones que ya tenían —Gaiman 3, Dolavon 3, 28 de Julio 3 y
  Rawson 3—; a Dolavon, que no tenía sección gastronómica, se le agregó una
  con sus dos mesas (El Viejo Molino y La Quesería, las únicas del catálogo
  en el pueblo) y su entrada en el índice, y Rawson sumó Cantina Marcelino a
  la suya. **(3) `/que-comer-patagonia/`**: la guía gastronómica tenía un
  solo enlace de excursión y ninguno a ficha, aunque lista 34 platos y
  productos. Se le sumó "Las 21 mesas con ficha y reserva online", agrupadas
  en Trelew y el valle (13), Puerto Madryn (2) y Comodoro Rivadavia con Rada
  Tilly (6), con dirección y tipo de servicio. **Cero enlaces existentes
  tocados en las seis páginas** y cero toques a `public/patagonia-experiencias.html`.
  El mapeo salió otra vez del cruce `urlReserva`/`urlFicha` de
  `/aike/catalogo.json`, y volvió a hacer falta: en la guía de Valdés
  `#tour/peninsula-valdes` —el ancla más repetida de la página— es la ficha
  de SUSSANICH (`/experiencias/peninsula-valdes-sussanich-turismo/`), no
  `/experiencias/peninsula-valdes/`, que es de Forastero tour; las dos están
  en el bloque, cada una con su texto. Verificado antes de pushear: las 38
  fichas sirven 200, el build compila y las seis páginas renderizadas con
  Playwright a 1280 y 390 px conservan los enlaces nuevos y los viejos.
  Verificado después del deploy: producción sirve 11, 6, 3, 5, 4, 3 y 21
  enlaces a ficha. **Ojo con el estilo:** la guía de Valdés y el micrositio
  del valle tienen CSS propio (nada de Tailwind) y `/que-comer-patagonia/`
  lleva un build recortado embebido, así que los tres bloques se escribieron
  con clases propias y acotadas, reusando las variables de color de cada
  página.

- **23/11/2026** — **"Qué hacer en la Patagonia" estrenó bloque de excursiones
  y pasó de 0 a 19 enlaces internos a fichas.** Segunda página del pendiente
  3c y la más grande que quedaba: `/que-hacer-patagonia/` es el índice de 85
  actividades en 93 destinos —de las páginas con más texto del sitio— y sus
  39 enlaces a excursión iban todos a `/patagonia-experiencias#tour/<slug>`,
  o sea a un ancla de la app de reservas, que para Google no es una URL
  distinta: **cero autoridad interna hacia `/experiencias/`**. Se le sumó una
  sección nueva, "Las 19 excursiones con prestador habilitado", después del
  índice por provincia y antes del bloque de prestadores: las 19 excursiones
  agrupadas por zona de salida (Madryn–Valdés 6, Trelew y el valle 4, Esquel
  y la cordillera 5, Ushuaia 4), cada una con enlace a su ficha, prestador,
  destino, duración y **las actividades de este índice que cubre** —que es el
  equivalente a las especies del calendario y lo que hace que el enlace tenga
  contexto—. También un botón "LAS 19 EXCURSIONES" junto al de "VER EL ÍNDICE
  COMPLETO", y un enlace al listado `/experiencias/` al pie del bloque.
  **No se tocó ninguno de los 39 enlaces a la app** (mismo criterio que el
  22/11: en esta página son el único camino a la oferta) ni
  `public/patagonia-experiencias.html`, que es zona prohibida.
  El mapeo salió del cruce `urlReserva`/`urlFicha` de `/aike/catalogo.json`,
  como quedó anotado ayer, y volvió a hacer falta: **5 de los 19 slugs no
  coinciden con la URL de la ficha** —`peninsula-valdes` es de SUSSANICH
  (`/experiencias/peninsula-valdes-sussanich-turismo/`), `piedra-parada`,
  `panoramicas-de-esquel` y `parque-nacional-los-alerces-full-day` llevan
  sufijo `-merakisur`, y `trekking-laguna-esmeralda` es el de VERTICE, no el
  de Noelia Ferrario—. Verificado antes de pushear: los 19 destinos sirven
  200, el build compila, los 19 enlaces sobreviven al JavaScript a 1280 y a
  390 px, los 39 enlaces a la app siguen renderizando, cero errores de
  consola y cero desborde horizontal. Verificado después del deploy: la
  página en producción sirve los 19 enlaces y la sección `#excursiones`.

- **22/11/2026** — **El calendario de fauna estrenó bloque de excursiones y
  pasó de 0 a 17 enlaces internos a fichas.** Es la primera página del
  pendiente 3c, y la más grande: `/calendario-fauna/` tenía 44 enlaces
  `#tour/<slug>` —anclas de la app de reservas, que para Google no son URLs
  distintas— y **ni un solo enlace a las fichas de `/experiencias/`**. Se le
  sumó una sección nueva, "Las 17 excursiones de fauna del calendario",
  después de las 33 fichas de especie y antes del bloque de prestadores:
  las 17 excursiones agrupadas por zona (Madryn–Valdés, Trelew y el valle,
  Esquel y la cordillera, Ushuaia), cada una con enlace a su ficha, prestador,
  destino, duración y la lista de especies de este calendario que cubre. Se
  le sumó también un botón "LAS 17 EXCURSIONES" junto al de "VER LAS FICHAS
  COMPLETAS". **No se tocó ninguno de los 44 enlaces a la app**: son el único
  camino a la oferta que tiene la página, así que el bloque suma y no
  reemplaza (la alternativa que estaba anotada para preguntarle a Marcelo).
  Verificado: los 17 destinos sirven 200, los 17 enlaces sobreviven al
  JavaScript al renderizar, cero errores de consola, cero desborde horizontal
  a 390 px y las clases del bloque existen en el Tailwind compilado de la
  página (el primer intento usó `sm:grid-cols-2`, que **no está** en ese CSS
  y colapsaba el grid: esa página no tiene Tailwind por CDN, tiene un build
  recortado, así que hay que usar sólo clases ya presentes en el archivo).

- **22/11/2026** — **Encontrado y documentado: el mapeo `#tour/<slug>` →
  ficha no es el slug pelado, y el reemplazo mecánico del pendiente 3c
  mandaba 5 de 17 enlaces a la ficha del prestador equivocado.** El ancla de
  la app usa `slugReserva` (título slugificado, con sufijo `-2` cuando dos
  prestadores cargaron el mismo título) y la URL de Astro lleva sufijo de
  prestador desde el 02/11. `#tour/peninsula-valdes` —el slug más enlazado
  del sitio, 12 veces sólo en el calendario— es el tour de SUSSANICH, cuya
  ficha es `/experiencias/peninsula-valdes-sussanich-turismo/`, mientras que
  `/experiencias/peninsula-valdes/` **es de otro prestador**. El mapeo bueno
  sale de cruzar `urlReserva` contra `urlFicha` en `/aike/catalogo.json`.
  Queda escrito en el pendiente 3c para las corridas que sigan con
  `/que-hacer-patagonia/` y las guías de Valdés.

- **21/11/2026** — **El alojamiento del valle entró al sistema: títulos
  propios en español, dos habitaciones en portugués y una sección "dónde
  dormir" que las enlaza.** Las seis fichas del AGUADA HOTEL de Trelew
  publicaban el título tal cual lo cargó el prestador —"Habitacion
  Matrimonial Superior", sin tilde, sin el nombre del hotel y sin la ciudad—
  y no las agarraba el respaldo de `titulos.js` porque no están gritadas: son
  seis `<h1>`, seis `<title>`, seis `name` de `Product` diciendo nada más que
  el tipo de cama. Se escribieron **las seis a mano en
  `src/data/titulos-es.json`** ("Habitación matrimonial superior en AGUADA
  HOTEL, Trelew"), sin mover ninguna URL. Del lado de Brasil, **dos de las
  seis se tradujeron a mano** en `traducciones-pt.json` con título, meta
  description, cuerpo, alt y tres FAQ cada una —la matrimonial superior
  (`quarto-casal-superior-trelew`) y la triple twin superior
  (`quarto-triplo-twin-superior-trelew`)—, escritas con los datos de la propia
  ficha: camas, frigobar, Smart TV, bañera, los servicios del hotel (café da
  manhã, Wi-Fi, piscina climatizada, aquecimento central, recepção 24h, pet
  friendly, mobilidade reduzida) y el check-in/check-out. Las otras cuatro
  quedan sin traducir a propósito, por casi calcos. Y para que las páginas
  nuevas no quedaran colgando del listado, **las dos guías del valle
  estrenaron bloque de alojamiento**: `/pt-br/o-que-fazer-em-trelew-e-gaiman/`
  con la sección "Onde dormir em Trelew" (armada leyendo
  `traducciones-pt.json`, así que si mañana se traduce otra habitación
  aparece sola), su chip en la portada y una FAQ nueva que entra al `FAQPage`;
  y `/guias-de-viaje/valle-del-chubut/trelew/` con "Dónde dormir en Trelew" y
  **las seis habitaciones enlazadas a `/experiencias/<slug>/`**, que eran seis
  fichas sin un solo enlace interno en todo el sitio. Verificado renderizando
  con Chromium (1 `h1`, 8 `h2`, los 6 enlaces vivos después de que monta el
  JavaScript, diseño idéntico al bloque de excursiones) y contra producción:
  311 URLs en el sitemap servido, 92 fichas pt (eran 90).

- **20/11/2026** — **Los títulos de las fichas dejaron de estar TODO EN
  MAYÚSCULAS: 53 de 123, el 43% del catálogo.** El admin deja cargar el
  título como lo escriba el prestador, y 53 fichas activas lo tenían gritado
  ("TREVELIN FULL DAY –– CON VISITA AL CAMPO DE PEONIAS"). Ese texto es el
  `<h1>`, el `<title>`, el `name` del `Product` y el nombre del breadcrumb.
  Se resolvió con el mismo molde de dos capas que `meta-es.json` +
  `descripciones.js`: **`src/data/titulos-es.json`** con 49 títulos escritos a
  mano (la clave puede ser el título original exacto —así una entrada arregla
  las dos fichas cuando dos agencias cargaron el mismo tour— o el slug único,
  para los títulos genéricos como "Alojamiento") y **`src/lib/titulos.js`**
  como respaldo algorítmico para lo que se publique mañana: mayúscula de
  oración, tabla de topónimos y marcas, tabla de tildes y arreglo por tramos
  para los títulos gritados a medias. Se aplica **después** de
  `conSlugsUnicos`, cuando la URL ya está resuelta: 285 páginas compiladas
  antes y después, cero URLs movidas. En la misma pasada, el lugar del
  `<title>` se normaliza igual (`lugarLegible()`), se le escribió a mano la
  meta description a la única ficha que no la tenía (Gema Hotel, Comodoro
  Rivadavia) y los dos `h1` gritados de las guías de `public/`
  ("ESQUEL& TREVELIN" y "PENÍNSULA VALDÉS & EL VALLE") pasaron a texto en
  minúsculas con `text-transform: uppercase` en el CSS: Google lee el HTML, el
  diseño quedó idéntico (verificado con captura a 390 y 1280 px).

- **19/11/2026** — **Las ocho guías de `public/guias-de-viaje/` declaran por fin
  qué son, y sus descriptions dejaron de ser las más cortas del sitio.**
  Pendiente 9c. Eran las únicas páginas largas del sitio —entre 8.000 y 33.000
  caracteres de texto renderizado— con **cero** bloques de JSON-LD, contra los
  dos que declaran las equivalentes en Astro. Se agregó en el `<head>` de las
  ocho (portada del valle, Rawson, Trelew, Gaiman, Dolavon, 28 de Julio,
  Península Valdés y Esquel–Trevelin) un `@graph` con **`Organization` +
  `Article` + `BreadcrumbList`**: `headline`, `description` y `articleSection`
  escritos con el contenido de cada página, `image` apuntando **sólo a fotos que
  existen** (las cuatro localidades sin foto propia usan `valle-hero.jpg`),
  `datePublished` del primer commit que las trae (23/07) y `dateModified` de hoy,
  `author`/`publisher` colgando del `@id` de la `Organization` que la home
  declara desde el 18/11 —y repetida inline, mínima, para que la referencia
  resuelva sola y el validador no avise— y el breadcrumb con la jerarquía real
  (`/` → `/guias-de-viaje/` → valle → localidad; verificado que
  `/guias-de-viaje/` responde 200). Va en el `<head>` a propósito.
  **De paso, las siete descriptions más cortas del sitio** (92 a 131 caracteres)
  pasaron a **189–201**, escritas con los términos con los que se busca cada
  lugar: Punta Tombo, tonina overa, Eisteddfod, parque Bryn Gwyn, las norias de
  Dolavon, La Hoya, La Trochita, los tulipanes. La de la portada del valle ya
  medía 230 y quedó como estaba.
  **Y dos `og:image` arregladas:** las dos guías grandes la declaraban
  **relativa** —que la mayoría de los lectores de tarjetas no resuelve— y la de
  Península Valdés apuntaba además a `imagenes/01_portada_ballena_amanecer.jpg`,
  una carpeta que no existe en esa guía (la foto vive en `img/00-portada.jpg`,
  verificado 200 en producción). Verificado en producción con
  `scripts/barrido-render.mjs` y parseando el JSON-LD de las ocho: **`ld=1` en
  todas**, un solo `h1`, `html=0`, el mismo conteo de enlaces que antes y el
  `Article` + `BreadcrumbList` completos. IndexNow: las 9 URLs de
  `/guias-de-viaje/` aceptadas por Yandex (200 OK).

- **19/11/2026** — **Las tres fichas nuevas de Caviahue servían como meta
  description el texto crudo del prestador.** `ascenso-crater-volcan-copahue`,
  `ascenso-cumbre-volcan-copahue` y `salto-del-agrio` eran las únicas tres de
  las 121 fichas en español **sin entrada en `src/data/meta-es.json`**, así que
  caían al respaldo que recorta el cuerpo: una terminaba en puntos suspensivos y
  otra publicaba en el `<head>` de Google un "um volcán activo" con la errata del
  prestador. Se les escribió la description a mano con lo que dice cada ficha
  —el cráter del volcán más activo del país y las 4 horas; la cumbre a 2.960
  msnm, el glaciar y las 8 horas con equipo y seguro; el salto de aguas
  multicolores y las 3 horas— de 153 a 173 caracteres, en el mismo molde que las
  otras 117. Con eso **las 120 fichas publicadas tienen description escrita a
  mano y ninguna repetida**. El destino en sí quedó como pendiente 3b: es nuevo,
  está fuera de Chubut y no lo nombra ninguna página informativa del sitio.

- **18/11/2026** — **Los 124 enlaces internos con `.html` que el JavaScript
  inyectaba, y que `curl` no podía ver.** La corrida del 17/11 sacó los `.html`
  de los enlaces escritos en el HTML de nueve páginas de `public/`. El barrido
  renderizado de hoy —Chromium, lo que ve Google— mostró que quedaban 124 más,
  invisibles para `curl` porque los arma el JavaScript al montar la página:
  **`src/layouts/BaseLayout.astro`** enlazaba `prestadores.html` en absoluto
  desde el footer de **todas** las páginas de Astro en español (fichas, guías e
  informativas: un 308 por página, en más de doscientas); las tres constantes de
  `CONFIG` con las que `/calendario-fauna/`, `/que-hacer-patagonia/` y
  `/que-comer-patagonia/` arman los enlaces en tiempo de ejecución (`urlApp`,
  `urlPrestadores`, `baseExcursion`) más sus `href` escritos a mano —
  `/calendario-fauna/` renderizaba 58 enlaces internos y **48 pasaban por un
  308**—; las guías de `public/guias-de-viaje/` (Península Valdés, Esquel y
  Trevelin, y las cinco del valle del Chubut); y el `og:url` de `/terminos`,
  `/privacidad` y `/ecosistema`, que declaraba el `.html` mientras el canonical
  declara la URL limpia. El destino no cambia: se conservan los fragmentos
  (`#tour/<slug>`, `#prestador/<slug>`) y el `target="_blank"` donde estaba.
  Verificado en producción con el barrido renderizado: las siete páginas tocadas
  dan **`html=0`** con el mismo conteo de enlaces que antes, un solo `h1` y cero
  errores de consola. No se tocó `public/footer.js` (ver "Para Marcelo"),
  ni `public/firebase-messaging-sw.js`, ni `public/patagonia-experiencias.html`.

- **18/11/2026** — **La home declara por fin la identidad del sitio y muestra
  tarjeta al compartirse.** `public/index.html` —la URL que más enlaces externos
  recibe— no declaraba **nada**: cero datos estructurados y cero etiquetas Open
  Graph. Las páginas de Astro declaran un `Organization` mínimo desde
  `BaseLayout.astro`, pero la raíz del sitio no declaraba ninguno, y compartir
  patagoniaexperiencias.com por WhatsApp, Facebook o X mostraba el link pelado,
  sin título ni imagen, mientras las demás páginas de `public/` ya tenían su
  `og:image`. Se agregó en el `<head>`: un `@graph` con **`Organization` +
  `WebSite`** —logo (`/img/marca/logo-horizontal.png`, 1712×831), razón social,
  domicilio, teléfono de atención, idiomas y las dos redes de la marca, **cada
  dato tomado del propio sitio** (la razón social y el domicilio de efe5
  proyectos srl están en `/terminos`; las redes, en el pie de la home)— y Open
  Graph y Twitter Card completos con la `/og-image.jpg` que ya existe y mide
  1200×630, más `og:locale:alternate` en `pt_BR`. Va en el `<head>` a propósito:
  React reemplaza `#root` al montar y se lo llevaría puesto. Verificado en
  producción renderizando: **`ld=1`** después de que monta React, 24 enlaces /
  19 internos sin cambios, un `h1`, cero errores.

- **18/11/2026** — **La `og:image` del micrositio del valle del Chubut era
  relativa en las seis páginas, y en cuatro apuntaba a una foto que no existe.**
  Open Graph pide URL absoluta y la mayoría de los lectores de tarjetas no
  resuelve una relativa: las seis se compartían sin imagen. Ahora las seis
  declaran la URL completa, y las cuatro que apuntaban a archivos inexistentes
  (`28julio-hero.jpg`, `dolavon-hero.jpg`, `gaiman-hero.jpg`,
  `rawson-hero.jpg`) pasan provisoriamente a `valle-hero.jpg`, que sí está
  subida. Las 35 fotos que faltan quedaron listadas en "Para Marcelo".

- **18/11/2026** — **El barrido renderizado quedó versionado** en
  `scripts/barrido-render.mjs`, con las tres trampas del método escritas
  adentro. Era el chequeo del pendiente 9b, que hasta hoy se reescribía a mano
  en cada corrida. Se corre `node scripts/barrido-render.mjs` (todo el sitemap)
  o con URLs sueltas, y `--fallos <url>` lista los recursos 404. Por cada URL
  informa enlaces totales e internos, enlaces `.html`, `h1`, datos
  estructurados, `hreflang`, Open Graph, largo del texto renderizado y recursos
  que no cargan, y cierra con la lista de lo que hay que revisar.

- **17/11/2026** — **La home le devolvió los enlaces internos a la versión que
  ve Google.** `public/index.html` monta React sobre `#root` y, al montar,
  **reemplaza** el bloque de respaldo `<main class="pe-seo">` con sus 16
  enlaces internos. Google renderiza JavaScript, así que lo que indexaba de la
  página más autoritaria del sitio eran **8 enlaces: 6 externos y 2 internos**
  (`patagonia-experiencias.html` y `prestadores.html`), y los dos al `.html`,
  que responde 308. Es decir: **la home no le pasaba autoridad a
  `/experiencias/`, ni a `/guias-de-viaje/`, ni a ninguna página de destino, ni
  a `/pt-br/`**. Se agregó un `<nav>` de 16 enlaces en el pie del panel
  izquierdo —que ya scrolleaba— con la tipografía y los colores que la página
  ya usaba: no cambia el diseño ni el hero. Los dos enlaces de las tarjetas y
  el `window.location` de la billetera pasan a la URL limpia. El bloque de
  respaldo suma las cuatro páginas de destino en español, para que las dos
  versiones declaren lo mismo. **Verificado en producción con Chromium: 24
  enlaces renderizados, 18 internos, todos 200, cero errores de consola, y el
  panel idéntico en 1366×860 y en 390×844.**
- **17/11/2026** — **73 enlaces internos dejaron de pasar por una redirección.**
  Cloudflare Pages responde **308** a toda URL `.html` y la manda a la limpia,
  que es la que lleva el canonical. Nueve páginas de `public/` seguían
  enlazando con `.html` —entre ellas `/puerto-madryn`, `/valle-del-chubut` y
  `/esquel-trevelin`, tres de las informativas con más tráfico—, así que cada
  rastreo gastaba un salto por enlace. Reescritos en `ecosistema`,
  `esquel-trevelin`, `guia-peninsula-valle-2026`, `guias`, `manual-prestador`,
  `privacidad`, `puerto-madryn`, `terminos` y `valle-del-chubut`. **Se
  conservan tal cual los parámetros (`?destino=…&actividad=…`) y los fragmentos
  (`#tour/…`)**: el 308 sólo saca el `.html`, verificado con `curl -D-`.
  `index.html` pasa a `/`. No se tocó `patagonia-experiencias.html`, `pago-*`
  ni `_v11`: zona prohibida (queda anotado en "Para Marcelo"). El diff, token
  por token, son **sólo `href`**: nada de texto, estilos ni lógica. Verificado
  en producción: cero `.html` en las cinco páginas revisadas.

- **16/11/2026** — **El Calafate y los glaciares: guía de destino en portugués
  y en español. Cerrado el pendiente 5.** Era la última página informativa que
  le faltaba a `/pt-br/`: con ésta el portugués cubre los cuatro destinos
  grandes de la Patagonia argentina (costa de Chubut, cordillera de Chubut,
  Tierra del Fuego y los glaciares de Santa Cruz). `/pt-br/o-que-fazer-em-el-calafate/`
  y `/que-hacer-en-el-calafate/`, las dos en Astro, nueve bloques, cuatro
  temporadas, itinerario de 4 días, 12 preguntas en portugués y 10 en español,
  `hreflang` recíproco es-AR/pt-BR/x-default y JSON-LD completo
  (TouristDestination + FAQPage + BreadcrumbList, los tres parsean).
  **Las dos salieron en la misma corrida a propósito**, para no repetir lo de
  Ushuaia, que quedó una corrida entera sin par en español. No son traducción
  una de la otra: la española responde la tarifa de residente del Parque
  Nacional, si conviene alquilar auto, qué se hace gratis en El Chaltén y la
  confusión entre el glaciar Perito Moreno y el **Parque Nacional** Perito
  Moreno, que son dos lugares distintos a cientos de kilómetros.
- **16/11/2026** — **La guía española de El Calafate le da enlace interno a
  ocho guías huérfanas de Santa Cruz** (pendiente 7): Perito Moreno, El
  Chaltén, Glaciarium, Todo Glaciares, Cueva de las Manos, Lago Posadas y
  Pueyrredón, PN Perito Moreno y península Belgrano. Las ocho verificadas con
  `curl`: 200. Eran páginas que traían visitas y no tenían nada que enlazar ni
  nada que las enlazara desde un contexto de destino.
- **16/11/2026** — **Las dos variantes que faltaba revisar del pendiente 3
  resultaron calcos: no se traducen.** Leídas contra el cuerpo en español de
  su ficha principal en Firestore. `comarca-andina-full-day` (MerakiSur, 1.680
  caracteres) es **palabra por palabra** el mismo texto que `comarca-andina`
  (LIMITS ADVENTURE, 1.600): sólo cambian las viñetas y la duración declarada
  (8 horas contra 10). `astroturismo-y-aventura-en-lago-rosario` (MerakiSur,
  1.996) es la **versión condensada** de
  `astroturismo-en-lago-rosario-lodge` (LIMITS, 3.097): misma apertura, mismas
  tres actividades, mismos 48 km, misma cena; lo único propio es el párrafo
  final de "¿Qué llevar?". Es el mismo caso de `panoramicas-de-esquel-merakisur`
  del 06/11. **Las dos pasan a la decisión de catálogo** (pendiente 4 y "Para
  Marcelo"): en portugués no se traducen, para no duplicar el problema, y en
  español ya hoy son dos páginas compitiendo entre ellas.
- **16/11/2026** — **Mantenimiento del pendiente 13, limpio.** Cruce desde
  Firestore (118 tours activos, 117 publicables tras descontar el duplicado de
  carga de MerakiSur): **117 de 117 con meta description escrita a mano**, cero
  fichas nuevas desde el 15/11, cero entradas de `traducciones-pt.json` sin
  `slugPt`, cero `slugPt` duplicados y el único sufijo `-\d+` sigue siendo el
  `rota-galesa-represa-futaleufu-trevelin-2` ya anotado el 10/11.
- **15/11/2026** — **Las cinco fichas de Ushuaia de VÉRTICE EXPEDICIONES en
  portugués, y las tres nuevas con meta description en español.** El admin
  publicó cinco fichas en Ushuaia: `packrafting-rio-olivia` y
  `trekking-laguna-esmeralda-vertice-expediciones` (detectadas el 14/11) y
  otras tres cargadas después de esa corrida —`trekking-balcones-del-susana`,
  `trekking-lagunas-gemelas` y `trekking-glaciar-ojo-del-albino`—. Las tres
  nuevas no tenían meta description escrita a mano: escritas, **117 de 117**.
  Las cinco traducidas a mano a pt-BR en `traducciones-pt.json`, con el `hash`
  de la huella de Firestore (para que el script no las pise), `slugPt` propio
  verificado contra colisiones, `altImagem` y 3 FAQ cada una escritas sólo con
  lo que dice la ficha. La hermana de Laguna Esmeralda va con su slug único
  como clave (`trekking-laguna-esmeralda-vertice-expediciones`) y publica en
  `/pt-br/experiencias/trilha-laguna-esmeralda-ushuaia-meio-dia/`, que es lo
  que la distingue de la de Noelia Ferrario (6 horas contra 5, con bastones y
  crampones incluidos). **Ocho URLs nuevas en producción**, las ocho con 200,
  canonical propio, `hreflang` recíproco es-AR/pt-BR/x-default y JSON-LD
  completo (Product con Offer, BreadcrumbList, FAQPage, Organization).
- **15/11/2026** — **Las dos guías de Ushuaia enlazan las fichas nuevas.** El
  bloque de sendas suma las tres trekkings en los dos idiomas (ahora enlaza 6
  fichas en vez de 2) y se abrió un **bloque nuevo de packrafting en el río
  Olivia**, también en los dos idiomas: es la única actividad de agua del
  catálogo fueguino y no competía con nada. Las dos guías quedaron con 10
  bloques y el `hreflang` recíproco que ya tenían del 13/11.
- **15/11/2026** — **Los enlaces internos a `/guiadeviajeros.html` dejaron de
  pasar por el 301.** El barrido de `scripts/barrido-enlaces.mjs` los marcó
  como sospechosos y el `curl` mostró que la URL vieja responde 301 a
  `/guias-de-viaje/`: no estaban rotos, pero cada enlace interno gastaba un
  salto de rastreo. Cambiados en `ecosistema.html` (2), `esquel-trevelin.html`,
  `valle-del-chubut.html`, `guias.html` y en el **footer compartido**
  (`public/footer.js`, que lo servía como enlace relativo). El redirect en
  `_redirects` se deja, que es para los enlaces de afuera. Barrido limpio
  después del cambio: 327 HTML revisados, cero roto real.
- **14/11/2026** — **La guía del valle del Chubut en portugués, el footer de
  `/pt-br/` enlazando en portugués y una poda que iba a borrar 5 páginas.**
  Séptima informativa de `/pt-br/`: `/pt-br/o-que-fazer-em-trelew-e-gaiman/`,
  con `hreflang` recíproco contra `/valle-del-chubut`. **Se eligió el valle y
  no El Calafate** —los dos que quedaban del pendiente 5— porque el valle
  tiene **17 fichas pt vivas** detrás (las dos excursiones del Valle Inferior,
  Punta Tombo desde Trelew, el dique Ameghino y 13 de gastronomía en Trelew,
  Dolavon y Playa Unión; las 17 verificadas con 200 antes de escribir) y El
  Calafate tiene una sola: mismo trabajo, mucho más catálogo donde derivar el
  clic. Ocho bloques, cuatro temporadas, itinerario de 3 días, una sección de
  mesas agrupada por localidad y 12 preguntas frecuentes escritas sobre las
  consultas del brasileño. **No se inventó un solo dato:** todo sale de
  material ya verificado del propio sitio —la landing `/valle-del-chubut` y
  las cinco guías de `/guias-de-viaje/valle-del-chubut/` (Rawson, Trelew,
  Gaiman, Dolavon, 28 de Julio)—, con el Mimosa y los 153 colonos de 1865,
  Dyffryn Camwy, el trigo premiado en París y Chicago, Gaiman reconocido por
  ONU Turismo y hermanado con Llanuwchllyn en 2024, el único túnel
  ferroviario de la Patagonia, las norias de Dolavon, Bryn Gwyn y las
  distancias reales desde la Plaza Independencia.
  `TouristDestination` + `FAQPage` + `BreadcrumbList` validados parseando el
  JSON-LD servido, y las 17 fichas verificadas enlazadas en producción.
  Sitemap: 292 → **295 URLs** (la guía nueva más dos fichas que publicó el
  admin, ver abajo).
- **14/11/2026** — **El footer de `/pt-br/` dejó de mandar al brasileño a las
  páginas en español.** Apareció enganchando la guía nueva. El bloque
  "Destinos" del footer compartido de Astro enlazaba a `/puerto-madryn`,
  `/guias-de-viaje/valle-del-chubut/`, `/guias-de-viaje/esquel-trevelin/`,
  `/guias-de-viaje/peninsula-valdes/` y `/calendario-fauna/` **en los dos
  idiomas**: sólo Ushuaia era condicional. O sea que las más de 100 páginas de
  `/pt-br/` gastaban casi todo su enlazado interno de footer en páginas en
  español, con las seis guías en portugués ya publicadas y sin recibir nada.
  Ahora el footer en portugués apunta a las siete páginas pt (Puerto Madryn,
  Trelew y el valle, Esquel y Trevelin, Ushuaia, calendario de fauna, qué
  comer y la puerta de entrada general). El footer en español quedó igual y
  ganó `/valle-del-chubut` junto a la Huella Galesa. Verificado en los dos
  idiomas sobre el `dist` compilado.
- **14/11/2026** — **`scripts/traducir-pt.mjs` iba a borrar 5 páginas pt ya
  indexadas la próxima vez que se corriera.** Encontrado mirando el script
  para calcular el `hash` de dos fichas nuevas. El script escribe en
  `traducciones-pt.json` con la clave **base** (`slugificar(titulo)`), pero
  las fichas hermanas se escriben a mano con su **slug único**
  (`{base}-{prestador}`), que es como las lee `obtenerExperienciasPt`. La poda
  del final —"tours dados de baja: se sacan para no publicar páginas
  huérfanas"— sólo conocía las claves base, así que daba de baja todas las
  hermanas escritas a mano. Comprobado contra Firestore: **habría borrado 5**
  (`parque-nacional-los-alerces-full-day-merakisur`,
  `peninsula-valdes-sussanich-turismo`, `piedra-parada-merakisur`,
  `trevelin-full-day-limits-adventure`,
  `valle-de-cholila-limits-adventure`), las cinco sirviendo 200 hoy. Ahora
  `vigentes` se arma con `conSlugsUnicos`, la misma función que usa el sitio,
  así que lleva los slugs únicos además de los base: la poda pasó de borrar 5
  a borrar 0. El script no corre en la madrugada (pide `ANTHROPIC_API_KEY`),
  así que era una mina para la próxima corrida manual.
- **14/11/2026** — **Mantenimiento del pendiente 13: el admin publicó dos
  fichas nuevas** y las dos salieron sin description escrita a mano. Son las
  dos de VÉRTICE EXPEDICIONES en Ushuaia: `packrafting-rio-olivia` (actividad
  nueva en el catálogo, no había packrafting) y
  `trekking-laguna-esmeralda-vertice-expediciones` (hermana de la de Noelia
  Ferrario: **textos distintos de verdad**, 5 horas con bastones y crampones
  incluidos contra 6 horas, así que no es una hermana calco). Las dos con su
  description escrita a mano: **114 de 114**. Les falta la versión en
  portugués, que quedó en el pendiente 3.
- **14/11/2026** — **El barrido de enlaces internos quedó en el repo**, en
  `scripts/barrido-enlaces.mjs`. Hasta ahora se reescribía en cada corrida.
  Corrido hoy: **cero enlaces rotos reales**; los 7 avisos son dos páginas de
  `/guias/` que existen en producción (200 las dos, el `dist` local no las
  genera sin credenciales de Firestore), el 301 de `/guiadeviajeros.html` que
  ya está en `_redirects` y un `src` que vive dentro de un comentario de
  `ecosistema.html`.
- **13/11/2026** — **La guía de Ushuaia en español y el hreflang recíproco
  cerrado.** Era el pendiente 15, abierto el 12/11 al publicar la versión en
  portugués. Nueva página Astro en `/que-hacer-en-ushuaia/`, con los mismos
  nueve bloques, cuatro temporadas, itinerario de 4 días y 12 preguntas
  frecuentes, y las **8 fichas activas de Tierra del Fuego** enlazadas por
  slug (si una se despublica en el admin desaparece el enlace y no queda un
  404 adentro de la página). **No es una traducción de la portuguesa:** el
  argentino busca otra cosa y la página responde eso —vuelos directos desde
  Buenos Aires y, según la temporada, Córdoba, Rosario, El Calafate y Trelew;
  el cruce por tierra atravesando Chile dos veces, con la barcaza del
  estrecho de Magallanes y la prohibición de pasar frutas y carnes; julio como
  la semana más cara y más llena del año por las vacaciones de invierno; la
  tarifa diferenciada de residente en el Parque Nacional; el Tren del Fin del
  Mundo como lo que más recuerdan los chicos—. `TouristDestination` +
  `FAQPage` + `BreadcrumbList` validados parseando el JSON-LD de producción,
  y el `hreflang` recíproco agregado a las dos páginas de Ushuaia. Enlaces
  entrantes: el **footer compartido de Astro** —que ahora lleva una entrada
  "Ushuaia" en los dos idiomas, apuntando cada una a la página de su idioma,
  así que la guía recibe enlace desde las 268 páginas de Astro— y el bloque
  "Otros destinos" de las tres landings en español. Sitemap: 291 → **292
  URLs**.

- **13/11/2026** — **17 enlaces internos rotos en las tres landings en
  español.** Encontrado buscando dónde enganchar la guía de Ushuaia. El
  bloque "Otros destinos de la Patagonia" de `/puerto-madryn`,
  `/esquel-trevelin` y `/valle-del-chubut` enlazaba a `/peninsula-valdes`,
  `/esquel`, `/trevelin`, `/puerto-piramides`, `/gaiman`, `/punta-tombo` y
  `/trelew`: **siete rutas que devuelven 404 y que nunca existieron** —son
  nombres de destino que alguien supuso que eran páginas—, en 17 enlaces
  repartidos en tres páginas indexadas. Los `href` pasaron a la página real
  de cada destino, todas verificadas con 200
  (`/guias-de-viaje/peninsula-valdes/`, `/esquel-trevelin`,
  `/guias-de-viaje/valle-del-chubut/gaiman/` y `/…/trelew/`, más las guías de
  Puerto Pirámides y Punta Tombo), y además se sumaron las **301 de las siete
  rutas cortas** en `public/_redirects`, por si alguien las tiene guardadas o
  enlazadas desde afuera, más `/ushuaia` → la guía nueva. Las nueve
  verificadas en producción. **De paso se corrió el barrido completo de
  enlaces internos sobre los 316 HTML del `dist` y el resto del sitio está
  limpio** (el método quedó anotado en el pendiente 13).

- **12/11/2026** — **Sexta página informativa en portugués: la guía de
  destino de Ushuaia y Tierra del Fuego.** Era lo que seguía en el pendiente 5
  y el último de los tres destinos grandes que faltaba cubrir en `/pt-br/`.
  "O que fazer em Ushuaia" es de las búsquedas más grandes del brasileño en
  toda la Patagonia argentina —la ciudad más austral del mundo es marca
  conocida en Brasil, con o sin catálogo— y en portugués no existíamos: había
  **8 fichas pt del destino publicadas y ninguna página informativa que las
  agrupara**. Eran hojas sueltas, como lo eran las de restaurantes antes de la
  gastronómica.
  Nueva página Astro en `/pt-br/o-que-fazer-em-ushuaia/`: por qué Ushuaia en
  tres ideas (el fin de la Ruta 3 a 3.079 km de Buenos Aires es lo que trae al
  visitante, pero lo que la hace destino de varios días es la densidad —bosque
  subantártico, pingüinos todo el año, centolla, lagos, nieve y el puerto de
  la Antártida en 60 km a la redonda—, y la contra es el precio y el clima),
  cuatro temporadas, **nueve bloques** de qué hacer, itinerario de 4 días,
  cómo llegar y moverse y **12 preguntas frecuentes**. `TouristDestination` +
  `FAQPage` + `BreadcrumbList`, los tres validados parseando el JSON-LD de
  producción, y **las 8 fichas pt del destino enlazadas**, las 8 verificadas
  con 200.
  **Dato de contenido que no está en ninguna otra página nuestra y es el
  diferencial para Brasil:** los pingüinos-gentoo de la Isla Martillo están
  todo el año, así que en julio se ven pingüinos en Ushuaia — algo que no pasa
  en Punta Tombo ni en Península Valdés, donde el magallánico sólo está de
  septiembre a marzo. Eso convierte a Ushuaia en el único destino de fauna de
  invierno del catálogo, y la página lo dice en el bloque de pingüinos, en el
  de temporadas y en una pregunta frecuente.
  **Sin hreflang, por primera vez en las seis:** no existe la página de
  Ushuaia en español (ver el pendiente 15 nuevo). La página tiene el
  `alternos = null` comentado con el motivo, para que la corrida que haga la
  versión española sepa dónde engancharla.
  **Honesta con el catálogo:** la navegación del canal Beagle y el esquí en el
  Cerro Castor son las dos cosas más buscadas del destino y **no las vendemos**
  (las dos fichas de Beagle están inactivas en Firestore). Se cuentan igual
  —una guía de destino que las omite no le sirve a nadie y el lector las va a
  buscar en otra parte— pero diciendo que se contratan en el puerto o en la
  Avenida Maipú, sin enlace falso, y derivando a lo que sí tenemos: Puerto
  Almanza en barco chico. El hueco quedó anotado en "Para Marcelo".
  Enlace interno nuevo desde `/pt-br/` (quinta tarjeta, a dos columnas),
  `/pt-br/experiencias/`, la página general (como guía de la región Tierra del
  Fuego, en el mismo lugar donde Madryn y Esquel tienen la suya) y el pie de
  las guías de Madryn, Esquel y la gastronómica: **seis enlaces entrantes,
  los seis verificados en producción**. Sitemap: 290 → **291 URLs**.

- **11/11/2026** — **Quinta página informativa en portugués: la guía
  gastronómica "o que comer na Patagônia".** Era lo que seguía en el
  pendiente 5, por dos motivos. Uno: la búsqueda gastronómica del brasileño es
  informacional pura ("o que comer na Patagônia", "comida típica da Patagônia
  argentina", "quanto custa comer na Argentina", "onde comer em Puerto
  Madryn", "chá galês Gaiman") y no existía nada nuestro en portugués. Dos:
  las **15 fichas de restaurantes, cafés, cantinas y cervecerías ya traducidas**
  (12 de Trelew y el valle galés, 3 de Madryn y Playa Unión) no colgaban de
  ninguna página informativa: eran hojas sueltas del árbol de `/pt-br/`, y
  ahora tienen padre. Con los 5 paseos gastronómicos (té galés de Gaiman
  dentro del tour del valle inferior, rota da centolla de Puerto Almanza,
  Sabores do Beagle y los viñedos de la ruta galesa) quedaron **20 fichas pt
  enlazadas, las 20 verificadas con 200 en producción**.
  Nueva página Astro en `/pt-br/o-que-comer-na-patagonia/`: la mesa patagónica
  en tres ideas (la escala —acá la comida viene para compartir y pedir un plato
  por persona es el error caro del visitante—, la temporada y la distancia: no
  hay una cocina patagónica, hay cuatro), los **34 platos, productos y
  experiencias** agrupados en tres bloques con su mejor época y sus lugares,
  una **tabla de temporada mes a mes** con los 34 ítems, el bloque de "onde
  comer" por ciudad, cómo funciona la mesa en Argentina (horarios de cena
  después de las 21, cubierto, propina, el mate que no se pide en el
  restaurante) y 9 preguntas frecuentes.
  **Datos, mismo arreglo que el calendario de fauna:** `src/data/gastronomia-es.json`
  es la copia exacta del array `GASTRO` de la página en español (meses,
  lugares, provincia, tipo, destacado) y `src/data/gastronomia-pt.json` traduce
  nombre, mejor época y el dato de cada ítem. **Ojo con el mantenimiento:** la
  página en español sigue teniendo su propia copia del array adentro del HTML,
  así que si ahí se agrega o se cambia un plato, hay que regenerar
  `gastronomia-es.json` (anotado en el pendiente 14).
  **No se duplicó la app de filtros** de la versión española (128 KB que
  compilan en el navegador): los 34 ítems se sirven escritos en el HTML, que es
  lo que Google puede leer. La tabla mes a mes son 34 filas por 12 celdas y con
  clases de utilidad por celda el HTML se iba a 122 KB; con cinco reglas de CSS
  propias bajó a 87 KB.
  `Article` + `FAQPage` + `BreadcrumbList`, los tres validados parseando el
  JSON-LD de producción. hreflang recíproco con `/que-comer-patagonia/`: los
  tres `<link rel="alternate">` agregados a mano al `<head>` de
  `public/que-comer-patagonia/index.html`, verificados en los dos sentidos en
  producción. Enlace interno nuevo desde `/pt-br/` (cuarta tarjeta del grid,
  que además lo completa en dos columnas) y desde `/pt-br/experiencias/`.
  Sitemap: 289 → **290 URLs**.

- **10/11/2026** — **Cuarta página informativa en portugués: la guía de destino
  de Esquel, Trevelin y el Parque Nacional Los Alerces.** Era lo que seguía en
  el pendiente 5: la cordillera de Chubut es el segundo destino del brasileño
  después de la costa y es el que **más fichas en portugués tiene publicadas**
  —32 quedaron enlazadas desde esta página, contra 13 de la guía de Madryn—,
  pero no tenía ninguna página informativa en portugués. Toda la capa
  informacional de esa búsqueda ("o que fazer em Esquel", "Parque Nacional Los
  Alerces como visitar", "La Hoya esqui", "trem La Trochita", "Trevelin
  tulipas", "quantos dias em Esquel") caía en la home, que es comercial.
  Nueva página Astro en `/pt-br/o-que-fazer-em-esquel-e-trevelin/`: por qué la
  cordillera de Chubut y no Bariloche (escala, precio, el alerzal en grupo
  chico), **ocho bloques de qué hacer** —Los Alerces y el alerzal milenar con
  la navegación del Lago Menéndez desde Puerto Chucao, Trevelin y el té galés
  con el molino de 1918, nieve en La Hoya, tulipanes de setiembre–octubre y
  peonías de diciembre, Esquel con La Trochita y los alrededores, rafting en
  Corcovado y Piedra Parada, turismo ancestral y astroturismo en Lago Rosario,
  y Cholila–Leleque–Comarca Andina—, **las cuatro temporadas** con el criterio
  que importa y que la española no dice (**el invierno cierra trechos del
  parque y la navegación del alerzal normalmente no opera**: nieve e invierno
  no son la misma visita), **roteiro de 4 días**, cómo llegar desde Brasil por
  EQS o por Bariloche con los 290 km, y **9 FAQ** con las preguntas reales del
  mercado. Lleva `TouristDestination`, `FAQPage` y `BreadcrumbList`.
  Dos decisiones de método, además del molde ya probado tres veces: los
  enlaces a paseos salen de `obtenerExperienciasPt()` (una ficha sin traducir
  no se enlaza y no deja un 404), y **se enlaza un solo paseo por cada grupo de
  fichas duplicadas de "Para Marcelo"**, para no reforzar desde una página
  nueva la competencia interna del catálogo. Las 32 verificadas con 200 en
  producción. `hreflang` recíproco con `/esquel-trevelin`, a la que le faltaban
  los tres `<link rel="alternate">` y el `og:locale:alternate`, y se los
  agregué. Enlazada desde `/pt-br/` (tarjeta nueva), desde la puerta de entrada
  general (el bloque de la cordillera ahora tiene su enlace de guía, como ya
  tenía el de Madryn) y desde la guía de Puerto Madryn, que ahora cierra
  ofreciendo seguir a la cordillera. Sitemap: 288 → **289 URLs**.

- **09/11/2026** — **Tercera página informativa en portugués: la puerta de
  entrada general, "o que fazer na Patagônia argentina".** Era el primero de
  los pendientes del punto 5 y la consulta más amplia de todo el mercado
  brasileño ("o que fazer na Patagônia argentina", "roteiro Patagônia
  argentina", "quantos dias na Patagônia", "melhor época para visitar a
  Patagônia", "Patagônia argentina é caro"). Hasta hoy esa búsqueda entraba
  por la home, que es comercial y no responde nada de eso. Nueva página Astro
  en `/pt-br/o-que-fazer-na-patagonia-argentina/`: arranca por el dato que
  define todo el viaje (casi un millón de km², más de 2.000 km de Madryn a
  Ushuaia, ninguna semana alcanza para más de una región), **las ocho regiones
  una por una** con los días que pide cada una —costa de Chubut, valle galés,
  Esquel–Trevelin–Los Alerces, nieve de La Hoya, Ushuaia y el Beagle, El
  Calafate y El Chaltén, la capa de aventura que ningún roteiro brasileño
  incluye (Corcovado, Piedra Parada, Cholila, astroturismo de Lago Rosario) y
  qué comer—, **las cuatro ventanas de temporada**, **cuatro roteiros** (7,
  10, 15 y 20+ días), cómo llegar desde Brasil con los cuatro aeropuertos
  (PMY/REL, EQS, FTE, USH) y el aviso de Aeroparque contra Ezeiza, y **8
  preguntas frecuentes** escritas con las búsquedas reales del mercado. Lleva
  `TouristDestination` con `includesAttraction`, `FAQPage` y `BreadcrumbList`,
  y **hreflang recíproco** con `/que-hacer-patagonia/`: los tres
  `<link rel="alternate">` se agregaron a mano al `<head>` de
  `public/que-hacer-patagonia/index.html`, que no declaraba alternativa en
  portugués. **Los enlaces a los paseos salen de `obtenerExperienciasPt()`**,
  no de una lista a mano: **36 fichas pt enlazadas, las 36 sirven 200**, y la
  que se traduzca mañana aparece sola. Verificado en producción: 200, canonical
  propio, hreflang recíproco en los dos sentidos, 54 KB, y el sitemap pasó de
  287 a **288 URLs**. Enlazada desde `/pt-br/` (tarjeta destacada "Comece por
  aqui", arriba de las otras dos), desde el calendario de fauna, desde la guía
  de Puerto Madryn y desde el listado de `/pt-br/experiencias/`: no queda
  aislada y reparte hacia las dos informativas que ya existían. No se tocó la
  fórmula de venta, el checkout, Make ni Firebase.

- **09/11/2026** — **Mantenimiento del pendiente 13, verificado contra
  producción.** Cruzado el sitemap real (`/sitemap-0.xml`, 287 URLs antes del
  push) contra `src/data/meta-es.json` y `src/data/traducciones-pt.json`:
  **112 de 112 fichas en español tienen meta description escrita a mano** y
  las 84 traducciones pt siguen en pie. El admin no publicó fichas nuevas
  desde el 02/11. Barrido de `slugPt` buscando palabras en español y erratas
  de destino: **ningún caso nuevo** después del `puerto-madrid` corregido el
  08/11. **Nota de método para la próxima corrida:** este cruce hay que
  hacerlo contra el sitemap de producción, no reimplementando el armado de
  slugs en un script aparte — probé eso y `conSlugsUnicos` sobre datos crudos
  de la API REST da slugs repetidos, porque el pipeline real de
  `contenido.js` normaliza antes. El sitemap ya es la verdad publicada.

- **08/11/2026** — **Segunda página informativa en portugués: la guía de
  destino de Puerto Madryn y Península Valdés.** El calendario de fauna del
  07/11 cubrió el "cuándo"; faltaba el "qué hago cuando llegue", que es la otra
  mitad de la búsqueda informativa del brasileño ("o que fazer em Puerto
  Madryn", "quantos dias ficar em Puerto Madryn", "como ir de Puerto Madryn a
  Península Valdés", "precisa alugar carro"). Del lado español eso lo cubre
  `/puerto-madryn`, que vive en `public/` y nunca se tradujo. Nueva página en
  `/pt-br/o-que-fazer-em-puerto-madryn/` con por qué el destino, las cuatro
  temporadas del año, **seis bloques de qué hacer** (ballenas con la
  navegación de Pirámides y El Doradillo desde la playa, circuito de la
  península, pingüinos de Punta Tombo, lobos de Punta Loma con el city tour,
  el valle galés de Gaiman–Trelew–Dolavon y dónde comer), **roteiro de 4
  días**, cómo llegar desde Brasil (sin vuelo directo, conexión por Buenos
  Aires, PMY a 10 km y REL a 65 km) y **8 preguntas frecuentes** escritas con
  las búsquedas reales del mercado. Lleva `TouristDestination`, `FAQPage` y
  `BreadcrumbList`, y **hreflang recíproco**: se le agregaron a mano los tres
  `<link rel="alternate">` al `<head>` de `public/puerto-madryn.html`, que
  hasta hoy no declaraba alternativa en portugués. **Los enlaces a los paseos
  salen de las traducciones reales** (`obtenerExperienciasPt`), no de una
  lista escrita a mano: una ficha sin página en portugués no se enlaza, y la
  que se traduzca mañana aparece sola. Verificado en producción: 200, canonical
  propio, hreflang recíproco en las dos lenguas, **las 13 fichas pt enlazadas
  sirven 200** y el sitemap pasó de 286 a 287 URLs. La página pesa 41 KB.
  Enlazada desde `/pt-br/`, desde el listado pt y desde el calendario de fauna
  en portugués. No se tocó la fórmula de venta, el checkout, Make ni Firebase.

- **08/11/2026** — **Corregido un slug pt con el nombre del destino mal
  escrito.** La ficha costera de El Doradillo se publicaba en
  `/pt-br/experiencias/doradillo-avistagem-baleias-puerto-madrid/`: el script
  de traducción había escrito **"madrid" en vez de "madryn"**, justo en la
  palabra que la página necesita para posicionar. Se corrigió el `slugPt` en
  `traducciones-pt.json` y se agregaron **dos reglas 301** en
  `public/_redirects` para trasladar el posicionamiento de la URL vieja, que ya
  estaba en el sitemap. Verificado en producción: la nueva sirve 200 y la vieja
  responde 301. **Se barrieron los otros 83 `slugPt` buscando palabras en
  español, acentos sueltos y erratas**: los dos sospechosos que quedaron son
  nombres propios reales ("Delicias de la Fuente", "Nant y Fall") y no se
  tocan. Conviene repetir ese barrido cada vez que el script de traducción
  genere slugs nuevos.

- **07/11/2026** — **Primera página informativa en portugués: el calendario de
  fauna.** Hasta hoy `/pt-br/` eran 84 fichas de venta y nada más: un brasileño
  que todavía no sabe cuándo viajar busca en informacional ("melhor época para
  ver baleias em Puerto Madryn", "quando ver pinguins em Punta Tombo", "melhor
  época Península Valdés") y ahí no existíamos, aunque del lado español eso lo
  cubre `/calendario-fauna/`, que vive en `public/` y nunca se tradujo. Nueva
  página en `/pt-br/melhor-epoca-fauna-patagonia/` con las **33 especies** del
  calendario: tira de 12 meses por especie (temporada alta / se ve / no se ve),
  mejor época, dónde encontrarla, el dato de cada una, un bloque de "o que está
  no auge em cada mês" y el enlace a las fichas en portugués que la ven —**18
  fichas pt enlazadas, las 44 referencias del archivo resuelven**—. Lleva
  FAQPage con las seis preguntas con las que busca un brasileño,
  BreadcrumbList y **hreflang recíproco**: se le agregaron a mano los tres
  `<link rel="alternate">` al `<head>` de `/calendario-fauna/`, que hasta hoy
  no declaraba alternativa en portugués. Enlazada desde la home y desde el
  listado pt. **Los datos salen del MISMO `public/datos-fauna.json` que usa la
  página en español**, así que no hay dos verdades: lo único nuevo es
  `src/data/fauna-pt.json` (nombre, zonas, mejor época y dato de cada especie
  en pt-BR). Verificado en producción: 200, canonical propio, hreflang
  recíproco en las dos lenguas, los 18 enlaces internos sirven 200 y el sitemap
  pasó de 285 a 286 URLs. La página pesa 96 KB (las tiras de meses son 396
  chips: con las clases de Tailwind repetidas pesaba 124 KB, con tres clases
  propias quedó en 79 KB de build). No se tocó la fórmula de venta, el
  checkout, Make ni Firebase.

- **06/11/2026** — Cinco fichas nuevas en portugués y el barrido de
  traducciones condensadas. Las cinco: el vuelo panorámico de Trevelin
  (`paseos-aereos-y-de-bautismo`, "voo panorâmico" es búsqueda con volumen y el
  sitio no tenía ninguna página aérea en portugués), el astroturismo de Lago
  Rosario Lodge, los dos paquetes de 3 noches (Mini Ski Week en La Hoya y el de
  peonías en Trevelin, que son las dos únicas páginas en portugués con precio de
  paquete cerrado) y Cantina Marcelino, en el puerto de Rawson, que cae justo en
  el circuito Madryn–Valdés–Punta Tombo que hace el brasileño. Escritas a mano,
  con 2–3 FAQ cada una y con el hash de la huella de Firestore para que el
  script no las pise. Se sacó además la clave muerta `burgermagic` de
  `traducciones-pt.json` (había quedado de cuando esa ficha se renombró a
  `super-magic`, que ya tiene su propia entrada). Cobertura pt: 79 → 84.
  Sitemap: 280 → 285 URLs.

- **04/11/2026** — Cinco fichas nuevas en portugués y la pt de rafting
  completa. Las cinco: trekking al Glaciar Torrecillas y Expedición Menéndez
  (las dos de glaciares del Parque Nacional Los Alerces, que es lo que busca un
  brasileño después de los pingüinos y las ballenas), las dos de observación de
  aves (Los Alerces + Piedra Parada el full day, Laguna La Zeta el half day) y
  Lagos Off Road 4x4 de Ushuaia (Paso Garibaldi, lagos Escondido y Fagnano).
  Escritas a mano, con las 3 FAQ cada una, y con el hash de la huella de
  Firestore para que el script no las pise. Además se completó la pt de
  `rafting-en-corcovado`, que se cortaba justo antes de "LA ACTIVIDAD INCLUYE"
  y por eso la página en portugués no decía qué incluye el rafting: ahora
  traduce la ficha entera (equipamiento, transfer, refrigerio, qué llevar,
  servicio de fotógrafo y opción con almuerzo) y se le corrigió el hash, que
  estaba viejo y la exponía a que el script la pisara. Sitemap: 275 → 280 URLs;
  páginas pt: 74 → 79.

- **03/11/2026 (segunda parte)** — Las traducciones se indexan por **slug único**
  de la ficha y no por el slug compartido del grupo, así que las fichas hermanas
  con sufijo de prestador ya pueden publicar en portugués. Hasta hoy
  `obtenerExperienciasPt()` filtraba por `esFichaPrincipal` y buscaba la
  traducción por el slug del grupo: las 14 fichas que el 02/11 pasaron a tener
  URL propia **no podían existir en `/pt-br/` aunque se las tradujera**. Ahora
  para la ficha que se quedó con la URL limpia los dos slugs coinciden (las 69
  páginas pt ya indexadas no se mueven) y una hermana publica en cuanto se le
  escribe su entrada. **Sin entrada propia no hay página, a propósito:** 6 de las
  14 hermanas publican palabra por palabra el mismo texto en español que su
  principal y traducirlas sería duplicado en portugués (anotado en
  "Para Marcelo"). El cambio son 2 archivos, `src/lib/traducciones.js` y
  `src/pages/sitemap-imagens.xml.js`; verificado con el cambio solo, sin tocar
  datos: **las 246 páginas del build salen byte a byte idénticas**, lo único que
  cambia son los timestamps del sitemap y del catálogo de `/aike`.

- **03/11/2026** — **Arreglado un error de emparejamiento en la página pt de
  Península Valdés**, el destino más buscado del mercado brasileño. La
  traducción que vivía bajo la clave `peninsula-valdes` es la de SUSSANICH
  TURISMO (sale de Puerto Pirámides, 11 h), pero desde el 02/11 esa clave es la
  ficha de Forastero tour (sale de Puerto Madryn, 10 h). Resultado:
  `/pt-br/experiencias/excursao-peninsula-valdes-puerto-piramides/` describía el
  itinerario de Sussanich mientras publicaba el precio de Forastero ($144.000) y
  su link de reserva —**un brasileño leía un tour y reservaba otro**—. La entrada
  se mudó a la clave `peninsula-valdes-sussanich-turismo` conservando su
  `slugPt`: la URL indexada no cambia y ahora describe, cobra ($135.000) y
  reserva el tour correcto; su hreflang es-AR pasó a apuntar a
  `/experiencias/peninsula-valdes-sussanich-turismo/`. Forastero tiene su página
  pt nueva. Se buscó el mismo error en los otros 13 grupos comparando cada
  traducción contra las dos fichas hermanas (coincidencia de números y nombres
  propios, que no cambian al traducir): **era el único caso**.

- **03/11/2026** — Cinco páginas en portugués nuevas, de fichas hermanas con
  texto propio: Península Valdés de Forastero
  (`peninsula-valdes-saindo-de-puerto-madryn`), Los Alerces día completo de
  MerakiSur (`parque-nacional-los-alerces-dia-inteiro-esquel`), Piedra Parada y
  el cañadón La Buitrera de MerakiSur
  (`piedra-parada-canyon-la-buitrera-esquel`), Valle de Cholila de LIMITS
  ADVENTURE (`valle-de-cholila-butch-cassidy-museu-leleque`) y Trevelin por la
  Ruta 259 de LIMITS ADVENTURE (`trevelin-rota-259-nant-y-fall-moinho-andes`).
  Escritas a mano desde el texto real de cada ficha, con título, meta
  description de 133 a 139 caracteres, cuerpo, destino, categoría, duración, alt
  y 3 FAQ. Verificado contra producción: de las 112 fichas en español, 106 sin
  un solo cambio y 6 que sólo ganan o corrigen el hreflang pt-BR; las 69 pt
  anteriores sin cambios en título, description, canonical, precio ni link de
  reserva (salvo la de Valdés, que es el arreglo); **cada página pt sirve el
  mismo precio y el mismo slug de reserva que su ficha en español**; cero
  títulos, cero descriptions y cero canonicals duplicados entre las 186 fichas.
  Sitemap 270 → 275.

- **03/11/2026** — Las 5 fichas de más impacto para Brasil, traducidas a mano al
  portugués: `pinguinera-punta-tombo` → `pinguins-punta-tombo-trelew`,
  `punta-tombo` → `punta-tombo-pinguins-puerto-madryn`,
  `punta-loma-con-city-tour` → `punta-loma-lobos-marinhos-city-tour-puerto-madryn`,
  `trekking-laguna-esmeralda` → `trilha-laguna-esmeralda-ushuaia` y
  `sabores-del-beagle` → `sabores-do-beagle-puerto-almanza-ushuaia`. Hasta hoy
  **el sitio no tenía una sola página en portugués de Punta Tombo**, que es la
  búsqueda de fauna más fuerte del mercado brasileño ("pinguins Punta Tombo"),
  ni de Punta Loma, ni de la Laguna Esmeralda. Las 5 llevan título, meta
  description de 124 a 140 caracteres, cuerpo completo, destino, categoría,
  duración, alt y 3 FAQ cada una, escritas desde el texto real de la ficha en
  Firestore y con el vocabulario con el que busca un brasileño
  ("pinguins-de-magalhães", "lobos-marinhos", "trilha", "frutos do mar",
  "toninha-overa"), no traducción literal. Verificado en producción: las 5
  sirven 200, hreflang es-AR / pt-BR / x-default recíproco en las dos lenguas,
  canonical propio, FAQPage, cero títulos y cero descriptions duplicadas entre
  las 69 páginas pt, y el precio y el link de reserva idénticos a la ficha en
  español (no se tocó la fórmula de venta ni el checkout). Sitemap 265 → 270.

- **02/11/2026** — Una URL por prestador: 14 tours que no tenían página ahora
  se publican. Firestore tenía 113 tours activos y el sitio publicaba 98
  fichas. La URL se arma desde el título, así que cuando dos agencias cargaban
  el mismo tour con el mismo nombre las dos apuntaban a la misma dirección y
  Astro resolvía el choque quedándose con una sola: **el otro tour no existía
  para nadie** —no estaba en el sitemap, no se encontraba en Google y no se
  podía reservar desde el sitio—. Decidido con Marcelo: cada prestador tiene su
  URL propia, la que ya está indexada no se toca y la otra pasa a
  `{slug}-{nombre-del-prestador}` (`piedra-parada-merakisur`,
  `trevelin-full-day-limits-adventure`, `peninsula-valdes-sussanich-turismo`…).
  La lógica vive en `src/lib/slugs.js`, una capa nueva de la parte Astro:
  **no se tocó `src/lib/contenido.js`**, ni el cálculo de precio, seña y saldo,
  ni el `slugReserva` que viaja en el botón "Reservar" —cada ficha nueva
  reserva su propio tour con el slug que la app ya usaba—. La ficha que no se
  queda con la URL limpia lleva el prestador en el `<title>` en lugar del
  sufijo del lugar, para que no haya dos títulos iguales compitiendo, y las 14
  tienen meta description escrita a mano (`meta-es.json`, 112 fichas, cero
  duplicadas). En portugués no cambió nada: las traducciones están indexadas
  por el slug compartido, así que `/pt-br/` sigue publicando sólo la ficha de
  la URL limpia. Verificado contra producción antes y después del deploy: las
  98 fichas ya indexadas sirven el mismo título, description, canonical, precio
  y link de reserva que antes (**cero diferencias**), las 64 páginas en
  portugués idénticas, las 14 nuevas con canonical propio, y cero títulos y
  cero descriptions duplicadas entre las 112. Sitemap: 251 → 265 URLs.

- **02/11/2026** — Las 5 fichas que el admin publicó entre el 31/10 y el 02/11
  (4 de Ushuaia y 1 de El Calafate) quedaron con meta description en español
  escrita a mano y con versión completa en portugués de Brasil. Son
  `avistaje-de-pinguinos-en-barco-pequeno`,
  `parque-nacional-tierra-del-fuego-by-hike`,
  `parque-nacional-tierra-del-fuego-y-tren-del-fin-del-mundo-opcional`,
  `puerto-almanza-ruta-de-la-centolla-y-avistaje-de-pinguinos-en-barco-pequeno`
  y `tour-alternativo-al-glaciar-moreno`. En español caían al respaldo
  automático: tres cortaban con puntos suspensivos y la del Glaciar Moreno
  publicaba "Descripción Salimos temprano…", porque el prestador empieza el
  texto con un encabezado `<h3>Descripción</h3>`. Ahora son 5 descriptions de
  126 a 140 caracteres, y `meta-es.json` cubre las 98 fichas, cero duplicadas.
  En portugués no existían: las escribí a mano en `traducciones-pt.json`
  (título, meta description, cuerpo, destino, categoría, duración, alt y 3 FAQ
  cada una), con el vocabulario con el que busca un brasileño ("passeio",
  "pinguins", "observação de pinguins", "trilha", "Terra do Fogo"). El sitemap
  pasó de 246 a 251 URLs y `/pt-br/experiencias/` de 59 a 64 fichas, todas con
  hreflang recíproco verificado en producción. **Ushuaia y El Calafate son los
  dos destinos más buscados de la Patagonia desde Brasil y hasta hoy el sitio
  no tenía una sola página en portugués de ninguno de los dos.**

- **01/11/2026** — Encabezados y texto en el HTML de las tres páginas que
  servían todo por JavaScript. `/aike` (77 KB) y `/prestadores` (74 KB) eran
  aplicaciones React montadas sobre un `<div id="root">` **vacío**: el HTML
  servido no traía un solo `<h1>` ni `<h2>`, y `/calendario-fauna/` traía el
  `<h1>` y la bajada vacíos, rellenados por script. Las tres están en el
  sitemap. Ahora las tres traen el contenido escrito en el HTML, con el mismo
  patrón que ya usaba la home: el bloque vive dentro de `#root` y React lo
  reemplaza al montar (`createRoot` limpia el contenedor). En `/aike`: H1
  "AIKE", la bajada, y tres H2 con los tipos de escapada, las 8 zonas que
  cubre y enlaces a `/experiencias/`, `/guias/` y `/cuotas`. En `/prestadores`:
  el H1 real, la bajada y los H2 de las secciones de la página. En
  `/calendario-fauna/`: el título y la bajada escritos con **el mismo texto**
  que el script ya ponía (`CONFIG.titulo` / `CONFIG.bajada`), así que no hay
  ningún cambio visual. Verificado en producción con navegador real: React
  monta en las dos, reemplaza el bloque, cero errores de JavaScript, y el
  contenido rendereado es el de siempre.
- **01/11/2026** — Enlaces internos a `/cuotas` y `/ecosistema`, que estaban en
  el sitemap sin recibir ni un enlace. Entraron a la columna "Ecosistema" del
  footer de `BaseLayout.astro` (todas las páginas de Astro: fichas, guías y
  listados) y al bloque de enlaces del HTML de la home, junto con `/aike`. Los
  tres van sólo en español (`idioma !== 'pt'`): no tienen versión en portugués.
  Verificado en producción: aparecen en `/experiencias/` y en la home, y en
  ninguna página de `/pt-br/`. `/alianzas`, que figuraba como huérfana, está en
  `noindex, nofollow` **a propósito** (alta por convenio): no corresponde
  enlazarla. `/aike` ya recibía enlaces de varias guías de viaje.

- **31/10/2026** — Meta descriptions escritas a mano en las 93 fichas en
  español. Hasta hoy salían todas de `textoPlano.slice(0, 157)`, un recorte
  ciego del cuerpo que carga el prestador. Lo que se publicaba en Google:
  listas de inventario ("BICICLETA DE MOUNTAIN BIKE 1 de rodado 20 con cambios
  3 de rodado 26 con 27 velocidades…"), entidades HTML sin decodificar
  ("Tabla de esquí&nbsp; Bastones" — el admin guarda `&amp;nbsp;`, doble
  codificado), cortes en mitad de una palabra en el 100% de los casos, y los
  7 grupos de fichas que comparten texto publicando la **misma** description:
  17 fichas con snippet clonado. Ahora `src/data/meta-es.json` tiene las 93,
  una por slug, escritas desde el contenido real de cada ficha: 124–150
  caracteres, **cero duplicadas**. Es el espejo en español de `metaDescricao`
  de `traducciones-pt.json`. Verificado en producción: 93 de 93 sirven la
  description escrita, cero duplicadas, cero cortes.
- **31/10/2026** — Respaldo automático limpio para las fichas que todavía no
  tengan description escrita (`src/lib/descripciones.js`): decodifica
  entidades en dos pasadas, corta en fin de oración o de palabra entera, no
  deja preposiciones, números ni paréntesis colgados, y agrega la localidad al
  final si el texto no la nombra. Hoy no aplica a ninguna ficha: es la red
  para las que cargue el admin mañana.
- **31/10/2026** — Las 60 guías de viaje dejaron de cortar la description en
  mitad de una palabra. Las 59 del sitemap publicaban todas 157 caracteres
  cortados en seco: "increíbles mirad…", "actividades más destaca…",
  "paisaje impon…", "la cultura fuegu…". Ahora usan el mismo recorte limpio:
  **56 de 59 cambiaron**, 26 cierran en una oración completa, las 33 que
  siguen con puntos suspensivos cortan en palabra entera, y el largo medio
  pasó de 158 a 141 caracteres.
- **31/10/2026** — Corrección de la bitácora: era **falso** que las fichas en
  portugués usaran el mismo recorte ciego. Las 59 traducidas traen
  `metaDescricao` escrita a mano en `traducciones-pt.json` (60 de 60 entradas),
  con CTA y sin una sola repetida; el `slice` de `/pt-br/` es sólo el respaldo
  y hoy no se usa en ninguna página. El problema era únicamente del español.
  Las descriptions en portugués **no se tocaron**: se verificó que las 59
  siguen idénticas después del deploy.

- **30/10/2026** — Títulos que repetían el lugar. El template de la ficha pegaba
  siempre ` en {destino}` atrás del título, así que las fichas cuyo título ya
  nombra el lugar se publicaban como "TREVELIN FULL DAY en Trevelin, Chubut",
  "CABALGATAS EN ESQUEL en Esquel, Chubut", "Valle de Cholila en Cholila".
  `tituloParaBuscadores()` en `src/lib/geo.js` saca el sufijo sólo cuando
  repetiría un texto que ya está en el título. La comparación es **literal, no
  por alias, a propósito**: "Trekking Laguna Esmeralda" conserva " en Ushuaia"
  aunque la laguna sea alias de Ushuaia, porque el título no nombra la ciudad y
  ésa es la palabra que la gente busca; lo mismo "Punta Loma con City Tour en
  Puerto Madryn" y "PIEDRA PARADA en Gualjaina". Verificado en producción sobre
  las 93 fichas: **19 títulos cambiaron, 74 quedaron intactos, cero títulos
  duplicados nuevos** y el largo medio bajó de 74 a 71 caracteres. (La corrida
  del 29/10 había contado 19 por alias; midiendo bien son 19 por repetición
  literal y 32 por alias — las otras 13 son las que conviene dejar como están.)
- **30/10/2026** — Único par de títulos duplicados en portugués. Las dos fichas
  de raquetas de nieve de Esquel publicaban las dos
  "Caminhada com Raquetes de Neve em Esquel, Patagônia". La segunda, que es la
  de La Curva de los Guanacos (su título en español ya lo dice), pasó a
  "Raquetes de Neve na Curva de los Guanacos, Esquel". Es un dato de
  `src/data/traducciones-pt.json`, no código.

- **29/10/2026** — Enlazado interno guías ↔ fichas. Las 60 guías de viaje no
  enlazaban a ninguna ficha de tour: su único enlace de salida era el CTA
  genérico a `/experiencias/`. Ahora cada guía cierra con hasta 4 fichas del
  mismo lugar ("Reservá en …") y cada ficha enlaza hasta 2 guías de su destino
  ("Antes de viajar a …"). Verificado en producción: **34 de las 60 guías** con
  bloque (136 enlaces nuevos a fichas) y **86 de las 93 fichas** con enlace a
  guía (164 enlaces nuevos). Unas 300 conexiones internas nuevas, todas
  contextuales. El cruce lo hace `src/lib/geo.js`, tabla de localidades y alias
  propia de la capa Astro: el campo `destino` de Firestore es texto libre y muy
  sucio, así que se detecta la localidad por alias en lugar de comparar
  strings. **No lee ni toca `GEO_PROVINCIAS` de la app de reservas.** Reglas
  para no enlazar mal: sin lugar reconocido no se muestra el bloque; si la
  localidad de la guía no tiene oferta no se rellena con la zona (una guía de
  Camarones no termina enlazando restaurantes de Comodoro); gastronomía y
  alojamiento se enlazan sólo si están en la misma localidad.
- **29/10/2026** — Direcciones de calle dentro del `<title>`. 12 fichas
  publicaban el título como `{titulo} en {destino}` con la dirección cargada en
  el campo destino: "Roselli Pizza Bar en italia 308 Trelew, CHUBUT", "Super
  Magic en Soberanía Nacional 140Trelew, CHUBUT". Ahora, sólo cuando el destino
  trae números, se reemplaza por la localidad reconocida ("… en Trelew"). Los
  otros 81 títulos quedaron intactos y la etiqueta de la ficha sigue mostrando
  la dirección completa, que ahí sí sirve. Verificado: cero títulos con
  dirección en las 93 fichas.

- **28/10/2026** — Páginas indexables fuera del sitemap: 13 URLs servían 200,
  eran rastreables y no estaban ni en el sitemap ni enlazadas desde ninguna
  parte. Se les puso `noindex, follow`: `banner-fauna`, `banner-fauna-300x250`,
  `iconos-categorias`, `verificar-imagenes`, `guia-peninsula-valdes-lite`,
  `mi-viaje`, `billetera-turista`, `manual-prestador`, `registro-invitacion` y
  `email-bienvenida-prestador`. `/index_1` (una versión vieja de la home, que le
  competía sirviendo 200) pasó a 301 a la home, igual que `/index_2`.
- **28/10/2026** — `/cuotas` promovida: tenía título propio y búsqueda real
  ("viaje a Esquel en cuotas") pero estaba huérfana y sin `description`,
  `canonical` ni Open Graph. Se le agregaron los tres y entró a la lista blanca
  del sitemap (ahora 241 URLs). Sólo metadatos de `<head>`: no se tocó el
  cálculo de seña y cuotas.
- **28/10/2026** — `canonical` faltante en 6 páginas que sí están en el sitemap:
  `ecosistema`, `preregistro`, `preregistrotdf`, `privacidad`,
  `sumar-gastronomia` y `terminos`.
- **28/10/2026** — H1 de respaldo en las fichas sin foto. El único `<h1>` vivía
  dentro del bloque del hero, que sólo se renderiza si la experiencia tiene
  imagen: una ficha sin foto se publicaba sin ningún H1. Es un arreglo
  preventivo — **hoy no hay ninguna ficha sin foto en producción**. El commit
  dice que dos fichas estaban afectadas y eso está mal: esas dos URLs me dieron
  una respuesta cortada en el rastreo y las leí como si no tuvieran H1. Vale el
  arreglo, no el diagnóstico.
- **28/10/2026** — Página 404 propia. Hasta ese día cualquier URL inexistente
  devolvía 200 con la home: soft 404 masivo.
- **28/10/2026** — GA4 y Pixel instalados en las páginas de Astro, que no tenían
  ninguno de los dos. Evento `contacto_whatsapp` / `Contact` en cada clic.
- **28/10/2026** — Mensaje de WhatsApp en portugués identificando el origen y el
  tour, con línea de referencia para seguimiento.

## Registro

(Cada corrida agrega acá abajo su párrafo, con fecha.)

### 28/10/2026 — Auditoría de indexabilidad de `public/` + H1 de respaldo

Rastreé las 240 URLs del sitemap una por una (239 con 200; la guía
`canal-beagle…` dio timeout en el primer intento y 200 en el segundo, es lentitud
de Cloudflare en frío, no un error) y extraje de cada una título, description,
canonical, robots, H1, hreflang y datos estructurados. Resultado del lado bueno:
cero `noindex` accidentales, cero canónicas cruzadas, cero páginas sin título ni
description. El problema estaba afuera del sitemap: de las 49 páginas HTML de
`public/`, 13 servían 200 y eran rastreables sin estar en el sitemap ni recibir
un enlace interno — creativos de banners, hojas de iconos, plantillas de email,
pantallas de estado privado del visitante y una versión vieja de la home
(`/index_1`) compitiendo con la home real. Esas 13 son candidatas directas de
las 147 "no indexadas" de Search Console y se comían presupuesto de rastreo.
Quedaron todas en `noindex, follow` menos `/index_1`, que pasó a 301.

Aproveché el mismo pase para cerrar tres huecos chicos: `/cuotas` (huérfana, con
búsqueda propia y sin ningún metadato) entró al sitemap con description,
canonical y Open Graph; las 6 páginas del sitemap que no tenían `canonical` ahora
la tienen; y las fichas sin foto, que se publicaban sin ningún H1 porque el
único `<h1>` estaba dentro del bloque del hero, ahora llevan uno dentro del
`<article>`.

**Qué mido como resultado esperado:** que las "no indexadas" de Search Console
bajen de 147 a cerca de 134 en dos o tres semanas (las 13 pasan de "rastreada sin
indexar" a "excluida por noindex", que es el estado correcto y no cuenta como
problema), que `/cuotas` aparezca indexada, y que el rastreo se concentre en las
fichas y las guías en vez de gastarse en artefactos.

**Qué quedó pendiente:** el resto del 147 es contenido duplicado del catálogo —
7 grupos de fichas con texto idéntico, anotados en "Para Marcelo" con los slugs.
Eso no se puede arreglar desde el código: es decisión de catálogo (consolidar o
diferenciar). Las tres páginas de pago necesitan `noindex` y son zona prohibida,
también anotadas. Bing sigue devolviendo 403 en IndexNow (Yandex aceptó bien el
aviso de `/cuotas`); falta reclamar el sitio en Bing Webmaster Tools.

**Corrección sobre el H1 (misma corrida).** Al verificar el deploy encontré que
dos de las URLs del rastreo me habían devuelto una respuesta cortada (1,3 KB y
8 KB contra una mediana de 22 KB), y las leí como fichas sin H1. No lo eran. El
arreglo que subí igual sirve, porque el bug del template es real: si una
experiencia no tiene foto, no se renderiza ningún H1. Pero hoy no hay ninguna
ficha así en producción, así que no esperes ningún movimiento por este cambio.
Lo que sí es real y quedó anotado en el pendiente 7: `/aike` y `/prestadores` no
tienen ningún encabezado en el HTML servido y `/calendario-fauna/` lo tiene
vacío. **Para la próxima corrida: el rastreo tiene que validar el tamaño de cada
respuesta antes de concluir que a una página le falta algo.**

### 29/10/2026 — Enlazado interno guías ↔ fichas + títulos con dirección

Arranqué por el pendiente de más arriba que fuera accionable. Los tres primeros
siguen trabados: las 147 no indexadas y los slugs duplicados necesitan Search
Console o una decisión de catálogo, y los "destinos sin reconocer" resultaron
estar en `GEO_PROVINCIAS`, adentro de `public/patagonia-experiencias.html`, que
es zona prohibida — lo pasé a "Para Marcelo" con la lista exacta de localidades
que faltan y el arreglo, sin tocar nada.

El trabajo de la corrida fue el enlazado interno guías ↔ fichas. Las 60 guías de
viaje son el contenido con más autoridad del sitio y su único enlace de salida
era un CTA genérico a `/experiencias/`: toda esa autoridad moría ahí. Escribí
`src/lib/geo.js`, una tabla de 25 localidades con alias (propia de la capa
Astro, sin tocar la de la app de reservas), porque el campo `destino` de
Firestore es texto libre y sucio: "Trevelin, CHUBUT", "italia 308 Trelew,
CHUBUT", "Esquel", "  Fontana 432 Trelew". Con eso cada guía muestra hasta 4
fichas del mismo lugar y cada ficha hasta 2 guías de su destino. Probé el cruce
contra los datos reales de producción antes de subir nada, y después verifiqué
el deploy fetcheando las 153 URLs: 34 guías con bloque (136 enlaces) y 86
fichas con enlace a guía (164 enlaces). Ninguna respuesta vino cortada — validé
el tamaño de cada una, como quedó anotado la corrida pasada.

En el mismo pase encontré y arreglé algo que se veía en Google: 12 fichas
publicaban la dirección de la calle dentro del `<title>`, porque varios
prestadores cargaron la dirección en el campo destino y el template la pegaba
atrás del nombre. "Roselli Pizza Bar en italia 308 Trelew, CHUBUT" ahora es
"Roselli Pizza Bar en Trelew".

**Qué mido como resultado esperado:** que las fichas gane posiciones en las
búsquedas de intención de compra que hoy capturan las guías ("qué hacer en
Puerto Madryn" → ficha de Punta Loma), porque Google ahora ve 300 enlaces
contextuales desde las páginas con autoridad hacia las páginas que venden; que
baje el porcentaje de salida de las guías; y que los 12 títulos limpios dejen de
mostrar una dirección en el resultado de búsqueda. Avisé por IndexNow: Yandex
aceptó las 241 URLs, Bing sigue en 403.

**Qué quedó pendiente:** 26 de las 60 guías siguen sin enlazar a ninguna ficha,
y no es un problema de código: no hay oferta publicada en esos lugares
(Bariloche, El Calafate, El Chaltén, Santa Cruz, Camarones, Sarmiento). Son
páginas que traen visitas y no tienen nada para vender — quedó como pendiente 5,
y es decisión de Marcelo si se suman prestadores ahí o se despublican. También
anoté el pendiente 6 nuevo: 19 fichas repiten el lugar en el título ("TREVELIN
Full Day en Trevelin, Chubut"), medido hoy, con el arreglo identificado.

### 30/10/2026 — Títulos de las fichas: se dejó de repetir el lugar

Los cinco pendientes de arriba siguen necesitando Search Console o una decisión
de catálogo, así que arranqué por el 6, el primero accionable. Antes de tocar
nada rastreé las 93 fichas en español de producción y leí el título real de cada
una (validando el tamaño de la respuesta, como quedó anotado el 28/10: ninguna
vino cortada). La corrida del 29/10 había contado 19 fichas afectadas; midiendo
por alias salen 32, pero revisando una por una quedó claro que **el criterio
correcto no es el alias sino la repetición literal**: "Trekking Laguna
Esmeralda en Ushuaia" tiene que conservar el sufijo, porque "Ushuaia" no está en
el título y es la palabra que se busca; sacárselo habría sido perder la
palabra clave en 13 fichas. Con el criterio literal son 19, y ésas son las que
cambié.

El arreglo es una función nueva en `src/lib/geo.js` y una línea en el template:
nada de datos, nada de precios, nada de checkout. Compilé, subí, esperé el
deploy y volví a rastrear las 93 fichas: los 93 títulos coinciden exactamente
con lo esperado, 19 cambiaron, no se generó ningún título duplicado y el largo
medio bajó de 74 a 71 caracteres. En el mismo pase rastreé las 59 fichas en
portugués: los títulos de allá están bien escritos y 55 de 59 ya nombran el
lugar, así que **no corresponde pegarles ningún sufijo** — lo único que había
era el par duplicado de raquetas de nieve de Esquel, que arreglé en el dato.

**Qué mido como resultado esperado:** que los 19 resultados de búsqueda dejen de
mostrar el lugar dos veces (que lee como spam y gasta caracteres), y que al
ganar 10–25 caracteres útiles Google muestre el título completo en vez de
cortarlo — sobre todo en las cuatro variantes de "TREVELIN FULL DAY …" y las
dos de "PANORÁMICAS DE ESQUEL …", donde lo que se cortaba era justamente lo que
diferencia una ficha de la otra (tulipanes, peonías, degustación). Avisé por
IndexNow: Yandex aceptó, Bing sigue en 403 (falta reclamar el sitio).

**Qué quedó pendiente:** 16 títulos siguen pasando los 60 caracteres, pero ahí
el largo lo pone el nombre que cargó el prestador, no el template. Revisé
también los datos estructurados (pendiente 6): parsean bien y los tipos están
completos; falta `priceValidUntil` en el `Offer`, que quedó anotado con la
aclaración de que la fecha de vigencia del precio toca zona prohibida. Y anoté
para Marcelo la oportunidad más grande que encontré y **no** toqué: declarar
`aggregateRating` para que salgan estrellas en Google. El `rating` ya está
cargado en las fichas, pero Google exige reseñas reales de clientes y la pena
por inventarlas es un castigo manual; el camino correcto es pedir la reseña
después del tour y recién entonces declararla.

### 31/10/2026 — Meta descriptions escritas a mano en las 93 fichas en español

Los dos pendientes de arriba siguen necesitando Search Console o una decisión
de catálogo, así que arranqué por el 3, las meta descripciones. La corrida del
30/10 lo había dejado en espera con el argumento de que arreglar el recorte
"no arregla los grupos repetidos". Es cierto, pero no era razón para no
mejorar las otras 76: el recorte estaba publicando basura en el 100% de las
fichas, no sólo en las repetidas.

Antes de tocar nada rastreé las 93 fichas en español, las 59 en portugués y
las 59 guías de producción (validando el tamaño de cada respuesta). Tres
hallazgos. Uno: las 93 descriptions en español salían de `slice(0, 157)` y el
resultado era malo de maneras concretas y medibles — 7 grupos con la misma
description (17 fichas), entidades `&amp;nbsp;` sin decodificar que en el
resultado de Google se leen literalmente, y el 100% cortadas en mitad de una
palabra. Dos: **en portugués esto ya estaba resuelto** y la bitácora lo tenía
mal anotado; las 60 entradas de `traducciones-pt.json` traen `metaDescricao`
escrita a mano, sin una sola repetida. Tres: las 59 guías tenían el mismo
problema de corte en seco.

Así que el trabajo fue hacer en español lo que ya existía en portugués:
escribir las 93 a mano, desde el contenido real de cada ficha, y guardarlas en
`src/data/meta-es.json` — dato, no código, así que se corrigen sin tocar el
template ni volver a compilar la lógica. El respaldo automático quedó en
`src/lib/descripciones.js` para las fichas futuras, y lo reusan las guías y el
respaldo del portugués. No se tocó precio, seña, saldo, checkout ni Make: todo
el cambio vive en el `<head>`. De regalo, el `textoPlano` que alimenta el
JSON-LD de `Product` ahora está decodificado, así que el `description` de los
datos estructurados deja de llevar `&nbsp;`.

Compilé, subí, esperé el deploy y volví a rastrear: **93 de 93 fichas sirven
exactamente la description escrita, cero duplicadas, cero cortes, largo medio
137 caracteres**; 56 de las 59 guías cambiaron y ya no hay ninguna cortada en
mitad de palabra; y las 59 descriptions en portugués quedaron idénticas, como
correspondía. Avisé por IndexNow: Yandex aceptó, Bing sigue en 403 (falta
reclamar el sitio, es tarea de Marcelo).

**Qué mido como resultado esperado:** suba del porcentaje de clics en las
fichas, que es lo que mueve una description. Hoy el snippet de media docena de
fichas era directamente ilegible (listas de rodados de bicicleta, `&nbsp;`
crudo) y Google, al no poder usar la description, se inventaba el snippet con
un trozo cualquiera de la página. Ahora cada ficha dice en 140 caracteres qué
es, dónde queda, cuánto dura y qué incluye. En las 17 fichas que tenían
snippet clonado, además, el usuario ya puede distinguir una de otra en la
lista de resultados — eso no arregla el duplicado de contenido, pero sí la
elección en el resultado de búsqueda.

**Qué quedó pendiente:** el duplicado real del catálogo sigue abierto y es lo
que más cuesta (pendiente 3 reescrito: es decisión de Marcelo, grupo por
grupo). Anoté dos pendientes nuevos y chicos: 6 guías quedaron con la
description corta (81–109 caracteres) porque su primera oración es breve y la
segunda no entra, y hay que cargarles una `bajada` propia; y **cada corrida
tiene que cruzar el sitemap contra las claves de `meta-es.json`** y escribir
la description de las fichas nuevas que haya publicado el admin, porque si no
caen al respaldo genérico.

### 01/11/2026 — Encabezados en el HTML de /aike, /prestadores y /calendario-fauna + enlaces a las huérfanas

Arranqué por el mantenimiento obligatorio: crucé las 93 fichas del sitemap
contra las claves de `src/data/meta-es.json` y están las 93, ninguna de menos
y ninguna de más, así que el admin no publicó fichas nuevas desde el 31/10 y
no hubo descriptions que escribir. El sitemap sigue en 241 URLs (93 fichas en
español, 59 en portugués, 60 guías y el resto de `public/`).

De los pendientes, los seis primeros siguen trabados por lo mismo de siempre:
Search Console sin conectar, la decisión de catálogo sobre los 7 grupos
repetidos, y `priceValidUntil`, que toca la vigencia del precio. Así que el
trabajo de la corrida fue el 7 y el 8, que sí eran accionables.

El 7 era el más grave de los dos. `/aike` y `/prestadores` son aplicaciones
React que se montan sobre un `<div id="root">` vacío: el HTML que sirve
Cloudflare no traía **ningún** encabezado ni una línea de texto, y
`/calendario-fauna/` traía el `<h1>` vacío. Google renderiza JavaScript, pero
llega tarde y pondera peor; Bing, DuckDuckGo, Yandex y los rastreadores de los
modelos de IA no renderizan nada y hoy veían tres páginas en blanco que están
en el sitemap. Usé el mismo patrón que la home ya tenía escrito desde antes
(bloque real dentro de `#root`, React lo reemplaza al montar), que además
mejora lo que ve el visitante: antes era una pantalla negra hasta que bajaban
Tailwind, React y Firebase desde tres CDNs distintos; ahora lee el título y el
primer párrafo. En `/calendario-fauna/` escribí exactamente el texto que el
script ya ponía, así que ahí no cambia ni un píxel.

El 8 era chico: `/cuotas` y `/ecosistema` estaban en el sitemap sin un solo
enlace interno. Sumé los dos (más `/aike`) a la columna "Ecosistema" del
footer de `BaseLayout.astro`, que sale en las ~215 páginas de Astro, y al
bloque de enlaces del HTML de la home. Sólo en español: ninguna de las tres
tiene versión en portugués, así que `/pt-br/` quedó igual. Corregí también el
pendiente: `/alianzas` no es una huérfana para arreglar, está en `noindex` a
propósito porque es el alta por convenio.

De paso barrí las 50 páginas HTML de `public/` buscando más casos de H1
faltante o vacío y más fugas de indexabilidad: no quedó ninguna. Las únicas
sin H1 son `billetera-turista` (ya en `noindex`) y una plantilla de email, y
`guias.html` y `patagonia-experiencias_v11` responden 301. El trabajo del
28/10 cerró bien ese frente.

Compilé con `DATOS_LOCALES=1 npx astro build` antes de cada push, subí los dos
commits, esperé el deploy y verifiqué en producción: las tres páginas sirven
H1 y H2 en el HTML, los enlaces nuevos están en `/experiencias/` y en la home
y no están en `/pt-br/`, y con un navegador real (Playwright) confirmé que
React sigue montando en `/aike` y `/prestadores`, reemplaza el bloque y no
tira ningún error. Avisé por IndexNow: Yandex aceptó las 241 URLs, Bing sigue
en 403 por el sitio sin reclamar.

**Qué mido como resultado esperado:** que `/aike`, `/prestadores` y
`/calendario-fauna/` empiecen a aparecer en Bing y DuckDuckGo, donde hoy no
pueden posicionar porque esos buscadores no ejecutan JavaScript — y en Google,
que `/prestadores` gane posiciones para "sumar mi agencia de turismo" y
parecidas, que es la búsqueda que capta prestadores nuevos. De los enlaces
internos, que `/cuotas` y `/ecosistema` pasen de "descubierta por el sitemap"
a indexadas: ahora tienen ~215 enlaces internos cada una en vez de cero.

**Qué quedó pendiente:** del 7 queda la parte de rendimiento puro (Tailwind
por CDN compilando en el navegador en las páginas de `public/`, imágenes
pesadas en las guías), que conviene hacer de a una página por corrida; y hay
que tener presente que el CDN de Tailwind también está en
`public/patagonia-experiencias.html`, que es zona prohibida. Los enlaces que
puse dentro del bloque de `/aike` y `/prestadores` desaparecen del DOM cuando
React monta, así que valen para el HTML crudo y para los buscadores que no
renderizan, no como enlazado interno para Google. Y lo de siempre: Bing sigue
sin reclamar y las 147 no indexadas siguen necesitando Search Console.

### 02/11/2026 — Las 5 fichas nuevas: description en español y versión pt-BR a mano

Arranqué por el mantenimiento obligatorio y esta vez sí había trabajo: el
sitemap pasó de 241 a 246 URLs y el cruce contra `meta-es.json` dio 5 fichas
nuevas sin description escrita — cuatro de Ushuaia (pingüinos de Isla Martillo
en barco pequeño, Puerto Almanza con la Ruta de la Centolla, y dos del Parque
Nacional Tierra del Fuego) y una de El Calafate (tour alternativo al Glaciar
Moreno). El respaldo automático las cubría, pero mal: tres cortaban con puntos
suspensivos y la del Glaciar Moreno publicaba "Descripción Salimos temprano…",
porque ese prestador arranca el texto con un `<h3>Descripción</h3>` y el
recorte se come el encabezado como si fuera la primera palabra de la oración.
Las escribí a mano, 126–140 caracteres cada una.

El trabajo grande de la corrida fue el otro lado: **ninguna de las 5 tenía
página en portugués**, y Ushuaia y El Calafate son los dos destinos de la
Patagonia que más busca un brasileño. Las traduje a mano directamente en
`src/data/traducciones-pt.json` — título, meta description de 137–141
caracteres, cuerpo completo, destino, categoría, duración, texto alternativo y
3 FAQ por ficha — usando las palabras con las que se busca en Brasil
("passeio", "pinguins", "observação de pinguins da Isla Martillo", "trilha",
"Parque Nacional Terra do Fogo", "Trem do Fim do Mundo"), no una traducción
literal del español. Sólo datos: no se tocó el template, ni precio, ni seña, ni
checkout, ni Make. Compilé contra Firestore real (227 páginas, build limpio),
subí, esperé el deploy y verifiqué en producción: las 5 URLs nuevas en
`/pt-br/experiencias/` dan 200, el sitemap pasó a 251 URLs, las 5 fichas en
español sirven la description escrita y el hreflang es recíproco en los dos
sentidos. El JSON-LD de las nuevas en portugués sale completo (Organization,
Product con `offers`, BreadcrumbList y FAQPage con 3 preguntas). Avisé por
IndexNow: Yandex aceptó, Bing sigue en 403.

**Qué mido como resultado esperado:** que las 5 fichas nuevas aparezcan en
Google Brasil para búsquedas como "passeio pinguins Ushuaia", "Parque Nacional
Terra do Fogo passeio" y "Perito Moreno passeio alternativo", que hoy el sitio
no puede capturar porque no tenía una sola página de esos destinos en
portugués; y en español, que la ficha del Glaciar Moreno deje de mostrar un
snippet que empieza con la palabra "Descripción".

**Qué encontré y no toqué:** medí por fin el pendiente de los slugs repetidos y
es peor de lo que decía la bitácora. Firestore tiene 113 tours activos y el
sitio publica 98 fichas: **15 tours no tienen página en ninguna parte** porque
dos prestadores cargaron el mismo tour con el mismo título y la URL se arma
desde el título. No es sólo contenido duplicado: son 15 productos que no se
pueden encontrar ni reservar. Hay un caso (`navegacion-rio-grande-full-day`)
que es el mismo prestador cargado dos veces, para borrar en el admin, y dos
casos que publican precios distintos según cuál gane (`piedra-parada`
$250.000 contra $210.000, `peninsula-valdes` $150.000 contra $160.000 y además
con distinta localidad). Quedó todo en "Para Marcelo" con los 15 slugs, los ids
y los precios: el arreglo del lado del código toca `src/lib/contenido.js`, que
es zona prohibida, y además hace falta decidir qué prestador recibe la reserva.

**Qué quedó pendiente:** 34 de las 98 fichas siguen sin versión en portugués, y
ahí está Punta Tombo, que para el mercado brasileño es tan fuerte como
Península Valdés ("pinguins Punta Tombo"). Lo anoté como pendiente 4 con la
lista completa y el método: 5 fichas por corrida, escritas a mano. Y anoté un
pendiente nuevo (el 8): las 98 fichas en español no publican FAQPage, porque
las preguntas sólo existen en el archivo de traducciones; hace falta un
`faq-es.json` espejo.

### 02/11/2026 (segunda parte) — Una URL por prestador

Marcelo contestó la pregunta que había quedado abierta a la mañana: cada
prestador tiene su URL propia. Antes de tocar nada confirmé dos cosas que
cambiaban el diseño del arreglo. La primera: el slug que usa el botón
"Reservar" no es el de la página, es `slugReserva`, que `contenido.js` ya
calcula desambiguando los títulos repetidos (`valle-de-cholila-2`), así que el
checkout no se entera de este cambio y no hubo que tocarlo. La segunda: el que
se queda con la URL ya indexada **no** se puede elegir por ID ni por orden
alfabético. Lo probé: con un `sort` por ID dos fichas ya indexadas cambiaban de
prestador, de precio y de título (`valle-de-cholila` y la portada centro de Los
Alerces), porque Firestore devuelve los documentos en orden de bytes
—mayúsculas antes que minúsculas— y Astro resuelve el choque de rutas
quedándose con el último de la lista tal como viene. La regla quedó escrita en
el archivo: **no ordenar**; gana el último del grupo en el orden de llegada,
que es exactamente el que se publica hoy.

El arreglo es una capa nueva, `src/lib/slugs.js`, aplicada en los seis lugares
que listan o enlazan fichas (ficha, listado, guías, sitemap de imágenes,
llms.txt y el catálogo de AIKE) más la capa pt. `contenido.js` no se tocó: la
fórmula de venta y el `slugReserva` quedaron intactos. Las fichas que no tienen
la URL limpia llevan el prestador en el `<title>` en lugar del sufijo del
lugar: si el título se alargaba, Google lo cortaba justo donde estaba la
diferencia. Y les escribí las 14 meta descriptions a mano, porque si no caían
al respaldo automático y una publicaba la lista de rodados de bicicletas del
prestador.

La verificación fue la parte más larga y era la que importaba: bajé las 98
fichas en español y las 64 en portugués de producción **antes** de subir,
comparé una por una contra el build nuevo (título, description, canonical,
precio y link de reserva) y el diff dio cero en las dos lenguas; después del
deploy volví a bajar las 14 nuevas y una muestra de 40 ya indexadas y volvió a
dar cero. Entre las 112 fichas no quedó ningún título ni ninguna description
duplicada. El sitemap pasó de 251 a 265 URLs y las 14 nuevas entraron con
canonical propio y enlazadas desde el listado de `/experiencias/`; las guías
con bloque de fichas pasaron de 34 a 38, porque ahora hay oferta publicada en
lugares que antes quedaban tapados por el duplicado. Avisé por IndexNow:
Yandex aceptó las 178 URLs, Bing sigue en 403.

**Qué mido como resultado esperado:** 14 productos que no se podían encontrar
ni reservar ahora tienen página, sitemap y enlaces internos. Son tours de
Esquel, Trevelin, Los Alerces, Cholila, Gualjaina, Corcovado y Península
Valdés, todos con intención de compra. No espero que le resten posiciones a sus
hermanas: cada una tiene título y description propios, y lo que antes había era
una sola página, no dos compitiendo.

**Qué quedó pendiente:** las 14 fichas nuevas no tienen versión en portugués
—las traducciones se buscan por el slug, así que necesitan entrada propia con
su slug nuevo—, con lo cual el pendiente de cobertura pt pasó de 34 a 48
fichas. Y quedaron dos cosas para el admin, anotadas en "Para Marcelo": el tour
de MerakiSur cargado dos veces (que el sitio ya publica una sola vez, pero
conviene borrar) y las dos fichas hermanas que ahora muestran precios distintos
en Google para lo que parece el mismo tour.

### 03/11/2026 — Cinco fichas de fauna y Ushuaia en portugués de Brasil

Arranqué por el mantenimiento de cada corrida (pendiente 12): crucé las 112
fichas en español del sitemap de producción contra las claves de
`src/data/meta-es.json` y de `src/data/traducciones-pt.json`. **Meta
descriptions: 112 de 112, cero faltantes** — el admin no publicó fichas nuevas
desde el 02/11, así que no había nada que escribir. Cobertura pt: faltaban 48.

Con eso libre, trabajé el pendiente 3 (cobertura en portugués) y traduje las 5
de más impacto para Brasil: Punta Tombo por los dos prestadores, Punta Loma con
city tour, la trilha de la Laguna Esmeralda y Sabores do Beagle. Las dos
primeras importan más de lo que parece: `pinguins Punta Tombo` es una de las
búsquedas de fauna más fuertes del mercado brasileño y el sitio no tenía
**ninguna** página en portugués de Punta Tombo. De paso quedaron cubiertos los
dos destinos de Ushuaia que faltaban del lado del trekking y la gastronomía.

Un hallazgo del método que conviene no volver a averiguar: el cuerpo en español
de cada ficha **no hay que raspárselo al HTML de producción** —el JSON-LD lo
recorta a 300 caracteres y el texto visible viene mezclado con los bloques de
"Seguí explorando"—. Se lee entero con la API REST pública de Firestore que ya
usa `src/lib/contenido.js` (mismo endpoint y misma clave que
`scripts/traducir-pt.mjs`), y de ahí sale también el `hash` de la huella, que
hay que escribir en la entrada para que el script no pise después lo que se
escribió a mano. Y para verificar de verdad conviene correr `npx astro build`
**sin** `DATOS_LOCALES=1`: con los datos locales se generan 9 páginas y las
nuevas de `/pt-br/` no aparecen; con Firestore se generan las 246 y se puede
comprobar página por página.

El hallazgo que sí abre pendiente nuevo es el 4: **las 14 fichas con sufijo de
prestador no pueden tener página en portugués por cómo está escrito el código**,
no por falta de traducción. `obtenerExperienciasPt()` filtra por
`esFichaPrincipal` y las traducciones están indexadas por el slug base, así que
`peninsula-valdes-sussanich-turismo`, `piedra-parada-merakisur`, las 6 de
MerakiSur en Los Alerces y Ruta Galesa y las demás hermanas quedan fuera de
`/pt-br/` aunque se las traduzca. Son varias de los destinos que más se buscan
desde Brasil. El arreglo es chico y del lado de Astro (indexar por slug único),
pero toca la capa que decide qué se publica en portugués, así que va en su
propia corrida y con la misma verificación antes/después que se usó el 02/11.

Resultado esperado: 5 URLs nuevas en portugués para búsquedas de alto volumen
en Brasil que hasta hoy no tenían ninguna página del sitio compitiendo. Se mide
en Search Console (cuando esté conectado) por impresiones de `/pt-br/` en
consultas con "pinguins", "Punta Tombo", "lobos marinhos", "Laguna Esmeralda" y
"Puerto Almanza", y por el total de páginas pt indexadas: 64 → 69. IndexNow:
Yandex aceptó las 69 URLs pt; Bing sigue devolviendo 403 hasta que Marcelo
reclame el sitio en Bing Webmaster Tools. Quedó pendiente: 29 fichas traducibles
a mano (de a 5 por corrida) y las 14 trabadas por el pendiente 4.

### 03/11/2026 (segunda parte) — Las fichas hermanas ya pueden vivir en portugués

Marcelo aprobó el pendiente 4 que había quedado abierto en la corrida de la
mañana, así que esta corrida lo resolvió. El cambio de código es chico y la
parte que importa es que se pudo probar que **no mueve nada**: con el cambio
aplicado y sin tocar los datos, el build genera las 246 páginas byte a byte
idénticas al build anterior (sólo cambian los timestamps del sitemap y del
catálogo de `/aike`). Eso es lo que dejaba tranquilo para tocar la capa que
decide qué se publica en `/pt-br/`.

Lo más valioso de la corrida no era lo que estaba previsto. Al cruzar cada
traducción contra las dos fichas de su grupo apareció que **la página en
portugués de Península Valdés estaba emparejada con la ficha equivocada**: el
texto es el de Sussanich (sale de Puerto Pirámides, 11 h) y la ficha a la que
estaba atada es la de Forastero (Puerto Madryn, 10 h), así que la página
publicaba el itinerario de uno con el precio y el botón de reserva del otro.
Viene así desde el 02/11, cuando cada prestador pasó a tener su URL: la
traducción estaba indexada por el slug del grupo y ese slug cambió de dueño.
Es la página de portugués del destino más buscado de la Patagonia desde Brasil,
y el error no se ve mirando la página: hay que comparar el texto contra las dos
fichas en español. Se arregló mudando la entrada a la clave de Sussanich **sin
cambiar el `slugPt`**, así que la URL indexada no se pierde y ahora describe,
cobra y reserva el tour correcto; Forastero quedó con página pt propia. Busqué
el mismo error en los otros 13 grupos comparando números y nombres propios
—que no cambian al traducir— y era el único caso.

El método para esa verificación conviene no volver a inventarlo: comparar la
traducción contra cada ficha hermana por coincidencia de tokens invariantes
(números y palabras con mayúscula inicial) y quedarse con la que puntúa más
alto. Da un falso positivo cuando el texto de una hermana es un prefijo del de
la otra, que es lo que pasó con `rafting-en-corcovado`: ahí la traducción está
bien emparejada pero **está incompleta**, se corta antes de "LA ACTIVIDAD
INCLUYE", y quedó anotada como primer caso concreto del pendiente 5.

Después escribí las 5 traducciones de hermanas con texto propio, priorizando
por lo que busca un brasileño: Península Valdés de Forastero (ballenas, el
destino nº 1), Los Alerces día completo de MerakiSur (parque UNESCO, el alerce
de 500 años y el Glaciar Torrecillas desde la orilla), Piedra Parada y el
cañadón La Buitrera, el Valle de Cholila con el Museo Leleque y la cabaña de
Butch Cassidy, y Trevelin por la Ruta 259 con el molino, Nant y Fall y las
viñas. De las 14 hermanas, 8 tienen texto propio: quedan 3 sin traducir
(`lago-bagillt-merakisur`, `panoramicas-de-esquel-merakisur`,
`rafting-en-corcovado-merakisur`) y 6 que **no** se traducen porque repiten
palabra por palabra el texto de su principal.

Resultado esperado: 5 URLs nuevas en portugués, 4 de ellas de prestadores que
hasta hoy no tenían ninguna página en Brasil, y una página en el destino más
buscado del mercado que dejó de contradecirse a sí misma. Se mide en Search
Console por impresiones de `/pt-br/` en consultas con "Península Valdés",
"baleias", "Los Alerces", "Piedra Parada" y "Trevelin", y por páginas pt
indexadas: 69 → 74. IndexNow: Yandex aceptó las 74 pt y las URLs de Valdés en
los dos idiomas; Bing sigue en 403 hasta que Marcelo reclame el sitio.
Quedó pendiente: 32 fichas traducibles a mano (de a 5 por corrida) y la
decisión de catálogo de los 6 pares con texto repetido.

### 04/11/2026 — Glaciares y aves en portugués, y la pt de rafting que no decía qué incluye

Arranqué por el mantenimiento (pendiente 12): crucé las 112 fichas en español
del sitemap de producción contra `meta-es.json` y `traducciones-pt.json`. **Meta
descriptions: 112 de 112**, nada que escribir —el admin no publica fichas nuevas
desde el 02/11—. Cobertura pt: faltaban 38.

Con eso libre trabajé el pendiente 3 y traduje las 5 de más impacto para Brasil:
las dos de glaciares del Parque Nacional Los Alerces (trekking al Glaciar
Torrecillas y Expedición Menéndez, que combina el alerzal milenario con el
glaciar) y las dos de observación de aves (el full day de Los Alerces más Piedra
Parada, y el half day de la Laguna La Zeta en Esquel, con sus 150 especies
censadas). El glaciar es la búsqueda que sigue a los pingüinos y las ballenas en
el mercado brasileño, y el sitio no tenía **ninguna** página en portugués de
glaciares de Chubut. Birdwatching es nicho pero de intención altísima y casi sin
competencia en portugués. La quinta fue Lagos Off Road de Ushuaia: 4x4 por el
Paso Garibaldi hasta los lagos Escondido y Fagnano, que es uno de los paseos que
el brasileño compra sí o sí cuando va a Ushuaia, y hasta hoy sólo existía en
español.

Lo que más valor tuvo no fue lo previsto. Aproveché para cerrar el caso concreto
que el 03/11 había quedado anotado en el pendiente 5: la página en portugués de
`rafting-en-corcovado` **se cortaba justo antes de "LA ACTIVIDAD INCLUYE"**, así
que un brasileño leía la descripción del río y no se enteraba de que el precio
incluye casco, remo, chaleco, neoprene, transfer de vuelta y refrigerio. Ahora
traduce la ficha entera, incluida la opción con almuerzo y el servicio de
fotógrafo. De paso: tenía el `hash` viejo (`778a8cc1…` contra el
`b1714611…` de la huella actual), así que si alguna vez corre
`scripts/traducir-pt.mjs` con la clave de API, le pasaba por arriba la máquina a
lo escrito a mano. Quedó con el hash correcto.

Para la próxima corrida del pendiente 5 dejé anotado el método, que es lo que
faltaba: comparar el largo del `descricao` en portugués contra el largo del
cuerpo en español de Firestore —una traducción sana queda entre el 90% y el 115%
del original— y chequear que los bloques en mayúsculas del original ("NO
INCLUYE", "SUGERENCIAS") tengan equivalente. Con eso se barren de una las 57
traducciones viejas que salieron del script, sin leerlas una por una.

Resultado esperado: 5 URLs nuevas en portugués en búsquedas que el sitio no
disputaba y una sexta que pasó a vender lo que incluye. Se mide en Search
Console (cuando esté conectado) por impresiones de `/pt-br/` en consultas con
"glaciar Torrecillas", "Parque Nacional Los Alerces", "observação de pássaros
Patagônia", "Lago Fagnano", "Paso Garibaldi Ushuaia" y "rafting Patagônia", y
por el total de páginas pt indexadas: 74 → 79. Sitemap: 275 → 280 URLs.
IndexNow: Yandex aceptó las URLs nuevas; Bing sigue en 403 hasta que Marcelo
reclame el sitio en Bing Webmaster Tools. Quedó pendiente: 27 fichas traducibles
a mano (de a 5 por corrida) y la decisión de catálogo de los 6 pares con texto
repetido.


### 06/11/2026 — Vuelo panorámico, astroturismo y paquetes en portugués; y el barrido del pendiente 5

Arranqué por el mantenimiento (pendiente 12): 112 fichas en español en el
sitemap de producción, **112 de 112 con meta description escrita a mano**, nada
que corregir — el admin no publica fichas nuevas desde el 02/11. Cobertura pt:
faltaban 33.

Con eso libre trabajé el pendiente 3, pero antes de traducir las cinco que la
bitácora tenía anotadas **las leí contra su ficha principal en Firestore, y tres
de las cinco no había que traducirlas**: `lago-bagillt-merakisur` es el texto de
LIMITS palabra por palabra salvo el último párrafo, `rafting-en-corcovado-merakisur`
es la primera mitad del texto de LIMITS (sin el bloque de qué incluye, que es
justo lo que el 04/11 arreglamos en la otra) y `panoramicas-de-esquel-merakisur`
repite el párrafo de LIMITS y le suma recomendaciones propias. Traducirlas era
meter en portugués el mismo duplicado que en español estamos tratando de evitar.
Quedaron anotadas así en el pendiente 3, con la única que vale la pena
(`panoramicas-de-esquel-merakisur`) colgada de la decisión de catálogo.

Lo mismo pasó con las dos de astroturismo: `astroturismo-y-aventura-en-lago-rosario`
y `astroturismo-en-lago-rosario-lodge` son **el mismo paseo cargado dos veces**
—mismo lodge a 48 km de Esquel, mismas tres actividades a elección, mismo cierre
con cena— y no las agrupa `slugs.js` porque tienen títulos distintos, así que no
estaban en la lista de duplicados. Tradujimos **sólo la versión larga** y el par
quedó anotado en "Para Marcelo".

Las cinco que sí se publicaron: **vuelo panorámico de Trevelin** (lo de más
impacto que quedaba: "voo panorâmico" tiene volumen en Brasil y el sitio no
tenía ninguna página aérea en portugués), **astroturismo en Lago Rosario Lodge**
(cielo austral, nicho sin competencia en portugués), los **dos paquetes de 3
noches** —Mini Ski Week en La Hoya y el de peonías en Trevelin— que son las dos
primeras páginas en portugués con un paquete cerrado de varios días, y **Cantina
Marcelino**, en el puerto de Rawson: no es gran búsqueda por sí misma, pero cae
en el circuito Madryn–Valdés–Punta Tombo que el brasileño hace sí o sí, y las
otras seis gastronómicas que faltan son todas de Comodoro, que no es destino
brasileño. De paso: la ficha del vuelo está cargada en el admin con la categoría
`trekking`; en portugués se publicó como "passeios aéreos" y el arreglo del lado
español quedó anotado para Marcelo.

Después corrí el barrido que el 04/11 había quedado planteado para el pendiente
5: comparar el largo del `descricao` en portugués contra el del cuerpo en
español, ficha por ficha. **Dieron seis casos por debajo del 90%**, el peor
`tour-alternativo-al-glaciar-moreno` con 64%. Verifiqué los tres peores y
**ninguno está cortado**: los tres terminan donde termina el español. Lo que
hacen es resumir — la máquina condensó párrafos enteros, así que la página en
portugués dice lo mismo con menos detalle y con menos de las palabras que el
brasileño escribe en Google. El método entonces no detecta truncado, detecta
condensación; el caso cortado del 04/11 se veía por el bloque en mayúsculas
faltante, no por el ratio. Eso quedó corregido en el pendiente 5, con las tres
de más valor para reescribir identificadas: `peninsula-valdes`,
`pinguinera-punta-tombo` y `tour-alternativo-al-glaciar-moreno`, que son las tres
búsquedas más grandes del mercado brasileño y justo las tres más condensadas.

Resultado esperado: 5 URLs nuevas en portugués, tres de ellas en búsquedas que el
sitio no disputaba (vuelo panorámico, astroturismo, paquetes de varios días). Se
mide en Search Console (cuando esté conectado) por impresiones de `/pt-br/` en
consultas con "voo panorâmico Patagônia", "voo panorâmico Trevelin",
"astroturismo Patagônia", "observação de estrelas Patagônia", "esqui La Hoya",
"pacote esqui Argentina", "campo de peônias Trevelin" y "frutos do mar Playa
Unión", y por el total de páginas pt indexadas: 79 → 84. Sitemap: 280 → 285
URLs. Quedó pendiente: 18 fichas traducibles (las de arriba de la lista valen
poco para Brasil, así que el pendiente 5 —reescribir las tres grandes
condensadas— rinde más que seguir traduciendo), la decisión de catálogo de los 6
pares con texto repetido y la del par de astroturismo.

### 07/11/2026

Arranqué por el pendiente 6 (reescribir las tres traducciones "condensadas"
que la corrida del 06/11 había identificado: `peninsula-valdes`,
`pinguinera-punta-tombo` y `tour-alternativo-al-glaciar-moreno`) y **antes de
escribir las leí enteras contra el cuerpo en español de Firestore. Las tres
están completas y bien escritas**: dicen todo lo que dice el original
—itinerario, qué incluye, qué no, fauna por época, horarios— con el
vocabulario que usa un brasileño. El ratio bajo que las había marcado no viene
de que falte portugués, viene de que el español es verboso: el de El Calafate
llega envuelto en `<div>` y con repeticiones, y los de Valdés y Punta Tombo
tienen frases larguísimas que en portugués quedan más cortas diciendo lo mismo.
Encima dos de las tres son de las que escribimos a mano el 03/11. Conclusión
anotada en el pendiente 6: **el ratio de largos no sirve como señal en este
sitio** y hoy no hay ninguna traducción identificada para reescribir. Reescribir
esas tres habría sido gastar una corrida en mover texto bueno.

Con eso descartado busqué de dónde sale el crecimiento en Brasil y apareció un
agujero más grande que cualquiera de los pendientes abiertos: **`/pt-br/` eran
84 fichas de venta y cero contenido informativo**. En español tenemos 60 guías
de viaje más 7 páginas informativas; en portugués, nada. Y el brasileño que
todavía no compró no busca "excursão Península Valdés": busca "melhor época
para ver baleias em Puerto Madryn", "quando ver pinguins em Punta Tombo", "o
que fazer em Puerto Madryn". En toda esa capa de la búsqueda no existíamos.

Hice la primera: **`/pt-br/melhor-epoca-fauna-patagonia/`**, el calendario de
fauna en portugués, con las 33 especies, la tira de 12 meses de cada una, mejor
época, dónde encontrarla, el dato, el bloque de qué está en su auge mes por mes
y el enlace a las fichas pt que la ven (18 fichas enlazadas; las 44 referencias
del archivo de fauna resuelven todas). FAQPage con las seis preguntas reales
del mercado, BreadcrumbList, y hreflang recíproco con `/calendario-fauna/`, a
la que le faltaban los `<link rel="alternate">` y se los agregué. **La decisión
de diseño importante: los datos salen del mismo `public/datos-fauna.json` que
usa la página en español**, así que las dos lenguas no se pueden desincronizar;
lo único nuevo es `src/data/fauna-pt.json` con los textos traducidos. Si mañana
el calendario en español suma una especie, la página en portugués la publica
sola en cuanto se le escriba su entrada en pt.

De paso, corregí el motivo del pendiente 9: estaba justificado en "las fichas
en español pierden el bloque de preguntas en el resultado de Google", y eso ya
no existe —**Google dio de baja el resultado enriquecido de FAQ para todos los
sitios**—. No hay que sacar el `FAQPage` que ya publican las páginas en
portugués, pero sumarlo en español ya no compra el acordeón en el buscador: lo
que compra es el texto en sí. Con ese motivo más flaco el pendiente baja.

Resultado esperado: entrar a la capa informativa del mercado brasileño, que es
la de más volumen y la que no disputábamos. Se mide en Search Console (cuando
esté conectado) por impresiones de `/pt-br/melhor-epoca-fauna-patagonia/` en
"melhor época para ver baleias", "melhor época Península Valdés", "quando ver
pinguins Punta Tombo", "melhor época para visitar a Patagônia" y "orcas Punta
Norte", y por los clics que esa página derive a las 18 fichas pt que enlaza.
Sitemap: 285 → 286 URLs. IndexNow avisó a Yandex las dos URLs (Bing sigue en
403, pendiente 11).

Quedó pendiente, en orden: las próximas páginas informativas en portugués
(guía de Puerto Madryn y Península Valdés, "o que fazer na Patagônia
argentina", una gastronómica — pendiente 5, con el molde ya probado), las 18
fichas traducibles de bajo valor del pendiente 3, y las decisiones de catálogo
de "Para Marcelo", que son las que siguen frenando los pendientes 1, 2 y 4.

### 08/11/2026

Pendiente 5, segunda página informativa en portugués: **la guía de destino de
Puerto Madryn y Península Valdés**, en `/pt-br/o-que-fazer-em-puerto-madryn/`.
El calendario de fauna del 07/11 resolvió el "cuándo viajar"; esta resuelve la
otra mitad de la búsqueda informativa, que es la más grande del destino: "o que
fazer em Puerto Madryn", "quantos dias ficar", "como ir de Puerto Madryn a
Península Valdés", "precisa alugar carro em Puerto Madryn", "Puerto Madryn ou
Puerto Pirámides". Esas consultas no las disputaba nadie de nuestro lado:
`/puerto-madryn` existe en español, vive en `public/` y nunca se tradujo.

La página tiene por qué el destino, las cuatro temporadas del año (con el
criterio de que setiembre–noviembre es la ventana más completa), seis bloques
de qué hacer, un roteiro de 4 días con el orden de los días explicado, cómo
llegar desde Brasil y 8 preguntas frecuentes. **La decisión de diseño
importante, igual que en el calendario: los enlaces a los paseos no son una
lista escrita a mano, salen de `obtenerExperienciasPt()`.** Se enlaza por el
slug español de la ficha y la página resuelve el slug portugués sola: una
ficha sin traducir no se enlaza y no deja un 404, y la que se traduzca mañana
aparece sin tocar la guía. Hoy quedan 13 fichas pt enlazadas, todas verificadas
en producción con 200, de todo el circuito Madryn–Valdés–Punta Tombo–Rawson–
valle galés. Lleva `TouristDestination`, `FAQPage` y `BreadcrumbList`, y
hreflang recíproco con `/puerto-madryn`, a la que le faltaban los
`<link rel="alternate">` y se los agregué. Enlazada desde `/pt-br/`, desde el
listado pt y desde el calendario de fauna en portugués, que ahora cierra
mandando a esta.

De paso, revisando los slugs para armar los enlaces, apareció una errata que
estaba publicada e indexada: la ficha costera de El Doradillo se servía en
`/pt-br/experiencias/doradillo-avistagem-baleias-puerto-madrid/`. El script de
traducción había escrito **"madrid" en vez de "madryn"**, justo en la palabra
que esa página necesita para posicionar en Brasil. Corregí el `slugPt` y agregué
dos reglas 301 en `public/_redirects`; verificado: la nueva sirve 200 y la vieja
responde 301. Después barrí los otros 83 `slugPt` buscando palabras en español
y erratas de destino: los dos sospechosos que quedaron son nombres propios
("Delicias de la Fuente", "Nant y Fall") y se quedan como están. Sumé el
barrido al pendiente 13, que es el de mantenimiento de cada corrida.

Resultado esperado: entrar a la capa informativa de la búsqueda del destino más
buscado del sitio en el mercado brasileño, que es también la que alimenta las
fichas. Se mide en Search Console (cuando esté conectado) por impresiones de
`/pt-br/o-que-fazer-em-puerto-madryn/` en "o que fazer em Puerto Madryn",
"quantos dias ficar em Puerto Madryn", "Puerto Madryn Península Valdés",
"como ir de Puerto Madryn a Península Valdés" y "Puerto Madryn vale a pena", y
por los clics que derive a las 13 fichas pt que enlaza. Sitemap: 286 → 287 URLs.
IndexNow avisó a Yandex las 85 URLs de `/pt-br/` y las dos de Puerto Madryn en
español (Bing sigue en 403, pendiente 11: le falta reclamar el sitio en Bing
Webmaster Tools).

Quedó pendiente, en orden: las próximas informativas en portugués ("o que fazer
na Patagônia argentina" como puerta de entrada general, una gastronómica y,
más abajo, una de Esquel y Trevelin, que tiene 25 fichas pt publicadas —más que
Madryn— y ninguna página informativa), las 18 fichas traducibles de bajo valor
del pendiente 3, y las decisiones de catálogo de "Para Marcelo", que son las que
siguen frenando los pendientes 1, 2 y 4.

### 09/11/2026

Arranqué por lo que pedía el pendiente 11: reprobar IndexNow en Bing antes de
tocar nada más. Sigue en **403** en los dos endpoints, 24 horas después del
reintento del 08/11 y con la clave sirviendo 200 en la raíz. Eso descarta la
explicación de "tarda unas horas desde el alta", así que dejo de reintentar a
ciegas y lo pasé a "Para Marcelo" con el pedido concreto: el token del archivo
`BingSiteAuth.xml` de Bing Webmaster Tools, que es la verificación determinista
y no depende de que la importación desde Search Console haya quedado bien.

El trabajo grande de la corrida fue el primero del pendiente 5: **la puerta de
entrada general en portugués**, `/pt-br/o-que-fazer-na-patagonia-argentina/`.
Es la consulta más amplia del mercado brasileño y la única capa de la búsqueda
que todavía caía en la home, que es comercial. La página explica primero el
dato que define el viaje —el tamaño, y que ninguna semana alcanza para más de
una región—, después las ocho regiones una por una con los días que pide cada
una, las cuatro ventanas de temporada, cuatro roteiros (7, 10, 15 y 20+ días),
cómo llegar desde Brasil con los cuatro aeropuertos, y 8 FAQ con las preguntas
reales del mercado. Usé el mismo molde que ya funcionó dos veces: Astro, los
enlaces a paseos salidos de `obtenerExperienciasPt()` —así que **36 fichas pt
quedaron enlazadas y las 36 sirven 200**—, `TouristDestination` + `FAQPage` +
`BreadcrumbList`, y hreflang recíproco con `/que-hacer-patagonia/` agregado a
mano en el `<head>` de la página española. La enlacé desde `/pt-br/` con una
tarjeta destacada arriba de las otras dos, y desde el calendario de fauna, la
guía de Madryn y el listado pt: no queda aislada y ahora `/pt-br/` tiene una
jerarquía informativa de tres niveles (país → destino → calendario) en lugar
de dos páginas sueltas.

De paso corrí el mantenimiento del pendiente 13 contra el sitemap de
producción: **112 de 112 meta descriptions escritas**, 84 traducciones pt en
pie, ningún `slugPt` con erratas nuevas. Dejé anotado en "Hecho" el método
correcto, porque probé hacerlo con un script propio que reimplementaba el
armado de slugs y da falsos positivos: el sitemap publicado es la verdad.

Resultado esperado: entrar a la capa de "todavía no sé a dónde voy" del mercado
brasileño, que es la de más volumen y la que después alimenta las guías de
destino y las fichas. Se mide en Search Console (cuando esté conectado) por
impresiones de `/pt-br/o-que-fazer-na-patagonia-argentina/` en "o que fazer na
Patagônia argentina", "roteiro Patagônia argentina", "quantos dias na
Patagônia", "melhor época para visitar a Patagônia" y "Patagônia argentina é
caro", y por los clics que derive a las tres regiones con más fichas pt
publicadas. Sitemap: 287 → **288 URLs**. IndexNow avisó a Yandex las 87 URLs
de `/pt-br/`.

Quedó pendiente, en orden: la informativa de **Esquel y Trevelin** en portugués
(25 fichas pt publicadas, más que Madryn, y ninguna página informativa), la
gastronómica, las 18 fichas traducibles de bajo valor del pendiente 3, y las
decisiones de catálogo de "Para Marcelo", que son las que siguen frenando los
pendientes 1, 2 y 4.

### 10/11/2026

Trabajé lo que seguía en el pendiente 5: **la guía de destino de Esquel,
Trevelin y el Parque Nacional Los Alerces en portugués**,
`/pt-br/o-que-fazer-em-esquel-e-trevelin/`. El dato que la ordenaba por
encima de la gastronómica es que **la cordillera de Chubut es el bloque con
más fichas en portugués de todo el sitio** —la página terminó enlazando 32,
contra 13 de la guía de Madryn— y hasta hoy no tenía ni una página
informativa en portugués: toda la búsqueda de "o que fazer em Esquel",
"Parque Nacional Los Alerces como visitar", "La Hoya esqui", "trem La
Trochita" y "Trevelin tulipas" caía en la home, que es comercial.

Mismo molde que las tres anteriores —Astro, nada de duplicar los 29 KB de
HTML de `/esquel-trevelin`, enlaces salidos de `obtenerExperienciasPt()`,
`TouristDestination` + `FAQPage` + `BreadcrumbList`, hreflang recíproco
agregado a mano en el `<head>` de la española— con dos cosas propias. La
primera es de contenido: la página dice algo que la versión en español no
dice y que define el viaje, que **el invierno cierra trechos del parque y la
navegación del alerzal normalmente no opera**, así que nieve y parque no son
la misma visita y hay que elegir. La segunda es de método: **se enlaza un solo
paseo por cada grupo de fichas duplicadas de "Para Marcelo"**. Tenía a mano
las dos de cada grupo y enlazar las dos habría sido reforzar desde una página
nueva la competencia interna que los pendientes 2 y 4 están tratando de
cerrar. Las 32 fichas enlazadas verificadas con 200 en producción.

De paso corrí el mantenimiento del pendiente 13 contra el sitemap de
producción: **112 de 112 meta descriptions escritas**, 84 traducciones pt en
pie, ninguna página pt huérfana en el sitemap y las mismas 28 fichas sin
traducir que el 06/11 (el admin no publicó fichas nuevas). El barrido de
slugs encontró un caso nuevo, anotado en el pendiente 13:
`rota-galesa-represa-futaleufu-trevelin-2`, donde el `-2` se comió el "campo
de peônias" que es justo lo que distingue a esa ficha de su hermana. No lo
toqué en esta corrida —cambiar un slug publicado pide su 301 y la regla es
una cosa por corrida, bien hecha— pero queda con el arreglo escrito. También
quedó anotado el falso positivo del método de cruce, que me costó una pasada:
el patrón `/experiencias/<slug>/` matchea también las 84 de `/pt-br/`.

Resultado esperado: cubrir la capa informativa del segundo destino del
mercado brasileño, que es el que más oferta traducida tiene y el que menos
contenido propio tenía. Se mide en Search Console (cuando esté conectado) por
impresiones de `/pt-br/o-que-fazer-em-esquel-e-trevelin/` en "o que fazer em
Esquel", "Parque Nacional Los Alerces", "La Hoya esqui", "Trevelin tulipas",
"quantos dias em Esquel" y "Esquel ou Bariloche", y por los clics que derive a
las 32 fichas pt que enlaza. Sitemap: 288 → **289 URLs**. IndexNow avisó a
Yandex las tres tandas (Esquel, Trevelin y las informativas); **Bing sigue en
403 por tercer día**, así que se deja de reintentar hasta que llegue el token
XML (pendiente 11).

Quedó pendiente, en orden: la informativa **gastronómica** en portugués ("o
que comer na Patagônia"), que además le daría por fin una página de la que
colgar a las 14 fichas de restaurantes y bares que hoy están sueltas; después
Ushuaia; el arreglo del slug `-2` con su 301; las 18 fichas traducibles de
bajo valor del pendiente 3; y las decisiones de catálogo de "Para Marcelo",
que son las que siguen frenando los pendientes 1, 2 y 4.

### 11/11/2026

Trabajé lo que seguía en el pendiente 5: **la guía gastronómica en portugués**,
`/pt-br/o-que-comer-na-patagonia/`. Lo que la ordenaba por encima de Ushuaia
son dos cosas. La primera es el tipo de búsqueda: la gastronómica es
informacional pura y el brasileño la hace antes de elegir fecha ("o que comer
na Patagônia", "comida típica da Patagônia argentina", "quanto custa comer na
Argentina", "onde comer em Puerto Madryn", "chá galês Gaiman"), y ahí no
existíamos en portugués. La segunda es de estructura interna: había **15 fichas
de restaurantes, cafés, cantinas y cervecerías ya traducidas** —12 de Trelew y
el valle galés, 3 de Madryn y Playa Unión— que no colgaban de ninguna página
informativa. Eran hojas sueltas: recibían el enlace del listado y nada más.
Ahora tienen padre, y con los 5 paseos gastronómicos del catálogo (té galés de
Gaiman dentro del tour del valle inferior, rota da centolla de Puerto Almanza,
Sabores do Beagle y los viñedos de la ruta galesa) la página enlaza **20 fichas
pt, las 20 verificadas con 200 en producción**.

Mismo molde que las cuatro anteriores, con una decisión propia de formato. La
versión en español, `/que-comer-patagonia/`, es una app de 128 KB con filtros
que compilan en el navegador: **no la dupliqué**. Los 34 platos, productos y
experiencias se sirven escritos en el HTML, agrupados en tres bloques con su
mejor época y sus lugares, más una tabla de temporada mes a mes con los 34
ítems. Eso es lo que Google puede leer; los filtros no le aportan nada. Los
datos salen de `src/data/gastronomia-es.json` (copia exacta del array `GASTRO`
de la página española) y `src/data/gastronomia-pt.json` (nombre, mejor época y
el dato de cada ítem en portugués de Brasil), el mismo arreglo que el
calendario de fauna con `datos-fauna.json`. Detalle de peso: la tabla son 34
filas por 12 celdas y con clases de utilidad por celda el HTML se iba a 122 KB;
con cinco reglas de CSS propias quedó en 87 KB.

De contenido, la página dice tres cosas que la versión en español no dice y que
son específicas del lector brasileño: que acá la comida viene para compartir y
que pedir un plato por persona es el error caro del visitante; que la cena
empieza después de las 21 y cómo funcionan el cubierto, la propina y el mate; y
que no hay una cocina patagónica sino cuatro, por los 1.900 km de norte a sur.
`Article` + `FAQPage` + `BreadcrumbList` validados parseando el JSON-LD de
producción, hreflang recíproco verificado en los dos sentidos, y enlace interno
nuevo desde `/pt-br/` —cuarta tarjeta, que además completa el grid de dos
columnas— y desde `/pt-br/experiencias/`.

De paso corrí el mantenimiento del pendiente 13 contra el sitemap de
producción: **112 de 112 meta descriptions escritas**, 84 traducciones pt en
pie, ninguna página pt huérfana en el sitemap y las mismas 28 fichas sin
traducir que el 06/11 (el admin no publicó fichas nuevas desde el 02/11). El
barrido de sufijos numéricos sigue dando un solo caso, el
`rota-galesa-represa-futaleufu-trevelin-2` del 10/11, todavía sin tocar.

Resultado esperado: cubrir la capa de búsqueda gastronómica en portugués, que
es de las que se hacen antes de elegir destino, y darle por fin estructura
interna a las 15 fichas de restaurantes traducidas, que hasta hoy no recibían
enlace de ninguna página informativa. Se mide en Search Console (cuando esté
conectado) por impresiones de `/pt-br/o-que-comer-na-patagonia/` en "o que
comer na Patagônia", "comida típica da Patagônia argentina", "cordeiro
patagônico", "centolla", "chá galês Gaiman" y "quanto custa comer na
Argentina", y por los clics que derive a las 20 fichas pt que enlaza. Sitemap:
289 → **290 URLs**. IndexNow avisó a Yandex las tres tandas (la página nueva,
la española y las 91 de `/pt-br/`); **Bing sigue en 403 por cuarto día** y no
se le dedicó trabajo: queda esperando el token XML de Marcelo (pendiente 11).

Quedó pendiente, en orden: la informativa de **Ushuaia** en portugués (8 fichas
pt, destino caro pero muy buscado por el brasileño); el arreglo del slug `-2`
con su 301; el mantenimiento nuevo del pendiente 14 (`gastronomia-es.json` es
una copia del array que vive dentro de la página en español y las dos pueden
derivar); las 18 fichas traducibles de bajo valor del pendiente 3; y las
decisiones de catálogo de "Para Marcelo", que son las que siguen frenando los
pendientes 1, 2 y 4.

### 12/11/2026

Sexta página informativa en portugués: **la guía de destino de Ushuaia y
Tierra del Fuego**, en `/pt-br/o-que-fazer-em-ushuaia/`. Era el pendiente 5 y
el último de los tres destinos grandes sin cubrir en portugués. Con esto
`/pt-br/` tiene la costa (Madryn y Valdés), la cordillera (Esquel, Trevelin y
Los Alerces) y el sur (Ushuaia), más el país entero, el calendario de fauna y
la gastronomía: la capa informacional ya está, y lo que falta es ancho de
catálogo, no de contenido.

Elegí Ushuaia por la relación entre búsqueda y abandono: es el destino de la
Patagonia argentina con más reconocimiento de marca en Brasil —"fim do mundo"
se vende solo— y teníamos **8 fichas pt publicadas que no colgaban de ninguna
página informativa**. El mismo problema que tenían los restaurantes antes de
la gastronómica del 11/11: hojas sueltas que recibían el enlace del listado y
nada más. Ahora tienen padre, con las 8 enlazadas y las 8 verificadas con 200
en producción.

Mismo molde que las cinco anteriores (Astro, datos del catálogo vía
`obtenerExperienciasPt()` para que una ficha sin traducir no deje un 404, sin
tocar precios ni el botón de reserva) con **dos diferencias que valen para la
próxima corrida**. La primera: **salió sin hreflang**, porque no existe la
página de Ushuaia en español. Es la primera de las seis en esa situación y
quedó como pendiente nuevo, el 15, con la página marcada por dentro
(`alternos = null` y el comentario de dónde engancharla). La segunda: la
página habla de dos cosas que **no vendemos** —la navegación del canal Beagle
y la nieve del Cerro Castor—, que son justo las dos más buscadas del destino.
Las conté igual, diciendo que se contratan en el puerto o en la Avenida Maipú,
porque una guía que las omite no le sirve al lector y la va a abandonar; pero
sin enlace falso, y derivando a lo que sí tenemos, que es Puerto Almanza en
barco chico. **Eso destapó un hueco de catálogo que anoté en "Para Marcelo":**
de los 15 tours de Tierra del Fuego que hay en Firestore sólo 8 están activos,
y entre los 7 inactivos están las dos navegaciones del Beagle. Reactivar una
de esas dos es, por hora de trabajo, la ficha de más valor que queda en todo
el catálogo.

De contenido, el dato que más va a rendir y que no está en ninguna otra página
nuestra: **los pingüinos-gentoo de la Isla Martillo están todo el año**, así
que en julio se ven pingüinos en Ushuaia, cosa que no pasa en Punta Tombo ni
en Valdés, donde el magallánico sólo está de septiembre a marzo. Eso convierte
a Ushuaia en el único destino de fauna de invierno del catálogo, y la página
lo dice tres veces: en el bloque de pingüinos, en el de temporadas y en una
pregunta frecuente. El resto de los nueve bloques son el Parque Nacional y
Lapataia, el Tren del Fin del Mundo, los pingüinos, el Beagle, Laguna
Esmeralda y las trilhas, los lagos Escondido y Fagnano en 4x4, la centolla de
Puerto Almanza, la nieve y Ushuaia como puerta de la Antártida.
`TouristDestination` + `FAQPage` + `BreadcrumbList` validados parseando el
JSON-LD de producción, GA4 y Pixel en pie, y **seis enlaces entrantes nuevos**
—`/pt-br/`, `/pt-br/experiencias/`, la página general (como guía de la región
Tierra del Fuego, en el mismo lugar donde Madryn y Esquel tienen la suya) y el
pie de las guías de Madryn, Esquel y la gastronómica—, los seis verificados en
producción.

De paso corrí el mantenimiento del pendiente 13 contra el sitemap de
producción: **112 de 112 meta descriptions escritas**, 84 traducciones pt en
pie, cero URLs pt huérfanas en el sitemap, cero `slugPt` que falten en el
sitemap y las mismas 28 fichas sin traducir que el 06/11 (el admin no publicó
fichas nuevas desde el 02/11). El barrido de slugs dio el mismo
`rota-galesa-represa-futaleufu-trevelin-2` del 10/11, todavía sin tocar, y
**un hallazgo nuevo**: las tres fichas del Parque Nacional Tierra del Fuego
publican con dos grafías distintas del mismo lugar, una en español
(`...tierra-del-fuego-ushuaia`) y dos traducidas (`...terra-do-fogo...`). No
está roto y arreglarlo cuesta un 301 sobre URLs ya indexadas, así que queda en
prioridad baja; lo que sí sumé al pendiente 13 es buscar grafías
inconsistentes de un mismo topónimo en cada barrido, no sólo erratas y sufijos
numéricos.

Resultado esperado: entrar en la capa informacional de Ushuaia en portugués
—"o que fazer em Ushuaia", "quantos dias em Ushuaia", "melhor época para ir a
Ushuaia", "Ushuaia no inverno", "Ushuaia é caro", "pinguins Ushuaia", "trem do
fim do mundo"—, que es donde el brasileño decide el destino, y darle
estructura interna a las 8 fichas de Tierra del Fuego, que hasta hoy no
recibían enlace de ninguna página informativa. Se mide en Search Console
(cuando esté conectado) por impresiones de `/pt-br/o-que-fazer-em-ushuaia/` en
esas consultas y por los clics que derive a las 8 fichas. Sitemap: 290 →
**291 URLs**. IndexNow avisó a Yandex las dos tandas (las 9 URLs de Ushuaia y
las 5 páginas informativas modificadas); **Bing sigue en 403 por quinto día** y
no se le dedicó trabajo: queda esperando el token XML de Marcelo
(pendiente 11).

Quedó pendiente, en orden: la **versión en español de la guía de Ushuaia**
(pendiente 15 nuevo, con el material ya investigado y el hreflang por cerrar);
evaluar la informativa de **El Calafate** en portugués aunque haya una sola
ficha, porque "Perito Moreno" es probablemente la búsqueda más grande del
brasileño en toda la Patagonia; la del **valle del Chubut galés**, que tiene
fichas pt pero sólo recibe enlace desde la gastronómica; el arreglo del slug
`-2` con su 301; el mantenimiento del pendiente 14; las 18 fichas traducibles
de bajo valor del pendiente 3; y las decisiones de catálogo de "Para Marcelo",
que ahora suman el hueco del canal Beagle a las que ya frenaban los
pendientes 1, 2 y 4.

### 13/11/2026

**La guía de Ushuaia en español**, en `/que-hacer-en-ushuaia/`. Era el
pendiente 15, el último que había dejado abierto la corrida del 12/11: la
versión en portugués se había publicado sin `hreflang` porque no existía la
página en español con la que emparejarla, y el mercado argentino no tenía por
dónde entrar a Ushuaia por búsqueda informacional. Las dos cosas quedaron
cerradas con una sola página.

La elegí por encima de las dos informativas en portugués que seguían en el
pendiente 5 (El Calafate y el valle del Chubut galés) por una razón de costo:
el trabajo de investigación ya estaba hecho y verificado el 12/11 contra el
catálogo, así que el español salía en una fracción del tiempo. Y porque
arregla un desperfecto, no sólo agrega: el `hreflang` suelto era una pérdida
de refuerzo entre los dos mercados que no se recupera con nada más.

**No la traduje.** El brasileño y el argentino no buscan lo mismo de Ushuaia,
así que los nueve bloques, las cuatro temporadas y el itinerario de 4 días son
los mismos, pero el resto cambió: afuera el pasaporte, el Mercosur y el vuelo
desde Brasil; adentro los vuelos directos desde Buenos Aires y —según la
temporada— Córdoba, Rosario, El Calafate y Trelew, el cruce por tierra
atravesando Chile dos veces con la barcaza del estrecho de Magallanes y la
aduana que no deja pasar frutas ni carnes, julio como la semana más cara y más
llena del año por las vacaciones de invierno, la tarifa diferenciada de
residente en el Parque Nacional y el Tren del Fin del Mundo contado como lo
que más recuerdan los chicos. Doce preguntas frecuentes escritas sobre las
consultas argentinas ("cuántos días", "se puede ir en auto", "es caro", "qué
hacer en invierno", "qué ropa llevar", "se puede combinar con El Calafate").
Mantuve la honestidad de catálogo de la portuguesa: la navegación por el canal
Beagle y el Cerro Castor se cuentan, porque una guía que los omite no le sirve
al lector, pero sin enlace falso y derivando a lo que sí vendemos.

Las **8 fichas activas de Tierra del Fuego** quedaron enlazadas por slug, con
el mismo criterio que la portuguesa: el enlace se arma buscando el slug
publicado, así que si el admin despublica una ficha desaparece el enlace y la
página no se queda con un 404 adentro. Las ocho verificadas con 200 en
producción. `TouristDestination` + `FAQPage` + `BreadcrumbList` validados
parseando el JSON-LD de la página servida.

**Lo que no estaba buscando y apareció: 17 enlaces internos rotos.** Fui a ver
dónde enganchar la guía nueva y el bloque "Otros destinos de la Patagonia" de
las tres landings en español (`/puerto-madryn`, `/esquel-trevelin`,
`/valle-del-chubut`) enlazaba a `/peninsula-valdes`, `/esquel`, `/trevelin`,
`/puerto-piramides`, `/gaiman`, `/punta-tombo` y `/trelew`. Las siete
devuelven 404 y **nunca existieron**: son nombres de destino que alguien
supuso que eran páginas. Tres páginas indexadas tirando 17 enlaces al vacío,
que es señal de abandono para Google y un callejón sin salida para el que las
clickea. Los `href` pasaron a la página real de cada destino —todas
verificadas con 200— y sumé las 301 de las siete rutas cortas en
`public/_redirects`, porque si estaban enlazadas acá bien pueden estar
enlazadas afuera. De paso corrí el barrido completo de enlaces internos sobre
los 316 HTML del `dist`: **el resto del sitio está limpio**. Los otros diez
avisos son artefactos de Cloudflare, una ruta que ya tiene su 301 y un
`src` que vive dentro de un comentario. El método quedó anotado en el
pendiente 13 como barrido de cada corrida.

Enlaces entrantes para la guía nueva: el **footer compartido de Astro**, que
ahora lleva una entrada "Ushuaia" en los dos idiomas apuntando cada una a la
página de su idioma —así la guía recibe enlace desde las 268 páginas de
Astro y la portuguesa gana el suyo— y el bloque "Otros destinos" de las tres
landings. Todo verificado en producción.

Mantenimiento del pendiente 13: **112 de 112 meta descriptions escritas**, 84
traducciones pt en pie, cero URLs pt huérfanas en el sitemap, cero `slugPt`
que falten, las mismas 28 fichas sin traducir (el admin no publica fichas
nuevas desde el 02/11). El barrido de slugs dio lo mismo que el 10 y el 12/11:
el `rota-galesa-represa-futaleufu-trevelin-2` sin tocar y los nombres propios
en español, que se quedan como están. **Corrección al método del barrido:** el
script lee `slugPt`, no `slug`, en `traducciones-pt.json`; con el nombre
equivocado el chequeo de URLs pt huérfanas da 84 falsos positivos y el de
sufijos numéricos no encuentra nada.

Resultado esperado: entrar en la capa informacional argentina de Ushuaia
—"qué hacer en Ushuaia", "cuántos días en Ushuaia", "mejor época para ir a
Ushuaia", "Ushuaia en invierno", "cómo llegar a Ushuaia", "Ushuaia con
chicos"—, que es la mitad del mercado que no estaba cubierta de un destino que
ya tiene 8 fichas publicadas; que las dos lenguas se refuercen con el
`hreflang` recíproco; y recuperar la autoridad que se perdía en 17 enlaces a
404 en tres páginas indexadas. Se mide en Search Console (cuando esté
conectado) por impresiones de `/que-hacer-en-ushuaia/` en esas consultas y por
los clics que derive a las 8 fichas. Sitemap: 291 → **292 URLs**. IndexNow
avisó a Yandex las cinco tandas (la guía nueva, la portuguesa y las tres
landings corregidas); **Bing sigue en 403 por sexto día** y no se le dedicó
trabajo: queda esperando el token XML de Marcelo (pendiente 11).

Quedó pendiente, en orden: las dos informativas en portugués que faltan del
pendiente 5 —**El Calafate** (una sola ficha publicada, pero "Perito Moreno"
es probablemente la búsqueda más grande del brasileño en toda la Patagonia) y
el **valle del Chubut galés**, que tiene muchas fichas pt y hoy sólo recibe
enlace desde la gastronómica—; el arreglo del slug `-2` con su 301; el
mantenimiento del pendiente 14 (`gastronomia-es.json` es copia y puede
derivar); las 18 fichas traducibles de bajo valor del pendiente 3; y las
decisiones de catálogo de "Para Marcelo", donde lo de más valor por hora sigue
siendo reactivar una de las dos navegaciones del canal Beagle.

### 14/11/2026

**La guía del valle del Chubut en portugués**, en
`/pt-br/o-que-fazer-em-trelew-e-gaiman/`. Era el pendiente 5 y quedaban dos
candidatas: El Calafate y el valle. **Elegí el valle por catálogo.** El
Calafate tiene una sola ficha publicada, así que una guía de destino de allá
escribe mucho y después no tiene a dónde mandar el clic; el valle tiene **17
fichas pt vivas** —las dos excursiones del Valle Inferior, Punta Tombo desde
Trelew, el dique Ameghino y 13 de gastronomía en Trelew, Dolavon y Playa
Unión— y hoy sólo recibía un enlace desde la guía gastronómica. Mismo trabajo,
mucho más retorno. Las 17 verificadas con 200 antes de escribir una línea, y
las 17 enlazadas y verificadas otra vez en producción después del deploy.

Ocho bloques, cuatro temporadas, itinerario de 3 días, una sección de mesas
agrupada por localidad y 12 preguntas frecuentes. La capa que ataca es la
informacional brasileña del valle: "o que fazer em Trelew", "Gaiman chá
galês", "colônia galesa Patagônia", "Punta Tombo pinguins", "museu do
dinossauro Trelew", "toninha overa", "Trelew ou Puerto Madryn", "quantos dias
em Trelew". **No inventé un solo dato:** todo el contenido sale de material ya
verificado del propio sitio —la landing `/valle-del-chubut` y las cinco guías
de `/guias-de-viaje/valle-del-chubut/`—, que tenían la historia del Mimosa y
los 153 colonos de 1865, Dyffryn Camwy, el trigo premiado en París y Chicago,
Gaiman fundado en 1874 y reconocido por ONU Turismo, el hermanamiento con
Llanuwchllyn de 2024, el único túnel ferroviario de la Patagonia, las norias
de Dolavon, Bryn Gwyn y las distancias reales desde la Plaza Independencia.
Mantuve la honestidad de catálogo: el MEF, el avistaje de toninas desde el
puerto de Rawson, Bryn Gwyn y el campo de tulipanes de 28 de Julio se cuentan
porque el brasileño los busca, pero sin enlace falso, porque no son fichas
nuestras (el MEF y las toninas entran como opcional dentro de las dos
excursiones del valle, y así está dicho).

**Lo que no estaba buscando y apareció, primero: el footer de `/pt-br/`
mandaba al brasileño a las páginas en español.** El bloque "Destinos" del
footer compartido enlazaba a `/puerto-madryn`,
`/guias-de-viaje/valle-del-chubut/`, `/guias-de-viaje/esquel-trevelin/`,
`/guias-de-viaje/peninsula-valdes/` y `/calendario-fauna/` en los dos idiomas
—sólo Ushuaia era condicional, porque se hizo así el 13/11—. O sea: más de 100
páginas de `/pt-br/` gastando casi todo su enlazado interno de footer en
páginas en español, con las seis guías en portugués ya publicadas y sin
recibir nada de ahí. Ahora el footer en portugués apunta a las siete páginas
pt y el español quedó igual, con `/valle-del-chubut` sumado junto a la Huella
Galesa.

**Y segundo, el más serio: `scripts/traducir-pt.mjs` iba a borrar 5 páginas pt
ya indexadas.** Lo encontré mirando el script para calcular el `hash` de las
fichas nuevas. El script escribe con la clave base (`slugificar(titulo)`),
pero las fichas hermanas se escriben a mano con su slug único, que es como las
lee `obtenerExperienciasPt`; y la poda del final sólo conocía las claves base.
Comprobado contra Firestore: la próxima corrida manual habría dado de baja
`parque-nacional-los-alerces-full-day-merakisur`,
`peninsula-valdes-sussanich-turismo`, `piedra-parada-merakisur`,
`trevelin-full-day-limits-adventure` y `valle-de-cholila-limits-adventure`,
las cinco sirviendo 200 hoy. Ahora `vigentes` se arma con `conSlugsUnicos`,
la misma función que usa el sitio: la poda pasó de borrar 5 a borrar 0.

Mantenimiento del pendiente 13: el cruce del sitemap contra `meta-es.json`
encontró que **el admin publicó dos fichas nuevas** después de dos semanas sin
publicar —`packrafting-rio-olivia` y
`trekking-laguna-esmeralda-vertice-expediciones`, las dos de VÉRTICE
EXPEDICIONES en Ushuaia—, las dos sin description escrita a mano. Escritas:
**114 de 114**. Les falta la versión en portugués, y quedaron primeras en el
pendiente 3 porque son de Ushuaia, porque la guía pt de Ushuaia ya existe para
enlazarlas y porque el packrafting no compite con nada del catálogo. Cero URLs
pt huérfanas, cero entradas sin `slugPt`, el `-2` de la Ruta Galesa sin tocar
y los nombres propios en español igual que el 10, 12 y 13/11. El barrido de
enlaces internos quedó en el repo como `scripts/barrido-enlaces.mjs`: cero
roto real, los 7 avisos ya contrastados con `curl`.

Resultado esperado: entrar en la capa informacional brasileña del valle galés
—que es el único destino de la provincia con contenido propio y sin
competencia en portugués— y convertirla en las 17 fichas que ya están
publicadas; que las dos lenguas del valle se refuercen con el `hreflang`
recíproco; y que las más de 100 páginas de `/pt-br/` empiecen a pasarse
autoridad entre ellas en vez de regalarla al español. Se mide en Search
Console (cuando esté conectado) por impresiones de
`/pt-br/o-que-fazer-em-trelew-e-gaiman/` en esas consultas y por los clics que
derive a las 17 fichas. Sitemap: 292 → **295 URLs**. IndexNow avisó a Yandex
las dos tandas (la guía nueva y las siete URLs del valle en español); **Bing
sigue en 403 por séptimo día** y no se le dedicó trabajo: espera el token XML
de Marcelo (pendiente 11).

Quedó pendiente, en orden: **las dos traducciones pt de las fichas nuevas de
Ushuaia** (pendiente 3, lo más barato y de más retorno que hay hoy); **El
Calafate en portugués**, la última del pendiente 5, con la decisión de si se
hace con una sola ficha o se espera catálogo; el arreglo del slug `-2` con su
301; el mantenimiento del pendiente 14 (`gastronomia-es.json` es copia y puede
derivar); y las decisiones de catálogo de "Para Marcelo", donde lo de más
valor por hora sigue siendo reactivar una de las dos navegaciones del canal
Beagle.

### 15/11/2026

**Las cinco fichas de Ushuaia en portugués, que era el pendiente 3 y lo más
barato que había.** Arranqué por el mantenimiento del pendiente 13 y el cruce
dio más de lo esperado: el admin no publicó dos fichas, publicó **cinco**. Las
dos que la corrida del 14/11 ya había detectado (`packrafting-rio-olivia` y
`trekking-laguna-esmeralda-vertice-expediciones`) y **tres más cargadas esa
misma noche, después del build**: Balcones del Susana, Lagunas Gemelas y
Glaciar Ojo del Albino, las tres de VÉRTICE EXPEDICIONES en Ushuaia, las tres
sin meta description en español y ninguna en el sitemap servido todavía.
Escribí las tres descriptions a mano (**117 de 117**) y traduje las cinco a
pt-BR.

**Por qué estas cinco y no otras:** Ushuaia es de los destinos más buscados
por el brasileño, la guía pt de Ushuaia ya estaba publicada para enlazarlas, y
las cinco tienen texto propio de verdad —no son calcos de nada del catálogo—.
El packrafting del río Olivia además es una actividad que no existía en el
sitio, así que no le compite a ninguna ficha nuestra. Las traducciones salieron
a mano con el `hash` de la huella de Firestore calculado ficha por ficha, para
que la próxima corrida de `scripts/traducir-pt.mjs` no las pise, con `slugPt`
propio verificado contra las 84 claves que ya existían, `altImagem` y 3 FAQ
cada una **escritas sólo con lo que dice la ficha**: nada de horarios, precios
ni servicios que el prestador no haya cargado. La hermana de Laguna Esmeralda
va con su slug único como clave —el que la bitácora del 14/11 marcaba como
trampa— y publica en `trilha-laguna-esmeralda-ushuaia-meio-dia`, que es lo que
la diferencia de la de Noelia Ferrario: 5 horas con bastones y crampones
incluidos contra las 6 de la otra.

Después las enlacé desde las dos guías de Ushuaia: el bloque de sendas pasó de
2 a 6 fichas en los dos idiomas y abrí un **bloque nuevo de packrafting**,
también en los dos, con dos párrafos escritos sobre lo que dice la ficha más
la explicación de qué es un packraft, que el brasileño no necesariamente sabe.
Las dos guías quedaron con 10 bloques.

**Lo que no estaba buscando y apareció:** el barrido de enlaces internos marcó
`/guiadeviajeros.html` en tres landings, y el `curl` mostró que no está roto
—devuelve 301 a `/guias-de-viaje/`— pero que **cada enlace interno del sitio a
esa URL gastaba un salto de rastreo**. Lo cambié en `ecosistema.html` (dos
veces), `esquel-trevelin.html`, `valle-del-chubut.html`, `guias.html` y, el que
más pesa, en el **footer compartido** `public/footer.js`, que lo servía como
enlace relativo. El redirect en `_redirects` queda, que es para los enlaces de
afuera. Barrido después del cambio: 327 HTML, cero roto real, único aviso el
`NOMBRE.png` que está dentro de un comentario de `ecosistema.html` y ya está
anotado desde el 13/11.

**Corrección al método del barrido, que vale para todas las corridas que
vienen.** Dos cosas: (1) el conteo del sitemap **no sirve para encontrar fichas
nuevas el mismo día**, porque el sitemap se regenera en el deploy y el admin
carga cuando quiere —las tres de anoche estaban en Firestore y no en el
sitemap—; la fuente del cruce tiene que ser Firestore y el sitemap sirve para
verificar después. (2) El cruce de "fichas sin traducción pt" **tapa a las
hermanas** si se acepta la clave base: `trekking-laguna-esmeralda-vertice-expediciones`
no aparecía como faltante porque existía `trekking-laguna-esmeralda`. Las dos
correcciones quedaron escritas en los pendientes 13 y 3.

Resultado esperado: entrar en la capa de búsqueda fueguina de trekking en
portugués —"trilha Laguna Esmeralda", "glaciar Ojo del Albino", "trekking
Ushuaia", "o que fazer em Ushuaia no verão"— que hasta hoy tenía una sola
ficha nuestra en pt y ahora tiene cinco, más el packrafting, que no tiene
competencia en el catálogo; y que las 13 fichas pt de Ushuaia se refuercen
entre ellas desde la guía de destino en vez de depender del listado. Se mide
en Search Console (cuando esté conectado) por impresiones de
`/pt-br/experiencias/trilha-*-ushuaia*` y por el clic que derive
`/pt-br/o-que-fazer-em-ushuaia/`. Sitemap: 295 → **303 URLs** (8 nuevas: 3 es
y 5 pt). IndexNow avisó a Yandex las tres tandas (200 OK); **Bing sigue en 403
por octavo día** y no se le dedicó trabajo: espera el token XML de Marcelo
(pendiente 11).

Quedó pendiente, en orden: **revisar si `comarca-andina-full-day` y
`astroturismo-y-aventura-en-lago-rosario` tienen texto propio o son calcos de
su ficha principal** antes de traducirlas (pendiente 3, es media hora de
lectura y define si se traducen o si van a la decisión de catálogo); **El
Calafate en portugués**, la última del pendiente 5, con la decisión de si se
hace con una sola ficha o se espera catálogo; el arreglo del slug `-2` de la
Ruta Galesa con su 301; el mantenimiento del pendiente 14
(`gastronomia-es.json` es copia y puede derivar); y las decisiones de catálogo
de "Para Marcelo", donde lo de más valor por hora sigue siendo reactivar una
de las dos navegaciones del canal Beagle.

### 16/11/2026

**El Calafate y los glaciares, en portugués y en español. Con eso queda cerrado
el pendiente 5.** Arranqué, como siempre, por el mantenimiento del pendiente 13,
y esta vez dio limpio: cruce desde Firestore —118 tours activos, 117 publicables
después de descontar el duplicado de carga de MerakiSur— contra `meta-es.json`,
**117 de 117 con description escrita a mano**, ninguna ficha nueva desde anoche,
ningún `slugPt` faltante ni duplicado, y el único sufijo numérico sigue siendo el
`rota-galesa-represa-futaleufu-trevelin-2` del 10/11. **Y el barrido de mantenimiento ya no hay que reescribirlo**: quedó en
`scripts/barrido-mantenimiento.mjs`, con las cinco advertencias del método
escritas adentro (la fuente es Firestore y no el sitemap, el cruce pt sólo por
slug único, los sufijos `-\d+`, los `slugPt` duplicados o faltantes y las
palabras en español en los slugs, que tira falsos positivos a propósito). Se
corre con `node scripts/barrido-mantenimiento.mjs`, sin credenciales. Era el
trabajo que se repetía todas las noches de cero.

**Después revisé las dos variantes que la bitácora del 15/11 pedía leer antes de
traducir, y las dos son calcos.** `comarca-andina-full-day` de MerakiSur es
palabra por palabra el mismo texto que `comarca-andina` de LIMITS ADVENTURE
—cambian las viñetas y la duración declarada, 8 horas contra 10— y
`astroturismo-y-aventura-en-lago-rosario` de MerakiSur es la versión condensada
de `astroturismo-en-lago-rosario-lodge` de LIMITS, con un único párrafo propio
("¿Qué llevar?") al final. **No se traducen**: van a la decisión de catálogo. Lo
importante del hallazgo es otra cosa: **estos dos casos no son hermanas de slug**
—los títulos son distintos, así que `conSlugsUnicos` no las agrupa—, así que son
dos páginas nuestras con URL limpia compitiendo de verdad en español hoy, y nada
en el código lo detecta. Quedó anotado en el pendiente 4 y en "Para Marcelo".
Con esas dos fuera, la cola del pendiente 3 se quedó sin nada de valor alto, y
eso liberó la corrida para la última página del pendiente 5.

**Lo que se publicó.** `/pt-br/o-que-fazer-em-el-calafate/` y
`/que-hacer-en-el-calafate/`, las dos en Astro, las dos en la misma corrida a
propósito: con Ushuaia la portuguesa salió sola el 12/11 y costó una corrida
entera cerrar el `hreflang` el 13/11. Nueve bloques cada una, cuatro temporadas,
itinerario de 4 días, 12 preguntas en portugués y 10 en español, `hreflang`
recíproco es-AR/pt-BR/x-default, JSON-LD con TouristDestination, FAQPage y
BreadcrumbList (los tres parsean), y enlazado desde la tarjeta nueva de
`/pt-br/`, el footer compartido en los dos idiomas, las dos páginas de Ushuaia y
—en español— Puerto Madryn, Esquel–Trevelin y el valle del Chubut.
**No son traducción una de la otra:** la española responde la tarifa de residente
del Parque Nacional, si conviene alquilar auto, qué se hace gratis en El Chaltén
y la confusión entre el glaciar Perito Moreno y el Parque Nacional Perito Moreno,
que son dos lugares distintos a cientos de kilómetros; la portuguesa responde
cómo se llega desde Brasil, si hace falta pasaporte (no para la Argentina, sí
para cruzar a Torres del Paine) y El Calafate contra Ushuaia si sólo da para uno.

**Se publicó con una sola ficha de catálogo, que era la decisión que la bitácora
dejaba abierta.** Se eligió hacerla igual, por tres razones: "Perito Moreno" es
probablemente la búsqueda más grande del brasileño en toda la Patagonia, la
página se sostiene sola con contenido informativo, y el clic que no tenemos a
dónde derivar cae en `/pt-br/experiencias/`, que es mejor que no recibir la
visita. Donde no vendemos la actividad está dicho con todas las letras
—minitrekking, Big Ice, navegaciones a Upsala y Spegazzini— y sin enlace falso,
igual que en Ushuaia. El hueco de catálogo de Santa Cruz quedó anotado en
"Para Marcelo" con las tres fichas que más valdrían, por orden.

**El diferencial de contenido, y lo que hay que mantener al día.** Casi todo lo
que hay escrito en internet sobre la ruptura del puente de hielo está viejo, y
las dos páginas lo corrigen con fuentes de 2026 verificadas en la corrida: el
frente se alejó **910 m de la península de Magallanes entre el 24/02 y el
04/06/2026** en el sector de referencia (medición con drones del Glaciarium
junto con la intendencia del PN Los Glaciares), el mayor retroceso registrado
desde los 750 m que midió Hauthal en 1899; **3,27 km² de superficie perdida
desde mayo de 2018**; entre 1999 y 2013 el frente había variado menos de 50 m;
y la **última ruptura ampliamente documentada fue en marzo de 2018**, de
madrugada y sin público, con una ruptura clásica improbable mientras el hielo no
vuelva a cerrar el paso entre el brazo Rico y el canal de los Témpanos. Las
pasarelas (más de 4,5 km) están abiertas y el destino se visita con normalidad.
Las dos páginas lo cuentan así —ni catástrofe ni folleto viejo— y las dos tienen
el aviso escrito en el comentario de cabecera: **si esto cambia hay que
actualizar el bloque `ruptura` y su pregunta en la FAQ, en los dos idiomas**.

**Lo que apareció de paso:** la guía española le dio enlace interno a **ocho
guías de viaje de Santa Cruz que estaban huérfanas** (pendiente 7): Perito
Moreno, El Chaltén, Glaciarium, Todo Glaciares, Cueva de las Manos, Lago Posadas
y Pueyrredón, PN Perito Moreno y península Belgrano. Las ocho dan 200 en
producción, verificadas con `curl`, porque el barrido de enlaces las marca como
sospechosas: con `DATOS_LOCALES=1` las páginas de `/guias/` no se generan, así
que el aviso del barrido es un falso positivo esperable y hay que contrastarlo
con `curl`, como ya dice el método.

Resultado esperado: entrar en la capa informacional brasileña del glaciar
—"geleira Perito Moreno", "o que fazer em El Calafate", "quantos dias em El
Calafate", "ruptura do Perito Moreno", "minitrekking Perito Moreno", "El Chaltén
Fitz Roy"—, que es la más grande de toda la Patagonia para ese mercado y donde
hasta hoy no existíamos con nada informativo; y, en español, capturar la búsqueda
de destino de El Calafate dándole además enlace interno a ocho guías que traían
visitas sin tener a dónde derivarlas. Se mide en Search Console (cuando esté
conectado) por impresiones de las dos URLs nuevas y por el clic que derive cada
una al listado y a la ficha de la ruta de las estancias. Sitemap servido:
303 → **305 URLs**, las dos nuevas con 200, canonical propio y `hreflang`
recíproco verificado en producción. IndexNow: **Yandex 202 Accepted** con las
tres URLs (las dos páginas más la ficha pt del glaciar); **Bing sigue en 403 por
noveno día** y no se le dedicó trabajo, espera el token XML de Marcelo
(pendiente 11).

Quedó pendiente, en orden: **las decisiones de catálogo de "Para Marcelo"**, que
hoy son lo que más vale por hora —reactivar una de las dos navegaciones del
canal Beagle y sumar minitrekking o navegación en El Calafate, los dos destinos
donde ya hay guía publicada esperando ficha—; el arreglo del slug `-2` de la
Ruta Galesa con su 301; el mantenimiento del pendiente 14
(`gastronomia-es.json` es copia y puede derivar); **el `slugPt` de
`cabalgatas-familiares`**, que publica en `cabalgatas-familiares-esquel` con la
palabra en español —en portugués de Brasil es `cavalgadas`— y que lo encontró
el barrido nuevo (es un 301 sobre una URL ya indexada, prioridad baja como los
otros dos casos del mismo tipo); y, del
pendiente 3, traducir una o dos habitaciones del AGUADA HOTEL, que es lo único
que queda con algo de valor en esa cola.

### 17/11/2026

**El hallazgo de la corrida: la home no le pasaba autoridad a nada.** Arranqué
por el mantenimiento del pendiente 13 con `scripts/barrido-mantenimiento.mjs`,
que dio limpio otra vez —118 tours activos, 117 publicables, **117 de 117 con
meta description escrita a mano**, ninguna ficha nueva desde anoche, ningún
`slugPt` faltante ni duplicado— y seguían los dos casos conocidos de prioridad
baja: el sufijo `-2` de la Ruta Galesa y el `cabalgatas-familiares-esquel` con
la palabra en español. Con la cola del pendiente 3 ya sin nada de valor alto y
el 5 cerrado, me metí con el pendiente 10 (Core Web Vitals) y, midiendo la home
con Chromium para tener números antes de tocar nada, apareció otra cosa mucho
más grande.

**`public/index.html` monta React sobre `#root` y, al montar, reemplaza el
bloque de respaldo `<main class="pe-seo">`**, que es justo el que tiene los 16
enlaces internos escritos a mano. Google renderiza JavaScript: lo que indexaba
de la página más autoritaria del sitio eran **8 enlaces —6 externos y 2
internos—**, y los dos internos apuntaban al `.html`, que responde 308. O sea
que la home **no enlazaba** `/experiencias/`, ni `/guias-de-viaje/`, ni ninguna
de las seis páginas de destino en español, ni `/pt-br/`. Todo el trabajo de
contenido de las últimas tres semanas colgaba de un árbol cuya raíz no lo
señalaba. Ninguna auditoría anterior podía verlo, porque todas leían el HTML
servido con `curl` y ahí los 16 enlaces están.

**Lo que se publicó.** Un `<nav>` de 16 enlaces internos en el pie del panel
izquierdo de la home —que ya scrolleaba—, con la tipografía, los tamaños y los
colores que la página ya usa: el hero y las dos tarjetas quedan intactos, y el
panel se ve igual en 1366×860 y en 390×844 (comparado con captura antes y
después). Los dos `href` de las tarjetas y el `window.location` de la billetera
pasan a la URL limpia. El bloque de respaldo suma las cuatro páginas de destino
en español, para que la versión con y sin JavaScript declaren lo mismo.
Verificado en producción: **24 enlaces renderizados, 18 internos, todos 200,
cero errores de consola**.

**Y de paso, el segundo commit: 73 enlaces internos que pasaban por una
redirección.** Cloudflare Pages responde 308 a toda URL `.html`. Nueve páginas
de `public/` seguían enlazando con `.html` —entre ellas `/puerto-madryn`,
`/valle-del-chubut` y `/esquel-trevelin`, tres de las informativas con más
tráfico—, así que cada enlace costaba un salto en cada rastreo. Se reescribieron
los 73 conservando parámetros y fragmentos (verifiqué con `curl -D-` que el 308
sólo saca el `.html` y preserva el `?destino=…&actividad=…`). El diff, token por
token, son sólo `href`. **No se tocó `public/patagonia-experiencias.html`**, que
tiene seis enlaces del mismo tipo y es la página con más tráfico del sitio: es
zona prohibida y quedó anotado en "Para Marcelo" como seis `href` que no tocan
precios ni checkout, esperando su OK.

Resultado esperado: que la autoridad de la home —la URL que más enlaces
externos recibe— empiece a repartirse hacia las páginas de destino y hacia
`/pt-br/`, que hasta hoy no recibían nada desde ahí; y que el rastreo deje de
gastar 73 saltos de 308 por recorrido del sitio. Se mide en Search Console,
cuando esté conectado, por páginas indexadas (hoy 240 de 387) y por la caída de
los avisos de "Página con redirección". El sitemap sigue en **305 URLs**.
IndexNow: **Yandex 200 OK** con las 305; **Bing sigue en 403 por décimo día**,
sin dedicarle trabajo, esperando el token XML (pendiente 11).

**Lo que apareció midiendo y queda pendiente**, en orden: **`/aike` y `/cuotas`
renderizan CERO enlaces** —son callejones sin salida para el rastreador, y
`/cuotas` además es una landing de venta, así que fue a "Para Marcelo" en vez de
tocarle el diseño—; los seis `.html` del footer del buscador de reservas, que
esperan el OK; el pendiente 10 propiamente dicho, que sigue entero (el CDN de
Tailwind compila en el navegador en las 14 páginas de `public/`); y el chequeo
nuevo que quedó anotado como pendiente 9b: **auditar las páginas de `public/`
renderizándolas, no leyendo el HTML**, porque en este sitio las dos cosas no
dicen lo mismo.

### 18/11/2026

**Arranqué por el mantenimiento y terminé auditando el sitio como lo ve
Google.** El barrido del pendiente 13 (`scripts/barrido-mantenimiento.mjs`) dio
limpio otra vez: 118 tours activos, 117 publicables, **117 de 117 con meta
description escrita a mano**, ninguna ficha nueva desde ayer, ningún `slugPt`
faltante ni duplicado, y los dos casos conocidos de prioridad baja sin cambios
(el sufijo `-2` de la Ruta Galesa y `cabalgatas-familiares-esquel` con la
palabra en español). Con la cola del pendiente 3 ya sin nada de valor alto —la
recomendación que quedaba era traducir una o dos habitaciones de hotel en
Trelew— elegí el pendiente **9b**, que ayer quedó anotado como el chequeo nuevo
y todavía no se había corrido completo: **renderizar las páginas con Chromium en
vez de leer el HTML con `curl`**. Lo corrí sobre las 37 URLs del sitemap que no
son fichas ni guías de Firestore, y de ahí salió todo lo del día.

**El hallazgo grande: quedaban 124 enlaces internos con `.html`, y ninguna
auditoría anterior podía verlos.** Ayer se sacaron 73, los que están escritos en
el HTML. Los 124 de hoy los arma el JavaScript al montar la página, así que
`curl` ve una cosa y Google ve otra. El peor caso no era una página: era
**`src/layouts/BaseLayout.astro`**, el footer de *todas* las páginas de Astro en
español —las 112 fichas, las 60 guías y las informativas—, donde el enlace a
`prestadores.html` era el único del footer que no era raíz-relativo. Un 308 por
página, en más de doscientas. Después, `/calendario-fauna/`, que renderizaba 58
enlaces internos y **48 pasaban por una redirección**, porque las tres
constantes de `CONFIG` con las que arma los enlaces en tiempo de ejecución
(`urlApp`, `urlPrestadores`, `baseExcursion`) llevaban el `.html` adentro; lo
mismo en `/que-hacer-patagonia/` y `/que-comer-patagonia/`. Y las guías de
`public/guias-de-viaje/`. El destino de cada enlace no cambia: se conservaron
los fragmentos `#tour/<slug>` y `#prestador/<slug>` y el `target="_blank"` donde
estaba, y el diff, token por token, son sólo `href`, las tres constantes y tres
`og:url`. **Verificado en producción con el mismo barrido**: las siete páginas
tocadas dan `html=0` con el mismo conteo de enlaces que antes, un solo `h1` y
cero errores de consola.

**El segundo hallazgo: la home no declaraba identidad ni mostraba tarjeta.**
`public/index.html` —la URL que más enlaces externos recibe de todo el sitio— no
tenía **un solo** bloque de datos estructurados ni **una sola** etiqueta Open
Graph. Las páginas de Astro declaran un `Organization` mínimo desde
`BaseLayout.astro`; la raíz, ninguno. Y compartir patagoniaexperiencias.com por
WhatsApp —que en Argentina y en Brasil es por donde se comparte todo— mostraba
el link pelado, sin título, sin bajada y sin imagen, mientras las demás páginas
de `public/` ya tenían su `og:image` y la `/og-image.jpg` de 1200×630 estaba
subida desde siempre. Se agregó en el `<head>` un `@graph` con `Organization` +
`WebSite` —logo, razón social, domicilio, teléfono, idiomas y las dos redes de la
marca, **cada dato tomado del propio sitio**: la razón social y el domicilio de
efe5 proyectos srl están en `/terminos` y las redes en el pie de la home— y Open
Graph y Twitter Card completos. Va en el `<head>` a propósito, porque React
reemplaza `#root` al montar: verificado en producción que después de montar sigue
ahí (`ld=1`), con los 24 enlaces y el `h1` intactos.

**Lo que apareció de paso y necesita archivos, no código.** El barrido con
`--fallos` encontró **26 logos en 404 en `/ecosistema`** (la página pide `Logo
01.png` a `Logo 40.png` y están subidos 01–09 y 12–16) y **35 fotos faltantes en
el micrositio del valle del Chubut**: Trelew está completa, y de Gaiman, Dolavon,
Rawson y 28 de Julio no está subida **ninguna**. Son cuatro páginas del sitemap
que Google ya rastrea sirviendo con todas las imágenes rotas, más la portada del
micrositio con un hueco por tarjeta. Las dos cosas quedaron en "Para Marcelo" con
el detalle. Lo único que sí se pudo arreglar desde el código es la `og:image`:
las seis páginas del valle la declaraban **relativa** —que la mayoría de los
lectores de tarjetas no resuelve— y cuatro apuntaban además a un archivo
inexistente; ahora las seis son absolutas y esas cuatro usan provisoriamente
`valle-hero.jpg`. También apareció que **`/sumar-gastronomia` renderiza cero
enlaces**, el tercer callejón sin salida después de `/aike` y `/cuotas`, y que
**las siete guías de `public/guias-de-viaje/` no declaran ningún dato
estructurado**, que quedó como pendiente 9c.

**Y una corrección a lo que te anoté ayer:** los seis enlaces `.html` del footer
del buscador de reservas **no están dentro de `public/patagonia-experiencias.html`**
sino en `public/footer.js`, el footer compartido que inyectan cinco páginas. El
arreglo es más barato de lo que decía la nota —seis `href` en un solo archivo que
no tiene una línea de precios, de seña y saldo, de Mercado Pago ni de webhooks— y
alcanza a las cinco páginas de una vez. No se tocó igual, porque se inyecta en el
checkout y la pregunta sigue sin respuesta.

Resultado esperado: que el rastreo deje de gastar ~124 saltos de 308 por
recorrido (los 200+ de las páginas de Astro son el grueso) y que la autoridad
llegue entera a `/prestadores` y a las fichas enlazadas desde el calendario de
fauna y las guías; que Google tenga por fin una entidad que leer en la raíz del
sitio, con logo y redes, que es la base de un panel de conocimiento y de que las
fichas puedan colgar su `seller` del mismo `@id`; y que todo link del sitio
compartido por WhatsApp muestre tarjeta. Se mide en Search Console, cuando esté
conectado, por la caída de los avisos de "Página con redirección" y por
impresiones de la home. Sitemap servido: **305 URLs**, sin cambios. IndexNow:
**Yandex 200 OK** con las 305 y 202 en la tanda del calendario; **Bing sigue en
403 por undécimo día**, sin dedicarle trabajo, esperando el token XML
(pendiente 11).

Quedó pendiente, en orden: **las fotos y los logos que faltan** (35 + 26: son
cuatro páginas indexadas que hoy se ven rotas, y es lo más visible que tiene el
sitio); el **OK para `footer.js`**, que arregla cinco páginas de una vez y que
además podría pasar a enlazar `/experiencias/`, las páginas de destino y
`/pt-br/`; el footer de las tres páginas sin salida (`/aike`, `/cuotas`,
`/sumar-gastronomia`); el pendiente **9c** (datos estructurados y descriptions de
las siete guías de `public/`, una página por corrida); y las decisiones de
catálogo de "Para Marcelo", que siguen siendo lo que más vale por hora —reactivar
una navegación del canal Beagle y sumar minitrekking o navegación en El Calafate,
los dos destinos con guía publicada esperando ficha—.

### 19/11/2026

**Qué se hizo.** El pendiente 9c, completo y no de a una página: las **ocho**
guías de `public/guias-de-viaje/` (la bitácora decía siete, pero son ocho si se
cuentan la portada del micrositio del valle, las cinco de localidad, Península
Valdés y Esquel–Trevelin) pasaron a declarar `Organization` + `Article` +
`BreadcrumbList` en el `<head>`, con el `headline` y la `description` escritos
con el contenido real de cada página y el `author`/`publisher` colgando del
`@id` de la `Organization` que la home declara desde ayer. Eran las páginas más
largas del sitio sin una línea de datos estructurados. En la misma pasada, las
siete descriptions más cortas del sitio (92–131 caracteres) se reescribieron a
189–201 con los términos de búsqueda de cada lugar, y se arreglaron las dos
`og:image` relativas de las guías grandes —una de ellas apuntando a una carpeta
que no existe—. Después, midiendo el sitemap, apareció que el catálogo creció de
305 a 308 URLs con **un destino nuevo, Caviahue y el volcán Copahue, en
Neuquén**, y que sus tres fichas eran las únicas sin description escrita a mano:
se les escribió.

**Qué se mide como resultado.** Que Google pueda clasificar las ocho guías como
artículos de una entidad conocida en vez de HTML suelto: eso es lo que habilita
el breadcrumb en el resultado y lo que hace que una guía pueda aparecer en
Discover y ser citada por las respuestas generadas. Y, más inmediato, que el
fragmento que se muestra en el resultado de esas ocho páginas lo escriba el
sitio y no Google recortando el primer párrafo: las descriptions de 92
caracteres se completaban solas. Se mide en Search Console, cuando esté
conectado, por impresiones y CTR de `/guias-de-viaje/*` y por la aparición del
tipo "Artículo" en el informe de resultados enriquecidos. Sitemap servido: **308
URLs** (121 fichas es, 90 pt, 60 guías). IndexNow: **Yandex 200 OK** con las 9
URLs de las guías; **Bing sigue en 403 por duodécimo día**, esperando el token
XML (pendiente 11).

**Qué quedó pendiente.** Lo nuevo y lo que necesita a Marcelo: **decidir si
Caviahue–Copahue se queda** como destino (pendiente 3b) —hoy son tres fichas
sueltas que ninguna página informativa nombra y que el bloque de "seguí
explorando" acompaña con Trevelin y Ushuaia, a mil kilómetros—; las **fotos y
los logos que faltan** (35 + 26, cuatro páginas indexadas que se ven rotas, y
ahora además son el motivo de que cuatro guías del valle declaren en su
`Article` una foto que no es la suya); el **OK para `footer.js`**, que arregla
cinco páginas de una vez; el footer de las tres páginas sin salida (`/aike`,
`/cuotas`, `/sumar-gastronomia`); y las decisiones de catálogo de siempre. De
código queda, por impacto: sumarles `TouristDestination` con coordenadas a las
cinco páginas de localidad (hoy sólo declaran `Article`), el `faq-es.json` del
pendiente 9, y reemplazar el CDN de Tailwind del pendiente 10, una página por
corrida.

### 20/11/2026

**Qué se hizo.** El hallazgo de la corrida salió del barrido de mantenimiento y
no estaba en la cola: **53 de las 123 fichas activas —el 43% del catálogo—
publicaban el título TODO EN MAYÚSCULAS**, tal cual lo cargó el prestador en el
admin. Ese texto es el `<h1>`, el `<title>`, el `name` del `Product` y el
nombre del breadcrumb: el elemento de SEO on-page que más pesa, gritado, y
además sin tildes ("PEONIAS", "HIDROELECTRICO", "NAVEGACION"), que es como NO
se escribe el término que la gente busca. Se arregló con el molde de dos capas
que ya usa este repo para las descriptions: 49 títulos escritos a mano en
`src/data/titulos-es.json` y un respaldo algorítmico en `src/lib/titulos.js`
para lo que el admin publique mañana. Se aplica después de `conSlugsUnicos`, o
sea cuando la URL ya está resuelta, así que ninguna dirección indexada se
movió: 285 páginas compiladas antes y después del cambio. En la misma pasada se
normalizó el lugar del `<title>` (el campo `destino` también viene gritado y con
la barra pegada), se le escribió la meta description a mano a la única ficha que
no la tenía —la del prestador nuevo, Gema Hotel de Comodoro Rivadavia— y se
arreglaron los dos `h1` gritados de las guías de `public/`, pasándolos a texto
en minúsculas con `text-transform: uppercase` en el CSS: el diseño quedó
idéntico y lo que cambia es sólo lo que lee Google.

**Qué se mide como resultado.** Lo concreto es que Google **deje de reescribir**
el `<title>` de esas 53 fichas: las mayúsculas sostenidas son uno de los casos
de baja calidad que Google documenta para quedarse con el título, y con el
título reescrito el sitio no controla el fragmento que se muestra. Se mide en
Search Console, cuando esté conectado, por CTR de `/experiencias/*` —un título
que se lee sube el clic sin que cambie la posición— y mirando en el resultado
real si el título que aparece es el del sitio. El segundo efecto, más lento, son
las tildes: "peonías", "navegación", "hidroeléctrico" y "degustación" ahora
están escritas como se buscan. Sitemap compilado: **309 URLs** (308 el 19/11 +
la ficha nueva de Gema). Catálogo: 123 tours activos, 121 publicables, **121 de
121 con meta description escrita a mano**. IndexNow: **Yandex 200 OK** con las
122 URLs de `/experiencias/` y las 9 de las guías; **Bing sigue en 403 por
decimotercer día**, esperando el token XML (pendiente 11).

**Qué quedó pendiente.** Lo nuevo para Marcelo es **renombrar la ficha del Hotel
Gema en el admin**: se llama "Alojamiento" a secas y por eso su URL quedó
`/experiencias/alojamiento/`, la más pobre del catálogo; el título y el `h1`
publicados ya están corregidos desde el código, pero la URL sólo se arregla
renombrando, y conviene hacerlo antes de que Google la indexe. Está cargada dos
veces, además. Lo demás sigue igual que ayer: la decisión sobre
**Caviahue–Copahue** (pendiente 3b), las **fotos y los logos que faltan**
(35 + 26), el OK para `footer.js` y el footer de las tres páginas sin salida.
De código queda, por impacto: `TouristDestination` con coordenadas en las cinco
páginas de localidad del valle, el `faq-es.json` del pendiente 9 y el CDN de
Tailwind del pendiente 10, una página por corrida.

### 21/11/2026

**Qué se hizo.** El pendiente 3 (fichas sin versión en portugués), que era el
primero de la cola que no dependía de una decisión de Marcelo. Se agarró su
rincón más barato —el alojamiento de Trelew— y se lo resolvió entero, de las
tres puntas: **en español**, las seis habitaciones del AGUADA HOTEL publicaban
un título que no decía ni el hotel ni la ciudad ("Habitacion Matrimonial
Superior", sin tilde), y no las tocaba el respaldo de `titulos.js` porque no
están gritadas: se escribieron las seis a mano en `titulos-es.json`. **En
portugués**, se tradujeron a mano las dos más diferenciadas —la matrimonial
superior para pareja y la triple twin superior para familia o grupo—, con FAQ
escrita con los servicios reales del hotel; las otras cuatro quedan afuera a
propósito, porque entre ellas son casi calcos y seis páginas pt iguales serían
contenido duplicado. **Y en enlazado**, que es lo que le da sentido a lo
anterior: las dos guías del valle (la pt y la de Trelew de
`/guias-de-viaje/`) estrenaron bloque de "dónde dormir", con las dos fichas pt
una y las seis fichas en español la otra. Seis páginas que hasta hoy colgaban
sólo del listado `/experiencias/` ya tienen un enlace interno desde una página
que Google rastrea.

**Qué se mide como resultado.** Tres cosas distintas: que las seis fichas de
alojamiento puedan aparecer por "hotel en Trelew", "dónde dormir en Trelew" y
"habitación matrimonial Trelew" —hoy su título no contenía ninguna de esas
palabras—; que el brasileño que lee la guía del valle encuentre dónde dormir
sin salir del sitio ("onde ficar em Trelew", "hotel em Trelew"), que es la
consulta que hoy se nos iba entera a Booking; y que las fichas dejen de ser
huérfanas, que es lo que el pendiente 1 viene marcando desde el 28/10 como
causa probable de buena parte de las páginas no indexadas. Se mide en Search
Console, cuando esté conectado, por impresiones de `/experiencias/habitacion-*`
y por el estado de indexación de esas seis URLs. Sitio servido después del
deploy: **311 URLs** en el sitemap (309 el 20/11 + las dos pt nuevas), 121
fichas es, 92 pt. IndexNow: **Yandex 200/202 OK** con las 2 URLs nuevas, las 6
fichas en español y las dos guías; **Bing sigue en 403 por decimocuarto día**,
esperando el token XML (pendiente 11).

**Qué quedó pendiente.** Lo nuevo, y es grande: **las páginas informativas de
`public/` no enlazan ni una sola ficha** (pendiente 3c). Enlazan cada tour como
`/patagonia-experiencias#tour/<slug>`, que para Google es un ancla de la app de
reservas y no una URL distinta: son **130 enlaces** —45 del calendario de
fauna, 40 de "qué hacer en Patagonia", 13 de cada guía de Valdés— que no le
pasan nada a las 121 fichas. Los 19 slugs que usan resuelven hoy a una ficha
publicada, así que el arreglo está medido y es mecánico, pero son 130 CTA de
venta: conviene hacerlo una página por corrida y preguntarle a Marcelo si
prefiere reemplazar el enlace o sumarle uno de texto a la ficha. Lo demás sigue
igual: la decisión sobre **Caviahue–Copahue**, el **renombre de la ficha del
Hotel Gema** en el admin (sigue siendo `/experiencias/alojamiento/`), las
**fotos y los logos que faltan** (35 + 26), el OK para `footer.js` y el footer
de las tres páginas sin salida. De código queda `TouristDestination` en las
cinco páginas de localidad del valle, el `faq-es.json` del pendiente 9 y el CDN
de Tailwind del pendiente 10.

### 22/11/2026

**Qué se hizo.** El pendiente 3c, que era el primero de la cola que podía
avanzar sin una decisión de Marcelo, y se empezó por donde más pesa:
`/calendario-fauna/`, 44 de los 130 enlaces del problema. La página mandaba
cada excursión a `/patagonia-experiencias#tour/<slug>`, un ancla de la app de
reservas, y **no enlazaba ni una ficha**: las 33 fichas de especie, el texto
largo, los datos estructurados y las visitas de esa página no le pasaban nada
a las 121 fichas de `/experiencias/`. Se le sumó una sección nueva —"Las 17
excursiones de fauna del calendario"— con las 17 excursiones agrupadas por
zona, cada una enlazando su ficha y contando prestador, destino, duración y
las especies del calendario que cubre, más un botón de navegación interna.
**No se tocó ningún enlace existente**: en esa página los 44 `#tour/` son el
único camino a la oferta, así que se eligió sumar en vez de reemplazar, que
era justamente la alternativa que el 21/11 quedó anotada para preguntarle a
Marcelo. Así no hace falta preguntar nada ni arriesgar una venta.

**Y un hallazgo que cambia el plan del pendiente.** El reemplazo mecánico que
estaba anotado —`#tour/<slug>` → `/experiencias/<slug>/`— **está mal y manda
al prestador equivocado**: el ancla de la app usa `slugReserva` y la URL de
Astro lleva sufijo de prestador desde el 02/11. Sobre los 17 slugs de esta
página, **5 apuntaban a otra ficha**, y el peor es el más enlazado de todos,
`#tour/peninsula-valdes` (12 veces acá), que es el tour de SUSSANICH:
`/experiencias/peninsula-valdes/` es de otro prestador. El mapeo bueno sale de
cruzar `urlReserva` contra `urlFicha` en `/aike/catalogo.json`; quedó escrito
en el pendiente 3c para las corridas que sigan.

**Qué se mide como resultado.** Que las 17 fichas de fauna dejen de depender
sólo del listado `/experiencias/` y reciban autoridad desde una de las páginas
informativas más fuertes del sitio —es la causa probable de buena parte del
147 no indexado del pendiente 1—; y que el calendario empiece a rankear
también por nombre de excursión ("excursión Punta Tombo", "avistaje de
ballenas El Doradillo", "trekking laguna Esmeralda"), que hoy no tenía ningún
enlace con ese texto apuntando a una página indexable. Verificado antes de
pushear: los 17 destinos sirven 200, el build compila, los 17 enlaces
sobreviven al JavaScript, 44 enlaces a la app intactos, cero errores de
consola y cero desborde a 390 px.

**Qué quedó pendiente.** El resto del 3c, ahora con el mapeo corregido:
`/que-hacer-patagonia/` (40 enlaces, la más grande que queda), las dos guías
de Península Valdés (13 cada una) y las cinco del valle. Una por corrida, con
el cruce de `/aike/catalogo.json` y el mismo criterio de sumar sin tocar los
CTA. Lo demás sigue igual que ayer: **Caviahue–Copahue** esperando que Marcelo
diga si Neuquén se queda, el **renombre de la ficha del Hotel Gema** en el
admin (sigue siendo `/experiencias/alojamiento/`), las **35 fotos y los 26
logos** que faltan, el OK para `footer.js`, y de código el `TouristDestination`
de las cinco páginas del valle, el `faq-es.json` del pendiente 9 y el CDN de
Tailwind del pendiente 10. **Ojo con ese pendiente 10:** el calendario de
fauna **no** usa Tailwind por CDN, tiene un build recortado embebido, así que
cualquier bloque nuevo ahí tiene que usar sólo clases que ya estén en el
archivo (`sm:grid-cols-2` no está, y el primer intento de hoy se vio en una
sola columna por eso).

### 23/11/2026

**Qué se hizo.** El pendiente 3c otra vez, en la página más grande que
quedaba: `/que-hacer-patagonia/`, 39 de los 130 enlaces del problema. Es el
índice de 85 actividades en 93 destinos y mandaba cada excursión a
`/patagonia-experiencias#tour/<slug>`, un ancla de la app: para Google, 39
enlaces a una sola URL y **ninguno** a las 121 fichas de `/experiencias/`. Se
le sumó la sección "Las 19 excursiones con prestador habilitado", con las 19
excursiones agrupadas por zona de salida y cada una enlazando su ficha, más el
prestador, el destino, la duración y las actividades del índice que cubre.
**Cero enlaces existentes tocados**, mismo criterio que el 22/11: en esta
página los `#tour/` son el único camino a la oferta, así que el bloque suma y
no reemplaza, y no hace falta preguntarle nada a Marcelo ni arriesgar una
venta. El mapeo volvió a salir de `/aike/catalogo.json` y volvió a hacer
falta: 5 de los 19 slugs del ancla no coinciden con la URL de su ficha.

**Qué se mide como resultado.** Que las 19 fichas con prestador habilitado
dejen de depender sólo del listado y reciban autoridad desde la página más
larga del sitio —otra vez, la causa probable de buena parte del 147 no
indexado del pendiente 1—; y que el índice empiece a rankear también por
nombre de excursión ("Punta Loma city tour", "Piedra Parada cañadón",
"Lagos Off Road Ushuaia"), que hoy no tenía ningún enlace con ese texto
apuntando a una página indexable. Con esta página y el calendario de fauna,
**83 de los 130 enlaces del pendiente 3c ya tienen su contrapartida indexable**.

**Mantenimiento de la corrida (pendiente 13).** El barrido no encontró nada
que hacer: 121 fichas publicables y 121 meta descriptions escritas, cero
`slugPt` duplicados o faltantes. El admin no publicó fichas nuevas desde el
20/11 —el sitemap está en 311 URLs, las mismas tres de Caviahue del 19/11 más
las dos páginas nuevas—. Siguen marcados los dos de siempre, los dos de
prioridad baja porque cuestan un 301 sobre una URL ya indexada: el `-2` de
`rota-galesa-represa-futaleufu-trevelin-2` y el `cabalgatas` en español del
slug pt de `cabalgatas-familiares`. IndexNow: Yandex 200 OK; **Bing sigue en
403**, el cuarto intento, a la espera del token XML de Marcelo (pendiente 11).

**Qué quedó pendiente.** Del 3c quedan sólo páginas chicas: las dos de
Península Valdés (13 enlaces cada una, y una de ellas ya es un 301), las cinco
del micrositio del valle (2 cada una) y `/que-comer-patagonia/` (1). Se pueden
hacer dos o tres en una sola corrida, con el mismo método. Lo demás sigue
igual: **Caviahue–Copahue** esperando que Marcelo diga si Neuquén se queda, el
**renombre de la ficha del Hotel Gema** en el admin (sigue siendo
`/experiencias/alojamiento/`), las **35 fotos y los 26 logos** que faltan, el
OK para `footer.js` y el token de Bing. De código queda el `TouristDestination`
de las cinco páginas del valle, el `faq-es.json` del pendiente 9 y el CDN de
Tailwind del pendiente 10. **Dato nuevo para ese pendiente 10:**
`/que-hacer-patagonia/` tampoco usa el CDN de Tailwind —tiene un build
recortado embebido, igual que el calendario de fauna—, así que cualquier
bloque nuevo ahí tiene que usar sólo clases que ya estén en el archivo.
**Y un hallazgo chico para anotar:** la página renderiza **un solo bloque de
JSON-LD** (FAQPage), mientras las equivalentes en Astro declaran dos. Le falta
el `Article`/`BreadcrumbList` colgado del `@id` de la `Organization`, que es
exactamente el arreglo del pendiente 9c que ya se hizo en las ocho guías de
`public/guias-de-viaje/`: el mismo molde, una página más.

### 24/11/2026

**Qué se hizo.** Se cerró el pendiente 3c, que venía desde el 21/11 y era el
más grande que quedaba de código. Las seis páginas informativas de `public/`
que todavía mandaban todos sus enlaces de excursión al ancla `#tour/` de la
app de reservas ahora tienen su bloque de enlaces a las fichas de
`/experiencias/`: la guía de Península Valdés (11), la portada del micrositio
del valle (6), Dolavon (5), Rawson (4), Gaiman (3), 28 de Julio (3) y la guía
gastronómica (21). Con las dos del 22 y 23/11 y la de Trelew del 21/11, las
ocho páginas del problema están hechas y el sitio sumó **87 enlaces internos
a fichas** que antes no existían. En las seis de hoy no se tocó un solo
enlace existente: el camino a la venta es exactamente el de ayer.

**Qué se mide como resultado.** Que las fichas dejen de depender del listado
`/experiencias/` para recibir autoridad interna —que es la causa probable de
buena parte de las 147 páginas no indexadas del pendiente 1— y que las
páginas largas empiecen a rankear también por nombre de prestador y de mesa
("Cantina Marcelino", "El Viejo Molino de Dolavon", "Puerto Cangrejo
Comodoro"), que hoy no tenían ningún enlace con ese texto apuntando a una
página indexable. En la guía gastronómica el salto es el más grande del
pendiente: de 0 a 21 enlaces, y son 21 fichas de gastronomía que hasta hoy
sólo colgaban del listado.

**Mantenimiento de la corrida (pendiente 13).** El barrido no encontró nada
que hacer: 121 fichas publicables y 121 meta descriptions escritas, cero
`slugPt` duplicados o faltantes. El admin no publicó fichas nuevas desde el
20/11: el sitemap sigue en 311 URLs. Siguen marcados los dos de siempre, los
dos de prioridad baja porque cuestan un 301 sobre una URL ya indexada: el
`-2` de `rota-galesa-represa-futaleufu-trevelin-2` y el `cabalgatas` en
español del slug pt de `cabalgatas-familiares`. IndexNow: Yandex aceptó las
tres tandas (200/202); **Bing sigue en 403**, el quinto intento, a la espera
del token XML de Marcelo (pendiente 11).

**Qué quedó pendiente.** Del 3c ya no queda nada de código, sólo el
mantenimiento de sumar las fichas nuevas al bloque de la página informativa
que corresponda. Lo que sigue arriba en la cola: **Caviahue–Copahue**
esperando que Marcelo diga si Neuquén se queda (pendiente 3b), el `Article` /
`BreadcrumbList` que le falta a `/que-hacer-patagonia/` —hoy declara un solo
bloque de JSON-LD, el mismo molde del 9c que ya se aplicó ocho veces—, el
`TouristDestination` de las cinco páginas del valle, el `faq-es.json` del
pendiente 9 y el CDN de Tailwind del pendiente 10. **Y un hallazgo nuevo,
anotado en el 3c:** el único enlace de excursión de la página de Rawson dice
"avistaje de toninas overas" y apunta al avistaje de ballenas de El
Doradillo, que es otro animal y otra ciudad; no se tocó porque es el único
camino a la oferta de esa página, y el catálogo no tiene hoy ninguna ficha de
toninas. Decisión de Marcelo: sumar la excursión o reescribir el rótulo.

### 25/11/2026

**Qué se hizo.** El pendiente 13, que esta vez trajo trabajo de verdad: el
barrido abrió con 126 fichas publicables contra 121 meta descriptions. El
admin había cargado cinco fichas de **All patagonia**, un prestador nuevo en
Ushuaia —el Parque Nacional Tierra del Fuego, los Lagos Escondido y Fagnano,
los Lagos 4x4 Off Road, la cabalgata de una hora en el lago Escondido y el
sobrevuelo en helicóptero a la Laguna Esmeralda—. Se les escribió la meta
description a mano a las cinco, se les arregló el título gritado al
helicóptero, y se las enlazó desde `/que-hacer-en-ushuaia/`, que pasó de 14 a
18 enlaces a ficha.

**Y en el medio apareció lo importante de la corrida, que no estaba en ningún
pendiente: una de las fichas nuevas estaba a un deploy de quedarse con una URL
ya indexada de otro prestador.** La ficha nueva del Parque Nacional Tierra del
Fuego tiene el **mismo título exacto** que la de Noelia Ferrario, dueña de
`/experiencias/parque-nacional-tierra-del-fuego/` desde antes y con su página
en portugués publicada. La regla 1 de `src/lib/slugs.js` —"la URL que ya está
indexada no cambia"— se implementaba quedándose con la última ficha del grupo
en el orden en que llegan los tours, y ese orden es el de los IDs de documento
de Firestore, no el de publicación: el ID de la ficha nueva ordena después, así
que en el próximo deploy la URL indexada habría pasado a mostrar el tour de
otro prestador, con la meta description y la traducción al portugués del tour
viejo encima. Se arregló con `src/data/slugs-fijos.js`, una tabla de datos que
ancla un slug publicado a su `tourId`: la ficha nueva pasó a
`/experiencias/parque-nacional-tierra-del-fuego-all-patagonia/` y la vieja no
se movió. **Verificado en producción después del deploy:** la URL sigue
sirviendo el tour de Noelia Ferrario, las cinco nuevas dan 200 y el sitemap
pasó de 311 a 316 URLs sin que desaparezca ninguna.

**Qué se mide como resultado.** Lo primero, que no se pierda nada: una URL
indexada que cambia de contenido pierde el historial que tiene en Google y
arranca de cero con un texto que no es el que la trajo hasta acá, y eso no
pasó. Después, que las cinco fichas nuevas entren al índice ya con su
description escrita en vez del respaldo genérico, enlazadas desde la guía del
destino y no sólo desde el listado. Y de paso, que los títulos de las fichas
de Ushuaia dejen de publicar cuatro grafías del mismo lugar: el `<title>` es
el elemento que más pesa y venía diciendo "Ushuaia. Tierra del Fuego" en una
ficha y "Ushuaia-Tierra del Fuego" en la de al lado.

**Mantenimiento de la corrida (pendiente 13).** Las cinco fichas sin
description quedaron resueltas: 126 de 126. Cero `slugPt` duplicados o
faltantes. Siguen marcados los dos de siempre, de prioridad baja porque
cuestan un 301 sobre una URL ya indexada: el `-2` de
`rota-galesa-represa-futaleufu-trevelin-2` y el `cabalgatas` en español del
slug pt de `cabalgatas-familiares`. Siguen los dos duplicados de carga del
admin (`alojamiento` del Hotel Gema y `navegacion-rio-grande-full-day` de
MerakiSur). IndexNow: Yandex 200 OK; **Bing sigue en 403**, el sexto intento,
a la espera del token XML de Marcelo (pendiente 11). **Y el barrido creció:**
ahora hace seis cruces, el nuevo es el del sitemap servido contra los slugs
que calcula el código, que es el que habría cantado este problema solo.

**Qué quedó pendiente.** Arriba de la cola queda ahora el **pendiente 3
reabierto**: las cinco fichas nuevas no tienen versión en portugués y son hoy
lo de más valor para traducir que hay en el catálogo —Ushuaia es destino
grande para Brasil, la guía pt del destino ya está publicada, y la cabalgata y
el helicóptero no compiten con nada—. La recomendación concreta está escrita
en el pendiente: traducir tres y dejar dos colgadas de catálogo. Después sigue
igual: **Caviahue–Copahue** esperando que Marcelo diga si Neuquén se queda
(3b), el `Article`/`BreadcrumbList` que le falta a `/que-hacer-patagonia/`, el
`TouristDestination` de las cinco páginas del valle, el `faq-es.json` del
pendiente 9 y el CDN de Tailwind del 10. **Nuevo para Marcelo:** el nombre del
prestador cargado como "All patagonia " (p minúscula y espacio al final, sólo
se arregla en el admin) y la decisión de si se quedan las dos fichas del mismo
paseo que ahora comparten catálogo con Noelia Ferrario (Parque Nacional y
Lagos Off Road).

### 26/11/2026 — Ushuaia en portugués: la cavalgada, el helicóptero y los lagos

**Qué se hizo.** El pendiente 3, reabierto anteayer por las cinco fichas nuevas
de All patagonia, quedó cerrado por el lado que se podía cerrar: **las tres de
más valor para Brasil tienen hoy página en `/pt-br/`**, escritas a mano en
`src/data/traducciones-pt.json` con el slug único como clave y el `hash` de la
huella de Firestore, así que el script no las va a pisar. Son la cavalgada de
una hora en el lago Escondido (`cavalgada-no-lago-escondido-ushuaia`), el
sobrevuelo en helicóptero a la Laguna Esmeralda
(`sobrevoo-de-helicoptero-laguna-esmeralda-ushuaia`) y la excursión de día
completo a los lagos Escondido y Fagnano por el paso Garibaldi
(`lagos-escondido-e-fagnano-passo-garibaldi-ushuaia`). Las tres llevan título
de menos de 70 caracteres con el lugar, meta description de 147 a 154, el
cuerpo completo con lo que incluye y lo que no, horarios, dificultad y ropa
recomendada, el `alt` de la foto y tres FAQ con las preguntas que hace un
brasileño. **Y la guía pt del destino las enlaza**: al bloque de los lagos se
le sumaron las dos de All patagonia, y se agregó un **bloque nuevo de sobrevuelo
en helicóptero**, porque "sobrevoo de helicóptero Ushuaia" es una búsqueda
propia del brasileño y en la guía en español el helicóptero vive metido dentro
del bloque de trekkings. La guía pasó de 14 a 17 enlaces a ficha pt.

**Qué se mide como resultado.** Que la cabalgata y el helicóptero entren al
índice de Google Brasil: son las dos únicas fichas del catálogo que no compiten
con nada nuestro —no había cabalgata ni sobrevuelo en Ushuaia—, así que no le
restan posiciones a ninguna página propia y cubren dos búsquedas que hasta hoy
no teníamos en portugués. De los lagos, que no se pise con
`lagos-off-road-4x4-escondido-e-fagnano-ushuaia`: por eso el texto se escribió
desde el cuerpo en español de All patagonia y no tiene una frase en común con
el del 4x4 de Noelia. Y que la guía pt reparta autoridad a tres fichas más:
antes estos tres paseos no existían en portugués y el bloque de los lagos
ofrecía una sola opción.

**Verificado en producción después del deploy.** Las tres URLs nuevas dan 200,
la guía pt también, el `hreflang` es recíproco en los tres pares (la pt declara
su española y la española su pt, con `x-default` al español) y el sitemap pasó
de **316 a 319 URLs** sin que desaparezca ninguna. Las tres páginas publican
`Product` y `FAQPage`. IndexNow con el filtro `ushuaia` avisó 15 URLs: **Yandex
200 OK, Bing 403** por séptima vez, a la espera del token XML de Marcelo
(pendiente 11).

**Mantenimiento de la corrida (pendiente 13).** 126 de 126 fichas con meta
description en español. Cero `slugPt` duplicados o faltantes. Cero URLs de
ficha que desaparecerían en el próximo deploy y cero fichas nuevas fuera del
sitemap servido. Siguen marcados los dos de siempre, de prioridad baja porque
cuestan un 301 sobre una URL ya indexada (el `-2` de
`rota-galesa-represa-futaleufu-trevelin-2` y el `cabalgatas` en español del
slug pt de `cabalgatas-familiares`) y los dos duplicados de carga del admin
(`alojamiento` del Hotel Gema y `navegacion-rio-grande-full-day` de MerakiSur).

**Qué quedó pendiente.** De la cola de portugués no queda nada que valga una
corrida: las 32 fichas sin pt son de valor bajo o cuelgan de decisiones de
catálogo. Arriba de la cola queda **Caviahue–Copahue (3b)**, que necesita que
Marcelo diga si Neuquén se queda; después, trabajo de código que no depende de
nadie: el `Article`/`BreadcrumbList` que le falta a `/que-hacer-patagonia/`, el
`TouristDestination` de las cinco páginas del valle, el `faq-es.json` del
pendiente 9 y el CDN de Tailwind del 10. **La próxima corrida, si Marcelo no
contesta lo de Neuquén, debería agarrar los datos estructurados**, que son
puro código y no esperan a nadie.

### 27/11/2026 — Las guías del valle pasan a ser destinos, y cinco páginas sin foto social

**Qué se hizo.** Dos cosas, las dos de código y ninguna esperando a nadie.
**(1) `TouristDestination` en las cinco páginas de localidad del valle del
Chubut.** Desde el 19/11 esas páginas declaran `Article` + `BreadcrumbList`,
que le dice a Google "esto es un texto firmado por nosotros", pero no le decía
*qué lugar describe*. Ahora cada una suma un nodo `TouristDestination` al mismo
`@graph`, con las coordenadas de la localidad, `containedInPlace` en Chubut,
los perfiles de viajero que corresponden a cada pueblo y un
`includesAttraction` escrito desde lo que la página efectivamente cuenta —el
MEF y el Patagotitan en Trelew, las casas de té y Bryn Gwyn en Gaiman, las
norias y el molino de 1927 en Dolavon, los tulipanes y el trigo de las medallas
de oro en 28 de Julio, las toninas y Playa Unión en Rawson—, y el `Article`
queda enlazado al destino con `about`. **(2) Un barrido de `og:image` sobre
todo el repo que destapó cinco páginas del sitemap compartiéndose sin foto:**
`/que-hacer-patagonia/` y `/calendario-fauna/` apuntaban a `/og-default.jpg`,
un archivo que no existe; `/puerto-madryn` y `/esquel-trevelin` a sus propios
`og-*.jpg` inexistentes; y `/valle-del-chubut` tenía la ruta relativa, que
Open Graph no acepta. Las cinco quedaron apuntando a una imagen que sirve 200.

**De paso se corrigió la bitácora.** El pendiente que esta misma cola venía
arrastrando desde el 23/11 —"a `/que-hacer-patagonia/` le falta el
`Article`/`BreadcrumbList`"— **estaba vieja**: la página declara un `@graph` de
cinco nodos (`Organization`, `WebPage`, `BreadcrumbList`, `FAQPage` y un
`ItemList` de 85 `TouristAttraction`), que es lo correcto para un índice de
actividades; un `Article` ahí sería un error, no una mejora. Lo que sí le
faltaba era el `og:image`, y se arregló. Vale como aviso de método: cuatro
corridas seguidas copiaron ese renglón de la cola sin volver a mirar el
archivo.

**Qué se mide como resultado.** Del `TouristDestination`, que las cinco páginas
del valle dejen de ser "un artículo sobre algo" y pasen a ser elegibles para
los resultados de lugar y para las respuestas generadas por IA, que leen
`geo` y `includesAttraction` para armar un itinerario; las coordenadas también
las vuelven candidatas a aparecer en búsquedas con intención geográfica
("qué hacer cerca de Gaiman"). Del `og:image`, algo más directo y más fácil de
ver: cada vez que alguien pegaba el enlace de `/que-hacer-patagonia/` en
WhatsApp o en Facebook, la tarjeta salía sin foto, y eso se come el clic. Son
cinco páginas indexadas y una de ellas es el índice de 85 actividades.

**Verificado en producción después del deploy.** Las cinco URLs del valle
publican el `TouristDestination` con sus coordenadas; el barrido renderizado
(`scripts/barrido-render.mjs`) confirma que el bloque **sobrevive al montaje de
React** en las cinco y que cada una sigue con exactamente un `h1`. Las cinco
`og:image` nuevas sirven 200. El sitemap pasó de **319 a 321 URLs**: las dos
nuevas son las navegaciones del Canal Beagle de All patagonia, que sirven 200 y
publican su título y su description. IndexNow en tres tandas: **Yandex 200/202
en las tres, Bing 403 por octava vez**, a la espera del token XML de Marcelo
(pendiente 11). Los 3 recursos en 404 que informa el barrido en cuatro de las
cinco páginas del valle son las fotos que faltan, ya anotadas en "Para Marcelo".

**Mantenimiento de la corrida (pendiente 13).** 128 fichas publicables contra
126 descriptions: el admin había cargado dos fichas nuevas de **All patagonia**
en Ushuaia, las dos navegaciones del Canal Beagle (la Pinguinera de 5 h en
catamarán hasta la isla Martillo y la corta de 2.30 h). Las dos quedaron con su
meta description escrita a mano, 151 y 154 caracteres. Cero `slugPt` duplicados
o faltantes, cero URLs de ficha que desaparecerían en el próximo deploy. Siguen
marcados los dos de siempre, de prioridad baja porque cuestan un 301 sobre una
URL ya indexada (el `-2` de `rota-galesa-represa-futaleufu-trevelin-2` y el
`cabalgatas` en español del slug pt de `cabalgatas-familiares`) y los dos
duplicados de carga del admin (`alojamiento` del Hotel Gema y
`navegacion-rio-grande-full-day` de MerakiSur).

**Qué quedó pendiente.** De datos estructurados ya no queda nada que mueva la
aguja: lo único abierto del pendiente 8 es el `priceValidUntil`, que depende de
que Marcelo defina la vigencia del precio, y un detalle semántico menor anotado
hoy (el `isPartOf` de dos páginas apunta a la `Organization` en lugar de a un
`WebSite`). Arriba de la cola sigue **Caviahue–Copahue (3b)**, esperando que
Marcelo diga si Neuquén se queda. Después, sin depender de nadie: el **CDN de
Tailwind del pendiente 10**, una página por corrida, que es lo que queda de
peso real; el `faq-es.json` del pendiente 9; y el mantenimiento del 3c, sumar
las fichas nuevas al bloque de la página informativa que les corresponde —las
dos navegaciones del Canal Beagle deberían entrar al bloque náutico de la guía
de Ushuaia, en español y en portugués—. **La próxima corrida, si Marcelo no
contesta lo de Neuquén, debería agarrar el CDN de Tailwind**, que es lo último
grande que es puro código.

### 28/11/2026 — El Calafate dejó de tener una sola ficha

**Qué se hizo.** El barrido de mantenimiento (pendiente 13) encontró **cuatro
fichas nuevas de All patagonia**, y una de ellas cambió el plan de la corrida:
*Glaciar Perito Moreno con Safari Nautico*, en **El Calafate**. Hasta anoche
Santa Cruz tenía **una sola** ficha publicada, y las dos guías de El Calafate
—la de español y la pt, las dos del 16/11— decían textualmente en su bloque de
honestidad de catálogo que "vendemos un solo paseo del parque". Así que en vez
de agarrar el CDN de Tailwind, que era lo que la corrida anterior recomendaba,
se trabajó entera la ficha nueva, que vale mucho más: **"Perito Moreno" es la
búsqueda más grande del brasileño en toda la Patagonia argentina**, y la guía
pt de El Calafate se había publicado aceptando que el clic se iba a ir al
listado porque no había a dónde derivarlo.

Las cuatro descriptions quedaron escritas a mano (142 a 144 caracteres). El
título del Perito Moreno también: el admin lo cargó como "Safari **Nautico**",
sin tilde, y el respaldo algorítmico de `titulos.js` **no lo arregla** porque
sólo aplica la tabla de acentos dentro de un tramo gritado, y "Safari Nautico"
—bien capitalizado— no es un tramo gritado. La ficha se tradujo al portugués a
mano, con cuerpo completo, meta description de 141 caracteres, `altImagem` y
tres FAQ, y las dos guías de El Calafate la suman en el bloque del glaciar
—junto con el tour alternativo, que no se pisan: uno va por la Ruta 11 con 2.30 h
libres en pasarelas, el otro por el camino viejo de ripio con la senda a la playa
de icebergs— y en el bloque de navegaciones, porque el safari náutico ahora sí es
nuestro, como opcional. Se corrigieron los tres textos de cada página que decían
que vendemos un solo paseo.

**Y un hallazgo que no estaba buscando.** Al revisar cómo se publica el nombre
del prestador apareció que **dos de los catorce lo tienen cargado con un espacio
al final** —"All patagonia " (11 fichas) y "VERTICE EXPEDICIONES " (5)— y que ese
espacio viajaba al `seller.name` del `Offer` de los datos estructurados y al chip
visible de **16 fichas**. Esta bitácora lo tenía anotado como resuelto ("el
espacio ya lo recorta el código"), y era verdad sólo del `<title>`.
`prestadorLegible()` lo recorta ahora en los cuatro lugares donde el nombre se
publica y de paso aplica la tabla `PROPIOS`, lo que arregla **"All patagonia" →
"All Patagonia"** —la mitad (a) del bullet de "Para Marcelo" del 25/11, que decía
que eso sólo se podía arreglar en el admin— y "Forastero tour" → "Forastero Tour".
No mueve ningún slug: la URL de una ficha hermana se arma con
`slugificar(proveedor)`, que baja a minúsculas y saca los espacios.
`/aike/catalogo.json` se dejó publicando el nombre crudo, a propósito, para no
tocar nada que lea por nombre de prestador.

**Qué se mide como resultado.** Lo grande es Brasil: El Calafate pasa de una a
dos fichas en portugués y la ficha nueva ataca de frente la consulta más grande
del mercado ("Glaciar Perito Moreno", "passarelas Perito Moreno", "safári
náutico Perito Moreno"), con la guía pt enlazándola dos veces. En español, el
`<title>` de la ficha ahora dice "safari náutico" con tilde, que es como se
escribe la búsqueda. Y del arreglo del prestador: 16 fichas dejan de publicar un
nombre de vendedor con basura al final en el `Offer`, que es el campo que lee
Google para los resultados con precio.

**Verificado en producción después del deploy.** Las cinco URLs nuevas sirven
200. El `<title>` del Perito Moreno publica la tilde, el `hreflang` es recíproco
entre las dos lenguas y la página pt declara `Product`/`Offer`, `BreadcrumbList`
y `FAQPage` con sus tres preguntas. El `seller.name` de la ficha hermana de
All patagonia publica "All Patagonia", sin espacio. El sitemap servido pasó de
**321 a 326 URLs**, y el cruce contra el sitemap anterior da **cero URLs
publicadas que desaparezcan**. El barrido renderizado confirma que las dos guías
mantienen un solo `h1`, sus dos bloques de JSON-LD, los tres `hreflang` y cero
recursos en 404, y que los cuatro enlaces a ficha sobreviven al montaje de React.
El único aviso del barrido es el enlace `.html` al botón de reserva, que es la
app y es zona prohibida. IndexNow en cinco tandas: **Yandex 200 OK en las cinco,
Bing 403 por novena vez**, a la espera del token XML de Marcelo (pendiente 11).

**Mantenimiento de la corrida (pendiente 13).** 132 fichas publicables contra
128 descriptions antes de la corrida, 132 contra 132 después. Cero `slugPt`
duplicados o faltantes, cero URLs de ficha que desaparecerían en el próximo
deploy. Siguen marcados los dos de prioridad baja de siempre, que cuestan un 301
sobre una URL indexada (el `-2` de `rota-galesa-represa-futaleufu-trevelin-2` y
el "cabalgatas" en español del slug pt de `cabalgatas-familiares`) y los dos
duplicados de carga del admin (`alojamiento` del Hotel Gema y
`navegacion-rio-grande-full-day` de MerakiSur).

**Qué quedó pendiente.** Tres solapamientos nuevos, los tres de All patagonia,
quedaron en "Para Marcelo": el Parque Nacional con tren contra el de Explore
Tierra del Fuego, el tercer trekking a la Laguna Esmeralda del catálogo y la
tercera navegación del Beagle del mismo prestador. **Las tres fichas nuevas que
no se tradujeron cuelgan de esa decisión**, porque las tres pisan una ficha que
ya tiene su página pt. Arriba de la cola sigue **Caviahue–Copahue (3b)**,
esperando que Marcelo diga si Neuquén se queda. Sin depender de nadie quedan: el
**CDN de Tailwind del pendiente 10**, que es lo último grande que es puro código
y que esta corrida postergó a propósito; el `faq-es.json` del pendiente 9; y el
detalle semántico del `isPartOf` de dos páginas, anotado el 27/11. **Y una mejora
del barrido que conviene hacer en la próxima corrida que lo toque:** pasar cada
título nuevo por la tabla `ACENTOS` **sin exigir que esté gritado** —el caso
"Safari Nautico" de hoy— y listar los `proveedorNombre` con espacios al borde o
grafías en minúscula, que es el cruce que encontró el problema del `seller.name`.

### 29/11/2026 — El CDN de Tailwind fuera de cinco páginas

**Qué se hizo.** El barrido de mantenimiento (pendiente 13) dio limpio —132
fichas publicables contra 132 descriptions, cero `slugPt` duplicados o
faltantes, cero URLs de ficha que desaparecerían en el próximo deploy, el
sitemap estable en 326 URLs y ninguna ficha nueva del admin desde el 28/11—,
así que la corrida agarró lo que las dos anteriores venían recomendando y
postergando: **el CDN de Tailwind del pendiente 10**, que era lo último grande
que es puro código.

Cinco páginas de `public/` cargaban `https://cdn.tailwindcss.com`. Eso no es
una hoja de estilos: son **451 KB de JavaScript** que descargan un compilador y
compilan las clases **en el navegador**, en cada visita, antes de que la página
pueda pintar. Es de los peores vecinos que puede tener un LCP. Las cinco pasan
ahora a una hoja compilada con sólo las clases que cada una usa: **4,2 KB la
home, 5,7 `/prestadores`, 4,3 `/ecosistema` y 2,1 cada página legal**, en el
cable, y cero JavaScript. El checkout y las tres páginas de pago no se tocaron.

**El método quedó versionado** en `scripts/compilar-tailwind.mjs`, porque esto
hay que volver a hacerlo cada vez que se agreguen clases y en las páginas que
faltan. Tres cosas que costó descubrir y quedaron escritas adentro: compilar
con **Tailwind v3** (la versión que sirve el CDN; el repo tiene v4 porque la usa
Astro, y las dos no generan lo mismo) **sin tocar el `node_modules` del repo**,
que está versionado entero; meter en el `content` **los `.js` locales que la
página carga**, porque `public/footer.js` arma el pie con clases escritas
adentro y sin él el pie salía sin estilos; y poner el `<link>` **después** de
Font Awesome, porque el CDN inyectaba su `<style>` al final del `<head>` y por
eso le ganaba el empate de especificidad a `.fa-brands` —con la hoja antes, los
iconos de `text-lg` pasaban de 28 a 18 px de alto y los botones perdían 4 px—.
Los dos errores aparecieron en la verificación, no en producción.

**Y una segunda cosa, del pendiente 15.** La corrida del 28/11 dejó pedido
pasar cada título por la tabla de acentos sin exigir que esté gritado. Hacerlo
encontró dos títulos que publicaban un topónimo sin tildes, y al mirar por qué
apareció que el problema no era la tabla sino **dónde se aplicaba**:
`conNombresPropios()` —que ya sabía escribir "Península Valdés" y "Futaleufú"—
corría sobre el campo `destino` y nunca sobre el título. Ahora corre sobre
todos los títulos. Cambian **4 de 132** y ninguna URL se mueve.

**Qué se mide como resultado esperado.** Lo de Tailwind es Core Web Vitals
puro: la home y las dos páginas de captación dejan de descargar y ejecutar 451
KB antes de pintar, que es exactamente lo que Google mide en campo para LCP.
No hay un número que se pueda verificar el mismo día —los datos de campo de
Search Console se mueven en 28 días—, así que lo que corresponde es volver a
mirarlo dentro de un mes. Lo de los títulos es más directo: la ficha de
"Solo Ballenas / Tour y Traslados a Península Valdés" publicaba su `<title>` y
su `h1` sin tildes sobre la que es de las búsquedas más grandes del sitio, y
ahora los publica bien.

**Verificado en producción después de los dos deploys.** Las cinco hojas
sirven 200 con `text/css`; ninguna de las cinco páginas trae ya el `<script>`
del CDN y el checkout sí lo trae, como tiene que ser. Las cinco renderizadas
con Chromium a 1280 y 390 px dan **exactamente las mismas alturas de página**
que antes del cambio (home 900/844, `/prestadores` 4853/8207, `/ecosistema`
7580/13041, `/privacidad` 2910/5396, `/terminos` 2939/5494), con un solo `h1` y
el mismo conteo de enlaces en cada una. Los cuatro títulos corregidos publican
sus tildes en el `<title>` y en el `h1`. El sitemap sigue en **326 URLs**.
IndexNow: **Yandex 202 Accepted, Bing 403 por décima vez**, a la espera del
token XML de Marcelo (pendiente 11).

**Mantenimiento de la corrida (pendientes 13 y 15).** 132 fichas publicables
contra 132 descriptions, antes y después. Cero fichas nuevas del admin. Cero
`slugPt` duplicados o faltantes, cero URLs de ficha que desaparecerían. Siguen
marcados los dos de prioridad baja de siempre, que cuestan un 301 sobre una URL
indexada (el `-2` de `rota-galesa-represa-futaleufu-trevelin-2` y el
"cabalgatas" en español del slug pt de `cabalgatas-familiares`) y los dos
duplicados de carga del admin (`alojamiento` del Hotel Gema y
`navegacion-rio-grande-full-day` de MerakiSur). El cruce nuevo de títulos da
cero después del arreglo; el de nombres de prestador da tres, los tres ya
publicados limpios por el código y anotados para el admin.

**Qué quedó pendiente.** Del CDN de Tailwind quedan cuatro páginas, todas de
menos peso: `/aike` (la única del sitemap, y la que no tiene `tailwind.config`
propio), `/billetera-turista`, `/manual-prestador` y `/guias`, las tres fuera
del sitemap. Con el script ya hecho, las cuatro son **una sola corrida**, no
cuatro. Y quedó anotado como barato y no hecho el `Cache-Control` propio para
`/assets/css/*` en `public/_headers`, que no se metió en la misma corrida a
propósito: los archivos no llevan hash en el nombre y un caché largo deja
estilos viejos después de regenerar. Arriba de la cola sigue
**Caviahue–Copahue (3b)**, esperando que Marcelo diga si Neuquén se queda, y
los **tres solapamientos de All patagonia** del 28/11, que tienen tres
traducciones al portugués colgadas de esa decisión. Sin depender de nadie
quedan el `faq-es.json` del pendiente 9 y el detalle semántico del `isPartOf`
del 27/11.

### 30/11/2026

**Qué se tocó.** El pendiente 10, que es el de más arriba de la cola que no
depende de nadie, y la corrida anterior lo había dejado con la mitad del
trabajo hecha y el método ya en un script. Las cuatro páginas que seguían
cargando el CDN de Tailwind —`/aike`, `/billetera-turista`,
`/manual-prestador` y `/guias`— pasaron a su hoja compilada. **Fue una sola
corrida para las cuatro, como quedó anotado el 29/11**, porque
`scripts/compilar-tailwind.mjs` ya estaba hecho: el trabajo real fue el
reemplazo a mano del `<script>` por el `<link>` en cada `<head>` —después de
Font Awesome, nunca antes— y la verificación.

**Y tres cosas que no estaban en el plan pero salieron de hacerlo.** La
primera: `scripts/tailwind/README.md` **no existía**, aunque el `<head>` de
las cinco páginas del 29/11 lo citaba como el lugar donde está escrito cómo
regenerar una hoja. Ahora existe, con el cómo, el dónde vive el tema, la zona
prohibida y las cinco trampas del método. La segunda: el comentario que el
propio reemplazo deja escrito en el `<head>` **rompía el script**, porque
decía `tailwind.config` y el recorte por llaves lo tomaba por el objeto de
configuración; `/aike` compiló la primera vez (cuando el CDN todavía estaba) y
no volvió a compilar nunca más. Se arregló en el script —saca los comentarios
antes de buscar el config— y también en los nueve comentarios. La tercera, del
mismo palo y más sutil: ese comentario nombraba la clase `text-lg`, y el
escáner de Tailwind **lee los comentarios**, así que `privacidad.css` y
`terminos.css` llevaban una regla `.text-lg` que esas páginas no usan. Ahora
ningún comentario nombra una clase, y la prueba de que quedó bien es que las
cinco hojas del 29/11 recompilan **byte a byte iguales** a lo que estaba en
`main`: el script es idempotente.

**El `Cache-Control` que había quedado anotado como barato también se hizo**,
y midiéndolo en producción apareció algo que no se sabía. `public/_headers` le
pide ahora `public, max-age=3600, must-revalidate` a `/assets/css/*` —una hora
y no más, porque los archivos no llevan hash en el nombre y un caché largo
serviría estilos viejos después de regenerar—. **Pero producción devuelve
`max-age=14400`**, y lo devuelve también en `/robots.txt`, que no tiene
ninguna regla escrita: o sea que el **Browser Cache TTL del panel de
Cloudflare está reescribiendo el `max-age` de todo el dominio**. La regla del
repo es la correcta y queda lista, pero hoy no manda ella. Eso además explica
algo viejo: la caché de 600 segundos que `_headers` le pide al widget de
Quimey "para que los cambios lleguen rápido" **nunca funcionó**, son cuatro
horas igual que el resto. Va a "Para Marcelo" porque se arregla con un clic en
el panel ("Respect Existing Headers") y afecta a todo el dominio, checkout
incluido.

**Qué se mide como resultado esperado.** Lo mismo que el 29/11 y por la misma
razón: es Core Web Vitals puro, y los datos de campo de Search Console se
mueven en 28 días, así que no hay número que verificar el mismo día. Lo que sí
se puede afirmar es el mecanismo: `/aike` —la única de las cuatro que está en
el sitemap— deja de descargar y ejecutar ~400 KB de JavaScript antes de
pintar, que es exactamente lo que Google mide para LCP. Las otras tres no
están en el sitemap, así que ahí la mejora es para el usuario y no para el
buscador: `/manual-prestador` es la página que lee un prestador nuevo y
`/guias` es una landing de venta, las dos pesadas y las dos bastante visitadas
desde el footer. **Conviene volver a mirar LCP de la home y de `/aike` en
Search Console alrededor del 27/12.**

**Verificado en producción después del deploy.** Las cuatro páginas sirven su
`<link>` y ninguna trae ya el `<script>` del CDN; el checkout sí lo trae, como
tiene que ser. Las nueve hojas de `/assets/css/` sirven **200 con
`text/css`**. El sitemap sigue en **326 URLs**. IndexNow sobre `/aike`:
**Yandex 200 OK, Bing 403 por undécima vez**, a la espera del token XML de
Marcelo (pendiente 11).

**Mantenimiento de la corrida (pendientes 13 y 15).** 132 fichas publicables
contra 132 descriptions escritas: **cero fichas nuevas del admin** desde el
28/11. Cero `slugPt` duplicados o faltantes, cero URLs de ficha que
desaparecerían, cero títulos a los que la tabla de acentos les cambiaría algo.
37 fichas sin portugués, todas las ya anotadas como de valor bajo o colgadas
de una decisión de catálogo. Siguen marcados los dos de prioridad baja de
siempre (el `-2` de `rota-galesa-represa-futaleufu-trevelin-2` y el
"cabalgatas" en español del slug pt de `cabalgatas-familiares`), los dos
duplicados de carga del admin (`alojamiento` del Hotel Gema y
`navegacion-rio-grande-full-day` de MerakiSur) y los tres nombres de prestador
sucios, los tres ya publicados limpios por el código.

**Qué quedó pendiente.** Del pendiente 10 queda sólo **comprimir las imágenes
de las guías de `public/guias-de-viaje/`**, que es la mitad de rendimiento que
no se tocó nunca. Se anotaron tres hallazgos menores del barrido en el
pendiente **10b**: `/guias` renderiza **cero `h1`**, `/aike` y
`/billetera-turista` siguen siendo callejones sin salida (0 y 1 enlace), y las
clases `border-white/12` y `border-white/8` **no existen en Tailwind v3** y
nunca pintaron nada, ni con el CDN ni ahora. Arriba de la cola sigue
**Caviahue–Copahue (3b)**, esperando que Marcelo diga si Neuquén se queda, y
los **tres solapamientos de All patagonia** del 28/11, que tienen tres
traducciones al portugués colgadas de esa decisión. Sin depender de nadie
quedan el `faq-es.json` del pendiente 9, el detalle semántico del `isPartOf`
del 27/11 y el `h1` de `/guias`.

### 01/12/2026 — La guía de Esquel–Trevelin pesaba 33 MB de fotos

**Qué se tocó.** Lo único que quedaba vivo del pendiente 10 sin depender de
nadie: las imágenes de las guías de `public/guias-de-viaje/`, que es la mitad
de rendimiento que no se había tocado nunca. Se empezó por la peor y por
bastante: **Esquel–Trevelin cargaba 33,07 MB en 25 fotos**, y las cargaba
todas, porque esa guía no usa `<img>` sino `background-image` en estilos en
línea —ahí no hay `loading="lazy"` que contenga nada—. Hoy sirve **3,83 MB en
WebP calidad 80**, redimensionadas al ancho que realmente se muestra. La
página entera, medida contra producción después del deploy, pesa **3,96 MB**.

**Por qué el ancho de display importa más que la calidad.** El caso que lo
explica todo son las cuatro miniaturas del índice de estaciones: son PNG de
1.024×1.024 que pesaban entre 221 KB y 2 MB, y el CSS las muestra a **100 px**
(`flex: 0 0 100px`). Bajadas a 300 px de fuente quedan en 8–24 KB: entre un 96%
y un 99% menos, sin que se note en pantalla. Por eso el script lleva
`--cap <regex>=<ancho>` y no una sola calidad para todo.

**Qué quedó escrito para la próxima.** `scripts/optimizar-imagenes.mjs`, con
el mismo criterio que `compilar-tailwind.mjs`: dry run por defecto, **no toca
el HTML** (el reemplazo de la extensión se hace aparte para verlo en el diff) y
**no borra los originales**. Adentro quedaron las tres trampas: el `og:image` y
el `image` del JSON-LD **no van a WebP** —WhatsApp y Facebook no lo
previsualizan con fiabilidad— sino a un JPEG, acá de 47 KB contra el PNG de
1,17 MB que había (que encima era demasiado pesado para que WhatsApp lo
levantara); el ancho de display manda; y las referencias pueden llevar
cache-buster (`...jpg?v=2`), que es un falso negativo fácil de comerse —pasó
midiendo Península Valdés, que informaba 1 imagen cuando referencia 39—.
Se agregó además el `preload` de la portada, que es el LCP de la página.

**Qué se mide como resultado esperado.** Es Core Web Vitals puro, así que
—como el 29 y el 30/11— no hay número que verificar el mismo día: los datos de
campo de Search Console se mueven en 28 días. Lo que sí se puede afirmar es el
mecanismo, y acá es más grande que en el tramo de Tailwind: la página dejó de
transferir **29 MB por visita**, y la foto que pinta el LCP pasó de 1,17 MB a
30 KB y además se precarga. **Conviene mirar LCP de
`/guias-de-viaje/esquel-trevelin/` en Search Console alrededor del 29/12.**

**Verificado antes de pushear y después del deploy.** Antes: render con
Chromium a 1280 y 390 px con el sitio servido en local, antes y después del
cambio —**74 enlaces, un solo `h1`, la misma altura de página (32.231 y 40.644
px) y cero recursos en 404 en los dos casos**— y comparación de píxeles de las
capturas completas, con diferencia media de **0,5 sobre 255** y menos del 1,2%
de píxeles con diferencia mayor a 8, que es el ruido normal de una compresión
con pérdida; se miró además a ojo la franja con más diferencia y está bien.
`DATOS_LOCALES=1 npx astro build` compila, las 25 WebP llegan a `dist/` y la
URL sigue en el sitemap. Después del deploy: las WebP sirven **200 con
`image/webp`**, el JPEG del `og:image` sirve 200, y el render contra
producción da **25 imágenes, 3,96 MB, 74 enlaces, un `h1` y ningún 404**.
IndexNow: **Yandex 200 OK, Bing 403 por duodécima vez** (pendiente 11, a la
espera del token XML de Marcelo).

**Qué quedó pendiente.** El resto del tramo de imágenes, ya medido con el
script y anotado en el pendiente 10 con número: **Península Valdés 5,94 → 3,48
MB** (39 imágenes, pero esa guía usa `<img>` con `alt` y `loading="lazy"`, así
que el reemplazo es distinto y no se improvisa), **la portada del valle 1,94 →
0,52 MB** y **Trelew 2,22 → 0,83 MB**. Las otras cuatro del valle casi no
tienen qué comprimir: sus fotos son las **35 que faltan** de "Para Marcelo".
Arriba de la cola sigue **Caviahue–Copahue (3b)**, esperando que Marcelo diga
si Neuquén se queda, y los **tres solapamientos de All patagonia** del 28/11.
Sin depender de nadie quedan el `faq-es.json` del pendiente 9, el `isPartOf`
del 27/11 y el `h1` de `/guias`.

**Mantenimiento de la corrida (pendientes 13 y 15).** No se corrió el barrido
de fichas: la corrida se fue entera en el tramo de imágenes y el 30/11 ya había
dado cero fichas nuevas del admin. **Queda explícito para la próxima corrida
hacerlo primero**, que es la regla del pendiente 13.

### 02/12/2026 — Península Valdés baja a la mitad, y el `isPartOf` de las dos páginas índice

**Mantenimiento primero, como pedía la bitácora del 01/12.** El barrido
(`node scripts/barrido-mantenimiento.mjs`) dio **132 tours publicables y 132
meta descriptions escritas**, cero fichas nuevas del admin, cero títulos que la
tabla `ACENTOS` cambiaría, cero `slugPt` duplicados o faltantes y **cero URLs
de ficha que desaparecerían en el próximo deploy**. Siguen los tres de siempre
sin consecuencia —el `-2` de la ruta galesa con peonías, el
`cabalgatas-familiares-esquel` en español y los tres nombres de prestador
sucios en el admin, que el código ya publica limpios—. O sea: **el admin no
publicó nada desde el 28/11** y los pendientes 13 y 15 quedan al día.

**Qué se tocó, lo principal.** La segunda guía del tramo de imágenes del
pendiente 10: **Península Valdés, de 5,94 MB a 2,89 MB en 39 fotos** (−51%).
Lo que de verdad se mide es la transferencia, porque esta guía sí usa `<img>`
con `loading="lazy"` y no se baja todo: el render completo con scroll pasó de
**2,39 a 1,21 MB a 1280 px** y de **3,34 a 1,58 MB a 390 px**. Contra
producción, después del deploy, da 1,37 y 1,77 MB —la diferencia con el local
es el JavaScript de terceros, no las fotos—.

**La lección nueva del método, y es la que corrige al 01/12: el ancho de
display manda también hacia arriba.** En Esquel–Trevelin todo entró con el
máximo por defecto de 1.200 px. Acá eso habría sido un error en las imágenes de
**ancho completo**: medidas con Chromium a 1.440 de ancho y `deviceScaleFactor`
2, las portadas, los cinco héroes de estación y las tres bandas se muestran a
**1.440 CSS px**, así que una fuente de 1.200 queda *por debajo* del display.
Se dejaron en **1.400 px**, que es su ancho nativo o casi. Las que sí se
bajaron son las que viven dentro de una columna: las tarjetas de estación a
**900 px** (se ven a 528 en escritorio y 390 en teléfono, o sea 1,7× y 2,3×) y
las galerías a **750 px** (356 y 296, o sea 2,1× y 2,5×). La diferencia entre
las dos decisiones son 415 KB y conviene pagarlos.

**El `og:image` otra vez aparte.** `00-portada.jpg` hacía triple función —el
`<img>` de la portada, el `og:image` y el `"image"` del JSON-LD— y pesaba 465
KB. La portada visible es hoy WebP; el `og:image` y el JSON-LD apuntan a
**`00-portada-og.jpg`, un JPEG de 154 KB a 1.080 px**, porque WhatsApp y
Facebook no previsualizan WebP con fiabilidad. **Trampa del script para la
próxima:** `optimizar-imagenes.mjs` lee también los `content=` y los
`"image":`, así que si se lo vuelve a correr sobre esta guía va a generar un
`00-portada-og.webp` que no usa nadie; se borra y listo.

**Lo segundo que se tocó, barato y anotado desde el 27/11:** el `isPartOf` del
`WebPage` de `/que-hacer-patagonia/` y de `/calendario-fauna/` apuntaba a la
`Organization`. Las dos declaran hoy un nodo `WebSite` con el `@id`
`.../#sitio` —el mismo de la home y las ocho guías— y el `isPartOf` apunta ahí.
Con eso el pendiente 8 queda sólo con el `priceValidUntil`, que es de Marcelo.

**Qué se mide como resultado esperado.** Core Web Vitals, igual que el 29, el
30 y el 01: no hay número que verificar el mismo día, los datos de campo de
Search Console se mueven en 28 días. Lo afirmable es el mecanismo: la página
dejó de transferir **1,2 MB en escritorio y 1,8 MB en teléfono por visita**, la
foto que pinta el LCP pasó de 465 KB a 270 KB y además se precarga.
**Conviene mirar LCP de `/guias-de-viaje/peninsula-valdes/` en Search Console
alrededor del 30/12.** Lo del `isPartOf` no mueve ninguna métrica y no hay que
esperar que lo haga: es higiene del grafo.

**Verificado antes de pushear y después del deploy.** Antes: render con
Chromium a 1280 y 390 px con el sitio servido en local, antes y después del
cambio — **168 enlaces, un solo `h1`, 39 imágenes, cero rotas, cero recursos en
404 y la misma altura de página (44.587 y 58.803 px) en los dos casos** — y
comparación de píxeles de las capturas completas, con diferencia media de
**0,19 sobre 255** y menos del 0,35% de píxeles con diferencia mayor a 8; se
miró a ojo la franja con más diferencia (la banda del gigante y el pingüino) y
está bien. Se midió además el `deviceScaleFactor` 2 para confirmar los anchos
de display, que es lo que decidió los caps. `DATOS_LOCALES=1 npx astro build`
compila, las 39 WebP y el JPEG social llegan a `dist/` y la URL sigue en el
sitemap. Después del deploy: las WebP sirven **200 con `image/webp`**, el JPEG
del `og:image` sirve 200, y el render contra producción da **39 imágenes, 168
enlaces, un `h1` y ningún 404**. IndexNow: **Yandex 202/200 OK en las tres
tandas, Bing 403 por decimotercera vez** (pendiente 11, a la espera del token
XML de Marcelo).

**Hallazgo nuevo, y va a "Para Marcelo": `/que-hacer-patagonia/` muestra 36
tarjetas con la foto rota.** Salió de renderizar la página entera para
verificar el `isPartOf`. Las dos páginas índice arman la foto de cada tarjeta
con el `id` de la actividad (`/assets/actividades/<id>.jpg`), y hay **85
actividades contra 49 fotos subidas**, así que 36 dan 404 en producción —se
verificó con `curl`, no sólo en el render—. En `/calendario-fauna/` falta una
sola, `mara.jpg`. Es el mismo caso que las 35 fotos del valle y los 26 logos de
`/ecosistema`: hacen falta los archivos, no código. **Pesa más que esos dos**,
porque `/que-hacer-patagonia/` renderiza 328 enlaces y es la página que recibe
al que todavía no sabe qué quiere hacer. La lista completa de nombres quedó en
"Para Marcelo".

**Qué quedó pendiente.** Del tramo de imágenes quedan **la portada del valle
(1,94 → 0,52 MB, 3 imágenes)** y **Trelew (2,22 → 0,83 MB, 9)**, las dos
chicas; las otras cuatro del valle no tienen casi nada que comprimir hasta que
lleguen las 35 fotos. Arriba de la cola siguen **Caviahue–Copahue (3b)**,
esperando que Marcelo diga si Neuquén se queda, y los **tres solapamientos de
All patagonia** del 28/11. Sin depender de nadie quedan el `faq-es.json` del
pendiente 9 y el `h1` de `/guias` del 10b.

---

### Corrida del 03/12/2026 — se cierra el tramo de imágenes del pendiente 10

**Mantenimiento primero, como siempre.** `node scripts/barrido-mantenimiento.mjs`
dio **132 tours publicables y 132 meta descriptions escritas**, cero fichas
nuevas del admin, cero títulos que la tabla `ACENTOS` cambiaría, cero `slugPt`
duplicados o faltantes y **cero URLs de ficha que desaparecerían en el próximo
deploy**. Siguen los tres de siempre sin consecuencia (el `-2` de la ruta
galesa con peonías, el `cabalgatas-familiares-esquel` y los tres nombres de
prestador sucios en el admin, que el código ya publica limpios). **El admin no
publica nada desde el 28/11**, así que los pendientes 13 y 15 quedan al día.
El cruce de portugués cuenta hoy 37 fichas sin pt y ninguna es de valor alto
sin que antes Marcelo decida los solapamientos de All Patagonia.

**Qué se tocó: cuatro páginas, dos commits, y con eso el tramo de imágenes del
pendiente 10 se queda sin nada grande.** Primero el micrositio del valle del
Chubut, que era lo que quedaba anotado: **la portada de 1,94 a 0,64 MB** (3
fotos) y **Trelew de 2,22 a 0,86 MB** (9). Después, midiendo con el script en
seco los 49 HTML de `public/` para ver qué quedaba de verdad, aparecieron dos
páginas del sitemap que la bitácora no tenía anotadas y que pesaban más que
casi todo lo que quedaba: **`/esquel-trevelin` de 1,41 a 0,60 MB** y
**`/valle-del-chubut` de 0,96 a 0,45 MB**. Las dos son las landings de destino
en español que hacen `hreflang` con las guías de `/pt-br/`, así que no son
páginas de relleno: son la mitad española de dos de los ocho pares que
sostienen el portugués.

**Y de paso se arregló la foto social de las seis páginas del valle.** Las
seis servían como `og:image` un JPEG de 648 y 548 KB —el mismo archivo grande
de la portada—, que es demasiado pesado para que WhatsApp lo previsualice.
Ahora apuntan a `valle-hero-og.jpg` (157 KB) y `trelew-hero-og.jpg` (149 KB),
los dos a 1.080 px y en JPEG, que es la regla del 01/12. Esto corrige de paso
la anotación del 01/12 que decía que las cuatro páginas de localidad tenían
"0,63 MB → 0,16 MB para comprimir": no tenían nada que comprimir (esa imagen
no la muestran, la usan de social) y sí tenían el social roto de hecho.

**Qué se mide como resultado esperado.** Core Web Vitals, igual que las cinco
corridas anteriores: no hay número que verificar el mismo día, los datos de
campo de Search Console se mueven en 28 días. Lo afirmable es el mecanismo,
medido contra producción después del deploy: **la portada del valle transfiere
hoy 0,84 MB, Trelew 1,20, Esquel–Trevelin 0,95 y el valle 0,88**, contra 2,37
/ 2,21 / 1,75 / 1,38 antes. Son **unos 2,3 MB menos por visita repartidos en
cuatro páginas**, y en las dos del valle además el héroe que pinta el LCP se
precarga. **Conviene mirar LCP de `/guias-de-viaje/valle-del-chubut/trelew/` y
de `/esquel-trevelin` en Search Console alrededor del 31/12.** Lo del
`og:image` no mueve ninguna métrica de Google: mueve el clic cuando alguien
comparte la guía por WhatsApp, que es como se comparte en esta región.

**Verificado antes de pushear y después del deploy.** Antes: render con
Chromium a 1280 y 390 px con el sitio servido en local, antes y después de
cada cambio — **mismos enlaces (25, 24, 23 y 21), un solo `h1` en las cuatro,
mismas imágenes, misma altura de página y ningún 404 nuevo** — y comparación
de píxeles de las capturas completas, con diferencia media de **0,21 a 0,59
sobre 255**; se miró a ojo la franja con más diferencia en la portada del
valle (el puente Hendre en otoño, que es follaje puro y por eso es la que más
diferencia da) y una tarjeta de Esquel a 390 px, y las dos están bien.
`DATOS_LOCALES=1 npx astro build` compila las dos veces y los `.webp` llegan a
`dist/`. Después del deploy: las WebP sirven **200 con `image/webp`**, los dos
JPEG sociales sirven 200, y el render contra producción da **webp en las 6
imágenes de cada landing, cero rotas y cero 404** (la portada del valle sigue
con sus 7–8 roturas de siempre, que son las fotos de localidad que faltan).
IndexNow: **Yandex 200 OK en las tres tandas, Bing 403 por decimocuarta vez**
(pendiente 11, a la espera del token XML de Marcelo).

**Dos hallazgos nuevos, los dos escritos arriba.** *(a)* **Las dos landings de
destino no se arreglan sólo en el `src`**: el contenido vive en un objeto de
datos adentro del HTML (`"imagen"`, `"heroImage"`) y el JavaScript lo vuelve a
pintar encima, así que hay que cambiar las dos referencias o el render sigue
pidiendo el JPEG. El chequeo que lo detecta es contar `img.currentSrc` que
terminen en `.webp` **después** del render. *(b)* **Cuatro fotos del valle
están subidas y no las usa nadie** (735 KB): van a "Para Marcelo".

**Y una corrección a un pendiente viejo: el `h1` de `/guias` no es lo que esta
bitácora decía.** El 30/11 quedó anotado como "convertir en `h1` el título
grande que ya tiene escrito arriba". Se leyó el archivo: **ese título no
existe**. La página no tiene nada escrito salvo cabecera y pie; todo lo pinta
el JavaScript, y el único nombre de la guía es el `document.title`. Agregar un
`h1` ahí es **agregar un encabezado visible nuevo a una landing de venta que
cobra**, por una página que ni siquiera está en el sitemap: queda para
Marcelo y no se vuelve a mirar cada corrida.

**Qué quedó pendiente.** Arriba de la cola siguen las mismas dos decisiones de
catálogo que no son mías: **Caviahue–Copahue (3b)**, esperando que Marcelo
diga si Neuquén se queda, y los **tres solapamientos de All Patagonia** del
28/11. Sin depender de nadie queda poco y de valor bajo: el `faq-es.json` del
pendiente 9 (que la propia bitácora bajó de prioridad el 07/11, cuando Google
dio de baja el resultado enriquecido de FAQ) y el mantenimiento de siempre.
**La recomendación para la corrida que viene es mirar el pendiente 5 por el
lado de la profundidad en portugués** —una página informativa de tema, no de
destino, del tipo "quanto custa viajar pela Patagônia" o "roteiro de 7 dias"—,
que es lo único que queda sobre la mesa que mueve Brasil sin depender de
Marcelo.

### Corrida del 04/12/2026 — la primera página de tema de `/pt-br/`

**Mantenimiento primero, como siempre.** `node scripts/barrido-mantenimiento.mjs`
dio **132 tours publicables y 132 meta descriptions escritas**, cero fichas
nuevas del admin, cero `slugPt` duplicados o faltantes, cero títulos que la
tabla `ACENTOS` cambiaría y **cero URLs de ficha que desaparecerían en el
próximo deploy**. Siguen los tres de siempre sin consecuencia (el `-2` de la
ruta galesa con peonías, el `cabalgatas-familiares-esquel` y los tres nombres
de prestador sucios en el admin). **El admin no publica nada desde el 28/11**,
así que los pendientes 13 y 15 quedan al día. El cruce de portugués cuenta hoy
**37 fichas sin pt** y ninguna es de valor alto sin que antes Marcelo decida
los solapamientos de All Patagonia.

**Qué se hizo: lo que recomendó la corrida del 03/12.** Esa corrida cerró el
tramo de imágenes del pendiente 10 y dejó escrito que lo único que quedaba
sobre la mesa que moviera Brasil sin depender de Marcelo era el pendiente 5
por el lado de la profundidad: una página informativa **de tema**, no de
destino. Se hizo el roteiro, que es la de más volumen de las dos opciones que
el pendiente nombraba. **Se publicó `/pt-br/roteiro-patagonia-argentina/`**,
la novena informativa en portugués y la primera que no es ni destino ni
calendario.

**Por qué el roteiro y no "quanto custa viajar pela Patagônia".** Las dos
estaban anotadas desde el 16/11. El roteiro gana por dos razones y conviene
dejarlas escritas para la corrida que mire esto de nuevo: *(a)* "roteiro
Patagônia argentina" y "roteiro 7 dias" son consultas de alguien que todavía
no eligió destino, que es exactamente el visitante que las ocho páginas
anteriores no capturaban porque todas asumen el destino ya elegido; *(b)* la
página se escribe entera **sin tocar un solo precio**, mientras que la de
costos obliga a números que envejecen solos, que nadie va a mantener y que
además rozan la fórmula de venta. La de costos queda anotada en el pendiente
5 con esa advertencia.

**Lo que había que cuidar, y cómo se cuidó: la canibalización.** La página de
país `/pt-br/o-que-fazer-na-patagonia-argentina/` ya tenía una sección
`#roteiros` con 7/10/15/20 días. Publicar una página de roteiros al lado sin
hacer nada habría puesto a las dos a pelear por la misma consulta. Se resolvió
como **hub → spoke**: la de país se queda con la intención "o que fazer / qué
regiones hay" y su sección de roteiros ahora **enlaza hacia la nueva**; la
nueva se queda con "roteiro dia a dia / quantos dias" y desarrolla los 29 días
uno por uno. **No se repite ni un párrafo entre las dos**, y eso se verificó
leyéndolas, no se supuso. El `BreadcrumbList` de la nueva declara a la de país
como nivel 2, que es la señal explícita de cuál es el hub.

**Enlazado interno, que en esta página es la mitad del trabajo.** La nueva
recibe enlace desde la portada de `/pt-br/` (tarjeta propia, arriba de las de
destino), desde el **pie de las 105 páginas en portugués** (una línea en
`BaseLayout.astro`, dentro del bloque pt del footer) y dos veces desde la
página de país. Y reparte hacia abajo: **47 fichas pt** sacadas de las
traducciones reales y las ocho informativas en portugués. Es la primera página
pt que reparte autoridad hacia las ocho guías a la vez.

**Qué se mide como resultado esperado.** Impresiones nuevas en Search Console
para consultas de planificación en portugués —"roteiro patagônia argentina",
"roteiro 7 dias patagônia", "quantos dias na patagônia", "roteiro patagônia 15
dias"—, que hoy el sitio no tiene porque no había página que las respondiera.
El molde dice que una informativa pt tarda de tres a seis semanas en empezar a
aparecer: **conviene mirarlo alrededor del 15/01/2027**. El segundo efecto, más
lento y más difícil de atribuir, es el enlace del pie: las ocho informativas pt
ganan un enlace interno más desde 105 páginas. Lo que **no** hay que esperar es
movimiento en las fichas de venta: esta página es de arriba del embudo y su
trabajo es traer al que todavía no sabe a dónde va.

**Verificado antes de pushear y después del deploy.** Antes:
`DATOS_LOCALES=1 npx astro build` compila, la página se genera, el JSON-LD
parsea (`Article`, `FAQPage`, `BreadcrumbList`), el `<head>` **no** emite
`link rel=alternate` —que es lo correcto sin par en español—, el título queda
en 57 caracteres y la meta description en 149, y los **46 slugs** que la
página referencia existen todos en `traducciones-pt.json` con `slugPt` y
`descricao`. Render con Chromium a 1280 y 390 px: **un solo `h1`**, 9 `h2`, 31
`h3`, las cuatro anclas del índice resuelven, **cero errores de consola** y
**cero desborde horizontal** en celular. Después del deploy: la URL responde
**200**, los **47 enlaces a fichas responden 200** (en producción hay uno más
que en el build local, que genera menos fichas), el sitemap pasó de 326 a
**327 URLs**, y los enlaces entrantes se confirmaron uno por uno —2 desde la
portada pt, 3 desde la de país, 1 desde una guía de destino y 1 desde una
ficha cualquiera—. IndexNow: **Yandex 202 y 200 OK, Bing 403 por
decimoquinta vez** (pendiente 11, a la espera del token XML de Marcelo).

**Qué quedó pendiente.** El par en español del roteiro, que es el pendiente
**11b** nuevo: la página no declara `hreflang` a propósito, porque declarar un
par que no existe es peor que no declarar nada, y es la única de las nueve
informativas pt sin par. Prioridad media-baja —el valor del par es para el
mercado español, que ya es el mejor cubierto—. Arriba de la cola siguen las
mismas dos decisiones que no son mías: **Caviahue–Copahue (3b)** y los **tres
solapamientos de All Patagonia** del 28/11. **La recomendación para la corrida
que viene**, si Marcelo no contestó todavía, es el par en español del roteiro
(11b), que es trabajo de una corrida y deja las nueve informativas emparejadas;
y si se quiere seguir por el lado de Brasil, la siguiente de tema por volumen
es una de sub-destino —Puerto Pirámides o El Chaltén propio—, no la de costos.

### Corrida del 10/12/2026 — el par en español del roteiro, y las nueve informativas pt quedan emparejadas

**Antes que nada, un dato de la tarea en sí: entre el 04/12 y el 10/12 no
corrió ninguna madrugada.** El último commit anterior a esta corrida es el de
la bitácora del 04/12, así que se perdieron cinco noches. No rompió nada —el
sitio y el admin siguieron igual— pero conviene que Marcelo mire si la tarea
automática quedó pausada, porque la cola de pendientes se mueve sola sólo si
la tarea corre.

**Mantenimiento primero, como siempre.** `node scripts/barrido-mantenimiento.mjs`
dio **132 tours publicables y 132 meta descriptions escritas**, cero fichas
nuevas del admin, cero `slugPt` duplicados o faltantes, cero títulos que la
tabla `ACENTOS` cambiaría y **cero URLs de ficha que desaparecerían en el
próximo deploy**. Siguen los tres de siempre sin consecuencia (el `-2` de la
ruta galesa con peonías, el `cabalgatas-familiares-esquel` y los tres nombres
de prestador sucios en el admin). **El admin no publica nada desde el 28/11**,
así que los pendientes 13 y 15 quedan al día. El cruce de portugués cuenta
**37 fichas sin pt** y ninguna es de valor alto sin que antes Marcelo decida
los solapamientos de All Patagonia.

**Qué se hizo: el pendiente 11b, que era exactamente lo que recomendaba la
corrida del 04/12.** Se publicó **`/itinerario-patagonia/`**, el par en
español del roteiro. Con eso el `hreflang` es-AR / pt-BR / x-default quedó
recíproco en los dos lados y **las nueve informativas en portugués tienen
par**: no queda ninguna declarando a medias ni ninguna autocanónica por falta
de hermana.

**Por qué no es una traducción, que es la decisión de fondo de esta corrida.**
Un par de `hreflang` no pide un calco: pide que las dos páginas respondan la
misma pregunta, cada una en su idioma y para su lector. Y el lector es otro.
El brasileño del roteiro llega sin saber dónde queda Madryn, necesita que le
expliquen que Buenos Aires tiene dos aeropuertos y arma el viaje de quince
días una vez en la vida. El argentino ya sabe las distancias, muchas veces
baja en su propio auto por la Ruta 3, viaja en **fines de semana largos** y en
**vacaciones de invierno**, y tiene **tarifa de residente** en los parques
nacionales. De ahí salieron las tres secciones que la española tiene y la
portuguesa no: el **itinerario de 4 días** para un finde largo —que es la
consulta más argentina de todas y que la portuguesa ni plantea, porque el
brasileño no cruza el continente por cuatro días—, el bloque de **auto /
micro / avión** con los kilómetros reales desde Buenos Aires (1.350 a Madryn
por la Ruta 3, 1.950 a Esquel sumando la Ruta 25, más de 2.700 a El Calafate)
y la **variante de vacaciones de invierno** con La Hoya y Los Alerces nevado.
Por eso la española tiene cinco itinerarios y la portuguesa cuatro, y por eso
no hay un párrafo traducido entre las dos.

**Canibalización, que era el riesgo real.** El 04/12 el roteiro tuvo que
resolverlo contra la página de país, que ya tenía una sección `#roteiros`.
Acá el riesgo era con `/que-hacer-patagonia/`, el índice en español. Se
verificó leyéndolo, no se supuso: **ese índice no tiene ninguna sección de
itinerarios** —es actividades por categoría y por provincia— así que las dos
intenciones están limpias: él responde "qué actividades hay" y la nueva "en
qué orden y en cuántos días". Se enlazan, no compiten, y el `BreadcrumbList`
de la nueva declara al índice como nivel 2.

**Enlazado interno.** La nueva recibe enlace del **pie en español de
`BaseLayout`** —o sea todas las páginas Astro en español: las 133 fichas, el
listado, la revista y las dos guías de destino— y de un **bloque estático
nuevo al final de `/que-hacer-patagonia/`**, escrito en el HTML y no pintado
por JavaScript, que es la lección del pendiente 9b. Y reparte hacia abajo:
**54 fichas en español**, el calendario de fauna, la gastronómica, las cuatro
guías de destino, `/cuotas` y el listado de experiencias. Los 78 enlaces
internos de la página responden 200, uno por uno.

**Un arreglo chico que salió al paso.** El botón del final de
`/que-hacer-patagonia/` decía "VER LAS **121** EXPERIENCIAS DEL CATÁLOGO" y
el catálogo publica 132. Se sacó el número en vez de actualizarlo, que es el
arreglo que no vuelve a envejecer. Quedó anotado como pendiente **13b** con
el repaso de los otros números escritos a mano, que hoy son correctos.

**Qué se mide como resultado esperado.** Dos cosas distintas y conviene no
mezclarlas. *(a)* Impresiones nuevas en Search Console para consultas de
planificación en español —"itinerario Patagonia 7 días", "cuántos días para
Península Valdés", "Patagonia en auto desde Buenos Aires", "finde largo en
Puerto Madryn", "Patagonia en vacaciones de invierno"—, que hoy el sitio no
tiene porque no había página que las respondiera; el molde dice de tres a
seis semanas, así que **conviene mirarlo alrededor del 20/01/2027**. *(b)* Un
efecto más chico y más rápido sobre el **roteiro portugués**: desde hoy
declara `hreflang` y Google deja de tratarlo como página suelta, lo que suele
mejorar cómo se reparte entre las dos versiones el tráfico de un brasileño
que busca en español o de un argentino que cae en la pt. Lo que **no** hay
que esperar es movimiento en las fichas de venta: esta página es de arriba
del embudo.

**Verificado antes de pushear y después del deploy.** Antes:
`DATOS_LOCALES=1 npx astro build` compila, la página se genera, el JSON-LD
parsea (`Article`, `FAQPage`, `BreadcrumbList`), el título queda en 72
caracteres y la meta description en 152. Render con Chromium a 1280 y 390 px:
**un solo `h1`**, 10 `h2`, 35 `h3`, las **cinco anclas** del índice resuelven,
**cero errores de consola** y **cero desborde horizontal** en celular.
Después del deploy: la URL responde **200**, los **78 enlaces internos
responden 200**, el `hreflang` es recíproco leído desde las dos páginas en
producción, los enlaces entrantes se confirmaron uno por uno —desde
`/que-hacer-patagonia/`, `/que-hacer-en-ushuaia/`, `/experiencias/`,
`/guias/` y una ficha cualquiera— y el sitemap pasó de 327 a **328 URLs**.
IndexNow para las tres URLs tocadas: **Yandex 202 y 200 OK, Bing 403 por
decimosexta vez** (pendiente 11, a la espera del token XML de Marcelo).

**Qué quedó pendiente.** Arriba de la cola siguen las mismas dos decisiones
que no son mías: **Caviahue–Copahue (3b)** y los **tres solapamientos de All
Patagonia** del 28/11, más las dos cosas chicas del 03/12 que están en "Para
Marcelo". **La recomendación para la corrida que viene**, si Marcelo no
contestó: seguir por profundidad del lado de Brasil con una informativa pt de
sub-destino —**Puerto Pirámides o El Chaltén propio**, que son las dos de más
volumen que no tienen página—, y no la de costos, que obliga a números que
envejecen solos. La otra opción, del lado español, es que
`/itinerario-patagonia/` abrió un formato nuevo que el español no tenía: una
segunda página de tema en español —"cuándo ir a la Patagonia" mes por mes—
podría colgar del mismo hub, pero conviene esperar a ver si la de itinerarios
levanta antes de abrir otra.

### Corrida del 11/12/2026 — Puerto Pirámides en portugués, y la página en español que no se publicó

**Mantenimiento primero.** `node scripts/barrido-mantenimiento.mjs` dio **132
tours publicables y 132 meta descriptions escritas**, cero fichas nuevas del
admin, cero `slugPt` duplicados o faltantes, cero títulos que la tabla
`ACENTOS` cambiaría y **cero URLs de ficha que desaparecerían en el próximo
deploy**. Siguen los tres de siempre sin consecuencia (el `-2` de la ruta
galesa con peonías, el `cabalgatas-familiares-esquel` y los tres nombres de
prestador sucios en el admin). **El admin no publica nada desde el 28/11**, así
que los pendientes 13 y 15 quedan al día. El cruce de portugués cuenta **37
fichas sin pt**, las mismas 37 del 10/12, y ninguna es de valor alto sin que
antes Marcelo decida los solapamientos de All Patagonia.

**Qué se hizo: el pendiente 5 en su capa de profundidad, que es lo que
recomendaba la corrida del 10/12.** Se publicó
`/pt-br/avistagem-de-baleias-puerto-piramides/`, la primera página de
sub-destino de `/pt-br/`. Puerto Pirámides era el primer nombre de la lista
que ese pendiente arrastraba desde el 16/11, y se eligió sobre El Chaltén por
catálogo y no por volumen: desde Pirámides sale una excursión del propio
pueblo y hay cuatro fichas pt más de Valdés y ballenas a las que derivar el
clic, mientras que en El Chaltén el catálogo no vende nada. **Una página de
sub-destino sin oferta propia es sólo embudo de arriba, y la lección del
16/11 con El Calafate —se publicó con una sola ficha y el clic se fue casi
todo al listado— ya estaba escrita acá.**

**El hueco era real y medible.** Antes de esta corrida, "Puerto Pirámides"
aparecía en todo el sitio **cuatro veces y siempre al pasar**: tres menciones
dentro de la guía pt de Madryn y una en la app de reservas. Ninguna página de
`/pt-br/` lo tenía como tema, y el pueblo es de donde sale la única navegación
autorizada de ballenas del golfo Nuevo, que es la razón por la que el
brasileño viene a Chubut.

**La decisión de fondo de la corrida fue no publicar la página en español.**
La había escrito completa —con las secciones propias del lector argentino: ir
en auto propio con los kilómetros reales, la tarifa de residente en la entrada
al área protegida y la ventana de julio con vacaciones de invierno— y estaba
lista para pushear. Al verificar canibalización contra producción, como manda
el método, apareció
`/guias/puerto-piramides-el-pueblo-sonado-escondido-entre-acantilados-y-ballenas/`:
**una guía de la revista de 1.230 palabras sobre el mismo pueblo**, que ya
cubre el avistaje embarcado, el semisumergible, el kayak, Punta Pirámide, los
eco-lodges y los campings, los 100 km por la RP-2 y la tasa de acceso.
Publicar la segunda página en español era **fabricar a mano exactamente el
duplicado que el pendiente 2 viene arrastrando desde el 31/10**: dos páginas
del mismo lugar restándose posiciones. Se tiró la página y el `hreflang`
empareja la portuguesa con la guía que ya rankea.

**De ahí salió lo que probablemente sea lo más útil del día, y no estaba
planeado.** Para poder emparejar una página pt con una guía de la revista hubo
que darle a las guías algo que no tenían: `src/data/pares-pt-guias.js` declara
`slug de guía → URL en portugués` y `src/pages/guias/[slug].astro` le pasa
`alternos` al layout. **Las 60 guías de la revista nunca habían emitido
`hreflang`** —cada una vivía como página suelta— y ninguna estaba cruzada
contra `/pt-br/`. Desde hoy, cada vez que una página portuguesa responda la
misma pregunta que una guía ya publicada, **el par se declara en una línea en
vez de escribir una guía nueva en español**. Sin par declarado, `alternos`
queda en `null` y la guía sale idéntica a antes: las otras 59 no cambiaron en
nada, y eso se verificó.

**Un efecto lateral que conviene anotar porque es gratis:** el pie en español
del `BaseLayout` ahora enlaza la guía de Pirámides. Esa guía **recibía un solo
enlace interno en todo el sitio** (desde `/puerto-madryn`) y ahora la enlazan
todas las páginas Astro en español —las 133 fichas, el listado, la revista,
las guías de destino y los itinerarios— más el cierre de
`/itinerario-patagonia/`. Se fortaleció la página que ya existía en vez de
abrirle una competidora.

**Enlazado interno de la nueva.** Recibe del **pie en portugués** (o sea todas
las páginas pt), de una **tarjeta nueva en `/pt-br/`** y del cuerpo de
`/pt-br/o-que-fazer-em-puerto-madryn/`, donde se agregó en el HTML y no por
JavaScript, que es la lección del pendiente 9b. Reparte hacia abajo a **5
fichas pt** —la excursión que sale de Pirámides, la de Valdés desde Madryn, el
tour de solo ballenas y las dos de El Doradillo—, al calendario de fauna, al
roteiro, a la guía del valle y al listado.

**Qué se mide como resultado esperado.** *(a)* Impresiones nuevas en Search
Console para las consultas de Brasil del pueblo y de la navegación —"avistagem
de baleias Puerto Pirámides", "Puerto Pirámides o que fazer", "quanto dura o
passeio de baleias", "dormir em Puerto Pirámides ou Puerto Madryn", "como
chegar a Puerto Pirámides"—, que hoy el sitio no tiene porque no había página
que las respondiera. El molde dice de tres a seis semanas, así que **conviene
mirarlo alrededor del 20/01/2027**, y en pleno enero, que es fuera de
temporada de ballenas: el movimiento de verdad llega con junio. *(b)* Un
efecto más chico sobre la **guía en español**, que desde hoy declara
`hreflang` y pasó de un enlace interno a todos: ahí lo que se mira es si
mejora su posición propia, no tráfico nuevo. Lo que **no** hay que esperar es
movimiento inmediato en las fichas de venta: esta página es de media-arriba
del embudo y además la temporada abre en junio.

**Verificado antes de pushear y después del deploy.** Antes:
`DATOS_LOCALES=1 npx astro build` compila, la página se genera, el JSON-LD
parsea (`TouristAttraction`, `FAQPage`, `BreadcrumbList`), el título queda en
40 caracteres y la meta description en 149. Después del deploy: las dos URLs
responden **200**, el `hreflang` es **recíproco leído desde las dos páginas en
producción**, los **20 enlaces internos de la portuguesa responden 200 uno por
uno**, las **5 fichas pt enlazadas existen** (el helper descarta sola la que no
tenga traducción, así que no hay riesgo de 404 adentro), render con Chromium a
1280 y 390 px: **un solo `h1`, 6 `h2`, 10 `h3`, las siete anclas resueltas, 8
FAQ, cero errores de consola y cero desborde horizontal en celular**,
`barrido-render.mjs` sin nada "a revisar" y cero recursos 404 en las dos, y el
sitemap pasó de 328 a **329 URLs**. IndexNow para las dos URLs: **Yandex 200
OK, Bing 403 por decimoséptima vez** (pendiente 11, a la espera del token XML
de Marcelo).

**Qué quedó pendiente.** Lo nuevo es el **pendiente 5b**: a la guía de
Pirámides en español le falta la capa práctica —temporada mes por mes, que la
navegación dura una hora y media, que el viento la cancela algunos días y
conviene dejar un día de reserva, y la tarifa de residente— y eso **va al
cuerpo de esa guía desde el admin**, no en una página nueva; el texto ya está
escrito y verificado en la hermana portuguesa. Arriba de la cola siguen las
mismas dos decisiones que no son mías: **Caviahue–Copahue (3b)** y los **tres
solapamientos de All Patagonia** del 28/11, más las dos cosas chicas del 03/12
que están en "Para Marcelo". **La recomendación para la corrida que viene:**
antes de escribir otra página de sub-destino, **cruzar las 60 guías de la
revista contra `/pt-br/` y contra las informativas en español**, porque esta
corrida descubrió de casualidad que ese cruce nunca se hizo y que ahí puede
haber más de un par listo para declarar en una línea —y, peor, algún duplicado
ya publicado que nadie vio. Es media corrida de medición y puede valer más que
una página nueva.

### Corrida del 12/12/2026 — las 59 guías de la revista estrenan title y description escritos a mano

**Mantenimiento primero.** `node scripts/barrido-mantenimiento.mjs` dio **132
tours publicables y 132 meta descriptions escritas**, cero fichas nuevas del
admin, cero `slugPt` duplicados o faltantes, cero títulos que la tabla
`ACENTOS` cambiaría y **cero URLs de ficha que desaparecerían en el próximo
deploy**. Siguen los tres de siempre sin consecuencia (el `-2` de la ruta
galesa con peonías, el `cabalgatas-familiares-esquel` y los tres nombres de
prestador sucios en el admin). **El admin no publica nada desde el 28/11**, así
que los pendientes 13 y 15 quedan al día. El cruce de portugués cuenta **37
fichas sin pt**, las mismas 37 del 10 y del 11/12.

**Lo que pedía la corrida anterior era medir, y medir cambió el plan.** La
recomendación del 11/12 era cruzar las 60 guías de la revista contra `/pt-br/`
y contra las informativas en español, porque ese cruce nunca se había hecho y
podía haber pares listos para declarar en una línea o duplicados ya
publicados. **Se hizo, y del lado del portugués no había nada que declarar:**
las 11 informativas de `/pt-br/` ya declaran su par en español y las 11 son
recíprocas leídas desde los dos lados en producción. `pares-pt-guias.js` se
queda con la única entrada del 11/12, y ahora eso es un dato verificado y no
una sospecha: ninguna otra guía de la revista responde el tema de una página
pt que exista.

**Lo que el cruce sí destapó fue un agujero del lado español, y mucho más
barato de arreglar que una página nueva: las 60 páginas de `/guias/` —el 18%
del sitio— nunca habían tenido ni title ni description escritos.** Salían con
el título editorial completo del admin, que mide entre 52 y 133 caracteres
(58 de los 59 pasan los 60 que Google muestra), y con la description recortada
del cuerpo por `src/lib/descripciones.js`: **33 de las 59 terminaban en "…"** y
**25 arrancaban en minúscula o con un signo**, o sea en mitad de una oración.
La de Lago Puelo abría con "¿El motivo de su emancipación? Proteger un
ecosistema…", que no dice ni dónde queda el parque. Eran 59 snippets de
Google escritos por un recorte automático.

**El arreglo es la capa que las fichas ya tenían desde el 30 y el 31/10.**
`src/data/meta-guias.json` declara, guía por guía, un `titulo` corto con la
palabra clave y el lugar adelante y una `descripcion` escrita desde el cuerpo
real de esa guía. `src/pages/guias/[slug].astro` la usa como primera capa y
deja el recorte automático como fallback, así que **una guía nueva del admin
no queda sin description: vuelve al comportamiento de antes**, y el barrido la
lista para escribirla. **El `h1`, el cuerpo y el diseño no se tocaron**: la
capa sólo pisa `<title>`, `og:title` y `<meta name="description">`, y el
`headline` del `Article` sigue siendo el título editorial, que es el que
coincide con el `h1` —si se cambiaba, el dato estructurado dejaba de describir
la página—.

**Cada description lleva el dato concreto que tiene esa guía y no otra**, que
es lo que la hace distinta en la SERP: los 26 km que separan Cerro Castor de
Ushuaia, las 30 pistas en anfiteatro de La Hoya, los 240 metros de la Piedra
Parada, los 2.500 metros que Punta Marqués entra en el Atlántico, septiembre a
abril en Punta Tombo, los 1.405 metros y la vuelta de 20 a 40 minutos de la
confitería del Cerro Otto. Nada inventado: todo salió del cuerpo publicado, y
las dos afirmaciones fuertes (la colonia continental más grande del mundo en
Punta Tombo, el Patagotitan en el MEF) se verificaron contra el texto antes de
escribirlas.

**Tres cosas que el cruce dejó anotadas y que valen para las corridas que
vienen.** *(a)* **27 de las 59 guías reciben un único enlace interno** en todo
el sitio, el del listado `/guias/` —pendiente 11c—, y el caso más grotesco es
que `/guias-de-viaje/peninsula-valdes/`, la página más larga del sitio con
7.790 palabras, **enlaza cero guías de la revista** aunque existen las cinco de
sus sub-temas. *(b)* **Hay dos solapamientos en español** entre informativa y
guía, Puerto Madryn y Península Valdés —pendiente 11d—; el de Madryn se mitigó
hoy mismo escribiéndole a la guía el title "Puerto Madryn: la guía de la
revista", para que la consulta que convierte siga siendo de la informativa, y
el `canonical` no se toca sin ver el dato en Search Console. *(c)* **Dos
parejas de guías que parecían duplicados no lo son**: el dragón galés de
Esquel (Laguna Carao, 17 metros) y el de Trevelin (4,5 metros, sobre la
oficina de turismo) son dos esculturas distintas del mismo artista, y el
Patagotitan del acceso norte y el Tyrannotitan de la Laguna Chiquichano son
dos réplicas distintas en Trelew. Las cuatro quedan, con títulos que ahora las
separan. De paso aparecieron dos erratas en el cuerpo de la guía del dragón de
Esquel, que está en "Para Marcelo" porque el texto lo escribe el admin.

**Qué se mide como resultado esperado.** *(a)* Lo primero y más directo es el
**CTR de las guías en Search Console**: son 60 URLs que ya reciben
impresiones y que hasta hoy mostraban un título cortado y un snippet que
arrancaba a mitad de oración. El cambio no busca posiciones nuevas, busca que
la impresión que ya existe se convierta en clic, así que **el dato a mirar es
CTR por página en el informe de Rendimiento, comparando los 28 días antes y
después del 12/12**. Es la medición más rápida de todo lo que se hizo este
mes: no hay que esperar a que Google indexe nada nuevo, sólo a que vuelva a
rastrear la página y reemplace el snippet, que suele ser de días a dos
semanas. *(b)* Un efecto de segundo orden sobre **posiciones en las consultas
de marca de lugar** ("cerro castor", "punta marqués", "laguna la zeta"), porque
el title ahora tiene la palabra clave y el lugar adelante en vez de enterrados
detrás de un subtítulo editorial. **Lo que no hay que esperar** es movimiento
en las fichas de venta: las guías son contenido de arriba del embudo.

**Verificado antes de pushear y después del deploy.** Antes: las 59 claves
cruzan exactamente contra las 59 guías publicadas en Firestore (cero faltantes
y cero sobrantes), cero títulos y cero descriptions repetidos, todos los
largos en rango, y **build real contra Firestore —no `DATOS_LOCALES`— que
genera las 305 páginas y en el que las 59 guías emiten exactamente el title y
la description escritos**. Después del deploy: **las 59 URLs de producción
leídas una por una, y las 59 publican el title y la description esperados y
siguen teniendo su `h1`**; el sitemap sigue en **329 URLs** (no se agregó
ninguna página); IndexNow para las 59: **Yandex 200 OK, Bing 403 por
decimoctava vez** (pendiente 11, a la espera del token XML de Marcelo).

**Qué quedó pendiente, y la recomendación para la corrida que viene:**
**agarrar el pendiente 11c y empezar por Península Valdés.** Es la misma forma
de trabajo del pendiente 3c, que ya está escrita y probada —bloque de enlaces
en el HTML y no por JavaScript, sumando y sin reemplazar ningún enlace a
`/patagonia-experiencias#tour/`—, pero al revés: ahora la informativa larga
tiene que repartir hacia las guías de sus sub-temas. Con 7.790 palabras de
autoridad acumulada y cero enlaces salientes a la revista, es el movimiento de
enlazado interno con mejor relación esfuerzo/resultado que queda sin hacer.
Arriba de la cola siguen las mismas dos decisiones que no son mías:
**Caviahue–Copahue (3b)** y los **tres solapamientos de All Patagonia** del
28/11, más las dos cosas chicas del 03/12 y las dos erratas de hoy, las cinco
en "Para Marcelo".

### 13/12/2026 — El pendiente 11c arranca: las dos informativas más grandes dejan de ser pozos

Agarré la recomendación que dejó escrita la corrida de ayer: **enlazado
interno de las páginas informativas hacia las guías de la revista**, empezando
por el caso más absurdo. `/guias-de-viaje/peninsula-valdes/` tiene **7.790
palabras —es la página más larga del sitio— y enlazaba CERO guías**, aunque la
revista tiene nota propia de casi todos los lugares que esa página resume.
Hoy enlaza **once**, en un bloque nuevo al final —"Para seguir leyendo"—
agrupado por zona igual que el bloque de fichas del 24/11: Península Valdés,
el istmo Carlos Ameghino y Puerto Pirámides; Puerto Madryn, El Doradillo y
Punta Loma; Punta Tombo y las toninas de Rawson; y el MEF, el Tyrannotitan de
la Laguna Chiquichano y Bryn Gwyn. De yapa, `/puerto-madryn` pasó de 2 a 5:
tres chips más en el bloque "Seguí explorando" que ya tenía —El Doradillo,
Punta Loma y las toninas—, los tres lugares que la página nombra en el texto y
no enlazaba.

**Nueve de las 27 guías huérfanas dejaron de serlo.** Hasta hoy recibían un
solo enlace en todo el sitio, el del listado paginado `/guias/`, que para
Google es casi una huérfana. Ahora reciben además el enlace contextual de la
informativa del destino, que es la que tiene el texto largo y las visitas.

**Lo que se cuidó, que es lo mismo de siempre en este sitio.** *(a)* **No se
tocó ni un enlace existente**: los enlaces a `/patagonia-experiencias#tour/`
siguen todos donde estaban, así que el camino a la venta no cambió en ninguna
de las dos páginas. *(b)* Los enlaces van **en el HTML, nunca por JavaScript**
(pendiente 9b), y se verificó con Playwright a 1280 y a 390 px que los once
sobreviven al montaje de React: 11 y 11. *(c)* **Las once URLs se verificaron
con `curl` contra producción antes de escribirlas**: las once 200. *(d)* Cada
bajada se escribió **desde el cuerpo real de la nota, leído en producción**, no
desde la meta description: así aparecieron los datos que las diferencian —Playa
Las Canteras y la fosa marina en El Doradillo, los 700 kilos y el aval del
CONICET en el Tyrannotitan, "Loma Blanca" en galés para Bryn Gwyn, el delfín
más chico del mundo en Rawson— y así se corrigió un dato que la meta
description traía mal: **las toninas salen del Puerto de Rawson, que está a 6 km
de la capital provincial, y Playa Unión está al lado; no "a 6 km de Playa
Unión"**. *(e)* El diseño no se tocó: el bloque reusa el estilo del bloque de
fichas con su propia clase (`.revista`), sin pisarlo.

**Qué mido como resultado esperado.** *(a)* Lo directo es que **las nueve
guías empiecen a recibir rastreo y posiciones propias**: hasta hoy colgaban de
un listado paginado, y una página que recibe un único enlace desde ahí no
acumula autoridad interna. El dato a mirar en Search Console, cuando esté
conectado, son **impresiones y posición media de esas nueve URLs**, comparando
28 días antes y después del 13/12. *(b)* Un efecto de segundo orden sobre la
propia informativa de Valdés: una página de 7.790 palabras sin enlaces
salientes temáticos es un callejón sin salida, y los enlaces de salida a
contenido relacionado ayudan a que Google entienda de qué trata el conjunto.
*(c)* **Lo que no hay que esperar** es movimiento en ventas: las guías son
contenido de arriba del embudo y el camino a la reserva no cambió.

**Verificado después del deploy:** las dos URLs de producción publican los
enlaces (11 y 5), el sitemap sigue en **329 URLs** —no se agregó ninguna
página— y el aviso a IndexNow salió para las tres URLs tocadas: **Yandex 202 y
200, Bing 403 por decimonovena vez** (pendiente 11, a la espera del token XML
de Marcelo).

**Qué quedó pendiente, y la recomendación para la corrida que viene:**
**seguir con el 11c en `/valle-del-chubut` y `/esquel-trevelin`**, que enlazan
una guía cada una y son las dos que siguen en la tabla. El método ya está
probado tres veces y no tiene vueltas. Ojo con una cosa que apareció hoy
mirando la lista completa: **buena parte de las 18 guías que siguen huérfanas
no las puede enlazar ninguna informativa, porque no existe la informativa del
destino** —Bariloche y los siete lagos, Santa Cruz, Comodoro, la estepa del
Chubut—; ahí lo que falta no es un enlace, es una página, y eso es decisión de
contenido, no de enlazado. Arriba de la cola siguen las mismas decisiones que
no son mías: **Caviahue–Copahue (3b)**, los **tres solapamientos de All
Patagonia** del 28/11, las dos cosas chicas del 03/12, las dos erratas de la
guía del dragón del 12/12 y el **Browser Cache TTL de Cloudflare**, todas en
"Para Marcelo".

### 14/12/2026 — La cordillera y el valle dejan de ser pozos, y aparecen dos callejones sin salida

Seguí la recomendación que dejó la corrida de ayer: **pendiente 11c en
`/valle-del-chubut` y `/esquel-trevelin`**. Al abrirlas apareció que el
problema era el doble de grande de lo que decía la tabla: además de las dos
landings, el sitio tiene **dos micrositios** de los mismos destinos
—`/guias-de-viaje/esquel-trevelin/` y `/guias-de-viaje/valle-del-chubut/`—
que no enlazaban la revista ni una vez. Las cuatro páginas quedaron hechas en
la misma corrida: **33 enlaces nuevos a 16 guías**, de 2 enlaces a 35.

**El hallazgo que vale más que el enlazado.**
`/guias-de-viaje/esquel-trevelin/` tiene **5.848 palabras —es la cuarta
página más larga del sitio— y no enlazaba NINGUNA otra página del dominio**:
sus únicos nueve enlaces internos iban al buscador de reservas con hash de
prestador. Es exactamente el caso de `/aike`, `/cuotas` y
`/sumar-gastronomia` anotado en "Para Marcelo", pero en una página que está
en el sitemap, que Google rastrea y que acumula más texto que casi todo el
resto. La portada del micrositio del valle estaba igual (seis enlaces a
fichas y nada más). Las dos ya reparten hacia la revista; lo que les sigue
faltando es el footer compartido, que es decisión de Marcelo.

**Qué se enlazó y cómo.** En Esquel, diez notas agrupadas en *Esquel y su
entorno* (Los Alerces, La Hoya, Laguna La Zeta, el dragón de la Laguna Carao
y Piedra Parada) y *Trevelin y el Valle 16 de Octubre* (los tulipanes, el
dragón de la plaza, Sierra Colorada, Lago Baguilt y Huemul Hielo). En el
valle, siete, agrupadas en *Trelew y Gaiman* (el MEF, el Patagotitan del
acceso norte, el Tyrannotitan de la Chiquichano y Bryn Gwyn) y *el río
Chubut, del mar a la estepa* (las toninas de Puerto Rawson y el dique
Florentino Ameghino), más Punta Tombo que ya estaba. **Doce guías dejan de
ser huérfanas.**

**Lo que se cuidó, que es lo de siempre.** *(a)* **No se tocó ni un enlace
existente**: los de `/patagonia-experiencias` y `/experiencias/` siguen todos
donde estaban, así que el camino a la venta no cambió en ninguna de las
cuatro. *(b)* Los enlaces van **en el HTML, nunca por JavaScript** (pendiente
9b), verificado con Playwright a 1280 y a 390 px: 11, 7, 10 y 7 en los dos
anchos. *(c)* **Las 16 URLs se verificaron con `curl` contra producción antes
de escribirlas**: las 16 dieron 200. *(d)* Cada bajada se escribió **desde el
cuerpo real de la nota, leído en producción**, no desde la meta description,
y de ahí salieron los datos que diferencian a cada una: los 57 metros y 2.600
años del Alerce Abuelo, la cota de 1.650 metros donde confluyen las 30 pistas
de La Hoya, las 110 especies de aves de La Zeta, los 130 km y la RP 12 de
Piedra Parada, el cerro Cónico de 2.271 metros y el 4x4 obligatorio de
Baguilt, las 565 mil hectáreas del corredor de Huemul Hielo, los 17 km de
Sierra Colorada. **Y quedó escrito en el texto que los dos dragones son dos
esculturas distintas del mismo artista** (17–18 metros en la Laguna Carao,
4,5 metros sobre el techo de la Secretaría de Turismo de Trevelin), que es la
confusión que la corrida del 12/12 dejó anotada. *(e)* El diseño no se tocó:
cada bloque reusa las clases y los colores de su página —`.kicker`/`.title`
en las landings, `.bloque-tag`/`.grupo-titulo` en el micrositio de Esquel y
el marcado `.tour` del bloque de fichas del 24/11 en el del valle—.

**Qué mido como resultado esperado.** *(a)* Lo directo son **impresiones y
posición media de las doce guías** que hasta hoy colgaban de un listado
paginado, comparando 28 días antes y después del 14/12 en Search Console
cuando esté conectado. Son guías de lugares con búsqueda propia y estacional
—"la hoya nieve", "tulipanes trevelin octubre", "piedra parada escalada",
"dique ameghino"—, así que el efecto debería verse antes en las de temporada.
*(b)* Un efecto de segundo orden sobre el micrositio de Esquel: una página de
5.848 palabras sin un solo enlace saliente le dice poco a Google sobre de qué
trata el conjunto. *(c)* **Lo que no hay que esperar** es movimiento en
ventas: las guías son contenido de arriba del embudo y el camino a la reserva
no cambió.

**Verificado después del deploy:** las cuatro URLs de producción publican los
enlaces (11, 7, 10 y 7), el sitemap sigue en **329 URLs** —no se agregó
ninguna página— y el aviso a IndexNow salió para las cuatro y para las cinco
páginas de localidad del valle: **Yandex 200 OK, Bing 403 por vigésima vez**
(pendiente 11, a la espera del token XML de Marcelo).

**Qué quedó pendiente, y la recomendación para la corrida que viene:**
**terminar el 11c con las cinco páginas de localidad del micrositio del
valle** —Trelew, Gaiman, Dolavon, Rawson y 28 de Julio—, que enlazan cero
guías cada una y que tienen el destinatario obvio a mano (el MEF, el
Patagotitan y el Tyrannotitan para Trelew; Bryn Gwyn para Gaiman; las toninas
para Rawson). Es el mismo molde, ya probado cuatro veces, y es media corrida.
Después conviene **cruzar las informativas chicas de `public/` que todavía no
se miraron**. Arriba de la cola siguen las mismas decisiones que no son mías:
**Caviahue–Copahue (3b)**, los **tres solapamientos de All Patagonia** del
28/11, las dos cosas chicas del 03/12, las dos erratas de la guía del dragón
del 12/12 y el **Browser Cache TTL de Cloudflare**, todas en "Para Marcelo".


### Corrida del 15/12/2026 — la guía de Ushuaia enlaza sus once notas de la revista

**Qué agarré y por qué.** Lo de más arriba sin resolver era el pendiente 11c,
y la bitácora del 14/12 recomendaba seguir por las cinco páginas de localidad
del valle. Antes de escribir nada volví a medir qué guías están huérfanas, y
ahí apareció un error de método que cambió la elección: **el barrido buscaba
`href="/guias/"` y las páginas de Astro no escriben el enlace así** —lo
guardan como `url:` en un array de datos—. Corregido el barrido,
`/que-hacer-en-el-calafate/` resultó que ya enlazaba ocho guías y
**`/que-hacer-en-ushuaia/` enlazaba cero, con once guías del destino
huérfanas**: Tierra del Fuego, el tren, el presidio, isla Martillo, el
Beagle, la isla de los Lobos, el faro, la Esmeralda, el Martial, el Castor y
Tierra Mayor. Once de las veintiocho huérfanas de todo el sitio en una sola
página, contra una de las veintiocho en las cinco del valle (sólo Los
Altares). Elegí Ushuaia.

**Qué hice.** Le sumé a cada bloque de "Qué hacer" su lista `guias`, con el
mismo campo, el mismo componente y el mismo marcado que ya usaba El Calafate:
cero diseño nuevo, cero CSS nuevo. El reparto sigue el texto de la página —el
parque y Lapataia; el tren con el presidio, que es su historia; la isla
Martillo; el Beagle con la isla de los Lobos y el faro; la Esmeralda con el
Martial; el Castor con Tierra Mayor—, así que cada enlace sale del párrafo
que ya nombraba el lugar. **No se tocó ningún enlace existente**: ni a las
fichas de `/experiencias/` ni a la app de reservas. Las once URLs
verificadas con `curl` contra producción antes de tocar nada (200 las once),
build con `DATOS_LOCALES=1 npx astro build` y renderizado con Chromium a
1280 y a 390 px: 51 enlaces, un solo `h1`, sin desborde horizontal y sin
errores de JavaScript. Verificado después del deploy: producción publica los
once.

**Qué mido como resultado esperado.** Impresiones y posición media de las
once guías, 28 días antes y después del 15/12, cuando Search Console esté
conectado. Son guías con búsqueda propia y fuerte estacionalidad —"tren del
fin del mundo", "cerro castor nieve", "laguna esmeralda trekking", "faro les
éclaireurs"—, así que el efecto debería verse primero en las de temporada de
verano, que es la que arranca ahora. Efecto de segundo orden: Ushuaia es de
los destinos más buscados por el brasileño y la informativa en español ahora
le dice a Google de qué habla el conjunto. **Lo que no hay que esperar** es
movimiento en ventas: el camino a la reserva no cambió en nada.

**Qué quedó pendiente.** Sigue abierto el 11c con **17 guías huérfanas**, y
el barrido corregido las ordena solas: las únicas dos que puede resolver una
página existente son **Los Altares y el dique Florentino Ameghino desde el
micrositio del valle** (el corredor de la Ruta 25), y las otras 15 —la cordillera de Río Negro,
la costa sur, Santa Cruz, la estepa— **no necesitan un enlace sino una página
informativa del destino que no existe**. Esa es la conversación que conviene
abrir. La corrida que siga puede cerrar *(a)* las cinco páginas de localidad
del valle, que es media corrida y suma unos 22 enlaces internos aunque
de-huerfanice una sola guía, y de paso meter Los Altares en Dolavon y en 28 de
Julio. IndexNow avisó por la página modificada: **Yandex 200 OK, Bing 403 por
vigésima primera vez** (pendiente 11, esperando el token XML de Marcelo).
Arriba de la cola siguen las decisiones que no son mías: **Caviahue–Copahue
(3b)**, los tres solapamientos de All Patagonia del 28/11, las dos cosas
chicas del 03/12, las dos erratas de la guía del dragón del 12/12 y el
**Browser Cache TTL de Cloudflare**, todas en "Para Marcelo".

### Corrida del 16/12/2026 — las cinco localidades del valle reparten, y el 11c se queda sin enlaces por hacer

**Qué agarré y por qué.** Lo de más arriba sin resolver seguía siendo el
pendiente 11c, y la corrida de ayer dejaba recomendado exactamente esto: las
**cinco páginas de localidad del micrositio del valle** —Trelew, Gaiman,
Dolavon, Rawson y 28 de Julio—, que enlazaban **cero** notas de la revista
cada una estando las cinco en el sitemap. Antes de escribir nada volví a
correr el barrido corregido del 15/12 (buscar la cadena `/guias/<slug>/` en
`public/` y en `src/`, sin pedir `href=`): confirmó **17 huérfanas**, y de
paso corrigió un dato de ayer — **el dique Florentino Ameghino ya no era
huérfano desde el 14/12**, así que de los "dos resolubles" quedaba uno solo,
Los Altares.

**Qué hice.** Les sumé a las cinco el bloque "Para seguir leyendo" con el
mismo marcado `.tour` que ya usa la portada del micrositio desde el 14/12:
cero diseño nuevo, cero CSS nuevo, y **ningún enlace existente tocado** —ni a
`/experiencias/` ni al buscador de reservas con hash de prestador—. **24
enlaces nuevos** en total, cada uno colgado de algo que el texto de esa página
ya nombra: Trelew 7 (MEF, Patagotitan, Tyrannotitan, Punta Tombo, toninas, El
Doradillo y Valdés), Gaiman 4 (Bryn Gwyn, MEF, Punta Tombo, toninas), Dolavon
4 (el dique, que regula el río que llena sus canales, más MEF, Punta Tombo y
toninas), Rawson 4 (toninas, El Doradillo, Valdés, MEF) y 28 de Julio 5 (el
campo de tulipanes de Trevelin —que su propio texto compara con el suyo—, el
dique, Los Altares, Valdés y toninas). Las once URLs de destino verificadas
con `curl` contra producción antes de tocar nada: **200 las once**. Build con
`DATOS_LOCALES=1 npx astro build` y renderizado con Chromium a 1280 y a 390
px: **un solo `h1` por página, sin desborde horizontal y sin errores de
JavaScript** en las cinco.

**Qué mido como resultado esperado.** Dos cosas distintas. *(a)* Las cinco
páginas de localidad dejan de ser hojas sin salida hacia el contenido
editorial: hasta hoy sólo apuntaban al checkout y entre ellas, así que lo que
debería moverse es su propia profundidad de rastreo y el tiempo en página.
*(b)* **Los Altares deja de ser huérfana** —las guías sin ningún enlace
interno bajan de **17 a 16**—, y es una guía con búsqueda propia y
estacionalidad de verano ("los altares chubut", "ruta 25 altares"), que es la
temporada que arranca. **Lo que no hay que esperar** es movimiento en ventas:
el camino a la reserva no cambió en nada, y los bloques nuevos van después del
contenido de venta, no antes.

**Qué quedó pendiente.** El 11c **se queda sin enlaces por hacer**: de lo que
podía resolver una página existente ya no queda nada, salvo cruzar las
informativas chicas de `public/` (`/puerto-piramides` y compañía), que es
trabajo chico. **Las 16 huérfanas que quedan ya no son un problema de
enlazado sino de contenido**: ninguna tiene una página informativa del destino
de la que colgarse. Siete son de la cordillera de Río Negro y Neuquén, cinco
de la costa sur de Chubut, dos de Santa Cruz y dos de la estepa. **La costa
sur es el grupo más compacto y el candidato natural a la próxima informativa**
—cinco guías de un mismo destino, Comodoro Rivadavia y Rada Tilly—, y queda
anotada en "Para Marcelo" como decisión suya. IndexNow avisó por las siete URLs del
micrositio: **Yandex 202 Accepted, Bing 403 por vigésima segunda vez**
(pendiente 11, esperando el token XML de Marcelo). Arriba de la cola siguen las decisiones que no son mías:
**Caviahue–Copahue (3b)**, los tres solapamientos de All Patagonia del 28/11,
las dos cosas chicas del 03/12, las dos erratas de la guía del dragón del
12/12 y el **Browser Cache TTL de Cloudflare**.

### Corrida del 17/12/2026 — la página que parecía chica tenía 85 ganchos

**Qué agarré y por qué.** Primero el mantenimiento de cada corrida
(pendientes 13 y 15), que salió limpio: **132 fichas publicables y 132 metas
en español**, cero fichas nuevas sin description, **59 de 59 guías con title
y description a mano y las 59 dentro de rango**, cero `slugPt` duplicados o
faltantes, cero títulos gritados nuevos y cero títulos a los que la tabla
`ACENTOS` les cambiaría algo. Siguen los dos de siempre, los dos anotados y
los dos de valor bajo: el `slugPt` con `-2` de la ruta galesa con peonías y
`cabalgatas-familiares-esquel`, que no es errata. **Después fui al 11c**,
que la corrida de ayer daba por terminado salvo "cruzar las informativas
chicas de `public/`". Esa frase era el pendiente entero.

**Qué hice.** Crucé `/que-hacer-patagonia/` contra las 59 guías de la
revista y encontré que **esa página no enlazaba ninguna**, siendo un índice
de **85 actividades de toda la Patagonia** con sus 85 bloques nombrando
lugares uno por uno. Le sumé a **33 de los 85 bloques** una línea
`Para leer:` con la guía o guías que hablan de lo que ese bloque ya nombra,
con el mismo marcado de la línea `Excursiones:` que la página ya usaba:
**53 enlaces nuevos a 46 guías**, cero CSS nuevo, cero diseño nuevo y
ningún enlace existente tocado. Las 53 URLs verificadas con `curl` contra
producción (**200 las 53**) y la página renderizada con Chromium a 1280 y
390 px: los 53 enlaces sobreviven al JavaScript, un solo `h1`, sin desborde
horizontal y sin errores de consola.

**Qué mido como resultado esperado.** **Las guías de la revista sin ningún
enlace interno bajan de 16 a 1.** Las 15 que se levantaron son justo las que
no tenían dónde colgarse: Cabo Dos Bahías, Sarmiento, Jaramillo, Cerro
Catedral, Cerro Otto, Colonia Suiza, Circuito Chico, los Siete Lagos, Isla
Victoria, Lago Puelo, la pesca con mosca del Senguer, Comodoro Rivadavia,
Rada Tilly, Punta Marqués y Rocas Coloradas. Lo que debería moverse es el
rastreo y la indexación de esas 15 —hoy sólo las alcanzaba el listado
paginado `/guias/`—, y de paso la profundidad de `/que-hacer-patagonia/`,
que dejó de ser una página que sólo manda al checkout. **Lo que no hay que
esperar** es movimiento en ventas: el camino a la reserva no cambió, y la
línea nueva va siempre al final del bloque, después del CTA.

**Qué quedó pendiente.** *(a)* **Puerto San Julián es la única huérfana que
queda** y no se puede resolver desde esta página sin mentir —la Ría Deseado
y San Julián son dos rías distintas—; queda anotado en "Para Marcelo" que
**ya no hace falta la informativa de la costa sur que ayer le pedía
decidir**. *(b)* Pendiente nuevo **11e**: `/calendario-fauna/` (33 fichas de
especie) y `/que-comer-patagonia/` tampoco enlazan ninguna guía, y el
calendario de fauna es el próximo candidato natural —ojo que pinta parte de
las fichas por JavaScript, así que hay que renderizar antes de concluir—.
IndexNow avisó por `/que-hacer-patagonia/`: **Yandex 200 OK, Bing 403 por
vigésima tercera vez** (pendiente 11, esperando el token XML de Marcelo).
Arriba de la cola siguen las decisiones que no son mías: **Caviahue–Copahue
(3b)**, los tres solapamientos de All Patagonia del 28/11, las dos cosas
chicas del 03/12, las dos erratas de la guía del dragón del 12/12 y el
**Browser Cache TTL de Cloudflare**.

### Corrida del 18/12/2026 — el calendario de fauna reparte, y la trampa del JS era otra

**Qué agarré y por qué.** Primero el mantenimiento de cada corrida
(pendientes 13 y 15), que volvió a salir limpio: **132 fichas publicables y
132 metas en español**, **59 de 59 guías con title y description a mano y las
59 dentro de rango**, cero `slugPt` duplicados o faltantes, cero fichas nuevas
sin description y cero títulos a los que la tabla `ACENTOS` les cambiaría
algo. Siguen los dos de siempre —el `slugPt` con `-2` de la ruta galesa con
peonías y `cabalgatas-familiares-esquel`, que no es errata— y los tres nombres
de prestador sucios en el admin, que el código ya publica limpios. **Después
fui al 11e**, que era lo de más arriba sin resolver y que la corrida de ayer
dejó anotado: `/calendario-fauna/` no enlazaba ni una guía de la revista.

**Qué hice.** 26 de las 33 fichas de especie llevan ahora una línea
`Para leer:` con la guía del lugar que la ficha ya nombra en su "Dónde":
**42 enlaces nuevos a 19 guías**, mismo marcado que la línea `Excursiones:`
que la página ya usaba, cero CSS nuevo y **ningún enlace existente tocado**
—los 44 a `#tour/` y los 17 a `/experiencias/` contados contra producción
antes y después, 44 y 17 las dos veces—. Las 19 URLs de destino verificadas
con `curl` contra producción: **200 las 19**. Las 7 fichas que quedan sin
enlace es a propósito: o el lugar que nombran no tiene guía (Isla Pingüino,
El Cóndor, Parque Luro) o dicen "toda la estepa" y el enlace sería relleno.

**El hallazgo del método, que corrige lo que creía la corrida de ayer.** El
pendiente avisaba que esta página "arma parte de las fichas por JavaScript" y
que había que renderizar antes de concluir. **Renderizar hizo falta y salió
bien —los 42 enlaces sobreviven al montaje, a 1280 y a 390 px, un solo `h1`,
sin desborde y sin errores de consola—, pero el riesgo real era otro:** las 33
fichas están escritas en el HTML; lo que el JS pinta son otras zonas de la
página. **Lo que sí podía borrar el trabajo es el admin:** el HTML de
`#fichas` lo **regenera** el botón "Copiar HTML SEO" desde el array `FAUNA`,
así que un enlace escrito sólo en el HTML estático duraba hasta la próxima vez
que alguien tocara el calendario. Por eso los enlaces viven en un campo
`guias` de cada especie **y el generador `htmlFichas()` emite la misma
línea**. Regla para la próxima: antes de escribir en una página de `public/`,
buscar si tiene generador propio; si lo tiene, el dato va en la fuente, no en
el HTML.

**Qué mido como resultado esperado.** El calendario de fauna es una página
fuerte —33 fichas de especie con `ItemList` de `Taxon` y estacionalidad— que
hasta hoy sólo mandaba al checkout: era una hoja sin salida hacia el contenido
editorial. Lo que debería moverse es **la profundidad de rastreo de las 19
guías enlazadas**, varias de ellas de temporada alta justo ahora (ballenas
hasta diciembre, pingüinos de noviembre a enero, orcas de marzo y abril), y el
tiempo en página del que entra buscando "cuándo ver ballenas en Península
Valdés". **Lo que no hay que esperar** es movimiento en ventas: el camino a la
reserva no cambió y la línea nueva va siempre al final de la ficha, después de
`Excursiones:`.

**Qué quedó pendiente.** Del 11e queda sólo `/que-comer-patagonia/`, y se
revisó en esta misma corrida: **da mucho menos de lo que el pendiente
suponía**. Sus 34 bloques son platos y productos, no lugares, las 59 guías son
todas de lugares, y los únicos ganchos honestos son tres o cuatro (la sal de
Valdés, los mariscos del Golfo Nuevo, la centolla del Beagle); además la
página ya enlaza el valle, Madryn, Comodoro, el calendario y
`/que-hacer-patagonia/`, así que no es un pozo. **Recomendación: hacerlo de
yapa dentro de otra corrida, no como trabajo propio.** IndexNow avisó por
`/calendario-fauna/`: **Yandex 200 OK, Bing 403 por vigésima cuarta vez**
(pendiente 11, esperando el token XML de Marcelo). Arriba de la cola siguen
las decisiones que no son mías: **Caviahue–Copahue (3b)**, los tres
solapamientos de All Patagonia del 28/11, las dos cosas chicas del 03/12, las
dos erratas de la guía del dragón del 12/12 y el **Browser Cache TTL de
Cloudflare**.

### Corrida del 19/12/2026 — las fichas en español estrenan preguntas frecuentes

**Qué agarré y por qué.** Primero el mantenimiento de cada corrida
(pendientes 13 y 15), limpio otra vez: **132 fichas publicables y 132 metas en
español**, **59 de 59 guías con title y description a mano y las 59 dentro de
rango**, cero `slugPt` duplicados o faltantes, cero fichas nuevas sin
description y cero títulos a los que la tabla `ACENTOS` les cambiaría algo.
Siguen los dos de siempre —el `slugPt` con `-2` de la ruta galesa con peonías
y `cabalgatas-familiares-esquel`, que no es errata— y los tres nombres de
prestador sucios en el admin. **Después miré la cola completa y agarré el 9**,
porque lo de más arriba que queda abierto o es decisión de Marcelo (1, 2, 3,
3b, 7, 8, 11) o ya no tiene nada que valga una corrida: el 5 se quedó sin
destino que no canibalice —Gaiman ya lo cubre `o-que-fazer-em-trelew-e-gaiman`,
El Chaltén no tiene oferta y "quanto custa" está desaconsejada por la propia
bitácora—, el 11c cerró el 17/12 y del 11e queda sólo `/que-comer-patagonia/`,
que es yapa.

**Lo que encontré al abrirlo, y por eso el pendiente estaba mal descrito.** El
9 decía "carga de datos: un `faq-es.json` espejo del portugués". **No había
dónde cargar nada:** `src/pages/experiencias/[slug].astro` no renderizaba
ningún bloque de preguntas ni declaraba `FAQPage`, mientras la plantilla
portuguesa lo tiene desde el 02/11. O sea que el pendiente no era carga, era
código más carga.

**Qué hice.** La capa entera, en tres archivos y un diff de 20 líneas en la
plantilla: `src/data/faq-es.json` con las preguntas escritas a mano y el
**slug único** como clave, `src/lib/faq.js` que las resuelve y deja escritas
las cuatro reglas de escritura, y en la ficha el bloque visible de `<details>`
—entre la guía del lugar y el CTA de reserva, el mismo lugar y el mismo
marcado que la ficha pt— más el nodo `FAQPage` en el JSON-LD. **Primer lote:
13 fichas y 47 preguntas**, las 13 de más volumen: Punta Tombo (las dos
fichas), el Perito Moreno con safari náutico, el tour alternativo al Moreno,
El Doradillo, la Laguna Esmeralda, el Parque Nacional Tierra del Fuego, Punta
Loma, Piedra Parada, Solo Ballenas en Valdés, la navegación del Beagle con
pingüinera, Los Alerces full day y el bosque de alerces milenarios. **Las 47
respuestas salen sólo del cuerpo de cada ficha** y no hay un solo número de
precio, seña ni porcentaje: la fórmula de venta no se tocó y además un precio
escrito a mano envejece solo (pendiente 13b).

**Cómo lo verifiqué.** Build con **datos reales de Firestore** —no con
`DATOS_LOCALES=1`, que sólo genera una ficha y no ejercita la plantilla—: 305
páginas, **13 con bloque y 13 con `FAQPage`**, el JSON-LD de las tres
parseado a mano (`Product, BreadcrumbList, FAQPage`). Render con Chromium a
1280 y 390 px sobre dos fichas con FAQ y una sin: **un solo `h1`, 4 y 0
`<details>` donde corresponde, `scrollWidth` igual a `innerWidth` en las dos
anchuras, cero errores de consola y 39 enlaces en las tres** —o sea que el
bloque no suma ni saca un enlace—. El enlace a la app de reservas quedó donde
estaba, uno por ficha. Después del deploy, las 13 verificadas una por una
contra producción con `curl`: 3 y 4 `<details>` según la ficha.

**Qué mido como resultado esperado.** No el acordeón de Google, que ya no
existe para nadie desde el recorte que anotó esta bitácora el 07/11. Lo que
debería moverse es **la cola larga**: las 47 preguntas suman a 13 páginas de
venta las palabras exactas con las que se busca antes de reservar —"¿incluye
la entrada?", "¿en qué meses hay pingüinos?", "¿cuántos kilómetros tiene?",
"¿qué pasa si llueve?"—, que hoy el cuerpo de la ficha contesta pero con otras
palabras, y son además el formato que citan las respuestas generadas por IA.
**Lo que no hay que esperar** es movimiento en el ranking de la consulta
principal: el `h1`, el `<title>` y la description no cambiaron.

**Qué quedó pendiente.** Del 9 faltan **119 fichas**, y el molde ya está
probado: el orden sugerido es el resto de Ushuaia y El Calafate, las dos de
Valdés del grupo duplicado, La Trochita, La Hoya y el valle. **Apareció un
pendiente nuevo, el 11f**, del barrido que hice antes de elegir trabajo:
cruzadas las 11 páginas informativas de `/pt-br/` contra los 95 `slugPt`,
**83 fichas pt reciben enlace y 12 no reciben ninguno**, las 12 de la
cordillera de Chubut; no son huérfanas de verdad (les llega el listado y el
bloque de hermanas) y sólo cuatro valen una línea en la página de Esquel, así
que va como yapa. **Y queda confirmado que el 5 está sin cola útil:** las tres
páginas pt que faltaban canibalizan algo que ya existe o no tienen a dónde
derivar el clic. IndexNow avisó por `/experiencias/`: **Yandex 202, Bing 403
por vigésima quinta vez** (pendiente 11, esperando el token XML de Marcelo).
Arriba de la cola siguen las decisiones que no son mías: **Caviahue–Copahue
(3b)**, los tres solapamientos de All Patagonia del 28/11, las dos cosas
chicas del 03/12, las dos erratas de la guía del dragón del 12/12 y el
**Browser Cache TTL de Cloudflare**.

### Corrida del 20/12/2026 — Ushuaia entera con preguntas frecuentes

**Qué agarré y por qué.** Primero el mantenimiento de cada corrida
(pendientes 13 y 15), limpio: **132 fichas publicables y 132 metas en
español**, **59 de 59 guías con title y description a mano y dentro de
rango**, cero fichas nuevas sin description, cero `slugPt` duplicados o
faltantes, cero URLs de ficha que desaparecerían en el próximo deploy y cero
títulos a los que la tabla `ACENTOS` les cambiaría algo. Siguen los dos de
siempre —el `slugPt` con `-2` de la ruta galesa con peonías y
`cabalgatas-familiares-esquel`, que no es errata— y los tres nombres de
prestador sucios en el admin. El hueco de portugués bajó de 38 a **37 fichas**
sin que nadie tradujera nada: el admin despublicó una. **Después seguí con el
9**, que es lo de más arriba que está abierto y no depende de una decisión de
Marcelo: lo de arriba sigue siendo decisión suya (1, 2, 3, 3b, 7, 8, 11) y lo
que quedaba por debajo es yapa (`/que-comer-patagonia/` del 11e, las cuatro
fichas pt de Esquel del 11f).

**Qué hice.** El segundo lote de FAQ en español, y lo armé por **destino
completo en vez de por volumen suelto**: las **20 fichas de Ushuaia** que
quedaban sin preguntas, **78 preguntas** escritas a mano. Con eso Ushuaia
queda al 100% —las 23 fichas que publica el destino tienen bloque— y el
catálogo va en 33 de 132. La razón de cerrar un destino entero y no picotear
las de más volumen es doble: las fichas de Ushuaia son exactamente el caso
que el pendiente marcó como el que más rinde —cuerpo largo con datos sueltos:
horarios de salida, qué incluye, qué no incluye, menú del almuerzo, ropa
recomendada, meses de operación—, y dejar el destino parejo evita que una
ficha quede sin bloque mientras su competidora directa del mismo muelle o del
mismo sendero lo tiene. Son once fichas que compiten entre ellas de a pares:
dos Laguna Esmeralda, dos Parque Nacional con tren, dos avistajes de
pingüinos desde Puerto Almanza, dos 4x4 a los lagos.

**El diff es de un solo archivo** (`src/data/faq-es.json`): la capa de código
—`src/lib/faq.js`, el bloque de `<details>` y el nodo `FAQPage` en la
plantilla— ya estaba escrita del 19/12, así que esta corrida fue sólo carga de
datos y se revierte borrando las claves.

**Lo que cuidé y conviene que quede escrito.** La ficha del helicóptero dice
"se reintegrará el 100% del valor" si se cancela por clima. **Ese número no se
copió**: un porcentaje es zona prohibida, así que la respuesta dice "se
reintegra el valor abonado", que informa lo mismo sin meter una cifra que
además podría cambiar. Es el primer caso en que una regla de la fórmula de
venta chocó con una pregunta legítima, y la salida fue reescribir, no omitir
la pregunta.

**Cómo lo verifiqué.** Build con `DATOS_LOCALES=1` (22 páginas, compila) y
después build con **datos reales de Firestore**: 305 páginas, **33 con bloque
y 33 con `FAQPage`**, y las 20 nuevas con 3 o 4 `<details>` según la ficha.
JSON-LD parseado a mano en tres (`Organization, Product, BreadcrumbList,
FAQPage`, con 4 preguntas cada una). Render con Chromium a 1280 y 390 px sobre
cuatro fichas —tres nuevas y una del lote anterior—: **un solo `h1`, los
`<details>` donde corresponde, `scrollWidth` igual a `innerWidth` en las dos
anchuras, cero errores de consola y un solo enlace a la app de reservas por
ficha**, o sea que el camino a la venta no cambió. Después del deploy, las 20
verificadas una por una contra producción con `curl`: 20 de 20.

**Qué mido como resultado esperado.** La cola larga de Ushuaia, que es el
destino con más competencia del catálogo y donde el mismo paseo lo venden dos
o tres prestadores. Las 78 preguntas suman a 20 páginas de venta las palabras
con las que se busca *antes* de reservar y que hoy el cuerpo contesta con
otras palabras: "¿el tren está incluido?", "¿se desembarca en Isla Martillo?",
"¿hace falta experiencia para el packrafting?", "¿en qué meses opera?", "¿qué
ropa llevar?". Son además el formato que citan las respuestas generadas por
IA. **Lo que no hay que esperar** es movimiento en la consulta principal: el
`h1`, el `<title>` y la description no se tocaron, y tampoco hay que esperar
el acordeón de Google, que no existe para nadie desde el recorte anotado el
07/11.

**Qué quedó pendiente.** Del 9 faltan **99 fichas**, y el orden sugerido pasa
a ser: el valle del Chubut y Trelew, Puerto Madryn con las dos de Valdés del
grupo duplicado, Esquel y Trevelin con La Trochita y La Hoya, y al final los
restaurantes y las habitaciones, que tienen cuerpo corto y rinden poco. El
método ya está probado dos veces y el molde no cambia. IndexNow avisó por
`experiencias`: **Yandex 200 OK, Bing 403 por vigésima sexta vez**
(pendiente 11, esperando el token XML de Marcelo). Arriba de la cola siguen
las decisiones que no son mías: **Caviahue–Copahue (3b)**, los tres
solapamientos de All Patagonia del 28/11, las dos cosas chicas del 03/12, las
dos erratas de la guía del dragón del 12/12 y el **Browser Cache TTL de
Cloudflare**.

### Corrida del 21/12/2026 — el eje Madryn–Valdés–valle del Chubut, con FAQ

**Qué agarré y por qué.** Primero el mantenimiento de siempre (pendientes 13 y
15), limpio: **132 fichas publicables y 132 metas en español**, **59 de 59
guías con title y description a mano y dentro de rango**, cero fichas nuevas
sin description, cero `slugPt` duplicados o faltantes, cero URLs de ficha que
desaparecerían en el próximo deploy y cero títulos a los que la tabla
`ACENTOS` les cambiaría algo. Siguen los dos de siempre —el `slugPt` con `-2`
de la ruta galesa con peonías y `cabalgatas-familiares-esquel`, que no es
errata— y los tres nombres de prestador sucios en el admin. El hueco de
portugués quedó igual que ayer: **37 fichas**. Después seguí con el **9**, que
es lo de más arriba que está abierto y no depende de una decisión de Marcelo
(lo de arriba —1, 2, 3, 3b, 7, 8, 11— sigue siendo decisión suya).

**Qué hice.** El tercer lote de FAQ en español: **12 fichas, 48 preguntas**, y
lo armé siguiendo el orden que el lote anterior dejó sugerido. Nueve son el
**eje Puerto Madryn – Península Valdés – valle inferior del Chubut**, que es la
región más buscada del catálogo en español —las dos Península Valdés del grupo
duplicado, El Doradillo de SUSSANICH, los dos valle inferior, Finca Caballo
Blanco, Abelino, El Viejo Molino de Dolavon y La Quesería—. Las otras tres son
el **cluster de logística de La Hoya**: los traslados desde Esquel y los dos
combos de dos días. Con eso el catálogo va en **45 de 132**.

**Por qué el eje entero y no las de más volumen sueltas.** Por la misma razón
que Ushuaia ayer, más una propia: acá hay **cuatro fichas que son dos paseos
vendidos por dos prestadores cada uno** —las dos Península Valdés y los dos
valle inferior—, y si el bloque de preguntas se escribe una vez y se calca, lo
que se suma no es cola larga sino contenido duplicado, que es justo lo que el
pendiente 2 viene peleando. Escritas de a una desde su propio cuerpo, no
comparten ni una pregunta: la de Forastero tour tiene el istmo Carlos
Ameghino, el puesto El Desempeño y el corte de mayo–octubre contra
noviembre–abril; la de SUSSANICH tiene los meses del avistaje embarcado
(junio a diciembre) y la fauna de la estepa. Lo mismo entre los dos valle
inferior: uno sale de Trelew y pasa por Dolavon y su chacra de fruta fina, el
otro sale de Puerto Madryn y ofrece el avistaje de toninas en Playa Unión.

**El diff es de un solo archivo** (`src/data/faq-es.json`): la capa de código
ya estaba escrita del 19/12, así que esta corrida fue sólo carga de datos y se
revierte borrando las claves.

**Lo que cuidé y conviene que quede escrito.** *(a)* **Los términos de
Forastero tour dicen "seña del 20%" en sus dos fichas, y eso no se copió**: un
porcentaje es zona prohibida. Ninguna de las 48 respuestas lleva un número de
precio, de seña ni de porcentaje, y lo verifiqué con un chequeo automático
antes de escribir el archivo. *(b)* **Los once restaurantes de Trelew y Rawson
quedaron afuera a propósito, y no por falta de tiempo: no tienen de dónde
sacar la respuesta.** Les leí el cuerpo a los once y son folleto —adjetivos,
ningún horario, ninguna dirección, ningún plato con nombre—, y la regla (a) de
`src/lib/faq.js` dice que la respuesta sale sólo del cuerpo de la ficha:
escribirles FAQ sería inventar. Quedan esperando que el admin les cargue datos
duros. Los dos de Dolavon sí entraron justamente porque los tienen (El Viejo
Molino trae horarios día por día y dirección; La Quesería, las fechas del
edificio y el maestro quesero sueco Axel Busch). *(c)* **Los cuatro alquileres
de equipo de La Hoya tampoco se tocaron, y es el caso de las habitaciones del
AGUADA:** son calcos entre sí y el único dato propio que traen es que el
equipo se prueba la tarde anterior. Cuatro bloques casi iguales serían
duplicado. Los combos sí entraron porque tienen qué incluye y qué NO incluye
completos.

**Cómo lo verifiqué.** Build con `DATOS_LOCALES=1` (22 páginas, compila) y
después build con **datos reales de Firestore**: 305 páginas, **45 con bloque
y 45 con `FAQPage`**, y las 12 nuevas con 3 a 6 `<details>` según la ficha.
JSON-LD parseado a mano en cuatro (`Organization, Product, BreadcrumbList,
FAQPage`). Render con Chromium a 1280 y 390 px sobre seis fichas —cinco nuevas
y una del primer lote—: **un solo `h1`, los `<details>` cerrados, `scrollWidth`
igual a `innerWidth` en las dos anchuras, cero errores de consola y un solo
enlace a la app de reservas por ficha**, o sea que el camino a la venta no
cambió. Después del deploy, las 12 verificadas una por una contra producción
con `curl`: **12 de 12**, con la cantidad de preguntas esperada en cada una.

**Qué mido como resultado esperado.** La cola larga del eje Madryn–Valdés, que
es la región de más volumen del catálogo en español, y la de la logística de
nieve, que es estacional y muy concreta. Las 48 preguntas suman a 12 páginas
de venta las palabras con las que se busca *antes* de reservar y que hoy el
cuerpo contesta con otras palabras: "¿la entrada a la reserva está incluida?",
"¿en qué meses se ven ballenas desde el barco?", "¿a qué hora sale el traslado
a La Hoya?", "¿qué días abre El Viejo Molino?", "¿el té galés está incluido?".
Son además el formato que citan las respuestas generadas por IA. **Lo que no
hay que esperar** es movimiento en la consulta principal: el `h1`, el `<title>`
y la description no se tocaron, y tampoco el acordeón de Google, que no existe
para nadie desde el recorte anotado el 07/11.

**Qué quedó pendiente.** Del 9 faltan **87 fichas**, y el orden sugerido pasa a
ser: Trevelin con sus 24 (el bloque más grande, aunque buena parte cuelga de la
decisión de catálogo), el Parque Nacional Los Alerces con sus 6, Esquel con las
de montaña, las sueltas de Chubut (dique Ameghino, bird watching, turismo
ancestral, astroturismo de Lago Rosario) y las dos de El Calafate; y al final,
**sólo si el admin les carga datos duros**, los restaurantes y las
habitaciones. IndexNow avisó por `experiencias`: **Yandex 200 OK, Bing 403 por
vigésima séptima vez** (pendiente 11, esperando el token XML de Marcelo).
Arriba de la cola siguen las decisiones que no son mías: **Caviahue–Copahue
(3b)**, los tres solapamientos de All Patagonia del 28/11, las dos cosas chicas
del 03/12, las dos erratas de la guía del dragón del 12/12 y el **Browser Cache
TTL de Cloudflare**.

### Corrida del 22/12/2026 — Los Alerces, Esquel de montaña y las sueltas de Chubut

**Qué agarré y por qué.** Primero el mantenimiento de siempre (pendientes 13 y
15), limpio: **132 fichas publicables y 132 metas en español**, **59 de 59
guías con title y description a mano y dentro de rango**, cero fichas nuevas
sin description, cero claves de sobra, cero `slugPt` duplicados o faltantes,
cero URLs de ficha que desaparecerían en el próximo deploy y cero títulos a
los que la tabla `ACENTOS` les cambiaría algo. Siguen los dos de siempre —el
`slugPt` con `-2` de la ruta galesa con peonías y `cabalgatas-familiares-esquel`,
que no es errata— y los tres nombres de prestador sucios en el admin. El hueco
de portugués quedó igual que ayer: **37 fichas**. Después seguí con el **9**,
que es lo de más arriba que está abierto y no depende de una decisión de
Marcelo (lo de arriba —1, 2, 3, 3b, 7, 8, 11— sigue siendo decisión suya).

**Qué hice.** El cuarto lote de FAQ en español: **14 fichas, 48 preguntas**, y
con eso el catálogo va en **59 de 132**. Tres son del **Parque Nacional Los
Alerces** (el trekking al glaciar Torrecillas, la Expedición Menéndez —que
combina el alerzal y el glaciar en una salida— y el full day del parque de
MerakiSur), seis son **Esquel de montaña** (el senderismo con raquetas por La
Curva de los Guanacos, las dos cabalgatas y las tres panorámicas) y cinco son
las **sueltas de Chubut** que el lote anterior había dejado anotadas: el dique
Florentino Ameghino, el bird watching de la laguna La Zeta, el canopy de
Pueblo Alto Lodge, los paseos aéreos de bautismo desde el aeródromo de
Trevelin y el astroturismo en Lago Rosario Lodge.

**Por qué salteé Trevelin, que era lo primero de la cola.** Porque de sus 24
fichas la mayoría son las variantes de ruta galesa, tulipanes y peonías que
cuelgan de la decisión de catálogo, y hoy medí que esa decisión es más grande
de lo que decía la bitácora (ver abajo). Entre escribir 24 bloques sobre
fichas que quizá se consoliden y cerrar dos destinos enteros que no dependen
de nadie, elegí lo segundo.

**El hallazgo del día, y es el que más conviene leer: el duplicado del
catálogo no son 7 grupos, son 18.** Comparé el cuerpo de las 132 fichas entre
sí, normalizado. **Siete parejas publican el texto exacto palabra por
palabra**, y las siete son el mismo paseo cargado por MerakiSur y por LIMITS
ADVENTURE: comarca andina, Trevelin full day con peonías, ruta galesa con
Futaleufú (dos variantes), Los Alerces portada centro, alquiler de bicicletas
y Los Alerces half day. Y **18 grupos arrancan con los mismos 200 caracteres,
que entre todos suman 43 fichas: un tercio del catálogo.** La lista de 7
grupos que está en "Para Marcelo" se armó a ojo en octubre y sólo dos de sus
grupos aparecen en la medición; la lista nueva quedó escrita en el pendiente 2
y es la que conviene usar cuando se tome la decisión. **No toqué nada de
catálogo:** es decisión de Marcelo.

**Lo que aprendí escribiendo y conviene que quede como método.** El bloque de
preguntas es, hoy, **la única herramienta que tiene el código para diferenciar
dos fichas que publican el mismo texto**. Tres de las 14 son la hermana de una
ficha que ya tenía FAQ —el full day de Los Alerces de MerakiSur contra el de
LIMITS y las dos panorámicas de Esquel— y en las tres escribí el bloque sólo
desde lo que la hermana tiene de propio: el full day de MerakiSur trae un
bloque entero que el otro no tiene (excursión enteramente terrestre sin
navegación, entrada al parque no incluida, vianda, picnic en la temporada de
tulipanes y peonías) y la panorámica de MerakiSur trae los dos turnos —9:30 y
15:00— y las recomendaciones de abrigo y binoculares. Las tres parejas no
comparten una sola pregunta, y cada página tiene ahora un párrafo que la otra
no tiene. No arregla el duplicado de fondo, pero lo afloja sin tocar venta.

**Lo que dejé afuera a propósito.** Las dos safari lacustre (mismo texto que
`bosque-de-alerces-milenarios-glaxiar`, que ya tiene FAQ), las dos portada
centro y las dos Los Alerces half day (texto idéntico entre sí, sin un dato
propio del que sacar preguntas distintas), `caminata-con-raquetas` (el mismo
circuito que el senderismo largo, del mismo prestador) y las hermanas de
turismo ancestral y astroturismo. Y, como siempre, **ninguna de las 48
respuestas lleva número de precio, de seña ni de porcentaje**: lo verifiqué
con un chequeo automático antes de escribir el archivo, que me frenó una
respuesta que decía "excursión 100% terrestre" —no era zona prohibida, pero la
reescribí igual para que el chequeo quede limpio—. Tampoco copié la tabla de
tarifas de ingreso al Parque Nacional que trae el cuerpo del full day de
MerakiSur: la respuesta dice que la entrada no está incluida y se abona al
ingresar, sin un solo número.

**Cómo lo verifiqué.** Build con `DATOS_LOCALES=1` (22 páginas, compila) y
después build con datos reales de Firestore: **305 páginas, 59 con bloque y 59
con `FAQPage`**, y las 14 nuevas con 3 o 4 `<details>` según la ficha. JSON-LD
parseado a mano en cuatro (`Organization, Product, BreadcrumbList, FAQPage`).
Chequeo automático de que ninguna respuesta nueva se calca con otra ya escrita
—encontró dos arranques repetidos entre fichas de Los Alerces y los reescribí—.
Render con Chromium a 1280 y 390 px sobre cinco fichas: **un solo `h1`, los
`<details>` cerrados, un único enlace a la app de reservas por ficha, cero
desborde horizontal y cero errores de consola**, o sea que el camino a la
venta no cambió. Después del deploy, las 14 verificadas una por una contra
producción con `curl`: **14 de 14**, 200 OK y con la cantidad de preguntas
esperada en cada una.

**Qué mido como resultado esperado.** La cola larga de la cordillera de Chubut
—Esquel, Trevelin y el Parque Nacional Los Alerces—, que es la región del
catálogo con más fichas y la que peor cubierta estaba de preguntas. Las 48
suman a 14 páginas de venta las palabras con las que se busca *antes* de
reservar: "¿la entrada al Parque Los Alerces está incluida?", "¿hace falta
llevar raquetas?", "¿a qué hora sale el city tour panorámico?", "¿cuánto dura
un vuelo de bautismo en Trevelin?", "¿qué aves se ven en la laguna La Zeta?",
"¿cuántos metros tiene el canopy?". Son además el formato que citan las
respuestas generadas por IA. **Lo que no hay que esperar** es movimiento en la
consulta principal: el `h1`, el `<title>` y la description no se tocaron, y
tampoco el acordeón de Google, que no existe para nadie desde el recorte
anotado el 07/11.

**Qué quedó pendiente.** Del 9 faltan **73 fichas**, y la única grande que
queda es Trevelin con sus 24, que conviene agarrar con el método de hoy
(escribir cada hermana sólo desde lo que tiene de propio). IndexNow avisó por
`experiencias`: **Yandex 202 Accepted, Bing 403 por vigésima octava vez**
(pendiente 11, esperando el token XML de Marcelo). Arriba de la cola siguen
las decisiones que no son mías, y una de ellas se agrandó hoy: **el duplicado
del catálogo, que ahora está medido y son 18 grupos / 43 fichas**, más
**Caviahue–Copahue (3b)**, los tres solapamientos de All Patagonia del 28/11,
las dos cosas chicas del 03/12, las dos erratas de la guía del dragón del
12/12 y el **Browser Cache TTL de Cloudflare**.

### Corrida del 23/12/2026 — Trevelin entero, y los calcos que no se pueden escribir

**Qué agarré y por qué.** El mantenimiento de siempre (pendientes 13 y 15),
limpio: **132 fichas publicables y 132 metas en español**, **59 de 59 guías con
title y description a mano y en rango**, cero fichas nuevas sin description,
cero claves de sobra, cero `slugPt` duplicados o faltantes, cero URLs que
desaparecerían en el próximo deploy y cero títulos que la tabla `ACENTOS`
cambiaría. Siguen los dos de siempre —el `slugPt` con `-2` de la ruta galesa
con peonías y `cabalgatas-familiares-esquel`— y los tres nombres de prestador
sucios en el admin. El hueco de portugués quedó en **37 fichas**, igual que
ayer. Después seguí con el **9**, que es lo de más arriba que está abierto y
no depende de una decisión de Marcelo.

**Qué hice.** El quinto lote de FAQ en español: **13 fichas, 45 preguntas**, y
con eso el catálogo va en **72 de 132**. Las 13 son **Trevelin**, que era el
bloque grande que quedaba: los dos Trevelin Full Day, la Ruta Galesa de
MerakiSur y la half day de LIMITS, el Lago Baggilt, el turismo ancestral de
Sierra Colorada, la observación de aves full day, el paquete de peonías de
3 noches y las cinco variantes de tulipanes y peonías que tienen texto propio.

**El hallazgo del día: de las 25 fichas de Trevelin sin FAQ, 12 no se pueden
escribir sin duplicar.** Son cuatro parejas que publican el texto exacto entre
MerakiSur y LIMITS, más dos calcos que se diferencian en una sola línea
—`lago-bagillt-merakisur` agrega la caminata al "Falso Baggilt" y el turismo
ancestral de LIMITS agrega que la visita depende de la disponibilidad de los
pobladores de la comunidad—. Con una línea propia no hay de dónde sacar tres
preguntas que no sean las de la otra. Las 12 quedan colgadas de la decisión de
catálogo del pendiente 2, que hoy suma argumentos: **Trevelin es el destino
donde más se nota el duplicado de todo el sitio.**

**Lo que aprendí escribiendo y conviene que quede como método.** Cuatro fichas
del mismo destino se pelean los mismos cuatro atractivos —Cascadas Nant y
Fall, Molino Nant Fach, Viñas Nant y Fall y el Museo del Molino Andes—, así
que **cada atractivo se explicó en una sola ficha** y las demás lo nombran de
pasada: el Museo Histórico y el Molino Nant Fach quedaron en el full day de
LIMITS, las tres cascadas por su nombre en el full day con tulipanes de
MerakiSur y la Capilla Bethel en la half day. Sin ese reparto, trece bloques
nuevos habrían sido trece veces el mismo párrafo. Y el chequeo de calcos
**conviene correrlo contra todo el archivo, no sólo contra el lote nuevo**:
así apareció un duplicado viejo del segundo lote —la respuesta de ropa de
`lagos-4x4-off-road` era casi palabra por palabra la de
`trekking-laguna-esmeralda-all-patagonia`, las dos de All Patagonia en
Ushuaia—, que se reescribió con los mismos datos y otra redacción.

**Lo que encontré de paso, y es para Marcelo.** Dos fichas de MerakiSur traen
HTML de Word pegado en el campo de términos: *Lago Bagillt* con **35,8 KB** de
XML de Word (contra los 450 bytes de una ficha normal) y la *Ruta Galesa con
Complejo Hidroeléctrico* con la hoja de estilos de Word adentro. En el Lago
Bagillt parte de esa basura **se lee en pantalla** en la app de reservas:
"Normal 0 21 false false false ES-AR X-NONE X-NONE" en el medio de la frase
que explica qué cubre la tarifa. **No lo toqué:** ese campo se renderiza dentro
de `public/patagonia-experiencias.html`, que es zona prohibida. No afecta al
SEO —no sale en las páginas de `/experiencias/`— y se arregla desde el admin
pegando el texto como texto plano. Quedó anotado en "Para Marcelo".

**Lo que dejé afuera a propósito.** Además de los 12 calcos, las dos Ruta
Galesa de medio día de MerakiSur con flores (`ruta-galesa-con-peonias` y
`ruta-galesa-con-visita-al-campo-de-tulipanes`): lo único propio que traen es
la aclaración del té galés, que ya quedó escrita en `ruta-galesa-trevelin`, y
repetirla en tres fichas del mismo destino es justo lo que este trabajo
intenta evitar. Y, como siempre, **ninguna de las 45 respuestas lleva número
de precio, seña ni porcentaje**: lo verifiqué con un chequeo automático antes
de escribir el archivo. Ojo que la ficha de observación de aves trae dos
precios escritos a mano en el cuerpo —no los copié ni los toqué, pero es otra
muestra del pendiente 13b.

**Cómo lo verifiqué.** Build con `DATOS_LOCALES=1` (22 páginas, compila) y
después build con datos reales de Firestore: **305 páginas, 72 con bloque y 72
con `FAQPage`**. JSON-LD parseado a mano en cuatro fichas
(`Organization, Product, BreadcrumbList, FAQPage`, con 4 preguntas cada una).
Chequeo automático de zona prohibida (limpio) y de respuestas calcadas contra
todo el archivo (limpio después de las cuatro reescrituras). Render con
Chromium a 1280 y 390 px sobre cinco fichas: **un solo `h1`, los `<details>`
cerrados, un único enlace a la app de reservas por ficha, cero desborde
horizontal y cero errores de consola**, o sea que el camino a la venta no
cambió. Después del deploy, las 13 verificadas una por una contra producción
con `curl`: **13 de 13**, 200 OK y con la cantidad de preguntas esperada.

**Qué mido como resultado esperado.** Trevelin y el valle 16 de Octubre, que
es la segunda región del catálogo por cantidad de fichas y la que peor cubierta
estaba. Las 45 preguntas suman a 13 páginas de venta las palabras con las que
se busca *antes* de reservar: "¿la excursión incluye el té galés?", "¿qué ropa
llevar a la Ruta Galesa?", "¿en qué mes florecen los tulipanes en Trevelin?",
"¿cuántas variedades de peonías tiene Taiyō?", "¿cómo se llega al Lago
Baggilt?", "¿qué aves se ven en el Parque Nacional Los Alerces?". **Lo que no
hay que esperar** es movimiento en la consulta principal: el `h1`, el `<title>`
y la description no se tocaron.

**Qué quedó pendiente.** Del 9 faltan **60 fichas**, y ya no hay ningún bloque
grande: quedan las sueltas de Chubut (Piedra Parada de MerakiSur, rafting en
Corcovado, comarca andina y valle de Cholila, mini ski week), las dos de El
Calafate, las tres de Caviahue–Copahue y, al final y sólo si el admin les carga
datos duros, los restaurantes, las habitaciones y los alquileres de equipo. El
resto de las 60 son las parejas de texto exacto del pendiente 2. IndexNow avisó
por `experiencias`: **Yandex 200 OK, Bing 403 por vigésima novena vez**
(pendiente 11, esperando el token XML de Marcelo). Arriba de la cola siguen las
decisiones que no son mías: el duplicado del catálogo —**18 grupos / 43 fichas**,
y Trevelin es su epicentro—, **Caviahue–Copahue (3b)**, los tres solapamientos
de All Patagonia del 28/11, las dos cosas chicas del 03/12, las dos erratas de
la guía del dragón del 12/12, el HTML de Word de hoy y el **Browser Cache TTL
de Cloudflare**.

### Corrida del 24/12/2026 — sexto lote de FAQ: Chubut noroeste y la mesa de Comodoro

**Con qué arranqué.** El barrido de mantenimiento (pendientes 13 y 15) dio
**limpio**: 132 fichas publicables y **132 de 132 con meta description**, cero
títulos gritados nuevos, cero acentos que corregir, cero slugs en peligro, 59
de 59 guías con title y description escritos a mano. El admin no publicó nada
desde el 23/12. Los únicos dos avisos son viejos y conocidos: el `slugPt` con
sufijo numérico (`rota-galesa-represa-futaleufu-trevelin-2`, anotado el 10/11)
y los tres nombres de prestador sucios en el admin, que el código ya publica
limpios. Así que la corrida entera fue al pendiente 9.

**Qué hice.** El sexto lote de FAQ en español: **10 fichas, 35 preguntas**, y
con eso el catálogo va en **82 de 132**. Cuatro son las excursiones sueltas que
el lote anterior dejó sugeridas —el Mini Ski Week de La Hoya, la Piedra Parada
de MerakiSur, el rafting en Corcovado de LIMITS y la navegación full day del
Río Grande a Puerto Ciprés— y **seis son el primer bloque gastronómico que
tiene FAQ en todo el sitio**: Hilario, Molle Verde, Tunet, Cordano y Puerto
Cangrejo en Comodoro Rivadavia, más IN en Rada Tilly.

**El hallazgo del día, y cambia el orden de la cola.** Esta bitácora venía
mandando los restaurantes al final, "sólo si el admin les carga datos duros".
**Ya los tienen, y son mejores que los de muchas excursiones:** dirección
exacta, horarios de apertura, si hace falta reservar, qué pedir y hasta el
sitio donde se reserva. Son justo las preguntas que se hacen en lenguaje
natural —"¿a qué hora abre?", "¿hay que reservar?", "¿dónde comer pescado en
Comodoro?"— y que el cuerpo de una ficha de venta no contesta nunca. **Los
restaurantes dejan de ser el final de la cola y pasan a ser el séptimo lote.**

**La trampa nueva del método, que conviene guardar.** El paquete de Mini Ski
Week y el de peonías de 3 noches **usan el mismo alojamiento** (Alvear Suites),
así que las primeras respuestas sobre el hotel salieron calcadas de las del
lote del 23/12 y el chequeo las marcó al 57%. Se reescribieron dejando el hotel
en una sola pregunta y usando las otras tres para lo propio del paquete de
nieve. La regla que queda: **cuando dos fichas comparten un proveedor de
servicio —hotel, embarcación, cerro—, el calco no aparece en el paseo sino en
el servicio compartido**, y hay que buscarlo ahí.

**Lo que dejé afuera a propósito, con el motivo medido.** Cuatro calcos
confirmados leyendo cuerpo contra cuerpo: `astroturismo-y-aventura-en-lago-rosario`
es la versión condensada de la de LIMITS que ya tiene FAQ, y `caminata-con-raquetas`
es la versión corta de `senderismo-con-raquetas-de-nieve-por-la-curva-de-los-guanacos`
**del mismo prestador** —MerakiSur cargó el mismo circuito dos veces—. Las dos
del safari lacustre del lago Menéndez publican el mismo texto salvo una palabra:
son las dos embarcaciones, no dos paseos. Y **las tres de Caviahue–Copahue no se
pueden escribir, y no es por la decisión del pendiente 3b**: sus cuerpos tienen
**142, 143 y 363 caracteres**, así que necesitan texto del admin antes que una
decisión de Marcelo.

**Cómo lo verifiqué.** Chequeo automático de zona prohibida (precio, seña,
porcentaje, tarifa) antes de escribir el archivo, y de respuestas calcadas por
trigramas **contra las 301 respuestas del archivo entero**, no sólo contra el
lote: limpio después de reescribir las cuatro del Mini Ski Week. Build con
`DATOS_LOCALES=1` (22 páginas) y build con datos reales de Firestore: **305
páginas, 82 con bloque y 82 con `FAQPage`**. JSON-LD parseado a mano en tres
fichas. Render con Chromium a 1280 y 390 px sobre cuatro fichas servidas por
HTTP: **un solo `h1`, los `<details>` cerrados, un único enlace a la app de
reservas por ficha, cero desborde horizontal y cero errores de consola** — el
camino a la venta no cambió. Después del deploy, las 10 verificadas una por una
contra producción con `curl`: **10 de 10**, 200 OK y con la cantidad de
preguntas esperada. (Ojo al render: con `file://` las hojas de Astro no cargan y
el chequeo tira desborde y un error de consola falsos; hay que servir `dist` por
HTTP.)

**Qué mido como resultado esperado.** Dos cosas distintas. En las excursiones,
las palabras con las que se busca antes de reservar: "¿desde qué edad se puede
hacer rafting en Corcovado?", "¿a qué distancia de Esquel está Piedra Parada?",
"¿qué incluye el Mini Ski Week de La Hoya?". En la gastronomía, la búsqueda
local de Comodoro Rivadavia y Rada Tilly, que es un mercado entero que el sitio
tenía publicado y mudo: horarios, reservas y qué comer. **Lo que no hay que
esperar** es movimiento en la consulta principal: el `h1`, el `<title>` y la
description no se tocaron.

**Qué quedó pendiente.** Del 9 faltan **50 fichas** y el séptimo lote ya está
armado: las once gastronómicas de Trelew más Cantina Marcelino en el puerto de
Rawson y el Gema Hotel. Después, las seis habitaciones del AGUADA y los cuatro
alquileres de equipo, que pueden no tener cuerpo suficiente (300 a 550
caracteres). IndexNow avisó por `experiencias`: **Yandex 202 OK, Bing 403 por
trigésima vez** (pendiente 11, esperando el token XML de Marcelo). Arriba de la
cola siguen las decisiones que no son mías: el duplicado del catálogo —18
grupos / 43 fichas—, **el texto que les falta a las tres fichas de
Caviahue–Copahue** (nuevo, y es de admin, no de decisión), los tres
solapamientos de All Patagonia del 28/11, las dos cosas chicas del 03/12, las
dos erratas de la guía del dragón del 12/12, el HTML de Word del 23/12 y el
**Browser Cache TTL de Cloudflare**.

### Corrida del 25/12/2026 — la gastronomía queda cerrada, y el chequeo de calcos contra todo el archivo encontró cinco pares viejos

**Qué hice.** El séptimo lote del pendiente 9, que estaba armado desde ayer:
**12 fichas y 35 preguntas**, y con eso **94 de 132 fichas** tienen preguntas
frecuentes en español. Entraron los **once gastronómicos que faltaban** —los
diez de Trelew (`super-magic`, `blest-cerveceria`, `jyglo-bar`,
`fidel-cafe-concert`, `bulevu`, `maximino-bistro-cafe`, `roselli-pizza-bar`,
`genesis-resto-bar`, `delicias-de-la-fuente-cafe`, `sugar`) y
`cantina-marcelino` en el puerto de Rawson— más `alojamiento`, el hotel para
grupos y empresas del Gema Hotel de Comodoro. **El bloque gastronómico del
catálogo queda cerrado: los 17 restaurantes, bares y cafeterías tienen bloque.**

**El pendiente se equivocaba con los de Trelew, y vale corregirlo acá.** El
tercer lote (21/12) los mandó al fondo de la cola con el argumento de que "no
tienen de dónde sacar la respuesta": cuerpo de folleto, sin horarios, sin
dirección, sin platos con nombre. Releídos uno por uno, **la mitad de eso no se
sostiene**. Ninguno trae horarios, es cierto, pero **los diez traen la dirección
exacta en el campo `destino`, que la ficha muestra en pantalla**, y "¿dónde
queda?" es de las búsquedas más frecuentes de un gastronómico. Y varios traen
dato duro de verdad: Blest tiene días, horarios y happy hour de 19 a 21; Jyglo
tiene happy hour de 17 a 20:30 y 16 canillas; Super Magic abre del mediodía a
las 21:30, está dentro del Carrefour de Soberanía Nacional y tiene el límite de
10 años para los juegos; Roselli tiene la pizza a la piedra; Fidel tiene el
piano de cola y la música en vivo; Génesis está pegado al cine. La regla (a) de
`src/lib/faq.js` no dice "sólo el cuerpo", dice **sólo lo que la ficha
publica**, y la dirección lo es. `sugar` quedó con dos preguntas y no tres a
propósito: con 425 caracteres, la tercera habría sido relleno.

**Lo otro de la corrida, y es lo que más va a servir más adelante: corrí el
chequeo de calcos contra TODO el archivo, como pedía el quinto lote, y
aparecieron cinco pares de lotes anteriores.** Hasta hoy se venía comparando
sólo el lote nuevo contra sí mismo. Medido con similitud de palabras sobre la
respuesta normalizada salieron **cinco pares entre 0,78 y 0,91**: las dos
navegaciones del Beagle de All Patagonia (0,91 en "qué incluye"), las dos Ruta
Galesa de medio día de LIMITS (0,88 en "qué cubre la tarifa"), la half day
contra la de peonías (0,87), las dos de Puerto Almanza (0,82 en "qué pingüinos
se ven") y las dos de GLAXIAR del glaciar Torrecillas (0,78 en "qué dificultad
tiene"), **más uno de este mismo lote** (0,72 entre las direcciones de una línea
de Roselli y Delicias de la Fuente). **Las seis se reescribieron desde lo que
cada ficha tiene de propio** —el descenso a la Isla Karelo y la vista del
regreso en la de lobos, las Viñas Nant y Fall en la de peonías, la Ruta 259 en
la de tulipanes, el pueblo pesquero en la de Puerto Almanza, el encadenado de
los tres tramos en la Expedición Menéndez— y hoy el par más alto del archivo es
**0,70**, que son dos respuestas de una línea ("la entrada no está incluida") de
destinos distintos: no es contenido duplicado, es una frase corta parecida a
otra. **El patrón detrás de los cinco: el calco no se mete por el paseo, se mete
por el dato administrativo compartido** —qué incluye la tarifa, qué especie se
ve, qué dificultad tiene—. Cuando dos hermanas comparten el bloque de "incluye /
no incluye", esa pregunta se escribe en UNA sola.

**Qué verifiqué.** `DATOS_LOCALES=1 npx astro build` sin errores, y después del
deploy, las seis fichas de muestra en producción: `super-magic`,
`blest-cerveceria`, `cantina-marcelino`, `alojamiento`, `jyglo-bar` y `sugar`
devuelven **200, con el bloque de preguntas renderizado y `FAQPage` declarado**
(tres preguntas cada una, dos en `sugar`). El sitemap sigue en **329 URLs**: no
se sumó ni se perdió ninguna página, el cambio es de contenido dentro de fichas
que ya existían.

**Qué mido como resultado esperado.** La búsqueda local de Trelew, que es un
mercado que el sitio tenía publicado y mudo: "¿dónde queda Blest en Trelew?",
"¿a qué hora es el happy hour?", "¿dónde comer pizza a la piedra en Trelew?",
"¿hay un lugar con juegos para chicos en Trelew?". Son preguntas que una ficha
de venta no contesta nunca en el cuerpo y que se escriben tal cual en el
buscador. En el Gema Hotel, la búsqueda corporativa de Comodoro ("hotel para
grupos", "alojamiento para empresas"). **Lo que no hay que esperar** es
movimiento en la consulta principal: ni el `h1`, ni el `<title>`, ni la
description se tocaron. De la reescritura de los seis calcos no espero tráfico
nuevo: espero dejar de competir contra mí mismo en seis pares de páginas.

**Qué quedó pendiente.** Del 9 faltan **38 fichas, y sólo diez se pueden
escribir hoy**: las seis habitaciones del AGUADA HOTEL (604 a 767 caracteres) y
los cuatro alquileres de equipo de La Hoya (425 a 462), que son calcos dentro de
cada familia, así que el octavo lote tiene que escribir **una o dos de cada una
y no las diez**. Las otras 28 son 21 fichas de las parejas del pendiente 2
—cuelgan de la decisión de catálogo— y las tres de Caviahue, que necesitan texto
del admin. **Una excepción que vale mirar:** `valle-de-cholila` de MerakiSur no
es un calco redondo de la de LIMITS (le suma el lago Mosquito, el río Carrileufú
y el lago Cholila, y dura 8 horas contra 10), así que la principal se puede
escribir y dejar la hermana sin bloque. IndexNow avisó por `experiencias`:
**Yandex 200 OK, Bing 403 por trigésima primera vez** (pendiente 11, esperando
el token XML de Marcelo). Arriba de la cola siguen las decisiones que no son
mías: el duplicado del catálogo —18 grupos / 43 fichas—, **el texto que les
falta a las tres fichas de Caviahue–Copahue**, los tres solapamientos de All
Patagonia del 28/11, las dos cosas chicas del 03/12, las dos erratas de la guía
del dragón del 12/12, el HTML de Word del 23/12 y el **Browser Cache TTL de
Cloudflare**.

### Corrida del 26/12/2026 — octavo lote de FAQ: se termina lo escribible y queda cerrado el pendiente 9

**Qué hice.** El octavo y último lote de FAQ en español que se podía escribir
sin una decisión de afuera: **5 fichas y 15 preguntas**, una o dos por familia
como pedía el séptimo lote, no las diez que quedaban. Son
`habitacion-matrimonial-superior` y `habitacion-triple-twin-superior` del AGUADA
HOTEL de Trelew (el criterio del 21/11: una cubre la búsqueda de pareja y la
otra la de familia o equipo de trabajo), `alquiler-equipo-de-ski-por-1-dia` y
`alquiler-equipo-de-snowboard-por-3-dias` de Esquel, y `valle-de-cholila` de
MerakiSur. Con esto **el catálogo pasa de 94 a 99 fichas con preguntas
frecuentes, de 132**. Verifiqué las cinco URLs 200 en producción antes de
escribir y las cinco otra vez después del deploy: las cinco declaran `FAQPage`
y muestran el bloque, y las tres hermanas que dejé afuera a propósito
(`valle-de-cholila-limits-adventure`, `habitacion-doble-twin-superior` y
`alquiler-equipo-de-ski-por-3-dias`) siguen sin declararlo, que es la regla (d)
—sin entrada no hay bloque— funcionando. El sitemap sigue en **329 URLs**: el
cambio es de contenido dentro de fichas que ya existían, no se sumó ni se perdió
ninguna página.

**El riesgo de este lote era el calco y se manejó con la regla del séptimo.**
Las seis habitaciones del AGUADA dicen casi lo mismo —cambia la cama, y la ducha
por la bañera— y los cuatro alquileres son el mismo párrafo con otro deporte y
otra cantidad de días. El dato compartido se escribió en **una sola** ficha: la
pregunta del baño en la matrimonial, la del equipamiento del cuarto en la triple
twin; la de "qué incluye el equipo" en la de ski, y la de snowboard usó el lugar
para lo único propio que tiene, **que no lleva bastones**, más los tres días
consecutivos. La de snowboard quedó con **dos preguntas y no tres, a propósito**,
igual que `sugar` el 25/12. El chequeo de similitud se corrió contra todo el
archivo: **el par más alto que toca a una ficha nueva da menos de 0,50**, contra
el 0,70 que es el máximo del archivo entero.

**El hallazgo de la corrida, y es de método: una FAQ sirve contra el contenido
duplicado.** `valle-de-cholila` es una de las 18 parejas del pendiente 2 y aun
así se pudo escribir **sin tocar la decisión de catálogo**, porque la FAQ se
escribió entera desde lo único que la ficha de MerakiSur tiene y la de LIMITS no
—el lago Mosquito o Pellegrini, el río Carrileufú, el lago Cholila— y desde sus
8 horas contra las 10 de la hermana. Le sumó a una de las dos páginas gemelas
texto propio que la otra no tiene, que es exactamente lo que Google necesita para
dejar de verlas como la misma página. **Si alguna vez se decide atacar las 18
parejas desde el código y no desde el catálogo, éste es el camino que no rompe
nada:** FAQ a la que tiene algo propio, nada a la que es calco.

**Qué mido como resultado esperado.** En el AGUADA, la búsqueda de alojamiento
de Trelew con condición: "habitación con bañera en Trelew", "hotel en Trelew para
tres personas", "habitación con camas separadas". En los alquileres, la del
esquiador que todavía no reservó: "qué incluye el alquiler de equipo de ski en
Esquel", "el equipo de snowboard trae bastones", "alquiler de snowboard por tres
días". En Cholila, las dos que la ficha nunca contesta en el cuerpo: "cabaña de
Butch Cassidy en Cholila" y "excursión que pasa por La Trochita". **Lo que no hay
que esperar** es movimiento en la consulta principal de ninguna de las cinco: no
se tocó ni el `h1`, ni el `<title>`, ni la meta description.

**Qué quedó pendiente.** El pendiente 9 **queda cerrado**: de las 33 fichas que
siguen sin FAQ, **ninguna se puede escribir hoy**. Son 24 de las parejas del
pendiente 2 (decisión de catálogo), 3 de Caviahue (les falta texto en el admin:
142, 143 y 363 caracteres) y 6 que dejé afuera a propósito —las otras cuatro
habitaciones del AGUADA y los otros dos alquileres—, porque serían seis páginas
con las mismas preguntas. Lo único que lo reabre es que el admin publique fichas
nuevas con texto propio, que es el chequeo del pendiente 13. **Con el 9 cerrado,
lo de más arriba de la cola que todavía se puede hacer desde el código es el
pendiente 5b** —los cuatro párrafos y las dos o tres FAQ que le faltan a la guía
de Puerto Pirámides de la revista—, pero ojo que **ése es un arreglo de admin, no
de código**: el cuerpo de esa guía se edita desde el panel, y el material ya está
escrito y verificado en la página portuguesa hermana. La corrida que siga tendría
que empezar por releer los pendientes 11c, 11e y 11f, que son enlazado interno y
sí se tocan desde el repo. IndexNow avisó por las cinco URLs: **Yandex 200 OK,
Bing 403 por trigésima segunda vez** (pendiente 11, esperando el token XML de
Marcelo). Arriba de la cola siguen las decisiones que no son mías: el duplicado
del catálogo —18 grupos / 43 fichas—, **el texto que les falta a las tres fichas
de Caviahue–Copahue**, los tres solapamientos de All Patagonia del 28/11, las dos
cosas chicas del 03/12, las dos erratas de la guía del dragón del 12/12, el HTML
de Word del 23/12 y el **Browser Cache TTL de Cloudflare**.

### 27/12/2026 — Se cierran los dos últimos pendientes de enlazado interno que tocaba el repo (11f y 11e), y aparece su espejo en español

**Qué hice.** Los dos huecos de enlazado que el cierre del pendiente 9 dejó
arriba de la cola, en una sola corrida porque el segundo era media hora de yapa.
**El 11f**, que es el de Brasil: `/pt-br/o-que-fazer-em-esquel-e-trevelin/` —la
página pt que más reparte— pasó de **32 a 35 fichas portuguesas enlazadas**, y
el barrido de fichas pt que no reciben enlace desde ninguna de las 11
informativas portuguesas bajó de **12 a 9**. Las tres que entraron son las que
el pendiente marcaba como de valor real y no calco: el vuelo panorámico de
Trevelin, las cabalgatas familiares de Esquel y la observación de aves de día
entero en Los Alerces y Piedra Parada. A cada una le escribí además su media
frase en el texto del bloque que la aloja, así el enlace no llega pelado y la
página gana las palabras con las que el brasileño busca eso (*voo panorâmico*,
*observação de pássaros*). **El 11e**: `/que-comer-patagonia/` pasó de **cero
enlaces a la revista a ocho**, en 6 de sus 34 fichas, con el molde `Para leer:`
que ya usa el calendario de fauna.

**El hallazgo de la corrida, y es el de siempre dado vuelta: un hueco de
enlazado que en realidad era un duplicado.** La cuarta ficha que el 11f pedía
enlazar, `turismo-ancestral-sierra-colorada-y-lago-rosario`, **no se enlazó**:
al leerle el texto resultó ser el calco de
`turismo-ancestral-sierra-colorada-lago-rosario`, que ya estaba enlazada **en
esa misma página**, en el bloque `cultura-ceu`. Es el mismo paseo del mismo
operador —la Ruka Küwu de Daniela, el guiso de maíz, los descendientes
mapuche-tehuelches— cargado por dos agencias: 1.665 y 1.737 caracteres que
cuentan lo mismo con otras palabras. O sea que el barrido del 19/12, armado por
cruce de slugs, contaba como "falta enlazar" algo que es del pendiente 4.
**La regla que queda escrita: antes de tapar un hueco de enlazado, leer el texto
de lo que se va a enlazar**, porque enlazar las dos caras de un duplicado desde
la misma página es reforzar justo la competencia interna que esa página evita
por regla desde el 10/11.

**Lo nuevo que encontré, y es lo que más vale de la corrida: el pendiente 11g.**
Midiendo el `dist` entero me pregunté si el hueco del 11f existía también en
español, y existe y es más grande: **36 de las 132 fichas en español no reciben
enlace desde ninguna página que no sea otra ficha**. No son huérfanas —les
llega el listado y el bloque de hermanas— pero no reciben nada de las páginas
con texto largo y visitas, que es exactamente lo que el 3c arregló para las
otras 96. La mitad no se toca (variantes de ruta galesa, calcos, Caviahue, el
duplicado de carga a borrar), pero **once se enlazan hoy desde páginas que ya
existen**: cuatro de Ushuaia de All patagonia desde `/que-hacer-en-ushuaia/`
—el Beagle en yate, el Beagle con lobos, el Parque Nacional con tren y el
trekking a la Esmeralda, las tres cosas que el texto de esa página ya nombra— y
siete de la cordillera desde `/esquel-trevelin` y `/guias-de-viaje/esquel-trevelin/`,
entre ellas `expedicion-menendez-glaxiar`, que **está enlazada desde la página
portuguesa de Esquel y desde ninguna española**: el desbalance al revés del
habitual, y encima sobre el alerzal milenar, que es la visita más buscada del
destino. Es el molde del 3c y del 11c, las páginas ya existen, y es una corrida.

**Qué mido como resultado esperado.** En portugués, las tres consultas que las
fichas nuevas ahora reciben con enlace y con contexto: "voo panorâmico
Trevelin", "sobrevoo Patagônia", "cavalgada Esquel criança" y "observação de
pássaros Los Alerces". En español, la gastronómica no va a moverse en su propia
consulta —no se le tocó el `h1`, ni el `<title>`, ni la description— y no es lo
que busco: lo que espero es que **las siete guías que ahora enlaza suban**, y en
particular las dos que pasaron de un enlace a dos, la pesca con mosca del río
Senguer y el Parque Nacional Lago Puelo, que son de las 16 notas que reciben un
único enlace en todo el sitio.

**Qué quedó pendiente.** Los pendientes **11f y 11e quedan cerrados**: de las 9
fichas pt que siguen sin enlace, cuatro son alquiler de equipo y combos de nieve
(valor bajo, dejadas afuera a propósito) y cuatro cuelgan de la decisión de
catálogo; y en la gastronómica no hay un noveno gancho honesto —los 34 bloques
son platos y productos, las 59 guías son lugares, y el té galés y el cordero no
tienen nota que los cuente—. **Lo de más arriba de la cola que se puede hacer
desde el código es ahora el 11g**, con las once fichas españolas ya listadas y
agrupadas por la página que las recibiría. Detrás sigue el **5b**, que es
arreglo de admin y no de código (los cuatro párrafos y las FAQ que le faltan a
la guía de Puerto Pirámides de la revista, con el material ya escrito en la
página portuguesa hermana). IndexNow avisó por las dos URLs: **Yandex 200/202,
Bing 403 por trigésima tercera vez** (pendiente 11, esperando el token XML de
Marcelo). Arriba de todo siguen las decisiones que no son mías: el duplicado del
catálogo —18 grupos y 43 fichas, que esta corrida volvió a tropezar de frente—,
**el texto que les falta a las tres fichas de Caviahue–Copahue**, los tres
solapamientos de All patagonia del 28/11, las dos cosas chicas del 03/12, las
dos erratas de la guía del dragón del 12/12, el HTML de Word del 23/12 y el
**Browser Cache TTL de Cloudflare**.

### 28/12/2026 — Se cierra el 11g, y el hallazgo es una página que le decía al lector que no vendíamos lo que sí vendemos

**Qué hice.** El pendiente de más arriba que se podía tocar desde el código: el
espejo en español del hueco de enlazado. **`/esquel-trevelin` enlazaba cero
fichas** —las seis tarjetas de "Las experiencias imperdibles" y el CTA final
van todas a `/patagonia-experiencias` con filtro, que para Google es una sola
URL— y ahora enlaza **siete**, con un bloque indexable agrupado en las tres
zonas de la propia página y con media frase de contexto por enlace, sacada del
texto que cargó el prestador. Sumado, nunca reemplazado: el camino a la venta
no cambió en nada. Y **`/que-hacer-en-ushuaia/` enlaza dos navegaciones del
canal Beagle**, que eran la parte de más valor de las once que listaba el 11g.

**El hallazgo, y no estaba en ningún pendiente: la página de Ushuaia mentía, y
lo hacía en los dos idiomas.** El bloque del Beagle y su FAQ decían "no es un
paseo que vendamos: se contrata en el propio puerto o en las agencias de la
avenida Maipú". Era cierto el 13/11 —el comentario del archivo lo dejaba
anotado, las dos fichas estaban inactivas en Firestore— y dejó de serlo cuando
All patagonia publicó **tres navegaciones activas**. O sea que durante un mes
la guía de destino del único producto más buscado de Ushuaia derivaba al lector
a comprarlo en la competencia. **En portugués era peor**, porque la página pt
decía lo mismo y "passeio de barco canal Beagle Ushuaia" es de las consultas
más grandes que hace el brasileño en toda la Patagonia argentina. Se arreglaron
las dos páginas y, para que la portuguesa tuviera a dónde enlazar, **se
tradujeron a mano las dos navegaciones** (Lobos de 2 h 30 e en Yate de 4 h) con
cuerpo completo, meta de 147 caracteres, alt y tres FAQ cada una. El sitemap
pasó a 331 URLs y el `hreflang` quedó recíproco, verificado contra producción.
**La lección para las corridas que vienen:** cuando una página declara que algo
no está en el catálogo, esa declaración tiene fecha de vencimiento y nadie la
revisa. El pendiente 13 chequea fichas nuevas sin description; habría que
chequear también si alguna de esas fichas nuevas desmiente lo que una
informativa ya publicada afirma.

**Lo que NO enlacé, que es la mitad del trabajo.**
`parque-nacional-tierra-del-fuego-con-tren` comparte palabra por palabra el
primer párrafo con `parque-nacional-tierra-del-fuego-all-patagonia`, del mismo
prestador y ya enlazada en esa misma página, que además ofrece cuatro puertas
al mismo parque; y `trekking-laguna-esmeralda-all-patagonia` habría sido el
tercer enlace a la misma laguna desde la misma página. Es la regla del 27/12.
En el camino aparecieron **dos pares duplicados nuevos que el método de los 200
caracteres no ve** y que quedaron anotados en el pendiente 2:
`caminata-con-raquetas` contra
`senderismo-con-raquetas-de-nieve-por-la-curva-de-los-guanacos` —mismo
prestador, misma excursión, arranques distintos: la corta conviene despublicarla
en el admin— y `navegacion-canal-beagle-lobos` contra
`navegacion-canal-beagle-pinguinera`, que son dos productos reales con el mismo
texto en los primeros tres párrafos. Por eso la pinguinera **no** se tradujo al
portugués: habría sido fabricar el duplicado en el otro idioma.

**Qué mido como resultado esperado.** En español: que `/esquel-trevelin` empiece
a repartir hacia las siete fichas, y en particular hacia
`expedicion-menendez-glaxiar`, que hasta hoy estaba enlazada desde la página
**portuguesa** de Esquel y desde ninguna española, siendo el alerzal milenario
la visita más buscada del destino. En portugués, las consultas de las dos
páginas nuevas: "passeio de barco canal Beagle", "navegação canal Beagle
Ushuaia", "Faro Les Éclaireurs" y "Isla Bridges". Y en las dos lenguas, que la
página de Ushuaia deje de perder el clic del Beagle.

**Qué quedó pendiente.** El **11g queda cerrado**: de las once accionables se
enlazaron nueve y las otras dos son caras de un duplicado. Lo que queda abierto
del mismo problema es el **11h, nuevo**: `/guias-de-viaje/esquel-trevelin/`, la
guía de revista de 101 KB del micrositio de la cordillera, tampoco enlaza ni una
ficha —sus dos únicos enlaces a la oferta son anclas `#prestador/` de la app— y
es la página con más texto y más datos estructurados del destino. Media corrida,
con el bloque de hoy como molde. Detrás sigue el **5b**, que es arreglo de admin.
IndexNow avisó por las trece URLs tocadas: **Yandex 200/202, Bing 403 por
trigésima cuarta vez** (pendiente 11, esperando el token XML de Marcelo). Arriba
de todo siguen las decisiones que no son mías: el duplicado del catálogo —que
hoy sumó dos pares más—, **el texto que les falta a las tres fichas de
Caviahue–Copahue**, los tres solapamientos de All patagonia del 28/11, las dos
cosas chicas del 03/12, las dos erratas de la guía del dragón del 12/12, el HTML
de Word del 23/12 y el **Browser Cache TTL de Cloudflare**.

### 29/12/2026 — La guía más grande de la cordillera deja de ser un pozo, y el alerzal aparece cargado tres veces

**Qué hice.** El pendiente de más arriba que se podía tocar desde el código era
el **11h**, abierto ayer: `/guias-de-viaje/esquel-trevelin/`, la guía de revista
del micrositio de la cordillera, **no enlazaba ni una sola ficha**. Ahora enlaza
doce, en un bloque "Para reservar" agrupado en los cuatro ejes que la propia
guía desarrolla, con una o dos frases de contexto por enlace sacadas del texto
del prestador. Sumado, nunca reemplazado, y sin CSS nuevo: el bloque reutiliza
las clases de la sección de notas de abajo. Con esto **el problema del 3c queda
cerrado en todo `public/`**: chequeé las otras dos guías de micrositio y las dos
ya enlazaban bien —Península Valdés 11 fichas, valle del Chubut 6—, así que la
de la cordillera era la única con el hueco. En Valdés, además, los trece
`#tour/<slug>` que van a la app apuntan a fichas que **esa misma página ya
enlaza bien** por otro lado, así que ahí no hay nada que arreglar.

**El hallazgo: el alerzal milenario está cargado tres veces, y es la consulta
más grande del destino.** Siguiendo la regla del 27/12 —leer el texto antes de
enlazarlo— apareció que `bosque-de-alerces-milenarios-glaxiar` (LIMITS, 5 h) y
`safari-lacustre-bosque-de-alerces-milenarios-glaxiar` (MerakiSur, 5 h) publican
**el mismo texto palabra por palabra**, y que `safari-lacustre-al-alerce-milenario-cleona`
es la tercera carga del mismo paseo. La misma embarcación, el mismo circuito,
tres páginas idénticas y tres precios. Por eso el bloque enlaza
`expedicion-menendez-glaxiar`, que tiene texto propio y combina el alerzal con
el glaciar. Apareció también un par nuevo que el barrido de los 200 caracteres
no ve, igual que el de raquetas de ayer: `cabalgatas-en-esquel` y
`cabalgatas-familiares` comparten el párrafo entero de Chacra Los Álamos y
cuestan lo mismo. Los dos grupos quedaron anotados en el pendiente 2.

**Qué mido como resultado esperado.** Que la guía empiece a repartir autoridad
hacia las doce fichas, y en particular hacia las tres que hasta hoy sólo tenían
una nota editorial y ningún camino a la compra desde esta página: `lago-bagillt`
("lago Baguilt Trevelin excursión"), `piedra-parada` ("Piedra Parada cañadón de
la Buitrera excursión") y `turismo-ancestral-sierra-colorada-lago-rosario`
("turismo ancestral mapuche Trevelin"). Y que el `trekking-glaciar-torrecillas-glaxiar`,
que la guía nombra tres veces en su texto y no enlazaba, empiece a aparecer en
"trekking glaciar Torrecillas".

**Qué quedó pendiente.** El **11h queda cerrado y con él la familia completa de
pendientes de enlazado interno del repo (3c, 11c, 11e, 11f, 11g, 11h)**: no
queda ninguna página informativa ni guía de micrositio que no enlace oferta.
Lo que sigue abierto del tema es el **5b**, que es arreglo de admin. Arriba de
todo siguen las decisiones que no son mías: el duplicado del catálogo —que hoy
sumó dos grupos más, uno de ellos de tres caras—, **el texto que les falta a
las tres fichas de Caviahue–Copahue**, la raqueta corta de MerakiSur que
conviene despublicar, los tres solapamientos de All patagonia del 28/11, las
dos cosas chicas del 03/12, las dos erratas de la guía del dragón del 12/12, el
HTML de Word del 23/12 y el **Browser Cache TTL de Cloudflare**. IndexNow avisó
por la URL tocada: **Yandex 200, Bing 403 por trigésima quinta vez** (pendiente
11, esperando el token XML de Marcelo).

### 30/12/2026 — El celular dejó de tener que arrastrarse de costado, y tres títulos que Google cortaba

**Qué hice.** El mantenimiento de cada corrida dio limpio —132 de 132 fichas con
meta description escrita, ninguna ficha nueva del admin, nada que reabra el
pendiente 9—, así que el de más arriba que se podía tocar desde el código era el
**10b(e)**: el desborde horizontal anotado el 14/12 y nunca atacado. **Eran tres
páginas y no dos**, y el barrido de las 42 URLs del sitemap que no son fichas ni
notas confirmó que no hay ninguna otra. Las causas, las dos de la plantilla que
comparten: el botón `Ver excursiones` de la cabecera terminaba en el píxel 420 de
una pantalla de 390 —y encima partido en dos renglones— y la tabla de temporadas
es más ancha que un teléfono de 360. **La marca ahora se apila en dos líneas en
vez de achicarse**, con lo que el logo baja de 275 a 162 px y el botón entra
entero; la tabla baja cuerpo y padding sólo abajo de 520 px. Desborde 0 a nueve
anchos distintos y ni un píxel de cambio arriba de 520.

**Lo que hace que esto no vuelva a pasar, que es la mitad del trabajo.** Esto
estuvo quince días anotado sin que ningún barrido lo levantara, y el motivo es
que `barrido-render.mjs` renderiza a 1.280 px, donde **ninguna** página del sitio
desborda. Ahora tiene `--movil`: renderiza a 390 px, informa cuántos píxeles se
sale la página y nombra los primeros cuatro elementos que la sacan. Con eso el
chequeo entra en la rutina y no depende de que alguien se acuerde.

**El hallazgo, del mismo barrido: a las 30 páginas sueltas de `public/` no les
mira el título nadie.** El mantenimiento controla el largo del `<title>` y la
description de las 59 guías de la revista y de las 132 fichas, pero lo que se
escribió a mano el día que nació una landing se queda así para siempre. Medidas
las 30, tres estaban fuera de rango y son justo las tres de destino:
`/valle-del-chubut` con un título de **93 caracteres** —se cortaba antes de
nombrar Trelew, Gaiman y Dolavon, que es lo que la gente busca— y una
description de **275**, casi el doble de lo que Google muestra; `/puerto-madryn`
74 y 198; `/esquel-trevelin` 69 y 196. Las tres quedaron adentro del rango con el
destino al principio. Y apareció un error de tipeo repetido siete veces:
**"Ruta de los Galeces"** por "Galeses", una de ellas adentro de una pregunta del
`FAQPage`. Es una palabra que no existe —cero resultados en Google—, así que
corregirla no pierde ninguna consulta y gana las de "ruta de los galeses".

**Qué mido como resultado esperado.** En móvil, que las tres landings dejen de
dar señal de mobile-friendly roto, que es donde cae la mayoría del tráfico de
destino. En el buscador, que el fragmento de `/valle-del-chubut` empiece a
mostrar los tres pueblos que ahora entran en el título —"qué hacer en Gaiman",
"Trelew turismo", "Dolavon molino"—, que hasta hoy Google cortaba antes de
llegar, y que las tres descriptions se vean enteras en vez de terminar en
puntos suspensivos.

**Qué quedó pendiente.** El **10c, nuevo**: sumarle al barrido de mantenimiento
el control de título y description de los HTML de `public/`, que son veinte
líneas y cierran el agujero —quedan `/cuotas` con 198, la home con 173 y
`/registro-agencias` con 179, los tres de valor bajo—. Y en "Para Marcelo", el
`<h1>` de `/valle-del-chubut`, que dice **`CORREDOR Ruta 7`**: es la única
landing cuyo encabezado no nombra el destino y "corredor ruta 7" no lo busca
nadie, pero cambiarlo se ve en la página y no es mío. Arriba de todo siguen las
decisiones que no son mías: el duplicado del catálogo con sus 20 grupos, el
texto que les falta a las tres fichas de Caviahue–Copahue, la raqueta corta de
MerakiSur que conviene despublicar, los tres solapamientos de All patagonia del
28/11, las dos erratas de la guía del dragón del 12/12, el HTML de Word del
23/12 y el **Browser Cache TTL de Cloudflare**. IndexNow avisó por las URLs
tocadas: **Yandex 200, Bing 403 por trigésima sexta vez** (pendiente 11,
esperando el token XML de Marcelo).

### 31/12/2026 — Ocho guías que Google cortaba antes de nombrar lo que se busca, y el chequeo que faltaba

**Qué hice.** El mantenimiento de cada corrida dio limpio —132 de 132 fichas con
meta description, 59 de 59 guías de la revista con title y description escritos,
ninguna ficha nueva del admin, ningún `slugPt` duplicado, cero URLs que cambien
de dueño en el próximo deploy—, así que el de más arriba que se podía tocar
desde el código era el **10c**, abierto ayer: **el `<title>` y la meta
description de las páginas de `public/` no los controlaba nadie**.

**Lo primero fue medirlas, y ahí apareció que el problema era más grande de lo
que decía el pendiente.** El barrido de ayer midió los 30 `.html` sueltos de
`public/` y dejó anotadas tres de valor bajo; **lo que no miró son las carpetas
con `index.html`, que son las ocho guías de micrositio**, y las ocho tenían la
description entre **189 y 201 caracteres**. Google corta cerca de 160, así que
las ocho se publicaban con puntos suspensivos, y en varias el corte se comía
justo el término de búsqueda: en Rawson se perdía "el puerto de la Flota
Amarilla", en Trelew "las casas de té de Gaiman", en Esquel "los tulipanes de
Trevelin". **Son las páginas con más autoridad del sitio**, así que su fragmento
en el buscador es el que más clics decide. Las diez quedaron dentro de 125–160
sin perder ningún término: las ocho guías, la home (169 → 157, que repetía el
texto largo en `og:description` y `twitter:description`) y `/cuotas`
(190 → 146). Verificadas una por una contra producción después del deploy.

**La otra mitad del trabajo, que es lo que cierra el agujero.** El barrido de
mantenimiento controla desde hoy el título y la description **de las 25 páginas
de `public/` que están en el sitemap**, con el mismo rango que ya se le exige a
`meta-guias.json`. **La lista no se copia: se lee de la lista blanca de
`astro.config.mjs`**, que es la única fuente de qué se indexa; así una landing
nueva entra al chequeo el mismo día que entra al sitemap, y no hay dos listas
que se puedan desfasar. Las de zona prohibida se informan marcadas y no se
tocan. Este chequeo es el que, de haber existido, habría levantado las ocho
guías el día que se escribieron.

**El hallazgo que no es mío: dos landings venden una promoción vencida hace
cinco meses.** `/preregistro` muestra el cartel **"Sin cargo — hasta el 15 de
julio de 2026"** arriba del formulario y lo repite al pie; `/preregistrotdf`
dice lo mismo con el 31 de julio. Las dos están en el sitemap y las dos captan
prestadores, o sea oferta nueva para el catálogo. No las toqué: la fecha es
decisión comercial y el bloque `BENEFICIO` de esas páginas lleva
`mesesBonificados: 6`, que es nivel de bonificación y cae en la fórmula de
venta. Quedó en "Para Marcelo" con las tres salidas posibles.

**Qué mido como resultado esperado.** Que los fragmentos de las ocho guías de
micrositio dejen de terminar en puntos suspensivos y muestren enteros los
nombres propios con los que se busca —"casas de té Gaiman", "Flota Amarilla
Rawson", "norias Dolavon", "tulipanes Trevelin"—, lo que debería levantar el
CTR de las páginas que más autoridad tienen; y que la home y `/cuotas` dejen de
cortarse. No espero movimiento de posición por esto: la description no es factor
de ranking, es factor de clic.

**Qué quedó pendiente.** El 10c queda cerrado. Del título y la description de
`public/` queda **una sola página fuera de rango y es de valor bajo**:
`/preregistro` con 113 caracteres, que se reescribe junto con la fecha cuando
Marcelo la decida. Arriba de todo siguen las decisiones que no son mías: el
duplicado del catálogo con sus 20 grupos, el texto que les falta a las tres
fichas de Caviahue–Copahue, la raqueta corta de MerakiSur que conviene
despublicar, los tres solapamientos de All patagonia del 28/11, el `<h1>`
`CORREDOR Ruta 7` del valle, **la promoción vencida de las dos páginas de
preregistro**, las dos erratas de la guía del dragón del 12/12, el HTML de Word
del 23/12 y el **Browser Cache TTL de Cloudflare**. IndexNow avisó por las diez
URLs tocadas: **Yandex 200 OK, Bing 403 por trigésima séptima vez** (pendiente
11, esperando el token XML de Marcelo).

### 01/01/2027 — El sitemap decía que las 331 páginas cambian todas las noches

**Qué hice.** El mantenimiento de cada corrida dio limpio —132 de 132 fichas
con meta description, 59 de 59 guías con title y description escritos, ninguna
ficha nueva del admin, ningún `slugPt` duplicado, cero URLs que cambien de
dueño en el próximo deploy, las 25 páginas de `public/` en rango salvo
`/preregistro`— y el barrido de enlaces internos sobre las 356 páginas del
build dio **cero enlaces rotos** (los dos que marca son plantillas de
JavaScript y un placeholder de documentación, no enlaces). Con la cola de
pendientes de código agotada, fui a medir el sitemap contra producción y ahí
apareció lo de hoy: **las 331 URLs declaraban el mismo `lastmod`, la hora del
build, y esa hora se renovaba en cada deploy**. Google toma el `lastmod` sólo
si le resulta creíble; un archivo donde todo cambia todas las noches lo hace
ignorar el campo, así que el sitio no tenía forma de decirle al buscador qué
página mirar primero —con 147 páginas sin indexar, que es el pendiente 1—.
Ahora cada URL lleva su fecha real: **331 de 331 con fecha propia, 209 valores
distintos en 59 días**, verificado en producción.

**Lo que no se ve en el build local y por eso hay que medir producción.** El
primer deploy arregló 288 de 331 y dejó 43 con la fecha del build: el build de
Cloudflare Pages **clona con profundidad 1**. En un clone shallow el commit de
HEAD no tiene padre, así que `git log --name-only` informa todos los archivos
del árbol como si ese commit los hubiera creado, y git —en vez de fallar, que
sería mejor— le pone a las 43 páginas escritas a mano la fecha del último
commit, o sea la de la corrida de esa noche. Se descubrió porque el `lastmod`
de las 43 coincidía al segundo con la fecha de mi propio commit. La fecha de
esas páginas vive ahora en `src/data/fechas-repo.json`, generado acá con el git
de verdad y commiteado, y **le gana a git** en el build. Tres deploys para
cerrarlo, los tres medidos contra producción.

**Qué mido como resultado esperado.** Que Google empiece a usar el `lastmod` en
vez de descartarlo, y con eso dos cosas: que las páginas que no cambian dejen
de consumir presupuesto de rastreo —las 43 del repo y las fichas que nadie tocó
desde agosto— y que las que sí cambian se relean antes. Es la palanca más
directa que hay sobre el pendiente 1 sin tener Search Console conectado. No
espero movimiento de posición: esto es rastreo, no ranking. El dato a mirar en
Search Console, si alguna vez se conecta, es la fecha de último rastreo de una
ficha vieja contra la de una recién editada.

**Qué quedó pendiente.** Nada abierto de esto, pero sí una regla nueva para las
corridas que vienen: **cuando una corrida toca el HTML de una página de
`public/` o un `.astro` de `src/pages/`, tiene que correr
`node scripts/fechas-repo.mjs` antes de commitear**; el barrido de
mantenimiento avisa cuál quedó atrasada si alguien se olvida. Quedó anotado
como pendiente 16 un detalle chico que vi de paso: `sitemap-imagens.xml` está
declarado en `robots.txt` pero no en `sitemap-index.xml`. No lo toqué porque
Google descubre los sitemaps de `robots.txt` igual y el archivo sirve 200 con
sus 631 imágenes, así que el arreglo no compra nada medible.
**Arriba de todo siguen las decisiones que no son mías**: el duplicado del
catálogo con sus 20 grupos, el texto que les falta a las tres fichas de
Caviahue–Copahue, la raqueta corta de MerakiSur que conviene despublicar, los
tres solapamientos de All patagonia del 28/11, el `<h1>` `CORREDOR Ruta 7` del
valle, la promoción vencida de las dos páginas de preregistro, las dos erratas
de la guía del dragón del 12/12, el HTML de Word del 23/12 y el **Browser Cache
TTL de Cloudflare**. **IndexNow no se usó a propósito esta vez**: ninguna URL
cambió de contenido —cambió el `lastmod` del sitemap—, y avisar por 331 URLs
que no se tocaron es justo la clase de señal que hace que un buscador deje de
confiar en el aviso. Bing sigue en 403 desde el 08/11 (pendiente 11, esperando
el token XML de Marcelo).

### 02/01/2027 — Cuatro URLs indexadas estaban a un deploy de quedar en 404

**Qué hice.** El barrido de mantenimiento, que es lo primero de cada corrida,
esta vez no dio limpio: marcó **cuatro URLs de ficha que sirven 200 hoy y que
el próximo build ya no generaba**, más dos fichas sin meta description. Las
seis eran el mismo hecho visto de dos lados, y el hecho pasó **esta misma
madrugada**: el admin estuvo trabajando a las 00:21 y 00:23 UTC. Todo lo demás
del barrido dio bien —132 de 132 fichas con description, 59 de 59 guías con
title y description, ningún `slugPt` duplicado, el `lastmod` del sitemap sano
con 209 valores distintos, `fechas-repo.json` al día, las 25 páginas de
`public/` en rango salvo `/preregistro`—.

**Las dos primeras son un cambio de título, no una ficha nueva.** El admin le
agregó el año de la temporada nueva al título de las dos excursiones a los
campos de tulipanes de Trevelin: "TREVELIN FULL DAY CON CAMPO DE TULIPANES
**2027**" y la Ruta Galesa equivalente de LIMITS ADVENTURE. El slug de una
ficha sale de su título, así que con ese cambio **las dos URLs indexadas
dejaban de existir** y el mismo contenido reaparecía en direcciones nuevas
terminadas en `-2027`: sin historia en Google, sin los enlaces internos que
las apuntan y **sin su meta description**, que está escrita a mano y quedaba
colgada de la clave vieja (por eso el barrido veía "dos fichas sin
description": eran las mismas dos, con otro nombre). Los documentos de
Firestore son los de siempre, creados en junio y agosto de 2026, con el mismo
texto y el mismo paseo. Se ancló la URL en **`src/data/slugs-manuales.js`**,
una tabla `tourId` → slug que se aplica dentro de `conSlugsUnicos` antes de
agrupar. **Verificado en producción después del deploy:** la ficha sirve 200
en su URL de siempre y su `<title>` dice "Trevelin Full Day con campo de
tulipanes **2027**" —el año se ve en la página, que es además la palabra con
la que se busca una excursión de temporada—, y las dos direcciones `-2027`
dan 404 porque nunca llegaron a existir.

**Las otras dos las despublicó el prestador, y ahí el arreglo es otro.**
`navegacion-rio-grande-full-day` (MerakiSur, Aldea Escolar) y
`observacion-de-aves-full-day` (LIMITS ADVENTURE, Parque Nacional Los Alerces)
figuran con `activo: false`. No hay nada que anclar: se escribieron **cuatro
301** en `public/_redirects`, porque **cada ficha que se cae se lleva también
su URL de `/pt-br/`**, que es el detalle que se pasa por alto y que acá valía
dos direcciones más. Las cuatro aterrizan en la página del destino
—`/esquel-trevelin` y `/pt-br/o-que-fazer-em-esquel-e-trevelin/`— porque el
catálogo no tiene ninguna otra navegación del río Grande ni ninguna otra
salida de observación de aves. Verificado: las cuatro devuelven 301 al destino
correcto, en un solo salto y con 200 al final.

**Qué mido como resultado esperado.** Cero. Ése es el punto: el valor de esta
corrida es el daño que no ocurrió. Si el deploy de esta noche hubiera salido
sin esto, el sitio habría perdido de golpe **seis URLs indexadas** —cuatro en
español y dos en portugués— y habría publicado dos direcciones nuevas
compitiendo desde cero por "tulipanes Trevelin", que es una consulta de
temporada corta y de las pocas con volumen real que tiene el corredor. Lo que
sí se puede mirar en unas semanas es que las dos fichas de tulipanes conserven
su posición con el título nuevo, y que las cuatro redirigidas desaparezcan de
Google sin dejar 404 en el informe de cobertura.

**Qué quedó pendiente.** Nada abierto de esto, pero sí **una lección que el
barrido ya aprendió y que conviene que quede escrita**: hasta hoy el chequeo
de URLs que desaparecen asumía una sola causa —dos prestadores peleándose la
misma URL— y ahora sabe que hay tres situaciones distintas con tres arreglos
distintos: el choque entre fichas va a `slugs-fijos.js`, el título editado a
`slugs-manuales.js`, y la ficha despublicada a un 301 por duplicado en
`_redirects`. El bloque descuenta además lo que `_redirects` ya cubre, para no
repetir el mismo aviso todas las noches. **Arriba de todo siguen las
decisiones que no son mías**: el duplicado del catálogo con sus 20 grupos, el
texto que les falta a las tres fichas de Caviahue–Copahue, la raqueta corta de
MerakiSur, los tres solapamientos de All patagonia del 28/11, el `<h1>`
`CORREDOR Ruta 7` del valle, la promoción vencida de las dos páginas de
preregistro, las dos erratas de la guía del dragón, el HTML de Word del 23/12
y el **Browser Cache TTL de Cloudflare**. IndexNow avisó por las URLs de
tulipanes: **Yandex 202 Accepted, Bing 403 por trigésima octava vez**
(pendiente 11, esperando el token XML de Marcelo).
