# Genera js/datos.js: geometría 3D (RDKit, ETKDG + MMFF94, conformación de menor energía),
# coordenadas de la fórmula desarrollada y de la esquemática de cada molécula del catálogo.
# Uso: python3 herramientas/gen.py   (necesita rdkit y numpy)
import json, math, sys, numpy as np
from rdkit import Chem
from rdkit.Chem import AllChem, rdDepictor, rdMolDescriptors, Descriptors, rdCIPLabeler
from rdkit.Chem import rdMolTransforms as T

FAM = [
 ('C4H10',  dict(but='CCCC', mpr='CC(C)C')),
 ('C5H12',  dict(pen='CCCCC', mbu='CC(C)CC', dmp='CC(C)(C)C')),
 ('C3H8O',  dict(p1ol='CCCO', p2ol='CC(C)O', mee='CCOC')),
 ('C4H10O', dict(b1ol='CCCCO', b2ol='CCC(C)O', mp1ol='CC(C)CO', mp2ol='CC(C)(C)O', dee='CCOCC')),
 ('C3H6O',  dict(pal='CCC=O', pona='CC(C)=O', alil='C=CCO')),
 ('C3H6O2', dict(apr='CCC(=O)O', etme='CC(=O)OC', meet='C(=O)OCC')),
 ('C3H9N',  dict(pa1='CCCN', pa2='CC(C)N', nme='CCNC', tma='CN(C)C')),
 ('C8H10',  dict(oxi='Cc1ccccc1C', mxi='Cc1cccc(C)c1', pxi='Cc1ccc(C)cc1', etb='CCc1ccccc1')),
 ('C4H8',   dict(b1e='C=CCC', zb2e='C/C=C\\C', eb2e='C/C=C/C', mpe='CC(C)=C', cbu='C1CCC1', mcp='CC1CC1')),
 ('C2H2Cl2',dict(dce11='C=C(Cl)Cl', zdce='Cl/C=C\\Cl', edce='Cl/C=C/Cl')),
 ('C4H4O4', dict(mal='OC(=O)/C=C\\C(=O)O', fum='OC(=O)/C=C/C(=O)O')),
 ('CHBrClF',dict(bcfS='F[C@@H](Cl)Br')),
 ('C3H6O3', dict(lacS='C[C@H](O)C(=O)O', hpa3='OCCC(=O)O')),
 ('C3H7NO2',dict(alaS='C[C@H](N)C(=O)O')),
 ('C10H14O',dict(carR='CC1=CC[C@H](CC1=O)C(C)=C')),
 ('C2H6O',  dict(etol='CCO', dme='COC')),
 ('C5H10O', dict(p2ona='CCCC(C)=O', p3ona='CCC(=O)CC', pnal='CCCCC=O')),
 ('C6H6O2', dict(odf='Oc1ccccc1O', mdf='Oc1cccc(O)c1', pdf='Oc1ccc(O)cc1')),
 ('C5H10',  dict(p1e='C=CCCC', cpe='C1CCCC1', mcb='CC1CCC1')),
 ('C5H12O', dict(pe1ol='CCCCCO', pe2ol='CCCC(C)O', pe3ol='CCC(O)CC', epr='CCOCCC')),
]
# enantiómero = imagen especular exacta: (clave nueva, clave origen, átomos para alinear la superposición [C*, s1, s2])
ESPEJO = [('bcfR','bcfS',[1,0,2]), ('lacR','lacS',[1,0,3]), ('alaR','alaS',[1,0,3]), ('carS','carR',[4,3,5,0,1,2,6,7])]
EJE = {'carR':(4,8), 'etb':(1,2)}          # enlace que gira (si no, se elige solo)
CISTRANS = [('zb2e','eb2e',[1,2,0]), ('zdce','edce',[1,2,0]), ('mal','fum',[3,4,1])]

def side(m, a, b):
    seen = {b}; st = [b]
    while st:
        x = st.pop()
        for n in m.GetAtomWithIdx(x).GetNeighbors():
            i = n.GetIdx()
            if i == a or i in seen: continue
            seen.add(i); st.append(i)
    seen.discard(b); return sorted(seen)

def xtb(m, P):
    from tblite.interface import Calculator   # pip install tblite
    c = Calculator('GFN2-xTB', np.array([a.GetAtomicNum() for a in m.GetAtoms()]), np.asarray(P) / 0.529177210903)
    c.set('verbosity', 0); r = c.singlepoint()
    return np.array(r.get('charges')), np.array(r.get('dipole')) * 0.529177210903   # e, e·Å

