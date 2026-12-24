// 大牌体验室：给一副已经接近大牌的起手，不计成绩，放心去做。
// 起手都是真的发得出来的牌，只是挑出来的；平时多久遇到一次，由 tools/lab-odds.mjs 估算。
import { yakuArt } from "./book-art.js"
import { load } from "./data.js"
import { newGame } from "./game/match.js"
import { back } from "./lesson.js"
import { room } from "./play.js"
import { rulesOf, state, today } from "./store.js"

// near：起手的条件，和 js/rules/near.js 里算的是同一件事；goal：和的时候有其中一个役，就算做成
export const KINDS = {
  flush: { name: "混一色", goal: ["混一色", "清一色"], near: "起手有 10 张同一门花色和字牌", tip: "只留这一门和字牌。别的花色先打掉，剩下的顺子、刻子都能用。" },
  mixed: { name: "三色同顺", goal: ["三色同顺"], near: "起手已经有三色里的 8 张", tip: "三门各一组一样的顺子。缺的那张先留着位置，另一组和雀头慢慢凑。" },
  pairs: { name: "七对子", goal: ["七对子"], near: "起手就有 5 个对子", tip: "不吃不碰。单张里先打已经看见两张的，留还没露面的。" },
  orphans: { name: "国士无双", goal: ["国士无双", "国士无双十三面"], near: "起手有 10 种幺九牌", tip: "2 到 8 一张都不要。十三种凑齐，再多任意一张。" },
  dragons: { name: "大三元", goal: ["大三元", "小三元"], near: "白发中各有两张以上", tip: "别人打出白发中，就碰。另外一组和雀头用什么都行。" },
  hidden: { name: "四暗刻", goal: ["四暗刻", "四暗刻单骑"], near: "起手有两组刻子和两个对子", tip: "一次都不碰。对子留着，单张换成新的对子。" },
  winds: { name: "四喜", art: "小四喜", goal: ["小四喜", "大四喜"], near: "四种风都有，一共 7 张", tip: "风牌全留下，别人打出来就碰。差的那几张慢慢等。" },
}
export async function page(app, { id, go }) {
  const [config, lab] = await Promise.all([load("rules.json"), load("lab.json")])
  if (KINDS[id]) return begin(app, id, config, lab, go)
  app.innerHTML = `${back("#/book", "回到图鉴")}<h1 class="page-title" tabindex="-1">大牌体验室</h1><p class="page-note">挑一副已经接近大牌的起手，放心去做。不计成绩，别人也只陪你打牌。</p>
    <ul class="lab-list">${Object.entries(KINDS).map(([k, x]) => `<li><a href="#/lab/${k}">${yakuArt(x.art ?? x.name, { lit: true })}<b>${x.name}</b><span>${x.near}</span><em>平时大约每 ${round(lab.odds[k].every)} 局才有一次</em></a></li>`).join("")}</ul>
    <p class="small">一共随机发了 ${Math.round(lab.hands / 1e4)} 万副 13 张来估算。只算起手，不管后来做没做成。</p>`
  return { title: "大牌体验室" }
}
// 估算出来的数字只留两位，不装得很准
export const round = (n) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p }
function begin(app, id, config, lab, go) {
  const kind = KINDS[id], rules = rulesOf(config), s = state(), list = lab.seeds[id], seed = list[Math.floor(Math.random() * list.length)]
  const game = newGame({ length: "east", mode: "lab", level: "easy", rules, changes: s.settings.changes?.[rules.key], seed, id: "lab", day: today() })
  return room(app, game, config, go, { lab: { id, ...kind, every: round(lab.odds[id].every) } })
}
