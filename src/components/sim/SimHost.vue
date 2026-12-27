<template>
  <teleport to="body">
    <div class="sim" :class="{ coarse }" role="dialog" :aria-label="L(m.title)" @contextmenu.prevent>
      <canvas :key="gen" ref="cv" class="gl" /><canvas ref="hd" class="hud" />

      <!-- radio and tasks -->
      <div v-if="phase === 'fly'" class="radio" aria-live="polite"><transition-group name="fade"><p v-for="x in log" :key="x.k"><b>{{ t('sim.who.' + x.who) }}</b> {{ L(x.text) }}</p></transition-group></div>
      <ul v-if="phase === 'fly' && ui.obj.length" class="obj"><li v-for="(o, i) in shownObj" :key="i" :class="o.state"><q-icon :name="o.state === 'done' ? 'sym_r_check' : o.state === 'failed' ? 'sym_r_close' : 'sym_r_chevron_right'" size="18px" /><span>{{ L(o.t) }}<em v-if="o.timer != null" class="num"> {{ Math.ceil(o.timer) }}</em><small v-if="o.hint && o.state === 'now'">{{ L(o.hint) }}</small></span></li></ul>

      <!-- controls -->
      <template v-if="phase === 'fly' && !paused">
        <div class="tl"><button class="ic" :aria-label="t('sim.paused')" @click="act('pause')"><q-icon name="sym_r_pause" size="26px" /></button><button class="ic" :aria-label="t('sim.act.view')" @click="act('view')"><q-icon name="sym_r_videocam" size="26px" /></button></div>
        <div class="sys">
          <button v-for="b in systems" :key="b.id" :class="{ on: b.on }" @click="act(b.id)">{{ b.label }}<small v-if="b.val" class="num">{{ b.val }}</small></button>
        </div>
        <div class="thr" :style="{ '--v': ui.ab ? 1 : ui.thr * .86 }" :class="{ ab: ui.ab }" @pointerdown="thrDown" @pointermove="thrMove" @pointerup="thrUp" @pointercancel="thrUp"><i /><b class="num">{{ ui.ab ? t('sim.act.ab') : Math.round(ui.thr * 100) + '%' }}</b><span v-if="ui.hasAb" class="det" /></div>
        <div v-if="coarse" class="ped"><button :aria-label="t('sim.act.yawL')" @pointerdown="yaw(-1)" @pointerup="yaw(0)" @pointerleave="yaw(0)"><q-icon name="sym_r_chevron_left" size="26px" /></button><button :aria-label="t('sim.act.yawR')" @pointerdown="yaw(1)" @pointerup="yaw(0)" @pointerleave="yaw(0)"><q-icon name="sym_r_chevron_right" size="26px" /></button></div>
        <div v-if="coarse" class="stick" @pointerdown="stDown" @pointermove="stMove" @pointerup="stUp" @pointercancel="stUp"><i class="base" :style="{ left: st.x0 + 'px', top: st.y0 + 'px' }"><i :style="{ transform: `translate(${st.x * 46}px, ${st.y * 46}px)` }" /></i></div>
        <div class="wpn">
          <button v-if="ui.gun" class="fire" @pointerdown.prevent="fire(true)" @pointerup="fire(false)" @pointerleave="fire(false)" @pointercancel="fire(false)">{{ ui.camera ? t('sim.act.film') : t('sim.act.fire') }}<small v-if="!ui.camera" class="num">{{ ui.ammo }}</small></button>
          <button v-if="ui.msl != null" :class="{ hot: ui.lock >= 1 }" @click="act('missile')">{{ t('sim.act.missile') }}<small class="num">{{ ui.msl }}</small></button>
          <button v-if="ui.flr" @click="act('flare')">{{ t('sim.act.flare') }}<small class="num">{{ ui.flr }}</small></button>
          <button v-if="ui.photo" class="fire" @click="act('photo')">{{ t('sim.act.photo') }}</button>
          <button v-if="ui.foes > 1" @click="act('target')">{{ t('sim.act.target') }}</button>
        </div>
      </template>

      <!-- briefing, pause, debrief -->
      <transition name="fade">
        <div v-if="phase !== 'fly' || paused" class="veil">
          <div class="card pan">
            <template v-if="phase === 'error'"><h2>{{ t('sim.noWebgl') }}</h2><q-btn unelevated class="btn-key" :label="t('back')" @click="$emit('quit')" /></template>
            <template v-else-if="phase === 'brief'">
              <h2>{{ L(m.title) }}</h2><p class="lead">{{ L(m.brief) }}</p>
              <ul v-if="m.goals.length" class="goals"><li v-for="(g, i) in m.goals" :key="i">{{ L(g) }}</li></ul>
              <details :open="!coarse && !seenKeys"><summary>{{ t('sim.controls') }}</summary>
                <p v-if="coarse">{{ t('sim.touchNote') }}</p>
                <dl v-else><template v-for="k in keys" :key="k[0]"><dt>{{ k[1] }}</dt><dd>{{ t('sim.keys.' + k[0]) }}</dd></template></dl><p v-if="!coarse" class="muted">{{ t('sim.pad') }}</p>
              </details>
              <p v-if="coarse && portrait" class="muted">{{ t('sim.rotate') }}</p>
              <div class="bt"><q-btn flat :label="t('back')" @click="$emit('quit')" /><q-btn unelevated class="btn-key" size="lg" :loading="!ready" :label="ground ? t('sim.start') : t('sim.startAir')" @click="go"><template #loading><q-spinner size="20px" class="q-mr-sm" />{{ t('sim.loading') }}</template></q-btn></div>
            </template>
            <template v-else-if="phase === 'done'">
              <h2>{{ t('sim.debrief') }}</h2>
              <div class="db"><GradeStamp :grade="res.grade" /><p><b>{{ res.success ? t('sim.success') : t('sim.failure') }}</b><br v-if="res.reason">{{ L(res.reason) }}</p></div>
              <ul class="nt"><li v-for="(n, i) in res.notes" :key="i"><span>{{ L(n.t) }}</span><b v-if="n.pts" class="num">{{ n.pts > 0 ? '+' + n.pts : '−' + -n.pts }}</b></li></ul>
              <div class="bt"><q-btn class="btn-line" flat :label="t('book.again')" @click="restart" /><q-btn unelevated class="btn-key" :label="t('continue')" @click="$emit('done', res)" /></div>
            </template>
            <template v-else>
              <h2>{{ t('sim.paused') }}</h2><p class="lead">{{ L(m.brief) }}</p>
              <div class="bt stack"><q-btn unelevated class="btn-key" size="lg" :label="t('sim.resume')" @click="act('pause')" /><q-btn class="btn-line" flat :label="t('sim.restart')" @click="restart" /><q-btn flat :label="t('sim.quit')" @click="$emit('quit')" /></div>
            </template>
          </div>
        </div>
      </transition>
    </div>
  </teleport>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { MISSIONS } from '@/sim/missions/index.js'
