// 站外练习：去雀魂打牌，回来手动记一场。只放普通链接，不连它们的服务器，也不碰它们的牌谱。
import { causesOf, CAUSES, lessonOf, md, recent, SITES, weekKept } from "./advice.js"
import { load } from "./data.js"
import { Editor, look, pack } from "./editor.js"
import { analyse } from "./hand-look.js"
import { back } from "./lesson.js"
import { sketch } from "./pen.js"
import { compareHtml, wordsFor } from "./quiz.js"
import { kindOf, tileOf } from "./rules/tiles.js"
import { dangerBars, usefulRow } from "./show.js"
import { keep, STAGES, state, today } from "./store.js"
import { Table, WHO } from "./table.js"
import { taskCard } from "./task.js"
import { escape, rich } from "./text.js"

const TYPES = { full: "半庄战", east: "东风战" }, RANKS = ["第一", "第二", "第三", "第四"], COUNTS = { win: "和牌", deal: "点炮", riichi: "立直", open: "副露" }
const ENOUGH = 10 // 不到这么多场，不评水平
const siteList = (list) => `<ul class="lines sites">${list.map((x) => `<li><a href="${x.url}" target="_blank" rel="noopener noreferrer">${x.name}</a><span>${x.what}</span></li>`).join("")}</ul>`
const SIGN = { "-1": sketch(24, 24, (p) => p.ink(p.line(5, 12, 19, 12), "bold"), { seed: 3 }), 1: sketch(24, 24, (p) => p.ink(p.line(5, 12, 19, 12) + p.line(12, 5, 12, 19), "bold"), { seed: 4 }) }

export async function page(app, { id, go }) {
  const [levels, config, sources, basics] = await Promise.all(["levels.json", "rules.json", "sources.json", "learn/index.json"].map(load)), s = state()
  if (id?.startsWith("new")) return form(app, { go, level: levels.find((l) => l.id === id.slice(4)) })
  if (id?.startsWith("edit-")) { const old = s.outside.find((x) => x.id === id.slice(5)); if (old) return form(app, { go, old, level: levels.find((l) => l.id === old.stage) }) }
  const rec = id && s.outside.find((x) => x.id === id)
  if (rec) return one(app, rec, config.sets[rec.site === "tenhou" ? "tenhou" : config.default], go)
  return front(app, s, levels, sources, basics)
}

