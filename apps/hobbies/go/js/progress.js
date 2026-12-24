// 学习进度，存在浏览器里。存不进去时（例如无痕模式）照样能学，只是关掉页面就没了。
import { clean, dayOf, empty, merge, nextCard } from "./review.js"

const KEY = "weiqi-from-zero"
let state = empty()
export const today = () => dayOf(new Date())

function read() {
  let raw
  try { raw = localStorage.getItem(KEY) } catch { return state }
  if (!raw) return state
  let saved = null
  try { saved = clean(JSON.parse(raw)) } catch {}
  // 读不懂的旧内容先另存一份，不直接盖掉
  if (!saved) { try { localStorage.setItem(`${KEY}-old`, raw); localStorage.removeItem(KEY) } catch {} }
  return saved ?? empty()
}
export const progress = () => (state = read())
export function keep(change) {
  progress()
  change(state)
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {}
  return state
}
progress()

export const lessonState = (id) => state.lessons[id] ?? {}
export const saveLesson = (id, change) => keep((s) => (s.lessons[id] = { ...s.lessons[id], ...change }))

// 记下一道题的结果：对错、用时、用了几级提示、第几步开始算错
export function saveProblem(id, { right, secs = 0, helps = 0, step = 0, guess }) {
  return keep((s) => {
    const day = today(), p = (s.problems[id] ??= { right: 0, wrong: 0, done: false })
    p[right ? "right" : "wrong"]++
    p.done ||= right
    p.last = day
    s.log.push({ id, day, right, secs, helps, step, ...(guess === undefined ? {} : { guess }) })
    s.log.splice(0, s.log.length - 400)
    const card = nextCard(s.cards[id] ?? null, { right: right && helps < 3, hinted: helps > 0 }, day)
    if (card) s.cards[id] = card
    else delete s.cards[id]
  })
}
export function saveTest(level, { score, total, pass }) {
  return keep((s) => {
    const t = (s.tests[level] ??= { best: 0, total, tries: 0 })
    t.tries++
    if (score >= t.best) (t.best = score), (t.total = total)
    if (pass) t.passed ??= today()
  })
}

export const exportText = () => JSON.stringify(progress(), null, 1)
export function importText(text) {
  let other = null
  try { other = clean(JSON.parse(text)) } catch {}
  if (!other) return false
  const both = merge(progress(), other)
  keep((s) => Object.assign(s, both))
  return true
}
