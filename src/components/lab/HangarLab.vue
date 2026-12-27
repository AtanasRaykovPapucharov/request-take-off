<template>
  <div class="lab hangarlab">
    <div class="view" ref="box"><canvas ref="cv" /><p class="hint">{{ t('hangar.hint') }}</p></div>
    <div class="side">
      <div class="seg" role="group"><button v-for="x in list" :key="x.id" :aria-pressed="type === x.id" @click="type = x.id">{{ short(x) }}</button></div>
      <h3 class="q-mt-md">{{ L(cur.name) }}</h3><p>{{ L(cur.x) }}</p>
      <template v-if="mode === 'types'">
        <p class="tell"><b>{{ t('hangar.tell') }}.</b> {{ L(cur.tell) }}</p>
        <dl><template v-for="[k, u, mx] in rows" :key="k"><dt>{{ t('hangar.' + k) }}</dt><dd><i :style="{ width: num(cur.spec[KEY[k]]) / mx * 100 + '%' }" /><span class="num">{{ dec(cur.spec[KEY[k]]) }} {{ t('hangar.' + u) }}</span></dd></template></dl>
        <q-toggle v-model="sil" color="" :label="s.locale === 'bg' ? 'Само силует' : 'Silhouette only'" />
      </template>
      <template v-else>
        <div class="part" aria-live="polite"><template v-if="part"><b>{{ L(PARTS[part].t) }}</b><p>{{ L(PARTS[part].x) }}</p></template><p v-else class="muted">{{ t('hangar.pick') }}</p></div>
        <div class="chips"><button v-for="p in parts" :key="p" :class="{ on: p === part, seen: seen.has(type + p) }" @click="part = p">{{ L(PARTS[p].t) }}</button></div>
        <div class="acts"><span class="muted num">{{ t('hangar.seen', { n: parts.filter((p) => seen.has(type + p)).length, of: parts.length }) }}</span><q-btn flat class="btn-line" :label="apart ? t('hangar.assemble') : t('hangar.explode')" @click="apart = !apart" /></div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { buildAircraft } from '@/sim/view/models.js'
import { skyEnv } from '@/sim/view/environment.js'
import { PARTS, TYPES } from '@/content/labs.js'
import { useText } from '@/composables/useText.js'
import { useSettings } from '@/stores/settings.js'

