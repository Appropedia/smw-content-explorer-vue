<!--
  This component provides a layout that allows navigating between multiple router views
-->
<script setup>
  import { ref } from 'vue'
  import { useRouter } from 'vue-router'
  import ViewLayout from '@/ViewLayout.vue'

  const sidebarOpen = ref(true)

  const navMenuItems = useRouter().getRoutes().filter(v => v.name).map((v) => ({
    label: v.name,
    to: { name: v.name },
  }))
</script>

<template>
  <UApp>
    <div class="flex min-h-dvh">
      <USidebar variant="floating" v-model:open="sidebarOpen" :close="{ color: 'primary' }"
        :style="{ '--sidebar-width': '24rem' }"
      >
        <template #title>
          Exploration Topics
        </template>
        <UNavigationMenu :items="navMenuItems" orientation="vertical" />
      </USidebar>
      <div class="flex-1">
        <ViewLayout :class="{ 'pl-0': sidebarOpen }">
          <template #top-left v-if="!sidebarOpen">
            <UButton icon="i-lucide-panel-left" variant="ghost" aria-label="Toggle sidebar"
              @click="sidebarOpen = !sidebarOpen"
            />
          </template>
          <RouterView />
        </ViewLayout>
      </div>
    </div>
  </UApp>
</template>
