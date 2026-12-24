// 一整场牌：一局接一局，每个决定都记下来，所以刷新以后能接着打，打完以后能重放。不碰界面。
import { finals, firstSetup, nextRound, replay, Round, roundName } from "./engine.js"
import { runRound } from "./run.js"
import { outcomes } from "../rules/value.js"
import { counts, openScene } from "../rules/scene.js"
import { sceneOf } from "./scene.js"
import { kindOf } from "../rules/tiles.js"
import { rng } from "../rules/random.js"

export { BOTS }
export const LENGTHS = { east: "东风战", south: "半庄" }
export const MODES = { quiet: "安静打", coach: "陪练", riichi: "东四局：立直还是默听", last: "南四局：从落后开始", lab: "大牌体验室" }
const BOTS = ["easy", "normal", "sharp"]
export const LEVEL_NAMES = { easy: "练习", normal: "普通", sharp: "进阶" }

// levels：三家电脑的档次；"mix" 是三档各一个。自己坐哪里由种子决定
export function newGame({ length = "east", mode = "quiet", level = "normal", rules, changes, seed = Math.floor(Math.random() * 2 ** 32), id, day }) {
  const r = rng(seed ^ 0x5bd1e995), me = r.int(4), bots = level === "mix" ? r.shuffle(BOTS.slice()) : [level, level, level], levels = [0, 1, 2, 3].map((p) => (p === me ? "me" : bots[(p - me + 3) % 4]))
  const game = { id, day, length, mode, me, levels, rules: rules.key ?? "majsoul", ...(changes ? { changes } : {}), rounds: [{ setup: firstSetup(seed, rules), actions: [] }] }
  if (mode === "last") Object.assign(game, { length: "south", rounds: [{ setup: { ...firstSetup(seed, rules), wind: 1, kyoku: 3, scores: behind(r, me) }, actions: [] }] })
  if (mode === "riichi") return readyGame(game, r, rules)
  return game
}
// 从南四局落后开始：第三或第四，差一两把牌能追上的点数
function behind(r, me) {
  const up = 3000 + r.int(60) * 100, more = 800 + r.int(40) * 100, mine = 25000 - Math.round((up + more) / 300) * 100 - r.int(20) * 100, low = r.int(2) ? 1500 + r.int(30) * 100 : -(1000 + r.int(30) * 100)
  const rest = [mine + up, mine + up + more, mine - low], left = 100000 - mine - rest.reduce((a, b) => a + b, 0)
  rest[1] += left
  const list = r.shuffle(rest), out = []
  for (let p = 0; p < 4; p++) out[p] = p === me ? mine : list.pop()
  return out
}
// 东四局：让电脑先替你打到第一次能立直的那一巡，从那里交给你
function readyGame(game, r, rules) {
  for (let i = 0; i < 400; i++) {
    const seed = r.int(2 ** 31), d = [0, 1, 2].map(() => (r.int(15) - 7) * 900 + r.int(5) * 100), scores = [...d.map((x) => 25000 + x), 25000 - d.reduce((a, b) => a + b, 0)]
    const setup = { ...firstSetup(seed, rules), kyoku: 3, scores }, g = runRound(new Round(setup, rules), ["normal", "normal", "normal", "normal"], rules, "south", (x) => x.wants[0].kind === "turn" && x.wants[0].p === game.me && x.wants[0].riichi.length)
    if (g.over || g.left < 12) continue
    return { ...game, length: "south", rounds: [{ setup, actions: g.actions.slice(), from: g.actions.length }] }
  }
  return null
}

export class Match {
  constructor(game, rules) {
    Object.assign(this, { game, rules })
    const last = game.rounds.at(-1)
    this.round = replay(last.setup, rules, last.actions)
    // 大家都放过的那一步不在记录里，单独记着，刷新以后不会再问一遍
    if (!this.round.over && last.passed === last.actions.length && this.round.wants[0].kind === "claim") this.round.reply({})
  }
  get me() { return this.game.me }
  // 现在轮到我决定什么；电脑要决定的人
  get mine() { return this.round.wants.find((o) => o.p === this.me) ?? null }
  get bots() { return this.round.wants.filter((o) => o.p !== this.me).map((o) => o.p) }
  reply(map) {
    const last = this.game.rounds.at(-1), was = this.round.actions.length
    this.round.reply(map)
    last.actions = this.round.actions.slice()
    if (was === last.actions.length) last.passed = was
    return this
  }
  // 这一局打完以后还有没有下一局
  peek() { return this.game.mode === "riichi" || this.game.mode === "lab" ? { end: "这一局打完了" } : nextRound(this.game.rounds.at(-1).setup, this.round.over, this.rules, this.game.length) }
  next() {
    const { round, game, rules } = this, next = this.peek()
    if (next.end) { game.end = next.end; game.final = finals(round.over.scores, round.over.sticks, rules); return null }
    game.rounds.push({ setup: next.setup, actions: [] })
    this.round = new Round(next.setup, rules)
    return this.round
  }
  get name() { const { setup } = this.game.rounds.at(-1); return `${roundName(setup)}${setup.honba ? `　${setup.honba} 本场` : ""}` }
}
// 听牌时每张能和的牌，自己这边看还剩几张、有没有役
export function readyWaits(g, me, rules) {
  const s = openScene(sceneOf(g, me)), seat = g.seats[me], { seen } = counts(s)
  return outcomes({ tiles: seat.hand, melds: seat.melds }, { seat: g.windOf(me), round: g.setup.wind, dora: g.dora }, rules, seen).map((x) => ({ kind: x.kind, left: x.left, yaku: seat.riichi > 0 || x.ron.ok, own: seat.river.some((d) => kindOf(d.t) === x.kind) }))
}
