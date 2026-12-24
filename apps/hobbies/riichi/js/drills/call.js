// 该不该鸣。两条路都由内核算出来，只挑答案比较清楚的场面，写「参考」。
import { counts, riichiOf } from "../rules/scene.js"
import { isYakuPair } from "../rules/score.js"
import { paths } from "../rules/paths.js"
import { lacks, ROUTES } from "../rules/routes.js"
import { countOf, kindOf } from "../rules/tiles.js"
import { scan, see, WHO } from "./deal.js"
import { T } from "./common.js"

const REASON = {
  yakuhai: ["碰了就有役，还快了一步", "碰", "三张役牌自己就是役，吃碰以后也算。还快了一步，值得。", "如果手里已经有三四番，又离听牌很近，就可以不碰，留着立直。"],
  simple: ["断幺吃碰以后也算，还快了一步", "鸣", "全是中张，断幺有着落，又快了一步。", "如果手里一张宝牌都没有，又才第三四巡，可以先不急。"],
  none: ["鸣完没有役，凑齐了也和不了", "不鸣", "快是快了一步，可是鸣完手里没有役。", "如果手里有一对役牌，还能指望碰出来，就可以考虑。"],
  same: ["鸣完离听牌还是一样远", "不鸣", "离听牌的步数没变，手牌却少了三张，还不能再立直。", "如果鸣完就能确定一个大役，才值得。"],
  thin: ["有人立直，鸣完牌变少，守不住", "不鸣", "有人立直，鸣完还没听牌，手里能躲的牌却更少了。", "如果鸣完马上听牌，又够贵，就可以。"],
  flash: ["消一发只省一点点，自己却守不住", "不鸣", "消掉一发，他平均只少一点；你的牌少了三张，后面更难躲。", "如果鸣完离听牌更近，又还有几张现物，顺手消掉就行。"],
}
export function make(r, level = 1, rules) {
  const want = level === 1 ? r.pick(["yakuhai", "none", "same"]) : level === 2 ? r.pick(["simple", "thin", "none", "yakuhai"]) : r.pick(["thin", "flash", "simple", "none"])
  return scan(r, rules, { offer: (g) => g.all.flatMap((o) => {
    if (o.ron || o.how !== "discard" || g.closed(o.p) === false) return []
    const uses = [...o.pon.map((use) => ["pon", use]), ...o.chi.map((use) => ["chi", use])]
    if (!uses.length) return []
    const { raw, s } = see(g, o.p, { just: true }), from = (o.from - o.p + 4) % 4, foes = riichiOf(s), cs = counts(s)
    if (foes.length > 1) return []
    return uses.flatMap(([type, use]) => {
      const take = { type, t: o.t, use, from }, { stay, call } = paths(s, take, rules, cs), faster = call.shanten < stay.shanten, k = kindOf(o.t), hot = isYakuPair(k, s.seat, s.wind)
      const now = s.river[from]?.some((t) => t.includes("r")) && s.river[from].at(-1).includes("r")
      const why = foes.length ? (now && !faster ? "flash" : call.shanten > 0 && call.safe < stay.safe ? "thin" : null)
        : !faster ? (call.shanten === stay.shanten && !(hot && type === "pon") ? "same" : null)
          : !call.yaku ? (s.hand.some((t, i) => s.hand.some((u, j) => j > i && kindOf(u) === kindOf(t) && isYakuPair(kindOf(t), s.seat, s.wind))) ? null : "none")
            : hot && type === "pon" && stay.shanten > 1 && stay.han < 5 ? "yakuhai" : call.list.some(([x]) => x === "断幺") && stay.shanten > 1 && call.han > 1 ? "simple" : null
      if (why !== want) return []
      // 说「没有役」以前，先看看吃碰以后还算的役里，最近的一个差几张；差得不远就不出这一题
      let near = null
      if (why === "none") {
        const c = countOf([...s.hand, o.t])
        near = Object.entries(ROUTES).filter(([, x]) => x.open).map(([name]) => ({ name, n: lacks(c, name, s) })).sort((a, b) => a.n - b.n)[0]
        if (near.n < call.shanten + 3) return []
      }
      const [key, , text, flip] = REASON[why], yes = why === "yakuhai" || why === "simple", others = r.shuffle(Object.entries(REASON).filter(([x]) => x !== why && !(x === "flash" && why === "thin") && !(x === "thin" && why === "flash") && (foes.length || !["thin", "flash"].includes(x))).map(([, x]) => x[0])).slice(0, 2)
      return [{ form: "call", kind: "参考", level, scene: raw, take, ask: `${WHO[from]}打出${T(o.t)}${now ? "，横着放，立直" : ""}。${type === "pon" ? "碰" : "吃"}不${type === "pon" ? "碰" : "吃"}？`, right: yes ? 0 : 1, say: { "*": near ? `${text}吃碰以后还算的役里，${near.name}最近，也至少要换 ${near.n} 张。` : text }, flip, why: { options: [key, ...others], right: 0 }, tag: yes ? "太早弃和" : "鸣完守不住", reason: why }]
    })
  }) })
}
