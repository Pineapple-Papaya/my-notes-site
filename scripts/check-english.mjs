// 考研英语练习的自查：改了卡片、文章或题目之后跑一遍 node scripts/check-english.mjs
import fs from "node:fs"
import { decks, probe } from "../quartz/static/night-english-cards.js"
import { clozes as mainClozes, matches, readings as mainReadings, sections, sentences, stages, translations } from "../quartz/static/night-english-tasks.js"
import { walks as mainWalks } from "../quartz/static/night-english-walks.js"
import { kindLines, sorts, typeReadings, typeWalks } from "../quartz/static/night-english-types.js"
import { essays } from "../quartz/static/night-english-essays.js"
import * as lists from "../quartz/static/night-english-lists.js"
import * as high from "../quartz/static/night-english-words.js"
import * as rest from "../quartz/static/night-english-words-rest.js"

const typed = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => ["t" + k, v]))
const walks = { ...mainWalks, ...typed(typeWalks) }, readings = { ...mainReadings, ...typed(typeReadings) }, clozes = { ...mainClozes, kinds: kindLines }
const bad = []
const must = (ok, msg) => ok || bad.push(msg)
const count = (s) => (s.match(/[A-Za-z]+(?:['-][A-Za-z]+)*|\d[\d.,]*%?/g) ?? []).length
const flat = (s) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim()

must(probe.length === 60 && new Set(probe.map((w) => w[0])).size === 60, "摸底要正好 60 个不同的词")
must(new Set(probe.map((w) => w[2])).size === 60, "摸底里有两个词意思写得一样")
for (const [w, k, , near] of probe) must(probe.filter((x) => x[1] === k && x[0] !== w && !(near && x[3] === near)).length >= 3, `${w} 凑不够 3 个干扰项`)
for (const [n, d] of Object.entries(decks)) {
  must(new Set(d.map((c) => c[0])).size === d.length, `${n} 有重复的卡片`)
  for (const c of d) must(c.length === 3 && c.every(Boolean) && ((c[0] + c[1]).match(/\*\*/g)?.length ?? 0) % 2 === 0 && (c[0] + c[1]).includes("**"), `${n}：${c[0]}`)
}
for (const s of sentences) {
  const r = s.p.map((x) => x[1]).join("")
  must(/s/.test(r) && /v/.test(r) && /^[svomc]+$/.test(r), `成分不全：${s.p[0][0]}`)
  must(/[.?]$/.test(s.p.at(-1)[0]) && s.zh && s.tip, `句子不完整：${s.p[0][0]}`)
}
for (const [n, r] of Object.entries(readings)) {
  const text = flat(r.text.join(" "))
  console.log(`阅读 ${n}：${count(r.text.join(" "))} 词，答案 ${r.qs.map((q) => "ABCD"[q.a]).join("")}`)
  r.qs.forEach((q, i) => {
    must(q.o.length === 4 && q.why.length === 4 && q.at <= r.text.length && q.a < 4 && new Set(q.o).size === 4, `${n} 第 ${i + 1} 题缺选项或解释`)
    // 解释里引的英文，必须真的在文章或题目里（省略号隔开的分段查）
    const all = text + " " + flat(q.q + " " + q.o.join(" "))
    for (const w of q.why) for (const bit of w.split(/\.\.\.|[^\x00-\x7f]+/)) if (count(bit) > 2) must(all.includes(flat(bit)), `${n} 第 ${i + 1} 题引文不在原文里：${bit.trim()}`)
  })
}
const marks = (list) => list.flatMap((t) => [...t.matchAll(/\{(\d+)\}/g)].map((m) => +m[1])).join()
for (const [k, c] of Object.entries(clozes)) {
  must(marks(c.text) === c.q.map((_, i) => i + 1).join() && c.q.length === (c.lines ? 14 : 20), `选词 ${k} 的空和题对不上`)
  for (const [i, [o, why]] of c.q.entries()) must(new Set(o).size === 4 && why, `选词 ${k} 第 ${i + 1} 空选项不对`)
  console.log(`选词 ${k}：${count(c.text.join(" ").replace(/\{\d+\}/g, "x"))} 词`)
}
// 带做：划线的原文要真的在那一段里，答案序号和解释齐全，参考写法合起来字数合适
for (const [k, w] of Object.entries(walks)) {
  const filled = [], spread = [0, 0, 0, 0]
  for (const [i, st] of w.steps.entries()) {
    const at = `带做 ${k} 第 ${i + 1} 步`, seen = st.x ?? (st.p ?? []).map((n) => w.text[n - 1]).join("\n")
    must(st.t && (st.say || st.check), `${at} 没有讲解`)
    for (const h of st.hi ?? []) must(seen.includes(h), `${at} 划线不在原文里：${h}`)
    if (st.ask) {
      must(st.ask.o.length === st.ask.why.length && st.ask.a < st.ask.o.length && new Set(st.ask.o).size === st.ask.o.length, `${at} 选项和解释不齐`)
      spread[st.ask.a]++
    }
    if (st.n) must(seen.includes(`{${st.n}}`), `${at} 那一段没有第 ${st.n} 空`), filled.push(st.n)
  }
  if (w.text && marks(w.text)) must(filled.sort((a, b) => a - b).join() === marks(w.text), `带做 ${k} 有空没讲到`)
  const essay = w.steps.filter((s) => s.write).map((s) => s.write.model).join("\n\n"), n = count(essay)
  if (essay) must(w.kind === "small" ? n >= 90 && n <= 130 : n >= 160 && n <= 200, `带做 ${k} 参考写法 ${n} 词`)
  console.log(`带做 ${k}：${w.steps.length} 步，答案分布 ${spread.join("/")}${essay ? `，参考 ${n} 词` : ""}${w.text ? `，原文 ${count(w.text.join(" "))} 词` : ""}`)
}
for (const [n, m] of Object.entries(matches)) {
  const L = Object.keys(m.options), ans = Object.values(m.gaps).map((g) => g[0])
  must(marks(m.text ?? m.flow) === "41,42,43,44,45" && L.length === 7 && new Set(ans).size === 5 && ans.every((a) => L.includes(a)), `新题型 ${n} 对不上`)
  if (m.flow) must([...ans, ...m.flow.filter((f) => f[0] === "[").map((f) => f[1])].sort().join("") === "ABCDEFG", "排序没有用全七段")
  console.log(`新题型 ${n}：答案 ${ans.join("")}`)
}
for (const t of translations) must(t.cut.join(" ") === t.en && t.pts.length === 4, `翻译切分和原句不一致：${t.en.slice(0, 30)}`)
must(sections.reduce((n, s) => n + s[1], 0) === 100 && sections.reduce((n, s) => n + s[4], 0) === 80, "分项加起来不是 100 和 80")
console.log(`2021 年平均合计 ${sections.reduce((n, s) => n + s[3], 0).toFixed(2)}，总时数 ${stages.reduce((n, s) => n + s[1], 0)}`)
// 单词本：行的格式、有没有重复，五张词表合起来正好是大纲的 5532 个
const rowsOf = (t) => t.split("\n").filter((l) => l[0] !== "#").map((l) => l.split("|"))
const whole = [high.hot, high.warm, rest.more, rest.base, rest.rest].flatMap(rowsOf)
must(whole.length === 5532 && new Set(whole.map((r) => r[0])).size === 5532, `大纲词 ${whole.length} 个，或有重复`)
for (const r of whole) must(r.length === 3 && r[0] && r[2], `词表这一行不完整：${r.join("|")}`)
for (const [k, n] of [["poly", 5], ["phrase", 2], ["same", 3], ["link", 2], ["frame", 2], ["idea", 2], ["swap", 3], ["saying", 2]]) {
  const rows = rowsOf(lists[k])
  must(rows.every((r) => r.length === n && r.every(Boolean)), `${k} 有不完整的行：${rows.find((r) => r.length !== n || !r.every(Boolean))}`)
  must(new Set(rows.map((r) => r[0])).size === rows.length, `${k} 有重复`)
  console.log(`${k}：${rows.length} 条`)
}
for (const [w, , , eg] of rowsOf(lists.poly)) must(w.includes(" ") || flat(eg).split(" ").some((x) => x.startsWith(w.slice(0, Math.max(2, w.length - 2)).toLowerCase())) || /^(sit|bear|hold|sink|wind|lie|fall|man|means|be)$/.test(w), `熟词僻义 ${w} 的例子里没有这个词：${eg}`)
for (const [k, s] of Object.entries(sorts)) {
  must(s.q.every((x) => x.length === 3 && x[1] < s.t.length && x[2]) && new Set(s.q.map((x) => x[1])).size === s.t.length, `认题型 ${k} 不完整`)
  console.log(`认题型 ${k}：${s.q.length} 个`)
}
// 背诵范文：字数在要求里，每句有中文，图表题的数字都在题目里出现过
for (const [k, list] of Object.entries(essays)) for (const e of list) {
  const rows = e.p.flat(), text = rows.map((r) => r[0]).join(" "), n = count(text.replace(/\*\*/g, ""))
  must(k === "letter" ? n >= 90 && n <= 130 : n >= 160 && n <= 200, `范文「${e.t}」${n} 词`)
  must(rows.every((r) => r.length === 2 && r[0] && /[\u4e00-\u9fff]/.test(r[1]) && (r[0].match(/\*\*/g) ?? []).length % 2 === 0), `范文「${e.t}」有句子缺中文或粗体没配对`)
  must([...text.matchAll(/\*\*(.+?)\*\*/g)].length >= 5 && ![...text.matchAll(/\*\*(.+?)\*\*/g)].some((m) => /["<>&]/.test(m[1])), `范文「${e.t}」整块的说法太少，或里面有引号`)
  if (k === "chart") for (const [x] of text.matchAll(/\d+%/g)) must(e.ask.includes(x), `范文「${e.t}」的 ${x} 不在题目里`)
}
// 页面上写的个数要和词表一样
const note = (f) => fs.readFileSync(new URL("./starters/kaoyan/english/" + encodeURIComponent(f) + ".md", import.meta.url), "utf8")
for (const [f, n] of [["高频词", rowsOf(high.hot).length + rowsOf(high.warm).length], ["真题里的其余词", rowsOf(rest.more).length], ["大纲剩下的词", rowsOf(rest.base).length + rowsOf(rest.rest).length], ["熟词僻义", rowsOf(lists.poly).length], ["高频词组", rowsOf(lists.phrase).length], ["同义替换", rowsOf(lists.same).length], ["逻辑词", rowsOf(lists.link).length], ["高分句式", rowsOf(lists.frame).length], ["话题素材", rowsOf(lists.idea).length], ["话题素材", rowsOf(lists.saying).length], ["写作换词", rowsOf(lists.swap).length], ["图表范文", essays.chart.length], ["图画范文", essays.drawing.length], ["书信范文", essays.letter.length]]) must(note(f).includes(` ${n} `), `「${f}」页上的个数不是 ${n}`)
// 范文字数
const dir = new URL("./starters/kaoyan/english/", import.meta.url)
for (const [f, lo, hi] of [["小作文.md", 90, 130], ["大作文.md", 160, 200]])
  for (const [, t] of fs.readFileSync(new URL(encodeURIComponent(f), dir), "utf8").matchAll(/```text\n([\s\S]*?)```/g)) {
    console.log(`${f} 范文 ${count(t)} 词`)
    must(count(t) >= lo && count(t) <= hi, `${f} 范文 ${count(t)} 词，超出 ${lo}–${hi}`)
  }
console.log(bad.length ? "✗ " + bad.join("\n✗ ") : "✓ 都对得上")
process.exitCode = bad.length ? 1 : 0
