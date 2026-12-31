// 只存在这台设备的浏览器里，键名 psy-v1
const KEY = "psy-v1"
const blank = () => ({ v: 1, done: {}, review: {}, runs: [], last: null, ans: {}, study: null })
let data = blank(), broken = false
const good = (d) => d && d.v === 1 && Array.isArray(d.runs) && typeof d.done === "object" && typeof d.review === "object"
try { const d = JSON.parse(localStorage.getItem(KEY)); if (good(d)) data = { ...blank(), ...d } } catch { broken = true }
export const S = () => data
// 另一个标签页改了记录，这边跟着换，免得互相盖掉
addEventListener("storage", (e) => { if (e.key === KEY && e.newValue) try { const d = JSON.parse(e.newValue); if (good(d)) data = { ...blank(), ...d, study: data.study } } catch {} })
export function save(change) { change?.(data); try { localStorage.setItem(KEY, JSON.stringify(data)); broken = false } catch { broken = true } return !broken }
export const isBroken = () => broken
export const backup = () => JSON.stringify(data)
export function restore(text) { try { const d = JSON.parse(text); if (!good(d)) return false; data = { ...blank(), ...d }; return save() } catch { return false } }

// 日期都用本地的
export const day = (add = 0, from = new Date()) => { const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + add); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` }
export const GAPS = [3, 10, 30]
export function plan(id, ok) {
  save((s) => {
    const r = s.review[id], i = ok ? (r ? r.i + 1 : 0) : 0
    s.review[id] = i >= GAPS.length ? { i, due: null } : { i, due: day(GAPS[i]) }
    s.done[id] ??= day()
  })
  return S().review[id]
}
export const due = () => Object.entries(data.review).filter(([, r]) => r.due && r.due <= day()).map(([id]) => id).slice(0, 5)
