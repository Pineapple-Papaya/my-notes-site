// 一个役靠哪几组牌成立，差一点的时候差在哪里。只算，不画：基础课、图鉴、「认役」都用它标重点。
import { isYakuPair, judge, YAKU } from "./score.js"
import { isEdge, kindOf, parse, sortTiles, tileOf } from "./tiles.js"

// 例子的简写：{ hand: 和的那张以外的牌, win: 和的那张, melds: [["pon", "555z"]], at: { riichi: 1 } }。不写 at 就是东一局、南家、荣和
export const openHand = (x) => ({ tiles: [...parse(x.hand), x.win], win: x.win, melds: (x.melds ?? []).map(([type, t, from = type === "chi" ? 3 : 2]) => ({ type, tiles: parse(t), from })) })
export const NONE = "没有役" // 选项里的这一句
export const atOf = (x) => ({ seat: 1, round: 0, tsumo: false, riichi: 0, dora: [], ...x.at })
export const judged = (x, rules) => judge(openHand(x), atOf(x), rules)

const run = (b) => b.type === "run", three = (b) => b.type !== "run", suit = (k) => Math.floor(k / 9)
// 顺子里和的那张落在哪个位置，就是哪种听法
const waitOf = (b, w) => (w === b.kind + 1 ? "坎张" : (w === b.kind && b.kind % 9 === 6) || (w === b.kind + 2 && b.kind % 9 === 0) ? "边张" : "两面")
const LABEL = { chi: "吃", pon: "碰", kan: "明杠", add: "加杠", ankan: "暗杠" }

// 把和好的牌摆成一组一组。r 是 judge 的结果；at 是这一组在 r.blocks 里排第几，雀头是 "pair"；hit 是和的那张在组里第几张
export function layOut(x, r) {
  const { tiles, win, melds } = openHand(x), at = atOf(x), dealt = at.first && at.seat === 0 // 天和是十四张一起发来的，没有「和的那张」
  const w = dealt ? -1 : kindOf(win), pool = sortTiles(tiles)
  if (!dealt) pool.splice(pool.indexOf(win), 1)
  const pull = (kinds, hot) => {
    let hit = -1
    const out = kinds.map((k, i) => {
      if (hot && hit < 0 && k === w) return (hit = i), win
      return pool.splice(pool.findIndex((t) => kindOf(t) === k), 1)[0]
    })
    return { tiles: out, hit }
  }
  if (r.form === "pairs") return [...new Set(tiles.map(kindOf))].sort((a, b) => a - b).map((k, i) => ({ ...pull([k, k], k === w), at: i, name: "对子" }))
  if (r.form !== "sets") {
    // 国士无双，或者没凑齐的牌：按花色分开放，和的那张圈出来
    let hit = false
    return [0, 1, 2, 3].map((s) => sortTiles(tiles).filter((t) => suit(kindOf(t)) === s)).filter((g) => g.length).map((g, i) => {
      const spot = hit ? -1 : g.lastIndexOf(win)
      if (spot >= 0) hit = true
      return { tiles: g, hit: spot, at: i, name: "" }
    })
  }
  const closed = r.blocks.length - melds.length, hot = dealt ? null : r.wait === "单骑" ? "pair" : r.blocks.findIndex((b, i) => i < closed && (three(b) ? r.wait === "双碰" && b.kind === w : w >= b.kind && w <= b.kind + 2 && waitOf(b, w) === r.wait))
  const own = r.blocks.slice(0, closed).map((b, i) => ({ b, i }))
  // 先拿走和的那张所在的一组，剩下的再按牌的大小排
  const groups = [...own.filter(({ i }) => i === hot), ...own.filter(({ i }) => i !== hot)].map(({ b, i }) => ({ ...pull(run(b) ? [b.kind, b.kind + 1, b.kind + 2] : [b.kind, b.kind, b.kind], i === hot), at: i, name: run(b) ? "顺子" : "刻子", kind: b.kind }))
  const pair = { ...pull([r.pair, r.pair], hot === "pair"), at: "pair", name: "雀头", kind: r.pair }
  return [...groups.sort((a, b) => a.kind - b.kind), pair, ...melds.map((m, i) => ({ tiles: m.tiles, meld: m, hit: -1, at: closed + i, name: LABEL[m.type] }))]
}

