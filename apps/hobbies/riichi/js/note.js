// 记一局：在雀魂打完，对着它自己的回放，把自己看得见的牌一张一张点进来。记完就能从头走一遍。
// 只靠手点和打字，不收链接、文件和截图，也不连它们的服务器。
import { load } from "./data.js"
import { PALETTE } from "./editor.js"
import { roundName } from "./game/engine.js"
import { act, blank, guessNext, put, stage } from "./game/scribe.js"
import { sceneOf } from "./game/scene.js"
import { back } from "./lesson.js"
import { openScene } from "./rules/scene.js"
import { kindOf, sortTiles, tileOf } from "./rules/tiles.js"
import { keep, rulesFor, state, today } from "./store.js"
import { row, Table, WHO, WIND } from "./table.js"
import { nameOf, tileArt } from "./tiles.js"

const SITES = { majsoul: "雀魂", tenhou: "天凤" }, LONG = { south: "半庄", east: "东风战" }, HOW = { pon: "碰", chi: "吃", kan: "杠", ron: "和了" }, NARROW = matchMedia("(max-width: 720px)")
const ROUNDS = ["东", "南", "西"].flatMap((w, i) => [..."一二三四"].map((n, j) => [`${i * 4 + j}`, `${w}${n}局`]))

export async function page(app, { id, go, carry }) {
  const config = await load("rules.json"), game = state().noted.find((g) => g.id === id)
  if (!game || !game.rounds.length || (game.rounds.at(-1).done && !carry?.again)) return form(app, config, game, go)
  return pad(app, config, game, go)
}

// ---------- 这一局开始时的场况 ----------
function form(app, config, game, go) {
  const last = game?.rounds.at(-1)?.setup, x = last ? guessNext(last) : { wind: 0, kyoku: 0, honba: 0, sticks: 0, scores: [25000, 25000, 25000, 25000] }, seat = game ? (game.me - x.kyoku + 4) % 4 : 0
  const picks = (name, legend, map, on) => `<fieldset class="picks tight"><legend>${legend}</legend>${Object.entries(map).map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}"${String(on) === v ? " checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>`
  const num = (name, text, value) => `<label class="log-score"><span>${text}</span><input type="number" name="${name}" min="-99900" max="200000" step="100" value="${value}"></label>`, few = (name, text, value) => `<label class="pickline">${text}<input type="number" name="${name}" min="0" max="20" value="${value}"></label>`
  app.innerHTML = `${back("#/outside", "回到站外练习")}<h1 class="page-title" tabindex="-1">${game ? "接着记下一局" : "记一局"}</h1>
    ${game ? "" : `<p class="page-note">打开雀魂的回放，对着它一张一张点。别人打的来不及看，可以跳过。</p>`}
    <form class="log-form" novalidate>${game ? "" : `<div class="log-line">${picks("rules", "在哪里打的", SITES, "majsoul")}${picks("length", "打了什么", LONG, "south")}</div>`}
      <div class="log-line"><label class="pickline">哪一局<select name="round">${ROUNDS.map(([v, t]) => `<option value="${v}"${+v === x.wind * 4 + x.kyoku ? " selected" : ""}>${t}</option>`).join("")}</select></label>${game ? "" : `<label class="pickline">自风<select name="seat">${[...WIND].map((w, i) => `<option value="${i}"${i === seat ? " selected" : ""}>${w}</option>`).join("")}</select></label>`}${few("honba", "本场", x.honba)}${few("sticks", "供托的立直棒", x.sticks)}</div>
      <fieldset class="log-line four"><legend>这一局开始时，四家多少点</legend>${[0, 1, 2, 3].map((i) => num(`p${i}`, i ? WHO[i] : "你", x.scores[game ? (game.me + i) % 4 : i])).join("")}</fieldset>
      <p class="log-slip" role="alert"></p><div class="acts"><button class="btn">开始记</button>${game ? `<a class="btn plain" href="#/walk/${game.id}">不记了，从头走一遍</a><button type="button" class="btn plain" data-a="again">上一局记错了</button>` : ""}</div></form>`
  const f = app.querySelector("form")
  if (game) f.querySelector("[data-a=again]").onclick = () => go(`#/note/${game.id}`, { again: true })
  f.onsubmit = (e) => {
    e.preventDefault()
    const d = Object.fromEntries(new FormData(f)), n = Number(d.round), kyoku = n % 4, me = game ? game.me : (kyoku + Number(d.seat)) % 4, points = [0, 1, 2, 3].map((i) => Math.round(Number(d[`p${i}`]) / 100) * 100), all = points.reduce((a, b) => a + b) + Number(d.sticks) * 1000
    // 四家加供托总是 100000，对不上多半是输错了
    if (all !== 100000) return void (f.querySelector(".log-slip").textContent = `四家的点数加上供托，应该是 100000，现在是 ${all}。`)
    const scores = [0, 1, 2, 3].map((p) => points[(p - me + 4) % 4]), rec = blank({ seed: 0, wind: Math.floor(n / 4), kyoku, honba: Number(d.honba), sticks: Number(d.sticks), scores })
    const mine = game?.id ?? `h${Date.now().toString(36)}`
    keep((s) => {
      const old = s.noted.find((g) => g.id === mine)
      if (old) old.rounds.push(rec)
      else (s.noted = s.noted.filter((g) => g.rounds.some((r) => r.hand.length))), s.noted.push({ id: mine, day: today(), by: "hand", title: `${SITES[d.rules]}${LONG[d.length]}`, rules: d.rules, changes: {}, length: d.length, me, levels: [0, 1, 2, 3].map((p) => (p === me ? "me" : "normal")), rounds: [rec] })
      s.noted.splice(0, s.noted.length - 30)
    })
    go(`#/note/${mine}`)
  }
  return { title: "记一局" }
}

