// 复盘：从一盘棋里找出程序能确认的问题，和一手下得好的。只算不画。
// 每个问题都由搜索程序两头核对过：当时有办法，下完这手以后对方有办法。电脑的估算只用来排先后，不写进评语。
// 先在附近找，找得快；挑出来的再放到更大的范围里核对一遍，站不住的就换下一处。
import { chains, chased, cutAt, danger, fate, lineOf, rescue } from "./check.js"
import { engineOf } from "./engine.js"
import { replay } from "./record.js"
import { groupAt, neighbors, pass, play } from "./rules.js"

const MOST = 3, WORTH = 4, LONG = 7, TOLD = 16 // 最多挑几处；差 4 目以上才算要紧；演示最多几手，放实战里下过的可以长一些
const LOOK = { 9: 6, 13: 9, 19: 12 } // 仔细估算几处：大棋盘手数多，多看几处
const engine = (g) => { const { fromGame, search } = engineOf(g.size); return (opts, side = g.turn) => search(fromGame(g), side, opts) }

// 这些点周围 by 路以内的一片。9 路小，看整盘
export function around(size, pts, by) {
  if (size === 9) return undefined
  const x = (i) => i % size, y = (i) => Math.floor(i / size), out = []
  for (let i = 0; i < size * size; i++) if (pts.some((p) => Math.abs(x(p) - x(i)) <= by && Math.abs(y(p) - y(i)) <= by)) out.push(i)
  return out
}
// 从 c 这一方看，照这样下去 zone 这一片里大概多几目。大棋盘别处起伏大，会把一处的得失盖住，所以只数这一片
const worth = (g, c, zone) => { const { own } = engine(g)({ playouts: 240, seed: 7, near: zone }); return (zone ?? own.map((_, i) => i)).reduce((s, i) => s + own[i], 0) * (c === 1 ? 1 : -1) }
const hot = (g, c) => chains(g.grid, g.size).filter((x) => x.color === c && x.air.length <= 3 || x.color === c && x.stones.length > 2)

// 第 k 手（从 0 数）是 c 下的。g 是下之前，h 是下之后，next 是对方接着下的一手
function inspect(g, h, m, next, memo) {
  const c = g.turn, foe = 3 - c, N = g.size, bad = [], fine = []
  for (const x of hot(g, c)) {
    const d = danger(g.grid, N, x.at, { memo })
    if (!d) continue
    const save = rescue(g.grid, N, x.at, { memo })
    if (!save?.length) continue // 已经救不回来，或者算不清楚
    if (save.includes(m)) fine.push({ kind: "save", at: x.at, n: x.stones.length, stones: x.stones })
    else if (h.grid[x.at] === c && danger(h.grid, N, x.at, { memo })) bad.push({ kind: x.air.length === 1 ? "atari" : d.shut ? "live" : "run", at: x.at, n: x.stones.length, stones: x.stones, moves: save })
  }
  for (const x of hot(g, foe)) {
    const d = danger(g.grid, N, x.at, { memo })
    if (!d || !rescue(g.grid, N, x.at, { memo })?.length) continue // 他先下也跑不掉的，不用急着吃
    if (d.by.includes(m)) fine.push({ kind: "kill", at: x.at, n: x.stones.length, stones: x.stones })
    else if (h.grid[x.at] === foe && rescue(h.grid, N, x.at, { memo })?.length) bad.push({ kind: "miss", at: x.at, n: x.stones.length, stones: x.stones, moves: d.by })
  }
  // 自己把气下没了：原来好好的，下完这手只剩一口气
  const own = groupAt(h.grid, N, m)
  if (own.liberties.length === 1 && own.stones.length > 1 && !h.taken.length && danger(h.grid, N, m) && !own.stones.some((s) => bad.some((b) => b.stones.includes(s)))) bad.push({ kind: "self", at: m, n: own.stones.length, stones: own.stones, moves: null })
  // 断点：对方真的断进来了，才算
  if (next >= 0) for (const { pair } of cutAt(g.grid, N, c, next).slice(0, 1)) bad.push({ kind: "cut", at: next, n: 0, stones: pair.flatMap((p) => groupAt(g.grid, N, p).stones), moves: [next] })
  const cut = cutAt(g.grid, N, foe, m)[0]
  if (cut) fine.push({ kind: "cut", at: m, n: Math.min(...cut.pair.map((p) => groupAt(g.grid, N, p).stones.length)), stones: cut.pair })
  if (cutAt(g.grid, N, c, m).length) fine.push({ kind: "fix", at: m, n: 0, stones: [m] })
  return { bad, fine }
}

