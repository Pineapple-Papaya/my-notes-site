// 学习记录，全部存在浏览器里。存不进去时（例如无痕模式）照样能用，只是关掉页面就没了。
const KEY = "riichi-notebook", NOW = `${KEY}-now` // 没打完的那场单独放，每打一张只写这一小份
const DAY = 86400000
export const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
export const today = () => dayOf()
export const addDays = (day, n) => dayOf(new Date(Date.parse(`${day}T12:00:00`) + n * DAY))
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T12:00:00`) - Date.parse(`${a}T12:00:00`)) / DAY)

export const empty = () => ({
  v: 1,
  lessons: {}, // 小课：{ step, done: 日期 }
  passed: {}, // 过关：{ day, right, total }
  start: null, // 摸底：{ day, hand, guard, mind, count, lit }
  log: [], // 每次答题：{ d 日期, k 练习, g 四项里的哪一项, r 对错, s 秒数, t 错在哪里, n 当时怎么选的 }
  drill: {}, // 每种练习：{ level, last: "1101"（最近 20 题） }
  cards: {}, // 错题本：{ item, k, due, step, times }
  daily: {}, // 今天这一手：{ 日期: { id, t, r } }
  habit: [], // 攻守里的习惯：{ d, what, note }
  games: [], // 最近 50 场
  ledger: [], // 每场的两本账，场次删掉以后还留着
  now: null, // 没打完的牌局
  exam: null, // 没做完的一组题：{ id, list, marks }，南四局过关还要接一场半庄：{ id, wait, right, total }
  half: {}, // 今天做到一半的十题、五题：{ 名字: { day, marks, list } }
  book: {}, // 图鉴：{ 役名: { day, tiles, melds, win } }
  guard: [], // 漂亮的防守
  outside: [], // 站外记录
  noted: [], // 在别处打的牌，自己一张一张记下来的，最近 30 场
  paint: {}, // 猜听牌区：很多局合起来，涂深的牌里有多少真的在听
  plan: null, // 每天的安排
  last: null, // 上次停在哪：{ hash, title, sub }
  settings: {},
})
const isMap = (x) => x && typeof x === "object" && !Array.isArray(x)
// 只收认识的项目，类型不对的换成空的
export function clean(raw) {
  if (!isMap(raw) || raw.v !== 1) return null
  const out = empty()
  for (const [key, blank] of Object.entries(out)) {
    const x = raw[key]
    if (x === undefined) continue
    if (Array.isArray(blank) ? Array.isArray(x) : blank === null ? x === null || isMap(x) : typeof x === typeof blank && !Array.isArray(x)) out[key] = x
  }
  for (const list of ["log", "habit", "games", "ledger", "guard", "outside", "noted"]) out[list] = out[list].filter(isMap)
  return out
}

let memory = empty(), blocked = false, was = null, wasNow = null
const game = (raw) => { try { const x = JSON.parse(raw); return isMap(x) && Array.isArray(x.rounds) ? x : null } catch { return null } }
function read() {
  let raw, now
  try { (raw = localStorage.getItem(KEY)), (now = localStorage.getItem(NOW)) } catch { return memory }
  if (blocked || (raw === was && now === wasNow && raw !== null)) return memory
  let saved = null
  if (raw) {
    try { saved = clean(JSON.parse(raw)) } catch {}
    // 读不懂的旧内容先另存一份，不直接盖掉
    if (!saved) { try { localStorage.setItem(`${KEY}-old`, raw); localStorage.removeItem(KEY) } catch {} }
  }
  saved ??= empty()
  saved.now = game(now)
  ;(was = raw), (wasNow = now)
  return saved
}
export const state = () => (memory = read())
const put = (key, value) => { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value) }
export function keep(change) {
  state()
  change(memory)
  const raw = JSON.stringify({ ...memory, now: null }), now = memory.now ? JSON.stringify(memory.now) : null
  try {
    if (raw !== was) put(KEY, raw)
    if (now !== wasNow) put(NOW, now)
    ;(was = raw), (wasNow = now), (blocked = false)
  } catch { blocked = true }
  return memory
}
// 牌局打一张记一次，只写牌局这一份
export function keepNow(now) {
  state().now = now
  const raw = now ? JSON.stringify(now) : null
  try { put(NOW, raw), (wasNow = raw) } catch { blocked = true }
}
if (typeof localStorage !== "undefined") state()

// ---------- 课程和过关 ----------
export const STAGES = ["e1", "e2", "e3", "e4", "s1", "s2", "s3", "s4"]
export const saveLesson = (id, change) => keep((s) => (s.lessons[id] = { ...s.lessons[id], ...change }))
// 点亮的局：第一局、过了关的、过关之后的下一局，还有摸底建议先打的那一局
export function litStages(s = state()) {
  return STAGES.filter((e, i) => i === 0 || s.passed[e] || s.passed[STAGES[i - 1]] || s.start?.lit === e)
}

// ---------- 答题 ----------
export const GROUPS = { hand: "做牌", guard: "防守", mind: "博弈", count: "点数" }
const GAPS = [1, 3, 7, 14]
export function saveAnswer({ k, g, right, secs = 0, tags = [], item, card, note, count = true }) {
  return keep((s) => {
    const day = today()
    s.log.push({ d: day, k, g, r: right ? 1 : 0, s: Math.round(secs), ...(tags.length ? { t: tags } : {}), ...(note ? { n: note } : {}) })
    s.log.splice(0, s.log.length - 3000)
    const one = (s.drill[k] ??= { level: 1, last: "" })
    if (!card && count) one.last = (one.last + (right ? "1" : "0")).slice(-20)
    // 错题隔 1、3、7、14 天再来；再错就从头算
    if (card) {
      const c = s.cards[card]
      if (c) {
        if (right) ++c.step >= GAPS.length ? delete s.cards[card] : (c.due = addDays(day, GAPS[c.step]))
        else (c.step = 0), c.times++, (c.due = addDays(day, 1)), (c.tags = tags)
      }
    } else if (!right && item?.id) s.cards[item.id] = { k: item.k ?? k, item, due: addDays(day, GAPS[0]), step: 0, times: 1, tags, day }
    const ids = Object.keys(s.cards)
    if (ids.length > 300) for (const id of ids.slice(0, ids.length - 300)) delete s.cards[id]
  })
}
// 最近 20 题低于 60% 降一级，高于 85% 升一级；换级以后重新数。
// steps：要做稳一级才开下一级的练习（看懂对手），每题花的时间长，看最近 10 题对没对 8 题
export function moveLevel(k, top = 4, steps = false) {
  let moved = 0
  keep((s) => {
    const one = (s.drill[k] ??= { level: 1, last: "" }), n = steps ? 10 : 20
    if (one.last.length < n) return
    const rate = [...one.last.slice(-n)].filter((c) => c === "1").length / n
    if (rate < 0.6 && one.level > 1) moved = -1
    if ((steps ? rate >= 0.8 : rate > 0.85) && one.level < top) moved = 1
    if (moved) (one.level += moved), (one.last = ""), (one.top = Math.max(one.top ?? 1, one.level))
  })
  return moved
}
export const dueCards = (s = state()) => Object.entries(s.cards).filter(([, c]) => c.due <= today()).map(([id, c]) => ({ id, ...c }))

// 四项的掌握程度：最近 40 题里新的题占比重大；还没练过就用摸底的结果
export function mastery(s = state()) {
  return Object.fromEntries(Object.keys(GROUPS).map((g) => {
    const list = s.log.filter((x) => x.g === g).slice(-40)
    let up = 0, all = 0
    list.forEach((x, i) => { const w = 0.5 + (i + 1) / list.length; up += w * x.r; all += w })
    const base = s.start?.[g]
    if (base !== undefined && base !== null) (up += base * 4), (all += 4)
    return [g, { n: list.length, value: all ? up / all : null }]
  }))
}

// ---------- 设置 ----------
const DEFAULTS = { sort: true, drops: true, sound: false, mood: true, timer: 0, rules: "majsoul", changes: {} }
export const setting = (key) => state().settings[key] ?? DEFAULTS[key]
export const setSetting = (key, value) => keep((s) => (s.settings[key] = value))
// 课程、练习、过关固定按默认规则出题；切换规则只影响和电脑打牌
export const baseRules = (config) => ({ key: config.default, ...config.sets[config.default] })
export const rulesOf = (config, s = state()) => {
  const key = config.sets[s.settings.rules] ? s.settings.rules : config.default
  return { key, ...config.sets[key], ...(s.settings.changes?.[key] ?? {}) }
}

// 一组题做到一半离开，当天回来从那一题接着。key 是这组题的名字，做过的题会放回 list 里
export function half(key, list) {
  const old = state().half[key], on = old?.day === today() && Array.isArray(old.marks) && Array.isArray(old.list), marks = on ? old.marks.map(Boolean) : []
  if (on) old.list.forEach((x, i) => x && (list[i] = x))
  const put = (x) => keep((s) => (s.half = Object.fromEntries([...Object.entries(s.half).filter(([k, one]) => k !== key && one.day === today()), ...(x ? [[key, x]] : [])])))
  return { marks, save: () => put({ day: today(), marks: marks.map(Number), list: list.map((x) => (typeof x === "function" ? null : x)) }), clear: () => put(null) }
}

// ---------- 导出和导入 ----------
export const exportText = () => JSON.stringify({ kind: "日麻练习本", ...state() })
// 每天的安排分开合并：调过的分钟数、今天做过哪几件、这一周的推荐。这台电脑上还没答过题，推荐就听文件里的
function joinPlan(a, b, blank) {
  if (!a || !b) return a ?? b
  const same = a.did && b.did && a.did.day === b.did.day, newer = (x, y) => (!x || (y && y > x))
  const did = same ? { day: a.did.day, list: [...new Set([...a.did.list, ...b.did.list])] } : newer(a.did?.day, b.did?.day) ? b.did : a.did
  const week = newer(a.week?.from, b.week?.from) || (a.week?.from === b.week?.from && (blank || (b.week?.done && !a.week?.done))) ? b.week : a.week
  return Object.fromEntries(Object.entries({ ...b, ...a, minutes: { ...b.minutes, ...a.minutes }, did, week }).filter(([, x]) => x && (Array.isArray(x) || typeof x !== "object" || Object.keys(x).length)))
}
export function importText(text) {
  let other = null
  try { other = clean(JSON.parse(text)) } catch {}
  if (!other) return false
  keep((s) => {
    const blank = !s.log.length
    const later = (a, b) => (!a ? b : !b ? a : { ...a, ...b })
    for (const id of Object.keys(other.lessons)) s.lessons[id] = later(s.lessons[id], other.lessons[id])
    for (const id of Object.keys(other.passed)) s.passed[id] ??= other.passed[id]
    s.start ??= other.start
    const union = (a, b, key) => [...new Map([...a, ...b].map((x) => [key(x), x])).values()]
    const line = (x) => JSON.stringify(x), when = (a, b) => ((a.id ?? a.d ?? a.day) < (b.id ?? b.d ?? b.day) ? -1 : 1)
    // 答题记录按「每一条出现的次数」合并：同一份文件导入两遍，不会变成两倍
    const counts = new Map()
    for (const x of s.log) counts.set(line(x), (counts.get(line(x)) ?? 0) + 1)
    for (const x of other.log) {
      const n = counts.get(line(x)) ?? 0
      if (n > 0) counts.set(line(x), n - 1)
      else s.log.push(x)
    }
    s.log.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0))
    // 同一种练习两边都有：级别高的那份算数，一样高就要做得多的
    const far = (d) => (d.top ?? d.level ?? 1) * 100 + (d.last ?? "").length
    for (const [id, d] of Object.entries(other.drill)) if (!s.drill[id] || far(d) > far(s.drill[id])) s.drill[id] = d
    if ((other.paint.n ?? 0) > (s.paint.n ?? 0)) s.paint = other.paint
    for (const [id, c] of Object.entries(other.cards)) s.cards[id] ??= c
    for (const [d, x] of Object.entries(other.daily)) s.daily[d] ??= x
    for (const [n, x] of Object.entries(other.book)) s.book[n] ??= x
    s.habit = union(s.habit, other.habit, line)
    s.guard = union(s.guard, other.guard, line)
    s.games = union(s.games, other.games, (g) => g.id).sort(when).slice(-50)
    s.ledger = union(s.ledger, other.ledger, (g) => g.id).sort(when)
    s.outside = union(s.outside, other.outside, (g) => g.id).sort(when)
    s.noted = union(s.noted, other.noted, (g) => g.id).sort(when).slice(-30)
    s.now ??= other.now
    s.plan = joinPlan(s.plan, other.plan, blank)
    s.exam ??= other.exam
    s.half = { ...other.half, ...s.half }
    s.last ??= other.last
    s.settings = { ...other.settings, ...s.settings }
  })
  return true
}
export const wipe = () => { try { localStorage.removeItem(KEY), localStorage.removeItem(NOW) } catch {} ;(memory = empty()), (was = wasNow = null), (blocked = false) }
export const rulesFor = (config, now) => ({ key: now.rules, ...config.sets[now.rules], ...(now.changes ?? {}) })
