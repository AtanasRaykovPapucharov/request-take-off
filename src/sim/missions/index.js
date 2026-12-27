import { Vector3 } from 'three'
import { DEG, clamp, wrapPi, smooth } from '../core/math.js'
import { fjordZ } from '../core/world.js'

/*
 * Every mission is an object with setup(sim) and update(sim, dt).
 * Texts are {bg, en}; {call} is replaced with the player's call number.
 */
const T = (bg, en) => ({ bg, en })
const v1 = new Vector3()

const RP = 'rp'; const GCI = 'gci'; const DRAG = 'drag'; const KIRO = 'kiro'; const VIK = 'viktor'; const KARV = 'karvel'; const MI = 'mi17'

class Card {
  constructor (start = 100) { this.s = start; this.notes = [] }
  add (pts, t) { pts = Math.round(pts); if (pts) { this.s += pts; this.notes.push({ pts, t }) } return this }
  note (t) { this.notes.push({ pts: 0, t }); return this }
}

/** Shared failure checks. Returns true when the mission has ended. */
function lost (sim, extra) {
  const p = sim.player
  if (p.crashed || !p.alive) {
    const why = sim.collided ? T('Сблъсък във въздуха.', 'Mid-air collision.')
      : p.crashReason === 'water' ? T('Самолетът падна във водата.', 'The aircraft went into the water.')
        : p.crashReason === 'hard' ? T('Твърде голяма вертикална скорост при допира.', 'Vertical speed at touchdown was too high.')
          : p.crashReason ? T('Удар в земята.', 'The aircraft hit the ground.') : T('Самолетът е свален.', 'Your aircraft was shot down.')
    sim.finish({ success: false, score: 0, reason: why, data: { crashed: true, ...extra?.() } })
    return true
  }
  return false
}
const kmh = (n) => Math.round(n)

/* ───────────────────────── Part one: the school ───────────────────────── */

const takeoff = {
  id: 'takeoff', aircraft: 'l39', part: 1,
  title: T('Излитане с Л-39', 'Take-off in the L-39'),
  brief: T('Каменец, спокойно утро, вятър под 2 м/с. Излиташ от писта 10. Задкрилки на 25°, пълни обороти, дръж осовата линия. На 165 км/ч плавно вдигни носа до 8–10° и изчакай самолетът сам да се отлепи.',
    'Kamenets, a calm morning, wind under 2 m/s. You depart runway 10. Flaps at 25°, full power, hold the centreline. At 165 km/h raise the nose gently to 8–10° and wait for the aircraft to fly itself off.'),
  goals: [T('Дръж осовата линия с педалите', 'Hold the centreline with the rudder pedals'), T('Прибери колесника преди 330 км/ч', 'Raise the gear before 330 km/h'), T('Набери 600 м на курс 100', 'Climb to 600 m on heading 100')],
  setup (sim) {
    const w = sim.setWorld('plain'); const p = w.fromRunway(-1180, 0)
    sim.time = 'morning'
    sim.addAircraft('l39', { x: p.x, y: 101.5, z: p.z, heading: 100, speed: 0, throttle: 0, gear: true, flaps: 0 }, { player: true })
    sim.wind.set(0.6, 0, 1.2)
    sim.setObjectives([
      { t: T('Задкрилки 25° и РУД на максимал', 'Flaps 25°, throttle to full') },
      { t: T('165 км/ч: вдигни носа до 8–10°', '165 km/h: raise the nose to 8–10°') },
      { t: T('Прибери колесника (под 330 км/ч)', 'Gear up (below 330 km/h)') },
      { t: T('Над 100 м прибери задкрилките', 'Above 100 m, flaps up') },
      { t: T('Набери 600 м, курс 100, 350–450 км/ч', 'Climb to 600 m, heading 100, 350–450 km/h') }
    ])
    this.s = { dev: 0, grass: 0, pmax: 0, said: 0 }
    sim.radio(DRAG, T('Провери задкрилките. После РУД докрай и не гледай в кабината, гледай края на пистата.', 'Check your flaps. Then full throttle, and look at the far end of the runway, not at the cockpit.'))
  },
  update (sim, dt) {
    const s = this.s; const p = sim.player; const r = sim.world.toRunway(p.pos.x, p.pos.z)
    if (lost(sim)) return
    if (p.onGround && p.tas > 8) {
      s.dev = Math.max(s.dev, Math.abs(r.across)); if (Math.abs(r.across) > 26) s.grass += dt
      s.flaps = p.ctl.flaps
    }
    if (p.agl < 60) s.pmax = Math.max(s.pmax, p.pitch)
    if (p.gearPos > 0.05 && p.gearPos < 1 && p.ias > 345) s.gearOver = true
    if (p.gearPos > 0.95 && p.ias > 345) s.gearOver = true
    if (p.flapPos > 0.1 && p.ias > 345) s.flapOver = true
    switch (sim.step_) {
      case 0: if (p.ctl.throttle > 0.95 && p.ctl.flaps >= 1) { sim.advance(); sim.radio(RP, T('{call}-ти, излитането разрешавам.', '{call}, cleared for take-off.')) } else if (p.ias > 165) { s.noflap = true; sim.advance(false) } break
      case 1:
        if (p.ias > 150 && !s.r) { s.r = 1; sim.radio(DRAG, T('Плавно на себе си… спокойно, не го къртѝ.', 'Ease it back… gently, don’t yank it off.')) }
        if (!p.onGround && p.agl > 9) sim.advance()
        break
      case 2: if (!s.g && p.agl > 14) { s.g = 1; sim.radio(DRAG, T('Имаш набор. Колесник.', 'Positive climb. Gear.')) } if (!p.ctl.gear) sim.advance(); break
      case 3: if (p.agl > 90 && p.ctl.flaps === 0) sim.advance(); break
      case 4:
        if (p.agl > 595) {
          const c = new Card()
          c.add(-clamp((s.dev - 4) * 1.6, 0, 25), T(`Отклонение от осовата линия: ${s.dev.toFixed(0)} м`, `Centreline deviation: ${s.dev.toFixed(0)} m`))
          if (s.grass > 0.3) c.add(-15, T('Излезе извън пистата', 'Left the runway'))
          if (s.noflap || !s.flaps) c.add(-12, T('Излитане без задкрилки', 'Take-off without flaps'))
          if (s.gearOver) c.add(-12, T('Колесникът беше пуснат над 330 км/ч', 'Gear was out above 330 km/h'))
          if (s.flapOver) c.add(-8, T('Задкрилките бяха пуснати над 330 км/ч', 'Flaps were out above 330 km/h'))
          if (s.pmax > 16) c.add(-clamp((s.pmax - 16) * 2, 3, 15), T(`Прекалено вдигнат нос: ${s.pmax.toFixed(0)}°`, `Nose too high: ${s.pmax.toFixed(0)}°`))
          if (p.tailStrike) c.add(-15, T('Удари опашката в пистата', 'Tail strike'))
          const h = Math.abs(wrapPi((p.heading - 100) * DEG) / DEG)
          c.add(-clamp((h - 5) * 1.2, 0, 15), T(`Грешка в курса: ${h.toFixed(0)}°`, `Heading error: ${h.toFixed(0)}°`))
          if (p.ias < 320 || p.ias > 480) c.add(-8, T(`Скорост в набора: ${kmh(p.ias)} км/ч`, `Climb speed: ${kmh(p.ias)} km/h`))
          if (!c.notes.length) c.note(T('Чисто излитане. Няма забележки.', 'Clean take-off. No remarks.'))
          sim.advance(); sim.finish({ success: c.s >= 40, score: c.s, notes: c.notes })
        }
    }
    if (sim.t > 260) sim.finish({ success: false, score: 0, reason: T('Времето за упражнението изтече.', 'Time for the exercise ran out.') })
  }
}

