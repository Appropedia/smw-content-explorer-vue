import { computed } from 'vue'
import { useQuery } from '@pinia/colada'
import { queryActionQuery } from '@/queries/mediawiki.js'

const baseApiUrl = 'https://www.appropedia.org/w/api.php'   //Base URL for the wiki API
const parentPage = 'EDDIY/'                                 //Path of the parent page
const fallbackImage = 'File:EDDIY.png'                      //Image to be used as a fallback
const nonCandidateImages = [                                //Images to discard as candidates
  'File:EDDIY.png',
]

//Gather thumbnail links from different sources for every page in the 'Careables Collection' view
//and make them accessible as an object with a getter method that takes the article title and
//returns the corresponding thumbnail link.
export function useCareablesThumbnails() {
  //Preliminary page information (includes thumbnails from the PageImages extension)
  const preliminaryPageInfo = usePreliminaryPageInfo()

  //Thumbnails obtained from wiki images
  const wikiImageInfo = useWikiImageInfo(preliminaryPageInfo)

  //Thumbnails obtained from embedded videos
  const embeddedVideoInfo = useEmbeddedVideoThumbnails(preliminaryPageInfo)

  return {
    //Thumbnail getter method
    get: (pageTitle) => {
      const { pageImageThumbnails, wikiImagePages, embeddedVideoPages } = preliminaryPageInfo.value

      if (pageImageThumbnails.has(pageTitle)) {
        //If the page has a thumbnail from the PageImages extension, use that thumbnail directly
        return {
          url: pageImageThumbnails.get(pageTitle),
          status: 'success',
          error: null,
        }
      }
      else if (wikiImagePages.has(pageTitle)) {
        //If the page has a thumbnail from a wiki image, reflect the thumbnail acquisition state
        //from the corresponding computed object
        const { thumbnails, status, error } = wikiImageInfo.value
        return {
          url: thumbnails.get(pageTitle),
          status,
          error,
        }
      }
      else if (embeddedVideoPages.has(pageTitle)) {
        //If the page has a thumbnail from an embedded video, reflect as well
        const { thumbnails, status, error } = embeddedVideoInfo.value
        return {
          url: thumbnails.get(pageTitle),
          status,
          error,
        }
      }
      else {
        //If the page has thumbnail with no known source, its reflected status will depend on the
        //state of the preliminary request
        const { status, error } = preliminaryPageInfo.value

        switch (status) {
          case 'success':
            //If the preliminary request has completed successfully already it means the provided
            //page has no known thumbnail source at all
            return {
              url: undefined,
              status: 'error',
              error: new Error('Unknown thumbnail source'),
            }
          case 'pending':
          case 'error':
            //If the preliminary request is pending or an error happened the thumbnail source cannot
            //be known (yet), so reflect the status
            return {
              url: undefined,
              status,
              error,
            }
        }
      }
    },
  }
}

//Obtain preliminary page information from the mediawiki API and determine the most appropriate
//thumbnail source for each page. Data is returned differently based on the source.
//Returned object members, as a computed property:
//- Thumbnail source fields:
//  - pageImageThumbnails: Pages whose thumbnails were obtained directly through the PageImages
//    extension. This aligns with the intention of representing articles with images and is the
//    simplest way of obtaining thumbnails, consequently being the the most preferred way as well.
//    Data is returned as a map with article titles as keys and thumbnail URLs as values.
//  - wikiImagePages: Pages whose thumbnails can be obtained from images available in the wiki. This
//    requires an additional query and is the second most preferred source. Data is returned as a
//    set of article titles.
//  - embeddedVideoPages: Pages whose thumbnails can be obtained from videos embedded in the
//    articles. This is the least preferred way as it requires retrieving and parsing wikitext and
//    depends on a third party platform. Data is returned as a set of article titles.
//- Additional information fields:
//  - wikiImages: Indicates which images in the wiki are used by the pages in the wikiImagePages
//    set. Used for thumbnail retrieval in a subsequent request. Returned as a map with image titles
//    as keys and arrays of article titles as values (note: a single image can be used as the
//    thumbnail for one or more articles).
//  - status: The status of the query used by this function, as returned by useQuery.
//  - error: The error object for the aforementioned query.
function usePreliminaryPageInfo() {
  //Query parameters
  const requestParams = {
    generator: 'allpages',                //Use the 'all pages' list as a generator
    gapprefix: parentPage,                //Request all sub pages under the parent page
    gaplimit: 100,                        //Limit for the generator
    prop: 'pageimages|images|templates',  //Get PageImages data and embedded images and templates
    pithumbsize: 330,                     //Thumbnail size for PageImages
    pilimit: 100,                         //Same as generator limit (one PageImages report per page)
    imlimit: 5000,                        //Set a high limit to avoid interference with other limits
    tltemplates: 'Template:Video',        //Request video templates only
    tllimit: 5000,                        //Set a high limit as well
  }

  //Create the query (triggers automatically)
  const { state } = useQuery(queryActionQuery(baseApiUrl, requestParams))

  return computed (() => {
    const { data, status, error } = state.value
    const result = {
      pageImageThumbnails: new Map(),
      wikiImagePages: new Set(),
      embeddedVideoPages: new Set(),
      wikiImages: new Map(),
      status,
      error,
    }

    //Use the query data to generate the preliminary page information (note: skipped entirely if
    //data's not ready)
    for (const page of Object.values(data?.pages ?? {})) {
      //Discard page translations (page titles containing two slashes)
      if (/.*\/.*\/.*/.test(page.title)) {
        continue
      }

      //Thumbnails provided by the PageImages extension are preferred over any other option
      if (Object.hasOwn(page, 'thumbnail')) {
        result.pageImageThumbnails.set(page.title, page.thumbnail.source)
        continue
      }

      //Images embedded in the page are preferred next (excluding non candidates)
      if (Object.hasOwn(page, 'images')) {
        const imageCandidates = page.images.filter(i => !nonCandidateImages.includes(i.title))
        if (imageCandidates.length > 0) {
          //Take the first image, as it's hopefully the most prominent one
          const imageTitle = imageCandidates[0].title

          //Classify the page in the corresponding source
          result.wikiImagePages.add(page.title)

          //Register the wiki image as being used as well
          let pageTitles = result.wikiImages.get(imageTitle)
          if (pageTitles === undefined) {
            pageTitles = []
            result.wikiImages.set(imageTitle, pageTitles)
          }
          pageTitles.push(page.title)

          continue
        }
      }

      //Thumbnails of videos embedded in the page are preferred last
      if (Object.hasOwn(page, 'templates') &&
          page.templates.some(template => template.title === 'Template:Video'))
      {
        result.embeddedVideoPages.add(page.title)
        continue
      }

      //No image available for this title, use the fallback image instead
      result.wikiImagePages[page.title] = fallbackImage
      result.wikiImages.add(fallbackImage)
    }

    return result
  })
}

