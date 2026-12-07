<script setup lang="ts">
import type { CmsAdItem } from '~/types/recruitment'
import { resolveAssetUrl } from '~/services/http'

defineProps<{
  ad?: CmsAdItem | null
}>()
</script>

<template>
  <component
    :is="ad?.link_url ? 'a' : 'div'"
    :href="ad?.link_url ? resolvePortalLinkUrl(ad.link_url) : undefined"
    target="_blank"
    rel="noopener noreferrer"
    class="text-inherit mb-4 p-4 rounded-[20px] bg-[linear-gradient(135deg,#fffaf0_0%,#fff0d0_54%,#ffe3ad_100%)] no-underline block ring-1 ring-[#f1ddb0] overflow-hidden"
  >
    <img v-if="ad?.image" :src="resolveAssetUrl(ad.image)" :alt="ad.title" class="rounded-[16px] h-[120px] w-full object-cover">
    <div v-else class="px-4 py-5 rounded-[16px] bg-white/70">
      <div class="text-[12px] text-[#a27a2b] tracking-[0.14em] uppercase">
        推荐专区
      </div>
      <strong class="text-[20px] text-[#24180c] font-semibold mt-3 block">
        {{ ad?.title || '优质企业持续上新' }}
      </strong>
      <p class="text-[13px] text-[#6f6556] leading-6 mt-2">
        {{ ad?.text_content || '热门岗位、重点专区和平台服务持续更新，立即查看最新内容。' }}
      </p>
    </div>
  </component>
</template>
