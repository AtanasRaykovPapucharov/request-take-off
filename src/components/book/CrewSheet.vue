<template>
  <div class="card crew">
    <h2>{{ t('crew.title') }}</h2>
    <div v-for="k in keys" :key="k" class="ln"><span>{{ t('crew.' + k) }}</span><i class="bar"><i :style="{ width: pct(k) + '%' }" /></i></div>
    <p class="muted">{{ t('crew.note') }}</p>
    <q-btn v-close-popup unelevated class="btn-key full-width" :label="t('close')" />
  </div>
</template>
<script setup>
import { useI18n } from 'vue-i18n'
import { useGame } from '@/stores/game.js'
const { t } = useI18n(); const game = useGame(); const keys = ['nerve', 'honor', 'kiro', 'viktor', 'elena', 'draganov', 'todor']
const pct = (k) => Math.max(3, Math.min(100, ((game.s[k] || 0) + 6) / 18 * 100))
</script>
<style lang="scss">
.crew { width: min(92vw, 420px); h2 { margin-bottom: 16px; } .ln { display: grid; grid-template-columns: 8.5em 1fr; align-items: center; gap: 12px; padding: 7px 0; font-weight: 600; } .bar { height: 10px; background: var(--tint); box-shadow: inset 0 0 0 1px var(--rule); display: block; border-radius: 2px; overflow: hidden; i { display: block; height: 100%; background: var(--key); transition: width .4s; } } p { margin: 14px 0; line-height: 1.45; } }
</style>
