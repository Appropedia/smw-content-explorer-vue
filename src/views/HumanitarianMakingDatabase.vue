<!--
  This component provides a view that lists pages in the 'Global Field Ready Portfolio' category,
  allowing to filter pages by selectable semantic properties.
-->
<script setup>
  import { computed } from 'vue'
  import { useQuery } from '@pinia/colada'
  import { askActionQuery } from '@/queries/semantic-mediawiki.js'
  import {
    countPrintoutValues, removePageNamePrefix, sortResults
  } from '@/helpers/semantic-mediawiki.js'
  import { sortObject, mapObject } from '@/helpers/misc-helpers.js'
  import { useFilteredPages } from '@/composables/semantic-mediawiki.js'
  import { useRouterViewStore } from '@local-view-store'
  import WindowVirtualScrollArea from '@/components/WindowVirtualScrollArea.vue'

  //Define the semantic properties used as filters for this view and set a merging rule for each
  const filters = {
    'Project type': 'disjunction',
    'Project uses': 'disjunction',
    'Page keywords': 'disjunction',
  }

  //Get the names of the filters as a separate array
  const filterNames = Object.keys(filters)

  //The currently selected filter and the value of every filter are reflected in the router view
  //store, so they can be restored when switching back to this view
  const routerViewStore = useRouterViewStore()
  const selectedFilter = routerViewStore.useEntry('selected filter', filterNames[0])
  const filterValues = routerViewStore.useEntry('filter values', {})

  //Query used for obtaining all page data
  const { state: GFRQueryState } = useQuery(
    askActionQuery(
      'https://www.appropedia.org/w/api.php',
      {
        conditions: '[[Category:Global Field Ready Portfolio]] ' +
                    '[[!Global Field Ready Portfolio]] ' +
                    '[[Page language::en]]',
        printouts: [...filterNames, 'Page description', 'Project thumb', 'Project tools'],
      }
    )
  )

  //Sort the results in the query by page name and remove their prefixes
  const GFRQueryData = computed(() => {
    return sortResults(removePageNamePrefix(GFRQueryState.value.data,
                                            'Global Field Ready Portfolio/'))
  })

  //Populate the radio button group items with all values of the filterable properties that are
  //present in the page data
  const radioGroupItems = computed(() => mapObject(
    countPrintoutValues(GFRQueryState.value.data, filterNames),
    (valueCounts) => {
      //Sort the printout values of each filterable property by count and then by name
      valueCounts = sortObject(valueCounts)
      valueCounts = sortObject(valueCounts, (a, b) => b.value - a.value)

      return Object.entries(valueCounts).map(([k, v]) => ({
        value: k,
        label: `${k} (${v})`,
      }))
    }
  ))

  //Create a reactive list of filtered pages from the query data by applying the selected filter
  const filteredPages = computed(() => Object.entries(
    useFilteredPages(
      GFRQueryData,
      () => ({ [selectedFilter.value]: filterValues.value[selectedFilter.value] }),
      () => ({ [selectedFilter.value]: filters[selectedFilter.value] })
    ).value
  ))
</script>

<template>
  <div class="flex flex-col h-full">
    <UPageHeader title="Humanitarian Making Database" />
    <UEmpty v-if="GFRQueryState.status === 'pending'" loading title="Loading" class="grow"/>
    <UEmpty v-else-if="GFRQueryState.status === 'error'" icon="i-lucide-circle-x" class="grow"
      title="Error loading Global Field Ready Portfolio pages"
      :description="GFRQueryState.error.toString()"
    />
    <div v-else-if="GFRQueryState.status === 'success'" class="min-h-0 grow flex flex-row gap-4">
      <UScrollArea :ui="{ viewport: 'gap-4' }" class="flex-1 sticky top-0 max-h-screen">
        <div class="flex flex-col">
          Filter by
          <USelect :items="filterNames" v-model="selectedFilter" />
        </div>
        {{ selectedFilter }}:
        <URadioGroup :items="radioGroupItems[selectedFilter]" variant="card"
          v-model="filterValues[selectedFilter]"
        />
      </UScrollArea>
      <div v-if="filteredPages.length === 0" class="flex-2">
        Select a {{ selectedFilter.toLowerCase().replace(/s$/, '') }}
      </div>
      <WindowVirtualScrollArea v-else class="flex-2" :items="filteredPages"
        v-slot="{ item: [pageName, pageProperties] }"
        :virtualize="{ gap: 6, estimateSize: 200, getItemKey: (index) => filteredPages[index][0] }"
      >
        <UPageCard :title="pageName" :description="pageProperties.printouts['Page description'][0]"
          orientation="horizontal" reverse :to="pageProperties.fullurl" target="_blank"
          :ui="{ container: 'lg:grid-cols-[1fr_5fr]' }"
        >
          <template #default>
            <img v-if="pageProperties.printouts['Project thumb'].length > 0"
              :src="pageProperties.printouts['Project thumb'][0]" class="lg:max-w-full max-w-20"
            >
            <UEmpty v-else icon="i-lucide-image-off" variant="naked"
              class="lg:max-w-full max-w-20 max-h-10"
            />
          </template>
          <template #footer>
            <template v-for="propertyName of ['Project type', 'Project uses']" :key="propertyName">
              <div v-if="selectedFilter !== propertyName">
                {{ propertyName }}:
                <i class="font-light">{{ pageProperties.printouts[propertyName].join(', ') }}</i>
              </div>
            </template>
            <div>
              Project tools:
              <i class="font-light">{{ pageProperties.printouts['Project tools'].join(', ') }}</i>
            </div>
          </template>
        </UPageCard>
      </WindowVirtualScrollArea>
    </div>
  </div>
</template>
