// 点差：这一局和多少、输多少，对最后的名次有多大用。进阶档用它决定要快还是要大、怕不怕点炮。
// 每打一局，两家的差距大约晃动 8700 分。这个数是本站电脑打 1800 场东风战数出来的（tools/sway.mjs）。
export const SWAY = 8700
// 正态分布里小于 x 的那一部分
export const below = (x) => {
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp((-x * x) / 2)
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))))
  return x > 0 ? 1 - p : p
}
const sum = (f) => f(1) + f(2) + f(3)
export const lastOf = (length) => (length === "east" ? 3 : 7)
// 一个名次相当于多少点：刚开局时和一副 8000 点能往前挪几名，拿它当尺子
export const perRank = (length) => 8000 / (3 * (0.5 - below((-8000 * 4) / 3 / (SWAY * Math.sqrt(lastOf(length))))))

// v 是 view.js 给的那一份；scores[0] 是自己，后面依次是下家、对家、上家
export function stakes(v, rules, length = "east") {
  const last = lastOf(length), left = Math.max(0, last - v.wind * 4 - v.kyoku), dealer = (4 - v.seat) % 4, pot = v.sticks * 1000 + v.honba * 300
  const early = (pos) => (v.order + pos) % 4 < v.order // 同分时，离起家近的在前
  // 还剩 n 局时，预计有几个人排在自己前面
  const ahead = (s, n) => sum((pos) => { const d = s[pos] - s[0]; return n ? below(d / (SWAY * Math.sqrt(n))) : d > 0 || (d === 0 && early(pos)) ? 1 : 0 })
  // winner 和了以后还剩几局：庄家和牌会连庄，最后没人到 30000 点会延长
  const after = (s, winner) => {
    if (left) return left + (winner === dealer ? 1 : 0)
    const top = Math.max(...s)
    if (winner === dealer && !(s[dealer] === top && top >= rules.goal && rules.lastDealerStops)) return 1
    return rules.extra && top < rules.goal ? 1 : 0
  }
  const move = (d) => v.scores.map((s, i) => s + d(i)), now = ahead(v.scores, left + 1)
  // 和了 x 点能往前挪几名：四成自摸，六成荣和，荣谁都一样可能
  const part = (x, pos) => (dealer === 0 ? x / 3 : pos === dealer ? x / 2 : x / 4)
  const won = (x) => {
    const all = move((i) => (i ? -part(x, i) : x + pot))
    return now - 0.4 * ahead(all, after(all, 0)) - 0.2 * sum((pos) => { const s = move((i) => (i === 0 ? x + pot : i === pos ? -x : 0)); return ahead(s, after(s, 0)) })
  }
  const lost = (x) => sum((pos) => { const s = move((i) => (i === 0 ? -x : i === pos ? x : 0)); return ahead(s, after(s, pos)) }) / 3 - now
  // 平时：刚开局、大家一样多，和 x 点能挪几名
  const usual = (x) => { const far = (d) => below(-d / (SWAY * Math.sqrt(last))); return 1.5 - 1.2 * far((x * 4) / 3) - 0.6 * far(2 * x) - 1.2 * far(x) }
  const unit = perRank(length), memo = new Map()
  return {
    left,
    // 这一局的 x 点，相当于平时的多少点。刚开局时就等于 x
    gain(x) { if (!memo.has(x)) memo.set(x, x && Math.max(x * 0.06, (x * won(x)) / usual(x))); return memo.get(x) },
    // 点炮有多可怕，平时是 1
    fear: Math.max(0.4, Math.min(2.2, (lost(6500) * unit) / 6500)),
  }
}
