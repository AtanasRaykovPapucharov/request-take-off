// Flies every mission without graphics, with simple automatic pilots, to prove each one can be completed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Sim } from '../src/sim/core/sim.js'
import { makeMission } from '../src/sim/missions/index.js'
import { Pilot, flyToward, speedHold } from '../src/sim/core/ai.js'
import { clamp, DEG, wrapPi } from '../src/sim/core/math.js'
import { fjordZ } from '../src/sim/core/world.js'

const d = new Vector3()
function fly (id, bot, opts = {}, limit = 620) {
  const sim = new Sim(makeMission(id), { assist: 'standard', seed: 5, ...opts })
  const st = { sim }
  const log = []
  while (!sim.result && sim.t < limit) {
    bot(sim, sim.player, st); sim.tick(1 / 120)
    for (const e of sim.events) if (process.env.LOG && e.type === 'radio') log.push(`${e.t.toFixed(0)} ${e.who}: ${e.text.bg}`)
    sim.events.length = 0
  }
  const p = sim.player
  console.log(id, JSON.stringify(opts), sim.result ? { ok: sim.result.success, score: sim.result.score, t: Math.round(sim.result.time), why: sim.result.reason?.en, notes: sim.result.notes.map((n) => n.pts + ' ' + n.t.en).join('; ') } : { stuck: sim.step_, pos: p.pos.toArray().map(Math.round), ias: p.ias | 0 })
  if (process.env.LOG) console.log(log.join('\n'))
  return sim
}
const go = (p, x, y, z, v, o) => { d.set(x - p.pos.x, y - p.pos.y, z - p.pos.z).normalize(); flyToward(p, d, { gain: 0.8, maxG: 4.5, ...o }); speedHold(p, v); st2in(p) }
let S
const st2in = (p) => { S.input.roll = p.ctl.roll }
const use = (fn) => (sim, p, st) => { S = sim; fn(sim, p, st) }

const takeoffBot = (after) => use((sim, p, st) => {
  const w = sim.world; const r = w.toRunway(p.pos.x, p.pos.z)
  if (p.onGround || p.agl < 20) {
    p.ctl.alpha = null
    p.ctl.flaps = 1; p.ctl.throttle = 1; p.ctl.ab = true
    const e = wrapPi((w.runway.heading - r.across * 0.4 - p.heading) * DEG)
    sim.input.yaw = clamp(e * 6 + p.w.y * 3, -1, 1)
    sim.input.pitch = p.ias > p.d.speeds.rotate ? clamp((9 - p.pitch) * 0.12 - p.w.x * 0.8, -0.2, 1) : 0
    sim.input.roll = clamp(-p.bank * 0.05, -1, 1)
    return
  }
  sim.input.yaw = 0; p.ctl.gear = false
  if (p.agl > 100) p.ctl.flaps = 0
  after(sim, p, st)
})
const landBot = use((sim, p) => {
  const w = sim.world; const rw = w.runway; const r = w.toRunway(p.pos.x, p.pos.z); const v = p.type === 'l39' ? 230 : 290
  p.ctl.gear = true; p.ctl.flaps = 2
  const dist = -rw.length / 2 + 250 - r.along
  if (p.onGround) { p.ctl.alpha = null; p.ctl.throttle = 0; p.ctl.brake = p.ias < 200; p.ctl.chute = p.ias < 280; sim.input.pitch = 0; sim.input.roll = clamp(-p.bank * 0.05, -1, 1); sim.input.yaw = clamp(wrapPi((rw.heading - r.across * 0.5 - p.heading) * DEG) * 5 + p.w.y * 3, -1, 1); return }
  if (p.agl < 14) { // flare
    p.ctl.throttle = 0.12; p.ctl.ab = false; const sink = -1.0 - p.agl * 0.12
    const q = 0.5 * 1.225 * (p.ias / 3.6) ** 2
    p.ctl.alpha = p.alphaFor(1 + clamp((sink - p.vel.y) * 0.12, -0.3, 0.45), q)
    sim.input.roll = clamp(-p.bank * 0.05 - r.across * 0.004, -0.4, 0.4); return
  }
  const look = 900; const a = r.along + look; const t = w.fromRunway(a, 0); const dl = Math.max(0, dist - look)
  go(p, t.x, rw.elev + 2 + dl * Math.tan(3 * DEG), t.z, v, { gain: 0.9 })
  p.ctl.throttle = clamp(0.62 + (v - p.ias) * 0.03 - p.acc.dot(p.fwd) * 0.12, 0.05, 1); p.ctl.ab = false; p.ctl.airbrake = false
})
const fightBot = (skill) => use((sim, p, st) => {
  if (!st.ai) { st.ai = new Pilot(p, skill); p.assist = 'standard' }
  st.ai.missileT = 99; st.ai.step(1 / 120, sim)
  if (sim.target && st.ai.target !== sim.target && sim.target.kind === 'jet') st.ai.target = sim.target
  sim.input.roll = p.ctl.roll; sim.input.fire = p.trigger
  if (sim.lock >= 1 && sim.t > (st.next || 0)) { if (sim.fireMissile() === 'ok') st.next = sim.t + 5 }
  if (sim.warn === 3 && sim.t > (st.fl || 0)) { sim.dropFlare(p); st.fl = sim.t + 0.7 }
})

