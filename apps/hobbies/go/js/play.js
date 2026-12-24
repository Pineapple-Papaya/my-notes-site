// 下棋的门口：挑对手开一盘，接着下没下完的，翻以前下过的，导入棋谱。
import { againPage } from "./again.js"
import { Board, stoneIcon } from "./board.js"
import { load } from "./data.js"
import { enterPage } from "./enter.js"
import { dueSpots, reviewed } from "./habits.js"
import { habitsHtml } from "./habits-view.js"
import { lookPage } from "./look-page.js"
import { landmark } from "./map.js"
import { createPen } from "./pen.js"
import { peoplePage, take } from "./people.js"
import { allProblems } from "./practice.js"
import { keep, progress, today } from "./progress.js"
import { TIER, fresh, guessText, outcome, replay, versus } from "./record.js"
import { date } from "./review.js"
import { BLACK, SIDE, WHITE } from "./rules.js"
import { decode, saveSgf } from "./sgf.js"
import { tablePage } from "./table.js"
import { plain, rich } from "./terms.js"

const SHOWN = 8 // 先列出最近几盘
const begin = (go, setup) => { keep((s) => (s.current = fresh({ id: String(Date.now()), day: today(), ...setup }))); go("#/play/game") }
// 赢了多少盘，画成一笔
const share = (v, seed) => { const p = createPen(seed), d = p.curve([5, 10], [60, 7], [130, 11], [200, 8], [235, 10]); return `<svg class="reach" viewBox="0 0 240 18" aria-hidden="true"><path class="guide" d="${d}"/><path class="got" pathLength="1" stroke-dasharray="${v.toFixed(3)} 2" d="${d}"/></svg>` }

