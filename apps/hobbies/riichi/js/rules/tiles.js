// 牌的写法和编号。m 万、p 筒、s 条、z 字牌（1 到 7 是东南西北白发中），0 是赤五。
// 计算时用编号：0–8 万，9–17 筒，18–26 条，27–33 字牌。
const SUITS = "mpsz"

export const kindOf = (t) => SUITS.indexOf(t[1]) * 9 + Number(t[0] === "0" ? 5 : t[0]) - 1
export const tileOf = (k) => `${(k % 9) + 1}${SUITS[Math.floor(k / 9)]}`

// "123m0p55z" → ["1m", "2m", "3m", "0p", "5z", "5z"]
export function parse(text) {
  const clean = text.replace(/\s/g, "")
  if (!/^(?:\d+[mps]|[1-7]+z)*$/.test(clean)) throw new Error(`看不懂的牌：${text}`)
  return [...clean.matchAll(/(\d+)([mpsz])/g)].flatMap(([, digits, suit]) => [...digits].map((d) => d + suit))
}

export function countOf(tiles) {
  const c = new Array(34).fill(0)
  for (const t of tiles) c[kindOf(t)]++
  return c
}

export const sortTiles = (tiles) => [...tiles].sort((a, b) => kindOf(a) - kindOf(b) || a[0] - b[0])
export const isEdge = (k) => k >= 27 || k % 9 === 0 || k % 9 === 8 // 一、九和字牌