// note(第几手)：算到哪里了；0 是整盘看完了，正在核对挑出来的几处
export function lookBack(rec, { note } = {}) {
  const line = replay(rec), { moves, me } = rec, bad = [], fine = [], memo = new Map()
  for (let k = 0; k < line.length - 1; k++) {
    if (line[k].turn !== me || moves[k] < 0) continue
    note?.(k + 1)
    const r = inspect(line[k], line[k + 1], moves[k], moves[k + 1] ?? -1, memo)
    bad.push(...r.bad.map((b) => ({ k, ...b }))); fine.push(...r.fine.map((b) => ({ k, ...b })))
  }
  bad.push(...chases(line, moves, me, memo))
  note?.(0)
  const picked = pickBad(line, moves, me, bad), all = [...picked, ...losses(line, moves, me, picked).filter((b) => !picked.some((p) => p.k === b.k))]
  return { bad: all.sort((a, b) => b.value - a.value).slice(0, MOST).sort((a, b) => a.k - b.k), good: pickFine(line, moves, me, fine) }
}

// 下在 m 以后，这块棋还是跑不掉。现在不能下是因为打劫的，不算跑不掉
const fails = (g, at, m) => { const r = play(g, m); return r.ok ? groupAt(r.game.grid, g.size, at).liberties.length < 2 || chased(r.game.grid, g.size, at) : r.reason === "suicide" }
// 只剩一口气，轮到自己：长出去，或者提掉旁边只剩一口气的，下完照样被征到头，就是跑不掉
function caught(g, at) {
  const own = groupAt(g.grid, g.size, at)
  if (own.liberties.length > 1) return false
  const gaps = own.stones.flatMap((s) => neighbors(s, g.size)).filter((i) => g.grid[i] === 3 - g.grid[at]).map((i) => groupAt(g.grid, g.size, i).liberties).filter((l) => l.length === 1).flat()
  return [...own.liberties, ...gaps].every((m) => fails(g, at, m))
}

// 救不回来的棋还在往外长：从这一手起，每次轮到自己都已经救不活，却又给它加了两颗以上，最后整块没了。
// more 是加了几颗，gone 是最后一共搭进去几颗，hit 是实战里后来真的下了什么（-1 是停一手）
function chases(line, moves, me, memo) {
  const out = [], N = line[0].size
  // 先近看筛一遍，再远看核对，那个慢
  const near = (g, at) => caught(g, at) || !!rescue(g.grid, N, at, { memo })?.every((m) => fails(g, at, m)), sure = (g, at) => caught(g, at) || ends(g, at, me, me) === "dead"
  for (let k = 0, free = 0; k < line.length - 1; k++) {
    const g = line[k], m = moves[k]
    if (k < free || g.turn !== me || m < 0) continue
    const at = neighbors(m, N).find((i) => g.grid[i] === me && groupAt(g.grid, N, i).liberties.length < 3)
    if (at === undefined || groupAt(line[k + 1].grid, N, m).liberties.length > 2) continue
    const j = line.findIndex((h, i) => i > k && h.grid[at] !== me), end = j < 0 ? line.length : j, mine = [] // 到 end 这一手，那块棋没了
    for (let i = k; i < end; i++) if (line[i].turn === me) mine.push(i)
    const more = mine.filter((i) => i < end - 1 && moves[i] >= 0 && groupAt(line[i + 1].grid, N, at).stones.includes(moves[i])).length
    if (more < 2 || !mine.every((i) => near(line[i], at)) || !mine.every((i) => sure(line[i], at))) continue
    const { stones } = groupAt(g.grid, N, at)
    out.push({ kind: "chase", k, at, n: stones.length, stones, more, gone: groupAt(line[end - 1].grid, N, at).stones.length, hit: moves.slice(k + 1, end) })
    free = end
  }
  return out
}

