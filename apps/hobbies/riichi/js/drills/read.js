// 看懂对手，五级：找事实、猜方向、看副露、猜听牌区、边打边更新。都来自电脑牌局，所以能翻开真实手牌核对。
import { counts } from "../rules/scene.js"
import { doraOf, isYakuPair, settle } from "../rules/score.js"
import { waits } from "../rules/shape.js"
import { countOf, kindOf, tileOf } from "../rules/tiles.js"
import { sceneOf, short } from "../game/scene.js"
import { bucketOf, trendOf } from "../rules/trend.js"
import { foesOf, scan, see, WHO } from "./deal.js"
import { themedDeck } from "./theme.js"
import { T } from "./common.js"

const SUITS = ["万子", "筒子", "条子"], one = (list) => (list.length === 1 ? list[0] : null)
const bare = (t) => t.slice(0, 2)
// 答案的前提
export const FLIP = { guess: "比例来自电脑的牌局，真人不一定。", melds: "他手里藏着的宝牌，还没算进去。", paint: "按统计的平均数算。如果他在做染手，那一门要涂得更深。" }

function fact(g, me, r) {
  const { raw, s } = see(g, me), foes = [1, 2, 3], out = []
  if (s.river.slice(1).some((x) => x.length < 7)) return
  // 最后连着几张都是从手里打出来的
  const hands = foes.map((w) => { let n = 0; for (const t of [...s.river[w]].reverse()) { if (t.includes("_")) break; n++ } return n }), long = one(foes.filter((_, i) => hands[i] >= 3))
  if (long && foes.every((w, i) => w === long || hands[i] < 2)) out.push({ ask: "谁最近一直在手切？摸切的牌颜色暗一点。", who: long, text: `${WHO[long]}连着 ${hands[long - 1]} 张都是从手里打出来的，手牌还在变。摸切多的人，多半已经定下来了。` })
  for (let k = 0; k < 3; k++) {
    const n = foes.map((w) => s.river[w].filter((t) => { const x = kindOf(bare(t)); return x < 27 && Math.floor(x / 9) === k }).length), none = one(foes.filter((_, i) => !n[i]))
    if (none && n.filter((x) => x > 0).length === 2) out.push({ ask: `谁到现在一张${SUITS[k]}都没打过？`, who: none, text: `${WHO[none]}的牌河里一张${SUITS[k]}都没有。他可能在留${SUITS[k]}，打的时候多看一眼。` })
  }
  const first = foes.map((w) => { const i = s.river[w].findIndex((t) => { const x = kindOf(bare(t)); return x < 27 && x % 9 > 2 && x % 9 < 6 }); return i < 0 ? 99 : i + 1 }), early = Math.min(...first), who = one(foes.filter((_, i) => first[i] === early))
  if (who && early < 5 && foes.every((w, i) => w === who || first[i] > early + 2)) out.push({ ask: "谁最早打出 4、5、6 这种中张？", who, text: `${WHO[who]}第 ${early} 巡就打了中张。中张好用，早早不要，多半是手里已经有更好的牌，或者在做特别的役。` })
  if (!out.length) return
  const x = r.pick(out)
  return { form: "choice", kind: "正解", scene: raw, ask: x.ask, options: foes.map((w) => WHO[w]), right: x.who - 1, tag: "没看牌河", say: { "*": x.text } }
}
// 猜方向：四种手按可能性排，比例来自本站电脑自己打的牌局
function guess(g, me, r, odds) {
  const { raw, s } = see(g, me), out = []
  for (const w of [1, 2, 3]) {
    const p = (me + w) % 4, seat = g.seats[p], key = bucketOf(s.river[w].map(bare), (s.melds?.[w] ?? []))
    if (!odds?.[key] || key === "plain" || s.river[w].length < 7) continue
    out.push({ form: "guess", kind: "参考", scene: raw, who: w, bucket: key, truth: trendOf(seat.hand, seat.melds), hand: short(seat.hand), ask: `${WHO[w]}在做什么牌？从最可能的开始点。`, flip: FLIP.guess })
  }
  return out.length ? r.pick(out) : null
}
// 看副露：至少几番、宝牌还剩几张没见
export function openValue(melds, seat, wind, dora) {
  const tiles = melds.flatMap((m) => m.tiles), kinds = tiles.map(kindOf), known = melds.filter((m) => m.type !== "chi" && isYakuPair(kindOf(m.tiles[0]), seat, wind)).map((m) => { const k = kindOf(m.tiles[0]); return [k, k === 27 + seat && k === 27 + wind ? 2 : 1] })
  const doras = dora.map(doraOf), n = tiles.reduce((a, t) => a + (t[0] === "0" ? 1 : 0) + doras.filter((k) => k === kindOf(t)).length, 0), suits = new Set(kinds.filter((k) => k < 27).map((k) => Math.floor(k / 9)))
  return { known, dora: n, least: Math.max(1, known.reduce((a, [, x]) => a + x, 0)) + n, flush: suits.size === 1, trips: melds.every((m) => m.type !== "chi") }
}
function melds(g, me, r) {
  const { raw, s } = see(g, me), { seen } = counts(s), out = []
  for (const w of [1, 2, 3]) {
    const list = s.melds?.[w] ?? []
    if (list.length < 2 || s.river[w].length < 5) continue
    const v = openValue(list, (s.seat + w) % 4, s.wind, s.dora), dk = doraOf(s.dora[0]), left = 4 - seen[dk], dealer = (s.seat + w) % 4 === 0
    const most = v.least + (v.flush ? 2 : 0) + (v.trips ? 2 : 0) + Math.min(left, 3), pay = (han) => settle({ han, fu: 30, dealer }, {}).ron
    const why = `${v.known.length ? `${v.known.map(([k]) => T(k)).join("")}是役牌` : "没有现成的役，至少要凑一个 1 番的"}${v.dora ? `，露出 ${v.dora} 张宝牌` : ""}`, high = [v.flush && "染手", v.trips && "对对和", left && `没见的 ${left} 张宝牌`].filter(Boolean).join("、")
    out.push({ kind: "参考", ask: `${WHO[w]}鸣了 ${list.length} 组。最便宜，他有几番？`, options: ["1 番", "2 番", "3 番", "4 番以上"], right: Math.min(4, v.least) - 1, say: { "*": `${why}，最便宜 ${v.least} 番，${pay(v.least)} 点。${high ? `往贵里想，还有${high}，能到 ${pay(Math.min(8, most))} 点。` : ""}` }, flip: FLIP.melds })
    out.push({ kind: "正解", ask: `宝牌是${T(dk)}。从你这里看，还有几张没见？`, options: ["一张都没有", "1 张", "2 张", "3 张", "4 张"], right: left, say: { "*": `看见了 ${4 - left} 张，还有 ${left} 张没见。${left > 1 ? `${WHO[w]}手里可能有。` : `${WHO[w]}变贵的机会不大。`}` } })
  }
  return out.length ? { form: "choice", scene: raw, tag: "没看副露", ...r.pick(out) } : null
}
const reveal = (g, p) => { const s = g.seats[p], w = waits(countOf(s.hand), s.melds.length); return { hand: short(s.hand), open: s.melds.length, answer: short(w.map(tileOf)) } }
function shade(g, me, r) {
  const foes = foesOf(g, me)
  if (foes.length !== 1 || g.seats[me].riichi) return
  const [w] = foes, { raw, s } = see(g, me)
  if (s.river[w].length < 6) return
  const { hand: _h, drawn: _d, ...scene } = raw
  return { form: "paint", kind: "参考", who: w, scene: { ...scene, hand: raw.hand }, ask: `${WHO[w]}立直。把他可能听的牌涂出来，越深越危险。`, flip: FLIP.paint, ...reveal(g, (me + w) % 4) }
}
export function make(r, level = 1, rules, extra = {}) {
  if (level < 5) return scan(r, rules, { ...(level === 2 ? { deal: themedDeck, levels: ["sharp", "normal", "sharp", "normal"] } : {}), turn(g, { p: me }) {
    if (g.seats[me].riichi) return
    const x = level === 1 ? fact(g, me, r) : level === 2 ? guess(g, me, r, extra.odds) : level === 3 ? melds(g, me, r) : shade(g, me, r)
    return x && { ...x, level }
  } })
  // 边打边更新：同一局里，从立直开始连着看四巡
  const shots = {}
  const last = scan(r, rules, { turn(g, { p: me }) {
    const foes = foesOf(g, me)
    if (foes.length !== 1 || g.seats[me].riichi) return
    const [w] = foes, key = `${me}${w}`, list = (shots[key] ??= [])
    if (g.seats[(me + w) % 4].river.length < 5 && !list.length) return
    list.push(sceneOf(g, me))
    return list.length === 4 ? { form: "paint", kind: "参考", level, who: w, scenes: list.slice(), scene: list[0], ask: `${WHO[w]}立直。先涂一遍，每过一巡再改一改。`, flip: FLIP.paint, ...reveal(g, (me + w) % 4) } : null
  } })
  return last
}
