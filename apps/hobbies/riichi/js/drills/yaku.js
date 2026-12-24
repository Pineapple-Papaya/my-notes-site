// 认役：一副和好的牌，有哪几个役。照着役的样子拼一副，有没有由内核判；错的选项挑「差一点就成立」的。
import { BY_LUCK, judged, NONE, openHand, whyNot } from "../rules/parts.js"
import { splits } from "../rules/shape.js"
import { countOf, isEdge, kindOf, parse, tileOf } from "../rules/tiles.js"
import { printOf, textOf, WINDS } from "./common.js"

// 选项按学的次序排。前一行是先认的十六种，后一行是少见的
export const COMMON = ["立直", "一发", "门清自摸", "断幺", "白", "发", "中", "自风", "场风", "平和", "混一色", "一杯口", "三色同顺", "一气通贯", "对对和", "七对子"]
export const RARE = ["海底摸月", "河底捞鱼", "清一色", "混全带幺九", "纯全带幺九", "二杯口", "三暗刻", "三色同刻", "混老头", "小三元", "大三元", "四暗刻", "四暗刻单骑", "字一色", "清老头", "小四喜", "大四喜", "国士无双", "国士无双十三面", "九莲宝灯", "纯正九莲宝灯"]
const ORDER = [...COMMON, ...RARE, NONE], WINDY = ["自风", "场风"], YAKUHAI = ["白", "发", "中", ...WINDY]

// ---------- 拼一副 ----------
const run = (k) => [k, k + 1, k + 2], tri = (k) => [k, k, k], isRun = (b) => b[0] !== b[1]
const suit = (r) => r.int(3) * 9, anyRun = (r, s = suit(r)) => run(s + r.int(7)), any = (r) => (r.int(5) ? anyRun(r) : tri(r.int(34))), some = (n, f) => Array.from({ length: n }, f)
// 每种役怎么拼：四组和一对。只管像，成不成立交给内核
const MAKE = {
  断幺: (r) => [some(4, () => (r.int(5) ? run(suit(r) + 1 + r.int(5)) : tri(suit(r) + 1 + r.int(7)))), suit(r) + 1 + r.int(7)],
  平和: (r) => [some(4, () => anyRun(r)), r.int(27)],
  役牌: (r) => [[tri(27 + r.int(7)), any(r), any(r), any(r)], r.int(34)],
  一杯口: (r) => { const a = anyRun(r); return [[a, a, any(r), any(r)], r.int(34)] },
  三色同顺: (r) => { const n = r.int(7); return [[run(n), run(9 + n), run(18 + n), any(r)], r.int(34)] },
  一气通贯: (r) => { const s = suit(r); return [[run(s), run(s + 3), run(s + 6), any(r)], r.int(34)] },
  对对和: (r) => [some(4, () => tri(r.int(34))), r.int(34)],
  混一色: (r) => { const s = suit(r); return [[tri(27 + r.int(7)), ...some(3, () => (r.int(4) ? anyRun(r, s) : tri(r.int(2) ? 27 + r.int(7) : s + r.int(9))))], r.int(2) ? s + r.int(9) : 27 + r.int(7)] },
  门清自摸: (r) => [some(4, () => any(r)), r.int(34)],
  清一色: (r) => { const s = suit(r); return [some(4, () => (r.int(4) ? anyRun(r, s) : tri(s + r.int(9)))), s + r.int(9)] },
  混全带幺九: (r) => [some(4, () => (r.int(4) ? run(suit(r) + r.pick([0, 6])) : tri(27 + r.int(7)))), r.pick([suit(r), suit(r) + 8, 27 + r.int(7)])],
  纯全带幺九: (r) => [some(4, () => (r.int(5) ? run(suit(r) + r.pick([0, 6])) : tri(suit(r) + r.pick([0, 8])))), suit(r) + r.pick([0, 8])],
  二杯口: (r) => { const a = anyRun(r), b = anyRun(r); return [[a, a, b, b], r.int(34)] },
  三暗刻: (r) => [[tri(r.int(34)), tri(r.int(34)), tri(r.int(34)), anyRun(r)], r.int(34)],
  三色同刻: (r) => { const n = r.int(9); return [[tri(n), tri(9 + n), tri(18 + n), any(r)], r.int(34)] },
  混老头: (r) => { const k = () => r.pick([suit(r), suit(r) + 8, 27 + r.int(7)]); return [some(4, () => tri(k())), k()] },
  小三元: (r) => { const [a, b, c] = r.shuffle([31, 32, 33]); return [[tri(a), tri(b), any(r), any(r)], c] },
  大三元: (r) => [[tri(31), tri(32), tri(33), any(r)], r.int(34)],
  四暗刻: (r) => [some(4, () => tri(r.int(34))), r.int(34)],
  字一色: (r) => { const [a, b, c, d, e] = r.shuffle([27, 28, 29, 30, 31, 32, 33]); return [[tri(a), tri(b), tri(c), tri(d)], e] },
  清老头: (r) => { const [a, b, c, d, e] = r.shuffle([0, 8, 9, 17, 18, 26]); return [[tri(a), tri(b), tri(c), tri(d)], e] },
  小四喜: (r) => { const [a, b, c, d] = r.shuffle([27, 28, 29, 30]); return [[tri(a), tri(b), tri(c), any(r)], d] },
  海底摸月: (r) => [some(4, () => any(r)), r.int(34)],
  河底捞鱼: (r) => [some(4, () => any(r)), r.int(34)],
}
// 不是四组加一对的三种
const ODD = {
  七对子: (r) => r.shuffle([...Array(34).keys()]).slice(0, 7).flatMap((k) => [k, k]),
  国士无双: (r) => { const all = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33]; return [...all, r.pick(all)] },
  九莲宝灯: (r) => { const s = suit(r); return [0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 8, r.int(9)].map((n) => s + n) },
}
// 故意差一点：换掉一组，或者换掉雀头
const spoil = (r, [blocks, pair]) => (r.int(3) ? [blocks.with(r.int(4), any(r)), pair] : [blocks, r.int(34)])

