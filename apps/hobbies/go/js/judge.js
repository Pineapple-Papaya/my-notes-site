// 判断一手棋对不对、对方该怎么应。只算不画；题目的答案也靠它验证。
//
// 题目的 kind，下一手来答的：
//   capture 提掉 target      atari 让 target 只剩一口气     double 同时打吃两块 target
//   escape  救出 target      giveup target 救不了，别再添子  free   随便下（有 answers 就只认那几个点）
//   barred  找出不能下的点（answers）   retake 打劫：先去别处，再提回来   tree 按变化树走
// 在棋盘上点出来的：
//   breaths target 的气      linked 和 target 连着的子     ataris 所有只剩一口气的棋     pick answers 里的点或整块棋
// 从几个答案里选的：
//   count   target 有几口气   legal 能不能下在 target，为什么   choice 选 options 里的第 answer 个
//   status  target 这块棋是死是活（0 活 1 死 2 看谁先下），答对「看谁先下」以后接着做 then 那道题
// 替对手想的，写在 think.js 里：
//   cands   点几个候选点，和参考下法比   meaning 对手这手想干什么，可以多选
//   triple  依次摆出我下、他应、我再下   blind   只报坐标，在心里下几手，再问气数
import { SIDE, groupAt, neighbors, newGame, other, play, toIndex, toName } from "./rules.js"
import { pointsIn } from "./solve.js"

export const inputOf = (kind) =>
  ["cands", "meaning", "triple", "blind"].includes(kind) ? "think" : ["breaths", "linked", "ataris", "pick"].includes(kind) ? "mark" : ["count", "legal", "choice", "status"].includes(kind) ? "choose" : "move"
export const breathsOf = (g, i) => groupAt(g.grid, g.size, i).liberties
export const targets = (p) => [p.target ?? []].flat().map((n) => toIndex(n, p.size ?? 9))
// 题目真正的起点：摆好棋子，再下完开场的几手
export const opening = (p) => (p.lead ?? []).reduce((g, n) => {
  const r = play(g, toIndex(n, g.size))
  if (!r.ok) throw new Error(`开场的 ${n} 下不了`)
  return r.game
}, newGame(p))

// 下完 i 之后的局面是 after，这手算不算对
export function isRight(p, after, i) {
  const t = targets(p), count = (x) => breathsOf(after, x).length
  switch (p.kind) {
    case "capture": return after.taken.includes(t[0])
    case "atari": return count(t[0]) === 1
    case "double": return t.every((x) => after.grid[x] && count(x) === 1)
    case "escape": return count(t[0]) >= 2
    case "giveup": return !groupAt(after.grid, after.size, t[0]).stones.includes(i)
    case "free": return !p.answers || p.answers.includes(toName(i, after.size))
  }
  throw new Error(`不认识的题型：${p.kind}`)
}

// 全盘试一遍，找出所有下对的点
export function solutions(p) {
  const game = opening(p)
  return game.grid.map((_, i) => i).filter((i) => {
    const r = play(game, i)
    return p.kind === "barred" ? r.reason === "suicide" : r.ok && isRight(p, r.game, i)
  }).map((i) => toName(i, game.size))
}

// 下错以后，对方怎么应
export function replyTo(p, after) {
  const [t] = targets(p)
  if (p.kind === "double") return toIndex(p.answers[0], after.size)
  if (p.kind !== "atari") return breathsOf(after, t)[0]
  // 被围的一方往气最多的方向走
  let best = null, most = -1
  for (const i of breathsOf(after, t)) {
    const r = play(after, i), n = r.ok ? breathsOf(r.game, t).length : -1
    if (n > most) [best, most] = [i, n]
  }
  return best
}

