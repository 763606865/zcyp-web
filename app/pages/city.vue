<script setup lang="ts">
import { resolveCityStationName } from '~/utils/city-station-name'
import HomePage from './index.vue'

definePageMeta({
  layout: 'home',
})

const siteStore = useSiteStore()

// 页面名称随当前城市切换：'全国' → 城市站，'南昌市' → 南昌站
const stationName = computed(() => resolveCityStationName(siteStore.currentCityName))

usePageSeo({
  title: stationName,
  description: () => stationName.value === '城市站'
    ? '按城市查看当地在招职位、招聘企业和校园招聘活动。'
    : `${stationName.value}汇集当地在招职位、招聘企业和校园招聘活动。`,
})
</script>

<template>
  <HomePage variant="city" />
</template>