//Request thumbnails from images on the wiki using the preliminary page information
//Returned object members, as a computed property:
//- thumbnails: A map with article titles as keys and thumbnail URLs as values.
//- status: The status of the query used by this function, as returned by useQuery.
//- error: The error object for the aforementioned query.
function useWikiImageInfo(preliminaryPageInfo) {
  //Reactivity-preserving aliases
  const wikiImages = () => preliminaryPageInfo.value.wikiImages

  //Query parameters
  const requestParams = () => ({
    titles: [...wikiImages().keys()].join('|'),
    prop: 'imageinfo',
    iiprop: 'url',
    iiurlwidth: '330',
  })

  //Create the query (passing a requested item count of 0 skips it)
  const { state } = useQuery(() => queryActionQuery(baseApiUrl, requestParams(), wikiImages().size))

  return computed(() => {
    const { data, status, error } = state.value
    const result = {
      thumbnails: new Map(),
      status,
      error,
    }

    ///Gather the thumbnails obtained in the request (note: skipped entirely if data's not ready)
    for (const image of Object.values(data?.pages ?? {})) {
      for (const pageTitle of wikiImages().get(image.title)) {
        result.thumbnails.set(pageTitle, image.imageinfo[0].thumburl)
      }
    }

    return result
  })
}

//Obtain thumbnails for pages with embedded videos using the preliminary page information
//Returned object members, as a computed property:
//- thumbnails: A map with article titles as keys and thumbnail URLs as values.
//- status: The status of the query used by this function, as returned by useQuery.
//- error: The error object for the aforementioned query.
function useEmbeddedVideoThumbnails(preliminaryPageInfo) {
  //Reactivity-preserving aliases
  const embeddedVideoPages = () => preliminaryPageInfo.value.embeddedVideoPages

  //Query parameters
  const requestParams = () => ({
    titles: [...embeddedVideoPages()].join('|'),
    prop: 'revisions',
    rvprop: 'content',
  })

  //Create the query (passing a requested item count of 0 skips it)
  const { state } = useQuery(() => queryActionQuery(baseApiUrl, requestParams(),
                                                    embeddedVideoPages().size))

  return computed(() => {
    const { data, status, error } = state.value
    const result = {
      thumbnails: new Map(),
      status,
      error,
    }

    //Use the wikitext in each page to infer the video thumbnail URL; skip to the next image in case
    //of any error (note: skipped entirely if data's not ready)
    for (const page of Object.values(data?.pages ?? {})) {
      //This regex locates the first video template in the wikitext while providing a capture group
      //for the template parameter, which is the video URL
      const videoRegex = /{{\s*Video[\s\S]*video\s*=\s*(\S+)/

      //Perform regex matching on the wikitext of the latest revision
      const match = videoRegex.exec(page.revisions[0]['*'])
      if (match === null) {
        continue
      }

      //Parse the video URL from the single capture group
      let url
      try { url = new URL(match[1]) }
      catch { continue }

      //Identify the URL format based on the host name
      let videoID
      switch (url.hostname) {
        case 'www.youtube.com':
          //The video ID is encoded in the 'v' parameter for this domain
          videoID = url.searchParams.get('v')
          break
        case 'youtu.be':
          //The video ID is encoded in the pathname for this domain (note: initial '/' is trimmed)
          videoID = url.pathname.slice(1)
          break
        default:
          //Unsupported domain
          continue
      }

      //Use the video ID to infer the thumbnail URL and add it to the reactive variable
      result.thumbnails.set(page.title, `https://i.ytimg.com/vi/${videoID}/mqdefault.jpg`)
    }

    return result
  })
}
