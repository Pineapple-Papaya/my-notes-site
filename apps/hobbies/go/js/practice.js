// 练习页：每天 10 道、错题复习、每一关的练习和过关测验。
import { load } from "./data.js"
import { scatter } from "./judge.js"
import { sketch } from "./pen.js"
import { adjust, daily, due } from "./plan.js"
import { keep, progress, saveProblem, saveTest, today } from "./progress.js"
import { series } from "./series.js"

const KINDS = { catch: "吃子", escape: "逃跑", join: "连接", cut: "切断", live: "做活", kill: "杀棋", ladder: "征子", net: "枷", snapback: "倒扑", hold: "接不归", yose: "官子" }
export const nameOf = (q) => KINDS[q.type] ?? ""

// 全部练习题，带上是第几关的
export async function allProblems() {
  const levels = await load("levels.json")
  const sets = await Promise.all(levels.filter((l) => l.practice).map(async (l) => (await load(l.practice)).map((q) => ({ steps: 1, ...q, stage: l.id }))))
  return sets.flat()
}
// 现在学到第几关：第一个还没过关的
export async function stageNow() {
  const levels = await load("levels.json"), { tests } = progress()
  return (levels.find((l) => !tests[l.id]?.passed) ?? levels.at(-1)).id
}

const label = (p, n, all) => `第 ${n + 1} / ${all} 题　${[nameOf(p.q), p.q.steps ? `算 ${p.q.steps} 步` : ""].filter(Boolean).join("，")}`
const save = (item, r) => saveProblem(item.id, { right: r.right, secs: r.secs, helps: r.helps, step: r.step, guess: r.guess })
const count = (results) => results.filter((r) => r.right && !r.helps).length

export async function practicePage(app, args, go) {
  const problems = await allProblems(), byId = new Map(problems.map((p) => [p.id, p])), state = progress()
  const [what, one] = args
  if (what === "today") {
    let plan = state.daily
    if (plan?.day !== today()) {
      const level = adjust(state.daily?.level ?? 0, state.log)
      const items = daily({ problems, state, stage: await stageNow(), today: today(), level })
      plan = { day: today(), level, items: items.map(({ id, turn }) => ({ id, turn })), done: 0 }
      keep((s) => (s.daily = plan))
    }
    const items = plan.items.filter((i) => byId.has(i.id)).map((i) => ({ ...i, q: byId.get(i.id) })), from = Math.min(plan.done, items.length - 1)
    if (!items.length) return null
    return series(app, {
      title: "今天的 10 道", items: items.slice(from), where: (p, n) => label(p, n + from, items.length),
      onResult: (item, r) => { save(item, r); keep((s) => { if (s.daily?.day === today()) s.daily.done++ }) },
      onEnd: (r) => ({ text: `今天的题做完了。这一轮 ${r.length} 道，一次做对 ${count(r)} 道。`, acts: [["回到练习", () => go("#/practice")]] }),
    })
  }
  if (what === "review") {
    const list = due(state.cards, today(), byId).map((id) => ({ id, q: byId.get(id), turn: 1 + Math.floor(Math.random() * 15) }))
    if (!list.length) return null
    return series(app, {
      title: "复习错题", items: list, where: (p, n) => label(p, n, list.length), onResult: save,
      onEnd: (r) => ({ text: `复习完了，${r.length} 道里一次做对 ${count(r)} 道。没做对的明天再来。`, acts: [["回到练习", () => go("#/practice")]] }),
    })
  }
  // 别的页面挑好的几道：#/practice/set/2-p3+4-p5
  if (what === "set") {
    const list = [...new Set((one ?? "").split("+"))].filter((id) => byId.has(id)).slice(0, 10).map((id) => ({ id, q: byId.get(id), turn: state.problems[id]?.done ? 1 + Math.floor(Math.random() * 15) : 0 }))
    if (!list.length) return null
    return series(app, {
      title: `挑出来的 ${list.length} 道`, items: list, where: (p, n) => label(p, n, list.length), onResult: save,
      onEnd: (r) => ({ text: `${r.length} 道里一次做对 ${count(r)} 道。${count(r) < r.length ? "做错的明天会再出现。" : ""}`, acts: [["回到练习", () => go("#/practice")]] }),
    })
  }
  const levels = await load("levels.json"), level = levels.find((l) => String(l.id) === what)
  if (!level?.practice) return null
  // 没做过的先出。做错的在错题本里，到了日子才再出现
  const mine = problems.filter((p) => p.stage === level.id), rest = (s) => mine.filter((p) => !s.problems[p.id]?.done && !s.cards[p.id]), left = rest(state)
  // 一次做 10 道没做过的；都做过了就从头再来，换个方向
  const list = one ? mine.filter((p) => p.id === one) : (left.length ? left : mine).slice(0, 10)
  if (!list.length) return null
  return series(app, {
    title: `${level.title}的练习`, items: list.map((q) => ({ id: q.id, q, turn: left.length || one ? 0 : 1 + Math.floor(Math.random() * 15) })), where: (p, n) => label(p, n, list.length), onResult: save,
    onEnd: (r) => {
      const more = rest(progress()).length
      return {
        text: `这一组 ${r.length} 道，一次做对 ${count(r)} 道。${count(r) < r.length ? "做错的明天会再出现。" : ""}`,
        acts: [more ? ["再做一组", () => go(`#/practice/${level.id}`)] : ["去做过关测验", () => go(`#/test/${level.id}`)], ["回到练习", () => go("#/practice"), "plain"]],
      }
    },
  })
}

