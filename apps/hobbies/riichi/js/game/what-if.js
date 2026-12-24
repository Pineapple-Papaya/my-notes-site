// 如果当时换一张牌：从那一手重新打下去。
// branch：牌山不变，只换一个决定；deepen：把看不见的牌重新洗很多次，看哪种选择平均更好。
import { rng } from "../rules/random.js"
import { shanten, waits } from "../rules/shape.js"
import { countOf, kindOf } from "../rules/tiles.js"
import { finals, fullSet, nextRound, replay } from "./engine.js"
import { openMemo } from "./memo.js"
import { answer } from "./run.js"
import { below, lastOf, perRank, SWAY } from "./stakes.js"
import { viewOf } from "./view.js"

const CLAIM = ["pass", "pon", "chi", "kan", "ron"]
// 从第 at 个决定之前接着打。mine 是换上去的动作；之后自己也由电脑代打。each 每走一步叫一次，返回真就停；ask 可以换成别的脑子
export function branch({ setup, actions, at, me, rules, levels, length = "east", ask = answer }, mine, each) {
  const g = replay(setup, rules, actions, at, undefined, CLAIM.includes(mine?.type))
  // 同一张牌别人也可能要：先问过他们，再一起答
  if (mine) g.reply(Object.fromEntries(g.wants.map((o) => [o.p, o.p === me ? mine : ask(g, o.p, levels[o.p], rules, length)])))
  return finish(g, { me, rules, levels, length, ask }, each)
}
export function finish(g, { me, rules, levels, length, ask = answer }, each) {
  while (!g.over && !each?.(g)) g.reply(Object.fromEntries(g.wants.map((o) => [o.p, ask(g, o.p, o.p === me ? "normal" : levels[o.p], rules, length)])))
  return g
}
// 换一张以后接着打：自己再打 turns 张就停，不写就打完这一局。交回从头到那里的全部动作，和一局的记录一样能重放
export function onward({ mine, turns = Infinity, ...rest }) {
  const from = replay(rest.setup, rest.rules, rest.actions, rest.at).seats[rest.me].river.length, g = branch(rest, mine, (x) => x.seats[rest.me].river.length > from + turns)
  return { setup: rest.setup, actions: g.actions, done: !!g.over }
}

