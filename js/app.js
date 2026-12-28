// Isómeros · visor de isomería (SimulaCiencia). Modelos 3D en lienzo 2D, sin WebGL.
// Geometrías: RDKit (ETKDG + MMFF94), conformación de menor energía (js/datos.js).
const COL = { C:['#c9d0d6','#858f99','#363d45'], H:['#ffffff','#e9edf1','#8f9ba6'], O:['#ffa390','#e8503a','#84200f'], N:['#a9bfff','#3f69e0','#152a72'],
  Cl:['#a9f0b9','#3fbf5f','#14612a'], Br:['#e6a896','#a8482c','#4a1a0c'], F:['#bff5ee','#35c2b8','#0c5a55'] };
const RB = { C:.40, H:.25, O:.38, N:.39, Cl:.50, Br:.56, F:.36 }, RV = { C:1.7, H:1.1, O:1.52, N:1.55, Cl:1.75, Br:1.85, F:1.47 };
const NOMEL = { C:'carbono', H:'hidrógeno', O:'oxígeno', N:'nitrógeno', Cl:'cloro', Br:'bromo', F:'flúor' };
const H_DEF = [264, 44, 140, 92];
/* Idioma: textos con TR() (almacén común, i18n.js); el catálogo se traduce una vez al cargar */
const TR = (t, v) => window.i18n ? i18n.t(t, v) : t, LANG = window.i18n ? i18n.lang : 'es';
const numL = t => LANG === 'en' ? String(t).replace(/(\d),(\d)/g, '$1.$2') : t;
FAM.forEach(f => f.parcial = /de sus/.test(f.guia));
if (LANG !== 'es') {
  Object.values(INFO).forEach(I => { ['chip', 'nom', 'com', 'cad', 'fg', 'sub', 'grp', 'pos'].forEach(c => { if (I[c]) I[c] = TR(I[c]); }); Object.keys(I.p).forEach(c => I.p[c] = numL(TR(I.p[c]))); });
  Object.keys(FILAS).forEach(c => FILAS[c] = TR(FILAS[c]));
  FAM.forEach(f => { f.guia = TR(f.guia); if (f.corto) f.corto = TR(f.corto); f.M = numL(f.M); });
  GRUPOS.forEach(g => { g[0] = TR(g[0]); g[1].forEach(x => x[1] = TR(x[1])); });
  Object.values(TIPO).forEach(x => { x.t = TR(x.t); x.chip = TR(x.chip); x.n = x.n.map(n => TR(n)); });
  Object.values(PAR).forEach(x => x[1] = TR(x[1]));
  Object.keys(FNX).forEach(c => FNX[c] = TR(FNX[c]));
  RETO.forEach(r => r.m = TR(r.m)); RESP.forEach(x => x[1] = TR(x[1]));
}

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const q = new URLSearchParams(location.search);
const sub = t => t.replace(/(\d+)/g, '<sub>$1</sub>');
const famDe = k => FAM.findIndex(f => f.mols.includes(k));
const rotX = a => [[1,0,0],[0,Math.cos(a),-Math.sin(a)],[0,Math.sin(a),Math.cos(a)]], rotY = a => [[Math.cos(a),0,Math.sin(a)],[0,1,0],[-Math.sin(a),0,Math.cos(a)]];
const mm = (A,B) => A.map(r => [0,1,2].map(j => r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const mv = (A,v) => A.map(r => r[0]*v[0]+r[1]*v[1]+r[2]*v[2]);
const ESP = [[-1,0,0],[0,1,0],[0,0,1]], VISTA0 = () => mm(rotX(-.32), rotY(.45));

const S = { modo:'comparar', fam:0, a:'but', b:'mpr', vis:[0,2,8,9,12], lock:true, foco:false, modelo:'bolas', pol:false, sup:false, proy:false, panelOn:false,
  aviso:{}, eje:{A:null,B:null}, tors:{A:0,B:0}, base:{A:0,B:0}, hi:{A:null,B:null}, ejeOn:{}, esp:{A:false,B:false}, q:{ i:0, resp:RETO.map(() => null) } };
let R = { A: VISTA0(), B: VISTA0() };

/* ---------- estado inicial por parámetros (enlace del docente) ---------- */
(function () {
  const f = FAM.findIndex(x => x.id === q.get('f'));
  if (f >= 0) { S.fam = f; [S.a, S.b] = FAM[f].def; if (!S.vis.includes(f)) S.vis[S.vis.length - 1] = f; }
  ['a', 'b'].forEach(w => { const k = q.get(w); if (k && FAM[S.fam].mols.includes(k)) S[w] = k; });
  if (q.get('modelo') === 'compacto') S.modelo = 'compacto';
  if (q.get('dif') === '1') S.foco = true;
  if (q.get('pol') === '1') S.pol = true;
  if (q.get('sup') === '1') S.sup = true;
  if (q.get('modo') === 'reto') S.modo = 'reto';
})();

const enReto = () => S.modo === 'reto', resuelto = () => !enReto() || S.q.resp[S.q.i] !== null;
function tipoPar() {
  const a = S.a, b = S.b, A = INFO[a], B = INFO[b];
  if (a === b) return ['misma', TR(MISMA)];
  if (famDe(a) !== famDe(b)) return ['no', ''];
  const p = PAR[a + '|' + b] || PAR[b + '|' + a]; if (p) return p;
  if (A.fn !== B.fn) {
    if ([A.fn, B.fn].sort().join() === 'alqueno,ciclo') return ['cadena', TR('Los mismos átomos, unidos de otra forma: una <b>cadena abierta</b> con un doble enlace frente a un <b>anillo</b> con todos los enlaces sencillos. Algunos libros la llaman también isomería de función (alqueno y cicloalcano).'), TR('Isomería plana · abierta y cerrada')];
    const x = FNX[[A.fn, B.fn].sort().join('|')];
    return ['funcion', TR('Los mismos átomos forman <b>grupos funcionales distintos</b>: {a} y {b}.', { a: A.fg, b: B.fg }) + (x ? ' ' + x : '')];
  }
  if (A.sub && B.sub && A.sub !== B.sub) return ['estruct', TR('El mismo grupo funcional, repartido de otra forma: <b>{a}</b> frente a <b>{b}</b>. Los libros no coinciden en el apellido (de posición, de función o «metámeros»); lo seguro es que es isomería plana o estructural.', { a: A.sub, b: B.sub })];
  if (A.esq !== B.esq) return ['cadena', TR('Los mismos átomos, unidos de otra forma: {a} frente a {b}. Cambia el <b>esqueleto de carbonos</b>, y con él las propiedades.', { a: A.cad, b: B.cad })];
  return ['posicion', TR('Mismo esqueleto y mismo grupo, <b>{g}</b>, en distinto lugar: {a} en A y {b} en B.', { g: A.grp, a: A.pos, b: B.pos })];
}
const esOptica = () => tipoPar()[0] === 'optica';
function syncB() { if (S.lock) R.B = esOptica() ? mm(ESP, mm(R.A, ESP)) : R.A; }
const molsVista = () => enReto() ? [S.a, S.b] : FAM[S.fam].mols;
function altos() { const hs = [...new Set(molsVista().map(k => FAM[famDe(k)].h || H_DEF))]; return [0,1,2,3].map(i => i === 0 ? Math.min(...hs.map(h => h[0])) : Math.max(...hs.map(h => h[i]))); }
const movil = () => document.body.classList.contains('movil');

/* ---------- fórmulas ---------- */
function semiHTML(k, toks) { const t = toks || INFO[k].semi; let s = '';
  for (let i = 0; i < t.length; i++) { if (typeof t[i + 1] === 'number') { s += `<span data-g="${t[i + 1]}">${sub(t[i])}</span>`; i++; } else s += `<span>${t[i]}</span>`; }
  return s; }
const DIB = { des: (k, e) => desDibujo(k, e), esq: (k, e) => esqDibujo(k, { esp: e }), semi: (k, e) => esqDibujo(k, { todo: 1, esp: e }) };
const MAXESC = { des: .92, esq: 1, semi: .9 };
function dibujoFila(fila, k, W, H, esp, libre) {
  // misma escala para todas las moléculas a la vista; si el dibujo pisa el rótulo de la fila, se baja
  const ks = molsVista().filter(x => fila !== 'semi' || !INFO[x].semi);
  const mx = MAXESC[fila] * (S.proy && !movil() ? 1.3 : 1), et = libre ? 0 : (movil() ? 15 : 22);
  const cabe = e => { let k = mx; ks.forEach(x => { const [x0, y0, x1, y1] = DIB[fila](x).bb; k = Math.min(k, (W - 12) / (x1 - x0), (H - 6 - e) / (y1 - y0)); }); return k; };
  let esc = cabe(0);   // si a esa escala algún dibujo pisa el rótulo de la fila, se reserva su alto
  if (!libre && ks.some(x => { const [x0, y0, x1, y1] = DIB[fila](x).bb; return (W - (x1 - x0) * esc) / 2 < (movil() ? 96 : 124) && (H - (y1 - y0) * esc) / 2 < et * .55; })) esc = cabe(et * .8);
  const d = DIB[fila](k, esp), [x0, y0, x1, y1] = d.bb, w = (x1 - x0) * esc, h = (y1 - y0) * esc;
  const pisa = !libre && (W - w) / 2 < (movil() ? 96 : 124) && (H - h) / 2 < et + 2;
  const vw = W / esc, vh = H / esc, dy = pisa ? (et + 2 - (H - h) / 2) / esc : 0;
  return `<svg viewBox="${((x0 + x1) / 2 - vw / 2).toFixed(1)} ${((y0 + y1) / 2 - vh / 2 - dy).toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" class="f-${fila}" aria-hidden="true">${d.c}</svg>`;
}

/* ---------- visor 3D (lienzo 2D) ---------- */
/* Enlaces que se pueden elegir para girar: sencillos entre átomos pesados (fuera de anillos) y dobles C=C, que no giran */
const _ejes = {};
function ejes(k) { if (_ejes[k]) return _ejes[k]; const m = MOL[k], ad = m.el.map(() => []), L = [];
  m.b.forEach(([a,b]) => { ad[a].push(b); ad[b].push(a); });
  const lado = (a, b) => { const v = new Set([b]), st = [b]; let anillo = false;   // átomos del lado de b; null si el enlace cierra un anillo
    while (st.length) { const x = st.pop(); for (const y of ad[x]) { if (x === b && y === a) continue; if (y === a) { anillo = true; continue; } if (!v.has(y)) { v.add(y); st.push(y); } } }
    v.delete(b); return anillo ? null : [...v]; };
  m.b.forEach(([a,b,o]) => { if (m.el[a] === 'H' || m.el[b] === 'H' || ad[a].length < 2 || ad[b].length < 2 || o > 2) return;
    if (o === 2 && !(m.el[a] === 'C' && m.el[b] === 'C')) return;
    const la = lado(b, a), lb = lado(a, b); if (!la || !lb) return;
    L.push(lb.length <= la.length ? { a, b, lado: lb, gira: o === 1 } : { a: b, b: a, lado: la, gira: o === 1 }); });
  L.def = Math.max(0, L.findIndex(e => m.eje && ((e.a === m.eje[0] && e.b === m.eje[1]) || (e.a === m.eje[1] && e.b === m.eje[0]))));
  return _ejes[k] = L; }
function ejeSel(w) { const L = ejes(w === 'A' ? S.a : S.b); return L.length ? L[S.eje[w] == null ? L.def : S.eje[w]] : null; }
function coords(k, tors, e) {
  const m = MOL[k]; let P = m.p.map(p => p.slice());
  if (tors && e) { const a = e.a, b = e.b, A = P[a], B = P[b]; let kx = [B[0]-A[0],B[1]-A[1],B[2]-A[2]]; const L = Math.hypot(...kx); kx = kx.map(v => v/L); const c = Math.cos(tors), s = Math.sin(tors);
    e.lado.forEach(i => { const v = [P[i][0]-B[0],P[i][1]-B[1],P[i][2]-B[2]], d = kx[0]*v[0]+kx[1]*v[1]+kx[2]*v[2], cr = [kx[1]*v[2]-kx[2]*v[1], kx[2]*v[0]-kx[0]*v[2], kx[0]*v[1]-kx[1]*v[0]];
      P[i] = [0,1,2].map(j => B[j] + v[j]*c + cr[j]*s + kx[j]*d*(1-c)); }); }
  return P;
}
function radioMax(ks) { let r = 0; ks.forEach(k => MOL[k].p.forEach(p => r = Math.max(r, Math.hypot(...p)))); return r; }
/* Capa «Polaridad». Escala del mapa: rojo = potencial negativo (δ−), azul = positivo (δ+), gris claro = neutro */
const VMAX = .09, ROJO = [226, 58, 46], AZUL = [52, 104, 232], NEUTRO = [214, 220, 226];
function mapaV(V) { const t = Math.max(-1, Math.min(1, V / VMAX)), a = Math.abs(t) ** .8, d = t < 0 ? ROJO : AZUL; return [0,1,2].map(i => NEUTRO[i] + (d[i] - NEUTRO[i]) * a); }
const EN = { H:2.20, C:2.55, N:3.04, O:3.44, F:3.98, Cl:3.16, Br:2.96 };
/* Enlaces polares (diferencia de electronegatividad ≥ 0,4, sin los C–H): [átomo δ+, átomo δ−] */
const _pol = {};
function polares(k) { if (_pol[k]) return _pol[k]; const m = MOL[k];
  return _pol[k] = m.b.filter(([a, b]) => Math.abs(EN[m.el[a]] - EN[m.el[b]]) >= .4).map(([a, b]) => EN[m.el[a]] < EN[m.el[b]] ? [a, b] : [b, a]); }
const fmtD = v => numL(v.toFixed(v >= 1 || v === 0 ? 1 : 2).replace('.', ',')).replace(/,0$/, '') + ' D';
const muTxt = k => MU[k] == null ? '≈ ' + (MOL[k].mu < .1 ? '0 D' : fmtD(MOL[k].mu)) : MU[k] === 0 ? '0 D' : fmtD(MU[k]);
const RGBC = { C:[150,160,170], H:[244,246,248], O:[240,78,56], N:[74,116,236], Cl:[66,200,100], Br:[186,82,48], F:[58,208,196] };
/* Modelo compacto: esferas con búfer de profundidad, para que se corten entre sí como cuerpos reales. at: [x, y, z, r, [r,g,b]] en píxeles */
function esferas(Wp, Hp, at, esp) {   // esp: {q: [[x, y, z, q]] en píxeles, k: píxeles por Å} → mapa de potencial electrostático
  const cvs = document.createElement('canvas'); cvs.width = Wp; cvs.height = Hp; const g = cvs.getContext('2d'), im = g.createImageData(Wp, Hp), d = im.data, zb = new Float32Array(Wp * Hp).fill(-1e9);
  let z0 = 1e9, z1 = -1e9; at.forEach(a => { z0 = Math.min(z0, a[2] - a[3]); z1 = Math.max(z1, a[2] + a[3]); });
  const L = [-.46, -.58, .67], Hh = [-.25, -.32, .91];     // luz arriba a la izquierda y vector medio para el brillo
  at.forEach(([x, y, z, r, c]) => { const xa = Math.max(0, Math.floor(x - r - 1)), xb = Math.min(Wp - 1, Math.ceil(x + r + 1)), ya = Math.max(0, Math.floor(y - r - 1)), yb = Math.min(Hp - 1, Math.ceil(y + r + 1)), r2 = r * r;
    for (let py = ya; py <= yb; py++) for (let px = xa; px <= xb; px++) { const dx = px + .5 - x, dy = py + .5 - y, q = dx * dx + dy * dy; if (q >= (r + 1) * (r + 1)) continue;
      const dist = Math.sqrt(q), cov = Math.min(1, r + .5 - dist); if (cov <= 0) continue;
      const dz = q < r2 ? Math.sqrt(r2 - q) : 0, zz = z + dz, i = py * Wp + px; if (zz <= zb[i]) continue;
      const nx = dx / r, ny = dy / r, nz = dz / r, dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), sp = Math.pow(Math.max(0, nx * Hh[0] + ny * Hh[1] + nz * Hh[2]), 46);
      const prof = .74 + .26 * (zz - z0) / ((z1 - z0) || 1), k = (.30 + .80 * dif) * (.50 + .50 * Math.min(1, nz * 2.4)) * prof, o = i * 4;
      if (esp) { let V = 0; for (const [qx, qy, qz, qq] of esp.q) V += qq / Math.max(.35, Math.hypot(px + .5 - qx, py + .5 - qy, zz - qz) / esp.k); c = mapaV(V); }
      const R = Math.min(255, c[0] * k + 235 * sp * .55), G = Math.min(255, c[1] * k + 235 * sp * .55), B = Math.min(255, c[2] * k + 235 * sp * .55);
      if (cov >= 1) { d[o] = R; d[o + 1] = G; d[o + 2] = B; d[o + 3] = 255; zb[i] = zz; }
      else { const pa = d[o + 3] / 255, na = cov + pa * (1 - cov); d[o] = (R * cov + d[o] * pa * (1 - cov)) / na; d[o + 1] = (G * cov + d[o + 1] * pa * (1 - cov)) / na; d[o + 2] = (B * cov + d[o + 2] * pa * (1 - cov)) / na; d[o + 3] = na * 255; if (cov > .5) zb[i] = zz; } } });
  g.putImageData(im, 0, 0); cvs.zb = zb; return cvs;
}
/* δ+/δ−, momentos de enlace y momento dipolar resultante (la flecha apunta hacia δ−, convenio de Química) */
function flecha(g, x1, y1, x2, y2, col, w, cruz) { const L = Math.hypot(x2 - x1, y2 - y1); if (L < 4) return; const ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = Math.min(L * .45, 5 + w * 2.6);
  const tr = (cc, ww) => { g.strokeStyle = cc; g.fillStyle = cc; g.lineWidth = ww; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - ux * h * .8, y2 - uy * h * .8); g.stroke();
    if (cruz) { const cx = x1 + ux * Math.min(9, L * .22), cy = y1 + uy * Math.min(9, L * .22), c = 4 + w; g.beginPath(); g.moveTo(cx - uy * c, cy + ux * c); g.lineTo(cx + uy * c, cy - ux * c); g.stroke(); } };
  const punta = cc => { g.fillStyle = cc; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - ux * h - uy * h * .55, y2 - uy * h + ux * h * .55); g.lineTo(x2 - ux * h + uy * h * .55, y2 - uy * h - ux * h * .55); g.closePath(); g.fill(); };
  tr('#0b141d', w + 3); punta('#0b141d'); g.save(); g.translate(0, 0); tr(col, w); g.restore();
  g.fillStyle = col; g.beginPath(); g.moveTo(x2 - ux * 1.5, y2 - uy * 1.5); g.lineTo(x2 - ux * (h - 1) - uy * (h - 2) * .55, y2 - uy * (h - 1) + ux * (h - 2) * .55); g.lineTo(x2 - ux * (h - 1) + uy * (h - 2) * .55, y2 - uy * (h - 1) - ux * (h - 2) * .55); g.closePath(); g.fill(); }
