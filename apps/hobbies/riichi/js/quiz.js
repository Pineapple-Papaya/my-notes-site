// 出题：课程、摸底、过关、练习、每天一手都用它。
// 题目是 data/ 里的一段 JSON，这里只管摆出来、收答案、讲结果；加题不用改代码。
import { load } from "./data.js"
import { counts, dangerAll, openScene, riichiOf } from "./rules/scene.js"
import { TIE } from "./rules/safety.js"
import { kindOf, parse, tileOf } from "./rules/tiles.js"
import { bestOf, rowsOf } from "./rules/rows.js"
import { blocksOf, waitShapes } from "./rules/explain.js"
import { dangerBars, groupsHtml, mark, roadsHtml, stack, usefulRow } from "./show.js"
import { calm, Table } from "./table.js"
import { fillThink, thinkHtml } from "./think.js"
import { figure, rich } from "./text.js"
import { nameOf, tileArt } from "./tiles.js"

export { bestOf }
const same = (a, b) => kindOf(a) === kindOf(b)
const THINK = ["push", "read", "call"] // 旁边放思考卡的练习
const STEP = ["听牌", "一向听", "两向听", "三向听", "四向听", "五向听", "六向听"]
export const shuffle = (list, r = Math.random) => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

export class Quiz {
  // onAnswer 每题只叫一次，重来的不算；tools 决定有没有「提示」「看讲解」；brief 只说一两句，不摊开图
  constructor(host, { tools = true, brief = false, onAnswer, onNext, nextLabel = "下一题" } = {}) {
    Object.assign(this, { host, tools, brief, onAnswer, onNext, nextLabel })
    host.innerHTML = `<div class="quiz"><div class="stage"></div><div class="talk"><div class="fuse" hidden><i></i></div><div class="ask"></div><div class="mull"></div><div class="opts"></div><div class="result" aria-live="polite"></div><div class="acts"></div></div></div>`
    const $ = (c) => host.querySelector(c)
    Object.assign(this, { root: $(".quiz"), stage: $(".stage"), askEl: $(".ask"), mull: $(".mull"), opts: $(".opts"), result: $(".result"), acts: $(".acts"), fuse: $(".fuse") })
  }
  destroy() { clearTimeout(this.clock); this.gone = true; this.stop?.() }

  // given：从首页带进来的那张牌，直接当成已经打出
  async show(item, { given, timer = 0, again = false, intro = false } = {}) {
    clearTimeout(this.clock)
    this.stop?.()
    this.stop = null
    const token = (this.token = {})
    this.rules ??= (await load("rules.json")).sets.majsoul
    const form = FORMS[item.form] ?? (await import(`./forms/${item.form}.js`)).default
    if (this.gone || token !== this.token) return
    Object.assign(this, { item, again, done: false, helped: false, s: openScene(item.scene ?? {}), since: performance.now() })
    this.root.dataset.form = item.form
    delete this.opts.dataset.step
    this.root.classList.remove("answered")
    this.stage.innerHTML = this.opts.innerHTML = this.result.innerHTML = this.acts.innerHTML = ""
    this.table = new Table(this.stage)
    if (item.scene) this.table.set(this.s, { intro })
    this.askEl.innerHTML = `${item.new ? await this.terms(item.new) : ""}<p class="question">${rich(item.ask)}</p>${item.more ? `<p class="more">${rich(item.more)}</p>` : ""}`
    this.mull.innerHTML = this.tools && THINK.includes(item.k) && item.scene?.hand ? thinkHtml(innerWidth >= 1000) : ""
    this.help = item.hint ? () => rich(item.hint) : null
    form(this, given)
    if (this.tools && !this.done) this.buttons()
    this.light(timer)
  }
  async terms(names) {
    const all = await load("terms.json")
    return `<div class="news">${names.map((n) => `<div><span class="figure">${figure(all[n].fig, 28)}</span><p><dfn>${n}</dfn>${rich(all[n].text)}</p></div>`).join("")}</div>`
  }
  buttons() {
    this.acts.innerHTML = `${this.help ? `<button type="button" class="btn plain" data-do="hint">提示</button>` : ""}<button type="button" class="btn plain" data-do="show">看讲解</button>`
    this.acts.onclick = (e) => {
      const what = e.target.closest("[data-do]")?.dataset.do
      if (what === "hint") {
        this.helped = true
        this.result.innerHTML = `<div class="tip">${this.help()}</div>`
        e.target.closest("button").remove()
      }
      if (what === "show") this.giveUp?.()
    }
  }
  // 限时：一根慢慢变短的点棒
  light(secs) {
    this.fuse.hidden = !secs || this.done
    if (!secs || this.done) return
    const bar = this.fuse.firstChild
    bar.style.animation = "none"
    void bar.offsetWidth
    bar.style.animation = `burn ${secs}s linear forwards`
    this.clock = setTimeout(() => { if (!this.done) (this.late = true), this.giveUp?.() }, secs * 1000)
  }

