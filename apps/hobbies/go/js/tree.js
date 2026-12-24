// 变化树：把搜索程序算出来的正解、对方的应法、错误手和反击写成数据，页面照着走。
// 一个节点轮到用户下：
//   ok   { 正解: [[对方的应法, 下一个节点], …] }，列表空着就是到头了
//   no   { 错误手: "对方怎样反击，一手接一手" }     else  下在别处时的反击
//   end  { 正解: "到头以后，接着演示到底的几手" }
//   also [放大范围以后也做得成的手]，不在主线上，下了算对，不再往下走；not [放大范围以后不成立的手]，已经挪进 no；
//   far [反击是在大范围里找的错误手]，小范围里核对不了，由 tools/strict.mjs 核对
import { Ladder, Solver } from "./solve.js"
import { newGame, toIndex, toName } from "./rules.js"

// from：只要从这一手起双方走到底的一条线，不要整棵树
export function buildTree(p, { replies = 3, tries = false, from } = {}) {
  const s = new Solver(p), { size } = s, name = (i) => toName(i, size), say = (line) => line.map(name).join(" ")
  const t = (p.target ? [p.target].flat() : p.link).map((n) => toIndex(n, size))
  const gap = (i) => Math.min(...t.map((q) => Math.hypot((q % size) - (i % size), Math.floor(q / size) - Math.floor(i / size))))
  const wins = (now) => s.result(now) === "win", loose = (now) => s.legal(now).filter((i) => s.result([...now, i, null]) === "win")
  const weight = (now) => (s.seeks ? (s.over(now) ? 0 : loose(now).length) : Math.min(40, s.distance(now)) * 3)

  // 对方的反击：挑能让用户做不成的一手，做成得越快、离得越近越好
  const punish = (moves) => {
    const line = []
    for (let k = 0; k < 5; k++) {
      const now = [...moves, ...line]
      if (s.over(now)) break
      if (now.length % 2) {
        const good = s.legal(now).map((i) => ({ i, r: s.result([...now, i]) })).filter((m) => m.r !== "win").map((m) => ({ ...m, d: (m.r === "ko" ? 50 : 0) + weight([...now, m.i]) })).sort((a, b) => a.d - b.d || gap(a.i) - gap(b.i))
        if (!good.length) break
        line.push(good[0].i)
        // 用户再下一手也威胁不到什么，反击就算讲清楚了
        const after = [...moves, ...line]
        if (s.over(after) || !loose(after).length) break
      } else line.push(loose(now).sort((a, b) => gap(a) - gap(b))[0]) // 用户再挣扎一手，只为了让人看清楚
    }
    if (line.length > 1 && line.length % 2 === 0) line.pop()
    return say(line)
  }
  // 赢定以后接着走到底：对方挑最能拖的，用户挑最快的
  const finish = (moves) => {
    const line = [], open = s.seeks && p.target && p.escape
    for (let k = 0; k < 18; k++) {
      const now = [...moves, ...line]
      if (s.over(now)) break
      const best = (list, d) => list.map((i) => [i, d([...now, i])]).sort((a, b) => a[1] - b[1] || gap(a[0]) - gap(b[0]))[0]?.[0]
      if (now.length % 2) {
        const hard = s.threats(now), list = hard.length ? hard : open ? s.legal(now) : []
        if (!list.length) break
        line.push(best(list, (m) => -(s.seeks ? Math.min(30, s.distance(m)) : 1)))
      } else {
        const m = best(s.legal(now).filter((i) => wins([...now, i])), (n) => (s.seeks ? s.distance(n) : s.threats(n).length))
        if (m === undefined) break // 不用再补，停一手也成立
        line.push(m)
      }
    }
    if (line.length % 2 && !s.over([...moves, ...line])) line.pop()
    return say(line)
  }
  if (from) return [from, ...finish([toIndex(from, size)]).split(" ").filter(Boolean)]
  const left = (now) => Math.max(0, ...s.legal(now).filter((a) => wins([...now, a])).map((a) => s.steps([...now, a], 5)))
  const node = (moves, deep) => {
    const ok = {}, no = {}, end = {}
    for (const i of s.legal(moves)) {
      const now = [...moves, i]
      if (!wins(now)) { no[name(i)] = punish(now); continue }
      const list = deep > 0 ? s.threats(now).map((m) => ({ m, d: left([...now, m]) })).sort((a, b) => b.d - a.d || gap(a.m) - gap(b.m)).slice(0, replies) : []
      ok[name(i)] = list.map(({ m }) => [name(m), node([...now, m], deep - 1)])
      const more = list.length ? "" : finish(now)
      if (more) end[name(i)] = more
    }
    const other = punish([...moves, null])
    return { ok, no, ...(other ? { else: other } : {}), ...(Object.keys(end).length ? { end } : {}) }
  }
  if (tries) { // 怎么下都做不成的局面：挑最像样的一手，看对方怎么化解
    const list = s.legal([]).filter((i) => s.result([i, null]) === "win").sort((a, b) => gap(a) - gap(b))
    if (!list.length) return []
    const i = list.toSorted((a, b) => punish([b]).length - punish([a]).length)[0]
    return [name(i), ...punish([i]).split(" ").filter(Boolean)]
  }
  if (p.ko) { // 打劫的题只问第一手
    const list = s.first(), ok = {}, no = {}
    for (const { move, result } of list) if (result === "ko") ok[move] = []; else no[move] = punish([toIndex(move, size)])
    return { tree: { ok, no }, steps: 1 }
  }
  const steps = 1 + Math.min(...s.legal([]).filter((i) => wins([i])).map((i) => s.steps([i], 7)))
  return { tree: node([], (steps - 1) / 2), steps }
}