import { useSettings } from '@/stores/settings.js'
import { useText } from '@/composables/useText.js'
import GradeStamp from '@/components/book/GradeStamp.vue'

const props = defineProps({ mission: { type: String, required: true }, opts: { type: Object, default: () => ({}) } }); const emit = defineEmits(['done', 'quit'])
const { t, L } = useText(); const s = useSettings(); const m = MISSIONS[props.mission]
const gen = ref(0); const cv = ref(null); const hd = ref(null); const phase = ref('brief'); const ready = ref(false); const paused = ref(false); const res = ref(null); const log = ref([]); const ground = ref(false); const portrait = ref(innerHeight > innerWidth)
const coarse = ref(matchMedia('(pointer: coarse)').matches); let seen = false; try { seen = !!sessionStorage.getItem('keys') } catch { /* fine */ } const seenKeys = ref(seen)
const ui = reactive({ thr: 0, ab: false, hasAb: false, gear: true, flaps: 0, brake: false, air: false, chute: false, hasChute: false, onGround: false, ammo: 0, gun: false, msl: null, flr: 0, lock: 0, camera: false, photo: false, foes: 0, obj: [] })
const keys = computed(() => [['stick', t('sim.arrows')], ['rudder', 'Q / E'], ['throttle', 'Shift / Ctrl'], ['gear', 'G'], ['flaps', 'F'], ['brake', 'B'], ['airbrake', 'H'], ...(props.mission === 'takeoff' || props.mission === 'landing' || props.mission === 'aerobatics' ? [] : [['fire', t('sim.space')], ['missile', 'Enter / M'], ['flare', 'X'], ['target', 'T']]), ...(m.photo ? [['photo', 'C']] : []), ...(ui.hasChute ? [['chute', 'U']] : []), ['view', 'V'], ['pause', 'P / Esc']])
const shownObj = computed(() => { const a = ui.obj; if (!coarse.value) return a; const i = a.findIndex((o) => o.state === 'now'); return i < 0 ? a.slice(-1) : a.filter((o) => o.state === 'now').slice(0, 2) })
const systems = computed(() => [{ id: 'gear', label: t('sim.act.gear'), on: ui.gear }, { id: 'flaps', label: t('sim.act.flaps'), on: ui.flaps > 0, val: ui.flaps ? ui.flaps + '/2' : '' }, ui.onGround ? { id: 'brake', label: t('sim.act.brake'), on: ui.brake } : { id: 'airbrake', label: t('sim.act.airbrake'), on: ui.air }, ...(ui.hasChute && (ui.onGround || ui.gear) ? [{ id: 'chute', label: t('sim.act.chute'), on: ui.chute }] : [])])

