import { toValue } from 'vue'
import { defineQueryOptions } from '@pinia/colada'
import { queryActionRequest } from '@/api/mediawiki.js'

export const queryActionQuery = defineQueryOptions(
  (baseApiUrl, requestParameters, requestedItemCount) => ({
    key: ['mediawiki', baseApiUrl, requestParameters],
    query: () => {
      //Skip the request entirely if an explicit requested item count of zero is given (no promise
      //returned); this is used to disable the fetch request while preserving the reactivity chain
      if (toValue(requestedItemCount) === 0) {
        return null
      }

      return queryActionRequest(baseApiUrl, requestParameters)
    },
  })
)
