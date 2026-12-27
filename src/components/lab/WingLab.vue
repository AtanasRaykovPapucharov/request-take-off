<template>
  <div class="lab winglab">
    <div class="view" ref="box"><canvas ref="cv" /></div>
    <div class="side">
      <label for="aoa"><b>{{ t('wing.alpha') }}: <span class="num">{{ a.toFixed(0) }}°</span></b></label>
      <q-slider id="aoa" v-model="a" :min="-6" :max="24" :step="0.5" color="" :aria-label="t('wing.alpha')" />
      <q-toggle v-model="flap" color="" :label="t('wing.flaps')" />
      <p class="say" aria-live="polite">{{ say }}</p>
      <svg viewBox="0 0 320 170" role="img" :aria-label="t('wing.lift')"><path d="M36 10V140H312" fill="none" stroke="currentColor" stroke-width="1.5" /><path :d="curve(cl, 1.95)" fill="none" stroke="var(--key)" stroke-width="3" /><path :d="curve(cd, .75)" fill="none" stroke="var(--mark)" stroke-width="3" stroke-dasharray="7 5" /><circle :cx="X(a)" :cy="Y(cl(a), 1.95)" r="7" fill="var(--key)" /><circle :cx="X(a)" :cy="Y(cd(a), .75)" r="6" fill="var(--mark)" /><g fill="currentColor" font-size="13" text-anchor="middle"><text v-for="v in [0, 5, 10, 15, 20]" :key="v" :x="X(v)" y="157">{{ v }}°</text></g></svg>
      <p class="lg"><b style="color: var(--key)">{{ t('wing.lift') }}</b><b style="color: var(--mark)">{{ t('wing.drag') }}</b></p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n(); const a = ref(4); const flap = ref(false); const cv = ref(null); const box = ref(null); const CR = 15
const sm = (p, q, v) => { const x = Math.max(0, Math.min(1, (v - p) / (q - p))); return x * x * (3 - 2 * x) }
const cl = (x) => { const c = CR - (flap.value ? 2 : 0); const k = sm(c - 2, c + 5, x); return (0.12 + 0.092 * x) * (1 - k) + 0.72 * k + (flap.value ? 0.6 * (1 - k * 0.6) : 0) }
const cd = (x) => 0.03 + 0.05 * cl(x) ** 2 + (flap.value ? 0.05 : 0) + 0.38 * sm(CR - 4, 24, x)
const X = (v) => 36 + (v + 6) / 30 * 272; const Y = (v, m) => 140 - Math.max(-0.17, v / m) * 126
const curve = (f, m) => { let d = ''; for (let x = -6; x <= 24; x += 0.5) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x), m).toFixed(1); return d }
const say = computed(() => { const c = CR - (flap.value ? 2 : 0); return a.value < -1.5 ? t('wing.neg') : a.value > c + 1 ? t('wing.stalled') : a.value > c - 4 ? t('wing.near') : t('wing.attached') })

