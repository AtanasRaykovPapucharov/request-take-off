import { defineStore } from 'pinia'
import { STORY, ENDINGS } from '@/content/index.js'
import { reportEnding } from '../hub.js'

/** The eight marks of the first part. */
export const SUBJECTS = [
  { id: 'aero', type: 'quiz', t: { bg: 'Аеродинамика и устройство', en: 'Aerodynamics and airframe' } },
  { id: 'takeoff', type: 'sim', t: { bg: 'Излитане с Л-39', en: 'Take-off, L-39' } },
  { id: 'landing', type: 'sim', t: { bg: 'Самостоятелно кацане', en: 'Solo landing' } },
  { id: 'aerobatics', type: 'sim', t: { bg: 'Въздушни фигури', en: 'Aerobatics' } },
  { id: 'types', type: 'quiz', t: { bg: 'Разпознаване на самолети', en: 'Aircraft recognition' } },
  { id: 'tactics', type: 'quiz', t: { bg: 'Тактика', en: 'Tactics' } },
  { id: 'bfm', type: 'sim', t: { bg: 'Учебен бой с МиГ-21', en: 'Training dogfight, MiG-21' } },
  { id: 'exam', type: 'quiz', t: { bg: 'Държавен изпит', en: 'State examination' } }
]
/** Average needed to go to war, and the lowest mark allowed in any subject (six-point scale). */
export const PASS = { average: 4, lowest: 3 }

const fresh = () => ({
  node: 'gate', trail: [], s: { nerve: 3, honor: 3, kiro: 0, viktor: 0, elena: 0, draganov: 0, todor: 0 }, f: {}, grades: {}, tries: {}, started: false, ending: null, part2: false
})

export const useGame = defineStore('game', {
  persist: 'game',
  state: () => ({
    profile: { first: '', last: '', call: '417' },
    ...fresh(),
    // kept between playthroughs
    endings: [], flights: [], best: {}, seconds: 0, choices: 0
  }),
  getters: {
    entry: (g) => STORY[g.node] || null,
    marks: (g) => SUBJECTS.map((x) => g.grades[x.id]).filter((x) => x != null),
    average () { const m = this.marks; return m.length ? m.reduce((a, b) => a + b, 0) / m.length : 0 },
    passed () { return this.marks.length === SUBJECTS.length && this.average >= PASS.average && Math.min(...this.marks) >= PASS.lowest },
    vars: (g) => ({ name: g.profile.last, first: g.profile.first, call: g.profile.call || '417' }),
    progress: (g) => Math.min(1, g.trail.length / 62)
  },
  actions: {
    restart () { Object.assign(this, fresh()); this.started = true },
    begin () { this.started = true },
    apply (fx) {
      if (fx?.add) for (const [k, v] of Object.entries(fx.add)) this.s[k] = Math.max(-6, Math.min(12, (this.s[k] || 0) + v))
      if (fx?.set) Object.assign(this.f, fx.set)
    },
    allowed (c) { return !c[2]?.if || !!c[2].if(this.s, this.f) },
    choose (c) { this.choices++; this.apply(c[2]); this.go(c[1]) },
    go (id) {
      if (ENDINGS[id]) { this.ending = id; if (!this.endings.includes(id)) { this.endings.push(id); reportEnding(id) } return }
      const n = STORY[id]; if (!n) return
      this.trail.push(this.node); this.node = id
      if (n.ch >= 7) this.part2 = true
      if (n.a?.type === 'route') return this.go(n.a.cases.find((c) => !c.if || c.if(this.s, this.f)).to)
    },
    /** One step back, for re-reading. Marks and consequences stay. */
    back () { if (this.trail.length) this.node = this.trail.pop() },
    grade (id, g) { this.tries[id] = (this.tries[id] || 0) + 1; this.grades[id] = Math.round(Math.max(2, Math.min(6, g)) * 100) / 100; if (g > (this.best[id] || 0)) this.best[id] = this.grades[id] },
    logFlight (m, r) { this.flights.unshift({ id: m, date: Date.now(), time: r.time, score: r.score, grade: r.grade, ok: r.success }); this.flights.length = Math.min(this.flights.length, 60); this.seconds += r.time; if (r.success && r.score > (this.best['sim_' + m] || 0)) this.best['sim_' + m] = r.score }
  }
})