/** Shared approach logic: glide path 3°, touchdown zone, roll-out. */
function approach (o) {
  return {
    ...o,
    setup (sim) {
      const w = sim.setWorld(o.world); const rw = w.runway
      const st = w.fromRunway(-rw.length / 2 - o.dist, o.side || 0)
      sim.time = o.time
      const ac = sim.addAircraft(o.aircraft, { x: st.x, y: rw.elev + 60 + o.dist * 0.052 + (o.high || 0), z: st.z, heading: rw.heading + (o.off || 0), speed: o.speed, throttle: 0.6 }, { player: true })
      ac.fuel = o.fuel
      const cw = o.cross || 0; const h = (rw.heading + 90) * DEG
      sim.wind.set(Math.sin(h) * cw, 0, -Math.cos(h) * cw)
      sim.guide = { type: 'glide', angle: 3, elev: rw.elev, aim: 250 }
      sim.setObjectives([
        { t: T('Пусни колесника', 'Gear down') },
        { t: T('Задкрилки за кацане', 'Landing flaps') },
        { t: T(`Глисада 3°, скорост ${o.vApp} км/ч`, `Glide path 3°, speed ${o.vApp} km/h`) },
        { t: T('Изравни на 6–8 м и допри меко', 'Flare at 6–8 m and touch down gently') },
        { t: T('Спирачки. Спри на пистата', 'Brakes. Stop on the runway') }
      ])
      this.s = { t: 0, gs: 0, n: 0 }
      o.start(sim, ac)
    },
    update (sim, dt) {
      const s = this.s; const p = sim.player; const w = sim.world; const rw = w.runway
      const r = w.toRunway(p.pos.x, p.pos.z)
      if (lost(sim)) return
      const d = -rw.length / 2 + 250 - r.along
      if (!p.onGround && d > 300 && d < 5000 && !p.touchdown) {
        const want = rw.elev + d * Math.tan(3 * DEG)
        s.gs += Math.abs(p.pos.y - want) * dt; s.n += dt
      }
      o.live?.(sim, p, s, d, dt)
      const st = sim.step_
      if (st === 0 && p.gearPos > 0.95) sim.advance()
      if (st === 1 && p.ctl.flaps === 2) sim.advance()
      if (st === 2 && d < 0) sim.advance()
      if (!s.call && d < 2600) {
        s.call = 1
        sim.radio(RP, p.gearPos > 0.9 ? T('{call}-ти, кацането разрешавам. Колесникът е пуснат, вятър слаб.', '{call}, cleared to land. Gear seen down.') : T('{call}-ти! Колесника! Колесника провери!', '{call}! Gear! Check your gear!'))
      }
      if (!s.fl && d < 500 && p.agl < 25) { s.fl = 1; sim.radio(o.coach || RP, T('Изравнявай… задръж… задръж…', 'Flare… hold it… hold it…')) }
      if (p.onGround && !s.td && p.touchdown) {
        s.td = { ...p.touchdown, ...w.toRunway(p.touchdown.x, p.touchdown.z) }
        while (sim.step_ >= 0 && sim.step_ < 4) sim.advance(sim.step_ >= 2 || (sim.step_ === 0 ? p.gearPos > 0.9 : p.ctl.flaps === 2))
      }
      if (s.td) s.off = Math.max(s.off || 0, Math.abs(r.across))
      if (s.td && p.onGround && p.tas < 14) {
        const c = new Card(); const td = s.td; const z = td.along + rw.length / 2
        c.add(-clamp((td.sink - 1.4) * 11, 0, 35), T(`Вертикална скорост при допира: ${td.sink.toFixed(1)} м/с`, `Vertical speed at touchdown: ${td.sink.toFixed(1)} m/s`))
        if (z < 0) c.add(-30, T('Допир преди пистата', 'Touched down short of the runway'))
        else if (z > 750) c.add(-clamp((z - 750) / 28, 3, 22), T(`Прелитане: допир на ${z.toFixed(0)} м от прага`, `Landed long: ${z.toFixed(0)} m past the threshold`))
        else if (z < 100) c.add(-6, T('Допир твърде близо до прага', 'Touched down very close to the threshold'))
        c.add(-clamp((Math.abs(td.across) - 4) * 1.6, 0, 18), T(`Странично отклонение: ${Math.abs(td.across).toFixed(0)} м`, `Off the centreline by ${Math.abs(td.across).toFixed(0)} m`))
        const dv = td.ias - o.vTd
        if (dv > 30) c.add(-clamp((dv - 30) * 0.3, 2, 14), T(`Висока скорост на кацане: ${kmh(td.ias)} км/ч`, `Touchdown too fast: ${kmh(td.ias)} km/h`))
        if (dv < -25) c.add(-6, T(`Ниска скорост на кацане: ${kmh(td.ias)} км/ч`, `Touchdown too slow: ${kmh(td.ias)} km/h`))
        const g = s.n ? s.gs / s.n : 0
        c.add(-clamp((g - 14) * 0.7, 0, 15), T(`Средно отклонение от глисадата: ${g.toFixed(0)} м`, `Average glide path error: ${g.toFixed(0)} m`))
        if (s.off > 26) c.add(-15, T('Излезе извън пистата', 'Ran off the runway'))
        if (p.belly) c.add(-30, T('Кацане по корем', 'Belly landing'))
        if (p.tailStrike) c.add(-10, T('Удари опашката', 'Tail strike'))
        if (!c.notes.length) c.note(T('Образцово кацане.', 'A textbook landing.'))
        sim.advance(); sim.finish({ success: c.s >= (o.pass || 40), score: c.s, notes: c.notes, data: { hp: p.hp } })
      }
      if (p.onGround && p.tas < 14 && !s.td) sim.finish({ success: false, score: 0, reason: T('Самолетът не достигна пистата.', 'The aircraft did not reach the runway.') })
      if (r.along > rw.length / 2 + 900 && p.agl > 20 && !s.go) { s.go = 1; sim.radio(RP, T('{call}-ти, втори кръг не е позволен. Обърни и кацни отсрещно.', '{call}, you overshot. Turn back and land the other way.')) }
      if (r.along > rw.length / 2 + 6500 || sim.t > (o.limit || 420)) sim.finish({ success: false, score: 10, reason: T('Подходът пропадна. Преминал си пистата.', 'The approach failed. You flew past the runway.') })
    }
  }
}

const landing = approach({
  id: 'landing', aircraft: 'l39', part: 1, world: 'plain', time: 'day', dist: 6500, speed: 320, fuel: 380, vApp: 230, vTd: 185, coach: DRAG,
  title: T('Първо самостоятелно кацане', 'First solo landing'),
  brief: T('Сам си в кабината. На 6,5 км от прага, 400 м над пистата. Колесник, задкрилки, глисада 3°. Двигателят АИ-25ТЛ набира обороти бавно, затова добавяй газ преди да ти потрябва.',
    'You are alone in the cockpit, 6.5 km from the threshold, 400 m above the runway. Gear, flaps, a 3° glide path. The AI-25TL engine spools up slowly, so add power before you need it.'),
  goals: [T('230 км/ч на глисадата', '230 km/h on the glide path'), T('Изравняване на 6–8 м', 'Flare at 6–8 m'), T('Допир около 185 км/ч, под 2 м/с', 'Touch down near 185 km/h, under 2 m/s')],
  start (sim) { sim.radio(RP, T('{call}-ти, на права си. Дистанция шест и половина. Подхождай спокойно.', '{call}, you are on final, six and a half out. Take your time.')) },
  live (sim, p, s, d) {
    if (!s.slow && d < 4000 && d > 600 && p.ias < 195) { s.slow = 1; sim.radio(DRAG, T('Скоростта! Добави обороти!', 'Speed! Add power!')) }
  }
})