let view = null; let k = 0; let dead = false; const timers = new Set()
function state (e = {}) {
  if ('paused' in e && phase.value === 'fly') paused.value = e.paused
  const x = view?.sim; if (!x) return; const p = x.player; const c = p.ctl
  Object.assign(ui, { thr: c.throttle, ab: c.ab && !!p.d.ab, hasAb: !!p.d.ab, gear: c.gear, flaps: c.flaps, brake: c.brake, air: c.airbrake, chute: c.chute, hasChute: !!p.d.chuteCd, onGround: p.onGround, ammo: p.ammo, gun: !x.safe && !['takeoff', 'landing', 'aerobatics', 'cripple'].includes(props.mission) && (x.free ? !!p.d.missiles : true), msl: x.safe || x.camera || !p.d.missiles || props.mission === 'cripple' ? null : p.missiles, flr: p.flares, lock: x.lock, camera: x.camera, photo: !!x.mission.photo, foes: x.units.filter((u) => u.side === 'red' && u.alive).length })
  ui.obj = x.objectives.map((o) => ({ ...o }))
}
function radio (e) { const x = { ...e, k: ++k }; log.value = [...log.value.slice(-1), x]; const id = setTimeout(() => { log.value = log.value.filter((y) => y !== x); timers.delete(id) }, 3200 + L(e.text).length * 62); timers.add(id) }
async function boot () {
  ready.value = false
  try {
    const { SimView } = await import('@/sim/view/SimView.js'); await new Promise((resolve) => setTimeout(resolve, 60)); if (dead) return
    view = new SimView({ canvas: cv.value, hud: hd.value, mission: props.mission, opts: { assist: s.assist, ...props.opts }, settings: s, t: (x) => t('sim.' + x), onRadio: radio, onState: state, onFinish: (r) => { res.value = r; paused.value = false; phase.value = 'done' } })
    ground.value = view.sim.player.onGround || view.sim.player.tas < 5; state(); ready.value = true
    if (import.meta.env.DEV || window.__simTest) window.__sim = view
  } catch (e) { console.error(e); phase.value = 'error' }
}
function go () { phase.value = 'fly'; paused.value = false; seenKeys.value = true; try { sessionStorage.setItem('keys', '1') } catch { /* fine */ } view.start() }
/** A disposed WebGL context cannot be reused, so a new key gives the next flight a fresh canvas. */
async function restart () { view?.dispose(); view = null; log.value = []; res.value = null; paused.value = false; phase.value = 'brief'; ready.value = false; gen.value++; await nextTick(); await boot() }
const act = (a) => view?.action(a); const fire = (v) => { if (view) view.input.fire = v }; const yaw = (v) => { if (view) view.input.touch.yaw = v }

