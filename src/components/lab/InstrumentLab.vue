<template>
  <div class="lab instr">
    <div class="view" ref="box"><canvas ref="cv" /></div>
    <div class="side">
      <p class="task"><b>{{ solved ? t('instr.ok') : t('instr.task', { t: tm('instr.tasks')[k] ? rt(tm('instr.tasks')[k]) : '' }) }}</b></p>
      <template v-for="x in sl" :key="x[0]"><label :for="'i' + x[0]">{{ t('instr.' + x[0]) }}: <b class="num">{{ v[x[0]] }}{{ x[4] }}</b></label><q-slider :id="'i' + x[0]" v-model="v[x[0]]" :min="x[1]" :max="x[2]" :step="x[3]" color="" :aria-label="t('instr.' + x[0])" /></template>
      <p>{{ t('instr.explain') }}</p>
      <ul><li v-for="n in ['speed', 'alt', 'aoa', 'vsi']" :key="n">{{ t('instr.names.' + n) }}</li></ul>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { gauges } from '@/sim/view/gauges.js'
import { AIRCRAFT } from '@/sim/core/aircraft-data.js'
import { isa } from '@/sim/core/atmosphere.js'

const { t, tm, rt, locale } = useI18n(); const cv = ref(null); const box = ref(null); const v = reactive({ bank: 0, pitch: 0, speed: 400, alt: 1500 }); const sl = [['bank', -90, 90, 1, '°'], ['pitch', -30, 30, 1, '°'], ['speed', 180, 900, 10, ''], ['alt', 0, 9000, 50, '']]
const k = ref(0); const solved = ref(false); const near = (a, b, e) => Math.abs(a - b) <= e; let timer = 0
const test = [() => near(v.bank, 30, 4) && near(v.pitch, 0, 4), () => near(v.bank, -45, 5) && near(v.pitch, 10, 3), () => near(v.bank, 0, 4) && near(v.pitch, -15, 3)]
let ro
function western (g, x, y, r) {
  g.save(); g.translate(x, y); g.fillStyle = '#0c0f10'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); const R = r * 0.84; g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); g.rotate(-v.bank * Math.PI / 180); const q = v.pitch * R / 42
  g.fillStyle = '#5fa3c4'; g.fillRect(-r * 2, -r * 3, r * 4, r * 3 + q); g.fillStyle = '#7a4f31'; g.fillRect(-r * 2, q, r * 4, r * 3); g.strokeStyle = '#fff'; g.lineWidth = r * 0.02; for (let d = -30; d <= 30; d += 10) { const w = d ? R * 0.2 : R * 1.4; g.beginPath(); g.moveTo(-w, q - d * R / 42); g.lineTo(w, q - d * R / 42); g.stroke() } g.restore()
  g.strokeStyle = '#ffb43a'; g.lineWidth = r * 0.055; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * 0.6, 0); g.lineTo(-r * 0.22, 0); g.moveTo(r * 0.6, 0); g.lineTo(r * 0.22, 0); g.moveTo(r * 0.02, 0); g.arc(0, 0, r * 0.02, 0, 7); g.stroke(); g.restore()
}
function draw () {
  const c = cv.value; if (!c) return; const W = box.value.clientWidth; const H = box.value.clientHeight; const D = Math.min(2, devicePixelRatio || 1); c.width = W * D; c.height = H * D; const g = c.getContext('2d'); g.scale(D, D); g.fillStyle = '#3d8f88'; g.fillRect(0, 0, W, H)
  const d = AIRCRAFT.l39; const V = v.speed / 3.6; const ro0 = 1.225; const nz = Math.min(6, 1 / Math.max(0.17, Math.cos(v.bank * Math.PI / 180))); const al = Math.min(24, ((nz * 4400 * 9.81 / (0.5 * ro0 * V * V * d.S)) - d.cl0) / d.cla * 57.3)
  const ac = { type: 'l39', d, ias: v.speed, pos: { y: v.alt }, pitch: v.pitch, bank: v.bank, heading: 100, vel: { y: V * Math.sqrt(ro0 / isa(v.alt).rho) * Math.sin(v.pitch * Math.PI / 180) }, alpha: al, nz }
  const tall = H > W * 0.95; const f = `600 ${Math.max(13, Math.min(17, W / 34))}px "Sofia Sans Variable", sans-serif`; g.textAlign = 'center'
  const r1 = tall ? Math.min(W / 4.4, H / 6) : Math.min(W / 5.2, H / 4.6); const y1 = r1 * 1.22 + 6; gauges.adi(g, W * 0.27, y1, r1, ac); western(g, W * 0.73, y1, r1); g.fillStyle = '#04201e'; g.font = f; const wrap = (s, x, y) => { const w = s.split(' '); g.fillText(w[0], x, y); g.fillText(w.slice(1).join(' '), x, y + 18) }; wrap(t('instr.soviet'), W * 0.27, y1 + r1 + 20); wrap(t('instr.western'), W * 0.73, y1 + r1 + 20)
  const y2 = y1 + r1 + 52; const left = H - y2 - 8; if (tall && left > W * 0.62) { const r = Math.min(W / 4.6, left / 4.3); [['speed', 0.27, 0], ['alt', 0.73, 0], ['aoa', 0.27, 1], ['vsi', 0.73, 1]].forEach(([n, x, j]) => gauges[n](g, W * x, y2 + r + j * r * 2.1, r, ac)) } else { const r = Math.min(W / 8.8, left / 2.05); ['speed', 'alt', 'aoa', 'vsi'].forEach((n, i) => gauges[n](g, W * (0.125 + i * 0.25), y2 + left / 2, r, ac)) }
}
watch(v, () => { draw(); if (!solved.value && test[k.value]()) { solved.value = true; timer = setTimeout(() => { solved.value = false; k.value = (k.value + 1) % 3 }, 1600) } }); watch(locale, draw)
onMounted(() => { ro = new ResizeObserver(draw); ro.observe(box.value); document.fonts?.ready.then(draw) }); onBeforeUnmount(() => { ro?.disconnect(); clearTimeout(timer) })
</script>
<style lang="scss">.instr { .view { min-height: 58vh; } .task { font-size: 1.15rem; padding: 12px 14px; background: var(--tint); margin-bottom: 14px; border-radius: var(--r); } label { display: block; } ul { margin: 12px 0 0 1.1em; li { padding: 4px 0; line-height: 1.45; } } }</style>
