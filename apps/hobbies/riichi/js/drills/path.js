// 做役路线：五个候选役，哪个离得最近，要不要鸣牌。
import { drawnFrom, printOf, round, someHand, textOf } from "./common.js"
import { lacks, ROUTES } from "../rules/routes.js"

const NAMES = Object.keys(ROUTES)
const CALL = {
  "断幺": ["可以鸣，断幺吃碰以后也算", "中张来了就能吃能碰，断幺还在。"],
  "役牌": ["等那一对役牌，碰", "役牌碰出来就是役，后面怎么吃碰都行。"],
  "平和": ["不鸣，一鸣平和就没了", "平和要没吃碰才算。"],
  "七对子": ["不鸣，七对子不能吃碰", "七对子靠自己摸，一碰就不是了。"],
  "对对和": ["能碰就碰，对对和不减番", "碰出来照样是 2 番，比自己摸快得多。"],
  "混一色": ["可以鸣，不过少一番", "没吃碰是 3 番，吃碰以后 2 番，照样算役。"],
  "一气通贯": ["可以鸣，不过少一番", "没吃碰是 2 番，吃碰以后 1 番，照样算役。"],
  "三色同顺": ["可以鸣，不过少一番", "没吃碰是 2 番，吃碰以后 1 番，照样算役。"],
}
// 先按想要的方向放牌，再补别的，这样每种役都有机会出现
function lean(r, name) {
  const c = new Array(34).fill(0), add = (k) => c[k] < 4 && (c[k]++, true), s = r.int(3) * 9, size = () => c.reduce((a, b) => a + b, 0)
  if (name === "混一色") while (size() < 9) add(r.int(4) ? s + r.int(9) : 27 + r.int(7))
  if (name === "对对和" || name === "七对子") while (size() < (name === "七对子" ? 10 : 9)) { const k = r.int(34); if (!c[k]) c[k] = name === "对对和" && !r.int(3) ? 3 : 2 }
  if (name === "一气通贯") for (const i of r.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 7)) add(s + i)
  if (name === "三色同顺") { const a = 1 + r.int(5); for (const k of r.shuffle([0, 9, 18].flatMap((x) => [x + a, x + a + 1, x + a + 2])).slice(0, 7)) add(k) }
  if (name === "断幺") while (size() < 11) { const k = r.int(27); if (k % 9 > 0 && k % 9 < 8) add(k) }
  if (name === "役牌") { const k = 31 + r.int(3); add(k), add(k) }
  while (size() < 14) add(r.int(8) ? r.int(27) : 27 + r.int(7))
  return c
}
export function make(r, level = 1) {
  const goal = r.pick(NAMES), c = lean(r, goal), seat = r.int(4), name = round(r), at = { seat, wind: name[0] === "南" ? 1 : 0 }
  const list = NAMES.map((x) => ({ name: x, n: lacks(c, x, at) })).sort((a, b) => a.n - b.n), [top, next] = list, gap = next.n - top.n
  if (top.name !== goal || top.n > 5 || gap < 1) return null
  // 1 级不放差得很近的役；2 级把第二近的也放进来
  const far = list.slice(1).filter((x) => (level === 1 ? x.n - top.n > 1 : x !== next))
  if (far.length < 4) return null
  const five = [top, ...r.shuffle(far).slice(0, level === 1 ? 4 : 3), ...(level === 1 ? [] : [next])], order = r.shuffle(five), { hand, drawn } = drawnFrom(c, r), others = r.shuffle([...new Set(Object.values(CALL).map(([x]) => x))].filter((x) => x !== CALL[top.name][0] && x.slice(0, 2) !== CALL[top.name][0].slice(0, 2))).slice(0, 2)
  return {
    form: "choice", kind: "参考", level, scene: { round: name, seat, turn: 2 + r.int(4), hand, drawn }, ask: "这五个役里，哪个最现实？", options: order.map((x) => x.name), right: order.indexOf(top), tag: "忘了役", print: printOf(textOf(c)) + seat,
    why: { ask: `往${top.name}走，要不要鸣牌？`, options: [CALL[top.name][0], ...others], right: 0 },
    say: { "*": { text: `${top.name}还差 ${top.n} 张，最近。${CALL[top.name][1]}`, fig: [...five].sort((a, b) => a.n - b.n).slice(0, 5).map((x) => ({ w: `差 ${x.n} 张`, l: x.name, c: x === top ? "green" : "" })) } },
    lacks: Object.fromEntries(five.map((x) => [x.name, x.n])),
    flip: level > 1 && next.n - top.n < 2 ? `${next.name}只多差 ${next.n - top.n} 张。先摸到那边的牌，就换过去。` : `如果先摸到两三张别的方向的牌，再换也不迟。`,
  }
}
