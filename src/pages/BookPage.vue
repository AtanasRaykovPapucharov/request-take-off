<template>
  <q-page class="book">
    <!-- first page: the logbook is filled in before the story starts -->
    <div v-if="!game.started" class="wrap signup">
      <div class="card sheet" @keyup.enter="begin">
        <h1>{{ t('start.title') }}</h1><p class="lead">{{ t('start.lead') }}</p>
        <div class="flds">
          <q-input for="first" v-model="form.first" outlined :label="t('start.first')" :placeholder="t('profile.default.first')" stack-label maxlength="20" />
          <q-input for="last" v-model="form.last" outlined :label="t('start.last')" :placeholder="t('profile.default.name')" stack-label maxlength="24" />
          <q-input for="call" v-model="form.call" outlined :label="t('start.call')" stack-label inputmode="numeric" maxlength="3" />
        </div>
        <p class="lbl">{{ t('start.level') }}</p><AssistPicker />
        <q-btn unelevated class="btn-key full-width sign" size="lg" :label="t('start.go')" @click="begin" />
      </div>
    </div>

    <div v-else class="spread">
      <div class="pic"><SceneBanner v-if="!sim" :scene="scene" :paused="!!lab" class="fill" /></div>
      <article ref="art" class="sheet" :key="viewId">
        <header>
          <div class="meta">
            <span>{{ isEnd ? t('end.kicker', { n: endN, of: total }) : t('book.chapter', { n: node.ch }) + '. ' + L(CHAPTERS[node.ch]) }}</span>
            <span v-if="!isEnd" class="num">{{ t('book.entry', { n: NUMBER[viewId] }) }}</span>
          </div>
          <h1>{{ L(node.t) }}</h1>
          <div class="tools">
            <q-btn flat dense round icon="sym_r_undo" :aria-label="t('book.back')" :disable="peek === 0 || !game.trail.length || epi" @click="back"><q-tooltip>{{ t('book.back') }}</q-tooltip></q-btn>
            <q-btn v-if="voice" flat dense round :icon="speaking ? 'sym_r_stop' : 'sym_r_volume_up'" :aria-label="speaking ? t('book.stop') : t('book.read')" @click="speak" />
            <q-btn flat dense round icon="sym_r_text_decrease" :aria-label="t('book.smaller')" @click="s.text = Math.max(.85, +(s.text - .1).toFixed(2))" />
            <q-btn flat dense round icon="sym_r_text_increase" :aria-label="t('book.bigger')" @click="s.text = Math.min(1.6, +(s.text + .1).toFixed(2))" />
            <q-btn flat dense round icon="sym_r_palette" :aria-label="t('book.design')"><q-menu class="dsg"><q-list><q-item v-for="d in DESIGNS" :key="d" v-close-popup clickable :active="s.design === d" @click="s.design = d"><q-item-section>{{ t('settings.designs.' + d) }}</q-item-section></q-item></q-list></q-menu></q-btn>
            <q-btn flat dense round icon="sym_r_groups" :aria-label="t('book.crew')" @click="crew = true" />
          </div>
        </header>

        <Prose :text="body" />

        <div v-if="peek !== null" class="peek"><p>{{ t('book.readOnly') }}</p><q-btn unelevated class="btn-key" :label="t('book.toNow')" @click="peek = null" /></div>

        <template v-else-if="!isEnd">
          <!-- activities -->
          <section v-if="act && !act.skip" class="act">
            <QuizCard v-if="act.type === 'quiz' && quizOn" :id="act.id" :hint="act.id === 'aero' && !!game.f.hint" @done="quizDone" />
            <q-btn v-else-if="act.type === 'quiz'" unelevated class="btn-key" size="lg" icon="sym_r_edit" :label="t('book.quiz')" @click="quizOn = true" />
            <div v-else-if="act.type === 'lab'" class="pair"><q-btn unelevated class="btn-key" size="lg" icon="sym_r_view_in_ar" :label="t('book.lab')" @click="lab = act.id" /><q-btn v-if="labSeen" class="btn-line" flat size="lg" :label="t('book.labDone')" @click="game.go(act.ok)" /></div>
            <template v-else-if="act.type === 'sim'">
              <div v-if="result" class="res">
                <GradeStamp v-if="node.ch < 7" :grade="result.grade" /><p><b>{{ result.success ? t('sim.success') : t('sim.failure') }}</b><br v-if="result.reason">{{ L(result.reason) }}</p>
                <div class="pair"><q-btn class="btn-line" flat :label="t('book.again')" @click="fly(act.id)" /><q-btn unelevated class="btn-key" :label="node.ch < 7 ? t('book.accept') : t('book.acceptFate')" @click="accept" /></div>
                <button v-if="node.ch < 7 && result.grade < 3" class="lnk" @click="skip">{{ t('sim.skip') }}. {{ t('sim.skipNote') }}</button>
              </div>
              <q-btn v-else unelevated class="btn-key" size="lg" icon="sym_r_flight_takeoff" :label="t('book.fly')" @click="fly(act.id)" />
            </template>
            <ReportCard v-else-if="act.type === 'report'" @done="(ok) => game.go(ok ? act.ok : act.fail)" />
            <template v-else-if="act.type === 'retake'">
              <template v-if="again"><h3>{{ L(again.t) }}</h3><QuizCard v-if="again.type === 'quiz'" :id="again.id" @done="reQuiz" /></template>
              <ReportCard v-else retake @retake="retake" @done="game.go(act.ok)" />
            </template>
            <div v-else-if="act.type === 'part2'" class="p2"><p class="k">{{ t('part2.kicker') }}</p><h2>{{ t('part2.title') }}</h2><p>{{ t('part2.lead') }}</p><q-btn unelevated class="btn-key" size="lg" :label="t('part2.go')" @click="game.go(act.ok)" /></div>
          </section>
          <!-- choices -->
          <nav v-if="node.c" class="choices">
            <template v-for="(c, i) in node.c" :key="i">
              <button v-if="game.allowed(c)" @click="game.choose(c)"><span>{{ L(c[0]) }}</span><i class="num">{{ NUMBER[c[1]] || '★' }}</i></button>
              <p v-else class="shut"><q-icon name="sym_r_lock" size="18px" />{{ t('book.locked') }}</p>
            </template>
          </nav>
        </template>

        <section v-else class="act">
          <div class="pair">
            <q-btn v-if="end.epi && !epi" unelevated class="btn-key" size="lg" :label="t('end.epilogue')" @click="epi = true; top()" />
            <template v-else>
              <q-btn v-if="game.part2" unelevated class="btn-key" :label="t('end.war')" @click="toWar" /><q-btn class="btn-line" flat :label="t('end.again')" @click="restart" /><q-btn flat :label="t('end.menu')" :to="{ name: 'menu' }" />
            </template>
          </div>
          <p class="muted found">{{ t('end.found') }}: {{ game.endings.length }} / {{ total }}</p>
        </section>
      </article>
    </div>

    <q-dialog v-model="crew"><CrewSheet /></q-dialog>
    <q-dialog :model-value="!!lab" maximized transition-show="fade" transition-hide="fade" @update:model-value="lab = null"><LabHost v-if="lab" :id="lab" in-book @done="labDone" /></q-dialog>
    <SimHost v-if="sim" :mission="sim.id" :opts="sim.opts" @done="simDone" @quit="sim = null" />
  </q-page>
