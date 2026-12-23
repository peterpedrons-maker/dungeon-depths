import re
f='src/scene/rooms/c5ferrovelho.ts'
s=open(f,encoding='utf8').read()
def troca(a,b,n=1):
    global s
    assert s.count(a)>=1,('nao achou',a[:80])
    s=s.replace(a,b,n)
def bloco(ini,fim,novo):
    global s
    i=s.index(ini); j=s.index(fim,i)
    s=s[:i]+novo+s[j:]
troca("// GRAYBOX: a arte é do `cenografo` (docs/cap5/puzzles.md §5.10 diz o que ela não pode mudar).","// A ARTE: as formas e a matéria estão em ./c5sucata.ts; o que ela não pode mudar, em docs/cap5/puzzles.md §5.10; o porquê, em docs/cap5/arte.md.")
troca("import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';\n","")
troca("import { glyphsOf } from '../../story/lexicon';\nimport { ST } from '../arch';\nimport { buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';","import { glyphsOf } from '../../story/lexicon';\nimport { ST } from '../arch';\nimport { rng } from '../fundo';\nimport { ARCH_TOP, buildDoor, buildEntrance, doorFrame, entryFrame, Kit } from '../kit';")
troca("import { andaLuz5, chao5, comeca5, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';\nimport { alavanca } from './c5kit';\nimport { solido } from './c4kit';","import { andaLuz5, chao5, comeca5, curvas, luz5, pisoCom, rocha5, TEMA5 } from './c5arte';\nimport { alavanca } from './c5kit';\nimport { solido } from './c4kit';\nimport { cabeceira, caco, corpoDaCalha, Corrente, FERRO, FERRUGEM, ferroVelho, MADEIRA, mancha, manchas, Monte, PANO, placaComida, po, POLIDO, PRETO, roda, voltaEntreRodas } from './c5sucata';")

# ── glifos
bloco("// um glifo num quadrado de ferro escuro","export function buildC5FerroVelho",'''// um glifo num quadrado de ferro escuro (as placas das calhas e os três vãos da frase): grosso e com filtro liso, porque se lê de longe (sem isto os pontos somem).
// A ferrugem come só a beirada, fora do desenho
const TEX = new Map<string, THREE.CanvasTexture>();
const tela = (n: number) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return [c, c.getContext('2d')!] as const;
};
const emTextura = (c: HTMLCanvasElement) => {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
function glifo(id: string) {
  let t = TEX.get(id);
  if (!t) {
    const [c, g] = tela(64);
    g.fillStyle = '#17121a';
    g.fillRect(0, 0, 64, 64);
    const r = rng(5500 + id.charCodeAt(0) * 7 + id.charCodeAt(1));
    for (let i = 0; i < 64; i++)
      for (const l of [0, 1, 2, 3]) {
        const d = Math.floor(1 + 2.6 * r() * (0.5 + 0.5 * Math.sin(i * 0.23 + l * 2)));
        g.fillStyle = r() < 0.6 ? '#4a2c26' : '#6b4030';
        const [x, y, w, h] = [[i, 0, 1, d], [i, 64 - d, 1, d], [0, i, d, 1], [64 - d, i, d, 1]][l];
        g.fillRect(x, y, w, h);
      }
    // (o anel do ZERO maior: pequeno, o buraco dele some de longe e ele se lê UM)
    const gordo = id === 'n0' ? 0.5 : 1.5;
    for (const [dx, dy] of [[-gordo, 0], [gordo, 0], [0, -gordo], [0, gordo]]) drawGlyph(g, glyphsOf(id)[0], 32 + dx, 32 + dy, id === 'n0' ? 130 : 60, '#fff4da');
    t = emTextura(c);
    TEX.set(id, t);
  }
  return t;
}
// O ANEL da tecla ZERO: no mesmo quadro da palavra talhada (124 px), mais fino e com o buraco preto. Com o traço das outras, a claridade fechava o buraco no
// celular e ele se lia UM
function anelDaTecla() {
  let t = TEX.get('anel');
  if (!t) {
    const [c, g] = tela(124);
    const roda = (e: number, cor: string) => {
      g.fillStyle = cor;
      g.fillRect(62 - e, 62 - e + 2, 2 * e, 2 * e - 4);
      g.fillRect(62 - e + 2, 62 - e, 2 * e - 4, 2 * e);
    };
    roda(13, '#15110f');
    roda(11, '#f1ebd9');
    roda(7, '#060507');
    t = emTextura(c);
    TEX.set('anel', t);
  }
  return t;
}
const suave = (u: number) => THREE.MathUtils.smoothstep(u, 0, 1);

''')

