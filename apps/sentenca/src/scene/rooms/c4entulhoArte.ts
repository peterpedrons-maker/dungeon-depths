// A ARTE DA s8 «ENTULHO» (cenógrafo, DESIGN.md §253): o que é só lugar, fora do puzzle. A sala chama `arteEntulho` antes do `B.flush`.
// O LUGAR: a nave de um templo em obra de escoramento que parou no meio. A metade oeste da abóbada ainda está em cima, rachada, nas escoras do
// cimbre; a leste ela caiu e ficou a rocha da caverna, de onde pinga a água fria (a única luz fria: o cacho grande da racha do teto, no vão aberto).
// Os MONTES são a própria abóbada caída: aduelas e blocos de cantaria misturados com a rocha que veio junto. As CANALETAS do óleo são sulcos com a
// borda de pedra clara e as setas riscadas a cal (o capítulo 1), para se lerem do patamar como linhas nítidas no chão escuro.
// A LEITURA que o puzzle pede (docs/cap4/puzzles.md §8.7): do patamar, MADEIRA e PEDRA bem diferentes. A madeira ganha o tom quente e o TOPO das
// vigas (o corte com os anéis claros, que só madeira tem); a pedra fica a pedra clara e grossa das coisas. A boca (a lâmpada fechada) não parece
// acesa enquanto não está: o vidro dela fica escuro e fosco até o fogo chegar.
// O SEGREDO: o MURAL da estrela que caiu (D3, HISTORIA.md B12), no traço dos murais do Contador (`muralgiz.ts`): a Casa em pé, apagada; os
// Contáveis olhando e apontando para cima; a estrela ainda caindo, o rabo tracejado atrás dela; a cabeça dela é uma LASCA DE CRISTAL de verdade,
// cravada na parede (a única cor do desenho; nunca na Casa, sem raios, sem chama).
// Nada aqui é casa, nada imita uma viga (nenhuma madeira solta, nenhuma pedra clara solta perto da rede), nada fica entre o patamar e a rede; toda
// massa tem colisão (`rects` do jogador, `boxes` do dado).
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { blocoGeo, type C4Mats } from './c4kit';
import { mergeInto, rockSheet } from '../rocha';
import { crackTexture } from '../textures';
import type { LuzFria } from '../luzfria';
import { circle, estrelaCadente, house3d, muralTexture, type CItem, type MItem } from '../muralgiz';
import { chaoCheio, gente, molduraCheia } from '../muralgente';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// o CACHO GRANDE (a única luz fria): na racha do teto de rocha, no vão onde a abóbada caiu, longe das vigas (1,4 m ou mais de toda casa)
export const CACHO_ENTULHO = { x: 5.7, z: -9.7 };
export const TETO_FIXOS: [number, number, number][] = [[CACHO_ENTULHO.x, CACHO_ENTULHO.z, 1.4], [7.6, -10.2, 0.9]];

// ── O SULCO das canaletas (o mesmo desenho do capítulo 1, `grooveTexture`, mais legível de cima): a BORDA de pedra clara dos dois lados, o fundo
// de óleo velho quase preto, e as SETAS a cal, maiores (para onde o óleo desce). 32 × 16 px em 0,32 × 0,3 m, como o de antes ──
let sulco: THREE.CanvasTexture | null = null;
export function sulcoTexture() {
  if (sulco) return sulco;
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 16;
  const g = c.getContext('2d')!;
  g.fillStyle = '#100c0a';
  g.fillRect(0, 0, 32, 16);
  // a borda lavrada (dois pixels claros, o de fora um tico mais escuro: a quina gasta)
  for (const [y, cor] of [[0, '#6e675c'], [1, '#948b7c'], [14, '#948b7c'], [15, '#6e675c']] as const) {
    g.fillStyle = cor;
    g.fillRect(0, y, 32, 1);
  }
  // o óleo velho: o brilho fosco numa faixa
  g.fillStyle = '#1e1814';
  g.fillRect(0, 4, 32, 1);
  g.fillRect(0, 11, 32, 1);
  // a seta a cal (chevron de dois pixels de grosso)
  g.fillStyle = '#c4b490';
  for (let k = 0; k < 5; k++) {
    g.fillRect(9 + k, 3 + k, 3, 1);
    g.fillRect(9 + k, 12 - k, 3, 1);
  }
  g.fillRect(14, 7, 2, 2);
  sulco = new THREE.CanvasTexture(c);
  sulco.magFilter = THREE.NearestFilter;
  sulco.minFilter = THREE.NearestFilter;
  sulco.generateMipmaps = false;
  sulco.wrapS = sulco.wrapT = THREE.RepeatWrapping;
  sulco.colorSpace = THREE.SRGBColorSpace;
  return sulco;
}

