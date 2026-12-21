import { reactive, toRef } from 'vue'
import { defineStore } from 'pinia'

//This store implements the local view store interface and is used in the case where only a single
//view is hosted with no router.
export const useRouterViewStore = defineStore('single-view', () => {
  //This holds data for the single view
  const state = reactive({})

  //Get a ref for a value associated to a key in the current view
  function useEntry(key, initialValue) {
    //Copy the initial value if the key hasn't been registered yet
    if (!(key in state)) {
      //Make the copy deep in case an object is given so as not to keep a mutable reference
      state[key] = structuredClone(initialValue)
    }

    return toRef(state, key)
  }

  return { state, useEntry }
})
