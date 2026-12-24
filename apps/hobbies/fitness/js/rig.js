// 会动的小人：固定长度的骨架，手脚给目标点，肘和膝用反向运动学算，所以关节不会反折、四肢不会忽长忽短。
export const L = { thigh: 46, shin: 44, torso: 54, neck: 20, head: 11, ua: 32, fa: 30, foot: 18 };
const D = Math.PI / 180;
const r1 = (n) => Math.round(n * 10) / 10;
export const lerp = (a, b, t) => a + (b - a) * t;
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]) || 1e-6;
const unit = (v) => { const l = len(v); return [v[0] / l, v[1] / l]; };

// ---------- 姿势 ----------
// 两段肢体：从 a 到目标 t，长 l1、l2，side 决定往哪边弯。够不到就伸直，不拉长骨头。
export function ik(a, t, l1, l2, side) {
  let v = sub(t, a), d = len(v);
  const over = d - (l1 + l2);
  const u = unit(v);
  d = Math.min(l1 + l2 - 0.2, Math.max(Math.abs(l1 - l2) + 0.6, d));
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const n = [u[1] * side, -u[0] * side];
  const m = add(add(a, u, x), n, h);
  return { m, e: add(a, u, d), over };
}
export function mix(a, b, t) {
  if (a === b || b === undefined) return a;
  if (a === undefined) return b;
  if (typeof a === "number") return lerp(a, b, t);
  if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], t));
  if (typeof a === "object") { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = mix(a[k], b[k], t); return o; }
  return a;
}
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
export function poseAt(m, t) {
  t = ((t % 1) + 1) % 1;
  if (m.fn) return m.fn(t);
  const K = m.keys;
  let i = 0;
  while (i < K.length - 1 && t >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1] || [1, K[0][1]];
  return mix(a[1], b[1], ease((t - a[0]) / (b[0] - a[0] || 1)));
}

// 侧面：p.h 髋，p.a 躯干角（0 直立，正数往右倾，-90 仰卧头在左，90 俯卧头在右）
export function solve(p) {
  if (p.v === "front") return solveFront(p);
  const up = [Math.sin(p.a * D), -Math.cos(p.a * D)], fr = [Math.cos(p.a * D), Math.sin(p.a * D)];
  const hip = p.h, sh = add(hip, up, L.torso);
  const ha = (p.hd ?? p.a) * D, hu = [Math.sin(ha), -Math.cos(ha)], hf = [Math.cos(ha), Math.sin(ha)];
  const head = add(sh, hu, L.neck);
  const hip2 = add(hip, [3, -1]), sh2 = add(sh, [3, -1]);
  const as = p.as ?? 1, ls = p.ls ?? 1;
  const f1 = p.f1, f2 = p.f2 ?? add(p.f1, [7, -2]);
  const h1 = p.h1, h2 = p.h2 ?? add(p.h1, [6, -2]);
  const l1 = ik(hip, f1, L.thigh * ls, L.shin * ls, p.k1 ?? 1), l2 = ik(hip2, f2, L.thigh * ls, L.shin * ls, p.k2 ?? p.k1 ?? 1);
  const a1 = ik(sh, h1, L.ua * as, L.fa * as, p.e1 ?? -1), a2 = ik(sh2, h2, L.ua * as, L.fa * as, p.e2 ?? p.e1 ?? -1);
  const mid = add(add(hip, up, L.torso * 0.5), fr, -(p.sc ?? 0));
  return {
    v: "side", up, fr, hip, sh, head, hu, hf, mid, hip2, sh2,
    k1: l1.m, f1: l1.e, k2: l2.m, f2: l2.e, e1: a1.m, h1: a1.e, e2: a2.m, h2: a2.e,
    ft1: p.ft1 ?? 0, ft2: p.ft2 ?? p.ft1 ?? 0, face: p.face,
    over: Math.max(l1.over, l2.over, a1.over, a2.over),
  };
}
// 正面或背面：左右镜像。arm / leg = [上段向外的角度, 下段的角度, 上段缩短, 下段缩短]；也可以给 hand 目标点
function solveFront(p) {
  const c = p.h, a = (p.a ?? 0) * D, up = [Math.sin(a), -Math.cos(a)], rt = [Math.cos(a), Math.sin(a)];
  const top = add(c, up, L.torso - 4), head = add(top, up, L.neck + 3);
  const J = { v: "front", sad: p.sad, back: !!p.back, up, rt, hip: c, sh: top, head, hu: up, S: {}, over: 0 };
  for (const s of [1, -1]) {
    const S = {};
    S.hip = add(c, rt, 8 * s); S.sh = add(top, rt, 16.5 * s);
    const leg = (s > 0 ? p.legR : p.legL) ?? p.leg ?? [4, 2];
    const seg = (o, ang, l) => add(o, [Math.sin(ang * D) * s, Math.cos(ang * D)], l);
    S.k = seg(S.hip, leg[0], L.thigh * (leg[2] ?? 1)); S.f = seg(S.k, leg[1], L.shin * (leg[3] ?? 1));
    S.ftScale = p.toe ?? 1;
    const hand = (s > 0 ? p.handR : p.handL) ?? p.hand;
    if (hand) {
      const q = ik(S.sh, [c[0] + hand[0] * s, hand[1]], L.ua * (p.as ?? 1), L.fa * (p.as ?? 1), (p.e ?? 1) * -s);
      S.e = q.m; S.h = q.e; J.over = Math.max(J.over, q.over);
    } else {
      const arm = (s > 0 ? p.armR : p.armL) ?? p.arm ?? [6, 4];
      S.e = seg(S.sh, arm[0], L.ua * (arm[2] ?? 1)); S.h = seg(S.e, arm[1], L.fa * (arm[3] ?? 1));
    }
    J.S[s] = S;
  }
  J.h1 = J.S[1].h; J.h2 = J.S[-1].h; J.e1 = J.S[1].e; J.k1 = J.S[1].k; J.k2 = J.S[-1].k; J.f1 = J.S[1].f; J.f2 = J.S[-1].f;
  J.sh1 = J.S[1].sh; J.e2 = J.S[-1].e; J.sh2 = J.S[-1].sh;
  return J;
}

