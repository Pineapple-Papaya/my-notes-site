// 规则和来源：牌局用哪套规则、哪几条还没确认、数字从哪里来、答案怎么核对的。
import { load } from "./data.js"
import { keep, rulesOf, setSetting, state } from "./store.js"

const DIFF = [["结算的起点", "25000", "30000"], ["名次加减", "+15 +5 −5 −15", "+20 +10 −10 −20"], ["三家同时荣和", "都算", "流局"], ["四暗刻单骑这类役满", "双倍", "一倍"], ["延长时有人到 30000", "马上结束", "庄家还能连庄"], ["国士抢暗杠", "可以", "不行"]]
const out = (x) => `<a href="${x.url}" target="_blank" rel="noopener noreferrer">${x.name}</a>`
export async function page(app) {
  const [config, src, bots, odds, index, book] = await Promise.all(["rules.json", "sources.json", "bots.json", "odds.json", "learn/index.json", "book.json"].map(load)), { covered } = await import("./rules/worth.js"), { DANGER } = await import("./rules/safety.js")
  const NAME = (k) => k.startsWith("字牌") ? `字牌，已看见 ${k[2]} 张` : k.replace(/(\d+)$/, (n) => ` ${[...n].join("")}`)
  const fold = (title, body) => `<details class="fold about-part"><summary>${title}</summary><div>${body}</div></details>`
  const key = rulesOf(config).key
  app.innerHTML = `<h1 class="page-title" tabindex="-1">规则和来源</h1>
    <form class="rule-pick"><fieldset class="picks tight"><legend>和电脑打牌，用哪套规则</legend>${Object.entries(config.sets).map(([k, x]) => `<label><input type="radio" name="set" value="${k}"${k === key ? " checked" : ""}><span>${x.name}</span></label>`).join("")}</fieldset></form>
    <p class="page-note rule-note">课程和练习一直按雀魂的规则出题。${state().now ? "没打完的那一场不变，下一场起才用新的。" : ""}三人麻将没有做。</p>
    ${fold("一条条改", `<div class="toggles"></div><button type="button" class="btn plain" data-a="reset">改回原样</button>`)}
    ${fold("两套规则差在哪里", `<table class="chart"><thead><tr><th></th><th>雀魂</th><th>天凤</th></tr></thead><tbody>${DIFF.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join("")}</tbody></table>`)}
    ${fold("还没确认的几条", `<p>雀魂的资料里没写清楚，先照下面这样算。没有一道题靠它们定对错。和游戏里不一样时，以游戏为准。</p><ul class="dots">${[...config.unsure.majsoul, ...config.unsure.more].map((k) => `<li>${config.notes[k]}</li>`).join("")}</ul>`)}
    ${fold("危险度表", `<ul class="odds">${Object.entries(DANGER).map(([k, v]) => `<li><b>${NAME(k)}</b><span class="rate"><i style="width:${Math.max(1.5, (v / 12) * 100)}%"></i></span><em>${v}%</em></li>`).join("")}</ul><p>${src.danger.text}</p><p class="small">${src.danger.by}，${out(src.danger)}，2021 年</p>`)}
    ${fold("攻守起点表", `<table class="chart"><thead><tr><th></th><th>和牌</th><th>点炮</th></tr></thead><tbody>${src.attack.rows.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td class="green">约 ${b}%</td><td class="ochre">约 ${c}%</td></tr>`).join("")}</tbody></table><p>${src.attack.text}</p><p class="small">${src.attack.by}，${out(src.attack)}</p>`)}
    ${fold("役种有多常见", `<p>基础课和图鉴里写的「100 次和牌里约几次」，抄自天凤的公开统计：${book.rates.month}，${book.rates.who}，${book.rates.wins} 次和牌。只用了这张表的百分比，没有用牌谱。雀魂没有公开这样的表，两边的高手低手也不一样，拿来排先学哪几个就好。</p>
      <p>「先认六种」能看懂 ${Math.round(covered(odds, index.first))}%，是站内进阶电脑互相打 ${odds.games} 场半庄，数了 ${odds.wins} 次和牌算出来的。没和真人比过。</p><p class="small">${out({ name: "天鳳 役統計", url: book.rates.url })}</p>`)}
    ${fold("答案怎么核对的", `<table class="chart"><tbody>${src.check.rows.map((r) => `<tr><th scope="row">${r[0]}</th><td>${r[1]}</td><td class="green">${r[2]}</td></tr>`).join("")}</tbody></table><p>${src.check.text}</p><p class="small">${out(src.check.library)}，${src.check.library.text}</p>`)}
    ${fold("三档电脑差多少", `<table class="chart"><thead><tr><th></th><th>平均顺位</th><th>和牌</th><th>点炮</th></tr></thead><tbody>${bots.rows.map((r) => r.sides.map((x, i) => `<tr${i ? ` class="last"` : ""}><th scope="row">${x.level}</th><td${x.rank < 2.5 ? ` class="green"` : ""}>${x.rank}</td><td>${x.win}%</td><td>${x.deal}%</td></tr>`).join("")).join("")}</tbody></table><p>每两档同桌，各占两家，打 ${bots.rows[0].games} 场东风战。每高一档都强一些，可是没和真人比过，别把进阶的打法当标准答案。它们只看自己看得见的牌。</p>`)}
    ${fold("出处", `<ul class="lines">${src.list.map((x) => `<li>${out(x)}<span>${x.what}</span></li>`).join("")}</ul><p>${src.own}</p>`)}`
  const box = app.querySelector(".toggles"), draw = () => {
    const rules = rulesOf(config)
    box.innerHTML = config.items.map((x) => `<label class="check"><input type="checkbox" data-k="${x.key}"${rules[x.key] ? " checked" : ""}>${x.label}</label>`).join("")
    app.querySelector("[data-a=reset]").hidden = !Object.keys(state().settings.changes?.[rules.key] ?? {}).length
  }
  draw()
  app.querySelector(".rule-pick").onchange = (e) => { setSetting("rules", e.target.value); draw() }
  box.onchange = (e) => {
    const { key: set } = rulesOf(config), k = e.target.dataset.k
    keep((s) => {
      const all = (s.settings.changes = { ...s.settings.changes }), mine = (all[set] = { ...all[set] })
      if (config.sets[set][k] === e.target.checked) delete mine[k]
      else mine[k] = e.target.checked
    })
    app.querySelector("[data-a=reset]").hidden = !Object.keys(state().settings.changes[set]).length
  }
  app.querySelector("[data-a=reset]").onclick = () => { const { key: set } = rulesOf(config); keep((s) => { s.settings.changes = { ...s.settings.changes, [set]: {} } }); draw() }
  return { title: "规则和来源" }
}
