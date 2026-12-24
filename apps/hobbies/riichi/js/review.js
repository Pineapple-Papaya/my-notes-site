// 复盘：先问自己，再看程序挑的三手和打得好的一手，最多五手。每一手都先盖住当时看不到的牌，重新选一次。
import { load } from "./data.js"
import { DRILLS } from "./drills/index.js"
import { roundName } from "./game/engine.js"
import { LENGTHS, MODES } from "./game/match.js"
import { playOn } from "./game/brain.js"
import { ahead, endOf, itemAt, otherAt, wordsOf } from "./game/moment.js"
import { openAt } from "./game/study.js"
import { waitShapes } from "./rules/explain.js"
import { countOf, sortTiles, tileOf } from "./rules/tiles.js"
import { back } from "./lesson.js"
import { isFull } from "./over.js"
import { pickHand } from "./pickhand.js"
import { gameReviewed } from "./pass.js"
import { markDid } from "./plan.js"
import { Quiz } from "./quiz.js"
import { keep, rulesFor, state } from "./store.js"
import { meldHtml, row, WHO } from "./table.js"
import { rich } from "./text.js"

const STEP = ["听牌", "一向听", "两向听", "三向听", "四向听", "五向听", "六向听"], same = (a, b) => a && b && a.r === b.r && a.at === b.at && !a.call === !b.call
// 当时怎么打的。记录里已经说了是哪张，就不重复；该打哪张，上面的答案刚说过
const thenSay = (was, note = "") => (was.type === "discard" && ["打了", "打的"].some((x) => note.includes(`${x}<${was.t}>`)) ? note.replace(/^第 \d+ 巡打了/, "当时你打了").replace(/(退回.{1,3}向听。).*$/, "$1") : `当时你${wordsOf(was)}。${note}`)
export async function page(app, { id }) {
  const [config, levels] = await Promise.all([load("rules.json"), load("levels.json")]), game = state().games.find((g) => g.id === id)
  if (!game) {
    app.innerHTML = `${back("#/play", "回到对局")}<div class="plain-page"><h1 tabindex="-1">找不到这一场</h1><p>网站只留最近 50 场，更早的牌局不在了，成绩还在进度页里。</p></div>`
    return { title: "复盘" }
  }
  const rules = rulesFor(config, game), { me } = game
  const titleOf = (x) => levels.flatMap((l) => l.lessons).find((l) => l.id === x)?.title
  let look = game.look ?? { step: 0 }, quiz = null
  const save = (change) => { look = { ...look, ...change }; keep((s) => { const g = s.games.find((x) => x.id === id); if (g) (g.look = look), change.end && (g.seen = true) }) }
  app.innerHTML = `<div class="review"><div class="lesson-top">${back("#/play", "回到对局")}<p class="where"></p></div><header><h1 tabindex="-1">复盘</h1><p class="where-rule">${isFull(game) ? LENGTHS[game.length] : MODES[game.mode]}${game.final ? `　第${"一二三四"[game.final.rank[me] - 1]}名` : ""}</p></header><div class="room"></div></div>`
  const $ = (c) => app.querySelector(c), room = $(".room"), where = $(".where")

  // 要看的几手：自己后悔的、程序挑的、最满意的（没说就用程序挑的那手好的）
  const plan = () => { const mine = look.regret, proud = look.proud ?? game.good, list = [...(mine ? [{ ...mine, own: true }] : []), ...(game.picks ?? []).filter((x) => !same(x, mine))].slice(0, 4); return [...list, ...(proud && !list.some((x) => same(x, proud)) ? [{ ...proud, own: !!look.proud, proud: true }] : [])] }
  const next = () => {
    quiz?.destroy()
    quiz = null
    const list = plan(), i = look.step - 2
    where.innerHTML = look.step > 1 && i < list.length ? `第 ${i + 1} 手，共 ${list.length} 手` : ""
    if (look.step === 0) return choose("哪一手最后悔？", "没有", (x) => { save({ regret: x, step: 1 }); next() })
    if (look.step === 1) return choose("哪一手最满意？", "说不上来", (x) => { save({ proud: x, step: 2 }); next() })
    if (i < list.length) return moment(list[i])
    end(list)
  }

  const choose = (ask, none, done) => pickHand(room, game, rules, { ask, none, lose: none === "没有" }, done)

  // ---------- 看一手 ----------
  function moment(x) {
    const item = itemAt(game, x, rules), { was } = item, last = look.step - 2 === plan().length - 1, k = x.k ?? item.k ?? (item.form === "call" ? "call" : "cut")
    room.innerHTML = `<p class="moment-name">${item.name}${x.proud ? "　打得好的一手" : x.own ? "　你挑的" : ""}</p><div class="quiz-room"></div>`
    quiz = new Quiz(room.querySelector(".quiz-room"), {
      tools: false, nextLabel: last ? "看完了" : "下一手",
      onNext: () => { save({ step: look.step + 1 }); next(); scrollTo({ top: 0 }) },
      onAnswer: ({ picks }) => {
        const other = otherAt(game, x, rules, item, picks), box = document.createElement("div")
        box.className = "then"
        box.innerHTML = `<p class="then-was">${rich(thenSay(was, x.note))}</p><div class="then-more"></div><div class="then-acts">${other ? `<button type="button" class="link" data-a="ahead">换一种打法，接着打五巡</button>` : ""}<button type="button" class="link" data-a="open">掀开别人的手牌</button>${titleOf(x.lesson) ? `<a class="link" href="#/lesson/${x.lesson}">课程：${titleOf(x.lesson)}</a>` : ""}<a class="link" href="#/set/three-${k}-${id}">做三道${DRILLS[k].name}</a></div>`
        quiz.result.append(box)
        const more = box.querySelector(".then-more")
        box.onclick = async (e) => {
          const b = e.target.closest("[data-a]")
          if (!b) return
          if (b.dataset.a === "ahead") {
            const rec = game.rounds[x.r]
            b.disabled = true, (b.textContent = "正在照这样打下去")
            const [now, then] = [rec, await playOn({ setup: rec.setup, actions: rec.actions, at: x.at, me, rules, levels: game.levels, length: game.length, mine: other, turns: 5 })].map((r) => ahead(r, x, rules, me))
            if (!more.isConnected) return
            more.insertAdjacentHTML("beforeend", `<div class="pair">${side(now, was, "当时")}${side(then, other, "换成")}</div><p class="small">牌山没变，别人由电脑接着打。这是一次的结果，不能当作哪种打法更好。</p>`)
          } else more.insertAdjacentHTML("beforeend", hidden(x))
          b.remove()
          more.lastElementChild.scrollIntoView({ block: "nearest" })
        }
      },
    })
    void quiz.show(item)
  }
  const sayAct = (a) => (a.type === "discard" ? `打${row([a.t], { size: 26 })}` : { pass: "不鸣", pon: "碰", chi: "吃" }[a.type] ?? "")
  function side({ g, drew, shanten, over }, a, name) {
    const s = g.seats[me], tiles = [...sortTiles(s.hand), ...(s.drawn ? [s.drawn] : [])]
    return `<div class="side"><p class="side-head"><span>${name}</span>${sayAct(a)}</p><p class="mini">${row(tiles, { size: 20 })}${s.melds.map((m) => `<span class="won-meld" style="--w:20px">${meldHtml(m, 0)}</span>`).join("")}</p><ul class="facts"><li><span>摸进来</span>${drew.length ? row(drew, { size: 20 }) : "<b>还没轮到</b>"}</li><li><span>${over ? "这一局" : "五巡以后"}</span><b>${over ? endOf(over, me) : STEP[shanten]}</b></li></ul></div>`
  }
  function hidden(x) {
    const g = openAt(game.rounds[x.r], rules, x.at, x.call)
    return `<div class="hidden-hands">${[1, 2, 3].map((pos) => { const s = g.seats[(me + pos) % 4], c = countOf(s.hand), w = s.riichi ? waitShapes(c, s.melds.length) : []; return `<p><b>${WHO[pos]}${s.riichi ? "，立直" : ""}</b>${row(sortTiles(s.hand), { size: 24 })}${w.length ? `<span class="hears">听${row(w.map((y) => tileOf(y.kind)), { size: 24 })}</span>` : ""}</p>` }).join("")}<p class="small">当时看不到这些。选得对不对，不看它。</p></div>`
  }

  // ---------- 看完了 ----------
  function end(list) {
    const first = !game.seen
    save({ end: true })
    game.seen = true
    if (first) markDid("look")
    const lit = first ? gameReviewed(game) : null, types = list.filter((x) => !x.proud && x.k), k = types[0]?.k, lesson = types[0]?.lesson
    room.innerHTML = `<div class="remember"><p class="big">${lit ? "半庄打完，也复盘过了。南四局过关。" : types.length ? `下一场只留意一件事：${THING[types[0].type] ?? "先想好再打"}。` : "这一场没有明显要改的。"}</p>
      <ul class="lines">${list.map((x) => `<li><span class="mark-dot">${x.proud ? "好" : "改"}</span><span>${rich(`${roundName(game.rounds[x.r].setup)}，${x.note ?? "你挑的那一手"}`)}</span></li>`).join("")}</ul>
      <div class="acts">${lesson ? `<a class="btn" href="#/lesson/${lesson}">${titleOf(lesson)}</a>` : `<a class="btn" href="#/">回到牌桌</a>`}<a class="btn plain" href="#/walk/${id}">从头走一遍</a><a class="btn plain" href="#/parallel/${id}">挑一手，换张牌重打</a><button type="button" class="btn plain" data-a="more">再看一手</button></div></div>`
    room.querySelector("[data-a=more]").onclick = () => choose("想看哪一手？", "不看了", (x) => { if (!x) return end(list); quiz?.destroy(); moment({ ...x, own: true }); quiz.nextLabel = "看完了"; quiz.onNext = () => { quiz.destroy(); quiz = null; end(list) } })
    room.querySelector(".btn").focus({ preventScroll: true })
  }
  next()
  return { title: "复盘", destroy: () => quiz?.destroy() }
}
const THING = { ukeire: "打牌前先数一遍，哪张最没用", genbutsu: "有人立直，先找他的现物", narrow: "听得窄又便宜，就别往前冲", goal: "最后一局，先算好要多少点" }