// 下对以后，接着演示几手，让人看见这手的用处
export function follow(p, after) {
  const t = targets(p)
  if (p.kind === "free" && p.follow) return p.follow.map((n) => toIndex(n, after.size)).filter((i) => !after.grid[i] && Math.max(Math.abs((i % after.size) - (after.last % after.size)), Math.abs(Math.floor(i / after.size) - Math.floor(after.last / after.size))) > 5)
  if (p.follow) return p.follow.map((n) => toIndex(n, after.size))
  if (p.kind === "atari") return p.ignore ? [toIndex(p.ignore, after.size), breathsOf(after, t[0])[0]] : []
  if (p.kind === "giveup") return [breathsOf(after, t[0])[0]]
  if (p.kind === "double") {
    // 对方救大的一块，我提掉另一块
    const size = (x) => groupAt(after.grid, after.size, x).stones.length
    return [...t].sort((a, b) => size(b) - size(a)).map((x) => breathsOf(after, x)[0])
  }
  if (p.kind === "free" && p.reply) return [away(after, p.reply)]
  return []
}
// 从几个备选点里挑一个空着、又不挨着刚才那手的
export function away(game, names) {
  const near = new Set([game.last, ...neighbors(game.last ?? 0, game.size)])
  return names.map((n) => toIndex(n, game.size)).find((i) => !game.grid[i] && !near.has(i) && play(game, i).ok)
}

// 点选题要点出来的东西：每一项是一组要一起圈的点
export function wanted(p, game = opening(p)) {
  const [t] = targets(p)
  if (p.kind === "breaths" || p.kind === "count") return breathsOf(game, t).map((i) => [i])
  if (p.kind === "linked") return groupAt(game.grid, game.size, t).stones.filter((i) => i !== t).map((i) => [i])
  // 答案可以是一颗子（整块都算）、一个空点、一片「A1-C3」，也可以是几样合在一起「C5|B5」
  if (p.kind === "pick") return p.answers.map((a) => a.split("|").flatMap((n) => { if (n.includes("-")) return pointsIn(n, game.size); const i = toIndex(n, game.size); return game.grid[i] ? groupAt(game.grid, game.size, i).stones : [i] }))
  const seen = new Set(), out = []
  game.grid.forEach((c, i) => {
    if (!c || seen.has(i)) return
    const g = groupAt(game.grid, game.size, i)
    g.stones.forEach((s) => seen.add(s))
    if (g.liberties.length === 1) out.push(g.stones)
  })
  return out
}

// 点错了，错在哪里。返回的名字对应 data/kinds.json 里的 miss
export function missReason(p, game, i) {
  const [t] = targets(p), { grid, size } = game
  if (p.kind === "ataris") return grid[i] ? "more" : "hollow"
  if (p.kind === "linked") return !grid[i] ? "hollow" : grid[i] !== grid[t] ? "other" : i === t ? "self" : "apart"
  if (p.kind === "pick") {
    if (p.fences) return Object.keys(p.fences).some((f) => pointsIn(f, size).includes(i)) ? "no" : "outside"
    // 先分清问的是棋子还是空点、是哪一色，对得上了才轮到讲为什么不是它
    const want = new Set(wanted(p, game).flat().map((n) => grid[n])), [c] = want
    if (want.size > 1 || p.scored) return "no" // 点子、点空点都算对的题，不能漏出答案是哪一种
    return !c ? (grid[i] ? "stone" : "no") : !grid[i] ? "hollow" : grid[i] === c ? "no" : "other"
  }
  if (grid[i]) return "stone"
  const slant = groupAt(grid, size, t).stones.some((s) =>
    Math.abs((s % size) - (i % size)) === 1 && Math.abs(Math.floor(s / size) - Math.floor(i / size)) === 1)
  return slant ? "slant" : "far"
}

// 能不能下，四种情况：air 旁边有气，take 能提子，suicide 禁入点，ko 打劫
export const LEGAL = ["air", "take", "suicide", "ko"]
export function verdict(game, i) {
  const r = play(game, i)
  if (!r.ok) return r.reason === "repeat" ? "ko" : r.reason
  return r.game.taken.length ? "take" : "air"
}
export function rightChoice(p, game = opening(p)) {
  if (p.kind === "count") return breathsOf(game, targets(p)[0]).length
  if (p.kind === "legal") return LEGAL.indexOf(verdict(game, targets(p)[0]))
  return p.answer
}

