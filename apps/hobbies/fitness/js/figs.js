// 每个动作的姿势、器械、箭头，以及常见错误的姿势。文字在 moves.js。
import add from "./figs2.js";
import add3 from "./figs3.js";
import { poseAt, solve, drawSide, drawFront, smooth, disc, mix, mixP } from "./rig.js";

const r1 = (n) => Math.round(n * 10) / 10;
const P = (p) => `${r1(p[0])} ${r1(p[1])}`;
const ink = (d, c = "") => `<path class="i ${c}" pathLength="1" d="${d}"/>`;
const fill = (d, c) => `<path class="${c}" d="${d}"/>`;
const ln = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1.6, l * 0.014); const n = [-(b[1] - a[1]) / (l || 1), (b[0] - a[0]) / (l || 1)]; return `M${P(a)}Q${P([(a[0] + b[0]) / 2 + n[0] * k, (a[1] + b[1]) / 2 + n[1] * k])} ${P(b)}`; };
const poly = (...p) => p.slice(1).map((q, i) => ln(p[i], q)).join("");
const box = (x, y, w, h, c = "eq") => fill(`M${x} ${y + 0.8}L${x + w} ${y - 0.6}L${x + w + 0.8} ${y + h}L${x - 0.8} ${y + h + 0.6}Z`, c) + ink(ln([x - 1, y], [x + w + 1, y]) + ln([x + w, y - 1], [x + w, y + h + 1]) + ln([x + w + 1, y + h], [x - 1, y + h]) + ln([x, y + h + 1], [x, y - 1]));
export const arrowD = (pts) => {
  const a = pts.at(-2), b = pts.at(-1), t = Math.atan2(b[1] - a[1], b[0] - a[0]), k = 8;
  return smooth(pts) + `M${P([b[0] - k * Math.cos(t + 0.5), b[1] - k * Math.sin(t + 0.5)])}L${P(b)}L${P([b[0] - k * Math.cos(t - 0.55), b[1] - k * Math.sin(t - 0.55)])}`;
};
const floor = (y = 190, x0 = 8, x1 = 252) => ink(ln([x0, y], [x1, y + 0.6]), "soft");
// 器械
const plate = (c, r = 17) => fill(disc(c, r), "eqs") + ink(disc(c, r)) + ink(disc(c, r * 0.36), "thin") + fill(disc(c, 2), "hair");
const dbEnd = (c) => fill(disc(c, 8), "eqs") + ink(disc(c, 8)) + fill(disc(c, 2), "hair");
const dbBar = (c, ang = 0, k = 13) => { const u = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)], n = [-u[1], u[0]]; const q = (x, y) => P([c[0] + u[0] * x + n[0] * y, c[1] + u[1] * x + n[1] * y]); let s = ink(`M${q(-k, 0)}L${q(k, 0)}`); for (const e of [-1, 1]) { const a = e * (k - 5), b = e * (k + 3); const d = `M${q(a, -6.5)}L${q(b, -6)}L${q(b, 6)}L${q(a, 6.5)}Z`; s += fill(d, "eq2") + ink(d); } return s; };
const bench = (x0, x1, y, legs = true) => box(x0, y, x1 - x0, 7) + (legs ? ink(ln([x0 + 12, y + 7], [x0 + 9, 189]) + ln([x1 - 12, y + 7], [x1 - 9, 189])) : "");
const pad = (a, b, w = 7) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2]; const d = `M${P([a[0] + n[0], a[1] + n[1]])}L${P([b[0] + n[0], b[1] + n[1]])}L${P([b[0] - n[0], b[1] - n[1]])}L${P([a[0] - n[0], a[1] - n[1]])}Z`; return fill(d, "eq") + ink(d); };
const cable = (a, b, c = "") => ink(`M${P(a)}L${P(b)}`, "thin " + c);
const wall = (x, y0 = 20) => ink(ln([x, y0], [x + 0.5, 190])) + ink([0, 1, 2, 3, 4, 5].map((i) => `M${x + 2} ${y0 + 20 + i * 26}l7 -8`).join(""), "thin soft");
const barbellFront = (y, cx, hw = 74) => ink(ln([cx - hw - 12, y], [cx + hw + 12, y])) + [-1, 1].map((s) => box(cx + s * hw - 4, y - 18, 8, 36, "eq2")).join("");

const stand = (x = 118, o = {}) => ({ h: [x, 95], a: 2, f1: [x + 1, 184], h1: [x + 5, 101], ...o });
const S = (o) => solve(o);
// 正面：蹲到底时膝盖的位置
const fSquat = (cave, o = {}) => ({ v: "front", h: [130, 140], leg: cave ? [6, 24, 0.62, 0.42] : [50, -20, 0.62, 0.62], hand: [6, 104], as: 0.8, ...o });
const fStand = (o = {}) => ({ v: "front", h: [130, 96], leg: [5, 2], arm: [8, 5], ...o });

const F = {};
const def = (id, m) => (F[id] = { id, dur: 3.6, vb: [0, 0, 260, 208], ...m });

