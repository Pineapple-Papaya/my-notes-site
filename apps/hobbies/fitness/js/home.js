// 今天：练什么、吃什么
import { ui, act, render, prof, plan, draft, go, thumb, esc, today, nextDay, cardioOf, doneOn, name, doseText, weekLogs, store, diet, wText, showW, BY } from "./core.js";
import { $, md, player, still as noMove } from "./ui.js";
import { estMin, canLoad } from "./plan.js";
import { need, eatenToday, meter } from "./food.js";
const greetWait = () => store.status.s === "wait";
export function view() {
  const p = plan(), d = draft();
  if (!p && greetWait()) return `<section class="wrap hero first"><div><h1>正在取你的记录</h1><p>第一次打开会很快。</p></div><svg class="fig" id="hero" aria-hidden="true"></svg></section>`;
  if (!p) return `<section class="wrap hero first"><div><h1>先排一个<br>适合你的计划</h1><p>选几样，就能排出一周练什么。${store.alone ? "记录只存在你这个浏览器里。" : ""}</p><div class="row"><button type="button" class="btn main big" data-a="begin">开始排</button><button type="button" class="btn big" data-a="nav:moves">先看看动作</button></div></div><svg class="fig" id="hero" aria-hidden="true"></svg></section>`;
  const t = today(), nx = nextDay(), did = doneOn(t);
  let head, ids, btn = "", ws = [];
  const cd = weekLogs().filter((l) => l.kind === "cardio"), co = cardioOf(p), cardio = co && cd.length < co.n && !cd.some((l) => l.date === t) ? co : null;
  if (d) { head = [`接着练<br>${esc(d.name)}`, `${d.items.reduce((a, x) => a + x.sets.filter((s) => s.done).length, 0)} 组已经记下。`]; ids = d.items.map((x) => x.id); ws = d.items.map((x) => { const w = x.sets.find((s) => s.w > 0)?.w; return w ? showW(w) : ""; }); btn = `<button type="button" class="btn main big" data-a="resume">接着练</button>`; }
  else if (did) { head = ["今天练完了", nx ? `下次练${esc(nx.name)}，哪天有空哪天练。` : ""]; ids = did.items.map((x) => x.id); ws = did.items.map((x) => { const w = x.sets.map((s) => s.w || 0); const m = (BY[x.id]?.assist ? Math.min : Math.max)(...w); return m ? showW(m) : ""; }); btn = `<button type="button" class="btn" data-a="stretch">做几个拉伸</button>`; }
  else if (nx) { head = [`接下来练<br>${esc(nx.name)}`, `${nx.items.length} 个动作，约 ${estMin(nx.items)} 分钟。`]; ids = nx.items.map((x) => x.id); ws = nx.items.map((x) => wText(x) || (canLoad(x.id, prof()) ? "没写重量" : "")); btn = `<button type="button" class="btn main big" data-a="start:${nx.id}">开始</button>${nx.items.some((x) => canLoad(x.id, prof())) ? `<button type="button" class="btn big" data-a="wday:${nx.id}">写重量</button>` : ""}`; }
  else { head = ["计划里还没有动作", ""]; ids = ["squat"]; btn = `<button type="button" class="btn main big" data-a="begin">重新排</button>`; }
  ui.heroIds = ids;
  const n = need(), eat = eatenToday();
  return `<section class="wrap hero"><div><h1>${head[0]}</h1><p>${head[1]}</p><div class="row">${btn}</div>${cardio && !d && !did ? `<p class="hand">今天不练力量，就${name(cardio.id)} ${cardio.min} 分钟。<button type="button" class="lnk" data-a="cardio:${cardio.id}:${cardio.min}">记一笔</button></p>` : ""}</div><figure><svg class="fig" id="hero" aria-hidden="true"></svg><figcaption class="hand" id="heroname"></figcaption></figure></section>
  <section class="band"><div class="wrap"><ul class="strip" aria-label="这次的动作">${ids.map((id, i) => `<li><button type="button" data-a="hero:${i}" aria-label="看${esc(name(id))}">${thumb(id)}<b>${esc(name(id))}</b>${ws[i] ? `<span class="w">${ws[i]}</span>` : ""}</button></li>`).join("")}</ul></div></section>
  <section class="wrap two"><div><h2>今天吃</h2>${n && !n.none ? `${meter(eat.p, n)}<div class="row"><button type="button" class="btn" data-a="nav:food">记吃的</button></div>` : `<p>${n?.none && n.none !== "miss" ? "看看一餐盘怎么搭。" : "填一下身高体重，算出每天要多少蛋白质。"}</p><div class="row"><button type="button" class="btn" data-a="nav:food">${n?.none && n.none !== "miss" ? "去看看" : "去算一下"}</button></div>`}</div>
  <div><h2>想换一个练</h2><div class="days">${p.days.map((x) => `<button type="button" class="btn small" data-a="start:${x.id}">${esc(x.name)}</button>`).join("")}<button type="button" class="btn small" data-a="free">自己选着练</button><button type="button" class="btn small" data-a="warmup">五分钟热身</button></div></div></section>`;
}
export function after() {
  const el = $("#hero"); if (!el) return;
  const ids = plan() ? ui.heroIds || ["squat"] : ["squat", "pushup", "band-row", "glute-bridge", "db-press"]; let k = 0, n = 0; const cap = $("#heroname");
  const nm = () => cap && (cap.textContent = name(ids[k]));
  const p = player(el, ids[0], { arrows: false, t: 0.2, loop: () => { if (++n % 2) return; k = (k + 1) % ids.length; p.set(ids[k]); nm(); } }); nm();
  ui.hero = { p, set: (i) => { k = i; n = 0; p.t = 0; p.set(ids[k]); p.play(!noMove()); nm(); } };
}
act.hero = (i) => { ui.hero?.set(+i); $("#hero")?.scrollIntoView({ block: "nearest", behavior: noMove() ? "auto" : "smooth" }); };
