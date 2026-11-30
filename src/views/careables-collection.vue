<!--
  This component provides a view that lists sub pages of EDDIY, gathering thumbnails from different
  sources such as the PageImages extension, images used by articles and embedded videos.
-->
<script setup>
  import { computed } from 'vue'
  import { useQuery } from '@pinia/colada'
  import { askActionQuery } from '@/queries/semantic-mediawiki.js'
  import { removePageNamePrefix, sortResults } from '@/helpers/semantic-mediawiki.js'
  import { useCareablesThumbnails } from '@/composables/useCareablesThumbnails.js'

  //Query used for obtaining all page data
  const { state: EDDIYQueryState } = useQuery(
    () => askActionQuery(
      'https://www.appropedia.org/w/api.php',
      {
        conditions: '[[~EDDIY/*]] ' +           //Base page
                    '[[Page parent::EDDIY]]',   //Exclude child pages (translations and subobjects)
        printouts: ['Page description', 'Page keywords'],
        parameters: { limit: 10000 },
      }
    )
  )

  //Sort the results in the query by page name and remove their prefixes
  const EDDIYQueryData = computed(() => {
    return sortResults(removePageNamePrefix(EDDIYQueryState.value.data, 'EDDIY/'))
  })

  //Obtain the thumbnails of all pages in this view
  const careablesThumbnails = useCareablesThumbnails()

  //Gather all page data in a simplified format
  const pageData = computed(() => {
    return Object.fromEntries(
      Object.entries(EDDIYQueryData.value.results).map(
        ([title, properties]) => {
          const thumbnail = careablesThumbnails.get('EDDIY/' + title)
          return [
            title,
            {
              pageDescription: properties.printouts['Page description'][0],
              pageKeywords: properties.printouts['Page keywords'].join(', '),
              url: properties.fullurl,
              thumbnailUrl: thumbnail.url,
              thumbnailStatus: thumbnail.status,
              thumbnailError: thumbnail.error,
            }
          ]
        }
      )
    )
  })

  //UI configuration for the page hero element
  const pageHeroUIConfig = {
    container: 'bg-[#4d68c8] py-0 sm:py-0 lg:py-0',
    header: 'flex flex-col items-center',
    headline: 'w-100 sm:w-150 lg:w-150',
    title: 'text-white',
    description: 'text-white',
  }
</script>

<template>
  <UPageHero :ui="pageHeroUIConfig">
    <template #headline>
      <img src="@/assets/images/careables-collection/logo.svg">
    </template>
    <template #title>
      Design for care collection
    </template>
    <template #description>
      Careables is an open and inclusive approach to healthcare for citizens based on digital
      fabrication, distributed manufacturing and collaborative making.
    </template>
  </UPageHero>
  <UEmpty v-if="EDDIYQueryState.status === 'pending'" loading title="Loading" />
  <UEmpty v-else-if="EDDIYQueryState.status === 'error'" icon="i-lucide-circle-x"
    title="Error loading EDDIY pages" :description="EDDIYQueryState.error.toString()"
  />
  <UPageGrid v-else-if="EDDIYQueryState.status === 'success'" class="py-4"
    :ui="{ base: 'gap-4' }"
  >
    <UPageCard v-for="(pageProperties, pageName) in pageData" :key="pageName" reverse
      :title="pageName" :description="pageProperties.pageDescription" :to="pageProperties.url"
      target="_blank"
    >
      <img v-if="pageProperties.thumbnailStatus === 'success'" :src="pageProperties.thumbnailUrl">
      <UEmpty v-else-if="pageProperties.thumbnailStatus === 'pending'" loading />
      <UEmpty v-else-if="pageProperties.thumbnailStatus === 'error'" icon="i-lucide-circle-x"
        :description="pageProperties.thumbnailError.toString()"
      />
      <template #footer>
        Keywords:
        <i class="font-light">{{ pageProperties.pageKeywords }}</i>
      </template>
    </UPageCard>
  </UPageGrid>
</template>