# ── materiais e paredes
bloco("  const mat = (color: number, emissive","  const B = new Batch();",'''  const FV = ferroVelho(U); // (o ferro, a ferrugem e a madeira: um material só)
  const M = new Monte(1); // (tudo o que é da máquina e da sucata e não se mexe: uma malha só)
  const S = new Monte(2); // (as manchas no chão e na rocha: outra)
  const ESCURO = new THREE.MeshLambertMaterial({ color: 0x1c1822, emissive: 0x050408 });
''')
troca("  const U = luz5({ frio: 1.4 });","  const U = luz5({ frio: 1.05 });")
troca("  const FUNDO = rocha5(U, { claro: 0.6, brilho: 0.6 }); // (atrás da máquina, mais escura: as calhas saltam dela)","  const FUNDO = rocha5(U, { claro: 0.55, brilho: 0.5 }); // (a parede da máquina, mais escura: as calhas saltam dela)")
troca("    solido(B, ROCHA, boxes, rects, X0, 0, Z1, a, H, Z1 + 0.8);","    // (a parede inteira na mesma pedra: com o canto mais claro, a portinhola ficava num quadro)\n    solido(B, FUNDO, boxes, rects, X0, 0, Z1, a, H, Z1 + 0.8);")
troca("    solido(B, ROCHA, boxes, [], a, PH.h, Z1, b, H, Z1 + 0.8);","    solido(B, FUNDO, boxes, [], a, PH.h, Z1, b, H, Z1 + 0.8);")

