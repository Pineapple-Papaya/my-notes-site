// 路由、小镇、公寓、市场、铺子、一题的外壳、复习
import { draw, rect, oval, setSeed } from "./pen.js"
import { rooms, topics as town, shop, toolbox, far, sign, me } from "./art.js"
import { floors, flatTopics, story, roof } from "./flat.js"
import { stalls, stallTopics, stall } from "./market.js"
import { wards, wardTopics, ward, eaves, sleuth } from "./den.js"
import { $, $$, h, calm, icon, fold } from "./ui.js"
import { S, save, plan, due } from "./store.js"
import stroop from "./stroop.js"
import hack from "./hack.js"
import asch from "./asch.js"
import norm from "./norm.js"
import obey from "./obey.js"
import aside from "./aside.js"
import lot from "./lot.js"
import above from "./above.js"
import sure from "./sure.js"
import self from "./self.js"
import coin from "./coin.js"
import bias from "./bias.js"
import lazy from "./lazy.js"
import ride from "./ride.js"
import often from "./often.js"
import said from "./said.js"
import cue from "./cue.js"
import big from "./big.js"
import ideal from "./ideal.js"
import good from "./good.js"
import favor from "./favor.js"
import game from "./game.js"
import song from "./song.js"
import wave from "./wave.js"
import caught from "./caught.js"
import bot from "./bot.js"
import five from "./five.js"
import ruler from "./ruler.js"
import letters from "./letters.js"
import apt from "./apt.js"
import nest from "./nest.js"
import knows from "./knows.js"
import likes from "./likes.js"
import stars from "./stars.js"
import twin from "./twin.js"
import gene from "./gene.js"
import order from "./order.js"
import soil from "./soil.js"
import age from "./age.js"
import will from "./will.js"
import event from "./event.js"
import infant from "./infant.js"
import act from "./act.js"
import brain from "./brain.js"
import dark from "./dark.js"
import net from "./net.js"
import scene from "./scene.js"
import foresee from "./foresee.js"
import grade from "./grade.js"
import grit from "./grit.js"
import anchor from "./anchor.js"
import range from "./range.js"
import streak from "./streak.js"
import common from "./common.js"
import tested from "./tested.js"
import finer from "./finer.js"
import door from "./door.js"
import rule from "./rule.js"
import lose from "./lose.js"
import growth from "./grow.js"
import cert from "./cert.js"
import urn from "./urn.js"
import rescue from "./rescue.js"
import push from "./push.js"
import decoy from "./decoy.js"
import jam from "./jam.js"
import now from "./now.js"
import sunk from "./sunk.js"
import late from "./late.js"
import stop from "./stop.js"
import ox from "./ox.js"
import plain from "./plain.js"
import third from "./third.js"
import quick from "./quick.js"
import certain from "./certain.js"
import lineup from "./lineup.js"
import asked from "./asked.js"
import village from "./village.js"
import spots from "./spots.js"
import moved from "./moved.js"
import pane from "./pane.js"
import lamp from "./lamp.js"
import repeat from "./repeat.js"
import heavy from "./heavy.js"
import scare from "./scare.js"
import mend from "./mend.js"
import { bright } from "./end.js"
import peak from "./peak.js"
import few from "./few.js"
import poor from "./poor.js"
import cold from "./cold.js"
import fit from "./fit.js"
import match from "./match.js"
import ridge from "./ridge.js"
import hungry from "./hungry.js"
import liar from "./liar.js"
import meter from "./meter.js"
import admit from "./admit.js"
import listen from "./listen.js"

