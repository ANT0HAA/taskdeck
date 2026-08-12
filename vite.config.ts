/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// В проде приложение живёт на GitHub Pages по пути /taskdeck/.
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/taskdeck/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'icon.svg'],
      manifest: {
        name: 'TaskDeck — офлайн-канбан',
        short_name: 'TaskDeck',
        description:
          'Офлайн-first доска задач: работает без сети, ставится как приложение, данные хранятся локально.',
        lang: 'ru',
        theme_color: '#0f172a',
        background_color: '#0f172a',
        display: 'standalone',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,ico,woff2}'],
        cleanupOutdatedCaches: true,
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: false,
    // E2E-спеки Playwright лежат в e2e/ — их не должен подхватывать Vitest.
    exclude: ['e2e/**', '**/node_modules/**', '**/dist/**'],
  },
}))
