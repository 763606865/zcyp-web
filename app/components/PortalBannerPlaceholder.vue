<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  compact?: boolean
}>()
</script>

<template>
  <div class="portal-banner-wrap px-3 py-3 bg-white shadow-[0_8px_20px_rgba(0,0,0,0.04)]">
    <div class="portal-banner px-4 py-4 border-[10px] border-[#d0d0d0] bg-white relative overflow-hidden" :class="compact ? 'min-h-[120px]' : 'min-h-[290px]'">
      <div class="portal-banner-art" :class="compact ? 'h-[96px]' : 'h-[250px]'">
        <div class="portal-banner-sun" />
        <div class="portal-banner-mountain left-shape" />
        <div class="portal-banner-mountain right-shape" />
      </div>
      <div class="text-[18px] text-[#333] font-medium text-center inset-x-0 top-6 absolute">
        {{ title }}
      </div>
      <div v-if="subtitle" class="text-[13px] text-[#666] left-1/2 top-14 absolute -translate-x-1/2">
        {{ subtitle }}
      </div>
    </div>
    <div class="mt-3 flex gap-1 items-center justify-center">
      <span v-for="i in 6" :key="i" class="border border-[#ababab] rounded-full bg-white h-[18px] w-[18px]" :class="i === 1 ? '' : 'bg-[#dedede]'" />
    </div>
  </div>
</template>
