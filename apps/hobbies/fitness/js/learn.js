// 图解：八张看图就懂的说明，和依据
import { act, esc, thumb, ui, go } from "./core.js";
import { $, $$, svg, player } from "./ui.js";
import { solve, drawSide, drawFront, frame, FIGS, floor, dbEnd, dbBar, plate, ln, box, smooth, disc, arrowD } from "./figs.js";
const I = (d, c = "") => `<path class="i ${c}" pathLength="1" d="${d}"/>`, W = (d, c = "wash") => `<path class="${c}" d="${d}"/>`, T = (x, y, s, c = "") => `<text class="lab dk ${c}" x="${x}" y="${y}">${s}</text>`;
const at = (id, t, x, y, k, o = {}) => `<g transform="translate(${x} ${y}) scale(${k})">${o.bare ? frame(id, t, { arrows: false }).svg.replace(/^<path[^>]*\/>/, "") : frame(id, t, { arrows: false, ...o }).svg}</g>`;
const S = (w, h, body, label = "") => `<svg class="fig" viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'} focusable="false">${body}</svg>`;
const stairs = (n, cur) => { let s = "", x = 14, y = 170; for (let i = 0; i < n; i++) { const up = i % 5 === 4; s += W(`M${x} ${y}H${x + 24}V178H${x}Z`, i <= cur ? "wash" : "none") + I(ln([x, y], [x + 24, y]) + ln([x + 24, y], [x + 24, y - (up ? 30 : 8)])); x += 24; y -= up ? 30 : 8; } return s; };
const CARD = {
  first: () => S(260, 180, at("chair-squat", 0.4, -22, 40, 0.66) + at("db-press", 0.43, 108, 50, 0.62)),
  weight: () => S(260, 180, at("curl", 0.24, 10, 4, 0.85) + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => I(disc([196 + (i % 5) * 0, 160 - i * 14], 5), i > 7 ? "" : "c") + (i > 7 ? "" : W(disc([196, 160 - i * 14], 5), "m"))).join("")),
  add: () => S(260, 180, stairs(9, 5) + at("goblet-squat", 0, 90, 20, 0.45, { bare: 1 })),
  rest: () => S(260, 180, at("glute-bridge", 0, 0, 40, 0.7) + I("M196 30H232V130H196ZM206 24H222V30") + W("M198 74H230V128H198Z", "m")),
  warm: () => S(260, 180, at("arm-circles", 0.2, 0, 10, 0.8) + I("M200 60q8 -10 0 -20q-8 -10 0 -20M216 60q8 -10 0 -20q-8 -10 0 -20M232 60q8 -10 0 -20q-8 -10 0 -20", "c")),
  sore: () => S(260, 180, `<g transform="translate(-30 4) scale(.82)">${drawFront(solve({ v: "front", h: [90, 100], leg: [6, 3], arm: [16, 10] }), { mus: ["quad", "chest"] })}</g>` + `<g transform="translate(80 4) scale(.82)">${drawFront(solve({ v: "front", h: [90, 100], leg: [6, 3], arm: [16, 10], sad: 1 }), {})}${I("M112 142l8 -8l-3 9l8 -3l-7 7l9 3l-10 1l4 8l-8 -6l-4 8l0 -9l-9 1l8 -5Z", "c")}</g>`),
  stop: () => S(260, 180, `<g transform="translate(20 4) scale(.82)">${drawFront(solve({ v: "front", h: [100, 100], leg: [6, 3], armR: [20, 14], armL: [30, 236, 0.95, 0.75], sad: 1 }), {})}</g>` + W("M190 50L212 28H238L250 50V74L238 96H208L190 76Z", "m") + I("M190 50L210 28H236L252 48V74L236 96H208L190 76ZM222 44V68M222 78v1", "bold")),
  week: () => S(260, 180, at("walk", 0.02, -6, 20, 0.75) + [0, 1, 2, 3, 4, 5, 6].map((i) => box(150 + i * 14, 150 - [40, 0, 60, 0, 50, 0, 40][i], 9, [40, 1, 60, 1, 50, 1, 40][i], "wash")).join("")),
};
export const TOPICS = [["first", "第一个月怎么练"], ["weight", "重量怎么选"], ["add", "什么时候加重"], ["rest", "组间歇多久"], ["warm", "五分钟热身"], ["sore", "酸和痛怎么分"], ["stop", "哪些情况马上停"], ["week", "一周动多少"]];
export const list = () => `<section class="wrap"><h1>图解</h1><div class="grid topics">${TOPICS.map(([k, t]) => `<a class="mv" href="#l-${k}">${CARD[k]()}<b>${t}</b></a>`).join("")}</div>${basis()}</section>`;
const wrap = (k, body) => `<section class="wrap ldet"><p><button type="button" class="lnk" data-a="nav:learn">回到图解</button></p><h1>${TOPICS.find((x) => x[0] === k)[1]}</h1>${body}</section>`;
const RIR = [["一次也做不动了", "太重，或者太累。平时不用练到这里，动作容易变形。"], ["还能再做 1 次", "很吃力。有经验以后，最后一组可以这样。"], ["还能再做 2 次", "刚刚好。多数时候就停在这里。"], ["还能再做 3 次", "也很好，刚开始练先停在这里。"], ["还能再做 5 次以上", "太轻了。下一组加一点重量，或多做几次。"]];
const TALK = [["能唱歌", "轻松活动。比坐着好，再走快一点就更好。", "walk"], ["能说话，唱不了歌", "中等强度。一周加起来 150 到 300 分钟。", "walk"], ["只能说几个词", "高强度。一周 75 到 150 分钟就够，1 分钟顶中等的 2 分钟。", "jog"]];
const V = {
  first: () => wrap("first", `<p>先把动作学会，重量慢慢来。</p><ol class="steps4">${[["第 1 周", "每个动作 2 组，用很轻的重量，记住动作的样子。", "chair-squat", 0.4], ["第 2 周", "还是 2 组。能稳稳做完，再找到有点吃力的重量。", "goblet-squat", 0.4], ["第 3 周", "开始记次数。每次争取比上次多 1 次。", "db-row", 0.43], ["第 4 周", "做到 12 次还有余力的动作，加一点重量。", "db-press", 0.43]].map(([a, b, id, t]) => `<li>${S(260, 208, frame(id, t, { arrows: true }).svg)}<h3>${a}</h3><p>${b}</p></li>`).join("")}</ol><p class="care">缺一两次没关系，接着练下一次就好。坚持来比哪次练得狠更要紧。</p>`),
  weight: () => wrap("weight", `<div class="md-top"><div class="stage"><svg class="fig big" id="lp" aria-hidden="true"></svg></div><div><p>做完一组，问自己还能标准地再做几次。</p><label class="want"><b id="rl"></b><input type="range" id="rr" min="0" max="4" value="2" aria-label="还能再做几次"></label><div class="reps" id="rd"></div><p class="big2" id="rt2"></p><p class="soft">刚开始练时会估不准，多记几次就准了。</p></div></div>`),
  add: () => wrap("add", `<p>先加次数，再加重量，像上楼梯。</p><div class="stair" id="st"></div><label class="want">第 <b id="sn">1</b> 次练<input type="range" id="sr" min="0" max="11" value="0" aria-label="第几次练"></label><p class="big2" id="ss"></p><p>每组都做到最多的次数，而且最后一组还能再做 1 次，就加 2% 到 10%。加完次数会掉下来，这很正常。</p><p class="care">连着两次做不到最少的次数，就减一成，把动作做标准再往上走。</p>`),
  rest: () => wrap("rest", `<div class="tri">${[["45 秒", "平板支撑、死虫这些", "plank", 0], ["1 到 1 分半", "大多数动作。想长肌肉，歇够 1 分钟比急着做更好", "db-row", 0.43], ["3 分钟", "深蹲、硬拉、卧推，重量很大的时候", "deadlift", 0.06]].map(([a, b, id, t], i) => `<article>${S(260, 208, frame(id, t, { arrows: false }).svg)}<div class="track big"><i style="width:${[25, 50, 100][i]}%"></i></div><h3>${a}</h3><p>${b}。</p></article>`).join("")}</div><p>时间到了还喘得厉害，就再歇一会儿。歇久一点不会白练。</p>`),
  warm: () => wrap("warm", `<div class="md-top"><div class="stage"><svg class="fig big" id="lp" aria-hidden="true"></svg></div><div><p>五个动作，每个一分钟，做完身体微微发热就好。</p><ol class="plain num5">${["快走", "手臂绕环", "猫牛式", "摆腿", "臀桥"].map((x) => `<li>${x}</li>`).join("")}</ol><div class="row"><button type="button" class="btn main big" data-a="warmup">开始跟着做</button><button type="button" class="btn big" data-a="stretch">练完做拉伸</button></div><p class="soft">练重的动作之前，先用轻的重量做一两组。拉伸放在练完，每个停 30 秒左右，不要弹。</p></div></div>`),
  sore: () => wrap("sore", `<div class="cmp"><article><h2>正常的酸</h2>${S(260, 200, `<g transform="translate(40 -4)">${drawFront(solve({ v: "front", h: [90, 104], leg: [6, 3], arm: [16, 10] }), { mus: ["quad", "chest", "shoulder"] })}</g>`)}<ul><li>闷闷的，一大片</li><li>两边差不多</li><li>练完一两天最明显，几天就退</li><li>活动开会舒服一点</li></ul><p class="hand">可以动，换别的部位练，或者轻一点。</p></article><article><h2>受伤的痛</h2>${S(260, 200, `<g transform="translate(40 -4)">${drawFront(solve({ v: "front", h: [90, 104], leg: [6, 3], arm: [16, 10], sad: 1 }), {})}${I("M112 146l9 -9l-3 10l9 -3l-8 8l10 3l-11 1l4 9l-9 -7l-4 9l0 -10l-10 1l9 -6Z", "c")}</g>`)}<ul><li>尖的、突然的，在一个点</li><li>肿、发青、变形</li><li>发麻、烧灼、使不上力</li><li>超过 3 天还影响活动</li></ul><p class="care">停下来，去看医生。</p></article></div><p class="care">痛得比想象中厉害得多，还没力气、尿像浓茶或可乐，可能是肌肉严重损伤，马上去医院。</p>`),
  stop: () => wrap("stop", `<div class="alarm"><h2>停下来，马上打急救电话</h2><ul><li>胸口疼、发紧、像压着东西</li><li>疼或发沉窜到脖子、肩、背或手臂</li><li>喘不上气，跟运动量对不上</li><li>头晕、要晕倒，或突然没力气</li><li>心慌一直不停，心跳乱</li></ul><p>中国大陆 120，美国 911，欧洲多数国家 112。</p></div><h2>停下来，今天不练了</h2><ul class="plain dotl"><li>关节里刺痛，或越做越疼</li><li>突然听到响声，接着疼或肿</li><li>发麻、发软</li><li>恶心、冒冷汗，歇了也不好</li></ul><p>疼不是练到位的意思。有慢性病、怀孕、刚做过手术，先问医生能不能练。</p>`),
  week: () => wrap("week", `<div class="md-top"><div class="stage"><svg class="fig big" id="lp" aria-hidden="true"></svg></div><div><p>边动边试一下，你还能不能说话。</p><label class="want"><b id="tl"></b><input type="range" id="tr" min="0" max="2" value="1" aria-label="还能不能说话"></label><p class="big2" id="tt"></p></div></div><h2>一周凑起来的样子</h2><ul class="wk7">${[["第 1 天", "力量", 0], ["第 2 天", "快走 40 分", 1], ["第 3 天", "力量", 0], ["第 4 天", "快走 40 分", 1], ["第 5 天", "休息", 2], ["第 6 天", "骑车 70 分", 1], ["第 7 天", "休息", 2]].map(([d, t, k]) => `<li class="k${k}"><em>${d}</em>${k === 0 ? thumb("goblet-squat") : k === 1 ? thumb(d === "第 6 天" ? "cycling" : "walk") : `<span class="blank"></span>`}<b>${t}</b></li>`).join("")}</ul><p>从哪天开始都行，前后也能对调。力量每周至少 2 天。有氧一次走 10 分钟也算，加起来就行。</p>`),
};
export const detail = (k) => (V[k] ? V[k]() : list());
export function after(k) {
  const lp = $("#lp");
  if (k === "weight") {
    const p = player(lp, "curl", { arrows: false }), r = $("#rr");
    const f = () => { const v = +r.value; $("#rl").textContent = RIR[v][0]; $("#rt2").textContent = RIR[v][1]; const left = [0, 1, 2, 3, 5][v]; $("#rd").innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < 10 - left ? "on" : ""}"></i>`).join(""); p.speed = [0.35, 0.55, 0.75, 0.95, 1.25][v]; };
    r.oninput = f; f();
  }
  if (k === "warm") { const ids = ["walk", "arm-circles", "cat-cow", "leg-swing", "glute-bridge"]; let i = 0, n = 0; const p = player(lp, ids[0], { loop: () => { if (++n % 3 === 0) p.set(ids[(i = (i + 1) % 5)]); } }); }
  if (k === "week") { const p = player(lp, "walk", { arrows: false }), r = $("#tr"); const f = () => { const v = +r.value; $("#tl").textContent = TALK[v][0]; $("#tt").textContent = TALK[v][1]; if (p.id !== TALK[v][2]) p.set(TALK[v][2]); p.speed = [0.6, 1, 1.15][v]; }; r.oninput = f; f(); }
  if (k === "add") {
    const r = $("#sr"), steps = [[10, 8], [10, 9], [10, 10], [10, 11], [10, 12], [11, 8], [11, 9], [11, 10], [11, 11], [11, 12], [12, 8], [12, 9]];
    const f = () => { const v = +r.value; const W0 = 40, pts = steps.map(([w, n], i) => [20 + i * W0, 196 - (n - 8) * 14 - (w - 10) * 74]); let s = ""; pts.forEach(([x, y], i) => { s += (i <= v ? W(`M${x} ${y}H${x + W0}V214H${x}Z`, i === v ? "wb" : "wash") : "") + I(ln([x, y], [x + W0, y]) + (pts[i + 1] ? ln([x + W0, y], [x + W0, pts[i + 1][1]]) : ""), i > v ? "soft" : ""); if (i <= v) s += T(x + W0 / 2, y + 17, steps[i][1] + " 次"); }); s += I(ln([10, 214], [510, 214]), "soft"); const [x, y] = pts[v]; s += `<g transform="translate(${x - 12} ${y - 87}) scale(.45)">${drawSide(solve({ h: [80, 95], a: 2, f1: [81, 184], h1: [100, 62] }), { fore: dbEnd([102, 62]) })}</g>`; $("#st").innerHTML = `<svg class="fig" viewBox="0 -30 520 250" role="img" aria-label="加次数和加重量的台阶">${s}</svg>`; $("#sn").textContent = v + 1; const [w, n] = steps[v]; $("#ss").textContent = `${w} 公斤，每组 ${n} 次${n === 12 ? "，下次加重" : v && steps[v - 1][1] === 12 ? "，重量加了，次数回到 8" : ""}`; };
    r.oninput = f; f();
  }
}
const SRC = [
  ["练多少、多重、多少组", [["ACSM 力量训练建议（2026 更新）", ""], ["ACSM 力量训练进阶模型（2009）", ""], ["Pelland 等，每周组数与长肌肉的元回归（预印本）", ""], ["Remmert 等，一次练多少组（预印本）", ""], ["世界卫生组织身体活动指南", "https://www.who.int/news-room/fact-sheets/detail/physical-activity"]]],
  ["组间歇多久", [["Singer 等，2024，组间休息与肌肉增长的元分析", ""]]],
  ["能不能说话判断强度", [["美国 CDC：测量运动强度", ""]]],
  ["酸、痛和要停下的情况", [["Mass General Brigham：酸痛还是受伤", ""], ["UMass Memorial Health：运动时的危险信号", ""], ["美国 CDC / NIOSH：横纹肌溶解", ""]]],
  ["蛋白质要多少", [["国际运动营养学会 2017 立场声明", ""], ["加拿大卫生部膳食参考摄入量", ""]]],
  ["一天多少热量", [["Mifflin–St Jeor 公式，活动系数按联合国粮农组织", ""], ["Slater 等，2019，增肌要多吃多少", ""]]],
  ["蔬菜、水果、奶和一餐的分配", [["中国居民膳食指南 2022（经新闻报道）", ""]]],
  ["练得多少和吃多少怎么配", [["2024 成人身体活动汇编：各种活动用多少热量", ""], ["Henselmans 等，2022，碳水对力量训练的作用", ""], ["Murphy 和 Koehler，热量不足时的力量训练", ""], ["Iraki 等，2019，增肌期吃多少、长多快", ""], ["Helms 等，2014，减脂期掉多快", ""]]],
  ["维生素和矿物质每天要多少", [["中国居民膳食营养素参考摄入量 2023（经新闻和学会文章）", ""], ["中国疾控中心周报：2022 到 2023 年成人吃够没有", ""], ["美国 NIH 膳食补充剂办公室：叶酸、B12、锌、运动补剂", ""]]],
  ["要不要吃补剂", [["国际奥委会 2018 运动补剂共识", ""], ["美国 NIH：运动和健身补剂", ""]]],
  ["食物里的维生素和矿物质", [["加拿大卫生部《常见食物营养值》", ""], ["美国农业部锌含量表", ""], ["英国食物成分表 CoFID 2021（经 Patient.info）", ""], ["中国食物成分表第六版（经查询网站转载）", ""]]],
  ["食物的数值", [["加拿大卫生部《常见食物营养值》", ""], ["美国 FDA 生蔬果和熟海鲜表", ""], ["中国食物成分表第六版（经查询网站转载）", ""], ["康健杂志大豆制品表", ""], ["联合国粮农组织东亚食物成分表", ""]]],
];
const basis = () => `<details class="fold" data-g="src"><summary><span>这些说法从哪来</span></summary><div class="scroll tall"><p>动作要领参考了哪里，写在每个动作的最下面。这里是一般知识，不能代替医生。</p><dl class="src">${SRC.map(([t, a]) => `<dt>${t}</dt>${a.map(([n]) => `<dd>${n}</dd>`).join("")}`).join("")}</dl><p class="soft">有争论的地方：每周组数越多长得越多，但每多一组的收获越来越小；同一块肌肉一次练到 11 组左右以后，再多的好处很难看出来。这两条来自还没正式发表的研究。组间歇多久对长肌肉影响不大，超过 1 分半就看不出差别了。想长肌肉要多吃多少，研究里也没有确切答案，这里取了偏保守的数。体重较大的人蛋白质怎么算，没有找到可靠的统一算法。练力量要不要多吃碳水也有争论：平时吃饱、一块肌肉一次不超过 10 组左右，多吃看不出好处；空腹练或者量更大，可能有一点用。每种食物里的维生素和矿物质，跟产地、品种和做法有关，这里只能当大概。</p></div></details>`;