/* Aerobatics: the figure is judged from what the aircraft did between two moments of level flight. */
const FIGS = [
  { id: 'turn', name: T('Вираж 360° с крен 60°', '360° turn at 60° bank'), tip: T('Крен 60°, дръж височината и направи пълен кръг.', 'Bank 60°, hold altitude and complete a full circle.') },
  { id: 'roll', name: T('Бъчва (тоно)', 'Aileron roll'), tip: T('Над 450 км/ч вдигни носа 10° и дай пълен елерон до 360°.', 'Above 450 km/h raise the nose 10°, then full aileron through 360°.') },
  { id: 'loop', name: T('Лупинг', 'Loop'), tip: T('600 км/ч, пълни обороти, плавно до 4–5 g. Дръж крилете хоризонтално.', '600 km/h, full power, pull smoothly to 4–5 g. Keep the wings level.') },
  { id: 'immelmann', name: T('Имелман', 'Immelmann'), tip: T('650 км/ч, полулупинг нагоре, после половин бъчва в горната точка.', '650 km/h, half loop up, then half roll at the top.') },
  { id: 'splits', name: T('Преврат', 'Split-S'), tip: T('Над 2200 м, под 400 км/ч: обърни по гръб и дръпни надолу.', 'Above 2200 m, below 400 km/h: roll inverted and pull through.') }
]
const aerobatics = {
  id: 'aerobatics', aircraft: 'l39', part: 1, figures: FIGS,
  title: T('Въздушни фигури', 'Aerobatics'),
  brief: T('Пилотажна зона на 2500 м. Изпълни петте фигури в реда, в който ги обявява Драганов. Всяка започва и завършва в хоризонтален полет. Под 1200 м над терена не се слиза.',
    'Aerobatic box at 2500 m. Fly the five figures in the order Draganov calls them. Each one starts and ends in level flight. Do not go below 1200 m above ground.'),
  goals: FIGS.map((f) => f.name),
  setup (sim) {
    sim.setWorld('plain'); sim.time = 'day'
    const ac = sim.addAircraft('l39', { x: 0, y: 2600, z: 3000, heading: 100, speed: 520, throttle: 0.9 }, { player: true })
    ac.fuel = 600
    sim.setObjectives(FIGS.map((f) => ({ t: f.name, hint: f.tip })))
    this.s = { lv: 0, marks: [], tries: 0 }
    sim.radio(DRAG, T('Зоната е наша. Започваме с вираж. Крен шейсет, стрелката на висотомера да стои.', 'The box is ours. We start with a turn. Bank sixty, and keep that altimeter still.'))
  },
  update (sim, dt) {
    const s = this.s; const p = sim.player
    if (lost(sim)) return
    const level = Math.abs(p.pitch) < 15 && Math.abs(p.bank) < 22
    if (level) {
      s.lv += dt
      if (s.lv > 0.55 && s.run && s.run.t > 2.5) { this.judge(sim, s.run); s.run = null }
      if (s.lv > 0.55) s.base = { y: p.pos.y, h: p.heading, v: p.ias }
    } else {
      if (!s.run && s.base) s.run = { ...s.base, t: 0, roll: 0, pull: 0, turn: 0, inv: 0, ymin: p.pos.y, ymax: p.pos.y, last: p.heading, bank: 0, bn: 0, g: 0, hs: p.heading, slow: 999 }
      s.lv = 0
      const r = s.run
      if (r) {
        r.t += dt; r.roll += -p.w.z * dt / DEG; r.pull += p.w.x * dt / DEG
        const hv = Math.atan2(p.vel.x, -p.vel.z) / DEG
        if (r.hv != null) r.turn += wrapPi((hv - r.hv) * DEG) / DEG
        r.hv = hv
        if (p.up.y < -0.6) r.inv += dt
        r.ymin = Math.min(r.ymin, p.pos.y); r.ymax = Math.max(r.ymax, p.pos.y); r.g = Math.max(r.g, p.nz); r.slow = Math.min(r.slow, p.ias)
        const b = Math.abs(p.bank); if (b > 35 && b < 85) { r.bank += b * dt; r.bn += dt }
      }
    }
    if (p.agl < 1200 && !s.low) { s.low = 1; sim.radio(DRAG, T('Височината! Набирай! Земята не прощава грешка от сто метра.', 'Altitude! Climb! A hundred metres is all it takes.')) }
    if (p.agl > 1600) s.low = 0
    if (p.agl < 1200) s.lowT = (s.lowT || 0) + dt
    if (sim.t > 600) this.end(sim)
  },
  judge (sim, r) {
    const s = this.s; const p = sim.player; const i = sim.step_; if (i < 0) return
    const f = FIGS[i].id; const dh = Math.abs(wrapPi((p.heading - r.h) * DEG) / DEG); const dy = p.pos.y - r.y
    const pull = Math.abs(r.pull); const roll = Math.abs(r.roll)
    let ok = false; let q = 100; let why = null
    if (f === 'turn') { ok = Math.abs(r.turn) > 330; const b = r.bn ? r.bank / r.bn : 0; q -= Math.abs(b - 60) * 1.2 + clamp((r.ymax - r.ymin - 60) * 0.12, 0, 40) + dh * 0.4; why = T(`крен ${b.toFixed(0)}°, височина ±${((r.ymax - r.ymin) / 2).toFixed(0)} м`, `bank ${b.toFixed(0)}°, altitude ±${((r.ymax - r.ymin) / 2).toFixed(0)} m`) }
    if (f === 'roll') { ok = roll > 300 && r.inv > 0.1 && pull < 170; q -= dh * 1.3 + clamp((Math.abs(dy) - 60) * 0.12, 0, 35); why = T(`курс ${dh.toFixed(0)}°, височина ${dy.toFixed(0)} м`, `heading ${dh.toFixed(0)}°, altitude ${dy.toFixed(0)} m`) }
    if (f === 'loop') { ok = pull > 290 && r.inv > 0.6 && r.ymax - r.ymin > 350 && dh < 70; q -= dh * 1.4 + clamp((Math.abs(dy) - 80) * 0.08, 0, 35); why = T(`курс ${dh.toFixed(0)}°, височина ${dy.toFixed(0)} м`, `heading ${dh.toFixed(0)}°, altitude ${dy.toFixed(0)} m`) }
    if (f === 'immelmann') { ok = dh > 120 && dy > 350 && r.inv > 0.2 && Math.abs(r.turn) < 260; q -= (180 - dh) * 1.2 + clamp((230 - r.slow) * 0.2, 0, 25); why = T(`обръщане ${dh.toFixed(0)}°, набор ${dy.toFixed(0)} м`, `reversal ${dh.toFixed(0)}°, gained ${dy.toFixed(0)} m`) }
    if (f === 'splits') { ok = dh > 120 && dy < -300 && r.inv > 0.2; q -= (180 - dh) * 1.2 + clamp((-dy - 1100) * 0.05, 0, 30); why = T(`обръщане ${dh.toFixed(0)}°, загуба ${(-dy).toFixed(0)} м`, `reversal ${dh.toFixed(0)}°, lost ${(-dy).toFixed(0)} m`) }
    if (!ok) {
      s.tries++
      if (r.t > 5) sim.radio(DRAG, T('Това не беше фигурата. Изправи, събери скорост и пак.', 'That was not the figure. Level off, get your speed back, again.'))
      if (s.tries > 7) this.end(sim)
      return
    }
    q = clamp(q, 40, 100); s.marks.push({ f, q, why })
    sim.advance()
    const n = FIGS[i + 1]
    const pr = q > 85 ? T('Чисто.', 'Clean.') : q > 65 ? T('Става.', 'That will do.') : T('Видях и по-добри.', 'I have seen better.')
    if (n) sim.radio(DRAG, T(`${pr.bg} Следва: ${n.name.bg.toLowerCase()}.`, `${pr.en} Next: ${n.name.en.toLowerCase()}.`)); else this.end(sim)
  },
  end (sim) {
    const s = this.s; const c = new Card(0)
    for (const f of FIGS) {
      const m = s.marks.find((x) => x.f === f.id)
      if (m) c.add(m.q / 5, T(`${f.name.bg}: ${m.why.bg}`, `${f.name.en}: ${m.why.en}`)); else c.note(T(`${f.name.bg}: не е изпълнена`, `${f.name.en}: not flown`))
    }
    if (s.lowT > 1) c.add(-clamp(s.lowT * 2, 3, 15), T('Слизане под 1200 м', 'Went below 1200 m'))
    sim.finish({ success: s.marks.length >= 3, score: c.s, notes: c.notes })
  }
}

