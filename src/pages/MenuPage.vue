<template>
  <q-page class="menu">
    <SceneBanner scene="menu" class="bgd" />
    <div class="shade" />
    <transition name="fade">
      <div v-if="gift" class="gift">
        <div class="gift-in">
          <h1>{{ dedication.to }}</h1>
          <p>{{ dedication.text }}</p>
          <p v-if="dedication.from" class="from">{{ dedication.from }}</p>
          <q-btn class="btn-key" unelevated :label="t('gift.open')" @click="closeGift" />
        </div>
      </div>
      <div v-else class="lane">
        <h1 class="ttl">{{ t('title') }}</h1>
        <p class="tag">{{ t('tagline') }}</p>
        <nav>
          <button class="go" @click="start">
            <span>{{ game.started ? t('menu.resume') : t('menu.start') }}</span>
            <small v-if="game.started && entry">{{ L(entry.t) }}</small>
          </button>
          <router-link v-for="i in items" :key="i" :to="{ name: i }" class="it"><b>{{ t('nav.' + i) }}</b><small>{{ t('menu.' + i) }}</small></router-link>
        </nav>
        <div class="tools">
          <q-btn flat no-caps :label="t('menu.lang')" @click="s.locale = s.locale === 'bg' ? 'en' : 'bg'" />
          <q-btn flat round :icon="s.dark ? 'sym_r_light_mode' : 'sym_r_dark_mode'" :aria-label="t('menu.theme')" @click="s.dark = !s.dark" />
        </div>
      </div>
    </transition>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import SceneBanner from '@/components/SceneBanner.vue'
import { useGame } from '@/stores/game.js'
import { useSettings } from '@/stores/settings.js'
import { useText } from '@/composables/useText.js'
import { useDedication } from '@/composables/useDedication.js'
import { ENDINGS } from '@/content/index.js'

const { t, L } = useText(); const game = useGame(); const s = useSettings(); const router = useRouter(); const route = useRoute()
const items = ['academy', 'simulator', 'profile', 'settings']
const entry = computed(() => game.ending ? ENDINGS[game.ending] : game.entry)
const dedication = useDedication(); const gift = ref(!s.giftSeen || route.query.gift === '1')
const closeGift = () => { gift.value = false; s.giftSeen = true }
const start = () => router.push({ name: 'book' })
</script>

<style lang="scss">
.menu { position: relative; display: flex; min-height: 100vh; min-height: 100dvh; color: #fff; overflow: hidden;
  .bgd { position: absolute; inset: 0; }
  .shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(6, 26, 28, .82), rgba(6, 26, 28, .45) 46%, transparent 72%); }
  .lane { position: relative; width: min(100%, 520px); padding: clamp(28px, 8vh, 90px) 24px 24px clamp(24px, 6vw, 84px); display: flex; flex-direction: column; }
  .ttl { font: 800 clamp(4rem, 15vw, 7.6rem)/.84 var(--display); }
  .tag { font-size: 1.25rem; margin: 16px 0 30px; }
  nav { display: flex; flex-direction: column; }
  .go { text-align: left; border: 0; cursor: pointer; background: #c3272b; color: #fff; padding: 16px 20px; margin-bottom: 10px; font: 700 1.35rem/1.15 var(--ui); border-radius: 4px; min-height: 66px; small { display: block; font-size: 1rem; font-weight: 500; margin-top: 3px; } &:hover { background: #d8322f; } }
  .it { display: block; text-decoration: none; padding: 11px 0; border-bottom: 1px solid rgba(255, 255, 255, .28); b { font-size: 1.2rem; font-weight: 650; display: block; } small { font-size: .97rem; opacity: .9; } &:hover b { color: #ffd28a; } }
  .tools { margin-top: 18px; display: flex; gap: 6px; margin-left: -10px; }
  .gift { position: absolute; inset: 0; z-index: 2; background: rgba(6, 26, 28, .55); display: grid; place-items: center; padding: 20px; }
  .gift-in { background: #f2f5ef; color: #17211f; max-width: 560px; padding: clamp(32px, 7vw, 64px) clamp(26px, 6vw, 60px); text-align: center; border-radius: 3px; box-shadow: 0 0 0 1px #17403f, 0 0 0 7px #f2f5ef, 0 0 0 8px #17403f; h1 { font: 700 clamp(2.4rem, 9vw, 3.8rem)/1 var(--display); } p { font: 400 1.25rem/1.6 'Literata Variable', Georgia, serif; margin: 20px 0 28px; } .from { font-style: italic; margin-top: -12px; } .q-btn { background: #17403f !important; color: #fff !important; padding: 4px 26px; } }
}
@media (max-width: 700px) { .menu { .shade { background: linear-gradient(rgba(6, 26, 28, .05) 22%, rgba(6, 26, 28, .88) 44%); } .lane { justify-content: flex-end; padding: 24px 20px 20px; } .tag { margin: 12px 0 18px; } .it { padding: 9px 0; } } }
@media (max-width: 380px) { .menu .ttl { font-size: 3.4rem; } }
</style>
