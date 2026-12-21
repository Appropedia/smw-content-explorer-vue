import { h } from 'vue'
import ViewLayout from '@/ViewLayout.vue'
import ViewComponent from '@view-component'
import { buildApp } from '@/app-builder.js'

export function buildArrangedApp() {
  return buildApp(h(ViewLayout, null, { default: () => h(ViewComponent) }))
}