// ---------- 画 ----------
const P = (p) => `${r1(p[0])} ${r1(p[1])}`;
// 一段肢体：两头圆、中间鼓一点
function limb(a, b, ra, rb, bulge = 1) {
  const u = unit(sub(b, a)), n = [-u[1], u[0]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], rm = (ra + rb) / 2 + bulge;
  return `M${P(add(a, n, ra))}Q${P(add(m, n, rm))} ${P(add(b, n, rb))}A${rb} ${rb} 0 0 0 ${P(add(b, n, -rb))}Q${P(add(m, n, -rm))} ${P(add(a, n, -ra))}A${ra} ${ra} 0 0 0 ${P(add(a, n, ra))}Z`;
}
const disc = (c, r) => `M${r1(c[0] - r)} ${r1(c[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export { disc };
function smoothClosed(pts) {
  const n = pts.length; let d = `M${P(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], e = pts[(i + 2) % n];
    d += `C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`;
  }
  return d + "Z";
}
export function smooth(pts) {
  let d = `M${P(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${P([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${P([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${P(c)}`;
  }
  return d;
}
const layer = (d, cls = "p") => `<path class="o" d="${d}"/><path class="${cls}" d="${d}"/>`;
const fill = (d, cls) => `<path class="${cls}" d="${d}"/>`;
const ink = (d, cls = "") => `<path class="i ${cls}" pathLength="1" d="${d}"/>`;

