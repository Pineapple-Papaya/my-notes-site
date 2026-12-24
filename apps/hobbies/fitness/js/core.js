// 各板块共用的状态和取数
import * as store from "./store.js";
import { BY, MOVES } from "./moves.js";
import { still, FIGS } from "./figs.js";
import { svg, ymd, esc, toast, monday, addDays } from "./ui.js";
import { toU, nice, suggest, canLoad } from "./plan.js";
export const ui = { open: {}, q: null, edit: null, sum: null };
export const act = {};                       // data-a="名字:参数" 点了就到这里
let _r = () => {}; export const setRender = (f) => (_r = f); export const render = () => _r();
export const prof = () => store.get("profile");
export const plan = () => store.get("plan");
export const draft = () => store.get("draft");
export const diet = () => store.get("diet") || {};
export const unit = () => prof()?.unit || "kg";
export const logs = () => store.list("logs").sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (b.at || 0) - (a.at || 0)));
export const lifts = () => logs().filter((l) => l.kind !== "cardio");
export const hist = (id, before) => lifts().filter((l) => !before || l.id !== before).flatMap((l) => l.items.filter((x) => x.id === id && x.sets?.length).map((x) => ({ ...x, date: l.date, at: l.at || 0 })));
export const bodyList = () => store.list("body").sort((a, b) => (a.date < b.date ? -1 : 1));
export const showW = (kg) => `${nice(toU(kg, unit()))} ${unit()}`;
export const go = (h) => { if (location.hash === "#" + h) render(); else location.hash = h; };
const cache = {};
export const thumb = (id, cls = "fig") => (cache[id + cls] ??= svg(still(id), cls));
export const name = (id) => BY[id]?.name || "已去掉的动作";
export const holdU = (id) => (BY[id]?.hold ? "秒" : "次");
export const doseText = (it) => `${it.sets} 组，每组 ${it.lo}–${it.hi} ${holdU(it.id)}${BY[it.id]?.side ? "，左右都做" : ""}`;
// 下一次用多重：你定过、之后还没练过，就按你定的；练过了就按上次的表现算
export function target(it) {
  const h = hist(it.id), s = suggest(it, h, prof(), unit());
  if (it.w > 0 && !(h[0]?.at > (it.wAt || 0))) return { ...s, w: it.w, r: s.w === it.w ? s.r : it.lo, mine: 1, harder: null, why: `按你定的 ${showW(it.w)}，每组 ${it.lo} 到 ${it.hi} ${holdU(it.id)}` };
  return s;
}
export const wText = (it) => { const t = canLoad(it.id, prof()) ? target(it).w : 0; return t > 0 ? (BY[it.id].assist ? "助力 " : "") + showW(t) : ""; };
// 改了可以撤回：先留一份旧的
export function change(path, next, msg) { const old = store.get(path) ? JSON.parse(JSON.stringify(store.get(path))) : null; next === null ? store.del(path) : store.put(path, next); if (msg) toast(msg, "撤回", () => { old ? store.put(path, old) : store.del(path); render(); }); render(); }
export const today = () => ymd();
// 按顺序练：上次练到哪一个，接下来就是它后面那个。自己选着练、换计划以前练的不算
export function nextDay() {
  const p = plan(); if (!p?.days.length) return null;
  const l = lifts().find((x) => (x.at || 0) >= (p.made || 0) && p.days.some((d) => d.id === x.dayId));
  return p.days[l ? (p.days.findIndex((d) => d.id === l.dayId) + 1) % p.days.length : 0];
}
export const CARDIO = ["walk", "jog", "cycling", "jump-rope", "incline-walk", "elliptical", "rower", "stairs"];
export const cardioOf = (p) => (p?.cardio?.length ? { id: p.cardio[0].id, min: p.cardio[0].min, n: p.cardio.length } : null);
export const doneOn = (date) => lifts().find((l) => l.date === date);
export const weekLogs = (date = today()) => { const a = monday(date), b = addDays(a, 7); return logs().filter((l) => l.date >= a && l.date < b); };
export { esc, store, BY, MOVES, FIGS };