  // 一排选项。right 里的都算对
  choose(list, onPick) {
    this.opts.innerHTML = `<div class="options">${list.map((o, i) => `<button type="button" class="btn option" data-i="${i}">${rich(o)}</button>`).join("")}</div>`
    this.opts.onclick = (e) => {
      const b = e.target.closest(".option")
      if (!b || b.disabled) return
      const i = Number(b.dataset.i)
      for (const x of this.opts.querySelectorAll(".option")) (x.disabled = true), x.classList.toggle("picked", x === b)
      onPick(i)
    }
  }
  // 收卷：right 对不对；text 一两句话；html 画出来的结果；tags 错在哪里
  finish({ right, text = "", html = "", tags = [], picks }) {
    if (this.done) return
    this.done = true
    clearTimeout(this.clock)
    this.fuse.hidden = true
    const { item, late } = this, secs = (performance.now() - this.since) / 1000
    this.late = false
    this.root.classList.add("answered")
    // 答完以后，新名词收成一行，想再看就点开
    const news = this.askEl.querySelector(".news")
    if (news) {
      const box = document.createElement("details")
      box.className = "fold news-fold"
      box.innerHTML = `<summary>${item.new.join("、")}</summary>`
      news.replaceWith(box)
      box.append(news)
    }
    fillThink(this.mull.firstChild, this.s, this.rules, innerWidth >= 1000)
    const kind = item.kind ?? "正解", lead = late ? "时间到。" : ""
    this.result.innerHTML = `<div class="say ${right ? "good" : "slip"}">${mark(right)}<div><p>${lead ? `<span class="clause">${lead}</span>` : ""}${rich(text)}</p>${item.flip ? `<p class="flip">${rich(item.flip)}</p>` : ""}</div><span class="kind" title="${kind === "正解" ? "能算清楚的答案" : "靠经验和场面判断，不是唯一答案"}">${kind}</span></div>${this.brief ? "" : html}`
    this.acts.innerHTML = `${this.tools ? `<button type="button" class="btn plain" data-do="again">重来</button>` : ""}${this.onNext ? `<button type="button" class="btn" data-do="next">${this.nextLabel}</button>` : ""}`
    this.acts.onclick = (e) => {
      const what = e.target.closest("[data-do]")?.dataset.do
      if (what === "again") this.show(item, { again: true })
      if (what === "next") this.onNext()
    }
    if (!this.again) this.onAnswer?.({ item, right: right && !this.helped, picks, tags, secs })
    const next = this.acts.querySelector("[data-do=next]")
    setTimeout(() => {
      if (this.gone || !this.result.isConnected) return
      if (document.activeElement === document.body || this.root.contains(document.activeElement)) next?.focus({ preventScroll: true })
      const box = this.result.getBoundingClientRect()
      if (box.bottom > innerHeight - 70 || box.top < 0) this.result.scrollIntoView({ block: box.height > innerHeight * 0.7 ? "start" : "end", behavior: calm() ? "auto" : "smooth" })
    }, 60)
  }

