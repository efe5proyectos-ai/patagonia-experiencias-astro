/* Tema de public/guias.html. Era el objeto `tailwind.config` que la página
   traía escrito en el <head> junto al <script> del CDN; cuando el CDN se
   reemplazó por la hoja compilada, el tema se mudó acá para que
   scripts/compilar-tailwind.mjs lo siga encontrando. No cambió ni un valor. */
module.exports = {
  theme: {
    extend: {
      fontFamily: { display: ['Fraunces', 'serif'], sans: ['Montserrat', 'sans-serif'] },
      colors: { brand: { fuchsia: '#E91E63', fuchsiaDark: '#C2185B', oxford: '#16222e', ink: '#0c1318' } }
    }
  }
};