function etiqueta(g, t, x, y, col, fs) { g.font = `700 ${fs}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#0b141d'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); g.textAlign = 'start'; g.textBaseline = 'alphabetic'; }
function capaPolar(g, c, pr, s, bolas) { const m = MOL[c.k], P = c.P, mov = movil(), fs = mov ? 12 : 15, pol = polares(c.k), del = {}, cajas = [];
  g.globalAlpha = 1;
  pol.forEach(([a, b]) => { const A = pr(P[a]), B = pr(P[b]), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, off = (bolas ? 9 : 4) + 3 * A[2];
    if (L > 12) { const t0 = .2, t1 = .8; flecha(g, A[0] + dx * t0 + nx * off, A[1] + dy * t0 + ny * off, A[0] + dx * t1 + nx * off, A[1] + dy * t1 + ny * off, '#eef3f8', 2, true); }
    del[a] = del[a] || '+'; del[b] = '−'; });
  Object.entries(del).forEach(([i, sg]) => { const [x, y, f] = pr(P[i]), r = s * (bolas ? RB : RV)[m.el[i]] * f * (bolas ? 1 : .55);
    const lx = x + r * .75 + 9, ly = y - r * .75 - 7; cajas.push([lx - 14, ly - 11, lx + 14, ly + 11]);
    etiqueta(g, 'δ' + sg, lx, ly, sg === '−' ? '#ff8f80' : '#9ec1ff', fs); });
  // resultante: dirección de las cargas aproximadas, valor de tablas
  // μ = Σ q·r (cargas GFN2-xTB, sigue al giro de enlaces) + dipolos atómicos (pares solitarios), que giran con la molécula
  const calc = MU[c.k] == null, mu = calc ? m.mu : MU[c.k], dr = c.R ? mv(c.R, m.dr) : m.dr, d = [0, 1, 2].map(j => P.reduce((t, p, i) => t + m.q[i] * p[j], 0) + dr[j]), dn = Math.hypot(...d);
  if (mu < .1 || dn < .02) return;   // μ nulo o casi: sin flecha resultante
  const pes = P.filter((p, i) => m.el[i] !== 'H'), cen = [0, 1, 2].map(j => pes.reduce((t, p) => t + p[j], 0) / pes.length);
  const u = d.map(v => -v / (dn || 1)), L3 = Math.min(3.4, .4 + mu * 1.05);
  const a0 = pr(cen.map((v, j) => v - u[j] * L3 * .35)), a1 = pr(cen.map((v, j) => v + u[j] * L3 * .65));
  flecha(g, a0[0], a0[1], a1[0], a1[1], '#ffd75e', mov ? 4 : 6, true);
  const ux = a1[0] - a0[0], uy = a1[1] - a0[1], L = Math.hypot(ux, uy) || 1;
  const W = g.canvas.clientWidth, H = g.canvas.clientHeight, t = 'μ ' + (calc ? '≈ ' : '= ') + fmtD(mu); g.font = `700 ${fs}px system-ui`; const hw = g.measureText(t).width / 2 + 4, hh = fs * .7;
  const ex = ux / L, ey = uy / L, sit = ([x, y]) => [Math.max(hw + 6, Math.min(W - hw - 6, x)), Math.max(mov ? 26 : 56, Math.min(H - 48, y))];
  // sitio para «μ = …»: delante de la punta o a un lado, donde no tape las etiquetas δ
  const cand = [[a1[0] + ex * (hw + 8), a1[1] + ey * 20], [a1[0] - ey * (hw + 10), a1[1] + ex * 22], [a1[0] + ey * (hw + 10), a1[1] - ex * 22], [a0[0] - ex * (hw + 8), a0[1] - ey * 20]].map(sit);
  const choque = ([x, y]) => cajas.reduce((t, [x0, y0, x1, y1]) => t + Math.max(0, Math.min(x + hw, x1) - Math.max(x - hw, x0)) * Math.max(0, Math.min(y + hh, y1) - Math.max(y - hh, y0)), 0);
  const [tx, ty] = cand.reduce((m, c) => choque(c) < choque(m) - 1 ? c : m);
  etiqueta(g, t, tx, ty, '#ffd75e', fs);
}
/* capas: [{k, P (ya girados), alfa, base}], o: {modelo, rmax, hi, foco, eje, pk} */
function pinta3D(cv, capas, o) {
  const dpr = Math.max(o.modelo === 'bolas' ? 1 : 2, Math.min(2.5, (devicePixelRatio || 1) * (window.__esc || 1))), W = cv.clientWidth, H = cv.clientHeight; if (!W || !H) return;
  if (cv.width !== Math.round(W*dpr) || cv.height !== Math.round(H*dpr)) { cv.width = Math.round(W*dpr); cv.height = Math.round(H*dpr); }
  const g = cv.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); g.clearRect(0,0,W,H);
  const bolas = o.modelo === 'bolas', rad = bolas ? RB : RV, s = (Math.min(H * .54, W * .5) - 8) / (o.rmax + (bolas ? .55 : 1.2)), D = 18;
  const pr = p => { const f = D/(D-p[2]); return [W/2 + s*p[0]*f, H/2 - s*p[1]*f, f]; };
  const it = [], pk = [], P0 = capas[0].P, m0 = MOL[capas[0].k];
  capas.forEach((c, ci) => { const m = MOL[c.k], P = c.P;
    m.el.forEach((e,i) => { let mal = false;
      if (ci === 1 && (e !== 'H' || m.g[i] === m.cq)) { let dmin = 9; m0.el.forEach((e2,j) => { if (e2 === e) dmin = Math.min(dmin, Math.hypot(P[i][0]-P0[j][0], P[i][1]-P0[j][1], P[i][2]-P0[j][2])); }); mal = dmin > .7; }
      it.push({ z:P[i][2], t:'a', i, e, P, m, alfa:c.alfa, ci, mal }); });
    if (bolas) m.b.forEach(([a,b,od]) => { [[a,b],[b,a]].forEach(([i,j]) => { const d = [0,1,2].map(n => P[j][n]-P[i][n]), L = Math.hypot(...d), u = d.map(v => v/L), r = rad[m.el[i]]*.92;
      it.push({ z:P[i][2] + d[2]/4, t:'b', p1:[0,1,2].map(n => P[i][n]+u[n]*r), p2:[0,1,2].map(n => P[i][n]+d[n]/2), o:od, alfa:c.alfa,
        eje: ci === 0 && o.eje && ((a === o.eje.a && b === o.eje.b) || (a === o.eje.b && b === o.eje.a)) }); }); });
  });
  let zb0 = null;
  if (!bolas) capas.forEach((c, ci) => { const m = MOL[c.k], esp = o.pol && !ci ? { k: s * dpr, q: m.q.map((qq, i) => { const [x, y] = pr(c.P[i]); return [x * dpr, y * dpr, s * c.P[i][2] * dpr, qq]; }) } : null,
    img = esferas(cv.width, cv.height, m.el.map((e, i) => { const [x, y, f] = pr(c.P[i]); return [x * dpr, y * dpr, s * c.P[i][2] * dpr, s * rad[e] * f * dpr, RGBC[e]]; }), esp);
    g.save(); g.setTransform(1,0,0,1,0,0); g.globalAlpha = c.alfa; g.drawImage(img, 0, 0); g.restore(); if (!ci) zb0 = img.zb; });
  const tapado = (px, py, z, r) => { if (!zb0) return false; const i = Math.round(py * dpr) * cv.width + Math.round(px * dpr); return zb0[i] > (s * z + r) * dpr + 2; };
  it.sort((a,b) => a.z - b.z);
  const zs = it.map(x => x.z), z0 = Math.min(...zs), z1 = Math.max(...zs);
  it.forEach(x => { g.globalAlpha = x.alfa;
    if (x.t === 'b') { const [x1,y1] = pr(x.p1), [x2,y2,f] = pr(x.p2), L = Math.hypot(x2-x1,y2-y1) || 1, nx = -(y2-y1)/L, ny = (x2-x1)/L, wd = s*.15*f;
      const tr = (off, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x1+nx*off, y1+ny*off); g.lineTo(x2+nx*off, y2+ny*off); g.stroke(); };
      const col = x.eje ? '#c4a1ff' : '#cfd8e0';
      (x.o === 2 ? [-s*.13, s*.13] : [0]).forEach(off => { tr(off, '#0b141d', wd + 2.4); tr(off, col, wd); tr(off - wd*.22, 'rgba(255,255,255,.35)', wd*.25); });
    } else { const [px,py,f] = pr(x.P[x.i]), r = s*rad[x.e]*f, c = COL[x.e], gr = g.createRadialGradient(px - r*.35, py - r*.4, r*.08, px, py, r);
      if (bolas) { gr.addColorStop(0, c[0]); gr.addColorStop(.45, c[1]); gr.addColorStop(1, c[2]);
        g.fillStyle = gr; g.beginPath(); g.arc(px,py,r,0,7); g.fill(); g.strokeStyle = '#0b141d'; g.lineWidth = 1.2; g.stroke();
        const nb = (z1 - x.z)/((z1 - z0) || 1) * .3; g.fillStyle = `rgba(8,16,24,${nb})`; g.beginPath(); g.arc(px,py,r,0,7); g.fill(); }
      if (x.ci === 0) { const gg = x.m.g[x.i]; pk.push([px,py,r,gg,x.z]);
        const anillo = col => { g.globalAlpha = 1; g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.arc(px,py,r+2.5,0,7); g.stroke(); };
        const tp = tapado(px, py, x.z, r); if (tp) {} else if (o.hi === gg) anillo('#35c8ff'); else if (o.foco && x.e !== 'H' && INFO[capas[0].k].foco.includes(gg)) anillo('#ffc53d');
        if (o.foco && x.m.cq === x.i && !tp) { g.globalAlpha = 1; g.fillStyle = '#ffc53d'; g.font = `700 ${movil() ? 13 : 17}px system-ui`; g.fillText('C*', px + r + 5, py - r + 2); } }
      else if (x.e !== 'H' || x.mal) { g.globalAlpha = 1; g.setLineDash([4,3]); g.strokeStyle = x.mal ? '#ff6b5a' : '#e8f1f7'; g.lineWidth = x.mal ? 2.6 : 1.4; g.beginPath(); g.arc(px,py,r+1.5,0,7); g.stroke(); g.setLineDash([]); } } });
  g.globalAlpha = 1;
  if (!bolas && o.eje) { const [x1,y1] = pr(P0[o.eje.a]), [x2,y2] = pr(P0[o.eje.b]); g.lineCap = 'round';   // en compacto no hay varillas: el enlace elegido se marca encima
    [['#0b141d', 7], ['#c4a1ff', 3.5]].forEach(([c, lw]) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }); g.lineCap = 'butt'; }
  if (o.pol) capaPolar(g, capas[0], pr, s, bolas);
  if (o.pk) { cv._pk = pk; cv._bk = m0.b.map(([a,b]) => { const p = pr(P0[a]), q2 = pr(P0[b]); return [p[0], p[1], q2[0], q2[1], a, b]; }); }
}
function capaSup() { // B colocada sobre A
  const sp = S.a === S.b ? MOL[S.b].p : (SUP[S.a + '|' + S.b] || MOL[S.b].p); return { k: S.b, P: sp.map(p => mv(R.A, p)), alfa: .5 }; }
function dibuja(w) {
  const cv = $('#c' + w); if (!cv) return; const k = w === 'A' ? S.a : S.b;
  const e = ejeSel(w), capas = [{ k, P: coords(k, S.base[w] + S.tors[w], e).map(p => mv(R[w], p)), R: R[w], alfa: 1 }];
  if (S.sup && w === 'A') capas.push(capaSup());
  pinta3D(cv, capas, { modelo: S.modelo, rmax: radioMax(molsVista()), hi: S.hi[w], foco: S.foco && resuelto(), eje: S.sup && w === 'A' ? null : e, pk: true, pol: S.pol && resuelto() });
}
function dibujaTodo() { dibuja('A'); dibuja('B'); }

/* ---------- ventanas A y B ---------- */
const AVISO_SUP = { optica:['No se superponen','dos sustituyentes del C* quedan cambiados'], cistrans:['No se superponen','habría que romper el doble enlace y volver a formarlo'],
  misma:['Se superponen átomo a átomo','es la misma molécula'], no:['No se superponen','ni siquiera tienen los mismos átomos'] };
function avisoSup() { const t = tipoPar()[0]; let r; if (enReto() && !resuelto()) r = ['B en transparente sobre A', 'gira el modelo y compara átomo a átomo'];
  else if (t === 'misma' && S.base.B) r = ['Se superponen átomo a átomo', 'al deshacer el giro del enlace: es la misma molécula'];
  else r = AVISO_SUP[t] || ['No se superponen', 'los átomos están unidos de otra forma'];
  return [TR(r[0]), TR(r[1]), r[0]]; }
function ventana(w) {
  const k = w === 'A' ? S.a : S.b, I = INFO[k], m = MOL[k], f = FAM[S.fam], av = S.aviso[w], sup = S.sup && w === 'A', oculto = enReto() && !resuelto();
  const ej = ejeSel(w), eje = ej ? m.el[ej.a] + (ej.gira ? '–' : '=') + m.el[ej.b] : '', varios = ejes(k).length > 1;
  const amp = fila => `<button class="amp" data-amp="${fila}" aria-label="${TR('Ampliar')}" title="${TR('Ampliar')}">⤢</button>`;
  const avs = sup ? avisoSup() : av;
  $('#v' + w).innerHTML = `
   <div class="vcab"><div class="f1"><span class="letra">${w}</span>${enReto() ? `<span class="quien">${TR('Molécula {w}', { w })}</span>`
     : `<div class="seg" role="group" aria-label="${TR('Isómero de la ventana {w}', { w })}">${f.mols.map(x => `<button data-m="${x}" aria-pressed="${x === k}">${INFO[x].chip}</button>`).join('')}</div>`}</div>
    <div class="nom">${oculto ? '<span class="inc">¿?</span>' : I.nom + (I.com ? `<small>${I.com}</small>` : '')}</div></div>
   <div class="fila v3"><span class="et">${TR('Modelo 3D')}</span><canvas id="c${w}" tabindex="0" role="img" aria-label="${oculto ? TR('Modelo 3D') : TR('Modelo 3D de {n}', { n: I.nom })}. ${TR('Arrastra o usa las flechas para girarlo.')}"></canvas>
    <span class="geo">${TR('Geometría calculada · conformación más estable')}</span>
    ${avs ? '' : `<span class="nota">${TR('Arrastra para girar')}${varios ? '<br>' + TR('Toca el enlace a girar') : ''}</span>`}
    ${avs ? `<div class="aviso ${sup && (avs[2] || '')[0] === 'S' ? 'bien' : ''}" role="status"><b>${avs[0]}</b><span>${avs[1]}</span></div>` : ''}
    ${eje && !sup ? `<div class="girs">${varios ? `<button class="gir otro" data-otro="${w}" aria-label="${TR('Elegir otro enlace')}" title="${TR('Elegir otro enlace')}">↻</button>` : ''}<button class="gir" data-gir="${w}" title="${TR('Gira el enlace marcado en el modelo')}"><i class="mk"></i>${TR('Girar <span class="la">el enlace </span>{e}', { e: eje })}</button></div>` : ''}</div>
   <div class="fila semi"><span class="et">${TR('Semidesarrollada')}</span><div class="hueco" data-fila="semi"></div>${amp('semi')}</div>
   <div class="fila des"><span class="et">${TR('Desarrollada')}</span><div class="hueco" data-fila="des"></div>${amp('des')}</div>
   <div class="fila esq"><span class="et">${TR('Esquemática')}</span><div class="hueco" data-fila="esq"></div>${amp('esq')}</div>`;
  const v = $('#v' + w);
  v.querySelectorAll('.hueco').forEach(h => { const fila = h.dataset.fila;
    if (fila === 'semi' && I.semi) h.classList.add('htx'), h.innerHTML = `<span class="stx">${semiHTML(k, S.esp[w] && RETO[S.q.i].sb)}</span>`;
    else h.innerHTML = dibujoFila(fila, k, h.clientWidth, h.clientHeight, S.esp[w]); });
  const pon = x => { S[w === 'A' ? 'a' : 'b'] = x; limpia(); todo(); };
  const sg = v.querySelector('.vcab .seg');   // si los nombres no caben en una fila, se cambia a una lista desplegable
  if (sg && sg.scrollWidth > sg.parentElement.clientWidth - (movil() ? 30 : 38)) { const sel = document.createElement('select'); sel.className = 'sel'; sel.setAttribute('aria-label', TR('Isómero de la ventana {w}', { w }));
    sel.innerHTML = f.mols.map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${INFO[x].chip}</option>`).join(''); sel.onchange = () => pon(sel.value); sg.replaceWith(sel); }
  v.querySelectorAll('[data-m]').forEach(b => b.onclick = () => pon(b.dataset.m));
  const stx = v.querySelector('.semi .stx'); if (stx) { let fs = movil() ? 13 : 22; const hw = stx.parentElement.clientWidth, et = v.querySelector('.semi .et');
    // también se encoge si pisa el rótulo de la fila (en catalán, «Semidesenvolupada» es más largo)
    const pisa = () => { const a = et.getBoundingClientRect(), b = stx.getBoundingClientRect(); return b.left < a.right + 4 && b.top < a.bottom; };
    while ((stx.offsetWidth > hw || pisa()) && fs > (movil() ? 12 : 15)) { fs -= .5; stx.style.fontSize = fs + 'px'; }
    if (pisa()) { const a = et.getBoundingClientRect(), b = stx.getBoundingClientRect(), r = stx.parentElement.getBoundingClientRect(), d = Math.min(a.right + 6 - b.left, r.right - 2 - b.right);   // si aún pisa, se corre a la derecha lo que quepa
      if (d > 0) { stx.style.position = 'relative'; stx.style.left = d / (movil() ? 1 : (window.__esc || 1)) + 'px'; } } }
  v.querySelectorAll('[data-g]').forEach(e => { e.onpointerenter = () => resalta(w, +e.dataset.g); e.onpointerleave = () => resalta(w, null); });
  v.querySelectorAll('[data-amp]').forEach(b => b.onclick = () => ampliar(b.dataset.amp));
  const bg = v.querySelector('[data-gir]'); if (bg) bg.onclick = () => girar(w);
  const eligeEje = i => { animando[w] = 0; S.eje[w] = i; S.ejeOn[w] = 1; S.tors[w] = 0; delete S.aviso[w]; ventana(w); dibuja(w); };
  const bo = v.querySelector('[data-otro]'); if (bo) bo.onclick = () => { const L = ejes(k); eligeEje(((S.eje[w] == null ? L.def : S.eje[w]) + 1) % L.length); };
  const cv = $('#c' + w); let ar = null;
  const enlaceEn = (x, y) => { const L = ejes(k); let best = -1, bd = S.modelo === 'bolas' ? 11 : 16; if (L.length < 2) return -1;
    (cv._bk || []).forEach(([x1,y1,x2,y2,a,b]) => { const i = L.findIndex(q => (q.a === a && q.b === b) || (q.a === b && q.b === a)); if (i < 0) return;
      const t = Math.max(.15, Math.min(.85, ((x-x1)*(x2-x1) + (y-y1)*(y2-y1)) / ((x2-x1)**2 + (y2-y1)**2 || 1))), d = Math.hypot(x - x1 - t*(x2-x1), y - y1 - t*(y2-y1)); if (d < bd) { bd = d; best = i; } });
    return best; };
  const gira = (dx, dy) => { R[w] = mm(mm(rotX(dy), rotY(dx)), R[w]);
    if (S.lock) { if (w === 'B') R.A = esOptica() ? mm(ESP, mm(R.B, ESP)) : R.B; syncB(); } dibujaTodo(); };
  let ini = null, mov = 0;
  cv.onpointerdown = e => { ar = ini = [e.clientX, e.clientY]; mov = 0; cv.setPointerCapture(e.pointerId); cv.classList.add('ag'); };
  cv.onpointercancel = () => { ar = null; cv.classList.remove('ag'); };
  cv.onpointerup = e => { ar = null; cv.classList.remove('ag'); if (mov > 5 || (S.sup && w === 'A')) return;   // un toque sin arrastrar elige el enlace más cercano
    const esc = window.__esc || 1, r = cv.getBoundingClientRect(), best = enlaceEn((e.clientX - r.left)/esc, (e.clientY - r.top)/esc);
    if (best >= 0) eligeEje(best); };
  cv.onpointermove = e => { const esc = window.__esc || 1;
    if (ar) { const dx = (e.clientX - ar[0])/esc, dy = (e.clientY - ar[1])/esc; ar = [e.clientX, e.clientY]; mov += Math.abs(dx) + Math.abs(dy); if (mov > 5) gira(dx*.011, dy*.011); return; }
    if (e.pointerType !== 'mouse') return;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left)/esc, y = (e.clientY - r.top)/esc; let best = null;
    (cv._pk || []).forEach(p => { if (Math.hypot(p[0]-x, p[1]-y) < p[2] && (!best || p[4] > best[4])) best = p; });
    resalta(w, best ? best[3] : null); cv.style.cursor = !(S.sup && w === 'A') && enlaceEn(x, y) >= 0 ? 'pointer' : ''; };
  cv.onpointerleave = () => { if (!ar) resalta(w, null); };
  cv.onkeydown = e => { const d = { ArrowLeft:[-.14,0], ArrowRight:[.14,0], ArrowUp:[0,-.14], ArrowDown:[0,.14] }[e.key]; if (d) { e.preventDefault(); gira(d[0], d[1]); } };
  pinta(w);
}
function limpia() { S.aviso = {}; S.ejeOn = {}; S.eje = {A:null,B:null}; S.tors = {A:0,B:0}; S.sup = false; }
function pinta(w) { const k = w === 'A' ? S.a : S.b, foco = S.foco && resuelto();
  $$('#v' + w + ' [data-g]').forEach(e => { const g = +e.dataset.g; e.classList.toggle('hi', S.hi[w] === g); e.classList.toggle('fo', foco && S.hi[w] !== g && INFO[k].foco.includes(g)); }); }
