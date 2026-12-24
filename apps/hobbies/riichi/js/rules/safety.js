// 对立直者来说，每张牌有多安全。
import { kindOf } from "./tiles.js"

// 2019 年天凤凤凰卓约 130 万次立直：立直宣言后，这张牌在对方听牌里的比例（%）。来源见 data/sources.json
export const DANGER = {
  "无筋456": 11.56, "无筋37": 8.42, "无筋28": 7.72, "半筋456": 7.1, "无筋19": 6.65, "筋37": 4.62,
  "字牌0": 4.29, "筋28": 3.5, "中筋456": 2.81, "字牌1": 2.11, "筋19": 2.02, "字牌2": 0.28, "字牌3": 0.01,
}
export const TIE = 1 // 差距小于 1 个百分点的两张牌，不判先后

const band = (n) => (n >= 4 && n <= 6 ? "456" : n === 3 || n === 7 ? "37" : n === 2 || n === 8 ? "28" : "19")

// river：立直者打过的牌；passed：立直后别家打过、没有被和的牌；board：桌面上看得见的张数（牌河、副露、指示牌）；own：自己手里的张数
export function classify({ river, passed = [], board, own = [] }) {
  const safe = new Set([...river, ...passed].map((t) => (typeof t === "string" ? kindOf(t) : t)))
  const all = board.map((n, k) => Math.min(4, n + (own[k] ?? 0)))
  return board.map((_, k) => {
    if (safe.has(k)) return { kind: k, group: "现物", rate: 0, tier: 0, ways: [] }
    if (k >= 27) {
      const seen = Math.min(3, board[k])
      return { kind: k, group: "字牌", seen, rate: DANGER[`字牌${seen}`], ways: [], left: 4 - all[k] }
    }
    // 会用到这张牌的两面：手里拿着 a、b，听 k 和 other
    const n = (k % 9) + 1, ways = []
    for (const [d, a, b] of [[-3, k - 2, k - 1], [3, k + 1, k + 2]]) {
      if (n + d < 1 || n + d > 9) continue
      const wall = [a, b].filter((j) => all[j] >= 4)
      ways.push({ shape: [a, b], other: k + d, suji: safe.has(k + d), wall, thin: [a, b].filter((j) => all[j] === 3), open: !safe.has(k + d) && !wall.length })
    }
    const open = ways.filter((w) => w.open).length, bySuji = ways.filter((w) => w.suji).length, group456 = n >= 4 && n <= 6
    const byWall = ways.some((w) => !w.suji && w.wall.length) // 有一边是因为四张都看见才不可能的
    const group = open === ways.length ? "无筋" : open ? "半筋" : byWall ? "壁" : "筋"
    const rate = DANGER[open === ways.length ? `无筋${band(n)}` : open ? "半筋456" : group456 ? "中筋456" : `筋${band(n)}`]
    return { kind: k, group, rate, ways, byWall, both: group456 && bySuji === 2, left: 4 - all[k] }
  })
}

// 几个人同时威胁：每张牌取对每一家的比例，合起来看至少被一家和的可能
export function together(lists) {
  return lists[0].map((_, k) => ({ kind: k, each: lists.map((l) => l[k]), rate: 100 * (1 - lists.reduce((p, l) => p * (1 - l[k].rate / 100), 1)) }))
}

// 按危险程度分档，同一档里不判先后
export function tiers(rows) {
  const list = [...rows].sort((a, b) => a.rate - b.rate), out = []
  for (const r of list) {
    const last = out.at(-1)
    if (last && r.rate - last[0].rate < TIE && (last[0].rate > 0) === (r.rate > 0)) last.push(r)
    else out.push([r])
  }
  return out
}
