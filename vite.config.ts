import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

// GitHub Pages liefert das Projekt unter /geres/ aus. Der Basispfad gilt konsistent für
// Assets, Manifest, Service Worker und Router (Hash-Router: kein serverseitiges Umleiten nötig).
const base = process.env.GERES_BASE ?? '/geres/';

export default defineConfig({
  base,
  // Unterscheidbare Builds für den Update-Test (leer im Normalfall).
  define: {
    __BUILD_MARK__: JSON.stringify(process.env.GERES_BUILD_MARK ?? ''),
    // true nur im Einzeldatei-Vorschaubuild (npm run build:preview)
    __PREVIEW__: JSON.stringify(process.env.GERES_PREVIEW === '1'),
  },
  plugins: [
    react(),
    VitePWA({
      // Einzeldatei-Vorschau (scripts/build-preview.mjs): kein Service Worker
      disable: process.env.GERES_PREVIEW === '1',
      // 'prompt': Eine neue Version wird erst auf Klick aktiviert – laufende Eingaben bleiben unberührt.
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        id: base,
        name: 'geres – Spanisch für Deutschsprachige',
        short_name: 'geres',
        description: 'Spanisch lernen mit Lektionen, Texten, Grammatik und Vokabeltrainer.',
        lang: 'de',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#fbfaf6',
        theme_color: '#1f3a68',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        // Eine neue Version wartet (skipWaiting: false), bis die Nutzerin bestätigt. Danach übernimmt sie die Seite
        // (clientsClaim), damit workbox-window neu lädt. Vor der Bestätigung ändert sich nichts.
        skipWaiting: false,
        clientsClaim: true,
      },
    }),
  ],
  build: { target: 'es2022', sourcemap: false, chunkSizeWarningLimit: 700 },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/unit/**/*.test.ts'],
  },
});