  // 每种选择可以写不同的讲解：say 是文字，或者 { text, groups, fig }
  sayFor(key) {
    const x = this.item.say?.[key] ?? this.item.say?.["*"]
    const one = typeof x === "string" ? { text: x } : (x ?? {})
    return { text: one.text ?? this.item.sum ?? "", html: `${one.fig ? `<div class="picture">${figure(one.fig)}</div>` : ""}${one.groups ? `<div class="picture">${figure(one.groups)}</div>` : ""}${one.scores ? `<table class="chart scores"><thead><tr><th></th><th>你</th><th>他</th></tr></thead><tbody>${one.scores.map(([pay, me, foe], i) => `<tr><th scope="row">${pay}</th><td class="${i ? "ochre" : "green"}">${me}</td><td>${foe}</td></tr>`).join("")}</tbody></table>` : ""}`, ...one }
  }
}

// ---------- 打一张 ----------
export const readRows = (q) => rowsOf(q.s, q.rules)
function whyWrong(q, row, best) {
  const { c, n } = counts(q.s), block = blocksOf(c, n).find((b) => b.tiles.some((t) => kindOf(t) === row.discard))
  if (row.dead) return "忘了役"
  if (row.shanten > best.shanten) return "拆了好形"
  return block?.kind === "lone" || block?.kind === "pair" ? "多留了搭子" : block?.label === "两面" || block?.kind === "set" ? "拆了好形" : "看漏有效牌"
}
const minus = (a, b) => a.filter((x) => !b.some((y) => y.kind === x.kind))
// best：该打的；extra：另外要摆出来比的，例如「最快的那张」
export function compareHtml(rows, best, picked, extra = []) {
  const main = [best[0], ...(picked && !best.includes(picked) ? [picked] : [])]
  for (const r of [...extra, ...rows]) if (main.length < 3 && !main.includes(r) && !best.includes(r) && r.shanten === rows[0].shanten) main.push(r)
  const view = (r) => usefulRow({ ...r, tile: tileOf(r.discard), tone: best.includes(r) ? "best" : r === picked ? "mine" : "", tag: r === picked ? "你打的" : extra.includes(r) ? "最快" : "", lost: r === picked && !best.includes(r) && r.shanten === best[0].shanten ? minus(best[0].kinds, r.kinds) : [] })
  const others = rows.filter((r) => !main.includes(r)), ties = best.slice(1).filter((r) => !main.includes(r))
  return `<div class="uses">${main.map(view).join("")}</div>${ties.length ? `<p class="also">${ties.map((r) => `打${nameOf(tileOf(r.discard))}`).join("、")}也是 ${best[0].total} 张。</p>` : ""}
    ${others.length ? `<details class="fold"><summary>其他打法</summary><div class="uses scroll">${others.map(view).join("")}</div></details>` : ""}`
}
const after = (tiles, i) => tiles.filter((_, j) => j !== i).sort((a, b) => kindOf(a) - kindOf(b) || (a[0] === "0" ? 1 : 0) - (b[0] === "0" ? 1 : 0))

