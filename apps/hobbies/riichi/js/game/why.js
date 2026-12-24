// 为什么该这么打：把两种选择摆在一起，挑最能说明问题的那个差别，写成一两句话。
// 只用内核算得出来的事实：进张、好形、打点、危险度、有没有役、点差。说不清差在哪，就说差不多。
import { tenpai } from "../drills/riichi.js"
import { paths, sureHan } from "../rules/paths.js"
import { lacks, ROUTES } from "../rules/routes.js"
import { rowsOf } from "../rules/rows.js"
import { counts, dangerAll, openScene, riichiOf } from "../rules/scene.js"
import { doraOf, isYakuPair } from "../rules/score.js"
import { isEdge, kindOf, tileOf } from "../rules/tiles.js"

const WHO = ["你", "下家", "对家", "上家"], STEP = ["听牌", "一向听", "两向听", "三向听", "四向听", "五向听", "六向听"], RANK = ["", "第一", "第二", "第三", "第四"]
const T = (t) => `<${typeof t === "number" ? tileOf(t) : t}>`, hundred = (n) => Math.round(n / 100) * 100
const step = (n) => STEP[Math.max(0, Math.min(6, n))], list = (names) => names.join("、").replace(/、(?=[^、]*$)/, "和")
const drop = (tiles, t) => { const d = tiles.slice(), i = d.indexOf(t); d.splice(i < 0 ? d.findIndex((x) => kindOf(x) === kindOf(t)) : i, 1); return d }

// 每一类差别：归到哪种毛病、去看哪一课
export const KEYS = {
  back: ["进张", "e2-2"], ukeire: ["进张", "e2-4"], loose: ["进张", "e2-3"], good: ["进张", "e3-3"], wait: ["进张", "e3-1"], next: ["进张", "e3-2"], retreat: ["进张", "e3-4"],
  dora: ["打点", "e1-3"], yaku: ["打点", "e1-1"], pair: ["打点", "e1-5"], value: ["打点", "e4-4"], dead: ["打点", "e1-1"],
  fold: ["该守没守", "s2-3"], fold1: ["该守没守", "s2-2"], fold0: ["该守没守", "s2-1"], safest: ["没打最安全的", "s1-1"], both: ["没打最安全的", "s1-5"], detour: ["没打最安全的", "s2-2"], open: ["没打最安全的", "s3-2"],
  push: ["太早弃和", "s2-1"],
  noyaku: ["立直还是默听", "e4-1"], raise: ["立直还是默听", "e4-1"], late: ["立直还是默听", "e4-2"], rich: ["立直还是默听", "e4-2"], ahead: ["立直还是默听", "s4-2"], quiet: ["立直还是默听", "e4-2"],
  call: ["鸣牌", "s3-3"], callready: ["鸣牌", "s4-4"], nocall: ["鸣牌", "s3-3"], thin: ["鸣牌", "s3-3"], other: ["鸣牌", "s3-3"], kan: ["杠", "e4-3"], nokan: ["杠", "s1-4"],
  win: ["和牌", "e1-4"], place: ["点差", "s4-1"], same: ["", null],
}
// skill：打对了的时候，这一手有多难得（0 是平常的一手）
const out = (key, text, more) => ({ key, text, tag: KEYS[key][0], lesson: KEYS[key][1], ...more })

// 一手牌打掉 k 以后，靠什么役。拿来比的时候，看谁丢了哪个役
const rolesOf = (tiles, melds, s, rules) => new Set(sureHan(tiles, melds, s, rules).list.map(([x]) => x).filter((x) => x !== "立直"))
// 单张牌有多难用上：客风、幺九最难
function useless(k, c, s) {
  if (k >= 27) return c[k] > 1 ? null : isYakuPair(k, s.seat, s.wind) ? "只有一张的役牌，要再来两张才有用" : "客风，凑成刻子也没有役"
  const near = [-2, -1, 1, 2].some((d) => Math.floor((k + d) / 9) === Math.floor(k / 9) && k + d >= 0 && c[k + d])
  return c[k] > 1 || near ? null : isEdge(k) ? "孤零零的幺九牌，最难连上" : k % 9 === 1 || k % 9 === 7 ? "孤张，靠边，不容易连上" : null
}