const dogfightSchool = {
  id: 'bfm', aircraft: 'mig21', part: 1,
  title: T('Учебен бой с Драганов', 'Training dogfight with Draganov'),
  brief: T('Два МиГ-21бис на 5000 м, един срещу друг. Вместо снаряди оръдието снима с фотокартечница. Доведи кръстчето на носа върху зеленото кръгче пред целта и събери 2,5 секунди филм. Най-добрата ти скорост е 850–1000 км/ч: под 500 делтата губи енергия и моли за милост.',
    'Two MiG-21bis at 5000 m, head on. The gun carries film instead of shells. Bring the nose cross onto the green circle ahead of the target and collect 2.5 seconds of film. Your best speed is 850–1000 km/h: below 500 the delta bleeds energy and begs for mercy.'),
  goals: [T('Влез в опашката му', 'Get onto his tail'), T('2,5 секунди на филма', '2.5 seconds on film'), T('Не слизай под 1000 м', 'Stay above 1000 m')],
  setup (sim) {
    sim.setWorld('plain'); sim.time = 'day'; sim.camera = true
    sim.addAircraft('mig21', { x: -4200, y: 5000, z: 300, heading: 90, speed: 700, throttle: 1 }, { player: true })
    const sk = { easy: 0.16, standard: 0.38, real: 0.7 }[sim.opts.assist]
    this.dr = sim.addAircraft('mig21', { x: 4200, y: 5000, z: -300, heading: 270, speed: 700, throttle: 1 }, { id: 'drag', side: 'red', skill: sk, name: 'Драганов' })
    sim.setObjectives([{ t: T('Заеми позиция зад целта', 'Get behind the target') }, { t: T('Снимай 2,5 секунди', 'Collect 2.5 s of film') }])
    this.s = { him: 0, low: 0 }
    sim.radio(DRAG, T('Разминаваме се и започва. Няма старши, няма младши. Има пръв и мъртъв.', 'We pass, and it starts. No seniors, no juniors up here. Only the first and the dead.'))
  },
  update (sim, dt) {
    const s = this.s; const p = sim.player; const d = this.dr
    if (lost(sim)) return
    const R = p.pos.distanceTo(d.pos)
    if (sim.step_ === 0 && R < 1500 && v1.copy(d.pos).sub(p.pos).normalize().dot(d.fwd) > 0.5) sim.advance()
    if (d.trigger && R < 900) s.him += dt
    if (s.him > 1 && !s.w) { s.w = 1; sim.radio(DRAG, T('Виждам те в мерника. Мърдай, {call}!', 'You are in my sight. Move, {call}!')) }
    if (sim.film > 1 && !s.f) { s.f = 1; sim.radio(DRAG, T('Усещам те отзад. Още малко.', 'I can feel you back there. A little more.')) }
    if (p.agl < 1000) s.low += dt
    if (d.crashed) { sim.finish({ success: true, score: 70, notes: [{ pts: 0, t: T('Драганов прекрати боя на малка височина.', 'Draganov broke off at low altitude.') }] }); return }
    if (sim.film >= 2.5) {
      sim.advance(); const c = new Card()
      c.add(-clamp((sim.t - 90) / 9, 0, 25), T(`Време до победата: ${sim.t.toFixed(0)} с`, `Time to win: ${sim.t.toFixed(0)} s`))
      c.add(-clamp(s.him * 9, 0, 25), T(`Драганов те е снимал ${s.him.toFixed(1)} с`, `Draganov filmed you for ${s.him.toFixed(1)} s`))
      c.add(-clamp(s.low * 2, 0, 20), T('Бой под 1000 м', 'Fighting below 1000 m'))
      if (!c.notes.length) c.note(T('Бърза и чиста победа.', 'A quick, clean win.'))
      sim.radio(DRAG, T('Прекратявам. Имаш ме на филма. Прибираме се.', 'Knock it off. You have me on film. Going home.'))
      sim.finish({ success: true, score: c.s, notes: c.notes })
    } else if (s.him >= 4) sim.finish({ success: false, score: 20, reason: T('Драганов събра четири секунди филм от твоята опашка.', 'Draganov collected four seconds of film from your tail.') })
    else if (sim.t > 330) { const f = clamp(38 + sim.film * 14 - s.him * 5, 0, 72); sim.finish({ success: sim.film > 0.4, score: f, notes: [{ pts: 0, t: T(`Равен бой. Твоят филм: ${sim.film.toFixed(1)} с, неговият: ${s.him.toFixed(1)} с`, `A draw. Your film: ${sim.film.toFixed(1)} s, his: ${s.him.toFixed(1)} s`) }], reason: sim.film > 0.4 ? null : T('Времето изтече без попадения.', 'Time ran out without a hit.') }) }
  }
}

/* ───────────────────────── Part two: the war ───────────────────────── */

