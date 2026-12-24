// 对局：选好怎么打，一局接一局打到底。每打一张都记下来，刷新页面能接着打。
import { load } from "./data.js"
import { hangUp, think } from "./game/brain.js"
import { sceneOf } from "./game/scene.js"
import { LENGTHS, LEVEL_NAMES, Match, MODES, newGame, readyWaits } from "./game/match.js"
import { lastRound } from "./game/study.js"
import { goalAsk } from "./drills/place.js"
import { back } from "./lesson.js"
import { openScene } from "./rules/scene.js"
import { rawShanten } from "./rules/shape.js"
import { countOf, kindOf, sortTiles, tileOf } from "./rules/tiles.js"
import { settleHtml } from "./settle.js"
import { play as sound } from "./sound.js"
import { keep, keepNow, rulesFor, rulesOf, setSetting, setting, state, today } from "./store.js"
import { calm, row, Table, WHO } from "./table.js"
import { rich } from "./text.js"
import { nameOf, tileArt } from "./tiles.js"

const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), T = (t) => `<${typeof t === "number" ? tileOf(t) : t}>`
const FOCUS = { hold: ["只练弃和", "有人立直了，一直守到流局"], riichi: ["东四局：立直还是默听", "电脑先替你打到听牌，从那里开始"], last: ["南四局：从落后开始", "差一两把牌能追上"] }

export async function page(app, { id, go }) {
  const config = await load("rules.json"), s = state()
  if (id === "riichi" || id === "last") {
    if (s.now && s.now.mode !== id) return busy(app, s.now, id, config, go)
    if (!s.now) start(config, { mode: id, level: "normal" })
    history.replaceState(null, "", "#/play") // 刷新以后接着打，不会又开一场
  }
  return state().now ? room(app, state().now, config, go) : lobby(app, config, go)
}
// 还有一场没打完，又想开专项：先问一声
function busy(app, now, id, config, go) {
  app.innerHTML = `${back("#/", "回到牌桌")}<div class="plain-page"><h1 tabindex="-1">还有一场没打完</h1><p>${now.name ?? "东一局"}，${now.at || "刚开始"}。</p><p class="acts"><a class="btn" href="#/play">接着打那一场</a><button type="button" class="btn plain">那场不要了，${FOCUS[id][0].split("：")[0]}</button></p></div>`
  app.querySelector("button").onclick = () => { start(config, { mode: id, level: "normal" }); go("#/play") }
  return { title: "对局" }
}
const start = (config, more) => {
  const s = state(), rules = rulesOf(config), game = newGame({ ...more, rules, changes: s.settings.changes?.[rules.key], id: `g${Date.now().toString(36)}`, day: today() })
  keepNow(game)
  return game
}