def embed(smi, n=60):
    m = Chem.AddHs(Chem.MolFromSmiles(smi))
    ids = list(AllChem.EmbedMultipleConfs(m, n, randomSeed=7))
    res = AllChem.MMFFOptimizeMoleculeConfs(m, maxIters=4000)
    best = min(range(len(res)), key=lambda i: res[i][1])
    P = m.GetConformer(ids[best]).GetPositions()
    hv = [a.GetIdx() for a in m.GetAtoms() if a.GetAtomicNum() > 1]
    P = P - P[hv].mean(axis=0)
    if len(hv) > 2:
        u, s, vt = np.linalg.svd(P[hv])
        if np.linalg.det(vt) < 0: vt[2] *= -1
        P = P @ vt.T
        if P[hv[0]][0] > 0: P = P * np.array([-1, -1, 1])   # giro de 180°, no espejo
    return m, P

def kek_bonds(m):
    k = Chem.Mol(m); Chem.Kekulize(k, clearAromaticFlags=True)
    return [[b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(b.GetBondTypeAsDouble())] for b in k.GetBonds()]

def es_alqueno(m, a):
    at = m.GetAtomWithIdx(a)
    if at.GetSymbol() != 'C' or at.GetIsAromatic(): return None
    for b in at.GetBonds():
        o = b.GetOtherAtom(at)
        if b.GetBondTypeAsDouble() == 2 and o.GetSymbol() == 'C' and not b.IsInRing(): return o.GetIdx()
    return None

def desarrollada(m, P3):
    """Coordenadas 2D de todos los átomos (enlace = 1). Cadenas: en cuadrícula; C=C: a 120°; anillos: RDKit."""
    n = m.GetNumAtoms()
    if m.GetRingInfo().NumRings():
        k = Chem.Mol(m); rdDepictor.Compute2DCoords(k, canonOrient=True)
        c = k.GetConformer().GetPositions()[:, :2] / 1.5
        return [[round(float(x), 3), round(float(-y), 3)] for x, y in c]
    heavy = [a.GetIdx() for a in m.GetAtoms() if a.GetAtomicNum() > 1]
    nbh = lambda a: [x.GetIdx() for x in m.GetAtomWithIdx(a).GetNeighbors()]
    order = lambda a, b: m.GetBondBetweenAtoms(a, b).GetBondTypeAsDouble()
    # cadena principal: camino más largo entre átomos pesados
    def lejos(s):
        d = {s: [s]}; st = [s]
        while st:
            x = st.pop()
            for y in nbh(x):
                if y in heavy and y not in d and not (order(x, y) == 2 and m.GetAtomWithIdx(y).GetSymbol() != 'C'): d[y] = d[x] + [y]; st.append(y)
        return max(d.values(), key=lambda p: (len(p), -p[-1]))
    h0 = [a for a in heavy if m.GetAtomWithIdx(a).GetSymbol() == 'C'][0]
    cad = lejos(lejos(h0)[-1])
    if cad[0] > cad[-1]: cad = cad[::-1]
    alq = [a for a in heavy if es_alqueno(m, a) is not None]
    root = min(alq) if alq else cad[0]
    pos = {}; ang = {}
    libre = lambda p: all(math.hypot(p[0]-q[0], p[1]-q[1]) > .7 for q in pos.values())
    def pt(a, th, L=1.0): return (pos[a][0] + L*math.cos(math.radians(th)), pos[a][1] + L*math.sin(math.radians(th)))
    def slots(a, par):
        th = ang[a]
        if es_alqueno(m, a) is not None: return [120, 240] if par is None else [th+60, th-60]
        if abs(math.sin(math.radians(2*th))) > .1:      # llega en diagonal desde un C=C: cuadrícula local
            h = 0 if math.cos(math.radians(th)) > 0 else 180; v = 90 if math.sin(math.radians(th)) > 0 else 270
            return [h, v, (h+180) % 360, (v+180) % 360]
        return [th, th+90, th-90] + ([th+180] if par is None else [])
    def coloca(a, par, solo_h):
        hijos = [x for x in nbh(a) if x != par and x not in pos and ((m.GetAtomWithIdx(x).GetAtomicNum() == 1) == solo_h)]
        # orden: siguiente de la cadena, enlaces sencillos, dobles
        hijos.sort(key=lambda x: (0 if (a in cad and x in cad) else 1, order(a, x), x))
        sl = slots(a, par); dbl = es_alqueno(m, a)
        for x in hijos:
            if dbl == x and par is None: th = 0; L = 1
            else:
                cand = list(sl)
                if order(a, x) == 2 and dbl is None: cand = sorted(sl, key=lambda t: (0 if abs(math.sin(math.radians(t))) > .5 else 1, -math.sin(math.radians(t))))
                if dbl is not None and par is not None:
                    # respeta cis/trans con la geometría 3D: mismo lado que el sustituyente ya colocado del otro carbono
                    refs = [r for r in nbh(par) if r != a and r in pos]
                    if refs:
                        r = refs[0]
                        cis = abs(T.GetDihedralDeg(conf3(m, P3), r, par, a, x)) < 90
                        v = (pos[a][0]-pos[par][0], pos[a][1]-pos[par][1]); w = (pos[r][0]-pos[par][0], pos[r][1]-pos[par][1])
                        sr = v[0]*w[1] - v[1]*w[0]
                        def lado_(t):
                            p = pt(a, t); w2 = (p[0]-pos[a][0], p[1]-pos[a][1]); return v[0]*w2[1] - v[1]*w2[0]
                        cand = [t for t in sl if (lado_(t)*sr > 0) == cis] or cand
                diag = abs(math.sin(math.radians(2*ang[a]))) > .1 and dbl is None
                if diag: cand = [sl[i] for i in ([1, 0, 2, 3] if order(a, x) == 2 else [0, 1, 2, 3]) if i < len(sl)] if len(sl) == 4 else list(sl)
                th = None
                for t in cand:
                    perp = dbl is None and not diag and abs(((t - ang[a]) % 180)) > 1
                    otros = [y for y in nbh(x) if y != a]
                    L = 1.6 if (perp and not solo_h and len(otros) > 1) else 1
                    if dbl is not None and not solo_h and len(otros) > 0: L = 1.5
                    if libre(pt(a, t, L)): th = t; break
                if th is None:
                    th = max(cand, key=lambda t: min(math.hypot(pt(a, t)[0]-q[0], pt(a, t)[1]-q[1]) for q in pos.values())); L = 1
                if th in sl: sl.remove(th)
            pos[x] = pt(a, th, L); ang[x] = th % 360
    pos[root] = (0, 0); ang[root] = 0
    cola = [(root, None)]; vis = []
    while cola:
        a, par = cola.pop(0); vis.append((a, par)); coloca(a, par, False)
        for x in nbh(a):
            if x != par and x in heavy and (x, a) not in cola and x in pos and all(v[0] != x for v in vis): cola.append((x, a))
    for a, par in vis: coloca(a, par, True)
    return [[round(pos[i][0], 3), round(-pos[i][1], 3)] for i in range(n)]

