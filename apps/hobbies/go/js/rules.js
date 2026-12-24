// 围棋规则。只管对错，不碰界面。
// 棋盘是一维数组：0 空，1 黑，2 白；下标从左上角开始，一行一行往下数。
export const EMPTY = 0, BLACK = 1, WHITE = 2
export const SIDE = { [BLACK]: "黑", [WHITE]: "白" }
export const other = (c) => 3 - c
const LETTERS = "ABCDEFGHJKLMNOPQRST" // 按惯例没有 I

export function toIndex(name, size) {
  const x = LETTERS.indexOf(name[0].toUpperCase()), row = Number(name.slice(1))
  if (x < 0 || x >= size || !(row >= 1 && row <= size)) throw new Error(`坐标不对：${name}`)
  return (size - row) * size + x
}
export const toName = (i, size) => LETTERS[i % size] + (size - Math.floor(i / size))

export function neighbors(i, size) {
  const x = i % size, out = []
  if (i >= size) out.push(i - size)
  if (x < size - 1) out.push(i + 1)
  if (i < size * (size - 1)) out.push(i + size)
  if (x > 0) out.push(i - 1)
  return out
}

// 和 i 连在一起的同色棋子，以及它们共用的气
export function groupAt(grid, size, i) {
  const color = grid[i], stones = new Set([i]), liberties = new Set(), todo = [i]
  if (!color) return { stones: [], liberties: [] }
  while (todo.length)
    for (const n of neighbors(todo.pop(), size)) {
      if (grid[n] === EMPTY) liberties.add(n)
      else if (grid[n] === color && !stones.has(n)) stones.add(n), todo.push(n)
    }
  return { stones: [...stones], liberties: [...liberties] }
}

export function newGame({ size = 9, black = [], white = [], turn = "black" } = {}) {
  const grid = new Array(size * size).fill(EMPTY)
  for (const [list, color] of [[black, BLACK], [white, WHITE]])
    for (const name of list) {
      const i = toIndex(name, size)
      if (grid[i]) throw new Error(`${name} 摆了两颗子`)
      grid[i] = color
    }
  return {
    size, grid, turn: turn === "white" ? WHITE : BLACK,
    seen: [grid.join("")], // 出现过的局面，用来判断打劫和全局同形
    captured: { [BLACK]: 0, [WHITE]: 0 }, // 各提了对方几颗
    passes: 0, last: null, taken: [],
  }
}

// 下一手。不改动传进来的局面；不能下时说明原因：
// occupied 有子 / suicide 禁入点 / ko 打劫 / repeat 全局同形再现
export function play(game, i) {
  const { size, turn } = game
  if (!Number.isInteger(i) || i < 0 || i >= size * size) return { ok: false, reason: "outside" }
  if (game.grid[i]) return { ok: false, reason: "occupied" }
  const grid = game.grid.slice()
  grid[i] = turn
  const taken = new Set()
  for (const n of neighbors(i, size))
    if (grid[n] === other(turn)) {
      const g = groupAt(grid, size, n)
      if (!g.liberties.length) g.stones.forEach((s) => taken.add(s))
    }
  taken.forEach((s) => (grid[s] = EMPTY)) // 先提对方，再看自己有没有气
  if (!groupAt(grid, size, i).liberties.length) return { ok: false, reason: "suicide" }
  const key = grid.join("")
  if (key === game.seen.at(-2)) return { ok: false, reason: "ko" }
  if (game.seen.includes(key)) return { ok: false, reason: "repeat" }
  return {
    ok: true,
    game: {
      size, grid, turn: other(turn), seen: [...game.seen, key],
      captured: { ...game.captured, [turn]: game.captured[turn] + taken.size },
      passes: 0, last: i, taken: [...taken],
    },
  }
}

export const pass = (game) => ({ ...game, turn: other(game.turn), passes: game.passes + 1, last: null, taken: [] })

// 中国规则数子：活子加上围住的空点。dead 是双方确认过的死子。
// 两边都挨着的空点（单官）各算一半。贴子由调用的地方决定，这里不管。
export function score(game, dead = []) {
  const { size } = game, grid = game.grid.slice()
  dead.forEach((i) => (grid[i] = EMPTY))
  const area = { [BLACK]: [], [WHITE]: [] }, neutral = [], done = new Set()
  grid.forEach((c, i) => {
    if (c) return area[c].push(i)
    if (done.has(i)) return
    const region = [i], borders = new Set()
    done.add(i)
    for (let k = 0; k < region.length; k++)
      for (const n of neighbors(region[k], size)) {
        if (grid[n]) borders.add(grid[n])
        else if (!done.has(n)) done.add(n), region.push(n)
      }
    ;(borders.size === 1 ? area[[...borders][0]] : neutral).push(...region)
  })
  return {
    black: area[BLACK].length + neutral.length / 2,
    white: area[WHITE].length + neutral.length / 2,
    blackArea: area[BLACK], whiteArea: area[WHITE], neutral,
  }
}
