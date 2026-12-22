// Nightfall 的背景层：跟随指针的网格和光斑（参考 Eldora UI 的 Grid，MIT，https://www.eldoraui.site）。
// 只在标签页这类没有自己背景的页面上出现；总首页是星空，课程、考研、兴趣是纸面（见 night-sky.css、night-sketch.css）。
// 都是装饰：「动态效果」关闭，或系统要求减少动态效果时停下。
const $ = (s, p = document) => p.querySelector(s)
const reduced = matchMedia("(prefers-reduced-motion: reduce)")
const finePointer = matchMedia("(hover: hover) and (pointer: fine)")
const root = document.documentElement

let still = () => false
const quiet = () => still() || reduced.matches

// ---------- pointer: ambient spotlight (one listener for the whole session) ----------
let px = innerWidth * 0.62,
  py = innerHeight * 0.18,
  queued = false
function paintPointer() {
  queued = false
  root.style.setProperty("--nt-x", px + "px")
  root.style.setProperty("--nt-y", py + "px")
}
if (!window.__ntPointer) {
  window.__ntPointer = true
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!finePointer.matches) return
      px = e.clientX
      py = e.clientY
      if (!queued && !quiet()) {
        queued = true
        requestAnimationFrame(paintPointer)
      }
    },
    { passive: true },
  )
  paintPointer()
}

function ambient(kind) {
  root.dataset.ntPage = kind
  if ($(".nt-bg")) return
  const bg = document.createElement("div")
  bg.className = "nt-bg"
  bg.setAttribute("aria-hidden", "true")
  bg.innerHTML = '<i class="nt-grid"></i><i class="nt-glow"></i><i class="nt-grain"></i>'
  document.body.prepend(bg)
}

export function tech({ slug, article }) {
  const kind =
    slug === "index" ? "home" : article && $(".n-outline, .n-shelf", article) ? "course" : article ? "article" : "other"
  ambient(kind)
}

// Called when the "动态效果" switch changes.
export function techMotion(paused) {
  still = () => paused
  root.classList.toggle("nt-still", paused || reduced.matches)
}
