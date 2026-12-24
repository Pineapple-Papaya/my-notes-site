// 让 @kobalab/majiang-ai 坐到我们的牌桌上：把 view.js 给的那一份拼成它要的样子，再把它的回答翻译回来。
// 它只收到这一份，所以和另外两档一样，看不见别人的手牌和牌山。
import { rawShanten } from "../rules/shape.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { Majiang, Player, SuanPai } from "../vendor/majiang.js"

const FROM = ["", "+", "=", "-"] // 牌从哪家来：1 下家、2 对家、3 上家
const SUITS = "mpsz", { Shoupai, Util } = Majiang
export const to = (t) => t[1] + t[0], back = (p) => p[1] + p[0]

// ---------- 换上本站算向听的内核 ----------
// 结果一样，快三倍。它自己的那份留着，算「带着役的向听」时还要用
const c = new Array(34).fill(0), NAMES = c.map((_, k) => to(tileOf(k))), ownWaits = Util.tingpai
function load({ _bingpai: b }) {
  for (let s = 0; s < 4; s++) for (let i = 0; i < (s === 3 ? 7 : 9); i++) c[s * 9 + i] = b[SUITS[s]][i + 1]
  return c
}
Util.xiangting = (s) => {
  const n = rawShanten(load(s), s._fulou.length)
  return n === -1 && s._zimo?.length > 2 ? 0 : n // 刚吃碰完，还要先打一张
}
Util.tingpai = (s, by) => {
  if (by) return ownWaits(s, by)
  if (s._zimo) return null
  load(s)
  const now = rawShanten(c, s._fulou.length), out = []
  for (let k = 0; k < 34; k++) {
    if (c[k] > 3) continue
    c[k]++
    if (rawShanten(c, s._fulou.length) < now) out.push(NAMES[k])
    c[k]--
  }
  return out
}

// ---------- 我们的牌局 → 它的牌局 ----------
const ruleFor = (r) => {
  const red = r.red ? 1 : 0
  return Majiang.rule({ 赤牌: { m: red, p: red, s: red }, クイタンあり: r.openTanyao, "喰い替え許可レベル": r.swapCall ? 2 : 0, "連風牌は2符": r.doubleWindFu === 2, ダブル役満あり: r.doubleYakuman, 数え役満あり: r.counted, 切り上げ満貫あり: r.roundUp, トビ終了あり: r.bust })
}
// 一组副露的写法，例如 m34-0：吃上家的 4，手里拿出 3 和赤 5
export function meldText({ type, tiles, from }) {
  const s = tiles[0][1], n = tiles.map((t) => t[0]), d = FROM[from]
  return Shoupai.valid_mianzi(s + (type === "ankan" ? n.join("") : type === "add" ? n[1] + n[2] + n[0] + d + n[3] : n.slice(1).join("") + n[0] + d))
}
const handText = (tiles) => [...SUITS].map((s) => { const n = tiles.filter((t) => t[1] === s); return n.length ? s + n.map((t) => t[0]).join("") : "" }).join("")

export function sit(v, rules) {
  const p = new Player(), rule = ruleFor(rules), me = v.seat, at = (pos) => (me + pos) % 4, melds = v.melds.map((list) => list.map(meldText)), tail = (pos) => melds[pos].map((m) => `,${m}`).join("")
  const called = v.want.kind === "turn" && !v.drawn
  Object.assign(p, { _id: 0, _rule: rule, _menfeng: me, _neng_rong: true, _diyizimo: v.quiet && !v.river[0].length, _n_gang: v.melds.flat().filter((m) => m.type !== "chi" && m.type !== "pon").length, _defen_cache: {}, _eval_cache: {} })
  Object.assign(p._model, { zhuangfeng: v.wind, jushu: v.kyoku, qijia: 0, changbang: v.honba, lizhibang: v.sticks, defen: v.scores.slice(), player_id: [0, 1, 2, 3], lunban: at(v.now), shan: { paishu: v.left, baopai: v.dora.map(to) }, shoupai: [], he: [] })
  for (let pos = 0; pos < 4; pos++) {
    const hand = pos ? "_".repeat(13 - 3 * melds[pos].length) : handText(v.hand) + (v.drawn ? to(v.drawn) : "")
    p._model.shoupai[at(pos)] = Shoupai.fromString(hand + (v.riichi[pos] ? "*" : "") + tail(pos) + (!pos && called ? "," : ""))
    p._model.he[at(pos)] = new Majiang.He()
  }
  // 还剩几张：每张看得见的牌各减一次。哪些牌对谁安全：他自己打过的，和立直以后别人打过的
  const s = (p._suanpai = new SuanPai(rule.赤牌))
  Object.assign(s, { _zhuangfeng: v.wind, _menfeng: me, _baopai: v.dora.map(to), _n_zimo: v.left })
  for (const t of [...v.dora, ...v.hand, ...(v.drawn ? [v.drawn] : []), ...v.melds.flat().flatMap((m) => m.tiles), ...v.river.flat().filter((x) => !x.gone).map((x) => x.t)]) s.decrease(to(t))
  for (let pos = 0; pos < 4; pos++) {
    for (const t of [...v.river[pos].map((x) => x.t), ...(pos ? v.passed[pos] : [])]) s._dapai[at(pos)][NAMES[kindOf(t)]] = true
    if (pos && v.riichi[pos]) s._lizhi[at(pos)] = true
  }
  return p
}

// ---------- 它的回答 → 我们的动作 ----------
const same = (a, b) => a.length === b.length && [...a].sort().join() === [...b].sort().join()
function readCall(m, o) {
  const use = m.slice(1).replace(/\d[+=-]/, "").match(/\d/g).map((n) => n + m[0])
  if (use.length === 3) return o.kan ? { type: "kan" } : null
  for (const type of ["pon", "chi"]) { const hit = o[type].find((u) => same(u, use)); if (hit) return { type, use: hit } }
  return null
}
function readKan(m, o) {
  const k = kindOf(back(m)), type = /^\w\d{4}$/.test(m) ? "ankan" : "add"
  return o[type].includes(k) ? { type, t: tileOf(k) } : null
}
// ways 传一个空数组进来，就把它比过的每一条路也写进去：{ act 没有就是不鸣、不杠, s 几向听, ev 指望 }
const note = (ways, info, read, o) => ways && info.forEach((x) => { const act = x.m ? read(x.m, o) : null; if (act || !x.m) ways.push({ act, s: x.n_xiangting, ev: x.ev ?? null }) })
export function askCall(p, v, ways) {
  const info = ways && []
  p._model.lunban = (v.seat + v.want.from) % 4
  const m = p.select_fulou({ l: p._model.lunban, p: to(v.want.t) }, info)
  note(ways, info, readCall, v.want)
  return m ? readCall(m, v.want) : null
}
export function askKan(p, v, ways) {
  const info = ways && [], m = v.drawn && (v.want.ankan.length || v.want.add.length) ? p.select_gang(info) : null
  note(ways, info, readKan, v.want)
  return m ? readKan(m, v.want) : null
}
export function readDiscard(text, v) {
  const t = back(text)
  // 手里是赤五、摸到普通五时，它会说成手切普通五，其实只有摸到的那一张
  return { type: "discard", t, drawn: t === v.drawn && (text.includes("_") || !v.hand.includes(t)), riichi: text.endsWith("*") && v.want.riichi.includes(kindOf(t)) }
}
export { Util }