// ========== 蹲和腿 ==========
{ const top = { h: [134, 95], a: 3, f1: [136, 184], h1: [172, 84] }, bot = { h: [97, 138], a: 34, f1: [136, 184], h1: [182, 96] };
  const chair = () => ink(ln([68, 92], [70, 150]) + ln([70, 150], [66, 189]) + ln([110, 150], [113, 189])) + box(68, 148, 44, 6);
  def("chair-squat", { dur: 4.2, mus: ["quad", "glute"], keys: [[0, top], [0.42, bot], [0.52, bot], [0.86, top]], bg: chair, arrows: [[[88, 84], [74, 104], [72, 126]]],
    steps: [[0, "f1"], [0.2, "hip"], [0.46, "k1"], [0.7, "f1"]],
    bad: [{ at: 0.3, j: "k1", ok: fSquat(0), fig: fSquat(1) }, { at: 0.44, j: "head", set: { a: 58, h: [97, 138], h1: [196, 122] } }] }); }
{ const top = { h: [126, 95], a: 3, f1: [128, 184], h1: [160, 88] }, bot = { h: [100, 143], a: 36, f1: [128, 184], h1: [186, 98] };
  def("squat", { mus: ["quad", "glute"], keys: [[0, top], [0.5, bot], [0.56, bot], [0.9, top]], arrows: [[[76, 84], [66, 108], [68, 134]]],
    steps: [[0, "f1"], [0.22, "hip"], [0.52, "k1"], [0.74, "f1"]],
    bad: [{ at: 0.52, j: "k1", ok: fSquat(0), fig: fSquat(1) }, { at: 0.52, j: "f1", set: { f1: [131, 176], f2: [138, 174], ft1: 32, h: [107, 142], a: 30 } }, { at: 0.52, j: "mid", set: { sc: 11, a: 52, h1: [196, 122] } }] });
  const gt = { ...top, a: 2, h1: [146, 60] }, gb = { h: [104, 144], a: 22, f1: [128, 184], h1: [146, 112] };
  def("goblet-squat", { mus: ["quad", "glute", "abs"], keys: [[0, gt], [0.5, gb], [0.56, gb], [0.9, gt]], mid1: (J) => dbBar([J.h1[0] + 3, J.h1[1] + 6], 90, 10), arrows: [[[76, 84], [66, 108], [68, 134]]],
    steps: [[0, "h1"], [0.24, "hip"], [0.52, "k1"], [0.74, "f1"]],
    bad: [{ at: 0.52, j: "h1", set: { h1: [176, 118], a: 40 } }, { at: 0.52, j: "k1", ok: fSquat(0, { hand: [5, 108] }), fig: fSquat(1, { hand: [5, 108] }) }] });
  const bh = (p) => { const a = p.a * Math.PI / 180, sh = [p.h[0] + 54 * Math.sin(a), p.h[1] - 54 * Math.cos(a)]; return { ...p, e1: 1, as: 0.78, h1: [sh[0] - 7, sh[1] + 1], h2: [sh[0] - 3, sh[1] - 1] }; };
  const bt = bh({ h: [124, 95], a: 6, f1: [128, 184] }), bb = bh({ h: [101, 143], a: 40, f1: [128, 184], hd: 24 });
  const bar = (J) => plate([J.sh[0] - J.fr[0] * 7 - J.up[0] * 1, J.sh[1] - J.fr[1] * 7 - J.up[1] * 1], 18);
  def("back-squat", { mus: ["quad", "glute", "low"], keys: [[0, bt], [0.5, bb], [0.55, bb], [0.9, bt]], fg: bar, arrows: [[[72, 84], [62, 108], [64, 134]]],
    steps: [[0, "sh"], [0.24, "hip"], [0.52, "k1"], [0.74, "f1"]],
    bad: [{ at: 0.52, j: "k1", ok: fSquat(0, { hand: [30, 92], as: 0.62, eq: "bar" }), fig: fSquat(1, { hand: [30, 92], as: 0.62, eq: "bar" }) }, { at: 0.7, j: "hip", set: bh({ h: [100, 112], a: 66, f1: [128, 184], hd: 50 }) }, { at: 0.52, j: "mid", set: { sc: 11 } }] }); }
{ const mk = (k, o = {}) => ({ h: [92, 152], a: -48, hd: -30, f1: [92 + 80 * Math.cos(0.5) * k, 152 - 80 * Math.sin(0.5) * k], f2: [96 + 80 * Math.cos(0.5) * k, 146 - 80 * Math.sin(0.5) * k], ft1: -119, h1: [98, 162], ...o });
  def("leg-press", { mus: ["quad", "glute"], keys: [[0, mk(1)], [0.5, mk(0.54)], [0.56, mk(0.54)], [0.92, mk(1)]],
    bg: (J) => { const c = [J.f1[0] + 9, J.f1[1] - 4], u = [-0.48, -0.88]; return ink(ln([140, 176], [246, 118]), "soft") + pad([36, 98], [84, 166], 9) + pad([84, 168], [114, 172], 8) + ink(ln([60, 140], [56, 189]) + ln([104, 176], [108, 189])) + pad([c[0] + u[0] * 26, c[1] + u[1] * 26], [c[0] - u[0] * 26, c[1] - u[1] * 26], 8) + plate([c[0] + 18, c[1] - 6], 16); },
    arrows: [[[176, 170], [204, 154], [226, 141]]], steps: [[0, "f1"], [0.3, "k1"], [0.53, "hip"], [0.75, "f1"]],
    bad: [{ at: 0, j: "k1", ok: mk(0.965), set: mk(1.12) }, { at: 0.53, j: "hip", set: { ...mk(0.42), h: [96, 146], a: -44, sc: 9 } }] }); }
{ const hh = (p) => ({ ...p, h1: [p.h[0] + 7, p.h[1] - 8] });
  const top = hh({ h: [118, 106], a: 2, f1: [156, 184], f2: [74, 172], ft2: 58 }), bot = hh({ h: [115, 140], a: 4, f1: [156, 184], f2: [74, 172], ft2: 62 });
  def("split-squat", { mus: ["quad", "glute"], keys: [[0, top], [0.48, bot], [0.55, bot], [0.9, top]], arrows: [[[196, 92], [198, 112], [196, 134]]],
    steps: [[0, "f1"], [0.25, "hip"], [0.52, "k2"], [0.74, "f1"]],
    bad: [{ at: 0.52, j: "head", set: hh({ h: [115, 140], a: 44, f1: [156, 184], f2: [74, 172], ft2: 62 }) }, { at: 0.52, j: "f1", set: hh({ h: [128, 140], a: 4, f1: [150, 176], ft1: 32, f2: [74, 172], ft2: 62 }) }] });
  const wt = (p) => { const a = p.a * Math.PI / 180, sh = [p.h[0] + 54 * Math.sin(a), p.h[1] - 54 * Math.cos(a)]; return { ...p, h1: [sh[0] + 3, sh[1] + 61] }; };
  const bt = wt({ h: [114, 104], a: 6, f1: [146, 184], f2: [58, 140], ft2: 184 }), bb = wt({ h: [110, 141], a: 14, f1: [146, 184], f2: [58, 140], ft2: 184 });
  def("bulgarian", { mus: ["quad", "glute"], keys: [[0, bt], [0.48, bb], [0.55, bb], [0.9, bt]], bg: () => bench(24, 78, 146), fg: (J) => dbEnd([J.h1[0], J.h1[1] + 2]), farH: (J) => dbEnd([J.h2[0], J.h2[1] + 2]), arrows: [[[196, 92], [198, 112], [196, 134]]],
    steps: [[0, "f2"], [0.25, "hip"], [0.52, "k2"], [0.74, "f1"]],
    bad: [{ at: 0.52, j: "f1", set: wt({ h: [100, 142], a: 14, f1: [124, 184], f2: [58, 140], ft2: 184 }) }, { at: 0.52, j: "head", set: wt({ h: [110, 141], a: 50, f1: [146, 184], f2: [58, 140], ft2: 184 }) }] });
  const s0 = { h: [112, 98], a: 10, f1: [156, 152], f2: [104, 184], ft2: 0, h1: [118, 112] }, s1 = { h: [146, 78], a: 14, f1: [156, 152], f2: [118, 160], ft2: 40, h1: [160, 88] }, s2 = { h: [154, 63], a: 2, f1: [156, 152], f2: [168, 151], ft2: 0, h1: [158, 70] };
  def("step-up", { dur: 4.4, vb: [0, -32, 260, 240], mus: ["quad", "glute"], keys: [[0, s0], [0.24, s1], [0.4, s2], [0.52, s2], [0.72, s1], [0.94, s0]], bg: () => box(138, 158, 74, 31), arrows: [[[96, 62], [108, 38], [126, 22]]],
    steps: [[0, "f1"], [0.2, "k1"], [0.45, "hip"], [0.74, "f2"]],
    bad: [{ at: 0, j: "f1", ok: s0, set: { ...s0, f1: [136, 154], ft1: 14 } }, { at: 0.24, j: "f2", ok: s1, set: { ...s0, h: [122, 88], a: 34, f2: [98, 176], ft2: 48, h1: [160, 104] } }] }); }
{ const a = stand(128, { h1: [178, 66], h2: [180, 62] }), b = { h: [130, 80], a: 2, f1: [131, 169], ft1: 42, h1: [178, 58], h2: [180, 54] };
  def("calf-raise", { dur: 3, vb: [0, -10, 260, 218], mus: ["calf"], keys: [[0, a], [0.3, b], [0.5, b], [0.92, a]], bg: () => wall(186, 14), arrows: [[[98, 178], [96, 164], [97, 150]]],
    steps: [[0, "h1"], [0.2, "f1"], [0.4, "f1"], [0.7, "f1"]],
    bad: [{ at: 0.4, j: "f1", set: { h: [129, 88], f1: [130, 177], ft1: 20 } }, { at: 0.4, j: "hip", set: { a: 24, h: [120, 82], h1: [178, 80], h2: [180, 78] } }] }); }

