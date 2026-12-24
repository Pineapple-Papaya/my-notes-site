// 打完以后回头看：把自己的每一个决定重算一遍，记成两本账，再挑出最多三手要改的、一手打得好的。
// 只看当时看得见的，不看后来的结果；拿不准的不挑。在后台算，页面不会卡。
import { HABIT, facts, noteOf, table } from "../drills/push.js"
import { needs } from "../drills/place.js"
import { sureHan } from "../rules/paths.js"
import { roadGain } from "../rules/roads.js"
import { bestOf, rowsOf } from "../rules/rows.js"
import { TIE } from "../rules/safety.js"
import { dangerAll, openScene, riichiOf } from "../rules/scene.js"
import { kindOf, tileOf } from "../rules/tiles.js"
import { decode, replay, Round } from "./engine.js"
import { sceneOf } from "./scene.js"

const WHO = ["你", "下家", "对家", "上家"], STEP = ["听牌", "一向听", "两向听", "三向听", "四向听", "五向听", "六向听"], T = (k) => `<${typeof k === "number" ? tileOf(k) : k}>`
const without = (tiles, k) => { const d = tiles.slice(); d.splice(d.findIndex((t) => kindOf(t) === k), 1); return d }
// 名次：点数高的在前，同点时离起家近的在前
export const rankIn = (scores, p) => 1 + scores.filter((x, q) => q !== p && (x > scores[p] || (x === scores[p] && q < p))).length
export const lastRound = (game, setup) => setup.wind * 4 + setup.kyoku >= (game.length === "east" ? 3 : 7)

// 一局从头走到尾；轮到我做决定时叫一声 visit(牌局, 第几个决定, 选项, 我的动作)
export function walk({ setup, actions, done }, rules, me, visit) {
  const g = new Round(setup, rules)
  let i = 0
  while (!g.over) {
    const own = g.wants.find((x) => x.p === me)
    if (g.wants[0].kind === "turn") {
      if (i >= actions.length) break
      const a = decode(actions[i])
      if (own) visit?.(g, i, own, a)
      i++
      g.reply({ [a.p]: a })
      continue
    }
    const map = {}, at = i
    while (i < actions.length && "cpmw".includes(actions[i][1])) { const a = decode(actions[i++]); map[a.p] = a; if (a.type !== "ron") break }
    if (at === i && i >= actions.length && !done) break
    if (own) visit?.(g, at, own, map[me] ?? { type: "pass" })
    g.reply(map)
  }
  return g
}
// 走到第 at 个决定之前；一局打完以后的最后一次「大家都放过」也补上
export function openAt(r, rules, at = r.actions.length, call = false) {
  const g = replay(r.setup, rules, r.actions, at, undefined, call)
  if (!call && !g.over && r.done && at >= r.actions.length) g.reply({})
  return g
}