// ---------- 第一页 ----------
// 该做哪张任务卡：过了关、又还没打够场数的第一张；都打够了就留最后一张
function taskOf(s, levels) {
  const list = levels.filter((l) => l.task && s.passed[l.id]), n = (l) => s.outside.filter((x) => x.stage === l.id).length
  return list.find((l) => n(l) < l.task.games) ?? list.at(-1)
}
function front(app, s, levels, sources, basics) {
  const list = recent(s), n = s.outside.length, level = taskOf(s, levels), week = weekKept(), to = lessonOf(week, basics, s), causes = causesOf(list).slice(0, 3)
  const where = to.basic ? "基础课" : levels[STAGES.indexOf(to.id.slice(0, 2))].name, lesson = (to.basic ? basics.parts : levels).flatMap((l) => l.lessons).find((l) => l.id === to.id)
  app.innerHTML = `<h1 class="page-title" tabindex="-1">站外练习</h1>
    <div class="out-grid"><div>${level ? taskCard(level) : `<aside class="task"><p class="task-top">站外只练一件事</p><p class="task-text">先打完东二局，这里会给你第一张任务卡。</p><a class="link" href="#/outside/new">先记一场</a></aside>`}</div>
      <section><h2 class="part-title">${list.length ? `最近 ${list.length} 场的顺位` : "最近的顺位"}</h2>${list.length ? rankLine(list) : `<p class="week-none">还没有记录。</p>`}
        ${n < ENOUGH ? `<p class="small">数据还不够，先不评水平。记满 ${ENOUGH} 场再看，现在有 ${n} 场。</p>` : `<p class="small">平均 ${(list.reduce((a, x) => a + x.rank, 0) / list.length).toFixed(1)} 名。</p>`}
        ${causes.length ? `<h3 class="cause-title">最常见的错因</h3><ol class="causes">${causes.map(([w, k]) => `<li><b>${w}</b><span>${k} 次</span></li>`).join("")}</ol>` : ""}</section></div>
    <section class="block"><h2>雀魂打完，整场复盘</h2><p>${sources.reviews.how}</p>${siteList(sources.reviews.sites)}<p class="small">${sources.reviews.note}</p></section>
    <section class="block"><h2>雀魂的一局，从头走一遍</h2><p>打开雀魂自己的回放，把看得见的牌一张一张点进来。记完以后，每一步该做什么、哪里不好、为什么，都带着看一遍。</p>
      ${s.noted?.length ? `<ul class="lines">${s.noted.slice(-8).reverse().map((g) => { const n = g.rounds.filter((r) => r.log.length).length; return `<li><a href="#/walk/${g.id}">${md(g.day)}　${g.title}</a><span>${n ? `记了 ${n} 局` : "还没有牌"}${g.walk?.sum ? `，要改 ${g.walk.sum[2] + g.walk.sum[3]} 步` : ""}</span><a class="aside" href="#/note/${g.id}">接着记</a></li>` }).join("")}</ul>` : ""}
      <div class="acts"><a class="btn" href="#/note/new">记一局</a></div><p class="small">一局平均要点七八十下，只存在你自己的浏览器里。先用上面哪一家，或者雀魂自带的分析 MAKA，找出最差的一局，只记那一局就够了。</p></section>
    <section class="block"><h2>这一周先练</h2><p>${week.why}</p><div class="acts">${week.done ? `<span class="big">十题做完了。</span>` : `<a class="btn" href="#/set/week">做十题</a>`}<a class="btn plain" href="${to.href}">${where}　${lesson.title}</a></div></section>
    <section class="block"><h2>去别的网站</h2><p class="small">都是第三方网站，在新标签页打开。</p>${siteList(sources.sites)}</section>
    ${n ? `<details class="fold block"><summary>记过的 ${n} 场</summary><ul class="lines scroll">${recent(s, n).reverse().map((x) => `<li><a href="#/outside/${x.id}">${md(x.day)}　${RANKS[x.rank - 1]}</a><span>${SITES[x.site]}${TYPES[x.type]}${x.why.length ? `　${x.why.join("、")}` : ""}${x.hand ? "　摆了一手" : ""}</span></li>`).join("")}</ul></details>` : ""}`
  return { title: "站外练习" }
}
// 最近 20 场的顺位：一条手绘折线，第四名点成赭橙色
function rankLine(list) {
  const x = (i) => 62 + (list.length < 2 ? 160 : (i * 380) / (list.length - 1)), y = (r) => 20 + (r - 1) * 40
  return `<figure class="rank-line" role="img" aria-label="从早到近：${list.map((g) => RANKS[g.rank - 1]).join("、")}">${sketch(460, 162, (p) => {
    RANKS.forEach((t, i) => p.ink(p.line(48, y(i + 1), 452, y(i + 1)), "faint thin").raw(`<text class="tick" x="2" y="${y(i + 1) + 5}">${t}</text>`))
    if (list.length > 1) p.ink(p.poly(...list.map((g, i) => [x(i), y(g.rank)])), "bold")
    list.forEach((g, i) => p.fill(p.blob(x(i), y(g.rank), i === list.length - 1 ? 7 : 5), g.rank === 4 ? "ochre full" : g.rank === 1 ? "green full" : "inked"))
  }, { seed: 11, cls: "draw" })}</figure>`
}