function discard(q, given) {
  const { item, s, table } = q, computed = item.right === undefined, goal = item.goal ?? "total"
  const rows = item.rows === false ? null : readRows(q), best = rows && bestOf(rows, goal)
  const rightOnes = computed ? best.map((r) => tileOf(r.discard)) : [].concat(item.right).flatMap((t) => (t.length > 2 ? parse(t) : t))
  const end = (t, info) => {
    const tiles = table.tiles, i = info?.i ?? tiles.findIndex((x) => x === t), right = t ? rightOnes.some((x) => same(x, t)) : false
    if (t) {
      const river = s.river && s.river.map((r, k) => (k ? r : [...r, `${t}${info?.drawn ? "_" : ""}*`]))
      table.set({ ...s, hand: after(tiles, i), drawn: null, ...(river ? { river } : {}) }, { from: info?.from })
    }
    // 讲解里的 {1z.total} 由内核填上，不在题目里手写数字
    const fill = (x) => x.replace(/\{(\d[mpsz])\.(total|good)\}/g, (_, k, key) => rows?.find((r) => tileOf(r.discard) === k)?.[key] ?? "")
    const own = t && q.sayFor(tileOf(kindOf(t))), row = t && rows?.find((r) => r.discard === kindOf(t))
    let { text, html } = own || q.sayFor("*")
    text = fill(text)
    if (own?.pack) table.group(own.pack.map((g) => ({ ...g, tiles: g.t ? parse(g.t) : [] })))
    if (rows && item.compare !== false) {
      if (!text || (!own?.text && !item.sum)) text = wordsFor({ row, best, right, goal })
      const mine = computed ? best : rows.filter((r) => rightOnes.some((x) => kindOf(x) === r.discard))
      const table = compareHtml(rows, mine.length ? mine : best, row, computed ? [] : best.filter((r) => !mine.includes(r)))
      // 今天这一手：先看几条路各走到哪里，进张收在下面
      if (item.roads) {
        const own = item.roads.find((x) => t && same(x.t, t)), show = [item.roads.find((x) => x.t === rightOnes[0]), ...(own && !rightOnes.includes(own.t) ? [own] : []), ...[item.other, ...item.roads.map((x) => x.t)].map((k) => item.roads.find((x) => x.t === k))].filter((x, i, a) => x && a.indexOf(x) === i).slice(0, 3)
        html += `${roadsHtml(show, { picked: own?.t, right: rightOnes })}<p class="also">每种打法模拟 ${item.times} 次，只算自己摸，没算鸣牌和点炮。</p><details class="fold"><summary>进张各有多少</summary>${table}</details>`
      } else html += table
    }
    q.finish({ right, text, html, picks: t, tags: right || !t ? [] : [item.tag ?? (rows ? whyWrong(q, row, best[0]) : "忘了役")] })
  }
  q.giveUp = () => end(null)
  if (!q.help && rows) q.help = () => {
    const { c, n } = counts(s)
    table.group(blocksOf(c, n))
    setTimeout(() => { if (!q.done) table.set(s).open("discard") }, 3200)
    return rich("先把手牌分成几块看看。")
  }
  table.onDiscard = end
  table.open("discard")
  if (given) {
    const i = table.tiles.findIndex((t) => t === given)
    if (i >= 0) table.mode = null, end(given, { i })
  }
}
export function wordsFor({ row, best, right, goal }) {
  const b = best[0], t = (r) => `<${tileOf(r.discard)}>`, unit = goal === "good" ? "good" : "total", what = goal === "good" ? "通向好形的进张" : b.shanten === 0 ? "能和的牌" : "进张"
  if (!row) return `打${t(b)}，${STEP[b.shanten]}，${what} ${b[unit]} 张。`
  if (row.dead) return `打${t(row)}看着听牌了，可是没有役，和不了。`
  if (right) return `打${t(row)}以后${STEP[row.shanten]}，${what} ${row[unit]} 张，这里没有更多的了。`
  if (row.shanten > b.shanten) return `打${t(row)}会退回${STEP[row.shanten]}。打${t(b)}还是${STEP[b.shanten]}，${what} ${b[unit]} 张。`
  return `打${t(row)}，${what} ${row[unit] ?? 0} 张；打${t(b)}有 ${b[unit]} 张，差 ${b[unit] - (row[unit] ?? 0)} 张。`
}