// ── O TOPO de uma viga de madeira: o corte com os anéis (claro no meio, os anéis mais escuros, a casca escura na borda) ──
let topoTex: THREE.CanvasTexture | null = null;
function topoMadeira() {
  if (topoTex) return topoTex;
  const N = 10;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const r = Math.hypot(x - 3.6, y - 4.4);
      const borda = Math.min(x, y, N - 1 - x, N - 1 - y) === 0;
      g.fillStyle = borda ? '#3a2818' : Math.floor(r) % 3 === 1 ? '#8a6440' : r < 1 ? '#7a5634' : '#b48c5e';
      g.fillRect(x, y, 1, 1);
    }
  topoTex = new THREE.CanvasTexture(c);
  topoTex.magFilter = THREE.NearestFilter;
  topoTex.minFilter = THREE.NearestFilter;
  topoTex.generateMipmaps = false;
  topoTex.colorSpace = THREE.SRGBColorSpace;
  return topoTex;
}

// ── O MURAL DA ESTRELA (80 × 80 unidades, 40 por metro: 2 × 2 m). A cabeça da estrela fica em ESTRELA (a lasca de cristal entra ali) ──
const MW = 80;
const MH = 80;
const ESTRELA: [number, number] = [30, 25];
export function muralEstrela(): MItem[] {
  const GY = 66;
  const CASA = { x: 43, s: 22, dx: 9, dy: 6 };
  const pt = (x: number, y: number, r = 0.5): CItem => ({ dot: [x, y, r] });
  // a estrela: só o rabo tracejado (o ponto e os riscos em cruz de `estrelaCadente` saem: a cabeça é o cristal), do canto de cima até ela; a
  // direção dele segue para o canto de cima da Casa, onde ela vai bater (ainda não bateu: nenhum clarão)
  const rabo = estrelaCadente(3, 5, ESTRELA[0] - 1.6, ESTRELA[1] - 1.0, 0.8).slice(5);
  return [
    molduraCheia(MW, MH),
    chaoCheio(3, 77, GY - 0.2),
    // a Casa (o dado grande: UM em cima, DOIS na frente, TRÊS no lado), em pé, apagada
    // (§324: as três faces cheias, cada uma com o seu tom, e os furos escuros)
    { v: [
      { f: [[43, GY], [43, 44], [65, 44], [65, GY]], k: 0.4 },
      { f: [[43, 44], [52, 38], [74, 38], [65, 44]], k: 0.6 },
      { f: [[65, 44], [74, 38], [74, 60], [65, GY]], k: 0.2 },
      ...[[48.5, 49.5, 1.7, 1.7], [59.5, 60.5, 1.7, 1.7], [58.5, 41, 2.7, 1.2]].map(([x, y, rx, ry]) => ({ f: circle(x, y, rx, ry, 14), k: 0 })),
    ] },
    ...house3d(CASA.x, GY, CASA.s, CASA.dx, CASA.dy, { front: 2, top: 1, side: 3 }),
    // os Contáveis: de braços para cima, um apontando, uma criança; todos virados para ela
    // (§324: a gente dos filmes, com roupa e corpo inteiro)
    gente(9.5, GY, 17, { le: [-9, -4], ld: [9, 3], be: [-142, -164], bd: [138, 158], inc: -4, cab: -14 }, { det: 23.5, fio: 0.44, rosto: 1, saia: 0.27, listras: 2, cabelo: 'coque', cheio: 0.7 }),
    gente(19.5, GY, 17.6, { le: [-10, -4], ld: [10, 2], be: [-14, 6], bd: [146, 156], inc: -3, cab: -14 }, { det: 23.5, fio: 0.44, rosto: 1, saia: 0.12, listras: 1, cabelo: 'curto', cheio: 0.46 }),
    gente(29.4, GY, 17.2, { le: [-10, -4], ld: [10, 3], be: [-150, -168], bd: [146, 166], inc: -2, cab: -12 }, { det: 23.5, fio: 0.44, rosto: 1, saia: 0.12, listras: 2, cabelo: 'curto', barba: true, cheio: 0.66 }),
    gente(37, GY, 10.6, { le: [-8, -3], ld: [8, 3], be: [-142, -160], bd: [140, 158], inc: 3, cab: 10 }, { det: 23.5, fio: 0.38, rosto: -1, crianca: true, saia: 0.16, listras: 1, cabelo: 'curto', cheio: 0.5 }), // (a criança)
    // as estrelas que ficaram no céu (só pontos)
    pt(10, 14, 0.55),
    pt(21, 7.5, 0.5),
    pt(47, 10, 0.55),
    pt(58, 18, 0.45),
    pt(68, 8, 0.55),
    pt(73, 24, 0.45),
    pt(53, 30, 0.42),
    ...rabo,
  ];
}

