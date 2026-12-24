// 这一手的几条路：打掉某一张以后，只靠自己摸牌往下打，重复很多次，看它通常走到哪里。
// 之后每一巡都照「进张多、留宝牌」来打，听牌就立直。ends 是每一巡别人先和的机会（本站电脑打出来的），
// 给了它，慢的打法就会吃亏。没有算鸣牌、荣和和点炮。
import { rng } from "./random.js"
import { counts } from "./scene.js"
import { doraOf, judge } from "./score.js"
import { discards, shanten, waits } from "./shape.js"
import { countOf, kindOf, tileOf } from "./tiles.js"

const QUIET = new Set(["立直", "门清自摸", "一发", "双立直"])
// 手里 13 张，摸进一张以后打哪张：向听最小的里，进张乘上留住的宝牌
function next(tiles, dora, eyes) {
  const c = countOf(tiles), rows = discards(c, 0, { held: c, seen: eyes }), low = rows[0].shanten
  let best = null, top = -1
  for (const r of rows) {
    if (r.shanten !== low) break
    const rich = tiles.reduce((n, t) => n + (t[0] === "0" ? 1 : 0) + dora.filter((k) => k === kindOf(t)).length, 0) - dora.filter((k) => k === r.discard).length
    const score = r.total * (1 + 0.12 * rich) + (r.discard >= 27 ? 0.3 : 0)
    if (score > top) (top = score), (best = r.discard)
  }
  return { k: best, shanten: low }
}
const drop = (tiles, k) => {
  // 同一种牌里先打普通的，红五留着
  let i = tiles.findIndex((t) => kindOf(t) === k && t[0] !== "0")
  if (i < 0) i = tiles.findIndex((t) => kindOf(t) === k)
  return tiles.filter((_, j) => j !== i)
}
// 只数次数，不换算。分几份算的时候，把几份交给 tell 合起来
export function roll(s, k, rules, { n = 400, seed = 1, ends } = {}) {
  const all = [...s.hand, ...(s.drawn ? [s.drawn] : [])], start = drop(all, k), { seen } = counts(s), dora = (s.dora ?? []).map(doraOf), turns = Math.max(1, 18 - (s.turn ?? 6)), at = { seat: s.seat ?? 1, round: s.wind ?? 0, dora: s.dora ?? [], riichi: 1 }
  const pool = []
  for (let i = 0; i < 34; i++) for (let j = seen[i]; j < 4; j++) pool.push(tileOf(i))
  // 没看见的红五也放回牌山
  for (const x of ["m", "p", "s"]) if (rules.red && !all.some((t) => t === `0${x}`)) { const i = pool.indexOf(`5${x}`); if (i >= 0) pool[i] = `0${x}` }
  const sum = { ready: 0, turn: 0, good: 0, win: 0, pts: 0 }, names = {}
  for (let i = 0; i < n; i++) {
    // 同一个序号用同一座牌山，几种打法才好比
    const r = rng(seed * 7919 + i), wall = pool.slice()
    for (let j = 0; j < turns; j++) { const x = j + r.int(wall.length - j); [wall[j], wall[x]] = [wall[x], wall[j]] }
    const luck = ends && Array.from({ length: turns }, () => r.next())
    let hand = start, wait = null, eyes = seen.slice()
    const c0 = countOf(hand)
    if (shanten(c0, 0, c0.slice()) === 0) wait = waits(c0, 0, c0.slice())
    if (wait) sum.ready++, (sum.turn += s.turn ?? 6), (sum.good += wait.reduce((a, x) => a + Math.max(0, 4 - eyes[x]), 0) > 4 ? 1 : 0)
    for (let j = 0; j < turns; j++) {
      const t = wall[j], kind = kindOf(t)
      if (ends && luck[j] < ends[Math.min(18, (s.turn ?? 6) + j)]) break
      if (wait) {
        if (!wait.includes(kind)) continue
        const won = judge({ tiles: [...hand, t], melds: [], win: t }, { ...at, tsumo: true }, rules)
        sum.win++, (sum.pts += won.pay.total)
        const list = won.times ? won.yaku : won.yaku.filter((y) => !QUIET.has(y.name))
        for (const y of list) names[y.name] = (names[y.name] ?? 0) + 1
        break
      }
      eyes[kind]++
      const full = [...hand, t], go = next(full, dora, eyes)
      hand = drop(full, go.k)
      if (go.shanten === 0) {
        const c = countOf(hand)
        wait = waits(c, 0, c.slice())
        sum.ready++, (sum.turn += (s.turn ?? 6) + j + 1), (sum.good += wait.reduce((a, x) => a + Math.max(0, 4 - eyes[x]), 0) > 4 ? 1 : 0)
      }
    }
  }
  return { t: tileOf(k), n, ...sum, names }
}
// 换算成看得懂的数：听牌几成、第几巡、好形几成、和得到几成、和一次多少点、平均每次多少点
export function tell(parts) {
  const all = (k) => parts.reduce((a, x) => a + x[k], 0), [n, ready, win, pts] = ["n", "ready", "win", "pts"].map(all), names = {}, pct = (a, b) => (b ? Math.round((100 * a) / b) : 0)
  for (const x of parts) for (const [y, m] of Object.entries(x.names)) names[y] = (names[y] ?? 0) + m
  const yaku = Object.entries(names).filter(([, x]) => x >= win * 0.3).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([x]) => x)
  return { t: parts[0].t, ready: pct(ready, n), turn: ready ? Math.round((10 * all("turn")) / ready) / 10 : null, good: pct(all("good"), ready), win: pct(win, n), pts: win ? Math.round(pts / win / 100) * 100 : 0, gain: Math.round(pts / n), yaku }
}
export const road = (s, k, rules, opts) => tell([roll(s, k, rules, opts)])
// 两种打法平均每次多少点的比：用来核对「进张少了」是不是真的亏。先算 500 次；差得不够远，再算 1500 次
export function roadGain(s, mine, best, rules, pace) {
  let a = 0, b = 0
  for (const [n, seed] of [[500, 7], [1500, 7001]]) {
    const opts = { n, seed, ends: pace?.ends }
    a += roll(s, mine, rules, opts).pts
    b += roll(s, best, rules, opts).pts
    if (!b || a / b < 0.65 || a / b > 1.2) break
  }
  return b ? a / b : 1
}
