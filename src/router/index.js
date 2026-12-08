import { h } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      component: { render: () => h('div', 'Select an exploration topic') },
    },
    {
      path: '/fab-labs-sdg',
      name: 'Fab Labs by Sustainable Development Goals',
      component: () => import('@/views/fab-labs-sdg.vue'),
    },
    {
      path: '/tissues-explorer',
      name: 'Tissues Explorer',
      component: () => import('@/views/tissues-explorer.vue'),
    },
    {
      path: '/careables-collection',
      name: 'Careables Collection',
      component: () => import('@/views/careables-collection.vue'),
    },
    {
      path: '/global-field-ready',
      name: 'Global Field Ready Portfolio',
      component: () => import('@/views/global-field-ready.vue'),
    },
  ],
})

export default router
