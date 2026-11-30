import type { MaybeRefOrGetter } from 'vue'
import { appDescription, appName } from '~/constants'
import { absoluteShareImage, formatShareTitle, toPlainSeoText } from '~/utils/page-seo'
import { buildCanonicalUrl } from '~/utils/seo-indexing'

interface PageSeoOptions {
  title: MaybeRefOrGetter<string>
  description?: MaybeRefOrGetter<string | null | undefined>
  image?: MaybeRefOrGetter<string | null | undefined>
}

export interface RecordPageSeoInput {
  title: string
  description?: string | null
  image?: string | null
}

export function usePageSeo(input: PageSeoOptions) {
  const route = useRoute()
  const rawTitle = computed(() => toValue(input.title).trim() || appName)
  const shareTitle = computed(() => formatShareTitle(rawTitle.value))
  const description = computed(() => toPlainSeoText(toValue(input.description), 160) || appDescription)
  const image = computed(() => absoluteShareImage(toValue(input.image)))
  const pageUrl = computed(() => buildCanonicalUrl(route.path))

  useSeoMeta({
    title: rawTitle,
    description,
    ogTitle: shareTitle,
    ogDescription: description,
    ogImage: image,
    ogImageAlt: shareTitle,
    ogUrl: pageUrl,
    ogType: 'website',
    ogSiteName: appName,
    ogLocale: 'zh_CN',
    twitterCard: 'summary',
    twitterTitle: shareTitle,
    twitterDescription: description,
    twitterImage: image,
    twitterImageAlt: shareTitle,
  })
}

export function useRecordPageSeo<T>(
  key: MaybeRefOrGetter<string>,
  load: () => Promise<T | null>,
  pick: (record: T | null) => RecordPageSeoInput,
) {
  const { data } = useAsyncData(
    key,
    async () => {
      try {
        return await load()
      }
      catch {
        return null
      }
    },
    {
      default: () => null,
    },
  )

  const seo = computed(() => pick(data.value as T | null))

  usePageSeo({
    title: () => seo.value.title,
    description: () => seo.value.description,
    image: () => seo.value.image,
  })

  return data
}
