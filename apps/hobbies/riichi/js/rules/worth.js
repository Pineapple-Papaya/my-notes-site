// 一个役值几番、吃碰以后怎样、多常见。都从规则表和统计里算，不另外写一遍。只算，不画。
import { YAKU, YAKUMAN } from "./score.js"

// 吃碰以后还算不算，直接查规则里那张表
export const worth = (name) => {
  const y = YAKU.find((x) => x[0] === name), big = YAKUMAN.find((x) => x[0] === name)
  if (big) return big[1] > 1 ? "双倍役满" : "役满"
  if (!y) return ""
  const [, full, open] = y
  return !open ? `没吃碰 ${full} 番，吃碰以后不算` : open < full ? `没吃碰 ${full} 番，吃碰以后 ${open} 番` : `${full} 番，吃碰以后也算`
}
// 多常见：挑一个读得出来的整数。rate 是百分比，from 是这份统计的来历
export const often = (rate, from) => {
  if (rate === undefined) return ""
  if (!rate) return `${from.month}的 ${Math.round(from.wins / 1e4)} 万次和牌里，一次都没有`
  const [n, unit] = rate >= 0.95 ? [rate, "100"] : rate >= 0.095 ? [rate * 10, "1000"] : rate >= 0.0095 ? [rate * 100, "1 万"] : rate >= 0.00095 ? [rate * 1000, "10 万"] : [rate * 10000, "100 万"]
  return `${unit} 次和牌里约 ${Math.round(n)} 次`
}
// 吃碰以后，每个役是没了、少一番，还是照旧
export const fates = () => { const g = { gone: [], less: [], same: [] }; for (const [name, full, open] of YAKU) g[!open ? "gone" : open < full ? "less" : "same"].push(name); return g }
// 认得这些役，就全看得懂的和牌占百分之几。odds 是电脑对打的统计
export const covered = (odds, names) => {
  const know = new Set(names)
  let n = 0
  for (const [key, k] of Object.entries(odds.sets)) if (key.split("|")[0].split("+").every((y) => know.has(y))) n += k
  return (100 * n) / odds.wins
}