// ========== 髋和臀 ==========
{ const lie = { h: [110, 179], a: -90, hd: -84, f1: [156, 184], h1: [117, 186], h2: [119, 184] }, up = { h: [104, 150], a: -121.5, hd: -82, f1: [156, 184], h1: [119, 187], h2: [121, 185] };
  def("glute-bridge", { mus: ["glute", "ham"], keys: [[0, lie], [0.34, up], [0.55, up], [0.94, lie]], arrows: [[[104, 132], [103, 118], [104, 104]]],
    steps: [[0, "f1"], [0.22, "hip"], [0.45, "hip"], [0.75, "mid"]],
    bad: [{ at: 0.45, j: "mid", set: { h: [106, 139], a: -130, sc: -11, h1: [126, 187], h2: [128, 185] } }, { at: 0.45, j: "f1", set: { f1: [186, 184], f2: [193, 182], h: [104, 152] } }] });
  const l2 = { ...lie, f2: [184, 138], ft2: -60 }, u2 = { ...up, f2: [176, 104], ft2: -70 };
  def("single-bridge", { mus: ["glute", "ham"], keys: [[0, l2], [0.34, u2], [0.55, u2], [0.94, l2]], arrows: [[[104, 132], [103, 118], [104, 104]]],
    steps: [[0, "f2"], [0.22, "f1"], [0.45, "hip"], [0.75, "hip"]],
    bad: [{ at: 0.45, j: "hip", set: { h: [106, 164], a: -106, f2: [180, 118] } }, { at: 0.45, j: "mid", set: { h: [106, 139], a: -130, sc: -11, f2: [180, 96], h1: [126, 187], h2: [128, 185] } }] }); }
{ const t = { h: [120, 95], a: 3, f1: [120, 184], h1: [130, 100] }, b = { h: [96, 104], a: 74, hd: 62, f1: [120, 184], h1: [141, 150] };
  def("db-rdl", { dur: 4, mus: ["ham", "glute", "low"], keys: [[0, t], [0.52, b], [0.58, b], [0.92, t]], farH: (J) => dbEnd(J.h2), fg: (J) => dbEnd(J.h1), arrows: [[[84, 78], [68, 84], [54, 96]]],
    steps: [[0, "k1"], [0.25, "hip"], [0.55, "h1"], [0.76, "hip"]],
    bad: [{ at: 0.55, j: "mid", set: { sc: 14, hd: 96 } }, { at: 0.55, j: "k1", set: { h: [98, 138], a: 52, h1: [146, 160], h2: [152, 158], hd: 40 } }, { at: 0.55, j: "h1", set: { h1: [186, 134], h2: [192, 132] } }] });
  const d0 = { h: [89, 133], a: 57, hd: 42, f1: [122, 184], h1: [131, 166] }, d1 = { h: [97, 112], a: 49, hd: 36, f1: [122, 184], h1: [134, 136] }, d2 = { h: [120, 95], a: 0, f1: [122, 184], h1: [128, 101] };
  def("deadlift", { dur: 4.2, mus: ["ham", "glute", "low", "back"], keys: [[0, d0], [0.08, d0], [0.3, d1], [0.48, d2], [0.6, d2], [0.78, d1], [0.96, d0]], fg: (J) => plate(J.h1, 23), arrows: [[[172, 150], [173, 124], [171, 100]]],
    steps: [[0.04, "h1"], [0.2, "mid"], [0.32, "h1"], [0.54, "hip"]],
    bad: [{ at: 0.04, j: "mid", set: { sc: 14, hd: 70 } }, { at: 0.04, j: "h1", set: { h: [96, 124], a: 62, h1: [156, 160] } }, { at: 0.54, j: "mid", set: { a: -20, sc: -7, h: [126, 95] } }] }); }
{ const b = { h: [105, 172], a: -48, hd: -20, f1: [160, 184] }, u = { h: [118, 140], a: -90, hd: -40, f1: [162, 184] };
  const hb = (p) => { const a = p.a * Math.PI / 180, c = [p.h[0] + 15 * Math.cos(a), p.h[1] + 15 * Math.sin(a)]; return { ...p, h1: [c[0] - 3, c[1] - 1], h2: [c[0], c[1] - 3] }; };
  const barAt = (J) => { const c = [J.hip[0] + J.fr[0] * 15, J.hip[1] + J.fr[1] * 15]; return plate(c, 18); };
  def("hip-thrust", { mus: ["glute", "ham"], keys: [[0, hb(b)], [0.36, hb(u)], [0.56, hb(u)], [0.94, hb(b)]], bg: () => bench(22, 74, 148), fg: barAt, arrows: [[[188, 152], [190, 132], [189, 112]]],
    steps: [[0, "sh"], [0.24, "f1"], [0.46, "hip"], [0.78, "hip"]],
    bad: [{ at: 0.46, j: "mid", set: hb({ h: [118, 134], a: -99, hd: -118, sc: -11, f1: [162, 184] }) }, { at: 0.46, j: "f1", set: hb({ h: [118, 140], a: -90, hd: -40, f1: [196, 184] }) }] }); }
{ const k = (f, ft) => ({ h: [98, 122], a: -10, f1: f, f2: [f[0] + 5, f[1] - 2], ft1: ft, h1: [122, 112], h2: [126, 110] });
  def("leg-curl", { mus: ["ham"], keys: [[0, k([184, 128], -78)], [0.2, k([172, 152], -40)], [0.42, k([136, 162], 16)], [0.54, k([136, 162], 16)], [0.76, k([172, 152], -40)], [0.95, k([184, 128], -78)]],
    bg: () => pad([78, 62], [88, 128], 9) + pad([86, 134], [138, 134], 9) + ink(ln([100, 139], [98, 189]) + ln([84, 189], [150, 189]) + ln([148, 140], [148, 189])), mid2: (J) => fill(disc([J.f1[0] - 6 * 0, J.f1[1] + 0], 0.1), "none"),
    fg: (J) => { const u = [J.f1[0] - J.k1[0], J.f1[1] - J.k1[1]], l = Math.hypot(...u), n = [u[1] / l, -u[0] / l], c = [J.f1[0] - u[0] / l * 8 - n[0] * 10, J.f1[1] - u[1] / l * 8 - n[1] * 10]; return ink(ln([J.k1[0], J.k1[1]], c), "thin") + fill(disc(c, 6), "eq2") + ink(disc(c, 6)) + pad([118, 104], [140, 107], 7); }, arrows: [[[206, 140], [198, 164], [178, 178]]],
    steps: [[0, "k1"], [0.25, "f1"], [0.48, "f1"], [0.78, "f1"]],
    bad: [{ at: 0.48, j: "hip", set: { h: [108, 112], a: -26 } }, { at: 0.48, j: "f1", set: { f1: [166, 156], f2: [171, 154], ft1: -20 } }] }); }