// 两问：先选最快的，再选听得最好的
function both(q) {
  const { s, table, item } = q, rows = readRows(q), fast = bestOf(rows, "total"), good = bestOf(rows, "good"), picks = []
  const ask = (text) => (q.askEl.querySelector(".question").innerHTML = rich(text))
  const names = (list) => list.map((r) => `<${tileOf(r.discard)}>`).join("或")
  const end = () => {
    const ok = [fast, good].map((list, i) => picks[i] && list.some((r) => r.discard === kindOf(picks[i])))
    const text = item.sum ?? `打${names(fast)}进张最多，${fast[0].total} 张；打${names(good)}听得最好，${good[0].good} 张通向好形。`
    q.finish({ right: ok[0] && ok[1], text, picks, tags: ok[0] && ok[1] ? [] : [ok[0] ? "拆了好形" : "看漏有效牌"], html: compareHtml(rows, [fast[0]], good[0]).replace(`<span class="tag">你打的</span>`, `<span class="tag">听得最好</span>`) })
  }
  q.giveUp = end
  const step = () => {
    if (picks.length === 2) return end()
    ask(picks.length ? "再选：打哪张，听牌以后最好和？" : "先选：打哪张，听牌最快？")
    table.set(s).open("discard")
    if (picks.length) q.result.innerHTML = `<p class="tip">最快：打${rich(`<${picks[0]}>`)}</p>`
  }
  table.onDiscard = (t) => (picks.push(t), setTimeout(step, calm() ? 0 : 160))
  step()
}

// ---------- 选一个，再选理由 ----------
function choice(q) {
  const { item } = q, right = [].concat(item.right), ways = item.why, table = q.table
  // 选项顺序固定的（攻、守、绕）不打乱；理由每次打乱，免得只记位置
  const whys = ways && shuffle(ways.options.map((text, i) => ({ text, i })))
  const end = (i, j) => {
    const ok = i !== undefined && right.includes(i), okWhy = !ways || (j !== undefined && [].concat(ways.right).includes(j))
    const { text, html, pack } = q.sayFor(i ?? "*")
    if (pack) table.group(pack.map((g) => ({ ...g, tiles: g.t ? parse(g.t) : [] })))
    q.opts.querySelectorAll(".option").forEach((b) => { const k = Number(b.dataset.i), good = q.opts.dataset.step === "why" ? [].concat(ways.right).includes(whys[k].i) : right.includes(k); b.classList.toggle("good", good) })
    q.finish({ right: ok && okWhy, text: ok || i === undefined ? text : `${text}`, html: html + (item.show ? showMore(q) : ""), picks: [i, j], tags: ok && okWhy ? [] : [item.tag ?? (ok ? "理由没抓准" : "选错了方向")] })
  }
  q.giveUp = () => end()
  q.choose(item.options, (i) => {
    if (!ways) return end(i)
    setTimeout(() => {
      if (q.done) return
      q.askEl.innerHTML = `<p class="picked-line">你选了：${rich(item.options[i])}</p><p class="question">${rich(ways.ask ?? "最关键的理由是？")}</p>`
      q.opts.dataset.step = "why"
      q.choose(whys.map((w) => w.text), (j) => end(i, whys[j].i))
      q.opts.querySelector(".option").focus({ preventScroll: true })
    }, calm() ? 0 : 180)
  })
}
// 选择题后面附带的算出来的图
function showMore(q) {
  const { item, s } = q
  if (item.show === "danger") {
    const rows = dangerRows(q, [...new Set([...(s.hand ?? []), ...(s.drawn ? [s.drawn] : [])].map((t) => tileOf(kindOf(t))))])
    return dangerBars(rows.sort((a, b) => a.rate - b.rate).slice(0, 14))
  }
  if (item.show === "waits") return waitList(q)
  if (item.show === "uses") { const rows = readRows(q); return compareHtml(rows, bestOf(rows, "total"), null) }
  return ""
}
function waitList(q) {
  const { c, n, seen } = counts(q.s)
  return `<ul class="wait-list">${waitShapes(c, n).map((w) => `<li>${stack(w.kind, Math.max(0, 4 - seen[w.kind]))}<span class="to">→</span>${groupsHtml(w.groups, w.kind)}</li>`).join("")}</ul>`
}

