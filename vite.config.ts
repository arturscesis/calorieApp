import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Kcal',
        short_name: 'Kcal',
        description: 'Personal calorie counter',
        display: 'standalone',
        start_url: '/',
        background_color: '#0b0f0d',
        theme_color: '#151b18',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        navigateFallbackDenylist: [/^\/api\//],
        globPatterns: ['**/*.{js,css,html,png,svg}'],
      },
    }),
  ],
  server: { host: true, proxy: { '/api': 'http://localhost:8788' } },
});
