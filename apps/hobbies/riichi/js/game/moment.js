// 把打过的一手变回一道题：当时看不到的牌先盖住，重新选一次。也能从那一手换一张牌，接着打几巡。
import { build, facts, table } from "../drills/push.js"
import { goalAsk } from "../drills/place.js"
import { paths } from "../rules/paths.js"
import { rng } from "../rules/random.js"
import { bestOf, rowsOf } from "../rules/rows.js"
import { counts, dangerAll, openScene, riichiOf } from "../rules/scene.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { decode, roundName } from "./engine.js"
import { sceneOf, turnOf } from "./scene.js"
import { openAt, walk } from "./study.js"
import { far } from "./what-if.js"

const T = (t) => `<${typeof t === "number" ? tileOf(t) : t}>`, STEP = ["听牌", "一向听", "两向听", "三向听", "四向听", "五向听", "六向听"]
// 当时我做了什么：那一步没有我的记录，就是放过了
export const actionAt = (r, at, me, call = false) => {
  for (let i = at; i < r.actions.length; i++) { const a = decode(r.actions[i]); if (a.p === me && (!call || "cpmw".includes(r.actions[i][1]))) return a; if (!"w".includes(r.actions[i][1])) break }
  return { p: me, type: "pass" }
}
export const wordsOf = (a) => ({ discard: `打了${T(a.t)}${a.riichi ? "，立直" : ""}`, pon: "碰了", chi: "吃了", kan: "杠了", ankan: "暗杠了", add: "加杠了", ron: "荣和了", tsumo: "自摸了", nine: "宣布了九种九牌", pass: "放过了" })[a.type]

