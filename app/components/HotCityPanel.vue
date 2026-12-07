<script setup lang="ts">
defineProps<{
  cities: string[]
}>()
</script>

<template>
  <section class="px-6 py-5 rounded-[6px] bg-white">
    <div class="text-[16px] pb-4 border-b border-slate-100 flex flex-wrap gap-8">
      <span class="text-[#ff9f00] font-semibold">热门城市</span>
      <span class="text-slate-600">热门职位</span>
      <span class="text-slate-600">热门公司</span>
      <span class="text-slate-600">推荐职位</span>
    </div>
    <div class="text-[14px] text-slate-700 mt-5 flex flex-wrap gap-x-8 gap-y-4">
      <NuxtLink v-for="city in cities" :key="city" to="/jobs" class="text-slate-700 no-underline hover:text-[#ff9f00]">
        {{ city }}
      </NuxtLink>
    </div>
  </section>
</template>