// ========== 推 ==========
const plank = (ax, ay, th, rest) => { const t = th * Math.PI / 180; return { h: [ax + 89.6 * Math.cos(t), ay - 89.6 * Math.sin(t)], a: 90 - th, f1: [ax, ay], f2: [ax + 3, ay - 2], ft1: 68, ...rest }; };
{ const a = plank(66, 176, 40, { h1: [198, 134], h2: [204, 133] }), b = plank(68, 175, 25, { h1: [198, 134], h2: [204, 133] });
  def("incline-pushup", { mus: ["chest", "triceps"], keys: [[0, a], [0.48, b], [0.54, b], [0.88, a]], bg: () => box(186, 139, 58, 9) + ink(ln([196, 148], [193, 189]) + ln([234, 148], [237, 189])), arrows: [[[128, 62], [138, 72], [146, 86]]],
    steps: [[0, "h1"], [0.24, "e1"], [0.51, "sh"], [0.7, "h1"]],
    bad: [{ at: 0, j: "hip", ok: a, set: { h: [140, 138], a: 40 } }, { at: 0.51, j: "head", set: { hd: 112 } }] }); }
{ const mk = (hx, hy, a, o) => ({ h: [hx, hy], a, f1: [60, 158], f2: [64, 156], ft1: 200, h1: [180, 186], h2: [186, 184], ...o });
  const a = mk(134, 157, 54.5), b = mk(141, 176, 80);
  def("knee-pushup", { mus: ["chest", "triceps"], keys: [[0, a], [0.48, b], [0.54, b], [0.88, a]], arrows: [[[142, 100], [150, 112], [154, 128]]],
    steps: [[0, "k1"], [0.24, "e1"], [0.51, "sh"], [0.7, "h1"]],
    bad: [{ at: 0, j: "hip", ok: a, set: { h: [112, 143], a: 74, h1: [176, 186], h2: [182, 184] } }, { at: 0, j: "mid", ok: a, set: { h: [136, 172], a: 40, h1: [170, 186], h2: [176, 184], sc: -6 } }] }); }
{ const a = plank(56, 174, 19.5, { h1: [190, 186], h2: [196, 184] }), b = plank(58, 173, 2.5, { h1: [190, 186], h2: [196, 184] });
  def("pushup", { mus: ["chest", "triceps", "abs"], keys: [[0, a], [0.5, b], [0.55, b], [0.88, a]], arrows: [[[152, 92], [158, 106], [160, 124]]],
    steps: [[0, "h1"], [0.24, "e1"], [0.52, "sh"], [0.7, "hip"]],
    bad: [{ at: 0, j: "mid", ok: a, set: { h: [138, 164], a: 54, sc: -7, h1: [184, 186], h2: [190, 184] } }, { at: 0, j: "hip", ok: a, set: { h: [130, 128], a: 88, h1: [186, 186], h2: [192, 184] } }, { at: 0.52, j: "e1", top: 1 }] }); }
{ const a = { h: [128, 104], a: 134, hd: 140, f1: [82, 178], ft1: 62, h1: [200, 186], h2: [205, 184] }, b = { h: [148, 122], a: 121, hd: 116, f1: [84, 178], ft1: 62, h1: [200, 186], h2: [205, 184] };
  def("pike-pushup", { mus: ["shoulder", "triceps"], keys: [[0, a], [0.48, b], [0.54, b], [0.88, a]], arrows: [[[186, 108], [200, 118], [210, 134]]],
    steps: [[0, "hip"], [0.24, "e1"], [0.51, "head"], [0.7, "h1"]],
    bad: [{ at: 0, j: "hip", ok: a, set: { h: [134, 138], a: 92, hd: 92, f1: [58, 176], h1: [192, 186], h2: [198, 184] } }, { at: 0.51, j: "head", set: { hd: 72 } }] }); }
{ const mk = (h, o = {}) => ({ h: [126, 127], a: -90, hd: -90, f1: [174, 184], h1: h, h2: [h[0] + 4, h[1] - 3], ...o });
  const a = mk([80, 66]), b = mk([97, 111]);
  const bn = () => bench(36, 146, 138);
  def("db-bench", { mus: ["chest", "triceps", "shoulder"], keys: [[0, a], [0.5, b], [0.56, b], [0.9, a]], bg: bn, farH: (J) => dbEnd(J.h2), fg: (J) => dbEnd(J.h1), arrows: [[[116, 70], [122, 86], [122, 102]]],
    steps: [[0, "h1"], [0.25, "e1"], [0.53, "h1"], [0.74, "f1"]],
    bad: [{ at: 0.53, j: "e1", top: 1 }, { at: 0.74, j: "f1", set: { h: [128, 118], a: -104, sc: -9, f1: [166, 150], ft1: -20, h1: [80, 74], h2: [84, 71] } }] });
  const c = mk([80, 66], { h2: [82, 65] }), d = mk([95, 110], { h2: [97, 109] });
  def("barbell-bench", { mus: ["chest", "triceps", "shoulder"], keys: [[0, c], [0.5, d], [0.55, d], [0.9, c]], bg: () => ink(ln([44, 189], [44, 66]) + ln([44, 66], [56, 62])) + bn(), fg: (J) => plate(J.h1, 19), arrows: [[[122, 70], [128, 86], [128, 102]]],
    steps: [[0, "h1"], [0.25, "e1"], [0.52, "h1"], [0.74, "f1"]],
    bad: [{ at: 0.52, j: "e1", top: 1 }, { at: 0.52, j: "h1", set: { h1: [72, 100], h2: [74, 99] } }, { at: 0.74, j: "hip", set: { h: [128, 113], a: -109, sc: -8, h1: [80, 74], h2: [82, 72] } }] });
  const fl = (h) => ({ h: [126, 179], a: -90, hd: -86, f1: [170, 184], h1: h, h2: [h[0] + 4, h[1] - 3] });
  def("floor-press", { mus: ["chest", "triceps"], keys: [[0, fl([80, 119])], [0.48, fl([98, 154])], [0.58, fl([98, 154])], [0.92, fl([80, 119])]], farH: (J) => dbEnd(J.h2), fg: (J) => dbEnd(J.h1), arrows: [[[118, 118], [124, 132], [124, 146]]],
    steps: [[0, "h1"], [0.25, "e1"], [0.53, "e1"], [0.75, "h1"]],
    bad: [{ at: 0.53, j: "e1", top: 1 }, { at: 0.53, j: "h1", set: { h1: [62, 144], h2: [66, 142] } }] }); }
{ const mk = (h, o = {}) => ({ h: [94, 142], a: -5, f1: [134, 184], h1: h, h2: [h[0] + 5, h[1] - 3], ...o });
  def("machine-press", { mus: ["chest", "triceps"], keys: [[0, mk([116, 104])], [0.36, mk([146, 96])], [0.46, mk([146, 96])], [0.92, mk([116, 104])]],
    bg: (J) => pad([72, 72], [78, 146], 9) + pad([76, 154], [122, 154], 8) + ink(ln([98, 158], [98, 189]) + ln([70, 189], [150, 189]) + ln([72, 72], [66, 189])) + ink(ln([186, 40], [190, 189])) + ink(ln([188, 44], [J.h1[0] + 4, J.h1[1]])), arrows: [[[160, 122], [176, 118], [192, 118]]],
    steps: [[0, "sh"], [0.2, "h1"], [0.41, "e1"], [0.7, "h1"]],
    bad: [{ at: 0, j: "sh", ok: mk([116, 104]), set: { h1: [118, 82], h2: [123, 79] } }, { at: 0.41, j: "mid", set: { h: [104, 142], a: 14, h1: [156, 98], h2: [161, 95] } }] }); }
{ const bs = (o) => ({ v: "front", h: [130, 132], leg: [24, 0, 0.42, 0.8], ...o });
  const a = bs({ arm: [62, 176] }), b = bs({ arm: [158, 180] });
  const sh = (J) => dbBar(J.S[1].h, 0, 11) + dbBar(J.S[-1].h, 0, 11);
  def("db-press", { mus: ["shoulder", "triceps"], vb: [0, -20, 260, 228], keys: [[0, a], [0.38, b], [0.48, b], [0.92, a]], bg: () => box(104, 138, 52, 7) + ink(ln([112, 146], [110, 189]) + ln([148, 146], [150, 189])), fg: sh, arrows: [[[206, 60], [208, 38], [198, 16]]],
    steps: [[0, "e1"], [0.2, "h1"], [0.43, "h1"], [0.7, "e1"]],
    bad: [{ at: 0.43, j: "mid", ok: { h: [110, 140], a: 0, f1: [150, 184], h1: [116, 28], h2: [120, 28] }, fig: { h: [110, 140], a: -22, sc: -9, f1: [150, 184], h1: [100, 34], h2: [104, 34] }, seat: 1 }, { at: 0, j: "h1", ok: a, set: { arm: [40, 214] } }] });
  const c = fStand({ arm: [7, 4] }), d = fStand({ arm: [84, 76] });
  def("lateral-raise", { mus: ["shoulder"], keys: [[0, c], [0.38, d], [0.48, d], [0.92, c]], fg: (J) => [1, -1].map((s) => dbBar([J.S[s].h[0], J.S[s].h[1] + 3], 90 * (s > 0 ? 1 : 1), 8)).join(""), arrows: [[[186, 104], [202, 84], [206, 62]]],
    steps: [[0, "e1"], [0.2, "e1"], [0.43, "h1"], [0.7, "h1"]],
    bad: [{ at: 0.43, j: "h1", set: { arm: [128, 134] } }, { at: 0.43, j: "sh1", set: { arm: [92, 80], shrug: 1, h: [130, 96] }, shrug: 1 }] }); }