// 题目的文字里用 {我}、{他} 指黑棋和白棋，换了颜色也不会说错。me 是用户执的那一色
export function speak(text, me, more = {}) {
  const [a, b] = [SIDE[me], SIDE[other(me)]], v = { 我: `${a}棋`, 他: `${b}棋`, 我子: `${a}子`, 他子: `${b}子`, ...more }
  return text.replace(/\{([^{}]+)\}(?!\})/g, (all, k) => v[k] ?? all)
}
// 一开始就标在棋盘上的：写了字母的点、带三角的棋、要判断能不能下的那个点
const POINTED = ["breaths", "linked", "count", "atari", "escape", "double", "giveup", "status", "triple", "blind"]
export function signs(q) {
  const tri = q.tri ?? (POINTED.includes(q.kind) || (q.type && q.kind === "tree") ? (q.target ?? q.link) : [])
  return [
    ...Object.entries(q.labels ?? {}).map(([at, text]) => ({ at, kind: "label", text, settled: true })),
    ...[tri].flat().filter(Boolean).map((at) => ({ at, kind: "tri", settled: true })),
    ...(q.kind === "legal" ? [{ at: q.target, settled: true }] : []),
  ]
}

// 同一道题换个样子：k 的低三位是旋转和翻转，第四位是黑白互换
const POINTS = ["black", "white", "target", "answers", "ignore", "lead", "follow", "reply", "fill", "link", "area", "wide", "near", "labels", "say", "show", "tri", "tree", "after", "also", "dead", "points", "own", "lines", "moves", "end", "three"]
export function vary(p, k) {
  const size = p.size ?? 9
  const move = (name) => {
    const i = toIndex(name, size)
    let x = i % size, y = Math.floor(i / size)
    if (k & 1) x = size - 1 - x
    if (k & 2) y = size - 1 - y
    if (k & 4) [x, y] = [y, x]
    return toName(y * size + x, size)
  }
  const turn = (v) => typeof v === "string" ? v.replace(/\b[A-HJ-T]\d{1,2}\b/g, move)
    : Array.isArray(v) ? v.map(turn)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([a, b]) => [turn(a), turn(b)])) : v
  const q = { ...p }
  for (const key of POINTS) if (p[key] !== undefined) q[key] = key === "say" ? Object.fromEntries(Object.entries(p.say).map(([a, b]) => [turn(a), b])) : key === "labels" ? Object.fromEntries(Object.entries(p.labels).map(([a, b]) => [turn(a), b])) : turn(p[key])
  if (p.region) q.region = turn(p.region)
  if (p.then) q.then = vary(p.then, k)
  if (k & 8) {
    ;[q.black, q.white] = [q.white, q.black]
    q.turn = p.turn === "white" ? "black" : "white"
  }
  return q
}

// 随机摆一个局面，里面有两三块棋只剩一口气
export function scatter(random = Math.random) {
  for (;;) {
    let g = newGame()
    const moves = 20 + Math.floor(random() * 9)
    for (let k = 0; k < moves; k++) {
      let best = null, top = -Infinity
      for (let n = 0; n < 12; n++) {
        const i = Math.floor(random() * 81), r = play(g, i)
        if (!r.ok) continue
        const x = i % 9, y = Math.floor(i / 9), round = neighbors(i, 9).map((j) => g.grid[j])
        const mark =
          round.filter((c) => c === other(g.turn)).length * 1.2 + round.filter((c) => c === g.turn).length * 0.5 -
          (x % 8 && y % 8 ? 0 : 1.2) - (breathsOf(r.game, i).length === 1 ? 4 : 0) - r.game.taken.length * 3 + random()
        if (mark > top) [best, top] = [r.game, mark]
      }
      if (best) g = best
    }
    const groups = wanted({ kind: "ataris" }, g)
    if (groups.length < 2 || groups.length > 3 || groups.some((s) => s.length > 3)) continue
    const names = (c) => g.grid.flatMap((v, i) => (v === c ? [toName(i, 9)] : []))
    return { kind: "ataris", size: 9, turn: "black", black: names(1), white: names(2) }
  }
}