// ---------- 靠哪几组 ----------
const each = (r, test) => r.blocks.flatMap((b, i) => (test(b) ? [i] : []))
const suits = (r, test) => { // 万、筒、条各一组，数字相同
  for (let n = 0; n < 9; n++) { const at = [0, 9, 18].map((s) => r.blocks.findIndex((b) => test(b) && b.kind === s + n)); if (at.every((i) => i >= 0)) return at }
  return []
}
const twins = (r) => { // 一模一样的两组顺子
  for (let i = 0; i < r.blocks.length; i++) for (let j = i + 1; j < r.blocks.length; j++) if (run(r.blocks[i]) && run(r.blocks[j]) && r.blocks[i].kind === r.blocks[j].kind) return [i, j]
  return []
}
const straight = (r) => {
  for (const s of [0, 9, 18]) { const at = [0, 3, 6].map((d) => r.blocks.findIndex((b) => run(b) && b.kind === s + d)); if (at.every((i) => i >= 0)) return at }
  return []
}
const hidden = (b) => three(b) && !b.open && !b.byRon
const PARTS = {
  自风: (r, at) => each(r, (b) => b.kind === 27 + at.seat), 场风: (r, at) => each(r, (b) => b.kind === 27 + at.round),
  白: (r) => each(r, (b) => b.kind === 31), 发: (r) => each(r, (b) => b.kind === 32), 中: (r) => each(r, (b) => b.kind === 33),
  一杯口: twins, 三色同顺: (r) => suits(r, run), 三色同刻: (r) => suits(r, three), 一气通贯: straight,
  对对和: (r) => each(r, three), 三暗刻: (r) => each(r, hidden), 四暗刻: (r) => each(r, hidden), 四暗刻单骑: (r) => each(r, hidden),
  三杠子: (r) => each(r, (b) => b.type === "kan"), 四杠子: (r) => each(r, (b) => b.type === "kan"), 二杯口: (r) => each(r, run),
  大三元: (r) => each(r, (b) => b.kind >= 31), 大四喜: (r) => each(r, (b) => b.kind >= 27 && b.kind < 31),
}
const WITH_PAIR = { 小三元: (r) => each(r, (b) => b.kind >= 31), 小四喜: (r) => each(r, (b) => b.kind >= 27 && b.kind < 31) }
// 看怎么和的，不看牌本身
export const BY_LUCK = ["立直", "双立直", "一发", "门清自摸", "岭上开花", "抢杠", "海底摸月", "河底捞鱼", "天和", "地和"]
// 返回要标出来的组：第几组，或者 "pair"
export function partsOf(name, r, at) {
  if (BY_LUCK.includes(name)) return []
  if (r.form !== "sets") return r.form === "pairs" ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3]
  if (PARTS[name]) return PARTS[name](r, at)
  if (WITH_PAIR[name]) return [...WITH_PAIR[name](r), "pair"]
  return [...r.blocks.keys(), "pair"] // 其余的役，整副牌都要看
}