// ========== 拉 ==========
{ const b0 = { h: [104, 98], a: 0, f1: [106, 184], h1: [160, 66], h2: [163, 65] }, b1 = { h: [104, 98], a: 0, f1: [106, 184], h1: [116, 86], h2: [120, 85] };
  def("band-row", { mus: ["back", "upper", "biceps"], keys: [[0, b0], [0.36, b1], [0.48, b1], [0.92, b0]], bg: () => ink(ln([238, 20], [238, 190])) + fill(disc([238, 82], 4), "hair"), fg: (J) => ink(`M${P(J.h1)}L238 82`, "c") , arrows: [[[172, 104], [152, 108], [134, 108]]],
    steps: [[0, "h1"], [0.2, "e1"], [0.42, "upper"], [0.7, "h1"]],
    bad: [{ at: 0.42, j: "mid", set: { a: -20, h: [112, 98], h1: [110, 80], h2: [114, 79] } }, { at: 0.42, j: "sh", set: { h1: [130, 58], h2: [134, 57] } }] }); }
{ const w0 = { h: [104, 180], a: 90, hd: 90, f1: [14, 182], f2: [17.5, 180], ft1: 180, as: 0.42, h1: [178, 184], h2: [178, 180], e1: -1 }, w1 = { h: [104, 180], a: 85, hd: 84, f1: [14, 182], f2: [17.5, 180], ft1: 180, as: 0.42, h1: [180, 163], h2: [180, 159], e1: -1 };
  const inset = (J, p, t) => { const k = 0.52, up = Math.min(1, Math.max(0, (184 - J.h1[1]) / 21)); const Jf = solve({ v: "front", back: 1, h: [0, 0], leg: [5, 3], arm: [48 - up * 3, 172 - up * 2] }); return `<g transform="translate(76 68) scale(${k})">${drawFront(Jf, { mus: ["upper", "shoulder"] })}</g><text class="lab" x="76" y="138">从上面看</text>`; };
  def("prone-w", { vb: [-12, 0, 268, 208], mus: ["upper", "shoulder"], keys: [[0, w0], [0.3, w1], [0.6, w1], [0.92, w0]], bg: inset, arrows: [[[206, 176], [208, 162], [206, 148]]],
    steps: [[0, "h1"], [0.2, "upper"], [0.45, "h1"], [0.76, "h1"]],
    bad: [{ at: 0.45, j: "low", set: { a: 66, hd: 54, sc: -9, h1: [170, 140], h2: [170, 136] }, noInset: 1 }, { at: 0.45, j: "head", set: { hd: 48 }, noInset: 1 }] }); }
{ const mk = (th, o = {}) => { const t = th * Math.PI / 180; return { h: [218 - 88 * Math.cos(t), 181 - 88 * Math.sin(t)], a: -(90 - th), f1: [218, 181], f2: [220, 179], ft1: -80, h1: [87, 106], h2: [89, 105], ...o }; };
  const a = mk(6), b = mk(25);
  def("inverted-row", { mus: ["back", "upper", "biceps"], keys: [[0, a], [0.4, b], [0.5, b], [0.94, a]], bg: () => ink(ln([40, 98], [40, 189]) + ln([28, 189], [54, 189])) + ink(`M40 100L87 106`, "thin soft"), fg: () => fill(disc([87, 104], 3.6), "hair"), arrows: [[[150, 124], [148, 110], [150, 96]]],
    steps: [[0, "hip"], [0.24, "e1"], [0.45, "h1"], [0.74, "h1"]],
    bad: [{ at: 0.45, j: "hip", set: { h: [140, 172], a: -58, f1: [218, 181] } }, { at: 0.45, j: "head", set: { hd: -20, ...(() => { const q = mk(17); return { h: q.h, a: q.a }; })() } }] }); }
{ const mk = (h, o = {}) => ({ h: [100, 96], a: 80, hd: 74, f1: [94, 184], f2: [62, 141], ft2: 178, k2: 1, h1: h, h2: [162, 141], ...o });
  const a = mk([154, 142]), b = mk([124, 102]);
  def("db-row", { mus: ["back", "upper", "biceps"], keys: [[0, a], [0.38, b], [0.48, b], [0.92, a]], mid0: () => bench(48, 190, 147), fg: (J) => dbBar([J.h1[0], J.h1[1] + 2], 0, 11), arrows: [[[206, 140], [206, 122], [200, 106]]],
    steps: [[0, "h2"], [0.2, "e1"], [0.43, "e1"], [0.7, "h1"]],
    bad: [{ at: 0.43, j: "mid", set: { sc: 14 } }, { at: 0.43, j: "h1", set: { h1: [150, 98], a: 74 } }] }); }
{ const mk = (h, o = {}) => ({ h: [94, 104], a: 62, hd: 52, f1: [116, 184], h1: h, h2: [h[0] + 6, h[1] - 3], ...o });
  const a = mk([143, 138]), b = mk([117, 104]);
  def("bent-row", { mus: ["back", "upper", "biceps"], keys: [[0, a], [0.38, b], [0.48, b], [0.92, a]], farH: (J) => dbEnd(J.h2), fg: (J) => dbEnd(J.h1), arrows: [[[186, 132], [186, 116], [180, 102]]],
    steps: [[0, "mid"], [0.2, "e1"], [0.43, "upper"], [0.7, "h1"]],
    bad: [{ at: 0.43, j: "mid", set: { sc: 14 } }, { at: 0.43, j: "head", set: { a: 30, h: [104, 98], hd: 22, h1: [128, 92], h2: [134, 90] } }] }); }
{ const mk = (h, a, o = {}) => ({ h: [84, 142], a, f1: [158, 160], ft1: -70, h1: h, h2: [h[0] + 4, h[1] - 2], ...o });
  const a = mk([146, 108], 10), b = mk([101, 116], -5);
  def("seated-row", { mus: ["back", "upper", "biceps"], keys: [[0, a], [0.38, b], [0.48, b], [0.92, a]], bg: () => bench(48, 118, 154) + pad([166, 142], [178, 176], 7) + ink(ln([228, 96], [230, 189]) + ln([176, 188], [236, 189])) + ink(disc([228, 112], 7)), fg: (J) => cable(J.h1, [222, 112]) + ink(ln([J.h1[0] + 3, J.h1[1] - 6], [J.h1[0] + 3, J.h1[1] + 6])), arrows: [[[178, 92], [158, 90], [140, 92]]],
    steps: [[0, "k1"], [0.2, "e1"], [0.43, "upper"], [0.7, "h1"]],
    bad: [{ at: 0.43, j: "mid", set: { a: -32 } }, { at: 0, j: "mid", ok: a, set: { a: 40, sc: 12, h1: [172, 118], h2: [176, 116] } }] }); }
{ const mk = (h, a, o = {}) => ({ h: [108, 150], a, f1: [150, 184], h1: h, h2: [h[0] + 3, h[1] - 1], ...o });
  const a = mk([113, 38], -6), b = mk([116, 93], -16);
  def("lat-pulldown", { mus: ["back", "biceps"], vb: [0, -20, 260, 228], keys: [[0, a], [0.4, b], [0.5, b], [0.94, a]], bg: () => pad([82, 164], [132, 164], 8) + ink(ln([106, 168], [106, 189]) + ln([178, -14], [180, 189]) + ln([112, -14], [180, -14]) + ln([178, 136], [150, 136])) + ink(disc([116, -10], 5)), fg: (J) => cable([J.h1[0] + 2, J.h1[1]], [116, -6]) + fill(disc([J.h1[0] + 2, J.h1[1]], 4), "hair") + fill(disc([146, 137], 7), "eq2") + ink(disc([146, 137], 7)), arrows: [[[150, 44], [152, 62], [150, 80]]],
    steps: [[0, "h1"], [0.22, "e1"], [0.45, "h1"], [0.74, "h1"]],
    bad: [{ at: 0.45, j: "mid", set: { a: -46, h1: [104, 100], h2: [107, 99] } }, { at: 0.45, j: "head", set: { a: 10, hd: 40, h1: [104, 74], h2: [107, 73], e1: 1 } }] }); }
{ const hang = (y, o = {}) => ({ v: "front", back: 1, h: [130, y], leg: [3, 0, 1, 0.42], hand: [30, 16], e: 1, ...o });
  const low = hang(121), hi = hang(79);
  const bar = () => ink(ln([48, 14], [212, 14])) + ink(ln([52, 14], [50, 205]) + ln([208, 14], [210, 205]), "soft");
  const c = { vb: [0, -14, 260, 224], bg: bar, fl: 206, mus: ["back", "upper", "biceps"] };
  def("negative-pullup", { ...c, dur: 6, keys: [[0, hi], [0.1, hi], [0.8, low], [0.86, low], [0.99, hi]], arrows: [[[190, 70], [192, 96], [190, 124]]], steps: [[0, "head"], [0.35, "e1"], [0.65, "sh1"], [0.83, "h1"]],
    bad: [{ at: 0.05, j: "sh1", ok: hi, set: { hand: [58, 16] } }, { at: 0.83, j: "hip", ok: low, set: { h: [142, 122], a: -14, legR: [34, 30, 1, 0.42], legL: [-26, -20, 1, 0.42], handR: [18, 16], handL: [42, 16] } }] });
  def("pullup", { ...c, dur: 4, keys: [[0, low], [0.06, low], [0.44, hi], [0.52, hi], [0.95, low]], arrows: [[[190, 124], [192, 98], [190, 72]]], steps: [[0.02, "sh1"], [0.24, "e1"], [0.48, "head"], [0.76, "h1"]],
    bad: [{ at: 0.24, j: "hip", ok: hang(100), set: { h: [142, 104], a: -14, legR: [34, 30, 1, 0.42], legL: [-26, -20, 1, 0.42], handR: [18, 16], handL: [42, 16] } }, { at: 0.48, j: "head", set: { h: [130, 98] } }] }); }

