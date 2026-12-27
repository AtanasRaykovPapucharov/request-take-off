import { useI18n } from 'vue-i18n'
import { useGame } from '@/stores/game.js'

/** Picks the current language from {bg, en} and fills in the player's name and call number. */
export function useText () {
  const { locale, t } = useI18n(); const game = useGame()
  /** Bulgarian ordinals: 417-ти, 421-ви, 422-ри, 427-ми. */
  const ordinal = (n) => { const x = n % 100; const d = n % 10; return x > 10 && x < 20 ? 'ти' : d === 1 ? 'ви' : d === 2 ? 'ри' : d === 7 || d === 8 ? 'ми' : 'ти' }
  const fill = (s) => String(s).replace(/\{call\}-ти/g, () => game.vars.call + '-' + ordinal(+game.vars.call)).replace(/\{(name|first|call)\}/g, (_, k) => game.vars[k] || t('profile.default.' + k))
  const L = (o) => { if (o == null) return ''; const x = typeof o === 'string' ? o : o[locale.value] ?? o.bg; return Array.isArray(x) ? x.map(fill) : fill(x) }
  return { L, t, locale, fill }
}
