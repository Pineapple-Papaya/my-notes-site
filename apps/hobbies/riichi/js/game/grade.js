// 评分的规矩：差多少算打得不好、打错了，还要不要再多洗几次。页面和后台都用它，所以单独放，不带进阶的引擎。
import { kindOf } from "../rules/tiles.js"

export const GRADES = ["打对了", "也可以", "打得不好", "打错了"]

const red = (t) => t[0] === "0"
// 两个动作是不是一回事：打同一种牌就算一样，只有赤五和普通五要分开
export function sameAct(a, b) {
  if (a.type !== b.type) return false
  if (a.type === "discard") return kindOf(a.t) === kindOf(b.t) && red(a.t) === red(b.t) && !!a.riichi === !!b.riichi
  if (a.use) return a.use.slice().sort().join() === b.use.slice().sort().join()
  return a.t === undefined || b.t === undefined || kindOf(a.t) === kindOf(b.t)
}

// 重新洗牌的结果和先前的估计，谁更可靠就多听谁的。sum 是 deepen 里第二种打法的合计
export function settle(prior, sum) {
  if (!sum?.n) return { loss: prior.mean, sd: prior.sd, n: 0 }
  const mean = sum.wd / sum.n, se2 = Math.max(1, (sum.wq / sum.n - mean * mean) / sum.n), a = 1 / prior.sd ** 2, b = 1 / se2
  return { loss: Math.round((prior.mean * a + mean * b) / (a + b)), sd: Math.round(1 / Math.sqrt(a + b)), n: sum.n }
}
// 差得够多、又拿得准，才算打得不好、打错了；分不清的都算也可以。反过来我的明显更好（要更有把握），就算打对了。
// 线划在 300：差 180 到 300 点的，换一批洗牌、换更强的电脑接着打，都会缩水一半以上，不能算人打得不好
export const LINES = [300, 500]
export const gradeOf = ({ loss, sd, n }) => (loss >= LINES[1] && loss > 2 * sd ? 3 : loss >= LINES[0] && loss > 1.3 * sd ? 2 : loss <= -LINES[0] && -loss > 2.5 * sd && n >= 200 ? 0 : 1)
// 还要不要接着洗：已经分得清在哪一档，或者洗够了，就停。差得明显小的，一次也不用洗；要说人打得不好（或者比电脑还好），至少洗一轮。
// 前 400 次两条线都要分清；再往后，只有还卡在「要不要改」这条线上的才接着洗，最多 1200 次。要说人打错，得更有把握才停
export const BLOCKS = [200, 200, 400, 400]
const MOST = BLOCKS.reduce((a, n) => a + n)
export function settled({ loss, sd, n }) {
  if (n >= MOST) return true
  if (!n && Math.abs(loss) >= LINES[0]) return false
  return (n < 400 ? LINES : LINES.slice(0, 1)).every((x) => Math.abs(loss - x) > (loss >= LINES[0] ? 2.5 : 1.5) * sd)
}