// ========== 手臂 ==========
{ const mk = (h, o = {}) => stand(118, { a: 1, h1: h, h2: [h[0] + 6, h[1] - 2], ...o });
  const a = mk([125, 101]), m = mk([148, 76]), b = mk([139, 54]);
  def("curl", { mus: ["biceps", "forearm"], keys: [[0, a], [0.2, m], [0.4, b], [0.5, b], [0.72, m], [0.94, a]], farH: (J) => dbEnd(J.h2), fg: (J) => dbEnd(J.h1), arrows: [[[168, 96], [176, 78], [170, 60]]],
    steps: [[0, "e1"], [0.2, "h1"], [0.45, "h1"], [0.74, "e1"]],
    bad: [{ at: 0.2, j: "mid", set: { a: -20, h: [126, 95], h1: [138, 74], h2: [144, 72] } }, { at: 0.45, j: "e1", set: { h1: [150, 30], h2: [156, 28] } }] });
  const L2 = (h, o = {}) => ({ h: [126, 127], a: -90, hd: -90, f1: [174, 184], h1: h, h2: [h[0] + 3, h[1] - 3], ...o });
  const c = L2([77, 66]), d = L2([58, 78]), e = L2([46, 98]);
  def("triceps-ext", { mus: ["triceps"], keys: [[0, c], [0.24, d], [0.48, e], [0.55, e], [0.74, d], [0.92, c]], bg: () => bench(36, 146, 138), farH: (J) => dbEnd(J.h2), fg: (J) => dbEnd(J.h1), arrows: [[[60, 50], [42, 58], [32, 74]]],
    steps: [[0, "e1"], [0.24, "e1"], [0.51, "h1"], [0.74, "h1"]],
    bad: [{ at: 0.51, j: "e1", set: { h1: [30, 122], h2: [33, 120] } }, { at: 0.51, j: "e1", ok: { v: "front", h: [130, 170], leg: [6, 3, 0.2, 0.2], arm: [172, 200, 0.75, 0.6] }, fig: { v: "front", h: [130, 170], leg: [6, 3, 0.2, 0.2], arm: [120, 205, 0.85, 0.7] }, fromTop: 1 }] }); }

// ========== 核心 ==========
{ const a = plank(56, 174, 8, { h1: [226, 186], h2: [230, 184], sc: 0 }), b = plank(56, 174, 8, { h1: [226, 186], h2: [230, 184], sc: 1.6 });
  def("plank", { dur: 4, mus: ["abs", "glute"], keys: [[0, a], [0.5, b]], arrows: [[[66, 140], [128, 131], [190, 122]]],
    steps: [[0, "e1"], [0.25, "hip"], [0.5, "mid"], [0.75, "head"]],
    bad: [{ at: 0, j: "mid", ok: a, set: { h: [144, 176], a: 68, sc: -8, h1: [222, 186] } }, { at: 0, j: "hip", ok: a, set: { h: [134, 134], a: 108, hd: 100, h1: [216, 186], h2: [220, 184] } }] });
  const s = (th, o) => { const q = plank(54, 180, th, { h1: [224, 186], h2: [198, 92], face: "front", ft1: 0, f2: [57, 178], ...o }); return q; };
  const up = s(11.5, {}), lo = { ...up, h: [141, 174], a: 60 };
  def("side-plank", { dur: 5, mus: ["oblique", "shoulder"], keys: [[0, lo], [0.2, up], [0.8, up], [0.98, lo]], arrows: [[[128, 142], [130, 128], [128, 114]]], farArmFront: 1,
    steps: [[0, "e1"], [0.18, "hip"], [0.5, "mid"], [0.9, "hip"]],
    bad: [{ at: 0.5, j: "hip", set: { h: [138, 180], a: 60, h1: [214, 186] } }, { at: 0.5, j: "sh", set: { h1: [246, 186], h: [142, 171], a: 84 } }] }); }
{ const base = { h: [124, 179], a: -90, hd: -86, h1: [72, 118], h2: [76, 117], f1: [168, 134], f2: [172, 132], ft1: -50 };
  const x = { ...base, f2: [210, 166], ft2: -70, h1: [18, 146] }, y = { ...base, f1: [208, 170], ft1: -70, ft2: -50, h2: [20, 144] };
  def("dead-bug", { dur: 6, mus: ["abs"], keys: [[0, { ...base, ft2: -50 }], [0.2, x], [0.28, x], [0.48, { ...base, ft2: -50 }], [0.7, y], [0.78, y], [0.98, { ...base, ft2: -50 }]], arrows: [[[184, 118], [206, 126], [222, 142]]],
    steps: [[0, "k1"], [0.24, "f2"], [0.26, "low"], [0.48, "mid"]],
    bad: [{ at: 0.24, j: "low", set: { sc: -11, h: [124, 177] } }, { at: 0.24, j: "f1", ok: x, set: { ...base, f1: [152, 128], f2: [180, 118], h1: [50, 124] } }] }); }
{ const q = { h: [96, 138], a: 78, hd: 78, f1: [54, 184], f2: [60, 182], ft1: 180, h1: [152, 186], h2: [157, 184] };
  const x = { ...q, f2: [12, 128], ft2: 168, h1: [205, 101], hd: 94 }, y = { ...q, f1: [10, 132], ft1: 168, ft2: 180, h2: [209, 99], hd: 94 };
  def("bird-dog", { dur: 6, vb: [-14, 0, 270, 208], mus: ["low", "glute", "upper"], keys: [[0, { ...q, ft2: 180 }], [0.2, x], [0.32, x], [0.48, { ...q, ft2: 180 }], [0.7, y], [0.82, y], [0.98, { ...q, ft2: 180 }]], arrows: [[[40, 108], [28, 106], [14, 108]], [[186, 90], [202, 88], [216, 90]]],
    steps: [[0, "h1"], [0.18, "f2"], [0.26, "mid"], [0.48, "hip"]],
    bad: [{ at: 0.26, j: "mid", set: { sc: -11, f2: [14, 104], a: 72 } }, { at: 0.26, j: "head", set: { hd: 40 } }] }); }
const gait = (o) => (t) => {
  const { hx, hy, half, lift, stance, bob, lean, run } = o;
  const foot = (q) => { q = ((q % 1) + 1) % 1; if (q < stance) { const k = q / stance; return { x: half - 2 * half * k, y: 0, ft: k < 0.12 ? -16 * (1 - k / 0.12) : k > 0.72 ? ((k - 0.72) / 0.28) * (run ? 44 : 34) : 0, up: k > 0.72 ? ((k - 0.72) / 0.28) * (run ? 13 : 10) : 0 }; } const k = (q - stance) / (1 - stance), s = k * k * (3 - 2 * k); return { x: -half + 2 * half * s, y: Math.sin(Math.PI * k) * lift + (1 - k) * (run ? 13 : 10), ft: (run ? 44 : 34) * (1 - k) - 16 * k, up: 0 }; };
  const a = foot(t), b = foot(t + 0.5), y = hy - bob * Math.cos(4 * Math.PI * (t + (run ? 0.12 : 0)));
  const sw = Math.cos(2 * Math.PI * (t + (run ? 0.04 : 0)));
  const L = lean * Math.PI / 180, sh = [hx + 54 * Math.sin(L), y - 54 * Math.cos(L)];
  const arm = (s) => run ? [sh[0] + 16 + 18 * s, sh[1] + 30 - 11 * s] : o.carry ? [sh[0] + 2 + 2 * s, sh[1] + 61] : [sh[0] + 5 + 22 * s, sh[1] + 57 - 5 * Math.abs(s)];
  return { h: [hx, y], a: lean, f1: [hx + a.x + 2, 184 - a.y - a.up], ft1: a.ft, f2: [hx + b.x + 5, 183 - b.y - b.up], ft2: b.ft, h1: arm(-sw), h2: arm(sw) };
};
def("farmer-carry", { dur: 1.5, mus: ["forearm", "upper", "abs"], fn: gait({ hx: 124, hy: 97, half: 20, lift: 6, stance: 0.62, bob: 1.2, lean: 1, carry: 1 }), farH: (J) => dbEnd([J.h2[0], J.h2[1] + 3]), fg: (J) => dbEnd([J.h1[0], J.h1[1] + 3]), arrows: [[[178, 150], [198, 149], [218, 150]]], steps: [[0, "h1"], [0.3, "sh"], [0.5, "mid"], [0.8, "f1"]],
  bad: [{ at: 0.05, j: "mid", ok: fStand({ arm: [6, 2], eq: "db2" }), fig: fStand({ a: 13, arm: [6, 2], armR: [2, 0], armL: [16, 8], h: [126, 96], eq: "db1" }) }, { at: 0.05, j: "sh", set: { a: 20, hd: 34, sc: 7, h1: [146, 104], h2: [152, 102] } }] });