function footD(f, ang, k = 1) {
  const c = Math.cos(ang * D), s = Math.sin(ang * D);
  const w = (x, y) => [f[0] + x * c - y * s, f[1] + x * s + y * c];
  return { d: smoothClosed([w(-5, 5.5), w(-6, 0), w(0, -4), w(7 * k, -1.5), w(15 * k, 2), w(15.5 * k, 5.8), w(5, 6)]), sole: `M${P(w(-5, 6))}L${P(w(15 * k, 6.2))}` };
}
function headSide(J) {
  const { head: c, hu: u, hf: f } = J, w = (x, y) => add(add(c, f, x), u, y);
  const neck = limb(J.sh, add(c, u, -6), 5.5, 5, 0);
  if (J.face === "front") return { neck, s: headFront(c, u, f, false) };
  let s = layer(disc(c, L.head));
  // 头发：后脑到额头一块墨色
  s += fill(`M${P(w(7.5, 7.5))}Q${P(w(5, 14))} ${P(w(-3, 13))}Q${P(w(-13, 11))} ${P(w(-12.3, -1))}Q${P(w(-12, -6))} ${P(w(-8, -7.6))}Q${P(w(-5.6, -3))} ${P(w(-3.4, 1.5))}Q${P(w(-1, 6.5))} ${P(w(7.5, 7.5))}Z`, "hair");
  s += fill(disc(w(6.2, 0.6), 1.25), "hair") + ink(`M${P(w(5.2, -5))}Q${P(w(7, -5.8))} ${P(w(8.6, -4.6))}`, "thin");
  return { neck, s };
}
function headFront(c, u, r, back, sad) {
  const w = (x, y) => add(add(c, r, x), u, y);
  let s = layer(disc(c, L.head));
  if (back) return s + fill(`M${P(w(-11, -2))}Q${P(w(-12.5, 12.5))} ${P(w(0, 12.6))}Q${P(w(12.5, 12.5))} ${P(w(11, -2))}Q${P(w(8, -7.5))} ${P(w(0, -7.6))}Q${P(w(-8, -7.5))} ${P(w(-11, -2))}Z`, "hair");
  s += fill(`M${P(w(-11, 0.5))}Q${P(w(-12.5, 12.6))} ${P(w(0, 12.6))}Q${P(w(12.5, 12.6))} ${P(w(11, 0.5))}Q${P(w(8, 6.5))} ${P(w(1, 6))}Q${P(w(-6, 5.6))} ${P(w(-11, 0.5))}Z`, "hair");
  return s + fill(disc(w(-4, -0.5), 1.25) + disc(w(4, -0.5), 1.25), "hair") + ink(sad ? `M${P(w(-2.6, -6.4))}Q${P(w(0, -4.8))} ${P(w(2.6, -6.4))}` : `M${P(w(-2.6, -5.2))}Q${P(w(0, -6.8))} ${P(w(2.6, -5.2))}`, "thin");
}
// 沿着一段肢体的一侧铺一条肌肉色块
function strip(a, b, n, t0, t1, off, w) {
  const u = sub(b, a), q = (t, o) => add(add(a, u, t), n, o), tm = (t0 + t1) / 2;
  return smoothClosed([q(t0, off), q(tm, off + w), q(t1, off), q(tm, off - w)]);
}
const front = (a, b) => { const u = unit(sub(b, a)); return [u[1], -u[0]]; };

function torsoSide(J) {
  const at = (t) => { const a = J.hip, b = J.mid, c = J.sh; const k = 1 - t; return [k * k * a[0] + 2 * k * t * (2 * b[0] - (a[0] + c[0]) / 2) + t * t * c[0], k * k * a[1] + 2 * k * t * (2 * b[1] - (a[1] + c[1]) / 2) + t * t * c[1]]; };
  const rs = [[0, 11, 9.5], [0.25, 9, 9.5], [0.5, 8.5, 9.5], [0.75, 10, 11.5], [1, 9, 9]];
  const F = [], B = [];
  rs.forEach(([t, b, f], i) => {
    const p = at(t), q = at(Math.min(1, t + 0.05)), o = at(Math.max(0, t - 0.05)), n = front(q, o);
    F.push(add(p, n, f)); B.push(add(p, n, -b));
  });
  const topp = add(J.sh, J.up, 6), bot = add(J.hip, J.up, -10);
  return { d: smoothClosed([bot, ...F, topp, ...B.reverse()]), at };
}