# ── torre
bloco("  // ══ A TORRE ══","  // ══ AS CALHAS ══",'''  // ══ A TORRE ══ dois montantes de madeira velha calçados e cintados de ferro, a trave, e de cada lado uma corrente sem fim entre duas rodas: é por ela que as
  // calhas sobem e descem. Atrás, os prumos das colunas
  const m0 = TR.meia;
  const RD = { r: 0.425, z: TR.z - 0.105, y0: 0.87, y1: 6.62, x: 4.26 }; // (as rodas: a corrente da frente passa em z - r, a de trás em z + r, onde as travessas moram)
  for (const s of [-1, 1]) {
    M.caixa(0.15, 6.9, 0.5, s * 4.385, 3.55, -0.45, MADEIRA, 1);
    M.caixa(0.17, 0.3, 0.56, s * 4.375, 0.15, -0.45, FERRO, 1);
    for (const y of [1.35, 2.75, 4.2, 5.55, 6.7]) {
      M.caixa(0.17, 0.12, 0.54, s * 4.375, y, -0.45, FERRO, 1.05);
      for (const z of [-0.6, -0.3]) M.caixa(0.022, 0.045, 0.045, s * 4.298, y, z, POLIDO, 0.6);
    }
    for (const y of [RD.y0, RD.y1]) {
      // o mancal de cada roda, avançado do montante, com a escora por baixo
      M.caixa(0.1, 0.14, 0.62, s * 4.4, y, -0.98, FERRO, 1.2);
      M.barra(V(s * 4.41, y - 0.5, -0.68), V(s * 4.41, y - 0.05, -1.2), 0.05, 0.07, FERRO, 1);
      M.geo(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 8).rotateZ(Math.PI / 2).translate(s * 4.34, y, RD.z), POLIDO, 0.7);
    }
  }
  M.caixa(2 * m0 + 0.22, 0.26, 0.46, 0, 7.19, -0.45, MADEIRA, 0.95);
  for (const x of [-4.36, -2.6, 0, 2.6, 4.36]) M.caixa(0.14, 0.29, 0.5, x, 7.19, -0.45, FERRO, 1.05);
  for (const x of [-3.4, 3.4]) M.barra(V(x, 7.3, -0.4), V(x + Math.sign(x) * 0.02, 7.3, 0), 0.1, 0.1, FERRO, 1); // (chumbada na rocha)
  for (let k = 0; k <= 6; k++) {
    // (o prumo: por onde a bola cai)
    M.caixa(0.022, 5.7, 0.022, cx(k), 4.21, -0.3, FERRO, 1.3);
    M.geo(new THREE.ConeGeometry(0.045, 0.16, 6).rotateX(Math.PI).translate(cx(k), 1.29, -0.3), POLIDO, 0.5);
  }
  // (tudo da frente da máquina à parede é uma caixa só: nem o jogador nem o dado entram nela)
  boxes.push({ min: V(-m0 - 0.11, 0, -1.45), max: V(m0 + 0.11, 7.32, 0) });
  // as rodas (duas malhas: as de cima e as de baixo) e as duas correntes
  const rodas = [RD.y0, RD.y1].map((y) => {
    const R = new Monte(7);
    for (const s of [-1, 1]) roda(R, RD.r - 0.045, 0.035, 15, s * RD.x, 0, 0, FERRO, 1.25);
    const m = R.malha(FV);
    m.position.set(0, y, RD.z);
    kit.group.add(m);
    return m;
  });
  const correntes = [-1, 1].map((s) => {
    const { f, L } = voltaEntreRodas(s * RD.x, RD.z, RD.y0, RD.y1, RD.r);
    const c = new Corrente(FV, f, L, true);
    kit.group.add(c.m);
    return c;
  });
  // O MONTE DE SUCATA embaixo dela, num cocho raso: na frente, as chapas em que a bola perdida bate; atrás, os cacos
  {
    const r = rng(5503);
    for (const [x, w, h, ry] of [[-3.36, 1.5, 0.34, 0.08], [-1.75, 1.42, 0.3, -0.05], [-0.2, 1.52, 0.35, 0.04], [1.45, 1.55, 0.31, -0.07], [3.25, 1.6, 0.34, 0.05]]) {
      M.caixa(w, 0.05, 0.56, x, h, -1.84, r() < 0.6 ? FERRUGEM : FERRO, 0.7 + 0.3 * r(), (g) => g.rotateX(0.03 * (r() - 0.5)).rotateY(ry));
      for (const s of [-1, 1]) M.caixa(0.2 + 0.3 * r(), h - 0.05, 0.4, x + s * (w / 2 - 0.3), (h - 0.05) / 2, -1.84, FERRO, 0.55 + 0.3 * r(), (g) => g.rotateY(ry * 2));
    }
    M.caixa(8.5, 0.14, 0.05, 0, 0.07, -2.2, FERRO, 1.1);
    M.caixa(8.5, 0.03, 0.09, 0, 0.145, -2.2, POLIDO, 0.55);
    for (const s of [-1, 1]) M.caixa(0.05, 0.14, 1.8, s * 4.2, 0.07, -1.3, FERRO, 1);
    M.caixa(8.36, 0.03, 1.75, 0, 0.02, -1.3, PRETO, 1.4);
    for (let i = 0; i < 26; i++) {
      const [x, z] = [-3.8 + 7.6 * ((i + r()) / 26), -1.35 + 0.95 * r()];
      M.poe(caco(r, 0.3 + 0.16 * r(), i), (g) => g.rotateZ((r() < 0.5 ? 0 : 0.35) * (r() - 0.5)).rotateY(i * 1.7).translate(x, 0.1 + 0.1 * r(), z));
    }
    mancha(S, 3, 9.6, 1.5, 0, 0.012, -2.2, 'C', 0.9);
    mancha(S, 1, 2.6, 1.1, -2.4, 0.014, -2.75, 'C', 0.9);
    mancha(S, 1, 1.7, 0.9, 2.2, 0.014, -2.7, 'C', 0.8);
  }
  boxes.push({ min: V(-4.2, 0, -2.25), max: V(4.2, 0.36, -1.45) });
  rects.push([-m0 - 0.11, -2.25, m0 + 0.11, 0]);
  const TZ = { x: X1 - 0.11, y: ARCH_TOP + 0.44, passo: 0.55 }; // (as trancas: três ferrolhos que descem no arco da porta)
  for (const b of BOLAS) {
    const [bx, tx] = [cx(b.col), cx(b.taca)];
    // o bocal: o colar que cinge a bola, pendurado da trave por duas tiras; as duas garras que a seguram por baixo se mexem (`garras`)
    M.geo(new THREE.TorusGeometry(b.r + 0.05, 0.022, 5, 14).rotateX(Math.PI / 2).translate(bx, TR.bocal, TR.z), FERRO, 1.5);
    for (const s of [-1, 1]) {
      M.barra(V(bx + s * (b.r + 0.065), TR.bocal, TR.z), V(bx + s * (b.r + 0.065), 7.12, TR.z), 0.045, 0.06, FERRUGEM, 1);
      M.caixa(0.05, 0.05, 0.5, bx + s * (b.r + 0.065), 7.12, TR.z + 0.24, FERRUGEM, 0.9);
    }
    // a taça: um aro do tamanho dela, com uma saia vazada (o que é menor passa direto), no braço que vai à parede
    const [R, h] = [b.r + 0.022, 0.16];
    M.geo(new THREE.TorusGeometry(R, 0.03, 6, 18).rotateX(Math.PI / 2).translate(tx, TR.taca, TR.z), POLIDO, 1.05);
    M.geo(new THREE.TorusGeometry(R, 0.016, 4, 14).rotateX(Math.PI / 2).translate(tx, TR.taca - h, TR.z), FERRUGEM, 1.2);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (k * Math.PI) / 2;
      M.barra(V(tx + Math.cos(a) * R, TR.taca, TR.z + Math.sin(a) * R), V(tx + Math.cos(a) * R, TR.taca - h, TR.z + Math.sin(a) * R), 0.035, 0.035, FERRUGEM, 1.1);
    }
    const zb = TR.z + R;
    M.caixa(0.06, 0.05, -zb, tx, TR.taca, zb / 2, FERRO, 1.4);
    M.barra(V(tx, TR.taca - 0.32, -0.02), V(tx, TR.taca - 0.02, zb + 0.12), 0.045, 0.045, FERRO, 1.2);
    M.caixa(0.16, 0.5, 0.03, tx, TR.taca - 0.12, -0.02, FERRO, 1);
    // o cabo dela até a tranca: sobe atrás da trave, vai para o leste, vira o canto numa roldana e chega em cima do ferrolho
    const k = b.tam;
    const yc = 7.5 + 0.12 * k;
    const [A, C, D, E] = [V(tx, yc, -0.12), V(X1 - 0.95, yc, -0.12), V(TZ.x, 5.6 + 0.1 * k, -1.35), V(TZ.x, 5.6 + 0.1 * k, SALA.mundo.saida.z + (k - 1) * TZ.passo)];
    M.caixa(0.022, yc - TR.taca, 0.022, tx, (yc + TR.taca) / 2, -0.12, FERRO, 1.2);
    for (const [p, q] of [[A, C], [C, D], [D, E]]) M.barra(p, q, 0.022, 0.022, FERRO, 1.2);
    for (const p of [A, C, D, E]) M.geo(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 9).rotateX(Math.PI / 2).translate(p.x, p.y, p.z), FERRO, 1.4);
    M.caixa(0.1, 0.05, 0.05, X1 - 0.05, D.y, D.z, FERRO, 1);
    M.caixa(0.1, 0.05, 0.05, X1 - 0.05, E.y, E.z, FERRO, 1);
  }
  // o batente das trancas, em cima do arco da porta
  M.caixa(0.2, 0.13, 1.6, X1 - 0.1, TZ.y, SALA.mundo.saida.z, FERRO, 1.1);
  M.caixa(0.16, 0.09, 1.5, X1 - 0.08, TZ.y + 0.62, SALA.mundo.saida.z, FERRO, 1);
  for (const s of [-1, 1]) M.caixa(0.05, 0.6, 0.06, X1 - 0.03, TZ.y + 0.31, SALA.mundo.saida.z + s * 0.72, FERRO, 1);
  // a ferrugem que escorreu de cada chumbador, na rocha
  for (const [x, y, w, h] of [[-3.4, 7.2, 0.5, 1.8], [3.4, 7.2, 0.6, 2.4], [-4.36, 6.4, 0.7, 2.6], [4.36, 5.2, 0.6, 2.2], [3, 0.98, 0.3, 0.9], [-2, 0.98, 0.26, 0.9], [-3, 0.98, 0.34, 0.95], [0.9, 6.9, 1.4, 1.5]]) mancha(S, 0, w, h, x, y - h / 2, -0.012, 'S');

''')