// 真的丢掉的大块：被提掉的，或者到最后也没活的。上面已经说到的不重复。
// 从哪里开始找，由电脑估算决定；写出来的只有核对过的：
//   gone 一共丢了几颗，end 第几手被提掉（left 表示没被提，到最后也没活）
//   from 到这一手，自己先下也已经救不回来（放宽两路再问一遍，还是一样，才说；证明不了就是 null）
//   better 在第 k 手，下在这里对方就吃不掉，实战那手下完就吃得掉（两头有一头对不上就是 null）
//   hit 实战里后来真的下了什么，太长只放前面一段
function losses(line, moves, me, picked) {
  const N = line[0].size, big = N === 9 ? 3 : 4, foe = 3 - me, last = line.at(-1), all = [], out = [], s = me === 1 ? 1 : -1
  const sizes = (grid, list) => list.map((i) => groupAt(grid, N, i).stones).sort((a, b) => b.length - a.length)[0]
  line.forEach((g, j) => {
    // 被提了又马上提回更多的（倒扑这一类），不算丢
    if (j && line[j - 1].turn === foe && g.taken.length >= big && !(line[j + 1]?.taken.length >= g.taken.length)) all.push({ end: j, stones: g.taken, main: sizes(line[j - 1].grid, g.taken) })
  })
  const { own } = engine(last)({ playouts: 240, seed: 7 }), dead = chains(last.grid, N).filter((x) => x.color === me && own[x.at] * s < -0.3).sort((a, b) => b.stones.length - a.stones.length).slice(0, 4).filter((x) => ends(last, x.at, me, me, LESS) === "dead")
  for (const x of dead) {
    const near = all.find((e) => e.left && e.main.some((i) => x.stones.some((o) => Math.max(Math.abs((i % N) - (o % N)), Math.abs(Math.floor(i / N) - Math.floor(o / N))) <= 2)))
    if (!near) all.push({ end: line.length, stones: x.stones, main: x.stones, left: true })
    else { near.stones = [...near.stones, ...x.stones]; if (x.stones.length > near.main.length) near.main = x.stones }
  }
  for (const { end, stones, main, left } of all.filter((e) => e.stones.length >= big).sort((a, b) => b.stones.length - a.stones.length).slice(0, 2)) {
    if (picked.some((b) => b.k < end && b.stones.some((i) => stones.includes(i)))) continue
    const since = (i) => { let j = end - 1; while (j > 0 && line[j - 1].grid[i] === me) j--; return j }
    const at = main.map((i) => [i, since(i)]).sort((a, b) => a[1] - b[1])[0][0] // 拿待得最久的那颗当代表
    const turns = []
    for (let i = end - 1; i >= since(at) - 1 && i >= 0 && turns.length < 14; i--) if (line[i].turn === me) turns.unshift(i)
    const hope = turns.map((i) => { // 估一估这块棋保不保得住，1 是稳了，-1 是没了
      const g = line[i], group = g.grid[at] === me ? groupAt(g.grid, N, at).stones : [at]
      return g.grid[at] === me ? engine(g)({ playouts: 160, seed: 7, near: around(N, group, 3) }).own[at] * s : 1
    })
    const beyond = (g) => g.grid[at] === me && (caught(g, at) || (ends(g, at, me, me, LESS) === "dead" && ends(g, at, me, me, { ...LESS, by: 5 }) === "dead"))
    // 从哪一次起没有希望了；k 是再往前那一次
    let f = hope.findIndex((v, i) => v < 0 && hope.slice(i).every((w) => w < 0.2))
    f = Math.max(1, f < 0 ? hope.length - 1 : f)
    const from = [...new Set([f, f + 1, turns.length - 1])].map((i) => turns[i]).find((i) => i !== undefined && beyond(line[i])) ?? null, top = f - 1
    const k = turns[top], g = line[k]
    if (k === undefined || k === from) continue
    const now = g.grid[at] === me ? groupAt(g.grid, N, at).stones : [at], sure = moves[k] !== at && ends(line[k + 1], at, me, foe, LESS) === "dead" && ends(g, at, me, me, LESS) === "safe"
    const better = sure ? engine(g)({ playouts: 800, seed: 5, near: around(N, now, 2) }, me).order.slice(0, 4).map((o) => o.move).find((m) => { const r = m >= 0 && m !== moves[k] && play(g, m); return r && r.ok && ends(r.game, at, me, foe, LESS) === "safe" }) ?? null : null
    out.push({ kind: "lost", k, at, n: now.length, stones: now, from, gone: stones.length, end, ...(left ? { left } : {}), better, value: stones.length * 2, hit: moves.slice(k + 1, Math.min(end, k + 1 + TOLD)), good: better === null ? [] : [better] })
  }
  return out.filter((b, i) => !out.slice(0, i).some((o) => o.k === b.k))
}

