<template>
  <q-page class="wrap academy"><div class="page-head"><h1>{{ t('academy.title') }}</h1><p>{{ t('academy.lead') }}</p></div>
    <router-link v-for="x in ids" :key="x[0]" :to="{ name: 'lab', params: { lab: x[0] } }" class="card ln"><q-icon :name="x[1]" size="34px" /><span><b>{{ t('academy.' + x[0]) }}</b><small>{{ t('academy.' + x[0] + 'X') }}</small></span><q-icon name="sym_r_chevron_right" size="26px" /></router-link>
  </q-page>
</template>
<script setup>
import { useI18n } from 'vue-i18n'
const { t } = useI18n(); const ids = [['wing', 'sym_r_air'], ['hangar', 'sym_r_view_in_ar'], ['instruments', 'sym_r_speed'], ['maneuvers', 'sym_r_sync'], ['types', 'sym_r_visibility'], ['tactics', 'sym_r_swords']]
</script>
<style lang="scss">.academy .ln { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 16px; align-items: center; text-decoration: none; margin-bottom: 8px; padding: 16px 18px; b { display: block; font: 700 1.6rem/1.05 var(--head); } small { font-size: 1.02rem; line-height: 1.4; display: block; margin-top: 3px; } &:hover { background: var(--key); color: var(--on-key); } }</style>
