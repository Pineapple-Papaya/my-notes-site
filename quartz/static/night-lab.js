// Standalone experiments keep their own navigation, reading state and theme toggle.
;(() => {
  const seq = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("")
  const theme = window.LS?.get("notes-theme") || window.LS?.get("theme") || "dark"
  document.documentElement.dataset.theme = theme
  document.documentElement.dataset.course = location.pathname.includes("/ai-infra/") ? "ai-infra" : "agentic-rl"
  const home = document.querySelector(".top a")
  if (home) home.textContent = "课程目录"
  if (document.getElementById("sn-svg")) grpo(document)
  function grpo(doc) {
    let k = doc.querySelector("#sn-k"),
      svg = doc.querySelector("#sn-svg"),
      area = doc.createElement("div")
    if (!svg || !k) return
    svg.style.display = "none"
    area.className = "group-sim"
    svg.before(area)
    area.innerHTML =
      '<div class="choices">' +
      seq(8, (i) => '<button aria-label="切换回答 ' + (i + 1) + '"></button>') +
      "</div>" +
      ["减去平均分", "再除以标准差"]
        .map(
          (t) =>
            '<div class="measure"><b>' + t + "</b><div><i></i><em></em></div><span></span></div>",
        )
        .join("")
    doc.querySelector("#w-stdnorm h5").textContent = "给 8 个回答打分，比较两种优势算法"
    doc.querySelector("#w-stdnorm .hint").textContent =
      "拖动滑块，或点选任一回答切换对错。橘色代表答对，紫色代表答错。"
    k.setAttribute("aria-label", "答对几个")
    let choices = [...area.querySelectorAll("button")],
      ans = choices.map((_, i) => i < +k.value),
      byButton = false
    function paint() {
      if (!byButton) ans = choices.map((_, i) => i < +k.value)
      choices.forEach((e, i) => {
        e.textContent = ans[i] ? "✓" : "×"
        e.setAttribute("aria-pressed", String(ans[i]))
        e.className = ans[i] ? "yes" : "no"
      })
      let p = +k.value / 8,
        sd = Math.sqrt(p * (1 - p))
      area.querySelectorAll(".measure").forEach((r, i) => {
        let v = sd ? (i ? (1 - p) / sd : 1 - p) : 0,
          m = sd ? (i ? p / sd : p) : 0
        r.querySelector("em").style.width = (v / Math.sqrt(7)) * 50 + "%"
        r.querySelector("i").style.width = (m / Math.sqrt(7)) * 50 + "%"
        r.querySelector("span").innerHTML =
          "<i>" +
          (p < 1 ? (m ? "−" : "") + m.toFixed(3) : "—") +
          "</i><em>" +
          (p > 0 ? (v ? "+" : "") + v.toFixed(3) : "—") +
          "</em>"
      })
    }
    choices.forEach(
      (e, i) =>
        (e.onclick = () => {
          ans[i] = !ans[i]
          byButton = true
          k.value = ans.filter(Boolean).length
          k.dispatchEvent(new doc.defaultView.Event("input"))
          byButton = false
        }),
    )
    k.addEventListener("input", paint)
    paint()
  }
})()