</template>

<script setup>
import { ref, computed, watch, reactive, nextTick, onBeforeUnmount, defineAsyncComponent } from 'vue'
import { useQuasar } from 'quasar'
import { useGame } from '@/stores/game.js'
import { useSettings, DESIGNS } from '@/stores/settings.js'
import { useText } from '@/composables/useText.js'
import { STORY, ENDINGS, EPILOGUE, CHAPTERS, NUMBER } from '@/content/index.js'
import SceneBanner from '@/components/SceneBanner.vue'
import Prose from '@/components/book/Prose.vue'
import QuizCard from '@/components/book/QuizCard.vue'
import ReportCard from '@/components/book/ReportCard.vue'
import GradeStamp from '@/components/book/GradeStamp.vue'
import CrewSheet from '@/components/book/CrewSheet.vue'
import AssistPicker from '@/components/AssistPicker.vue'
const LabHost = defineAsyncComponent(() => import('@/components/lab/LabHost.vue')); const SimHost = defineAsyncComponent(() => import('@/components/sim/SimHost.vue'))

const { t, L, locale } = useText(); const game = useGame(); const s = useSettings(); const $q = useQuasar()
const form = reactive({ ...game.profile }); const total = Object.keys(ENDINGS).length
const begin = () => { if (game.started) return; game.profile = { first: form.first.trim(), last: form.last.trim(), call: (form.call || '').replace(/\D/g, '') || '417' }; game.begin(); top() }