// ========== 有氧 ==========
def("walk", { dur: 1.15, mus: [], fn: gait({ hx: 122, hy: 97.5, half: 25, lift: 7, stance: 0.6, bob: 1.8, lean: 3 }), arrows: [[[178, 150], [198, 149], [218, 150]]], steps: [[0, "head"], [0.25, "h1"], [0.5, "f1"]] });
def("jog", { dur: 0.86, mus: [], fn: gait({ hx: 122, hy: 98, half: 25, lift: 34, stance: 0.38, bob: 4, lean: 8, run: 1 }), arrows: [[[186, 150], [204, 149], [222, 150]]], steps: [[0, "head"], [0.25, "e1"], [0.02, "f1"]] });
{ const c = [128, 154], R = 17;
  def("cycling", { dur: 1.4, mus: [], fn: (t) => { const q = t * 2 * Math.PI, f = (o) => [c[0] + R * Math.cos(q + o) - 5, c[1] + R * Math.sin(q + o) - 6]; return { h: [98, 90], a: 40, hd: 24, f1: f(0), f2: f(Math.PI), ft1: 8 + 10 * Math.sin(q), ft2: 8 - 10 * Math.sin(q), h1: [180, 84], h2: [184, 82] }; },
    bg: (J, p, t) => { const q = t * 2 * Math.PI, e = [c[0] - R * Math.cos(q), c[1] - R * Math.sin(q)]; const w = (x) => ink(disc([x, 152], 36)) + ink([0, 1, 2, 3].map((i) => { const a = q * 1.7 + i * Math.PI / 4; return `M${P([x + 34 * Math.cos(a), 152 + 34 * Math.sin(a)])}L${P([x - 34 * Math.cos(a), 152 - 34 * Math.sin(a)])}`; }).join(""), "thin soft"); return w(62) + w(204) + ink(ln([62, 152], c) + ln(c, [104, 106]) + ln([104, 106], [62, 152]) + ln([106, 110], [184, 108]) + ln(c, [184, 108]) + ln([184, 108], [204, 152]) + ln([184, 108], [180, 90]) + ln([180, 90], [192, 86])) + ink(ln([90, 101], [112, 101]), "bold") + ink(ln(c, e)) + ink(disc(c, 6), "thin"); },
    fg: (J, p, t) => { const q = t * 2 * Math.PI; return ink(ln(c, [c[0] + R * Math.cos(q), c[1] + R * Math.sin(q)])) + ink(ln([c[0] + R * Math.cos(q) - 6, c[1] + R * Math.sin(q)], [c[0] + R * Math.cos(q) + 7, c[1] + R * Math.sin(q)]), "bold"); }, arrows: [], steps: [[0.27, "k1"], [0.5, "hip"], [0.8, "sh"]] }); }
def("jump-rope", { dur: 0.75, mus: [], vb: [0, -22, 260, 230], fn: (t) => { const q = 2 * Math.PI * t, up = Math.max(0, Math.sin(q)) * 9, dip = Math.max(0, -Math.sin(q)) * 3; return { v: "front", h: [130, 98 - up + dip], leg: [3 + dip * 1.2, 1 - dip * 1.2], arm: [22, 60 + 4 * Math.sin(q), 1, 0.9] }; },
  bg: (J, p, t) => rope(J, t, 0), fg: (J, p, t) => rope(J, t, 1), arrows: [], steps: [[0, "h1"], [0.25, "f1"], [0.75, "k1"]] });
function rope(J, t, frontHalf) { const a = J.S[1].h, b = J.S[-1].h, q = 2 * Math.PI * t + Math.PI * 0.5 + Math.PI, s = Math.cos(q), z = Math.sin(q); if ((z > 0) !== !!frontHalf) return ""; const y = (a[1] + b[1]) / 2 + (s > 0 ? s * 126 : s * 142); return ink(`M${P(a)}C${P([a[0] + 34, y])} ${P([b[0] - 34, y])} ${P(b)}`, "c"); }

// ========== 热身和拉伸 ==========
{ const q = { h: [96, 138], a: 78, f1: [54, 184], ft1: 180, h1: [152, 186], h2: [157, 184] };
  const cow = { ...q, sc: -11, hd: 46, a: 77, h: [95, 139] }, cat = { ...q, sc: 17, hd: 122, a: 80, h: [98, 137] };
  def("cat-cow", { dur: 5, mus: ["low", "abs"], keys: [[0, { ...q, sc: 0, hd: 78 }], [0.22, cow], [0.34, cow], [0.62, cat], [0.76, cat], [0.96, { ...q, sc: 0, hd: 78 }]], arrows: [[[122, 96], [121, 84], [122, 72]]], steps: [[0, "h1"], [0.28, "mid"], [0.69, "mid"]] });
  def("arm-circles", { dur: 2.4, mus: ["shoulder"], fn: (t) => { const s = 2 * Math.PI * t; return fStand({ arm: [90 - 15 * Math.sin(s), 90 - 15 * Math.sin(s), 0.98 - 0.1 * Math.cos(s), 0.98 - 0.1 * Math.cos(s)] }); }, arrows: [[[214, 70], [230, 46], [214, 22]]], steps: [[0, "sh1"], [0.25, "h1"], [0.75, "h1"]] });
  const s = (x, y, ft, a) => stand(118, { a, f1: [118 + x, y], ft1: ft, f2: [120, 184], ft2: 0, h1: [160, 74], h2: [164, 72] });
  def("leg-swing", { dur: 2.2, mus: ["hipflex", "ham"], keys: [[0, s(54, 160, -34, -3)], [0.25, s(4, 181, 0, 1)], [0.5, s(-44, 168, 40, 5)], [0.75, s(4, 181, 0, 1)], [1, s(54, 160, -34, -3)]], bg: () => ink(ln([166, 80], [168, 189]) + ln([166, 80], [206, 80]) + ln([206, 80], [206, 189]) + ln([167, 130], [206, 130])), arrows: [[[84, 196], [118, 202], [158, 196]]], steps: [[0, "h1"], [0.25, "f2"], [0.5, "f1"]] });
  const k = (d) => ({ h: [108 + d, 139], a: 0, f2: [152, 184], ft2: 0, f1: [58, 184], ft1: 180, h1: [140 + d * 0.6, 126], h2: [144 + d * 0.6, 124] });
  def("hip-flexor", { dur: 5, mus: ["hipflex"], muFar: 1, keys: [[0, k(0)], [0.3, k(13)], [0.8, k(13)], [0.98, k(0)]], arrows: [[[56, 118], [70, 115], [86, 116]]], steps: [[0, "k1"], [0.3, "hip"], [0.6, "mid"]] });
  const hs = (a, hx, o = {}) => ({ h: [hx, 106], a, hd: a * 0.8, f1: [160, 176], ft1: -44, f2: [112, 184], ft2: 0, h1: [hx + 54 * Math.sin(a * Math.PI / 180) - 4, 106 - 54 * Math.cos(a * Math.PI / 180) + 58], ...o });
  const h0 = { ...hs(10, 110), h1: [128, 122], h2: [132, 120] }, h1 = { ...hs(46, 104), h1: [128, 126], h2: [132, 124] };
  def("hamstring-stretch", { dur: 5, mus: ["ham", "calf"], keys: [[0, h0], [0.3, h1], [0.8, h1], [0.98, h0]], arrows: [[[76, 86], [64, 92], [54, 102]]], steps: [[0, "f1"], [0.3, "hip"], [0.6, "mid"]] });
  const dw = (y, z) => ({ v: "front", h: [130, y], legR: [6, -4, z, z], legL: [4, 3, 1, 1], arm: [88, 176, 1 - (1 - z) * 0.4, 1] });
  def("door-stretch", { dur: 5, mus: ["chest"], vb: [0, -14, 260, 222], keys: [[0, dw(96, 1)], [0.3, dw(99, 0.93)], [0.8, dw(99, 0.93)], [0.98, dw(96, 1)]], bg: () => box(186, -8, 14, 197) + box(60, -8, 14, 197) + ink(ln([60, -8], [200, -8])), arrows: [], steps: [[0, "e1"], [0.3, "f1"], [0.6, "sh1"]] });
  const cs = (d) => ({ h: [108 + d, 109], a: 17, f1: [64, 184], ft1: 0, f2: [132, 183], ft2: 0, h1: [178, 66 + d * 0.4], h2: [180, 63 + d * 0.4] });
  def("calf-stretch", { dur: 5, mus: ["calf"], keys: [[0, cs(-4)], [0.3, cs(4)], [0.8, cs(4)], [0.98, cs(-4)]], bg: () => wall(186, 14), arrows: [[[78, 74], [92, 74], [106, 76]]], steps: [[0, "h1"], [0.3, "f1"], [0.6, "k1"]] });
  const c0 = { h: [92, 142], a: 80, hd: 86, f1: [50, 184], ft1: 180, h1: [152, 186], h2: [157, 184] }, c1 = { h: [60, 156], a: 102, hd: 106, f1: [50, 184], ft1: 180, h1: [170, 184], h2: [174, 182] };
  def("child-pose", { dur: 6, mus: ["back", "low"], keys: [[0, c0], [0.35, c1], [0.8, c1], [0.98, c0]], arrows: [[[84, 108], [66, 114], [50, 126]]], steps: [[0, "k1"], [0.3, "hip"], [0.6, "h1"]] }); }

