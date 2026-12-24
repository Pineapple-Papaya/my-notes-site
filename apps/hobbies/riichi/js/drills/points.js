// 算点：牌是电脑牌局里真的和出来的。1 级给番和符查点数；2 级加上自摸；3 级自己数番。
import { settle, payText } from "../rules/score.js"
import { sortTiles } from "../rules/tiles.js"
import { short } from "../game/scene.js"
import { roundName } from "../game/engine.js"
import { WINDS } from "./common.js"
import { scan } from "./deal.js"

export function make(r, level = 1, rules) {
  return scan(r, rules, { over(g) {
    if (g.over.type !== "win") return
    const w = r.pick(g.over.wins), { r: res } = w, tsumo = w.from === null, dealer = w.p === g.dealer
    if (res.times || (level === 1 && tsumo) || res.han > 9 || (level === 3 && res.bonus.some((b) => b.name === "里宝牌"))) return
    const at = (han, fu, d = dealer) => payText(settle({ han, fu, dealer: d, tsumo }, rules)), right = at(res.han, res.fu)
    const yaku = [...res.yaku.map((y) => `${y.name}${y.han > 1 ? ` ${y.han} 番` : ""}`), ...res.bonus.map((b) => `${b.name} ${b.han}`)].join("、")
    const hand = sortTiles(w.tiles.slice(0, w.tiles.length)), i = hand.indexOf(w.t)
    if (i >= 0) hand.splice(i, 1)
    const scene = { round: roundName(g.setup), seat: g.windOf(w.p), wind: g.setup.wind, dora: short(g.dora), hand: short(hand), drawn: w.t, note: tsumo ? "自摸" : "荣和", ...(w.melds.length ? { melds: [w.melds.map((m) => ({ type: m.type, tiles: m.tiles, from: m.from })), [], [], []] } : {}) }
    const who = `${dealer ? "庄家" : "闲家"}${tsumo ? "自摸" : "荣和"}`, big = res.level ? `，到了${res.level}` : ""
    if (level < 3) {
      const near = [at(res.han + 1, res.fu), at(Math.max(1, res.han - 1), res.fu === 25 ? 25 : res.fu), at(res.han, res.fu === 30 ? 40 : 30), at(res.han, res.fu, !dealer), at(res.han + 2, res.fu)].filter((x, j, a) => x !== right && a.indexOf(x) === j && x.includes("全员") === right.includes("全员"))
      if (near.length < 2) return
      const list = [right, ...near.slice(0, 2)].sort((a, b) => parseInt(a) - parseInt(b))
      return { form: "choice", kind: "正解", level, scene, more: yaku, ask: `${who}，${res.han} 番 ${res.fu} 符。多少点？`, options: list, right: list.indexOf(right), tag: "点数算错", say: { "*": `${res.han} 番 ${res.fu} 符，${who}是 ${right} 点${big}。` }, want: { han: res.han, fu: res.fu, pay: right } }
    }
    const list = [...new Set([res.han, res.han + 1, Math.max(1, res.han - 1), res.han + 2])].slice(0, 3).sort((a, b) => a - b)
    return { form: "choice", kind: "正解", level, scene: { ...scene, note: `${WINDS[g.setup.wind]}场，${who}${w.riichi ? "，已经立直" : ""}` }, ask: "这副牌一共几番？宝牌也算进去。", options: list.map((n) => `${n} 番`), right: list.indexOf(res.han), tag: "点数算错", say: { "*": `${yaku}，一共 ${res.han} 番；${res.fu} 符，${right} 点。` }, want: { han: res.han, fu: res.fu, pay: right } }
  } })
}