const art = ref(null); const crew = ref(false); const lab = ref(null); const labSeen = ref(false); const sim = ref(null); const result = ref(null); const quizOn = ref(false); const again = ref(null); const epi = ref(false); const peek = ref(null)
const end = computed(() => ENDINGS[game.ending]); const isEnd = computed(() => !!end.value && peek.value === null)
const viewId = computed(() => peek.value !== null ? game.trail[peek.value] : game.ending ? (epi.value ? 'epilogue' : game.ending) : game.node)
const node = computed(() => epi.value && peek.value === null ? EPILOGUE : STORY[viewId.value] || ENDINGS[viewId.value]); const act = computed(() => node.value.a?.type === 'route' ? null : node.value.a)
const endN = computed(() => Object.keys(ENDINGS).indexOf(game.ending) + 1); const scene = computed(() => node.value.scene)
const body = computed(() => { if (epi.value && peek.value === null) return end.value.legacy ? EPILOGUE.legacyX : EPILOGUE.x; const a = node.value.alt?.find((x) => x.if(game.s, game.f)); return a ? a.x : node.value.x })

const top = () => nextTick(() => { window.scrollTo({ top: 0 }); art.value?.scrollTo?.({ top: 0 }) })
watch(viewId, () => { hush(); lab.value = null; labSeen.value = false; result.value = null; quizOn.value = false; again.value = null; top() })
function back () { peek.value = Math.max(0, (peek.value ?? game.trail.length) - 1) }

// exams and labs
function quizDone (g) { game.grade(act.value.id, g); game.go(g >= 3 ? act.value.ok : act.value.fail) }
function labDone () { lab.value = null; labSeen.value = true; if (act.value?.type === 'lab') game.go(act.value.ok) }

// flights
const optsFor = (id) => ({ assist: s.assist, call: game.vars.call, ...(id === 'recon' ? { route: game.f.route } : {}), ...(id === 'duel' ? { wing: !!game.f.wing } : {}) })
function fly (id) { sim.value = { id, opts: optsFor(id) } }
function simDone (r) {
  const id = sim.value.id; sim.value = null; game.logFlight(id, r)
  if (again.value) { game.grade(id, r.grade); again.value = null; return }
  if (node.value.ch < 7) game.grade(id, r.grade)
  if (r.success && node.value.ch >= 7) { save(r); game.go(act.value.ok); return }
  result.value = r
}
function save (r) { for (const [k, f] of Object.entries(act.value.save || {})) if (r.data?.[k] !== undefined) game.f[f] = r.data[k]; if (['ambush', 'rescue', 'duel'].includes(act.value.id)) game.f['flew_' + act.value.id] = r.success }
function accept () { const r = result.value; const a = act.value; save(r); game.go(r.success ? a.ok : r.data?.crashed && a.crash ? a.crash : a.fail || a.crash || a.ok) }
function skip () { game.grade(act.value.id, 3); game.go(act.value.ok) }
function retake (x) { again.value = x; if (x.type === 'sim') fly(x.id) }
function reQuiz (g) { game.grade(again.value.id, g); again.value = null }
watch(sim, (v) => { if (!v && again.value?.type === 'sim') again.value = null })

// endings
function restart () { $q.dialog({ title: t('end.again'), ok: { label: t('yes'), unelevated: true, class: 'btn-key' }, cancel: { label: t('cancel'), flat: true } }).onOk(() => { epi.value = false; peek.value = null; game.restart() }) }
function toWar () { epi.value = false; peek.value = null; const keep = { ...game.f }; const f = {}; for (const k of ['film', 'fogged', 'asen', 'solo', 'motto', 'wire', 'snitch', 'kiroKnows', 'kiroCheated', 'covered']) if (keep[k] !== undefined) f[k] = keep[k]; game.f = f; game.s = { nerve: 4, honor: 4, kiro: 3, viktor: Math.max(-1, Math.min(4, game.s.viktor)), elena: 0, draganov: 3, todor: 1 }; game.ending = null; game.trail = game.trail.slice(0, game.trail.indexOf('ball') + 1); game.node = 'alert' }

