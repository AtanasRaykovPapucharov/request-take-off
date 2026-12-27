<template>
  <div class="labhost">
    <header><q-btn flat round icon="sym_r_arrow_back" :aria-label="t('back')" @click="$emit('done')" /><h2>{{ t('academy.' + id) }}</h2><q-btn v-if="inBook" unelevated class="btn-key" :label="t('done')" @click="$emit('done')" /></header>
    <component :is="C" :key="id" :group="id === 'tactics' ? 'tactics' : 'aero'" :mode="id" />
  </div>
</template>
<script setup>
import { computed, defineAsyncComponent } from 'vue'
import { useI18n } from 'vue-i18n'
const props = defineProps({ id: { type: String, required: true }, inBook: Boolean }); defineEmits(['done']); const { t } = useI18n()
const W = defineAsyncComponent(() => import('./WingLab.vue')); const H = defineAsyncComponent(() => import('./HangarLab.vue')); const I = defineAsyncComponent(() => import('./InstrumentLab.vue')); const M = defineAsyncComponent(() => import('./ManeuverLab.vue'))
const C = computed(() => ({ wing: W, hangar: H, types: H, instruments: I, maneuvers: M, tactics: M })[props.id])
</script>
<style lang="scss">
.labhost { background: var(--bg); color: var(--on-bg); min-height: 100dvh; display: flex; flex-direction: column; overflow: auto; > header { display: flex; align-items: center; gap: 10px; padding: 10px 14px; h2 { flex: 1; } }
  .lab { flex: 1; display: grid; gap: 14px; padding: 0 14px 18px; grid-template-columns: minmax(0, 1fr); min-height: 0; }
  .view { position: relative; min-height: 44vh; border-radius: var(--r); overflow: hidden; background: #0d1c1d; canvas { position: absolute; inset: 0; width: 100% !important; height: 100% !important; display: block; touch-action: none; } }
  .side { background: var(--paper); color: var(--ink); border-radius: var(--r); padding: 18px; p { line-height: 1.5; } h3 { font-size: 1.6rem; margin-bottom: 8px; } }
}
@media (min-width: 900px) { .labhost .lab { grid-template-columns: minmax(0, 1.7fr) minmax(300px, 1fr); } }
</style>
