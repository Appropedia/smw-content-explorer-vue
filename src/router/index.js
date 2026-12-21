import { h } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import appRoutes from 'virtual:app-routes'

export default createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      component: { render: () => h('div', { class: 'py-4' }, 'Select an exploration topic') },
    },
    ...appRoutes,
  ],
})