// 从头到尾只走主线：正解、对方最顽强的应法，一直到做成
export function mainLine(tree) {
  const line = []
  for (let node = tree; node;) {
    const [m, next] = Object.entries(node.ok)[0]
    line.push(m)
    if (!next.length) { line.push(...(node.end?.[m] ?? "").split(" ").filter(Boolean)); break }
    line.push(next[0][0])
    node = next[0][1]
  }
  return line
}

// 征子题的变化树。追错方向就演示它怎么跑掉；追对了，走 rounds 个来回以后接着演示到底
export function buildLadder(p, { rounds = 3 } = {}) {
  const g = newGame(p), l = new Ladder(g.grid, g.size), t = toIndex([p.target].flat()[0], g.size), c = g.grid[t], name = (i) => (i === null ? "停" : toName(i, g.size))
  // 逃的一方怎么跑：先试跑得掉的那一手，再看气多不多
  const flee = () => [...l.chain(t).air, ...l.chain(t).stones.flatMap((s) => l.nb[s]).filter((n) => l.grid[n] === 3 - c).flatMap((n) => { const h = l.chain(n, 2); return h.air.length === 1 ? h.air : [] })]
    .map((i) => { const u = l.play(i, c); if (!u) return null; const safe = !l.hunt(t), air = l.chain(t).air.length; l.undo(u); return { i, v: (safe ? 10 : 0) + air } }).filter(Boolean).sort((a, b) => b.v - a.v)[0]?.i
  const away = () => {
    const line = [], undo = []
    for (let k = 0; k < 16; k++) {
      const air = l.chain(t).air
      if (k % 2 ? air.length > 2 || !air.length : false) break
      const i = k % 2 ? air.map((x) => { const u = l.play(x, 3 - c); if (!u) return null; const v = l.run(t)?.length ?? 40; l.undo(u); return { x, v } }).filter(Boolean).sort((a, b) => b.v - a.v)[0]?.x : flee()
      const u = i === undefined ? null : l.play(i, k % 2 ? 3 - c : c)
      if (!u) break
      undo.push(u)
      line.push(name(i))
    }
    undo.reverse().forEach((u) => l.undo(u))
    if (line.length > 1 && line.length % 2 === 0) line.pop()
    return line.join(" ")
  }
  const node = (deep) => {
    const ok = {}, no = {}, end = {}
    for (const i of l.chain(t).air) {
      const line = l.from(i, t), u = l.play(i, 3 - c)
      if (!u) continue
      if (!line) no[name(i)] = away()
      else if (deep > 1 && line.length > 3) {
        const r = l.play(line[1], c)
        ok[name(i)] = [[name(line[1]), node(deep - 1)]]
        l.undo(r)
      } else { ok[name(i)] = []; end[name(i)] = line.slice(1).map(name).join(" ") }
      l.undo(u)
    }
    return { ok, no, else: away(), ...(Object.keys(end).length ? { end } : {}) }
  }
  // 不用征子也吃得掉的第一手，比如枷，一样算对
  const tree = node(rounds), s = new Solver({ ...p, goal: "kill", area: p.near, escape: 4, depth: 5 })
  const also = s.legal([]).filter((i) => !tree.ok[name(i)] && s.result([i]) === "win").map(name)
  for (const m of also) tree.ok[m] = []
  return { tree, steps: l.hunt(t)?.length ?? 0, ...(also.length ? { also, say: Object.fromEntries(also.map((m) => [m, p.other ?? "这样也吃得掉。"])) } : {}) }
}
export function checkLadder(q) {
  const g = newGame(q), t = toIndex([q.target].flat()[0], g.size), c = g.grid[t], fail = (m) => { throw new Error(m) }
  const l = new Ladder(g.grid, g.size), at = (n) => toIndex(n, g.size)
  const step = (n, side) => (n === "停" ? { pass: true } : l.play(at(n), side) ?? fail(`${n} 下不了`)), back = (u) => u.pass || l.undo(u)
  const walk = (node) => {
    const good = [...l.chain(t).air.filter((i) => l.from(i, t)).map((i) => toName(i, g.size)), ...(node === q.tree ? q.also ?? [] : [])].sort().join()
    if (good !== Object.keys(node.ok).sort().join()) fail(`征子该从 ${good} 追`)
    for (const [m, list] of Object.entries(node.ok)) {
      if (q.also?.includes(m)) continue
      const u = l.play(at(m), 3 - c)
      for (const [r, next] of list) { const v = l.play(at(r), c); if (!v) fail("应法下不了"); walk(next); l.undo(v) }
      if (!list.length) { const undo = (node.end[m] ?? "").split(" ").filter(Boolean).map((n, k) => step(n, k % 2 ? 3 - c : c)); if (l.grid[t]) fail("演示没有提掉"); undo.reverse().forEach(back) }
      l.undo(u)
    }
    for (const [m, line] of [...Object.entries(node.no), [null, node.else]]) {
      const undo = m ? [l.play(at(m), 3 - c)] : []
      line.split(" ").forEach((n, k) => undo.push(step(n, k % 2 ? 3 - c : c)))
      if (l.hunt(t)) fail(`${m ?? "别处"} 之后还追得到`)
      undo.reverse().forEach(back)
    }
  }
  walk(q.tree)
  // 不走打吃的第一手，也不能有别的办法吃掉
  const s = new Solver({ ...q, goal: "kill", area: q.near, escape: 4, depth: 5 })
  for (const i of s.legal([])) {
    const m = toName(i, g.size), also = q.also?.includes(m)
    if ((also || !q.tree.ok[m]) && (s.result([i]) === "win") !== !!also) fail(`${m} ${also ? "其实吃不掉" : "也吃得掉"}`)
  }
}

