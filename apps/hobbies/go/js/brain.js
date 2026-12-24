// 请后台线程算一件事。页面不会卡住；浏览器开不了后台线程时，才在页面里算
let worker, broken = false, last = 0
const waiting = new Map()

function wake() {
  if (worker || broken) return
  try { worker = new Worker(new URL("./bot-worker.js", import.meta.url), { type: "module" }) } catch { broken = true; return }
  worker.onmessage = ({ data }) => {
    const w = waiting.get(data.id)
    if (!w) return
    if ("note" in data) return w.note?.(data.note)
    waiting.delete(data.id)
    if (data.error) w.fail(new Error(data.error))
    else w.done(data.value)
  }
  // 线程没开起来：换成在页面里算，等着的事一件不丢
  worker.onerror = () => {
    broken = true
    worker = null
    for (const [id, w] of waiting) { waiting.delete(id); here(w.kind, w.job, w.note).then(w.done, w.fail) }
  }
}
const here = async (kind, job, note) => { await new Promise((r) => setTimeout(r, 30)); return (await import("./think-work.js")).answer(kind, job, note) }

export function ask(kind, job, note) {
  wake()
  if (!worker) return here(kind, job, note)
  return new Promise((done, fail) => {
    const id = ++last
    waiting.set(id, { kind, job, note, done, fail })
    worker.postMessage({ id, kind, job })
  })
}
// 不等了：悔棋或离开这一页时，正在想的都作废
export function hush() {
  if (!waiting.size) return
  waiting.clear()
  worker?.terminate()
  worker = undefined
}