const scramble = {
  id: 'scramble', aircraft: 'mig21', part: 2,
  title: T('Готовност номер едно', 'Readiness one'),
  brief: T('Равнец, 05:40. Неопознат самолет без отговор на 121,5 МГц идва откъм морето. Излиташ веднага на форсаж. Елена те насочва от командния пункт. Приближи се отзад и разпознай целта. Оръжието остава на предпазител.',
    'Ravnets, 05:40. An unidentified aircraft, silent on 121.5 MHz, is coming in from the sea. Take off at once in afterburner. Elena vectors you from the command post. Come up from behind and identify it. Weapons stay safe.'),
  goals: [T('Излети за под 60 секунди', 'Airborne in under 60 seconds'), T('Следвай курса на Елена', 'Follow Elena’s vectors'), T('Приближи до 500 м в задната полусфера', 'Close to 500 m in the rear hemisphere')],
  setup (sim) {
    const w = sim.setWorld('coast'); const p = w.fromRunway(-1180, 0); sim.time = 'dawn'; sim.safe = true
    const a = sim.addAircraft('mig21', { x: p.x, y: 24.8, z: p.z, heading: 110, speed: 0, throttle: 0.2, gear: true, flaps: 1 }, { player: true })
    a.fuel = 2200
    this.bogey = sim.addTraffic('airliner', { x: 24000, y: 3600, z: 9500, heading: 290, speed: 430 }, { id: 'bogey', side: 'neutral', name: 'Цел 01', hp: 400 })
    sim.mark = this.bogey
    sim.setObjectives([{ t: T('Форсаж и излитане', 'Afterburner, take off') }, { t: T('Прибери колесника и задкрилките', 'Gear and flaps up') }, { t: T('Следвай курса към целта', 'Follow the vector to the target') }, { t: T('Застани зад целта, до 500 м', 'Hold behind the target, within 500 m') }])
    this.s = { v: 4, hold: 0 }
    sim.radio(RP, T('{call}-ти, въздух! Излитането разрешавам!', '{call}, scramble! Cleared for take-off!'))
  },
  update (sim, dt) {
    const s = this.s; const p = sim.player; const b = this.bogey
    if (lost(sim)) return
    const R = p.pos.distanceTo(b.pos)
    if (sim.step_ === 0 && !p.onGround && p.agl > 25) { sim.advance(); s.to = sim.t }
    if (sim.step_ === 1 && !p.ctl.gear && p.ctl.flaps === 0) sim.advance()
    s.v -= dt
    if (s.v < 0 && sim.step_ >= 1 && R > 2500) {
      s.v = 14
      const crs = (Math.round((p.headingTo(b.pos) + 360) % 360 / 5) * 5) % 360
      const c3 = String(crs).padStart(3, '0'); const dd = Math.round(R / 1000)
      sim.radio(GCI, T(`{call}-ти, курс ${c3}, височина ${(b.pos.y / 1000).toFixed(1)}, далечина ${dd}.`, `{call}, heading ${c3}, altitude ${(b.pos.y / 1000).toFixed(1)}, range ${dd}.`))
    }
    if (sim.step_ === 2 && R < 2200) { sim.advance(); sim.radio(GCI, T('Целта е пред теб. Намали. Виж какво е.', 'Target ahead of you. Slow down. Tell me what it is.')) }
    if (sim.step_ === 3) {
      const behind = v1.copy(b.pos).sub(p.pos).normalize().dot(b.fwd)
      if (R < 520 && behind > -0.2) s.hold += dt; else s.hold = Math.max(0, s.hold - dt * 0.5)
      if (s.hold > 5) {
        sim.advance(); const c = new Card()
        c.add(-clamp((s.to - 45) * 0.8, 0, 15), T(`Във въздуха след ${s.to.toFixed(0)} с`, `Airborne after ${s.to.toFixed(0)} s`))
        c.add(-clamp((sim.t - 200) / 6, 0, 30), T(`Прехват за ${(sim.t / 60).toFixed(1)} мин`, `Intercept in ${(sim.t / 60).toFixed(1)} min`))
        if (p.fuel < 500) c.add(-8, T('Аварийно малко гориво', 'Fuel at emergency level'))
        if (!c.notes.length) c.note(T('Прехват като по учебник.', 'A textbook intercept.'))
        sim.finish({ success: true, score: c.s, notes: c.notes })
      }
    }
    if (sim.t > 480 || p.fuel <= 0) sim.finish({ success: false, score: 0, reason: T('Целта премина бреговата линия без разпознаване.', 'The target crossed the coast unidentified.') })
  }
}

function fightEnd (sim, s, base, extra) {
  const p = sim.player; const c = new Card(base)
  c.add(-clamp((100 - p.hp) * 0.35, 0, 30), T(`Повреди по самолета: ${(100 - p.hp).toFixed(0)}%`, `Damage taken: ${(100 - p.hp).toFixed(0)}%`))
  c.add(-clamp((sim.t - 150) / 10, 0, 15), T(`Времетраене: ${(sim.t / 60).toFixed(1)} мин`, `Duration: ${(sim.t / 60).toFixed(1)} min`))
  extra?.(c)
  return c
}

const ambush = {
  id: 'ambush', aircraft: 'mig21', part: 2,
  title: T('Засада в радарната сянка', 'Ambush in the radar shadow'),
  brief: T('Два F-5 на Калдерия са летели плътно под пътническия самолет, невидими за радарите. Сега идват към вас. Кирил е до теб. Р-60 хваща само отзад, затова първо спечели позицията.',
    'Two Calderian F-5s flew tight beneath the airliner, invisible to radar. Now they are coming at you. Kiril is on your wing. The R-60 only sees hot tailpipes, so win the position first.'),
  goals: [T('Свали или прогони двата F-5', 'Shoot down or drive off both F-5s'), T('Не оставяй Кирил сам', 'Do not leave Kiril alone')],
  setup (sim) {
    sim.setWorld('coast'); sim.time = 'dawn'
    const p = sim.addAircraft('mig21', { x: 12000, y: 3700, z: 6000, heading: 100, speed: 760, throttle: 1 }, { player: true })
    p.fuel = 1700
    const a = sim.opts.assist; const sk = { easy: 0.12, standard: 0.34, real: 0.6 }[a]
    this.k = sim.addAircraft('mig21', { x: 11800, y: 3750, z: 6300, heading: 100, speed: 760, throttle: 1 }, { id: 'kiro', side: 'blue', skill: 0.4, name: 'Кирил' })
    this.f = [0, 1].map((i) => sim.addAircraft('f5', { x: 19000 + i * 500, y: 4300 + i * 200, z: 6800 - i * 1500, heading: 280, speed: 820, throttle: 1 }, { id: 'f5' + i, side: 'red', skill: sk, name: 'F-5E' }))
    if (a !== 'real') { p.hpBonus = true }
    sim.setObjectives([{ t: T('Свали първия F-5', 'Shoot down the first F-5') }, { t: T('Свали втория F-5', 'Shoot down the second F-5') }])
    this.s = {}
    sim.radio(KIRO, T('Две дири, дванайсет часа, малко по-високо! Това не са наши, {name}.', 'Two trails, twelve o’clock, slightly high! Those aren’t ours, {name}.'))
  },
  update (sim) {
    const s = this.s; const dead = this.f.filter((x) => !x.alive).length
    if (lost(sim, () => ({ kiro: this.k.alive }))) return
    if (dead > (s.d || 0)) { s.d = dead; sim.advance(); sim.radio(KIRO, dead === 1 ? T('Гори! Един по-малко! Къде е другият?', 'He’s burning! One down! Where’s the other?') : T('Чисто е. Боже… чисто е.', 'Clear. God… we’re clear.')) }
    if (!this.k.alive && !s.k) { s.k = 1; sim.radio(KIRO, T('Уцелиха ме… катапултирам!', 'I’m hit… ejecting!')) }
    if (dead === 2) { const c = fightEnd(sim, s, 100, (c) => { if (!this.k.alive) c.add(-20, T('Кирил беше свален', 'Kiril was shot down')) }); if (!c.notes.length) c.note(T('Два свалени, нито драскотина.', 'Two kills, not a scratch.')); sim.finish({ success: true, score: c.s, notes: c.notes, data: { kiro: this.k.alive, kills: sim.kills } }) } else if (sim.t > 360) { sim.finish({ success: true, score: 45 + dead * 15, notes: [{ pts: 0, t: T('Противникът се оттегли с последното гориво.', 'The enemy withdrew on his last fuel.') }], data: { kiro: this.k.alive, kills: sim.kills } }) }
  }
}

