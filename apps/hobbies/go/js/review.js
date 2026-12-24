// 复习的日子怎么排，进度文件怎么检查和合并。只算不存，方便测试。
export const GAPS = [1, 3, 7, 14] // 错题隔几天再出现

const pad = (n) => String(n).padStart(2, "0")
export const dayOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export function addDays(day, n) {
  const d = new Date(`${day}T12:00:00`)
  d.setDate(d.getDate() + n)
  return dayOf(d)
}
export const date = (day) => (day ? `${Number(day.slice(5, 7))} 月 ${Number(day.slice(8))} 日` : "")
export const daysBetween = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 864e5)

// 做完一题以后，错题卡变成什么样；返回 null 表示不在错题本里
export function nextCard(card, { right, hinted = false }, today) {
  if (!right) return { due: addDays(today, GAPS[0]), stage: 0, streak: 0 }
  if (!card) return null
  if (card.due > today) return card // 没到日子就做对，不算数
  const streak = hinted ? 0 : card.streak + 1
  if (streak >= 3) return null // 连续三次没用提示就做对，移出错题本
  const stage = hinted ? card.stage : Math.min(card.stage + 1, GAPS.length - 1)
  return { due: addDays(today, GAPS[stage]), stage, streak }
}

// 整份进度的样子：
//   lessons 课程   problems 做过的题   cards 错题本   tests 过关测验   log 最近做的题   daily 今天的 10 道
//   plan 每天的安排   notes 每天写的一句话   outside 站外练习记录   ladder 站外棋力测试
//   guess 预判训练   games 下过的棋（look 是复盘的结果）   current 没下完的一盘   draft 正在一手一手摆进来的一盘
export const PLAN = { reviewMin: 5, outsideMin: 15, outside: 10, guessMin: 5, guess: 3, noteMin: 5, games: 2 }
export const empty = () => ({ version: 1, lessons: {}, problems: {}, cards: {}, tests: {}, log: [], daily: null, plan: { ...PLAN }, notes: {}, outside: [], ladder: [], guess: { level: 1, log: [] }, games: [], current: null, draft: null })
export const WHY = ["没看到打吃", "漏算对手的应法", "气数错了", "方向错了", "顺序错了", "太急"]
export const TYPES = ["吃子题", "手筋题", "死活题", "官子题", "布局题", "猜子题"]
export const MISSES = ["threat", "self", "weak", "deep"] // 看漏威胁、只想自己、对手想得太弱、算到一半出错

const DAY = /^\d{4}-\d\d-\d\d$/, ID = /^\d-[pt]\d+$/
const whole = (v, max = 1e6) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0)
const day = (v) => (typeof v === "string" && DAY.test(v) ? v : undefined)
const text = (v, n) => (typeof v === "string" ? v.slice(0, n) : "")
const tidy = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined))
const entries = (o, name) => Object.entries(o && typeof o === "object" ? o : {}).filter(([k, v]) => name.test(k) && v)
const list = (v, max, fn) => (Array.isArray(v) ? v.filter((e) => e && typeof e === "object").map(fn).filter(Boolean).slice(-max) : [])
const oneOf = (v, all) => (all.includes(v) ? v : undefined)

