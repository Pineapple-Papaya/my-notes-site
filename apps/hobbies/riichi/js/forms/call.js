// 该不该鸣：两条路并排画。鸣了几向听、几张进张、最多几番、还剩几张安全牌；不鸣又怎样。
import { counts } from "../rules/scene.js"
import { calm, row } from "../table.js"
import { rich } from "../text.js"
import { paths } from "../rules/paths.js"

const STEP = ["听牌", "一向听", "两向听", "三向听", "四向听", "五向听", "六向听"]
export default function call(q) {
  const { item, s, table } = q, { take } = item, name = take.type === "pon" ? "碰" : "吃", right = [].concat(item.right)
  const two = paths(s, take, q.rules, counts(s)), whys = item.why?.options.map((text, i) => ({ text, i })).sort(() => Math.random() - 0.5)
  table.open(null)
  const line = (label, value, tone = "") => `<li class="${tone}"><span>${label}</span><b>${value}</b></li>`
  const side = (p, title, tiles) => `<div class="side${p.best ? " best" : ""}"><p class="side-head">${title}${tiles}</p><ul class="facts">${line("离听牌", STEP[p.shanten])}${line(p.shanten === 0 ? "能和的牌" : "进张", `${p.total} 张`)}${line("看得见的番", p.yaku ? `${p.han} 番` : "没有役", p.yaku ? "" : "ochre")}${p.safe === null ? "" : line("手里的现物", `${p.safe} 张`, p.safe ? "" : "ochre")}</ul></div>`
  const show = () => `<div class="pair">${side({ ...two.call, best: right.includes(0) }, `<span>${name}</span>`, `${row([take.t, ...take.use], { size: 26 })}<span>打</span>${row([two.call.t], { size: 26 })}`)}${side({ ...two.stay, best: right.includes(1) }, "<span>不鸣，继续摸</span>", "")}</div>`
  const end = (i, j) => {
    const ok = i !== undefined && right.includes(i), okWhy = !item.why || j === undefined ? ok && !item.why : [].concat(item.why.right).includes(j)
    const { text } = q.sayFor(i ?? "*")
    q.opts.querySelectorAll(".option").forEach((b) => { const k = Number(b.dataset.i); b.classList.toggle("good", q.opts.dataset.step === "why" ? [].concat(item.why.right).includes(whys[k].i) : right.includes(k)) })
    q.finish({ right: ok && okWhy, text, picks: [i, j], html: show(), tags: ok && okWhy ? [] : [item.tag ?? "鸣完守不住"] })
  }
  q.giveUp = () => end()
  q.choose([name, "不鸣"], (i) => {
    if (!item.why) return end(i)
    setTimeout(() => {
      if (q.done) return
      q.askEl.innerHTML = `<p class="picked-line">你选了：${[name, "不鸣"][i]}</p><p class="question">最关键的理由是？</p>`
      q.opts.dataset.step = "why"
      q.choose(whys.map((w) => w.text), (j) => end(i, whys[j].i))
      q.opts.querySelector(".option").focus({ preventScroll: true })
    }, calm() ? 0 : 160)
  })
}
