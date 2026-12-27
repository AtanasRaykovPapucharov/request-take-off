<template><div class="stamp" :class="{ low: grade < 3 }"><b class="num">{{ grade.toFixed(2).replace('.', locale === 'bg' ? ',' : '.') }}</b><span>{{ word }}</span></div></template>
<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
const props = defineProps({ grade: { type: Number, required: true } }); const { t, locale } = useI18n()
const word = computed(() => t('report.words.' + (props.grade >= 5.5 ? 6 : props.grade >= 4.5 ? 5 : props.grade >= 3.5 ? 4 : props.grade >= 3 ? 3 : 2)))
</script>
<style lang="scss">
.stamp { display: inline-flex; flex-direction: column; align-items: center; color: var(--mark); border: 3px solid currentColor; border-radius: 6px; padding: 8px 18px 7px; transform: rotate(-4deg); b { font: 800 2.7rem/.95 var(--display); } span { font-weight: 700; font-size: 1.02rem; } animation: stamp .28s cubic-bezier(.2, 1.4, .5, 1); }
@keyframes stamp { from { transform: rotate(-9deg) scale(1.9); opacity: 0; } }
</style>
