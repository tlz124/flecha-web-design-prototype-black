/* =========================================================
   FLECHA WEB DESIGN — Business_Portfoliio.js

   This file has three parts, same as the CSS:

     PART 1 — SHARED   Runs on every screen size.
     PART 2 — DESKTOP  Runs only on screens 900px and wider.
     PART 3 — MOBILE   Runs only on screens under 900px.

   The breakpoint below must match the one in Business_Portfolio.css.
   If the window is resized across 900px, the page switches modes live.
   ========================================================= */

const MOBILE_QUERY = window.matchMedia("(max-width: 899.98px)");
const isMobile = () => MOBILE_QUERY.matches;

/* ---------- Line illustrations (shared by every page) ----------
   buildCompass(svg) draws the step I compass into an <svg viewBox="0 0 400 400">
   and returns { render(p) } — call render with 0 → 1 to "draw" it.        */
function buildCompass(svg, opts = {}) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", G3 = "#b5b5b5", PAPER = "#f5f4f0";
  const rad = (d) => (d * Math.PI) / 180;
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const circle = (cx, cy, r, stroke, w = 1, fill = "none") => el("circle", { cx, cy, r, stroke, "stroke-width": w, fill, transform: `rotate(-90 ${cx} ${cy})` });
  const path = (d, stroke, w = 1, fill = "none") => el("path", { d, stroke, "stroke-width": w, fill, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const text = (x, y, str, cls = "", anchor = "start") => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; return t; };

  const cx = 200, cy = 214, R = 108, a0 = -38;
  const P = [cx + R * Math.cos(rad(a0)), cy + R * Math.sin(rad(a0))];
  const M = [(cx + P[0]) / 2, (cy + P[1]) / 2];
  let v = [P[0] - cx, P[1] - cy]; const L = Math.hypot(v[0], v[1]); v = [v[0] / L, v[1] / L];
  let n = [v[1], -v[0]]; if (n[1] > 0) n = [-n[0], -n[1]];
  const H = [M[0] + n[0] * 150, M[1] + n[1] * 150];

  // degree scale
  for (let i = 0; i < 120; i++) {
    const a = rad(i * 3 - 90), long = i % 10 === 0, mid = i % 5 === 0;
    const r1 = 132, r2 = long ? 144 : mid ? 140 : 137;
    const st = 0.52 + (i / 120) * 0.3;
    fade(line(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a), cx + r2 * Math.cos(a), cy + r2 * Math.sin(a), long ? G5 : G3, long ? 1 : 0.8), st, st + 0.04);
  }
  draw(circle(cx, cy, 132, G3, 0.8), 0.48, 0.62);
  [["0°", 0], ["90°", 90], ["180°", 180], ["270°", 270]].forEach(([lab, d]) => {
    const a = rad(d - 90); fade(text(cx + 156 * Math.cos(a), cy + 156 * Math.sin(a) + 3, lab, "", "middle"), 0.82, 0.9);
  });
  // construction rings + crosshair
  draw(circle(cx, cy, 38, G3, 0.9), 0.28, 0.42);
  draw(circle(cx, cy, 76, G3, 0.9), 0.34, 0.5);
  draw(line(cx - 22, cy, cx + 22, cy, INK, 0.9), 0.22, 0.3);
  draw(line(cx, cy - 22, cx, cy + 22, INK, 0.9), 0.24, 0.32);
  // the swept arc
  const a1 = a0 + 300, E = [cx + R * Math.cos(rad(a1)), cy + R * Math.sin(rad(a1))];
  if (opts.frame !== false) draw(path(`M${P[0]} ${P[1]} A ${R} ${R} 0 1 1 ${E[0]} ${E[1]}`, INK, 1.3), 0.5, 0.82);
  // compass body
  const leg = (tip, off) => {
    const d = [tip[0] - H[0], tip[1] - H[1]], l = Math.hypot(d[0], d[1]), u = [d[0] / l, d[1] / l], q = [-u[1], u[0]];
    return `M${H[0] + q[0] * off} ${H[1] + q[1] * off} L${tip[0] - u[0] * 18 + q[0] * 2} ${tip[1] - u[1] * 18 + q[1] * 2} L${tip[0]} ${tip[1]} L${tip[0] - u[0] * 18 - q[0] * 2} ${tip[1] - u[1] * 18 - q[1] * 2} L${H[0] - q[0] * off} ${H[1] - q[1] * off}`;
  };
  draw(path(leg([cx, cy], 5), INK), 0.02, 0.2);
  draw(path(leg(P, 5), INK), 0.1, 0.28);
  draw(circle(H[0], H[1], 9, INK, 1, PAPER), 0, 0.1);
  draw(circle(H[0], H[1], 2.5, INK), 0.06, 0.12);
  draw(line(H[0], H[1] - 9, H[0], H[1] - 34, INK), 0.1, 0.18);
  draw(path(`M${H[0] - 4} ${H[1] - 34} h8 v-14 h-8 z`, INK), 0.14, 0.22);
  fade(circle(P[0], P[1], 2.2, INK, 1, INK), 0.48, 0.52);
  fade(circle(cx, cy, 2.2, INK, 1, INK), 0.2, 0.24);
  fade(text(24, 386, "Fig. 01 — Survey", "cap"), 0.9, 1);
  fade(text(376, 386, "R = 108", "", "end"), 0.9, 1);

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
    },
  };
}
/* buildWireframe(svg) draws the step II wireframe (Option B) the same way:
   a browser frame and 12-column grid, then the page blocks and designer's notes. */
function buildWireframe(svg, opts = {}) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", G3 = "#b5b5b5", G1 = "#e8e6e1", PAPER = "#f5f4f0";
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const circle = (cx, cy, r, stroke, w = 1, fill = "none") => el("circle", { cx, cy, r, stroke, "stroke-width": w, fill, transform: `rotate(-90 ${cx} ${cy})` });
  const rect = (x, y, w, h, stroke, sw = 1, fill = "none") => el("path", { d: `M${x} ${y} h${w} v${h} h${-w} Z`, stroke, "stroke-width": sw, fill, "stroke-linejoin": "round" });
  const text = (x, y, str, cls = "", anchor = "start") => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; return t; };

  const fx = 50, fy = 78, fw = 300, fh = 228;
  // browser frame
  if (opts.frame !== false) draw(rect(fx, fy, fw, fh, INK, 1.2), 0, 0.14);
  draw(line(fx, fy + 18, fx + fw, fy + 18, INK, 0.9), 0.1, 0.18);
  [0, 1, 2].forEach((i) => fade(circle(fx + 12 + i * 10, fy + 9, 2.4, G5, 0.8), 0.14, 0.18));
  // 12-column grid
  const gx = fx + 18, gw = fw - 36, col = gw / 12;
  for (let i = 0; i <= 12; i++) {
    const st = 0.16 + i * 0.012;
    draw(line(gx + i * col, fy + 26, gx + i * col, fy + fh - 8, G1, 1), st, st + 0.1);
  }
  fade(text(fx + fw / 2, fy - 10, "12 COLUMNS · 1280", "", "middle"), 0.3, 0.36);
  // nav
  draw(rect(gx, fy + 32, 22, 10, INK, 0.9), 0.32, 0.38);
  [0, 1, 2].forEach((i) => draw(line(gx + gw - 70 + i * 26, fy + 37, gx + gw - 54 + i * 26, fy + 37, G5, 1.4), 0.34 + i * 0.02, 0.4 + i * 0.02));
  // headline, body copy, button
  [150, 120, 90].forEach((len, i) => draw(line(gx, fy + 74 + i * 17, gx + len, fy + 74 + i * 17, INK, 6), 0.42 + i * 0.04, 0.5 + i * 0.04));
  [130, 100].forEach((len, i) => draw(line(gx, fy + 130 + i * 9, gx + len, fy + 130 + i * 9, G3, 2), 0.56 + i * 0.03, 0.62 + i * 0.03));
  draw(rect(gx, fy + 152, 58, 16, INK, 1, INK), 0.62, 0.7);
  // image placeholder
  const ix = gx + col * 7.2, iy = fy + 62, iw = col * 4.8, ih = 106;
  draw(rect(ix, iy, iw, ih, INK, 0.9), 0.48, 0.58);
  draw(line(ix, iy, ix + iw, iy + ih, G3, 0.8), 0.58, 0.64);
  draw(line(ix + iw, iy, ix, iy + ih, G3, 0.8), 0.6, 0.66);
  // row of three cards
  [0, 1, 2].forEach((i) => {
    const st = 0.68 + i * 0.04;
    draw(rect(gx + i * col * 4 + 2, fy + 180, col * 4 - 6, 34, G5, 0.9), st, st + 0.08);
  });
  // numbered designer's notes
  const note = (n, x, y, tx, ty, st) => {
    draw(line(x, y, tx, ty, G5, 0.7), st, st + 0.05);
    fade(circle(tx, ty, 7, INK, 0.9, PAPER), st + 0.04, st + 0.07);
    fade(text(tx, ty + 2.6, n, "", "middle"), st + 0.05, st + 0.08);
  };
  note("1", gx, fy + 74, fx - 22, fy + 60, 0.82);
  note("2", gx + 58, fy + 160, fx - 22, fy + 200, 0.86);
  note("3", ix + iw, iy + ih, fx + fw + 22, fy + 170, 0.9);
  fade(text(24, 386, "Fig. 02 — Wireframe", "cap"), 0.9, 1);
  fade(text(376, 386, "v2 · desktop", "", "end"), 0.92, 1);

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
    },
  };
}
/* buildDevices(svg) draws the step III devices (Option B) the same way:
   a desktop, tablet and phone, each showing the same page reflowed for its
   screen, then a check mark under each. */
