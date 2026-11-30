<script setup lang="ts">
definePageMeta({
  layout: '404',
})

const event = useRequestEvent()
if (event)
  setResponseStatus(event, 404)
</script>

<template>
  <div>
    页面未找到
  </div>
</template>
