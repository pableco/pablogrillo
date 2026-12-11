// Cabeceras de seguridad para todas las respuestas.
//
// CSP: el pages router genera las páginas estáticas, y Turbopack mete en cada
// una un <script> en línea con la lista de chunks, que cambia en cada build.
// Sin nonces (obligarían a renderizar cada página en el servidor) ni hashes
// estables, hay que permitir 'unsafe-inline' en script-src, como recomienda
// la guía de CSP de Next para este caso. El resto sí queda cerrado: solo
// scripts del propio dominio, sin plugins, sin <base> ni formularios hacia
// fuera, y la página no se puede incrustar en otra web. styled-components
// inyecta <style>, de ahí 'unsafe-inline' en style-src. La fuente Avenir
// viene de fonts.cdnfonts.com (CSS y ficheros).
const isDev = process.env.NODE_ENV === 'development'

const csp = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline' https://fonts.cdnfonts.com",
    "font-src 'self' https://fonts.cdnfonts.com",
    "img-src 'self' data: blob:",
    `connect-src 'self'${isDev ? ' ws:' : ''}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ')

const securityHeaders = [
    { key: 'Content-Security-Policy', value: csp },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
    { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
    { key: 'X-Frame-Options', value: 'DENY' },
    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
]

module.exports = {
    async headers() {
        return [{ source: '/:path*', headers: securityHeaders }];
    },
    // Enrutado por idioma del pages router: `/` en inglés y `/es` en
    // español, cada una prerenderizada por separado. Sin detección
    // automática: un visitante con el navegador en español que entra por un
    // enlace a `/` debe ver lo que le compartieron, y el selector del header
    // le deja cambiar. El contenido traducido vive en src/content/.
    i18n: {
        locales: ['en', 'es'],
        defaultLocale: 'en',
        localeDetection: false,
    },
    compiler: {
        styledComponents: { ssr: true },
    },
    turbopack: {
        rules: {
            '*.svg': {
                loaders: ['@svgr/webpack'],
                as: '*.js',
            },
        },
    },
    // Keep webpack config as fallback for non-Turbopack builds
    webpack(config) {
        config.module.rules.push({
            test: /\.svg$/,
            use: ["@svgr/webpack"]
        });
        return config;
    }
};
