// 可以重现的随机数：同一个种子，每次都得到同一串。出题、对局、平行牌局都用它。
export function rng(seed) {
  let s = seed >>> 0
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const int = (n) => Math.floor(next() * n)
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = int(i + 1)
      ;[list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }
  return { next, int, shuffle, pick: (list) => list[int(list.length)], get state() { return s } }
}
export const hashOf = (text) => {
  let h = 2166136261
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return h >>> 0
}