// ---------- 认听牌 ----------
function waitsForm(q) {
  const { item, s, table } = q, { c, n } = counts(s), answer = waitShapes(c, n).map((w) => w.kind)
  const suits = item.palette ?? [...new Set(answer.map((k) => Math.floor(k / 9)))].map((i) => "mpsz"[i]).join("")
  const kinds = [...suits].flatMap((x) => Array.from({ length: x === "z" ? 7 : 9 }, (_, i) => `${i + 1}${x}`)), picked = new Set()
  table.open(null)
  q.opts.innerHTML = `<div class="palette" role="group" aria-label="选出能和的牌">${kinds.map((t, i) => `<button type="button" class="tile" data-t="${t}" aria-pressed="false" aria-label="${nameOf(t)}">${tileArt(t, "flat", i)}</button>`).join("")}</div><button type="button" class="btn sure" disabled>就这些</button>`
  const sure = q.opts.querySelector(".sure")
  const end = () => {
    const right = picked.size === answer.length && answer.every((k) => picked.has(tileOf(k)))
    const miss = answer.filter((k) => !picked.has(tileOf(k))), extra = [...picked].filter((t) => !answer.includes(kindOf(t)))
    for (const b of q.opts.querySelectorAll(".tile")) {
      const k = kindOf(b.dataset.t)
      b.disabled = true
      b.classList.toggle("good", answer.includes(k))
      b.classList.toggle("warn", picked.has(b.dataset.t) && !answer.includes(k))
      b.classList.toggle("dim", !answer.includes(k) && !picked.has(b.dataset.t))
    }
    sure.remove()
    const total = counts(s).seen, left = answer.reduce((a, k) => a + Math.max(0, 4 - total[k]), 0), names = (list) => list.map((k) => (typeof k === "number" ? `<${tileOf(k)}>` : `<${k}>`)).join("")
    const text = right ? `全找到了：${names(answer)}，一共 ${left} 张。` : miss.length ? `还漏了${names(miss)}。${extra.length ? `${names(extra)}和不了。` : ""}` : `${names(extra)}和不了，能和的是${names(answer)}。`
    q.finish({ right, text: item.sum && right ? item.sum : text, html: waitList(q), picks: [...picked], tags: right ? [] : ["看漏有效牌"] })
  }
  q.giveUp = end
  q.opts.onclick = (e) => {
    const b = e.target.closest(".tile")
    if (b && !b.disabled) {
      const on = !picked.has(b.dataset.t)
      on ? picked.add(b.dataset.t) : picked.delete(b.dataset.t)
      b.classList.toggle("up", on)
      b.setAttribute("aria-pressed", String(on))
      sure.disabled = !picked.size
    } else if (e.target.closest(".sure") && picked.size) end()
  }
}

// ---------- 从手里点出几张 ----------
export function dangerRows(q, tiles) {
  const who = q.item.who ? [].concat(q.item.who) : riichiOf(q.s), all = dangerAll(q.s, who.length ? who : [2])
  return tiles.map((t) => { const r = all[kindOf(t)]; return { tile: t, rate: r.rate, group: r.each.map((x) => x.group).filter((g, i, a) => a.indexOf(g) === i).join("、"), each: r.each } })
}
function pick(q) {
  const { item, s, table } = q, all = [...s.hand, ...(s.drawn ? [s.drawn] : [])]
  const safe = item.right ? parse(item.right).map(kindOf) : dangerRows(q, all).filter((r) => r.each.every((x) => x.group === "现物")).map((r) => kindOf(r.tile))
  table.open("pick")
  q.opts.innerHTML = `<button type="button" class="btn sure">就这些</button>`
  let chosen = []
  table.onPick = (list, idx) => (chosen = idx.slice())
  const end = () => {
    const kinds = new Set(chosen.map((i) => kindOf(all[i]))), want = new Set(safe.filter((k) => all.some((t) => kindOf(t) === k)))
    const miss = [...want].filter((k) => !kinds.has(k)), extra = [...kinds].filter((k) => !want.has(k)), right = !miss.length && !extra.length
    table.mode = null
    table.refresh()
    table.mark(Object.fromEntries(all.map((t, i) => [i, want.has(kindOf(t)) ? "good" : kinds.has(kindOf(t)) ? "warn" : "dim"])))
    q.opts.innerHTML = ""
    const n = (list) => list.map((k) => `<${tileOf(k)}>`).join("")
    const text = right ? item.sum ?? (want.size ? `${n([...want])}都是现物，一张没漏。` : "手里一张现物都没有，你看准了。") : `${miss.length ? `漏了${n(miss)}，他自己打过。` : ""}${extra.length ? `${n(extra)}不是现物，他没打过。` : ""}`
    q.finish({ right, text, picks: chosen.map((i) => all[i]), html: item.show ? showMore(q) : "", tags: right ? [] : [miss.length ? "漏看现物" : "把筋当成绝对安全"] })
  }
  q.giveUp = end
  q.opts.onclick = (e) => { if (e.target.closest(".sure")) end() }
}

