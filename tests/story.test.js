// Plays the book thousands of times at random: no dead ends, every ending reachable, both languages complete.
import test from 'node:test'
import assert from 'node:assert/strict'
import { PART1 } from '../src/content/story-part1.js'
import { PART2, ENDINGS, EPILOGUE } from '../src/content/story-part2.js'
import { QUESTIONS } from '../src/content/quizzes.js'
import { MISSIONS } from '../src/sim/missions/index.js'
import { rng } from '../src/sim/core/math.js'

const STORY = { ...PART1, ...PART2 }
const DATA = { ambush: (r) => ({ kiro: r() > 0.3 }), recon: (r, ok) => ({ photos: ok ? 2 + (r() > 0.5) : (r() * 2) | 0 }), rescue: (r, ok) => ({ heli: ok }), duel: (r) => ({ karvel: r() > 0.5 }) }

function play (r) {
  const s = { nerve: 3, honor: 3, kiro: 0, viktor: 0, elena: 0, draganov: 0, todor: 0 }; const f = {}; let id = 'gate'; const seen = []
  for (let n = 0; n < 200; n++) {
    if (ENDINGS[id]) return { end: id, seen, f }
    const node = STORY[id]; assert.ok(node, 'missing entry ' + id); seen.push(id)
    const open = (node.c || []).filter((c) => !c[2]?.if || c[2].if(s, f)); const a = node.a
    const act = a && (!node.c || r() > 0.6)
    if (act) {
      if (a.type === 'route') { id = a.cases.find((c) => !c.if || c.if(s, f)).to; continue }
      const x = r(); const ok = x < 0.6
      if (a.type === 'sim') { assert.ok(MISSIONS[a.id], 'mission ' + a.id); const d = DATA[a.id]?.(r, ok) || {}; for (const [k, v] of Object.entries(a.save || {})) if (d[k] !== undefined) f[v] = d[k]; id = ok ? a.ok : (x > 0.8 && a.crash) || a.fail || a.crash } else id = ok || !a.fail ? a.ok : a.fail
      continue
    }
    assert.ok(open.length, 'no open choice at ' + id)
    const c = open[(r() * open.length) | 0]; for (const [k, v] of Object.entries(c[2]?.add || {})) s[k] = Math.max(-6, Math.min(12, s[k] + v)); Object.assign(f, c[2]?.set); id = c[1]
  }
  assert.fail('the story does not end: ' + seen.slice(-8))
}

test('twenty thousand random readers', () => {
  const r = rng(42); const ends = {}; const seen = new Set()
  for (let i = 0; i < 20000; i++) { const p = play(r); ends[p.end] = (ends[p.end] || 0) + 1; p.seen.forEach((x) => seen.add(x)) }
  console.log(ends)
  assert.deepEqual(Object.keys(ENDINGS).filter((e) => !ends[e]), [], 'unreachable endings')
  assert.deepEqual(Object.keys(STORY).filter((e) => !seen.has(e)), [], 'unreachable entries')
})
test('both languages are complete', () => {
  for (const [k, n] of Object.entries({ ...STORY, ...ENDINGS, EPILOGUE })) for (const o of [n.x, ...(n.alt || []).map((a) => a.x)]) { assert.equal(o.bg.length, o.en.length, k); assert.ok(n.t.bg && n.t.en, k); o.bg.forEach((p, i) => assert.equal(p.startsWith('> '), o.en[i].startsWith('> '), k + ' line ' + i)) }
  for (const q of QUESTIONS) { assert.equal(q.a.length, 4); q.a.forEach((x) => assert.ok(x.bg && x.en)) }
})
