// 过关：每一局按自己的条件出题，没有提示。没点亮的局也能直接来考。
import { stageArt } from "./art.js"
import { load } from "./data.js"
import { deal, DRILLS } from "./drills/index.js"
import { back } from "./lesson.js"
import { shuffle } from "./quiz.js"
import { frame, record, series } from "./series.js"
import { keep, litStages, baseRules, STAGES, state, today } from "./store.js"
import { calm } from "./table.js"
import { taskCard } from "./task.js"

const count = (marks) => marks.filter(Boolean).length
export async function page(app, { id }) {
  const [levels, config] = await Promise.all([load("levels.json"), load("rules.json")]), rules = baseRules(config), level = levels.find((l) => l.id === id), next = levels[levels.indexOf(level) + 1]
  const { parts, streak, then } = level.pass, total = parts.reduce((n, p) => n + p.n, 0), title = `${level.name}过关`
  const rule = streak ? `连着 ${streak} 局，十步里有九步打在最安全的一档` : parts.map((p) => `${parts.length > 1 ? DRILLS[p.k].name : ""} ${p.n} 题对 ${p.need} 题`.trim()).join("，") + (then ? "，再打完一场半庄" : "")
  let run = null

  const saved = state().exam
  if (saved?.id === id && saved.wait) return waiting(app, level, saved)

  // 每一份题单按关卡轮着配；已经做过的尽量不重复
  const fresh = () => {
    const taken = new Set()
    return parts.flatMap((p) => {
      const order = shuffle(Array.from({ length: p.n }, (_, i) => p.level[i % p.level.length]))
      return order.map((l) => async () => {
        const item = await deal(p.k, l, { rules, used: new Set([...(state().drill[p.k]?.used ?? []), ...taken]) }) ?? await deal(p.k, p.level[0], { rules, used: taken })
        if (item) taken.add(item.id)
        return item
      })
    })
  }
  const keepOn = (list, marks) => keep((s) => (s.exam = { id, marks: marks.map(Number), list: list.map((x) => (typeof x === "function" ? null : x)) }))

  const begin = (old) => {
    app.innerHTML = frame(title, `<p class="where-rule">${rule}</p>`, "#/", "回到牌桌")
    // 连着几局的那一关：接着上次时，前面答过的留在单子里，后面补上还差的几局
    const marks = (old?.marks ?? []).map(Boolean), list = streak ? [...marks.map(() => null), ...fresh().slice(marks.length - 1 - marks.lastIndexOf(false))] : fresh()
    old?.list.forEach((x, i) => x && (list[i] = x))
    run = series(app, {
      list, marks, tools: false, streak,
      onAnswer: (x) => {
        record(x, { level: false })
        // 连着几局的那一关：断了就从头数
        if (streak && !x.right) { const more = fresh(); list.splice(0, list.length, ...marks.map((m, i) => list[i]), ...more) }
        keepOn(list, marks)
      },
      onEnd: () => finish(marks),
    })
    run.start()
  }

  const finish = (marks) => {
    let at = 0
    const got = parts.map((p) => count(marks.slice(at, (at += p.n)))), right = got.reduce((a, b) => a + b, 0), ok = streak ? marks.slice(-streak).every(Boolean) && marks.length >= streak : parts.every((p, i) => got[i] >= p.need)
    const score = streak ? { right: streak, total: streak } : { right, total }
    app.querySelector(".where").textContent = ""
    app.querySelector(".where-rule").remove()
    const room = app.querySelector(".room")
    if (ok && then) {
      keep((s) => (s.exam = { id, wait: then, ...score, day: today() }))
      return waiting(app, level, state().exam)
    }
    const lit = litStages()
    keep((s) => { s.exam = null; if (ok) s.passed[id] = { day: today(), ...score } })
    if (ok) return won(room, level, next, score, !lit.includes(next?.id))
    const short = parts.map((p, i) => ({ ...p, got: got[i] })).filter((p) => p.got < p.need), slips = {}
    for (const x of state().log.slice(-total)) for (const t of x.t ?? []) slips[t] = (slips[t] ?? 0) + 1
    const worst = Object.entries(slips).sort((a, b) => b[1] - a[1])[0]
    room.innerHTML = `<div class="remember"><p class="big">${short.map((p) => `${parts.length > 1 ? DRILLS[p.k].name : ""}对了 ${p.got} 题，要 ${p.need} 题`).join("；")}。${worst && worst[1] > 1 ? `有 ${worst[1]} 题都是「${worst[0]}」。` : ""}错的都放进了错题本。</p>
      <div class="acts"><a class="btn" href="#/practice/${short[0].k}">先练${DRILLS[short[0].k].name}</a><button type="button" class="btn plain">再考一次</button></div></div>`
    room.querySelector("button").onclick = () => begin()
    room.querySelector(".btn").focus({ preventScroll: true })
  }
  begin(saved?.id === id ? saved : null)
  keep((s) => (s.last = { hash: `#/pass/${id}`, title: "过关", sub: level.name }))
  return { title, destroy: () => run?.destroy() }
}

// 过了：把这一局的小画再描一遍，告诉他点亮了哪一局
function won(room, level, next, score, fresh) {
  room.innerHTML = `<div class="won"><div class="sheet-art${calm() ? "" : " draw"}">${stageArt(level.id)}</div><p class="big">${level.name}过关了，${score.right} / ${score.total}。${next ? (fresh ? `${next.name}点亮了：${next.title}。` : "") : "八局都打完了。"}</p>${taskCard(level)}
    <div class="acts">${next ? `<a class="btn" href="#/lesson/${next.lessons[0].id}">去${next.name}</a>` : `<a class="btn" href="#/play">打一场</a>`}<a class="btn plain" href="#/">回到牌桌</a></div></div>`
  room.querySelector(".btn").focus({ preventScroll: true })
}
// 南四局：题过了，还差一场半庄和复盘
function waiting(app, level, exam) {
  app.innerHTML = `${back("#/", "回到牌桌")}<div class="plain-page"><h1 tabindex="-1">还差一场半庄</h1><p>终局条件对了 ${exam.right} 题，够了。再和电脑打完一场半庄，把它复盘一遍，${level.name}就过关。</p><p><a class="btn" href="#/play">去打半庄</a></p></div>`
  return { title: `${level.name}过关` }
}
// 复盘看完时叫一声：如果正等着这场半庄，就算过关
export function gameReviewed(game) {
  const { exam } = state()
  if (!exam?.wait || game.length !== exam.wait || game.day < exam.day) return null
  keep((s) => { s.passed[exam.id] = { day: today(), right: exam.right, total: exam.total }; s.exam = null })
  return STAGES.indexOf(exam.id) >= 0 ? exam.id : null
}