function buildDevices(svg, opts = {}) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", PAPER = "#f5f4f0";
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const path = (d, stroke, w = 1, fill = "none") => el("path", { d, stroke, "stroke-width": w, fill, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const box = (x, y, w, h, stroke, sw = 1, fill = "none") => path(`M${x} ${y} h${w} v${h} h${-w} Z`, stroke, sw, fill);
  const rrect = (x, y, w, h, r, stroke, sw = 1, fill = "none") => el("rect", { x, y, width: w, height: h, rx: r, stroke, "stroke-width": sw, fill });
  const text = (x, y, str, cls = "", anchor = "start") => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; return t; };

  // the same page, laid out for each screen width (cols = side-by-side on wide screens)
  const layout = (sx, sy, sw, sh, st, cols) => {
    const pad = sw * 0.1;
    draw(line(sx + pad, sy + pad, sx + pad + sw * 0.18, sy + pad, INK, 2), st, st + 0.04);
    draw(line(sx + pad, sy + pad + sh * 0.2, sx + pad + sw * (cols ? 0.42 : 0.7), sy + pad + sh * 0.2, INK, 4), st + 0.03, st + 0.08);
    draw(line(sx + pad, sy + pad + sh * 0.3, sx + pad + sw * (cols ? 0.3 : 0.5), sy + pad + sh * 0.3, INK, 4), st + 0.05, st + 0.1);
    if (cols) draw(box(sx + sw * 0.56, sy + pad + sh * 0.12, sw * 0.34, sh * 0.4, G5, 0.8), st + 0.06, st + 0.12);
    else draw(box(sx + pad, sy + sh * 0.5, sw - pad * 2, sh * 0.28, G5, 0.8), st + 0.06, st + 0.12);
    draw(box(sx + pad, sy + sh * (cols ? 0.62 : 0.84), sw * (cols ? 0.2 : 0.4), sh * 0.07, INK, 0.8, INK), st + 0.1, st + 0.14);
  };
  // desktop monitor
  if (opts.frame !== false) draw(box(34, 92, 214, 136, INK, 1.2), 0, 0.14);
  draw(path("M126 228 L120 254 M156 228 L162 254 M104 254 H178", INK), 0.1, 0.18);
  layout(34, 92, 214, 136, 0.3, true);
  // tablet
  draw(rrect(266, 118, 102, 138, 7, INK, 1.2, PAPER), 0.14, 0.26);
  layout(272, 126, 90, 122, 0.42, false);
  // phone, in front
  draw(rrect(214, 196, 58, 112, 9, INK, 1.2, PAPER), 0.22, 0.34);
  layout(219, 206, 48, 92, 0.54, false);
  // a check mark and screen width under each device
  [[141, 276, "1440"], [317, 276, "768"], [243, 328, "390"]].forEach(([cx, cy, lab], i) => {
    const st = 0.78 + i * 0.04;
    draw(path(`M${cx - 7} ${cy} l5 5 l10 -11`, INK, 1.4), st, st + 0.05);
    fade(text(cx + 12, cy + 3, lab), st + 0.02, st + 0.06);
  });
  fade(text(24, 386, "Fig. 03 — Responsive", "cap"), 0.9, 1);
  fade(text(376, 386, "3 / 3 passed", "", "end"), 0.92, 1);

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
    },
  };
}
/* buildInsight(svg) draws the step IV analytics panel (Option L) the same way:
   a hairline browser window titled "Since launch", a rising curve over fine
   hatching, and three quiet indicators. */
function buildInsight(svg, opts = {}) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", G3 = "#b5b5b5", G1 = "#e8e6e1";
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const circle = (cx, cy, r, stroke, w = 1, fill = "none") => el("circle", { cx, cy, r, stroke, "stroke-width": w, fill, transform: `rotate(-90 ${cx} ${cy})` });
  const path = (d, stroke, w = 1, fill = "none") => el("path", { d, stroke, "stroke-width": w, fill, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const box = (x, y, w, h, stroke, sw = 1) => path(`M${x} ${y} h${w} v${h} h${-w} Z`, stroke, sw);
  // text with an optional class (serif / serif-i) and size
  const text = (x, y, str, cls = "", anchor = "start", size) => {
    const t = el("text", { x, y, "text-anchor": anchor, class: cls });
    t.textContent = str;
    if (size) t.style.fontSize = size + "px";
    return t;
  };

  // window (same proportions as the step II wireframe)
  const FX = 50, FY = 78, FW = 300, FH = 228;
  if (opts.frame !== false) draw(box(FX, FY, FW, FH, INK, 1), 0, 0.14);
  draw(line(FX, FY + 20, FX + FW, FY + 20, INK, 0.7), 0.08, 0.16);
  [0, 1, 2].forEach((i) => fade(circle(FX + 11 + i * 9, FY + 10, 2, G3, 0.8), 0.12, 0.16));
  // heading
  const px = FX + 26, pw = FW - 52;
  fade(text(px, FY + 56, "Since launch", "serif", "start", 24), 0.16, 0.24);
  fade(text(px + pw, FY + 54, "ANALYTICS", "", "end", 6.5), 0.2, 0.26);
  draw(line(px, FY + 68, px + pw, FY + 68, INK, 0.8), 0.2, 0.3);
  // chart: hairline curve over fine hatching
  const cx0 = px, cy0 = FY + 156, cw = pw, ch = 70;
  const curve = (x) => cy0 - ch * (0.12 + 0.85 * Math.pow(x, 1.7));
  let d = "";
  for (let i = 0; i <= 40; i++) { const x = i / 40; d += (i ? " L" : "M") + (cx0 + x * cw).toFixed(1) + " " + curve(x).toFixed(1); }
  for (let i = 0; i <= 40; i++) {
    const x = cx0 + (i / 40) * cw, st = 0.5 + i * 0.006;
    fade(line(x, curve(i / 40) + 2, x, cy0, G1, 1), st, st + 0.03);
  }
  draw(line(cx0, cy0, cx0 + cw, cy0, G5, 0.8), 0.3, 0.4);
  draw(path(d, INK, 1.2), 0.38, 0.66);
  fade(circle(cx0 + cw, curve(1), 2.6, INK, 1, INK), 0.64, 0.68);
  ["M1", "M2", "M3", "M4", "M5", "M6"].forEach((m, i) => fade(text(cx0 + (i / 5) * cw, cy0 + 12, m, "", i === 0 ? "start" : i === 5 ? "end" : "middle", 6), 0.34, 0.4));
  // three indicators
  const iy = FY + 186, colW = pw / 3;
  [["VISITORS", "Rising"], ["INQUIRIES", "Rising"], ["PAGE SPEED", "Fast"]].forEach(([lab, val], i) => {
    const x = px + i * colW, st = 0.7 + i * 0.05;
    if (i) draw(line(x, iy, x, iy + 26, G1, 1), st, st + 0.04);
    fade(text(x + (i ? 10 : 0), iy + 6, lab, "", "start", 6), st, st + 0.04);
    fade(text(x + (i ? 10 : 0), iy + 24, val, "serif-i", "start", 14), st + 0.02, st + 0.06);
  });
  fade(text(24, 386, "Fig. 04 — Insight", "cap"), 0.9, 1);
  fade(text(376, 386, "after launch", "", "end"), 0.92, 1);

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
    },
  };
}
/* buildProcessMorph(svg) puts all four drawings into ONE <svg> and morphs between them.

   How the morph works (classy, not cartoony):
     • One hairline outline is shared by every drawing. It is the arc the
       compass sweeps (I), which closes and squares off into the wireframe's
       browser window (II), settles into the desktop monitor (III), then opens
       back out into the analytics window (IV).
     • While that outline changes shape, the old drawing's details un-draw
       themselves (last stroke first) and the new drawing's details draw in.

   update(seg, intro) is called on scroll. seg runs 0 → 4 through the four
   steps (same timing as the line and diamonds); intro is how far the section
   has arrived on screen (0 → 1), used for the first drawing.
   show(k) jumps straight to drawing k with no animation (reduced motion).   */
