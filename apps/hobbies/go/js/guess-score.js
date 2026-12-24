// 替对手想的四种题怎么打分。只算不画，方便测试。每题最多 3 分。没想对时还说清是哪一步开始错的、属于哪种盲点：
//   threat 看漏威胁   self 只想自己   weak 对手的应法想得太弱   deep 往后算时出错
import { toName } from "./rules.js"

export const MEANINGS = ["吃子", "切断", "围空", "逃跑", "做眼", "补强"]
export const BLINDS = { threat: "看漏了威胁", self: "只想着自己", weak: "把对手想弱了", deep: "往后算漏了" }
export const apart = (a, b, size) => Math.max(Math.abs((a % size) - (b % size)), Math.abs(Math.floor(a / size) - Math.floor(b / size)))

// 候选点：猜中最好的 3 分，别的合理的点 2 分，只差一路 1 分
export function scorePicks(picks, points, size) {
  const each = picks.map((p) => points.find((x) => x.at === p)?.gain ?? (points.some((x) => apart(x.at, p, size) === 1) ? 1 : 0))
  return { each, got: Math.max(0, ...each) }
}
// 猜意图：全对 3 分，漏了几个但没选错 2 分，对错都有 1 分
export function scoreMeaning(picks, answers) {
  const good = picks.filter((p) => answers.includes(p)).length, bad = picks.length - good
  return !good ? 0 : bad ? 1 : good === answers.length ? 3 : 2
}
// 想三手：我下、他应、我再下。答案表 three 是出题时算好的：{ 第一手: { 对方不能不理的应法: [做得成的第三手] } }
// 返回得分、从第几手开始错、属于哪种盲点，还有该演示的手顺
export function scoreTriple(q, moves) {
  const [a, b, c] = moves.map((i) => toName(i, q.size ?? 9)), hard = q.three[a]
  if (!hard) {
    const line = (q.tree.no?.[a] ?? q.tree.else ?? "").split(" ").filter(Boolean), seen = line[0] === b
    return { got: 0, step: 1, miss: seen ? "deep" : "weak", line: [a, ...line], why: seen ? "after" : "first" }
  }
  if (!hard[b]) { const [r, back] = Object.entries(hard)[0]; return { got: 1, step: 2, miss: "weak", line: [a, r, back[0]], why: "reply" } }
  if (!hard[b].includes(c)) return { got: 2, step: 3, miss: "deep", line: [a, b, hard[b][0]], why: "third" }
  return { got: 3, step: 0, line: [] }
}
// 直接看答案时演示的三手：第一手、对方最顽强的应法、做得成的第三手
export function bestTriple(q) {
  const [a, hard] = Object.entries(q.three)[0], [b, third] = Object.entries(hard)[0]
  return [a, b, third[0]]
}
// 心里下棋：答错时看看这个数是不是走到一半时的气数，是的话就知道漏了哪一手
export function scoreBlind(said, air) {
  const right = air.at(-1)
  if (said === right) return { got: 3, step: 0 }
  const stop = air.lastIndexOf(said)
  return { got: Math.abs(said - right) === 1 ? 1 : 0, step: stop >= 0 ? stop + 1 : air.length - 1, at: stop, miss: "deep" }
}
