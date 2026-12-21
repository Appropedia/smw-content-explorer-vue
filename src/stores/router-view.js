import { ref, toRef } from 'vue'
import { useRoute } from 'vue-router'
import { defineStore } from 'pinia'

//This store implements the local view store interface and is used to retain data for router views
//in the event they become unmounted, so that they can be fully restored when mounted back.
export const useRouterViewStore = defineStore('router-view', () => {
  //This is used to access the current router path
  const route = useRoute()

  //This holds data for all router views
  const allViews = ref({})

  //Get a ref for a value associated to a key in the current view
  function useEntry(key, initialValue) {
    allViews.value[route.path] ??= {}   //Create an object for current view if it doesn't exist

    //Copy the initial value if the key hasn't been registered yet
    if (!Object.hasOwn(allViews.value[route.path], key)) {
      //Make the copy deep in case an object is given so as not to keep a mutable reference
      allViews.value[route.path][key] = structuredClone(initialValue)
    }

    return toRef(allViews.value[route.path], key)
  }

  //The reset method is implemented for testing only and intentionally wipes out all data instead of
  //just restoring initial values
  function $reset() {
    allViews.value = {}
  }

  return { allViews, useEntry, $reset }
})
