/* Tema de public/ecosistema.html. Era el objeto `tailwind.config` que la página
   traía escrito en el <head> junto al <script> del CDN; cuando el CDN se
   reemplazó por la hoja compilada, el tema se mudó acá para que
   scripts/compilar-tailwind.mjs lo siga encontrando. No cambió ni un valor. */
module.exports = {
    theme: {
        extend: {
            fontFamily: {
                'sans': ['Geist', 'system-ui', 'sans-serif'],
                'mono': ['JetBrains Mono', 'monospace'],
            },
            colors: {
                'brand': {
                    'fuchsia': '#E91E63',
                    'fuchsiaDark': '#C2185B',
                    'oxford': '#0a0a0a',
                    'ink': '#171717',
                    'subtle': '#737373',
                    'mute': '#a3a3a3',
                    'line': '#e5e5e5',
                    'bg': '#fafafa',
                }
            }
        }
    }
};
