import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves this as a project site under /ai-experiment/, so base,
// start_url, and scope below must all agree — a mismatch here is the classic
// silent PWA breakage (assets 404 or the service worker refuses to register).
// PR preview builds override this via VITE_BASE to their own subpath
// (e.g. /ai-experiment/pr-preview/pr-12/) so assets resolve correctly there too.
const base = process.env.VITE_BASE ?? '/ai-experiment/';

export default defineConfig({
  base,
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icon-192.png',
        'icon-512.png',
        'icon-maskable-512.png',
      ],
      manifest: {
        name: 'Tic-Tac-Toe',
        short_name: 'Tic-Tac-Toe',
        description: 'A two-player tic-tac-toe game that installs and plays offline.',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f4eefb',
        theme_color: '#f4eefb',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  test: {
    environment: 'node',
  },
});