// ---------- 重新洗看不见的牌 ----------
// 从牌堆里拼一副已经听牌的手，听的牌不能是他自己打过、或者立直后别人打过的
function readyHand(pool, size, forbid, r) {
  const left = countOf(pool), sets = Math.floor(size / 3)
  for (let i = 0; i < 400; i++) {
    const c = left.slice(), hand = new Array(34).fill(0), take = (ks) => { if (ks.some((k, j) => c[k] < ks.filter((x, y) => x === k && y <= j).length)) return false; for (const k of ks) c[k]--, hand[k]++; return true }
    let ok = true
    if (size === 13 && r.next() < 0.05) { const ks = r.shuffle([...Array(34).keys()].filter((k) => c[k] > 1)).slice(0, 7); ok = ks.length === 7 && ks.every((k) => take([k, k])) }
    else {
      for (let j = 0; ok && j < sets; j++) { let done = false; for (let t = 0; !done && t < 12; t++) { const s = r.int(3) * 9; done = r.next() < 0.86 ? ((a) => take([a, a + 1, a + 2]))(s + r.int(7)) : ((k) => take([k, k, k]))(r.int(34)) } ok = done }
      if (ok) { let done = false; for (let t = 0; !done && t < 20; t++) { const k = r.int(34); done = take([k, k]) } ok = done }
    }
    if (!ok) continue
    const kinds = hand.flatMap((n, k) => (n ? [k] : [])), out = r.pick(kinds)
    hand[out]--
    const w = waits(hand.slice(), (13 - size) / 3)
    // 听得宽的更常见：真的打牌时，大家都会尽量听好一点
    if (!w.length || w.some((k) => forbid.has(k)) || r.next() > Math.min(1, w.reduce((a, k) => a + left[k] - hand[k], 0) / 7)) continue
    return hand
  }
  return null
}
// 还没立直的人：先拼一副听牌的，再换掉几张，直到离听牌正好 want 步
function someHand(pool, size, want, r) {
  let near = null, gap = 9
  for (let i = 0; i < 9 && gap; i++) {
    const hand = readyHand(pool, size, new Set(), r), swap = Math.min(size, want + (i > 2 ? 1 : 0) + (i > 5 ? 1 : 0))
    if (!hand) return null
    for (let j = 0; j < swap; j++) hand[r.pick(hand.flatMap((n, k) => (n ? [k] : [])))]--
    const left = countOf(pool), rest = r.shuffle(left.flatMap((n, k) => new Array(Math.max(0, n - hand[k])).fill(k)))
    for (let j = 0; j < swap; j++) hand[rest[j]]++
    const miss = Math.abs(shanten(hand.slice(), (13 - size) / 3) - want)
    if (miss < gap) (near = hand), (gap = miss)
  }
  return near
}
// 离听牌几步：照本站电脑自己打出来的分布抽一个
function drawFar(far, open, turn, r) {
  const list = far[Math.min(3, open)][Math.min(17, turn)]
  let x = r.next() * list.reduce((a, b) => a + b, 0)
  return Math.max(0, list.findIndex((n) => (x -= n) < 0))
}
// 从我这边看不见的牌：整副牌减去桌上和自己手里的
export function unseen(g, me) {
  const pool = fullSet(g.rules), { hand, drawn } = g.seats[me]
  for (const t of [...hand, ...(drawn ? [drawn] : []), ...g.dora, ...g.seats.flatMap((s) => [...s.river.filter((x) => !x.gone).map((x) => x.t), ...s.melds.flatMap((m) => m.tiles)])]) {
    const i = pool.indexOf(t)
    if (i >= 0) pool.splice(i, 1)
  }
  return pool
}
export function reshuffle(g, me, r, pace) {
  const n = g.clone(), foes = [0, 1, 2, 3].filter((p) => p !== me), { passed } = viewOf(g, me)
  let pool = unseen(g, me)
  // 先发给立直的人：他们能拿的牌最挑
  for (const p of foes.sort((a, b) => !!n.seats[b].riichi - !!n.seats[a].riichi)) {
    const s = n.seats[p], size = 13 - 3 * s.melds.length
    const kinds = s.riichi ? readyHand(pool, size, new Set([...s.river.map((x) => x.t), ...passed[(p - me + 4) % 4]].map(kindOf)), r) : someHand(pool, size, drawFar(pace.far, s.melds.length, s.river.length, r), r)
    let hand
    if (kinds) {
      const want = kinds.slice()
      hand = []
      pool = r.shuffle(pool).filter((t) => { const k = kindOf(t); if (!want[k]) return true; want[k]--; hand.push(t); return false })
    } else r.shuffle(pool), (hand = pool.splice(0, size))
    Object.assign(s, { hand, w: null, missTurn: [], missRiichi: [] })
  }
  r.shuffle(pool)
  n.live = pool.splice(0, n.live.length)
  n.deck.rinshan = [...n.deck.rinshan.slice(0, n.kans), ...pool.splice(0, 4 - n.kans)]
  n.deck.dora = [...n.deck.dora.slice(0, n.shown), ...pool.splice(0, 5 - n.shown)]
  n.deck.ura = pool.splice(0, 5)
  // 有人刚打出一张：别人要不要得起，照重新发的手牌再问一遍
  if (g.wants[0].kind === "claim") {
    const { from, t, how } = n.pending
    n.all = [1, 2, 3].map((i) => n.claimOptions((from + i) % 4, t, from, how))
    n.wants = n.all.filter((o) => o.ron || o.pon.length || o.chi.length || o.kan)
  }
  return n
}
// 这一局打成这样以后，预计最后第几名；整场打完了，就是真的名次
export function standing(setup, over, rules, length, me) {
  const next = nextRound(setup, over, rules, length), s = over.scores
  if (next.end) return finals(s, over.sticks, rules).rank[me]
  const n = Math.max(1, lastOf(length) - next.setup.wind * 4 - next.setup.kyoku + 1)
  return 1 + [1, 2, 3].reduce((a, i) => a + below((s[(me + i) % 4] - s[me]) / (SWAY * Math.sqrt(n))), 0)
}
// 几种选择各用同一批洗过的牌打到这一局结束，数一数结果。每洗完几次报一次进度
// pts、dif 是点数，rank 是预计的名次；wd 是按名次折算以后的差：最后一局里，升不了位的点数不值钱
// memo：手记的一局，没有真的牌山，别的都一样
export function deepen({ setup, actions, memo, at, call = false, me, rules, levels, length, choices, pace, n = 200, seed = 1, from = 0, step = 1 }, tell) {
  const g = memo ? openMemo(memo, rules, me, at, call) : replay(setup, rules, actions, at, undefined, call), sum = choices.map(() => ({ n: 0, pts: 0, win: 0, deal: 0, draw: 0, rank: 0, dif: 0, dsq: 0, wd: 0, wq: 0 })), unit = perRank(length)
  let since = Date.now()
  for (let i = from; i < n; i += step) {
    const base = reshuffle(g, me, rng(seed * 100003 + i), pace)
    let first = 0, place = 0
    choices.forEach((a, j) => {
      const one = base.clone()
      one.reply(Object.fromEntries(one.wants.map((o) => [o.p, o.p === me ? a : answer(one, o.p, levels[o.p], rules, length)])))
      const { over } = finish(one, { me, rules, levels, length }), got = over.scores[me] - g.scores[me], rank = standing(g.setup, over, rules, length, me), worth = -unit * rank, x = sum[j]
      if (!j) (first = got), (place = worth)
      // 同一副重洗的牌里，和第一种打法差多少：这样比，运气的影响小得多
      x.n++, (x.pts += got), (x.rank += rank), (x.dif += got - first), (x.dsq += (got - first) ** 2), (x.wd += worth - place), (x.wq += (worth - place) ** 2)
      if (over.type === "win") { if (over.wins.some((w) => w.p === me)) x.win++; if (over.wins.some((w) => w.from === me)) x.deal++ } else x.draw++
    })
    if (Date.now() - since > 300) tell?.({ step: true, done: sum[0].n, sum: sum.map((x) => ({ ...x })) }), (since = Date.now())
  }
  tell?.({ out: sum })
  return sum
}
export const far = (g, p) => shanten(countOf(g.seats[p].hand), g.seats[p].melds.length)
