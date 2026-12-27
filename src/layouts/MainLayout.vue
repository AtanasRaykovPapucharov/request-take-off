<template>
  <q-layout view="hHh lpR fFf">
    <HubBack float />
    <q-drawer v-if="wide && !home" :model-value="true" :width="208" :breakpoint="0" class="rail" bordered>
      <router-link :to="{ name: 'menu' }" class="brand">{{ t('title') }}</router-link>
      <nav>
        <router-link v-for="n in nav" :key="n.name" :to="{ name: n.name }" :class="['rl', { on: active(n.name) }]"><q-icon :name="n.icon" size="22px" />{{ t('nav.' + n.name) }}</router-link>
      </nav>
      <div class="tools">
        <q-btn flat dense :icon="s.dark ? 'sym_r_light_mode' : 'sym_r_dark_mode'" :aria-label="t('menu.theme')" @click="s.dark = !s.dark" />
        <q-btn flat dense :label="t('menu.lang')" @click="s.locale = s.locale === 'bg' ? 'en' : 'bg'" />
      </div>
    </q-drawer>
    <q-page-container><router-view v-slot="{ Component }"><transition name="fade" mode="out-in"><component :is="Component" /></transition></router-view></q-page-container>
    <q-footer v-if="!wide && !home" class="foot">
      <nav><router-link v-for="n in nav" :key="n.name" :to="{ name: n.name }" :class="['ft', { on: active(n.name) }]"><q-icon :name="n.icon" size="24px" /><span>{{ t('nav.' + n.name) }}</span></router-link></nav>
    </q-footer>
  </q-layout>
</template>

<script setup>
import HubBack from '../components/HubBack.vue'
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useSettings } from '@/stores/settings.js'

const { t } = useI18n(); const s = useSettings(); const route = useRoute(); const $q = useQuasar()
const wide = computed(() => $q.screen.width >= 1000); const home = computed(() => route.name === 'menu')
const active = (n) => route.name === n || (n === 'academy' && route.name === 'lab')
const nav = [{ name: 'menu', icon: 'sym_r_home' }, { name: 'book', icon: 'sym_r_menu_book' }, { name: 'academy', icon: 'sym_r_school' }, { name: 'simulator', icon: 'sym_r_flight' }, { name: 'profile', icon: 'sym_r_badge' }, { name: 'settings', icon: 'sym_r_tune' }]
</script>

<style lang="scss">
.rail { background: var(--paper) !important; color: var(--ink); display: flex; flex-direction: column; border-color: var(--rule) !important;
  .brand { font: 700 1.75rem/1 var(--display); padding: 22px 18px 18px; text-decoration: none; }
  nav { flex: 1; }
  .rl { display: flex; align-items: center; gap: 12px; padding: 13px 18px; text-decoration: none; font-weight: 600; &.on { background: var(--key); color: var(--on-key); } }
  .tools { padding: 12px; display: flex; gap: 4px; }
}
.foot { background: var(--paper) !important; color: var(--ink) !important; border-top: 1px solid var(--rule); padding-bottom: env(safe-area-inset-bottom, 0px);
  nav { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); }
  .ft { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 7px 2px 6px; text-decoration: none; min-height: 54px; color: var(--soft); span { font: 600 1.02rem/1.1 var(--display); white-space: nowrap; } .q-icon { font-size: 25px !important; } &.on { color: var(--ink); box-shadow: inset 0 3px 0 var(--mark); } }
}
</style>