const spots = (v, all) => (Array.isArray(v) ? [...new Set(v)].filter((m) => Number.isInteger(m) && m >= 0 && m < all) : [])
// 复盘的结果。哪一处看不懂，就整份不要，打开那一盘时重新算
const KINDS = ["atari", "run", "live", "miss", "cut", "self", "chase", "lost"], FINE = ["save", "kill", "cut", "fix", "same"]
export function packLook(v, all = 361, n = 700) {
  if (!v || typeof v !== "object" || v.v !== 1 || !Array.isArray(v.bad) || v.bad.length > 3) return undefined
  const on = (m) => Number.isInteger(m) && m >= 0 && m < all, turn = (k) => Number.isInteger(k) && k >= 0 && k < n
  const seq = (l) => (Array.isArray(l) && l.length <= 200 && l.every((m) => m === -1 || on(m)) ? l : null), known = (b, kinds) => b && kinds.includes(b.kind) && turn(b.k) && on(b.at) && spots(b.stones, all).length > 0
  const card = (c) => (c && day(c.due) ? { due: c.due, stage: whole(c.stage, 3), streak: whole(c.streak, 2) } : undefined)
  const bad = v.bad.map((b) => (known(b, KINDS) && seq(b.hit)?.length && seq(b.good) && (b.better === null ? !b.good.length : on(b.better) && b.good.length) ? tidy({
    k: b.k, kind: b.kind, at: b.at, n: whole(b.n, all), stones: spots(b.stones, all), better: b.better, value: whole(b.value, 9999), hit: b.hit, good: b.good,
    more: whole(b.more, all) || undefined, gone: whole(b.gone, all) || undefined, end: whole(b.end, 700) || undefined, from: b.kind === "lost" ? (turn(b.from) ? b.from : null) : undefined, left: b.left === true || undefined, card: card(b.card),
  }) : null))
  if (bad.includes(null)) return undefined
  return { v: 1, bad, good: known(v.good, FINE) ? { k: v.good.k, kind: v.good.kind, at: v.good.at, n: whole(v.good.n, all), stones: spots(v.good.stones, all) } : null }
}
function cleanGame(g) {
  if (!g || typeof g !== "object" || !Array.isArray(g.moves)) return null
  const bot = oneOf(g.bot, ["easy", "basic", "strong", "none"]) ?? "none", size = bot === "none" ? oneOf(g.size, [9, 13, 19]) ?? 9 : 9, all = size * size, on = (m) => Number.isInteger(m) && m >= -1 && m < all
  const add = Array.isArray(g.add) && g.add.length === 2 && g.add.every(Array.isArray) ? g.add.map((v) => spots(v, all)) : undefined, moves = g.moves.filter(on).slice(0, 700)
  return tidy({
    id: text(g.id, 40) || String(Date.now()), day: day(g.day), size, bot, me: g.me === 2 ? 2 : g.me === 0 && bot === "none" ? 0 : 1,
    handicap: whole(g.handicap, 9), komi: typeof g.komi === "number" && Math.abs(g.komi) < 100 ? g.komi : 7, coach: g.coach === true || undefined, test: g.test === true || undefined, // test：第 7 关的过关测验
    add: add?.flat().length && new Set(add.flat()).size === add.flat().length ? add : undefined, first: g.first === 2 ? 2 : undefined,
    moves, dead: Array.isArray(g.dead) ? spots(g.dead, all) : undefined,
    lead: typeof g.lead === "number" && Math.abs(g.lead) <= 400 ? g.lead : undefined, resign: g.resign === 1 || g.resign === 2 ? g.resign : undefined, how: oneOf(g.how, ["time", "win"]), moku: g.moku === true || undefined,
    guess: Array.isArray(g.guess) ? g.guess.slice(0, 700).map((m) => (on(m) ? m : null)) : undefined, counted: typeof g.counted === "number" ? g.counted : undefined,
    names: Array.isArray(g.names) ? g.names.slice(0, 2).map((n) => text(n, 30)) : undefined, look: packLook(g.look, all, moves.length),
  })
}

// 导入的文件可能被改过，只留认识的内容，别的都丢掉
export function clean(raw) {
  if (!raw || typeof raw !== "object" || raw.version !== 1 || !raw.lessons || typeof raw.lessons !== "object") return null
  const out = empty()
  for (const [k, v] of entries(raw.lessons, /^\d\.\d$/)) out.lessons[k] = tidy({ step: whole(v.step, 3), slips: whole(v.slips), done: day(v.done) })
  for (const [k, v] of entries(raw.problems, ID)) out.problems[k] = tidy({ right: whole(v.right), wrong: whole(v.wrong), done: v.done === true, last: day(v.last) })
  for (const [k, v] of entries(raw.cards, ID)) if (day(v.due)) out.cards[k] = { due: v.due, stage: whole(v.stage, 3), streak: whole(v.streak, 2) }
  for (const [k, v] of entries(raw.tests, /^\d$/)) out.tests[k] = tidy({ best: whole(v.best, 99), total: whole(v.total, 99), tries: whole(v.tries), passed: day(v.passed) })
  out.log = list(raw.log, 400, (e) => (ID.test(e.id) && day(e.day) && typeof e.right === "boolean" ? tidy({ id: e.id, day: e.day, right: e.right, secs: whole(e.secs), helps: whole(e.helps, 3), step: whole(e.step, 99), guess: typeof e.guess === "boolean" ? e.guess : undefined }) : null))
  if (raw.daily && day(raw.daily.day)) out.daily = { day: raw.daily.day, level: whole(raw.daily.level, 2), done: whole(raw.daily.done, 10), items: list(raw.daily.items, 10, (i) => (ID.test(i.id) ? { id: i.id, turn: whole(i.turn, 15) } : null)) }
  for (const k of Object.keys(PLAN)) if (raw.plan && Number.isInteger(raw.plan[k])) out.plan[k] = whole(raw.plan[k], 120)
  for (const [k, v] of entries(raw.notes, DAY)) if (text(v, 200)) out.notes[k] = text(v, 200)
  out.outside = list(raw.outside, 2000, (e) => (day(e.day) && oneOf(e.type, TYPES) ? {
    id: text(e.id, 40), day: e.day, type: e.type, level: text(e.level, 12), tried: whole(e.tried, 500), right: Math.min(whole(e.right, 500), whole(e.tried, 500)), minutes: whole(e.minutes, 600),
    why: Array.isArray(e.why) ? WHY.filter((w) => e.why.includes(w)) : [], no: text(e.no, 30), note: text(e.note, 200),
  } : null))
  out.ladder = list(raw.ladder, 500, (e) => (day(e.day) && /^\d{1,2}[KD]$/.test(e.rank) ? { day: e.day, rank: e.rank, right: whole(e.right, 10) } : null))
  if (raw.guess && typeof raw.guess === "object") out.guess = {
    level: Math.min(5, Math.max(1, whole(raw.guess.level, 5))),
    log: list(raw.guess.log, 600, (e) => (day(e.day) && whole(e.level, 5) ? tidy({ id: text(e.id, 20), day: e.day, level: e.level, got: whole(e.got, 3), miss: oneOf(e.miss, MISSES), step: e.step ? whole(e.step, 9) : undefined }) : null)),
  }
  out.games = list(raw.games, 50, cleanGame)
  out.current = cleanGame(raw.current)
  out.draft = cleanGame(raw.draft)
  return out
}

