/* Tema de public/prestadores.html. Era el objeto `tailwind.config` que la página
   traía escrito en el <head> junto al <script> del CDN; cuando el CDN se
   reemplazó por la hoja compilada, el tema se mudó acá para que
   scripts/compilar-tailwind.mjs lo siga encontrando. No cambió ni un valor. */
module.exports = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            oxford: '#2c3e50',
                            fuchsia: '#E91E63',
                            fuchsiaDark: '#C2185B',
                            snow: '#FDFDFD',
                            grayLight: '#F3F4F6',
                            border: '#E5E7EB'
                        }
                    }
                }
            }
        };