// raw 场面，v 看得见的那一份，a 我做的，x 是 compare() 的结果
export function explain({ raw, v, a, x, rules, length }) {
  const s = openScene(raw), b = x.best, { th, kind } = x
  if (kind === "win") return win(v, a, b, length)
  if (kind === "nine") return out("same", b.type === "nine" ? "幺九牌有九种以上，离和牌又远，宣布九种九牌重来更划算。" : "幺九牌虽然多，离国士无双也不远了，可以接着打。")
  if (kind === "call") return call(s, v, a, b, th, rules)
  if (kind === "kan") return kan(v, a, b)
  return cut(s, v, a, b, th, rules, length)
}

// ---------- 打哪张 ----------
function cut(s, v, a, b, th, rules, length) {
  const melds = s.melds?.[0] ?? [], tiles = [...s.hand, ...(s.drawn ? [s.drawn] : [])], { c } = counts(s), rows = rowsOf(s, rules), at = (t) => rows.find((r) => r.discard === kindOf(t)), m = at(a.t), w = at(b.t), same = kindOf(a.t) === kindOf(b.t) && (a.t[0] === "0") === (b.t[0] === "0")
  const ev = (t) => th.rows?.find((r) => r.kind === kindOf(t) && (r.text[1] === "0") === (t[0] === "0")) ?? th.rows?.find((r) => r.kind === kindOf(t)), em = ev(a.t), ew = ev(b.t)
  // 要防谁：立直的；没人立直时，鸣了好几组、多半已经听牌的
  const foes = riichiOf(s), open = foes.length ? [] : (th.threats ?? []).filter((y) => y.ready >= 0.3).map((y) => y.pos), watch = foes.length ? foes : open, all = watch.length ? dangerAll(s, watch) : null
  const rate = (t) => all[kindOf(t)].rate, who = foes.length ? `${list(foes.map((p) => WHO[p]))}立直` : open.length ? `${list(open.map((p) => WHO[p]))}鸣了好几组，像是听牌了` : ""
  // 这张牌有多险，说成一句话
  const risk = (t) => { const r = rate(t), g = [...new Set(all[kindOf(t)].each.map((y) => y.group))]; return r === 0 ? `${T(t)}是现物` : r < 1 ? `${T(t)}几乎不会点炮` : `${T(t)}大约 ${Math.round(r)}% 会点炮${g.length === 1 && g[0] === "筋" ? "（筋）" : ""}` }
  const calm = (t) => rate(t) < 1, even = (x, y) => Math.abs(rate(x) - rate(y)) < 1.5

  // 立直还是默听：打的是同一张
  if (same && b.shanten === undefined && w?.shanten === 0 && v.want.riichi.includes(kindOf(b.t))) return ready(s, v, a, b, w, rules, length)

  // 有人威胁
  if (who) {
    const far = rows[0].shanten, key = far > 1 ? "fold" : far ? "fold1" : "fold0"
    if (!th.best) {
      const top = isLast(v, length) && placeOf(v) === 1, why = far > 1 ? `你才${step(far)}，来不及了` : top ? "最后一局你第一，不必冒险" : far ? "你才一向听，还不够往前冲" : rows[0].total > 4 ? "虽然听牌，和到的点数不够抵这个险" : `虽然听牌，只能和 ${rows[0].total} 张，不值得冲`
      if (same) return out(key, `${who}。${why}，守。${risk(b.t)}${calm(b.t) ? "" : "，已经是最安全的"}。`, { skill: far > 1 ? 1 : far ? 3 : 4 })
      if (even(a.t, b.t)) return out("same", `${who}，该守。两张差不多安全${c[kindOf(b.t)] > c[kindOf(a.t)] ? `，${T(b.t)}有 ${c[kindOf(b.t)]} 张，能多躲一巡` : ""}。`)
      if (m && m.shanten === far) return out(key, `${who}。${why}。${risk(a.t)}，${risk(b.t)}。`)
      return out(foes.length > 1 ? "both" : foes.length ? "safest" : "open", `要守就打最安全的。${risk(a.t)}，${risk(b.t)}。`)
    }
    const got = ew?.points ? `，和了大约 ${hundred(ew.points)} 点` : ""
    if (same) return calm(b.t) ? out("detour", `${who}。${T(b.t)}安全，又不耽误自己，先打它。`, { skill: 2 }) : out("push", `${who}。可你${w.shanten ? step(w.shanten) : "已经听牌"}，${w.shanten ? `能进 ${w.total} 张` : `还能和 ${w.total} 张`}${got}。${risk(b.t)}，值得。`, { skill: rate(b.t) >= 4 ? 4 : 1 })
    if (m && w && m.shanten > w.shanten && !calm(b.t)) return out("push", `你${w.shanten ? step(w.shanten) : "已经听牌"}，${w.shanten ? `能进 ${w.total} 张` : `还能和 ${w.total} 张`}${got}，不该退。${risk(b.t)}，值得冒这个险。`)
    if (m && w && m.shanten === w.shanten && !even(a.t, b.t) && rate(a.t) > rate(b.t)) return out(foes.length ? "detour" : "open", `${who}。打${T(b.t)}一样是${step(w.shanten)}，还更安全：${risk(a.t)}，${risk(b.t)}。`)
  }

  // 没有人威胁，或者两张一样险：比快和大
  if (!m || !w) return out("same", `两种打法差不多，电脑稍微偏向${T(b.t)}。`)
  const doras = (s.dora ?? []).map(doraOf), isDora = (t) => t[0] === "0" || doras.includes(kindOf(t)), roles = (t) => rolesOf(drop(tiles, t), melds, s, rules)
  if (same) return fine(s, b, w, ew, rows, c, th, isDora)
  if (m.shanten > w.shanten) return out("back", `打${T(a.t)}就从${step(w.shanten)}退回${step(m.shanten)}。打${T(b.t)}还是${step(w.shanten)}，${w.shanten ? `能进 ${w.total} 张` : `能和 ${w.total} 张`}。`)
  if (m.dead || (melds.some((y) => y.type !== "ankan") && ew?.speed > 1e-6 && em?.speed < ew.speed * 0.1)) return out("dead", `照${T(a.t)}这样打，凑齐了也没有役，和不了。打${T(b.t)}${w.shanten > m.shanten ? "退一步，才" : "才"}等得到役。`)
  if (m.shanten < w.shanten) return out("retreat", m.shanten ? `退一步更好：打${T(b.t)}虽然回到${step(w.shanten)}，能进 ${w.total} 张，听牌时也更好。` : `现在听牌只能和 ${m.total} 张。打${T(b.t)}先退一步，有 ${w.total} 张能让听牌变好。`)
  const more = w.total - m.total, fast = em?.speed > 1e-9 && ew?.speed > 1e-9 ? ew.speed / em.speed : null, rich = em?.points && ew?.points ? ew.points / em.points : null
  const pay = rich ? `和了大约 ${hundred(ew.points)} 点，打${T(a.t)}只有 ${hundred(em.points)} 点` : ""
  if (isDora(a.t) && !isDora(b.t) && (rich === null || rich > 1.05)) return out("dora", `${T(a.t)}是宝牌，留着就多一番。打${T(b.t)}${more >= 0 ? "一样快" : `，进张只少 ${-more} 张`}${pay ? `，${pay}` : ""}。`)
  const lost = [...roles(b.t)].filter((y) => !roles(a.t).has(y))
  if (lost.length && (rich === null || rich > 1.05)) return out("yaku", `打${T(b.t)}能留住${list(lost)}${pay ? `，${pay}` : ""}。${more < 0 ? `少进 ${-more} 张也值得。` : ""}`)
  if (w.shanten === 0) {
    if (more >= 2) return out("wait", `打${T(b.t)}能和 ${w.total} 张，打${T(a.t)}只能和 ${m.total} 张。`)
    if (rich > 1.08) return out("value", `两种听法都能和 ${m.total} 张左右。打${T(b.t)}${pay}。`)
  }
  if (more >= 3 && (fast === null || fast > 1.02)) return out("ukeire", `打${T(b.t)}能进 ${w.total} 张，打${T(a.t)}只有 ${m.total} 张。`)
  if (c[kindOf(a.t)] > 1 && isYakuPair(kindOf(a.t), s.seat, s.wind)) return out("pair", `${T(a.t)}是一对役牌，碰出来就有役，先别拆。`)
  if (w.shanten === 1 && (w.good ?? 0) - (m.good ?? 0) >= 4) return out("good", `进张差不多。打${T(b.t)}以后，有 ${w.good} 张能听成好形；打${T(a.t)}只有 ${m.good} 张。`)
  if (rich > 1.1) {
    const route = nearer(tiles, a.t, b.t, s)
    return out("value", `${more < -1 ? `打${T(b.t)}少进 ${-more} 张，可是更大` : `两种打法差不多快，打${T(b.t)}更大`}：${pay}。${route ? `它离${route}更近。` : ""}`)
  }
  const la = useless(kindOf(a.t), c, s), lb = useless(kindOf(b.t), c, s)
  if (lb && !la) return out("loose", `${T(b.t)}是${lb}，先打它。${T(a.t)}还能连上别的牌，再留一会儿。`)
  if (more >= 3) return out("ukeire", `打${T(b.t)}能进 ${w.total} 张，打${T(a.t)}只有 ${m.total} 张。`)
  if (fast > 1.06) return out("next", `这一步进张差不多，可是打${T(b.t)}以后，下一步更容易接上，和得更快。`)
  return out("same", `两种打法差不多，电脑稍微偏向${T(b.t)}。`)
}
// 打对了，也说一句对在哪
function fine(s, b, w, ew, rows, c, th, isDora) {
  const near = rows.filter((r) => r.shanten === w.shanten && !r.dead), top = Math.max(...near.map((r) => r.total)), ties = near.filter((r) => r.total === top).length, idle = useless(kindOf(b.t), c, s)
  const goal = w.shanten ? `能进 ${w.total} 张` : `能和 ${w.total} 张`
  if (w.shanten > 2 && idle) return out("same", `离听牌还远。${T(b.t)}是${idle}，先打它。`)
  if (!near.length) return out("same", w.shanten ? `怎么打都还没有役。打${T(b.t)}以后${goal}，先往前走，役再想办法。` : `听牌了，可是没有役，和不了。流局时不用付钱，还能收钱。`)
  if (w.shanten > rows[0].shanten) return out("same", `退一步，回到${step(w.shanten)}，${goal}，比现在就往前走更好。`, { skill: 3 })
  if (w.total === top) return out("same", ties > 1 ? `打完是${step(w.shanten)}，${goal}。进张一样多的有 ${ties} 种，${idle ? `${T(b.t)}是${idle}，先打它` : `打${T(b.t)}后面更顺`}。` : near.length > 1 ? `打完是${step(w.shanten)}，${goal}，几种打法里最多。` : `打完是${step(w.shanten)}，${goal}。别的打法都要退一步。`)
  return out("same", `打完是${step(w.shanten)}，${goal}。比进张最多的打法少 ${top - w.total} 张，换来${ew?.points ? `更大的牌，和了大约 ${hundred(ew.points)} 点` : "更好的牌形"}。`, { skill: top - w.total > 2 ? 3 : 1 })
}
// 打掉哪一张，离哪个役更近
function nearer(tiles, a, b, s) {
  const count = (t) => { const c = new Array(34).fill(0); for (const x of drop(tiles, t)) c[kindOf(x)]++; return c }, ca = count(a), cb = count(b), at = { seat: s.seat, wind: s.wind }
  let best = null
  for (const name of Object.keys(ROUTES)) { if (name === "平和" || name === "役牌") continue; const la = lacks(ca, name, at), lb = lacks(cb, name, at); if (lb < la && lb <= 4 && (!best || lb < best.n)) best = { name, n: lb } }
  return best?.name ?? null
}