// 大范围里再问一遍：这块棋 side 先下，是吃得掉（dead）还是吃不掉（safe）。棋已经不在了，也算吃掉了
const FAR = { budget: 150000 }, LESS = { budget: 60000 }
export const ends = (g, at, c, side, more) => (g.grid[at] !== c ? "dead" : fate(g.grid, g.size, at, { ...FAR, ...more, side }))
// 断得开，而且断进来的那颗子自己不会被吃掉。要看到五手：四手看着断开了，多走一手靠对杀又连回来的，不算
export const splits = (g, h, c, m) => cutAt(g.grid, g.size, c, m, { by: 2, depth: 5, ...FAR }).length > 0 && ends(h, m, 3 - c, c) === "safe"
const HOLDS = {
  // 自己的棋：下完这手，对方吃得掉；换成更好的那手，就吃不掉
  own: (b, h, better, me) => ends(h, b.at, me, 3 - me) === "dead" && ends(better, b.at, me, 3 - me) === "safe",
  // 对方的棋：下完这手，他救得回来；换成更好的那手，他先下也救不回来
  miss: (b, h, better, me) => ends(h, b.at, 3 - me, 3 - me) === "safe" && ends(better, b.at, 3 - me, 3 - me) === "dead",
  self: (b, h, better, me) => ends(h, b.at, me, 3 - me) === "dead" && b.stones.every((s) => s === b.at || ends(better, s, me, 3 - me) === "safe"),
}
function holds(line, me, b) {
  const g = line[b.k], h = line[b.k + 1]
  if (b.kind === "cut") return splits(g, line[b.k + 2], me, b.at)
  return (HOLDS[b.kind] ?? HOLDS.own)(b, h, play(g, b.better).game, me)
}
const holdsFine = (g, h, me, f) => {
  if (f.kind === "save") return ends(g, f.at, me, 3 - me) === "dead" && ends(h, f.at, me, 3 - me) === "safe"
  if (f.kind === "kill") return ends(g, f.at, 3 - me, 3 - me) === "safe" && ends(h, f.at, 3 - me, 3 - me) === "dead"
  if (f.kind === "cut") return splits(g, h, 3 - me, f.at)
  if (f.kind === "fix") { const r = play({ ...g, turn: 3 - me }, f.at); return r.ok && splits(g, r.game, me, f.at) }
  return true
}

function pickBad(line, moves, me, list) {
  // 同一块棋连着几手都没管，只留最后一次机会；再按棋子多少挑几处仔细估算
  const last = list.filter((b) => !list.some((o) => o !== b && o.k > b.k && o.k - b.k <= 8 && o.kind === b.kind && o.stones.some((s) => b.stones.includes(s))))
  const N = line[0].size, look = LOOK[N], some = last.sort((a, b) => b.n - a.n || a.k - b.k).slice(0, look * 2), out = []
  for (const b of some) {
    if (out.length >= look) break
    if (b.kind === "chase") { out.push({ ...b, better: null, value: b.more * 3 }); continue } // 白白加进去的，一颗算 3 目
    const g = line[b.k], h = line[b.k + 1], zone = around(N, [...b.stones, moves[b.k]], 3), now = worth(h, me, zone)
    const tries = (b.moves ?? engine(g)({ playouts: 800, seed: 5, near: zone }, me).order.slice(0, 3).map((o) => o.move)).map((m) => [m, play(g, m)]).filter(([m, r]) => r.ok && m !== moves[b.k])
      .filter(([, r]) => b.kind !== "self" || !groupAt(r.game.grid, N, b.at).stones.length || !danger(r.game.grid, N, b.at))
    const [top] = tries.slice(0, 3).map(([m, r]) => ({ m, v: worth(r.game, me, zone) })).sort((a, b) => b.v - a.v)
    if (top && top.v - now >= WORTH) out.push({ ...b, better: top.m, value: Math.round(top.v - now) })
  }
  const picked = []
  for (const b of out.sort((a, b) => b.value - a.value)) {
    if (picked.length >= MOST) break
    if (picked.some((p) => p.k === b.k || (Math.abs(p.k - b.k) <= 8 && p.stones.some((s) => b.stones.includes(s))))) continue
    if (b.kind === "chase") { picked.push({ ...b, good: [] }); continue } // 找的时候就核对过了
    if (!holds(line, me, b)) continue
    const shown = settled(line, me, show(line, me, b))
    if (shown) picked.push(shown)
  }
  return picked.sort((a, b) => a.k - b.k)
}
// 两段演示走完以后，说过的话还得成立，不然只是把问题往后推了几手。
// 站得住就照样放；算不完就只放第一手，那一手已经核对过；站不住，这一处就不说了
const walk = (g, moves) => moves.reduce((now, m) => play(now, m).game ?? now, g)
function settled(line, me, b) {
  if (b.kind === "cut") return b
  const miss = b.kind === "miss", c = miss ? 3 - me : me, [lost, kept] = miss ? ["safe", "dead"] : ["dead", "safe"]
  const after = (g, moves, side) => ends(walk(g, moves), b.at, c, side), short = (list) => list.slice(0, 1)
  let { hit, good } = b, r = after(line[b.k + 1], hit, me)
  if (r === null && hit.length > 1) r = after(line[b.k + 1], (hit = short(hit)), me)
  if (r !== lost) return null
  if (b.kind !== "self" && good.length > 1) {
    r = after(line[b.k], good, 3 - me)
    if (r === null) good = short(good)
    else if (r !== kept) return null
  }
  return { ...b, hit, good }
}
const nearest = (list, stones, N) => list.map((m) => [m, Math.min(...stones.map((s) => Math.hypot((s % N) - (m % N), Math.floor(s / N) - Math.floor(m / N))))]).sort((a, b) => a[1] - b[1])[0][0]
// 配上两段演示：下完这手以后对方怎么来，更好的下法怎么走
function show(line, me, { moves, ...b }) {
  const g = line[b.k], h = line[b.k + 1], foe = 3 - me, N = g.size
  let hit, good = [b.better]
  if (b.kind === "miss") {
    const out = rescue(h.grid, N, b.at).map((m) => [m, groupAt(play(h, m).game?.grid ?? h.grid, N, b.at).liberties.length]).sort((x, y) => y[1] - x[1])[0][0]
    hit = [out]; good = lineOf(g.grid, N, b.at, me, b.better)
  } else if (b.kind === "cut") hit = [b.at]
  else { hit = lineOf(h.grid, N, b.at, foe, nearest(danger(h.grid, N, b.at).by, b.stones, N)); if (b.kind !== "self") good = lineOf(g.grid, N, b.at, me, b.better) }
  return { ...b, hit: hit.slice(0, LONG), good: good.slice(0, LONG) }
}