function resalta(w, g) { if (S.hi[w] === g) return; S.hi[w] = g; pinta(w); dibuja(w); }
let animando = {};
function girar(w) { const k = w === 'A' ? S.a : S.b, m = ejeSel(w), t0 = performance.now(), id = animando[w] = Math.random(); S.ejeOn[w] = 1;
  const lento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fin = (a, b) => { a = TR(a); b = TR(b); S.tors[w] = 0; S.ejeOn[w] = m.gira && S.eje[w] == null ? 0 : 1; S.aviso[w] = [a, b]; ventana(w); dibuja(w); };
  const paso = t => { if (animando[w] !== id || !$('#c' + w)) return; const x = (t - t0)/1000;
    if (m.gira) { if (lento || x >= 2.6) return fin('Sigue siendo la misma molécula', 'girar un enlace sencillo no crea un isómero'); S.tors[w] = (x/2.6) * 2*Math.PI; }
    else { if (lento || x >= 1.5) return fin('El doble enlace no gira', 'habría que romperlo'); S.tors[w] = .24*Math.sin(x*16)*Math.exp(-x*2.2); }
    dibuja(w); requestAnimationFrame(paso); };
  delete S.aviso[w]; ventana(w); dibuja(w); requestAnimationFrame(paso); }

/* ---------- columna central ---------- */
function centro() { const [tp] = tipoPar(), T = TIPO[tp], ok = resuelto(), fa = FAM[famDe(S.a)];
  const n0 = tp === 'misma' && enReto() ? TR('la misma, en otra postura') : T.n[0];
  const ins = (i, extra = '') => `<div>${ok ? `<span class="ins ${T.b[i] ? 'di' : 'ig'}" title="${TR(T.b[i] ? 'Distinta' : 'Igual')}">${T.b[i] ? '≠' : '='}</span><small>${i ? T.n[i] : n0}</small>` : '<span class="ins inc">?</span>'}${extra}</div>`;
  $('#mid').innerHTML = (ok ? (tp === 'no' ? `<div><span class="ins di">≠</span><small>${TR('distinta fórmula')}</small></div>` : `<div class="cf"><b class="fmol" title="${TR('Fórmula molecular: la misma en A y en B')}">${sub(fa.lab)}</b><span class="ins ig mini">=</span></div>`) : `<div><span class="ins inc">?</span><small>${TR('fórmula')}</small></div>`)
    + ins(0, `<button class="btn cand ${S.lock ? 'on' : ''}" id="lock" aria-pressed="${S.lock}" aria-label="${TR('Girar las dos a la vez')}" title="${TR('Girar las dos a la vez')}">⇄</button><small class="cs">${TR(S.lock ? 'giran a la vez' : 'giran por separado')}</small>`)
    + ins(1) + ins(2) + ins(3) + (tp === 'optica' && ok ? `<i class="espejo" id="esp" title="${TR('Espejo')}"></i>` : '');
  const fm = $('#mid .fmol'); if (fm) { let fs = 20; while (fm.offsetWidth > 88 && fs > 14) { fs -= .5; fm.style.fontSize = fs + 'px'; } }
  const e = $('#esp'); if (e) { const c = $('#mid').children[1]; e.style.top = c.offsetTop + 'px'; e.style.height = c.offsetHeight + 'px'; }
  $('#lock').onclick = () => { S.lock = !S.lock; syncB(); centro(); dibujaTodo(); };
}