// 该不该鸣：理由，和什么时候会反过来
const WORDS = {
  none: ["鸣了以后手里没有役，要另外凑一个才和得了。", "如果手里有一对役牌，还能指望碰出来，就可以考虑。"],
  same: ["鸣了也没有更近，手牌却少了三张。", "如果鸣完就能确定一个大役，才值得。"],
  thin: ["有人立直，鸣完还没听牌，能躲的牌却少了。", "如果鸣完马上听牌，又够贵，就可以。"],
  fast: ["鸣了是*，也有役，快了一步。", "如果不鸣也快听牌了，留着立直更值钱。"],
}
// 自己能选的每一手：打牌和鸣牌。立直以后只能摸什么打什么，不算
export function choicesOf(r, rules, me) {
  const out = []
  walk(r, rules, me, (g, at, o, a) => {
    if (at < (r.from ?? 0) || g.seats[me].riichi) return
    if (o.kind === "turn" ? a.type === "discard" : o.pon.length || o.chi.length) out.push({ at, turn: turnOf(g, me), call: o.kind === "claim", a })
  })
  return out
}
// x 是 { r: 第几局, at: 第几个决定, call: 是不是要不要鸣, type: 为什么挑它 }
export function itemAt(game, { r: i, at, call, type }, rules) {
  const r = game.rounds[i], { me } = game, g = openAt(r, rules, at, call), o = g.wants.find((x) => x.p === me), raw = sceneOf(g, me, { just: o?.kind === "claim" }), s = openScene(raw), foes = riichiOf(s), was = actionAt(r, at, me, call)
  const base = { scene: raw, was, foes, rules, name: `${roundName(r.setup)}第 ${s.turn} 巡` }
  if (type === "goal") {
    const ask = goalAsk({ scores: s.scores, honba: s.honba ?? 0, sticks: s.sticks ?? 0, seat: s.seat }, me)
    if (ask) return { ...base, form: "choice", kind: "正解", ask: ask.ask, options: ask.options, right: ask.right, say: { "*": ask.text }, tag: "没算点差" }
  }
  if (o?.kind === "claim") {
    const [kind, use] = was.use ? [was.type, was.use] : o.pon.length ? ["pon", o.pon[0]] : ["chi", o.chi[0]], take = { type: kind, t: o.t, use, from: (o.from - me + 4) % 4 }, { stay, call } = paths(s, take, rules, counts(s))
    const why = !call.yaku ? "none" : call.shanten >= stay.shanten ? "same" : foes.length && call.shanten ? "thin" : "fast", yes = why === "fast"
    return { ...base, form: "call", kind: "参考", take, ask: `要不要${kind === "pon" ? "碰" : "吃"}${T(o.t)}？`, right: yes ? 0 : 1, tag: yes ? "太早弃和" : "鸣完守不住", say: { "*": WORDS[why][0].replace("*", STEP[call.shanten]) }, flip: WORDS[why][1] }
  }
  if (foes.length === 1 && s.seat !== 0 && type !== "genbutsu" && type !== "guard") {
    const { f, item } = build(raw, foes[0], rules, rng(at + 1))
    return { ...base, ...item, k: "push", ask: f.rate < 1 ? item.ask.replace("得打", "可以打") : item.ask }
  }
  if (foes.length) return { ...base, form: "safest", kind: "正解", who: foes, ask: type === "guard" ? "从这里开始守。先打哪张最安全？" : type ? "这里该退。打哪张最安全？" : "如果要退，打哪张最安全？", k: "find" }
  return { ...base, form: "discard", kind: "正解", ask: "再选一次，打哪张？", k: "cut" }
}
// 拿来比的另一种打法：重新选的那张；和当时一样的话，就用内核认为更好的那张
export function otherAt(game, { r: i, at, call }, rules, item, picks) {
  const { was, foes } = item, g = openAt(game.rounds[i], rules, at, call), { me } = game, seat = g.seats[me], o = g.wants.find((x) => x.p === me)
  if (o?.kind === "claim") return was.type === "pass" ? { type: item.take.type, use: item.take.use } : { type: "pass" }
  if (was.type !== "discard") return null
  const s = openScene(item.scene), rows = rowsOf(s, rules), all = foes.length ? dangerAll(s, foes) : null, own = [...new Set([...seat.hand, seat.drawn].filter(Boolean).map(kindOf))]
  const calm = () => own.slice().sort((a, b) => all[a].rate - all[b].rate || rows.find((x) => x.discard === a).shanten - rows.find((x) => x.discard === b).shanten)[0]
  let k = typeof picks === "string" ? kindOf(picks) : null
  if (k === null && item.form === "choice" && foes.length === 1) k = table(facts(item.scene, foes[0], rules)).right.includes(0) ? bestOf(rows)[0].discard : calm()
  if (k === null || k === kindOf(was.t)) k = foes.length && !(item.form === "discard") ? calm() : bestOf(rows)[0].discard
  if (k === kindOf(was.t)) return null
  const t = seat.drawn && kindOf(seat.drawn) === k ? seat.drawn : seat.hand.filter((x) => kindOf(x) === k).sort((a, b) => (a[0] === "0") - (b[0] === "0"))[0]
  return o.discard.includes(t) ? { type: "discard", t, drawn: t === seat.drawn } : null
}
// 从第 at 个决定往后走 n 巡，看自己摸了什么、走到哪里。r 是一局的记录：当时的，或者换一张以后接着打的
export function ahead(r, { at, call }, rules, me, n = 5) {
  const drew = []
  let g = null, first = null
  const end = walk(r, rules, me, (x, j) => {
    if (g || x.wants[0].kind !== "turn" || j < at || (!call && j === at)) return
    const { drawn, river } = x.seats[me]
    if (drawn) drew.push(drawn)
    first ??= river.length
    if (river.length >= first + n - 1) g = x.clone()
  })
  g ??= end
  return { g, drew, shanten: g.over ? null : Math.max(0, far(g, me)), over: g.over }
}
// 一局的结果，从自己这边看，写成一句话
export function endOf(over, me) {
  const who = (p) => ["你", "下家", "对家", "上家"][(p - me + 4) % 4], d = over.scores[me] - over.before[me], pts = d ? `，${d > 0 ? "+" : ""}${d}` : ""
  if (over.type === "draw") return `${over.abort ? over.reason : "流局"}${pts}`
  const w = over.wins.find((x) => x.p === me) ?? over.wins[0]
  return `${w.p === me ? (w.from === null ? "你自摸" : "你荣和") : w.from === me ? `你点炮，${who(w.p)}和了` : w.from === null ? `${who(w.p)}自摸` : `${who(w.p)}和了${who(w.from)}`}${pts}`
}
