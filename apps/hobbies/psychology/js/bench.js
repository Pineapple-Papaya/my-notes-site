// 实验台：练习、分段、计时、停下。材料由各题给
import { $, h } from "./ui.js"
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const frame = () => new Promise((r) => requestAnimationFrame(r))
export function shuffle(list, ok = () => true) {
  const a = [...list]
  for (let tries = 0; tries < 500; tries++) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
    if (ok(a)) break
  }
  return a
}
// 同一种条件最多连着三题
export const mixed = (a) => { let run = 1; for (let i = 1; i < a.length; i++) { run = a[i].kind === a[i - 1].kind ? run + 1 : 1; if (run > 3) return false } return true }

// keys: [{codes, letter, face, name}]；show(trial) 返回材料的 HTML；trial 有 kind 和 ans（第几个键）
// head(trial)：一直挂在上面的提示；brief(b)：第 b 段开始前的话；gap：十字停多久
export function bench(ctx, { practice, blocks, show, keys, head, brief, gap = 500 }) {
  return new Promise((resolve) => {
    const box = h(`<section class="bench" role="dialog" aria-modal="true" aria-label="小实验"><header><button type="button" class="plain" id="b-stop">先停下</button><i class="bar"><u></u></i></header>${head ? '<div class="sides"></div>' : ""}<div class="stage" aria-live="off"></div><div class="keys${keys.length === 2 ? " pair" : ""}">${keys.map((k, i) => `<button type="button" data-k="${i}" aria-label="${k.name}">${k.face}<kbd>${k.letter}</kbd></button>`).join("")}</div></section>`)
    const stage = $(".stage", box), pad = $(".keys", box), app = $("#app"), all = blocks.reduce((a, b) => a + b.length, 0)
    let take = null, away = false, closed = false, how = null, done = 0
    document.body.append(box)
    app.inert = true
    document.documentElement.classList.add("busy")
    const close = (v) => { if (closed) return; closed = true; take?.(null); removeEventListener("keydown", key, true); document.removeEventListener("visibilitychange", vis); box.remove(); app.inert = false; document.documentElement.classList.remove("busy"); resolve(v) }
    ctx.end(() => close(null))
    const stamp = (e) => { const n = performance.now(); return e.timeStamp > 0 && e.timeStamp <= n + 1 && n - e.timeStamp < 1000 ? e.timeStamp : n }
    const key = (e) => {
      if (e.code === "Escape") { e.preventDefault(); if (!$(".panel", stage)) { away = "stop"; take?.(null) } return }
      const i = keys.findIndex((k) => k.codes.includes(e.code))
      if (i >= 0 && take && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); take({ i, at: stamp(e), by: "键盘" }) }
    }
    const vis = () => { if (document.hidden) { away ||= "left"; take?.(null) } }
    addEventListener("keydown", key, true)
    document.addEventListener("visibilitychange", vis)
    pad.addEventListener("pointerdown", (e) => { const b = e.target.closest("button"); if (b && take && e.button === 0) { e.preventDefault(); take({ i: +b.dataset.k, at: stamp(e), by: e.pointerType === "mouse" ? "鼠标" : "触摸" }) } })
    pad.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && take && e.detail === 0) take({ i: +b.dataset.k, at: stamp(e), by: "键盘" }) })
    $("#b-stop", box).onclick = () => { if (!$(".panel", stage)) { away = "stop"; take?.(null) } }
    const panel = (text, buttons) => new Promise((r) => { if (closed) return r(null); pad.classList.add("off"); stage.innerHTML = `<div class="panel"><p>${text}</p><div class="row">${buttons.map((b, i) => `<button type="button" data-i="${i}" class="${i ? "plain" : ""}">${b}</button>`).join("")}</div></div>`; stage.querySelectorAll("button").forEach((b) => (b.onclick = () => { pad.classList.remove("off"); r(+b.dataset.i) })); $("button", stage).focus() })
    const cut = async () => { // 停下或切走以后回来
      const why = away
      const i = await panel(why === "left" ? "刚才离开了一下，那一题不算，回头补上。" : why === "mode" ? `这一次一直用${how}来按，才能放在一起比。` : "停一会儿也行。不做完就不记录。", why === "mode" ? ["知道了"] : ["接着做", "不做了"])
      away = false
      if (i === 1) close(null)
    }
    async function one(t) {
      if (head) $(".sides", box).innerHTML = head(t)
      stage.innerHTML = '<i class="plus" aria-hidden="true"></i>'
      await wait(gap)
      if (away || closed) return null
      await frame()
      stage.innerHTML = show(t)
      const t0 = await frame() // 材料已经画出来的下一帧
      if (away || closed) return null
      const r = await new Promise((done) => (take = (v) => { take = null; done(v) }))
      if (!r || away) return null
      return { ms: Math.max(0, r.at - t0), ok: r.i === t.ans, kind: t.kind, by: r.by }
    }
    ;(async () => {
      for (let again = true; again; ) {
        let right = 0
        for (let i = 0; i < practice.length && !closed; ) {
          const r = await one(practice[i])
          if (closed) return
          if (!r) { await cut(); continue }
          if (r.ok) right++
          i++
          stage.innerHTML = `<b class="say ${r.ok ? "a" : "b"}">${r.ok ? "对" : "错"}</b>`
          await wait(r.ok ? 350 : 700)
        }
        if (closed) return
        const low = right < practice.length * 0.7
        const n = await panel(low ? "键还不太熟，再练一遍会好一些。" : `正式开始。一共 ${blocks.length} 段，每段 ${blocks[0].length} 题，又快又准，段间可以歇。`, low ? ["再练一遍", "直接开始"] : ["开始", "再练一遍"])
        if (closed) return
        again = low ? n === 0 : n === 1
      }
      const out = []
      for (let b = 0; b < blocks.length; b++) {
        const todo = [...blocks[b]]
        if (brief?.(b)) { if (head) $(".sides", box).innerHTML = head(todo[0]); await panel(brief(b), ["开始"]); if (closed) return }
        while (todo.length) {
          const t = todo.shift(), r = await one(t)
          if (closed) return
          if (r && how && r.by !== how) { away = "mode"; todo.push(t); await cut(); continue }
          if (!r) { todo.push(t); await cut(); if (closed) return; continue }
          how ??= r.by
          out.push(r)
          $(".bar u", box).style.width = `${(++done / all) * 100}%`
          stage.innerHTML = ""
          await wait(250)
        }
        if (b < blocks.length - 1 && !brief) { await panel("歇一下，准备好了再接着。", ["接着做"]); if (closed) return }
      }
      close({ trials: out, by: how })
    })()
  })
}