const st = reactive({ x0: 0, y0: 0, x: 0, y: 0, id: null })
function rest (el) { st.x0 = el.clientWidth - 96; st.y0 = el.clientHeight - 96 }
function stDown (e) { const r = e.currentTarget.getBoundingClientRect(); st.id = e.pointerId; e.currentTarget.setPointerCapture(e.pointerId); st.x0 = e.clientX - r.left; st.y0 = e.clientY - r.top; st.cx = e.clientX; st.cy = e.clientY; stMove(e) }
function stMove (e) { if (e.pointerId !== st.id || !view) return; let x = (e.clientX - st.cx) / 58; let y = (e.clientY - st.cy) / 58; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l } st.x = x; st.y = y; Object.assign(view.input.touch, { on: true, x, y }) }
function stUp (e) { if (e.pointerId !== st.id) return; st.id = null; st.x = st.y = 0; if (view) Object.assign(view.input.touch, { on: false, x: 0, y: 0 }); rest(e.currentTarget) }
let tid = null
function thrDown (e) { tid = e.pointerId; e.currentTarget.setPointerCapture(tid); thrMove(e) }
function thrMove (e) { if (e.pointerId !== tid || !view) return; const r = e.currentTarget.getBoundingClientRect(); const v = 1 - (e.clientY - r.top) / r.height; const c = view.sim.player.ctl; c.throttle = Math.max(0, Math.min(1, v / 0.86)); c.ab = !!view.sim.player.d.ab && v > 0.93; state() }
function thrUp () { tid = null }
const onTouch = () => { coarse.value = true }; const onSize = () => { portrait.value = innerHeight > innerWidth; const el = document.querySelector('.sim .stick'); if (el) rest(el) }
onMounted(() => { document.documentElement.style.overflow = 'hidden'; window.addEventListener('touchstart', onTouch, { once: true, passive: true }); window.addEventListener('resize', onSize); st.x0 = innerWidth * 0.5 - 96; st.y0 = innerHeight * 0.62 - 96; boot() })
onBeforeUnmount(() => { dead = true; document.documentElement.style.overflow = ''; window.removeEventListener('touchstart', onTouch); window.removeEventListener('resize', onSize); timers.forEach(clearTimeout); view?.dispose(); view = null })
void emit
</script>

