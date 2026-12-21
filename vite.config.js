import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import ui from '@nuxt/ui/vite'
import { router, additionalAliases, additionalPlugins } from './app.config.js'

export default defineConfig({
  base: '',
  plugins: [
    vue(),
    vueDevTools(),
    ui({
      components: {
        dirs: [],
      },
      ui: {
        colors: {
          primary: 'blue',
          neutral: 'zinc',
        },
        pageHeader: {
          slots: {
            root: 'border-none',
          },
        },
      },
      router,
    }),
    ...additionalPlugins,
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      ...additionalAliases,
    },
  },
})