// reading aloud uses whatever voices the device has
const synth = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null; const voices = ref(synth?.getVoices?.() || []); if (synth) synth.onvoiceschanged = () => { voices.value = synth.getVoices() }
const voice = computed(() => voices.value.find((v) => v.lang.toLowerCase().startsWith(locale.value))); const speaking = ref(false)
function hush () { if (speaking.value) { synth.cancel(); speaking.value = false } }
function speak () { if (speaking.value) return hush(); speaking.value = true; const P = [L(node.value.t), ...L(body.value)]; P.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.replace(/^> /, '')); u.voice = voice.value; u.lang = voice.value.lang; u.rate = 0.95; if (i === P.length - 1) u.onend = () => { speaking.value = false }; synth.speak(u) }) }
onBeforeUnmount(hush)
defineExpose({ simDone })
</script>

<style lang="scss">
.book { background: var(--bg); }
.signup { max-width: 640px; .sheet { padding: 26px 24px 26px 32px; } .lead { font-size: 1.12rem; margin: 10px 0 20px; } .flds { display: grid; gap: 14px; grid-template-columns: 1fr 1fr; > :last-child { grid-column: 1 / -1; } } .lbl { font-weight: 650; margin: 20px 0 8px; } .q-btn { margin-top: 22px; } @media (max-width: 480px) { .flds { grid-template-columns: 1fr; } } }
.spread { display: grid; min-height: inherit;
  .pic { position: sticky; top: 0; height: 40vh; min-height: 230px; z-index: 0; .fill { position: absolute; inset: 0; } }
  > .sheet { position: relative; z-index: 1; margin: -28px 10px 20px; padding: 22px 20px 32px; }
}
@media (min-width: 1000px) { .spread { grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); align-items: start; .pic { height: 100vh; order: 2; } > .sheet { margin: 28px 28px 40px; padding: 34px 40px 44px; min-height: calc(100vh - 68px); } } }
@media (orientation: landscape) and (max-height: 480px) { .spread .pic { height: 60vh; } }
.sheet { background: var(--paper); color: var(--ink); border-radius: var(--r);
  header { margin-bottom: 20px; h1 { margin: 10px 0 6px; } .meta { display: flex; justify-content: space-between; gap: 12px; color: var(--soft); font-weight: 600; } .tools { display: flex; flex-wrap: wrap; gap: 2px; margin-left: -8px; color: var(--soft); .q-btn { min-height: 44px; min-width: 44px; } } }
  .act { margin-top: 26px; .pair { display: flex; flex-wrap: wrap; gap: 10px; } .res { display: grid; gap: 16px; justify-items: start; p { font-size: 1.1rem; line-height: 1.5; } } .lnk { background: none; border: 0; color: inherit; font: 500 1rem var(--ui); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; padding: 8px 0; text-align: left; } .found { margin-top: 16px; } }
  .p2 { background: var(--key); color: var(--on-key); padding: 28px 24px; border-radius: var(--r); .k { font-weight: 650; } h2 { font-size: clamp(3.6rem, 14vw, 6rem); line-height: .9; margin: 4px 0 14px; } p { font-size: 1.12rem; line-height: 1.5; max-width: 46ch; } .q-btn { margin-top: 20px; background: var(--paper) !important; color: var(--ink) !important; } }
  .peek { margin-top: 24px; display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between; border-top: 1px solid var(--rule); padding-top: 16px; }
}
.choices { margin-top: 28px; display: grid; gap: 10px; position: relative;
  button { display: flex; justify-content: space-between; align-items: center; gap: 16px; text-align: left; font: 620 calc(1.08rem * var(--text-scale, 1))/1.35 var(--ui); background: var(--tint); color: var(--ink); border: 0; box-shadow: inset 0 0 0 1.5px var(--rule); border-radius: var(--r); padding: 14px 18px; min-height: 58px; cursor: pointer; i { font: 700 1.25rem var(--display); color: var(--soft); flex: none; } &:hover, &:focus-visible { background: var(--key); color: var(--on-key); box-shadow: none; i { color: inherit; } } }
  .shut { display: flex; gap: 8px; align-items: center; color: var(--soft); padding: 8px 18px; }
}
.dsg { background: var(--paper) !important; color: var(--ink) !important; font-weight: 600; .q-item--active { color: var(--mark); } }