// ---------- 记一场 ----------
function form(app, { go, level, old }) {
  const last = recent(state(), 1)[0], x = old ?? { site: last?.site ?? "soul", type: last?.type ?? "full", win: 0, deal: 0, riichi: 0, open: 0, why: [] }, n = Object.fromEntries(Object.keys(COUNTS).map((k) => [k, x[k] ?? 0]))
  const picks = (name, legend, map, on, type = "radio") => `<fieldset class="picks tight"><legend>${legend}</legend>${Object.entries(map).map(([v, t]) => `<label><input type="${type}" name="${name}" value="${v}"${[].concat(on).map(String).includes(v) ? " checked" : ""}><span>${t}</span></label>`).join("")}</fieldset>`
  app.innerHTML = `${back("#/outside", "回到站外练习")}<h1 class="page-title" tabindex="-1">${old ? "改一场" : "记一场"}</h1>
    <form class="log-form" novalidate>${level?.task ? `<p class="log-task">${level.task.text}</p>` : ""}
      <div class="log-line">${picks("site", "在哪里打的", SITES, x.site)}${picks("type", "打了什么", TYPES, x.type)}</div>
      <div class="log-line">${picks("rank", "第几名", Object.fromEntries(RANKS.map((r, i) => [i + 1, r])), x.rank ?? [])}<label class="log-score"><span>最后多少点</span><input type="number" name="score" step="100" min="-99900" max="200000" placeholder="25000" value="${x.score ?? ""}"></label></div>
      <fieldset class="counts"><legend>各有几次</legend>${Object.entries(COUNTS).map(([k, t]) => `<div class="count-one"><span>${t}</span>${[-1, 1].map((d) => `<button type="button" data-k="${k}" data-d="${d}" aria-label="${t}${d > 0 ? "加" : "减"}一次">${SIGN[d]}</button>`).join(`<output data-o="${k}">${n[k]}</output>`)}</div>`).join("")}</fieldset>
      ${picks("why", "输在哪里，可以多选", Object.fromEntries(Object.keys(CAUSES).map((w) => [w, w])), x.why, "checkbox")}
      <details class="fold setup"${x.hand ? " open" : ""}><summary>摆出最想重看的一手</summary><div class="setup-room"></div><label class="log-say"><span>当时是怎么想的</span><input name="say" maxlength="60" value="${escape(x.say ?? "")}"></label></details>
      <p class="log-slip" role="alert"></p><div class="acts"><button class="btn">记下来</button></div></form>`
  const f = app.querySelector("form"), slip = f.querySelector(".log-slip"), setup = f.querySelector(".setup")
  let editor = null
  const open = () => { if (setup.open) editor ??= new Editor(f.querySelector(".setup-room"), x.hand ?? null) }
  setup.addEventListener("toggle", open)
  open()
  f.querySelector(".counts").onclick = (e) => {
    const b = e.target.closest("[data-k]")
    if (!b) return
    const k = b.dataset.k
    n[k] = Math.max(0, Math.min(40, n[k] + Number(b.dataset.d)))
    f.querySelector(`[data-o=${k}]`).textContent = n[k]
  }
  f.onsubmit = (e) => {
    e.preventDefault()
    const d = new FormData(f), rank = Number(d.get("rank")), hand = editor ? pack(editor.x) : x.hand ?? null
    if (!rank) { slip.textContent = "还没选第几名。"; f.querySelector("[name=rank]").focus(); return }
    const rec = { id: old?.id ?? `o${Date.now().toString(36)}`, day: old?.day ?? today(), site: d.get("site"), type: d.get("type"), rank, score: d.get("score") === "" ? null : Math.round(Number(d.get("score")) / 100) * 100, ...n, why: d.getAll("why"), hand, say: d.get("say").trim(), ...(level ? { stage: level.id } : {}) }
    keep((s) => { s.outside = [...s.outside.filter((g) => g.id !== rec.id), rec].sort((a, b) => (a.id < b.id ? -1 : 1)).slice(-500) })
    go(hand ? `#/outside/${rec.id}` : "#/outside")
  }
  return { title: "记一场" }
}

