// 从头走一遍：一场牌，自己的每一步都看一遍。打对的直接往下走，要改的先重新选一次，再看差在哪里、为什么。
import { load } from "./data.js"
import { roundName } from "./game/engine.js"
import { GRADES, LINES, sameAct } from "./game/grade.js"
import { LENGTHS, MODES } from "./game/match.js"
import { openMemo } from "./game/memo.js"
import { endOf } from "./game/moment.js"
import { sceneOf } from "./game/scene.js"
import { lastOf } from "./game/stakes.js"
import { openAt } from "./game/study.js"
import { Through } from "./game/through.js"
import { back } from "./lesson.js"
import { isFull } from "./over.js"
import { sketch } from "./pen.js"
import { rowsOf } from "./rules/rows.js"
import { openScene } from "./rules/scene.js"
import { kindOf } from "./rules/tiles.js"
import { mark, usefulRow } from "./show.js"
import { keep, rulesFor, state } from "./store.js"
import { row, Table, WHO } from "./table.js"
import { rich } from "./text.js"

const NARROW = matchMedia("(max-width: 720px)"), T = (t) => `<${t}>`, CALL = { pon: "碰", chi: "吃", kan: "杠", ankan: "暗杠", add: "加杠", ron: "荣和", tsumo: "自摸", nine: "宣布九种九牌", pass: "放过" }
const act = (a) => (a.type === "discard" ? `打${T(a.t)}${a.riichi ? "，立直" : ""}` : `${CALL[a.type]}${a.type === "ankan" || a.type === "add" ? T(a.t) : ""}`)
const did = (a) => (a.type === "discard" ? `打了${T(a.t)}${a.riichi ? "，立直" : ""}` : `${CALL[a.type]}了${a.type === "ankan" || a.type === "add" ? T(a.t) : ""}`).replace("宣布九种九牌了", "宣布了九种九牌")
// 一步画一个小记号：打对画圈，也可以画淡圈，打得不好画一道，打错了画得更重。还没算完的先点一小段
const MARKS = [(p) => p.ink(p.oval(10, 10, 5.5), "green"), (p) => p.ink(p.oval(10, 10, 4.5), "faint"), (p) => p.ink(p.curve([4, 8], [8, 12.5], [12, 8], [16, 12]), "ochre"), (p) => p.ink(p.curve([3, 7], [8, 13.5], [12, 6.5], [17, 13]), "ochre bold")]
const said = (x) => `第 ${x.turn} 巡${x.call ? "，要不要鸣" : ""}，${x.grade === undefined ? "还在算" : GRADES[x.grade]}`, drawn = (x, i) => sketch(20, 20, x.grade === undefined ? (p) => p.ink(p.line(7, 10.5, 13, 10), "faint") : MARKS[x.grade], { seed: i + 2 })
const dot = (x, i, on) => `<li><button type="button" data-r="${x.r}" data-i="${i}" data-g="${x.grade}" aria-label="${said(x)}"${on ? ` aria-current="step"` : ""}>${drawn(x, i)}</button></li>`
// 只在内容变了的时候才重画，算的过程中页面不会一直闪
const fill = (el, html) => { if (el.was !== html) el.innerHTML = el.was = html }
const bad = (x) => x.grade > 1, tell4 = (list) => { const n = [0, 1, 2, 3].map((g) => list.filter((x) => x.grade === g).length); return [`打对 ${n[0]}`, ...(n[1] ? [`也可以 ${n[1]}`] : []), ...(n[2] ? [`打得不好 ${n[2]}`] : []), ...(n[3] ? [`打错 ${n[3]}`] : [])].join("，") }

