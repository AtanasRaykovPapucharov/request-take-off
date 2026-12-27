<template>
  <q-page class="wrap sett"><div class="page-head"><h1>{{ t('settings.title') }}</h1></div>
    <div class="grid2">
      <section class="card"><p class="h">{{ t('settings.language') }}</p><div class="seg" role="group"><button :aria-pressed="s.locale === 'bg'" @click="s.locale = 'bg'">Български</button><button :aria-pressed="s.locale === 'en'" @click="s.locale = 'en'">English</button></div>
        <p class="h">{{ t('settings.mode') }}</p><div class="seg" role="group"><button :aria-pressed="!s.dark" @click="s.dark = false"><q-icon name="sym_r_light_mode" size="20px" /> {{ t('settings.light') }}</button><button :aria-pressed="s.dark" @click="s.dark = true"><q-icon name="sym_r_dark_mode" size="20px" /> {{ t('settings.dark') }}</button></div>
        <p class="h">{{ t('settings.design') }}</p><div class="ds"><button v-for="d in DESIGNS" :key="d" :class="'d-' + d" :aria-pressed="s.design === d" @click="s.design = d"><i /><span>{{ t('settings.designs.' + d) }}</span></button></div>
        <label class="h" for="txt">{{ t('settings.text') }}</label><q-slider id="txt" v-model="s.text" :min="0.85" :max="1.6" :step="0.05" color="" :aria-label="t('settings.text')" /><p class="smp">{{ t('settings.sample') }}</p></section>
      <section class="card"><p class="h">{{ t('settings.assist') }}</p><AssistPicker />
        <p class="h">{{ t('settings.view') }}</p><div class="seg" role="group"><button v-for="v in ['cockpit', 'chase']" :key="v" :aria-pressed="s.view === v" @click="s.view = v">{{ t('settings.views.' + v) }}</button></div>
        <label class="h" for="sens">{{ t('settings.sens') }}</label><q-slider id="sens" v-model="s.sensitivity" :min="0.5" :max="1.3" :step="0.05" color="" :aria-label="t('settings.sens')" />
        <Tg v-model="s.aids" :a="t('settings.aids')" :b="t('settings.aidsX')" /><Tg v-model="s.invert" :a="t('settings.invert')" :b="t('settings.invertX')" /><Tg v-model="s.shake" :a="t('settings.shake')" /></section>
      <section class="card"><label class="h" for="vol">{{ t('settings.sound') }}</label><q-slider id="vol" v-model="s.volume" :min="0" :max="1" :step="0.05" color="" :aria-label="t('settings.sound')" />
        <p class="h">{{ t('settings.quality') }}</p><div class="seg" role="group"><button v-for="q in ['low', 'medium', 'high']" :key="q" :aria-pressed="s.quality === q" @click="s.quality = q">{{ t('settings.q.' + q) }}</button></div><Tg v-model="s.scenes" :a="t('settings.scenes')" :b="t('settings.scenesX')" /></section>
      <section class="card gf"><p class="h">{{ t('settings.gift') }}</p><p class="muted">{{ t('settings.giftX') }}</p><q-input for="g1" v-model="g.to" outlined stack-label :label="t('settings.to')" maxlength="40" /><q-input for="g2" v-model="g.text" outlined stack-label autogrow :label="t('settings.words')" maxlength="280" /><q-input for="g3" v-model="g.from" outlined stack-label :label="t('settings.from')" maxlength="60" /><q-btn flat class="btn-line" :label="t('settings.preview')" @click="show" /></section>
    </div>
    <p class="about">{{ t('settings.about') }}</p>
  </q-page>
</template>
<script setup>
import { reactive, watch, h } from 'vue'
import { useRouter } from 'vue-router'
import { QToggle } from 'quasar'
import { useI18n } from 'vue-i18n'
import { useSettings, DESIGNS } from '@/stores/settings.js'
import { useDedication } from '@/composables/useDedication.js'
import AssistPicker from '@/components/AssistPicker.vue'
const { t } = useI18n(); const s = useSettings(); const router = useRouter(); const ded = useDedication(); const g = reactive({ ...ded.value }); watch(g, (v) => { s.gift = { ...v } })
const show = () => { s.giftSeen = false; router.push({ name: 'menu', query: { gift: '1' } }) }
const Tg = (p, { emit }) => h('div', { class: 'tg' }, [h('span', [h('b', p.a), p.b ? h('small', p.b) : null]), h(QToggle, { modelValue: p.modelValue, 'aria-label': p.a, 'onUpdate:modelValue': (v) => emit('update:modelValue', v) })]); Tg.props = ['modelValue', 'a', 'b']; Tg.emits = ['update:modelValue']
</script>
<style lang="scss">.sett { .h { display: block; font-weight: 700; font-size: 1.08rem; margin: 20px 0 8px; &:first-child { margin-top: 0; } } .seg .q-icon { vertical-align: -4px; } .smp { font: 400 calc(1.13rem * var(--text-scale, 1))/1.6 var(--read); min-height: 5em; } .tg { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 9px 0; small { display: block; font-size: .97rem; color: var(--soft); } } .gf { .q-field { margin-top: 12px; } .q-btn { margin-top: 14px; } } .about { color: var(--on-bg); margin-top: 20px; max-width: 78ch; line-height: 1.5; }
  .ds { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; button { font: 600 1rem var(--ui); color: var(--ink); background: none; border: 0; padding: 6px; cursor: pointer; text-align: left; border-radius: 6px; box-shadow: inset 0 0 0 1px var(--rule); i { display: block; height: 62px; margin-bottom: 6px; border-radius: 3px; } &[aria-pressed=true] { box-shadow: inset 0 0 0 3px var(--key); } } .d-logbook i { background: linear-gradient(90deg, transparent 14%, #b8231f 14% 15.500%, transparent 15.500%), repeating-linear-gradient(#f2f5ef 0 11px, #a9beb6 11px 12px); } .d-cockpit i { background: radial-gradient(circle at 26% 50%, #111 0 18px, transparent 19px), radial-gradient(circle at 74% 50%, #111 0 18px, transparent 19px), #3d8f88; } .d-chart i { background: linear-gradient(118deg, transparent 48%, #9c1f6b 48% 51%, transparent 51%), radial-gradient(circle at 80% 20%, #a4cadb 0 42%, transparent 43%), #e8f0d1; } .d-blueprint i { background: linear-gradient(#5479b4 1px, transparent 1px) 0 0 / 12px 12px, linear-gradient(90deg, #5479b4 1px, transparent 1px) 0 0 / 12px 12px, #123a73; } } }</style>
