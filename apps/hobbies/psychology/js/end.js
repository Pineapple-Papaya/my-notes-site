// 最后一屏：这一站你的判断放在一张图上，和一座亮着灯的小镇
import { mine } from "./after.js"
import { draw, line, poly, rect, block } from "./pen.js"
import { rooms, topics as street } from "./art.js"
import { flatTopics } from "./flat.js"
import { stallTopics } from "./market.js"
import { wardTopics } from "./den.js"
import { $, chart, plot, T, L, D, fold } from "./ui.js"
import { S } from "./store.js"

const doneAll = (list) => list.every((t) => t[2] && S().done[t[2]])
const STOPS = () => [["社会", rooms.filter((r) => r.id !== "tools").map((r) => street[r.id])], ["人格", Object.values(flatTopics)], ["决策", Object.values(stallTopics)], ["犯罪", Object.values(wardTopics)]]
export const lamps = () => STOPS().map(([name, list]) => [name, list.map(doneAll)]) // 每站六间，做完四题的亮一盏
export const bright = () => lamps().map(([, l]) => l.length === 6 && l.every(Boolean))

// 四座房子，一间一扇窗。all：先看看全亮的样子
export const night = (all) => draw(480, 222, (p) => {
  const roof = [[[14, 78], [62, 40], [110, 78]], [[132, 44], [226, 44]], [[244, 72], [258, 48], [330, 48], [344, 72]], [[360, 80], [414, 36], [468, 80]]], box = [[22, 78, 80, 110], [136, 44, 86, 144], [252, 72, 84, 116], [370, 80, 88, 108]]
  p.ink(line(4, 188, 476, 188), "bold")
  lamps().forEach(([name, l], i) => {
    const [x, y, w, h] = box[i], full = all || l.every(Boolean)
    if (full) p.wash(block(x, y, w, h), i % 2 ? "b" : "a")
    p.ink(rect(x, y, w, h), "bold"); p.ink(poly(...roof[i]), "bold")
    l.forEach((on, k) => { const cw = 20, X = x + 9 + (k % 3) * ((w - 18 - cw) / 2), Y = y + h * 0.2 + Math.floor(k / 3) * h * 0.36; if (all || on) p.wash(block(X, Y, cw, h * 0.22), "lamp9"); p.ink(rect(X, Y, cw, h * 0.22), all || on ? "b bold" : "soft") })
    p.text(x + w / 2, 213, name, "m")
  })
}, { cls: "night9", label: all ? "四座房子的灯全亮着" : `灯：${lamps().map(([n, l]) => `${n}亮 ${l.filter(Boolean).length} 扇`).join("，")}` })

function dots(w, g) { // 往左，放过的少；往下，冤枉的少
  const size = Math.min(w - 74, 380), l = Math.max(56, (w - size) / 2), t = 20, x = (v) => l + v * size, y = (v) => t + size - v * size, used = []
  const at = g.map((r) => { let a = r.miss[0] / r.miss[1], b = r.hurt[0] / r.hurt[1], k = 0; const X = x(a); let Y = y(b), Z = X; while (used.some(([p, q]) => Math.hypot(p - Z, q - Y) < 27) && k < 8) { k++; Z = X + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 28; if (Z < l - 4 || Z > l + size + 4) Z = X + Math.ceil(k / 2) * 28 * (X < l + size / 2 ? 1 : -1) } used.push([Z, Y]); return [Z, Y] })
  return plot(w, size + 78, L(l, t, l, t + size) + L(l, t + size, l + size, t + size) + L(x(0), y(1), x(1), y(0), "dash") + T(x(0.84) + 8, y(0.16) - 8, "抛硬币", "soft", "start") + [0, 0.5, 1].map((v) => T(l - 8, y(v) + 5, `${v * 10}`, "soft", "end") + T(x(v), t + size + 20, `${v * 10}`, "soft")).join("") + T(l + size / 2, t + size + 46, "放过了：十个里几个", "hand a") + `<text class="hand b" text-anchor="middle" transform="translate(${l - 36} ${t + size / 2}) rotate(-90)">冤枉了：十个里几个</text>` + at.map(([X, Y], i) => D(X, Y, 13, "b") + `<text class="in9" x="${X.toFixed(1)}" y="${(Y + 6).toFixed(1)}" text-anchor="middle">${i + 1}</text>`).join(""), g.map((r, i) => `${i + 1} ${r.name}：放过 ${Math.round((r.miss[0] / r.miss[1]) * 10)} 成，冤枉 ${Math.round((r.hurt[0] / r.hurt[1]) * 10)} 成`).join("；"))
}
const n1 = (v) => (Number.isInteger(v) ? v : v.toFixed(1))
export function close(host, ctx) {
  const g = mine(S().runs)
  host.innerHTML = `<h2>你在侦探所里判过的，放在一张图上</h2>${g.length ? `<p class="lead">每个圆点是一题。只画两件事：放过了多少，冤枉了多少。越往左，放过的越少；越往下，冤枉的越少。</p><div class="wide" id="you"></div><ol class="key9">${g.map((r) => `<li><b>${r.name}</b><span>${r.line ? "照你画的线：" : ""}${n1(r.miss[1])} 个里放过 ${n1(r.miss[0])} 个，${n1(r.hurt[1])} 个里冤枉 ${n1(r.hurt[0])} 个</span></li>`).join("")}</ol><p class="lead">没有哪个点叫满分。想少放过，多半就得多冤枉。每题只有几个人，换一批再来，点就会搬家。</p>${fold("为什么不打分", "<p>放过一个和冤枉一个，哪个更糟，要看判的是什么。补课挑错人，和关错人，不能用一把尺子加起来。所以这里只摆出来，不合成一个数。</p>")}` : '<p class="lead">你在侦探所里还没留下能放上来的判断。去认一认人、猜一猜谁在说谎，再回来，这里就有图。</p>'}<h2>小镇的灯</h2><div class="wide" id="town"></div><p class="lead" id="lit" aria-live="polite"></p><div class="row mid" id="more"></div>`
  if (g.length) chart($("#you", host), ctx, (w) => dots(w, g))
  let all = false
  const paint = () => {
    const full = bright().every(Boolean), n = lamps().flatMap(([, l]) => l).filter(Boolean).length
    $("#town", host).innerHTML = night(all)
    $("#lit", host).textContent = full ? "社会、人格、决策、犯罪，四站都走完了。小镇的灯全亮了。" : all ? "四站都走完，就是这样。" : `一扇窗是一间房，四题都想过一遍就亮。现在亮了 ${n} 扇，一共 24 扇。`
    $("#more", host).innerHTML = full ? "" : `<button type="button" class="plain" id="peek">${all ? "看我现在的" : "先看看全亮的样子"}</button>`
    const b = $("#peek", host); if (b) b.onclick = () => { all = !all; paint(); $("#peek", host)?.focus() }
  }
  paint()
}