// 每级考哪些役，写两遍的多出一点；吃碰以后没有役的，单有一份名单
const THEMES = [
  ["断幺", "断幺", "平和", "平和", "役牌", "役牌", "役牌", "一杯口", "三色同顺", "一气通贯", "对对和", "混一色", "七对子", "门清自摸"],
  ["断幺", "断幺", "平和", "平和", "役牌", "一杯口", "一杯口", "三色同顺", "一气通贯", "混一色", "七对子"],
  ["断幺", "断幺", "役牌", "役牌", "三色同顺", "一气通贯", "对对和", "混一色"],
  ["清一色", "混全带幺九", "纯全带幺九", "二杯口", "三暗刻", "三暗刻", "三色同刻", "混老头", "小三元", "大三元", "四暗刻", "字一色", "清老头", "小四喜", "国士无双", "九莲宝灯", "海底摸月", "河底捞鱼"],
]
const HOLLOW = ["断幺", "平和", "平和", "一杯口", "三色同顺", "一气通贯", "混一色", "役牌"], CLOSED = ["平和", "一杯口"]
const CN = ["", "一", "两", "三", "四"]

// 先定考什么、要不要故意差一点，再一遍遍拼，拼到合适为止；这样各种役出得平均
export function make(r, level = 1, rules) {
  const none = level === 3 && !r.int(3), theme = r.pick(none ? HOLLOW : THEMES[level - 1]), miss = none ? !CLOSED.includes(theme) : !ODD[theme] && level > 1 && !r.int(3)
  for (let i = 0; i < 200; i++) { const x = once(r, level, rules, { theme, miss, none }); if (x) return x }
  return null
}
function once(r, level, rules, { theme, miss, none }) {
  const odd = ODD[theme], [blocks, pair] = odd ? [[], null] : miss ? spoil(r, MAKE[theme](r)) : MAKE[theme](r), all = odd ? odd(r) : [...blocks.flat(), pair, pair]
  if (countOf(all.map(tileOf)).some((n) => n > 4)) return null
  // 吃碰：1、2 级只有对对和、混一色这些会碰；3 级至少一组；4 级看情况
  const most = odd ? 0 : level === 3 ? 1 + r.int(3) : level === 2 ? 0 : level === 1 ? (["对对和", "混一色", "役牌"].includes(theme) ? r.int(3) : 0) : r.pick([0, 0, 1, 2])
  const order = r.shuffle([0, 1, 2, 3]), called = order.slice(0, most), melds = called.map((i) => blocks[i]).map((b) => (isRun(b) ? ["chi", textOf(countOf(b.map(tileOf)))] : ["pon", textOf(countOf(b.map(tileOf))), 1 + r.int(3)]))
  const own = blocks.filter((_, i) => !called.includes(i)), closed = odd ? all : [...own.flat(), pair, pair], win = r.pick(closed), c = countOf(closed.map(tileOf))
  // 拆法要只有一种，和的那张也只能放在一处，答案才说得清
  if (!odd && (splits(c).length !== 1 || new Set([...own.filter((b) => b.includes(win)).map(String), ...(pair === win ? ["雀头"] : [])]).size !== 1)) return null
  if (theme === "七对子" && splits(c).length) return null
  // 换花色时不能碰巧变成绿一色，所以只用 2、3、4、6、8 和发的一律不出
  if (all.every((k) => k === 32 || (k < 27 && [1, 2, 3, 5, 7].includes(k % 9)))) return null

  const last = theme === "海底摸月" || theme === "河底捞鱼", tsumo = last ? theme === "海底摸月" : theme === "门清自摸" || !r.int(3), riichi = melds.length || level === 1 ? 0 : level === 2 ? +(r.int(4) > 0) : r.int(2), ippatsu = !!riichi && !last && !r.int(5)
  const windy = all.some((k) => k > 26 && k < 31), seat = r.int(4), round = r.int(2)
  const at = { ...(windy ? { seat, round } : {}), ...(tsumo ? { tsumo } : {}), ...(riichi ? { riichi } : {}), ...(ippatsu ? { ippatsu } : {}), ...(last ? { last: true } : {}) }
  const x = { hand: textOf(c.with(win, c[win] - 1)), win: tileOf(win), ...(melds.length ? { melds } : {}), ...(Object.keys(at).length ? { at } : {}) }
  const res = judged(x, rules), have = res.yaku.map((y) => y.name), inside = have.filter((n) => !BY_LUCK.includes(n)), pool = level < 4 ? COMMON : [...COMMON, ...RARE]
  if (res.reason === "牌还没有凑齐" || have.some((n) => !pool.includes(n))) return null
  if (level === 1 && have.length !== 1) return null
  if (level === 2 && (have.length < 2 || have.length > 4 || !inside.length)) return null
  if (level === 3 && (have.length > 3 || none !== !have.length)) return null
  if (level === 4 && (have.length > 4 || !(have.some((n) => RARE.includes(n)) || (miss && inside.length)))) return null
  if (!none && miss === have.some((n) => n === theme || n.startsWith(theme) || n === `纯正${theme}` || (theme === "役牌" && YAKUHAI.includes(n)))) return null

  // 错的选项：主题没做成，就先放主题；其余的看哪些最像
  const near = closeness({ blocks, pair, all, melds, tsumo, riichi, last }), size = [4, 6, 5, 6][level - 1], lure = (n) => near(n) + (n === theme ? 4 : 0) + r.next()
  const wrong = pool.filter((n) => !have.includes(n) && (near(n) > 0 || n === theme) && !(windy ? [] : WINDY).includes(n) && whyNot(n, x, rules)).sort((a, b) => lure(b) - lure(a))
  const options = [...have, ...wrong.slice(0, Math.max(0, size - have.length))]
  if (options.length < size || (level === 4 && !options.some((n) => RARE.includes(n)))) return null
  const T = `<${tileOf(win)}>`, count = (type, word) => { const n = melds.filter((m) => m[0] === type).length; return n ? `${word}过${CN[n]}组` : "" }
  const note = `${windy ? `${WINDS[round]}${CN[1 + r.int(4)].replace("两", "二")}局，你坐${WINDS[seat]}家。` : ""}${melds.length ? [count("chi", "吃"), count("pon", "碰")].filter(Boolean).join("，") : "没吃没碰"}${riichi ? `，立直${ippatsu ? "后第一巡" : "几巡以后"}` : melds.length ? "" : "，没立直"}${last ? `。牌山最后一张${tsumo ? `被你摸到，是 ${T}` : `摸完，有人打出 ${T}`}` : `，${tsumo ? "自己" : "别人"}${ippatsu ? "就" : ""}${tsumo ? "摸到" : "打出"} ${T}`}`
  return {
    form: "yaku", kind: "正解", level, ask: level === 1 ? "这副牌靠哪个役能和？" : "有哪几个役？", win: { note, ...x }, options: [...options, ...(level === 3 ? [NONE] : [])].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)),
    ...(level === 1 ? { one: true } : {}), ...(have.length ? {} : { sum: nothing(x, all, rules) }), bucket: none ? `${NONE}${theme}` : `${miss ? "差一点" : ""}${theme}`, print: `${printOf(openHand(x).tiles)}/${melds.map((m) => m[1]).join("")}/${JSON.stringify(at)}`,
  }
}
// 一个役都没有时，说清楚为什么
function nothing(x, all, rules) {
  const edge = all.filter(isEdge).sort((a, b) => a - b)[0]
  return `吃碰以后，立直、平和、一杯口、门清自摸都不算了${edge === undefined ? "" : `；有 <${tileOf(edge)}>，断幺也没有`}。凑齐了也不能和。`
}
// 一个没成立的役，和这副牌有多像。0 就是完全不沾边，不拿来当选项
function closeness({ blocks, all, melds, tsumo, riichi, last }) {
  const runs = blocks.filter(isRun).map((b) => b[0]), tris = blocks.filter((b) => !isRun(b)).map((b) => b[0]), open = melds.length > 0, has = (k) => all.filter((x) => x === k).length, c = countOf(all.map(tileOf)), pairs = c.filter((n) => n > 1).length
  const inSuit = Math.max(...[0, 1, 2].map((s) => all.filter((k) => k < 27 && Math.floor(k / 9) === s).length)), honors = all.filter((k) => k > 26).length, edges = all.filter(isEdge).length, edgeBlocks = blocks.filter((b) => b.some(isEdge)).length
  const twin = runs.some((a, i) => runs.some((b, j) => j > i && Math.floor(a / 9) === Math.floor(b / 9) && Math.abs(a - b) < 2)), same = runs.some((a, i) => runs.some((b, j) => j > i && a !== b && a % 9 === b % 9)), long = [0, 9, 18].some((s) => [0, 3, 6].filter((d) => runs.includes(s + d)).length > 1)
  const odd = !blocks.length, orphans = odd && edges > 13, sameTri = tris.some((a, i) => tris.some((b, j) => j > i && a < 27 && b < 27 && a % 9 === b % 9)), dragons = [31, 32, 33].filter((k) => has(k) > 1).length, winds = [27, 28, 29, 30].filter((k) => has(k) > 1).length
  const f = {
    立直: () => (riichi ? 0 : 0.3), 一发: () => (riichi ? 1.5 : 0), 门清自摸: () => (open && tsumo ? 3 : !open && !tsumo ? 1.5 : 0.5),
    断幺: () => (edges < 4 ? 3 : edges < 7 ? 1 : 0), 平和: () => (runs.length > 2 ? 3 : 0), 一杯口: () => (twin ? 3 : 0), 三色同顺: () => (same ? 2.5 : 0), 一气通贯: () => (long ? 3 : odd && inSuit > 13 ? 2 : 0),
    对对和: () => (tris.length > 1 ? 1 + tris.length / 2 : 0), 七对子: () => (pairs > 4 && !open ? 2 : orphans ? 1 : 0), 混一色: () => (inSuit > 7 && honors ? 2.5 : inSuit > 10 ? 2 : 0), 清一色: () => (inSuit > 9 ? 3 : 0),
    自风: () => winds * 1.5, 场风: () => winds * 1.5, 白: () => (has(31) > 1 ? 2.5 : 0), 发: () => (has(32) > 1 ? 2.5 : 0), 中: () => (has(33) > 1 ? 2.5 : 0),
    混全带幺九: () => (edgeBlocks > 2 ? 3 : 0), 纯全带幺九: () => (edgeBlocks > 2 ? 2.5 : 0), 混老头: () => (orphans ? 2.5 : tris.length > 2 && edges > 9 ? 3 : edgeBlocks > 3 ? 1.5 : 0), 二杯口: () => (twin ? 1.5 : 0),
    三暗刻: () => (tris.length > 1 ? tris.length : 0), 三色同刻: () => (sameTri ? 3 : 0), 小三元: () => (dragons > 1 ? 3 : 0), 大三元: () => (dragons > 1 ? 2.5 : 0), 四暗刻: () => (tris.length > 2 ? 2.5 : 0), 四暗刻单骑: () => (tris.length > 3 && !open ? 2 : 0),
    字一色: () => (honors > 8 ? 2.5 : orphans ? 1 : 0), 清老头: () => (edges > 11 && honors < 6 ? 2.5 : 0), 小四喜: () => (winds > 2 ? 3 : 0), 大四喜: () => (winds > 2 ? 2.5 : 0),
    海底摸月: () => (last ? 4 : 0), 河底捞鱼: () => (last ? 4 : 0), 国士无双: () => (orphans ? 3 : 0), 国士无双十三面: () => (orphans ? 3 : 0), 九莲宝灯: () => (inSuit > 13 && !open ? 2 : 0), 纯正九莲宝灯: () => (inSuit > 13 && odd ? 2 : 0),
  }
  return (n) => f[n]?.() ?? 0
}
