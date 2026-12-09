// Catálogo de «Isómeros»: nombres, fórmulas semidesarrolladas, propiedades y textos.
// Los índices de átomo son los del SMILES de herramientas/gen.py.
// semi: texto seguido del átomo pesado al que pertenece (para el resaltado enlazado).
// p: propiedades medidas (valores de tablas: CRC Handbook / PubChem), redondeadas.
const INFO = {
  /* C4H10 */
  but:  { chip:'butano', nom:'butano', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'–','CH3',3], foco:[],
    fn:'alcano', esq:'l', cad:'una <b>cadena lineal</b> de 4 C', p:{ eb:'−0,5 °C', f:'−138 °C', e:'gas' } },
  mpr:  { chip:'2-metilpropano', nom:'2-metilpropano', com:'isobutano', semi:['CH3',0,'–','CH',1,'(CH3)',2,'–','CH3',3], foco:[1,2],
    fn:'alcano', esq:'r', cad:'una <b>ramificada</b>, de 3 C con un metilo', p:{ eb:'−11,7 °C', f:'−159 °C', e:'gas' } },
  /* C5H12 */
  pen:  { chip:'pentano', nom:'pentano', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'–','CH2',3,'–','CH3',4], foco:[],
    fn:'alcano', esq:'l', cad:'una <b>cadena lineal</b> de 5 C', p:{ eb:'36 °C', f:'−130 °C', e:'líquido' } },
  mbu:  { chip:'2-metilbutano', nom:'2-metilbutano', com:'isopentano', semi:['CH3',0,'–','CH',1,'(CH3)',2,'–','CH2',3,'–','CH3',4], foco:[1,2],
    fn:'alcano', esq:'r1', cad:'una de 4 C con <b>un metilo</b>', p:{ eb:'28 °C', f:'−160 °C', e:'líquido' } },
  dmp:  { chip:'2,2-dimetilpropano', nom:'2,2-dimetilpropano', com:'neopentano', semi:['CH3',0,'–','C',1,'(CH3)2',2,'–','CH3',4], foco:[1,2,3],
    fn:'alcano', esq:'r2', cad:'una de 3 C con <b>dos metilos</b> en el carbono central', p:{ eb:'9,5 °C', f:'−17 °C', e:'gas' } },
  /* C3H8O */
  p1ol: { chip:'propan-1-ol', nom:'propan-1-ol', com:'alcohol', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'OH',3], foco:[3],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'l', grp:'–OH', pos:'en el <b>C1</b>', p:{ eb:'97 °C', f:'−126 °C', e:'líquido' } },
  p2ol: { chip:'propan-2-ol', nom:'propan-2-ol', com:'alcohol', semi:['CH3',0,'–','CH',1,'OH',3,'–','CH3',2], foco:[3],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'l', grp:'–OH', pos:'en el <b>C2</b>', p:{ eb:'82 °C', f:'−89 °C', e:'líquido' } },
  mee:  { chip:'metoxietano', nom:'metoxietano', com:'éter', semi:['CH3',0,'–','CH2',1,'–','O',2,'–','CH3',3], foco:[2],
    fn:'eter', fg:'un éter (–O–)', esq:'l', p:{ eb:'7 °C', f:'−113 °C', e:'gas' } },
  /* C4H10O */
  b1ol: { chip:'butan-1-ol', nom:'butan-1-ol', com:'alcohol', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'–','CH2',3,'OH',4], foco:[4],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'l', cad:'una <b>cadena lineal</b> de 4 C', grp:'–OH', pos:'en el <b>C1</b>', p:{ eb:'118 °C', f:'−89 °C', e:'líquido' } },
  b2ol: { chip:'butan-2-ol', nom:'butan-2-ol', com:'alcohol', semi:['CH3',0,'–','CH2',1,'–','CH',2,'OH',4,'–','CH3',3], foco:[4],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'l', cad:'una <b>cadena lineal</b> de 4 C', grp:'–OH', pos:'en el <b>C2</b>', p:{ eb:'99 °C', f:'−115 °C', e:'líquido' } },
  mp1ol:{ chip:'2-metilpropan-1-ol', nom:'2-metilpropan-1-ol', com:'alcohol', semi:['CH3',0,'–','CH',1,'(CH3)',2,'–','CH2',3,'OH',4], foco:[2,4],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'r', cad:'una <b>ramificada</b>', grp:'–OH', pos:'en el <b>C1</b>', p:{ eb:'108 °C', f:'−108 °C', e:'líquido' } },
  mp2ol:{ chip:'2-metilpropan-2-ol', nom:'2-metilpropan-2-ol', com:'alcohol', semi:['CH3',0,'–','C',1,'OH',4,'(CH3)',2,'–','CH3',3], foco:[2,4],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'r', cad:'una <b>ramificada</b>', grp:'–OH', pos:'en el <b>C2</b>', p:{ eb:'82 °C', f:'25 °C', e:'sólido' } },
  dee:  { chip:'etoxietano', nom:'etoxietano', com:'éter dietílico', semi:['CH3',0,'–','CH2',1,'–','O',2,'–','CH2',3,'–','CH3',4], foco:[2],
    fn:'eter', fg:'un éter (–O–)', esq:'l', p:{ eb:'35 °C', f:'−116 °C', e:'líquido' } },
  /* C3H6O */
  pal:  { chip:'propanal', nom:'propanal', com:'aldehído', semi:['CH3',0,'–','CH2',1,'–','CH',2,'O',3], foco:[2,3],
    fn:'aldehido', fg:'un aldehído (–CHO, en el extremo)', p:{ eb:'48 °C', f:'−81 °C', e:'líquido' } },
  pona: { chip:'propanona', nom:'propanona', com:'cetona · acetona', semi:['CH3',0,'–','C',1,'O',3,'–','CH3',2], foco:[1,3],
    fn:'cetona', fg:'una cetona (–CO–, en medio)', p:{ eb:'56 °C', f:'−95 °C', e:'líquido' } },
  alil: { chip:'prop-2-en-1-ol', nom:'prop-2-en-1-ol', com:'alcohol con C=C', semi:['CH2',0,'=','CH',1,'–','CH2',2,'OH',3], foco:[0,1,3],
    fn:'enol', fg:'un alcohol con un doble enlace C=C', p:{ eb:'97 °C', f:'−129 °C', e:'líquido' } },
  /* C3H6O2 */
  apr:  { chip:'ácido propanoico', nom:'ácido propanoico', com:'ácido carboxílico', semi:['CH3',0,'–','CH2',1,'–','C',2,'O',3,'OH',4], foco:[2,3,4],
    fn:'acido', fg:'un ácido carboxílico (–COOH)', p:{ eb:'141 °C', f:'−21 °C', e:'líquido' } },
  etme: { chip:'etanoato de metilo', nom:'etanoato de metilo', com:'éster', semi:['CH3',0,'–','C',1,'O',2,'O',3,'–','CH3',4], foco:[1,2,3],
    fn:'ester', fg:'un éster (–COO–)', sub:'2 C en la parte del ácido y 1 C en la del alcohol', p:{ eb:'57 °C', f:'−98 °C', e:'líquido' } },
  meet: { chip:'metanoato de etilo', nom:'metanoato de etilo', com:'éster', semi:['H',0,'C',0,'O',1,'O',2,'–','CH2',3,'–','CH3',4], foco:[0,1,2],
    fn:'ester', fg:'un éster (–COO–)', sub:'1 C en la parte del ácido y 2 C en la del alcohol', p:{ eb:'54 °C', f:'−80 °C', e:'líquido' } },
  /* C3H9N */
  pa1:  { chip:'propan-1-amina', nom:'propan-1-amina', com:'amina primaria', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'–','NH2',3], foco:[3],
    fn:'amina', sub:'amina primaria (el N se une a 1 C)', esq:'l', grp:'–NH<sub>2</sub>', pos:'en el <b>C1</b>', p:{ eb:'48 °C', e:'líquido', ta:'primaria' } },
  pa2:  { chip:'propan-2-amina', nom:'propan-2-amina', com:'amina primaria', semi:['CH3',0,'–','CH',1,'(NH2)',3,'–','CH3',2], foco:[3],
    fn:'amina', sub:'amina primaria (el N se une a 1 C)', esq:'l', grp:'–NH<sub>2</sub>', pos:'en el <b>C2</b>', p:{ eb:'32 °C', e:'líquido', ta:'primaria' } },
  nme:  { chip:'N-metiletanamina', nom:'N-metiletanamina', com:'amina secundaria', semi:['CH3',0,'–','CH2',1,'–','NH',2,'–','CH3',3], foco:[2],
    fn:'amina', sub:'amina secundaria (el N se une a 2 C)', p:{ eb:'37 °C', e:'líquido', ta:'secundaria' } },
  tma:  { chip:'N,N-dimetilmetanamina', nom:'N,N-dimetilmetanamina', com:'trimetilamina', semi:['CH3',0,'–','N',1,'(CH3)',2,'–','CH3',3], foco:[1],
    fn:'amina', sub:'amina terciaria (el N se une a 3 C)', p:{ eb:'3 °C', e:'gas', ta:'terciaria' } },
  /* C8H10 */
  oxi:  { chip:'1,2- · orto', nom:'1,2-dimetilbenceno', com:'o-xileno', foco:[0,7],
    fn:'areno', esq:'x', cad:'un anillo con <b>dos metilos</b>', grp:'los dos –CH<sub>3</sub>', pos:'en carbonos <b>vecinos</b> (1,2)', p:{ eb:'144 °C', f:'−25 °C', mu:'0,6 D' } },
  mxi:  { chip:'1,3- · meta', nom:'1,3-dimetilbenceno', com:'m-xileno', foco:[0,6],
    fn:'areno', esq:'x', cad:'un anillo con <b>dos metilos</b>', grp:'los dos –CH<sub>3</sub>', pos:'con <b>un carbono en medio</b> (1,3)', p:{ eb:'139 °C', f:'−48 °C', mu:'0,3 D' } },
  pxi:  { chip:'1,4- · para', nom:'1,4-dimetilbenceno', com:'p-xileno', foco:[0,5],
    fn:'areno', esq:'x', cad:'un anillo con <b>dos metilos</b>', grp:'los dos –CH<sub>3</sub>', pos:'en carbonos <b>opuestos</b> (1,4)', p:{ eb:'138 °C', f:'13 °C', mu:'0 D' } },
  etb:  { chip:'etilbenceno', nom:'etilbenceno', foco:[0,1],
    fn:'areno', esq:'e', cad:'un anillo con <b>un etilo</b>', p:{ eb:'136 °C', f:'−95 °C', mu:'0,6 D' } },
  /* C4H8 */
  b1e:  { chip:'but-1-eno', nom:'but-1-eno', com:'alqueno', semi:['CH2',0,'=','CH',1,'–','CH2',2,'–','CH3',3], foco:[0,1],
    fn:'alqueno', esq:'l', cad:'una <b>cadena lineal</b>', grp:'el doble enlace', pos:'entre <b>C1 y C2</b>', p:{ eb:'−6,3 °C', f:'−185 °C', e:'gas' } },
  zb2e: { chip:'(Z)-but-2-eno · cis', nom:'(Z)-but-2-eno', com:'cis', semi:['CH3',0,'–','CH',1,'=','CH',2,'–','CH3',3], foco:[0,3],
    fn:'alqueno', esq:'l', cad:'una <b>cadena lineal</b>', grp:'el doble enlace', pos:'entre <b>C2 y C3</b>', p:{ eb:'3,7 °C', f:'−139 °C', e:'gas' } },
  eb2e: { chip:'(E)-but-2-eno · trans', nom:'(E)-but-2-eno', com:'trans', semi:['CH3',0,'–','CH',1,'=','CH',2,'–','CH3',3], foco:[0,3],
    fn:'alqueno', esq:'l', cad:'una <b>cadena lineal</b>', grp:'el doble enlace', pos:'entre <b>C2 y C3</b>', p:{ eb:'0,9 °C', f:'−106 °C', e:'gas' } },
  mpe:  { chip:'2-metilpropeno', nom:'2-metilpropeno', com:'isobuteno', semi:['CH2',3,'=','C',1,'(CH3)',2,'–','CH3',0], foco:[1,2],
    fn:'alqueno', esq:'r', cad:'una <b>ramificada</b>', p:{ eb:'−6,9 °C', f:'−140 °C', e:'gas' } },
  cbu:  { chip:'ciclobutano', nom:'ciclobutano', com:'cicloalcano', foco:[],
    fn:'ciclo', esq:'c4', cad:'un <b>anillo de 4 C</b>', p:{ eb:'12,5 °C', f:'−91 °C', e:'gas' } },
  mcp:  { chip:'metilciclopropano', nom:'metilciclopropano', com:'cicloalcano', foco:[0],
    fn:'ciclo', esq:'c3', cad:'un <b>anillo de 3 C</b> con un metilo', p:{ eb:'0,7 °C', f:'−177 °C', e:'gas' } },
  /* C2H2Cl2 */
  dce11:{ chip:'1,1-', nom:'1,1-dicloroeteno', semi:['CH2',0,'=','C',1,'Cl2',2], foco:[2,3],
    fn:'halo', esq:'l', grp:'los dos Cl', pos:'en el <b>mismo carbono</b>', p:{ eb:'32 °C', f:'−122 °C', mu:'1,3 D' } },
  zdce: { chip:'(Z)-1,2- · cis', nom:'(Z)-1,2-dicloroeteno', com:'cis', semi:['CH',1,'Cl',0,'=','CH',2,'Cl',3], foco:[0,3],
    fn:'halo', esq:'l', grp:'los dos Cl', pos:'<b>uno en cada carbono</b>', p:{ eb:'60 °C', f:'−81 °C', mu:'1,9 D' } },
  edce: { chip:'(E)-1,2- · trans', nom:'(E)-1,2-dicloroeteno', com:'trans', semi:['CH',1,'Cl',0,'=','CH',2,'Cl',3], foco:[0,3],
    fn:'halo', esq:'l', grp:'los dos Cl', pos:'<b>uno en cada carbono</b>', p:{ eb:'48 °C', f:'−50 °C', mu:'0 D' } },
  /* C4H4O4 */
  mal:  { chip:'(Z) · ácido maleico', nom:'ácido (Z)-butenodioico', com:'maleico · cis', semi:['HO',0,'O',2,'C',1,'–','CH',3,'=','CH',4,'–','C',5,'O',6,'OH',7], foco:[1,5],
    fn:'acido', p:{ f:'135 °C', s:'≈ 480 g/L', q:'da anhídrido' } },
  fum:  { chip:'(E) · ácido fumárico', nom:'ácido (E)-butenodioico', com:'fumárico · trans', semi:['HO',0,'O',2,'C',1,'–','CH',3,'=','CH',4,'–','C',5,'O',6,'OH',7], foco:[1,5],
    fn:'acido', p:{ f:'287 °C', s:'≈ 6 g/L', q:'no lo da' } },
  /* CHBrClF */
  bcfS: { chip:'(S)', nom:'(S)-bromoclorofluorometano', semi:['C',1,'H',1,'Br',3,'Cl',2,'F',0], foco:[1], p:{ eb:'36 °C', d:'1,98 g/cm³', lp:'dextrógira (+)' } },
  bcfR: { chip:'(R)', nom:'(R)-bromoclorofluorometano', semi:['C',1,'H',1,'Br',3,'Cl',2,'F',0], foco:[1], p:{ eb:'36 °C', d:'1,98 g/cm³', lp:'levógira (−)' } },
  /* C3H6O3 */
  lacS: { chip:'(S)', nom:'ácido (S)-2-hidroxipropanoico', com:'(S)-láctico', semi:['CH3',0,'–','CH',1,'OH',2,'–','C',3,'O',4,'OH',5], foco:[1], fn:'hidroxiacido', esq:'l', grp:'–OH', pos:'en el <b>C2</b>', p:{ f:'53 °C', d:'1,21 g/cm³', lp:'dextrógira (+)' } },
  lacR: { chip:'(R)', nom:'ácido (R)-2-hidroxipropanoico', com:'(R)-láctico', semi:['CH3',0,'–','CH',1,'OH',2,'–','C',3,'O',4,'OH',5], foco:[1], fn:'hidroxiacido', esq:'l', grp:'–OH', pos:'en el <b>C2</b>', p:{ f:'53 °C', d:'1,21 g/cm³', lp:'levógira (−)' } },
  /* C3H7NO2 */
  alaS: { chip:'(S) · L-alanina', nom:'ácido (S)-2-aminopropanoico', com:'L-alanina', semi:['CH3',0,'–','CH',1,'(NH2)',2,'–','C',3,'O',4,'OH',5], foco:[1], p:{ de:'≈ 300 °C', s:'≈ 165 g/L', lp:'dextrógira (+)' } },
  alaR: { chip:'(R) · D-alanina', nom:'ácido (R)-2-aminopropanoico', com:'D-alanina', semi:['CH3',0,'–','CH',1,'(NH2)',2,'–','C',3,'O',4,'OH',5], foco:[1], p:{ de:'≈ 300 °C', s:'≈ 165 g/L', lp:'levógira (−)' } },
  hpa3: { chip:'3-hidroxi', nom:'ácido 3-hidroxipropanoico', com:'no es quiral', semi:['HO',0,'CH2',1,'–','CH2',2,'–','C',3,'O',4,'OH',5], foco:[0],
    fn:'hidroxiacido', esq:'l', grp:'–OH', pos:'en el <b>C3</b>', p:{ lp:'no la gira' } },
  /* C2H6O */
  etol: { chip:'etanol', nom:'etanol', com:'alcohol', semi:['CH3',0,'–','CH2',1,'OH',2], foco:[2],
    fn:'alcohol', fg:'un alcohol (–OH)', p:{ eb:'78 °C', f:'−114 °C', e:'líquido' } },
  dme:  { chip:'metoximetano', nom:'metoximetano', com:'éter dimetílico', semi:['CH3',0,'–','O',1,'–','CH3',2], foco:[1],
    fn:'eter', fg:'un éter (–O–)', p:{ eb:'−24 °C', f:'−141 °C', e:'gas' } },
  /* C5H10O */
  p2ona:{ chip:'pentan-2-ona', nom:'pentan-2-ona', com:'cetona', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'–','C',3,'O',5,'–','CH3',4], foco:[3,5],
    fn:'cetona', fg:'una cetona (–CO–, en medio)', esq:'l', grp:'el C=O', pos:'en el <b>C2</b>', p:{ eb:'102 °C', f:'−78 °C', e:'líquido' } },
  p3ona:{ chip:'pentan-3-ona', nom:'pentan-3-ona', com:'cetona', semi:['CH3',0,'–','CH2',1,'–','C',2,'O',3,'–','CH2',4,'–','CH3',5], foco:[2,3],
    fn:'cetona', fg:'una cetona (–CO–, en medio)', esq:'l', grp:'el C=O', pos:'en el <b>C3</b>', p:{ eb:'102 °C', f:'−39 °C', e:'líquido' } },
  pnal: { chip:'pentanal', nom:'pentanal', com:'aldehído', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'–','CH2',3,'–','CH',4,'O',5], foco:[4,5],
    fn:'aldehido', fg:'un aldehído (–CHO, en el extremo)', p:{ eb:'103 °C', f:'−92 °C', e:'líquido' } },
  /* C6H6O2 */
  odf:  { chip:'1,2- · orto', nom:'benceno-1,2-diol', com:'o-difenol', foco:[0,7],
    fn:'fenol', esq:'x', grp:'los dos –OH', pos:'en carbonos <b>vecinos</b> (1,2)', p:{ f:'105 °C', eb:'245 °C' } },
  mdf:  { chip:'1,3- · meta', nom:'benceno-1,3-diol', com:'m-difenol', foco:[0,6],
    fn:'fenol', esq:'x', grp:'los dos –OH', pos:'con <b>un carbono en medio</b> (1,3)', p:{ f:'110 °C', eb:'277 °C' } },
  pdf:  { chip:'1,4- · para', nom:'benceno-1,4-diol', com:'p-difenol', foco:[0,5],
    fn:'fenol', esq:'x', grp:'los dos –OH', pos:'en carbonos <b>opuestos</b> (1,4)', p:{ f:'172 °C', eb:'287 °C' } },
  /* C5H10 */
  p1e:  { chip:'pent-1-eno', nom:'pent-1-eno', com:'alqueno', semi:['CH2',0,'=','CH',1,'–','CH2',2,'–','CH2',3,'–','CH3',4], foco:[0,1],
    fn:'alqueno', esq:'l', cad:'una <b>cadena lineal</b>', p:{ eb:'30 °C', e:'líquido' } },
  cpe:  { chip:'ciclopentano', nom:'ciclopentano', com:'cicloalcano', foco:[],
    fn:'ciclo', esq:'c5', cad:'un <b>anillo de 5 C</b>', p:{ eb:'49 °C', e:'líquido' } },
  mcb:  { chip:'metilciclobutano', nom:'metilciclobutano', com:'cicloalcano', foco:[0],
    fn:'ciclo', esq:'c4', cad:'un <b>anillo de 4 C</b> con un metilo', p:{ eb:'36 °C', e:'líquido' } },
  /* C5H12O */
  pe1ol:{ chip:'pentan-1-ol', nom:'pentan-1-ol', com:'alcohol', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'–','CH2',3,'–','CH2',4,'OH',5], foco:[5],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'l', grp:'–OH', pos:'en el <b>C1</b>', p:{ eb:'138 °C', e:'líquido' } },
  pe2ol:{ chip:'pentan-2-ol', nom:'pentan-2-ol', com:'alcohol', semi:['CH3',0,'–','CH2',1,'–','CH2',2,'–','CH',3,'OH',5,'–','CH3',4], foco:[5],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'l', grp:'–OH', pos:'en el <b>C2</b>', p:{ eb:'119 °C', e:'líquido' } },
  pe3ol:{ chip:'pentan-3-ol', nom:'pentan-3-ol', com:'alcohol', semi:['CH3',0,'–','CH2',1,'–','CH',2,'OH',3,'–','CH2',4,'–','CH3',5], foco:[3],
    fn:'alcohol', fg:'un alcohol (–OH)', esq:'l', grp:'–OH', pos:'en el <b>C3</b>', p:{ eb:'116 °C', e:'líquido' } },
  epr:  { chip:'1-etoxipropano', nom:'1-etoxipropano', com:'éter', semi:['CH3',0,'–','CH2',1,'–','O',2,'–','CH2',3,'–','CH2',4,'–','CH3',5], foco:[2],
    fn:'eter', fg:'un éter (–O–)', p:{ eb:'63 °C', e:'líquido' } },
  /* C10H14O */
  carR: { chip:'(R) · hierbabuena', nom:'(R)-carvona', com:'aroma de la hierbabuena', foco:[4], p:{ eb:'231 °C', d:'0,96 g/cm³', lp:'levógira (−)', ol:'hierbabuena' } },
  carS: { chip:'(S) · alcaravea', nom:'(S)-carvona', com:'aroma de la alcaravea', foco:[4], p:{ eb:'231 °C', d:'0,96 g/cm³', lp:'dextrógira (+)', ol:'alcaravea' } }
};