function pickFine(line, moves, me, list) {
  const RANK = { kill: 1, save: 1, cut: 0.6, fix: 0.2 }, N = line[0].size
  const some = list.sort((a, b) => (b.n + 1) * RANK[b.kind] - (a.n + 1) * RANK[a.kind]).slice(0, 8).map((f) => {
    const g = line[f.k], r = engine(g)({ playouts: 1200, seed: 9, near: around(N, [...f.stones, moves[f.k]], 3) }, me).order, mine = r.find((o) => o.move === moves[f.k])
    return { ...f, off: r[0].rate - (mine?.n > 5 ? mine.rate : 0) } // 离电脑最想下的差多少
  }).filter((f) => f.off < 0.06).find((f) => holdsFine(line[f.k], line[f.k + 1], me, f))
  if (some) return some
  // 没有吃、救、断：看有没有哪一手，正好是电脑最想下的。它在大棋盘上没有这个眼力，就不说了
  if (N === 9) for (let k = 0; k < line.length - 1; k++) if (line[k].turn === me && moves[k] >= 0 && engine(line[k])({ playouts: 600, seed: 9 }, me).order[0]?.move === moves[k]) return { k, kind: "same", at: moves[k], n: 0, stones: [moves[k]] }
  return null
}

// 过几天再考：回到当时的局面，这次下在 m（-1 是去别处下），成不成。
// ok 是成不成，算不清楚是 null；reply 是不成的时候对方怎么来
export function retry(rec, b, m) {
  const g = replay(rec, rec.moves.slice(0, b.k)).at(-1), { me } = rec, foe = 3 - me, N = g.size, r = m < 0 ? { ok: true, game: pass(g) } : play(g, m)
  if (!r.ok) return null
  const h = r.game, { grid } = h
  if (b.kind === "chase") return groupAt(grid, N, b.at).stones.includes(m) ? { ok: false, reply: [] } : { ok: true, reply: [] }
  if (b.kind === "cut") return splits(h, play(h, b.at).game ?? h, me, b.at) ? { ok: false, reply: [b.at] } : { ok: true, reply: [] }
  if (b.kind === "miss") {
    const e = m === b.better ? "dead" : ends(h, b.at, foe, foe)
    if (e !== "safe") return { ok: e === "dead" ? true : null, reply: [] }
    const out = (rescue(grid, N, b.at) ?? []).map((i) => [i, groupAt(play(h, i).game?.grid ?? grid, N, b.at).liberties.length]).sort((x, y) => y[1] - x[1])[0]
    return { ok: false, reply: out ? [out[0]] : [] }
  }
  const e = m === b.better ? "safe" : ends(h, b.at, me, foe)
  if (e !== "dead") return { ok: e === "safe" ? true : null, reply: [] }
  const by = danger(grid, N, b.at)?.by
  return { ok: false, reply: by?.length ? lineOf(grid, N, b.at, foe, nearest(by, b.stones, N)).slice(0, LONG) : [] }
}
