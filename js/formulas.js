// Fórmulas en SVG: desarrollada (todos los átomos y enlaces) y esquemática (zigzag).
// Los datos de coordenadas salen de js/datos.js.
const TINTA = { C:'#14212d', H:'#5b6b78', O:'#c4301a', N:'#2456c9', Cl:'#177a33', Br:'#8a3a1c', F:'#0b7f86' };
const caja = (pts, r) => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs) - r, Math.min(...ys) - r, Math.max(...xs) + r, Math.max(...ys) + r]; };

/* Fórmula desarrollada. U = píxeles por enlace. Devuelve {svg, w, h} sin encajar. */
function desDibujo(k, esp) {
  const m = MOL[k], U = 40, sx = esp ? -1 : 1, P = m.des.map(([x, y]) => [x * U * sx, y * U]);
  let s = '', t = '';
  m.b.forEach(([i, j, o]) => {
    const [x1, y1] = P[i], [x2, y2] = P[j], L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
    const r1 = m.el[i].length > 1 ? 14 : 10.5, r2 = m.el[j].length > 1 ? 14 : 10.5;
    const ln = d => `<path d="M${(x1 + ux * r1 + nx * d).toFixed(1)} ${(y1 + uy * r1 + ny * d).toFixed(1)}L${(x2 - ux * r2 + nx * d).toFixed(1)} ${(y2 - uy * r2 + ny * d).toFixed(1)}"/>`;
    s += o === 2 ? ln(-3.2) + ln(3.2) : ln(0);
  });
  let c = '';
  m.el.forEach((e, i) => { const [x, y] = P[i];
    c += `<circle data-g="${m.g[i]}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${e.length > 1 ? 14 : 11.5}"/>`; t += `<text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" fill="${TINTA[e]}">${e}</text>`; });
  return { c: `<g>${c}</g><g class="enl">${s}</g><g class="atm">${t}</g>`, bb: caja(P, 14) };
}