// ---------- 一张一张点 ----------
function pad(app, config, game, go) {
  const rules = rulesFor(config, game), { me } = game, nth = game.rounds.length - 1
  let rec = game.rounds[nth], past = [], riichi = false, kan = null, claiming = false, typed = "", now = null
  app.innerHTML = `<div class="review jot"><div class="lesson-top">${back("#/outside", "先记到这里")}<button type="button" class="btn plain" data-a="back">撤回一步</button></div><h1 class="sr" tabindex="-1">记一局</h1>
    <div class="editor"><div class="stage"></div><div class="editor-tools"><p class="question jot-ask" role="status"></p><div class="chips jot-acts"></div><div class="jot-claims"></div>
      <div class="palette ten-wide">${PALETTE.map((t, i) => `<button type="button" class="tile" data-t="${t}" aria-label="${nameOf(t)}">${tileArt(t, "flat", i)}</button>`).join("")}</div>
      <div class="acts"><button type="button" class="btn plain" data-a="stop">这一局记到这里</button></div><p class="small jot-keys">也可以打字：3m 是三万，0p 是赤五筒，1z 到 7z 是东南西北白发中。起手可以连着打，例如 123m456p。空格跳过，退格撤回。</p></div></div></div>`
  const $ = (c) => app.querySelector(c), table = new Table($(".stage"), { label: "记到这里的牌桌", onPick: (tiles) => tiles[0] && tap(tiles[0]) }), ask = $(".jot-ask"), acts = $(".jot-acts"), claims = $(".jot-claims")
  const change = (next) => {
    past.push(JSON.stringify(rec))
    rec = next
    store()
  }
  const store = () => {
    riichi = false, (kan = null), (claiming = false), (typed = "")
    // 牌变了，这一局以前算过的就不算数
    keep((s) => {
      const g = s.noted.find((x) => x.id === game.id), other = (k) => !k.startsWith(`${nth}.`)
      g.rounds[nth] = rec
      if (g.walk) g.walk = { got: Object.fromEntries(Object.entries(g.walk.got ?? {}).filter(([k]) => other(k))), seen: (g.walk.seen ?? []).filter(other), ...(g.walk.at && g.walk.at.r !== nth ? { at: g.walk.at } : {}) }
    })
    draw()
  }
  const tap = (t) => {
    const s = now
    if (kan) { const k = s.ask === "cut" ? s.o[kan].find((x) => x === kindOf(t)) : kindOf(t); if (k === undefined) return; return change(put(rec, s.ask === "cut" && kan === "add" ? t : tileOf(k), rules, me, { kan })) }
    if (s.ask === "cut" ? !s.o.discard.includes(t) || (riichi && !s.o.riichi.includes(kindOf(t))) : !s.pool?.includes(t)) return
    change(put(rec, t, rules, me, { riichi }))
  }
  const undo = () => {
    if (past.length) rec = JSON.parse(past.pop())
    else if (rec.log.length) rec = { ...rec, log: rec.log.slice(0, -1), done: false }
    else if (rec.dora) rec = { ...rec, dora: null }
    else if (rec.hand.length) rec = { ...rec, hand: rec.hand.slice(0, -1) }
    store()
  }
  // 一局的牌全记在这一条里，换页、关掉都不会丢
  $(".jot").onclick = (e) => {
    const b = e.target.closest("[data-a], [data-c], [data-t]")
    if (!b || b.disabled) return
    const { a, t, c } = b.dataset
    if (t) return tap(t)
    if (c) { const [i, j] = c.split(".").map(Number), one = now.claims[i]; return change(act(rec, one.p, one.list[j], rules, me)) }
    if (a === "back") return undo()
    if (a === "stop") { change({ ...rec, done: true }); return }
    if (a === "riichi") (riichi = !riichi), (kan = null), draw()
    if (a === "ankan" || a === "add") (kan = kan === a ? null : a), (riichi = false), draw()
    if (a === "claim") (claiming = !claiming), draw()
    if (a === "skip") change(act(rec, now.p, { type: "skip" }, rules, me))
    if (a === "tsumo" || a === "nine") change(act(rec, now.who ? now.p : me, { type: a }, rules, me))
    if (a === "walk") go(`#/walk/${game.id}`)
    if (a === "next") go(`#/note/${game.id}`)
  }
  const onKey = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.("input, select, textarea, dialog")) return
    if (/^[0-9]$/.test(e.key)) typed = now.ask === "hand" ? typed + e.key : e.key
    else if (/^[mpsz]$/.test(e.key) && typed) { const list = [...typed].map((d) => d + e.key); typed = ""; for (const t of list) if (PALETTE.includes(t)) tap(t) }
    else if (e.key === "Backspace") undo()
    else if (e.key === " " && now?.ask === "foe" && !e.target.closest?.("button")) change(act(rec, now.p, { type: "skip" }, rules, me))
    else return
    e.preventDefault()
  }
  document.addEventListener("keydown", onKey)
  const chip = (a, text, on) => `<button type="button" class="chip-btn" data-a="${a}"${on === undefined ? "" : ` aria-pressed="${on}"`}>${text}</button>`

  function draw() {
    const s = (now = stage(rec, rules, me)), who = s.who ? WHO[s.who] : "你", { g } = s, last = rec.log.findLast((x) => x[1] !== "i"), end = s.ask === "end"
    // 牌桌：起手还没点完时只有手牌
    if (g) table.set({ ...openScene(sceneOf(g, me)), ...(end ? { now: undefined } : {}) })
    else table.set({ hand: sortTiles(rec.hand), round: roundName(rec.setup), seat: (me - rec.setup.kyoku + 4) % 4, ...(rec.dora ? { dora: [rec.dora] } : {}) })
    const mine = s.ask === "cut", can = (t) => (kan ? s.o[kan].includes(kindOf(t)) : riichi ? s.o.riichi.includes(kindOf(t)) && s.o.discard.includes(t) : s.o.discard.includes(t))
    table.open(mine ? "pick" : null, mine ? { max: 1, only: new Set(table.tiles.flatMap((t, i) => (can(t) ? [i] : []))) } : {})
    $(".jot").dataset.ask = s.ask
    ask.innerHTML = s.ask === "hand" ? `起手的牌，还差 ${13 - rec.hand.length} 张` : { dora: "宝牌指示牌是哪张？", flip: "杠完新翻开的指示牌是哪张？", draw: "你摸到哪张？", cut: kan ? "杠哪张？" : riichi ? "打哪张立直？" : "你打了哪张？", foe: kan ? `${who}杠了哪张？` : `${who}打了哪张？`, end: rec.log.length ? "这一局记完了。" : "这一局还没有牌。" }[s.ask]
    const list = []
    if (mine) {
      if (s.o.riichi.length) list.push(chip("riichi", "立直", riichi))
      if (s.o.ankan.length) list.push(chip("ankan", "暗杠", kan === "ankan"))
      if (s.o.add.length) list.push(chip("add", "加杠", kan === "add"))
      if (s.o.tsumo) list.push(chip("tsumo", "自摸"))
      if (s.o.nine) list.push(chip("nine", "九种九牌"))
    }
    if (s.ask === "foe") list.push(...(g.seats[s.p].riichi ? [] : [chip("riichi", "立直", riichi)]), chip("ankan", "暗杠", kan === "ankan"), ...(g.seats[s.p].melds.some((m) => m.type === "pon") ? [chip("add", "加杠", kan === "add")] : []), chip("tsumo", "自摸"), chip("skip", "没看清，跳过"))
    if (s.claims?.length && !end) { const [p, , ...t] = last, tile = t.join(""); list.push(chip("claim", `${+p === me ? "你" : WHO[(+p - me + 4) % 4]}打的${row([tile], { size: 24 })}有人要`, claiming)) }
    if (end) list.push(...(rec.log.length ? [`<button type="button" class="btn" data-a="walk">从头走一遍</button>`] : []), `<button type="button" class="btn plain" data-a="next">接着记下一局</button>`)
    acts.innerHTML = list.join("")
    claims.innerHTML = claiming ? s.claims.map((x, i) => `<p><b>${x.who ? WHO[x.who] : "你"}</b>${x.list.map((y, j) => `<button type="button" class="chip-btn" data-c="${i}.${j}">${HOW[y.type]}${y.use ? row(y.use, { size: 24 }) : ""}</button>`).join("")}</p>`).join("") : ""
    $(".palette").hidden = end || mine
    for (const b of app.querySelectorAll(".palette .tile")) { const { t } = b.dataset; b.disabled = end || (kan === "add" ? !g.seats[s.p]?.melds.some((m) => m.type === "pon" && kindOf(m.tiles[0]) === kindOf(t)) || !s.pool.includes(t) : kan === "ankan" ? t[0] === "0" || s.pool.filter((x) => kindOf(x) === kindOf(t)).length < 4 : !s.pool.includes(t)) }
    $("[data-a=back]").disabled = !past.length && !rec.hand.length
    $("[data-a=stop]").hidden = end || !rec.log.length
    $(".jot-keys").hidden = end || NARROW.matches
  }
  draw()
  return { title: "记一局", destroy: () => document.removeEventListener("keydown", onKey) }
}
