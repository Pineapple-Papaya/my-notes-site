// 考研英语笔记里能动手的部分：配分、排周数、词汇摸底、卡片、单词本、背范文、拆句、带做、阅读、完形、新题型、翻译、作文自查、过关清单。
// 笔记里写 {{play:en-cards-poly}} 这样的一行；en- 后面是种类，再后面是用哪一组内容。内容在 night-english-cards.js、night-english-tasks.js 和 night-english-walks.js。
// 进度只存在自己的浏览器里（localStorage 的 en: 开头几项），带写作文的草稿也只存在这里；都不上传。
import { decks, pool, probe } from "./night-english-cards.js"
import { clozes as mainClozes, matches, readings as mainReadings, sections, sentences, stages, translations } from "./night-english-tasks.js"
import { walks as mainWalks } from "./night-english-walks.js"
import { kindLines, sorts, typeReadings, typeWalks } from "./night-english-types.js"
import { fig } from "./night-sketch-topics.js"

// 题型小练习用 type 开头的名字，例如 en-read-tdetail、en-walk-tdetail
const typed = (list) => Object.fromEntries(Object.entries(list).map(([k, v]) => ["t" + k, v]))
const walks = { ...mainWalks, ...typed(typeWalks) }, readings = { ...mainReadings, ...typed(typeReadings) }, clozes = { ...mainClozes, kinds: kindLines }

const $ = (s, p) => p.querySelector(s)
const all = (s, p) => [...p.querySelectorAll(s)]
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
const shuffle = (list) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
const load = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem("en:" + k)) ?? d
  } catch {
    return d
  }
}
const save = (k, v) => {
  try {
    localStorage.setItem("en:" + k, JSON.stringify(v))
  } catch {}
}
const button = (a, text, more = "") => `<button type="button" data-a="${a}"${more}>${text}</button>`
const onAct = (box, run) =>
  box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]")
    if (b && !b.disabled) run(b.dataset.a, b)
  })
const abcd = "ABCDEFG"

// 单词本：名字、每组几个；# 分了组的按原来的组。词表大，用到时才加载
const books = {
  hot: () => import("./night-english-words.js").then((m) => m.hot),
  warm: () => import("./night-english-words.js").then((m) => m.warm),
  more: () => import("./night-english-words-rest.js").then((m) => m.more),
  base: () => import("./night-english-words-rest.js").then((m) => m.base),
  rest: () => import("./night-english-words-rest.js").then((m) => m.rest),
  poly: () => import("./night-english-lists.js").then((m) => m.poly),
  phrase: () => import("./night-english-lists.js").then((m) => m.phrase),
  same: () => import("./night-english-lists.js").then((m) => m.same),
  link: () => import("./night-english-lists.js").then((m) => m.link),
  frame: () => import("./night-english-lists.js").then((m) => m.frame),
  idea: () => import("./night-english-lists.js").then((m) => m.idea),
  swap: () => import("./night-english-lists.js").then((m) => m.swap),
  saying: () => import("./night-english-lists.js").then((m) => m.saying),
}
// 每一行变成 { w 英文, s 音标或同义说法, m 要记的意思, old 常见的意思, eg 例子 }
const entry = {
  poly: ([w, old, m, eg, zh]) => ({ w, old, m, eg, zh }),
  phrase: ([w, m]) => ({ w, m }),
  link: ([w, m]) => ({ w, m }),
  same: ([w, s, m]) => ({ w, m, s }),
  swap: ([w, s, m]) => ({ w, m, s }),
  frame: ([w, m]) => ({ w, m }),
  idea: ([w, m]) => ({ w, m }),
  saying: ([w, m]) => ({ w, m }),
}
const longRows = new Set(["frame", "idea", "saying"]) // 整句的词表：英文一行，中文一行
// 两个意思有两个连着的字相同，就不放在一起当选项
const pairs = (t) => new Set((t.match(/[\u4e00-\u9fff]+/g) ?? []).flatMap((x) => (x.length < 2 ? [x] : [...x].slice(1).map((c, i) => x[i] + c))))
const alike = (a, b) => a === b || [...pairs(a)].some((x) => b.includes(x))

