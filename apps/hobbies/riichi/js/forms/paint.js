// 猜听牌区：在 34 种牌上涂深浅，越深越危险。可以分几巡，每巡改一次，最后翻牌对照。
import { dangerTo, openScene } from "../rules/scene.js"
import { countOf, kindOf, parse, sortTiles, tileOf } from "../rules/tiles.js"
import { waitShapes } from "../rules/explain.js"
import { groupsHtml, stack } from "../show.js"
import { keep, state } from "../store.js"
import { row } from "../table.js"
import { rich } from "../text.js"
import { nameOf, tileArt } from "../tiles.js"

const LEVEL = ["没涂", "浅", "深"], LINES = [[0, 9], [9, 18], [18, 27], [27, 34]]
export const mapHtml = (levels, { live = false, hits = [] } = {}) => `<div class="map${live ? "" : " small"}">${LINES.map(([a, b]) => `<div class="map-line">${Array.from({ length: b - a }, (_, i) => a + i).map((k) => {
  const cls = `tile paint-${levels[k]}${hits.includes(k) ? " hit" : ""}`, art = tileArt(tileOf(k), "flat", k)
  return live ? `<button type="button" class="${cls}" data-k="${k}" aria-label="${nameOf(tileOf(k))}，${LEVEL[levels[k]]}">${art}</button>` : `<span class="${cls}">${art}</span>`
}).join("")}</div>`).join("")}</div>`
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null)

export default function paint(q) {
  const { item, table } = q, scenes = (item.scenes ?? [item.scene]).map(openScene), who = item.who ?? 2, levels = new Array(34).fill(0)
  let at = 0
  const last = () => at === scenes.length - 1
  const step = () => {
    table.set(scenes[at], { intro: false }).open(null)
    q.opts.innerHTML = `<p class="map-key"><span class="tile paint-1"></span>有点危险<span class="tile paint-2"></span>很危险</p>${mapHtml(levels, { live: true })}<button type="button" class="btn sure">${last() ? "涂好了" : "下一巡"}</button>`
  }
  const end = () => {
    const s = scenes.at(-1), rates = dangerTo(s, who).map((r) => r.rate), by = (n) => rates.filter((_, k) => levels[k] === n), [none, light, deep] = [0, 1, 2].map((n) => mean(by(n)))
    const answer = parse(item.answer).map(kindOf), wrong = rates.flatMap((r, k) => (r === 0 && levels[k] ? [k] : [])), missed = rates.map((r, k) => [r, k]).filter(([r, k]) => !levels[k] && r > 7).sort((a, b) => b[0] - a[0])
    const colored = levels.filter(Boolean).length, rising = [none, light, deep].filter((x) => x !== null).every((x, i, a) => !i || x > a[i - 1])
    const right = colored > 3 && !wrong.length && rising
    // 一局猜中说明不了什么，把很多局合起来看
    let line = ""
    if (!q.again && colored) {
      const s0 = keep((x) => { const p = (x.paint.n ? x.paint : (x.paint = { n: 0, hit: [0, 0, 0], all: [0, 0, 0] })); p.n++; levels.forEach((n, k) => { p.all[n]++; if (answer.includes(k)) p.hit[n]++ }) }).paint
      const share = (n) => Math.round((100 * s0.hit[n]) / Math.max(1, s0.all[n]))
      line = s0.n >= 5 ? `最近 ${s0.n} 局合起来：涂深的牌里 ${share(2)}% 真的在听，涂浅的 ${share(1)}%，没涂的 ${share(0)}%。` : ""
    } else if (state().paint.n >= 5) line = ""
    const where = answer.map((k) => levels[k]), hit = where.every((n) => n === 2) ? "都在你涂深的地方" : where.some((n) => n) ? "有一部分在你涂过的地方" : "在你没涂的地方"
    const text = !colored ? "先从两边都没通过的中张涂起。" : wrong.length ? `<${tileOf(wrong[0])}>他打过，或者立直后通过了，是现物，不用涂。` : !rising ? `深浅没对上危险：${missed.length ? `<${tileOf(missed[0][1])}>两边都没通过，却没涂。` : "涂深的反而更安全。"}` : `越深的地方确实越危险。涂深的平均 ${(deep ?? light).toFixed(1)}%，没涂的 ${(none ?? 0).toFixed(1)}%。`
    const ref = rates.map((r) => (r >= 7.5 ? 2 : r >= 2.5 ? 1 : 0)), c = countOf(parse(item.hand))
    q.opts.innerHTML = ""
    q.finish({ right, text, tags: right ? [] : [wrong.length ? "漏看现物" : "危险排错了"], picks: levels.join(""), html: `<div class="reveal"><p>翻开来看：他听的牌${hit}。猜中不等于判断得好。</p>${row(sortTiles(parse(item.hand)), { size: 34 })}<div class="wait-list">${waitShapes(c, item.open ?? 0).map((w) => `<li>${stack(w.kind, 1)}<span class="to">←</span>${groupsHtml(w.groups, w.kind)}</li>`).join("")}</div></div>
      <div class="maps"><figure><figcaption>你涂的</figcaption>${mapHtml(levels, { hits: answer })}</figure><figure><figcaption>按统计表涂</figcaption>${mapHtml(ref, { hits: answer })}</figure></div>${line ? `<p class="also">${rich(line)}</p>` : ""}` })
  }
  q.giveUp = end
  q.opts.onclick = (e) => {
    const b = e.target.closest("[data-k]")
    if (b) {
      const k = Number(b.dataset.k)
      levels[k] = (levels[k] + 1) % 3
      b.className = `tile paint-${levels[k]}`
      b.setAttribute("aria-label", `${nameOf(tileOf(k))}，${LEVEL[levels[k]]}`)
    } else if (e.target.closest(".sure")) { if (last()) end(); else at++, step(), q.askEl.querySelector(".question").scrollIntoView({ block: "nearest" }) }
  }
  step()
}