const FILAS = { eb:'Ebullición', f:'Fusión', e:'Estado a 20 °C', mu:'Momento dipolar', d:'Densidad', lp:'Luz polarizada', s:'Solubilidad en agua', q:'Al calentar', ta:'Tipo de amina', de:'Se descompone a', ol:'Olor' };
// h: altos de las filas [3D, semidesarrollada, desarrollada, esquemática]
const H_CUNAS = [232, 44, 140, 124];
const H_ANILLO = [188, 112, 148, 92], H_ALTA = [226, 44, 178, 92];
const FAM = [
  { id:'C4H10', lab:'C4H10', M:'58,1', gr:'cadena', mols:['but','mpr'], def:['but','mpr'], filas:['eb','f','e'],
    guia:'<b>2 isómeros.</b> Con 4 carbonos ya hay dos maneras de unirlos.' },
  { id:'C5H12', lab:'C5H12', M:'72,2', gr:'cadena', mols:['pen','mbu','dmp'], def:['pen','dmp'], filas:['eb','f','e'], h:H_ALTA,
    guia:'<b>3 isómeros.</b> Cuanto más ramificada y compacta es la molécula, antes hierve.' },
  { id:'C3H8O', lab:'C3H8O', M:'60,1', gr:'funcion', mols:['p1ol','p2ol','mee'], def:['p1ol','mee'], filas:['eb','f','e'],
    guia:'<b>3 isómeros.</b> Elige uno en cada ventana y compara fila a fila qué representación los distingue.' },
  { id:'C4H10O', lab:'C4H10O', M:'74,1', gr:'posicion', mols:['b1ol','b2ol','mp1ol','mp2ol','dee'], def:['b1ol','b2ol'], filas:['eb','f','e'], h:H_ALTA,
    guia:'<b>5 de sus 7 isómeros.</b> Cuatro alcoholes y un éter: aquí hay isómeros de cadena, de posición y de función.' },
  { id:'C3H6O', lab:'C3H6O', M:'58,1', gr:'funcion', mols:['pal','pona','alil'], def:['pal','pona'], filas:['eb','f','e'],
    guia:'<b>3 de sus isómeros.</b> El mismo C=O al final de la cadena es un aldehído y en medio, una cetona.' },
  { id:'C3H6O2', lab:'C3H6O2', M:'74,1', gr:'funcion', mols:['apr','etme','meet'], def:['apr','etme'], filas:['eb','f','e'],
    guia:'<b>3 de sus isómeros.</b> Un ácido y dos ésteres: el ácido huele a rancio; los ésteres, a fruta.' },
  { id:'C3H9N', lab:'C3H9N', M:'59,1', gr:'posicion', mols:['pa1','pa2','nme','tma'], def:['pa1','pa2'], filas:['eb','e','ta'],
    guia:'<b>4 isómeros.</b> Las cuatro son aminas: cambia dónde está el N y a cuántos carbonos se une.' },
  { id:'C8H10', lab:'C8H10', M:'106,2', gr:'posicion', mols:['oxi','mxi','pxi','etb'], def:['oxi','pxi'], filas:['eb','f','mu'], h:H_ANILLO,
    guia:'<b>4 isómeros con anillo de benceno.</b> Los tres xilenos solo se diferencian en la posición de los metilos.' },
  { id:'C4H8', lab:'C4H8', M:'56,1', gr:'cadena', mols:['b1e','zb2e','eb2e','mpe','cbu','mcp'], def:['b1e','cbu'], filas:['eb','f','e'], h:H_ANILLO,
    guia:'<b>6 isómeros.</b> Cadena abierta con un doble enlace o anillo: aquí están casi todos los tipos de isomería.' },
  { id:'C2H2Cl2', lab:'C2H2Cl2', M:'96,9', gr:'cistrans', mols:['dce11','zdce','edce'], def:['zdce','edce'], filas:['eb','f','mu'],
    guia:'<b>3 isómeros.</b> Dos tienen los mismos enlaces: solo cambia la colocación en el espacio.' },
  { id:'C4H4O4', lab:'C4H4O4', corto:'ác. butenodioico', M:'116,1', gr:'cistrans', mols:['mal','fum'], def:['mal','fum'], filas:['f','s','q'],
    guia:'<b>Ácidos maleico y fumárico.</b> Mismos enlaces y 150 °C de diferencia al fundir.' },
  { id:'CHBrClF', lab:'CHBrClF', M:'147,4', gr:'optica', mols:['bcfS','bcfR'], def:['bcfS','bcfR'], filas:['eb','d','lp'], h:H_CUNAS,
    guia:'<b>La molécula quiral más sencilla.</b> Un carbono con cuatro sustituyentes distintos.' },
  { id:'C3H6O3', lab:'C3H6O3', corto:'ác. láctico', M:'90,1', gr:'optica', mols:['lacS','lacR','hpa3'], def:['lacS','lacR'], filas:['f','d','lp'], h:H_CUNAS,
    guia:'<b>Ácido láctico.</b> Dos imágenes en el espejo. Con el –OH en el C3 ya no hay carbono asimétrico.' },
  { id:'C3H7NO2', lab:'C3H7NO2', corto:'alanina', M:'89,1', gr:'optica', mols:['alaS','alaR'], def:['alaS','alaR'], filas:['de','s','lp'], h:H_CUNAS,
    guia:'<b>Alanina.</b> Las proteínas de los seres vivos solo usan la forma L, que es la (S).' },
  { id:'C10H14O', lab:'C10H14O', corto:'carvona', M:'150,2', gr:'optica', mols:['carR','carS'], def:['carR','carS'], filas:['eb','d','lp','ol'], h:[176, 132, 140, 92],
    guia:'<b>Carvona.</b> La nariz las distingue: una huele a hierbabuena y su imagen en el espejo, a alcaravea.' },
  { id:'C2H6O', lab:'C2H6O', M:'46,1', gr:'funcion', mols:['etol','dme'], def:['etol','dme'], filas:['eb','f','e'],
    guia:'<b>2 isómeros.</b> El ejemplo clásico: un alcohol líquido y un éter que es un gas.' },
  { id:'C5H10O', lab:'C5H10O', M:'86,1', gr:'posicion', mols:['p2ona','p3ona','pnal'], def:['p2ona','p3ona'], filas:['eb','f','e'],
    guia:'<b>3 de sus isómeros.</b> Dos cetonas con el C=O en distinto carbono y un aldehído.' },
  { id:'C6H6O2', lab:'C6H6O2', corto:'difenoles', M:'110,1', gr:'posicion', mols:['odf','mdf','pdf'], def:['odf','pdf'], filas:['f','eb'], h:H_ANILLO,
    guia:'<b>Los tres difenoles.</b> Mismo anillo y dos –OH en posición orto, meta o para.' },
  { id:'C5H10', lab:'C5H10', M:'70,1', gr:'cadena', mols:['cpe','mcb','p1e'], def:['cpe','mcb'], filas:['eb','e'], h:H_ANILLO,
    guia:'<b>3 de sus isómeros.</b> También hay isómeros de cadena en los anillos: de 5 C o de 4 C con un metilo.' },
  { id:'C5H12O', lab:'C5H12O', M:'88,1', gr:'posicion', mols:['pe1ol','pe2ol','pe3ol','epr'], def:['pe2ol','pe3ol'], filas:['eb','e'],
    guia:'<b>4 de sus isómeros.</b> El –OH en el C1, el C2 o el C3, y un éter como isómero de función.' }
];
const GRUPOS = [
  ['Isomería plana o estructural', [['cadena', 'De cadena'], ['posicion', 'De posición'], ['funcion', 'De función']]],
  ['Isomería espacial o estereoisomería', [['cistrans', 'Cis-trans (geométrica)'], ['optica', 'Enantiómeros (óptica)']]]
];

