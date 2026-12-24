// 筋和壁。1 级看一家的牌河，认现物、筋、半筋、无筋；2 级整张桌子；3 级找出四张都看见而少掉的两面。
import { counts, dangerTo } from "../rules/scene.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { foesOf, scan, see, WHO } from "./deal.js"
import { T } from "./common.js"

const NAMES = ["现物", "筋", "半筋", "无筋"]
const two = ([a, b]) => `${tileOf(a)[0]}${tileOf(b)}`
// 把一张牌为什么是这一档说清楚。row 是 classify 给的那一行
export function because(row, river, late = []) {
  const k = row.kind, at = river.findIndex((t) => kindOf(t) === k), fig = row.ways.map((w) => ({ t: two(w.shape), l: w.suji ? "不会听这里" : w.wall.length ? "凑不出来" : "可能听这里", c: w.open ? "ochre" : "green", gone: !w.open }))
  if (row.group === "现物") return { text: at >= 0 ? `他第 ${at + 1} 巡自己打过${T(k)}，和它就是振听。` : `他立直以后别家打过${T(k)}，他没和，从此也不能和了。`, fig: [] }
  const how = (w) => { const d = T(w.other); return w.suji ? `${d}是现物，${T(w.shape[0])}${T(w.shape[1])}不可能` : `${T(w.shape[0])}${T(w.shape[1])}等${T(Math.min(k, w.other))}${T(Math.max(k, w.other))}` }
  if (row.group === "筋") return { text: row.ways.length > 1 ? `两边的${T(row.ways[0].other)}和${T(row.ways[1].other)}都是现物，两面都等不到${T(k)}。` : `${T(row.ways[0].other)}是现物，所以两面等不到${T(k)}。坎张、双碰、单骑还是会中。`, fig }
  if (row.group === "半筋") { const [a, b] = [...row.ways].sort((x, y) => (x.open ? 1 : 0) - (y.open ? 1 : 0)); return { text: `只有一边：${how(a)}；另一边${how(b)}，还有可能。`, fig } }
  return { text: row.ways.length > 1 ? `${T(row.ways[0].other)}和${T(row.ways[1].other)}他都没通过，两边的两面都可能。` : `${T(row.ways[0].other)}没通过，${how(row.ways[0])}，还有可能。`, fig }
}
export function make(r, level = 1, rules) {
  return scan(r, rules, { turn(g, { p: me }) {
    const who = foesOf(g, me)
    if (who.length !== 1 || g.seats[me].riichi) return
    const [w] = who, { raw, s } = see(g, me)
    if (level === 1 && s.passedBy[w].length) return
    const scene = level === 1 ? { ...raw, view: "river", who: w, river: raw.river.map((x, i) => (i === w ? x : "")), dora: "", hand: "", drawn: undefined, melds: undefined, passedBy: undefined, riichi: undefined } : { ...raw }
    if (level === 1) for (const key of Object.keys(scene)) if (scene[key] === undefined || scene[key] === "") delete scene[key]
    const rows = dangerTo(level === 1 ? { ...s, hand: [], drawn: null, river: s.river.map((x, i) => (i === w ? x : [])), dora: [], melds: [[], [], [], []], passedBy: null } : s, w)
    if (level === 3) {
      const { seen } = counts(s), wall = r.shuffle([...Array(27).keys()].filter((k) => seen[k] === 4 && k % 9 > 1 && k % 9 < 7 && rows[k].rate))
      for (const k of wall) {
        const safer = rows.filter((x) => x.kind !== k && x.group === "壁" && x.ways.some((y) => y.wall.includes(k))), other = r.shuffle(rows.filter((x) => x.kind < 27 && Math.floor(x.kind / 9) === Math.floor(k / 9) && x.group === "无筋" && x.kind !== k))
        if (!safer.length || other.length < 2) continue
        const a = r.pick(safer), list = r.shuffle([a, other[0], other[1]].map((x) => x.kind)), gone = a.ways.find((x) => x.wall.includes(k))
        return { form: "choice", kind: "正解", level, scene: raw, tag: "危险排错了", ask: `四张${T(k)}都看见了。哪张牌因此更安全？`, options: list.map(T), right: list.indexOf(a.kind), say: { "*": { text: `没人再有${T(k)}，${T(gone.shape[0])}${T(gone.shape[1])}这组两面凑不出来，${T(a.kind)}只剩单骑、双碰这些听法。`, fig: a.ways.map((x) => ({ t: two(x.shape), l: x.open ? "可能听这里" : "凑不出来", gone: !x.open })) } } }
      }
      return
    }
    const pool = rows.filter((x) => x.kind < 27 && NAMES.includes(x.group)), want = r.pick(NAMES), list = pool.filter((x) => x.group === want && (level === 1 || !x.byWall))
    if (!list.length || s.river[w].length < 6) return
    const row = r.pick(list), say = because(row, s.river[w].map((t) => t.slice(0, 2)))
    return { form: "choice", kind: "正解", level, scene, tag: want === "现物" ? "漏看现物" : "危险排错了", ask: `${WHO[w]}立直。${T(row.kind)}对他来说是哪一种？`, options: NAMES, right: NAMES.indexOf(want), say: { "*": say.fig.length ? say : say.text } }
  } })
}