const recon = {
  id: 'recon', aircraft: 'mig21', part: 2,
  title: T('Фиордът', 'The fjord'),
  brief: T('Три обекта в залива на остров Каста: радар, ракетни катери и горивна база. Под 95 м радарите не те виждат. Снимай всеки обект от по-малко от 1500 м, после излез на изток над открито море.',
    'Three sites on the island of Casta: a radar, missile boats and a fuel depot. Below 95 m the radars cannot see you. Photograph each site from under 1500 m, then leave to the east over open sea.'),
  goals: [T('Снимай трите обекта', 'Photograph all three sites'), T('Остани под 95 м', 'Stay below 95 m'), T('Излез на изток', 'Exit to the east')],
  setup (sim) {
    sim.setWorld('islands'); sim.time = 'day'; sim.safe = true
    const r = sim.opts.route || 'fjord'
    const st = r === 'high' ? { x: -17000, y: 7500, z: fjordZ(-9000), heading: 90, speed: 950 } : r === 'sea' ? { x: -15000, y: 70, z: 6500, heading: 90, speed: 800 } : { x: -15000, y: 80, z: fjordZ(-11000) + 200, heading: 90, speed: 800 }
    const p = sim.addAircraft('mig21', { ...st, throttle: 0.85 }, { player: true }); p.fuel = 1900
    sim.addTarget({ id: 'radar', x: 900, z: fjordZ(900) - 900, name: T('Радар', 'Radar'), kind: 'radar' })
    sim.addTarget({ id: 'boats', x: 3300, y: 6, z: fjordZ(3300) - 330, name: T('Ракетни катери', 'Missile boats'), kind: 'boats' })
    sim.addTarget({ id: 'fuel', x: 4600, z: fjordZ(4600) - 700, name: T('Горивна база', 'Fuel depot'), kind: 'fuel' })
    sim.addSam(900, fjordZ(900) - 960); sim.addSam(5600, fjordZ(5600) + 1500)
    if (r === 'high') sim.addSam(-6000, 3000)
    sim.setObjectives([{ t: T('Снимай радара', 'Photograph the radar') }, { t: T('Снимай ракетните катери', 'Photograph the missile boats') }, { t: T('Снимай горивната база', 'Photograph the fuel depot') }, { t: T('Излез на изток', 'Leave to the east') }])
    this.s = { det: 0, q: 0 }
    sim.radio(KIRO, r === 'high' ? T('Дотук те прикривам. Горе си видим от целия остров, мърдай бързо.', 'This is as far as I cover you. The whole island can see you up there, keep moving.') : T('Дотук бях. Дръж се за водата, {name}. Ниско, още по-ниско.', 'This is as far as I go. Stay with the water, {name}. Low. Lower.'))
    if (r === 'high') sim.targets.forEach((t) => { t.high = true })
  },
  range (sim, t) {
    const p = sim.player; const R = p.pos.distanceTo(t.pos); const flat = Math.hypot(p.pos.x - t.pos.x, p.pos.z - t.pos.z)
    const ang = Math.acos(clamp(v1.copy(t.pos).sub(p.pos).normalize().dot(p.fwd), -1, 1)) / DEG
    const ok = p.agl > 1500 ? flat < p.pos.y * 0.45 && Math.abs(p.bank) < 25 : R < 1500 && ang < 75
    return { R, ok, ang }
  },
  photo (sim) {
    let best = null
    for (const t of sim.targets) if (!t.done) { const r = this.range(sim, t); if (r.ok && (!best || r.R < best.r.R)) best = { t, r } }
    sim.emit('photo', { ok: !!best })
    if (!best) return 'miss'
    best.t.done = true
    const q = sim.player.agl > 1500 ? 70 : clamp(110 - best.r.R / 25 - Math.max(0, Math.abs(sim.player.bank) - 30) * 0.3, 50, 100)
    this.s.q += q; best.t.q = q
    const i = sim.targets.indexOf(best.t); sim.objectives[i].state = 'done'
    const n = sim.objectives.findIndex((o) => o.state === 'todo' || o.state === 'now')
    if (n >= 0) sim.objectives[n].state = 'now'
    if (sim.targets.every((t) => t.done)) sim.radio(GCI, T('Имаме три от три. Махай се оттам. На изток, {call}, на изток!', 'Three of three. Get out of there. East, {call}, east!'))
    return 'ok'
  },
  update (sim, dt) {
    const s = this.s; const p = sim.player
    const n = sim.targets.filter((t) => t.done).length
    if (lost(sim, () => ({ photos: n }))) return
    sim.mark = sim.targets.find((t) => !t.done) || null
    if (sim.warn > 0) s.det += dt
    if (sim.warn === 3 && !s.m) { s.m = 1; sim.radio(GCI, T('Пуск! Пуск! Ниско, зад скалите!', 'Launch! Launch! Get low, behind the rocks!')) }
    if (sim.warn < 3) s.m = 0
    for (const t of sim.targets) if (!t.done && p.pos.x > t.pos.x + 5000 && !t.gone) { t.gone = true }
    if ((p.pos.x > 12500 && n > 0) || (n === 3 && Math.hypot(p.pos.x, p.pos.z) > 13500)) {
      const c = new Card(n * 33.4)
      if (n === 3) sim.advance()
      c.note(T(`Снимани обекти: ${n} от 3`, `Sites photographed: ${n} of 3`))
      if (n) c.add(-clamp((95 - s.q / n) * 0.4, 0, 15), T(`Качество на снимките: ${(s.q / n).toFixed(0)}%`, `Photo quality: ${(s.q / n).toFixed(0)}%`))
      c.add(-clamp(s.det * 0.5, 0, 20), T(`Засечен от радарите: ${s.det.toFixed(0)} с`, `Tracked by radar: ${s.det.toFixed(0)} s`))
      c.add(-clamp((100 - p.hp) * 0.2, 0, 15), T(`Повреди: ${(100 - p.hp).toFixed(0)}%`, `Damage: ${(100 - p.hp).toFixed(0)}%`))
      sim.finish({ success: n >= 2, score: c.s, notes: c.notes, data: { photos: n, detected: s.det > 8 }, reason: n >= 2 ? null : T('Една снимка не стига за разузнавателния отдел.', 'One photograph is not enough for intelligence.') })
    } else if (p.pos.x > 12500 || sim.t > 420 || p.fuel <= 0) sim.finish({ success: false, score: 0, reason: T('Напусна района без снимки.', 'You left the area without photographs.') })
  }
}

