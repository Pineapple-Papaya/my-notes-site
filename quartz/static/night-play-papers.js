// 读论文里能动手的小实验，笔记里写 {{play:seg-…}}。由 night-sketch.js 按需加载，样式在 night-papers.css。
// 画面都是自己编的小例子，只为看清规律，不是论文里的数据。
const $ = (s, p = document) => p.querySelector(s)
const all = (s, p = document) => [...p.querySelectorAll(s)]
const pct = (n, d = 1) => `${(n * 100).toFixed(d)}%`
const rng = (n) => { let s = (n * 48271 + 11) % 2147483647; return () => (s = (s * 48271) % 2147483647) / 2147483647 }
const normal = (r) => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r())

// 两类的小图：truth 和 guess 都是 0 / 1 的数组
function measure(truth, guess, use = () => true) {
  const n = [0, 0], inter = [0, 0], union = [0, 0]
  let hit = 0, total = 0
  truth.forEach((t, i) => {
    if (!use(i)) return
    const g = guess[i]
    total++
    n[t]++
    if (t === g) hit++, inter[t]++, union[t]++
    else union[t]++, union[g]++
  })
  const iou = [0, 1].map((k) => (union[k] ? inter[k] / union[k] : NaN))
  const seen = iou.filter((x) => !Number.isNaN(x))
  return { acc: hit / total, iou, miou: seen.reduce((a, b) => a + b, 0) / seen.length }
}
// 把格子里等于 1 的一段段横着连起来，画成一条路径
function runs(cells, w, size, x0 = 0, y0 = 0) {
  let d = ""
  for (let y = 0; y * w < cells.length; y++)
    for (let x = 0; x < w; x++) {
      if (!cells[y * w + x]) continue
      let e = x
      while (e < w && cells[y * w + e]) e++
      d += `M${x0 + x * size} ${y0 + y * size}h${(e - x) * size}v${size}h${-(e - x) * size}z`
      x = e
    }
  return d
}
// 要分割的东西：一只猫，两只耳朵，一条细尾巴
const catAt = (u, v) => {
  const body = ((u - 0.42) / 0.24) ** 2 + ((v - 0.66) / 0.24) ** 2 < 1
  const head = ((u - 0.42) / 0.17) ** 2 + ((v - 0.38) / 0.15) ** 2 < 1
  const ear = (c) => v > 0.12 && v < 0.34 && Math.abs(u - c) < (v - 0.12) * 0.42
  const tail = Math.abs(v - (0.72 - 0.55 * Math.sin((u - 0.62) * 4.4) ** 2)) < 0.022 && u > 0.6 && u < 0.92
  return body || head || ear(0.31) || ear(0.53) || tail ? 1 : 0
}

