import { defineStore as defineAppStore } from '#q-app'
import { createPinia } from 'pinia'

/** Saves any store that asks for it with { persist: 'key' }. Storage may be missing, so every access is guarded. */
function persist ({ store, options }) {
  if (!options.persist) return
  const key = 'razreshete.' + options.persist
  try { const raw = JSON.parse(localStorage.getItem(key)); if (raw) store.$patch((s) => { for (const k of Object.keys(raw)) if (k in s) s[k] = raw[k] && typeof raw[k] === 'object' && !Array.isArray(raw[k]) ? { ...s[k], ...raw[k] } : raw[k] }) } catch { /* start fresh */ }
  store.$subscribe((_, s) => { try { localStorage.setItem(key, JSON.stringify(s)) } catch { /* private mode */ } }, { detached: true })
}

export default defineAppStore(() => {
  const pinia = createPinia()
  pinia.use(persist)
  return pinia
})