// ---------- 开打之前 ----------
const RANK = ["第一", "第二", "第三", "第四"]
function lobby(app, config, go) {
  const s = state(), pick = (name, list, now) => `<fieldset class="picks"><legend>${{ length: "打多长", level: "对手", mode: "打法" }[name]}</legend>${list.map(([v, t, note]) => `<label><input type="radio" name="${name}" value="${v}"${v === now ? " checked" : ""}><span><b>${t}</b>${note ? `<em>${note}</em>` : ""}</span></label>`).join("")}</fieldset>`
  const was = { length: "east", level: "easy", mode: "quiet", ...s.settings.play }, games = s.games.slice(-3).reverse()
  app.innerHTML = `<h1 class="page-title" tabindex="-1">对局</h1><div class="lobby"><form>
    ${pick("length", [["east", "东风战", "四局，十分钟左右"], ["south", "半庄", "八局，二十多分钟"]], was.length)}
    ${pick("level", [["easy", LEVEL_NAMES.easy, "只看进张，偶尔漏看安全牌"], ["normal", LEVEL_NAMES.normal, "比较好形和打点"], ["sharp", LEVEL_NAMES.sharp, "看点差，也会鸣牌和染手"], ["mix", "三档各一个"]], was.level)}
    ${pick("mode", [["quiet", MODES.quiet, "没有任何提示"], ["coach", MODES.coach, "先说想做什么役、谁最危险，再打"]], was.mode)}
    <button type="submit" class="btn">开始</button></form>
    <div class="lobby-side"><section><h2>只练一样</h2><ul class="lines">${Object.entries(FOCUS).map(([k, [t, note]]) => `<li><a href="${k === "hold" ? "#/practice/hold" : `#/play/${k}`}">${t}</a><span>${note}</span></li>`).join("")}</ul></section>
    ${games.length ? `<section><h2>最近打的</h2><ul class="lines">${games.map((g) => `<li><a href="#/review/${g.id}">${g.mode === "riichi" || g.mode === "last" ? MODES[g.mode].split("：")[0] : LENGTHS[g.length]}${g.final ? `　${RANK[g.final.rank[g.me] - 1]}` : ""}</a><span>${g.seen ? "复盘过了" : "还没复盘"}</span><a class="aside" href="#/walk/${g.id}">从头走一遍${g.walk?.sum ? `，要改 ${g.walk.sum[2] + g.walk.sum[3]} 步` : ""}</a></li>`).join("")}</ul></section>` : ""}</div></div>`
  app.querySelector("form").onsubmit = (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    keep((s) => (s.settings.play = f))
    start(config, f)
    go("#/play")
  }
  return { title: "对局" }
}

// ---------- 牌桌 ----------
const YAKU = ["立直", "平和", "断幺", "役牌", "七对子", "对对和", "混一色", "一气通贯", "三色同顺", "还没想好"]
// lab：大牌体验室。别人只陪着打牌，不和也不立直；不存、不记成绩
function room(app, game, config, go, { lab } = {}) {
  const rules = rulesFor(config, game), m = new Match(game, rules), me = m.me
  let gone = false, noCall = false, keys = false, last = 0, from = null, deals = 0, note = ""
  app.innerHTML = `<div class="play"><div class="lesson-top">${lab ? back("#/lab", "回到体验室") : back("#/", "回到牌桌")}<p class="where"></p></div><h1 class="sr" tabindex="-1">${lab ? `大牌体验室：${lab.name}` : "对局"}</h1>
    <div class="play-grid"><aside class="coach" aria-live="polite" hidden></aside><div class="stage"></div></div><div class="after" hidden></div>
    <div class="play-tools"><label><input type="checkbox" data-s="call">这一局不吃碰</label><label><input type="checkbox" data-s="sort"${setting("sort") ? " checked" : ""}>自动理牌</label><label><input type="checkbox" data-s="drops"${setting("drops") ? " checked" : ""}>摸切的牌画深</label><label><input type="checkbox" data-s="sound"${setting("sound") ? " checked" : ""}>声音</label><button type="button" class="link lookup">役种表</button><button type="button" class="link quit">不打了</button></div></div>`
  const $ = (c) => app.querySelector(c), root = $(".play"), coach = $(".coach"), after = $(".after"), grid = $(".play-grid"), table = new Table($(".stage"), { label: "牌桌" }), asks = document.createElement("div")
  asks.className = "asks"
  table.el.insertBefore(asks, table.el.lastElementChild)
  root.classList.toggle("no-drop", !setting("drops"))
  const narrow = () => innerWidth < 1000, wait = async (ms) => { const rest = last + (calm() ? Math.min(ms, 140) : ms) - performance.now(); if (rest > 0) await sleep(rest) }
  root.addEventListener("keydown", () => (keys = true))
  root.addEventListener("pointerdown", () => (keys = false))

  const save = () => { const g = m.round; if (!lab) keepNow({ ...game, name: m.name, at: `${g.scores[me]} 点` }) }
  const say = (text) => { note = text; const line = asks.querySelector(".why"); if (line) line.innerHTML = text ? rich(text) : "" }
  function paint({ draw = false, brief = false } = {}) {
    const g = m.round, scene = openScene(sceneOf(g, me, { just: !!g.pending }))
    if (!setting("sort")) scene.hand = g.seats[me].hand.slice()
    if (brief) scene.view = "hand"
    table.set(scene, { from, draw })
    from = null
    last = performance.now()
    $(".where").textContent = lab ? `想做：${lab.name}` : `${game.mode === "riichi" || game.mode === "last" ? "专项" : LENGTHS[game.length]}　${m.name}`
  }
  const buttons = (list, more = "") => {
    asks.innerHTML = `<p class="why">${note ? rich(note) : ""}</p>${more}<div class="calls">${list.map(([k, html, cls = ""], i) => `<button type="button" class="btn ${cls}" data-i="${i}">${html}</button>`).join("")}</div>`
    return new Promise((ok) => (asks.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) ok(list[Number(b.dataset.i)][0]) }))
  }
  const tiles = (list, size = 24) => row(list, { size })

  // ---------- 轮到我 ----------
  function myTurn(o) {
    const g = m.round, seat = g.seats[me], quick = seat.riichi && !o.tsumo && !o.ankan.length
    if (o.why.tsumo) note = `${T(seat.drawn)}凑齐了，可是没有役，不能自摸。`
    if (o.why.riichi) note = `能听牌，可是${o.why.riichi}，不能立直。`
    const list = [...(o.tsumo ? [["tsumo", "自摸"]] : []), ...(o.riichi.length ? [["riichi", "立直"]] : []), ...o.ankan.map((k) => [`ankan${k}`, `暗杠${tiles([tileOf(k)])}`]), ...o.add.map((k) => [`add${k}`, `加杠${tiles([tileOf(k)])}`]), ...(o.nine ? [["nine", "九种九牌", "plain"]] : [])]
    return new Promise((ok) => {
      let ready = false
      const all = table.tiles, can = (test) => new Set(all.flatMap((t, i) => (test(t, i) ? [i] : [])))
      const free = () => {
        ready = false
        table.open("discard", { only: seat.riichi ? can((t, i) => i === all.length - 1) : can((t) => o.discard.includes(t)) })
        buttons(list).then(chosen)
      }
      const chosen = (k) => {
        if (k === "tsumo" || k === "nine") return done({ type: k })
        if (k.startsWith("ankan") || k.startsWith("add")) { const type = k.startsWith("add") ? "add" : "ankan"; return done({ type, t: tileOf(Number(k.slice(type.length))) }) }
        ready = true
        note = ""
        table.open("discard", { only: can((t) => o.riichi.includes(kindOf(t))) })
        buttons([["no", "先不立直", "plain"]], `<p class="ask-line">打哪张立直？</p>`).then(free)
        focus()
      }
      const done = (a) => { table.open(null); asks.onclick = null; note = ""; ok(a) }
      table.onDiscard = (t, info) => { from = info.from; done({ type: "discard", t, drawn: info.drawn, riichi: ready }) }
      table.onLift = (i, on) => { if (!on) say(ready ? "打它就不听牌了。" : seat.riichi ? "立直以后，只能打刚摸到的牌。" : `这叫食替：刚吃碰完，这一巡不能打${T(all[i])}。`) }
      if (quick) { asks.innerHTML = `<p class="why">${note ? rich(note) : ""}</p>`; sleep(calm() ? 200 : 520).then(() => { if (!gone) { from = table.buttons.at(-1)?.firstElementChild.getBoundingClientRect(); done({ type: "discard", t: seat.drawn, drawn: true }) } }) } else free()
      const focus = () => { if (keys) (asks.querySelector(".btn") ?? table.rack.querySelector(".tile[tabindex='0']"))?.focus({ preventScroll: true }) }
      if (!quick) focus()
    })
  }
  // ---------- 别人打的牌，要不要 ----------
  async function claim(o) {
    if (noCall && !o.ron) return { type: "pass" }
    const uses = [...o.pon.map((u) => ["pon", "碰", u]), ...o.chi.map((u) => ["chi", "吃", u])], many = (type) => uses.filter((x) => x[0] === type).length > 1
    const list = [...(o.ron ? [["ron", o.how === "discard" ? "荣" : "抢杠"]] : []), ...uses.map(([type, name, u], i) => [`use${i}`, `${name}${many(type) ? tiles(sortTiles(u)) : ""}`]), ...(o.kan ? [["kan", "杠"]] : []), ["pass", "过", "plain"]]
    const promise = buttons(list, `<p class="ask-line">${WHO[(o.from - me + 4) % 4]}${o.how === "discard" ? "打出" : "杠"}${tiles([o.t], 30)}</p>`)
    if (keys) asks.querySelector(".btn").focus({ preventScroll: true })
    const k = await promise
    asks.onclick = null
    note = ""
    if (k.startsWith("use")) { const [type, , use] = uses[Number(k.slice(3))]; return { type, use } }
    return { type: k }
  }
  // 别人刚打出来的牌，能凑齐却不能和：一句话说清原因
  function whyNotRon(o) {
    if (!o?.why.ron) return ""
    const list = (o.why.kinds ?? []).slice(0, 3).map(T).join("")
    if (o.why.ron === "没有役") return `${T(o.t)}凑齐了，可是没有役，不能荣和。`
    if (o.why.ron.includes("自己打过")) return `${T(o.t)}不能荣和，振听：听的牌里，${list}自己打过。`
    return o.why.ron.includes("立直后") ? `${T(o.t)}不能荣和，振听：立直以后放过了${list}，只能自摸。` : `${T(o.t)}不能荣和，振听：这一巡刚放过${list}，自己再摸一张才解除。`
  }
  // 点一下刚打出来的那张：为什么不能鸣
  grid.addEventListener("click", (e) => {
    const g = m.round
    if (!e.target.closest(".chip.just") || !g.pending || g.pending.from === me || g.over) return
    const o = g.all.find((x) => x.p === me), k = kindOf(o.t), c = countOf(g.seats[me].hand), chi = k < 27 && [[-2, -1], [-1, 1], [1, 2]].some(([a, b]) => (k % 9) + a >= 0 && (k % 9) + b < 9 && c[k + a] && c[k + b])
    say(whyNotRon(o) || (g.seats[me].riichi ? "立直以后不能吃碰。" : !g.left ? "最后一张打出来的牌，不能吃碰。" : chi && (g.pending.from + 1) % 4 !== me ? "只能吃上家打的牌。" : o.pon.length || o.chi.length ? `刚才能鸣${T(o.t)}，已经过了。` : `手里没有两张能和${T(o.t)}配成一组。`))
  })

  // ---------- 陪练 ----------
  const chips = (name, list) => `<div class="chips" role="group">${list.map((x, i) => `<button type="button" class="chip-btn" data-${name}="${i}" aria-pressed="false">${x}</button>`).join("")}</div>`
  // 最后一局：配牌一看完，先算好要多少点
  async function aim() {
    const g = m.round, r = game.rounds.at(-1)
    if (!["coach", "last"].includes(game.mode) || r.goal !== undefined || !lastRound(game, r.setup) || g.seats[me].river.length || g.seats[me].melds.length) return
    const s = openScene(sceneOf(g, me)), q = goalAsk({ scores: s.scores, honba: s.honba ?? 0, sticks: s.sticks ?? 0, seat: s.seat }, me)
    if (!q) return
    if (narrow()) paint({ brief: true })
    asks.innerHTML = ""
    coach.hidden = false
    coach.innerHTML = `<p class="coach-ask">${q.ask}</p>${chips("g", q.options)}<div class="coach-more"></div>`
    await new Promise((ok) => (coach.onclick = (e) => {
      const b = e.target.closest("button")
      if (b && b.dataset.g === undefined) return ok()
      if (!b || r.goal !== undefined) return
      const i = Number(b.dataset.g)
      r.goal = i === q.right ? 1 : 0
      save()
      coach.querySelectorAll("[data-g]").forEach((x, j) => { x.setAttribute("aria-pressed", String(j === i)); x.classList.toggle("right", j === q.right); x.classList.toggle("wrong", j === i && i !== q.right) })
      coach.querySelector(".coach-more").innerHTML = `<p class="coach-say">${q.text}</p><button type="button" class="btn">记住了</button>`
      coach.querySelector(".coach-more .btn").focus({ preventScroll: true })
    }))
    coach.hidden = narrow() || game.mode === "last"
    if (!coach.hidden) coach.innerHTML = `<p class="coach-say">${q.text}</p>`
    paint()
  }
  async function plan() {
    const g = m.round, r = game.rounds.at(-1)
    if (game.mode !== "coach" || r.plan || g.seats[me].river.length || g.seats[me].melds.length) return
    if (narrow()) paint({ brief: true })
    asks.innerHTML = ""
    coach.hidden = false
    coach.innerHTML = `<p class="coach-ask">这一局想做什么役？</p>${chips("y", YAKU)}<p class="coach-ask">眼下谁最危险？</p>${chips("w", ["还看不出来", "下家", "对家", "上家"])}<button type="button" class="btn" disabled>就这么打</button>`
    const got = { y: [], w: null }, go = coach.querySelector(".btn")
    await new Promise((ok) => (coach.onclick = (e) => {
      const b = e.target.closest("button")
      if (!b) return
      if (b === go) return ok()
      if (b.dataset.y) { const i = Number(b.dataset.y); got.y = got.y.includes(i) ? got.y.filter((x) => x !== i) : [...got.y, i].slice(-2) } else got.w = Number(b.dataset.w)
      coach.querySelectorAll("[data-y]").forEach((x, i) => x.setAttribute("aria-pressed", String(got.y.includes(i))))
      coach.querySelectorAll("[data-w]").forEach((x, i) => x.setAttribute("aria-pressed", String(got.w === i)))
      go.disabled = !got.y.length || got.w === null
    }))
    r.plan = { yaku: got.y.map((i) => YAKU[i]), who: got.w }
    coach.innerHTML = `<p class="coach-say">这一局想做：${r.plan.yaku.join("、")}。</p>`
    coach.hidden = narrow()
    save()
    paint()
  }
  // 刚听牌：先自己写出听什么
  async function writeWaits() {
    const g = m.round, r = game.rounds.at(-1), s = g.seats[me]
    if (game.mode !== "coach" || g.over || rawShanten(countOf(s.hand), s.melds.length) !== 0) return
    const list = readyWaits(g, me, rules), key = list.map((x) => x.kind).join()
    if (!list.length || r.wrote === key) return
    r.wrote = key
    const near = [...new Set(s.hand.map(kindOf).filter((k) => k < 27).map((k) => Math.floor(k / 9)))], kinds = [...Array(34).keys()].filter((k) => (k < 27 ? near.includes(Math.floor(k / 9)) : s.hand.some((t) => kindOf(t) === k)))
    if (narrow()) paint({ brief: true })
    asks.innerHTML = ""
    coach.hidden = false
    coach.innerHTML = `<p class="coach-ask">听牌了。听什么？</p><div class="palette small" role="group" aria-label="选出能和的牌">${kinds.map((k, i) => `<button type="button" class="tile" data-k="${k}" aria-pressed="false" aria-label="${nameOf(tileOf(k))}">${tileArt(tileOf(k), "flat", i)}</button>`).join("")}</div><button type="button" class="btn" disabled>就这些</button>`
    const got = new Set(), go = coach.querySelector(".btn")
    await new Promise((ok) => (coach.onclick = (e) => {
      const b = e.target.closest("button")
      if (b === go) return ok()
      if (!b) return
      const k = Number(b.dataset.k)
      got.has(k) ? got.delete(k) : got.add(k)
      b.classList.toggle("good", got.has(k))
      b.setAttribute("aria-pressed", String(got.has(k)))
      go.disabled = !got.size
    }))
    const miss = list.filter((x) => !got.has(x.kind)), wrong = [...got].filter((k) => !list.some((x) => x.kind === k)), own = list.some((x) => x.own), none = list.every((x) => !x.yaku)
    ;(r.waits ??= []).push(miss.length || wrong.length ? 0 : 1)
    coach.innerHTML = `<p class="coach-say">${rich(`${miss.length || wrong.length ? `${wrong.length ? `${wrong.map(T).join("")}和不了。` : ""}${miss.length ? `漏了${miss.map((x) => T(x.kind)).join("")}。` : ""}` : "都对。"}听的是${list.map((x) => T(x.kind)).join("")}，还剩 ${list.reduce((n, x) => n + x.left, 0)} 张。${own ? "有一张自己打过，振听，只能自摸。" : none ? "可是没有役，和不了。" : ""}`)}</p>${narrow() ? `<button type="button" class="btn">接着打</button>` : ""}`
    if (narrow()) { await new Promise((ok) => (coach.querySelector(".btn").onclick = ok)); coach.hidden = true }
    save()
    paint()
  }

  // ---------- 喊一声 ----------
  const SHOUT = { chi: "吃", pon: "碰", kan: "杠", ankan: "杠", add: "杠" }
  async function shout(events) {
    for (const e of events) {
      const text = e.type === "call" || e.type === "kan" ? SHOUT[e.how] : e.type === "discard" && e.riichi ? "立直" : null
      if (e.type === "discard") sound("tile")
      if (!text) continue
      if (e.riichi) sound("stick")
      if (e.p === me) continue
      const el = document.createElement("span")
      el.className = `shout p${(e.p - me + 4) % 4}`
      el.textContent = text
      table.above.querySelector(".felt-in")?.append(el)
      await sleep(calm() ? 500 : 760)
      el.remove()
    }
  }

  // ---------- 一局打完 ----------
  async function settle() {
    const g = m.round, { over } = g, first = !game.rounds.at(-1).done
    let fresh = []
    if (first) {
      game.rounds.at(-1).done = true
      const wins = over.type === "win" ? over.wins : []
      deals = wins.some((w) => w.from === me) ? (game.deals ?? 0) + 1 : over.type === "win" || !over.abort ? 0 : game.deals ?? 0
      game.deals = deals
      const mine = wins.find((w) => w.p === me)
      if (mine && !lab) fresh = record(mine, g)
      save()
      paint()
      const words = wins.length ? wins.map((w) => [w.p, w.from === null ? "自摸" : "荣"]) : []
      for (const [p, text] of words) { const el = document.createElement("span"); el.className = `shout p${(p - me + 4) % 4}`; el.textContent = text; table.above.querySelector(".felt-in")?.append(el) }
      await sleep(calm() ? 400 : words.length ? 950 : 700)
      if (gone) return
    }
    grid.hidden = true
    coach.hidden = true
    $(".play-tools").hidden = true
    after.hidden = false
    const quiet = deals >= 2 && setting("mood"), mine = over.type === "win" && over.wins.find((w) => w.p === me), made = lab && mine && mine.r.yaku.filter((y) => lab.goal.includes(y.name)).map((y) => y.name)
    after.innerHTML = `${lab ? `<p class="big lab-end">${made?.length ? `做成了，${made.join("、")}。` : mine ? "和了，不过不是原来想做的那副。能及时转弯，也很好。" : "牌摸完了，这次没做成。平时也常常这样。"}</p>` : ""}${lab && !mine ? "" : settleHtml(g, me, { fresh })}${quiet ? `<div class="mood"><p>先喝口水，还是看看那一手？</p><button type="button" class="link" data-a="look">看看那一手</button><button type="button" class="link" data-a="hush">以后不用问</button></div><div class="look" hidden></div>` : ""}<div class="acts">${lab ? `<button type="button" class="btn" data-a="again">再来一副</button><a class="btn plain" href="#/lab">换一种</a>` : `<button type="button" class="btn" data-a="next">${isLast(m) ? "看结果" : "下一局"}</button>`}</div>`
    scrollTo({ top: 0 })
    const list = after.querySelectorAll(".step").length
    after.querySelector(".acts").style.setProperty("--i", list)
    after.querySelector(".acts .btn").focus({ preventScroll: true })
    await new Promise((ok) => (after.onclick = async (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a
      if (!a) return void after.querySelector(".settle")?.classList.add("fast")
      if (a === "next") return ok()
      if (a === "again") return go(`#/lab/${lab.id}`)
      if (a === "hush") { setSetting("mood", false); return void after.querySelector(".mood").remove() }
      const { lookBack } = await import("./look.js"), box = after.querySelector(".look")
      box.hidden = false
      box.innerHTML = lookBack(game, game.rounds.length - 1, rules)
      e.target.remove()
      box.scrollIntoView({ block: "nearest", behavior: calm() ? "auto" : "smooth" })
    }))
    after.onclick = null
    after.hidden = true
    grid.hidden = $(".play-tools").hidden = false
  }
  // 第一次做出来的役，图鉴里点亮
  function record(w, g) {
    const names = w.r.yaku.map((y) => y.name).filter((n) => !state().book[n])
    if (names.length) keep((s) => { for (const n of names) s.book[n] = { day: today(), tiles: w.tiles.join(""), melds: w.melds.map((x) => ({ type: x.type, tiles: x.tiles, from: x.from })), win: w.t, round: m.name, total: w.r.pay.total } })
    return names
  }

  async function finish() {
    const { over } = await import("./over.js")
    if (gone) return
    grid.hidden = true
    after.hidden = false
    $(".play-tools").hidden = true
    $(".where").textContent = ""
    await over(after, game, rules, { alive: () => !gone })
  }

  // ---------- 一步一步往前走 ----------
  async function run() {
    paint({ draw: true })
    if (lab) { coach.hidden = false; coach.innerHTML = `<p class="coach-ask">${lab.name}</p><p class="coach-say">${lab.tip}</p><p class="small">这样的起手，平时大约每 ${lab.every} 局才有一次。</p>` }
    while (!gone) {
      const g = m.round
      if (g.over) {
        await settle()
        if (gone) return
        if (!m.next()) return finish()
        noCall = false
        $("[data-s=call]").checked = false
        coach.hidden = true
        save()
        paint({ draw: true })
        continue
      }
      const mine = m.mine, bots = think(g, m.bots, game.levels, rules, game.length)
      let own = null
      if (mine) {
        if (mine.kind === "turn") await aim(), await plan()
        if (gone) return
        own = await (mine.kind === "turn" ? myTurn(mine) : claim(mine))
      } else asks.innerHTML = `<p class="why">${note ? rich(note) : ""}</p>`
      const map = await bots
      if (lab) for (const p of m.bots) map[p] = calmly(g, p, map[p])
      if (gone) return
      if (own) map[me] = own
      else await wait(g.wants[0].kind === "claim" ? 120 : 420)
      if (gone) return
      const at = g.events.length, t = g.pending
      m.reply(map)
      save()
      const fresh = g.events.slice(at), o = g.pending !== t && g.all.find((x) => x.p === me)
      note = o && g.pending.from !== me ? whyNotRon(o) : own ? "" : note
      paint({ draw: g.wants[0]?.kind === "turn" && g.wants[0].p === me })
      await shout(fresh)
      if (gone) return
      if (own?.type === "discard") await writeWaits()
    }
  }

  $(".play-tools").onchange = (e) => {
    const k = e.target.dataset.s, on = e.target.checked
    if (k === "call") return void (noCall = on)
    setSetting(k, on)
    if (k === "drops") root.classList.toggle("no-drop", !on)
    if (k === "sort" && m.mine?.kind !== "turn") paint()
    if (k === "sound" && on) sound("tile")
  }
  $(".lookup").onclick = async () => { const { openList } = await import("./yaku-list.js"); if (!gone && !root.querySelector("dialog[open]")) openList(root) }
  $(".quit").onclick = (e) => {
    const b = e.target
    if (lab) return go("#/lab")
    if (b.dataset.sure) { keepNow(null); return go("#/play") }
    b.dataset.sure = 1
    b.textContent = "这场不记了，确定？"
    setTimeout(() => { if (b.isConnected) delete b.dataset.sure, (b.textContent = "不打了") }, 4000)
  }
  void run().catch((e) => { console.error(e); app.insertAdjacentHTML("beforeend", `<p class="trouble">牌局出了点问题。刷新页面，可以从刚才那一步接着打。</p>`) })
  return { title: lab ? "大牌体验室" : "对局", destroy: () => { gone = true; hangUp() } }
}
const isLast = (m) => m.peek().end !== undefined
// 只陪着打牌：不和、不立直、不鸣
function calmly(g, p, a) {
  if (g.wants[0].kind === "claim") return { type: "pass" }
  return a.type === "discard" ? { ...a, riichi: false } : { type: "discard", t: g.seats[p].drawn, drawn: true }
}
export { room }