export function study(game, rules, pace) {
  const { me } = game, flags = [], good = [], habits = [], guard = [], n = { loss: [0, 0], fold: [0, 0], match: [0, 0], goal: [0, 0] }, res = { rounds: game.rounds.length, win: 0, deal: 0, riichi: 0, open: 0, pts: [] }
  game.rounds.forEach((r, i) => {
    const steps = []
    let last = -1, bare = false
    const g = walk(r, rules, me, (x, at, o, a) => {
      last = at
      if (at < (r.from ?? 0) || a.type !== "discard" || x.seats[me].riichi) return
      const step = look(x, at, i, a)
      if (step) steps.push(step)
    })
    // 有人立直以后的每一步
    const under = steps.filter((x) => x.foes.length), seat = g.seats[me], open = seat.melds.filter((m) => m.type !== "ankan").length, { over } = g, mine = over?.type === "win" ? over.wins.find((w) => w.p === me) : null, dealt = over?.type === "win" && over.wins.some((w) => w.from === me)
    if (mine) res.win++, res.pts.push(mine.r.pay.total)
    if (dealt) res.deal++
    if (seat.riichi) res.riichi++
    if (open) res.open++
    if (!seat.riichi && under.length >= 5 && under.every((x) => x.safe) && !dealt && over?.type !== "win") {
      const from = under[0].at, who = under.at(-1).foes
      guard.push({ r: i, at: from, steps: under.length })
      good.push({ r: i, at: from, type: "guard", score: 90 + under.length, note: `${WHO[who[0]]}立直以后，你连着 ${under.length} 巡都打最安全的一档，守到了流局。`, k: "hold", lesson: "s1-4" })
    }
    if (open >= 2 && under.some((x) => x.low >= 2)) habits.push({ what: "鸣完守不住", note: "鸣了两组以后，有人立直时手里没有安全牌" })
    if (over && lastRound(game, r.setup) && i === game.rounds.length - 1 && mine && !(r.from)) final(r, i, last, mine, over)
    if (r.goal !== undefined) n.goal[1]++, (n.goal[0] += r.goal)
  })

  // 一次打牌：进张差多少，有人立直时该守没守
  function look(g, at, r, a) {
    const raw = sceneOf(g, me), s = openScene(raw), foes = riichiOf(s), rows = rowsOf(s, rules), best = bestOf(rows)[0], k = kindOf(a.t), mine = rows.find((x) => x.discard === k), melds = s.melds?.[0] ?? [], tiles = [...s.hand, ...(s.drawn ? [s.drawn] : [])]
    if (!best || !mine) return null
    const step = { at, r, turn: s.turn, foes, low: 0, rate: 0, safe: true }, back = mine.shanten - best.shanten, lost = back > 0 ? best.total : best.total - mine.total
    const where = `第 ${s.turn} 巡`
    if (!foes.length) {
      if (best.shanten > 3) return step
      const han = (x) => sureHan(without(tiles, x), melds, s, rules).han, richer = han(k) > han(best.discard), better = !back && (mine.good ?? 0) > (best.good ?? 0) + 3
      if (richer || better) return step
      n.loss[0] += lost
      n.loss[1]++
      if (best.shanten <= 2 && s.left > 12 && lost >= 6) {
        // 门清的手，挑到它时再模拟一遍：平均要亏一成二以上才算错，拿不准就不提
        const check = melds.length ? null : () => roadGain(s, k, best.discard, rules, pace) <= 0.88
        flags.push({ r, at, check, type: "ukeire", score: Math.min(30, lost) + (best.shanten < 2 ? 6 : 0) + (back ? 6 : 0), note: back ? `${where}打了${T(a.t)}，退回${STEP[mine.shanten]}。打${T(best.discard)}还是${STEP[best.shanten]}，进张 ${best.total} 张。` : `${where}打了${T(a.t)}，进张 ${mine.total} 张；打${T(best.discard)}有 ${best.total} 张，差 ${lost} 张。`, k: "cut", lesson: best.shanten > 1 ? "e2-3" : "e2-4" })
      } else if (!lost && best.shanten <= 2) {
        const near = rows.filter((x) => x.shanten === best.shanten), next = Math.max(0, ...near.filter((x) => x.total < best.total).map((x) => x.total)), gap = best.total - next
        if (near.length > 3 && next && gap >= 2 && gap <= 12) good.push({ r, at, type: "ukeire", score: 40 - Math.abs(gap - 5) + (best.shanten < 2 ? 6 : 0) + near.length, note: `${where}有 ${near.length} 种打法离听牌一样近，你打的${T(a.t)}进张最多，${best.total} 张；第二好的只有 ${next} 张。`, k: "cut", lesson: "e2-4" })
      }
      return step
    }
    const all = dangerAll(s, foes), kinds = [...new Set(tiles.map(kindOf))], low = Math.min(...kinds.map((x) => all[x].rate)), { rate } = all[k], safe = rate < 1 || rate - low < TIE, kept = !back, sure = kinds.filter((x) => all[x].rate === 0)
    Object.assign(step, { low, rate, safe })
    const slip = (why) => { if (sure.length && rate >= 2) flags.push({ r, at, type: "genbutsu", score: 26 + rate * 1.5, note: `${foes.map((w) => WHO[w]).join("和")}立直，${where}打了${T(a.t)}。${why}，手里还有现物${sure.slice(0, 2).map(T).join("")}。`, k: "find", lesson: foes.length > 1 ? "s1-5" : "s1-1" }) }
    if (foes.length === 1 && s.seat !== 0) {
      const f = facts(raw, foes[0], rules), t = table(f), push = t.right.includes(0), agree = push ? kept : safe
      n.match[1]++
      if (agree) n.match[0]++
      if (!push) (n.fold[1]++, (n.fold[0] += safe ? 1 : 0))
      if (!agree) {
        const c = push ? 1 : kept ? 0 : 2, tag = HABIT[t.why]?.[c] ?? (push ? "太早弃和" : "该停不停")
        habits.push({ what: tag, note: noteOf(f, tag) })
        if (t.why === "cheap" && kept && rate >= 2) flags.push({ r, at, type: "narrow", score: 30 + rate * 1.5, note: `${WHO[foes[0]]}${f.dealer ? "（庄家）" : ""}立直，你听的牌只剩 ${f.total} 张、${f.value} 点，还是打了${T(a.t)}。对${f.dealer ? "庄家" : "闲家"}立直，这种牌要 ${f.dealer ? 5200 : 2000} 点起才冲。`, k: "push", lesson: "s2-1" })
        else if (!push) slip(f.shanten ? `你才${STEP[f.shanten]}` : "这副牌不够冲")
      } else if (push && rate >= 4 && f.shanten === 0) good.push({ r, at, type: "push", score: 62 + rate, note: `${WHO[foes[0]]}立直，你听牌了，还能和 ${f.total} 张${f.value ? `、${f.value} 点` : ""}。${T(a.t)}虽然没通过，这里该冲，你冲了。`, k: "push", lesson: "s2-1" })
      else if (t.why === "detour" && kept) good.push({ r, at, type: "detour", score: 70, note: `${WHO[foes[0]]}立直，你打了${T(a.t)}：它安全，又不退向听。先绕一巡，两头都没丢。`, k: "push", lesson: "s2-2" })
    } else if (best.shanten >= (foes.length > 1 ? 1 : 2)) {
      n.fold[1]++
      n.fold[0] += safe ? 1 : 0
      if (!safe) slip(`你才${STEP[best.shanten]}`)
    }
    return step
  }
  // 最后一局和了牌：名次动没动
  function final(r, i, at, w, over) {
    const was = rankIn(r.setup.scores, me), now = rankIn(over.scores, me), stuck = was === 4 && now === 4
    if (stuck || now < was || was === 1) n.goal[1]++, (n.goal[0] += stuck ? 0 : 1)
    const seat = (me - r.setup.kyoku + 4) % 4, rel = [0, 1, 2, 3].map((p) => over.before[(me + p) % 4]), need = was > 1 ? needs({ scores: rel, honba: r.setup.honba, sticks: 0, seat }, was - 1, me) : null
    if (stuck) {
      const ron = Math.min(...Object.values(need.ron).filter(Boolean))
      flags.push({ r: i, at, type: "goal", score: 48, note: `最后一局你第四，和了 ${w.r.pay.total} 点，打完还是第四。${Number.isFinite(ron) ? `要升一位，荣和至少要 ${ron} 点。` : ""}`, k: "place", lesson: "s4-1" })
      habits.push({ what: "没算点差", note: "最后一局第四名，和了一副升不了位的牌" })
    } else if (now < was) good.push({ r: i, at, type: "goal", score: 96, note: `最后一局你第${"一二三四"[was - 1]}，这副 ${w.r.pay.total} 点正好够升到第${"一二三四"[now - 1]}。`, k: "place", lesson: "s4-1" })
  }

  // 三手：先每一类挑最重的一手，再按轻重补满；同一局同一类只挑一手
  flags.sort((a, b) => b.score - a.score)
  const picks = []
  for (const only of [true, false]) for (const x of flags) if (picks.length < 3 && !picks.includes(x) && !picks.some((y) => (only ? y.type === x.type : y.type === x.type && y.r === x.r)) && (x.sure ??= x.check?.() ?? true)) picks.push(x)
  good.sort((a, b) => b.score - a.score)
  return { picks: picks.map(({ check, sure, ...x }) => x).sort((a, b) => a.r - b.r || a.at - b.at), good: good[0] ?? null, guard, habits, ledger: { ...res, loss: n.loss, fold: n.fold, match: n.match, goal: n.goal } }
}
