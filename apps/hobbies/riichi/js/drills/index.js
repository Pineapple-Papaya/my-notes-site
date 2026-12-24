// 所有练习的名单。加一种练习：写一个出题文件，在这里加一行。
// store：data/drills/ 里有没有存好的题；levels：几级；top 是「今天十题」里会不会出现
import { load } from "../data.js"
import { rng } from "../rules/random.js"
import { recolor } from "./common.js"

export const DRILLS = {
  cut: { name: "何切", note: "14 张选一张", g: "hand", levels: 4, about: ["一向听，差得多", "两向听，或者差得少", "最快和最好不是同一张", "加上宝牌、役和看得见的牌"], file: () => import("./cut.js") },
  five: { name: "五块牌", note: "圈出五块，找出多余的", g: "hand", levels: 3, about: ["五块加孤张", "六块拆一块", "六块，差得更少"], file: () => import("./five.js") },
  waits: { name: "认听牌", note: "点出所有能和的牌", g: "hand", levels: 4, about: ["两面、坎张、边张", "双碰和单骑", "三张以上的复合形", "清一色"], file: () => import("./waits.js") },
  pairoff: { name: "二选一", note: "两种打法并排比", g: "hand", levels: 3, about: ["差得明显", "差得少一些", "好形太慢的时候"], file: () => import("./pairoff.js") },
  path: { name: "做役路线", note: "五个役里挑最现实的", g: "hand", levels: 2, about: ["一眼能分开", "差一张"], file: () => import("./path.js") },
  yaku: { name: "认役", note: "和好的牌，有哪几个役", g: "count", levels: 4, about: ["只有一个役", "几个役叠在一起", "吃碰过，有的没有役", "少见的役和役满"], file: () => import("./yaku.js") },
  riichi: { name: "立直还是默听", note: "听牌了，出不出声", g: "count", levels: 2, about: ["看役和打点", "再看巡目和点差"], file: () => import("./riichi.js") },
  find: { name: "三秒找现物", note: "点出手里所有现物", g: "guard", levels: 3, about: ["只看他的牌河", "算上立直以后通过的", "两家立直"], file: () => import("./find.js") },
  suji: { name: "筋和壁", note: "现物、筋、半筋还是无筋", g: "guard", levels: 3, about: ["一家的牌河", "整张桌子", "四张都看见的牌"], file: () => import("./suji.js") },
  order: { name: "排序", note: "5 张牌从安全到危险", g: "guard", levels: 3, about: ["一家的牌河", "整张桌子", "说出最硬的依据"], file: () => import("./order.js") },
  hold: { name: "守到底", note: "从立直守到流局", g: "guard", levels: 2, about: ["一直有安全牌", "安全牌会用完"], file: () => import("./hold.js") },
  both: { name: "两家夹击", note: "两边都要防", g: "guard", levels: 3, about: ["有共同的现物", "没有共同的现物", "一家立直、一家染手"], file: () => import("./both.js") },
  push: { name: "攻还是守", note: "有人立直，走哪条路", g: "mind", levels: 3, about: ["听牌和两向听", "一向听", "改一个条件再问"], file: () => import("./push.js") },
  read: { name: "看懂对手", note: "牌河和副露在说什么", g: "mind", levels: 5, about: ["找事实", "猜方向", "看副露", "猜听牌区", "边打边更新"], steps: true, file: () => import("./read.js") },
  call: { name: "该不该鸣", note: "两条路并排看", g: "mind", levels: 3, about: ["役牌、没有役、没变快", "断幺和守得住", "有人刚立直"], file: () => import("./call.js") },
  place: { name: "抢顺位", note: "最后一局，要多少点", g: "count", levels: 3, about: ["荣和与直击", "自摸、本场、供托", "听牌料和西入"], file: () => import("./place.js") },
  points: { name: "算点", note: "番、符、点数", g: "count", levels: 3, about: ["荣和", "加上自摸", "自己数番"], file: () => import("./points.js") },
  win: { name: "能不能和", note: "役和振听", g: "count", levels: 1, about: ["役和振听"], file: () => import("./win.js") },
}
export const ORDER = ["hand", "guard", "mind", "count"]
const pause = () => new Promise((ok) => setTimeout(ok))

// 现做一题。做不出来就再试，每试一会儿让页面喘口气
export async function invent(k, level, r, rules, { tries = 4000, skip } = {}) {
  const { make } = await DRILLS[k].file(), extra = k === "read" && level === 2 ? { odds: (await load("reading.json")).odds } : {}
  let since = performance.now()
  for (let i = 0; i < tries; i++) {
    const item = make(r, level, rules, extra)
    if (item && !skip?.has(item.print)) return { ...item, id: `${k}-${level}-${(r.state >>> 0).toString(36)}`, k, level }
    if (performance.now() - since > 24) await pause(), (since = performance.now())
  }
  return null
}
// 给一题：先用存好的，没做过的优先；存好的做完了再现做
export async function deal(k, level, { rules, used = new Set(), seed = Math.floor(Math.random() * 2 ** 32) } = {}) {
  const r = rng(seed), stock = await load(`drills/${k}.json`).catch(() => []), fresh = stock.filter((x) => x.level === level && !used.has(x.id))
  if (fresh.length) return { ...r.pick(fresh), k }
  return (await invent(k, level, r, rules)) ?? (stock.length ? { ...r.pick(stock), k } : null)
}
// 错题再出现时换花色；摆在桌上的牌局不换（点数和役会跟着变），只换选项的次序
export const again = (item, r = rng(Date.now())) => (item.play || item.scene?.view === "full" || item.scenes || item.scene?.melds || item.form === "choice" ? item : recolor(item, r))
