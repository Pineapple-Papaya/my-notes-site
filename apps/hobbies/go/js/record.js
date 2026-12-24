// 一盘棋的记录：怎么开局、怎么重放、怎么算输赢。只算不画。
// 记录里的 moves 是一手接一手的下标，-1 是停一手；add 是开局就摆好的黑子和白子；first 是谁先下。
// bot 是 none 的，是和真人下完带回来的棋谱：me 是 0 表示还不知道自己是哪一方；
// how 是 time 表示超时，是 win 表示只写了谁赢；moku 表示原来按目数算胜负；look 是复盘的结果
import { BLACK, SIDE, WHITE, newGame, pass, play, score, toIndex, toName } from "./rules.js"

export const KOMI = 7, HALF = 40.5 // 贴 7 目，折合 3.5 子；9 路一共 81 个点，一半是 40.5
export const SIZES = [9, 13, 19] // 和电脑只下 9 路，13 路和 19 路是带回来复盘的真人棋
const SPOTS = ["G7", "C3", "G3", "C7", "E5"].map((n) => toIndex(n, 9))
export const TIER = { easy: "入门", basic: "初级", strong: "进阶", none: "" }
export const versus = (g) => (g.bot !== "none" ? `和${TIER[g.bot]}电脑` : (g.names ?? (g.me ? [BLACK, WHITE].map((c) => (c === g.me ? "我" : "对手")) : ["黑棋", "白棋"])).join(" 对 "))
export const mine = (g) => g.bot !== "none" || !!g.me // 自己下的棋，不是拿来看的别人的棋谱

// 让子棋：黑棋先摆好几颗，白棋先下，不贴子
export const fresh = ({ id, day, bot, me, handicap = 0, coach, test }) => ({
  id, day, size: 9, bot, me, handicap, komi: handicap ? 0 : KOMI, ...(coach ? { coach: true } : {}), ...(test ? { test: true } : {}), moves: [],
  ...(handicap ? { add: [SPOTS.slice(0, handicap), []], first: WHITE } : {}),
})
export const start = (rec) => {
  const { size = 9 } = rec, [black, white] = (rec.add ?? [[], []]).map((l) => l.map((i) => toName(i, size)))
  return newGame({ size, black, white, turn: rec.first === WHITE ? "white" : "black" })
}
// 从头重放，返回每一手之后的局面。遇到下不了的一手就停在前一手
export function replay(rec, moves = rec.moves) {
  const line = [start(rec)]
  for (const m of moves) {
    const g = line.at(-1), r = m < 0 ? { ok: true, game: pass(g) } : play(g, m)
    if (!r.ok) break
    line.push(r.game)
  }
  return line
}
// 数子：黑棋的总数、贴完子以后比一半多几子。lead 大于 0 是黑胜，小于 0 是白胜
export function tallyUp(game, dead, komi) {
  const s = score(game, dead)
  return { ...s, lead: s.black - game.size ** 2 / 2 - komi / 2 }
}
// 自己这一方赢了没有
export const won = ({ resign, lead, me }) => (resign ? resign !== me : (lead ?? 0) * (me === BLACK ? 1 : -1) > 0)
// 结果怎么说。side 为真时从自己这边说
export function outcome(rec, side = false) {
  const { resign, lead, how, moku } = rec
  if (!resign && lead === undefined) return rec.bot === "none" ? "没写胜负" : "没下完"
  const winner = resign ? 3 - resign : lead > 0 ? BLACK : lead < 0 ? WHITE : 0, by = moku ? `${Math.abs(lead) * 2} 目` : `${Math.abs(lead)} 子`
  if (!winner) return "平局"
  if (side && rec.me) {
    const own = winner === rec.me
    return !resign ? `${own ? "赢" : "输"} ${by}` : how === "win" ? (own ? "赢" : "输") : `${own ? "对方" : ""}${how === "time" ? "超时" : "认输"}`
  }
  const name = SIDE[winner]
  return !resign ? `${name}胜 ${by}` : how === "win" ? `${name}胜` : how === "time" ? `${name}胜，${SIDE[resign]}棋超时` : `${name}中盘胜`
}
// 陪练：猜过几次、猜中几次、只差一路几次。guess[k] 是下第 k 手之前猜的应手
export function guessed(rec) {
  const { size = 9 } = rec
  let asked = 0, hit = 0, near = 0
  ;(rec.guess ?? []).forEach((g, k) => {
    const m = rec.moves[k + 1]
    if (!Number.isInteger(g) || m === undefined) return
    asked++
    if (g === m) hit++
    else if (g >= 0 && m >= 0 && Math.max(Math.abs((g % size) - (m % size)), Math.abs(Math.floor(g / size) - Math.floor(m / size))) === 1) near++
  })
  return { asked, hit, near }
}
export function guessText(rec) {
  const { asked, hit, near } = guessed(rec)
  return asked ? `猜了 ${asked} 手，猜中 ${hit} 手${near ? `，差一路 ${near} 手` : ""}` : ""
}
