<template>
  <q-page class="wrap prof"><div class="page-head"><h1>{{ name }}</h1><p class="num">{{ t('start.call') }}: {{ game.vars.call }}</p></div>
    <div class="grid2">
      <section class="card"><h2>{{ t('profile.edit') }}</h2><div class="f"><q-input for="pf" v-model="game.profile.first" outlined stack-label :label="t('start.first')" :placeholder="t('profile.default.first')" maxlength="20" /><q-input for="pl" v-model="game.profile.last" outlined stack-label :label="t('start.last')" :placeholder="t('profile.default.name')" maxlength="24" /><q-input for="pc" :model-value="game.profile.call" outlined stack-label inputmode="numeric" :label="t('start.call')" maxlength="3" @update:model-value="(v) => { game.profile.call = String(v).replace(/\D/g, '') }" /></div>
        <dl class="big"><div><dt>{{ t('profile.count') }}</dt><dd class="num">{{ game.flights.length }}</dd></div><div><dt>{{ t('profile.hours') }}</dt><dd class="num">{{ hms(game.seconds) }}</dd></div></dl></section>
      <section class="card"><h2>{{ t('profile.marks') }}</h2><p v-if="!game.marks.length" class="muted">{{ t('profile.noMarks') }}</p><table v-else><tbody><tr v-for="x in SUBJECTS.filter((q) => game.grades[q.id] != null)" :key="x.id"><td>{{ L(x.t) }}</td><td class="num">{{ d2(game.grades[x.id]) }}</td></tr></tbody><tfoot><tr><td>{{ t('report.average') }}</td><td class="num">{{ d2(game.average) }}</td></tr></tfoot></table></section>
      <section class="card"><h2>{{ t('profile.medals') }}</h2><ul class="med"><li v-for="m in medals" :key="m.id" :class="{ on: m.on }"><svg viewBox="0 0 40 52" width="32" aria-hidden="true"><path d="M8 0h24v15l-12 9L8 15z" fill="var(--mark)" /><path d="M17 0h6v20l-3 3-3-3z" fill="var(--paper)" /><circle cx="20" cy="36" r="14" fill="var(--key)" /><path d="M20 25l1.700 7.500L32 38v2l-10-2-.8 6 3 2v1.500L20 46.600l-4.200.9V46l3-2-.8-6L8 40v-2l10.300-5.500z" fill="var(--on-key)" /></svg><span><b>{{ rt(tm('medals.' + m.id)[0]) }}</b><small>{{ rt(tm('medals.' + m.id)[1]) }}</small></span></li></ul></section>
      <section class="card"><h2>{{ t('profile.endings') }}</h2><p class="muted num">{{ game.endings.length }} / {{ ids.length }}</p><ol class="ends"><li v-for="e in ids" :key="e" :class="{ on: game.endings.includes(e) }">{{ game.endings.includes(e) ? L(ENDINGS[e].t) : t('profile.unknown') }}</li></ol></section>
    </div>
    <section class="card log"><h2>{{ t('profile.flights') }}</h2><p v-if="!game.flights.length" class="muted">{{ t('profile.noFlights') }}</p><table v-else><thead><tr><th>{{ t('profile.cols.date') }}</th><th>{{ t('profile.cols.ex') }}</th><th>{{ t('profile.cols.time') }}</th><th>{{ t('profile.cols.mark') }}</th></tr></thead><tbody><tr v-for="(x, i) in game.flights.slice(0, 20)" :key="i"><td class="num">{{ date(x.date) }}</td><td>{{ L(MISSIONS[x.id].title) }}</td><td class="num">{{ hms(x.time) }}</td><td class="num">{{ d2(x.grade) }}</td></tr></tbody></table></section>
    <q-btn flat class="rst" icon="sym_r_delete" :label="t('profile.reset')" @click="reset" />
  </q-page>
</template>
<script setup>
import { computed } from 'vue'
import { useQuasar } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useGame, SUBJECTS } from '@/stores/game.js'
import { useText } from '@/composables/useText.js'
import { useMedals } from '@/composables/useMedals.js'
import { ENDINGS } from '@/content/index.js'
import { MISSIONS } from '@/sim/missions/index.js'
const { t, L, locale } = useText(); const { tm, rt } = useI18n(); const game = useGame(); const medals = useMedals(); const $q = useQuasar(); const ids = Object.keys(ENDINGS)
const name = computed(() => `${game.profile.first || t('profile.default.first')} ${game.profile.last || t('profile.default.name')}`); const d2 = (n) => n.toFixed(2).replace('.', locale.value === 'bg' ? ',' : '.'); const hms = (s) => { const m = Math.floor(s / 60); return m >= 60 ? `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} ${locale.value === 'bg' ? 'ч' : 'h'}` : `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}` }
const date = (d) => new Intl.DateTimeFormat(locale.value === 'bg' ? 'bg-BG' : 'en-GB', { day: '2-digit', month: '2-digit', year: '2-digit' }).format(d)
const reset = () => $q.dialog({ title: t('profile.reset'), message: t('profile.resetAsk'), ok: { label: t('profile.resetYes'), unelevated: true, class: 'btn-key' }, cancel: { label: t('cancel'), flat: true } }).onOk(() => { game.restart(); Object.assign(game, { endings: [], flights: [], best: {}, seconds: 0, choices: 0, started: false }) })
</script>
<style lang="scss">.prof { h2 { margin-bottom: 14px; } .f { display: grid; gap: 12px; } .big { display: flex; flex-wrap: wrap; gap: 28px; margin: 18px 0 0; dt { color: var(--soft); } dd { margin: 0; font: 700 2.6rem/1 var(--display); } } table { width: 100%; border-collapse: collapse; td, th { padding: 8px 6px 8px 0; border-bottom: 1px solid var(--rule); text-align: left; &:last-child { text-align: right; padding-right: 0; } } th { color: var(--soft); font-weight: 600; } tfoot td { font-weight: 750; font-size: 1.15rem; } } .med { list-style: none; li { display: flex; gap: 14px; align-items: center; padding: 7px 0; opacity: .42; filter: grayscale(1); &.on { opacity: 1; filter: none; } small { display: block; font-size: .97rem; } svg { flex: none; } } } .ends { margin: 8px 0 0 1.4em; li { padding: 5px 0; color: var(--soft); &.on { color: var(--ink); font-weight: 650; } } } .log { margin-top: 16px; } .rst { color: var(--on-bg); margin-top: 16px; } }
.q-dialog-plugin { background: var(--paper) !important; color: var(--ink) !important; }
@media (max-width: 480px) { .prof .log table { font-size: .94rem; } }</style>