function buildProcessMorph(svg) {
  const NS = "http://www.w3.org/2000/svg";
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const HOLD = 0.5, n = 4;

  // the shared outline sits underneath the drawings
  const outline = document.createElementNS(NS, "path");
  [["fill", "none"], ["stroke", "#141414"], ["stroke-width", 1.2], ["stroke-linejoin", "round"], ["stroke-linecap", "round"], ["pathLength", 1]]
    .forEach(([k, v]) => outline.setAttribute(k, v));
  svg.appendChild(outline);

  // each drawing gets its own layer, built without its outline
  const layers = [buildCompass, buildWireframe, buildDevices, buildInsight].map((build) => {
    const g = document.createElementNS(NS, "g");
    svg.appendChild(g);
    return { g, art: build(g, { frame: false }) };
  });

  // The outline's four shapes, as rounded rectangles [x, y, width, height, corner radius].
  // A circle is just a square with fully rounded corners, so every in-between
  // frame is a clean rounded rectangle — no wobbles or bevels.
  const shapes = [
    [92, 106, 216, 216, 108],     // I   the compass's circle (centre 200,214, radius 108)
    [50, 78, 300, 228, 0],        // II  the wireframe's browser window
    [34, 92, 214, 136, 0],        // III the desktop monitor
    [50, 78, 300, 228, 0],        // IV  the analytics window
  ];
  const f2 = (v) => v.toFixed(2);
  const roundRect = ([x, y, w, h, r]) => {
    r = Math.min(r, w / 2, h / 2);
    if (r < 0.01) return `M${f2(x)} ${f2(y)} H${f2(x + w)} V${f2(y + h)} H${f2(x)} Z`;
    return `M${f2(x + r)} ${f2(y)} H${f2(x + w - r)} A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + w)} ${f2(y + r)}`
      + ` V${f2(y + h - r)} A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + w - r)} ${f2(y + h)}`
      + ` H${f2(x + r)} A${f2(r)} ${f2(r)} 0 0 1 ${f2(x)} ${f2(y + h - r)}`
      + ` V${f2(y + r)} A${f2(r)} ${f2(r)} 0 0 1 ${f2(x + r)} ${f2(y)} Z`;
  };
  // step I's arc starts where the compass's pencil leg rests (-38°) and sweeps clockwise
  const ARC_START = (-38 * Math.PI) / 180;
  const ap = (a) => `${f2(200 + 108 * Math.cos(a))} ${f2(214 + 108 * Math.sin(a))}`;
  const arcPath = `M${ap(ARC_START)} A108 108 0 1 1 ${ap(ARC_START + Math.PI)} A108 108 0 1 1 ${ap(ARC_START)}`;

  let lastKey = "";
  const setShape = (a, b, m) => {
    const key = `${a}:${b}:${m.toFixed(4)}`;
    if (key === lastKey) return;
    lastKey = key;
    if (a === 0 && b === 0) { outline.setAttribute("d", arcPath); return; }
    outline.setAttribute("d", roundRect(shapes[a].map((v, i) => v + (shapes[b][i] - v) * m)));
  };
  const setLength = (f) => {                                // how much of the outline is drawn (0 → 1)
    outline.style.opacity = f <= 0.001 ? 0 : 1;
    outline.style.strokeDasharray = f >= 0.999 ? "none" : "1 1";
    outline.style.strokeDashoffset = f >= 0.999 ? 0 : 1 - f;
  };
  const setDetail = (k, d) => {
    layers[k].g.style.display = d <= 0.001 ? "none" : "";
    layers[k].art.render(d);
  };

  return {
    update(seg, intro) {
      // details: draw in as their step arrives, un-draw as the line moves on
      for (let k = 0; k < n; k++) {
        const inP = k === 0 ? intro : clamp01((seg - (k - 0.2)) / 0.55);
        const outP = k < n - 1 ? 1 - clamp01((seg - (k + HOLD)) / ((1 - HOLD) * 0.45)) : 1;
        setDetail(k, Math.min(inP, outP));
      }
      // the shared outline
      if (seg < HOLD) {                                     // step I: the compass sweeps its 300° arc
        setShape(0, 0, 0);
        setLength((5 / 6) * easeOut(clamp01((intro - 0.5) / 0.32)));
        return;
      }
      const k = Math.min(Math.floor(seg), n - 1);
      const t = k < n - 1 ? clamp01((seg - k - HOLD) / (1 - HOLD)) : 0;   // 0 → 1 while the line travels
      if (k === 0) {                                        // the arc closes into a circle, then eases into the window
        const close = clamp01(t / 0.25);
        if (close < 1) { setShape(0, 0, 0); setLength(5 / 6 + (1 / 6) * easeInOut(close)); }
        else { setLength(1); setShape(0, 1, easeInOut(clamp01((t - 0.25) / 0.6))); }
      } else {
        setLength(1);
        setShape(k, Math.min(k + 1, n - 1), easeInOut(clamp01((t - 0.15) / 0.7)));
      }
    },
    show(k) {
      k = Math.max(0, Math.min(n - 1, k));
      layers.forEach((_, i) => setDetail(i, i === k ? 1 : 0));
      setShape(k, k === 0 ? 0 : k, 0);
      setLength(1);
    },
  };
}
/* buildElevation(svg) draws the Services 01 illustration (Custom Website Design, Option D):
   a web page drawn like an architect's elevation, with floor lines, dimension
   lines, a section marker and a title block marked "Bespoke". Same { render(p) } API. */
function buildElevation(svg) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", G3 = "#b5b5b5";
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; parts.push({ e, s, en, k: "draw" }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const path = (d, stroke, w = 1) => el("path", { d, stroke, "stroke-width": w, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" });
  const box = (x, y, w, h, stroke, sw = 1) => path(`M${x} ${y} h${w} v${h} h${-w} Z`, stroke, sw);
  const circle = (cx, cy, r, stroke, w = 1) => el("circle", { cx, cy, r, stroke, "stroke-width": w, fill: "none", transform: `rotate(-90 ${cx} ${cy})` });
  const text = (x, y, str, cls = "", anchor = "start", size) => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; if (size) t.style.fontSize = size + "px"; return t; };

  const X = 92, Y = 62, W = 216, H = 236;
  draw(box(X, Y, W, H, INK, 1.2), 0, 0.14);
  // the "floors" of the page
  [[0.08, "NAV"], [0.46, "HERO"], [0.74, "SERVICES"]].forEach(([f, lab], i) => {
    const y = Y + H * f, st = 0.14 + i * 0.05;
    draw(line(X, y, X + W, y, G5, 0.8), st, st + 0.08);
    fade(text(X + W + 8, y + (i ? -4 : 6), lab, "", "start", 5.5), st + 0.06, st + 0.1);
  });
  // contents
  draw(box(X + 12, Y + 6, 18, 8, INK, 0.8), 0.3, 0.34);
  [0, 1, 2].forEach((i) => draw(line(X + W - 70 + i * 22, Y + 10, X + W - 56 + i * 22, Y + 10, G5, 1.2), 0.32, 0.36));
  draw(line(X + 16, Y + 52, X + 130, Y + 52, INK, 6), 0.34, 0.42);
  draw(line(X + 16, Y + 68, X + 100, Y + 68, INK, 6), 0.37, 0.45);
  draw(line(X + 16, Y + 84, X + 110, Y + 84, G3, 2), 0.4, 0.46);
  draw(circle(X + 168, Y + 66, 30, G5, 0.8), 0.38, 0.48);
  [0, 1, 2].forEach((i) => draw(box(X + 12 + i * 66, Y + H * 0.5 + 6, 60, 50, G5, 0.8), 0.44 + i * 0.03, 0.52 + i * 0.03));
  [0, 1, 2, 3].forEach((i) => draw(line(X + 16, Y + H * 0.78 + 12 + i * 9, X + 16 + [150, 120, 170, 90][i], Y + H * 0.78 + 12 + i * 9, G3, 2), 0.5 + i * 0.02, 0.56 + i * 0.02));
  // dimension lines
  const dy = Y + H + 18;
  draw(line(X, dy, X + W, dy, G5, 0.7), 0.6, 0.68);
  draw(path(`M${X} ${dy - 4} V${dy + 4} M${X + W} ${dy - 4} V${dy + 4}`, G5, 0.7), 0.64, 0.68);
  fade(text(X + W / 2, dy - 4, "1280", "", "middle", 6.5), 0.66, 0.7);
  const dx = X - 20;
  draw(line(dx, Y, dx, Y + H * 0.46, G5, 0.7), 0.62, 0.7);
  draw(path(`M${dx - 4} ${Y} H${dx + 4} M${dx - 4} ${Y + H * 0.46} H${dx + 4}`, G5, 0.7), 0.66, 0.7);
  fade(text(dx - 6, Y + H * 0.23, "FOLD", "", "end", 5.5), 0.68, 0.72);
  // section marker
  draw(circle(X + W + 30, Y + H * 0.6, 9, INK, 0.9), 0.7, 0.76);
  fade(text(X + W + 30, Y + H * 0.6 + 4, "A", "serif", "middle", 11), 0.74, 0.78);
  draw(line(X + W + 4, Y + H * 0.6, X + W + 21, Y + H * 0.6, INK, 0.8), 0.72, 0.76);
  // title block
  const tx = 262, ty = 330;
  draw(box(tx, ty, 112, 40, INK, 0.9), 0.76, 0.84);
  draw(line(tx, ty + 16, tx + 112, ty + 16, INK, 0.6), 0.8, 0.84);
  draw(line(tx + 62, ty + 16, tx + 62, ty + 40, INK, 0.6), 0.82, 0.86);
  fade(text(tx + 6, ty + 11, "FLECHA — DWG 01", "", "start", 5.5), 0.84, 0.88);
  fade(text(tx + 6, ty + 33, "Bespoke", "serif-i", "start", 12), 0.86, 0.9);
  fade(text(tx + 68, ty + 31, "SCALE 1:1", "", "start", 5.5), 0.86, 0.9);

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; }
        else e.style.opacity = t;
      });
    },
  };
}
/* buildLayers(svg) draws the Services 02 illustration (Development & Build, Option J):
   the page pulled apart into three floating layers in an isometric view —
   Structure (markup), Style (design) and Interaction (behavior). Same { render(p) } API. */