test('take-off', () => {
  const s = fly('takeoff', takeoffBot((sim, p) => { const f = sim.world.fromRunway(9000, 0); go(p, f.x, 1100, f.z, 400) }))
  assert.ok(s.result.success && s.result.score > 70)
})
test('landing', () => { const s = fly('landing', landBot); assert.ok(s.result.success && s.result.score > 60) })
test('landing on one engine', () => { const s = fly('cripple', landBot); assert.ok(s.result.success) })
test('aerobatics', () => {
  const s = fly('aerobatics', use((sim, p, st) => {
    const I = sim.input; const i = sim.step_; p.ctl.throttle = 1; p.ctl.alpha = null
    if (st.i !== i) { st.i = i; st.ph = 0; st.rest = sim.t; st.h0 = p.heading }
    const level = () => { d.set(p.fwd.x, 0, p.fwd.z).normalize(); d.y = clamp((2900 - p.pos.y) / 4000, -0.25, 0.12); flyToward(p, d.normalize(), { gain: 0.8, maxG: 3 }); I.roll = p.ctl.roll; I.pitch = 0 }
    const fast = i === 4 ? p.ias < 430 : p.ias > [0, 480, 600, 640][i]
    if (i === 4 && st.ph === 0) p.ctl.throttle = 0.3
    if (st.ph === 0) { level(); if (sim.t - st.rest > 3 && fast && Math.abs(p.bank) < 5 && Math.abs(p.pitch) < 6) { st.ph = 1; st.acc = 0; st.t = sim.t; st.h0 = p.heading } return }
    const dt = 1 / 120; const T = sim.t - st.t
    if (i === 0) { st.acc += Math.abs(p.w.y) * dt; I.roll = clamp((60 - p.bank) * 0.05 + p.w.z * 0.3, -1, 1); p.ctl.alpha = p.alphaFor(1 / Math.cos(p.bank * DEG) + clamp((2700 - p.pos.y) * 0.004 - p.vel.y * 0.03, -0.5, 0.5), 0.6125 * (p.ias / 3.6) ** 2); st.tot = (st.tot || 0) + wrapPi((p.heading - (st.lh ?? p.heading)) * DEG) / DEG; st.lh = p.heading; if (st.tot > 345) st.ph = 0 } else if (i === 1) {
      if (T < 1.2) { I.pitch = p.pitch < 12 ? 0.35 : 0; I.roll = 0 } else { I.roll = 1; I.pitch = 0; st.acc -= p.w.z * dt / DEG; if (st.acc > 335) { st.ph = 0; I.roll = 0 } }
    } else if (i === 2) { I.pitch = 0.75; I.roll = 0; st.acc += p.w.x * dt / DEG; if (st.acc > 345) { st.ph = 0; I.pitch = 0 } } else if (i === 3) {
      st.acc += p.w.x * dt / DEG; if (st.acc < 165) { I.pitch = 0.75; I.roll = 0 } else level()
    } else if (i === 4) { if (!st.inv) { I.roll = 1; I.pitch = 0; if (Math.abs(p.bank) > 170) st.inv = 1 } else { I.roll = 0; I.pitch = 0.7; p.ctl.throttle = 0.4; st.acc += p.w.x * dt / DEG; if (st.acc > 165) { st.ph = 0 } } }
  }))
  assert.ok(s.result.success && s.result.score > 55)
})
for (const assist of ['easy', 'standard', 'real']) {
  test('training dogfight ' + assist, () => { const s = fly('bfm', fightBot(0.75), { assist }); assert.ok(s.result) })
  test('ambush ' + assist, () => { const s = fly('ambush', fightBot(0.7), { assist }); assert.ok(s.result) })
  test('rescue ' + assist, () => { const s = fly('rescue', fightBot(0.7), { assist }); assert.ok(s.result) })
  test('duel ' + assist, () => { const s = fly('duel', fightBot(0.75), { assist, wing: true }); assert.ok(s.result) })
}
test('intercept', () => {
  const s = fly('scramble', takeoffBot((sim, p) => {
    const b = sim.mission.bogey; const R = p.pos.distanceTo(b.pos)
    const ahead = clamp(R / 260, 0, 40); const tx = b.pos.x + b.vel.x * ahead - b.fwd.x * 300; const tz = b.pos.z + b.vel.z * ahead - b.fwd.z * 300
    const beh = d.copy(b.pos).sub(p.pos).dot(b.fwd)
    if (beh < 0 && R > 1500) go(p, b.pos.x - b.fwd.x * 1500 + b.right.x * 2500, b.pos.y - 100, b.pos.z - b.fwd.z * 1500 + b.right.z * 2500, 800, { maxG: 6 })
    else go(p, tx, b.pos.y - 20, tz, 440 + clamp(beh * 0.25 - 60, -40, 420), { maxG: 6 })
  }))
  assert.ok(s.result.success)
})
for (const route of ['fjord', 'sea', 'high']) {
  test('reconnaissance ' + route, () => {
    const s = fly('recon', use((sim, p) => {
      const hi = route === 'high'; const x = p.pos.x + 1100
      const n = sim.targets.find((t) => !t.done)
      const z = hi ? (n ? n.pos.z : p.pos.z) : (route === 'sea' && p.pos.x < -11500 ? 5000 : fjordZ(x))
      const g = Math.max(sim.world.ground(x, z), sim.world.ground(p.pos.x + 500, fjordZ(p.pos.x + 500)))
      go(p, x, hi ? (sim.warn === 3 ? p.pos.y + 200 : 7500) : Math.max(60, g + 55), z, 780, { gain: 1.6, maxG: 6 })
      if (sim.targets.some((t) => !t.done && sim.mission.range(sim, t).ok)) sim.photo()
    }), { route })
    assert.ok(s.result)
    if (route === 'fjord') assert.ok(s.result.success)
  })
}
test('formation', () => {
  const s = fly('formation', use((sim, p, st) => {
    if (!st.ai) { st.ai = new Pilot(p, 0.8, { leader: sim.mission.k, offset: [70, 0, 30] }); st.ai.mode = 'follow' }
    st.ai.step(1 / 120, sim); sim.input.roll = p.ctl.roll
  }))
  assert.ok(s.result.success)
})
