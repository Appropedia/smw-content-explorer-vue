<!--
  This component provides a reusable layout that can be used to embed view components in the default
  slot
-->
<script setup>
  import ColorModeButton from '@/components/ColorModeButton.vue'
</script>

<template>
  <div class="flex flex-col min-h-full max-w-(--ui-container) mx-auto px-4">
    <div class="h-(--ui-header-height) flex justify-between border-b border-default">
      <slot name="top-left"/>
      <ColorModeButton class="ml-auto" />
    </div>
    <div class="grow">
      <slot />
    </div>
    <UFooter>
      <template #right>
        Powered by
        <ULink to="https://www.appropedia.org" active external target="_blank">
          Appropedia
        </Ulink>
      </template>
    </UFooter>
  </div>
</template>
