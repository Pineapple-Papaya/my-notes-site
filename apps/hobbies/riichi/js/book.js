// 役种图鉴：自己做出来的才上色，旁边记着那天的手牌。没做出来的留一张淡淡的线稿，点开看怎么做。
import { stageArt } from "./art.js"
import { isLarge, yakuArt } from "./book-art.js"
import { load } from "./data.js"
import { parse } from "./rules/tiles.js"
import { wonHand } from "./settle.js"
import { CLOSE } from "./show.js"
import { state } from "./store.js"
import { calm } from "./table.js"
import { often, worth } from "./rules/worth.js"
import { example } from "./teach.js"
import { rich } from "./text.js"

export const dayText = (day) => { const [, m, d] = day.split("-").map(Number); return `${m} 月 ${d} 日` }

export async function page(app, { id }) {
  const [book, config] = await Promise.all([load("book.json"), load("rules.json")]), rules = config.sets.majsoul, s = state(), own = s.book, litOf = (name) => own[name] ?? own[book.extra[name]?.[0]], n = Object.keys(own).length
  const card = (name) => `<button type="button" class="yaku-card${litOf(name) ? " lit" : ""}" data-name="${name}">${yakuArt(name, { lit: !!litOf(name) })}<b>${name}</b>${litOf(name) ? `<span>${dayText(litOf(name).day)}</span>` : ""}</button>`
  const guards = s.guard.slice().sort((a, b) => b.steps - a.steps).slice(0, 8)
  app.innerHTML = `<h1 class="page-title" tabindex="-1">图鉴</h1>
    <p class="page-note">${n ? `和电脑打牌时做出来过 ${n} 种。` : "和电脑打牌时做出来一种，就上一张的颜色。"}</p>
    ${book.groups.map((g) => `<section class="wall"><h2>${g.name}</h2><div class="cards">${g.list.map(card).join("")}</div></section>`).join("")}
    <section class="wall"><h2>役满</h2><div class="cards spreads">${book.yakuman.map(card).join("")}</div></section>
    <section class="wall"><h2>漂亮的防守</h2>${guards.length ? `<div class="cards guards">${guards.map((g) => `<a class="yaku-card lit" href="#/review/${g.id}">${stageArt("s1")}<b>连守 ${g.steps} 巡</b><span>${dayText(g.day)}　${g.round}</span></a>`).join("")}</div>` : `<div class="cards guards"><div class="yaku-card">${stageArt("s1", "ghost")}<b>还空着</b><span>别人立直以后一直打最安全的一档，守到流局，就添一把伞</span></div></div>`}</section>
    <p class="wall-end"><a class="link" href="#/yaku">役种表</a><a class="link" href="#/lab">大牌体验室</a></p>
    <dialog class="sheet" aria-labelledby="book-title"></dialog>`
  const sheet = app.querySelector(".sheet")
  const open = (name) => {
    const x = book.items[name], big = isLarge(name), twin = book.extra[name], mine = litOf(name), lab = book.lab[name]
    sheet.classList.toggle("wide", big)
    sheet.innerHTML = `<div class="book-art${calm() ? "" : " draw"}">${yakuArt(name, { lit: !!mine })}</div>
      <h2 id="book-title">${name}</h2><p class="worth">${rich(worth(name))}</p><p class="worth">${rich(often(x.rate, book.rates))}</p>
      <p>${rich(`${x.how}${x.why ?? ""}`)}</p>${hint("怎么凑", x.tip)}${hint("别弄错", x.slip)}${twin ? hint("更大的", `${twin[1]}，叫${twin[0]}，雀魂算双倍役满。`) : ""}${x.also ? `<p class="hint">也叫${x.also}。</p>` : ""}
      ${mine ? `<div class="mine"><p class="mine-top">${dayText(mine.day)}　${mine.round}　${mine.total} 点</p>${wonHand({ tiles: parse(mine.tiles), t: mine.win, melds: mine.melds ?? [] })}</div>` : ""}
      <div class="samples">${example({ ...x, ...x.show }, rules, { name })}${(x.no ?? []).map((y) => example({ ok: false, ...y }, rules, { name })).join("")}</div>
      <p class="sheet-links"><a class="link" href="#/learn/${x.lesson}">从头讲一遍</a>${lab ? `<a class="link" href="#/lab/${lab}">去体验室做一次</a>` : ""}</p>
      ${CLOSE}`
    sheet.showModal()
  }
  app.onclick = (e) => { const b = e.target.closest?.("button[data-name]"); if (b) open(b.dataset.name) }
  sheet.addEventListener("click", (e) => { if (e.target === sheet) sheet.close() })
  if (id && book.items[id]?.how) open(id)
  return { title: "图鉴", destroy: () => { app.onclick = null; if (sheet.open) sheet.close() } }
}
const hint = (k, t) => (t ? `<p class="hint"><b>${k}</b>${rich(t)}</p>` : "")
