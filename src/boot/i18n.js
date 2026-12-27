import { defineBoot } from '#q-app'
import { createI18n } from 'vue-i18n'
import messages from '@/i18n'
import { useSettings } from '@/stores/settings.js'

export default defineBoot(({ app, store }) => {
  const settings = useSettings(store)
  const i18n = createI18n({ legacy: false, locale: settings.locale, fallbackLocale: 'en', globalInjection: true, messages })
  app.use(i18n)
  settings.apply()
  settings.$subscribe((_, s) => { i18n.global.locale.value = s.locale; settings.apply() }, { detached: true })
})
