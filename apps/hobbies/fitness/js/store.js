// 存记录：先存本机，连上后存到这个网页里只有本人能读的空间（data/users/<本人>/…）。
// 放在笔记网站上时没有那块空间，就只存在浏览器里。
// 一条一份，改过才写；没写上的留在待补存里，连上自动补。
const KEY = "fit-v1";
export const alone = "alone" in (globalThis.document?.documentElement?.dataset || {}); // 放在笔记网站上：只存在这个浏览器里
export const docs = {};            // 路径 → 数据，例如 profile、plan、logs/items/abc
let out = {};                      // 还没存上去的：路径 → 数据，null 表示删掉
let blind = new Set();             // 没读到云端之前写的单份文件，等读到后再决定用哪份
let uid = null, db = null, synced = false, tries = 0, timer = 0, flushing = false, lastErr = null;
const subs = new Set();
export const status = { s: "wait" }; // wait 正在取 | ok 已保存 | saving | offline | local | error
const LISTS = ["logs", "body", "eaten"];
export const onChange = (f) => (subs.add(f), () => subs.delete(f));
const tell = (kind, path) => { for (const f of subs) try { f(kind, path); } catch (e) { console.error(e); } };
const setS = (s) => { if (status.s !== s) { status.s = s; tell("status"); } };
const clean = (v) => JSON.parse(JSON.stringify(v));
function keep() { if (alone) out = {}; try { localStorage.setItem(KEY, JSON.stringify({ uid, docs, out, blind: [...blind] })); return true; } catch { return false; } }
export function boot() {
  try { const o = JSON.parse(localStorage.getItem(KEY) || "null"); if (o) { Object.assign(docs, o.docs || {}); out = o.out || {}; uid = o.uid || null; blind = new Set(o.blind || []); } } catch {}
  connect();
  // 同一个浏览器开了两页：另一页改了，这页跟着换，免得把旧的写回去
  if (alone && typeof addEventListener === "function") addEventListener("storage", (e) => { if (e.key !== KEY) return; let o = null; try { o = JSON.parse(e.newValue || "null"); } catch {} for (const k in docs) delete docs[k]; Object.assign(docs, o?.docs || {}); tell("remote"); });
}
// ---------- 备份 ----------
const SAFE = /^(profile|plan|diet|menu)$|^(logs|body|eaten)\/items\/[\w-]{1,40}$/;
export const backup = () => JSON.stringify({ app: "fit", v: 1, at: Date.now(), docs: Object.fromEntries(Object.entries(docs).filter(([k]) => SAFE.test(k))) });
// 只收认识的几样；标签符号去掉，编号里只留字母数字
const tidy = (v, k = "") => (typeof v === "string" ? (/^(id|lid|dayId|move|date)$/.test(k) ? v.replace(/[^\w-]/g, "") : v.replace(/[<>]/g, "")) : Array.isArray(v) ? v.map((x) => tidy(x, k)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).filter(([q]) => /^[\w-]{1,40}$/.test(q)).map(([q, x]) => [q, tidy(x, q)])) : v);
export function readBackup(text) {
  let o; try { o = JSON.parse(text); } catch { return null; }
  if (o?.app !== "fit" || typeof o.docs !== "object" || !o.docs) return null;
  const r = {}; for (const [k, v] of Object.entries(o.docs)) if (SAFE.test(k) && v && typeof v === "object" && !Array.isArray(v)) r[k] = k === "menu" ? menuTidy(v) : tidy(v);
  for (const k in r) if (!r[k] || (k === "plan" && !Array.isArray(r[k].days)) || (k.startsWith("logs/") && r[k].kind !== "cardio" && !Array.isArray(r[k].items))) delete r[k];
  return Object.keys(r).length ? r : null;
}
const menuTidy = (v) => { try { const m = tidy(JSON.parse(v.j)); return Array.isArray(m.days) ? { j: JSON.stringify(m) } : null; } catch { return null; } };
export const get = (p) => docs[p];
export const list = (name) => Object.keys(docs).filter((k) => k.startsWith(name + "/items/")).map((k) => docs[k]);
export function put(p, v) {
  docs[p] = v; out[p] = clean(v);
  if (!synced && !p.includes("/")) blind.add(p);
  if (!keep()) status.nolocal = true;
  tell("doc", p); flush();
}
// 正在改、还没写的：先占住，免得云端旧的那份盖回来
export const hold = (p) => { if (docs[p]) out[p] = docs[p]; };
export function del(p) { delete docs[p]; out[p] = null; keep(); tell("doc", p); flush(); }
const full = (p) => `data/users/${uid}/${p}`;
async function connect() {
  if (alone) return setS("local");
  const c = globalThis.claude;
  if (!c?.use) { setS("local"); return; }
  const t = setTimeout(() => { if (!synced) setS("offline"); }, 10000);
  try {
    const [d, u] = await Promise.all([c.use("db"), c.use("user")]);
    if (!d || !u) { clearTimeout(t); setS("local"); return; }
    const id = await u.id();
    if (!id) { clearTimeout(t); setS("local"); return; }
    // 同一个浏览器换了人登录：别把前一个人的东西带过去
    if (uid && uid !== id) { for (const k in docs) delete docs[k]; out = {}; blind.clear(); }
    uid = id; db = d; keep();
    const need = new Set(["root", ...LISTS]);
    const done = (k) => { need.delete(k); if (!need.size && !synced) { synced = true; clearTimeout(t); setS("ok"); tell("synced"); flush(); } };
    const fail = (e) => { lastErr = e; clearTimeout(t); setS("offline"); };
    db.collection(`data/users/${uid}`).onSnapshot((s) => { merge("", s); if (!s.metadata?.fromCache) done("root"); }, fail);
    for (const L of LISTS) db.collection(`data/users/${uid}/${L}/items`).onSnapshot((s) => { merge(L + "/items/", s); if (!s.metadata?.fromCache) done(L); }, fail);
  } catch (e) { lastErr = e; clearTimeout(t); setS("offline"); }
}
const conflicts = {};
function merge(prefix, snap) {
  const cache = !!snap.metadata?.fromCache, seen = new Set(); let changed = false;
  for (const d of snap.docs || []) {
    const p = prefix + d.id; seen.add(p);
    if (!d.exists) continue;
    const v = clean(d.data());
    if (p in out) {
      if (blind.has(p) && !cache) { conflicts[p] = out[p]; delete out[p]; blind.delete(p); docs[p] = v; changed = true; tell("conflict", p); }
      continue;
    }
    if (JSON.stringify(docs[p]) !== JSON.stringify(v)) { docs[p] = v; changed = true; }
  }
  if (!cache) for (const k of Object.keys(docs)) { const mine = prefix ? k.startsWith(prefix) : !k.includes("/"); if (mine && !seen.has(k) && !(k in out)) { delete docs[k]; changed = true; } }
  if (!cache) for (const p of [...blind]) if (!prefix && !seen.has(p)) blind.delete(p);
  if (changed) { keep(); tell("remote"); }
}
export const takeConflict = (p) => { const v = conflicts[p]; delete conflicts[p]; return v; };
async function flush() {
  if (!db || !synced || flushing) { if (status.s === "ok" && Object.keys(out).length) setS("saving"); return; }
  flushing = true; clearTimeout(timer);
  try {
    let p;
    while ((p = Object.keys(out)[0])) {
      setS("saving");
      const v = out[p] && clean(out[p]), tag = JSON.stringify(v);
      if (v === null) await db.doc(full(p)).delete(); else await db.doc(full(p)).set(v);
      if (JSON.stringify(out[p]) === tag) { delete out[p]; blind.delete(p); }
      keep();
    }
    tries = 0; lastErr = null; setS("ok");
  } catch (e) {
    lastErr = e; tries++; setS(tries > 3 ? "error" : "offline");
    timer = setTimeout(() => { flushing = false; flush(); }, Math.min(60000, 2000 * 2 ** tries));
  }
  flushing = false;
}
if (typeof addEventListener === "function") addEventListener("online", () => { tries = 0; if (db) flush(); });
export const pending = () => Object.keys(out).length;
export const retry = () => { tries = 0; flushing = false; db ? flush() : connect(); };
export const statusText = () => ({ wait: "正在取你的记录", ok: "已保存", saving: "正在保存", offline: `没连上，先存在这台设备上${pending() ? `，还有 ${pending()} 条没存上去` : ""}`, local: alone ? "只存在这个浏览器里，不会上传。清掉浏览器数据就没了，隔一阵备份一次" : "这里没有登录，只能存在这台设备上", error: `有 ${pending()} 条没存上去，先留在这台设备上` })[status.s];
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
