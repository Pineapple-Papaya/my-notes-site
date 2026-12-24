// 大牌体验室的「起手」：13 张里已经有多少张用得上。条件写得很直白，估算频率和发牌用的是同一份。
const has = (c, from, n) => { let m = 0; for (let i = 0; i < n; i++) if (c[from + i]) m++; return m }
const sum = (c, list) => list.reduce((n, k) => n + c[k], 0)
const WINDS = [27, 28, 29, 30], DRAGONS = [31, 32, 33]
export const NEAR = {
  flush: (c) => { const z = sum(c, [...WINDS, ...DRAGONS]); return [0, 9, 18].some((s) => { let n = z; for (let i = 0; i < 9; i++) n += c[s + i]; return n >= 10 }) },
  mixed: (c) => [0, 1, 2, 3, 4, 5, 6].some((i) => has(c, i, 3) + has(c, i + 9, 3) + has(c, i + 18, 3) >= 8),
  pairs: (c) => { let n = 0; for (const x of c) if (x > 1) n++; return n >= 5 },
  orphans: (c) => { let n = 0; for (let k = 0; k < 34; k++) if (c[k] && (k > 26 || k % 9 === 0 || k % 9 === 8)) n++; return n >= 10 },
  dragons: (c) => DRAGONS.every((k) => c[k] > 1),
  hidden: (c) => { let t = 0, p = 0; for (const x of c) if (x > 2) t++; else if (x === 2) p++; return t >= 2 && t + p >= 4 },
  winds: (c) => WINDS.every((k) => c[k]) && sum(c, WINDS) >= 7,
}