/* ---------- panel derecho ---------- */
function tablaProp() { const fa = famDe(S.a), fb = famDe(S.b); if (fa !== fb) return ''; const f = FAM[fa], A = INFO[S.a], B = INFO[S.b];
  return `<table><tr><th>${TR('Propiedades')}</th><th><i>A</i></th><th><i>B</i></th></tr><tr class="igual"><td>${TR('Masa molar')}</td><td>${f.M} g/mol</td><td>${f.M} g/mol</td></tr>${f.filas.filter(c => !(S.pol && c === 'mu')).map(c => `<tr class="${A.p[c] === B.p[c] ? 'igual' : 'dist'}"><td>${FILAS[c]}</td><td>${A.p[c] || '—'}</td><td>${B.p[c] || '—'}</td></tr>`).join('')}${S.pol ? filaMu() : ''}</table>`; }
function filaMu() { const a = muTxt(S.a), b = muTxt(S.b); return `<tr class="${a === b ? 'igual' : 'dist'} fmu"><td>${TR('Momento dipolar')}</td><td>${a}</td><td>${b}</td></tr>`; }
const conHidrogeno = k => MOL[k].b.some(([a, b]) => { const e = [MOL[k].el[a], MOL[k].el[b]].sort().join(); return e === 'H,O' || e === 'H,N'; });
function notaPolar(msg = '') { const hb = (conHidrogeno(S.a) || conHidrogeno(S.b)) && !msg.includes(TR('hidrógeno')), co = S.modelo === 'compacto', ca = MU[S.a] == null || MU[S.b] == null;
  return `<p class="msg npol"><span class="fl">⟶</span> ${TR('hacia δ− (la IUPAC, al revés)')}${co ? ' · <span class="gr"></span> ' + TR('δ− a δ+') : ''} · μ ${TR(ca ? 'medido; ≈ calculado' : 'medido')}${hb ? '. ' + TR('Influyen los <b>puentes de H</b>') : ''}.</p>`; }
