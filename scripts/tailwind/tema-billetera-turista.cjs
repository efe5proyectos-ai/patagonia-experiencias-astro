/* Tema de public/billetera-turista.html. Era el objeto `tailwind.config` que la
   página traía escrito en el <head> junto al <script> del CDN; cuando el CDN se
   reemplazó por la hoja compilada, el tema se mudó acá para que
   scripts/compilar-tailwind.mjs lo siga encontrando. No cambió ni un valor. */
module.exports = {
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'sans-serif'], title: ['Montserrat', 'sans-serif'] },
      colors: {
        brand: {
          fuchsia: '#E91E63',
          fuchsiaDark: '#C2185B',
          oxford: '#2c3e50',
          oxfordDark: '#1a2530',
          dark: '#1f2937',
          light: '#f8fafc',
          border: '#e2e8f0'
        }
      }
    }
  }
};
