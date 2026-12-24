// 去和真人下：去哪里下、下的时候记住什么，下完把棋谱带回来复盘。
import { load } from "./data.js"
import { focus } from "./habits.js"
import { sketch } from "./pen.js"
import { keep, progress, today } from "./progress.js"
import { decode, fromSgf } from "./sgf.js"
import { rich } from "./terms.js"

// 两个人对坐，中间一张棋盘
const PAIR = sketch(240, 128, (p) => {
  for (const s of [1, -1]) {
    const X = (x) => (s > 0 ? x : 240 - x), c = s > 0 ? "green" : "ochre"
    p.fill(`M${X(14)} 118C${X(12)} 84 ${X(26)} 66 ${X(44)} 66C${X(62)} 66 ${X(70)} 84 ${X(70)} 118Z`, c)
    p.ink(p.curve([X(14), 118], [X(17), 86], [X(32), 68], [X(50), 67], [X(64), 82], [X(69), 100])).ink(p.oval(X(43), 44, 17, 19))
    p.ink(p.curve([X(58), 84], [X(76), 92], [X(90), 84]), c)
  }
  p.fill("M84 88L156 88L172 112L68 112Z", "wood").ink(p.poly([84, 88], [156, 88], [172, 112], [68, 112], [84, 88]))
  p.ink(p.line(80, 96, 161, 96) + p.line(74, 104, 166, 104), "thin").ink(p.line(108, 88, 103, 112) + p.line(132, 88, 137, 112), "thin")
  p.fill(p.blob(106, 96, 6, 4), "dark").ink(p.oval(106, 96, 6, 4)).fill(p.blob(135, 104, 6, 4), "paper").ink(p.oval(135, 104, 6, 4))
}, { seed: 12 })

// 读一份棋谱，放进「下过的棋」，接着就去复盘。读不了、只读到一半，都在 told 里说清楚
export function take(text, told, go) {
  const { rec, error, cut } = fromSgf(text, { id: String(Date.now()), day: today() })
  if (error) return void (told.textContent = error)
  keep((s) => (s.games = [...s.games, rec].slice(-50)))
  if (!cut) return go(`#/play/review/${rec.id}`)
  told.innerHTML = `${rich(`第 ${cut} 手下不了，只读到前一手。`)}<a href="#/play/review/${rec.id}">就这样复盘</a>`
}

export async function peoplePage(app, go) {
  const [data, words] = await Promise.all([load("people.json"), load("play.json")]), { games, draft } = progress(), one = focus(games)
  app.innerHTML = `
    <div class="page outside people">
      <h1 tabindex="-1">去和真人下</h1>
      <section class="job"><div class="task">
        <div class="face front"><div class="scene">${PAIR}</div><h2>去哪里下</h2>
          <ul class="sites">${data.sites.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener noreferrer">${s.name}</a><p>${rich(s.text)}</p></li>`).join("")}</ul>
          <p class="fine">${rich(data.note)}</p><button type="button" class="aid turn-over">下的时候记住</button></div>
        <div class="face back" inert><h2>下的时候记住</h2><ol>${data.rules.map((t) => `<li><span>${rich(t)}</span></li>`).join("")}</ol>
          ${one ? `<section class="watch"><h2>这一盘先盯这件事</h2><p>${rich(words.kinds[one].watch)}</p></section>` : ""}<button type="button" class="aid turn-over">翻回正面</button></div>
      </div></section>
      <form class="slip bring"><h2>下完带回来复盘</h2>
        <label>把棋谱贴在这里<textarea name="sgf" rows="5" spellcheck="false" placeholder="(;GM[1]SZ[9]"></textarea></label>
        <div class="acts"><button class="btn">读进来</button><button type="button" class="btn plain file">选一个文件</button><input type="file" accept=".sgf,.txt" hidden></div>
        <p class="told" role="status"></p>
        <h2>棋谱从哪里来</h2><dl>${data.get.map((g) => `<dt>${g.name}</dt><dd>${rich(g.text)}${g.href ? `<a href="${g.href}">${draft ? `接着摆，摆了 ${draft.moves.length} 手` : g.go}</a>` : ""}</dd>`).join("")}</dl></form>
    </div>`
  const $ = (s) => app.querySelector(s), task = $(".task"), told = $(".told"), file = $("input[type=file]")
  task.addEventListener("click", (e) => {
    if (!e.target.closest(".turn-over")) return
    const back = task.classList.toggle("over")
    task.querySelector(".front").inert = back
    task.querySelector(".back").inert = !back
    task.querySelector(back ? ".back button" : ".front button").focus({ preventScroll: true })
  })
  $(".bring").addEventListener("submit", (e) => { e.preventDefault(); take(e.target.sgf.value, told, go) })
  $(".file").addEventListener("click", () => file.click())
  file.addEventListener("change", async () => { if (file.files[0]) take(decode(await file.files[0].arrayBuffer()), told, go); file.value = "" })
  return { title: "去和真人下｜从零学围棋", destroy() {} }
}
