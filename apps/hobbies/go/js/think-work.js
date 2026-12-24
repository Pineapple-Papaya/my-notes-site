// 要算一会儿的事都在这里：电脑下一手、死子、哪块棋气少、复盘、过几天再考。平时在后台线程里跑
import { choose } from "./bots.js"
import { chains, danger, rescue } from "./check.js"
import { ownership } from "./engine.js"
import { lookBack, retry } from "./look-back.js"
import { replay } from "./record.js"

const N = 9, WAIT = 6000 // 进阶最多想多久
// near：只在这些点里找，复盘时大棋盘上重新下几手用；spot、m：过几天再考的那一处，这次下在哪里
export function answer(kind, { rec, tier, seed = 1, near, spot, m }, note) {
  if (kind === "review") return lookBack(rec, { note })
  if (kind === "retry") return retry(rec, spot, m)
  const g = replay(rec).at(-1)
  if (kind === "move") return choose(g, tier, { komi: rec.komi, seed, ms: WAIT, near }).move ?? -1
  // 下到底大多归了对方的棋，当成死子；对不对由下棋的人确认
  if (kind === "dead") {
    const own = ownership(g, { playouts: 800, seed: 3 })
    return chains(g.grid, N).filter((x) => x.stones.reduce((s, i) => s + own[i], 0) * (x.color === 1 ? 1 : -1) < 0).flatMap((x) => x.stones)
  }
  // 有没有一块自己的棋：气很少，对方下一手能吃，自己现在还救得回来
  if (kind === "thin") return chains(g.grid, N).some((x) => x.color === rec.me && x.air.length < 3 && danger(g.grid, N, x.at) && rescue(g.grid, N, x.at)?.length)
}
