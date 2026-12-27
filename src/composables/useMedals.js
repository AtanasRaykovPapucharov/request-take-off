import { computed } from 'vue'
import { useGame, SUBJECTS } from '@/stores/game.js'

/** Decorations are worked out from the record, never stored separately. */
export function useMedals () {
  const g = useGame()
  return computed(() => {
    const e = (x) => g.endings.includes(x); const b = g.best
    return [['solo', !!b.sim_landing], ['honours', SUBJECTS.every((s) => g.grades[s.id] != null) && g.average >= 5.5], ['feather', b.sim_landing >= 95], ['figures', b.sim_aerobatics >= 85], ['lifesaver', !!g.f.airliner], ['eyes', !!b.sim_recon], ['home', !!b.sim_cripple], ['voice', !!g.f.draganovAlive], ['peace', e('end_cleared')], ['reader', g.endings.length >= 6]].map(([id, on]) => ({ id, on }))
  })
}