// ---------- 过关测验 ----------
export const seal = (text) => sketch(120, 120, (p) => {
  p.ink(p.poly([16, 18], [103, 14], [106, 102], [13, 106], [16, 18]), "ochre").ink(p.poly([23, 25], [96, 21], [99, 95], [20, 99], [23, 25]), "ochre thin")
  p.text(60, 56, text[0], "seal ochre").text(60, 92, text[1], "seal ochre")
}, { seed: 9, cls: "draw stamp" })
const pickSome = (list, n) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).slice(0, n).map((p) => p[1])

export async function testPage(app, id, go) {
  const levels = await load("levels.json"), level = levels.find((l) => String(l.id) === id), rule = level?.test
  if (!rule?.file) return null
  const pool = await load(rule.file)
  // 每次从题库里抽，换个方向；分类型的按数量抽
  const some = rule.take ? Object.entries(rule.take).flatMap(([type, n]) => pickSome(pool.filter((q) => q.type === type), n)) : pickSome(pool, rule.count)
  // 死活测验先问是死是活，答对「看谁先下」再下第一手
  const ask = (q) => (rule.status && q.kind === "tree" ? { ...q, kind: "status", answer: 2, tree: undefined, then: { ...q, first: true } } : { ...q, first: rule.first })
  const items = pickSome(some, some.length).map((q) => ({ id: q.id, q: ask(q), turn: Math.floor(Math.random() * 16) }))
  if (rule.scatter) items.push({ id: "scatter", q: scatter(), must: true })
  return series(app, {
    title: `第 ${level.id} 关　过关测验`, items, exam: true, where: (p, n) => `第 ${n + 1} / ${items.length} 题`,
    onEnd: (results) => {
      const main = results.filter((r) => !r.item.must), score = main.filter((r) => r.right).length, must = results.every((r) => !r.item.must || r.right)
      const pass = score >= rule.pass && must, wrong = [...new Set(results.filter((r) => !r.right).map((r) => r.item.q.lesson ?? rule.scatter))].filter(Boolean).sort()
      saveTest(level.id, { score, total: main.length, pass })
      const next = levels.find((l) => l.id === level.id + 1), names = Object.fromEntries(level.lessons.map((l) => [l.id, l.title]))
      return {
        art: pass ? seal("过关") : "",
        text: pass ? `${main.length} 题对了 ${score} 题。${next ? `下一关是「${next.title}」。` : ""}` : `${main.length} 题对了 ${score} 题，要对 ${rule.pass} 题。${score >= rule.pass ? "还要找出所有只剩一口气的棋。" : ""}`,
        more: pass && level.outside ? `<ul class="links"><li><a href="#/outside/${level.id}">这一关的站外练习单</a></li></ul>` : wrong.length && !pass ? `<p class="again">这几课可以再看一遍：</p><ul class="links">${wrong.filter((w) => names[w]).map((w) => `<li><a href="#/lesson/${w}">${w}　${names[w]}</a></li>`).join("")}</ul>` : "",
        acts: pass ? [next?.lessons[0]?.file ? [`去第 ${next.id} 关`, () => go(`#/lesson/${next.lessons[0].id}`)] : ["回到地图", () => go("#/")], ["回到地图", () => go("#/"), "plain"]].slice(0, next?.lessons[0]?.file ? 2 : 1) : [["再考一次", () => go(`#/test/${level.id}`)], ["先做练习", () => go(`#/practice/${level.id}`), "plain"]],
      }
    },
  })
}
