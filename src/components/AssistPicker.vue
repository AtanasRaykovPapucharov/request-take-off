<template>
  <div class="assist" role="radiogroup" :aria-label="t('settings.assist')">
    <button v-for="a in ['easy', 'standard', 'real']" :key="a" type="button" role="radio" :aria-checked="s.assist === a" @click="s.assist = a"><b>{{ t('assist.' + a) }}</b><small>{{ t('assist.' + a + 'X') }}</small></button>
  </div>
</template>
<script setup>
import { useI18n } from 'vue-i18n'
import { useSettings } from '@/stores/settings.js'
const { t } = useI18n(); const s = useSettings()
</script>
<style lang="scss">
.assist { display: grid; gap: 8px; button { text-align: left; font: 400 1rem/1.4 var(--ui); background: var(--tint); color: var(--ink); border: 0; box-shadow: inset 0 0 0 1px var(--rule); border-radius: var(--r); padding: 11px 14px; cursor: pointer; b { display: block; font-size: 1.08rem; } small { font-size: .97rem; } &[aria-checked=true] { box-shadow: inset 0 0 0 3px var(--key); } } }
</style>
