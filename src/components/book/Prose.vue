<template>
  <div class="prose" :lang="locale">
    <template v-for="(p, i) in lines" :key="i">
      <p v-if="p.who" class="tx"><b>{{ p.who }}</b><span>{{ p.text }}</span></p>
      <p v-else>{{ p.text }}</p>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useText } from '@/composables/useText.js'

const props = defineProps({ text: { type: Object, required: true } }); const { L, locale } = useText()
const lines = computed(() => L(props.text).map((s) => { if (!s.startsWith('> ')) return { text: s }; const i = s.indexOf(': '); return { who: s.slice(2, i), text: s.slice(i + 2) } }))
</script>

<style lang="scss">
.prose { font-family: var(--read); font-size: calc(1.13rem * var(--text-scale, 1)); line-height: 1.66; max-width: 66ch; hyphens: manual;
  p + p { margin-top: .95em; }
  .tx { font-family: var(--ui); font-size: .96em; line-height: 1.45; padding: 3px 0 3px 16px; border-left: 3px solid var(--mark); display: grid; gap: 0 10px; grid-template-columns: minmax(0, auto) minmax(0, 1fr); b { color: var(--mark); white-space: nowrap; } }
  .tx + .tx { margin-top: 6px; }
}
@media (max-width: 480px) { .prose .tx { grid-template-columns: minmax(0, 1fr); } }
</style>
