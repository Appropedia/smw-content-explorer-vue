<!--
  This component is a simplified alternative replacement for UScrollArea that provides virtual
  scrolling in a similar fashion, but with vertical scrolling only and with position tied to the
  main browser window. This is also intended to house several hundred DOM elements efficiently
  without any noticeable lag.
-->
<script setup>
  import { computed, useTemplateRef } from 'vue'
  import { useWindowVirtualizer } from '@tanstack/vue-virtual'

  const props = defineProps({
    items: {            //Array of data items to be rendered
      type: Array,
      required: true,
    },
    virtualize: {       //Window virtualizer options, see:
      type: Object,     //https://tanstack.com/virtual/latest/docs/api/virtualizer
      default: {},
    }
  })

  //Get a ref to the container div
  const container = useTemplateRef('container')

  //Set the virtualizer options while providing some default values
  const virtualizerOptions = computed(() => ({
    estimateSize: 100,
    gap: 0,
    ...props.virtualize,
  }))

  //Virtualizer instance
  const virtualizer = useWindowVirtualizer(
    computed(() => ({
      ...virtualizerOptions.value,
      count: props.items.length,
      estimateSize: () => virtualizerOptions.value.estimateSize,
      scrollMargin: container.value?.offsetTop ?? 0,
    }))
  )

  //Virtual item array; tracks indexes, keys, sizes and positions of all rendered elements
  const virtualItems = computed(() => virtualizer.value.getVirtualItems())

  //Total estimated size of the container
  const totalSize = computed(() => virtualizer.value.getTotalSize())
</script>

<template>
  <div ref="container" class="relative flex flex-col" :style="{ height: `${totalSize}px` }"
  >
    <div v-for="virtualItem in virtualItems" :key="virtualItem.key"
      :ref="virtualizer.measureElement" :data-index="virtualItem.index" class="absolute w-full"
      :style="{
        transform: `translateY(${virtualItem.start - virtualizer.options.scrollMargin}px)`
      }"
    >
      <slot :item="props.items[virtualItem.index]" :index="virtualItem.index"
        :virtual-item="virtualItem"
      />
    </div>
  </div>
</template>
