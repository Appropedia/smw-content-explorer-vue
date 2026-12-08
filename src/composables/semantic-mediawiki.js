import { computed, toValue } from 'vue'
import { getPrintoutValues, checkFilters } from '@/helpers/semantic-mediawiki.js'
import { filterObject, mapObject } from '@/helpers/misc-helpers.js'

//Filter the pages in a Semantic Mediawiki API response by applying a set of fiters and a set of
//merge rules.
//Parameters:
//- APIResult: The Semantic Mediawiki API response.
//- appliedFilters: An object with keys indicating the semantic properties that are being filtered
//  and values indicating what is accepted. The latter can be one of the following:
//  - An array with zero or more values.
//  - A single value (treated as an array with one value).
//  - undefined (treated as an array with zero values).
//- mergeRules: An object with keys indicating the semantic property names to which they apply to
//  and values indicating the rule, which can be either 'conjunction' or 'disjunction'. See the
//  checkFilters function for details.
//Return value: An object with the pages that pass the filtering process described above, with the
//same structure as the 'results' member of APIResult.
export function useFilteredPages(APIResult, appliedFilters, mergeRules = {}) {
  //Printout values are cached from the API response data
  const printoutValues = computed(() => getPrintoutValues(toValue(APIResult)))

  return computed(() => {
    //Normalize the applied filters object so that all of it's values are arrays
    const appliedFilterArray = mapObject(
      toValue(appliedFilters),
      v => v === undefined? []: Array.isArray(v)? v: [v]
    )

    //Filter data from the API response
    return filterObject(
      toValue(APIResult).results,
      (pageData, pageName) => checkFilters(
        printoutValues.value[pageName],
        appliedFilterArray,
        toValue(mergeRules)
      )
    )
  })
}