# ── calhas
bloco("    const gs: THREE.BufferGeometry[] = [];\n    const cxa","    g.position.z = TR.z;",'''    const vao = SALA.vaos[c.vao];
    // onde a bola toca a calha, na coluna `col`, medido da origem do grupo
    const alturaEm = (x: number) => -TR.desce * Math.min(1, Math.max(0, (x - p0) / (p1 - p0)));
    // o corpo (cada uma com o seu tom de ferrugem e os seus remendos; o que diz o que ela faz é a forma, não a cor)
    const C = new Monte(20 + i);
    const tom = [1, 0.86, 1.1, 0.92, 0.82, 1.06, 0.95][i];
    const K = new Monte(40 + i);
    corpoDaCalha(K, L, c.vao, vao, vao ? tom * 1.15 : tom, 5510 + i);
    cabeceira(K, (-L / 2 + 0.005) * d, vao ? tom * 1.15 : tom);
    C.poe(K, (g) => g.rotateZ(ang).translate((p0 + p1) / 2, -TR.desce / 2, 0));
    // a travessa que mora nas correntes, com as duas mãos que as agarram
    C.caixa(8.4, 0.075, 0.06, 0, -0.13, 0.32, FERRO, 1.15);
    for (const s of [-1, 1]) {
      C.caixa(0.13, 0.17, 0.1, s * 4.2, -0.13, 0.32, FERRO, 1.3);
      C.caixa(0.05, 0.05, 0.13, s * 4.17, -0.08, 0.32, POLIDO, 0.7);
    }
    // os dois estribos que a seguram por baixo: na ponta alta e entre as duas últimas colunas (nunca numa coluna: ali a bola passa)
    for (const x of [p0 + 0.06 * d, xb - 0.5 * d]) {
      const y = alturaEm(x) - (vao ? 0.145 : 0.08);
      C.caixa(0.06, Math.abs(y + 0.13) + 0.08, 0.03, x, (y - 0.13) / 2, 0.355, FERRO, 1.25);
      C.caixa(0.06, 0.03, 0.64, x, y, 0.035, FERRO, 1.25);
      C.caixa(0.06, 0.1, 0.025, x, y + 0.035, -0.292, POLIDO, 0.6);
    }
    // a placa com o nome, na ponta do leste, em dois braços
    const px = m0 - 0.5;
    for (const s of [-1, 1]) C.caixa(0.04, 0.04, 0.4, px + s * 0.22, -0.13, 0.1, FERRO, 1);
    const g = new THREE.Group();
    if (c.n) {
      C.caixa(0.67, 0.67, 0.05, px, -0.1, -0.12, FERRO, 0.9);
      const q = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64).rotateY(Math.PI), new THREE.MeshLambertMaterial({ map: glifo(c.n), emissiveMap: glifo(c.n), color: 0xc8c4c0, emissive: 0xb0aca8 }));
      q.position.set(px, -0.1, -0.15);
      q.userData.semMateria = true;
      g.add(q);
    } else C.geo(placaComida(0.67, 0.67).translate(px, -0.1, -0.145), FERRUGEM, 0.95); // (a ferrugem comeu a placa: buracos e beiradas roídas no lugar do nome)
    const corpo = C.malha(FV);
    g.add(corpo);
''')
troca("  const calhas = CALHAS.map((c) => {","  const calhas = CALHAS.map((c, i) => {")
troca('''    corpo.castShadow = true;
    kit.group.add(g);
    // onde a bola toca a calha, na coluna `col`, medido da origem do grupo
    const alturaEm = (x: number) => -TR.desce * Math.min(1, Math.max(0, (x - p0) / (p1 - p0)));
    return { ...c, g, y: 0, ponta: p1, alturaEm };''','''    kit.group.add(g);
    return { ...c, g, y: 0, ponta: p1, alturaEm, bate: 9, forca: 0 }; // (`bate`: há quanto tempo ela assentou, ou levou a bola; `forca`: de quanto foi o tranco)''')
