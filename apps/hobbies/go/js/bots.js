// 三档对手怎么选下一手。棋力靠 9 路上互相对战比出来，结果在 data/bots.json。
// 复盘时 13 路和 19 路也用它，只让它在那一处附近下（near），没有比过整盘。
import { pass, play } from "./rules.js"
import { engineOf, random } from "./engine.js"

const SETTLED = 0.9 // 归属这么确定的地方，再下也没有意义
export const PLAYOUTS = { basic: 150, strong: 3000 }

// 入门：看得见提子和逃跑，偶尔漏看；其余的手不讲究
function easy(game, seed) {
  const { size } = game, { W, cell, fromGame, ownership } = engineOf(size)
  const b = fromGame(game), c = game.turn, rnd = random(seed), own = ownership(game, { playouts: 120, seed })
  const list = []
  for (let i = 0; i < size * size; i++) {
    const p = cell(i)
    if (!b.legal(p, c) || b.eye(p, c) || Math.abs(own[i]) > SETTLED || !play(game, i).ok) continue
    const a = b.after(p, c)
    let saves = 0, hits = 0, near = 0
    for (const d of [-W, 1, W, -1]) {
      const k = b.color[p + d]
      if (k === c && a.libs > 1 && b.atari(b.head[p + d])) saves = b.size[b.head[p + d]]
      if (k === 3 - c && a.libs > 1 && b.breaths(p + d, 3) === 2) hits = 1
      if (k === 1 || k === 2) near = 1
    }
    for (const d of [-W - 1, -W + 1, W - 1, W + 1]) if (b.color[p + d] === 1 || b.color[p + d] === 2) near = 1
    const x = i % size, y = Math.floor(i / size), edge = Math.min(x, size - 1 - x, y, size - 1 - y)
    list.push({ i, takes: a.takes, saves, hits, bad: a.libs < 2, w: (near ? 3 : 1) * (edge === 0 ? 0.15 : edge === 1 ? 0.7 : 1) })
  }
  const most = (key) => list.filter((m) => m[key]).sort((x, y) => y[key] - x[key])[0]
  if (most("takes") && rnd() < 0.8) return most("takes").i
  if (most("saves") && rnd() < 0.65) return most("saves").i
  if (most("hits") && rnd() < 0.35) { const h = list.filter((m) => m.hits); return h[Math.floor(rnd() * h.length)].i }
  const calm = list.filter((m) => !m.bad)
  let left = rnd() * calm.reduce((s, m) => s + m.w, 0)
  for (const m of calm) if ((left -= m.w) <= 0) return m.i
  return null
}

function reader(game, playouts, { komi, seed, ms, near }) {
  const { cell, fromGame, search } = engineOf(game.size), b = fromGame(game), banned = new Set()
  for (let i = 0; i < game.grid.length; i++) if (b.legal(cell(i), game.turn) && !play(game, i).ok) banned.add(cell(i))
  const r = search(b, game.turn, { playouts, komi, seed, banned, ms, near }), open = (m) => Math.abs(r.own[m.move]) < SETTLED
  let best = r.order[0]
  // 最想下的那手周围已经定了：可能是真的定了，也可能正是这一手把它定下来的。
  // 看看停一手会不会吃亏，不吃亏才去下别处没定的地方，全都定了就停一手
  if (best && !open(best)) {
    const c = 3 - game.turn, side = game.turn === 1 ? 1 : -1, sum = (own) => own.reduce((s, v) => s + v, 0) * side
    const q = search(fromGame(pass(game)), c, { playouts: Math.max(60, r.did >> 1), komi, seed: seed + 1, near })
    if (sum(r.own) - sum(q.own) < 2) best = r.order.find(open)
  }
  return { move: best?.move ?? null, rate: r.rate, own: r.own, order: r.order }
}

export function choose(game, tier, { komi = 7, seed = 1, ms, near, playouts = PLAYOUTS[tier] } = {}) {
  if (tier === "easy") return { move: easy(game, seed) }
  return reader(game, playouts, { komi, seed, ms, near })
}