_c3 = {}
def conf3(m, P):
    k = id(m)
    if k not in _c3:
        mm_ = Chem.Mol(m); c = Chem.Conformer(m.GetNumAtoms())
        for i, p in enumerate(P): c.SetAtomPosition(i, [float(v) for v in p])
        mm_.RemoveAllConformers(); mm_.AddConformer(c); _c3[k] = mm_.GetConformer()
    return _c3[k]

def esquematica(smi):
    m0 = Chem.MolFromSmiles(smi)
    centros = [i for i, _ in Chem.FindMolChiralCenters(m0, useLegacyImplementation=False)]
    solo = sum(1 for a in m0.GetAtoms() if a.GetSymbol() == 'C') == 1 and m0.GetNumAtoms() > 1 and centros
    if centros: m0 = Chem.AddHs(m0, onlyOnAtoms=centros)
    rdDepictor.Compute2DCoords(m0, canonOrient=True)
    c = m0.GetConformer().GetPositions()[:, :2] / 1.5
    c = c - c.mean(axis=0)
    if solo: c = c * 1.45          # un solo carbono: enlaces más largos para que se vean las cuñas
    alq = [(b.GetBeginAtomIdx(), b.GetEndAtomIdx()) for b in m0.GetBonds() if b.GetBondTypeAsDouble() == 2 and not b.IsInRing() and b.GetBeginAtom().GetSymbol() == 'C' and b.GetEndAtom().GetSymbol() == 'C']
    ring = m0.GetRingInfo().NumRings() > 0
    if not ring and len(c) > 1:
        if alq: a, b = alq[0]; d = c[b] - c[a]
        else: d = np.array([1.0, 0.0])
        th = -math.atan2(d[1], d[0]); R = np.array([[math.cos(th), -math.sin(th)], [math.sin(th), math.cos(th)]])
        c = c @ R.T
        if alq:
            a, b = alq[0]; subs = [x.GetIdx() for x in m0.GetAtomWithIdx(a).GetNeighbors() if x.GetIdx() != b]
            if subs and c[min(subs)][1] < c[a][1] - 1e-6: c[:, 1] *= -1; flip = True     # primer sustituyente arriba (y matemática)
            else: flip = False
        else:
            flip = False
            if c[0][0] > 0: c = -c          # giro de 180°
            # ramas hacia abajo en pantalla... se decide con el extremo: el primer átomo abajo
            if c[0][1] > 1e-6: c[:, 1] *= -1; flip = True
        if flip:                               # un volteo invierte cuñas
            pass
    else: flip = False
    conf = m0.GetConformer()
    for i, p in enumerate(c): conf.SetAtomPosition(i, [float(p[0])*1.5, float(p[1])*1.5, 0.0])
    Chem.WedgeMolBonds(m0, conf)        # las cuñas se calculan con las coordenadas definitivas
    k = Chem.Mol(m0); Chem.Kekulize(k, clearAromaticFlags=True)
    bs = []
    for b, bk in zip(m0.GetBonds(), k.GetBonds()):
        d = str(b.GetBondDir()); d = {'BEGINWEDGE': 'w', 'BEGINDASH': 'd'}.get(d, '')
        bs.append([b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(bk.GetBondTypeAsDouble())] + ([d] if d else []))
    lab = []; g = []
    for a in m0.GetAtoms():
        s = a.GetSymbol(); h = a.GetTotalNumHs()
        if s == 'C': lab.append('C' if solo else '')
        elif s == 'H': lab.append('H')
        else: lab.append(s + ('H' + (str(h) if h > 1 else '') if h else ''))
        g.append(a.GetNeighbors()[0].GetIdx() if s == 'H' else a.GetIdx())
    # rótulos de la semidesarrollada dibujada (anillos): CH3, CH2, CH, C...
    sd = []
    for a in m0.GetAtoms():
        if a.GetSymbol() == 'H': sd.append(''); continue
        h = a.GetTotalNumHs() + sum(1 for x in a.GetNeighbors() if x.GetSymbol() == 'H')
        sd.append(a.GetSymbol() + ('H' + (str(h) if h > 1 else '') if h else ''))
    return {'xy': [[round(float(x), 3), round(float(-y), 3)] for x, y in c], 'b': bs, 'lab': lab, 'g': g, 'sd': sd}

