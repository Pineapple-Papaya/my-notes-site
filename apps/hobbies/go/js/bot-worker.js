// 后台线程：页面把事情发过来，算完发回去
import { answer } from "./think-work.js"

addEventListener("message", ({ data: { id, kind, job } }) => {
  try { postMessage({ id, value: answer(kind, job, (note) => postMessage({ id, note })) }) } catch (e) { postMessage({ id, error: String(e?.stack ?? e) }) }
})