function buildLayers(svg) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", G3 = "#b5b5b5", G1 = "#e8e6e1", PAPER = "#f5f4f0";
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const path = (d, stroke, w = 1, fill = "none") => el("path", { d, stroke, "stroke-width": w, fill, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const text = (x, y, str, cls = "", anchor = "start", size) => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; if (size) t.style.fontSize = size + "px"; return t; };

  // isometric projection: (u, v) across a layer, z = how high the layer floats
  const W = 140, D = 100, c = Math.cos(Math.PI / 6), cx = 183, cy0 = 236;
  const P = (u, v, z) => [cx + (u - v) * c, cy0 + (u + v) * 0.5 - z];
  const poly = (pts) => "M" + pts.map((q) => q.map((n) => n.toFixed(1)).join(" ")).join(" L") + " Z";
  const seg = (u1, v1, u2, v2, z, stroke, w, st, en) => { const a = P(u1, v1, z), b = P(u2, v2, z); return draw(line(a[0], a[1], b[0], b[1], stroke, w), st, en); };
  const box = (u, v, w, d, z, stroke, sw, st, en, fill = "none") => draw(path(poly([P(u, v, z), P(u + w, v, z), P(u + w, v + d, z), P(u, v + d, z)]), stroke, sw, fill), st, en);
  const Z = [0, 86, 172];

  // dashed alignment lines between the layers
  [[0, 0], [W, 0], [0, D], [W, D]].forEach(([u, v], i) => {
    const a = P(u, v, Z[0]), b = P(u, v, Z[2]);
    const l = line(a[0], a[1], b[0], b[1], G3, 0.6); l.setAttribute("stroke-dasharray", "2 3");
    fade(l, 0.02 + i * 0.02, 0.1 + i * 0.02);
  });
  // 1 — structure: the bare layout
  box(0, 0, W, D, Z[0], INK, 1.1, 0.06, 0.18, PAPER);
  box(10, 8, W - 20, 12, Z[0], G5, 0.7, 0.16, 0.22);
  box(10, 28, 66, 34, Z[0], G5, 0.7, 0.18, 0.24);
  box(84, 28, 46, 34, Z[0], G5, 0.7, 0.2, 0.26);
  [0, 1, 2].forEach((i) => box(10 + i * 41, 70, 36, 22, Z[0], G5, 0.7, 0.22 + i * 0.02, 0.28 + i * 0.02));
  // 2 — style: type, image and color
  box(0, 0, W, D, Z[1], INK, 1.1, 0.32, 0.44, PAPER);
  seg(12, 34, 70, 34, Z[1], INK, 4, 0.42, 0.48);
  seg(12, 42, 56, 42, Z[1], INK, 4, 0.44, 0.5);
  seg(12, 52, 64, 52, Z[1], G3, 1.6, 0.46, 0.5);
  box(84, 28, 46, 34, Z[1], G5, 0.8, 0.46, 0.52, G1);
  [INK, "#3a3a3a", G5, G1].forEach((f, i) => box(12 + i * 12, 74, 9, 9, i ? G3 : INK, 0.6, 0.5 + i * 0.02, 0.54 + i * 0.02, f));
  // 3 — interaction: a button, its focus ring and a cursor
  box(0, 0, W, D, Z[2], INK, 1.1, 0.56, 0.68, PAPER);
  box(12, 40, 34, 12, Z[2], INK, 0.9, 0.66, 0.72, INK);
  const ring = path(poly([P(8, 36, Z[2]), P(50, 36, Z[2]), P(50, 56, Z[2]), P(8, 56, Z[2])]), INK, 0.6);
  ring.setAttribute("stroke-dasharray", "2 2"); fade(ring, 0.72, 0.76);
  const [qx, qy] = P(44, 54, Z[2]);
  draw(path(`M${qx} ${qy} l0 14 l4 -4 l3 7 l2.5 -1 l-3 -7 l5.5 0 Z`, INK, 0.9, PAPER), 0.74, 0.8);
  box(84, 30, 40, 10, Z[2], G5, 0.7, 0.7, 0.76);
  seg(84, 50, 124, 50, Z[2], G3, 1.6, 0.72, 0.76);
  // labels
  [["INTERACTION", "Behavior", Z[2]], ["STYLE", "Design", Z[1]], ["STRUCTURE", "Markup", Z[0]]].forEach(([lab, sub, z], i) => {
    const [x, y] = P(W, 0, z), st = 0.8 + i * 0.03;
    draw(line(x + 4, y, x + 18, y, G5, 0.6), st, st + 0.04);
    fade(text(x + 22, y - 1, lab, "", "start", 5.5), st + 0.02, st + 0.06);
    fade(text(x + 22, y + 11, sub, "serif-i", "start", 11), st + 0.03, st + 0.07);
  });

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
    },
  };
}
/* buildCardSpec(svg) draws the Services 03 illustration (Brand & Visual Identity, Option Q):
   a business card front drawn as a print specification — trim, bleed and safe-area
   lines, crop marks, measured size, and callouts for logo, type and color.
   The logo is a neutral sample client mark, not Flecha's. Same { render(p) } API. */
function buildCardSpec(svg) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", G3 = "#b5b5b5", G1 = "#e8e6e1";
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const path = (d, stroke, w = 1, fill = "none") => el("path", { d, stroke, "stroke-width": w, fill, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const box = (x, y, w, h, stroke, sw = 1, fill = "none") => path(`M${x} ${y} h${w} v${h} h${-w} Z`, stroke, sw, fill);
  const circle = (cx, cy, r, stroke, w = 1, fill = "none") => el("circle", { cx, cy, r, stroke, "stroke-width": w, fill, transform: `rotate(-90 ${cx} ${cy})` });
  const text = (x, y, str, cls = "", anchor = "start", size) => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; if (size) t.style.fontSize = size + "px"; return t; };
  const dashed = (e, pattern) => { e.setAttribute("stroke-dasharray", pattern); return e; };
  const label = (x1, y1, x2, y2, lab, note, st) => {
    draw(path(`M${x1} ${y1} L${x2} ${y2} H${x2 + 10}`, G5, 0.6), st, st + 0.05);
    fade(circle(x1, y1, 1.6, INK, 1, INK), st, st + 0.03);
    fade(text(x2 + 14, y2 - 1, lab, "", "start", 5.5), st + 0.02, st + 0.06);
    fade(text(x2 + 14, y2 + 11, note, "serif-i", "start", 11), st + 0.03, st + 0.07);
  };

  const X = 72, Y = 128, W = 196, H = 112;
  // bleed, trim and safe area
  fade(dashed(box(X - 8, Y - 8, W + 16, H + 16, G3, 0.6), "4 3"), 0.02, 0.1);
  draw(box(X, Y, W, H, INK, 1.1), 0.06, 0.2);
  fade(dashed(box(X + 12, Y + 12, W - 24, H - 24, G3, 0.6), "1 2.5"), 0.16, 0.24);
  // crop marks
  [[X, Y, -1, -1], [X + W, Y, 1, -1], [X, Y + H, -1, 1], [X + W, Y + H, 1, 1]].forEach(([x, y, sx, sy], i) => {
    draw(path(`M${x + sx * 12} ${y} H${x + sx * 26} M${x} ${y + sy * 12} V${y + sy * 26}`, INK, 0.6), 0.2 + i * 0.02, 0.26 + i * 0.02);
  });
  // a sample client mark: ring, tinted half-disc, dot
  const mx = X + 42, my = Y + 46, r = 17;
  draw(circle(mx, my, r, INK, 0.9), 0.3, 0.38);
  draw(path(`M${mx} ${my - r} A${r} ${r} 0 0 0 ${mx} ${my + r} Z`, INK, 0.7, G1), 0.34, 0.4);
  draw(circle(mx + r * 0.43, my, r * 0.2, INK, 0.7, INK), 0.38, 0.42);
  // name, title, contact lines, two colour chips
  draw(line(X + 74, Y + 42, X + 156, Y + 42, INK, 3), 0.42, 0.48);
  draw(line(X + 74, Y + 52, X + 130, Y + 52, G3, 1.4), 0.44, 0.48);
  [0, 1, 2].forEach((i) => draw(line(X + 74, Y + 74 + i * 8, X + 74 + [70, 58, 64][i], Y + 74 + i * 8, G3, 1.2), 0.46 + i * 0.02, 0.5 + i * 0.02));
  draw(box(X + W - 34, Y + H - 24, 9, 9, G5, 0.6, G1), 0.5, 0.54);
  draw(box(X + W - 23, Y + H - 24, 9, 9, INK, 0.6, G5), 0.52, 0.56);
  // dimensions
  draw(line(X, Y - 36, X + W, Y - 36, G5, 0.6), 0.56, 0.61);
  draw(path(`M${X} ${Y - 39} V${Y - 33} M${X + W} ${Y - 39} V${Y - 33}`, G5, 0.6), 0.59, 0.62);
  fade(text(X + W / 2, Y - 40, "3.5 IN", "", "middle", 6), 0.6, 0.63);
  draw(line(X - 38, Y, X - 38, Y + H, G5, 0.6), 0.58, 0.63);
  draw(path(`M${X - 41} ${Y} H${X - 35} M${X - 41} ${Y + H} H${X - 35}`, G5, 0.6), 0.61, 0.64);
  fade(text(X - 43, Y + H / 2 + 2, "2 IN", "", "end", 6), 0.62, 0.65);
  // callouts
  label(X + 59, Y + 40, X + W + 34, Y - 4, "LOGO", "Primary mark", 0.66);
  label(X + 156, Y + 42, X + W + 34, Y + 46, "TYPE", "Serif · 9 pt", 0.72);
  label(X + W - 14, Y + H - 20, X + W + 34, Y + H + 18, "COLOR", "Two-tone", 0.78);
  // legend
  fade(text(X, Y + H + 52, "— TRIM     - - BLEED     ··· SAFE AREA", "", "start", 5.5), 0.84, 0.9);

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
    },
  };
}
/* buildScoredResults(svg) draws the Services 04 illustration (Search & Performance, Option X):
   a search listing where every result carries its own small speed dial. The fastest
   site (96) ranks first in crisp ink; slower sites (71, 48) sit lower and fade.
   No real search engine is shown. Same { render(p) } API. */