/* Exact potential flow round a Joukowski aerofoil; past the critical angle the wake is disturbed. */
let raf = 0; let ro; const cx = -0.09; const cy = 0.085; const R = Math.hypot(1 - cx, cy); const P = []
const seed = (p, all) => { p.x = all ? -4 + Math.random() * 8 : -4; p.y = -2.4 + Math.random() * 4.8; p.h = []; p.j = 0 }
onMounted(() => {
  const c = cv.value; const g = c.getContext('2d'); let w = 1; let h = 1; const dpr = Math.min(2, devicePixelRatio || 1)
  ro = new ResizeObserver(() => { w = box.value.clientWidth; h = box.value.clientHeight; c.width = w * dpr; c.height = h * dpr }); ro.observe(box.value)
  for (let i = 0; i < 260; i++) { const p = {}; seed(p, true); P.push(p) }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let n = 0
  const frame = () => {
    raf = requestAnimationFrame(frame); if (still && n++ > 140) return
    const al = a.value * Math.PI / 180; const crit = CR - (flap.value ? 2 : 0); const st = sm(crit - 2, crit + 4, a.value); const beta = Math.asin(cy / R) + (flap.value ? 0.16 : 0); const Gm = 2 * R * Math.sin(al + beta) * (1 - st * 0.55); const S = Math.min(w / 6.6, h / 4)
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0e2a2c'; g.fillRect(0, 0, w, h); g.translate(w / 2, h * 0.52)
    // the wing is drawn pitched up; the wind stays horizontal
    const px = (x, y) => { const rx = x * Math.cos(al) + y * Math.sin(al); const ry = -x * Math.sin(al) + y * Math.cos(al); return [rx * S, -ry * S] }
    g.lineWidth = 1.7; g.lineCap = 'round'
    for (const p of P) {
      let v = 1
      for (let k = 0; k < 2; k++) {
        // circle plane, relative to the circle centre
        const X0 = p.x - cx; const Y0 = p.y - cy; const r2 = X0 * X0 + Y0 * Y0; if (r2 < R * R * 1.0004) { seed(p); break }
        // W' = e^{-ia} - R²e^{ia}/z² + iΓ/z
        const c2 = Math.cos(al); const s2 = Math.sin(al); const ix = X0 / r2; const iy = -Y0 / r2; const i2x = ix * ix - iy * iy; const i2y = 2 * ix * iy
        const ux = c2 - R * R * (c2 * i2x - s2 * i2y) - Gm * iy; const uy = -s2 - R * R * (c2 * i2y + s2 * i2x) + Gm * ix
        const zr = p.x * p.x + p.y * p.y; const zx = (p.x * p.x - p.y * p.y) / (zr * zr); const zy = -2 * p.x * p.y / (zr * zr); const dx = 1 - zx; const dy = -zy; const m2 = Math.max(0.02, dx * dx + dy * dy)
        v = Math.hypot(ux, uy) / Math.sqrt(m2); const dt = 0.015
        p.x += ux / m2 * dt; p.y += -uy / m2 * dt
        const q = 1 / (p.x * p.x + p.y * p.y); const wx = p.x + p.x * q; const wy = p.y - p.y * q
        const wake = st > 0 && wx > 0.2 - st * 1.6 && wy > -0.12 && wy < 0.25 + st * (0.55 + (wx + 1.5) * 0.24) ? st : 0; if (wake) { p.x += (Math.random() - 0.62) * 0.05 * wake; p.y += (Math.random() - 0.5) * 0.1 * wake } p.j = wake
        p.h.push(wx, wy); if (p.h.length > 84) p.h.splice(0, 2)
      }
      if (p.x > 4.2 || Math.abs(p.y) > 3.4) seed(p)
      if (p.h.length > 3) { const f = Math.max(0, Math.min(1, (v - 0.5) / 1.3)); g.strokeStyle = p.j > 0.3 ? 'rgba(255,120,90,.8)' : `rgba(${Math.round(120 + f * 135)},${Math.round(200 + f * 40)},${Math.round(210 - f * 60)},.78)`; g.beginPath(); for (let i = 0; i < p.h.length; i += 2) { const [q, z] = px(p.h[i], p.h[i + 1]); i ? g.lineTo(q, z) : g.moveTo(q, z) } g.stroke() }
    }
    g.beginPath(); for (let i = 0; i <= 90; i++) { const th = i / 90 * Math.PI * 2; const zx = cx + R * Math.cos(th); const zy = cy + R * Math.sin(th); const q = 1 / (zx * zx + zy * zy); let wx = zx + zx * q; let wy = zy - zy * q; if (flap.value && wx > 1.1) { const d = wx - 1.1; wy -= d * 0.55; wx -= d * 0.12 } const [X1, Y1] = px(wx, wy); i ? g.lineTo(X1, Y1) : g.moveTo(X1, Y1) } g.closePath(); g.fillStyle = '#d9dfd8'; g.fill(); g.strokeStyle = '#6c7b77'; g.lineWidth = 2; g.stroke()
    const arrow = (x, y, dx, dy, col) => { g.strokeStyle = g.fillStyle = col; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke(); const an = Math.atan2(dy, dx); g.beginPath(); g.moveTo(x + dx + Math.cos(an) * 13, y + dy + Math.sin(an) * 13); g.lineTo(x + dx + Math.cos(an + 2.3) * 11, y + dy + Math.sin(an + 2.3) * 11); g.lineTo(x + dx + Math.cos(an - 2.3) * 11, y + dy + Math.sin(an - 2.3) * 11); g.fill() }
    const o = px(-0.9, 0.05); arrow(o[0], o[1], 0, -cl(a.value) * S * 0.75, '#7ff0c0'); arrow(o[0], o[1], cd(a.value) * S * 2.2 + 4, 0, '#ff8a70')
  }
  frame()
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); ro?.disconnect() })
</script>
<style lang="scss">.winglab { .say { min-height: 6.2em; margin: 10px 0; } svg { width: 100%; display: block; } .lg { display: flex; gap: 20px; } }</style>