export interface ArteEntulho {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  lf: LuzFria;
  vigas: Record<string, { tipo: string; madeira: THREE.Mesh }>;
  monte: THREE.Group; // (o monte do sudeste: escorrega para o vão; o que vai nele vai junto)
  boca: THREE.Group;
  bocaSprites: THREE.Object3D[];
  nichoX: number; // a parede do mural (x)
}

export function arteEntulho(o: ArteEntulho) {
  const { kit, B, M, boxes, rects, H, lf } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  let s = 8807;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const IMPOSTA = 5.0; // (a linha de onde a abóbada nasce: o pé das lajes rachadas)

  // ══ AS VIGAS DE MADEIRA: o tom quente da madeira (bem longe do cinza da pedra, de qualquer distância) e o TOPO com os anéis nas pontas ══
  const madeira = (M.wood as THREE.MeshLambertMaterial).clone();
  madeira.color.setRGB(1.45, 1.12, 0.82);
  const madeiraV = (M.woodV as THREE.MeshLambertMaterial).clone();
  madeiraV.color.setRGB(1.45, 1.12, 0.82);
  const topo = new THREE.MeshLambertMaterial({ map: topoMadeira() });
  for (const v of Object.values(o.vigas)) {
    v.madeira.traverse((m) => {
      const mm = m as THREE.Mesh;
      if (!mm.isMesh) return;
      if (mm.material === M.wood) mm.material = madeira;
      else if (mm.material === M.woodV) mm.material = madeiraV;
    });
    // as pontas (no quadro da madeira: a travessa corre em x, a cunha e a tranca em z; a escora fica de pé, o topo dela sob a cabeça)
    const geo = (v.madeira.geometry as THREE.BufferGeometry);
    geo.computeBoundingBox();
    const bb = geo.boundingBox!;
    const sz = bb.getSize(new THREE.Vector3());
    if (v.tipo === 'escora') continue;
    const emX = v.tipo === 'travessa';
    for (const sg of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(emX ? sz.z : sz.x, sz.y), topo);
      if (emX) {
        p.position.set(sg * (sz.x / 2 + 0.003), 0, 0);
        p.rotation.y = (sg * Math.PI) / 2;
      } else {
        p.position.set(0, 0, sg * (sz.z / 2 + 0.003));
        p.rotation.y = sg > 0 ? 0 : Math.PI;
      }
      p.userData.noCollide = true;
      v.madeira.add(p);
    }
  }

  // ══ A BOCA: o vidro escuro e fosco enquanto ela está apagada (o âmbar aceso só com o fogo dentro) ══
  {
    let vidro: THREE.Mesh | null = null;
    o.boca.traverse((m) => {
      const mm = m as THREE.Mesh;
      if (mm.isMesh && (mm.material as THREE.Material).transparent && mm.renderOrder === 2) vidro = mm;
    });
    if (vidro) {
      const v = vidro as THREE.Mesh;
      const aceso = v.material as THREE.MeshBasicMaterial;
      const apagado = aceso.clone();
      apagado.color.setRGB(0.16, 0.15, 0.14);
      apagado.opacity = 1;
      let era: boolean | null = null;
      kit.fxUpd.push(() => {
        const on = !!o.bocaSprites[0]?.visible;
        if (on === era) return;
        era = on;
        v.material = on ? aceso : apagado;
      });
    }
  }

  // ══ A IMPOSTA (onde a abóbada nasce) nas paredes do oeste e, onde ela caiu, a ROCHA da caverna por cima; o dente da abóbada partida ══
  const imp = (x0: number, z0: number, x1: number, z1: number) => {
    B.stone(x1 - x0, 0.24, z1 - z0, M.dressed, (x0 + x1) / 2, IMPOSTA - 0.12, (z0 + z1) / 2);
    boxes.push({ min: V(x0, IMPOSTA - 0.24, z0), max: V(x1, IMPOSTA, z1) });
  };
  imp(X0, Z0, X0 + 0.3, Z1);
  imp(X0 + 0.3, Z0, 1.2, Z0 + 0.3);
  imp(X0 + 0.3, Z1 - 0.3, -2.2, Z1); // (longe do arco da entrada: o título dos autos fica em cima dele)
  // a ponta quebrada da imposta, onde a abóbada caiu (no norte)
  B.stone(0.5, 0.2, 0.26, M.dressed, 1.45, IMPOSTA - 0.16, Z0 + 0.13);
  boxes.push({ min: V(1.2, IMPOSTA - 0.26, Z0), max: V(1.7, IMPOSTA - 0.06, Z0 + 0.26) });
  // a rocha onde a abóbada caiu: o leste inteiro, o norte e o sul a leste da quebra (um palmo à frente da cantaria)
  const rochas: THREE.BufferGeometry[] = [];
  const prende = (lu: number) => (u: number, t: number) => Math.min(1, u / 0.6, (lu - u) / 0.6, t / 0.6 + 0.1);
  const y0 = 4.6;
  const lv = H - y0;
  const borda = (u: number, sd: number) => y0 + 0.5 + 0.45 * Math.sin(u * 1.1 + sd) + 0.3 * Math.sin(u * 2.9 + sd * 1.7);
  rochas.push(
    rockSheet({ origin: V(X1 - 0.12, y0, Z0), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0, lv, amp: 0.26, freq: 0.7, seed: 8831, pin: prende(Z1 - Z0), skip: (p) => p.y < borda(p.z, 1) }),
    rockSheet({ origin: V(1.0, y0, Z0 + 0.12), u: V(1, 0, 0), v: V(0, 1, 0), lu: X1 - 1.0, lv, amp: 0.26, freq: 0.7, seed: 8832, pin: prende(X1 - 1.0), skip: (p) => p.y < borda(p.x, 2) + 0.3 }),
    rockSheet({ origin: V(X1, y0 + 1.2, Z1 - 0.12), u: V(-1, 0, 0), v: V(0, 1, 0), lu: X1 - 2.2, lv: lv - 1.2, amp: 0.26, freq: 0.7, seed: 8833, pin: prende(X1 - 2.2), skip: (p) => p.y < borda(p.x, 3) + 1.0 }),
  );
  kit.group.add(mergeInto(rochas, M.rock));
  // (a rocha sai até ~0,4 m da cantaria: o dado bate nela)
  boxes.push({ min: V(X1 - 0.45, y0, Z0), max: V(X1, H, Z1) }, { min: V(1.0, y0, Z0), max: V(X1, H, Z0 + 0.45) }, { min: V(2.2, y0 + 1.2, Z1 - 0.45), max: V(X1, H, Z1) });
  // o DENTE da abóbada: na beira das lajes que ficaram (onde o resto caiu), as aduelas quebradas em degrau, saindo um pouco da beira
  const beiras: [number, number, number][] = [
    [-1.6, -15.8, -12.9], // (a laje do norte, a leste: x, z0, z1)
    [1.8, -12.8, -9.8],
    [2.6, -9.4, -6.9],
    [0.8, -6.6, -3.0],
  ];
  for (const [x, z0, z1] of beiras) {
    let z = z0;
    while (z < z1 - 0.2) {
      const d = Math.min(0.32 + rnd() * 0.4, z1 - z);
      const fora = 0.08 + rnd() * 0.22;
      const h = 0.3 + rnd() * 0.25;
      const m = new THREE.Mesh(blocoGeo(fora + 0.2, h, d - 0.03, Math.floor(z * 71)), M.dressed);
      m.position.set(x + fora / 2 - 0.08, 4.4 + 1.2 - h / 2 + rnd() * 0.06, z + d / 2);
      m.rotation.set((rnd() - 0.5) * 0.1, 0, -0.04 - rnd() * 0.1);
      B.add(m);
      boxes.push({ min: V(x - 0.18, 5.6 - h, z), max: V(x + fora + 0.04, 5.66, z + d) });
      z += d + rnd() * 0.12;
    }
  }
  // as RACHAS por baixo das lajes que ficaram (vistas do chão e do patamar, olhando para cima)
  for (let k = 0; k < 14; k++) {
    const x = X0 + 0.6 + rnd() * 7.6;
    const z = Z0 + 0.8 + rnd() * 12.4;
    const d = kit.decal(1.0 + rnd() * 0.8, 0.34, 'c4s8racha', crackTexture, x, IMPOSTA - 0.005, z, Math.PI / 2, 0, rnd() * Math.PI);
    d.userData.merge = true;
  }

  // ══ OS MONTES SÃO A ABÓBADA CAÍDA: aduelas e blocos de cantaria no meio da rocha (fora do ramo da boca, que desce a encosta do sudoeste) ══
  const blocoCaido = (g: THREE.Object3D | null, x: number, y: number, z: number, w: number, h: number, d: number, r: [number, number, number], caixa = true) => {
    const m = new THREE.Mesh(blocoGeo(w, h, d, Math.floor(x * 13 + z * 7)), M.dressed);
    m.position.set(x, y, z);
    m.rotation.set(...r);
    m.castShadow = true;
    if (g) g.add(m);
    else B.add(m);
    if (caixa && !g) {
      const e = Math.max(w, d) * 0.55;
      boxes.push({ min: V(x - e, Math.max(0, y - h / 2 - 0.12), z - e), max: V(x + e, y + h / 2 + 0.12, z + e) }); // (girado, ele sobe e desce um palmo)
      if (y - h / 2 < 1.6) rects.push([x - e, z - e, x + e, z + e]);
    }
  };
  // o do nordeste
  blocoCaido(null, 7.3, 2.85, -15.3, 1.0, 0.5, 0.62, [0.12, 0.35, 0.18]);
  blocoCaido(null, 6.3, 2.5, -15.8, 0.7, 0.42, 0.5, [-0.25, 0.9, 0.1]);
  blocoCaido(null, 4.2, 0.28, -15.9, 0.8, 0.5, 0.5, [0.0, 0.4, 0.22]);
  blocoCaido(null, 7.7, 1.28, -12.4, 0.62, 0.4, 0.55, [0.3, 0.2, -0.25]);
  blocoCaido(null, 3.5, 0.2, -14.9, 0.5, 0.36, 0.42, [0.2, 1.1, 0.0]);
  // o do sudeste (vai junto com o monte quando ele escorrega; abaixo de 2,3 m: a ponta do arco do nicho continua aparecendo por cima)
  blocoCaido(o.monte, 7.5, 2.05, -2.7, 0.9, 0.42, 0.6, [0.1, 0.3, 0.16]);
  blocoCaido(o.monte, 7.4, 1.95, -0.85, 0.7, 0.4, 0.55, [-0.2, -0.5, 0.12]);
  blocoCaido(o.monte, 7.7, 0.55, -3.3, 0.6, 0.5, 0.5, [0.15, 0.7, 0.0]);

  // ══ O CHÃO: o óleo que respingou em volta das cubas, o gasto do pé da escada até a porta e até o braseiro, as sombras de contato ══
  kit.wear([[-3.8, -4.6], [-4.4, -6.6], [-6.6, -8.0]], 1.0);
  kit.wear([[-3.8, -4.6], [-5.4, -4.4]], 0.8);
  kit.contact(-5.6, -4.4, 1.3, 1.3);
  for (const [x, z] of [[-7.5, -8.9], [-7.5, -8.0], [-7.5, -7.1]]) kit.contact(x, z, 0.9, 0.9);

  // ══ A ÁGUA FRIA: o cacho grande na racha do teto do vão (a ÚNICA luz fria), a poça embaixo; um fio pela rocha do leste ══
  lf.cacho(V(CACHO_ENTULHO.x, H + 0.02, CACHO_ENTULHO.z), V(0, -1, 0), 0.75, { quantos: 7, abre: 0.7 });
  lf.cacho(V(CACHO_ENTULHO.x + 1.1, H + 0.02, CACHO_ENTULHO.z - 0.7), V(0, -1, 0), 0.3, { quantos: 4 });
  lf.poca(CACHO_ENTULHO.x + 0.05, 0.004, CACHO_ENTULHO.z - 0.05, 0.36);
  lf.crosta(V(3.2, H + 0.01, -11.6), V(CACHO_ENTULHO.x - 0.6, H + 0.01, CACHO_ENTULHO.z - 0.2), V(0, -1, 0), { tam: 0.08 });
  lf.cacho(V(X1 - 0.15, 6.0, -10.6), V(-1, -0.2, 0), 0.36, { quantos: 4 });
  lf.fio(V(X1 - 0.04, 5.8, -10.65), V(X1 - 0.04, 0.03, -11.0), V(-1, 0, 0), { poca: 0.26 });
  kit.light(CACHO_ENTULHO.x - 0.7, 6.4, CACHO_ENTULHO.z + 0.4, 0x9ad8bc, 46).range = 17;

  // ══ O PÓ que cai das rachas da abóbada (pouco, cinza, devagar: «algo range lá em cima»); um desenho só ══
  {
    const N = 22;
    const fontes: [number, number, number, number][] = [
      [-7.2, -2.0, -9.55, 0], // (as frestas entre as lajes: x0, x1, z)
      [-7.2, 0.5, -6.75, 0],
      [-7.2, -1.8, -2.92, 0],
    ];
    const pos = new Float32Array(N * 3);
    const vel = new Float32Array(N);
    const nasce = (i: number, y?: number) => {
      const f = fontes[i % fontes.length];
      pos[i * 3] = f[0] + rnd() * (f[1] - f[0]);
      pos[i * 3 + 1] = y ?? IMPOSTA - 0.02;
      pos[i * 3 + 2] = f[2] + (rnd() - 0.5) * 0.12;
      vel[i] = 0.35 + rnd() * 0.55;
    };
    for (let i = 0; i < N; i++) nasce(i, rnd() * IMPOSTA);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x5e584e, size: 1, sizeAttenuation: false, fog: true }));
    pts.frustumCulled = false;
    pts.userData.noCollide = true;
    pts.userData.noPlan = true;
    kit.group.add(pts);
    kit.fxUpd.push((dt) => {
      for (let i = 0; i < N; i++) {
        pos[i * 3 + 1] -= vel[i] * dt;
        pos[i * 3] += Math.sin(pos[i * 3 + 1] * 2.3 + i) * 0.04 * dt;
        if (pos[i * 3 + 1] < 0.02) nasce(i);
      }
      (g.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    });
  }

  // ══ O MURAL DA ESTRELA (o segredo): o desenho na parede do fundo do nicho, e a lasca de cristal cravada na cabeça da estrela ══
  const mural = kit.group.getObjectByName('muralEstrela') as THREE.Mesh | undefined;
  if (mural) {
    const geo = mural.geometry as THREE.PlaneGeometry;
    const w = geo.parameters.width;
    const h = geo.parameters.height;
    const tex = muralTexture(muralEstrela(), { w: MW, h: MH, seed: 4401, fundo: 'laje', sulco: true, tone: 0.8, traco: 3, pedra: [62, 57, 51], gasto: 0.1, longe: true });
    mural.material = new THREE.MeshLambertMaterial({ map: tex });
    // (o plano olha para −x; o u da textura corre para +z, da esquerda para a direita de quem olha)
    const zc = mural.position.z - w / 2 + (ESTRELA[0] / MW) * w;
    const yc = mural.position.y + h / 2 - (ESTRELA[1] / MH) * h;
    lf.cacho(V(o.nichoX - 0.01, yc, zc), V(-1, 0, 0), 0.17, { quantos: 5, abre: 1.0 });
  }
}