// ---------- 看摆出来的那一手 ----------
const KIND = (t) => `<span class="kind">${t}</span>`
function one(app, rec, rules, go) {
  const line = [rec.score == null ? "" : `${rec.score} 点`, ...Object.entries(COUNTS).map(([k, t]) => `${t} ${rec[k] ?? 0} 次`)].filter(Boolean).join("　")
  app.innerHTML = `${back("#/outside", "回到站外练习")}<h1 class="page-title" tabindex="-1">${md(rec.day)}，${RANKS[rec.rank - 1]}名</h1><p class="page-note">${SITES[rec.site]}${TYPES[rec.type]}　${line}${rec.why.length ? `　${rec.why.join("、")}` : ""}</p>
    ${rec.hand ? `<div class="quiz look-hand"><div class="stage"></div><div class="talk"></div></div>` : `<p>这一场没有摆牌。</p>`}
    <div class="acts"><a class="btn plain" href="#/outside/edit-${rec.id}">${rec.hand ? "改一改" : "补一手"}</a><button type="button" class="btn plain" data-a="drop">删掉这一场</button></div>`
  if (rec.hand) {
    const a = analyse(rec.hand, rules), table = new Table(app.querySelector(".stage"), { label: "你摆的那一手" })
    table.set(look(rec.hand))
    if (rec.hand.cut) { const i = table.tiles.lastIndexOf(rec.hand.cut); if (i >= 0) table.mark({ [i]: a.best?.some((r) => r.discard === kindOf(rec.hand.cut)) ? "good" : "warn" }) }
    app.querySelector(".talk").innerHTML = handHtml(a, rec)
  }
  app.querySelector("[data-a=drop]").onclick = (e) => {
    const b = e.currentTarget
    if (b.dataset.sure) { keep((s) => { s.outside = s.outside.filter((g) => g.id !== rec.id) }); return go("#/outside") }
    b.dataset.sure = 1
    b.textContent = "真的删掉？"
    setTimeout(() => { if (b.isConnected) delete b.dataset.sure, (b.textContent = "删掉这一场") }, 4000)
  }
  return { title: `${md(rec.day)}那一场` }
}
function handHtml(a, rec) {
  const part = (title, kind, body) => `<section class="look-part"><h2>${title}${KIND(kind)}</h2>${body}</section>`, out = []
  if (rec.say) out.push(`<p class="picked-line">当时想的：${escape(rec.say)}</p>`)
  if (a.lack) return `${out.join("")}<p class="big">还差 ${a.lack} 张牌，补齐了才能算。</p>`
  if (a.won) out.push(`<p class="big">这 14 张已经能和了。</p>`)
  else if (a.rows) {
    const { rows, best, mine } = a
    out.push(part("进张", "正解", best.length ? `<p>${rich(wordsFor({ row: mine, best, right: best.includes(mine), goal: "total" }))}</p>${compareHtml(rows, best, mine)}` : `<p>怎么打都听牌，可是都没有役，和不了。</p>`))
  } else out.push(part("进张", "正解", usefulWait(a.wait)))
  if (a.safe) {
    const sure = a.safe.filter((x) => x.rate === 0), who = a.foes.map((w) => WHO[w]).join("和")
    out.push(part("安全牌", "参考", `<p>${rich(sure.length ? `${who}立直。手里的现物有${sure.map((x) => `<${x.tile}>`).join("")}。` : `${who}立直。手里没有现物，最安全的是<${a.safe[0].tile}>。`)}</p>${dangerBars(a.safe.slice(0, 5), { all: a.safe, ...(rec.hand.cut ? { picked: [tileOf(kindOf(rec.hand.cut))] } : {}) })}${a.safe.length > 5 ? `<details class="fold"><summary>其余的牌</summary>${dangerBars(a.safe.slice(5), { all: a.safe })}</details>` : ""}<p class="small">数字是立直宣言后，这张牌在对方听牌里的比例。照你摆的牌河来算，漏摆了就不准。</p>`))
  } else out.push(`<p class="small">没有人立直，危险度表用不上，这里只看进张。</p>`)
  if (a.way) out.splice(rec.say ? 1 : 0, 0, part("攻还是守", "参考", `<p>${rich(`${["攻。", "守。", "先绕一巡。"][a.way.right[0]]}${a.way.text}`)}</p><p class="flip">${rich(a.way.flip)}</p>`))
  else if (a.foes?.length && a.rows && !a.won) out.push(`<p class="small">${a.s.seat === 0 ? "你是庄家，攻守起点表只管闲家，这里不给意见。" : "两家以上立直，攻守起点表用不上，先找对谁都安全的牌。"}</p>`)
  return out.join("")
}
const usefulWait = (w) => { const step = ["听牌", "一向听", "两向听", "三向听", "四向听", "五向听", "六向听"][w.shanten]; return `<p>${step}，${w.shanten ? "进张" : "能和的"} ${w.total} 张。</p>${usefulRow({ tile: null, shanten: w.shanten, kinds: w.kinds, total: w.total })}` }