function buildScoredResults(svg) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", G3 = "#b5b5b5", G1 = "#e8e6e1", PAPER = "#f5f4f0";
  const parts = [], needles = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const path = (d, stroke, w = 1, fill = "none") => el("path", { d, stroke, "stroke-width": w, fill, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const circle = (cx, cy, r, stroke, w = 1, fill = "none") => el("circle", { cx, cy, r, stroke, "stroke-width": w, fill, transform: `rotate(-90 ${cx} ${cy})` });
  const text = (x, y, str, cls = "", anchor = "start", size) => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; if (size) t.style.fontSize = size + "px"; return t; };

  // a small hairline half-dial whose needle sweeps up to val
  const gauge = (cx, cy, R, val, st, ink, zone) => {
    const pt = (v, rad) => { const a = Math.PI + (v / 100) * Math.PI; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; };
    if (zone) {
      const r2 = R * 0.86, z0 = pt(90, R), z1 = pt(100, R), z2 = pt(100, r2), z3 = pt(90, r2);
      draw(path(`M${z0[0]} ${z0[1]} A${R} ${R} 0 0 1 ${z1[0]} ${z1[1]} L${z2[0]} ${z2[1]} A${r2} ${r2} 0 0 0 ${z3[0]} ${z3[1]} Z`, G5, 0.5, G1), st + 0.18, st + 0.24);
    }
    const a0 = pt(0, R), a1 = pt(100, R);
    draw(path(`M${a0[0]} ${a0[1]} A${R} ${R} 0 0 1 ${a1[0]} ${a1[1]}`, ink, 1), st, st + 0.14);
    draw(line(cx - R - 6, cy, cx + R + 6, cy, G3, 0.6), st + 0.08, st + 0.16);
    for (let v = 0; v <= 100; v += 10) {
      const p = pt(v, R), q = pt(v, R - R * 0.12);
      draw(line(p[0], p[1], q[0], q[1], ink, 0.7), st + 0.1 + v * 0.001, st + 0.14 + v * 0.001);
    }
    const nd = path(`M${cx} ${cy} L${cx - R * 0.8} ${cy}`, ink, 1.2);
    fade(nd, st + 0.2, st + 0.24);
    needles.push({ e: nd, cx, cy, val, s: st + 0.22 });
    draw(circle(cx, cy, 2.2, ink, 0.8, PAPER), st + 0.22, st + 0.28);
  };

  const X = 48, W = 196;
  // search bar
  draw(path(`M${X + 11} 64 H${X + W + 80} a11 11 0 0 1 0 22 H${X + 11} a11 11 0 0 1 0 -22 Z`, INK, 0.9), 0.02, 0.14);
  draw(circle(X + 17, 74, 3.6, INK, 0.8), 0.12, 0.16);
  draw(line(X + 19.6, 76.6, X + 23, 80, INK, 0.8), 0.14, 0.17);
  draw(line(X + 31, 75, X + 100, 75, G5, 1.1), 0.16, 0.2);
  // three results, fastest first
  [[112, 96, INK, G5, G3], [196, 71, G3, G3, G1], [280, 48, G1, G1, G1]].forEach(([y, val, t, u, d], i) => {
    const st = 0.2 + i * 0.14;
    draw(line(X - 6, y - 12, X + W + 96, y - 12, G1, 1), st - 0.02, st + 0.04);
    draw(circle(X + 4, y + 2, 3.2, u, 0.7, i === 0 ? G1 : "none"), st, st + 0.04);
    draw(line(X + 12, y + 2, X + 84, y + 2, u, 1), st + 0.02, st + 0.06);
    draw(line(X, y + 17, X + [140, 124, 132][i], y + 17, t, i === 0 ? 3 : 2.2), st + 0.04, st + 0.1);
    [0, 1].forEach((j) => draw(line(X, y + 30 + j * 8, X + [180, 150][j] - i * 10, y + 30 + j * 8, d, 1), st + 0.06 + j * 0.02, st + 0.11 + j * 0.02));
    const gx = X + W + 52, gy = y + 34;
    gauge(gx, gy, 30, val, st + 0.04, i === 0 ? INK : i === 1 ? G5 : G3, i === 0);
    fade(text(gx, gy + 14, String(val), i === 0 ? "serif" : "serif-i", "middle", 13), st + 0.3, st + 0.36);
    fade(text(X - 14, y + 20, "0" + (i + 1), "", "end", 6), st + 0.06, st + 0.1);
  });

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
      needles.forEach(({ e, cx, cy, val, s }) => {
        const t = easeOut(clamp01((p - s) / 0.3));
        e.setAttribute("transform", `rotate(${(t * val * 1.8).toFixed(2)} ${cx} ${cy})`);
      });
    },
  };
}
/* buildCheckout(svg) draws the Services 05 illustration (E-Commerce, Option B):
   a checkout panel — two items, subtotal and shipping, the total, a payment card,
   a lock and a Pay button — with callouts for total, payment and security.
   No real store is shown. Same { render(p) } API. */
