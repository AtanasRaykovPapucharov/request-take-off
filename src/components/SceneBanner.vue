<template>
  <div class="scene" :class="['sky-' + mood]" aria-hidden="true">
    <canvas v-if="on" ref="cv" :class="{ ready }" />
    <slot />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useSettings } from '@/stores/settings.js'

const props = defineProps({ scene: { type: String, required: true }, paused: Boolean })
const s = useSettings(); const cv = ref(null); const ready = ref(false); const failed = ref(false)
const on = computed(() => s.scenes && !failed.value)
const mood = computed(() => /night|cell|office|dark/.test(props.scene) ? 'night' : /dawn|dusk|fire|karvel/.test(props.scene) ? 'warm' : 'day')
let d = null; let gone = false; let timer = 0
async function boot () {
  if (!on.value || d) return
  try {
    const { Diorama } = await import('@/sim/view/Diorama.js'); if (gone || !cv.value) return
    d = new Diorama(cv.value, s.quality); if (window.__simTest) window.__dio = d; show()
  } catch (e) { console.warn('3D scene unavailable', e); failed.value = true }
}
function show () { if (!d) return; ready.value = false; clearTimeout(timer); timer = setTimeout(() => { if (!d) return; try { d.show(props.scene); d.tick(0.016); ready.value = true } catch (e) { console.warn(e); failed.value = true } }, 60) }
onMounted(boot); onBeforeUnmount(() => { gone = true; clearTimeout(timer); d?.dispose(); d = null })
watch(() => props.scene, show); watch(() => props.paused, (p) => { if (d) d.run = !p })
watch(on, async (v) => { if (!v) { d?.dispose(); d = null; ready.value = false } else { await nextTick(); boot() } })
defineExpose({ get diorama () { return d } })
</script>

<style lang="scss">
.scene { position: relative; overflow: hidden; background: linear-gradient(#2465b4, #c5dcea 70%, #9db26a 71%); &.sky-night { background: linear-gradient(#050b18, #1a2a40); } &.sky-warm { background: linear-gradient(#30507c, #f0b087 72%, #4a4a4e 73%); }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; opacity: 0; transition: opacity .5s; &.ready { opacity: 1; } }
}
</style>