export async function page(app, { id, go }) {
  const [config, levels, pace] = await Promise.all([load("rules.json"), load("levels.json"), load("pace.json")]), find = (s) => s.games.find((g) => g.id === id) ?? s.noted.find((g) => g.id === id), saved = find(state())
  // 手记的，最后一局可能还没开始点
  const game = saved && { ...saved, rounds: saved.rounds.filter((r) => !r.log || r.log.length) }
  if (!game?.rounds.length) {
    app.innerHTML = `${back("#/play", "回到对局")}<div class="plain-page"><h1 tabindex="-1">${saved ? "这一局还没有牌" : "找不到这一场"}</h1><p>${saved ? `<a class="btn" href="#/note/${id}">接着记</a>` : "网站只留最近 50 场，更早的牌局不在了。"}</p></div>`
    return { title: "从头走一遍" }
  }
  const rules = rulesFor(config, game), { me } = game, hand = game.by === "hand", titleOf = (x) => levels.flatMap((l) => l.lessons).find((l) => l.id === x)?.title, names = game.rounds.map((r) => `${roundName(r.setup)}${r.setup.honba ? ` ${r.setup.honba} 本场` : ""}`)
  const open = (r, at, call) => { const rec = game.rounds[r]; return rec.log ? openMemo(rec, rules, me, at, call) : openAt(rec, rules, at, call) }, ends = game.rounds.map((_, r) => { const { over, seats } = open(r); return hand && over?.wins?.[0].p === me && seats[me].riichi ? (over.wins[0].from === null ? "你自摸" : "你荣和") : over && !over.memo ? endOf(over, me) : over?.wins ? `${WHO[(over.wins[0].p - me + 4) % 4]}和牌` : over ? "流局" : "记到一半" })
  const chosen = new Set(game.walk?.seen ?? []) // 要改的里面，已经重新选过的
  let now = null, timer = 0, trouble = false, gone = false, sure = false, star = null // now：{ r, i }，i 走过最后一步就是这一局的结尾；空的是整场
  app.innerHTML = `<div class="review walk"><div class="lesson-top">${back(hand ? "#/outside" : "#/play", hand ? "回到站外练习" : "回到对局")}<p class="where" role="status"></p></div><header><h1 tabindex="-1">从头走一遍</h1><p class="where-rule">${hand ? game.title : isFull(game) ? LENGTHS[game.length] : MODES[game.mode]}${game.final ? `　第${"一二三四"[game.final.rank[me] - 1]}名` : ""}</p></header><nav class="trail" aria-label="这一场的每一步"></nav><div class="room"></div></div>`
  const $ = (c) => app.querySelector(c), box = $(".walk"), room = $(".room"), trail = $(".trail"), where = $(".where")
  const run = new Through(game, rules, pace, { have: { ...game.walk?.got }, tell: (x) => { later(); note(); if (now && !x && !trail.querySelector(".trace")) drawTrail(); fresh(); if (now && (x ? x === current() : !view)) show() } })
  run.done.catch((e) => { console.warn(e); trouble = true; run.stop(); note(); if (!now || !current()) room.innerHTML = `<p class="trouble">这一页要用的引擎没有下载下来。检查一下网络，再刷新这一页。</p>` })
  let here = game.walk?.at // 上次看到哪里
  const list = (r) => run.rounds[r], current = () => (now ? list(now.r)?.[now.i] : null), all = () => run.steps

  // ---------- 存起来 ----------
  const save = () => { clearTimeout(timer); timer = 0; const steps = all(), ready = steps.length && !run.waiting.length && run.rounds.every(Boolean); keep((s) => { const g = find(s); if (g) g.walk = { got: run.have, seen: [...chosen], ...(here ? { at: here } : {}), ...(ready ? { sum: [0, 1, 2, 3].map((k) => steps.filter((x) => x.grade === k).length) } : g.walk?.sum ? { sum: g.walk.sum } : {}) } }) }
  const later = () => { timer ||= setTimeout(save, 1500) }
  const note = () => {
    const left = run.rounds.filter((x) => !x).length, n = run.waiting.length
    where.textContent = trouble ? "" : left ? `正在比对，还有 ${left} 局` : n ? `还有 ${n} 步在重新洗牌` : ""
  }

  // ---------- 上面的一排：哪一局、哪一步 ----------
  function drawTrail() {
    trail.hidden = !now
    if (!now) return
    const steps = list(now.r), held = trail.contains(document.activeElement)
    trail.innerHTML = `<div class="trail-rounds" role="group" aria-label="哪一局"><button type="button" data-all>整场</button>${names.map((n, r) => `<button type="button" data-r="${r}" aria-pressed="${r === now.r}">${n}</button>`).join("")}</div>${steps ? `<ol class="trace">${steps.map((x, i) => dot(x, i, i === now.i)).join("")}</ol>` : ""}`
    for (const c of ["[aria-pressed=true]", "[aria-current]"]) trail.querySelector(c)?.scrollIntoView?.({ block: "nearest", inline: "center" })
    if (held) trail.querySelector("[aria-current], [aria-pressed=true]").focus()
  }
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button")
    if (!b) return
    if (b.hasAttribute("data-all")) return to(null)
    // 手牌也是按钮，只认上面那一排和整场图里的
    if (b.closest(".trace")) return to({ r: +b.dataset.r, i: +b.dataset.i })
    if (b.closest(".trail-rounds")) return to({ r: +b.dataset.r, i: 0 })
    const go = { prev: () => move(-1), next: () => move(1), fix: () => to(nextBad()), first: () => to(here && list(here.r)?.[here.i] ? here : { r: 0, i: 0 }), good: () => { const x = praise(); to({ r: x.r, i: list(x.r).indexOf(x) }) }, look: () => { chosen.add(key()); later(); show() }, drop: () => { if (sure) return drop(); sure = true; front() } }[b.dataset.a]
    go?.()
  })
  const drop = () => { run.stop(); clearTimeout(timer); gone = true; keep((s) => { s.noted = s.noted.filter((g) => g.id !== id) }); location.hash = "#/outside" }
  const onKey = (e) => { if (!now || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.("input, select, textarea, dialog, .rack")) return; const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) e.preventDefault(), move(d) }
  document.addEventListener("keydown", onKey)
  // 又算完一步：把画着它的记号换掉
  function fresh() {
    for (const b of box.querySelectorAll("[data-g]")) { const x = list(+b.dataset.r)[b.dataset.i]; if (b.dataset.g !== String(x.grade)) (b.dataset.g = x.grade), b.setAttribute("aria-label", said(x)), (b.innerHTML = drawn(x, +b.dataset.i)) }
    if (now) { const b = room.querySelector("[data-a=fix]"); if (b) b.hidden = !nextBad() } else front()
  }
  function to(x) {
    const turned = !now !== !x
    now = x
    view = null
    if (now) (here = now), (run.focus = { r: now.r, at: current()?.at ?? 0 })
    drawTrail()
    now ? show() : front()
    later()
    // 整场和一步之间来回：从头看起，焦点也别丢
    if (turned) now && NARROW.matches ? trail.scrollIntoView() : scrollTo(0, 0), now ? room.querySelector("[data-a=next]").focus({ preventScroll: true }) : $("h1").focus({ preventScroll: true })
  }
  function move(d) {
    const { r, i } = now, n = list(r)?.length ?? 0
    if (d > 0) to(i < n ? { r, i: i + 1 } : game.rounds[r + 1] ? { r: r + 1, i: 0 } : null)
    else to(i > 0 ? { r, i: i - 1 } : r > 0 ? { r: r - 1, i: list(r - 1)?.length ?? 0 } : null)
  }
  const nextBad = (from = now) => { const steps = all().filter(bad), after = from && steps.find((x) => x.r > from.r || (x.r === from.r && list(x.r).indexOf(x) > from.i)), x = after ?? (from ? null : steps[0]); return x && { r: x.r, i: list(x.r).indexOf(x) } }
  const key = (x = current()) => `${x.r}.${x.at}${x.call ? "c" : ""}`

  // ---------- 整场 ----------
  // 打得好的一手：和电脑选得一样，又不是谁都会这样打的
  const praise = () => all().filter((x) => x.grade === 0 && (x.why.skill >= 2 || !x.same)).sort((a, b) => (b.why.skill ?? 5) - (a.why.skill ?? 5))[0]
  function front() {
    const steps = all(), good = run.rounds.every(Boolean) ? (star ??= praise()) : null, fixes = steps.filter(bad), tags = Object.entries(fixes.reduce((m, x) => ((m[x.why.tag] = [...(m[x.why.tag] ?? []), x]), m), {})).filter(([k]) => k).sort((a, b) => b[1].length - a[1].length), lesson = tags[0] && Object.entries(tags[0][1].reduce((m, x) => ((m[x.why.lesson] = (m[x.why.lesson] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1])[0][0], ready = run.rounds.every(Boolean) && !run.waiting.length
    if (!room.querySelector(".walk-front")) room.innerHTML = `<div class="walk-front"><section class="praise" hidden></section>
      <section><p class="big walk-sum"></p><ul class="walk-map">${names.map((n, r) => `<li><p><b>${n}</b><span>${ends[r]}</span></p><div class="way" data-way="${r}"><span class="todo">还没比到</span></div></li>`).join("")}</ul>
        <p class="walk-tags"></p><div class="acts"></div>
        <details class="fold"><summary>这些是怎么评的</summary><p class="small">每一步只看当时看得见的牌，和进阶电脑的选择比。选得不一样，就把看不见的牌重新洗几百到一千多次，两种都打到底，按名次折算差多少：差 ${LINES[0]} 点以上算打得不好，${LINES[1]} 点以上算打错了，再少的、分不清的算也可以。换成更强的四家来打，「打错了」照样站得住，「打得不好」的差距会小一些，有的就分不出高下了。都是参考，和课程里的攻守起点表也可能不同。</p></details></section></div>`
    const at = (c) => room.querySelector(c)
    at(".praise").hidden = !good
    if (good) fill(at(".praise"), `<p class="praise-top">这一手打得好　${names[good.r]}第 ${good.turn} 巡</p><p class="big">${rich(textOf(good))}</p><button type="button" class="link" data-a="good">看这一手</button>`)
    fill(at(".walk-sum"), steps.length ? `${ready ? "一共" : "已经看完"} ${steps.filter((x) => x.grade !== undefined).length} 步：${tell4(steps)}。` : "正在把每一步和进阶电脑比一遍。")
    for (const el of room.querySelectorAll("[data-way]")) { const l = list(+el.dataset.way); if (l && !el.querySelector(".trace")) el.innerHTML = l.length ? `<ol class="trace">${l.map((x, i) => dot(x, i)).join("")}</ol>` : `<span class="todo">没有要自己决定的</span>` }
    fill(at(".walk-tags"), tags.length ? `要改的 ${fixes.length} 步：${tags.map(([k, l]) => `${k} ${l.length}`).join("，")}。${titleOf(lesson) ? `<a class="link" href="#/lesson/${lesson}">课程：${titleOf(lesson)}</a>` : ""}` : "")
    fill(at(".acts"), `<button type="button" class="btn" data-a="first">${here ? "接着上次看" : "从第一步走起"}</button>${fixes.length ? `<button type="button" class="btn plain" data-a="fix">只看要改的</button>` : ""}${hand ? `<a class="btn plain" href="#/note/${id}">接着记</a><button type="button" class="btn plain" data-a="drop">${sure ? "真的删掉？" : "删掉这一场"}</button>` : ""}`)
  }

  // ---------- 一步 ----------
  let view = null, table = null
  const textOf = (x) => {
    const said = x.why.text, best = act(x.b), named = x.b.type === "discard" && said.includes(T(x.b.t))
    if (x.same) return said
    if (x.grade === 0) return `电脑会${best}。可是重新洗牌 ${x.got.n} 次，你这样打平均还多 ${Math.abs(x.got.loss)} 点。`
    const head = named ? "" : `电脑会${best}。`
    if (x.grade === 1 && x.why.key !== "same") return `${head}${said}${!x.got.n ? "不过现在差别还不大。" : x.got.loss < LINES[0] / 2 ? `不过重新洗牌打到底，平均只差 ${Math.abs(x.got.loss)} 点，分不出高下。` : `重新洗牌打到底，平均差 ${x.got.loss} 点。不算多，换一批对手就可能分不出了。`}`
    return head + said
  }
  function frame() {
    room.innerHTML = `<div class="pick-hand"><div class="talk" aria-live="polite"></div><div class="walk-table"><div class="stage"></div><div class="walk-go"><button type="button" class="btn plain" data-a="prev">上一步</button><button type="button" class="btn" data-a="next">下一步</button><button type="button" class="btn plain" data-a="fix">下一个要改的</button></div></div><div class="walk-more"></div></div>`
    table = new Table(room.querySelector(".stage"), { onDiscard: (t, info) => pick({ type: "discard", t, drawn: info.drawn, riichi: false }), onLift: (i, on) => { if (!on) room.querySelector(".question").textContent = "这张现在不能打。" } })
  }
  function show(again = null) {
    if (!room.querySelector(".walk-table")) frame()
    const { r, i } = now, steps = list(r), talk = room.querySelector(".talk"), more = room.querySelector(".walk-more"), x = steps?.[i]
    more.innerHTML = ""
    room.querySelector("[data-a=fix]").hidden = !nextBad()
    room.querySelector("[data-a=next]").textContent = steps && i >= steps.length ? (game.rounds[r + 1] ? "下一局" : "看整场") : "下一步"
    if (!steps) { view = null; talk.innerHTML = `<p class="question">正在比这一局。</p>`; table.set({ hand: [], round: names[r] }); return }
    if (!x) return roundEnd(r, steps, talk)
    const g = open(r, x.at, x.call), raw = sceneOf(g, me, { just: x.call }), s = openScene(raw), from = x.call ? g.pending : null
    view = x
    table.set(s)
    table.open(null)
    const name = `<p class="moment-name">${names[r]}第 ${x.turn} 巡${from ? `　${WHO[(from.from - me + 4) % 4]}打出 ${row([from.t], { size: 24 })}` : ""}</p>`, spot = (a) => (a.type !== "discard" ? -1 : a.drawn && s.drawn === a.t ? table.tiles.length - 1 : table.tiles.indexOf(a.t))
    if (x.grade === undefined) {
      if (spot(x.a) >= 0) table.mark({ [spot(x.a)]: "warn" })
      talk.innerHTML = `${name}<p class="question">${rich(`你${did(x.a)}。`)}</p><p>和电脑选的不一样。正在重新洗牌，看看差多少。</p>`
      return
    }
    // 要改的先盖住答案，重新选一次
    if (bad(x) && !chosen.has(key(x))) return choose(x, g, talk, name)
    const marks = {}
    if (spot(x.b) >= 0) marks[spot(x.b)] = "good"
    if (!x.same && bad(x) && spot(x.a) >= 0) marks[spot(x.a)] = "warn"
    table.mark(marks)
    table.lifted = spot(x.a)
    table.buttons[table.lifted]?.classList.add("up")
    talk.innerHTML = `${name}${again ?? ""}<p class="verdict v${x.grade}">${mark(!bad(x))}<span>${GRADES[x.grade]}</span><small class="kind">参考</small></p><p class="walk-why">${rich(`你${did(x.a)}。${textOf(x)}`)}</p>`
    more.innerHTML = `${x.same ? "" : versus(x, r)}${uses(x, s)}${bad(x) && titleOf(x.why.lesson) ? `<div class="then-acts"><a class="link" href="#/lesson/${x.why.lesson}">课程：${titleOf(x.why.lesson)}</a>${hand || x.a.type !== "discard" ? "" : `<button type="button" class="link" data-a="split">从这里换一张重打</button>`}</div>` : ""}`
    more.querySelector("[data-a=split]")?.addEventListener("click", () => go(`#/parallel/${id}`, { r, at: x.at }))
  }
  // 两种打法放在一起比：左边你的，右边电脑的
  function versus(x, r) {
    const head = (a) => (a.type === "discard" ? `打${row([a.t], { size: 26 })}${a.riichi ? "立直" : ""}` : `${CALL[a.type]}${a.use ? row(a.use, { size: 22 }) : ""}`), pct = (n) => `${n < 1 ? (n ? "不到 1" : 0) : Math.round(n)}%`, last = game.rounds[r].setup.wind * 4 + game.rounds[r].setup.kyoku >= lastOf(game.length)
    const rows = [...(x.risk && Math.max(...x.risk) >= 1 ? [["这张点炮", x.risk, pct, -1]] : []), ...(x.points?.every(Boolean) && Math.abs(x.points[0] - x.points[1]) > 200 ? [["和了大约", x.points, (n) => `${n} 点`, 1]] : []), ...(x.sim ? [["这一局和牌", x.sim.win, pct, 1, 3], ["这一局点炮", x.sim.deal, pct, -1, 3], last ? ["最后名次", x.sim.rank, (n) => n.toFixed(2), -1, 0.03] : ["平均得失", x.sim.pts, (n) => `${n > 0 ? "+" : ""}${n}`, 1, 100]] : [])]
    if (!rows.length) return ""
    const better = (v, i, sign, least = 0.5) => (v[i] - v[1 - i]) * sign >= least // 差得太小的，不说谁好
    return `<table class="chart versus"><thead><tr><td></td><th scope="col">你${head(x.a)}</th><th scope="col">电脑${head(x.b)}</th></tr></thead><tbody>${rows.map(([n, v, f, sign, least]) => `<tr><th scope="row">${n}</th>${v.map((y, i) => `<td class="${better(v, i, sign, least) ? "green" : ""}">${f(y)}</td>`).join("")}</tr>`).join("")}</tbody></table>${x.sim ? `<p class="small">看不见的牌重新洗了 ${x.got.n} 次，两种都打到底。${bad(x) ? `折算下来大约亏 ${x.got.loss} 点。` : ""}</p>` : ""}`
  }
  // 打完能进哪些牌
  function uses(x, s) {
    if (x.a.type !== "discard" || x.b.type !== "discard") return ""
    const rows = rowsOf(s, rules), at = (a) => rows.find((y) => y.discard === kindOf(a.t)), w = at(x.b), m = at(x.a), card = (y, a, tone, tag) => usefulRow({ ...y, tile: a.t, tone, tag })
    if (!w || w.shanten < 0) return ""
    const html = `<div class="uses">${card(w, x.b, "best", x.same ? "" : "电脑")}${x.same || !m || kindOf(x.a.t) === kindOf(x.b.t) ? "" : card(m, x.a, "mine", "你打的")}</div>`
    // 说的就是进张时直接摆出来；离得太远、或者说的是别的，就收起来
    return w.shanten < 3 && !x.risk && (x.same || (bad(x) && ["进张", "打点"].includes(x.why.tag))) ? html : `<details class="fold"><summary>进张各有多少</summary>${html}</details>`
  }

  // ---------- 重新选一次 ----------
  function choose(x, g, talk, name) {
    const o = g.wants.find((y) => y.p === me), seen = `<div class="acts"><button type="button" class="link" data-a="look">直接看</button></div>`
    if (x.kind === "cut") {
      talk.innerHTML = `${name}<p class="question">这一步可以更好。再选一次，打哪张？</p>${seen}`
      return void table.open("discard", { only: new Set(table.tiles.flatMap((t, i) => (o.discard.includes(t) ? [i] : []))) })
    }
    const picks = x.kind === "riichi" ? [["立直", { ...x.b, riichi: true }], ["默听", { ...x.b, riichi: false }]]
      : x.kind === "call" ? [["放过", { type: "pass" }], ...o.pon.map((use) => ["碰", { type: "pon", use }]), ...o.chi.map((use) => ["吃", { type: "chi", use }]), ...(o.kan ? [["杠", { type: "kan" }]] : [])]
      : x.kind === "win" ? [["和", { type: o.kind === "claim" ? "ron" : "tsumo" }], ["不和", x.a.type === "ron" || x.a.type === "tsumo" ? x.b : x.a]]
      : [["杠", ["ankan", "add"].includes(x.a.type) ? x.a : x.b], ["不杠", ["ankan", "add"].includes(x.a.type) ? x.b : x.a]]
    talk.innerHTML = `${name}<p class="question">${rich(`这一步可以更好。${x.kind === "riichi" ? `打${T(x.b.t)}听牌了，立直吗？` : x.kind === "call" ? `${T(o.t)}要不要？` : x.kind === "win" ? "能和了，和不和？" : "杠不杠？"}`)}</p><div class="chips">${picks.map(([n, a], i) => `<button type="button" class="chip-btn" data-k="${i}">${n}${a.use && picks.length > 2 ? row(a.use, { size: 24 }) : ""}</button>`).join("")}</div>${seen}`
    talk.querySelector(".chips").onclick = (e) => { const b = e.target.closest("[data-k]"); if (b) e.stopPropagation(), pick(picks[b.dataset.k][1]) }
  }
  async function pick(a) {
    const x = view, plain = { ...a, riichi: false }, hit = sameAct(a, x.b) || (x.kind === "cut" && sameAct(plain, { ...x.b, riichi: false })), old = sameAct(a, x.a) || (x.kind === "cut" && sameAct(plain, { ...x.a, riichi: false }))
    chosen.add(key(x))
    later()
    const line = (good, text) => `<div class="say ${good ? "good" : "slip"}">${mark(good)}<div><p>${rich(text)}</p></div></div>`
    if (hit) return show(line(true, "这次选对了。"))
    if (old) return show(line(false, "和当时选的一样。"))
    // 第三种：也问一问它怎么样
    const y = await run.ask(x, a).catch(() => null)
    if (view !== x || !room.isConnected) return
    const fine = !y || y.same || !y.prior || y.prior.mean < 180
    show(line(fine, fine ? `${act(a)}也可以，和电脑选的差不多。` : `${act(a)}也不够好。${y.why.text}`))
  }

  // ---------- 一局的结尾：结果是结果，打得好不好另外算 ----------
  function roundEnd(r, steps, talk) {
    const g = open(r), fixes = steps.filter(bad)
    view = null
    table.set({ ...openScene(sceneOf(g, me)), now: undefined })
    talk.innerHTML = `<p class="moment-name">${names[r]}结束</p><p class="big">${ends[r]}</p><p>${steps.length ? `这一局你做了 ${steps.length} 个决定：${tell4(steps)}。` : "这一局没有要自己决定的。"}${steps.length && !fixes.length && steps.every((x) => x.grade !== undefined) ? "没有要改的，结果怎样都不怪这几手。" : ""}</p>`
  }

  note()
  front()
  return { title: "从头走一遍", destroy: () => { run.stop(); document.removeEventListener("keydown", onKey); if (!gone) save() } }
}