function buildCheckout(svg) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G5 = "#7a7a7a", G3 = "#b5b5b5", G1 = "#e8e6e1", PAPER = "#f5f4f0";
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const path = (d, stroke, w = 1, fill = "none") => el("path", { d, stroke, "stroke-width": w, fill, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const box = (x, y, w, h, stroke, sw = 1, fill = "none") => path(`M${x} ${y} h${w} v${h} h${-w} Z`, stroke, sw, fill);
  const circle = (cx, cy, r, stroke, w = 1, fill = "none") => el("circle", { cx, cy, r, stroke, "stroke-width": w, fill, transform: `rotate(-90 ${cx} ${cy})` });
  const text = (x, y, str, cls = "", anchor = "start", size) => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; if (size) t.style.fontSize = size + "px"; return t; };
  const label = (x1, y1, x2, y2, lab, note, st) => {
    draw(path(`M${x1} ${y1} L${x2} ${y2} H${x2 + 10}`, G5, 0.6), st, st + 0.05);
    fade(circle(x1, y1, 1.6, INK, 1, INK), st, st + 0.03);
    fade(text(x2 + 14, y2 - 1, lab, "", "start", 5.5), st + 0.02, st + 0.06);
    fade(text(x2 + 14, y2 + 11, note, "serif-i", "start", 11), st + 0.03, st + 0.07);
  };

  const X = 72, Y = 52, W = 208, H = 290;
  draw(box(X, Y, W, H, INK, 1.1), 0.02, 0.16);
  fade(text(X + 16, Y + 28, "Checkout", "serif", "start", 17), 0.12, 0.18);
  fade(text(X + W - 16, Y + 27, "2 ITEMS", "", "end", 5.5), 0.14, 0.2);
  draw(line(X + 16, Y + 38, X + W - 16, Y + 38, INK, 0.7), 0.16, 0.22);
  // two items
  [["$148", 0], ["$64", 1]].forEach(([price, i]) => {
    const y = Y + 50 + i * 36, st = 0.22 + i * 0.06;
    draw(box(X + 16, y, 24, 24, G5, 0.6, G1), st, st + 0.06);
    draw(line(X + 50, y + 8, X + 50 + [70, 56][i], y + 8, INK, 1.8), st + 0.02, st + 0.07);
    draw(line(X + 50, y + 17, X + 50 + [40, 48][i], y + 17, G3, 1), st + 0.03, st + 0.07);
    fade(text(X + W - 16, y + 15, price, "serif", "end", 12), st + 0.04, st + 0.08);
  });
  // subtotal, shipping, total
  draw(line(X + 16, Y + 122, X + W - 16, Y + 122, G1, 1), 0.34, 0.38);
  [["SUBTOTAL", "$212"], ["SHIPPING", "FREE"]].forEach(([l, v], i) => {
    fade(text(X + 16, Y + 138 + i * 13, l, "", "start", 5.5), 0.36 + i * 0.02, 0.4 + i * 0.02);
    fade(text(X + W - 16, Y + 138 + i * 13, v, "", "end", 5.5), 0.37 + i * 0.02, 0.41 + i * 0.02);
  });
  draw(line(X + 16, Y + 162, X + W - 16, Y + 162, INK, 0.7), 0.4, 0.44);
  fade(text(X + 16, Y + 182, "TOTAL", "", "start", 6), 0.42, 0.46);
  fade(text(X + W - 16, Y + 186, "$212", "serif", "end", 22), 0.44, 0.5);
  // payment card
  const cx = X + 16, cy = Y + 200;
  draw(path(`M${cx + 4} ${cy} h96 a4 4 0 0 1 4 4 v48 a4 4 0 0 1 -4 4 h-96 a4 4 0 0 1 -4 -4 v-48 a4 4 0 0 1 4 -4 Z`, INK, 0.8, PAPER), 0.48, 0.58);
  draw(box(cx + 10, cy + 12, 14, 10, G5, 0.6, G1), 0.56, 0.6);
  [0, 1, 2, 3].forEach((i) => draw(line(cx + 10 + i * 22, cy + 36, cx + 26 + i * 22, cy + 36, i === 3 ? INK : G3, 1.4), 0.58 + i * 0.015, 0.62 + i * 0.015));
  draw(line(cx + 10, cy + 46, cx + 40, cy + 46, G3, 1), 0.62, 0.65);
  // lock + pay button
  const lx = X + W - 52, ly = cy + 10;
  draw(path(`M${lx + 3} ${ly + 8} v-3 a5 5 0 0 1 10 0 v3`, INK, 0.8), 0.6, 0.64);
  draw(box(lx, ly + 8, 16, 12, INK, 0.8, G1), 0.62, 0.66);
  draw(box(X + 16, Y + H - 30, W - 32, 18, INK, 0.8, INK), 0.66, 0.72);
  const pay = fade(text(X + W / 2, Y + H - 18.5, "PAY $212", "", "middle", 6), 0.7, 0.74);
  pay.style.fill = "#ffffff";
  // callouts
  label(X + W - 16, Y + 180, X + W + 18, Y + 168, "TOTAL", "No surprises", 0.76);
  label(cx + 104, cy + 30, X + W + 18, cy + 40, "PAYMENT", "Card & wallet", 0.8);
  label(lx + 16, ly + 12, X + W + 18, ly - 10, "SECURE", "Encrypted", 0.84);

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
    },
  };
}
/* buildCareCycle(svg) draws the Services 06 illustration (Care & Maintenance, Option F):
   the website at the centre of a circular arrow that keeps going round, with the four
   kinds of care on the circle — updates, security, backups and content — each with a
   small icon and label. Same { render(p) } API. */
