// 结算：和的牌、役、符、点数、四家的变化，一步一步写出来。只画，不改牌局。
import { sortTiles } from "./rules/tiles.js"
import { roundName } from "./game/engine.js"
import { meldHtml, row, WHO, WIND } from "./table.js"
import { nameOf, tileArt } from "./tiles.js"

const sign = (n) => (n > 0 ? `+${n}` : String(n))
const flat = (t, i, cls = "") => `<span class="flat ${cls}">${tileArt(t, "flat", i)}</span>`

// 和的那副牌：和的那张圈起来，放在最后
export const wonHand = (w) => `<span class="won-hand" role="img" aria-label="${sortTiles(w.tiles).map(nameOf).join(" ")}，和${nameOf(w.t)}"><span class="row">${sortTiles(w.tiles).map((t, i) => flat(t, i)).join("")}</span>${flat(w.t, 3, "win")}${w.melds.map((m) => `<span class="won-meld">${meldHtml(m, 0)}</span>`).join("")}</span>`

// 符翻几次变成基本点，再乘几，最后进到整百
function ladder({ r, from }, dealer) {
  const { han, fu, pay, level, times } = r, each = (k) => (from === null ? (dealer ? `每家 ${pay.each}` : `庄家 ${pay.dealer}，闲家 ${pay.child}`) : `${pay.ron}`)
  if (times) return `<p class="sum"><b>${times > 1 ? `${times} 倍役满` : "役满"}</b><em>${each()} 点</em></p>`
  if (level) return `<p class="sum"><b>${han} 番${level}</b><span>${han < 5 ? `${fu} 符翻过了头，按满贯算` : "满贯以上不看符"}</span><em>${each()} 点</em></p>`
  const climb = [fu]
  for (let i = 0; i < han + 2; i++) climb.push(climb.at(-1) * 2)
  const base = climb.at(-1), m = from === null ? (dealer ? "每家 ×2" : "庄家 ×2，闲家 ×1") : dealer ? "×6" : "×4"
  return `<div class="ladder" role="img" aria-label="${fu} 符翻 ${han + 2} 次是 ${base}，${m}，进到整百"><span class="climb">${climb.map((x, i) => `<i style="--h:${i}">${x}</i>`).join("")}</span><span>${fu} 符，翻 ${han}+2 次</span><span>${m}，进到整百</span></div><p class="sum"><b>${han} 番 ${fu} 符</b><em>${each()} 点</em></p>`
}

export function settleHtml(g, me, { fresh = [] } = {}) {
  const { over, setup, dealer } = g, pos = (p) => (p - me + 4) % 4, who = (p) => (p === me ? "你" : WHO[pos(p)]), steps = []
  if (over.type === "win") for (const w of over.wins) {
    const { r } = w
    steps.push(`<h2>${w.from === null ? `${who(w.p)}自摸` : `${who(w.p)}和了${w.from === me ? "你" : who(w.from)}打的牌`}</h2>`, wonHand(w))
    const marks = [["宝牌", g.dora], ...(w.ura.length ? [["里宝牌", w.ura]] : [])]
    steps.push(`<p class="marks">${marks.map(([name, list]) => `<span>${name}指示牌${row(list, { size: 26 })}</span>`).join("")}</p>`)
    steps.push(`<ul class="yaku">${[...r.yaku, ...r.bonus].map((y) => `<li><b>${y.name}</b><span>${y.times ? (y.times > 1 ? "双倍役满" : "役满") : `${y.han} 番`}</span></li>`).join("")}</ul>`)
    if (!r.times && !r.level) steps.push(`<p class="fus">${r.parts.map(([name, n, k]) => `<span>${name}${k === undefined ? "" : row([["m", "p", "s", "z"][Math.floor(k / 9)]].map((s) => `${(k % 9) + 1}${s}`), { size: 20 })} <b>${n}</b></span>`).join(`<i>+</i>`)}${r.form === "pairs" ? "" : `<i>→</i><span><b>${r.fu}</b> 符</span>`}</p>`)
    steps.push(ladder(w, w.p === dealer))
    if (w.honba || w.pot) steps.push(`<p class="extra">${[w.honba && `${w.honba} 本场，加 ${w.honba * 300}`, w.pot && `桌上的 ${w.pot} 点供托也归${who(w.p)}`].filter(Boolean).join("；")}。</p>`)
  } else {
    steps.push(`<h2>${over.reason}</h2>`)
    if (over.ready) {
      const n = over.ready.filter(Boolean).length
      steps.push(`<p class="extra">${over.nagashi.length ? `${over.nagashi.map(who).join("和")}打出去的全是幺九牌，一张都没被鸣，按满贯收点。` : n === 0 || n === 4 ? `${n ? "四家都听牌" : "四家都没听牌"}，点数不动。` : `没听牌的一共付 3000，听牌的平分。`}</p>`)
      steps.push(`<ul class="ready">${[0, 1, 2, 3].map((i) => (me + i) % 4).filter((p) => over.ready[p]).map((p) => `<li><b>${who(p)}听牌</b>${row(sortTiles(g.seats[p].hand), { size: 24 })}${g.seats[p].melds.map((m) => `<span class="won-meld" style="--w:24px">${meldHtml(m, 0)}</span>`).join("")}</li>`).join("")}</ul>`)
    } else steps.push(`<p class="extra">点数不动，${who(dealer)}连庄。</p>`)
  }
  steps.push(`<table class="chart gains"><tbody>${[0, 1, 2, 3].map((i) => (me + i) % 4).map((p) => { const d = over.scores[p] - over.before[p]; return `<tr${p === me ? ` class="me"` : ""}><th scope="row">${WIND[g.windOf(p)]}　${p === me ? "你" : WHO[pos(p)]}</th><td>${over.before[p]}</td><td class="${d > 0 ? "green" : d < 0 ? "ochre" : "same"}">${d ? sign(d) : ""}</td><td><b>${over.scores[p]}</b></td></tr>` }).join("")}</tbody></table>`)
  if (fresh.length) steps.push(`<p class="fresh"><a class="link" href="#/book">图鉴里多了一张：${fresh.join("、")}</a></p>`)
  return `<div class="settle" role="group" aria-label="${roundName(setup)}结算">${steps.map((x, i) => `<div class="step" style="--i:${i}">${x}</div>`).join("")}</div>`
}