export function drawSide(J, o = {}) {
  const M = new Set(o.mus || []), out = [];
  const T = torsoSide(J), H = headSide(J);
  const legFar = limb(J.hip2, J.k2, 8.5, 6.4, 1.4) + limb(J.k2, J.f2, 6.2, 4.4, 1.6), ff = footD(J.f2, J.ft2);
  const armFar = limb(J.sh2, J.e2, 5.6, 4.6, 0.8) + limb(J.e2, J.h2, 4.6, 3.6, 0.6) + disc(J.h2, 4.4);
  if (o.back) out.push(o.back);
  out.push(layer(armFar, "pf"), o.farHand || "", layer(ff.d, "shoe"), layer(legFar, "pf"), fill(limb(J.hip2, mixP(J.hip2, J.k2, 0.55), 8.5, 7.6, 1), "wash"));
  if (o.mid0) out.push(o.mid0);
  out.push(layer(H.neck));
  out.push(layer(T.d));
  // 躯干上的肌肉
  const tm = [], hipS = J.hip, shS = J.sh, n = J.fr;
  const strT = (t0, t1, off, w) => tm.push(strip(hipS, shS, add(n, [0, 0]), t0, t1, off, w));
  if (M.has("chest")) strT(0.52, 0.95, 5.5, 4.4);
  if (M.has("abs")) strT(0.08, 0.55, 5.4, 3.4);
  if (M.has("oblique")) strT(0.12, 0.55, 0, 4.6);
  if (M.has("back")) strT(0.35, 0.92, -4.6, 4.2);
  if (M.has("upper")) strT(0.62, 1.04, -4.6, 3.6);
  if (M.has("low")) strT(0.05, 0.45, -5.2, 3);
  if (tm.length) out.push(fill(tm.join(""), "m"));
  out.push(H.s);
  if (o.mid1) out.push(o.mid1);
  // 近侧腿
  const foot = footD(J.f1, J.ft1), leg = limb(J.hip, J.k1, 9.5, 6.8, 1.6) + limb(J.k1, J.f1, 6.6, 4.6, 1.8);
  out.push(layer(foot.d, "shoe"), layer(leg), fill(disc(J.hip, 9.2), "p"));
  const nt = front(J.hip, J.k1), ns = front(J.k1, J.f1), lm = [];
  if (M.has("quad")) lm.push(strip(J.hip, J.k1, nt, 0.12, 0.92, 4, 3.4));
  if (M.has("ham")) lm.push(strip(J.hip, J.k1, nt, 0.16, 0.95, -4, 3.2));
  if (M.has("glute")) lm.push(disc(add(add(J.hip, J.fr, -4.5), J.up, -1.5), 6.4));
  if (M.has("hipflex")) lm.push(disc(add(add(J.hip, J.fr, 5.5), J.up, 0), 5));
  if (M.has("calf")) lm.push(strip(J.k1, J.f1, ns, 0.06, 0.66, -2.8, 3));
  out.push(fill(limb(J.hip, mixP(J.hip, J.k1, 0.56), 9.4, 8.6, 1), "wash"));
  if (lm.length) out.push(fill(lm.join(""), "m"));
  { const q = mixP(J.hip, J.k1, 0.56), k = 9.3; out.push(ink(`M${P(add(q, nt, k))}Q${P(add(q, unit(sub(J.k1, J.hip)), 2.4))} ${P(add(q, nt, -k))}`, "thin")); }
  if (o.mid2) out.push(o.mid2);
  // 近侧手臂
  const arm = limb(J.sh, J.e1, 6.4, 5, 0.9) + limb(J.e1, J.h1, 5, 3.9, 0.8) + disc(J.h1, 4.7);
  if (o.nearEq0) out.push(o.nearEq0);
  out.push(layer(arm), fill(disc(J.sh, 5.4), "p"));
  const na = front(J.sh, J.e1), am = [];
  if (M.has("shoulder")) am.push(disc(J.sh, 6));
  if (M.has("biceps")) am.push(strip(J.sh, J.e1, na, 0.2, 0.98, 2.4, 2.6));
  if (M.has("triceps")) am.push(strip(J.sh, J.e1, na, 0.12, 0.98, -2.4, 2.6));
  if (M.has("forearm")) am.push(strip(J.e1, J.h1, front(J.e1, J.h1), 0.05, 0.75, 0, 3.4));
  if (am.length) out.push(fill(am.join(""), "m"));
  if (o.fore) out.push(o.fore);
  return out.join("");
}
const mixP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export { mixP };