function buildCareCycle(svg) {
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const NS = "http://www.w3.org/2000/svg";
  const INK = "#141414", G3 = "#b5b5b5", G1 = "#e8e6e1", PAPER = "#f5f4f0";
  const parts = [];
  const el = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); svg.appendChild(e); return e; };
  const draw = (e, s, en) => { e.setAttribute("pathLength", 1); e.style.strokeDasharray = "1 1"; e.style.strokeDashoffset = 1; const f = e.getAttribute("fill"), filled = !!f && f !== "none"; if (filled) e.style.fillOpacity = 0; parts.push({ e, s, en, k: "draw", filled }); return e; };
  const fade = (e, s, en) => { e.style.opacity = 0; parts.push({ e, s, en, k: "fade" }); return e; };
  const line = (x1, y1, x2, y2, stroke, w = 1) => el("line", { x1, y1, x2, y2, stroke, "stroke-width": w, "stroke-linecap": "round", fill: "none" });
  const path = (d, stroke, w = 1, fill = "none") => el("path", { d, stroke, "stroke-width": w, fill, "stroke-linecap": "round", "stroke-linejoin": "round" });
  const box = (x, y, w, h, stroke, sw = 1, fill = "none") => path(`M${x} ${y} h${w} v${h} h${-w} Z`, stroke, sw, fill);
  const circle = (cx, cy, r, stroke, w = 1, fill = "none") => el("circle", { cx, cy, r, stroke, "stroke-width": w, fill, transform: `rotate(-90 ${cx} ${cy})` });
  const text = (x, y, str, cls = "", anchor = "start", size) => { const t = el("text", { x, y, "text-anchor": anchor, class: cls }); t.textContent = str; if (size) t.style.fontSize = size + "px"; return t; };

  const cx = 200, cy = 206, R = 116;
  // the website in the middle
  const X = cx - 64, Y = cy - 50, W = 128, H = 100;
  draw(box(X, Y, W, H, INK, 1.1), 0.02, 0.16);
  draw(line(X, Y + 16, X + W, Y + 16, INK, 0.7), 0.1, 0.18);
  [0, 1, 2].forEach((i) => fade(circle(X + 9 + i * 8, Y + 8, 2, G3, 0.8), 0.14, 0.18));
  draw(line(X + 16, Y + 38, X + 16 + W * 0.42, Y + 38, INK, 4), 0.18, 0.24);
  draw(line(X + 16, Y + 50, X + 16 + W * 0.3, Y + 50, INK, 4), 0.2, 0.26);
  draw(line(X + 16, Y + 64, X + 16 + W * 0.36, Y + 64, G3, 1.4), 0.22, 0.27);
  draw(box(X + 16, Y + 74, W * 0.2, 11, INK, 0.7, INK), 0.24, 0.3);
  // the cycle: four arcs between the stations, each ending in an arrowhead
  const P = (deg) => [cx + R * Math.cos(deg * Math.PI / 180), cy + R * Math.sin(deg * Math.PI / 180)];
  [-90, 0, 90, 180].forEach((a, i) => {
    const s = P(a + 13), e = P(a + 77), st = 0.22 + i * 0.06;
    draw(path(`M${s[0]} ${s[1]} A${R} ${R} 0 0 1 ${e[0]} ${e[1]}`, INK, 0.9), st, st + 0.1);
    const ang = (a + 77) * Math.PI / 180, tg = [-Math.sin(ang), Math.cos(ang)], nm = [Math.cos(ang), Math.sin(ang)];
    draw(path(`M${e[0] - tg[0] * 6 + nm[0] * 3.5} ${e[1] - tg[1] * 6 + nm[1] * 3.5} L${e[0]} ${e[1]} L${e[0] - tg[0] * 6 - nm[0] * 3.5} ${e[1] - tg[1] * 6 - nm[1] * 3.5}`, INK, 0.9), st + 0.08, st + 0.12);
  });
  // the four stations, each with its icon
  const node = (deg, st, icon) => { const [x, y] = P(deg); draw(circle(x, y, 15, INK, 0.9, PAPER), st, st + 0.06); icon(x, y, st + 0.04); return [x, y]; };
  const up = node(-90, 0.5, (x, y, st) => {                     // updates: refresh arrow
    const r = 7, s = [x + r * Math.cos(-0.3), y + r * Math.sin(-0.3)], e = [x + r * Math.cos(4.4), y + r * Math.sin(4.4)];
    draw(path(`M${s[0]} ${s[1]} A${r} ${r} 0 1 1 ${e[0]} ${e[1]}`, INK, 0.9), st, st + 0.05);
    draw(path(`M${s[0] - 3.5} ${s[1] - 2} L${s[0]} ${s[1]} L${s[0] + 2} ${s[1] - 3.5}`, INK, 0.9), st + 0.03, st + 0.06);
  });
  const sec = node(0, 0.56, (x, y, st) => {                     // security: shield with a tick
    draw(path(`M${x} ${y - 9} L${x + 7} ${y - 6} V${y} C${x + 7} ${y + 5} ${x + 3.5} ${y + 8} ${x} ${y + 9.5} C${x - 3.5} ${y + 8} ${x - 7} ${y + 5} ${x - 7} ${y} V${y - 6} Z`, INK, 0.9, G1), st, st + 0.06);
    draw(path(`M${x - 3} ${y} l2.2 2.4 l4 -4.6`, INK, 0.9), st + 0.04, st + 0.07);
  });
  const bak = node(90, 0.62, (x, y, st) => {                    // backups: a stack of disks
    draw(path(`M${x - 7} ${y - 6} A7 2.6 0 0 1 ${x + 7} ${y - 6} A7 2.6 0 0 1 ${x - 7} ${y - 6} V${y + 6} A7 2.6 0 0 0 ${x + 7} ${y + 6} V${y - 6} M${x - 7} ${y} A7 2.6 0 0 0 ${x + 7} ${y}`, INK, 0.85, G1), st, st + 0.07);
  });
  const con = node(180, 0.68, (x, y, st) => {                   // content: a pencil
    draw(path(`M${x - 6} ${y + 7} L${x - 5} ${y + 3} L${x + 4} ${y - 6} L${x + 7} ${y - 3} L${x - 2} ${y + 6} Z M${x + 2} ${y - 4} l3 3 M${x - 5} ${y + 3} l3 3`, INK, 0.85, PAPER), st, st + 0.07);
  });
  // labels
  const lab = (x, y, a, t1, t2, st) => { fade(text(x, y, t1, "", a, 5.5), st, st + 0.04); fade(text(x, y + 12, t2, "serif-i", a, 11), st + 0.01, st + 0.05); };
  lab(up[0], up[1] - 30, "middle", "UPDATES", "Always current", 0.76);
  lab(sec[0] + 22, sec[1] - 4, "start", "SECURITY", "Monitored", 0.8);
  lab(bak[0], bak[1] + 28, "middle", "BACKUPS", "Every night", 0.84);
  lab(con[0] - 22, con[1] - 4, "end", "CONTENT", "On request", 0.88);

  let last = -1;
  return {
    render(p) {
      if (Math.abs(p - last) < 0.002) return;
      last = p;
      parts.forEach(({ e, s, en, k, filled }) => {
        const t = easeOut(clamp01((p - s) / (en - s)));
        if (k === "draw") { e.style.strokeDashoffset = 1 - t; e.style.visibility = t > 0.001 ? "" : "hidden"; if (filled) e.style.fillOpacity = t; }
        else e.style.opacity = t;
      });
    },
  };
}
window.FlechaArt = { buildCompass, buildWireframe, buildDevices, buildInsight, buildProcessMorph, buildElevation, buildLayers, buildCardSpec, buildScoredResults, buildCheckout, buildCareCycle };

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     PART 1 — SHARED
     ======================================================= */

  const nav = document.getElementById("nav");

  /* ---------- Nav background after scrolling a little ---------- */
  const updateNavBackground = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const siblings = [...entry.target.parentElement.children].filter((el) => el.classList.contains("reveal"));
        const i = Math.max(0, siblings.indexOf(entry.target));
        const step = isMobile() ? 0.05 : 0.08;          // quicker stagger on phones
        entry.target.style.transitionDelay = `${Math.min(i * step, 0.4)}s`;
        entry.target.classList.add("is-visible");
        revealObs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = isMobile() ? 1200 : 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { animateCount(entry.target); countObs.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => countObs.observe(c));
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Process: pinned, step-by-step scroll reveal ----------
     The section stays on screen while the visitor scrolls.
     Each step: it appears → holds while they read → the line travels
     to the next diamond → the next step appears.
     One large drawing sits in the middle and morphs from step to step:
     compass (I) → wireframe (II) → devices (III) → analytics panel (IV). */
  const processSection = document.getElementById("process");
  const processScroll = document.getElementById("processScroll");
  const progressBar = document.getElementById("processProgress");
  const processCount = document.getElementById("processCount");
  const steps = [...document.querySelectorAll(".process__steps .step")];
  const marks = [...document.querySelectorAll(".process__marks i")];
  const rail = document.querySelector(".process__rail");
  const artSvg = document.getElementById("processArt");
  const indexBtns = [...document.querySelectorAll(".process__index button")];
  const ART_LABELS = [
    "Line drawing of a drafting compass sweeping an arc",
    "Line drawing of a website wireframe on a twelve-column grid",
    "Line drawing of a desktop, tablet and phone each showing the same page, each with a check mark",
    "Line drawing of an analytics panel titled Since launch, with a rising curve and three indicators",
  ];
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HOLD = 0.5;   // share of each step's scroll spent holding still before the line moves on

  document.documentElement.classList.add("process-js");

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  /* The morphing drawing — built by buildProcessMorph() at the top of this file */
  const morph = artSvg ? buildProcessMorph(artSvg) : { update() {}, show() {} };
  let labelStep = -2;

  // centre of each diamond along the rail, in px (recomputed on resize)
  let markCenters = [];
  const measureMarks = () => {
    if (!rail) return;
    const r0 = rail.getBoundingClientRect().left;
    markCenters = marks.map((m) => { const r = m.getBoundingClientRect(); return r.left - r0 + r.width / 2; });
  };

  let processPinned = false;
  const updateProcess = () => {
    if (!processScroll || !steps.length) return;

    const vh = window.innerHeight;
    const rect = processScroll.getBoundingClientRect();
    const travel = Math.max(1, processScroll.offsetHeight - vh);
    const p = -rect.top / travel;                   // 0 when pinned, 1 when released
    processPinned = rect.top <= 0 && rect.bottom >= vh;

    // which step, and how far the line has moved toward the next one
    const n = steps.length;
    let pos;                                         // 0 … n-1 (fractional while travelling)
    if (p < 0) {
      pos = rect.top < vh * 0.35 ? 0 : -1;           // step I appears just before pinning
    } else {
      const seg = Math.min(p * n, n - 0.0001);
      const k = Math.floor(seg);
      const moving = k < n - 1 ? clamp01(((seg - k) - HOLD) / (1 - HOLD)) : 0;
      pos = k + moving;
    }
    const current = pos < 0 ? -1 : Math.floor(pos + 0.0001);

    steps.forEach((s, i) => {
      s.classList.toggle("is-shown", i <= current);
      s.classList.toggle("is-current", i === current);
      s.classList.toggle("is-past", i < current);
    });
    marks.forEach((m, i) => m.classList.toggle("is-reached", i <= current));
    indexBtns.forEach((b, i) => {
      b.classList.toggle("is-current", i === Math.max(0, current));
      b.classList.toggle("is-past", i < current);
    });
    processCount.textContent = String(Math.max(1, current + 1)).padStart(2, "0");

    // line fill: from diamond to diamond
    if (!markCenters.length || !markCenters[0]) measureMarks();
    let fill = 0;
    if (pos >= 0 && markCenters.length) {
      const a = Math.floor(pos), b = Math.min(a + 1, n - 1);
      fill = markCenters[a] + (markCenters[b] - markCenters[a]) * (pos - a);
    }
    progressBar.style.width = `${fill}px`;

    // the drawing: the compass draws as the section arrives, then each step morphs into the next
    const intro = clamp01((vh * 0.6 - rect.top) / (vh * 0.6 + travel * (HOLD / n) * 0.85));
    if (REDUCED) morph.show(current);               // reduced motion: switch drawings without animating
    else morph.update(Math.min(p * n, n - 0.0001), intro);
    if (artSvg && current !== labelStep) {
      labelStep = current;
      artSvg.setAttribute("aria-label", ART_LABELS[Math.max(0, current)]);
    }
  };

  // Desktop step list beside the drawing: click a step to scroll to it
  indexBtns.forEach((btn, i) => btn.addEventListener("click", () => {
    const top = processScroll.getBoundingClientRect().top + window.scrollY;
    const travel = processScroll.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + travel * ((i + 0.3) / steps.length), behavior: REDUCED ? "auto" : "smooth" });
  }));
  const updateProcessLine = updateProcess;   // used by the shared scroll loop

  /* ---------- Services: each drawing draws itself once its row scrolls into view ---------- */
  document.querySelectorAll(".service__art svg[data-art]").forEach((svg) => {
    const build = window.FlechaArt[svg.dataset.art];
    if (!build) return;
    const art = build(svg);
    if (REDUCED || !("IntersectionObserver" in window)) { art.render(1); return; }
    art.render(0);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = isMobile() ? 2200 : 2600;
      const tick = (now) => {
        const p = clamp01((now - t0) / dur);
        art.render(p);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(svg);
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq__item").forEach((item) => {
    const q = item.querySelector(".faq__q");
    const a = item.querySelector(".faq__a");
    q.addEventListener("click", () => {
      const open = q.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".faq__q[aria-expanded='true']").forEach((other) => {
        if (other !== q) {
          other.setAttribute("aria-expanded", "false");
          other.nextElementSibling.style.height = "0px";
        }
      });
      q.setAttribute("aria-expanded", String(!open));
      a.style.height = open ? "0px" : `${a.scrollHeight}px`;
    });
  });
  const refreshOpenFaqs = () => {
    document.querySelectorAll(".faq__q[aria-expanded='true']").forEach((q) => {
      q.nextElementSibling.style.height = `${q.nextElementSibling.scrollHeight}px`;
    });
  };

  /* ---------- Carousels (swipe areas on mobile) ----------
     On desktop these are normal grids and the dots are hidden by CSS. */
  const carousels = [...document.querySelectorAll(".carousel-dots")].map((dots) => {
    const track = document.getElementById(dots.dataset.track);
    const visibleItems = () => [...track.children].filter((el) => !el.classList.contains("is-filtered"));

    const build = () => {
      dots.innerHTML = "";
      visibleItems().forEach((item, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", `Go to item ${i + 1}`);
        b.addEventListener("click", () => goTo(item));
        dots.appendChild(b);
      });
      sync();
    };
    const goTo = (item, smooth = true) => {
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      track.scrollTo({ left: item.offsetLeft - pad, behavior: smooth ? "smooth" : "auto" });
    };
    const sync = () => {
      const items = visibleItems();
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      let best = 0, bestDist = Infinity;
      items.forEach((item, i) => {
        const d = Math.abs(item.offsetLeft - pad - track.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      [...dots.children].forEach((d, i) => d.classList.toggle("is-active", i === best));
    };
    track.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
    build();
    return { track, build, goTo, visibleItems };
  });
  const workCarousel = carousels.find((c) => c.track.id === "workTrack");
  const tiersCarousel = carousels.find((c) => c.track.id === "tiersTrack");

  /* ---------- Work filter ---------- */
  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const f = btn.dataset.filter;
      projects.forEach((p) => {
        const show = f === "all" || p.dataset.category === f;
        p.classList.toggle("is-filtered", !show);
        p.style.gridColumn = f === "all" ? "" : "auto";   // desktop: keep grid tidy
      });
      if (workCarousel) {                                 // mobile: reset swipe area
        workCarousel.track.scrollTo({ left: 0 });
        workCarousel.build();
      }
    });
  });

  /* ---------- Contact form ----------
     Validates and shows a confirmation, but does not send email by itself.
     To receive inquiries, sign up for a form service (e.g. Formspree), then set
     FORM_ENDPOINT to the URL they give you.                                     */
  const FORM_ENDPOINT = ""; // e.g. "https://formspree.io/f/yourFormId"

  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");

  if (form) form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    let firstBad = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const wrap = field.closest(".field");
      const ok = field.type === "email"
        ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
        : field.value.trim() !== "";
      wrap.classList.toggle("has-error", !ok);
      if (!ok) { valid = false; firstBad = firstBad || field; }
    });

    if (!valid) {
      status.textContent = "Please complete the highlighted fields.";
      // On phones, bring the first missing field into view
      if (isMobile() && firstBad) firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const submitBtn = form.querySelector("button[type='submit']");
    submitBtn.disabled = true;
    status.textContent = "Sending…";

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        if (!res.ok) throw new Error("Request failed");
      } else {
        await new Promise((r) => setTimeout(r, 700)); // demo mode
      }
      form.reset();
      if (isMobile()) document.activeElement?.blur();  // close the phone keyboard
      status.textContent = "Thank you — your inquiry has been received. We'll be in touch within one business day.";
    } catch (err) {
      status.textContent = "Something went wrong. Please email us directly at hello@flechawebdesign.com.";
    } finally {
      submitBtn.disabled = false;
    }
  });

  if (form) form.querySelectorAll("input, textarea, select").forEach((field) => {
    field.addEventListener("input", () => field.closest(".field").classList.remove("has-error"));
    field.addEventListener("change", () => field.closest(".field").classList.remove("has-error"));
  });

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();


  /* =======================================================
     PART 2 — DESKTOP ONLY
     ======================================================= */

  /* ---------- Hide nav when scrolling down, show when scrolling up ---------- */
  let lastY = window.scrollY;
  const desktopNavAutoHide = () => {
    const y = window.scrollY;
    if (deskMenu && deskMenu.classList.contains("is-open")) { lastY = y; return; }   // keep the bar while the menu is open
    nav.classList.toggle("is-hidden", y > lastY && y > 500);
    lastY = y;
  };

  /* ---------- Menu button (top right) + "index card" menu ----------
     Opens a small card of links under the button. Closes on a link click,
     a click anywhere else, or Escape.                                     */
  const deskBtn = document.getElementById("deskMenuBtn");
  const deskMenu = document.getElementById("deskMenu");
  const setDeskMenu = (open) => {
    if (!deskBtn || !deskMenu) return;
    deskMenu.classList.toggle("is-open", open);
    deskBtn.classList.toggle("is-open", open);
    deskBtn.setAttribute("aria-expanded", String(open));
    deskBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    deskMenu.setAttribute("aria-hidden", String(!open));
    if (open) nav.classList.remove("is-hidden");
  };
  if (deskBtn && deskMenu) {
    deskBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setDeskMenu(!deskMenu.classList.contains("is-open"));
    });
    deskMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDeskMenu(false)));
    document.addEventListener("click", (e) => {
      if (deskMenu.classList.contains("is-open") && !deskMenu.contains(e.target)) setDeskMenu(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && deskMenu.classList.contains("is-open")) { setDeskMenu(false); deskBtn.focus(); }
    });
  }
  const deskLinks = deskMenu ? [...deskMenu.querySelectorAll('.desk-menu__links a[href^="#"]')] : [];

  /* ---------- Highlight the nav link for the section on screen ---------- */
  const navLinks = document.querySelectorAll(".nav__links a");
  // only same-page links (#services); links to another page (../index.html#work) are skipped
  const sections = [...new Set([...navLinks, ...deskLinks]
    .map((a) => a.getAttribute("href") || "")
    .filter((h) => h.startsWith("#")))]
    .map((h) => document.querySelector(h)).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const sectionObs = new IntersectionObserver((entries) => {
      if (isMobile()) return;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
        deskLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => sectionObs.observe(s));
  }


  /* =======================================================
     PART 3 — MOBILE ONLY
     ======================================================= */

  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileCta = document.getElementById("mobileCta");
  const hero = document.querySelector(".hero, .cs-hero");   // homepage or case study
  const contact = document.getElementById("contact");

  /* ---------- Full-screen menu ---------- */
  const setMenu = (open) => {
    mobileMenu.classList.toggle("is-open", open);
    navToggle.classList.toggle("is-open", open);
    nav.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    updateMobileCta();
  };
  navToggle.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("is-open")));
  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Sticky "Start a Project" button ----------
     Appears after the hero, hides when the contact section is on screen. */
  let contactOnScreen = false;
  if (contact && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      contactOnScreen = entry.isIntersecting;
      updateMobileCta();
    }, { threshold: 0.05 }).observe(contact);
  }
  // also steps aside while the Featured Case Study card is on screen (it has its own button)
  let featuredOnScreen = false;
  const featuredEl = document.getElementById("featured");
  if (featuredEl && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      featuredOnScreen = entry.isIntersecting;
      updateMobileCta();
    }, { threshold: 0.15 }).observe(featuredEl);
  }
  // …and while the 3D project drum (carousel.js) is on screen, so it never covers the caption
  let drumOnScreen = false;
  const workTrackEl = document.getElementById("workTrack");
  if (workTrackEl && "IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      drumOnScreen = entry.isIntersecting && workTrackEl.classList.contains("is-drum");
      updateMobileCta();
    }, { threshold: 0.2 }).observe(workTrackEl);
  }
  function updateMobileCta() {
    if (!mobileCta) return;
    const pastHero = window.scrollY > (hero ? hero.offsetHeight * 0.75 : 300);
    const menuOpen = mobileMenu.classList.contains("is-open");
    // also hidden while the Process section is pinned, so it never covers the step text
    mobileCta.classList.toggle("is-visible", isMobile() && pastHero && !contactOnScreen && !menuOpen && !processPinned && !featuredOnScreen && !drumOnScreen);
  }

  /* ---------- Engagements: open on the featured "Signature" card ---------- */
  const centerFeaturedTier = () => {
    if (!tiersCarousel) return;
    const featured = tiersCarousel.track.querySelector(".tier--featured");
    if (!featured) return;
    const track = tiersCarousel.track;
    const left = featured.offsetLeft - (track.clientWidth - featured.offsetWidth) / 2;
    track.scrollTo({ left, behavior: "auto" });
  };


  /* =======================================================
     MODE SWITCHING + SCROLL LOOP
     ======================================================= */

  const enterMode = () => {
    if (isMobile()) {
      nav.classList.remove("is-hidden");
      navLinks.forEach((a) => a.classList.remove("is-active"));
      setDeskMenu(false);
      requestAnimationFrame(() => {
        centerFeaturedTier();
        carousels.forEach((c) => c.build());
      });
    } else {
      setMenu(false);
      if (mobileCta) mobileCta.classList.remove("is-visible");
    }
    measureMarks();
    updateProcessLine();
    refreshOpenFaqs();
  };
  MOBILE_QUERY.addEventListener("change", enterMode);

  const onScroll = () => {
    updateNavBackground();
    updateProcessLine();
    if (isMobile()) {
      updateMobileCta();
    } else {
      desktopNavAutoHide();
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { refreshOpenFaqs(); measureMarks(); updateProcess(); });
  window.addEventListener("load", () => { measureMarks(); updateProcess(); });   // after fonts settle

  enterMode();
  onScroll();
});