const topics = { ...town, ...flatTopics, ...stallTopics, ...wardTopics }, places = [...rooms, ...floors.filter((f) => f.art), ...stalls.filter((f) => f.open), ...wards.filter((f) => f.open)]
const roomOf = (id) => places.find((r) => topics[r.id].some((t) => t[2] === id)), titleOf = (id) => Object.values(topics).flat().find((t) => t[2] === id)?.[0]
const T = { repeat, heavy, scare, mend, spots, moved, pane, lamp, peak, few, poor, cold, fit, match, ridge, hungry, liar, meter, admit, listen, certain, lineup, asked, village, anchor, range, streak, common, tested, finer, door, rule, lose, grow: growth, cert, urn, rescue, push, decoy, jam, now, sunk, late, stop, ox, plain, third, quick, act, brain, dark, net, scene, foresee, grade, grit, age, will, event, infant, twin, gene, order, soil, nest, knows, likes, stars, five, ruler, letters, apt, lot, above, sure, self, coin, bias, lazy, ride, often, said, cue, big, ideal, good, favor, game, song, wave, caught, bot, asch, norm, obey, aside, stroop, hack }
const STEPS = ["先做", "你的结果", "怎么回事", "再深一层", "靠不靠谱", "带走一件事"]
const app = $("#app")
let ends = [], before = ""
const clean = () => { ends.splice(0).forEach((f) => f()) }
const go = (to) => { if (location.hash === "#" + to) paint(); else location.hash = to }
const homeOf = (r) => (r.flat ? "flat" : r.to ?? "home"), BACK = { flat: "回到公寓", market: "回到市场", den: "回到侦探所", home: "回到街上" }
const flags = (id) => topics[id].map((t) => !!(t[2] && S().done[t[2]]))

