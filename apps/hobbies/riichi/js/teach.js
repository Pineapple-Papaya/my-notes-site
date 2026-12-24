// 讲解用的版面：一块一块往下读，左边一两句话，右边是牌。基础课、图鉴、役种表和八局开头的「先讲」都用它画。
// 内容全在 data/ 里，这里不写一句讲解。
import { yakuArt } from "./book-art.js"
import { atOf, judged, layOut, partsOf } from "./rules/parts.js"
import { settle } from "./rules/score.js"
import { parse } from "./rules/tiles.js"
import { often, worth } from "./rules/worth.js"
import { mark } from "./show.js"
import { meldHtml } from "./table.js"
import { figure, rich } from "./text.js"
import { nameOf, tileArt } from "./tiles.js"
import { tableHtml } from "./tables.js"

// 一副和好的牌，一组一组摆开。name 给了役名，就把它靠的那几组划出来；x.bad 是出问题的那一组，划成赭橙色
export function laid(x, rules, { name, labels = false } = {}) {
  // split：没凑齐的牌，直接写好怎么分，不用判
  const r = x.split ? {} : judged(x, rules), groups = x.split ? x.split.map((t, i) => ({ tiles: parse(t), at: i, hit: -1, name: "" })) : layOut(x, r)
  const on = name && !x.bad && r.blocks ? partsOf(name, r, atOf(x)) : [], bad = [].concat(x.bad ?? []), key = (g) => g.tiles.map((t) => (t[0] === "0" ? "5" : t[0])).sort().join("") + g.tiles[0][1]
  const all = on.length >= groups.length // 整副牌都要看，就不用一组组划
  return `<span class="laid" role="img" aria-label="${groups.map((g) => `${g.name}${g.tiles.map(nameOf).join("")}`).join("，")}${x.win ? `，和${nameOf(x.win)}` : ""}">${groups.map((g) => {
    const wrong = bad.indexOf(key(g)), tone = wrong >= 0 ? "ochre" : on.includes(g.at) && !all ? "green" : "", label = wrong >= 0 ? [].concat(x.tag ?? "")[wrong] ?? "" : labels ? g.name : ""
    return `<span class="part ${tone}">${g.meld ? `<span class="melded">${meldHtml(g.meld, 0)}</span>` : `<span class="row">${g.tiles.map((t, i) => `<span class="flat${i === g.hit ? " win" : ""}">${tileArt(t, "flat", i)}</span>`).join("")}</span>`}${label ? `<span class="part-label">${label}</span>` : ""}</span>`
  }).join("")}</span>`
}
// 一副例子：能算的画圈，差一点的画一道，下面写一句为什么
export const example = (x, rules, opt) => `<div class="try${x.ok === false ? " miss" : ""}"><span class="try-mark">${mark(x.ok !== false).replace(" draw", "")}</span><div>${x.note ? `<p class="try-note">${rich(x.note)}</p>` : ""}${laid(x, rules, opt)}${x.say ? `<p class="try-say">${rich(x.say)}</p>` : ""}</div></div>`

// 一个役：小画、番数、多常见、一句话、对的例子、差一点的例子、怎么凑、别弄错。small 只留前半截
export function yakuPanel(name, { rules, book, lit = () => false, small = false, tag = "h2", how }) {
  const x = book.items[name], twin = book.extra[name], good = { ...x, ...x.show }, line = (k, t) => (t ? `<p class="hint"><b>${k}</b>${rich(t)}</p>` : "")
  return `<section class="panel yaku-panel${small ? " mini" : ""}" id="y-${name}"><div class="words"><div class="yaku-top"><span class="yaku-pic">${yakuArt(name, { lit: lit(name) })}</span><div><${tag}>${name}</${tag}><p class="worth">${rich(worth(name))}</p><p class="worth">${rich(often(x.rate, book.rates))}</p></div></div>
    <p>${rich(how ?? x.how)}</p>${small ? "" : line("怎么凑", x.tip)}${line(small ? "留意" : "别弄错", x.slip)}${twin ? line("更大的", `${twin[1]}，叫${twin[0]}，雀魂算双倍役满。`) : ""}${x.also ? `<p class="hint also-named">也叫${x.also}。</p>` : ""}</div>
    <div class="show">${example(good, rules, { name })}${(small ? [] : x.no ?? []).map((y) => example({ ok: false, ...y }, rules, { name })).join("")}</div></section>`
}