const TIPO = {
  cadena:  { t:'Isómeros de cadena', chip:'Isomería plana o estructural', b:[1,1,1,1], n:['distinta','distinta','distinta','distinta'], r:'estruct' },
  posicion:{ t:'Isómeros de posición', chip:'Isomería plana o estructural', b:[1,1,1,1], n:['distinta','distinta','distinta','distinta'], r:'estruct' },
  funcion: { t:'Isómeros de función', chip:'Isomería plana o estructural', b:[1,1,1,1], n:['distinta','distinta','distinta','distinta'], r:'estruct' },
  estruct: { t:'Isómeros estructurales', chip:'Isomería plana o estructural', b:[1,1,1,1], n:['distinta','distinta','distinta','distinta'], r:'estruct' },
  cistrans:{ t:'Isómeros cis-trans', chip:'Isomería espacial · geométrica', b:[1,0,1,1], n:['distinta','igual','distinta, con sus ángulos','distinta'], r:'cistrans' },
  optica:  { t:'Enantiómeros', chip:'Isomería espacial · óptica', b:[1,0,0,1], n:['imagen en el espejo','igual','igual','solo con cuñas'], r:'optica' },
  misma:   { t:'La misma molécula', chip:'No son isómeros', b:[0,0,0,0], n:['igual','igual','igual','igual'], r:'misma' },
  no:      { t:'No son isómeros', chip:'Distinta fórmula molecular', b:[1,1,1,1], n:['distinta','distinta','distinta','distinta'], r:'no' }
};
// Parejas con texto propio: [tipo, explicación]
const PAR = {
  'zdce|edce':['cistrans','Los mismos enlaces, átomo a átomo. Solo cambia la <b>colocación en el espacio</b>: los dos Cl al mismo lado del doble enlace (cis, Z) o en lados opuestos (trans, E). Como el doble enlace no gira, una no se convierte en la otra.'],
  'zb2e|eb2e':['cistrans','Los mismos enlaces, átomo a átomo. Solo cambia la <b>colocación en el espacio</b>: los dos –CH<sub>3</sub> al mismo lado del doble enlace (cis, Z) o en lados opuestos (trans, E). Como el doble enlace no gira, una no se convierte en la otra.'],
  'mal|fum':['cistrans','Los mismos enlaces, átomo a átomo. En el maleico (cis, Z) los dos –COOH quedan al <b>mismo lado</b> del doble enlace, tan cerca que al calentarlo pierden agua entre los dos; en el fumárico (trans, E) quedan en <b>lados opuestos</b>.'],
  'bcfS|bcfR':['optica','Mismos enlaces, distancias y ángulos. Cada una es la <b>imagen en el espejo</b> de la otra y no se superponen. El carbono lleva <b>cuatro sustituyentes distintos</b>.'],
  'lacS|lacR':['optica','Mismos enlaces, distancias y ángulos. Cada una es la <b>imagen en el espejo</b> de la otra y no se superponen, como las dos manos. El carbono asimétrico, C*, lleva <b>cuatro sustituyentes distintos</b>.'],
  'alaS|alaR':['optica','Mismos enlaces, distancias y ángulos. Cada una es la <b>imagen en el espejo</b> de la otra. El carbono asimétrico, C*, lleva <b>cuatro sustituyentes distintos</b>.'],
  'carR|carS':['optica','Cada una es la <b>imagen en el espejo</b> de la otra. El C* del anillo lleva <b>cuatro sustituyentes distintos</b>. Los receptores del olfato, también quirales, las distinguen.']
};
// Frase añadida en los isómeros de función, según la pareja de grupos
const FNX = {
  'alcohol|eter':'Las moléculas del alcohol se unen entre sí por <b>enlaces de hidrógeno</b>; las del éter no: por eso el éter hierve mucho antes.',
  'acido|ester':'Las moléculas del ácido se unen entre sí por <b>enlaces de hidrógeno</b>; las del éster no: por eso el éster hierve unos 85 °C antes.',
  'aldehido|cetona':'Los dos tienen el grupo carbonilo, C=O: en un extremo de la cadena o en medio.',
  'aldehido|enol':'El oxígeno forma un C=O en uno y un –OH en el otro, que a cambio tiene un C=C.',
  'cetona|enol':'El oxígeno forma un C=O en uno y un –OH en el otro, que a cambio tiene un C=C.'
};
const MISMA = 'Has puesto el mismo compuesto en las dos ventanas. Gira una: por mucho que cambie el dibujo, <b>los enlaces son los mismos</b>. Girar o doblar una molécula no crea un isómero.';
const NOTA_OPTICA = 'Solo cambian el giro de la luz polarizada y el encaje con otras moléculas quirales. Las letras R y S no predicen el sentido del giro.';