/* 1. Logbook: a ruled official form with a red margin */
.design-logbook .sheet { background-image: linear-gradient(90deg, transparent 11px, var(--mark) 11px 12.5px, transparent 12.5px); border-radius: 2px;
  header .meta { border: 1.5px solid var(--soft); padding: 0; gap: 0; span { padding: 6px 12px; flex: 1; & + span { flex: none; border-left: 1.5px solid var(--soft); } } }
  .prose p { text-indent: 0; } .choices button { border-radius: 0; box-shadow: none; background: none; border-bottom: 1.5px solid var(--soft); padding: 14px 6px; &:hover, &:focus-visible { background: var(--key); padding-inline: 14px; } } .choices { gap: 0; border-top: 1.5px solid var(--soft); } }
/* 2. Cockpit: enamelled panel, screws, engraved placard, push buttons */
.design-cockpit .sheet { --sc: radial-gradient(circle, #2b3432 0 1px, #7e8a87 1.5px 5px, #2b3432 5.5px 6.5px, transparent 7px); background-image: var(--sc), var(--sc), var(--sc), var(--sc); background-size: 26px 26px; background-repeat: no-repeat; background-position: 4px 4px, calc(100% - 4px) 4px, 4px calc(100% - 4px), calc(100% - 4px) calc(100% - 4px); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .25), inset 0 0 0 3px rgba(0, 0, 0, .2);
  padding-top: 38px; padding-bottom: 44px; header h1 { background: #15191a; color: #f4f4ec; padding: 13px 18px 10px; border-radius: 5px; margin: 12px 0; } .choices button { background: linear-gradient(#2a3132, #15191a); color: #f4f4ec; box-shadow: inset 0 1px 0 rgba(255, 255, 255, .25), 0 3px 0 rgba(0, 0, 0, .45); i { color: #ffb43a; } &:hover, &:focus-visible { background: linear-gradient(#c9402a, #a02a18); } &:active { transform: translateY(2px); } } }
/* 3. Flight chart: graticule border, contour lines and a course line through the choices */
.design-chart .sheet { border: 0 solid; border-width: 10px 0; border-image: repeating-linear-gradient(90deg, var(--ink) 0 26px, var(--paper) 26px 52px) 10; box-shadow: 0 0 0 1.5px var(--ink);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='520' height='420' fill='none' stroke='%2386a35a' stroke-opacity='.3' stroke-width='1.2'%3E%3Cpath d='M-20 60C80 20 160 90 250 60S430 0 540 50M-20 90c110-40 190 34 280 4s170-60 280-10M-20 124c120-40 210 26 300-2s150-48 260 0'/%3E%3Cpath d='M330 260c40-46 130-44 150 6s-40 92-96 84-94-44-54-90zM352 274c28-30 88-30 102 4s-28 60-66 56-64-30-36-60zM376 288c14-16 46-16 52 2s-14 30-34 28-32-14-18-30z'/%3E%3Cpath d='M-20 330c90-34 150 34 220 10s90-80 60-110'/%3E%3C/svg%3E"); background-size: 520px 420px;
  header h1 { font-style: italic; } .choices { padding-left: 34px; &::before { content: ''; position: absolute; left: 11px; top: 26px; bottom: 26px; border-left: 3px dashed var(--mark); } button { position: relative; background: var(--paper); box-shadow: inset 0 0 0 1.5px var(--mark); &::before { content: ''; position: absolute; left: -32px; width: 13px; height: 13px; background: var(--paper); border: 3px solid var(--mark); border-radius: 50%; } i { color: var(--mark); } } } }
/* 4. Blueprint: technical drawing with grid, frame and title block */
.design-blueprint .sheet { background-image: linear-gradient(color-mix(in srgb, var(--rule) 34%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--rule) 34%, transparent) 1px, transparent 1px), linear-gradient(color-mix(in srgb, var(--rule) 18%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--rule) 18%, transparent) 1px, transparent 1px); background-size: 100px 100px, 100px 100px, 20px 20px, 20px 20px; outline: 2px solid var(--ink); outline-offset: -9px; padding: 28px 26px 38px;
  header { border: 2px solid var(--ink); background: var(--paper); .meta { padding: 7px 12px; border-bottom: 1px solid var(--ink); color: var(--ink); } h1 { padding: 4px 12px 0; } .tools { margin: 0; padding: 0 4px; } }
  .choices button { background: var(--paper); box-shadow: inset 0 0 0 2px var(--ink); i { color: var(--ink); border: 1.5px solid currentColor; border-radius: 50%; min-width: 34px; height: 34px; display: grid; place-items: center; font-size: 1.05rem; } } }
@media (min-width: 1000px) { .design-blueprint .sheet { padding: 38px 44px 50px !important; } }
</style>
