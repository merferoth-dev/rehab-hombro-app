import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';
// https://vitejs.dev/config/
export default defineConfig({
    resolve: {
        alias: {
            // Keep this in sync with the "paths" entry in tsconfig.json
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['icons/*.svg', 'icons/*.png'],
            manifest: {
                name: 'Rehabilitación de Hombro',
                short_name: 'Rehab Hombro',
                description: 'Seguimiento diario de tu rehabilitación de hombro',
                theme_color: '#0F766E',
                background_color: '#F7F9F9',
                display: 'standalone',
                orientation: 'portrait-primary',
                start_url: '/',
                scope: '/',
                icons: [
                    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                    { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
                ]
            },
            workbox: {
                // Precache the app shell so the app works fully offline once installed
                globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
                runtimeCaching: [
                    {
                        urlPattern: function (_a) {
                            var request = _a.request;
                            return request.destination === 'audio';
                        },
                        handler: 'CacheFirst',
                        options: { cacheName: 'audio-cache' }
                    }
                ]
            },
            devOptions: {
                // Allow testing the service worker during `npm run dev`
                enabled: false
            }
        })
    ],
    server: {
        port: 5173
    }
});