def elige_eje(m, k):
    if k in EJE: a, b = EJE[k]; return [a, b], True
    for b in m.GetBonds():
        if b.GetBondTypeAsDouble() == 2 and not b.IsInRing() and b.GetBeginAtom().GetSymbol() == 'C' and b.GetEndAtom().GetSymbol() == 'C':
            return [b.GetBeginAtomIdx(), b.GetEndAtomIdx()], False
    best = None
    for b in m.GetBonds():
        a1, a2 = b.GetBeginAtom(), b.GetEndAtom()
        if b.IsInRing() or b.GetBondTypeAsDouble() != 1 or a1.GetAtomicNum() == 1 or a2.GetAtomicNum() == 1: continue
        if a1.GetDegree() < 2 or a2.GetDegree() < 2: continue
        s1, s2 = len(side(m, a2.GetIdx(), a1.GetIdx())), len(side(m, a1.GetIdx(), a2.GetIdx()))
        sc = (abs(s1 - s2), b.GetIdx())
        if best is None or sc < best[0]: best = (sc, [a1.GetIdx(), a2.GetIdx()] if s2 <= s1 else [a2.GetIdx(), a1.GetIdx()])
    return (best[1], True) if best else (None, False)

def kabsch(A, B, idx):
    """Devuelve B movido para que B[idx] caiga sobre A[idx] (rotación propia)."""
    ca = A[idx].mean(0); cb = B[idx].mean(0)
    H = (B[idx] - cb).T @ (A[idx] - ca); U, s, Vt = np.linalg.svd(H)
    d = np.sign(np.linalg.det(Vt.T @ U.T)); Rm = Vt.T @ np.diag([1, 1, d]) @ U.T
    return (B - cb) @ Rm.T + ca