function controles(conFoco) { const els = [...new Set([...MOL[S.a].el, ...MOL[S.b].el])];
  return `<div class="ctl"><div class="sep"></div>
    <div class="l"><span>${TR('Modelo')}</span><div class="seg"><button data-mo="bolas" aria-pressed="${S.modelo === 'bolas'}">${TR('Bolas y varillas')}</button><button data-mo="compacto" aria-pressed="${S.modelo === 'compacto'}">${TR('Compacto')}</button></div></div>
    ${conFoco ? `<div class="dos"><button class="btn chk ${S.foco ? 'on' : ''}" id="foco" aria-pressed="${S.foco}"><i>${S.foco ? '✓' : ''}</i> ${TR('Resaltar la diferencia')}</button><button class="btn chk ${S.pol ? 'on' : ''}" id="pol" aria-pressed="${S.pol}"><i>${S.pol ? '✓' : ''}</i> ${TR('Polaridad')}</button></div>` : ''}
    <button class="btn chk ${S.sup ? 'on' : ''}" id="sup" aria-pressed="${S.sup}"><i>${S.sup ? '✓' : ''}</i> ${TR('Superponer B sobre A')}</button>
    <div class="ley" ${S.pol && S.modelo === 'compacto' ? 'hidden' : ''}><span class="lt">${TR('Átomos')}</span>${els.map(e => `<span title="${TR(NOMEL[e])}"><i style="background:${COL[e][1]}"></i>${e}<span class="sr"> (${TR(NOMEL[e])})</span></span>`).join('')}</div></div>`; }
