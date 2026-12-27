<template>
  <q-page class="wrap simp"><div class="page-head"><h1>{{ t('simulator.title') }}</h1><p>{{ t('simulator.lead') }}</p></div>
    <section class="card"><h2>{{ t('simulator.free') }}</h2>
      <div v-for="g in groups" :key="g.k" class="grp"><p>{{ t('simulator.' + g.l) }}</p><div class="seg" role="group"><button v-for="o in g.o" :key="o[0]" :aria-pressed="f[g.k] === o[0]" @click="f[g.k] = o[0]">{{ o[1] }}</button></div></div>
      <q-btn unelevated class="btn-key" size="lg" icon="sym_r_flight_takeoff" :label="t('simulator.fly')" @click="sim = { id: 'free', opts: { ...f, foes: +f.foes } }" />
    </section>
    <section v-for="p in [1, 2]" :key="p" class="card mis"><h2>{{ p === 1 ? t('simulator.school') : t('simulator.war') }}</h2>
      <p v-if="p === 2 && !war" class="muted">{{ t('simulator.locked') }}</p>
      <button v-for="m in list(p)" v-else :key="m.id" @click="sim = { id: m.id, opts: m.id === 'duel' ? { wing: true } : {} }"><span><b>{{ L(m.title) }}</b><small>{{ plane[m.aircraft] }}</small></span><i v-if="game.best['sim_' + m.id]" class="num">{{ game.best['sim_' + m.id] }}</i><q-icon name="sym_r_play_arrow" size="28px" /></button>
    </section>
    <SimHost v-if="sim" :key="n" :mission="sim.id" :opts="{ call: game.vars.call, ...sim.opts }" @done="done" @quit="sim = null" />
  </q-page>
</template>
<script setup>
import { ref, reactive, computed, defineAsyncComponent } from 'vue'
import { MISSIONS } from '@/sim/missions/index.js'
import { useGame } from '@/stores/game.js'
import { useText } from '@/composables/useText.js'
const SimHost = defineAsyncComponent(() => import('@/components/sim/SimHost.vue')); const { t, L } = useText(); const game = useGame(); const sim = ref(null); const n = ref(0)
const war = computed(() => game.part2 || game.endings.length > 0); const plane = computed(() => ({ l39: L({ bg: 'Л-39ЗА', en: 'L-39ZA' }), mig21: L({ bg: 'МиГ-21бис', en: 'MiG-21bis' }), mig29: L({ bg: 'МиГ-29', en: 'MiG-29' }) }))
const f = reactive({ aircraft: 'l39', world: 'coast', time: 'day', start: 'runway', foes: '0' }); const list = (p) => Object.values(MISSIONS).filter((m) => m.part === p)
const groups = computed(() => [{ k: 'aircraft', l: 'aircraft', o: Object.entries(plane.value) }, { k: 'world', l: 'world', o: ['plain', 'coast', 'islands'].map((x) => [x, t('simulator.worlds.' + x)]) }, { k: 'time', l: 'time', o: ['morning', 'day', 'dawn', 'dusk', 'night'].map((x) => [x, t('simulator.times.' + x)]) }, ...(f.world === 'islands' ? [] : [{ k: 'start', l: 'startAt', o: [['runway', t('simulator.runway')], ['air', t('simulator.air')]] }]), ...(f.aircraft === 'l39' ? [] : [{ k: 'foes', l: 'foes', o: [['0', t('simulator.none')], ['1', '1'], ['2', '2'], ['3', '3']] }])])
const done = (r) => { game.logFlight(sim.value.id, r); sim.value = null; n.value++ }
</script>
<style lang="scss">.simp { .card { margin-bottom: 16px; } .grp { margin-top: 14px; p { font-weight: 650; margin-bottom: 6px; } } .card > .q-btn { margin-top: 20px; } .mis button { width: 100%; display: grid; grid-template-columns: minmax(0, 1fr) auto auto; gap: 14px; align-items: center; text-align: left; font: inherit; color: inherit; background: none; border: 0; border-top: 1px solid var(--rule); padding: 13px 4px; cursor: pointer; b { display: block; font-size: 1.15rem; } small { font-size: 1rem; color: var(--soft); } i { font: 700 1.5rem var(--display); color: var(--mark); } &:hover { background: var(--tint); } } .mis h2 { margin-bottom: 12px; } }</style>