troca('''    const m = new THREE.Mesh(new THREE.SphereGeometry(b.r, 12, 9), BOLA);
    m.userData.noCollide = true;
    m.castShadow = true;
    kit.group.add(m);
    return { ...b, m, casa: V(cx(b.col), TR.bocal, TR.z) };''','''    // (a esfera e duas costuras do molde: por elas se vê que rola)
    const m = new Monte(60 + b.tam).geo(new THREE.IcosahedronGeometry(b.r, 2), POLIDO, 1.25).geo(new THREE.TorusGeometry(b.r * 0.985, b.r * 0.06, 4, 16), FERRO, 0.9).malha(FV);
    kit.group.add(m);
    // as duas garras do bocal: cada uma abraça a bola por baixo, até um palmo da outra; abrem para os lados
    const garras = [-1, 1].map((s) => {
      const R = b.r + 0.028;
      const G = new Monte(70 + b.tam);
      const n = 4;
      for (let k = 0; k < n; k++) {
        const [a0, a1] = [k, k + 1].map((q) => (-q / n) * 1.12);
        G.barra(V(s * (Math.cos(a0) * R - R), Math.sin(a0) * R, 0), V(s * (Math.cos(a1) * R - R), Math.sin(a1) * R, 0), 0.026, 0.07, POLIDO, 0.7);
      }
      const g = G.malha(FV);
      g.position.set(cx(b.col) + s * R, TR.bocal, TR.z);
      kit.group.add(g);
      return { g, s };
    });
    return { ...b, m, garras, abre: 0, casa: V(cx(b.col), TR.bocal, TR.z) };''')
troca('''    const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.12), ESCURO);
    m.userData.noCollide = true;
    kit.group.add(m);
    return { id: b.id, m, k: 0, z: SALA.mundo.saida.z + (i - 1) * 0.55 };''','''    // o ferrolho (a origem é a ponta de cima) e o cabo dele até a roldana
    const F = new Monte(80 + i);
    F.caixa(0.09, 0.92, 0.12, 0, -0.46, 0, FERRO, 1.5);
    F.caixa(0.11, 0.05, 0.14, 0, -0.03, 0, POLIDO, 0.8);
    F.geo(new THREE.TorusGeometry(0.05, 0.016, 4, 8).rotateY(Math.PI / 2).translate(0, 0.04, 0), POLIDO, 0.7);
    const m = F.malha(FV);
    const cabo = new Monte(84).caixa(0.022, 1, 0.022, 0, 0.5, 0, FERRO, 1.2).malha(FV);
    kit.group.add(m, cabo);
    return { id: b.id, m, cabo, k: 0, z: SALA.mundo.saida.z + (b.tam - 1) * TZ.passo, alto: 5.6 + 0.1 * b.tam };''')