function panel() { const [tp, msg, chip] = tipoPar(), T = TIPO[tp], P = $('#panel');
  P.classList.toggle('pol', S.pol && !enReto());
  if (enReto()) { const r = RETO[S.q.i], resp = S.q.resp[S.q.i], ok = resp === r.r;
    P.innerHTML = `<p class="tit">${TR('Pareja {i} de {n}', { i: S.q.i + 1, n: RETO.length })}</p><h2 class="tipo">${TR('¿Qué relación hay entre A y B?')}</h2>
     ${resp === null ? `<p class="msg sua">${TR('Gira los modelos, compara las fórmulas fila a fila y, si dudas, superpón B sobre A.')}</p>` : ''}
     <div class="ops" role="group" aria-label="${TR('Respuesta')}">${RESP.map(([c, t]) => `<button class="btn op ${resp !== null && c === r.r ? 'ok' : ''} ${resp === c && !ok ? 'mal' : ''}" data-r="${c}" ${resp !== null ? 'disabled' : ''}>${resp !== null && c === r.r ? '✓ ' : resp === c ? '✗ ' : ''}${t}</button>`).join('')}</div>
     ${resp !== null ? `<p class="msg"><b>${TR(ok ? 'Eso es.' : 'No exactamente.')}</b> ${r.m}</p>` : ''}
     ${resp !== null && S.pol ? `<p class="msg npol">μ: A ${muTxt(S.a)} · B ${muTxt(S.b)}. <span class="fl">⟶</span> ${TR('hacia δ−')}.</p>` : ''}
     ${controles(resp !== null)}
     ${resp !== null ? `<button class="btn pri" id="sig">${TR(S.q.i < RETO.length - 1 ? 'Siguiente pareja →' : 'Volver a la primera')}</button>` : ''}`;
    P.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { S.q.resp[S.q.i] = b.dataset.r; S.foco = !['misma', 'no'].includes(r.r); todo(); });
    if ($('#sig')) $('#sig').onclick = () => cargaReto((S.q.i + 1) % RETO.length);
  } else {
    P.innerHTML = `<p class="tit">${TR('Comparación A · B')}</p><h2 class="tipo">${T.t}</h2><span class="chip ${tp === 'misma' ? 'amb' : ''}">${chip || T.chip}</span>
     <p class="msg">${msg}</p><div class="sep"></div>${tablaProp()}
     ${tp === 'optica' && !S.pol ? `<p class="msg nota2">${TR(NOTA_OPTICA)}</p>` : ''}${S.pol ? notaPolar(msg) : ''}${controles(true)}`;
  }
  P.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => { S.modelo = b.dataset.mo; todo(); });
  if ($('#foco')) $('#foco').onclick = () => { S.foco = !S.foco; todo(); };
  $('#sup').onclick = () => { S.sup = !S.sup; todo(); };
  if ($('#pol')) $('#pol').onclick = () => { S.pol = !S.pol; todo(); };
}

