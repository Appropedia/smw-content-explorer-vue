import NavigationLayout from '@/NavigationLayout.vue'
import router from '@/router'
import { buildApp } from '@/app-builder.js'

export function buildArrangedApp() {
  return buildApp(NavigationLayout, { router })
}