// ---------- 从安全到危险排好 ----------
// 两张牌差在哪：先看是哪一档，同一档再看数字的位置
const apart = (a, b) => {
  if (a.group !== b.group) return `一个是${a.group}，一个是${b.group}`
  if (a.group === "字牌") return "都是字牌，场上见得越多的越安全"
  const n = (x) => { const d = Number(x.tile[0]) || 5; return d > 3 && d < 7 ? 0 : d === 1 || d === 9 ? 2 : 1 }
  return `都是${a.group}，${n(b) === 2 ? "可是靠边的 1、9 用得上的地方少" : n(a) === 0 ? "可是中间的 4、5、6 两边都接得上" : "可是 2、8 比 3、7 更靠边"}`
}
function order(q) {
  const { item, s, table } = q, all = [...s.hand], rows = dangerRows(q, all)
  table.open("order", { hint: "，按先后编号" })
  q.opts.innerHTML = `<button type="button" class="btn sure" disabled>就这个顺序</button>`
  const sure = q.opts.firstChild
  let idx = []
  table.onPick = (_, list) => (idx = list.slice(), (sure.disabled = idx.length < all.length))
  const end = () => {
    const mine = idx.map((i) => rows[i]), full = idx.length === all.length
    let bad = null
    mine.forEach((a, i) => mine.slice(i + 1).forEach((b) => { if (a.rate - b.rate >= TIE && (!bad || a.rate - b.rate > bad[0].rate - bad[1].rate)) bad = [a, b] }))
    const right = full && !bad
    table.mode = null
    table.refresh()
    q.opts.innerHTML = ""
    const sorted = [...rows].sort((a, b) => a.rate - b.rate)
    const after = () => q.finish({
      right: right && (reason === null || reason), picks: idx.map((i) => all[i]), tags: right ? (reason === false ? ["理由没抓准"] : []) : [bad && bad[0].group === "筋" ? "把筋当成绝对安全" : "危险排错了"],
      text: right ? (reason === false ? `顺序对了。更硬的依据是：${item.why.options[item.why.right]}` : item.sum ?? "从安全到危险，一张都没排错。差不到 1 个百分点的，谁先谁后都算对。") : bad ? `<${bad[0].tile}>比<${bad[1].tile}>危险：${apart(bad[0], bad[1])}。` : "从最安全的开始，一张一张排。",
      html: dangerBars(sorted, { picked: idx.map((i) => all[i]) }),
    })
    let reason = null
    if (!item.why || !right) return after()
    q.askEl.innerHTML = `<p class="question">${rich(item.why.ask ?? "哪一条依据最硬？")}</p>`
    const whys = shuffle(item.why.options.map((text, i) => ({ text, i })))
    q.opts.dataset.step = "why"
    q.choose(whys.map((w) => w.text), (j) => {
      reason = whys[j].i === item.why.right
      q.opts.querySelectorAll(".option").forEach((b) => b.classList.toggle("good", whys[b.dataset.i].i === item.why.right))
      after()
    })
  }
  q.giveUp = () => ((idx = []), end())
  q.opts.onclick = (e) => { if (e.target.closest(".sure") && idx.length === all.length) end() }
}

const FORMS = { discard, both, choice, waits: waitsForm, pick, order }