/* ---------- barra de familias / del reto ---------- */
const etFam = f => sub(f.lab) + (f.corto ? ` · ${f.corto}` : '');
function barra() { const f = FAM[S.fam], B = $('#barra');
  if (enReto()) {
    B.innerHTML = `<span class="fm">${TR('Pareja')}</span><div class="seg pts" role="group" aria-label="${TR('Pareja')}">${RETO.map((r, i) => { const x = S.q.resp[i]; return `<button data-q="${i}" aria-pressed="${i === S.q.i}" class="${x === null ? '' : x === r.r ? 'ok' : 'mal'}" aria-label="${TR('Pareja {n}', { n: i + 1 })}${x === null ? '' : TR(x === r.r ? ', acertada' : ', fallada')}">${i + 1}</button>`; }).join('')}</div>
     <span class="guia">${TR('Sin puntos ni cronómetro: es para pensar, discutir en clase y comprobar con los modelos.')}</span>`;
    B.querySelectorAll('[data-q]').forEach(b => b.onclick = () => cargaReto(+b.dataset.q));
  } else {
    const tp = tipoPar()[0];
    B.innerHTML = `<span class="fm">${TR('Fórmula molecular')}</span><div class="seg fams" id="fam" role="group" aria-label="${TR('Fórmula molecular')}">${S.vis.map(i => `<button data-f="${i}" aria-pressed="${i === S.fam}">${etFam(FAM[i])}</button>`).join('')}</div>
     <button class="btn" id="mas" aria-haspopup="true" aria-expanded="false">${TR('Más familias ▾')}</button><button class="btn" id="gal">${TR('Ver toda la familia')}</button>
     ${S.proy && !movil() ? `<button class="btn ${S.panelOn ? 'on' : ''}" id="expl" aria-pressed="${S.panelOn}">${TR('Explicación')}</button>` : ''}
     <span class="guia">${movil() || S.proy ? `<b>${TIPO[tp].t}</b> · ${TIPO[tp].chip.toLowerCase()}` : f.guia}</span>`;
    B.querySelectorAll('[data-f]').forEach(b => b.onclick = () => eligeFam(+b.dataset.f));
    $('#mas').onclick = e => { e.stopPropagation(); menuFam(); };
    $('#gal').onclick = galeria;
    if ($('#expl')) $('#expl').onclick = () => { S.panelOn = !S.panelOn; todo(); };
  }
}
function eligeFam(i) { S.fam = i; [S.a, S.b] = FAM[i].def; if (!S.vis.includes(i)) S.vis[S.vis.length - 1] = i; limpia(); cierraMenu(); todo(); }
function menuFam() { const M = $('#menu'); if (!M.hidden) return cierraMenu();
  M.innerHTML = GRUPOS.map(([g, tipos]) => `<div class="mg"><p>${g}</p>${tipos.map(([t, n]) => `<div class="mt"><span>${n}</span><div>${FAM.map((f, i) => f.gr === t ? `<button class="btn ${i === S.fam ? 'on' : ''}" data-f="${i}"><span>${etFam(f)}</span></button>` : '').join('')}</div></div>`).join('')}</div>`).join('');
  M.hidden = false; $('#mas').setAttribute('aria-expanded', 'true');
  const b = $('#mas'); if (!movil()) { M.style.left = b.offsetLeft + 'px'; M.style.top = (b.offsetTop + b.offsetHeight + 6) + 'px'; } else { M.style.left = '8px'; M.style.top = (b.offsetTop + b.offsetHeight + 6) + 'px'; }
  M.querySelectorAll('[data-f]').forEach(x => x.onclick = () => eligeFam(+x.dataset.f)); M.querySelector('.on, button').focus(); }
function cierraMenu() { const M = $('#menu'); if (M.hidden) return; M.hidden = true; const b = $('#mas'); if (b) b.setAttribute('aria-expanded', 'false'); }
addEventListener('click', e => { if (!e.target.closest('#menu')) cierraMenu(); });
addEventListener('keydown', e => { if (e.key === 'Escape') cierraMenu(); });

