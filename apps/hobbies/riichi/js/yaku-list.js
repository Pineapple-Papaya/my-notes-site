// 役种一览：按多常见排的长条、「先认六种」能覆盖多少，还有整张役种表。数字都从数据里算，不手写。
import { load } from "./data.js"
import { back } from "./lesson.js"
import { BY_LUCK } from "./rules/parts.js"
import { YAKU } from "./rules/score.js"
import { covered, worth } from "./rules/worth.js"
import { CLOSE } from "./show.js"
import { laid } from "./teach.js"
import { figure, rich } from "./text.js"

const PAIRED = ["白", "发", "中", "场风", "自风"] // 合起来叫役牌
// 三段长条：先认六种、再认六种、其余的
export function coverHtml(odds, index) {
  const a = covered(odds, index.first), b = covered(odds, [...index.first, ...index.second]), parts = [[a, "先认六种", "green"], [b - a, "再认六种", "ochre"], [100 - b, "其余", ""]]
  return `<figure class="cover" role="img" aria-label="${parts.map(([n, t]) => `${t}，${Math.round(n)}%`).join("；")}"><div>${parts.map(([n, , c]) => `<i class="${c}" style="flex:${n}"></i>`).join("")}</div><ul>${parts.map(([n, t, c]) => `<li><i class="${c}"></i><b>${Math.round(n)}%</b>${t}</li>`).join("")}</ul></figure>`
}
// 最常见的几个，一根根横条
export const barsHtml = (book, n = 12) => {
  const rows = Object.entries(book.items).filter(([name]) => !PAIRED.includes(name)).map(([name, x]) => [name, x.rate ?? 0])
  rows.push(["役牌", PAIRED.map((k) => book.items[k].rate)])
  const top = (v) => (Array.isArray(v) ? Math.max(...v) : v)
  return `<ul class="odds common">${rows.sort((p, q) => top(q[1]) - top(p[1])).slice(0, n).map(([name, v]) => `<li><b>${name}</b><span class="rate"><i style="width:${(top(v) / 43) * 100}%"></i></span><em>${Array.isArray(v) ? "各约 8" : top(v) >= 9.5 ? Math.round(top(v)) : top(v).toFixed(top(v) >= 1.95 ? 0 : 1)}%</em></li>`).join("")}</ul>`
}
// ---------- 役种表 ----------
// 吃碰以后怎么样，单独一行，用颜色分开
const value = (name) => {
  const y = YAKU.find((x) => x[0] === name)
  if (!y) return `<b>${worth(name)}</b>`
  const [, full, open] = y
  return `<b>${full} 番</b><span class="${!open ? "ochre" : open < full ? "" : "green"}">${!open ? "吃碰以后不算" : open < full ? `吃碰以后 ${open} 番` : "吃碰以后也算"}</span>`
}
const line = (title, han, hand, how, id) => `<li${hand ? "" : ` class="told"`}><div class="yl-name"><h3>${id ? `<a href="#/learn/${id}">${title}</a>` : title}</h3><p>${han}</p></div>${hand ? `<div class="yl-hand">${hand}</div>` : ""}<p class="yl-how">${rich(how)}</p></li>`
// links 决定名字能不能点到那一课；对局里只看，不带链接
export function listHtml({ index, book, odds, rules }, { links = true } = {}) {
  const know = [...index.first, ...index.second], rest = book.groups.flatMap((g) => g.list).filter((n) => !know.includes(n)).sort((a, b) => book.items[b].rate - book.items[a].rate)
  const one = (name) => {
    const x = book.items[name], twin = book.extra[name]
    return line(name, value(name), BY_LUCK.includes(name) ? "" : laid({ ...x, ...x.show }, rules, { name }), `${x.how}${twin ? `${twin[1]}，叫${twin[0]}，双倍役满。` : ""}`, links && x.lesson)
  }
  const five = () => line("役牌", `<b>每种 1 番</b><span class="green">吃碰以后也算</span>`, figure([{ t: "555z", l: "白" }, { t: "666z", l: "发" }, { t: "777z", l: "中" }, { t: "111z", l: "东场的东" }, { t: "222z", l: "你坐南" }], 30), "白、发、中，加上场风和自己的风。哪一种凑齐三张，就有一番。", links && book.items.白.lesson)
  const list = (names) => names.map((n) => (n === "白" ? five() : PAIRED.includes(n) ? "" : one(n))).join("")
  const a = Math.round(covered(odds, index.first)), b = Math.round(covered(odds, know))
  return [["先认六种", `电脑互相打，一百次和牌里有 ${a} 次只用到这几种。`, index.first], ["再认六种", `加上它们，${b} 次都看得懂。`, index.second], ["少见的", "碰上了认得出来就行。越往下越少见。", rest], ["役满", "一副就到顶，闲家 32000 点。", book.yakuman]]
    .map(([title, about, names]) => `<section class="yaku-list"><h2>${title}</h2><p class="yl-about">${about}</p><ul>${list(names)}</ul></section>`).join("")
}
export const listData = async () => {
  const [index, book, odds, config] = await Promise.all(["learn/index.json", "book.json", "odds.json", "rules.json"].map(load))
  return { index, book, odds, rules: config.sets.majsoul }
}
// 对局里随手翻一眼：盖在牌桌上，关掉接着打
export async function openList(root) {
  const box = document.createElement("dialog")
  box.className = "sheet list-sheet"
  box.setAttribute("aria-labelledby", "list-title")
  box.innerHTML = `<h2 id="list-title">役种表</h2>${listHtml(await listData(), { links: false })}${CLOSE}`
  box.onclick = (e) => { if (e.target === box) box.close() }
  box.onclose = () => box.remove()
  root.append(box)
  box.showModal()
}
export async function page(app) {
  app.innerHTML = `<div class="lesson-top">${back("#/learn", "基础课")}</div><h1 class="page-title" tabindex="-1">役种表</h1>${listHtml(await listData())}<p class="wall-end"><a class="link" href="#/practice/yaku">做题：认役</a></p>`
  return { title: "役种表" }
}
