// 摸底：24 题，十分钟左右。结果画成四根点棒，只当作起点。
import { fourSticks } from "./art.js"
import { load } from "./data.js"
import { deal, DRILLS } from "./drills/index.js"
import { openScene, riichiOf } from "./rules/scene.js"
import { frame, series } from "./series.js"
import { GROUPS, keep, baseRules, state, today } from "./store.js"
import { calm } from "./table.js"

// 做牌 8、防守 6、博弈 6、点数 4；四项穿插着出，不会一口气做八道一样的
const PLAN = [
  ["cut", 1], ["safe", 1], ["push", 1], ["points", 1], ["waits", 1], ["suji", 1], ["cut", 1], ["read", 1],
  ["pairoff", 1], ["safe", 2], ["push", 1], ["place", 1], ["cut", 2], ["suji", 1], ["read", 3], ["waits", 2],
  ["safe", 2], ["points", 2], ["cut", 2], ["push", 2], ["suji", 2], ["pairoff", 2], ["read", 3], ["place", 2],
]
const STAGE = { cut: "e2", waits: "e3", pairoff: "e3", safe: "s1", suji: "s1", push: "s2", read: "s3", points: "e4", place: "s4" }
const groupOf = (k) => (k === "safe" ? "guard" : DRILLS[k].g)
const FOE = ["", "下家", "对家", "上家"]

export async function page(app) {
  const [levels, config] = await Promise.all([load("levels.json"), load("rules.json")]), rules = baseRules(config), taken = new Set()
  const get = (k, level) => async () => {
    const key = k === "safe" ? "order" : k, item = await deal(key, level, { rules, used: taken })
    if (!item) return null
    taken.add(item.id)
    // 找最安全的：借「排序」的五张牌，只问一张
    if (k !== "safe") return { ...item, slot: k, twist: undefined }
    const { why, right, sum, say, ...rest } = item, who = item.who ?? riichiOf(openScene(item.scene))[0]
    return { ...rest, form: "safest", slot: k, who, ask: `${FOE[who]}立直了。这五张里，哪张最安全？` }
  }
  const saved = state().exam?.id === "start" ? state().exam : null, list = PLAN.map(([k, l]) => get(k, l)), marks = (saved?.marks ?? []).map(Boolean)
  saved?.list.forEach((x, i) => x && (list[i] = x))
  app.innerHTML = frame("先摸个底", `<p class="where-rule">24 题，不会的凭感觉选</p>`, "#/", "回到牌桌")
  const run = series(app, {
    list, marks, tools: false, brief: true,
    onAnswer: () => keep((s) => (s.exam = { id: "start", marks: marks.map(Number), list: list.map((x) => (typeof x === "function" ? null : x)) })),
    onEnd: () => finish(app, levels, list, marks),
  })
  void run.start()
  return { title: "摸底", destroy: run.destroy }
}

function finish(app, levels, list, marks) {
  const score = Object.fromEntries(Object.keys(GROUPS).map((g) => { const mine = list.flatMap((x, i) => (groupOf(x.slot) === g ? [marks[i] ? 1 : 0] : [])); return [g, { right: mine.reduce((a, b) => a + b, 0), total: mine.length }] }))
  const rate = (g) => score[g].right / Math.max(1, score[g].total), order = ["hand", "guard", "count", "mind"], weak = order.reduce((a, b) => (rate(b) < rate(a) ? b : a))
  // 最弱的一项里，错得最多的那种题在哪一局讲
  const missed = {}
  list.forEach((x, i) => { if (groupOf(x.slot) === weak) { const e = STAGE[x.slot]; missed[e] = (missed[e] ?? 0) + (marks[i] ? 0 : 1) } })
  const all = marks.every(Boolean), stage = all ? "e1" : Object.entries(missed).sort((a, b) => b[1] - a[1])[0][0], level = levels.find((l) => l.id === stage)
  keep((s) => { s.exam = null; s.start = { day: today(), ...Object.fromEntries(order.map((g) => [g, rate(g)])), lit: stage } })
  app.querySelector(".where").textContent = ""
  app.querySelector(".where-rule").remove()
  app.querySelector(".room").innerHTML = `<div class="won"><div class="sticks${calm() ? "" : " draw"}">${fourSticks(Object.keys(GROUPS).map((g) => ({ name: GROUPS[g], value: rate(g), note: `${score[g].right} / ${score[g].total}`, weak: !all && g === weak })))}</div>
    <p class="big">${all ? "24 题全对。规则也过一遍，从东一局开始。" : `最短的是${GROUPS[weak]}。先打${level.name}：${level.title}。`}</p><p class="more">题不多，只是起点。以后每练一次，这四根都会跟着变。</p>
    <div class="acts"><a class="btn" href="#/lesson/${level.lessons[0].id}">去${level.name}</a>${rate("count") < 0.6 ? `<a class="btn plain" href="#/learn">役种不熟，先看基础课</a>` : `<a class="btn plain" href="#/">回到牌桌</a>`}</div></div>`
  app.querySelector(".won .btn").focus({ preventScroll: true })
}
