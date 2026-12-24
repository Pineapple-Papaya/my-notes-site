// 五块牌：点两三张，圈成一块；圈满五块，剩下的就是多余的。
import { counts } from "../rules/scene.js"
import { blocksOf } from "../rules/explain.js"
import { kindOf, sortTiles, tileOf } from "../rules/tiles.js"
import { bestOf, compareHtml, readRows } from "../quiz.js"
import { nameOf, tileArt } from "../tiles.js"

const ok = (ks) => {
  const [a, b, c] = [...ks].sort((x, y) => x - y), run = a < 27 && Math.floor(a / 9) === Math.floor((c ?? b) / 9)
  if (ks.length === 2) return a === b ? "pair" : run && b - a < 3 ? "part" : null
  return ks.length === 3 ? (a === b && b === c) || (run && b === a + 1 && c === b + 1) ? "set" : null : null
}
export default function blocks(q) {
  const { item, s, table } = q, rows = readRows(q), best = bestOf(rows, "total"), all = sortTiles([...s.hand, ...(s.drawn ? [s.drawn] : [])])
  let rest = all.slice(), made = [], up = []
  table.rack.hidden = true
  q.opts.innerHTML = `<div class="loose rack" role="group" aria-label="还没圈的牌"></div><div class="made" role="group" aria-label="圈好的牌"></div><div class="acts"><button type="button" class="btn" data-do="ring" disabled>圈成一块</button><button type="button" class="btn plain" data-do="end" disabled>剩下的是多余的</button></div>`
  const $ = (c) => q.opts.querySelector(c), ring = $("[data-do=ring]"), endBtn = $("[data-do=end]")
  const draw = (focus) => {
    $(".loose").innerHTML = rest.map((t, i) => `<button type="button" class="tile${up.includes(i) ? " up" : ""}" data-i="${i}" aria-pressed="${up.includes(i)}" aria-label="${nameOf(t)}">${tileArt(t, "up", i)}</button>`).join("")
    $(".made").innerHTML = made.map((m, i) => `<button type="button" class="pack ring" data-m="${i}" aria-label="${m.map(nameOf).join(" ")}，点一下拆开"><span class="pack-tiles">${m.map((t, j) => `<span class="tile">${tileArt(t, "up", j)}</span>`).join("")}</span></button>`).join("")
    ring.disabled = made.length > 4 || !ok(up.map((i) => kindOf(rest[i])))
    endBtn.disabled = made.length < 5
    endBtn.classList.toggle("plain", made.length < 5)
    ring.hidden = made.length > 4
    if (focus) (ring.hidden ? endBtn : $(".loose .tile"))?.focus({ preventScroll: true })
  }
  const end = (given) => {
    // 圈得对不对：五块的向听数和这副牌本来的一样，而且剩下的牌里有最该打的那张
    const kinds = made.map((m) => ok(m.map(kindOf))), sets = kinds.filter((x) => x === "set").length, pairs = kinds.filter((x) => x === "pair").length, parts = kinds.length - sets - (pairs ? 1 : 0)
    const steps = 8 - 2 * sets - Math.min(4 - sets, parts) - (pairs ? 1 : 0), left = new Set(rest.map(kindOf)), right = !!given && made.length === 5 && steps === rows[0].shanten && best.some((r) => left.has(r.discard))
    const { c, n } = counts(s)
    q.opts.innerHTML = ""
    table.rack.hidden = false
    const extra = new Set(best.map((r) => r.discard)), view = blocksOf(c, n)
    let marked = false
    table.group(view.map((b) => { const hit = b.tiles.some((t) => extra.has(kindOf(t))) && (b.kind !== "set") && !marked; if (hit && view.filter((x) => x.kind !== "lone").length > 5) marked = true; return { ...b, tone: hit ? "ochre" : "", label: hit ? "多余" : b.label } }))
    const lost = best.map((r) => `<${tileOf(r.discard)}>`).join("或")
    const text = right ? (item.sum ?? `五块圈对了，多余的是${lost}。`) : !given ? `最该打的是${lost}，打掉以后进张 ${best[0].total} 张。` : steps > rows[0].shanten ? `这样圈，离听牌还差 ${steps} 步；换一种圈法只差 ${rows[0].shanten} 步。` : `五块圈得出来，可是留在外面的不是最弱的。先打${lost}，进张 ${best[0].total} 张。`
    q.finish({ right, text, html: compareHtml(rows, best, null), tags: right ? [] : ["多留了搭子"], picks: made.map((m) => m.join("")) })
  }
  q.giveUp = () => end(false)
  q.help = () => "先把三张一组的找出来，再找一对，最后才是两张的搭子。"
  q.opts.onclick = (e) => {
    const t = e.target.closest(".tile[data-i]"), m = e.target.closest("[data-m]"), what = e.target.closest("[data-do]")?.dataset.do
    if (t) { const i = Number(t.dataset.i); up = up.includes(i) ? up.filter((x) => x !== i) : up.length < 3 ? [...up, i] : [i]; draw(); $(`.loose [data-i="${i}"]`).focus({ preventScroll: true }) }
    else if (m) { const [x] = made.splice(Number(m.dataset.m), 1); rest = sortTiles([...rest, ...x]); up = []; draw(true) }
    else if (what === "ring") { made.push(sortTiles(up.map((i) => rest[i]))); rest = rest.filter((_, i) => !up.includes(i)); up = []; draw(true) }
    else if (what === "end") end(true)
  }
  draw()
}