/* Modo «¿Son isómeros?»: 12 parejas. rb = giro inicial de B [x, y]; tb = torsión del enlace de B; eb = dibujos de B en espejo */
const RETO = [
  { a:'but', b:'but', tb:2.1, rb:[.5, 2.2], r:'misma', m:'Es <b>butano</b> las dos veces. En B se ha girado el enlace C–C central: es otra postura de la misma molécula, no un isómero. Las fórmulas son idénticas.' },
  { a:'but', b:'mpr', r:'estruct', m:'Misma fórmula, C<sub>4</sub>H<sub>10</sub>, y distinto esqueleto: cadena lineal frente a ramificada. Son <b>isómeros de cadena</b>.' },
  { a:'pal', b:'p1ol', r:'no', m:'Cuenta los hidrógenos: A es C<sub>3</sub>H<sub>6</sub>O (propanal) y B es C<sub>3</sub>H<sub>8</sub>O (propan-1-ol). Con <b>distinta fórmula molecular</b> no pueden ser isómeros.' },
  { a:'zdce', b:'edce', r:'cistrans', m:'Los mismos enlaces, pero los Cl están al mismo lado del doble enlace en A y en lados opuestos en B. Como el C=C no gira, son <b>isómeros cis-trans</b>.' },
  { a:'mbu', b:'mbu', eb:1, sb:['CH3',4,'–','CH2',3,'–','CH',1,'(CH3)',2,'–','CH3',0], rb:[-.3, 3.5], r:'misma', m:'Es <b>2-metilbutano</b> las dos veces: B está dibujado empezando por el otro extremo. Dale la vuelta y coinciden.' },
  { a:'p1ol', b:'mee', r:'estruct', m:'Misma fórmula, C<sub>3</sub>H<sub>8</sub>O, y distinto grupo funcional: un alcohol y un éter. Son <b>isómeros de función</b>.' },
  { a:'lacS', b:'lacR', r:'optica', m:'Mismos enlaces, y cada una es la imagen en el espejo de la otra: no se superponen. Son <b>enantiómeros</b>.' },
  { a:'bcfR', b:'bcfR', rb:[1.9, 2.4], r:'misma', m:'Parece su imagen en el espejo, pero es la <b>misma molécula girada</b>: al superponerlas coinciden los cinco átomos.' },
  { a:'zb2e', b:'eb2e', r:'cistrans', m:'Los dos –CH<sub>3</sub> al mismo lado del doble enlace en A y en lados opuestos en B: <b>isómeros cis-trans</b>.' },
  { a:'oxi', b:'pxi', r:'estruct', m:'Mismo anillo y los mismos dos metilos, en carbonos vecinos o en carbonos opuestos. Son <b>isómeros de posición</b>.' },
  { a:'alaS', b:'alaR', r:'optica', m:'Son L-alanina y D-alanina: imágenes en el espejo que no se superponen. Son <b>enantiómeros</b>.' },
  { a:'b1e', b:'cbu', r:'estruct', m:'Misma fórmula, C<sub>4</sub>H<sub>8</sub>: una cadena abierta con un doble enlace y un anillo. Son <b>isómeros estructurales</b>.' }
];
const RESP = [['misma', 'La misma molécula'], ['estruct', 'Isómeros estructurales'], ['cistrans', 'Isómeros cis-trans'], ['optica', 'Enantiómeros'], ['no', 'No son isómeros']];

