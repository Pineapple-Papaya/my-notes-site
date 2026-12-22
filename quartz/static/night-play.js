// 起步笔记里能动手的小实验：接着下棋、拖动电压电阻、算 LED 电阻、PLC 起保停、斯特鲁普实验；考研英语的在 night-play-english.js。
// 页面上先有静态内容或一句说明；脚本加载后换成能操作的版本。由 night-sketch.js 按需加载。
import { draw, parse, play as move, position } from "./night-weiqi.js"

const $ = (s, p = document) => p.querySelector(s)
const all = (s, p = document) => [...p.querySelectorAll(s)]
const round = (n, d = 1) => Number(n.toFixed(d)).toLocaleString("zh-CN")

const games = {
  weiqi(box) {
    const start = parse(box.dataset.src), first = start.turn
    let grid = start.grid, turn = first, past = [position(grid)], steps = [], last = null
    const cap = $("figcaption", box)
    const view = document.createElement("div"), bar = document.createElement("div")
    bar.className = "np-bar"
    bar.innerHTML = '<span role="status" aria-live="polite"></span><button type="button" data-a="undo">悔一手</button><button type="button" data-a="again">重来</button>'
    $("svg", box).replaceWith(view)
    cap ? cap.after(bar) : box.append(bar)
    const say = $("span", bar), who = () => (turn === 1 ? "黑棋" : "白棋")
    const show = (note = "", focus) => {
      // 提示用的圆圈只在开局时有意义，下过一手就去掉
      view.innerHTML = draw({ ...start, grid, marks: steps.length ? null : start.marks }, { last, points: true })
      say.textContent = (note ? note + "。" : "") + `轮到${who()}`
      $('[data-a="undo"]', bar).disabled = !steps.length
      if (focus) $(".wq-tap", view)?.focus({ preventScroll: true })
    }
    const tap = (el, byKey) => {
      const x = +el.dataset.x, y = +el.dataset.y, r = move(grid, x, y, turn, past)
      if (r.no) {
        say.textContent = r.no
        box.classList.remove("np-no")
        void box.offsetWidth
        box.classList.add("np-no")
        return
      }
      steps.push({ grid, turn, past, last })
      grid = r.board
      past = [...past, position(grid)]
      last = [x, y]
      const mine = who()
      turn = 3 - turn
      show(r.taken ? `${mine}提掉 ${r.taken} 颗子` : "", byKey)
    }
    view.addEventListener("click", (e) => e.target.closest(".wq-tap") && tap(e.target.closest(".wq-tap")))
    view.addEventListener("keydown", (e) => {
      if ((e.key !== "Enter" && e.key !== " ") || !e.target.matches(".wq-tap")) return
      e.preventDefault()
      tap(e.target, true)
    })
    bar.addEventListener("click", (e) => {
      const a = e.target.dataset.a
      if (a === "undo" && steps.length) ({ grid, turn, past, last } = steps.pop())
      if (a === "again") (grid = start.grid), (turn = first), (past = [position(grid)]), (steps = []), (last = null)
      if (a) show()
    })
    show()
  },

  // 欧姆定律：水管越粗、压力越大，流得越快
  ohm(box) {
    box.innerHTML = `<div class="np-ohm" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
<label>电压 <output data-o="u"></output><input type="range" data-i="u" min="1" max="12" step="0.5" value="5"></label>
<label>电阻 <output data-o="r"></output><input type="range" data-i="r" min="50" max="1000" step="10" value="250"></label><p class="np-out" role="status"></p>`
    const pipe = $(".np-ohm", box)
    const show = () => {
      const u = +$('[data-i="u"]', box).value, r = +$('[data-i="r"]', box).value, ma = (u / r) * 1000
      $('[data-o="u"]', box).textContent = `${u} V`
      $('[data-o="r"]', box).textContent = `${r} Ω`
      $(".np-out", box).innerHTML = `电流 = ${u} ÷ ${r} = <b>${round(ma)} mA</b>`
      pipe.style.setProperty("--gap", `${Math.round(42 - 32 * (r / 1000))}px`)
      pipe.style.setProperty("--time", `${Math.min(14, Math.max(0.7, 60 / ma)).toFixed(2)}s`)
    }
    box.addEventListener("input", show)
    show()
  },

  // LED 限流电阻
  led(box) {
    const kinds = [["红", 2, "#e2482d"], ["绿", 2.2, "#2f9e58"], ["蓝", 3.1, "#3a7be0"], ["白", 3.1, "#e9dfb8"]]
    box.innerHTML = `<div class="np-led" aria-hidden="true"><b></b></div>
<fieldset><legend>LED 颜色</legend>${kinds.map(([n, v], i) => `<label class="np-pick"><input type="radio" name="led-kind" value="${i}"${i ? "" : " checked"}>${n}（约 ${v} V）</label>`).join("")}</fieldset>
<fieldset><legend>电源</legend>${[3.3, 5, 9].map((v) => `<label class="np-pick"><input type="radio" name="led-u" value="${v}"${v === 5 ? " checked" : ""}>${v} V</label>`).join("")}</fieldset>
<label>电阻 <output data-o="r"></output><input type="range" data-i="r" min="10" max="1000" step="10" value="220"></label><p class="np-out" role="status"></p>`
    const show = () => {
      const [, vf, color] = kinds[$('[name="led-kind"]:checked', box).value], u = +$('[name="led-u"]:checked', box).value, r = +$('[data-i="r"]', box).value
      const ma = Math.max(0, ((u - vf) / r) * 1000)
      $('[data-o="r"]', box).textContent = `${r} Ω`
      const say = ma > 30 ? "电流太大，LED 很快会烧坏，电阻要加大" : ma > 20 ? "超过了 20 mA，偏亮也偏热，电阻再大一点更稳" : ma >= 5 ? "合适" : ma >= 1 ? "能亮，但有点暗" : "几乎不亮"
      $(".np-out", box).innerHTML = `电流 =（${u} − ${vf}）÷ ${r} = <b>${round(ma)} mA</b>。${say}`
      const led = $(".np-led", box)
      led.style.setProperty("--led", color)
      led.style.setProperty("--on", Math.min(1, ma / 18).toFixed(2))
      led.classList.toggle("burnt", ma > 30)
    }
    box.addEventListener("input", show)
    show()
  },

  // 起保停：按钮按住才算按下；电机的触点把电路保持住
  plc(box) {
    box.innerHTML = `<svg viewBox="0 0 640 210" role="img" aria-label="起保停梯形图"><path class="np-rail" d="M30 12V198M610 12V198"/>
<g data-w="in"><path d="M30 60H130"/></g><g data-w="sb1"><path d="M160 60H250"/></g><g data-w="km"><path d="M70 60V150H130M160 150H220V60"/></g><g data-w="mid"><path d="M220 60H330"/></g><g data-w="out"><path d="M360 60H480"/></g><g data-w="end"><path d="M540 60H610"/></g>
<g class="np-c" data-c="sb1"><path d="M130 40V80M160 40V80"/><text x="145" y="28">SB1 启动</text></g>
<g class="np-c" data-c="km"><path d="M130 130V170M160 130V170"/><text x="145" y="192">KM 自锁</text></g>
<g class="np-c" data-c="sb2"><path d="M330 40V80M360 40V80M326 84L364 36"/><text x="345" y="28">SB2 停止</text></g>
<g class="np-coil"><circle cx="510" cy="60" r="28"/><text x="510" y="66">KM</text><text x="510" y="116">电机</text></g></svg>
<div class="np-bar"><button type="button" data-b="1">按住启动</button><button type="button" data-b="2">按住停止</button><span role="status" aria-live="polite"></span></div>`
    let b1 = false, b2 = false, km = false
    const show = () => {
      km = (b1 || km) && !b2 // 就是这一行：（启动 或 自锁）且 没按停止
      const live = { in: 1, sb1: b1 || km, km: 1, mid: b1 || km, out: km, end: km }
      for (const g of all("[data-w]", box)) g.classList.toggle("on", Boolean(live[g.dataset.w]))
      for (const [k, v] of [["sb1", b1], ["km", km], ["sb2", !b2]]) $(`[data-c="${k}"]`, box).classList.toggle("on", v)
      $(".np-coil", box).classList.toggle("on", km)
      $('[role="status"]', box).textContent = b2 ? "停止按下，整条线路断开" : km ? (b1 ? "电机转起来了，KM 触点也接通了" : "松开启动，电机还在转：这就是自锁") : b1 ? "" : "电机停着"
    }
    for (const b of all("[data-b]", box)) {
      const set = (v) => {
        b.dataset.b === "1" ? (b1 = v) : (b2 = v)
        b.classList.toggle("down", v)
        show()
      }
      b.addEventListener("pointerdown", (e) => (b.setPointerCapture?.(e.pointerId), set(true)))
      for (const t of ["pointerup", "pointercancel", "blur"]) b.addEventListener(t, () => set(false))
      b.addEventListener("keydown", (e) => (e.key === " " || e.key === "Enter") && !e.repeat && (e.preventDefault(), set(true)))
      b.addEventListener("keyup", (e) => (e.key === " " || e.key === "Enter") && set(false))
    }
    show()
  },

  // 斯特鲁普：一半的字和颜色一致，一半不一致，比较两种情况的用时
  stroop(box) {
    const inks = [["红", "#d23b2a"], ["绿", "#23864a"], ["蓝", "#2f6fdc"], ["黄", "#c08a00"]], total = 16
    let list = [], at = -1, since = 0, log = [], wrong = 0
    const deal = () => {
      const one = (same, i) => ({ same, ink: i % 4, word: same ? i % 4 : (i + 1 + Math.floor(Math.random() * 3)) % 4 })
      list = [...Array(total / 2).keys()].flatMap((i) => [one(true, i), one(false, i)])
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[list[i], list[j]] = [list[j], list[i]]
      }
    }
    const idle = (html) => (box.innerHTML = `${html}<div class="np-bar"><button type="button" data-a="go">${log.length ? "再做一次" : `开始，一共 ${total} 题`}</button></div>`)
    const next = () => {
      if (++at >= total) {
        const avg = (same) => {
          const t = log.filter((l) => l.same === same).map((l) => l.ms)
          return t.reduce((a, b) => a + b, 0) / t.length
        }
        const a = avg(true), b = avg(false)
        return idle(`<p class="np-out" role="status">字和颜色一致：<b>${round(a / 1000, 2)} 秒</b><br>字和颜色不一致：<b>${round(b / 1000, 2)} 秒</b><br>${b > a ? `不一致时每题慢了 ${Math.round(b - a)} 毫秒` : "这次没有变慢，题目不多，再做一次看看"}，按错 ${wrong} 次。</p>`)
      }
      const q = list[at]
      box.innerHTML = `<p class="np-count">${at + 1} / ${total}</p><p class="np-word" style="color:${inks[q.ink][1]}">${inks[q.word][0]}</p><div class="np-bar np-inks">${inks.map(([n, c], i) => `<button type="button" data-ink="${i}"><i style="background:${c}"></i>${n}色</button>`).join("")}</div>`
      since = performance.now()
    }
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button")
      if (!b) return
      if (b.dataset.a === "go") return deal(), (at = -1), (log = []), (wrong = 0), next()
      const q = list[at]
      if (+b.dataset.ink !== q.ink) return wrong++, b.classList.add("bad")
      log.push({ same: q.same, ms: performance.now() - since })
      next()
    })
    idle('<p class="np-out">选墨水的颜色，不要管字的意思。结果只在你的屏幕上，不会保存。</p>')
  },
}

export function setup(root) {
  for (const box of all("[data-play]", root)) {
    if (box.dataset.ready) continue
    const run = games[box.dataset.play]
    if (run) {
      box.dataset.ready = "1"
      run(box)
    } else if (box.dataset.play.startsWith("en-")) {
      box.dataset.ready = "1"
      import("./night-play-english.js").then((m) => m.run(box)).catch((err) => console.error("[night-play-english]", err))
    }
  }
}