// ---------- 几张由程序算出来的小表 ----------
const signed = (n) => (n > 0 ? `+${n}` : `−${-n}`)
const th = (t) => `<th scope="col">${t}</th>`, chart = (head, rows) => `<table class="chart"><thead><tr>${head.map(th).join("")}</tr></thead><tbody>${rows.map(([a, ...b]) => `<tr><th scope="row">${a}</th>${b.map((c) => (Array.isArray(c) ? `<td class="${c[1]}">${c[0]}</td>` : `<td>${c}</td>`)).join("")}</tr>`).join("")}</tbody></table>`
const ron = (han, fu, dealer, rules, times) => settle({ han, fu, dealer, tsumo: false, times }, rules)
export const TABLES = {
  climb: (rules) => chart(["闲家荣和，30 符", "点数"], [1, 2, 3, 4, 5].map((n) => { const p = ron(n, 30, false, rules); return [`${n} 番`, p.level ? [`${p.ron}　${p.level}`, "green"] : p.ron] })),
  levels: (rules) => chart(["番数", "叫什么", "闲家", "庄家"], [[5, "5 番"], [6, "6、7 番"], [8, "8 到 10 番"], [11, "11、12 番"], [13, "13 番以上"]].map(([n, t]) => { const p = ron(n, 30, false, rules); return [t, p.level, p.ron, ron(n, 30, true, rules).ron] })),
  fu: (rules) => chart(["闲家荣和", "30 符", "40 符"], [1, 2, 3, 4].map((n) => [`${n} 番`, ron(n, 30, false, rules).ron, ron(n, 40, false, rules).ron])),
  man: (rules) => chart(["和一次", "闲家", "庄家"], [[1, "役满"], [2, "双倍役满"]].map(([n, t]) => [t, [ron(13, 30, false, rules, n).ron, "green"], ron(13, 30, true, rules, n).ron])),
  uma: (rules) => chart(["名次", "另外加减，千点"], rules.uma.map((n, i) => [`第${"一二三四"[i]}名`, [signed(n), n > 0 ? "green" : "ochre"]])),
  ready: () => chart(["几家听牌", "听牌的", "没听牌的"], [["一家", ["+3000", "green"], ["−1000", "ochre"]], ["两家", ["+1500", "green"], ["−1500", "ochre"]], ["三家", ["+1000", "green"], ["−3000", "ochre"]], ["四家，或没有", "0", "0"]]),
}

// ---------- 一块讲解 ----------
// h 小标题　t 一段话　fig 一行小图　rows 几行小图　tries 几副例子　table 一张表　yaku 一个役　minis 几个少见的役
const whole = (x, book) => (x.book ? { ...book.items[x.book], ...book.items[x.book].show, say: "", note: x.book, name: x.book, ...x } : x)
export function panel(p, ctx) {
  if (p.yaku) return yakuPanel(p.yaku, { ...ctx, how: p.t })
  if (p.minis) return p.minis.map((name) => yakuPanel(name, { ...ctx, small: true })).join("")
  const fig = (f) => `<div class="fig-line">${figure(f, p.size ?? 38)}</div>`
  const show = [p.fig && fig(p.fig), ...(p.rows ?? []).map(fig), p.tries && p.tries.map((y) => whole(y, ctx.book)).map((x) => example(x, ctx.rules, { name: x.name, labels: x.labels })).join(""), p.table && (TABLES[p.table]?.(ctx.rules) ?? ctx.draw?.[p.table] ?? tableHtml(p.table)), p.scene && `<div class="panel-scene" data-scene='${JSON.stringify(p.scene).replaceAll("'", "&#39;")}'></div>`].filter(Boolean).join("")
  return `<section class="panel"><div class="words"><h2>${p.h}</h2><p>${rich(p.t)}</p>${p.more ? `<p class="hint">${rich(p.more)}</p>` : ""}${p.kind ? `<span class="kind">${p.kind}</span>` : ""}</div><div class="show">${show}</div></section>`
}