// ---------- 立直还是默听 ----------
const placeOf = (v) => 1 + v.scores.slice(1).filter((x, i) => x > v.scores[0] || (x === v.scores[0] && (v.order + i + 1) % 4 < v.order)).length
const isLast = (v, length) => v.wind * 4 + v.kyoku >= (length === "east" ? 3 : 7)
function ready(s, v, a, b, w, rules, length) {
  const t = tenpai(s, kindOf(b.t), rules), dama = hundred(t.dama), loud = hundred(t.riichi), last = isLast(v, length), first = placeOf(v) === 1
  if (b.riichi) return t.some ? out("raise", `打${T(b.t)}听牌，能和 ${w.total} 张。默听大约 ${dama} 点，立直大约 ${loud} 点，还有一发和里宝牌，值得押 1000 点。`) : out("noyaku", `打${T(b.t)}听牌，能和 ${w.total} 张。默听没有役，别人打出来也和不了；立直就能和，大约 ${loud} 点。`)
  if (Math.ceil(v.left / 4) <= 2) return out("late", `牌山只剩 ${v.left} 张，立直来不及和了，押 1000 点不划算。`, { skill: 3 })
  if (last && first && t.some) return out("ahead", `最后一局你第一，和什么都行。默听就能和，不用再押 1000 点。`, { skill: 4 })
  if (t.ready && t.low >= 7700) return out("rich", `不立直也有 ${t.low} 点，已经够大。不出声，别人更容易打出来。`, { skill: 4 })
  if (!t.some) return out("quiet", `这时默听虽然只能自摸，可是立直要押 1000 点，还不能再躲。电脑选择等一等。`)
  return out("quiet", `默听就有大约 ${dama} 点，立直大约 ${loud} 点。多出来的不够抵 1000 点，和不能再躲的坏处。`)
}

