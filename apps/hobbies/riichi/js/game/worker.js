// 后台：电脑在这里想，复盘和平行牌局也在这里算，页面不会卡住。
// 电脑只收 view.js 给的那一份，看不到别人的手牌和牌山。
import { decide } from "./bot.js"
import { study } from "./study.js"
import { viewOf } from "./view.js"
import { deepen, onward } from "./what-if.js"

// 进阶档要多下载一个引擎，用到时才取；取不到就用 bot.js 里自带的那一档顶上
let pro = null
const engine = () => (pro ??= import("./pro.js").then((x) => x.decide).catch((e) => (console.warn("进阶没有取到，先用自带的一档", e), decide)))
const minds = async (levels) => { const sharp = levels.includes("sharp") && (await engine()); return (view, job) => (job.level === "sharp" ? sharp : decide)(view, job) }
onmessage = async ({ data }) => {
  const { id, jobs, on, deep, look, steps } = data
  if (jobs) { const mind = await minds(jobs.map((j) => j.level)); postMessage({ id, out: jobs.map((j) => mind(j.view, j)) }) }
  // 换一张以后接着打：对手还是原来那几位，所以两边只差自己这一张
  if (on) { const mind = await minds(on.levels); postMessage({ id, out: onward({ ...on, ask: (g, p, level, rules, length) => mind(viewOf(g, p), { level, rules, length }) }) }) }
  if (look) postMessage({ id, out: study(look.game, look.rules, look.pace) })
  if (deep) deepen(deep, (x) => postMessage({ id, ...x }))
  // 从头走一遍：一整局，或者只问其中一步。要用进阶的引擎，取不到就直说
  if (steps) try { const { stepsOf, other } = await import("./steps.js"), { game, r, ask, act, rules } = steps; postMessage({ id, out: ask ? other(game, ask, act, rules) : stepsOf(game, r, rules) }) } catch (e) { console.warn(e); postMessage({ id, error: String(e?.message ?? e) }) }
}