const games = {
  // 自己画一遍，看 IoU 怎么变
  iou(box) {
    const W = 14, H = 10, size = 30
    const truth = Array.from({ length: W * H }, (_, i) => { const x = i % W, y = Math.floor(i / W); return ["..............", "...#...#......", "...##.##......", "...#####......", "...#####......", "....###....#..", "...#####..#...", "...#######....", "...#####......", ".............."][y][x] === "#" ? 1 : 0 })
    let guess = truth.map(() => 0), at = 3 * W + 5, brush = null
    box.innerHTML = `<svg class="pp-grid" viewBox="0 0 ${W * size} ${H * size}" tabindex="0" role="application" aria-label="画布：方向键移动，空格涂色或擦掉"><path class="pp-mine"/><path class="pp-lines"/><path class="pp-truth"/><rect class="pp-cursor" width="${size}" height="${size}"/></svg>
<p class="np-out" role="status"></p><div class="np-bar"><button type="button" data-a="none">全当背景</button><button type="button" data-a="copy">照着描</button><button type="button" data-a="fat">多画一圈</button><button type="button" data-a="shift">往右挪一格</button></div>`
    const svg = $("svg", box)
    let lines = "", edge = ""
    for (let x = 1; x < W; x++) lines += `M${x * size} 0V${H * size}`
    for (let y = 1; y < H; y++) lines += `M0 ${y * size}H${W * size}`
    const t = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : truth[y * W + x])
    for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) {
      if (t(x, y) !== t(x - 1, y)) edge += `M${x * size} ${y * size}v${size}`
      if (t(x, y) !== t(x, y - 1)) edge += `M${x * size} ${y * size}h${size}`
    }
    $(".pp-lines", svg).setAttribute("d", lines)
    $(".pp-truth", svg).setAttribute("d", edge)
    const show = () => {
      const m = measure(truth, guess)
      $(".pp-mine", svg).setAttribute("d", runs(guess, W, size))
      $(".pp-cursor", svg).setAttribute("x", (at % W) * size)
      $(".pp-cursor", svg).setAttribute("y", Math.floor(at / W) * size)
      $(".np-out", box).innerHTML = `像素准确率 <b>${pct(m.acc)}</b>，猫的 IoU <b>${pct(m.iou[1])}</b>，背景的 IoU <b>${pct(m.iou[0])}</b>，mIoU <b>${pct(m.miou)}</b>`
    }
    const cell = (e) => {
      const r = svg.getBoundingClientRect()
      const x = Math.floor(((e.clientX - r.left) / (r.width || 1)) * W), y = Math.floor(((e.clientY - r.top) / (r.height || 1)) * H)
      return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x
    }
    const put = (i, v) => { if (i < 0) return; at = i; guess[i] = v; show() }
    svg.addEventListener("pointerdown", (e) => { const i = cell(e); if (i < 0) return; brush = guess[i] ? 0 : 1; svg.setPointerCapture?.(e.pointerId); put(i, brush) })
    svg.addEventListener("pointermove", (e) => brush !== null && put(cell(e), brush))
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) svg.addEventListener(n, () => (brush = null))
    svg.addEventListener("keydown", (e) => {
      const step = { ArrowLeft: at % W ? -1 : 0, ArrowRight: at % W < W - 1 ? 1 : 0, ArrowUp: at >= W ? -W : 0, ArrowDown: at < W * (H - 1) ? W : 0 }[e.key]
      if (step === undefined && e.key !== " " && e.key !== "Enter") return
      e.preventDefault()
      if (step !== undefined) at += step
      else guess[at] = 1 - guess[at]
      show()
    })
    box.addEventListener("click", (e) => {
      const a = e.target.dataset.a
      if (!a) return
      const near = (i) => { const x = i % W, y = Math.floor(i / W); return t(x, y) || t(x - 1, y) || t(x + 1, y) || t(x, y - 1) || t(x, y + 1) ? 1 : 0 }
      guess = truth.map((v, i) => (a === "none" ? 0 : a === "copy" ? v : a === "fat" ? near(i) : t((i % W) - 1, Math.floor(i / W))))
      show()
    })
    show()
  },

  // 把标准答案缩小再放大，看分数还剩多少
  coarse(box) {
    const N = 128, size = 2.2, steps = [1, 2, 4, 8, 16, 32]
    const truth = Array.from({ length: N * N }, (_, i) => catAt(((i % N) + 0.5) / N, (Math.floor(i / N) + 0.5) / N))
    const near = truth.map((v, i) => { const x = i % N, y = Math.floor(i / N); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < N && Y < N && truth[Y * N + X] !== v) return true } return false })
    box.innerHTML = `<svg class="pp-coarse" viewBox="0 0 ${N * size * 2 + 24} ${N * size}" role="img" aria-label="左边是标准答案，右边是缩小再放大的结果"><rect width="${N * size}" height="${N * size}"/><path class="pp-mine"/><rect x="${N * size + 24}" width="${N * size}" height="${N * size}"/><path class="pp-low"/></svg>
<label>每格代表 <output></output><input type="range" min="0" max="${steps.length - 1}" step="1" value="3"></label><p class="np-out" role="status"></p>`
    $(".pp-mine", box).setAttribute("d", runs(truth, N, size))
    const show = () => {
      const k = steps[+$("input", box).value], low = new Array(N * N)
      for (let y = 0; y < N; y += k) for (let x = 0; x < N; x += k) {
        let sum = 0
        for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) sum += truth[(y + j) * N + x + i]
        for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) low[(y + j) * N + x + i] = sum * 2 >= k * k ? 1 : 0
      }
      $("output", box).textContent = `${k} × ${k} 个像素`
      $(".pp-low", box).setAttribute("d", runs(low, N, size, N * size + 24))
      $(".np-out", box).innerHTML = `整张图的 mIoU <b>${pct(measure(truth, low).miou)}</b>，只算边界附近两个像素 <b>${pct(measure(truth, low, (i) => near[i]).miou)}</b>`
    }
    box.addEventListener("input", show)
    show()
  },

  // 空洞卷积：九个点隔开多远，看到的范围有多大
  atrous(box) {
    const N = 21, size = 20, mid = 10
    box.innerHTML = `<svg class="pp-grid pp-small" viewBox="0 0 ${N * size} ${N * size}" role="img" aria-label="卷积看到的格子"><path class="pp-far"/><path class="pp-mine"/><path class="pp-lines"/></svg>
<label>间隔 <output data-o="r"></output><input type="range" data-i="r" min="1" max="4" step="1" value="1"></label>
<label>叠几层 <output data-o="n"></output><input type="range" data-i="n" min="1" max="2" step="1" value="1"></label><p class="np-out" role="status"></p>`
    let lines = ""
    for (let i = 1; i < N; i++) lines += `M${i * size} 0V${N * size}M0 ${i * size}H${N * size}`
    $(".pp-lines", box).setAttribute("d", lines)
    const show = () => {
      const r = +$('[data-i="r"]', box).value, n = +$('[data-i="n"]', box).value
      let pts = new Set([`${mid},${mid}`])
      for (let k = 0; k < n; k++) pts = new Set([...pts].flatMap((p) => { const [x, y] = p.split(",").map(Number); return [-r, 0, r].flatMap((a) => [-r, 0, r].map((b) => `${x + a},${y + b}`)) }))
      const wide = 2 * r * n + 1, hit = new Array(N * N).fill(0), area = new Array(N * N).fill(0)
      for (const p of pts) { const [x, y] = p.split(",").map(Number); if (x >= 0 && y >= 0 && x < N && y < N) hit[y * N + x] = 1 }
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.abs(x - mid) <= r * n && Math.abs(y - mid) <= r * n) area[y * N + x] = 1
      $(".pp-far", box).setAttribute("d", runs(area, N, size))
      $(".pp-mine", box).setAttribute("d", runs(hit, N, size))
      $('[data-o="r"]', box).textContent = r
      $('[data-o="n"]', box).textContent = `${n} 层`
      $(".np-out", box).innerHTML = `参数一直是 ${9 * n} 个，看到的范围是 <b>${wide} × ${wide}</b>，真正读到其中 ${pts.size} 格${pts.size < wide * wide ? `，中间漏掉 ${wide * wide - pts.size} 格` : "，没有漏"}`
    }
    box.addEventListener("input", show)
    show()
  },

  // 蒙版分类：每块蒙版乘上它的类别概率，再逐像素比大小
  masks(box) {
    const W = 18, H = 11, size = 14, names = ["天空", "草地", "猫"]
    // 猫挡住的地方，天空和草地的蒙版也留着一点点分数：猫的得分太低，那里就会被它们抢走
    const on = (x, y) => catAt((x + 0.5) / W, (y + 0.5) / H), cat = (x, y) => (on(x, y) ? 0.93 : 0.04)
    const Q = [{ k: 0, m: (x, y) => (y < 6 ? (on(x, y) ? 0.35 : 0.95) : 0.05), p: 0.95 }, { k: 1, m: (x, y) => (y < 6 ? 0.05 : on(x, y) ? 0.35 : 0.95), p: 0.9 }, { k: 2, m: cat, p: 0.92 }]
    box.innerHTML = `<div class="pp-row">${Q.map((q, i) => `<div><svg class="pp-mask" viewBox="0 0 ${W * size} ${H * size}" aria-hidden="true">${Array.from({ length: W * H }, (_, c) => { const v = q.m(c % W, Math.floor(c / W)); return v > 0.5 ? `<rect class="k${q.k}" x="${(c % W) * size}" y="${Math.floor(c / W) * size}" width="${size}" height="${size}"/>` : "" }).join("")}</svg><label>是「${names[q.k]}」 <output></output><input type="range" data-i="${i}" min="0" max="100" step="1" value="${q.p * 100}"></label></div>`).join("")}</div>
<svg class="pp-mask pp-sum" viewBox="0 0 ${W * size} ${H * size}" role="img" aria-label="合起来的结果"></svg><p class="np-out" role="status"></p>`
    const show = () => {
      const p = all("input", box).map((i) => i.value / 100)
      all("output", box).forEach((o, i) => (o.textContent = `${Math.round(p[i] * 100)}%`))
      const count = [0, 0, 0]
      $(".pp-sum", box).innerHTML = Array.from({ length: W * H }, (_, c) => {
        const x = c % W, y = Math.floor(c / W), s = Q.map((q, i) => p[i] * q.m(x, y)), k = s.indexOf(Math.max(...s))
        count[k]++
        return `<rect class="k${k}" x="${x * size}" y="${y * size}" width="${size}" height="${size}"/>`
      }).join("")
      $(".np-out", box).innerHTML = `合起来：${names.map((n, i) => `${n} ${count[i]} 格`).join("，")}。${count[2] === 0 ? "<b>猫的蒙版画得很准，还是整只消失了</b>，因为它的分类得分太低。" : ""}`
    }
    box.addEventListener("input", show)
    show()
  },

  // 伪标签的门槛：用得多，还是用得准
  threshold(box) {
    const make = (skill, seed) => {
      const r = rng(seed)
      return Array.from({ length: 4000 }, () => { const c = 1 - 0.75 * r() ** skill; return [c, r() < (skill > 3 ? 0.35 + 0.63 * c : 0.05 + 0.88 * c)] })
    }
    const teachers = { weak: make(1.1, 5), strong: make(5, 9) }
    box.innerHTML = `<fieldset><legend>老师</legend><label class="np-pick"><input type="radio" name="seg-t" value="weak" checked>一般的老师</label><label class="np-pick"><input type="radio" name="seg-t" value="strong">很强的老师</label></fieldset>
<svg class="pp-hist" viewBox="0 0 520 150" role="img" aria-label="老师的把握有多大：各档的像素数"></svg>
<label>门槛 τ <output></output><input type="range" min="0" max="0.99" step="0.01" value="0.95"></label><p class="np-out" role="status"></p>`
    const show = () => {
      const data = teachers[$("input:checked", box).value], t = +$('[type="range"]', box).value
      const bins = Array.from({ length: 26 }, () => [0, 0])
      for (const [c, ok] of data) bins[Math.min(25, Math.floor(c * 26))][ok ? 0 : 1]++
      const top = Math.max(...bins.map((b) => b[0] + b[1]))
      $("svg", box).innerHTML = bins.map(([a, b], i) => { const h = (a / top) * 124, k = (b / top) * 124, on = (i + 1) / 26 > t; return `<g${on ? "" : ' class="off"'}><rect class="good" x="${i * 20 + 1}" y="${136 - h}" width="17" height="${h}"/><rect class="bad" x="${i * 20 + 1}" y="${136 - h - k}" width="17" height="${k}"/></g>` }).join("") + `<path class="pp-axisline" d="M0 137H520"/><path class="pp-cut" d="M${t * 520} 4V146"/>`
      const kept = data.filter(([c]) => c >= t), right = kept.filter(([, ok]) => ok).length
      $("output", box).textContent = t.toFixed(2)
      $(".np-out", box).innerHTML = kept.length ? `留下 <b>${pct(kept.length / data.length, 0)}</b> 的像素，其中 <b>${pct(right / kept.length, 0)}</b> 是对的` : "一个像素都没留下"
    }
    box.addEventListener("input", show)
    show()
  },

  // 提高 0.5，是真的变好，还是碰运气
  noise(box) {
    box.innerHTML = `<svg class="pp-dots" viewBox="0 0 520 132" role="img" aria-label="各次训练的分数"></svg>
<label>方法真正提高了 <output data-o="g"></output><input type="range" data-i="g" min="0" max="1.5" step="0.1" value="0"></label>
<label>换一个随机种子，分数大约会晃 <output data-o="s"></output><input type="range" data-i="s" min="0.1" max="1" step="0.1" value="0.5"></label>
<label>每种方法训练 <output data-o="n"></output><input type="range" data-i="n" min="1" max="10" step="1" value="1"></label>
<p class="np-out" role="status"></p><div class="np-bar"><button type="button" data-a="again">再训练一轮</button></div>`
    let turn = 1
    const show = () => {
      const v = (k) => +$(`[data-i="${k}"]`, box).value, g = v("g"), s = v("s"), n = v("n")
      $('[data-o="g"]', box).textContent = `${g.toFixed(1)} 分`
      $('[data-o="s"]', box).textContent = `± ${s.toFixed(1)} 分`
      $('[data-o="n"]', box).textContent = `${n} 次`
      const r = rng(turn * 97 + 3), run = (m) => Array.from({ length: n }, () => m + s * normal(r)), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
      const a = run(0), b = run(g), X = (x) => Math.max(8, Math.min(512, 230 + x * 90))
      const row = (list, y, c, name) => `<text x="4" y="${y - 18}">${name}</text>${list.map((x) => `<circle class="${c}" cx="${X(x)}" cy="${y}" r="7"/>`).join("")}<path class="${c}" d="M${X(mean(list))} ${y - 15}V${y + 15}"/>`
      $("svg", box).innerHTML = row(a, 40, "old", "旧方法") + row(b, 104, "new", "新方法")
      const R = rng(12345), sd = s * Math.sqrt(2 / n)
      let wins = 0
      for (let i = 0; i < 4000; i++) if (g + sd * normal(R) >= 0.5) wins++
      const d = mean(b) - mean(a)
      $(".np-out", box).innerHTML = `这一轮，新方法${d >= 0 ? "高" : "低"} <b>${Math.abs(d).toFixed(2)}</b> 分。像这样重来很多轮，大约有 <b>${pct(wins / 4000, 0)}</b> 会看到「提高 0.5 分以上」${g === 0 ? "，可它其实一点没变好" : ""}`
    }
    box.addEventListener("input", show)
    box.addEventListener("click", (e) => { if (e.target.dataset.a) turn++, show() })
    show()
  },
}

export const names = Object.keys(games)
export function setup(root) {
  for (const box of all('[data-play^="seg-"]', root)) {
    const run = games[box.dataset.play.slice(4)]
    if (!run || box.dataset.ready) continue
    box.dataset.ready = "1"
    run(box)
  }
}
