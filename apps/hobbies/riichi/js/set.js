// 配好的一小组题：错题本里到期的、防守周小结的五题、每周推荐的十题、复盘后的三题、每天安排里的几题。
import { load } from "./data.js"
import { again, deal, DRILLS } from "./drills/index.js"
import { guardWeek, habitWeek } from "./habits.js"
import { markDid } from "./plan.js"
import { rng } from "./rules/random.js"
import { frame, record, series } from "./series.js"
import { half, dueCards, keep, baseRules, state, today } from "./store.js"

const level = (k, s) => Math.min(DRILLS[k].levels, s.drill[k]?.level ?? 1)
export async function page(app, { id }) {
  const config = await load("rules.json"), rules = baseRules(config), s = state(), [kind, k, from] = id.split("-"), taken = new Set()
  const get = (key, l) => async () => { const item = await deal(key, l ?? level(key, state()), { rules, used: new Set([...(state().drill[key]?.used ?? []), ...taken]) }); if (item) taken.add(item.id); return item }
  const many = (key, n) => Array.from({ length: n }, () => get(key)), split = (keys, n) => Array.from({ length: n }, (_, i) => get(keys[i % keys.length]))
  const back = from ? [`#/review/${from}`, "回到复盘"] : ["#/progress", "回到进度"]
  const SETS = {
    due: () => ["错题本", dueCards(s).filter((c) => DRILLS[c.k]).slice(0, 12).map((c) => ({ ...again(c.item, rng((Date.now() % 2 ** 31) | 1)), k: c.k, card: c.id }))],
    three: () => [`再做三道${DRILLS[k]?.name ?? ""}`, many(DRILLS[k] ? k : "cut", 3)],
    guard: () => { const w = guardWeek(s); return ["防守五题", split(w.k ? [w.k, w.k, "order"] : ["find", "suji", "order", "both"], 5)] },
    mind: () => ["三道博弈题", split(["push", "read", "call"], 3)],
    habit: () => { const h = habitWeek(s); return ["五道题", many(h.k ?? "push", 5)] },
    week: () => { const w = s.plan?.week; return ["这一周的十题", split(w?.keys?.filter((x) => DRILLS[x]) ?? ["cut", "find", "push"], 10)] },
    drill: () => [DRILLS[k]?.name ?? "练习", many(DRILLS[k] ? k : "cut", 8)],
  }
  const [title, list] = (SETS[kind] ?? SETS.due)()
  app.innerHTML = frame(title, "", ...back)
  if (!list.length) { app.querySelector(".room").innerHTML = `<div class="remember"><p class="big">今天没有到期的错题。</p><div class="acts"><a class="btn" href="#/practice/ten">做今天的十题</a></div></div>`; return { title } }
  // 到期的错题答一道少一道，自己就接得上；别的几组要记住做到第几题
  const { marks, save, clear } = half(`set-${id}`, list)
  const run = series(app, {
    list, marks,
    onAnswer: (x) => { record(x, { level: !x.item.card }); if (kind !== "due") save() },
    onEnd: () => {
      clear()
      const right = marks.filter(Boolean).length
      if (["due", "drill", "mind"].includes(kind)) markDid(kind)
      if (kind === "week") keep((s) => { if (s.plan?.week) s.plan.week.done = today() })
      app.querySelector(".room").innerHTML = `<div class="remember"><p class="big">${marks.length} 题对了 ${right} 题。${right === marks.length ? "都没问题了。" : "错的明天会再来。"}</p><div class="acts"><a class="btn" href="${back[0]}">${back[1]}</a></div></div>`
      app.querySelector(".room .btn").focus({ preventScroll: true })
    },
  })
  await run.start()
  return { title, destroy: run.destroy }
}