/* ---------- reto «¿Son isómeros?» ---------- */
function cargaReto(i) { const r = RETO[i]; S.q.i = i; S.a = r.a; S.b = r.b; S.fam = famDe(r.a); limpia(); S.lock = false; S.foco = S.q.resp[i] !== null && !['misma', 'no'].includes(r.r);
  S.base = { A: 0, B: r.tb || 0 }; S.esp = { A: false, B: !!r.eb }; R.A = VISTA0(); R.B = r.rb ? mm(mm(rotX(r.rb[0]), rotY(r.rb[1])), VISTA0()) : VISTA0(); todo(); }
function ponModo(m) { S.modo = m; limpia();
  if (m === 'reto') cargaReto(S.q.i); else { S.base = {A:0,B:0}; S.esp = {A:false,B:false}; S.lock = true; S.foco = false; S.fam = Math.max(0, S.vis.includes(S.fam) ? S.fam : S.vis[0]); [S.a, S.b] = FAM[S.fam].def; R.A = VISTA0(); todo(); } }

/* ---------- diálogos ---------- */
function abre(d) { const z = movil() ? 1 : Math.max(1, window.__esc || 1); d.style.zoom = z; d.style.setProperty('--z', z); d.tabIndex = -1; d.showModal(); d.focus(); }
function galeria() { const f = FAM[S.fam], D = $('#dlg-gal');
  $('#gal-tit').innerHTML = `${TR('Toda la familia {f}', { f: sub(f.lab) })} <small>${TR(f.parcial ? '{n} de sus isómeros' : '{n} isómeros', { n: f.mols.length })} · ${f.M} g/mol</small>`;
  $('#gal-c').innerHTML = f.mols.map(k => `<article class="tar"><canvas data-k="${k}"></canvas><h3>${INFO[k].nom}</h3><p>${INFO[k].com || '&nbsp;'}</p>${INFO[k].semi ? `<div class="gsemi"><span class="stx">${semiHTML(k)}</span></div>` : ''}<div class="gesq" data-k="${k}"></div>
    <div class="gb"><button class="btn ${S.a === k ? 'on' : ''}" data-pa="${k}"><span class="la">${TR('Poner en A')}</span><span class="co">${TR('En A')}</span></button><button class="btn ${S.b === k ? 'on' : ''}" data-pb="${k}"><span class="la">${TR('Poner en B')}</span><span class="co">${TR('En B')}</span></button></div></article>`).join('');
  D.classList.toggle('pocas', f.mols.length <= 3); abre(D);
  D.querySelectorAll('canvas').forEach(cv => pinta3D(cv, [{ k: cv.dataset.k, P: MOL[cv.dataset.k].p.map(p => mv(R.A, p)), alfa: 1 }], { modelo: S.modelo, rmax: radioMax(f.mols) }));
  D.querySelectorAll('.gesq').forEach(h => h.innerHTML = dibujoFila('esq', h.dataset.k, h.clientWidth, h.clientHeight, false, true));
  D.querySelectorAll('[data-pa]').forEach(b => b.onclick = () => { S.a = b.dataset.pa; limpia(); D.close(); todo(); });
  D.querySelectorAll('[data-pb]').forEach(b => b.onclick = () => { S.b = b.dataset.pb; limpia(); D.close(); todo(); });
}
const NFILA = { semi: 'Fórmula semidesarrollada', des: 'Fórmula desarrollada', esq: 'Fórmula esquemática' };
function ampliar(fila) { const D = $('#dlg-amp'), oc = enReto() && !resuelto(); $('#amp-tit').textContent = TR(NFILA[fila]);
  $('#amp-c').innerHTML = ['A', 'B'].map(w => { const k = w === 'A' ? S.a : S.b; return `<div class="ac"><p><span class="letra">${w}</span> ${oc ? TR('Molécula {w}', { w }) : INFO[k].nom}</p><div class="ah" data-w="${w}"></div></div>`; }).join('');
  abre(D);
  D.querySelectorAll('.ah').forEach(h => { const w = h.dataset.w, k = w === 'A' ? S.a : S.b;
    if (fila === 'semi' && INFO[k].semi) h.innerHTML = `<span class="stx">${semiHTML(k, S.esp[w] && RETO[S.q.i].sb)}</span>`;
    else { const d = DIB[fila](k, S.esp[w]); h.innerHTML = svgEncajado(d, h.clientWidth - 16, h.clientHeight - 16, 2.4).replace('<svg', `<svg class="f-${fila}"`); } });
}
function tostada(t) { const e = $('#tostada'); e.textContent = t; e.hidden = false; clearTimeout(tostada.t); tostada.t = setTimeout(() => e.hidden = true, 3200); }
function enlace() { const u = new URL(location.href.split('?')[0].split('#')[0]);
  if (enReto()) u.searchParams.set('modo', 'reto'); else { u.searchParams.set('f', FAM[S.fam].id); u.searchParams.set('a', S.a); u.searchParams.set('b', S.b); if (S.eje.A != null) u.searchParams.set('ea', S.eje.A); if (S.eje.B != null) u.searchParams.set('eb', S.eje.B); }
  if (LANG !== 'es') u.searchParams.set('lang', LANG);
  if (S.modelo === 'compacto') u.searchParams.set('modelo', 'compacto'); if (S.foco && !enReto()) u.searchParams.set('dif', '1'); if (S.pol && !enReto()) u.searchParams.set('pol', '1'); if (S.sup && !enReto()) u.searchParams.set('sup', '1');
  const ok = () => tostada(TR('Enlace copiado: abre el visor tal como lo ves ahora')), no = () => tostada(u.href);
  try { navigator.clipboard.writeText(u.href).then(ok, no); } catch (e) { no(); } }
function proyeccion() { S.proy = !S.proy; S.panelOn = false; document.body.classList.toggle('proy', S.proy);
  try { if (S.proy && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); else if (!S.proy && document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
  todo(); }

/* ---------- montaje ---------- */
function todo() { ajusta(); const h = altos(), st = document.body.style;
  if (!movil()) ['--h3', '--hs', '--hd', '--hq'].forEach((v, i) => st.setProperty(v, h[i] + 'px')); else { ['--h3', '--hs', '--hd', '--hq'].forEach(v => st.removeProperty(v)); document.body.classList.toggle('con-anillo', h[1] > 60); }
  document.body.classList.toggle('reto', enReto()); document.body.classList.toggle('bajo', h[0] < 215); document.body.classList.toggle('panel-on', S.panelOn);
  $$('#modo button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.modo === S.modo)));
  $('#b-proy').textContent = TR(S.proy ? 'Salir de proyección' : 'Modo proyección'); $('#b-proy').classList.toggle('on', S.proy);
  barra(); syncB(); ventana('A'); ventana('B'); centro(); panel(); ajusta(); centro(); dibujaTodo(); }
function ajusta() { const e = $('#esc'), mov = innerWidth <= 760 || (innerHeight <= 560 && innerWidth > innerHeight); document.body.classList.toggle('movil', mov);
  if (mov) { e.style.transform = ''; e.style.left = ''; window.__esc = 1; return; }
  const k = Math.min(innerWidth/1330, innerHeight/e.offsetHeight); window.__esc = k; e.style.transform = `scale(${k})`; e.style.left = Math.max(0, (innerWidth - 1330*k)/2) + 'px'; }
let tr = null;
addEventListener('resize', () => { clearTimeout(tr); ajusta(); dibujaTodo(); tr = setTimeout(todo, 120); });
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && S.proy) { S.proy = false; S.panelOn = false; document.body.classList.remove('proy'); todo(); } });
$$('#modo button').forEach(b => b.onclick = () => ponModo(b.dataset.modo));
$('#b-enlace').onclick = enlace; $('#b-proy').onclick = proyeccion; $('#b-ayuda').onclick = () => abre($('#dlg-ayuda'));
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
if (!enReto()) [['ea', 'A', S.a], ['eb', 'B', S.b]].forEach(([p, w, k]) => { const i = parseInt(q.get(p), 10); if (i >= 0 && i < ejes(k).length) S.eje[w] = i; });
ajusta(); if (enReto()) cargaReto(0); else todo();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(todo);
