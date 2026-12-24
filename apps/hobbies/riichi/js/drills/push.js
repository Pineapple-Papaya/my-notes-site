// 攻还是守。只有一家立直，自己是闲家，照起点表给参考答案；再改一个条件问一次。
import { discards } from "../rules/shape.js"
import { counts, dangerAll, openScene } from "../rules/scene.js"
import { doraOf, settle } from "../rules/score.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { outcomes } from "../rules/value.js"
import { sureHan } from "../rules/paths.js"
import { foesOf, scan, see, WHO } from "./deal.js"
import { T } from "./common.js"

const WAY = ["攻", "守", "先绕一巡"]
const without = (tiles, k) => { const d = tiles.slice(); d.splice(d.findIndex((t) => kindOf(t) === k), 1); return d }
// 五件事：离听牌多远、听得好不好、值多少、对手是不是庄家、手里有几张安全牌
export function facts(raw, w, rules) {
  const s = openScene(raw), { c, n, held, seen } = counts(s), all = dangerAll(s, [w]), tiles = [...s.hand, ...(s.drawn ? [s.drawn] : [])], melds = s.melds?.[0] ?? []
  const rows = discards(c, n, { held, seen, good: true }), near = rows.filter((r) => r.shanten === rows[0].shanten), top = near[0], at = { seat: s.seat, round: s.wind, dora: s.dora }
  let value = 0
  if (top.shanten === 0) {
    const list = outcomes({ tiles: without(tiles, top.discard), melds }, at, rules, seen).filter((x) => x.left)
    const pay = list.map((x) => (x.riichi?.ok ? x.riichi : x.ron)).filter((x) => x.ok).map((x) => x.pay.total)
    value = pay.length === list.length && pay.length ? Math.min(...pay) : 0
  } else {
    const sure = sureHan(without(tiles, top.discard), melds, s, rules)
    value = sure.yaku ? settle({ han: sure.han, fu: 30, dealer: false }, rules).total : 0
  }
  const easy = near.filter((r) => all[r.discard].rate < 1).sort((a, b) => b.total - a.total)[0]
  return { s, top, shanten: top.shanten, total: top.total, good: top.good ?? 0, value, rate: all[top.discard].rate, dealer: (s.seat + w) % 4 === 0, easy, safe: tiles.filter((t) => all[kindOf(t)].rate < 1).length }
}
// 起点表。返回哪几种选择算对、最关键的理由、为什么、什么时候答案会反过来
export function table(f) {
  const line = f.dealer ? 5200 : 2000, who = f.dealer ? "庄家" : "闲家"
  if (f.shanten === 0) {
    if (f.total > 4) return { right: [0], key: `听牌了，还有 ${f.total} 张能和`, text: `听牌，而且还有 ${f.total} 张能和，一般进攻。`, flip: `如果只剩 4 张以下能和，又不到 ${line} 点，就该守。`, why: "wide" }
    if (f.value >= line) return { right: [0], key: `听得窄，可是有 ${f.value} 点，过了 ${line} 这条线`, text: `只剩 ${f.total} 张能和，但有 ${f.value} 点。对${who}立直，${line} 点起就可以冲。`, flip: `如果不到 ${line} 点，就该守。`, why: "rich" }
    return { right: [1], key: `只剩 ${f.total} 张能和，又只有 ${f.value} 点`, text: `听得窄，${f.value} 点也不够。对${who}立直，要 ${line} 点起才冲。`, flip: "如果能和的牌多于 4 张，就可以攻。", why: "cheap" }
  }
  if (f.shanten === 1) {
    const big = f.total >= 16 && f.value >= 5200, bold = big && f.s.left > 24
    if (f.easy) return { right: [2], key: `${T(f.easy.discard)}通过了，打它也不退向听`, text: `${T(f.easy.discard)}是安全的，打完还是一向听。先绕一巡，下一张再说。`, flip: bold ? "如果没有这张安全牌，可以冲一张，再危险就停。" : "如果没有这张安全牌，就该守。", why: "detour" }
    if (bold) return { right: [0], key: `进张有 ${f.total} 张，又有 ${f.value} 点，可以冲一张`, text: `一向听一般先退。这副进张宽、又值钱，最多冲一张；再来一张危险的就停。`, flip: "如果进张不到 16 张，或者不到 5200 点，就该守。", why: "once" }
    return { right: [1], key: "还没听牌，往前冲要连打好几张危险牌", text: `一向听，进张 ${f.total} 张${f.value ? `，大约 ${f.value} 点` : ""}。还没听牌就冲，要冒好几次险，先退。`, flip: big ? "如果还早，牌山多于 24 张，可以冲一张。" : "如果进张有 16 张以上，又有 5200 点，可以冲一张。", why: "far" }
  }
  return { right: f.easy ? [1, 2] : [1], key: "离听牌还有两步以上，来不及了", text: `还差 ${f.shanten} 步才听牌，追不上。从现物开始打。`, flip: "除非最后一局，不和就升不了位。", why: "late" }
}
const DECOYS = ["手里有宝牌，不用就浪费了", "他听的牌也许很便宜", "已经走到这一步，退了可惜", "安全牌先留着，以后再用", "反正每张牌都差不多危险", "他打过很多字牌，应该是平和"]
// 每种情况算作哪种习惯：攻守选反了是什么毛病
export const HABIT = { wide: { 1: "太早弃和", 2: "太早弃和" }, rich: { 1: "太早弃和", 2: "太早弃和" }, once: { 1: "太早弃和" }, cheap: { 0: "只看自己手牌", 2: "该停不停" }, far: { 0: "该停不停", 2: "该停不停" }, detour: { 0: "该停不停", 1: "太早弃和" }, late: { 0: "该停不停" } }
const SHAPE = (f) => (f.shanten === 0 ? (f.total > 4 ? "两面以上的听牌" : "窄听") : f.shanten === 1 ? "一向听" : "两向听")
// 习惯写成一句具体的话，同样的话攒几次就能看出毛病
export const noteOf = (f, tag) => tag === "太早弃和" ? `${f.dealer ? "对手庄家立直时，" : ""}${SHAPE(f)}也退了` : `对手${f.dealer ? "庄家" : ""}立直时，用${SHAPE(f)}${f.shanten === 0 ? ` ${f.value} 点` : ""}往前冲`
export function build(raw, w, rules, r, extra = {}) {
  const f = facts(raw, w, rules), a = table(f), decoys = r.shuffle(DECOYS.slice()).slice(0, 3)
  const notes = Object.fromEntries(Object.entries(HABIT[a.why]).map(([i, tag]) => [i, { tag, note: noteOf(f, tag) }]))
  return { f, item: { form: "choice", kind: "参考", scene: raw, who: w, ask: `${WHO[w]}${f.dealer ? "是庄家，" : ""}立直了。要保持${f.shanten ? `${"零一两三四五六"[f.shanten]}向听` : "听牌"}，得打${T(f.top.discard)}。你怎么走？`, options: WAY, right: a.right, say: { "*": a.text }, flip: a.flip, why: { ask: "最关键的理由是？", options: [a.key, ...decoys], right: 0 }, habits: notes, show: "danger", ...extra } }
}
// 换个条件：把他换成庄家或闲家；多几张宝牌；拖到第 14 巡
function reseat(raw, w, dealer, r) {
  if (raw.melds) return null
  const seat = dealer ? (4 - w) % 4 : [1, 2, 3].find((x) => (x + w) % 4 !== 0 && x !== raw.seat) ?? null
  if (!seat) return null
  const river = raw.river.map((x) => x.split(" ").filter(Boolean)), mine = river[0].length, s = openScene(raw), { seen } = counts(s), spare = r.shuffle([...Array(7).keys()].map((i) => 27 + i).filter((k) => seen[k] < 3))
  for (const p of [1, 2, 3]) {
    const need = (seat + p) % 4 < seat ? mine + 1 : mine
    if (river[p].length === need + 1) { const i = river[p].findIndex((t) => !t.includes("r")); if (i < 0) return null; river[p].splice(i, 1) }
    else if (river[p].length === need - 1) { if (!spare.length) return null; river[p].unshift(tileOf(spare.pop())) }
    if (river[p].length !== need) return null
  }
  const next = { ...raw, seat, river: river.map((x) => x.join(" ")) }
  delete next.left
  delete next.passedBy
  return next
}
function richer(raw, w, rules, r) {
  const s = openScene(raw), { seen } = counts(s), was = kindOf(s.dora[0]), tiles = [...s.hand, ...(s.drawn ? [s.drawn] : [])].map(kindOf)
  for (const k of r.shuffle([...Array(34).keys()])) if (k !== was && seen[k] < 4 && tiles.filter((x) => x === doraOf(tileOf(k))).length >= 2) {
    const next = { ...raw, dora: tileOf(k) }
    if (facts(next, w, rules).value >= 7700) return next
  }
  return null
}
function later(raw, r) {
  if (raw.melds) return null
  const s = openScene(raw), { seen } = counts(s), pool = r.shuffle([...Array(34).keys()].flatMap((k) => new Array(4 - seen[k]).fill(tileOf(k)))), river = raw.river.map((x) => x.split(" ").filter(Boolean)), more = 14 - river[0].length - 1
  if (more < 4 || pool.length < more * 4) return null
  for (const x of river) for (let i = 0; i < more; i++) x.push(`${pool.pop()}_`)
  const next = { ...raw, river: river.map((x) => x.join(" ")) }
  for (const key of ["left", "turn", "passedBy"]) delete next[key]
  return next
}
export function make(r, level = 1, rules) {
  // 1 级只有听牌和两向听；2 级一向听；3 级混着来，还要会变
  const want = level === 1 ? r.pick(["wide", "cheap", "late", "rich"]) : level === 2 ? r.pick(["detour", "far", "once"]) : r.pick(["rich", "cheap", "once", "wide"])
  return scan(r, rules, { levels: ["easy", "easy", "easy", "easy"], turn(g, { p: me }) {
    const who = foesOf(g, me)
    if (who.length !== 1 || g.seats[me].riichi || g.windOf(me) === 0 || g.left < 8) return
    const [w] = who, { raw } = see(g, me), { f, item } = build(raw, w, rules, r, { level }), a = table(f)
    if (a.why !== want || f.rate < 2.5 || (f.shanten === 0 && !f.value) || f.shanten > 3) return
    let twist = null
    if (a.why === "rich" && !f.dealer && f.value < 5200) twist = [reseat(raw, w, true, r), "只改一处：他是庄家。"]
    else if ((a.why === "cheap" && f.dealer && f.value >= 2000)) twist = [reseat(raw, w, false, r), "只改一处：他不是庄家。"]
    else if (a.why === "cheap") twist = [richer(raw, w, rules, r), "只改一处：宝牌换了，这副牌变贵了。"]
    else if (a.why === "once") twist = [later(raw, r), "只改一处：已经第 14 巡了。"]
    if (twist?.[0]) {
      const t = build(twist[0], w, rules, r, { level }), b = table(t.f)
      // 答案真的反过来，而且要打的还是同一类危险牌，才值得再问
      if (b.right[0] !== a.right[0] && t.f.rate >= 2.5) item.twist = { ...t.item, more: twist[1], ask: t.item.ask }
    }
    if (level === 3 && !item.twist) return
    return item
  } })
}
