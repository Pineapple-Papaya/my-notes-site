// 两本账：决定好不好，和这一局赢没赢，分开算。局数少的时候不急着下结论。
export const NEED = { rate: 30, trend: 100 }
const add = (list, f) => list.reduce((n, g) => n + f(g), 0), pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null), pair = (list, key) => [add(list, (g) => g[key]?.[0] ?? 0), add(list, (g) => g[key]?.[1] ?? 0)]
export function books(ledger) {
  const hands = add(ledger, (g) => g.rounds), games = ledger.length, pts = ledger.flatMap((g) => g.pts), loss = pair(ledger, "loss"), fold = pair(ledger, "fold"), match = pair(ledger, "match"), goal = pair(ledger, "goal")
  const share = (key) => pct(add(ledger, (g) => g[key]), hands), of = ([a, b]) => ({ value: pct(a, b), a, b })
  return {
    hands, games, sure: hands >= NEED.rate, long: hands >= NEED.trend,
    decide: { loss: { value: loss[1] ? Math.round((loss[0] / loss[1]) * 100) / 100 : null, n: loss[1] }, fold: of(fold), match: of(match), goal: of(goal) },
    result: { rank: games ? Math.round((add(ledger, (g) => g.rank) / games) * 100) / 100 : null, ranks: [1, 2, 3, 4].map((r) => ledger.filter((g) => g.rank === r).length), win: share("win"), deal: share("deal"), points: pts.length ? Math.round(pts.reduce((a, b) => a + b, 0) / pts.length / 100) * 100 : null, riichi: share("riichi"), open: share("open") },
  }
}
// 走势：把打过的局按先后分成四段，每段各算一次。不满 100 局不画
export function trendOf(ledger, key) {
  const hands = add(ledger, (g) => g.rounds)
  if (hands < NEED.trend) return null
  const parts = [[], [], [], []]
  let n = 0
  for (const g of ledger) { parts[Math.min(3, Math.floor((n / hands) * 4))].push(g); n += g.rounds }
  return parts.filter((p) => p.length).map((p) => pct(add(p, (g) => g[key]), add(p, (g) => g.rounds)))
}
