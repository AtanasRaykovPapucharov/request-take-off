<template>
  <section class="quiz">
    <template v-if="!done">
      <p class="muted num">{{ t('quiz.q', { n: i + 1, of: list.length }) }}</p>
      <h3>{{ L(q.q) }}</h3>
      <div class="opts" role="group">
        <button v-for="o in opts" :key="o.k" :class="{ ok: picked != null && o.k === 0, bad: picked === o.k && o.k !== 0, off: hidden.includes(o.k) }" :disabled="picked != null || hidden.includes(o.k)" @click="pick(o.k)">
          <span>{{ L(o.t) }}</span><q-icon v-if="picked != null && o.k === 0" name="sym_r_check" size="22px" /><q-icon v-else-if="picked === o.k" name="sym_r_close" size="22px" />
        </button>
      </div>
      <div v-if="picked != null" class="why" aria-live="polite"><b>{{ picked === 0 ? t('quiz.right') : t('quiz.wrong') }}.</b> {{ L(q.why) }}</div>
      <div class="acts">
        <q-btn v-if="hint && !hinted && picked == null" flat icon="sym_r_lightbulb" :label="t('quiz.hint')" @click="useHint" />
        <q-btn v-if="picked != null" unelevated class="btn-key" :label="i + 1 < list.length ? t('next') : t('quiz.finish')" @click="step" />
      </div>
    </template>
    <template v-else>
      <GradeStamp :grade="grade" /><p class="res">{{ t('quiz.result', { n: right, of: list.length }) }}</p>
      <div class="acts"><q-btn class="btn-line" flat :label="t('book.again')" @click="reset" /><q-btn unelevated class="btn-key" :label="t('book.accept')" @click="$emit('done', grade)" /></div>
    </template>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue'
import GradeStamp from './GradeStamp.vue'
import { QUIZZES, QUESTIONS } from '@/content/quizzes.js'
import { useText } from '@/composables/useText.js'

const props = defineProps({ id: { type: String, required: true }, hint: Boolean }); defineEmits(['done'])
const { t, L } = useText()
const shuffle = (a) => { const b = [...a]; for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [b[k], b[j]] = [b[j], b[k]] } return b }
const make = () => { const z = QUIZZES[props.id]; const own = shuffle(QUESTIONS.filter((x) => x.topic === z.topic[0])); const rest = shuffle(QUESTIONS.filter((x) => z.topic.slice(1).includes(x.topic))); return shuffle([...own, ...rest].slice(0, z.count)) }
const mix = () => shuffle([0, 1, 2, 3])
const list = ref(make()); const order = ref(mix()); const i = ref(0); const picked = ref(null); const right = ref(0); const done = ref(false); const hidden = ref([]); const hinted = ref(false)
const q = computed(() => list.value[i.value]); const opts = computed(() => order.value.map((k) => ({ k, t: q.value.a[k] })))
const grade = computed(() => Math.max(2, Math.round((2 + 4 * right.value / list.value.length) * 100) / 100))
function pick (k) { picked.value = k; if (k === 0) right.value++ }
function step () { if (i.value + 1 < list.value.length) { i.value++; picked.value = null; hidden.value = []; order.value = mix() } else done.value = true }
function useHint () { hinted.value = true; hidden.value = shuffle([1, 2, 3]).slice(0, 2) }
function reset () { list.value = make(); order.value = mix(); i.value = 0; picked.value = null; right.value = 0; done.value = false; hidden.value = [] }
</script>

<style lang="scss">
.quiz { h3 { font: 650 1.3rem/1.3 var(--ui); margin: 6px 0 16px; }
  .opts { display: grid; gap: 8px; button { display: flex; justify-content: space-between; align-items: center; gap: 12px; text-align: left; font: 500 1.05rem/1.35 var(--ui); color: var(--ink); background: var(--tint); border: 0; box-shadow: inset 0 0 0 1px var(--rule); border-radius: var(--r); padding: 13px 16px; min-height: 52px; cursor: pointer; &:hover:not(:disabled) { box-shadow: inset 0 0 0 2px var(--key); } &:disabled { cursor: default; } &.ok { background: #1f7a4d; color: #fff; } &.bad { background: #b8231f; color: #fff; } &.off { opacity: .3; text-decoration: line-through; } } }
  .why { margin-top: 14px; font-size: 1.04rem; line-height: 1.5; }
  .acts { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px; margin-top: 18px; min-height: 46px; }
  .res { font-size: 1.15rem; margin-top: 12px; }
}
</style>