/* Esquemática (y semidesarrollada dibujada de los anillos, con todos los rótulos: opc.todo). */
function esqDibujo(k, opc = {}) {
  const K = MOL[k].sk, U = opc.todo ? 42 : 34, sx = opc.esp ? -1 : 1, P = K.xy.map(([x, y]) => [x * U * sx, y * U]);
  const F = opc.todo ? 17 : 20, cw = F * .64, labs = opc.todo ? K.sd : K.lab;
  const usa = K.xy.map((_, i) => !opc.todo || K.sd[i] !== '');           // en la semidesarrollada no se dibuja el H suelto del C*
  const vec = K.xy.map(() => []);
  K.b.forEach(([i, j]) => { if (usa[i] && usa[j]) { vec[i].push(j); vec[j].push(i); } });
  // rótulo: símbolo centrado en el vértice y los H a la derecha (o a la izquierda si el enlace llega por la derecha)
  const rot = labs.map((l, i) => { if (!l || !usa[i]) return null;
    const mt = l.match(/^([A-Z][a-z]?)(H(\d?))?$/), sim = mt[1], h = mt[2] ? 'H' : '', n = mt[3] || '';
    const dx = vec[i].reduce((a, j) => a + (P[j][0] - P[i][0]), 0), izq = h && vec[i].length && dx > U * .25;
    const ws = sim.length * cw, wh = h ? F * .74 + (n ? F * .44 : 0) : 0;
    return { sim, h, n, izq, ws, wh, x0: izq ? -ws / 2 - wh : -ws / 2, x1: izq ? ws / 2 : ws / 2 + wh }; });
  const recorte = (i, ux, uy) => { const r = rot[i]; if (!r) return 0;        // distancia a recortar del enlace junto a un rótulo
    const hx = ux > 0 ? r.x1 + 2.5 : -r.x0 + 2.5, hy = F * .5 + 1.5; return Math.min(Math.abs(ux) < 1e-6 ? 1e9 : hx / Math.abs(ux), Math.abs(uy) < 1e-6 ? 1e9 : hy / Math.abs(uy)); };
  const cx = P.reduce((a, p) => a + p[0], 0) / P.length, cy = P.reduce((a, p) => a + p[1], 0) / P.length;
  let s = '', t = '', c = '';
  K.b.forEach(([i, j, o, dir]) => { if (!usa[i] || !usa[j]) return;
    let [x1, y1] = P[i], [x2, y2] = P[j]; const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, nx = -uy, ny = ux;
    const a = recorte(i, ux, uy), b = recorte(j, -ux, -uy); x1 += ux * a; y1 += uy * a; x2 -= ux * b; y2 -= uy * b;
    if (dir === 'w' && !opc.todo) s += `<polygon points="${x1},${y1} ${x2 + nx * 5.5},${y2 + ny * 5.5} ${x2 - nx * 5.5},${y2 - ny * 5.5}" class="cuna"/>`;
    else if (dir === 'd' && !opc.todo) { for (let q = 1; q <= 6; q++) { const f = q / 6.4, w = 1 + f * 5; s += `<path d="M${x1 + (x2 - x1) * f + nx * w} ${y1 + (y2 - y1) * f + ny * w}L${x1 + (x2 - x1) * f - nx * w} ${y1 + (y2 - y1) * f - ny * w}" class="raya"/>`; } }
    else { s += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
      if (o === 2) { // segundo trazo: hacia dentro del anillo o del lado con más vecinos
        const ot = [...vec[i], ...vec[j]].filter(q => q !== i && q !== j); let ld = 0; ot.forEach(q => ld += (P[q][0] - (P[i][0] + P[j][0]) / 2) * nx + (P[q][1] - (P[i][1] + P[j][1]) / 2) * ny);
        if (Math.abs(ld) < 1e-6) ld = (cx - (x1 + x2) / 2) * nx + (cy - (y1 + y2) / 2) * ny;
        const term = (vec[i].length === 1 || vec[j].length === 1) && (rot[i] || rot[j]);   // C=O terminal: dos trazos centrados
        if (term) { s = s.slice(0, s.lastIndexOf('<path')); [-3, 3].forEach(d => s += `<path d="M${x1 + nx * d} ${y1 + ny * d}L${x2 + nx * d} ${y2 + ny * d}"/>`); }
        else { const d = 6 * (ld >= 0 ? 1 : -1), c1 = a ? 0 : .14, c2 = b ? 0 : .14; s += `<path d="M${x1 + nx * d + (x2 - x1) * c1} ${y1 + ny * d + (y2 - y1) * c1}L${x2 + nx * d - (x2 - x1) * c2} ${y2 + ny * d - (y2 - y1) * c2}"/>`; } } } });
  const pts = [];
  P.forEach(([x, y], i) => { if (!usa[i]) return; const r = rot[i]; pts.push([x, y]);
    c += `<circle data-g="${K.g[i]}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r ? F * .74 : 10}"/>`;
    if (r) { const col = TINTA[r.sim], yb = y + F * .36; pts.push([x + r.x0, y], [x + r.x1, y]);
      t += `<text x="${x.toFixed(1)}" y="${yb.toFixed(1)}" fill="${col}" font-size="${F}">${r.sim}</text>`;
      if (r.h) { const hx = r.izq ? x + r.x0 : x + r.ws / 2; t += `<text x="${hx.toFixed(1)}" y="${yb.toFixed(1)}" fill="${col}" font-size="${F}" style="text-anchor:start">H${r.n ? `<tspan font-size="${F * .72}" dy="${F * .22}">${r.n}</tspan>` : ''}</text>`; } } });
  return { c: `<g>${c}</g><g class="enl ${opc.todo ? '' : 'gru'}">${s}</g><g class="atm">${t}</g>`, bb: caja(pts, opc.todo ? 13 : 12) };
}

/* Encaja uno o varios dibujos en una caja común (misma escala para toda la familia). */
function svgEncajado(d, W, H, maxEsc = 1, desp = 0) {
  const [x0, y0, x1, y1] = d.bb, w = x1 - x0, h = y1 - y0, k = Math.min(maxEsc, W / w, H / h), vw = W / k, vh = H / k;
  return `<svg viewBox="${((x0 + x1) / 2 - vw / 2 - desp / k).toFixed(1)} ${((y0 + y1) / 2 - vh / 2).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${d.c}</svg>`;
}