def rot(P, a, b, idx, ang):
    k = (P[b] - P[a]); k /= np.linalg.norm(k); Q = P.copy()
    for i in idx:
        v = P[i] - P[b]; Q[i] = P[b] + v*np.cos(ang) + np.cross(k, v)*np.sin(ang) + k*(k @ v)*(1 - np.cos(ang))
    return Q

out = {}; mols = {}; info = {}
for fam, d in FAM:
    for k, smi in d.items():
        m, P = embed(smi); mols[k] = m
        f = rdMolDescriptors.CalcMolFormula(m); assert f == fam, (k, f, fam)
        rdCIPLabeler.AssignCIPLabels(m)
        cip = [(a.GetIdx(), a.GetProp('_CIPCode')) for a in m.GetAtoms() if a.HasProp('_CIPCode')]
        st = [(b.GetBeginAtomIdx(), b.GetEndAtomIdx(), b.GetPropsAsDict().get('_CIPCode')) for b in m.GetBonds() if b.GetStereo() != Chem.BondStereo.STEREONONE]
        g = [a.GetIdx() if a.GetAtomicNum() > 1 else a.GetNeighbors()[0].GetIdx() for a in m.GetAtoms()]
        eje, gira = elige_eje(m, k)
        o = {'el': [a.GetSymbol() for a in m.GetAtoms()], 'p': np.round(P, 3).tolist(), 'b': kek_bonds(m), 'g': g,
             'des': desarrollada(m, P), 'sk': esquematica(smi), 'anillo': m.GetRingInfo().NumRings() > 0}
        # capa «Polaridad»: GFN2-xTB (tblite) en la misma geometría MMFF. q = cargas atómicas (e);
        # dr = parte del momento dipolar que no dan las cargas (dipolos atómicos: pares solitarios), en e·Å;
        # mu = |μ| calculado (D) de esta conformación, solo se usa si no hay dato medido en tablas.
        xq, xd = xtb(m, P)
        o['q'] = np.round(xq, 3).tolist()
        o['dr'] = np.round(xd - (xq[:, None] * P).sum(0), 3).tolist()
        o['mu'] = round(float(np.linalg.norm(xd)) / 0.2081943, 2)
        if eje: o['eje'] = eje; o['lado'] = side(m, eje[0], eje[1]); o['gira'] = gira
        out[k] = o
        print(f'{k:6s} {f:8s} M={Descriptors.MolWt(m):.2f} CIP={cip} Z/E={st} eje={eje} gira={gira}', file=sys.stderr)

SUP = {}
for nk, ok, idx in ESPEJO:
    S = out[ok]; R = json.loads(json.dumps(S))
    R['p'] = [[-x, y, z] for x, y, z in S['p']]
    R['sk']['b'] = [b[:3] + [{'w': 'd', 'd': 'w'}[b[3]]] if len(b) > 3 else b for b in S['sk']['b']]
    out[nk] = R; S['cq'] = R['cq'] = idx[0]
    A = np.array(S['p']); B = np.array(R['p']); B2 = kabsch(A, B, idx)
    m = mols[ok]
    if not m.GetRingInfo().NumRings():
        for s in idx[1:]:
            lado = side(m, idx[0], s)
            if not lado: continue
            t = min(np.linspace(0, 2*np.pi, 720), key=lambda t: np.linalg.norm(rot(B2, idx[0], s, lado, t)[lado] - A[lado]))
            B2 = rot(B2, idx[0], s, lado, t)
    SUP[ok + '|' + nk] = np.round(B2, 3).tolist()                      # nk sobre ok
    SUP[nk + '|' + ok] = [[-x, y, z] for x, y, z in SUP[ok + '|' + nk]]  # ok sobre nk (espejo de lo anterior)
    print(nk, 'desajuste', np.round(np.linalg.norm(B2 - A, axis=1), 2).tolist(), file=sys.stderr)
for a, b, idx in CISTRANS:
    A = np.array(out[a]['p']); B = np.array(out[b]['p'])
    SUP[a + '|' + b] = np.round(kabsch(A, B, idx), 3).tolist()
    SUP[b + '|' + a] = np.round(kabsch(B, A, idx), 3).tolist()

open('js/datos.js', 'w').write('// Generado por herramientas/gen.py (RDKit: ETKDG + MMFF94; cargas y dipolo GFN2-xTB). No editar a mano.\nconst MOL=' + json.dumps(out, separators=(',', ':')) + ';\nconst SUP=' + json.dumps(SUP, separators=(',', ':')) + ';\n')