add(def, { ink, fill, ln, box, plate, dbEnd, dbBar, bench, pad, cable, disc, barbellFront, stand, fStand });
add3(def, { ink, fill, ln, box, plate, dbEnd, dbBar, bench, pad, cable, disc, barbellFront, fStand });
export const FIGS = F;

// ---------- 出图 ----------
const jp = (J, j) => j === "low" ? mixP(J.hip, J.sh, 0.2) : j === "upper" ? [J.sh[0] - (J.fr?.[0] ?? 0) * 7, J.sh[1] - (J.fr?.[1] ?? 0) * 7 + 4] : j === "mid" ? (J.mid || mixP(J.hip, J.sh, 0.5)) : J[j];
const circle = (c, r = 17) => { let d = ""; const pts = []; for (let i = 0; i <= 13; i++) { const a = -1.9 + (i / 13) * 6.6, k = 1 + (i / 13 - 0.5) * 0.09; pts.push([c[0] + r * k * Math.cos(a), c[1] + r * 0.94 * k * Math.sin(a)]); } return smooth(pts); };
function eqFront(J, k) {
  if (k === "bar") return { back: barbellFront(J.sh[1] - 1, J.sh[0], 66) };
  if (k === "db2") return { fore: dbEnd([J.S[1].h[0], J.S[1].h[1] + 4]) + dbEnd([J.S[-1].h[0], J.S[-1].h[1] + 4]) };
  if (k === "db1") return { fore: dbEnd([J.S[1].h[0], J.S[1].h[1] + 4]) };
  return {};
}
// 俯视：手肘张开和收着的差别（俯卧撑、卧推这类）
function topView(m, ang) {
  const p = { v: "front", back: m.id === "pushup", h: [130, 122], leg: [6, 3, 0.95, 0.9], arm: [ang, 180 - (ang > 70 ? 0 : 6), 0.94, 0.62] };
  const J = solve(p); return { J, s: drawFront(J, { mus: [], fore: m.id === "db-bench" || m.id === "floor-press" || m.id === "incline-db-press" ? [1, -1].map((s) => dbBar(J.S[s].h, 0, 10)).join("") : m.id === "barbell-bench" || m.id === "smith-incline" ? barbellFront(J.S[1].h[1], 130, 88) : "" }) };
}
export function body(m, p, t, o = {}) {
  const J = solve(p);
  if (o.shrug) for (const s of [1, -1]) { const S = J.S[s]; S.sh[1] -= 8; S.e[1] -= 6; S.h[1] -= 4; }
  const own = !o.plain, call = (f) => (own && f && m[f] ? m[f](J, p, t) : "");
  const mus = o.noMus ? [] : m.mus;
  const base = { mus, back: o.noInset ? "" : call("bg"), mid0: call("mid0"), mid1: call("mid1"), mid2: call("mid2"), farHand: call("farH"), fore: call("fg") };
  if (p.eq) Object.assign(base, eqFront(J, p.eq));
  if (o.seat) base.back = pad([88, 152], [130, 152], 8) + ink(ln([106, 156], [106, 189]));
  let s;
  if (J.v === "front") s = drawFront(J, base);
  else s = drawSide(J, base);
  return { J, s };
}
// t：动作走到哪儿；opt.circle 圈哪个部位；opt.arrows 画不画箭头
export function frame(id, t, opt = {}) {
  const m = F[id], p = poseAt(m, t), { J, s } = body(m, p, t);
  let out = floor(m.fl ?? 190) + s;
  if (opt.arrows !== false) for (const a of m.arrows || []) out += `<path class="i c arr" d="${arrowD(a)}"/>`;
  if (opt.circle) { const c = jp(J, opt.circle); if (c) out += `<path class="i c ring" d="${circle(c)}"/>`; }
  return { svg: out, J, vb: m.vb };
}
// 第 i 个常见错误：bad=true 出错误姿势，false 出对应的正确姿势
export function mistake(id, i, bad) {
  const m = F[id], b = m.bad[i], base = poseAt(m, b.at);
  if (b.top) { const { J, s } = topView(m, bad ? 88 : 48); return { svg: s + (bad ? `<path class="i c ring" d="${circle(J.S[1].e, 16)}"/><path class="i c ring" d="${circle(J.S[-1].e, 16)}"/>` : ""), vb: [30, 20, 200, 196], J }; }
  const full = b.fig || b.ok;
  let p = bad ? (b.fig || { ...(b.ok || base), ...b.set }) : (b.ok || base);
  const plain = !!b.fig;
  const { J, s } = body(m, p, b.at, { plain, noMus: true, noInset: b.noInset, shrug: bad && b.shrug, seat: b.seat });
  const c = jp(J, b.j) || J.mid || J.hip;
  let out = (b.fromTop || b.over ? "" : floor(m.fl ?? 190)) + (b.bar ? s + barbellFront(J.S[1].h[1], 130, 74) : s);
  if (bad) out += `<path class="i c ring" d="${circle(c, 18)}"/>` + (b.j === "k1" && J.v === "front" ? `<path class="i c ring" d="${circle(J.S[-1].k, 18)}"/>` : b.j === "e1" && J.v === "front" ? `<path class="i c ring" d="${circle(J.S[-1].e, 18)}"/>` : "");
  return { svg: out, vb: b.fromTop ? [40, 10, 180, 170] : b.over ? [26, 20, 208, 200] : m.vb, J, full };
}
// 静止小图用的时刻
const STILL = { "chair-squat": 0.35, "step-up": 0.2, "calf-raise": 0.4, pushup: 0.3, "dead-bug": 0.24, "bird-dog": 0.26, plank: 0, "side-plank": 0.5, walk: 0.02, jog: 0.15, "cat-cow": 0.69, "leg-swing": 0, "hip-flexor": 0.5, "hamstring-stretch": 0.5, "calf-stretch": 0.5, "child-pose": 0.55, "door-stretch": 0.5, "glute-bridge": 0.45, "single-bridge": 0.45, "hip-thrust": 0.46, curl: 0.24, "triceps-ext": 0.4, pullup: 0.36, "negative-pullup": 0.3, "db-press": 0.24, "lateral-raise": 0.43, "farmer-carry": 0.02, "band-row": 0.42, "prone-w": 0.45, "inverted-row": 0.45, "db-row": 0.43, "bent-row": 0.43, "seated-row": 0.43, "lat-pulldown": 0.42, "db-bench": 0.3, "barbell-bench": 0.3, "floor-press": 0.3, "machine-press": 0.41, "leg-press": 0.4, "leg-curl": 0.32, deadlift: 0.06, "db-rdl": 0.5, "arm-circles": 0.25, "jump-rope": 0.2, cycling: 0.1 };
export const still = (id) => frame(id, STILL[id] ?? F[id].st ?? 0.45, { arrows: false });
export { solve, poseAt, drawFront, drawSide, floor, ink, fill, ln, box, plate, dbEnd, dbBar, bench, disc, smooth, circle, poly };
export const STYLE = { o: 1 };
