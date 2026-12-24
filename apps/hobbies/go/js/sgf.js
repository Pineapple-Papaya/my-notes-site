// 读写 SGF 棋谱。只读主线，收 9、13、19 路。
import { BLACK, WHITE, pass, play } from "./rules.js"
import { SIZES, TIER, start } from "./record.js"

const AT = "abcdefghijklmnopqrs", point = (i, n) => (i < 0 ? "" : AT[i % n] + AT[Math.floor(i / n)])
const spot = (v, n) => {
  if (v === "" || v === "tt") return -1
  const x = AT.indexOf(v[0]), y = AT.indexOf(v[1])
  return v.length === 2 && x >= 0 && x < n && y >= 0 && y < n ? y * n + x : null
}
const safe = (t) => String(t).replace(/[\\\]]/g, "\\$&")

export function toSgf(rec) {
  const { size = 9 } = rec, names = rec.names ?? [BLACK, WHITE].map((c) => (c === rec.me ? "我" : TIER[rec.bot] ? `电脑（${TIER[rec.bot]}）` : "对手"))
  const head = [["GM", 1], ["FF", 4], ["CA", "UTF-8"], ["AP", "从零学围棋"], ["SZ", size], ["RU", rec.moku ? "Japanese" : "Chinese"], ["KM", rec.komi], ["PB", names[0]], ["PW", names[1]], ["DT", rec.day ?? ""]]
  if (rec.handicap) head.push(["HA", rec.handicap])
  // 中国规则按目写结果：1 子是 2 目
  if (rec.resign) head.push(["RE", `${rec.resign === BLACK ? "W" : "B"}+${{ time: "T", win: "" }[rec.how] ?? "R"}`])
  else if (rec.lead !== undefined) head.push(["RE", rec.lead === 0 ? "0" : `${rec.lead > 0 ? "B" : "W"}+${Math.abs(rec.lead) * 2}`])
  const add = ["AB", "AW"].map((k, n) => (rec.add?.[n]?.length ? k + rec.add[n].map((i) => `[${point(i, size)}]`).join("") : "")).join("")
  let turn = rec.first === WHITE ? "W" : "B"
  const moves = rec.moves.map((m) => { const s = `;${turn}[${point(m, size)}]`; turn = turn === "B" ? "W" : "B"; return s }).join("")
  return `(;${head.filter(([, v]) => v !== "").map(([k, v]) => `${k}[${safe(v)}]`).join("")}${add}${rec.first === WHITE ? "PL[W]" : ""}\n${moves.replace(/((?:;[BW]\[..?\]|;[BW]\[\]){10})/g, "$1\n")})\n`
}