# ── contrapeso
bloco("  const peso = new THREE.Mesh(","  const caixaChapa: Box",'''  // o peso: três lingotes numa haste, com a argola; o trilho dele, com os quatro dentes; no alto, um eixo com dois tambores, o grande (a corrente dele) e o pequeno
  const PS = new Monte(90);
  for (const [k, w] of [0.62, 0.58, 0.62].entries()) PS.bisel(w, 0.215, w * 0.8, 0.035, 0, -0.237 + k * 0.237, 0, FERRO, 1.15 - 0.1 * k, FERRUGEM, 1.25);
  PS.vara(V(0, -0.35, 0), V(0, 0.42, 0), 0.035, 6, POLIDO, 0.7);
  PS.geo(new THREE.TorusGeometry(0.075, 0.022, 5, 10).translate(0, 0.46, 0), POLIDO, 0.8);
  PS.caixa(0.07, 0.07, 0.1, -0.345, 0, 0.28, POLIDO, 0.9); // (a unha que corre no trilho)
  const peso = PS.malha(FV);
  kit.group.add(peso);
  for (let k = 0; k <= SALA.dentes; k++) {
    M.caixa(0.34, 0.05, 0.14, CP.x - 0.5, CP.alto - k * CP.dente, -0.2, POLIDO, 1);
    M.caixa(0.26, 0.06, 0.11, CP.x - 0.5, CP.alto - k * CP.dente - 0.055, -0.19, FERRUGEM, 0.9);
  }
  M.caixa(0.09, 7.3, 0.12, CP.x - 0.5, 3.65, -0.1, FERRO, 1);
  M.caixa(0.3, 0.06, 0.4, CP.x - 0.5, 0.03, -0.25, FERRO, 1);
  boxes.push({ min: V(CP.x - 0.7, 0, -0.85), max: V(CP.x + 0.36, 7.3, 0) });
  rects.push([CP.x - 0.7, -0.85, CP.x + 0.36, 0]);
  const EX = { y: 7.3, z: -0.27, r1: CP.z * -1 - 0.27, r2: 0.09 };
  for (const x of [CP.x + 0.3, PH.x - 0.24]) {
    M.caixa(0.06, 0.16, 0.4, x, EX.y, -0.2, FERRO, 1.1);
    M.barra(V(x, EX.y - 0.42, -0.02), V(x, EX.y - 0.04, -0.34), 0.05, 0.06, FERRO, 1);
  }
  const eixo = (() => {
    const E = new Monte(91);
    E.vara(V(CP.x + 0.32, 0, 0), V(PH.x - 0.26, 0, 0), 0.035, 7, FERRO, 1.3);
    for (const [x, r] of [[CP.x, EX.r1 - 0.03], [PH.x, EX.r2 - 0.02]]) {
      E.geo(new THREE.CylinderGeometry(r, r, 0.14, 12).rotateZ(Math.PI / 2).translate(x, 0, 0), MADEIRA, 1.2);
      for (const s of [-1, 1]) E.geo(new THREE.CylinderGeometry(r + 0.06, r + 0.06, 0.02, 12).rotateZ(Math.PI / 2).translate(x + s * 0.08, 0, 0), FERRO, 1.3);
    }
    const m = E.malha(FV);
    m.position.set(0, EX.y, EX.z);
    kit.group.add(m);
    return m;
  })();
  // (cada corrente sobe reta e some enrolada no tambor dela: a do peso pela frente, a da portinhola por trás)
  const enrola = (x: number, r: number, s: 1 | -1) => (u: number, p: THREE.Vector3, d: THREE.Vector3) => {
    const a = Math.max(0, u - EX.y) / r;
    p.set(x, a ? EX.y + r * Math.sin(a) : u, EX.z + s * r * Math.cos(a));
    d.set(0, Math.cos(a), -s * Math.sin(a));
  };
  const corrente = new Corrente(FV, enrola(CP.x, EX.r1, -1), EX.y + 3.2, false);
  const corrente2 = new Corrente(FV, enrola(PH.x, EX.r2, 1), EX.y + 0.9, false, 0.11, 0.012);
  kit.group.add(corrente.m, corrente2.m);
  // a portinhola: uma chapa como as outras encostadas por ali
  const chapa = (() => {
    const P = new Monte(93);
    const [w, h] = [PH.w + 0.12, PH.h + 0.06];
    P.caixa(w, h, 0.03, 0, 0, 0.012, FERRUGEM, 0.62);
    for (const s of [-1, 1]) P.caixa(w - 0.02, 0.07, 0.022, 0, s * (h / 2 - 0.09), -0.012, FERRO, 0.9);
    P.caixa(0.08, 0.12, 0.09, 0, h / 2 - 0.03, -0.05, FERRO, 1);
    const m = P.malha(FV);
    kit.group.add(m);
    return m;
  })();
  for (const s of [-1, 1]) M.caixa(0.05, 1.86, 0.07, PH.x + s * (PH.w / 2 + 0.09), 0.93, -0.035, FERRO, 0.8);
''')