// 两份进度合在一起，学过的都留下。a 是现在这台机器上的
export function merge(a, b) {
  const out = empty(), keys = (k) => new Set([...Object.keys(a[k]), ...Object.keys(b[k])])
  const early = (x, y) => (x && y ? (x < y ? x : y) : x || y)
  const both = (x, y, max) => [...new Map([...x, ...y].map((e) => [JSON.stringify(e), e])).values()].sort((p, q) => (p.day < q.day ? -1 : p.day > q.day ? 1 : 0)).slice(-max)
  for (const k of keys("lessons")) {
    const x = a.lessons[k] ?? {}, y = b.lessons[k] ?? {}, done = early(x.done, y.done)
    const far = x.done && x.done === done ? x : y.done && y.done === done ? y : (x.step ?? 0) >= (y.step ?? 0) ? x : y
    out.lessons[k] = tidy({ step: done ? 0 : (far.step ?? 0), slips: far.slips ?? 0, done })
  }
  for (const k of new Set([...keys("problems"), ...keys("cards")])) {
    const x = a.problems[k] ?? {}, y = b.problems[k] ?? {}
    const [older, newer] = (x.last ?? "") > (y.last ?? "") ? [y, x] : [x, y]
    if (a.problems[k] || b.problems[k]) out.problems[k] = tidy({ right: Math.max(x.right ?? 0, y.right ?? 0), wrong: Math.max(x.wrong ?? 0, y.wrong ?? 0), done: !!(x.done || y.done), last: newer.last ?? older.last })
    // 错题卡听最近做过的那一份
    const card = (newer === x ? a : b).cards[k] ?? ((x.last ?? "") === (y.last ?? "") ? a.cards[k] ?? b.cards[k] : undefined)
    if (card) out.cards[k] = card
  }
  for (const k of keys("tests")) {
    const x = a.tests[k] ?? {}, y = b.tests[k] ?? {}, top = (x.best ?? 0) >= (y.best ?? 0) ? x : y
    out.tests[k] = tidy({ best: top.best ?? 0, total: top.total ?? 0, tries: Math.max(x.tries ?? 0, y.tries ?? 0), passed: early(x.passed, y.passed) })
  }
  out.log = both(a.log, b.log, 400)
  out.daily = !a.daily ? b.daily : !b.daily ? a.daily : a.daily.day > b.daily.day || (a.daily.day === b.daily.day && a.daily.done >= b.daily.done) ? a.daily : b.daily
  const own = Object.keys(PLAN).some((k) => a.plan[k] !== PLAN[k])
  out.plan = { ...(own ? a.plan : b.plan) }
  out.notes = { ...b.notes, ...a.notes }
  out.outside = both(a.outside, b.outside, 2000)
  out.ladder = both(a.ladder, b.ladder, 500)
  out.guess = { level: Math.max(a.guess.level, b.guess.level), log: both(a.guess.log, b.guess.log, 600) }
  // 同一盘两边都有：这边还没复盘，就用那边复盘过的
  const there = new Map(b.games.map((g) => [g.id, g]))
  out.games = [...new Map([...b.games, ...a.games.map((g) => (!g.look && there.get(g.id)?.look ? there.get(g.id) : g))].map((g) => [g.id, g])).values()].sort((p, q) => ((p.day ?? "") < (q.day ?? "") ? -1 : 1)).slice(-50)
  out.current = a.current ?? b.current
  out.draft = a.draft ?? b.draft
  return out
}
