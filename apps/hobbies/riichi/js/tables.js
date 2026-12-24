// 课程里要记的两张小表。点数由内核算出来，不手写。
import { settle } from "./rules/score.js"

// 役名、没吃碰几番、吃碰以后几番（0 是不算）
export const EIGHT = [["立直", 1, 0], ["平和", 1, 0], ["七对子", 2, 0], ["断幺", 1, 1], ["役牌", 1, 1], ["对对和", 2, 2], ["一气通贯", 2, 1], ["混一色", 3, 2]]
const eight = () => `<table class="chart"><thead><tr><th scope="col">役</th><th scope="col">没吃碰</th><th scope="col">吃碰以后</th></tr></thead><tbody>${EIGHT.map(([name, a, b]) => `<tr><th scope="row">${name}</th><td>${a} 番</td><td class="${!b ? "ochre" : b < a ? "less" : "green"}">${!b ? "不算" : b < a ? `${b} 番，少一番` : `${b} 番`}</td></tr>`).join("")}</tbody></table>`

export const points = (rules = {}) => [30, 40].flatMap((fu) => [1, 2, 3, 4].map((han) => ({ fu, han, ...Object.fromEntries([false, true].map((dealer) => [dealer ? "dealer" : "child", settle({ han, fu, dealer, tsumo: false }, rules)])) })))
const chart = () => {
  const all = points(), cell = (fu, han, who) => all.find((x) => x.fu === fu && x.han === han)[who], big = settle({ han: 5, fu: 30, dealer: false }, {}), bigD = settle({ han: 5, fu: 30, dealer: true }, {})
  const line = (label, fu, who) => `<tr><th scope="row">${label}</th>${[1, 2, 3, 4].map((han) => { const p = cell(fu, han, who); return `<td class="${p.level ? "green" : ""}">${p.ron}</td>` }).join("")}<td class="green">${(who === "dealer" ? bigD : big).ron}</td></tr>`
  return `<table class="chart"><thead><tr><th scope="col">荣和</th>${["1 番", "2 番", "3 番", "4 番", "5 番"].map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${line("闲家 30 符", 30, "child")}${line("闲家 40 符", 40, "child")}${line("庄家 30 符", 30, "dealer")}${line("庄家 40 符", 40, "dealer")}</tbody></table>`
}
export const tableHtml = (name) => ({ eight, points: chart })[name]()