// 把文字拆成一个个节点，每个节点是 { 属性: [值, …] }。有分支时一直走第一条
function nodes(text) {
  const out = []
  let i = text.search(/\(\s*;/) // 从别处复制来的文字，前面可能带着几句话
  if (i < 0) return out
  const skip = () => { while (i < text.length && /\s/.test(text[i])) i++ }
  // 读一个分支；keep 为假时只跳过
  const tree = (keep) => {
    i++
    let first = true
    for (;;) {
      skip()
      if (i >= text.length || text[i] === ")") { i++; return }
      if (text[i] === "(") { tree(keep && first); first = false; continue }
      if (text[i] !== ";") { i++; continue }
      i++
      const node = {}
      for (;;) {
        skip()
        const m = /^[A-Za-z]+/.exec(text.slice(i, i + 16))
        if (!m) break
        i += m[0].length
        const key = m[0].replace(/[a-z]/g, ""), list = (node[key] ??= [])
        for (skip(); text[i] === "["; skip()) {
          let v = ""
          for (i++; i < text.length && text[i] !== "]"; i++) v += text[i] === "\\" ? (text[++i] ?? "") : text[i]
          i++
          list.push(v)
        }
      }
      if (keep) out.push(node)
    }
  }
  tree(true)
  return out
}
// AB[aa:cc] 这种写法表示一整片
const area = (v, n) => {
  if (!v.includes(":")) return [spot(v, n)]
  const [a, b] = v.split(":").map((t) => spot(t, n))
  if (a === null || b === null) return [null]
  const [x0, x1] = [a % n, b % n].sort((p, q) => p - q), [y0, y1] = [Math.floor(a / n), Math.floor(b / n)].sort((p, q) => p - q), out = []
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push(y * n + x)
  return out
}
// 贴目。野狐把 7.5 写成 750，或者按子数写成 375；也有直接写 3.75 子的
export function komiOf(text) {
  let k = Number(text) || 0
  if (Math.abs(k) >= 100) k = Math.abs(k) < 400 ? k / 50 : k / 100
  else if (!Number.isInteger(k * 2) && Number.isInteger(k * 4)) k *= 2
  return Math.abs(k) < 100 ? k : 0
}
// 结果。数字一般是目，带 .25、.75 的是子
export function resultOf(text = "", rules = "") {
  const t = text.trim(), en = /^([BW])\s*\+\s*(.*)$/i.exec(t), zh = /^(黑|白)[棋方]?(.*)$/.exec(t)
  if (/^(0|draw|jigo|和棋|平局)$/i.test(t)) return { lead: 0 }
  if (!en && !(zh && /[胜负]/.test(zh[2]))) return {}
  const winner = en ? (en[1].toUpperCase() === "B" ? BLACK : WHITE) : ((zh[1] === "黑") === !zh[2].includes("负") ? BLACK : WHITE), rest = (en ?? zh)[2], n = Number(/\d+(\.\d+)?/.exec(rest)?.[0] ?? 0)
  if (n) {
    const stones = rest.includes("子") || !Number.isInteger(n * 2)
    return { lead: ((winner === BLACK ? 1 : -1) * n) / (stones ? 1 : 2), ...(!stones && (rest.includes("目") || /^(jap|kor|日|韩)/i.test(rules.trim())) ? { moku: true } : {}) }
  }
  return { resign: 3 - winner, ...(/^t|时/i.test(rest) ? { how: "time" } : /^r|中盘|认输/i.test(rest) ? {} : { how: "win" }) }
}
// 野狐的让子棋只写让几颗，不写摆在哪里：先摆对角，再摆角上，最后摆边上和中间。
// 让 3 颗时，第三颗有的摆左上，有的摆右下；corner 说的是哪一种
function handicapAt(size, n, corner) {
  const lo = size > 12 ? 3 : 2, hi = size - 1 - lo, mid = (size - 1) / 2, at = ([x, y]) => y * size + x
  const third = [[lo, lo], [hi, hi]], corners = [[lo, hi], [hi, lo], ...(corner ? third.reverse() : third)], sides = [[lo, mid], [hi, mid], [mid, lo], [mid, hi]]
  return [...corners.slice(0, Math.min(n, 4)), ...sides.slice(0, n >= 8 ? 4 : n >= 6 ? 2 : 0), ...(n >= 5 && n % 2 ? [[mid, mid]] : [])].map(at)
}
const dayIn = (t = "") => { const m = /(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/.exec(t); return m && `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}` }

// 读一份棋谱。读不了时说明原因；中间有下不了的一手，读到前一手为止
export function fromSgf(text, { id, day }) {
  const list = nodes(text), root = list[0]
  if (!root || !list.some((n) => n.B || n.W || n.AB)) return { error: /https?:\/\//.test(text) && !root ? "这是一个网址，不是棋谱。棋谱是一段以「(;」开头的文字。" : "这不是围棋棋谱。" }
  if (root.GM && root.GM[0].trim() !== "1") return { error: "这不是围棋棋谱。" }
  const size = Number(root.SZ?.[0] ?? 19)
  if (!SIZES.includes(size)) return { error: `只能放 9 路、13 路和 19 路的棋谱，这份是 ${size || "别的"} 路。` }
  const add = [[], []]
  let first = null, k = 0
  for (; k < list.length && !list[k].B && !list[k].W; k++) {
    const n = list[k]
    ;["AB", "AW"].forEach((key, c) => (n[key] ?? []).flatMap((v) => area(v.trim().toLowerCase(), size)).forEach((i) => { if (i !== null && i >= 0 && !add.flat().includes(i)) add[c].push(i) }))
    if (n.PL) first = /^[Ww2]/.test(n.PL[0]) ? WHITE : BLACK
  }
  const seq = list.slice(k).flatMap((n) => [["B", BLACK], ["W", WHITE]].filter(([key]) => n[key]).map(([key, c]) => [c, spot(n[key][0].trim().toLowerCase(), size)]))
  first ??= seq[0]?.[0] ?? (add[0].length && !add[1].length ? WHITE : BLACK)
  const names = [root.PB?.[0] ?? "黑棋", root.PW?.[0] ?? "白棋"].map((n) => n.trim().slice(0, 30)), handicap = Math.min(9, Number(root.HA?.[0]) || 0)
  const base = { id, day: dayIn(root.DT?.[0]) ?? day, size, bot: "none", me: names.indexOf("我") + 1, handicap: handicap > 1 ? handicap : 0, komi: komiOf(root.KM?.[0]), names, ...(first === WHITE ? { first: WHITE } : {}), ...resultOf(root.RE?.[0], root.RU?.[0]) }
  const read = (stones) => {
    const rec = { ...base, moves: [], ...(stones.flat().length ? { add: stones } : {}) }
    let g = start(rec), cut
    for (const [c, m] of seq) {
      // 同一方连下两手，当成中间停了一手
      if (c !== g.turn) { rec.moves.push(-1); g = pass(g) }
      const r = m === null ? { ok: false } : m < 0 ? { ok: true, game: pass(g) } : play(g, m)
      if (!r.ok) { cut = rec.moves.length + 1; break }
      rec.moves.push(m)
      g = r.game
    }
    return { rec, ...(cut ? { cut } : {}) }
  }
  // 让子却没写摆在哪里，又是白棋先下：替它摆上。让 3 颗的两种摆法都试，哪种能一路读到底就用哪种
  if (base.handicap && !add.flat().length && first === WHITE) {
    const tries = [0, 1].map((corner) => read([handicapAt(size, base.handicap, corner), []]))
    return tries.find((t) => !t.cut) ?? tries.sort((a, b) => b.cut - a.cut)[0]
  }
  return read(add)
}
// 文件不一定是 UTF-8，老的中文棋谱常是 GBK
export function decode(bytes) {
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes) } catch { return new TextDecoder("gb18030").decode(bytes) }
}
export function saveSgf(rec) {
  const a = document.createElement("a"), url = URL.createObjectURL(new Blob([toSgf(rec)], { type: "application/x-go-sgf" }))
  Object.assign(a, { href: url, download: `围棋-${rec.day ?? "没写日期"}-${TIER[rec.bot] || "棋谱"}.sgf` }).click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
