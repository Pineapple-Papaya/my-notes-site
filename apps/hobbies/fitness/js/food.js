// 饮食：每天要多少、换成食物是什么、一周怎么吃
import { ui, act, render, prof, plan, diet, store, esc, today, go, change, nextDay, doneOn, draft, bodyList, weekLogs, name } from "./core.js";
import { $, $$, sheet, closeSheet, toast, stepper, ask, md, addDays } from "./ui.js";
import { calc, fill, sum, makeMenu, swapMeal, shopping, allowed, ACT, DGOAL, COOK, EXC } from "./diet.js";
import { FOODS, FOOD, CATS } from "./foods.js";
import { foodArt } from "./art.js";
import { KEYS, INFO, targets, msum, rich, gaps, score, per100, nice as mn } from "./micro.js";
import { split, load, trend, advise, cardioKcal } from "./fuel.js";
const tg = () => prof()?.goal || "health";
export const need = () => calc(diet(), tg());
const eaten = (d = today()) => store.get("eaten/items/" + d) || { date: d, items: [] };
export const eatenToday = () => sum(eaten().items.map((x) => [x.id, x.g]));
const R = Math.round, pct = (a, b) => Math.min(100, Math.max(0, (a / b) * 100));
export const meter = (p, n) => { const left = n.pMid - p; return `<div class="meter"><div class="track big"><i style="width:${pct(p, n.pMid)}%"></i></div><p><b>蛋白质 ${R(p)} 克</b>${left > 3 ? `，离 ${n.pMid} 克还差 ${R(left)} 克` : `，今天够了`}</p></div>`; };
const amt = (id, g) => { const f = FOOD[id], q = g / f.g, near = Math.round(q * 2) / 2; if (f.cat === "oil") return `${R(g)} 克`; const m = /^(一|两|半|三|六|八|二十|十来|三四|小半)(.+)$/.exec(f.unit); if (m && m[1] === "一" && near >= 0.5 && Math.abs(q - near) < 0.13) { const w = near === 0.5 ? "半" : near === 1 ? "一" : near === 2 ? "两" : near === Math.floor(near) ? near : null; if (w) return `${w}${m[2]}，约 ${R(g)} 克`; } return Math.abs(q - 1) < 0.13 ? `${f.unit}，约 ${R(g)} 克` : `${R(g)} 克`; };
const st = (f) => (["熟", "煮熟"].includes(f.st) ? "熟重" : f.st.startsWith("熟") ? f.st.replace("熟", "熟重") : f.st === "生" || f.st === "生粒" ? "生重" : f.st);
const fitem = (id, g, more = "") => { const f = FOOD[id]; return `<li>${foodArt(f)}<div><b>${f.name}</b><span class="soft">${amt(id, g)}${f.cat === "oil" || f.st === "液体" || f.st === "即食" ? "" : `（${st(f)}）`}</span></div>${more}</li>`; };
const PLATE = `<svg class="fig" viewBox="0 0 260 200" role="img" aria-label="一餐盘：一半蔬菜水果，四分之一主食，四分之一蛋白质"><circle class="p" cx="118" cy="104" r="84"/><path class="wash" d="M118 104V24A80 80 0 0 0 118 184Z"/><path class="wb" d="M118 104H198A80 80 0 0 0 118 24Z"/><path class="i" d="M118 19C168 18 204 58 203 104C203 152 166 189 118 189C70 189 33 152 33 104C33 58 70 20 119 19M118 24Q119 100 118 184M118 104Q160 105 198 104"/><text class="lab dk" x="74" y="100">蔬菜</text><text class="lab dk" x="74" y="118">水果</text><text class="lab dk" x="156" y="72">肉蛋豆</text><text class="lab dk" x="154" y="146">主食</text><path class="i" d="M224 54L228 96H246L250 54ZM226 66Q237 70 249 66"/><text class="lab dk" x="237" y="116">奶</text></svg>`;
function plateView(n) {
  return `<section class="wrap hero"><div><h1>一餐盘这样搭</h1><p>一半蔬菜水果，四分之一主食，四分之一肉蛋豆，再加一杯奶。</p><p class="care">${n.none === "age" ? "19 岁以下还在长身体，算式不适用，所以这里不给数字。" : "你的情况更适合按医生的安排来，所以这里不给数字。"}要吃多少，请问医生或营养师。</p><div class="row"><button type="button" class="btn" data-a="body">改我的情况</button></div></div>${PLATE}</section>
  <section class="band"><div class="wrap"><h2>肉蛋豆可以选这些</h2><div class="scroll"><div class="grid foods">${FOODS.filter((f) => ["meat", "fish", "egg", "milk", "soy", "bean"].includes(f.cat) && allowed(f.id, diet())).map((f) => `<div class="mv">${foodArt(f)}<b>${f.name}</b></div>`).join("")}</div></div></div></section>`;
}
export function view() {
  const n = need(), d = diet();
  if (n.none === "flag" || n.none === "age") return plateView(n);
  if (n.none) return `<section class="wrap hero"><div><h1>算出每天<br>要多少蛋白质</h1><p>填身高、体重这几样，就能换算成吃什么、吃多少。</p><div class="row"><button type="button" class="btn main big" data-a="body">开始算</button></div></div>${PLATE}</section>${convert(n)}`;
  const e = eaten(), s = eatenToday(), left = n.pMid - s.p, demo = [["egg", 100], ["milk", 258], ["chicken", 100], ["tofu", 180], ["rice", 150], ["bokchoy", 150]].filter(([id]) => allowed(id, d));
  return `<section class="wrap hero fd"><div><h1>每天约 ${n.pMid} 克<br>蛋白质</h1><p>${n.pLo} 到 ${n.pHi} 克都合适。分到每顿 20 到 40 克。</p><div class="row"><button type="button" class="btn" data-a="body">改我的情况</button></div>${n.asked === "cut" && n.thin ? `<p class="care">你现在的体重偏低，不适合再减，先按保持来算。</p>` : ""}${n.heavy ? `<p class="care">体重较大时，按体重算出来的蛋白质可能偏高，可以靠近 ${n.pLo} 克，也可以问问营养师。</p>` : ""}${n.old ? `<p class="care">65 岁以上，先和医生确认再调整饮食。</p>` : ""}
  <details class="fold small"><summary>看怎么算的，还有热量</summary><p class="soft">蛋白质按体重每公斤 ${tg() === "health" ? "0.8 到 1.4" : "1.4 到 2.0"} 克算${tg() === "health" ? "" : "，这是练力量的人常用的量"}。</p><table class="tb"><tr><td>一天的热量</td><td><b>${n.lo}–${n.hi}</b> 千卡</td></tr><tr><td>脂肪</td><td><b>${n.fLo}–${n.fHi}</b> 克</td></tr><tr><td>碳水</td><td>约 <b>${n.carb}</b> 克</td></tr><tr><td>蔬菜</td><td><b>300–500</b> 克</td></tr><tr><td>水果</td><td><b>200–350</b> 克</td></tr><tr><td>奶</td><td><b>300–500</b> 克</td></tr></table><p class="soft">热量用年龄、身高、体重和平时动得多不多估出来。${DGOAL[n.goal]}${n.goal === "gain" ? "，比保持体重多约 350 到 480 千卡。" : n.goal === "cut" ? `，比保持体重少最多 500 千卡，不会低于身体静息要用的 ${R(n.rmr / 10) * 10} 千卡。` : "，上下浮动一点很正常。"}两三周后看体重怎么变，再调。</p></details></div>
  <ul class="plate">${demo.map(([id, g]) => `<li>${foodArt(FOOD[id])}<span>${FOOD[id].name}</span><b>${R((FOOD[id].p * g) / 100)} 克</b></li>`).join("")}</ul></section>
  <section class="band"><div class="wrap two"><div><h2>今天吃了</h2>${meter(s.p, n)}<div class="row"><button type="button" class="btn main" data-a="addfood">加食物</button></div>${e.items.length ? `<div class="scroll short"><ul class="flist">${e.items.map((x, i) => fitem(x.id, x.g, `<span class="pr">${R((FOOD[x.id].p * x.g) / 100)} 克</span><button type="button" class="btn small" data-a="eatdel:${i}" aria-label="去掉${FOOD[x.id].name}">去掉</button>`)).join("")}</ul></div>` : ""}</div>
  <div>${left > 5 ? `<h2>还差的可以这样补</h2><ul class="fill">${fill(Math.min(left, 40), d, 3).map((o) => `<li><span class="pics">${o.items.map(([id]) => foodArt(FOOD[id])).join("")}</span><span>${o.items.map(([id, g]) => `${FOOD[id].name} ${amt(id, g)}`).join("，加")}</span><button type="button" class="btn small" data-a="eat:${o.items.map((x) => x.join("*")).join("_")}">吃了</button></li>`).join("")}</ul>${left > 40 ? `<p class="soft">一顿补 40 克左右就好，剩下的留给后面几顿。</p>` : ""}` : `<h2>今天够了</h2><p>多一点少一点都没关系，看一周的平均。</p>`}</div></div></section>
  ${fuelView(n)}${microView()}${menuView(n)}${convert(n)}`;
}
// ---------- 一周菜单 ----------
const menuGet = () => { try { return JSON.parse(store.get("menu")?.j || "null"); } catch { return null; } };
const menuPut = (m, msg) => change("menu", { j: JSON.stringify(m) }, msg);
// 菜单七天一轮，从今天排起，写日期不写周几
const wd = () => (new Date().getDay() + 6) % 7;
const roll = () => Array.from({ length: 7 }, (_, j) => [(wd() + j) % 7, ["今天", "明天", "后天"][j] || md(addDays(today(), j))]);
function menuView(n) {
  const m = menuGet(), d = diet();
  if (!m) return `<section class="wrap"><h2>一周吃什么</h2><p>按你的数字排好七天，每顿都能换。</p><div class="row"><button type="button" class="btn main" data-a="menunew">排一周菜单</button></div></section>`;
  const i = ui.md ?? wd(), x = m.days[i], stale = Math.abs(m.need.pMid - n.pMid) > 4 || Math.abs(m.need.mid - n.mid) > 90;
  return `<section class="wrap"><div class="t-head"><h2>一周吃什么</h2><div class="row"><button type="button" class="btn small" data-a="shop">采购清单</button><button type="button" class="btn small" data-a="menunew">重新排</button></div></div>${stale ? `<p class="care">你的数字变了，重新排一次会更准。</p>` : ""}
  <div class="tabs" role="tablist">${roll().map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === i}" class="chip ${k === i ? "on" : ""}" data-a="mday:${k}">${t}</button>`).join("")}</div>
  <p class="soft">这天蛋白质约 ${R(x.sum.p)} 克。${split(n, plan()?.days, d.w) ? `练力量那天，主食比不练那天多约 ${split(n, plan().days, d.w).rice} 克米饭的量。` : ""}</p>
  <ul class="meals">${x.meals.map((q, k) => { const t = sum(q.items); return `<li><details class="fold" data-g="meal${k}" ${ui.open["g-meal" + k] ? "open" : ""}><summary><span class="slot">${q.slot}</span><b>${esc(q.name)}</b><span class="soft">${R(t.p)} 克蛋白质</span></summary><ul class="flist">${q.items.map(([id, g]) => fitem(id, g)).join("")}</ul><div class="row"><button type="button" class="btn small" data-a="ate:${i}:${k}">吃了这顿</button><button type="button" class="btn small" data-a="mswap:${i}:${k}">换一顿</button></div></details></li>`; }).join("")}</ul>
  ${(d.exc || []).some((e) => ["soy", "gluten"].includes(e)) ? `<p class="care">酱油里有大豆和小麦，做菜和点餐时也要避开。</p>` : ""}${(d.exc || []).length ? `<p class="care">如果是过敏，包装食品要看配料表，在外面吃要问清楚用了什么。</p>` : ""}</section>`;
}
// ---------- 跟着训练吃 ----------
function fuelView(n) {
  const d = diet(), t = today(), p = plan(), f = split(n, p?.days, d.w); if (!f) return "";
  const did = doneOn(t), live = draft()?.date === t ? draft() : null, on = eaten().tr ? eaten().tr === "on" : !!(did || live);
  const items = did?.items || live?.items || nextDay()?.items || [], L = load(items), ca = weekLogs(t).filter((l) => l.kind === "cardio" && l.date === t), ck = R(ca.reduce((a, l) => a + cardioKcal(l.min, l.inten, d.w), 0) / 10) * 10;
  const since = d.adjAt || 0, tr = trend(bodyList().filter((b) => (b.at || 0) >= since)), ad = advise(tr, n.goal), per = R(n.pMid / (d.meals || 4) / 5) * 5, showB = prof()?.showBody !== false;
  return `<section class="band"><div class="wrap two"><div><h2>跟着训练吃</h2><div class="chips"><button type="button" class="chip ${on ? "on" : ""}" aria-pressed="${on}" data-a="tr:on">今天练力量</button><button type="button" class="chip ${on ? "" : "on"}" aria-pressed="${!on}" data-a="tr:off">今天不练</button></div>
  <ul class="nums"><li><b>${on ? f.on : f.rest}</b><span>千卡</span></li><li><b>${on ? f.cOn : f.cRest}</b><span>克碳水</span></li><li><b>${n.pMid}</b><span>克蛋白质</span></li></ul>
  <p>练的那天比不练的那天多约 ${f.x} 千卡，差不多多吃 ${f.rice} 克米饭。蛋白质每天一样，不练那天肌肉也在长。</p>${ck >= 200 ? `<p>今天的有氧多用了约 ${ck} 千卡，多吃一份主食补上。</p>` : ""}</div>
  <div><h2>${on ? "练前练后" : "不练这天"}</h2>${on ? `<ul class="plain dotl"><li>练前两三小时：一份主食，加 ${per} 克左右蛋白质。</li><li>练后两小时内：吃一顿正餐，或者一杯奶加两个蛋。</li><li>${L.big ? `这次${L.mus}有 ${L.sets} 组，量比较大，练前那份主食别省。` : L.sets ? `这次${L.mus}最多，${L.sets} 组。平时吃饱就够，不用专门多吃碳水。` : "平时吃饱就够。"}</li></ul>` : `<ul class="plain dotl"><li>主食少一点，菜和水果多一点。</li><li>蛋白质照样吃够，每次 ${per} 克左右，隔三到五个小时吃一次。</li></ul>`}
  ${ad ? `<div class="card adj"><p><b>体重每周${tr.kg >= 0 ? "涨" : "掉"} ${Math.abs(Math.round(tr.kg * 100) / 100)} 公斤</b></p><p>${ad.why}。</p>${ad.d ? `<div class="row"><button type="button" class="btn" data-a="adj:${ad.d}">按这个调</button></div>` : ""}</div>` : showB ? `<p class="soft">一周记两次体重，记满两周，这里会告诉你该多吃还是少吃。</p><div class="row"><button type="button" class="btn small" data-a="weigh">记体重</button></div>` : ""}${n.adj ? `<p class="soft">已经按体重变化${n.adj > 0 ? "多" : "少"}了 ${Math.abs(n.adj)} 千卡。<button type="button" class="lnk" data-a="adj:0">改回原来的</button></p>` : ""}</div></div></section>`;
}
act.tr = (v) => { const e = JSON.parse(JSON.stringify(eaten())); e.tr = v; store.put("eaten/items/" + today(), e); render(); };
act.adj = (v) => { const d = JSON.parse(JSON.stringify(diet())); if (+v) { d.adj = Math.max(-300, Math.min(400, (d.adj || 0) + +v)); d.adjAt = Date.now(); } else { delete d.adj; delete d.adjAt; } change("diet", d, +v ? "调好了，两周后再看体重" : "改回原来的了"); };
// ---------- 微量元素 ----------
const weekItems = (m) => m.days.flatMap((x) => x.meals.flatMap((q) => q.items));
function microView() {
  const d = diet(), t = targets(d), m = menuGet(), e = eaten().items, src = ui.mic === "menu" && m ? "menu" : ui.mic === "today" ? "today" : e.length || !m ? "today" : "menu";
  const { s, miss } = src === "menu" ? msum(weekItems(m).map(([id, g]) => [id, g / 7])) : msum(e.map((x) => [x.id, x.g])), any = src === "menu" || e.length;
  const G = any ? gaps(s, t, d) : [];
  return `<section class="wrap"><h2>维生素和矿物质</h2>${m ? `<div class="chips"><button type="button" class="chip ${src === "today" ? "on" : ""}" aria-pressed="${src === "today"}" data-a="mic:today">今天吃的</button><button type="button" class="chip ${src === "menu" ? "on" : ""}" aria-pressed="${src === "menu"}" data-a="mic:menu">菜单，平均每天</button></div>` : ""}
  <div class="two"><div class="bars mic">${KEYS.map((k) => { const q = pct(s[k], t[k].v); return `<button type="button" class="bar" data-a="mi:${k}" aria-label="${INFO[k].n}，${mn(k, s[k])}，每天 ${t[k].v} ${INFO[k].u}，看怎么补"><span>${INFO[k].n}</span><span class="track"><i class="${k === "vd" ? "b" : ""}" style="width:${q}%"></i></span><b>${any ? `${mn(k, s[k])} / ` : ""}${t[k].v} ${INFO[k].u}</b></button>`; }).join("")}<p class="soft">点一样，看哪些食物里多、要不要补。维生素 D 主要靠晒太阳，吃不满很正常。</p></div>
  <div>${any ? (G.length ? `<h3>${src === "today" ? "今天还差的" : "菜单里偏少的"}</h3><ul class="gap">${G.map((g) => `<li><b>${INFO[g.k].n}</b><span class="soft">还差 ${mn(g.k, g.left)} ${INFO[g.k].u}</span><div class="gp">${g.foods.map((f) => `<button type="button" class="mv" data-a="eat:${f.id}*${f.g}" aria-label="${FOOD[f.id].name}，记下吃了">${foodArt(FOOD[f.id])}<b>${FOOD[f.id].name}</b><span>${amt(f.id, f.g)}</span><em>＋${mn(g.k, f.v)}</em></button>`).join("")}</div></li>`).join("")}</ul><p class="soft">选一种就好，点一下会记到今天吃的里。</p>` : `<h3>都差不多够了</h3><p>吃得很杂，不用补剂。</p>`) : `<h3>先记今天吃的</h3><p>或者排一周菜单，就能看到哪样不够、吃什么补。</p>`}
  ${any && KEYS.some((k) => miss[k]) ? `<p class="soft">有些食物没查到${[...new Set(KEYS.filter((k) => miss[k] && ["zn", "ca", "fe", "mg", "fol"].includes(k)).map((k) => INFO[k].n))].slice(0, 4).join("、") || "全部"}的数，所以这里会少算一点。</p>` : ""}<p class="soft">盐没有算进来。外卖、酱油、腌菜里很多，每天别超过 5 克盐。</p><div class="row"><button type="button" class="btn" data-a="supp">要不要吃补剂</button></div></div></div></section>`;
}
act.mic = (v) => { ui.mic = v; render(); };
act.mi = (k) => {
  const d = diet(), t = targets(d)[k], x = INFO[k], a = rich(k, d, 9), top = a[0]?.v || 1;
  sheet(x.n, `<p>${x.do}</p><p class="big">每天 ${t.v} ${x.u}${k === "fib" ? "以上" : ""}</p><h3>一份里最多的</h3><ul class="rich scroll">${a.map((f) => `<li>${foodArt(FOOD[f.id])}<div><b>${FOOD[f.id].name}</b><span class="soft">${amt(f.id, f.g)}</span><div class="track"><i style="width:${pct(f.v, Math.max(t.v, Math.min(top, t.v)))}%"></i></div></div><b class="pr">${mn(k, f.v)} ${x.u}</b></li>`).join("")}</ul><p>${x.eat}</p><h3>要不要吃补剂</h3><p>${x.sup}</p>${t.top ? `<p class="care">${k === "va" ? "动物性食物和补剂加起来，" : k === "vd" ? "" : "吃的和补的加起来，"}每天别超过 ${t.top} ${x.u}。</p>` : ""}`);
};
const SUPP = [
  ["蛋白粉", "方便，但不是必需", "它就是蛋白质。吃饭够了不用买，来不及吃饭时一勺大约顶一掌心鸡胸肉。"],
  ["一水肌酸", "可以试，证据最多", "每天 3 到 5 克，什么时间吃都行。对一组一组的力量训练有一点帮助，体重会先多一两公斤水。不吃也照样长肌肉。"],
  ["维生素 D", "很少晒太阳时考虑", "每天 10 微克左右，先验血更稳妥。"],
  ["铁、锌、钙", "先从吃的补", "铁一定要验了血再补。钙一次不超过 500 毫克。"],
  ["B12", "完全吃素时需要", "蔬菜和豆子里没有。"],
  ["复合维生素", "多数人用不上", "代替不了菜和水果，胡乱补没有好处。"],
  ["咖啡因", "对力量训练帮助不明显", "一天加起来别超过 400 毫克，下午晚些时候就别喝了，睡觉更要紧。"],
  ["大剂量维生素 C 和 E", "别吃", "可能反而拖慢训练的效果。"],
];
act.supp = () => sheet("要不要吃补剂", `<p>先把饭吃好，补剂只补真正缺的。</p><ul class="supp scroll tall">${SUPP.map(([a, b, c]) => `<li><b>${a}</b><span class="hand">${b}</span><p>${c}</p></li>`).join("")}</ul><p class="care">怀孕、有慢性病、肾不好，或者正在吃药，先问医生或药师。钙、铁、锌会影响甲状腺药和一些抗生素，要隔开几小时。买的时候找有第三方检测的。</p>`);
act.mday = (k) => { ui.md = +k; render(); };
act.menunew = () => { const n = need(); if (n.none) return body(); const d = { ...diet(), trainDays: [] }; const seed = (menuGet()?.seed || 0) + 1 + (new Date().getDate() % 5); 
  // 多排几份，挑维生素和矿物质最齐的一份
  const tt = targets(d), all = Array.from({ length: 8 }, (_, i) => makeMenu(d, n, seed + i * 13)).filter((x) => !x.fail), m = all.map((x) => [x, score(msum(weekItems(x).map(([id, g]) => [id, g / 7])).s, tt)]).sort((a, b) => b[1] - a[1])[0]?.[0] || { fail: 1 }; if (m.fail) return toast("不吃的东西选得太多，排不出七天。放宽一两样再试"); delete m.d; const had = menuGet(); menuPut(m, had ? "换了一份新菜单" : null); };
act.mswap = (i, k) => { const m = menuGet(), x = swapMeal(m, +i, +k, diet(), Date.now() % 9973); if (!x) return toast("没有别的可以换了"); m.days[+i].meals[+k] = x; m.days[+i].sum = sum(m.days[+i].meals.flatMap((q) => q.items)); ui.open["g-meal" + k] = true; menuPut(m, `换成了${x.name}`); };
act.shop = () => { const m = menuGet(), a = shopping(m); let c = ""; const big = (g) => (g >= 1000 ? `${Math.round(g / 100) / 10} 千克` : `${R(g / 10) * 10} 克`); sheet("一周采购清单", `<p class="soft">写着熟重的，买生的要多买一些，肉煮熟会缩水。</p><div class="scroll tall"><ul class="flist">${a.map(({ id, g }) => { const f = FOOD[id], h = f.cat !== c ? `<li class="gh"><h3>${CATS[(c = f.cat)]}</h3></li>` : ""; return `${h}<li>${foodArt(f)}<div><b>${f.name}</b><span class="soft">${big(g)}${f.st === "液体" || f.st === "即食" || f.cat === "oil" ? "" : `（${st(f)}）`}</span></div></li>`; }).join("")}</ul></div>`); };
const eatAdd = (list, msg) => { const e = JSON.parse(JSON.stringify(eaten())); for (const [id, g] of list) e.items.push({ id, g: +g }); change("eaten/items/" + today(), e, msg); };
act.ate = (i, k) => { const q = menuGet().days[+i].meals[+k]; eatAdd(q.items, `记下了${q.slot}`); };
act.eat = (s) => eatAdd(s.split("_").map((x) => x.split("*")), "记下了");
act.eatdel = (i) => { const e = JSON.parse(JSON.stringify(eaten())), [x] = e.items.splice(+i, 1); change("eaten/items/" + today(), e, `去掉了${FOOD[x.id].name}`); };

// ---------- 换算 ----------
function foodGrid(q, attr) { const d = diet(); return Object.entries(CATS).filter(([k]) => k !== "oil").map(([k, t]) => { const a = FOODS.filter((f) => f.cat === k && (!q || f.name.includes(q))); return a.length ? `<h3>${t}</h3><div class="grid foods">${a.map((f) => `<button type="button" class="mv ${allowed(f.id, d) ? "" : "no"}" ${attr}="${f.id}">${foodArt(f)}<b>${f.name}</b><span>${f.unit} <em>${Math.round((f.p * f.g) / 10) / 10} 克</em></span></button>`).join("")}</div>` : ""; }).join("") || "<p>没有这种食物。</p>"; }
function convert() {
  const g = ui.want ?? 30, d = diet();
  return `<section class="band"><div class="wrap"><h2>蛋白质换成食物</h2><label class="want">想补 <b id="wv">${g}</b> 克<input type="range" id="want" min="5" max="50" step="5" value="${g}" aria-label="想补多少克蛋白质"></label><ul class="fill big" id="wl">${fillHtml(g, d)}</ul>
  <details class="fold" data-g="foods" ${ui.open["g-foods"] ? "open" : ""}><summary><span>每种食物有多少蛋白质</span><span class="soft">${FOODS.length - 1} 种</span></summary><input type="search" id="fq" placeholder="搜食物" aria-label="搜食物"><div class="scroll tall" id="fg">${foodGrid("", "data-food")}</div></details></div></section>`;
}
const fillHtml = (g, d) => fill(g, d, 6).map((o) => `<li><span class="pics">${o.items.map(([id]) => foodArt(FOOD[id])).join("")}</span><span>${o.items.map(([id, x]) => `${FOOD[id].name} ${amt(id, x)}`).join("，加")}</span></li>`).join("");
// 这一份里哪几样比较多
const good = (id) => { if (need().none) return ""; const t = targets(diet()), a = KEYS.map((k) => [k, ((per100(id, k) || 0) * FOOD[id].g) / 100 / t[k].v]).filter(([, r]) => r >= 0.12).sort((x, y) => y[1] - x[1]).slice(0, 3); return a.length ? `<p class="soft">${a.map(([k, r]) => `${INFO[k].n}有一天的 ${r > 1 ? "全部" : R(r * 100) + "%"}`).join("，")}</p>` : ""; };
const info = (id) => { const f = FOOD[id]; const k = f.g / 100; sheet(f.name, `<div class="fi">${foodArt(f)}<div><p class="big">${f.unit}约 ${f.g} 克</p><p><b>蛋白质 ${Math.round(f.p * k * 10) / 10} 克</b></p>${good(id)}</div></div><details class="fold small"><summary>看每 100 克</summary><table class="tb"><tr><td>状态</td><td>${f.st}</td></tr><tr><td>蛋白质</td><td>${f.p} 克</td></tr><tr><td>碳水</td><td>${f.c} 克</td></tr><tr><td>脂肪</td><td>${f.f} 克</td></tr><tr><td>热量</td><td>${f.kcal} 千卡</td></tr>${KEYS.map((q) => [q, per100(id, q)]).map(([q, v]) => `<tr><td>${INFO[q].n}</td><td>${v == null ? "没查到" : `${mn(q, v)} ${INFO[q].u}`}</td></tr>`).join("")}</table></details><div class="row"><button type="button" class="btn main" id="fa">今天吃了</button><button type="button" class="btn" id="fh">${(diet().hate || []).includes(id) ? "菜单里可以有它" : "菜单里别放它"}</button></div>`, (b) => { $("#fa", b).onclick = () => portion(id); $("#fh", b).onclick = () => { const d = JSON.parse(JSON.stringify(diet())), h = new Set(d.hate || []); h.has(id) ? h.delete(id) : h.add(id); d.hate = [...h]; closeSheet(); change("diet", d, h.has(id) ? `以后菜单不放${f.name}` : `菜单里可以有${f.name}了`); }; }); };
function portion(id) { const f = FOOD[id]; sheet(f.name, `<div class="fi">${foodArt(f)}<div><p>${f.unit}约 ${f.g} 克</p><p><b id="pg"></b></p></div></div><div class="chips" id="pc">${[0.5, 1, 1.5, 2].map((k) => `<button type="button" class="chip" data-x="${k}">${k === 0.5 ? "半份" : k === 1 ? "一份" : k === 2 ? "两份" : "一份半"}</button>`).join("")}</div><div class="f"><span>克</span>${stepper("p-g", f.g, { name: "克数" })}</div><div class="row"><button type="button" class="btn main" id="po">记下</button></div>`, (b) => { const i = $("#p-g", b), t = () => { const v = parseFloat(i.value) || 0; $("#pg", b).textContent = `蛋白质 ${Math.round((f.p * v) / 10) / 10} 克`; }; t(); i.oninput = t; b.addEventListener("stepped", t); $("#pc", b).onclick = (e) => { const x = e.target.closest("[data-x]"); if (x) { i.value = R(f.g * +x.dataset.x); t(); } }; $("#po", b).onclick = () => { const v = parseFloat(i.value); if (!(v > 0 && v <= 3000)) return i.focus(); closeSheet(); eatAdd([[id, R(v)]], `记下了${f.name}`); }; }); }
act.addfood = () => sheet("加食物", `<input type="search" id="aq" placeholder="搜食物" aria-label="搜食物"><div class="scroll tall" id="ag">${foodGrid("", "data-food")}</div>`, (b) => { $("#aq", b).oninput = (e) => ($("#ag", b).innerHTML = foodGrid(e.target.value.trim(), "data-food")); $("#ag", b).onclick = (e) => { const t = e.target.closest("[data-food]"); if (t) portion(t.dataset.food); }; });
export function after() {
  const w = $("#want"); if (w) w.oninput = () => { ui.want = +w.value; $("#wv").textContent = w.value; $("#wl").innerHTML = fillHtml(+w.value, diet()); };
  const q = $("#fq"); if (q) { q.oninput = () => ($("#fg").innerHTML = foodGrid(q.value.trim(), "data-food")); $("#fg").onclick = (e) => { const t = e.target.closest("[data-food]"); if (t) info(t.dataset.food); }; }
  $$("#app details[data-g]").forEach((d) => (d.ontoggle = () => (ui.open["g-" + d.dataset.g] = d.open)));
}
// ---------- 我的情况 ----------
export function body() {
  const d = diet(), rad = (k, o, v) => `<div class="chips" data-r="${k}">${o.map(([x, t]) => `<button type="button" class="chip ${String(v) === String(x) ? "on" : ""}" aria-pressed="${String(v) === String(x)}" data-v="${x}">${t}</button>`).join("")}</div>`;
  const mul = (k, o, v) => `<div class="chips" data-m="${k}">${o.map(([x, t]) => `<button type="button" class="chip ${v.includes(x) ? "on" : ""}" aria-pressed="${v.includes(x)}" data-v="${x}">${t}</button>`).join("")}</div>`;
  const spec = [...(d.veg ? ["veg"] : []), ...(d.lactose ? ["lactose"] : []), ...(d.exc || [])];
  sheet("我的情况", `<div class="form"><fieldset><legend>有没有下面任何一种情况？</legend><p>怀孕或哺乳，肾病等慢性病，正在吃影响饮食的药，或者吃东西这件事让你很困扰。</p>${rad("flag", [["1", "有"], ["0", "没有"]], d.flag == null ? "" : d.flag ? 1 : 0)}</fieldset>
  <div id="bf"><div class="cols"><label class="f"><span>年龄</span><input id="b-age" inputmode="numeric" value="${esc(d.age ?? "")}"></label><label class="f"><span>身高（厘米）</span><input id="b-h" inputmode="decimal" value="${esc(d.h ?? "")}"></label><label class="f"><span>体重（公斤）</span><input id="b-w" inputmode="decimal" value="${esc(d.w ?? "")}"></label></div>
  <fieldset><legend>算式里用的性别</legend>${rad("sex", [["f", "女"], ["m", "男"]], d.sex)}</fieldset><fieldset><legend>平时动得多吗</legend>${rad("act", ACT.map((x, i) => [i, x[0]]), d.act)}</fieldset><fieldset><legend>想要</legend>${rad("goal", Object.entries(DGOAL), d.goal || "keep")}</fieldset><fieldset><legend>主要在哪吃</legend>${rad("cook", Object.entries(COOK), d.cook || "canteen")}</fieldset><fieldset><legend>一天吃几次</legend>${rad("meals", [[3, "3 顿"], [4, "3 顿加 1 次加餐"], [5, "3 顿加 2 次加餐"]], d.meals || 4)}</fieldset></div>
  <fieldset><legend>不吃什么</legend>${mul("spec", [["veg", "吃素（吃蛋奶）"], ["lactose", "喝奶不舒服"], ...Object.entries(EXC)], spec)}</fieldset></div><p class="care" id="be" hidden></p><div class="row"><button type="button" class="btn main" id="bs">算一下</button></div><p class="soft">${store.alone ? "只存在这个浏览器里，不会上传。" : "只存在你自己的空间里，别人打开看不到。"}</p>`, (b) => {
    const v = { flag: d.flag == null ? null : d.flag ? "1" : "0", sex: d.sex, act: d.act, goal: d.goal || "keep", cook: d.cook || "canteen", meals: d.meals || 4, spec: new Set(spec) };
    const tog = () => ($("#bf", b).hidden = v.flag === "1"); tog();
    b.addEventListener("click", (e) => { const t = e.target.closest("[data-v]"); if (!t) return; const r = t.closest("[data-r]"), m = t.closest("[data-m]"); if (r) { v[r.dataset.r] = t.dataset.v; $$("[data-v]", r).forEach((x) => { x.classList.toggle("on", x === t); x.setAttribute("aria-pressed", x === t); }); tog(); } if (m) { const x = t.dataset.v; v.spec.has(x) ? v.spec.delete(x) : v.spec.add(x); t.classList.toggle("on", v.spec.has(x)); t.setAttribute("aria-pressed", v.spec.has(x)); } });
    $("#bs", b).onclick = () => {
      const er = (m) => { const x = $("#be", b); x.hidden = false; x.textContent = m; x.scrollIntoView({ block: "nearest" }); };
      if (v.flag == null) return er("先答第一个问题。");
      const nd = { ...d, flag: v.flag === "1", cook: v.cook, meals: +v.meals, veg: v.spec.has("veg"), lactose: v.spec.has("lactose"), exc: [...v.spec].filter((x) => EXC[x]) };
      // 答了「有」就不留身体数据
      if (nd.flag) { for (const k of ["age", "h", "w", "sex", "act", "goal", "adj", "adjAt"]) delete nd[k]; }
      else {
        const age = +$("#b-age", b).value, h = +$("#b-h", b).value, w = +$("#b-w", b).value;
        if (!(age >= 10 && age <= 100)) return er("年龄填 10 到 100 之间的数。");
        if (!(h >= 120 && h <= 230)) return er("身高用厘米，比如 170。"); if (!(w >= 30 && w <= 250)) return er("体重用公斤，比如 60。");
        if (v.sex == null || v.act == null) return er("性别和平时动得多不多，也要选一下。");
        if (v.goal !== d.goal) { delete nd.adj; delete nd.adjAt; }
        Object.assign(nd, { age: Math.floor(age), h, w, sex: v.sex, act: +v.act, goal: v.goal });
      }
      const o = need(), n = calc(nd, tg()); closeSheet();
      const mp = store.get("menu"); store.put("diet", nd);
      const same = JSON.stringify([d.exc, d.veg, d.lactose, d.cook, d.meals]) === JSON.stringify([nd.exc, nd.veg, nd.lactose, nd.cook, nd.meals]);
      if (n.none) { if (mp) store.del("menu"); }
      else if (mp && !same) { const m = makeMenu({ ...nd, trainDays: [] }, n, (JSON.parse(mp.j).seed || 1) + 1); if (m.fail) { store.del("menu"); } else { delete m.d; store.put("menu", { j: JSON.stringify(m) }); } }
      if (!o.none && !n.none && o.pMid !== n.pMid) toast(`蛋白质从每天 ${o.pMid} 克变成 ${n.pMid} 克`, "用回原来的", () => { store.put("diet", d); mp && store.put("menu", mp); render(); }, 10000);
      go("food"); scrollTo(0, 0);
    };
  });
}
act.body = body;
// 记了新体重：问要不要重新算
export function weightChanged(w) { const d = diet(); if (d.flag || !d.w || Math.abs(d.w - w) < 0.5) return; const o = need(), nd = { ...d, w }, n = calc(nd, tg()); if (o.none || n.none) return; ask("饮食也按新体重算？", `蛋白质从每天约 ${o.pMid} 克变成 ${n.pMid} 克。`, "重新算", () => change("diet", nd, "按新体重算好了")); }