<style lang="scss">
.sim { position: fixed; inset: 0; z-index: 5000; background: #0d1c1d; color: #eafff3; touch-action: none; user-select: none; -webkit-user-select: none; font-family: var(--ui); overflow: hidden;
  .gl, .hud { position: absolute; inset: 0; width: 100%; height: 100%; display: block; } .hud { pointer-events: none; }
  button { font: 650 .95rem/1.1 var(--ui); color: inherit; cursor: pointer; touch-action: none; }
  .tl { position: absolute; left: max(12px, env(safe-area-inset-left)); top: max(10px, env(safe-area-inset-top)); display: flex; gap: 8px; }
  .ic, .sys button, .wpn button, .ped button { background: rgba(8, 26, 26, .62); border: 1.5px solid rgba(190, 240, 220, .45); border-radius: 8px; min-height: 46px; padding: 8px 13px; }
  .ic { width: 48px; padding: 0; }
  .sys { position: absolute; right: max(12px, env(safe-area-inset-right)); top: max(10px, env(safe-area-inset-top)); display: flex; flex-direction: column; align-items: stretch; gap: 7px; button { text-align: left; display: flex; gap: 8px; justify-content: space-between; align-items: center; } .on { background: #2f7f7b; border-color: #bff3e4; } small { font-size: 1em; } }
  .thr { position: absolute; left: max(14px, env(safe-area-inset-left)); bottom: 26px; width: 58px; height: min(46vh, 260px); background: rgba(8, 26, 26, .55); border: 1.5px solid rgba(190, 240, 220, .45); border-radius: 10px; touch-action: none; cursor: ns-resize; i { position: absolute; left: 4px; right: 4px; height: 22px; bottom: calc(var(--v) * (100% - 26px) + 2px); background: #eafff3; border-radius: 5px; } b { position: absolute; left: 66px; bottom: calc(var(--v) * (100% - 26px) + 3px); font-size: 1rem; white-space: nowrap; text-shadow: 0 0 4px #000; } .det { position: absolute; left: 0; right: 0; top: 12%; border-top: 2px dashed #ffb43a; } &.ab { i { background: #ff9a3a; } b { color: #ffc27a; } } }
  .ped { position: absolute; left: calc(max(14px, env(safe-area-inset-left)) + 74px); bottom: 26px; display: flex; gap: 8px; button { width: 54px; height: 54px; padding: 0; } }
  .stick { position: absolute; right: 0; bottom: 0; width: 50%; height: 62%; touch-action: none; .base { position: absolute; width: 128px; height: 128px; margin: -64px 0 0 -64px; border: 2px solid rgba(190, 240, 220, .5); border-radius: 50%; background: rgba(8, 26, 26, .28); pointer-events: none; i { position: absolute; inset: 34px; border-radius: 50%; background: rgba(234, 255, 243, .8); } } }
  .wpn { position: absolute; right: max(14px, env(safe-area-inset-right)); bottom: 22px; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 9px; max-width: 420px; pointer-events: none; button { pointer-events: auto; min-width: 74px; min-height: 52px; small { display: block; font-size: 1em; margin-top: 2px; font-weight: 500; } } .fire { background: rgba(170, 34, 24, .8); min-width: 88px; } .hot { background: #ff5a45; color: #fff; border-color: #fff; } }
  &.coarse .wpn { right: calc(max(14px, env(safe-area-inset-right)) + 176px); max-width: 190px; bottom: 18px; }
  .radio { position: absolute; left: 50%; transform: translateX(-50%); top: 66px; width: min(620px, calc(100% - 250px)); display: grid; gap: 6px; pointer-events: none; p { background: rgba(6, 22, 22, .74); border-radius: 6px; padding: 9px 14px; font-size: 1.06rem; line-height: 1.38; b { color: #ffc75a; margin-right: 4px; } } }
  .obj { position: absolute; left: 12px; top: 68px; list-style: none; width: 232px; background: rgba(6, 22, 22, .5); border-radius: 6px; padding: 7px 11px; pointer-events: none; font-size: .98rem; line-height: 1.3; li { display: flex; gap: 6px; padding: 4px 0; opacity: .8; small { display: block; font-size: .95em; font-weight: 450; } em { font-style: normal; color: #ffc75a; margin-left: 5px; } } .now { opacity: 1; font-weight: 680; } .done { color: #8dffc0; } .failed { color: #ff9a8a; } }
  .veil { position: absolute; inset: 0; display: grid; place-items: center; padding: 14px; background: rgba(6, 22, 22, .5); overflow: auto; touch-action: auto; }
  .pan { width: min(100%, 600px); max-height: calc(100dvh - 28px); overflow: auto; user-select: text; button { touch-action: manipulation; } h2 { margin-bottom: 12px; } .lead { font-size: 1.1rem; line-height: 1.5; } .goals { margin: 14px 0 0 1.2em; li { padding: 3px 0; line-height: 1.4; } } details { margin-top: 16px; summary { font-weight: 650; cursor: pointer; padding: 6px 0; } p { line-height: 1.45; margin-top: 6px; } } dl { display: grid; grid-template-columns: auto 1fr; gap: 5px 16px; margin: 8px 0; dt { font-weight: 650; } dd { margin: 0; } } .bt { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin: 20px -20px -20px; padding: 10px 20px 16px; position: sticky; bottom: -20px; background: var(--paper); &.stack { flex-direction: column; } } .db { display: flex; flex-wrap: wrap; gap: 20px; align-items: center; p { flex: 1 1 220px; font-size: 1.1rem; line-height: 1.45; } } .nt { list-style: none; margin-top: 18px; li { display: flex; justify-content: space-between; gap: 14px; padding: 8px 0; border-bottom: 1px solid var(--rule); line-height: 1.35; } } }
}
@media (max-width: 760px), (max-height: 500px) { .sim { .obj { top: 66px; width: 168px; font-size: .92rem; } .sys button { min-height: 44px; padding: 6px 10px; font-size: .88rem; } .radio { p { font-size: .96rem; padding: 7px 11px; } } } }
@media (max-height: 500px) { .sim .radio { left: calc(50% + 6px); width: calc(100% - 376px); top: 58px; } }
@media (max-width: 760px) and (orientation: portrait) { .sim { .radio { top: 20%; width: calc(100% - 24px); } .obj { width: 46%; } .thr { height: 30vh; bottom: 96px; } .ped { left: 12px; bottom: 26px; } &.coarse .wpn { right: 12px; bottom: 208px; max-width: 46%; } .stick { height: 40%; width: 58%; } } }
</style>