const props = defineProps({ mode: { type: String, default: 'hangar' } }); const { t, L, locale } = useText(); const s = useSettings()
const list = computed(() => props.mode === 'types' ? TYPES : TYPES.filter((x) => !x.foe)); const type = ref(props.mode === 'types' ? 'mig21' : 'l39'); const cur = computed(() => TYPES.find((x) => x.id === type.value))
const short = (x) => ({ l39: L({ bg: 'Л-39', en: 'L-39' }), mig21: L({ bg: 'МиГ-21', en: 'MiG-21' }), mig29: L({ bg: 'МиГ-29', en: 'MiG-29' }), f5: 'F-5E', f1: 'Mirage F1' })[x.id]
const KEY = { length: 'len', span: 'span', vmax: 'vmax', climb: 'climb', thrust: 'thrust' }; const rows = [['length', 'm', 18], ['span', 'm', 18], ['vmax', 'kmh', 2500], ['climb', 'ms', 340], ['thrust', 'kn', 170]]; const num = (x) => +x.replace(',', '.'); const dec = (x) => locale.value === 'bg' ? x : x.replace(',', '.')
const cv = ref(null); const box = ref(null); const part = ref(null); const parts = ref([]); const seen = ref(new Set()); const apart = ref(false); const sil = ref(false)
let r, scene, cam, ctl, model, raf, ro, meshes = [], k = 0; const black = new THREE.MeshBasicMaterial({ color: '#0a1112' }); const glow = new THREE.MeshStandardMaterial({ color: '#ff7a3a', emissive: '#ff5a1a', emissiveIntensity: 0.75, roughness: 0.6 }); let bg
function load () {
  if (model) scene.remove(model); part.value = null; apart.value = false; k = 0; model = buildAircraft(type.value, { detail: true }); scene.add(model); meshes = []; const set = new Set(); model.updateMatrixWorld(true)
  model.traverse((m) => { if (!m.isMesh) return; m.userData.mat = m.material; let p = m.userData.part; if (p === 'nozzle' && !m.material.isMeshStandardMaterial) p = m.userData.part = null; if (p && PARTS[p]) { set.add(p); meshes.push(m) }
    const b = new THREE.Box3().setFromObject(m); const c = b.getCenter(new THREE.Vector3()); m.userData.home = m.position.clone(); const o = c.clone(); o.z *= 0.32; o.x *= 0.75; o.y = (c.y + (Math.abs(c.x) < 0.3 ? Math.sign(c.y + 0.01) * 0.5 : 0)) * 1.5; const inv = new THREE.Matrix3().setFromMatrix4(m.parent.matrixWorld).invert(); m.userData.off = o.applyMatrix3(inv) })
  parts.value = Object.keys(PARTS).filter((p) => set.has(p)); paint()
}
function paint () { model?.traverse((m) => { if (m.isMesh && m.userData.mat) m.material = sil.value ? black : part.value && m.userData.part === part.value ? glow : m.userData.mat }); if (scene) scene.background = sil.value ? new THREE.Color('#b9d3dc') : bg }
watch(type, load); watch(sil, paint); watch(part, (p) => { if (p) { seen.value.add(type.value + p); seen.value = new Set(seen.value) } paint() })
onMounted(() => {
  r = new THREE.WebGLRenderer({ canvas: cv.value, antialias: true }); r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = s.quality !== 'low'
  scene = new THREE.Scene(); bg = new THREE.Color('#16302f'); scene.background = bg; scene.environment = skyEnv(r, 'day'); scene.environmentIntensity = 0.5
  cam = new THREE.PerspectiveCamera(38, 1, 0.1, 300); cam.position.set(-11, 5, -15); ctl = new OrbitControls(cam, cv.value); ctl.enableDamping = true; ctl.minDistance = 4; ctl.maxDistance = 40; ctl.maxPolarAngle = Math.PI * 0.62; ctl.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches; ctl.autoRotateSpeed = 0.7; ctl.addEventListener('start', () => { ctl.autoRotate = false })
  const l = new THREE.DirectionalLight('#fff3dd', 3); l.position.set(-8, 14, -9); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13 }); l.shadow.bias = -0.0006; scene.add(l, new THREE.HemisphereLight('#cfe8e4', '#29413f', 0.9))
  const f = new THREE.Mesh(new THREE.CircleGeometry(26, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2c5653', roughness: 0.6 })); f.position.y = -2.05; f.receiveShadow = true; scene.add(f)
  const ring = new THREE.GridHelper(40, 20, '#4f8a85', '#3a6d69'); ring.position.y = -2.03; scene.add(ring)
  ro = new ResizeObserver(() => { const w = box.value.clientWidth; const h = box.value.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.9 ? 56 : 38; cam.updateProjectionMatrix() }); ro.observe(box.value)
  let dn = null; const ray = new THREE.Raycaster(); cv.value.addEventListener('pointerdown', (e) => { dn = [e.clientX, e.clientY] })
  cv.value.addEventListener('pointerup', (e) => { if (props.mode === 'types' || !dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 6) return; const b = cv.value.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); const h = ray.intersectObjects(meshes, false)[0]; if (h) part.value = h.object.userData.part })
  load(); const loop = () => { raf = requestAnimationFrame(loop); k += ((apart.value ? 1 : 0) - k) * 0.08; model.traverse((m) => { if (m.userData.off) m.position.copy(m.userData.home).addScaledVector(m.userData.off, k) }); ctl.update(); r.render(scene, cam) }; loop()
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); ro?.disconnect(); ctl?.dispose(); r?.dispose(); r?.forceContextLoss?.() })
</script>
<style lang="scss">
.hangarlab { .hint { position: absolute; left: 12px; bottom: 10px; color: #d5ebe6; font-size: .95rem; pointer-events: none; text-shadow: 0 1px 3px #000; } .part { min-height: 9.4em; margin: 14px 0; padding: 12px 14px; background: var(--tint); border-radius: var(--r); b { font-size: 1.15rem; } p { margin-top: 4px; } } .chips { display: flex; flex-wrap: wrap; gap: 6px; button { font: 550 .95rem var(--ui); padding: 9px 12px; min-height: 42px; border: 0; background: none; color: var(--ink); box-shadow: inset 0 0 0 1px var(--rule); border-radius: var(--r); cursor: pointer; &.seen { background: var(--tint); } &.on { background: var(--key); color: var(--on-key); } } } .acts { display: flex; justify-content: space-between; align-items: center; margin-top: 14px; gap: 10px; } .tell { margin-top: 12px; }
  dl { margin: 14px 0; display: grid; grid-template-columns: 8.6em minmax(0, 1fr); gap: 8px 10px; align-items: center; dd { margin: 0; position: relative; height: 28px; background: var(--tint); i { position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--key) 38%, var(--tint)); transition: width .35s; } span { position: relative; padding-left: 8px; line-height: 28px; font-weight: 650; } } } }
</style>
