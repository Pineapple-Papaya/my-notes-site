// 讲解里的小图：进张、听牌的样子、危险度。都只返回一段 HTML。
import { sketch } from "./pen.js"
import { kindOf, tileOf } from "./rules/tiles.js"
import { row } from "./table.js"
import { escape } from "./text.js"
import { nameOf, tileArt } from "./tiles.js"

// 弹出来的卡片右上角那个叉
const CROSS = sketch(24, 24, (p) => p.ink(p.line(6, 6, 18, 18) + p.line(18, 6, 6, 18)), { seed: 2 })
export const CLOSE = `<form method="dialog"><button class="close" aria-label="关上">${CROSS}</button></form>`

// 同一种牌的四张叠在一起，已经看见的画淡
export const stack = (k, left, cls = "") => `<span class="stack ${cls}" role="img" aria-label="${nameOf(tileOf(k))}，还剩 ${left} 张">${[0, 1, 2, 3].map((i) => `<i${i >= left ? ` class="gone"` : ""}>${tileArt(tileOf(k), "flat", i + k)}</i>`).join("")}</span>`

// 一种打法的进张：{ tile, shanten, kinds, total, good, lost, tone, tag }
export function usefulRow({ tile, shanten, kinds, total, good, lost = [], tone = "", tag = "", dead }) {
  const step = shanten === 0 ? "听牌" : shanten < 0 ? "" : `${"零一两三四五六"[shanten]}向听`
  const more = shanten === 0 ? (dead ? "没有役" : "") : good === undefined ? "" : good ? `其中 ${good} 张通向好形` : "都通向窄听"
  let i = 0
  const pile = (list, cls = "") => list.map((x) => `<span class="riser" style="--i:${i++}">${stack(x.kind, x.left, cls)}</span>`).join("")
  return `<div class="use ${tone}"><p class="use-head">${tile ? `<span>打</span>${row([tile], { size: 30 })}` : ""}<b>${step}</b><span class="use-sum"><strong>${total}</strong> 张${more ? `<em>${more}</em>` : ""}</span>${tag ? `<span class="tag">${tag}</span>` : ""}</p>
    <div class="use-tiles">${kinds.length ? pile(kinds) : `<span class="none">没有牌能让它更近</span>`}${lost.length ? `<span class="lost"><em>少了</em>${pile(lost, "ghost")}</span>` : ""}</div></div>`
}

export const groupsHtml = (groups, win, size = 28) => {
  let used = false
  return `<span class="groups">${groups.map((g) => `<span>${g.map((t) => {
    const hit = !used && win !== undefined && kindOf(t) === win
    if (hit) used = true
    return `<span class="flat${hit ? " win" : ""}" style="--w:${size}px">${tileArt(t, "flat", kindOf(t))}</span>`
  }).join("")}</span>`).join("")}</span>`
}

// 危险度：一根根手绘的横条。数字是「立直宣言后，这张牌在对方听牌里的比例」
// all：分两段画的时候，两段用同一把尺子
export function dangerBars(rows, { picked, all = rows } = {}) {
  const top = Math.max(12, ...all.map((r) => r.rate)) // 两家的危险度相加，会比一家的最大值还长
  return `<ol class="bars">${rows.map((r, i) => `<li style="--i:${i}" class="${r.warn ? "hot flagged" : r.rate >= 6 ? "hot" : r.rate >= 2 ? "warm" : "cool"}"><span class="flat" style="--w:30px">${tileArt(r.tile, "flat", i)}</span><span class="rate"><i style="width:${Math.max(1.5, (r.rate / top) * 100)}%"></i></span><b>${r.group}${r.warn ? `<small>${r.warn}</small>` : ""}</b><em>${r.rate === 0 ? "0" : r.rate < 1 ? r.rate.toFixed(2) : r.rate.toFixed(1)}%</em>${picked ? `<span class="pick-no">${picked.indexOf(r.tile) + 1 || ""}</span>` : ""}</li>`).join("")}</ol>`
}

export const mark = (good) => sketch(40, 40, (p) => good ? p.ink(p.oval(20, 20, 14), "green bold") : p.ink(p.curve([7, 14], [15, 24], [21, 14], [28, 24], [34, 15]), "ochre bold"), { seed: good ? 5 : 8, cls: "mark draw" })
// 一种打法通常走到哪里：听牌、好形、摸到、和一次多少点，四站连成一条路。数字由 js/rules/roads.js 模拟出来
export const roadsHtml = (roads, { picked, right = [] } = {}) => `<div class="roads">${roads.map((x, i) => {
  const stops = [["听牌", x.turn ? `第 ${Math.round(x.turn)} 巡` : "没听到"], ["好形", `${x.good}%`], ["和得到", `${x.win}%`], ["和一次", `${x.pts} 点`]], good = right.includes(x.t)
  return `<div class="road${good ? " best" : x.t === picked ? " mine" : ""}"><p class="use-head"><span>打</span>${row([x.t], { size: 30 })}<b>${x.yaku.length ? x.yaku.join("、") : "立直"}</b><span class="use-sum"><strong>${x.gain}</strong> 点<em>平均每次</em></span>${x.t === picked ? `<span class="tag">你打的</span>` : ""}</p>
    <div class="way">${sketch(400, 18, (p) => { p.ink(p.curve([8, 10], [90, 6], [180, 12], [280, 6], [392, 9]), good ? "green" : x.t === picked ? "ochre" : "faint"); [50, 150, 250, 350].forEach((a) => p.fill(p.blob(a, 9, 5), good ? "green full" : "inked")) }, { seed: i + 4, cls: "" }).replace("<svg", `<svg preserveAspectRatio="none"`)}<dl>${stops.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div></div>`
}).join("")}</div>`

// 走过的每一步：稳的画圈，不稳的画一道，还没到的画一小段
export const dot = (ok, i, label = "") => `<li class="${ok === undefined ? "todo" : ok ? "ok" : "off"}"${label ? ` aria-label="${label}"` : ""}>${sketch(20, 20, (p) => (ok === undefined ? p.ink(p.line(7, 11, 13, 10.500), "faint") : ok ? p.ink(p.oval(10, 10, 6), "green") : p.ink(p.curve([3, 7], [8, 13], [12, 7], [17, 13]), "ochre bold")), { seed: i + 2 })}</li>`
export const tally = (marks, total = marks.length) => `<ol class="tally" aria-label="一共 ${total} 题，答了 ${marks.length} 题，对了 ${marks.filter(Boolean).length} 题">${Array.from({ length: total }, (_, i) => dot(marks[i], i)).join("")}</ol>`
export const say = (html, good) => `<div class="say ${good ? "good" : "slip"}">${html}</div>`
export { escape }
