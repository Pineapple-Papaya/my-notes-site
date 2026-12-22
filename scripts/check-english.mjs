// 考研英语练习的自查：改了卡片、文章或题目之后跑一遍 node scripts/check-english.mjs
import fs from "node:fs"
import { decks, probe } from "../quartz/static/night-english-cards.js"
import { cloze, matches, readings, sections, sentences, stages, translations } from "../quartz/static/night-english-tasks.js"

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
    must(q.o.length === 4 && q.why.length === 4 && q.at <= r.text.length, `${n} 第 ${i + 1} 题缺选项或解释`)
    // 解释里引的英文，必须真的在文章或题目里（省略号隔开的分段查）
    const all = text + " " + flat(q.q + " " + q.o.join(" "))
    for (const w of q.why) for (const bit of w.split(/\.\.\.|[^\x00-\x7f]+/)) if (count(bit) > 2) must(all.includes(flat(bit)), `${n} 第 ${i + 1} 题引文不在原文里：${bit.trim()}`)
  })
}
const marks = (list) => list.flatMap((t) => [...t.matchAll(/\{(\d+)\}/g)].map((m) => +m[1])).join()
must(marks(cloze.text) === cloze.q.map((_, i) => i + 1).join() && cloze.q.length === 20, "完形的空和题对不上")
for (const [i, [o]] of cloze.q.entries()) must(new Set(o).size === 4, `完形第 ${i + 1} 空选项不对`)
console.log(`完形：${count(cloze.text.join(" ").replace(/[{}]/g, ""))} 词`)
for (const [n, m] of Object.entries(matches)) {
  const L = Object.keys(m.options), ans = Object.values(m.gaps).map((g) => g[0])
  must(marks(m.text ?? m.flow) === "41,42,43,44,45" && L.length === 7 && new Set(ans).size === 5 && ans.every((a) => L.includes(a)), `新题型 ${n} 对不上`)
  if (m.flow) must([...ans, ...m.flow.filter((f) => f[0] === "[").map((f) => f[1])].sort().join("") === "ABCDEFG", "排序没有用全七段")
  console.log(`新题型 ${n}：答案 ${ans.join("")}`)
}
for (const t of translations) must(t.cut.join(" ") === t.en && t.pts.length === 4, `翻译切分和原句不一致：${t.en.slice(0, 30)}`)
must(sections.reduce((n, s) => n + s[1], 0) === 100 && sections.reduce((n, s) => n + s[4], 0) === 80, "分项加起来不是 100 和 80")
console.log(`2021 年平均合计 ${sections.reduce((n, s) => n + s[3], 0).toFixed(2)}，总时数 ${stages.reduce((n, s) => n + s[1], 0)}`)
// 范文字数
const dir = new URL("./starters/kaoyan/english/", import.meta.url)
for (const [f, lo, hi] of [["小作文.md", 90, 130], ["大作文.md", 160, 200]])
  for (const [, t] of fs.readFileSync(new URL(encodeURIComponent(f), dir), "utf8").matchAll(/```text\n([\s\S]*?)```/g)) {
    console.log(`${f} 范文 ${count(t)} 词`)
    must(count(t) >= lo && count(t) <= hi, `${f} 范文 ${count(t)} 词，超出 ${lo}–${hi}`)
  }
console.log(bad.length ? "✗ " + bad.join("\n✗ ") : "✓ 都对得上")
process.exitCode = bad.length ? 1 : 0
