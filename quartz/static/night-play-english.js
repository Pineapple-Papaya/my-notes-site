// 考研英语笔记里能动手的部分：配分、排周数、词汇摸底、卡片、拆句、阅读、完形、新题型、翻译、作文自查、过关清单。
// 笔记里写 {{play:en-cards-poly}} 这样的一行；en- 后面是种类，再后面是用哪一组内容。内容在 night-english-cards.js 和 night-english-tasks.js。
// 进度只存在自己的浏览器里（localStorage 的 en: 开头几项），作文和译文不保存也不上传。
import { decks, pool, probe } from "./night-english-cards.js"
import { cloze, matches, readings, sections, sentences, stages, translations } from "./night-english-tasks.js"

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
        li.insertAdjacentHTML("beforeend", `<p class="en-where">答案在第 ${q.at} 段</p>`)
      })
      $(".np-out", box).innerHTML = `对了 <b>${right}</b> 题，共 ${it.qs.length} 题。`
      $(".np-bar", box).innerHTML = button("again", "重做")
    })
    show()
  },

  // 完形：每个空一个下拉框
  cloze(box) {
    let picks
    const show = () => {
      picks = cloze.q.map(([o]) => shuffle(o))
      box.innerHTML = `<div class="en-text en-cloze" lang="en">${cloze.text.map((t) => `<p>${esc(t).replace(/\{(\d+)\}/g, (m, n) => `<label class="en-gap"><span>${n}</span><select data-n="${n}" aria-label="第 ${n} 空"><option value=""></option>${picks[n - 1].map((o) => `<option>${o}</option>`).join("")}</select></label>`)}</p>`).join("")}</div><p class="np-out" role="status"></p><div class="np-bar">${button("check", "对答案")}</div>`
    }
    onAct(box, (a) => {
      if (a === "again") return show(), box.scrollIntoView({ block: "start" })
      const gaps = all("select", box), left = gaps.filter((g) => !g.value).length
      if (left) return void ($(".np-out", box).textContent = `还有 ${left} 个空没填。`)
      let right = 0
      const notes = gaps.map((g) => {
        const [o, why] = cloze.q[g.dataset.n - 1], ok = g.value === o[0]
        if (ok) right++
        g.disabled = true
        g.parentNode.classList.add(ok ? "yes" : "no")
        return `<li class="${ok ? "yes" : "no"}"><b lang="en">${o[0]}</b> ${ok ? "" : `你选了 <span lang="en">${esc(g.value)}</span>。`}${why}</li>`
      })
      $(".np-out", box).innerHTML = `对了 <b>${right}</b> 个，折合 ${right / 2} 分（满分 10 分）。`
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

  // 作文自查：只看得出数得清的问题
  check(box) {
    const links = /\b(however|therefore|moreover|instead|besides|yet|thus|meanwhile|nevertheless|otherwise|in addition|for example|for instance|as a result|in contrast|by contrast|on the other hand|to begin with|more importantly|above all|after all|in my view|first|second|finally|although|while|whereas|because|since)\b/gi
    const dull = /\b(more and more|a lot of|lots of|very|good|bad|things?|i think|with the development of|as we all know|every coin has two sides)\b/gi
    const small = new Set("the a an and or but of to in on at for from by with as is are was were be been it its this that these those they them their we our us you your he she his her i my me not no do does did have has had can could will would should may might than then so if who which what when where how there here one all more most some any only also into about over up out".split(" "))
    box.innerHTML = `<fieldset><label class="np-pick"><input type="radio" name="en-kind" value="100,90,130" checked>小作文</label><label class="np-pick"><input type="radio" name="en-kind" value="180,160,200">大作文</label></fieldset><textarea rows="10" lang="en" spellcheck="false" aria-label="把作文贴在这里" placeholder="Dear Paul, ..."></textarea><ul class="en-notes" role="status"></ul>`
    const show = () => {
      const [aim, lo, hi] = $("[name=en-kind]:checked", box).value.split(",").map(Number), text = $("textarea", box).value.replace(/[’‘]/g, "'")
      const words = text.match(/[A-Za-z]+(?:['-][A-Za-z]+)*|\d[\d.,]*%?/g) ?? [], n = words.length
      if (!n) return void ($(".en-notes", box).innerHTML = "")
      const lens = text.split(/(?<=[.!?])\s+|\n+/).map((s) => (s.match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g) ?? []).length).filter((x) => x > 3)
      const tally = {}
      for (const w of words.map((w) => w.toLowerCase())) if (w.length > 3 && !small.has(w)) tally[w] = (tally[w] ?? 0) + 1
      const often = Object.entries(tally).filter(([, c]) => c >= 5).sort((a, b) => b[1] - a[1]).map(([w, c]) => `${w} ${c} 次`)
      const uniq = (re) => [...new Set((text.match(re) ?? []).map((s) => s.toLowerCase()))]
      const short = uniq(/\b[a-z]+n't\b|\b(?:i'm|i've|i'd|i'll|it's|that's|there's|let's|we're|they're|you're|we've|can't)\b/gi), flat = uniq(dull), joins = uniq(links)
      const line = (ok, t) => `<li class="${ok ? "yes" : "no"}">${t}</li>`
      $(".en-notes", box).innerHTML = [
        line(n >= lo && n <= hi, `<b>${n} 词</b>，${n < lo ? `还差 ${lo - n} 词` : n > hi ? `多了 ${n - hi} 词，删掉重复的` : aim === 100 ? "小作文约 100 词，够了" : "在 160 到 200 之间"}`),
        lens.length ? line(Math.max(...lens) <= 40, `平均每句 ${Math.round(lens.reduce((a, b) => a + b, 0) / lens.length)} 词，最长 ${Math.max(...lens)} 词${Math.max(...lens) > 40 ? "，太长的那句容易出错" : ""}`) : "",
        line(joins.length >= (aim === 100 ? 2 : 4), `衔接词 ${joins.length} 种${joins.length ? "：" + joins.join("、") : ""}`),
        often.length ? line(false, `重复较多：${often.join("、")}`) : line(true, "没有反复用的实词"),
        flat.length ? line(false, `可以换掉：${flat.join("、")}`) : "",
        short.length ? line(false, `缩写要写全：${short.join("、")}`) : "",
      ].join("")
    }
    box.addEventListener("input", show)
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