# ── bancada
bloco("  const tampo = new THREE.Mesh(","  boxes.push({ min: V(-1.18, 0, BC.z1)",'''  // o tampo de ferro, com a beirada da frente lustrada por quem se apoiou nela; embaixo, o corpo de tábuas velhas
  const tampo = new Monte(100).caixa(2 * BC.meia, tampoL, 0.1, 0, 0, -0.05, FERRO, 0.8).malha(FV);
  tampo.userData.noCollide = false;
  mesa.add(tampo);
  kit.surfaces.push(tampo);
  for (let k = 0; k < 4; k++) {
    // (as caixas em que o dado bate: quatro degraus)
    const [za, zb] = [BC.z0 + ((BC.z1 - BC.z0) * k) / 4, BC.z0 + ((BC.z1 - BC.z0) * (k + 1)) / 4];
    const topo = BC.y0 + ((BC.y1 - BC.y0) * k) / 4;
    boxes.push({ min: V(-BC.meia, 0, za), max: V(BC.meia, topo + (BC.y1 - BC.y0) / 8, zb) });
  }
  {
    const r = rng(5507);
    const topo = (z: number) => BC.y0 + ((BC.y1 - BC.y0) * (z - BC.z0)) / (BC.z1 - BC.z0) - 0.115;
    const [zf, zt] = [BC.z0 + 0.1, BC.z1 - 0.08];
    M.caixa(2 * BC.meia - 0.3, 0.5, 1.0, 0, 0.27, (BC.z0 + BC.z1) / 2, PRETO, 1.2); // (o escuro de dentro, que se vê pelas frestas)
    const n = 26;
    const w = (2 * BC.meia - 0.36) / n;
    for (let k = 0; k < n; k++) {
      const x = -BC.meia + 0.18 + w * (k + 0.5);
      const curta = k === 7 ? 0.2 : k === 18 ? 0.09 : 0; // (duas tábuas partidas embaixo)
      M.caixa(w - 0.022, topo(zf) - 0.05 - curta, 0.045, x, (topo(zf) + 0.05 + curta) / 2, zf + 0.012 * r(), MADEIRA, 0.85 + 0.35 * r());
      M.caixa(w - 0.022, topo(zt) - 0.05, 0.045, x, (topo(zt) + 0.05) / 2, zt, MADEIRA, 0.8 + 0.3 * r());
    }
    M.caixa(2 * BC.meia - 0.3, 0.07, 0.03, 0, 0.44, zf - 0.035, FERRO, 1.15);
    for (const s of [-1, 1]) {
      const x = s * (BC.meia - 0.12);
      // os lados: três tábuas deitadas, cortadas no viés do tampo, e os dois pés de ferro
      for (let k = 0; k < 4; k++) {
        const y = 0.17 + 0.25 * k;
        const z0 = Math.max(zf, BC.z0 + ((y + 0.115 + 0.115 - BC.y0) / (BC.y1 - BC.y0)) * (BC.z1 - BC.z0));
        if (zt - z0 > 0.1) M.caixa(0.05, 0.235, zt - z0, x, y, (z0 + zt) / 2, MADEIRA, 0.8 + 0.3 * r());
      }
      M.caixa(0.1, topo(zf), 0.1, x, topo(zf) / 2, zf, FERRO, 1.1);
      M.caixa(0.1, topo(zt), 0.1, x, topo(zt) / 2, zt, FERRO, 1.1);
      for (const z of [zf, zt]) M.caixa(0.2, 0.05, 0.2, x, 0.025, z, FERRO, 1);
    }
    // o eixo da manivela passa por baixo do chão até a máquina: a canaleta coberta
    const xm = -((NT0 - 1) / 2) * BC.passo;
    for (let k = 0; k < 3; k++) M.caixa(0.34, 0.022, 0.42, xm, 0.011, BC.z1 + 0.2 + 0.45 * k, FERRO, 1.05 + 0.12 * k);
    mancha(S, 3, 8.6, 2.1, 0, 0.011, (BC.z0 + BC.z1) / 2, 'C', 1);
    mancha(S, 2, 6.4, 1.1, -0.2, 0.013, BC.z0 - 0.62, 'C', 0.95); // (onde se fica de pé diante dela)
  }
  rects.push([-BC.meia, BC.z0, BC.meia, BC.z1, BC.y1]);
  mesa.updateMatrixWorld(true);
  const NT = BC.teclas.length;
  const E = new Monte(101); // (o que é fixo no tampo)
  E.caixa(2 * BC.meia + 0.04, 0.09, 0.14, 0, -tampoL / 2 - 0.005, -0.045, POLIDO, 0.62);
  for (const s of [-1, 1]) E.caixa(0.06, tampoL, 0.13, s * (BC.meia - 0.01), 0, -0.045, FERRO, 1.3);
  const teclas = BC.teclas.map((id, i) => {
    const x = (i - (NT - 1) / 2) * BC.passo;
    const g = new THREE.Group();
    g.position.set(x, -0.3, 0);
    mesa.add(g);
    if (id === 'manivela') {
      // a manivela: a roda presa no tampo, o braço, e o punho de madeira que a mão gastou
      const m = new Monte(102)
        .geo(new THREE.CylinderGeometry(0.1, 0.13, 0.09, 12).rotateX(Math.PI / 2).translate(0, 0, 0.085), FERRO, 1.4)
        .bisel(0.1, 0.4, 0.05, 0.014, 0, 0.13, 0.13, FERRO, 1.5, POLIDO, 0.8)
        .geo(new THREE.CylinderGeometry(0.055, 0.065, 0.2, 9).rotateX(Math.PI / 2).translate(0, 0.28, 0.26), MADEIRA, 1.9)
        .geo(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 8).rotateX(Math.PI / 2).translate(0, 0.28, 0.372), POLIDO, 0.9)
        .malha(FV);
      E.geo(new THREE.CylinderGeometry(0.3, 0.32, 0.045, 18).rotateX(Math.PI / 2).translate(x, -0.3, 0.02), FERRUGEM, 0.95);
      for (let k = 0; k < 6; k++) E.caixa(0.04, 0.04, 0.03, x + 0.24 * Math.cos(k * 1.047), -0.3 + 0.24 * Math.sin(k * 1.047), 0.05, POLIDO, 0.7);
      g.add(m);
      return { id, g, ins: null };
    }
    // a tecla: um bloco de ferro com as quinas lustradas, no soquete dele; a palavra, num rebaixo escuro
    const m = new Monte(103 + i).bisel(0.74, 0.62, 0.12, 0.035, 0, 0, 0.06, FERRO, 0.62, POLIDO, 0.68).malha(FV);
    for (const s of [-1, 1]) {
      E.caixa(0.045, 0.7, 0.03, x + s * 0.4, -0.3, 0.012, FERRO, 1.25);
      E.caixa(0.76, 0.035, 0.03, x, -0.3 + s * 0.34, 0.012, FERRO, 1.25);
    }
    g.add(m);
    const ins = kit.inscribe({ words: [id], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: id === 'n0' ? 1.5 : 0.52, age: 0, seed: 5520 + i });
    const q = ins.panels[0].mesh;
    if (id === 'n0') ins.panels[0].mat.map = ins.panels[0].mat.emissiveMap = anelDaTecla();
    ins.panels[0].mat.color.setHex(0xb4aea4); // (a cal da tecla, logo embaixo da luz, estourava)
    g.add(q);
    q.position.set(0, 0, 0.126);
    q.rotation.set(0, 0, 0);
    q.userData.noCollide = true;
    ins.center.set(-x, 1.05, -4.5);
    ins.normal.set(0, Math.cos(tau), -Math.sin(tau));
    return { id, g, ins };
  });
  const manivela = teclas.at(-1)!.g;
  // os três vãos da frase, num cocho de ferro quase deitado logo atrás das teclas (em pé, ele tapava o pé da torre para quem está no chão)
  const tabua = new THREE.Group();
  tabua.position.set(0, 0.075, 0.03);
  tabua.rotation.x = 0.27;
  mesa.add(tabua);
  {
    const Q = new Monte(120).caixa(2.36, 0.66, 0.05, 0, 0.33, -0.03, FERRO, 0.75);
    for (const y of [0.012, 0.648]) Q.caixa(2.4, 0.03, 0.075, 0, y, 0, POLIDO, 0.6);
    for (const x of [-1.165, -0.38, 0.38, 1.165]) Q.caixa(0.055, 0.62, 0.065, x, 0.33, 0, FERRO, 1.35);
    for (const s of [-1, 1]) Q.caixa(0.05, 0.5, 0.16, s * 1.0, 0.44, -0.12, FERRO, 1); // (os calços)
    for (const k of [-1, 0, 1]) Q.caixa(0.7, 0.6, 0.012, k * 0.773, 0.33, -0.002, PRETO, 1.6);
    tabua.add(Q.malha(FV));
  }
  mesa.add(E.malha(FV));
  const vaos = [-1, 0, 1].map((k) => {
    const m = new THREE.MeshLambertMaterial({ map: glifo('n0'), emissiveMap: glifo('n0'), color: 0xc8c4c0, emissive: 0xb0aca8 });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), m);
    q.position.set(k * 0.773, 0.33, 0.012);
    q.visible = false;
    q.userData.semMateria = true;
    tabua.add(q);
    return { q, m };
  });
''')
bloco("  boxes.push({ min: V(-1.18, 0, BC.z1)","  mesa.traverse(","")
troca("  const tampoL = Math.hypot(","  const NT0 = BC.teclas.length;\n  const tampoL = Math.hypot(")
open(f,'w',encoding='utf8').write(s)
