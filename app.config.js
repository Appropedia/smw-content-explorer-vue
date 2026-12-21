import { fileURLToPath, URL } from 'node:url'

//All implemented routes are listed here
const availableRoutes = [
  {
    id: 'fab-labs-sdg',
    name: 'Fab Labs by Sustainable Development Goals',
    component: '@/views/FabLabsSDG.vue',
  },
  {
    id: 'tissues-explorer',
    name: 'Tissues Explorer',
    component: '@/views/TissuesExplorer.vue',
  },
  {
    id: 'careables-collection',
    name: 'Careables Collection',
    component: '@/views/CareablesCollection.vue',
  },
  {
    id: 'humanitarian-making-database',
    name: 'Humanitarian Making Database',
    component: '@/views/HumanitarianMakingDatabase.vue',
  },
]

//Generate vite configuration fragments from environment variables
function generateConfig() {
  const availableViews = availableRoutes.map(route => route.id)

  let enabledViews

  //Check whether the VIEWS environment variable has been defined
  if (Object.hasOwn(process.env, 'VIEWS')) {
    //Split the comma-separated strings
    enabledViews = process.env.VIEWS.split(',')

    //Make sure every string is a valid route ID
    for (const view of enabledViews) {
      if (!availableViews.includes(view)) {
        console.error(`Invalid view in VIEWS environment variable: "${view}"`)
        enabledViews = undefined
        break
      }
    }
  }

  //Enable all views by default
  if (enabledViews === undefined) {
    enabledViews = availableViews
  }

  //Set the enabled routes
  const enabledRoutes = availableRoutes.filter(route => enabledViews.includes(route.id))

  let router, additionalAliases, additionalPlugins

  if (enabledViews.length === 1) {
    //Only one view has been enabled
    console.log(`Rendering 1 view: ${enabledViews[0]}`)

    //Vue router is not needed
    router = false

    //Set the aliases so that a single view is rendered and a simplified store is used
    const viewComponent = enabledRoutes[0].component.replace('@', './src')
    additionalAliases = {
      '@layout-builder': fileURLToPath(new URL('./src/single-view-layout.js', import.meta.url)),
      '@view-component': fileURLToPath(new URL(viewComponent, import.meta.url)),
      '@local-view-store': fileURLToPath(new URL('./src/stores/single-view.js', import.meta.url)),
    }

    //No virtual modules required
    additionalPlugins = []
  }
  else {
    //More than one view has been enabled
    console.log(`Rendering ${enabledViews.length} views: ${enabledViews.join(', ')}`)

    //Vue router is needed for multiple views
    router = true

    //Set the aliases so that the navigation layout (for multiple views) is rendered and the full
    //store is used
    additionalAliases = {
      '@layout-builder': fileURLToPath(new URL('./src/navigation-layout.js', import.meta.url)),
      '@local-view-store': fileURLToPath(new URL('./src/stores/router-view.js', import.meta.url)),
    }

    //Create a virtual module that returns the enabled paths for the router
    additionalPlugins = [
      {
        name: 'virtual-app-routes',
        resolveId(id) {
          if (id === 'virtual:app-routes') {
            return '\0virtual:app-routes'
          }
        },
        load(id) {
          if (id === '\0virtual:app-routes') {
            const routeCode = enabledRoutes
              .map(route => `{
                path: '/${route.id}',
                name: '${route.name}',
                component: () => import('${route.component}'),
              }`)
              .join(',\n')

            return `export default [\n${routeCode}\n]`
          }
        }
      },
    ]
  }

  return { router, additionalAliases, additionalPlugins }
}

export const { router, additionalAliases, additionalPlugins } = generateConfig()
