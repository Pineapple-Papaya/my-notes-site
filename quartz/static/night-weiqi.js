// 围棋棋盘：画棋盘、判断能不能落子。同步笔记时（scripts/topics.mjs）用它把 ```weiqi 代码块画成图，
// 页面上（night-play.js）用同一份代码接着下。
//
// 写法：每行一排，. 空点，X 黑，O 白，数字是第几手（单数黑、双数白），* 标出一个空点，小写字母给空点写上字母。
// 前面可以写几行「标题: …」「落子: 黑」（能点着下）「边: 上 左」（只画棋盘的一角，另外两边不封口）。
const N = 32, M = 26
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])

export function parse(text) {
  const opt = { title: "", turn: 0, edges: "上下左右" }
  const rows = []
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim()
    if (!l) continue
    const kv = l.match(/^(标题|落子|边)\s*[:：]\s*(.*)$/)
    if (!kv) rows.push([...l.replace(/\s+/g, "")])
    else if (kv[1] === "标题") opt.title = kv[2]
    else if (kv[1] === "边") opt.edges = kv[2]
    else opt.turn = /白/.test(kv[2]) ? 2 : 1
  }
  const w = Math.max(0, ...rows.map((r) => r.length))
  if (!w) throw new Error("棋盘是空的")
  const h = rows.length
  const grid = rows.map((r) => Array.from({ length: w }, (_, x) => stone(r[x] ?? ".")))
  return { ...opt, w, h, grid, marks: rows.map((r) => Array.from({ length: w }, (_, x) => (/[*a-z0-9]/.test(r[x] ?? "") ? r[x] : ""))) }
}
const stone = (c) => (c === "X" ? 1 : c === "O" ? 2 : /[0-9]/.test(c) ? (Number(c) % 2 ? 1 : 2) : 0)

// ---------- 规则 ----------
const around = (b, x, y) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, c]) => b[c]?.[a] !== undefined)
// 和 (x, y) 连在一起的子，以及它们一共有几口气
export function chain(b, x, y) {
  const color = b[y][x], seen = new Set([x + "," + y]), stones = [[x, y]], free = new Set()
  for (let i = 0; i < stones.length; i++)
    for (const [a, c] of around(b, ...stones[i])) {
      const k = a + "," + c
      if (!b[c][a]) free.add(k)
      else if (b[c][a] === color && !seen.has(k)) seen.add(k), stones.push([a, c])
    }
  return { stones, free: free.size }
}
const key = (b) => b.map((r) => r.join("")).join("/")
// 下一手。返回 { board, taken } 或 { no: 为什么不能下 }；past 是出现过的局面
export function play(board, x, y, color, past = []) {
  if (board[y][x]) return { no: "这里已经有子了" }
  const b = board.map((r) => [...r])
  b[y][x] = color
  let taken = 0
  for (const [a, c] of around(b, x, y))
    if (b[c][a] === 3 - color) {
      const g = chain(b, a, c)
      if (!g.free) for (const [p, q] of g.stones) (b[q][p] = 0), taken++
    }
  if (!chain(b, x, y).free) return { no: "禁入点：下在这里自己没有气，又提不掉对方" }
  if (past.includes(key(b))) return { no: "打劫：不能马上提回来，先在别处下一手" }
  return { board: b, taken }
}
export const position = key

// ---------- 画 ----------
const hoshi = (w, h) => {
  if (w !== h || ![9, 13, 19].includes(w)) return []
  const d = w === 9 ? 2 : 3, m = (w - 1) / 2, list = [d, w - 1 - d]
  const p = list.flatMap((x) => list.map((y) => [x, y]))
  p.push([m, m])
  if (w === 19) list.forEach((x) => p.push([x, m], [m, x]))
  return p
}
export function draw({ w, h, grid, marks, edges = "上下左右", title }, { last, points } = {}) {
  const W = (w - 1) * N + 2 * M, H = (h - 1) * N + 2 * M, X = (i) => M + i * N
  const open = (side) => (edges.includes(side) ? 0 : N * 0.55)
  const x0 = M - open("左"), x1 = X(w - 1) + open("右"), y0 = M - open("上"), y1 = X(h - 1) + open("下")
  const out = [`<path class="wq-wood" d="M${x0 - 14} ${y0 - 12}L${x1 + 13} ${y0 - 14}L${x1 + 15} ${y1 + 13}L${x0 - 13} ${y1 + 15}Z"/>`]
  let thin = "", bold = ""
  for (let i = 0; i < w; i++) (i === 0 && !open("左")) || (i === w - 1 && !open("右")) ? (bold += `M${X(i)} ${y0}V${y1}`) : (thin += `M${X(i)} ${y0}V${y1}`)
  for (let i = 0; i < h; i++) (i === 0 && !open("上")) || (i === h - 1 && !open("下")) ? (bold += `M${x0} ${X(i)}H${x1}`) : (thin += `M${x0} ${X(i)}H${x1}`)
  out.push(`<path class="wq-line" d="${thin}"/><path class="wq-line wq-edge" d="${bold}"/>`)
  for (const [x, y] of hoshi(w, h)) out.push(`<circle class="wq-dot" cx="${X(x)}" cy="${X(y)}" r="3.2"/>`)
  grid.forEach((r, y) =>
    r.forEach((c, x) => {
      const m = marks?.[y]?.[x] ?? ""
      if (c) {
        out.push(`<circle class="sk-stone ${c === 1 ? "black" : "white"}" cx="${X(x)}" cy="${X(y)}" r="14.2"/>`)
        if (/[0-9]/.test(m)) out.push(`<text class="wq-n ${c === 1 ? "on-black" : "on-white"}" x="${X(x)}" y="${X(y) + 5.5}">${m}</text>`)
        if (last && last[0] === x && last[1] === y) out.push(`<circle class="wq-last ${c === 1 ? "on-black" : "on-white"}" cx="${X(x)}" cy="${X(y)}" r="5"/>`)
      } else if (m === "*") out.push(`<circle class="wq-mark" cx="${X(x)}" cy="${X(y)}" r="7.5"/>`)
      else if (/[a-z]/.test(m)) out.push(`<circle class="wq-wood" cx="${X(x)}" cy="${X(y)}" r="10"/><text class="wq-n" x="${X(x)}" y="${X(y) + 5.5}">${m}</text>`)
      if (points && !c) out.push(`<circle class="wq-tap" role="button" tabindex="0" data-x="${x}" data-y="${y}" aria-label="第 ${x + 1} 列，第 ${y + 1} 行" cx="${X(x)}" cy="${X(y)}" r="15"/>`)
    }),
  )
  return `<svg class="wq-board" viewBox="0 0 ${W} ${H}" style="max-width:${Math.round(W * 1.15)}px" role="${points ? "group" : "img"}" aria-label="${esc(title || "棋盘")}">${out.join("")}</svg>`
}
// 代码块 → 页面里的一张图（没有脚本也看得到）
export function render(text) {
  const p = parse(text)
  const cap = p.title ? `<figcaption>${esc(p.title)}</figcaption>` : ""
  return `<figure class="wq"${p.turn ? ` data-play="weiqi" data-src="${esc(text).replace(/\r?\n/g, "&#10;")}"` : ""}>${draw(p)}${cap}</figure>`
}
