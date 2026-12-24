// 每天配哪 10 道题、难度怎么升降。只算不存，方便测试。
export const LEVELS = [1, 3, 5] // 难度按要算几步分

// 最近 20 道正确率低于六成就降一点，高于八成五就升一点
export function adjust(level, log) {
  const last = log.slice(-20)
  if (last.length < 20) return level
  const rate = last.filter((e) => e.right).length / last.length
  if (rate < 0.6) return Math.max(0, level - 1)
  if (rate > 0.85) return Math.min(LEVELS.length - 1, level + 1)
  return level
}

// 到日子的错题。known 是现在有的题号：换下来的旧题还留在进度里，但不再考
export const due = (cards, today, known) => Object.entries(cards).filter(([id, c]) => c.due <= today && (!known || known.has(id))).sort((a, b) => (a[1].due < b[1].due ? -1 : 1)).map(([id]) => id)

const shuffle = (list, random) => list.map((v) => [random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1])

// problems 是全部练习题，stage 是现在学到第几关。返回 [{ id, turn }]，turn 是旋转、翻转、换颜色的编号
export function daily({ problems, state, stage, today, level = 0, random = Math.random }) {
  const taken = new Set(), out = []
  const take = (list, n, why) => { for (const p of list) { if (out.length >= 10 || n <= 0) return; if (taken.has(p.id)) continue; taken.add(p.id); out.push({ id: p.id, turn: Math.floor(random() * 16), why }); n-- } }
  const done = (p) => state.problems[p.id]?.done, byId = new Map(problems.map((p) => [p.id, p]))
  const most = LEVELS[level], fresh = (list) => [...shuffle(list.filter((p) => !done(p)), random), ...shuffle(list.filter(done), random)]
  const here = problems.filter((p) => p.stage === stage), near = (list) => list.toSorted((a, b) => Math.abs(a.steps - most) - Math.abs(b.steps - most))
  const back = due(state.cards, today, byId).map((id) => byId.get(id))
  take(back, 3, "复习")
  const hard = fresh(problems.filter((p) => p.steps > most && (p.stage === stage || p.stage === stage + 1)))
  take(near(hard), 1, "稍难")
  take(near(fresh(here.filter((p) => p.steps <= most))), 9 - out.length + (out.some((o) => o.why === "稍难") ? 1 : 0), "这一关")
  // 不够 10 道时：先用这一关的，再用学过的关
  take(near(fresh(here)), 10, "这一关")
  take(back, 10, "复习")
  take(near(fresh(problems.filter((p) => p.stage < stage))), 10, "学过的关")
  // 简单的先做，稍难的放最后
  const rank = { 复习: 0, 这一关: 1, 学过的关: 1, 稍难: 2 }
  return out.toSorted((a, b) => rank[a.why] - rank[b.why])
}
