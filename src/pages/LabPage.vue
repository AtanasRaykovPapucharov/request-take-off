<template><q-page><LabHost :id="id" @done="$router.push({ name: 'academy' })" /></q-page></template>
<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import LabHost from '@/components/lab/LabHost.vue'
const route = useRoute(); const id = computed(() => ['wing', 'hangar', 'instruments', 'maneuvers', 'types', 'tactics'].includes(route.params.lab) ? route.params.lab : 'hangar')
</script>