// ---------- 差在哪里 ----------
const T = (k) => `<${tileOf(k)}>`
const G = (b) => (run(b) ? `<${tileOf(b.kind)[0]}${tileOf(b.kind + 1)[0]}${tileOf(b.kind + 2)}>` : `<${tileOf(b.kind)[0].repeat(b.type === "kan" ? 4 : 3)}${tileOf(b.kind)[1]}>`)
const edgy = (b) => (run(b) ? b.kind % 9 === 0 || b.kind % 9 === 6 : isEdge(b.kind))
const OPEN = "吃碰以后就不算了"
// 「认役」答完以后的那句话。picked：选了哪几个；没有的役里，理由一样的并成一句
export function sayYaku(item, picked, rules) {
  const r = judged(item.win, rules), have = r.yaku.length ? r.yaku.map((y) => y.name) : [NONE], miss = have.filter((n) => !picked.includes(n)), extra = picked.filter((n) => !have.includes(n)), right = !miss.length && !extra.length, by = new Map()
  for (const n of extra) if (n !== NONE) { const t = whyNot(n, item.win, rules).text; by.set(t, [...(by.get(t) ?? []), n]) }
  const why = [...by].map(([t, names]) => `没有${names.join("、")}：${t}。`).join("")
  if (have[0] === NONE) return (right && item.sum) || `${why}四组加一对都齐了，可是一个役都没有，不能和。`
  if (right) return item.sum ?? `${have.join("、")}${r.times || have.length < 2 ? "" : `，一共 ${r.yaku.reduce((n, y) => n + y.han, 0)} 番`}，都看对了。`
  return `${miss.length ? `${item.one ? "这副靠的是" : picked.length > extra.length ? "还有" : "这副有"}${miss.join("、")}。` : ""}${why}${extra.includes(NONE) ? "这副牌是有役的。" : ""}`
}
// 为什么没有这个役。返回 { text, bad: 出问题的那几张牌 }；真的有这个役时返回 null。text 接在役名后面读
export function whyNot(name, x, rules) {
  const r = judged(x, rules), at = atOf(x), { tiles, melds } = openHand(x), kinds = [...tiles, ...melds.flatMap((m) => m.tiles)].map(kindOf).sort((a, b) => a - b), open = melds.some((m) => m.type !== "ankan")
  if (r.yaku.some((y) => y.name === name)) return null
  const no = (text, ...bad) => ({ text, bad }), b = r.blocks ?? [], simple = kinds.find((k) => !isEdge(k)), honor = kinds.find((k) => k >= 27), colors = [...new Set(kinds.filter((k) => k < 27).map(suit))]
  const bigger = { 一杯口: "二杯口", 混全带幺九: "纯全带幺九", 混一色: "清一色", 立直: "双立直", 四暗刻: "四暗刻单骑", 国士无双: "国士无双十三面", 九莲宝灯: "纯正九莲宝灯", 小四喜: "大四喜" }[name]
  if (bigger && r.yaku.some((y) => y.name === bigger)) return no(`已经是更大的${bigger}，只算那一个`)
  if (r.times && YAKU.some((y) => y[0] === name)) return no(`役满成立以后，普通的役就不再算了`)
  switch (name) {
    case "立直": case "双立直": return no(open ? "吃碰以后不能立直" : "没有喊立直")
    case "门清自摸": return no(open ? OPEN : "最后一张是别人打的")
    case "平和": {
      if (open) return no(OPEN)
      if (r.form !== "sets") return no("这副牌不是四组加一对")
      const t = b.find(three)
      if (t) return no(`${G(t)}是刻子，四组都要是顺子`, t.kind)
      if (isYakuPair(r.pair, at.seat, at.round)) return no(`雀头${T(r.pair)}是役牌`, r.pair)
      return no(`最后等的是${r.wait}，不是两面`, kindOf(x.win))
    }
    case "断幺": { const k = kinds.find(isEdge); return no(`有${T(k)}，只能用 2 到 8`, k) }
    case "自风": case "场风": {
      const want = 27 + (name === "自风" ? at.seat : at.round), other = b.find((y) => three(y) && y.kind >= 27 && y.kind < 31 && y.kind !== want)
      return other ? no(`这里的${name}是${T(want)}，不是${T(other.kind)}`, other.kind) : no(`没有三张${T(want)}`)
    }
    case "白": case "发": case "中": { const k = { 白: 31, 发: 32, 中: 33 }[name]; return no(r.pair === k ? `${T(k)}只有两张，要三张` : `没有三张${T(k)}`, ...(r.pair === k ? [k] : [])) }
    case "七对子": return no(open ? OPEN : r.form === "sets" ? "这副是四组加一对，不是七个对子" : "对子不够七个")
    case "对对和": { const t = b.find(run); return no(t ? `${G(t)}是顺子，四组都要是刻子` : "这副牌不是四组加一对", ...(t ? [t.kind] : [])) }
    case "混一色": return no(colors.length > 1 ? `${colors.map((s) => "万筒条"[s]).join("、")}都有，只能用一门` : "没有字牌")
    case "清一色": return no(colors.length > 1 ? `${colors.map((s) => "万筒条"[s]).join("、")}都有，只能用一门` : `有${T(honor)}，带字牌就只是混一色`, ...(colors.length > 1 ? [] : [honor]))
    case "一杯口": return no(open ? OPEN : "没有两组一模一样的顺子")
    case "二杯口": return no(open ? OPEN : "一模一样的顺子只有一对，或者没有")
    case "三色同顺": return no("三门里没有数字相同的顺子")
    case "三色同刻": return no("三门里没有数字相同的刻子")
    case "一气通贯": {
      const best = [0, 9, 18].map((s) => [0, 3, 6].filter((d) => !b.some((y) => run(y) && y.kind === s + d)).map((d) => s + d)).sort((p, q) => p.length - q.length)[0]
      return no(best.length === 1 ? `缺一组${G({ type: "run", kind: best[0] })}` : "同一门里没有凑齐 123、456、789")
    }
    case "混全带幺九": case "纯全带幺九": {
      const t = b.find((y) => !edgy(y))
      if (r.form !== "sets") return no("这副牌不是四组加一对")
      if (t) return no(`${G(t)}里没有幺九牌`, t.kind)
      if (!isEdge(r.pair)) return no(`雀头${T(r.pair)}不是幺九牌`, r.pair)
      if (!b.some(run)) return no("一组顺子都没有，算混老头")
      return no(name === "纯全带幺九" ? `有${T(honor)}，带字牌就只是混全` : "没有字牌", ...(honor === undefined ? [] : [honor]))
    }
    case "混老头": return no(`有${T(simple)}，只能用 1、9 和字牌`, simple)
    case "三暗刻": { const n = b.filter(hidden).length, ron = b.find((y) => y.byRon); return no(ron && n === 2 ? `${G(ron)}的第三张是别人打的，不算暗刻` : n ? `靠自己摸齐的刻子只有 ${n} 组` : "没有自己摸齐的刻子", ...(ron && n === 2 ? [ron.kind] : [])) }
    case "三杠子": return no(`只杠了 ${b.filter((y) => y.type === "kan").length} 次`)
    case "小三元": return no("白发中里，要有两组刻子，再加剩下那种做雀头")
    case "一发": return no("不是立直以后一巡之内和的")
    case "海底摸月": return no(at.last && !at.tsumo ? "最后一张是别人打的，那叫河底捞鱼" : "摸到的不是牌山最后一张")
    case "河底捞鱼": return no(at.last && at.tsumo ? "最后一张是自己摸的，那叫海底摸月" : "别人打的不是最后一张")
    case "岭上开花": return no("不是杠以后补摸的那张")
    case "抢杠": return no("不是别人加杠的那张")
    case "四暗刻": case "四暗刻单骑": { if (r.yaku.some((y) => y.name === "四暗刻")) return no(`最后等的是${r.wait}，不是单骑`); const n = b.filter(hidden).length, ron = b.find((y) => y.byRon); return no(ron && n === 3 ? `${G(ron)}的第三张是别人打的，暗刻只有三组` : `暗刻只有 ${n} 组`, ...(ron && n === 3 ? [ron.kind] : [])) }
    case "大三元": return no("白、发、中没有都凑齐三张")
    case "大四喜": if (r.yaku.some((y) => y.name === "小四喜")) return no(`${T(r.pair)}只有两张，做了雀头`, r.pair)
    // 后面和小四喜一样
    case "小四喜": return no("四种风没有凑够")
    case "字一色": { const k = kinds.find((x) => x < 27); return no(`有${T(k)}，只能用字牌`, k) }
    case "清老头": { const k = simple ?? honor; return no(`有${T(k)}，只能用 1 和 9`, k) }
    case "国士无双十三面": case "国士无双": return no(r.form === "orphans" ? "和以前已经有一对了，只等剩下的那一种" : "十三种幺九牌没有凑齐")
    case "九莲宝灯": case "纯正九莲宝灯": return no(open ? OPEN : r.yaku.some((y) => y.name === "九莲宝灯") ? "和以前的十三张，不正好是 1112345678999" : "数字不是 1112345678999 再加一张")
    default: return no("条件没有凑齐")
  }
}
