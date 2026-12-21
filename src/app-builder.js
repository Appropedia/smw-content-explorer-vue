import '@/assets/css/main.css'
import { createApp } from 'vue'
import { createPinia }  from 'pinia'
import { PiniaColada } from '@pinia/colada'
import ui from '@nuxt/ui/vue-plugin'

export function buildApp(rootComponent, { router } = {}) {
  const app = createApp(rootComponent)
  const pinia = createPinia()

  if (router) {
    app.use(router)
  }
  app.use(pinia)
  app.use(PiniaColada, {
    queryOptions: {
      staleTime: 1 * 60 * 1000,   //Persist data for 1 minute by default
    },
  })
  app.use(ui)

  return app
}
