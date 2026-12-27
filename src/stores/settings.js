import { defineStore } from 'pinia'
import { Dark } from 'quasar'

export const DESIGNS = ['logbook', 'cockpit', 'chart', 'blueprint']

const weak = typeof navigator !== 'undefined' && ((navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3)
const touch = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

export const useSettings = defineStore('settings', {
  persist: 'settings',
  state: () => ({
    locale: 'bg', dark: typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches, design: 'logbook', text: 1,
    quality: weak ? 'low' : touch ? 'medium' : 'high', scenes: true, volume: 0.7,
    assist: 'standard', view: 'cockpit', aids: true, invert: false, sensitivity: 1, shake: true,
    gift: null, giftSeen: false
  }),
  actions: {
    apply () {
      Dark.set(this.dark)
      const b = document.body; for (const d of DESIGNS) b.classList.toggle('design-' + d, d === this.design)
      document.documentElement.lang = this.locale; document.documentElement.style.setProperty('--text-scale', this.text)
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', this.dark ? '#0f2928' : '#3d8f88')
    }
  }
})
