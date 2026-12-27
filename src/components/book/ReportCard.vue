<template>
  <section class="report">
    <table>
      <thead><tr><th>{{ t('report.subject') }}</th><th>{{ t('report.mark') }}</th></tr></thead>
      <tbody><tr v-for="x in SUBJECTS" :key="x.id" :class="{ low: low(x.id) }"><td>{{ L(x.t) }}</td><td class="num">{{ mark(x.id) }}</td></tr></tbody>
      <tfoot><tr><td>{{ t('report.average') }}</td><td class="num">{{ fmt(game.average) }}</td></tr></tfoot>
    </table>
    <p class="muted">{{ t('report.need', { a: fmt(PASS.average), l: fmt(PASS.lowest) }) }}</p>
    <template v-if="retake">
      <h3>{{ t('report.retake') }}</h3><p>{{ t('report.retakeLead') }}</p>
      <div class="seg"><button v-for="x in weak" :key="x.id" @click="$emit('retake', x)">{{ L(x.t) }}</button></div>
      <q-btn unelevated class="btn-key" :disable="!game.passed" :label="t('report.check')" @click="$emit('done', true)" />
    </template>
    <div v-else class="verdict"><GradeStamp :grade="Math.max(2, game.average)" /><p><b>{{ game.passed ? t('report.pass') : t('report.fail') }}</b></p><q-btn unelevated class="btn-key" :label="t('continue')" @click="$emit('done', game.passed)" /></div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import GradeStamp from './GradeStamp.vue'
import { useGame, SUBJECTS, PASS } from '@/stores/game.js'
import { useText } from '@/composables/useText.js'

defineProps({ retake: Boolean }); defineEmits(['done', 'retake']); const { t, L, locale } = useText(); const game = useGame()
const fmt = (n) => n.toFixed(2).replace('.', locale.value === 'bg' ? ',' : '.'); const mark = (id) => game.grades[id] != null ? fmt(game.grades[id]) : t('report.none')
const low = (id) => (game.grades[id] ?? 2) < PASS.lowest
const weak = computed(() => { const b = SUBJECTS.filter((x) => (game.grades[x.id] ?? 2) < 4.5); return b.length ? b : SUBJECTS })
</script>

<style lang="scss">
.report { table { width: 100%; border-collapse: collapse; font-size: 1.08rem; } th { text-align: left; font-weight: 600; color: var(--soft); font-size: .98rem; } td, th { padding: 9px 4px; border-bottom: 1px solid var(--rule); &:last-child { text-align: right; } } tfoot td { font-weight: 750; border-bottom: 3px double var(--ink); font-size: 1.2rem; } .low td { color: var(--mark); font-weight: 650; }
  p { margin: 14px 0; line-height: 1.5; } .verdict { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; p { flex: 1 1 200px; font-size: 1.2rem; } } .seg { margin-bottom: 18px; } h3 { margin-top: 20px; }
}
</style>