// ---------- 要不要鸣 ----------
const CALL = { pon: "碰", chi: "吃", kan: "杠" }
function call(s, v, a, b, th, rules) {
  const cs = counts(s), see = (y) => (y.use ? paths(s, { type: y.type, t: v.want.t, use: y.use, from: v.want.from }, rules, cs) : null), t = T(v.want.t), foes = riichiOf(s)
  const roles = (p) => { const l = p.list.map(([y]) => y); return l.length ? `有${list(l)}` : "" }
  // 还没有役的时候，说一说往哪个役走
  const aim = () => { const c = new Array(34).fill(0), at = { seat: s.seat, wind: s.wind }; for (const y of [...s.hand, v.want.t, ...(s.melds?.[0] ?? []).flatMap((m) => m.tiles)]) c[kindOf(y)]++; const near = Object.entries(ROUTES).filter(([, y]) => y.open).map(([name]) => ({ name, n: lacks(c, name, at) })).sort((m, n) => m.n - n.n)[0]; return near.n <= 4 ? `，往${near.name}走` : "" }
  if (b.type !== "pass") {
    if (b.type === "kan") return out("kan", `杠${t}：多一张宝牌指示牌，又多摸一张，手里别的牌没有受影响。`)
    const p = see(b), name = CALL[b.type]
    if (a.type !== "pass" && a.type !== b.type || (a.use && b.use && !(a.type === "pass") && a.use.slice().sort().join() !== b.use.slice().sort().join())) {
      const q = see(a), kinds = (y) => y.use.map(kindOf).sort().join()
      if (q && a.type === b.type && kinds(a) === kinds(b)) return out("other", b.use.some((y) => y[0] === "0") ? `该${name}，要用赤五去${name}：摆出去照样算一番；留在手里，后面可能不得不打掉。` : `该${name}，可是赤五先留在手里更好。`)
      return out("other", q ? `该鸣，可是换一种更好：用${b.use.map(T).join("")}${name}，之后能进 ${p.call.total} 张；你这样鸣，能进 ${q.call.total} 张。` : `该鸣，可是${name}更好，不用杠。`)
    }
    if (v.left <= 16 && p.call.shanten === 0 && !p.call.yaku) return out("callready", `牌山只剩 ${v.left} 张。${name}了就听牌，流局时不用付钱，还能收钱。没有役也值得。`)
    if (p.call.shanten >= p.stay.shanten) return out("call", p.call.yaku && !p.stay.yaku ? `${name}了${t}还是${step(p.call.shanten)}，可是${roles(p.call)}了，凑齐就能和。` : `${name}了${t}还是${step(p.call.shanten)}${p.call.yaku ? "" : aim()}，之后能进 ${p.call.total} 张，比不鸣更容易往前。`)
    return out("call", `${name}了${t}，从${step(p.stay.shanten)}到${step(p.call.shanten)}${p.call.yaku ? `，${roles(p.call)}` : aim()}，之后能进 ${p.call.total} 张。快了一步，值得。`)
  }
  // 该放过：说一说鸣了会怎样。没鸣的时候，挑最像样的一种来说
  const o = v.want, take = a.type !== "pass" && a.use ? a : o.pon.length ? { type: "pon", use: o.pon[0] } : o.chi.length ? { type: "chi", use: o.chi[0] } : null
  if (!take) return out("nokan", `杠${t}会让牌变少、多翻一张宝牌，别人也可能得到好处。这里不杠。`, { dull: a.type === "pass" })
  const best = a.type === "pass" ? [...o.pon.map((use) => ({ type: "pon", use })), ...o.chi.map((use) => ({ type: "chi", use }))].map((y) => ({ y, p: see(y) })).sort((m, n) => m.p.call.shanten - n.p.call.shanten || n.p.call.yaku - m.p.call.yaku)[0] : { y: take, p: see(take) }, p = best.p, name = CALL[best.y.type]
  // 本来就用不上、也没人会鸣的，放过去就是了，不用讲
  const passed = a.type === "pass"
  if (foes.length && p.call.shanten) return out("thin", `有人立直，${name}了还没听牌，能躲的牌却更少了。放过。`, { dull: passed })
  if (p.call.shanten >= p.stay.shanten) return out("nocall", `${name}了还是${step(p.call.shanten)}，没有更近，手牌却少了三张。放过。`, { dull: passed })
  if (!p.call.yaku) return out("nocall", `${name}了虽然快一步，可是手里没有役，凑齐了也和不了。放过。`, { skill: 1 })
  const closed = !(s.melds?.[0] ?? []).some((y) => y.type !== "ankan")
  return out("nocall", closed && p.stay.han > p.call.han ? `${name}了快一步，可是只剩大约 ${p.call.han} 番；不鸣还能立直，大约 ${p.stay.han} 番以上。放过。` : `${name}了快一步，可是牌形变差，之后只能进 ${p.call.total} 张。放过更好。`, { skill: 2 })
}
function kan(v, a, b) {
  const t = T((b.type === "ankan" || b.type === "add" ? b : a).t), foe = v.riichi.slice(1).some(Boolean)
  if (b.type === "ankan" || b.type === "add") return out("kan", `杠${t}不耽误自己，还多一张宝牌指示牌，又多摸一张。`)
  return out("nokan", foe ? `有人立直时不要杠${t}：多翻出来的宝牌，立直的人连里宝牌也多一张。` : `先不杠${t}：杠了离听牌没有更近，还多翻一张宝牌给别人。`)
}
function win(v, a, b, length) {
  const w = v.want.ron ?? v.want.tsumo, go = b.type === "ron" || b.type === "tsumo"
  if (go) return out("win", a.type === b.type ? `和了，${w.total} 点。` : `能和就和：这副有 ${w.total} 点。放过以后，同一巡别人再打也和不了。`)
  return out("place", isLast(v, length) ? `最后一局，和这 ${w.total} 点打完还是第四。先不和，等更大的。` : `这里先不和更好。`)
}