// 作文自查：只看得出数得清的问题
const links = /\b(however|therefore|moreover|instead|besides|yet|thus|meanwhile|nevertheless|otherwise|in addition|for example|for instance|as a result|in contrast|by contrast|on the other hand|to begin with|more importantly|above all|after all|in my view|first|second|finally|although|while|whereas|because|since|not only|then|so|if)\b/gi
const dull = /\b(more and more|a lot of|lots of|very|good|bad|things?|i think|with the development of|as we all know|every coin has two sides)\b/gi
const small = new Set("the a an and or but of to in on at for from by with as is are was were be been it its this that these those they them their we our us you your he she his her i my me not no do does did have has had can could will would should may might than then so if who which what when where how there here one all more most some any only also into about over up out".split(" "))
function essayNotes(raw, aim, lo, hi) {
  const text = raw.replace(/[’‘]/g, "'")
  const words = text.match(/[A-Za-z]+(?:['-][A-Za-z]+)*|\d[\d.,]*%?/g) ?? [], n = words.length
  if (!n) return ""
  const lens = text.split(/(?<=[.!?])\s+|\n+/).map((s) => (s.match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g) ?? []).length).filter((x) => x > 3)
  const tally = {}
  for (const w of words.map((w) => w.toLowerCase())) if (w.length > 3 && !small.has(w)) tally[w] = (tally[w] ?? 0) + 1
  const often = Object.entries(tally).filter(([, c]) => c >= 6).sort((a, b) => b[1] - a[1]).map(([w, c]) => `${w} ${c} 次`)
  const uniq = (re) => [...new Set((text.match(re) ?? []).map((s) => s.toLowerCase()))]
  const short = uniq(/\b[a-z]+n't\b|\b(?:i'm|i've|i'd|i'll|it's|that's|there's|let's|we're|they're|you're|we've|can't)\b/gi), flat = uniq(dull), joins = uniq(links)
  const line = (ok, t) => `<li class="${ok ? "yes" : "no"}">${t}</li>`
  return [
    line(n >= lo && n <= hi, `<b>${n} 词</b>，${n < lo ? `还差 ${lo - n} 词` : n > hi ? `多了 ${n - hi} 词，删掉重复的` : aim === 100 ? "小作文约 100 词，够了" : "在 160 到 200 之间"}`),
    lens.length ? line(Math.max(...lens) <= 40, `平均每句 ${Math.round(lens.reduce((a, b) => a + b, 0) / lens.length)} 词，最长 ${Math.max(...lens)} 词${Math.max(...lens) > 40 ? "，太长的那句容易出错" : ""}`) : "",
    line(joins.length >= (aim === 100 ? 2 : 4), `衔接词 ${joins.length} 种${joins.length ? "：" + joins.join("、") : ""}`),
    often.length ? line(false, `重复较多：${often.join("、")}`) : line(true, "没有反复用的实词"),
    flat.length ? line(false, `可以换掉：${flat.join("、")}`) : "",
    short.length ? line(false, `缩写要写全：${short.join("、")}`) : "",
  ].join("")
}

const kinds = {
  // 每一部分拿几分，加起来是多少
  plan(box) {
    box.innerHTML = `<p class="en-total" role="status"></p>${sections
      .map(([n, full, step, avg, goal], i) => `<label class="en-row"><span>${n}</span><output></output><input type="range" data-i="${i}" min="0" max="${full}" step="${step}" value="${goal}"><i style="--at:${avg / full}" aria-hidden="true"></i></label>`)
      .join("")}<div class="np-bar">${button("avg", "2021 年全国平均")}${button("goal", "80 分方案")}</div>`
    const inputs = all("input", box)
    const show = () => {
      const v = inputs.map((el) => +el.value), sum = v.reduce((a, b) => a + b, 0)
      inputs.forEach((el, i) => {
        const [n, full, step] = sections[i], out = el.previousElementSibling
        out.textContent = `${v[i]} / ${full}` + (n === "完形填空" || step === 2 ? `，错 ${Math.round((full - v[i]) / step)} 题` : "")
      })
      $(".en-total", box).innerHTML = `<b>${Math.round(sum * 10) / 10}</b> 分${sum >= 80 ? "" : `，离 80 还差 ${Math.round((80 - sum) * 10) / 10} 分`}`
    }
    box.addEventListener("input", show)
    onAct(box, (a) => {
      inputs.forEach((el, i) => (el.value = a === "avg" ? Math.round(sections[i][3] / sections[i][2]) * sections[i][2] : sections[i][4]))
      show()
    })
    show()
  },

  // 每周几小时，四个阶段各要几周
  weeks(box) {
    const hours = stages.reduce((n, s) => n + s[1], 0)
    box.innerHTML = `<label>每周能给英语 <output></output><input type="range" min="5" max="35" step="1" value="${load("hours", 12)}"></label><div class="en-weeks" aria-hidden="true">${stages.map(([n, h], i) => `<div style="flex:${h}" class="w${i % 2}"><b>${n}</b><span></span></div>`).join("")}</div><p class="np-out" role="status"></p>`
    const input = $("input", box)
    const show = () => {
      const h = +input.value, weeks = stages.map((s) => Math.ceil(s[1] / h)), sum = weeks.reduce((a, b) => a + b, 0)
      const end = new Date(Date.now() + sum * 7 * 864e5)
      $("output", box).textContent = `${h} 小时`
      all(".en-weeks span", box).forEach((el, i) => (el.textContent = `${weeks[i]} 周`))
      $(".np-out", box).innerHTML = `一共约 ${hours} 小时，要 <b>${sum} 周</b>。今天开始，大约在 ${end.getFullYear()} 年 ${end.getMonth() + 1} 月走完。`
      save("hours", h)
    }
    input.addEventListener("input", show)
    show()
  },

  // 60 个词估计认识多少大纲词
  test(box) {
    let list, at, wrong, right
    const idle = (html) => (box.innerHTML = `${html}<div class="np-bar">${button("go", right === undefined ? "开始，一共 60 个词" : "再测一次")}</div>`)
    const next = () => {
      if (++at >= list.length) return done()
      const [word, kind, mean, near] = list[at]
      const others = shuffle(probe.filter((w) => w[1] === kind && w[0] !== word && !(near && w[3] === near))).slice(0, 3)
      box.innerHTML = `<p class="np-count">${at + 1} / ${list.length}</p><p class="en-word" lang="en">${word}</p><div class="en-opts">${shuffle([mean, ...others.map((w) => w[2])]).map((m) => button("pick", m, ` data-m="${m}"`)).join("")}${button("pick", "不认识", ' class="en-no"')}</div>`
    }
    const done = () => {
      // Wilson 95% 置信区间：正确率很高或很低时也不会算出界
      const n = list.length, p = right / n, z = 1.96, mid = (p + (z * z) / (2 * n)) / (1 + (z * z) / n), half = (z / (1 + (z * z) / n)) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))
      const to = (x) => Math.round((Math.min(1, Math.max(0, x)) * pool) / 50) * 50, rate = Math.round(p * 100)
      save("probe", rate)
      idle(`<p class="en-total" role="status"><b>${rate}%</b></p><p class="np-out">${pool} 个考研词里，你大约认识 <b>${to(p)}</b> 个，95% 的把握在 ${to(mid - half)} 到 ${to(mid + half)} 之间。${rate >= 85 ? "够进入真题精读了。" : rate >= 65 ? "先补词汇，同时练拆句。" : "前两个月以单词为主，别急着刷真题。"}</p>${wrong.length ? `<details class="en-more"><summary>没认出来的 ${wrong.length} 个</summary><ul>${wrong.map((w) => `<li><b lang="en">${w[0]}</b> ${w[2]}</li>`).join("")}</ul></details>` : ""}`)
    }
    onAct(box, (a, b) => {
      if (a === "go") return (list = shuffle(probe)), (at = -1), (wrong = []), (right = 0), next()
      b.dataset.m === list[at][2] ? right++ : wrong.push(list[at])
      next()
      $(".en-opts button", box)?.focus({ preventScroll: true })
    })
    idle('<p class="np-out">看英文选意思。没把握就选“不认识”，猜对了反而测不准。大约 5 分钟。</p>')
  },

  // 翻卡：每组 12 张，不会的放回这一组的后面
  cards(box, name) {
    const deck = decks[name], known = new Set(load("cards-" + name, []))
    let queue = [], open = false, size = 0
    const deal = () => {
      queue = [...shuffle(deck.keys()).filter((i) => !known.has(i)).slice(0, 12)]
      size = queue.length
      open = false
      show()
    }
    const show = () => {
      const count = `<p class="np-count">会了 ${known.size} / ${deck.length}</p>`
      if (!queue.length) {
        const over = known.size >= deck.length
        box.innerHTML = `${count}<p class="np-out" role="status">${over ? "这一叠都会了。隔几天再从头来一遍。" : "这一组过完了。"}</p><div class="np-bar">${over ? button("reset", "从头再来") : button("deal", "下一组")}</div>`
        return
      }
      const [front, back, more] = deck[queue[0]]
      box.innerHTML = `${count}<div class="en-card"><p class="en-front">${rich(front)}</p>${open ? `<p class="en-back" role="status">${rich(back)}</p><p class="en-zh">${rich(more)}</p>` : ""}</div><div class="np-bar">${open ? button("no", "没想起来") + button("yes", "想对了") : button("open", "翻过来")}</div>`
    }
    onAct(box, (a) => {
      if (a === "deal") return deal()
      if (a === "reset") return known.clear(), save("cards-" + name, []), deal()
      if (a === "open") open = true
      else {
        const i = queue.shift()
        a === "yes" ? known.add(i) : queue.push(i)
        save("cards-" + name, [...known])
        open = false
      }
      show()
      $(".np-bar button:last-child", box)?.focus({ preventScroll: true })
    })
    deal()
  },

  // 单词本：分组折叠，能搜、能遮住中文、能考这一组
  async book(box, name) {
    box.innerHTML = '<p class="np-out" role="status">正在打开词表。</p>'
    box.classList.toggle("en-long", longRows.has(name))
    const lines = (await books[name]()).split("\n"), make = entry[name] ?? (([w, s, m]) => ({ w, s: s && `/${s}/`, m }))
    const units = [], known = new Set(load("book-" + name, []))
    for (const l of lines) {
      if (l[0] === "#") units.push({ t: l.slice(1), list: [] })
      else {
        if (!entry[name] && (!units.length || units.at(-1).list.length >= 50)) units.push({ list: [] })
        units.at(-1).list.push(make(l.split("|")))
      }
    }
    // 自己分的大组再切成 50 个一组，一次背得完
    const parts = units.flatMap((u) => (u.list.length <= 60 ? [u] : Array.from({ length: Math.ceil(u.list.length / 50) }, (_, i) => ({ t: `${u.t} ${i + 1}`, list: u.list.slice(i * 50, i * 50 + 50) }))))
    const words = parts.flatMap((u) => u.list), quiz = new Map()
    const row = (x) => `<li><button type="button" data-a="know" data-w="${esc(x.w)}" aria-pressed="${known.has(x.w)}" aria-label="${esc(x.w)}，会了"></button><div><b lang="en">${esc(x.w)}</b>${x.s ? `<i lang="en">${esc(x.s)}</i>` : ""}${x.old ? `<s>${esc(x.old)}</s>` : ""}</div><div class="en-hide"><span>${esc(x.m)}</span>${x.eg ? `<small><span lang="en">${esc(x.eg)}</span>　${esc(x.zh)}</small>` : ""}</div></li>`
    const left = (u) => u.list.filter((x) => known.has(x.w)).length
    const title = (u, i) => u.t ?? `第 ${i + 1} 组　<span lang="en">${esc(u.list[0].w)} … ${esc(u.list.at(-1).w)}</span>`
    box.innerHTML = `<p class="np-count" role="status"></p><div class="en-find"><input type="search" placeholder="搜单词或中文" aria-label="搜单词或中文" autocapitalize="off" spellcheck="false">${button("hide", "遮住中文", ' aria-pressed="false"')}</div><ul class="en-words en-found" hidden></ul><div class="en-units">${parts.map((u, i) => `<details data-u="${i}"><summary><b>${title(u, i)}</b><small></small></summary><div class="en-unit"></div></details>`).join("")}</div>`
    const count = () => {
      $(".np-count", box).textContent = `会了 ${words.filter((x) => known.has(x.w)).length} / ${words.length}`
      all(".en-units summary small", box).forEach((el, i) => (el.textContent = `${left(parts[i])} / ${parts[i].list.length}`))
    }
    const list = (i) => ($(`[data-u="${i}"] .en-unit`, box).innerHTML = `<ul class="en-words" tabindex="0">${parts[i].list.map(row).join("")}</ul><div class="np-bar">${button("test", "考这一组")}</div>`)
    const ask = (i) => {
      const q = quiz.get(i), pane = $(`[data-u="${i}"] .en-unit`, box)
      if (!q.todo.length) {
        pane.innerHTML = `<p class="np-out" role="status">${q.size} 个里一次答对 <b>${q.size - q.miss.size}</b> 个。${q.miss.size ? "这几个再看一眼：" : ""}</p>${q.miss.size ? `<ul class="en-words">${[...q.miss].map(row).join("")}</ul>` : ""}<div class="np-bar">${button("list", "回到词表")}${button("test", "再考一次")}</div>`
        return
      }
      const x = q.todo[0], pool = shuffle(words.filter((y) => !alike(y.m, x.m) && !(x.s && y.s && name === "same" && y.s === x.s)))
      const opts = shuffle([x.m, ...[...new Set(pool.map((y) => y.m))].slice(0, 3)])
      pane.innerHTML = `<p class="np-count">还有 ${q.todo.length} 个</p><p class="en-word" lang="en">${esc(x.w)}</p>${x.eg ? `<p class="en-zh" lang="en">${esc(x.eg)}</p>` : ""}<div class="en-opts">${opts.map((m) => button("answer", esc(m), ` data-m="${esc(m)}"`)).join("")}</div><div class="np-bar">${button("list", "回到词表")}</div>`
    }
    onAct(box, (a, b) => {
      if (a === "hide") {
        const on = box.classList.toggle("en-covered")
        b.setAttribute("aria-pressed", String(on))
        return void (b.textContent = on ? "显示中文" : "遮住中文")
      }
      if (a === "know") {
        known.has(b.dataset.w) ? known.delete(b.dataset.w) : known.add(b.dataset.w)
        all(".en-words [data-w]", box).forEach((el) => el.dataset.w === b.dataset.w && el.setAttribute("aria-pressed", String(known.has(b.dataset.w))))
        save("book-" + name, [...known])
        return count()
      }
      const i = +b.closest("[data-u]").dataset.u, q = quiz.get(i)
      if (a === "list") return void list(i)
      if (a === "test") {
        // 先考还没会的；都会了就整组再来
        const rest = parts[i].list.filter((x) => !known.has(x.w)), todo = shuffle(rest.length ? rest : parts[i].list)
        quiz.set(i, { todo, size: todo.length, miss: new Set() })
        return ask(i), $(`[data-u="${i}"] .en-opts button`, box).focus({ preventScroll: true })
      }
      if (a === "next") return ask(i), $(`[data-u="${i}"] .en-unit button`, box).focus({ preventScroll: true })
      const x = q.todo.shift(), ok = b.dataset.m === x.m
      if (ok && !q.miss.has(x)) known.add(x.w), save("book-" + name, [...known])
      if (!ok) q.miss.add(x), known.delete(x.w), save("book-" + name, [...known]), q.todo.splice(Math.min(3, q.todo.length), 0, x)
      count()
      if (ok) return ask(i), $(`[data-u="${i}"] .en-unit button`, box).focus({ preventScroll: true })
      // 答错了停一下，看清正确的意思再走
      all(".en-opts button", b.closest(".en-unit")).forEach((el) => {
        el.disabled = true
        el.classList.toggle("yes", el.dataset.m === x.m)
        el.classList.toggle("no", el === b)
      })
      $(".np-bar", b.closest(".en-unit")).innerHTML = button("list", "回到词表") + button("next", "记住了，下一个")
      $('[data-a="next"]', b.closest(".en-unit")).focus({ preventScroll: true })
    })
    // 遮住时点一下这一行的中文就露出来
    box.addEventListener("click", (e) => e.target.closest(".en-hide")?.classList.toggle("open"))
    all(".en-units details", box).forEach((d) => d.addEventListener("toggle", () => d.open && !$(".en-unit", d).childElementCount && list(+d.dataset.u)))
    $("[type=search]", box).addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase(), out = $(".en-found", box)
      out.hidden = !q
      $(".en-units", box).hidden = !!q
      if (!q) return
      const zh = /[\u4e00-\u9fff]/.test(q), hits = words.filter((x) => (zh ? x.m.includes(q) : x.w.toLowerCase().includes(q) || (name === "same" && x.s.includes(q))))
      if (!zh) hits.sort((x, y) => y.w.toLowerCase().startsWith(q) - x.w.toLowerCase().startsWith(q))
      out.innerHTML = hits.length ? hits.slice(0, 60).map(row).join("") : "<li>这个词表里没有。</li>"
    })
    count()
  },

  // 背范文：通读（点一句就朗读）、挖空（只留首字母）、看中文背
  async essay(box, name) {
    box.innerHTML = '<p class="np-out" role="status">正在打开范文。</p>'
    const list = (await import("./night-english-essays.js")).essays[name], voice = window.speechSynthesis
    const learnt = new Set(load("essay-" + name, []))
    const modes = [["read", "通读"], ["gap", "挖空"], ["back", "看中文背"]]
    let at = 0, mode = "read", zh = false, run = 0
    const plain = (t) => t.replace(/\*\*/g, "")
    const lines = () => list[at].p.flat()
    const hush = () => {
      run++
      voice?.cancel()
      all(".now", box).forEach((el) => el.classList.remove("now"))
      const b = $('[data-a="all"]', box)
      if (b) b.textContent = "朗读全文"
    }
    // 一句一句读，读到哪句哪句变色；离开这一页就停
    const speak = (from, to) => {
      hush()
      const mine = run, next = (i) => {
        all(".now", box).forEach((el) => el.classList.remove("now"))
        if (mine !== run) return
        if (i > to || !box.isConnected) return hush()
        $(`[data-s="${i}"]`, box)?.classList.add("now")
        const u = new SpeechSynthesisUtterance(plain(lines()[i][0]))
        u.lang = "en-US"
        u.rate = 0.9
        u.onend = () => next(i + 1)
        u.onerror = () => mine === run && hush()
        voice.speak(u)
      }
      next(from)
      if (to > from) $('[data-a="all"]', box).textContent = "停下"
    }
    // 首字母留着，其余变成短线
    const hint = (t) => t.replace(/[A-Za-z']+/g, (w) => w[0] + "_".repeat(Math.min(w.length - 1, 8)))
    const show = () => {
      const e = list[at]
      let n = -1
      const text = e.p.map((par) => {
        const rows = par.map(([en, cn]) => {
          n++
          if (mode === "back") return `<li><p>${cn}</p><button type="button" data-a="flip" data-s="${n}" aria-expanded="false"><span>看英文</span><b lang="en">${rich(en)}</b></button></li>`
          const h = mode === "gap" ? esc(en).replace(/\*\*(.+?)\*\*/g, (m, t) => `<span class="en-blank" data-a="fill" data-t="${t}" role="button" tabindex="0" aria-label="露出来">${hint(t)}</span>`) : rich(en)
          return `<span class="en-line" data-s="${n}"${mode === "read" && voice ? ' data-a="say" role="button" tabindex="0"' : ""}>${h}</span>`
        })
        return mode === "back" ? rows.join("") : `<p lang="en">${rows.join(" ")}</p>${zh || mode === "gap" ? `<p class="en-zh">${par.map((x) => x[1]).join("")}</p>` : ""}`
      }).join("")
      box.innerHTML = `<div class="en-picks">${list.map((x, i) => `<button type="button" data-a="open" data-i="${i}" aria-pressed="${i === at}" class="${learnt.has(x.t) ? "ok" : ""}">${x.t}</button>`).join("")}</div><p class="en-task">${e.ask}</p><div class="en-modes">${modes.map(([k, t]) => button("mode", t, ` data-m="${k}" aria-pressed="${k === mode}"`)).join("")}</div>${mode === "back" ? `<ol class="en-back2">${text}</ol>` : `<div class="en-text en-essay">${text}</div>`}<div class="np-bar">${mode === "read" && voice ? button("all", "朗读全文") : ""}${mode === "read" ? button("zh", zh ? "收起中文" : "对照中文") : ""}${mode === "gap" ? button("fills", "全部露出来") : ""}${button("done", learnt.has(e.t) ? "还要再背" : "背下来了")}<span>${lines().reduce((s, x) => s + (plain(x[0]).match(/[A-Za-z]+(?:['-][A-Za-z]+)*|\d[\d.,]*%?/g) ?? []).length, 0)} 词</span></div>`
    }
    onAct(box, (a, b) => {
      if (a === "say") return speak(+b.dataset.s, +b.dataset.s)
      if (a === "all") return b.textContent === "停下" ? hush() : speak(0, lines().length - 1)
      if (a === "fill") return b.replaceWith(Object.assign(document.createElement("b"), { textContent: b.dataset.t }))
      if (a === "fills") return all('[data-a="fill"]', box).forEach((el) => el.click())
      if (a === "flip") return b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true"))
      hush()
      if (a === "open") at = +b.dataset.i
      if (a === "mode") mode = b.dataset.m
      if (a === "zh") zh = !zh
      if (a === "done") {
        const t = list[at].t
        learnt.has(t) ? learnt.delete(t) : learnt.add(t)
        save("essay-" + name, [...learnt])
      }
      show()
      $(a === "open" ? `[data-a="open"][data-i="${at}"]` : a === "mode" ? `[data-m="${mode}"]` : `[data-a="${a}"]`, box)?.focus({ preventScroll: true })
    })
    box.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && /^(say|fill)$/.test(e.target.dataset.a) && (e.preventDefault(), e.target.click()))
    show()
  },

  // 点出主干
  split(box) {
    const names = { s: "主语", v: "谓语", o: "宾语或表语", m: "修饰", c: "框架" }
    let at = 0, first = true
    const score = new Map()
    const show = () => {
      const s = sentences[at]
      first = true
      box.innerHTML = `<p class="np-count">第 ${at + 1} / ${sentences.length} 句</p><div class="en-chunks" lang="en">${s.p.map(([t], i) => `<button type="button" data-a="tap" data-i="${i}" aria-pressed="false">${esc(t)}</button>`).join("")}</div><p class="np-out" role="status">点出主干：主语、谓语、宾语或表语。</p><div class="np-bar">${button("check", "对一下")}</div>`
    }
    const reveal = () => {
      const s = sentences[at], picks = all(".en-chunks button", box)
      const bad = picks.filter((b, i) => (b.getAttribute("aria-pressed") === "true") !== "svo".includes(s.p[i][1]))
      if (!score.has(at) && first) score.set(at, !bad.length)
      first = false
      picks.forEach((b, i) => {
        const role = s.p[i][1]
        b.disabled = true
        b.classList.add("r-" + role)
        b.classList.toggle("miss", bad.includes(b))
        b.insertAdjacentHTML("beforeend", `<small>${names[role]}</small>`)
      })
      const good = [...score.values()].filter(Boolean).length
      $(".np-out", box).innerHTML = `${bad.length ? `有 ${bad.length} 块不对。` : "主干找对了。"}${s.tip}<br>${s.zh}`
      $(".np-bar", box).innerHTML = `${at ? button("prev", "上一句") : ""}${at < sentences.length - 1 ? button("next", "下一句") : button("again", "从头再来")}<span>一次找对 ${good} / ${score.size}</span>`
    }
    onAct(box, (a, b) => {
      if (a === "tap") return b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"))
      if (a === "check") return reveal()
      if (a === "again") score.clear()
      at = a === "again" ? 0 : at + (a === "next" ? 1 : -1)
      show()
    })
    show()
  },

  // 阅读：全部选完再对答案，每个错误选项都说明错在哪
  read(box, name) {
    const it = readings[name], group = `en-${name}`
    const show = () => {
      box.innerHTML = `<p class="en-level">${it.level}</p><div class="en-text" lang="en">${it.text.map((t, i) => `<p data-p="${i + 1}">${esc(t)}</p>`).join("")}</div><ol class="en-qs">${it.qs
        .map((q, i) => `<li><fieldset><legend lang="en">${esc(q.q)}</legend>${q.o.map((o, j) => `<label class="en-choice"><input type="radio" name="${group}-${i}" value="${j}"><span lang="en">${abcd[j]}. ${esc(o)}</span></label>`).join("")}</fieldset></li>`)
        .join("")}</ol><p class="np-out" role="status"></p><div class="np-bar">${button("check", "对答案")}</div>`
    }
    onAct(box, (a) => {
      if (a === "again") return show(), box.scrollIntoView({ block: "start" })
      const got = it.qs.map((q, i) => $(`[name="${group}-${i}"]:checked`, box))
      const left = got.filter((g) => !g).length
      if (left) return void ($(".np-out", box).textContent = `还有 ${left} 题没选。`)
      let right = 0
      all(".en-qs > li", box).forEach((li, i) => {
        const q = it.qs[i], mine = +got[i].value
        if (mine === q.a) right++
        all(".en-choice", li).forEach((lab, j) => {
          $("input", lab).disabled = true
          lab.classList.toggle("yes", j === q.a)
          lab.classList.toggle("no", j === mine && mine !== q.a)
          lab.insertAdjacentHTML("beforeend", `<small>${esc(q.why[j])}</small>`)
        })
        li.insertAdjacentHTML("beforeend", `<p class="en-where">${q.at ? `答案在第 ${q.at} 段` : "要看全文"}</p>`)
      })
      $(".np-out", box).innerHTML = `对了 <b>${right}</b> 题，共 ${it.qs.length} 题。`
      $(".np-bar", box).innerHTML = button("again", "重做")
    })
    show()
  },

  // 看一眼，认出是哪一种
  sort(box, name) {
    const it = sorts[name]
    let list, miss
    const idle = (html) => (box.innerHTML = `${html}<div class="np-bar">${button("go", miss ? "再来一次" : "开始")}</div>`)
    const face = (s) => (s.includes("|") ? s.split("|").map((t, i) => `<p class="en-sort${i}" lang="en">${esc(t)}</p>`).join("") : `<p class="en-sort1" lang="en">${esc(s)}</p>`)
    const next = () => {
      if (!list.length) return idle(`<p class="np-out" role="status">${it.q.length} 个里一次认对 <b>${it.q.length - miss.size}</b> 个。</p>${miss.size ? `<ul class="en-notes">${[...miss].map((x) => `<li class="no"><b>${it.t[x[1]]}</b> <span lang="en">${esc(x[0].split("|").at(-1))}</span></li>`).join("")}</ul>` : ""}`)
      box.innerHTML = `<p class="np-count">还有 ${list.length} 个</p><div class="en-sort">${face(list[0][0])}</div><p class="en-level">${it.ask}</p><div class="en-opts">${it.t.map((t, i) => button("pick", t, ` data-i="${i}"`)).join("")}</div><p class="np-out" role="status"></p><div class="np-bar"></div>`
    }
    onAct(box, (a, b) => {
      if (a === "go") (list = shuffle(it.q)), (miss = new Set())
      if (a === "pick") {
        const x = list.shift(), ok = +b.dataset.i === x[1]
        if (!ok) miss.add(x)
        all(".en-opts button", box).forEach((el, i) => ((el.disabled = true), el.classList.toggle("yes", i === x[1]), el.classList.toggle("no", el === b && !ok)))
        $(".np-out", box).textContent = x[2]
        $(".np-bar", box).innerHTML = button("next", list.length ? "下一个" : "看结果")
        return $(".np-bar button", box).focus({ preventScroll: true })
      }
      next()
      $(".en-opts button, .np-bar button", box)?.focus({ preventScroll: true })
    })
    idle(`<p class="np-out">一共 ${it.q.length} 个，凭第一眼选。</p>`)
  },

  // 完形：每个空一个下拉框
  cloze(box, name) {
    const it = clozes[name]
    let picks
    const show = () => {
      picks = it.q.map(([o]) => shuffle(o))
      box.innerHTML = `<div class="en-text en-cloze" lang="en">${it.text.map((t) => `<p>${esc(t).replace(/\{(\d+)\}/g, (m, n) => `<label class="en-gap"><span>${n}</span><select data-n="${n}" aria-label="第 ${n} 空"><option value=""></option>${picks[n - 1].map((o) => `<option>${o}</option>`).join("")}</select></label>`)}</p>`).join("")}</div><p class="np-out" role="status"></p><div class="np-bar">${button("check", "对答案")}</div>`
    }
    onAct(box, (a) => {
      if (a === "again") return show(), box.scrollIntoView({ block: "start" })
      const gaps = all("select", box), left = gaps.filter((g) => !g.value).length
      if (left) return void ($(".np-out", box).textContent = `还有 ${left} 个空没填。`)
      let right = 0
      const notes = gaps.map((g) => {
        const [o, why] = it.q[g.dataset.n - 1], ok = g.value === o[0]
        if (ok) right++
        g.disabled = true
        g.parentNode.classList.add(ok ? "yes" : "no")
        return `<li class="${ok ? "yes" : "no"}"><b lang="en">${o[0]}</b> ${ok ? "" : `你选了 <span lang="en">${esc(g.value)}</span>。`}${why}</li>`
      })
      $(".np-out", box).innerHTML = `对了 <b>${right}</b> 个，共 ${gaps.length} 个${it.lines ? "" : `，折合 ${right / 2} 分（满分 10 分）`}。`
      $(".np-bar", box).innerHTML = button("again", "重做")
      $(".np-out", box).insertAdjacentHTML("afterend", `<details class="en-more" open><summary>每个空为什么这样选</summary><ol>${notes.join("")}</ol></details>`)
    })
    show()
  },

  // 新题型：排序、七选五、小标题
  match(box, name) {
    const it = matches[name], letters = Object.keys(it.options), given = new Set((it.flow ?? []).map((f) => f.match(/^\[(\w)\]$/)?.[1]).filter(Boolean))
    const gap = (n) => `<label class="en-gap"><span>${n}</span><select data-n="${n}" aria-label="第 ${n} 题"><option value=""></option>${letters.filter((l) => !given.has(l)).map((l) => `<option>${l}</option>`).join("")}</select></label>`
    const show = () => {
      const opts = `<dl class="en-abc" lang="en">${letters.map((l) => `<div><dt>${l}</dt><dd>${esc(it.options[l])}</dd></div>`).join("")}</dl>`
      const body = it.flow
        ? `${opts}<div class="en-flow">${it.flow.map((f) => (f[0] === "{" ? gap(f.slice(1, -1)) : `<b>${f.slice(1, -1)}</b>`)).join('<i aria-hidden="true"></i>')}</div>`
        : `<div class="en-text" lang="en">${it.text.map((t) => `<p>${esc(t).replace(/\{(\d+)\}/g, (m, n) => gap(n))}</p>`).join("")}</div>${opts}`
      box.innerHTML = `<p class="en-level">${it.ask}</p>${body}<p class="np-out" role="status"></p><div class="np-bar">${button("check", "对答案")}</div>`
    }
    onAct(box, (a) => {
      if (a === "again") return show(), box.scrollIntoView({ block: "start" })
      const gaps = all("select", box), left = gaps.filter((g) => !g.value).length
      if (left) return void ($(".np-out", box).textContent = `还有 ${left} 题没填。`)
      if (new Set(gaps.map((g) => g.value)).size < gaps.length) return void ($(".np-out", box).textContent = "有一个字母用了两次，每个只能用一次。")
      let right = 0
      const notes = gaps.map((g) => {
        const [ans, why] = it.gaps[g.dataset.n], ok = g.value === ans
        if (ok) right++
        g.disabled = true
        g.parentNode.classList.add(ok ? "yes" : "no")
        return `<li class="${ok ? "yes" : "no"}"><b>${g.dataset.n} 选 ${ans}</b> ${ok ? "" : `你选了 ${g.value}。`}${esc(why)}</li>`
      })
      $(".np-out", box).innerHTML = `对了 <b>${right}</b> 题，${right * 2} 分（满分 10 分）。`
      $(".np-out", box).insertAdjacentHTML("afterend", `<ul class="en-notes">${notes.join("")}</ul>`)
      $(".np-bar", box).innerHTML = button("again", "重做")
    })
    show()
  },

  // 翻译：先写，再看切分和参考译文，照得分点给自己打分
  trans(box) {
    box.innerHTML = `<ol class="en-trans">${translations
      .map((t, i) => `<li data-i="${i}"><p class="en-en" lang="en">${esc(t.en)}</p><textarea rows="3" aria-label="第 ${i + 1} 句的译文"></textarea><div class="np-bar">${button("cut", "看怎么切")}${button("ref", "对译文")}</div></li>`)
      .join("")}</ol><p class="en-total" role="status"></p>`
    const total = () => {
      const done = all(".en-pts", box).length, sum = all(".en-pts input:checked", box).length / 2
      $(".en-total", box).innerHTML = done ? `<b>${sum}</b> / ${done * 2} 分` : ""
    }
    onAct(box, (a, b) => {
      const li = b.closest("li"), t = translations[li.dataset.i]
      b.disabled = true
      if (a === "cut") $(".en-en", li).innerHTML = t.cut.map((c, i) => `<span class="cut c${i % 2}">${esc(c)}</span>`).join(" ")
      else li.insertAdjacentHTML("beforeend", `<p class="en-ref">${t.zh}</p><fieldset class="en-pts"><legend>做到一条勾一条，每条 0.5 分</legend>${t.pts.map((p) => `<label class="np-pick"><input type="checkbox">${esc(p)}</label>`).join("")}</fieldset>`)
      total()
    })
    box.addEventListener("change", total)
  },

  // 作文自查
  check(box) {
    box.innerHTML = `<fieldset><label class="np-pick"><input type="radio" name="en-kind" value="100,90,130" checked>小作文</label><label class="np-pick"><input type="radio" name="en-kind" value="180,160,200">大作文</label></fieldset><textarea rows="10" lang="en" spellcheck="false" aria-label="把作文贴在这里" placeholder="Dear Paul, ..."></textarea><ul class="en-notes" role="status"></ul>`
    box.addEventListener("input", () => ($(".en-notes", box).innerHTML = essayNotes($("textarea", box).value, ...$("[name=en-kind]:checked", box).value.split(",").map(Number))))
  },

  // 带做：一步一步来，先想、先选或先写，再看讲解
  walk(box, name) {
    const it = walks[name], steps = it.steps, key = "walk-" + name
    const picked = new Map(), drafts = load("draft-" + name, {}), shown = new Set()
    let at = Math.min(load(key, 0), steps.length - 1)
    const sizes = it.kind === "small" ? [100, 90, 130] : [180, 160, 200]
    // 做过的空填上答案，还没做的留着编号
    const fills = () => Object.fromEntries(steps.filter((s, i) => s.n && (i < at || (i === at && picked.has(i)))).map((s) => [s.n, s.ask.o[s.ask.a]]))
    const mark = (t, hi = []) => {
      let h = esc(t)
      // 要划的句子里可能有已经填上的空，所以先划线再填空
      for (const w of hi) h = h.replace(esc(w), (m) => `<mark>${m}</mark>`)
      const done = fills(), now = steps[at].n
      return h.replace(/\{(\d+)\}/g, (m, n) => (done[n] ? `<b class="en-in">${done[n]}</b>` : `<b class="en-hole${+n === now ? " now" : ""}">${n}</b>`))
    }
    const say = (s) =>
      s.split("\n\n").map((b) => {
        const rows = b.split("\n"), items = rows.filter((l) => /^\d\. /.test(l))
        return items.length > 1 ? `${rows[0] === items[0] ? "" : `<p>${rich(rows[0])}</p>`}<ol>${items.map((l) => `<li>${rich(l.slice(3))}</li>`).join("")}</ol>` : `<p>${rich(b)}</p>`
      }).join("")
    // 合成一篇：前面几段改过才重新合，否则留着在这一步改过的样子
    const whole = () => {
      const joined = steps.map((s, i) => (s.write ? (drafts[i] ?? "").trim() : "")).filter(Boolean).join("\n\n")
      if (drafts.from !== joined) (drafts.from = joined), (drafts.all = joined), save("draft-" + name, drafts)
      return drafts.all ?? ""
    }
    const show = (jump) => {
      const s = steps[at], open = !(s.ask || s.write) || picked.has(at) || shown.has(at), one = s.x !== undefined
      const text = one ? `<p>${mark(s.x, s.hi)}</p>` : (s.p ?? []).map((n) => `<p>${mark(it.text[n - 1], s.hi)}</p>`).join("")
      const ask = s.ask && `<fieldset class="en-ask"><legend>${esc(s.ask.q)}</legend>${s.ask.o.map((o, j) => {
        const mine = picked.get(at)
        return `<button type="button" data-a="pick" data-j="${j}"${open ? " disabled" : ""} class="${open ? (j === s.ask.a ? "yes" : j === mine ? "no" : "") : ""}"><span>${abcd[j]}. ${esc(o)}</span>${open ? `<small>${rich(s.ask.why[j])}</small>` : ""}</button>`
      }).join("")}</fieldset>`
      const write = s.write && `<textarea rows="${it.kind === "small" ? 4 : 6}" lang="en" spellcheck="false" data-k="${at}" aria-label="${s.t}">${esc(drafts[at] ?? "")}</textarea>${open ? `<div class="en-model"><p lang="en">${esc(s.write.model).replace(/\n/g, "<br>")}</p><ul>${s.write.pts.map((p) => `<li>${p}</li>`).join("")}</ul></div>` : ""}`
      const check = s.check && `<textarea rows="14" lang="en" spellcheck="false" data-k="all" aria-label="合在一起的作文">${esc(whole())}</textarea><ul class="en-notes" role="status">${essayNotes(whole(), ...sizes)}</ul>`
      box.innerHTML = `<p class="np-count">${at + 1} / ${steps.length}</p><h4 class="en-step" tabindex="-1">${s.t}</h4>${it.task && (at === 0 || s.write) ? `<p class="en-task">${it.task}</p>` : ""}${it.fig && !s.check ? `<div class="tp-fig">${fig(it.fig)}</div>` : ""}${text ? `<div class="en-text en-part" lang="en">${text}</div>` : ""}<div class="en-say">${say(s.say)}</div>${ask || write || check || ""}<div class="np-bar">${at ? button("prev", "上一步") : ""}${s.write && !open ? button("model", "看参考写法") : ""}${s.ask && !open ? "" : at < steps.length - 1 ? button("next", "下一步") : button("again", "从头再走一遍")}</div>`
      save(key, steps[at].ask && open && at === steps.length - 1 ? 0 : at) // 最后一题答完，下次从头开始
      if (!jump) return
      box.scrollIntoView({ block: "start" })
      $(".en-step", box).focus({ preventScroll: true })
    }
    onAct(box, (a, b) => {
      if (a === "pick" || a === "model") {
        a === "pick" ? picked.set(at, +b.dataset.j) : shown.add(at)
        show()
        return $(".np-bar button:last-child", box).focus({ preventScroll: true })
      }
      if (a === "again") picked.clear(), shown.clear()
      at = a === "again" ? 0 : at + (a === "next" ? 1 : -1)
      show(true)
    })
    box.addEventListener("input", (e) => {
      const k = e.target.dataset.k
      if (!k) return
      drafts[k] = e.target.value
      save("draft-" + name, drafts)
      if (k === "all") $(".en-notes", box).innerHTML = essayNotes(e.target.value, ...sizes)
    })
    show()
  },

  // 四个阶段的过关清单
  goals(box) {
    const done = new Set(load("goals", []))
    box.innerHTML = stages.map(([n, h, list], i) => `<fieldset class="en-stage"><legend>${i + 1}. ${n}<small>约 ${h} 小时</small></legend>${list.map((t, j) => `<label class="np-pick"><input type="checkbox" value="${i}-${j}"${done.has(`${i}-${j}`) ? " checked" : ""}>${t}</label>`).join("")}</fieldset>`).join("")
    const show = () => all(".en-stage", box).forEach((f) => f.classList.toggle("done", all("input", f).every((i) => i.checked)))
    box.addEventListener("change", (e) => {
      e.target.checked ? done.add(e.target.value) : done.delete(e.target.value)
      save("goals", [...done])
      show()
    })
    show()
  },
}

export function run(box) {
  const [, kind, name] = box.dataset.play.split("-")
  if (!kinds[kind]) return
  box.classList.add("np-en")
  kinds[kind](box, name)
}
