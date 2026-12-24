// 读牌练习用的发牌：一半的局照常发，另一半让某一家起手就偏向染手、对子手或碰碰胡，免得十局里九局都是普通手。
// 统计比例（data/reading.json）和出题用的是同一套发牌，所以比例和题目对得上。
import { dealDeck } from "../game/engine.js"
import { rng } from "../rules/random.js"
import { kindOf } from "../rules/tiles.js"

export function themedDeck(seed, rules) {
  const deck = dealDeck(seed, rules), r = rng(seed ^ 0x5bd1e995)
  if (r.int(2)) return deck
  const hand = deck.hands[r.int(4)], kind = r.pick(["color", "color", "pairs", "pons"]), live = deck.live
  // 从牌山里换一张合适的牌进来
  const swap = (i, ok) => { for (let n = 0, j = r.int(live.length); n < live.length; n++, j = (j + 1) % live.length) if (ok(kindOf(live[j]))) { [hand[i], live[j]] = [live[j], hand[i]]; return } }
  if (kind === "color") {
    const s = r.int(3), fits = (k) => k >= 27 || Math.floor(k / 9) === s
    hand.forEach((t, i) => { if (!fits(kindOf(t)) && r.next() < 0.72) swap(i, fits) })
  } else {
    const list = r.shuffle([...Array(34).keys()]).slice(0, kind === "pairs" ? 5 : 4), want = list.flatMap((k, i) => new Array(kind === "pons" && i < 2 ? 3 : 2).fill(k)), rest = hand.map((t, i) => [kindOf(t), i])
    for (const k of want) {
      const own = rest.findIndex(([x]) => x === k)
      if (own >= 0) { rest.splice(own, 1); continue }
      const at = rest.findIndex(([x]) => !want.includes(x))
      if (at < 0) break
      const [[, i]] = rest.splice(at, 1)
      swap(i, (x) => x === k)
    }
  }
  return deck
}