const last = () => { const back = S().last, id = back?.split("-")[0]; return T[id] ? { back, id, spot: roomOf(id) } : {} }
const figure = ({ back, id }, pic = me) => `<a class="me" href="#${back}" aria-label="接着上次：${titleOf(id)}">${pic()}</a>`
function zoom(links, box) { // 镜头推进去
  links.forEach((a) => (a.onclick = (e) => {
    if (calm() || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    const A = a.getBoundingClientRect(), B = box.getBoundingClientRect()
    box.style.transformOrigin = `${((A.left + A.width / 2 - B.left) / B.width) * 100}% ${((A.top + A.height / 2 - B.top) / B.height) * 100}%`
    box.classList.add("in")
    setTimeout(() => go(a.hash.slice(1)), 360)
  }))
}

// ---------- 小镇 ----------
function home() {
  const { back, id, spot } = last(), at = spot?.id, again = due(), lit = bright()
  const door = (r, i) => { const d = flags(r.id), box = r.id === "tools"; return `<div class="shop ${box ? "box" : ""}"><a class="front" href="#room-${r.id}" id="r-${r.id}">${box ? toolbox(r, d) : shop(r, d, i)}<span>${r.name}</span></a>${at === r.id ? figure({ back, id }) : ""}</div>` }
  app.innerHTML = `<div class="home"><h1>手绘心理学</h1><div class="town ${lit.every(Boolean) ? "all9" : ""}"><ul class="far">${far.map((x, i) => x.to ? `<li class="open ${lit[i + 1] ? "lit9" : ""}"><a href="#${x.to}" id="r-${x.to}">${x.pic}<b>${x.name}</b><i>${x.stop}</i></a>${spot && homeOf(spot) === x.to ? figure({ back, id }) : ""}</li>` : `<li>${x.pic}<b>${x.name}</b><i>${x.stop}</i></li>`).join("")}</ul><h2 class="sign">${sign()}<span>社会心理学</span></h2><nav class="street" aria-label="社会心理学的六间铺子和一个工具箱">${rooms.map(door).join("")}</nav></div>${again.length ? `<div class="under"><a class="card" href="#again"><b>今天再想一遍</b><span>${again.length} 道</span></a></div>` : ""}</div>`
  zoom($$(".front, .far .open > a:first-child", app), $(".town", app))
}

// ---------- 公寓 ----------
function flat() {
  const L = last()
  app.innerHTML = `<div class="room flat"><header class="top"><a class="round" href="#home" aria-label="回到街上">${icon("back")}</a><h1 class="hide">人格公寓</h1></header><div class="town tower">${roof()}<ol>${floors.map((f, i) => { const pic = f.art ? story(f, flags(f.id), i) : story(f, [], i); return `<li class="${f.art ? "" : "shut"}">${f.art ? `<a class="story" href="#room-${f.id}" id="r-${f.id}"><b>${f.name}</b>${pic}</a>${L.spot === f ? figure(L) : ""}` : `<div class="story"><b>${f.name}</b>${pic}</div>`}</li>` }).reverse().join("")}</ol></div></div>`
  zoom($$("a.story", app), $(".tower", app))
}

// ---------- 市场 ----------
function market() {
  const L = last()
  app.innerHTML = `<div class="room flat"><header class="top"><a class="round" href="#home" aria-label="回到街上">${icon("back")}</a><h1>决策市场</h1></header><ul class="town market">${stalls.map((f, i) => `<li class="${f.open ? "" : "shut"}">${f.open ? `<a class="stall ${i % 2 ? "b" : ""}" href="#room-${f.id}" id="r-${f.id}">${stall(f, flags(f.id), i)}<b>${f.name}</b></a>${L.spot === f ? figure(L) : ""}` : `<div class="stall">${stall(f, [], i)}<b>${f.name}</b></div>`}</li>`).join("")}</ul></div>`
  zoom($$("a.stall", app), $(".market", app))
}

// ---------- 侦探所 ----------
function den() {
  const L = last()
  app.innerHTML = `<div class="room flat"><header class="top"><a class="round" href="#home" aria-label="回到街上">${icon("back")}</a><h1 class="hide">犯罪侦探所</h1></header><div class="town office">${eaves()}<ul>${wards.map((f, i) => `<li class="${f.open ? "" : "shut"}">${f.open ? `<a class="ward ${i % 2 ? "b" : ""}" href="#room-${f.id}" id="r-${f.id}">${ward(f, flags(f.id), i)}<b>${f.name}</b></a>${L.spot === f ? figure(L, sleuth) : ""}` : `<div class="ward">${ward(f, [], i)}<b>${f.name}</b></div>`}</li>`).join("")}</ul></div></div>`
  zoom($$("a.ward", app), $(".office", app))
}

// ---------- 铺子里面 ----------
function room(id) {
  const r = places.find((x) => x.id === ({ attend: "tools", study: "tools" }[id] ?? id)) // 旧地址还能用
  if (!r) return home()
  const d = flags(r.id), at = homeOf(r), far = at !== "home"
  app.innerHTML = `<div class="room"><header class="top"><a class="round" href="#${at}" aria-label="${BACK[at]}">${icon("back")}</a><h1>${r.name}</h1></header>${far ? "" : `<div class="scene ${d.every(Boolean) ? "full" : ""}">${draw(160, 124, (p) => r.art(p, d), { cls: "go", s: rooms.indexOf(r) * 13 + 5 })}</div>`}<ul class="four ${r.flat ? "rooms" : far ? "board4" : ""}">${topics[r.id].map(([name, art, key], i) => { const pic = draw(120, 80, art, { cls: "go", s: i * 7 + 3 }); return `<li>${key ? `<a href="#${key}-1" class="card ${far && d[i] ? "lit" : ""}">${pic}<b>${name}</b></a>` : `<div class="card pale">${pic}<b>${name}</b><i>还没做</i></div>`}</li>` }).join("")}</ul></div>`
}

// ---------- 一题 ----------
function topic(id, n) {
  const t = T[id]
  save((s) => (s.last = `${id}-${n}`))
  app.innerHTML = `<article class="topic"><header class="top"><a class="round" href="#room-${roomOf(id).id}" aria-label="回到${roomOf(id).name}">${icon("back")}</a><h1>${titleOf(id)}</h1></header><nav class="six" aria-label="六步">${STEPS.map((s, i) => `<a href="#${id}-${i + 1}" ${i + 1 === n ? 'aria-current="step"' : ""}><i>${draw(22, 22, (p) => { if (i + 1 <= n) p.wash("M4 4H18V18H4Z", i + 1 === n ? "b" : "a"); p.ink(i + 1 === n ? oval(11, 11, 8.5) : rect(4, 4, 14, 14), i + 1 === n ? "b bold" : i + 1 < n ? "a" : "soft") }, { s: i + 3 })}</i><span>${s}</span></a>`).join("")}</nav><section class="step" id="step" tabindex="-1"></section><footer class="turn">${n > 1 ? `<a class="btn plain" href="#${id}-${n - 1}">${STEPS[n - 2]}</a>` : "<span></span>"}${n < 6 ? `<a class="btn" href="#${id}-${n + 1}">${STEPS[n]}</a>` : `<a class="btn" href="#room-${roomOf(id).id}">回到${roomOf(id).name}</a>`}</footer></article>`
  const host = $("#step", app), ctx = { end: (f) => ends.push(f), go: (k) => go(`${id}-${k}`), paint }
  n === 6 ? take(host, id, t.take, ctx) : t.steps[n - 1](host, ctx)
}
function recall(id, k, after) { // 先自己想，再翻开
  const box = h(`<div class="card recall"><p><b>过几天再问你</b></p><p class="q">${k.ask}</p><textarea rows="2" id="say-${id}" aria-label="先写下你的答案" placeholder="先自己说一遍，或者写在这里"></textarea><div class="row"><button type="button" class="open">翻开对照</button></div><div class="back" hidden><p>${k.ans}</p><div class="row"><button type="button" data-ok="1">想起来了</button><button type="button" class="plain" data-ok="">没想起来</button></div></div><p class="out" aria-live="polite"></p></div>`)
  const area = $("textarea", box)
  area.value = S().ans[id] ?? ""
  area.oninput = () => save((s) => (s.ans[id] = area.value.slice(0, 2000)))
  $(".open", box).onclick = (e) => { $(".back", box).hidden = false; e.target.parentElement.hidden = true; $("[data-ok]", box).focus() }
  $$("[data-ok]", box).forEach((b) => (b.onclick = () => { const r = plan(id, !!b.dataset.ok); save((s) => delete s.ans[id]); $(".back .row", box).hidden = true; const [, m, d] = r.due?.split("-") ?? []; $(".out", box).textContent = r.due ? `${+m} 月 ${+d} 日再问你一次。` : "三次都想起来了，这道收好了。"; after?.(box) }))
  return box
}
function take(host, id, k, ctx) {
  host.innerHTML = `<h2>${k.head}</h2><div class="wide">${draw(480, 230, k.art, { cls: "go" })}</div><p class="lead">${k.text}</p><p class="note">${k.note}</p>`
  host.append(recall(id, k, () => { const r = $(".turn .btn:last-child", app); r?.focus() }))
  if (k.more) { const box = h('<div class="more9"></div>'); host.append(box); k.more(box, ctx) }
}
function again() {
  const list = due()
  app.innerHTML = `<div class="room"><header class="top"><a class="round" href="#home" aria-label="回到街上">${icon("back")}</a><h1>今天再想一遍</h1></header><div class="stack"></div></div>`
  const box = $(".stack", app)
  if (!list.length) box.innerHTML = '<p class="lead">今天没有要想的了。</p>'
  list.filter((id) => T[id]).forEach((id) => { const c = recall(id, T[id].take); $("b", c).textContent = titleOf(id); box.append(c) })
}

// ---------- 走动 ----------
function paint() {
  clean()
  const k = location.hash.slice(1), m = k.match(/^([a-z]+)-(\d)$/), r = k.match(/^room-([a-z]+)$/)
  setSeed(7)
  document.body.dataset.at = m ? "topic" : r ? "room" : ["again", "flat", "market", "den"].includes(k) ? k : "home"
  if (m && T[m[1]] && +m[2] >= 1 && +m[2] <= 6) topic(m[1], +m[2])
  else if (r) room(r[1])
  else if (k === "flat") flat()
  else if (k === "market") market()
  else if (k === "den") den()
  else if (k === "again") again()
  else home()
  if (before !== null && before !== k) scrollTo(0, 0)
  before = k
}
addEventListener("hashchange", paint)
const free = (e) => !document.documentElement.classList.contains("busy") && !e.target.closest?.("input,textarea,select,.window,[role=group]")
addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !free(e)) return
  const m = location.hash.match(/^#([a-z]+)-(\d)$/)
  if (e.key === "Escape") { const back = $(".top a.round", app); if (back) go(back.hash.slice(1)) }
  else if (m && T[m[1]] && e.key === "ArrowRight" && +m[2] < 6) go(`${m[1]}-${+m[2] + 1}`)
  else if (m && T[m[1]] && e.key === "ArrowLeft" && +m[2] > 1) go(`${m[1]}-${m[2] - 1}`)
})
let from = null
addEventListener("touchstart", (e) => (from = e.touches.length === 1 && free(e) ? [e.touches[0].clientX, e.touches[0].clientY, Date.now()] : null), { passive: true })
addEventListener("touchend", (e) => {
  const m = location.hash.match(/^#([a-z]+)-(\d)$/)
  if (!from || !m || !T[m[1]]) return
  const dx = e.changedTouches[0].clientX - from[0], dy = e.changedTouches[0].clientY - from[1], n = +m[2] + (dx < 0 ? 1 : -1)
  if (Math.abs(dx) > 70 && Math.abs(dx) > 2.2 * Math.abs(dy) && Date.now() - from[2] < 700 && n >= 1 && n <= 6) go(`${m[1]}-${n}`)
}, { passive: true })
paint()
