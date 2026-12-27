<template>
  <div class="lab manlab">
    <div class="view" ref="box"><canvas ref="cv" /><div class="ctl"><q-btn unelevated class="btn-key" :icon="run ? 'sym_r_pause' : 'sym_r_play_arrow'" :aria-label="run ? t('man.pause') : t('man.play')" @click="run = !run" /><q-slider v-model="u" :min="0" :max="1" :step="0.001" color="" :aria-label="t('man.play')" @update:model-value="run = false" /></div><ul class="who"><li v-for="w in who" :key="w.k"><i :style="{ background: w.c }" />{{ t('man.' + w.k) }}</li></ul></div>
    <div class="side"><div class="seg list" role="group"><button v-for="m in list" :key="m.id" :aria-pressed="id === m.id" @click="id = m.id">{{ L(m.t) }}</button></div><h3 class="q-mt-md">{{ L(cur.t) }}</h3><p>{{ L(cur.x) }}</p></div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildAircraft } from '@/sim/view/models.js'
import { skyEnv } from '@/sim/view/environment.js'
import { MANEUVERS } from '@/content/labs.js'
import { useText } from '@/composables/useText.js'

const props = defineProps({ group: { type: String, default: 'aero' } }); const { t, L } = useText()
const list = computed(() => MANEUVERS.filter((m) => m.group === props.group)); const id = ref(list.value[0].id); const cur = computed(() => MANEUVERS.find((m) => m.id === id.value)); const run = ref(true); const u = ref(0); const cv = ref(null); const box = ref(null); const who = ref([])
const V = (x, y, z) => new THREE.Vector3(x, y, z); const COL = { you: '#ffd166', foe: '#ff6a52', mate: '#7cc4ff' }
const arc = (cx, cy, cz, r, a0, a1, n, f) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return f(cx, cy, cz, r, a) })
const vert = (cx, cy, cz, r, a) => V(cx + r * Math.sin(a), cy - r * Math.cos(a), cz); const flat = (cx, cy, cz, r, a) => V(cx + r * Math.sin(a), cy, cz + r * Math.cos(a))
const line = (a, b, n) => Array.from({ length: n }, (_, i) => a.clone().lerp(b, i / n))
/** Travel runs along +X. Every figure is a list of points; the bank follows from the curvature. */
const PATH = {
  loop: () => [['you', [...line(V(-22, 2, 0), V(0, 2, 0), 6), ...arc(0, 11, 0, 9, 0, 360, 28, vert), ...line(V(4, 2, 0), V(22, 2, 0), 5)]]],
  immelmann: () => [['you', [...line(V(-22, 2, 0), V(0, 2, 0), 6), ...arc(0, 11, 0, 9, 0, 180, 14, vert), ...line(V(-4, 20, 0), V(-26, 20, 0), 6)]]],
  splits: () => [['you', [...line(V(-22, 20, 0), V(0, 20, 0), 7), ...arc(0, 11, 0, 9, 180, 0, 14, vert), ...line(V(-4, 2, 0), V(-26, 2, 0), 6)]]],
  roll: () => [['you', [...line(V(-24, 5, 0), V(-12, 5, 0), 4), ...Array.from({ length: 21 }, (_, i) => { const a = i / 20 * Math.PI * 2; return V(-10 + i, 5 + 4.4 * (1 - Math.cos(a)), 4.4 * Math.sin(a)) }), ...line(V(13, 5, 0), V(26, 5, 0), 4)]]],
  chandelle: () => [['you', [...line(V(-20, 2, 10), V(0, 2, 10), 6), ...Array.from({ length: 15 }, (_, i) => { const a = i / 14 * Math.PI; return V(11 * Math.sin(a), 2 + 11 * (i / 14), 10 * Math.cos(a)) }), ...line(V(-3, 13.4, -10), V(-20, 14, -10), 5)]]],
  highyoyo: () => [['foe', arc(0, 5, 0, 11, 30, 330, 26, flat)], ['you', [V(-15, 5, 16), V(-6, 5, 15), V(2, 7, 13.5), V(8.5, 12, 9), V(11.5, 16, 1), V(9.5, 15.5, -7), V(3, 11, -10.5), V(-4, 7, -10.5), V(-9.5, 5.2, -5.6), V(-11, 5, 0)]]],
  lowyoyo: () => [['foe', arc(0, 14, 0, 11, 80, 370, 26, flat)], ['you', [V(-12, 14, 10), V(-4, 13, 11), V(3, 9.5, 9), V(6.5, 5, 3), V(5.5, 4, -4), V(0, 5.5, -8.5), V(-6, 9.5, -9), V(-10.2, 13, -4), V(-11, 14, 0.5)]]],
  scissors: () => [0, 1].map((k) => [k ? 'foe' : 'you', Array.from({ length: 30 }, (_, i) => { const x = i / 29; return V(-24 + (k ? 50 : 42) * x - (k ? 6 : 0), 8, (k ? -1 : 1) * 6.5 * Math.cos(x * Math.PI * 4.2)) })]),
  break: () => [['you', [...line(V(-14, 7, 0), V(-3, 7, 0), 5), ...arc(-2, 7, -7, 7, 0, 180, 14, flat), ...line(V(-6, 7, -14), V(-16, 7, -14), 4)]], ['foe', [...line(V(-26, 7, 1), V(-10, 7, 1), 5), V(-3, 7, 0.5), V(5, 7, -1), V(13, 7, -4), V(21, 7, -9), V(26, 7, -14)]]],
  sandwich: () => [['you', [...line(V(-10, 7, 0), V(0, 7, 0), 5), ...arc(0, 7, -11, 11, 6, 170, 14, flat), V(-6, 7, -22), V(-14, 7, -22)]], ['foe', [...line(V(-19, 7.5, 1), V(-4, 7.5, 1), 6), ...arc(-1, 7.5, -11, 12, 0, 150, 13, flat), V(0, 7.5, -23)]], ['mate', [V(-22, 12, 20), V(-13, 12, 17), V(-4, 11.5, 13), V(5, 10.5, 7), V(11, 9, 0), V(12.8, 8, -8), V(10.5, 7.7, -16), V(6, 7.6, -21)]]]
}
let r, scene, cam, ctl, raf, ro, set = [], last = 0
function load () {
  for (const x of set) { scene.remove(x.m, x.rib); x.rib.geometry.dispose() } set = []; u.value = 0; run.value = true; const P = PATH[id.value](); who.value = P.map(([k]) => ({ k, c: COL[k] }))
  for (const [k, pts] of P) {
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const N = 240; const p = c.getSpacedPoints(N); const up = []; const a = V(0, 0, 0); let s = V(0, 1, 0)
    for (let i = 0; i <= N; i++) { const q = p[Math.max(0, i - 2)]; const w = p[Math.min(N, i + 2)]; a.copy(q).add(w).addScaledVector(p[i], -2).multiplyScalar(95); a.y += 0.34; s = s.clone().lerp(a.normalize(), 0.13).normalize(); up.push(s) }
    const m = buildAircraft(k === 'foe' ? 'f5' : 'mig21'); m.scale.setScalar(0.24); for (const [w] of m.userData.gear) w.visible = false; scene.add(m)
    const pos = []; const idx = []; for (let i = 0; i <= N; i++) { const d = p[Math.min(N, i + 1)].clone().sub(p[Math.max(0, i - 1)]).normalize(); const rt = d.cross(up[i]).normalize().multiplyScalar(0.62); pos.push(p[i].x + rt.x, p[i].y + rt.y, p[i].z + rt.z, p[i].x - rt.x, p[i].y - rt.y, p[i].z - rt.z); if (i < N) { const j = i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const rib = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: COL[k], transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false })); scene.add(rib); set.push({ m, rib, p, up, N })
  }
}
const M = new THREE.Matrix4(); const X = V(0, 0, 0); const Z = V(0, 0, 0)
function pose () { for (const x of set) { const f = u.value * x.N; const i = Math.min(x.N - 1, Math.floor(f)); const k = f - i; x.m.position.copy(x.p[i]).lerp(x.p[i + 1], k); Z.copy(x.p[Math.max(0, i - 1)]).sub(x.p[Math.min(x.N, i + 2)]).normalize(); X.crossVectors(x.up[i], Z).normalize(); M.makeBasis(X, V(0, 0, 0).crossVectors(Z, X), Z); x.m.quaternion.setFromRotationMatrix(M); x.rib.geometry.setDrawRange(0, i * 6) } }
watch(id, load)
onMounted(() => {
  r = new THREE.WebGLRenderer({ canvas: cv.value, antialias: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.toneMapping = THREE.ACESFilmicToneMapping; scene = new THREE.Scene(); scene.background = new THREE.Color('#1f4d63'); scene.fog = new THREE.Fog('#1f4d63', 60, 130); scene.environment = skyEnv(r, 'day'); scene.environmentIntensity = 0.6
  cam = new THREE.PerspectiveCamera(42, 1, 0.1, 400); cam.position.set(-12, 20, 46); ctl = new OrbitControls(cam, cv.value); ctl.target.set(0, 9, 0); ctl.enableDamping = true; ctl.maxPolarAngle = Math.PI * 0.49; ctl.minDistance = 12; ctl.maxDistance = 90; const l = new THREE.DirectionalLight('#fff4e0', 3); l.position.set(20, 40, 25); scene.add(l, new THREE.HemisphereLight('#d8ecf4', '#4d6a4a', 1)); scene.add(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#3c6a56' }))); const gr = new THREE.GridHelper(200, 40, '#7aa98f', '#558470'); gr.position.y = 0.02; scene.add(gr)
  ro = new ResizeObserver(() => { const w = box.value.clientWidth; const h = box.value.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.9 ? 66 : 42; cam.updateProjectionMatrix() }); ro.observe(box.value); load(); last = performance.now()
  const loop = (n) => { raf = requestAnimationFrame(loop); const dt = Math.max(0, Math.min(0.05, (n - last) / 1000 || 0)); last = n; if (run.value) { u.value += dt / 8.5; if (u.value >= 1) u.value = 0 } pose(); ctl.update(); r.render(scene, cam) }; raf = requestAnimationFrame(loop)
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); ro?.disconnect(); ctl?.dispose(); r?.dispose(); r?.forceContextLoss?.() })
</script>
<style lang="scss">.manlab { .ctl { position: absolute; left: 14px; right: 18px; bottom: 12px; display: flex; gap: 16px; align-items: center; .q-slider { color: #fff; } } .who { position: absolute; left: 14px; top: 12px; list-style: none; color: #fff; font-weight: 600; display: flex; gap: 16px; text-shadow: 0 1px 2px #000; i { display: inline-block; width: 13px; height: 13px; border-radius: 3px; margin-right: 6px; } } }</style>