export function drawFront(J, o = {}) {
  const M = new Set(o.mus || []), out = [], w = (x, y) => add(add(J.hip, J.rt, x), J.up, y), bk = J.back;
  if (o.back) out.push(o.back);
  const arms = [], legs = [], mm = [];
  for (const s of [1, -1]) {
    const S = J.S[s];
    const ft = smoothClosed([[S.f[0] - 5, S.f[1] + 1], [S.f[0] + s * 2, S.f[1] - 4], [S.f[0] + 5.5 + (s > 0 ? 3 : 0), S.f[1] + 1.5], [S.f[0] + s * 3.5 + 5, S.f[1] + 6], [S.f[0] + s * 3.5 - 5, S.f[1] + 6]]);
    legs.push(layer(ft, "shoe") + layer(limb(S.k, S.f, 6.6, 4.6, 1.8) + limb(S.hip, S.k, 9, 6.9, 1.2)) + fill(limb(S.hip, mixP(S.hip, S.k, 0.55), 9, 8, 1), "wash"));
    const m = [];
    const out1 = [s, 0];
    if (!bk && M.has("quad")) m.push(strip(S.hip, S.k, out1, 0.15, 0.9, 0.5, 5));
    if (!bk && M.has("adduct")) m.push(strip(S.hip, S.k, out1, 0.12, 0.8, -4.5, 3.4));
    if (!bk && M.has("hipout")) m.push(strip(S.hip, S.k, out1, -0.1, 0.42, 5, 3.4));
    if (bk && M.has("ham")) m.push(strip(S.hip, S.k, out1, 0.3, 0.95, 0, 4.8));
    if (bk && M.has("glute")) m.push(disc(add(S.hip, [0, 1]), 7.4));
    if (bk && M.has("calf")) m.push(strip(S.k, S.f, out1, 0.05, 0.65, 0, 4.4));
    if (!bk && M.has("hipflex")) m.push(disc(add(S.hip, [0, -3]), 4.6));
    legs.push(m.length ? fill(m.join(""), "m") : "");
    arms.push(layer(limb(S.sh, S.e, 6.4, 5, 0.8) + limb(S.e, S.h, 5, 3.9, 0.8) + disc(S.h, 4.7)));
    const a = [], na = [s, 0];
    if (M.has("shoulder")) a.push(disc(S.sh, 6.2));
    if (!bk && M.has("biceps")) a.push(strip(S.sh, S.e, na, 0.25, 0.98, 0, 3.8));
    if (bk && M.has("triceps")) a.push(strip(S.sh, S.e, na, 0.2, 0.98, 0, 3.9));
    if (M.has("forearm")) a.push(strip(S.e, S.h, na, 0.05, 0.75, 0, 3.4));
    arms.push(a.length ? fill(a.join(""), "m") : "");
  }
  const T = smoothClosed([w(-9, -9), w(-13, 0), w(-11.5, 16), w(-14, 32), w(-19, 46), w(-14, 54), w(0, 56), w(14, 54), w(19, 46), w(14, 32), w(11.5, 16), w(13, 0), w(9, -9), w(0, -11)]);
  if (o.armsBehind) out.push(arms.join(""));
  out.push(legs.join(""), layer(limb(w(0, 50), w(0, 64), 5.6, 5.2, 0)), layer(T), fill(smoothClosed([w(-12, 6), w(0, 5), w(12, 6), w(13, 0), w(9, -9), w(0, -11), w(-9, -9), w(-13, 0)]), "wash"));
  if (!bk && M.has("chest")) mm.push(smoothClosed([w(2, 38), w(8, 34), w(15, 38), w(13, 47), w(2, 47)]), smoothClosed([w(-2, 38), w(-8, 34), w(-15, 38), w(-13, 47), w(-2, 47)]));
  if (!bk && M.has("abs")) mm.push(smoothClosed([w(-6, 31), w(0, 32), w(6, 31), w(5.5, 14), w(0, 9), w(-5.5, 14)]));
  if (M.has("oblique")) mm.push(smoothClosed([w(8, 30), w(12, 28), w(11, 12), w(7, 14)]), smoothClosed([w(-8, 30), w(-12, 28), w(-11, 12), w(-7, 14)]));
  if (bk && M.has("back")) mm.push(smoothClosed([w(2, 34), w(9, 42), w(16, 38), w(12, 24), w(4, 14)]), smoothClosed([w(-2, 34), w(-9, 42), w(-16, 38), w(-12, 24), w(-4, 14)]));
  if (bk && M.has("upper")) mm.push(smoothClosed([w(-13, 50), w(0, 56), w(13, 50), w(5, 38), w(0, 30), w(-5, 38)]));
  if (bk && M.has("low")) mm.push(smoothClosed([w(-5, 24), w(0, 26), w(5, 24), w(5, 9), w(0, 7), w(-5, 9)]));
  if (mm.length) out.push(fill(mm.join(""), "m"));
  if (bk) out.push(ink(`M${P(w(0, 44))}Q${P(w(0.8, 28))} ${P(w(0, 10))}`, "thin"));
  if (o.mid1) out.push(o.mid1);
  if (!o.armsBehind) out.push(arms.join(""), fill(disc(J.S[1].sh, 5.2) + disc(J.S[-1].sh, 5.2), M.has("shoulder") ? "none" : "p"));
  out.push(headFront(J.head, J.up, J.rt, bk, J.sad));
  if (o.fore) out.push(o.fore);
  return out.join("");
}