/* Momento dipolar en fase gas (D). Fuentes: NSRDS-NBS 10 (Nelson, Lide y Maryott, 1967) y, donde no está, la tabla de
   stenutz.eu; 0 por simetría en las moléculas con centro de simetría o ejes que lo anulan. null: sin dato fiable en tablas. */
const MU = { but:0, mpr:0.13, pen:0, mbu:0.13, dmp:0, p1ol:1.68, p2ol:1.66, mee:1.23, b1ol:1.66, b2ol:1.41, mp1ol:1.64, mp2ol:1.31, dee:1.15,
  pal:2.52, pona:2.88, alil:1.60, apr:1.75, etme:1.72, meet:1.93, pa1:1.17, pa2:1.19, nme:0.84, tma:0.61, oxi:0.62, mxi:0.30, pxi:0, etb:0.59,
  b1e:0.34, zb2e:0.30, eb2e:0, mpe:0.50, cbu:0, mcp:0.14, dce11:1.34, zdce:1.90, edce:0, mal:null, fum:null, bcfS:null, bcfR:null,
  lacS:null, lacR:null, hpa3:null, alaS:null, alaR:null, carR:null, carS:null, etol:1.69, dme:1.30, p2ona:2.70, p3ona:2.70, pnal:2.57,
  odf:null, mdf:null, pdf:null, cpe:0, mcb:null, p1e:0.5, pe1ol:1.70, pe2ol:1.66, pe3ol:1.64, epr:1.16 };