const rescue = {
  id: 'rescue', aircraft: 'mig29', part: 2,
  title: T('Прикритие', 'Top cover'),
  brief: T('Ми-17 виси над скалистия бряг и вади човек от водата. Трябват му три минути. Към него идват Mirage F1. Летиш МиГ-29: Р-73 хваща цел до 45° от носа и под всякакъв ракурс. Пусни фалшиви цели, щом чуеш сирената.',
    'A Mi-17 hovers over the rocky shore, pulling a man from the water. It needs three minutes. Mirage F1s are heading for it. You fly the MiG-29: the R-73 locks up to 45° off the nose from any aspect. Drop flares when you hear the warning.'),
  goals: [T('Опази хеликоптера 3 минути', 'Protect the helicopter for 3 minutes'), T('Свали или отклони Mirage F1', 'Shoot down or draw off the Mirage F1s')],
  setup (sim) {
    sim.setWorld('islands'); sim.time = 'dusk'
    const p = sim.addAircraft('mig29', { x: -17000, y: 2200, z: 1500, heading: 70, speed: 850, throttle: 0.9 }, { player: true }); p.fuel = 2600
    this.h = sim.addTraffic('mi17', { x: -14200, y: 28, z: 0, heading: 250, speed: 0 }, { id: 'mi17', side: 'blue', name: 'Ми-17', hp: 520 })
    const sk = this.sk = { easy: 0.12, standard: 0.36, real: 0.62 }[sim.opts.assist]
    this.f = [0, 1].map((i) => sim.addAircraft('f1', { x: 1500 + i * 700, y: 3200 + i * 300, z: -2500 + i * 1800, heading: 270, speed: 850, throttle: 1 }, { id: 'f1' + i, side: 'red', skill: sk, name: 'Mirage F1', ai: { prefer: i ? 'mi17' : null, firstMissile: 14 } }))
    sim.setObjectives([{ t: T('Прикрий Ми-17', 'Cover the Mi-17'), timer: 180 }])
    this.s = {}
    sim.radio(MI, T('Виждам го! Маха с ръка! Три минути, момчета, дайте ми само три минути.', 'I see him! He’s waving! Three minutes, boys, just give me three minutes.'))
  },
  update (sim) {
    const s = this.s; const h = this.h
    if (lost(sim, () => ({ heli: h.alive }))) return
    sim.objectives[0].timer = Math.max(0, 180 - sim.t)
    const dead = this.f.filter((x) => !x.alive).length
    if (!s.w2 && (sim.t > 80 || dead === 2)) {
      s.w2 = 1
      this.f.push(sim.addAircraft('f1', { x: 1500, y: 4200, z: 5200, heading: 280, speed: 900, throttle: 1 }, { id: 'f13', side: 'red', skill: this.sk + 0.1, name: 'Mirage F1', ai: { prefer: 'mi17', firstMissile: 12 } }))
      sim.radio(GCI, T('{call}-ти, още един от изток, височина четири хиляди!', '{call}, one more from the east, altitude four thousand!'))
    }
    if (!s.h && sim.t > 90) { s.h = 1; sim.radio(MI, T('Въжето е при него! Още малко!', 'He’s got the line! Nearly there!')) }
    if (h.hp < 260 && !s.d) { s.d = 1; sim.radio(MI, T('Пробиха ни! Махнете ги от мен!', 'We’re hit! Get them off me!')) }
    const all = s.w2 && this.f.every((x) => !x.alive)
    if (!h.alive) sim.finish({ success: false, score: 20, reason: T('Хеликоптерът беше свален.', 'The helicopter was shot down.'), data: { heli: false, kills: sim.kills } })
    else if (sim.t >= 180 || (all && sim.t > 60)) {
      sim.advance(); sim.radio(MI, T('На борда е! Прибираме се! Черпя цялата ескадрила!', 'He’s aboard! We’re going home! Drinks are on me!'))
      const c = new Card(70 + sim.kills * 12)
      c.note(T(`Свалени: ${sim.kills}`, `Kills: ${sim.kills}`))
      c.add(-clamp((520 - h.hp) * 0.04, 0, 15), T('Повреди по хеликоптера', 'Damage to the helicopter')); c.add(-clamp((100 - sim.player.hp) * 0.2, 0, 15), T(`Повреди по самолета: ${(100 - sim.player.hp).toFixed(0)}%`, `Damage taken: ${(100 - sim.player.hp).toFixed(0)}%`))
      sim.finish({ success: true, score: c.s, notes: c.notes, data: { heli: true, kills: sim.kills } })
    }
  }
}

const cripple = approach({
  id: 'cripple', aircraft: 'mig29', part: 2, world: 'coast', time: 'night', dist: 9000, side: 350, off: 0, speed: 380, fuel: 420, vApp: 290, vTd: 245, cross: 7, pass: 25, limit: 400,
  title: T('На един двигател', 'On one engine'),
  brief: T('Нощ, страничен вятър 7 м/с, левият двигател е спрял, крилото е пробито и самолетът тегли наляво. Гориво има за един подход. Светлините на Равнец са пред теб.',
    'Night, a 7 m/s crosswind, the left engine is dead, the wing is holed and the aircraft pulls to one side. There is fuel for a single approach. The lights of Ravnets are ahead.'),
  goals: [T('Дръж 290 км/ч на глисадата', 'Hold 290 km/h on the glide path'), T('Компенсирай вятъра', 'Correct for the wind'), T('Спирачен парашут след допира', 'Brake chute after touchdown')],
  start (sim, ac) {
    ac.engineOut = 0.5; ac.asym = 0.28; ac.hp = 48; ac.flares = 0; ac.missiles = 0
    sim.radio(GCI, T('{call}-ти, виждам те. Девет километра. Аз съм тук през цялото време. Чуваш ли? През цялото време.', '{call}, I have you. Nine kilometres. I’m with you all the way down. Do you hear? All the way.'))
  },
  live (sim, p, s, d) {
    if (!s.a && d < 5500) { s.a = 1; sim.radio(GCI, T('Пет километра. Пожарните са на пистата. Не гледай към тях.', 'Five kilometres. The fire trucks are by the runway. Don’t look at them.')) }
    if (!s.b && d < 3500 && d > 800 && p.ias < 250) { s.b = 1; sim.radio(RP, T('Скоростта, {call}! Дай десния докрай!', 'Speed, {call}! Everything you’ve got on the right one!')) }
  }
})

const duel = {
  id: 'duel', aircraft: 'mig29', part: 2,
  title: T('Дуел с Карвел', 'Duel with Karvel'),
  brief: T('05:41. До примирието остават деветнайсет минути. Карвел води два бомбардировача към Бургас. Той е най-добрият, срещу когото си летял. Имаш последните две Р-73 и пълно оръдие. Не го гони в хоризонтала, използвай вертикала и тягата на РД-33.',
    '05:41. The ceasefire is nineteen minutes away. Karvel is leading two bombers towards Burgas. He is the best you have ever flown against. You carry the last two R-73s and a full gun. Don’t chase him around the horizontal; use the vertical and the thrust of the RD-33s.'),
  goals: [T('Спри бомбардировачите до брега', 'Stop the bombers before the coast'), T('Победи Карвел', 'Defeat Karvel')],
  setup (sim) {
    sim.setWorld('coast'); sim.time = 'dawn'
    const p = sim.addAircraft('mig29', { x: 20000, y: 4800, z: 2000, heading: 80, speed: 880, throttle: 1 }, { player: true }); p.fuel = 2700; p.missiles = 2
    const a = sim.opts.assist
    this.k = sim.addAircraft('f1', { x: 30500, y: 5600, z: 800, heading: 270, speed: 880, throttle: 1 }, { id: 'karvel', side: 'red', skill: { easy: 0.3, standard: 0.62, real: 0.92 }[a], name: 'Карвел', ai: { firstMissile: 10 } })
    this.k.flares = 48; this.k.hp = a === 'easy' ? 100 : 150
    this.b = [0, 1].map((i) => sim.addTraffic('bomber', { x: 52000 + i * 500, y: 5200, z: -200 + i * 900, heading: 268, speed: 640 }, { id: 'bomber' + i, side: 'red', name: 'Бомбардировач', hp: 150 }))
    if (sim.opts.wing) this.w = sim.addAircraft('mig29', { x: 19700, y: 4900, z: 2400, heading: 80, speed: 880, throttle: 1 }, { id: 'viktor', side: 'blue', skill: 0.5, name: 'Виктор', ai: { prefer: 'bomber0', firstMissile: 14 } })
    sim.setObjectives([{ t: T('Свали бомбардировачите', 'Shoot down the bombers') }, { t: T('Победи Карвел', 'Defeat Karvel') }])
    sim.objectives[1].state = 'now'
    this.s = {}
    sim.radio(KARV, T('Добро утро, {call}-ти. Мислех, че ще спиш до мира.', 'Good morning, {call}. I thought you would sleep until peace.'))
    if (this.w) sim.radio(VIK, T('Бомбардировачите са мои. Той е твой. Не го изпускай.', 'The bombers are mine. He’s yours. Don’t lose him.'))
  },
  update (sim) {
    const s = this.s; const k = this.k; const bd = this.b.filter((x) => !x.alive).length
    if (lost(sim, () => ({ bombers: bd, karvel: !k.alive }))) return
    if (bd === 2) sim.objectives[0].state = 'done'
    if (k.hp < 55 && !s.h && k.alive) { s.h = 1; sim.radio(KARV, T('Хубаво. Много хубаво. Кой те е учил?', 'Good. Very good. Who taught you?')) }
    if (!k.alive && !s.k) { s.k = 1; sim.objectives[1].state = 'done'; sim.radio(KARV, T('Кажи им… че накрая беше честно.', 'Tell them… that in the end it was fair.')) }
    const over = this.b.some((b) => b.alive && b.pos.x < 14500)
    if (over) { sim.finish({ success: false, score: 25, reason: T('Бомбардировачите стигнаха брега.', 'The bombers reached the coast.'), data: { bombers: bd, karvel: !k.alive, city: true } }); return }
    if (bd === 2 && !k.alive) { const c = fightEnd(sim, s, 100); if (!c.notes.length) c.note(T('Безупречен бой.', 'A flawless fight.')); sim.finish({ success: true, score: c.s, notes: c.notes, data: { bombers: 2, karvel: true, kills: sim.kills } }) } else if (bd === 2 && sim.t > 240) {
      sim.radio(KARV, T('Горивото ми свърши, {call}-ти. И войната ми също.', 'I am out of fuel, {call}. And out of war.'))
      sim.finish({ success: true, score: 72, notes: [{ pts: 0, t: T('Бомбардировачите са спрени. Карвел се оттегли.', 'The bombers were stopped. Karvel withdrew.') }], data: { bombers: 2, karvel: false, kills: sim.kills } })
    }
  }
}