// 拿搜索程序把一棵现成的树重新核对一遍：正解都成立，其他手都不成立，反击真的有效，演示也真的走到了底
export function checkTree(q) {
  const s = new Solver(q), at = (n) => toIndex(n, s.size), want = q.ko ? "ko" : "win"
  const fail = (m) => { throw new Error(m) }
  const path = (moves) => moves.map((m) => (m === null ? "停" : toName(m, s.size))).join(" ") || "开局"
  let nodes = 0
  const walk = (node, moves) => {
    nodes++
    const right = s.legal(moves).filter((i) => s.result([...moves, i]) === want).map((i) => toName(i, s.size)).sort()
    const have = [...Object.keys(node.ok), ...(node.not ?? [])].sort() // not：范围放大以后才看出不成立的
    if (right.join() !== have.join()) fail(`${path(moves)} 正解应是 ${right.join(" ") || "没有"}，写的是 ${have.join(" ")}`)
    for (const [m, list] of Object.entries(node.ok)) {
      const now = [...moves, at(m)]
      for (const [r, next] of list) walk(next, [...now, at(r)])
      if (list.length || q.ko) continue
      for (const n of node.end?.[m]?.split(" ") ?? []) {
        now.push(at(n))
        if (now.length % 2 && s.result(now) !== want) fail(`${path(now)} 演示走错了`)
      }
      if (!s.over(now) && s.threats(now).length) fail(`${path(now)} 之后对方还有要紧的手，树却停了`)
    }
    for (const [m, line] of [...Object.entries(node.no ?? {}), ...(node.else ? [[null, node.else]] : [])]) {
      if (!line || node.far?.includes(m)) continue
      const now = [...moves, m && at(m)]
      line.split(" ").forEach((n, k) => { now.push(at(n)); if (k % 2 === 0 && s.result(now) === want) fail(`${path(now)} 的反击没有用`) })
    }
  }
  walk(q.tree, [])
  return nodes
}
