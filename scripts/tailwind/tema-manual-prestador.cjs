/* Tema de public/manual-prestador.html. Era el objeto `tailwind.config` que la
   página traía escrito en el <head> junto al <script> del CDN; cuando el CDN se
   reemplazó por la hoja compilada, el tema se mudó acá para que
   scripts/compilar-tailwind.mjs lo siga encontrando. No cambió ni un valor.
   Ojo: acá los colores de marca son claves planas con guión
   ('brand-fuchsia'), no el objeto anidado `brand: {}` que usan las otras
   páginas; se deja como estaba porque el HTML escribe `text-brand-fuchsia`. */
module.exports = {
  theme: {
    extend: {
      colors: {
        'brand-fuchsia': '#E91E63',
        'brand-fuchsiaDark': '#C2185B',
        'brand-oxford': '#2c3e50',
        'brand-snow': '#FDFDFD',
        'brand-border': '#e5e7eb',
        'brand-grayLight': '#F8FAFC',
      },
      fontFamily: {
        'sans': ['Plus Jakarta Sans', 'sans-serif'],
        'title': ['Outfit', 'sans-serif'],
      }
    }
  }
};