const formation = {
  id: 'formation', aircraft: 'mig29', part: 2,
  title: T('Крило до крило', 'Wing to wing'),
  brief: T('Оръжието е на предпазител. Застани до Карвел, между 25 и 160 м, и дръж строя 30 секунди, докато говориш. Ако те види в мерника си, ще стреля. Ако те види до крилото си, може и да слуша.',
    'Weapons are safe. Come alongside Karvel, between 25 and 160 m, and hold formation for 30 seconds while you talk. If he sees you in his sight he will fire. If he sees you on his wing he may listen.'),
  goals: [T('Приближи Карвел отстрани', 'Join on Karvel from the side'), T('Дръж строя 30 секунди', 'Hold formation for 30 seconds')],
  setup (sim) {
    sim.setWorld('coast'); sim.time = 'dawn'; sim.safe = true
    const p = sim.addAircraft('mig29', { x: 27000, y: 5000, z: 1600, heading: 280, speed: 780, throttle: 0.8 }, { player: true }); p.fuel = 2600
    this.k = sim.addAircraft('f1', { x: 25400, y: 5200, z: 600, heading: 280, speed: 680, throttle: 0.7 }, { id: 'karvel', side: 'grey', skill: 0.6, name: 'Карвел', ai: { route: [{ x: 9000, y: 5000, z: -3500, v: 660 }, { x: -2000, y: 5300, z: -9000, v: 660 }, { x: -12000, y: 5000, z: -4000, v: 640 }, { x: -20000, y: 5000, z: 2000, v: 640 }] } })
    this.k.pilot.mode = 'route'; this.k.god = true
    sim.mark = this.k
    sim.setObjectives([{ t: T('Приближи Карвел отстрани', 'Join on Karvel from the side') }, { t: T('Дръж строя 30 с', 'Hold formation for 30 s'), timer: 30 }])
    this.s = { hold: 0, line: 0 }
    sim.radio(KARV, T('Стоиш ми зад гърба и не стреляш. Или си глупав, или носиш нещо.', 'You are behind me and you are not shooting. Either you are a fool, or you are carrying something.'))
  },
  update (sim, dt) {
    const s = this.s; const p = sim.player; const R = p.pos.distanceTo(this.k.pos)
    if (lost(sim)) return
    const LINES = [
      T('Конвоят не го потопихме ние, Карвел. От катерите ви в Каста липсват седем ракети.', 'We did not sink your convoy, Karvel. Seven missiles are missing from your boats at Casta.'),
      T('Война е. Ракетите се изстрелват.', 'It is a war. Missiles get fired.'),
      T('По кого? Ние не сме загубили нито един кораб. Нито един.', 'At whom? We have not lost a single ship. Not one.'),
      T('…На този кораб беше брат ми.', '…My brother was on that ship.')
    ]
    if (R < 160 && R > 25) {
      if (sim.step_ === 0) sim.advance()
      s.hold += dt
      const n = Math.floor(s.hold / 7)
      if (n > s.line && LINES[n - 1]) { sim.radio(n % 2 ? 'me' : KARV, LINES[n - 1]); s.line = n }
    }
    if (sim.objectives[1]) sim.objectives[1].timer = Math.max(0, 30 - s.hold)
    if (s.hold >= 30) { while (sim.step_ >= 0) sim.advance(); const c = new Card(); c.add(-clamp((sim.t - 80) / 6, 0, 30), T(`Време: ${sim.t.toFixed(0)} с`, `Time: ${sim.t.toFixed(0)} s`)); if (!c.notes.length) c.note(T('Строй като на парад.', 'Formation fit for a parade.')); sim.finish({ success: true, score: c.s, notes: c.notes }) } else if (sim.t > 260) sim.finish({ success: false, score: 0, reason: T('Карвел се отдалечи и зави към града.', 'Karvel pulled away and turned towards the city.') })
  }
}

const free = {
  id: 'free', aircraft: 'l39', part: 0,
  title: T('Свободен полет', 'Free flight'),
  brief: T('Небето е твое. Избери самолет, час и място.', 'The sky is yours. Choose an aircraft, a time of day and a place.'),
  goals: [],
  setup (sim) {
    const o = sim.opts; const w = sim.setWorld(o.world || 'plain'); sim.time = o.time || 'day'
    const type = o.aircraft || 'l39'
    if (o.start === 'runway' && w.runway) { const p = w.fromRunway(-1180, 0); sim.addAircraft(type, { x: p.x, y: w.runway.elev + 2.1, z: p.z, heading: w.runway.heading, speed: 0, throttle: 0, gear: true, flaps: 1 }, { player: true }) } else sim.addAircraft(type, { x: -9000, y: 2500, z: w.runway ? 3000 : 5000, heading: 90, speed: type === 'l39' ? 500 : 750, throttle: 0.8 }, { player: true })
    if (o.foes) for (let i = 0; i < o.foes; i++) sim.addAircraft(i % 2 ? 'f5' : 'f1', { x: 5000 + i * 900, y: 3500 + i * 300, z: -3000, heading: 260, speed: 750, throttle: 1 }, { side: 'red', id: 'foe' + i, skill: { easy: 0.15, standard: 0.4, real: 0.7 }[o.assist], name: i % 2 ? 'F-5E' : 'Mirage F1' })
    sim.setObjectives([]); sim.free = true
  },
  update (sim) { if (sim.player.crashed) lost(sim) }
}

export const MISSIONS = { takeoff, landing, aerobatics, bfm: dogfightSchool, scramble, ambush, recon, rescue, cripple, duel, formation, free }
export const makeMission = (id) => Object.create(MISSIONS[id])
export { smooth }