export async function playPage(app, [what, id], go) {
  const state = progress(), { current } = state
  if (what === "game" && current) return tablePage(app, go)
  if (what === "review") return lookPage(app, id, go)
  if (what === "people") return peoplePage(app, go)
  if (what === "again") return againPage(app, go)
  if (what === "enter") return enterPage(app, go)
  if (what === "count") return testDoor(app, go, current)
  const [words, proof, problems] = await Promise.all([load("play.json"), load("bots.json"), reviewed(state.games).length ? allProblems() : []])
  const past = state.games.findLast((g) => g.bot !== "none"), like = { bot: past?.bot ?? "easy", me: past?.me ?? BLACK, handicap: past?.handicap ?? 0, coach: past?.coach } // 照上一盘和电脑下的来
  const due = dueSpots(state.games, today()).length, found = await habitsHtml(state, words, problems, today())
  app.innerHTML = `
    <div class="page playing">
      <h1 tabindex="-1">下棋</h1>
      <form class="setup">
        <fieldset class="rivals"><legend>对手</legend>${Object.entries(words.bots).map(([k, b]) => `<label><input type="radio" name="bot" value="${k}"${k === like.bot ? " checked" : ""}><span class="pip"></span><strong>${b.name}</strong><span class="about">${rich(b.about)}</span></label>`).join("")}</fieldset>
        <fieldset><legend>你下</legend>${[BLACK, WHITE].map((c) => `<label class="chip"><input type="radio" name="me" value="${c}"${c === like.me ? " checked" : ""}><span>${stoneIcon(c)}${SIDE[c]}棋</span></label>`).join("")}</fieldset>
        <fieldset><legend>让子：黑棋先摆好几颗</legend>${[0, 2, 3, 4, 5].map((n) => `<label class="chip"><input type="radio" name="handicap" value="${n}"${n === like.handicap ? " checked" : ""}><span>${n || "不让"}</span></label>`).join("")}</fieldset>
        <label class="with"><input type="checkbox" name="coach"${like.coach ? " checked" : ""}><span class="pip"></span><strong>陪练</strong><span class="about">${rich(words.coach)}</span></label>
        <div class="acts"><button class="btn">开始</button></div>
      </form>
      <div class="shelf">
        ${current ? `<section class="unfinished"><h2>还没下完</h2><figure><div class="board"></div><figcaption><p>${rich(`${versus(current)}，下到第 ${current.moves.length} 手`)}</p><a class="btn" href="#/play/game">接着下</a></figcaption></figure></section>` : ""}
        ${due ? `<section class="retest"><h2>自己下错的地方</h2><p>${rich(`今天有 ${due} 处，回到当时的局面再下一次。`)}</p><a class="btn" href="#/play/again">开始重考</a></section>` : ""}
        <section class="door-out"><h2>去和真人下</h2><p>${rich("学到这里，可以去找真人下了。下完把棋谱带回来复盘。")}</p><a class="btn" href="#/play/people">看看去哪里下</a></section>
        <section class="past"><h2>下过的棋</h2><ul></ul><div class="aids"><button type="button" class="aid more" hidden></button><button type="button" class="aid in">导入棋谱</button><input type="file" accept=".sgf" hidden></div><p class="told" role="status"></p></section>
      </div>
      ${found}
      <section class="proof"><h2>三档差多少</h2><ul>${proof.table.map((t, i) => `<li><span>${TIER[t.strong]}对${TIER[t.weak]}</span>${share(t.win / t.games, i + 31)}<em>${t.games} 盘赢 ${t.win} 盘${t.draw ? `，和 ${t.draw} 盘` : ""}</em></li>`).join("")}</ul><p class="rule">${rich(words.honest)}</p></section>
    </div>`
  const $ = (s) => app.querySelector(s), form = $(".setup"), told = $(".told")
  if (current) new Board($(".unfinished .board"), { still: true, coords: false, label: "没下完的一盘" }).load(replay(current))

  // 有一盘没下完，再按一次才真的丢掉它
  let sure = !current
  form.addEventListener("submit", (e) => {
    e.preventDefault()
    if (!sure) { sure = true; form.querySelector(".btn").textContent = "丢掉没下完的，重新开始"; return }
    const f = new FormData(form)
    begin(go, { bot: f.get("bot"), me: Number(f.get("me")), handicap: Number(f.get("handicap")), coach: f.has("coach") })
  })

  let all = false
  function list() {
    const { games } = progress(), some = games.toReversed().slice(0, all ? 50 : SHOWN)
    $(".past ul").innerHTML = some.map((g) => `<li><div><a href="#/play/review/${plain(g.id)}">${plain(versus(g))}</a>　${outcome(g, true)}<p>${rich([date(g.day), g.bot === "none" ? `${g.size ?? 9} 路` : "", `${g.moves.length} 手`, g.handicap ? `让 ${g.handicap} 子` : "", guessText(g)].filter(Boolean).join("，"))}</p></div>
      <span><button type="button" class="aid" data-out="${plain(g.id)}">导出</button><button type="button" class="aid" data-drop="${plain(g.id)}">删掉</button></span></li>`).join("") || `<li><p>还没有。下完的棋会放在这里，最多留 50 盘。</p></li>`
    $(".more").hidden = all || games.length <= SHOWN
    $(".more").textContent = `一共 ${games.length} 盘`
  }
  list()
  $(".past").addEventListener("click", (e) => {
    const b = e.target.closest("button"), find = (id) => progress().games.find((g) => g.id === id)
    if (!b) return
    if (b.matches(".more")) { all = true; return list() }
    if (b.matches(".in")) return $("input[type=file]").click()
    if (b.dataset.out) return saveSgf(find(b.dataset.out))
    if (b.textContent === "删掉") return (b.textContent = "真的删掉")
    keep((s) => (s.games = s.games.filter((g) => g.id !== b.dataset.drop)))
    list()
  })
  $("input[type=file]").addEventListener("change", async (e) => {
    const file = e.target.files[0]
    if (!file) return
    e.target.value = ""
    take(decode(await file.arrayBuffer()), told, go)
    list()
  })
  return { title: "下棋｜从零学围棋", destroy() {} }
}

// 第 7 关的过关测验：和入门电脑下完一盘，自己数出结果
function testDoor(app, go, current) {
  const on = current?.test
  app.innerHTML = `
    <div class="page gate"><div class="scene">${landmark(7)}</div>
      <div><h1 tabindex="-1">第 7 关　过关测验</h1><p>${rich("和入门电脑下完一盘 9 路棋。两边都停手以后，自己数出黑棋一共多少，数对就过关。")}</p>
      <div class="acts"><button type="button" class="btn">${on ? "接着下" : "开始"}</button></div></div></div>`
  let sure = on || !current
  app.querySelector(".btn").addEventListener("click", (e) => {
    if (!sure) { sure = true; e.target.textContent = "丢掉没下完的那盘，开始"; return }
    if (on) go("#/play/game")
    else begin(go, { bot: "easy", me: BLACK, test: true })
  })
  return { title: "第 7 关过关测验｜从零学围棋", destroy() {} }
}
