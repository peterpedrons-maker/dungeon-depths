// A ARTE DA s10 «OS QUE FICARAM», A CIDADE DOS ECOS (cenógrafo, DESIGN.md §255): o que é só lugar, fora da gema. A sala chama `arteCidade`
// antes do `B.flush` e `aguaCidade` (a água que corre) depois.
// A DIREÇÃO (Pedro, 16/12, ROTEIRO.md «A CIDADE DOS ECOS»): a cidade é feita da PRÓPRIA CASA, nas PAREDES. Os condenados que ficaram talharam
// as casas na rocha do salão em andares de TERRAÇOS (Petra, Capadócia, Mesa Verde): a laje do terraço sobre mísulas, o parapeito baixo, as
// portas e as janelas com ombreira e verga de pedra lavrada, panos no lugar de folha, umas portas de tábua, ESCADAS DE MÃO de um terraço ao outro
// e uma PONTE de tábuas por cima da rua. Poucas casas acesas (a luz é PINTADA: o vão aceso, mais claro embaixo, respirando
// devagar como vela; nenhuma luz nova): a maioria escura por dentro. A escada das fachadas passa na frente de portas talhadas na parede norte e na
// espinha. Embaixo, a praça: a MESA DE LANCE com a borda e o dado de pedra partido no pé dela, o SINO de metal sem badalo, as três CASAS de baixo
// arrumadas por quem mora nelas (a prateleira com as bilhas, a esteira, o pano de sombra numa trave, a cadeira vazia com os sapatos pequenos), o
// muro do lema com a capa e o rodapé, e o BECO com as contagens a giz e as coisas de quem dormiu ali. A rua do canal é um cânion de fachadas; o
// cais é o fim da água. A CABINE do elevador é a gaiola de ferro da Casa (a mesma da viagem 3→4), parada.
// O DESEMPENHO (pedido): tudo o que é pedra vai no lote da sala (um desenho por material); as aberturas acesas são UM desenho, os
// panos (e o barro das bilhas) UM; nada de luz nova; sem sombra nova.
// Nada aqui é casa de pontos, nada fica na frente delas nem da tampa, nada no tampo das mesas (os nomes), nada pisa na água acesa.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { blocoGeo, uvMetros, type C4Mats } from './c4kit';
import { stoneBox } from '../arch';
import { tallyTexture } from '../textures';
import { fxClock } from '../fx';
import { criaLuzFria } from '../luzfria';
import { borrifo, cachoeira, Espelho, Sonda, superficie, vapor } from '../agua';
import type { Emitter } from '../kit';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ══ OS MATERIAIS DA CIDADE (feitos uma vez) ══
let panoT: THREE.CanvasTexture | null = null;
function panoTexture() {
  if (panoT) return panoT;
  // O TECIDO (cenógrafo, 21/12, DESIGN.md §257; o 1º lia como faixas cinza): 64 × 128 px, 1 m × 2 m (64 px por metro, a régua da pedra; um vão
  // inteiro numa largura, o remendo aparece uma vez só). A
  // PREGA não está aqui: vem da malha em zigue-zague (cada prega pega a luz de um lado). Aqui fica o pano: o fio grosso em blocos de 2 a 4 px
  // (nunca o xadrez de 1 px, que de longe vira pontilhado), a barra tecida perto da bainha (duas listras escuras e uma clara), o encardido que sobe
  // da bainha, o remendo com o ponto, o alto mais escuro onde ele dobra na vara e a bainha puída. Claro e sem cor: a cor vem dos vértices
  const W = 64;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  let s = 4441;
  const r = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const col = Array.from({ length: W / 2 }, () => (r() - 0.5) * 14); // (o fio em pé, de 2 em 2 px)
  for (let y = 0; y < H; y += 4) {
    const fila = (r() - 0.5) * 10; // (a trama, de 4 em 4 px)
    for (let x = 0; x < W; x += 2) {
      for (let yy = y; yy < y + 4; yy++) {
        let k = 200 + col[x >> 1] + fila;
        if (yy < 4) k -= 40; // o alto, dobrado na vara
        if (yy >= 96 && yy < 100) k = 118; // a barra tecida
        if (yy >= 103 && yy < 105) k = 228;
        if (yy >= 107 && yy < 109) k = 128;
        if (yy > 104) k *= 1 - (yy - 104) * 0.012; // o encardido da bainha
        k = Math.max(0, Math.min(255, Math.round(k)));
        g.fillStyle = `rgb(${k},${k},${k})`;
        g.fillRect(x, yy, 2, 1);
      }
    }
  }
  // o remendo (mais claro, com o ponto em volta a cada 3 px)
  g.fillStyle = 'rgb(226,226,226)';
  g.fillRect(41, 58, 9, 10);
  g.fillStyle = 'rgb(120,120,120)';
  for (let k = 0; k < 9; k += 3) {
    g.fillRect(41 + k, 57, 1, 1);
    g.fillRect(41 + k, 68, 1, 1);
  }
  for (let k = 0; k < 10; k += 3) {
    g.fillRect(40, 58 + k, 1, 1);
    g.fillRect(50, 58 + k, 1, 1);
  }
  // a bainha puída (transparente, em dentes de 2 px)
  for (let x = 0; x < W; x += 2) {
    const h = Math.round(r() * 3 + (r() < 0.2 ? 3 : 0));
    g.clearRect(x, H - h, 2, h);
  }
  panoT = new THREE.CanvasTexture(c);
  panoT.magFilter = THREE.NearestFilter;
  panoT.minFilter = THREE.NearestFilter;
  panoT.wrapS = THREE.RepeatWrapping;
  panoT.colorSpace = THREE.SRGBColorSpace;
  return panoT;
}
export interface MatsCidade {
  pano: THREE.MeshLambertMaterial;
  luz: THREE.MeshBasicMaterial;
}
let MC: MatsCidade | null = null;
export function matsCidade(): MatsCidade {
  if (MC) return MC;
  // a LUZ PINTADA das casas acesas: cor nos vértices e, no shader, a vela que respira (cada vão no seu tempo, `aFase`)
  const luz = new THREE.MeshBasicMaterial({ vertexColors: true });
  luz.onBeforeCompile = (sh) => {
    sh.uniforms.uT = fxClock;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aFase;\nuniform float uT;')
      .replace('#include <color_vertex>', '#include <color_vertex>\n  vColor.rgb *= 0.88 + 0.08 * sin(uT * 0.7 + aFase) + 0.04 * sin(uT * 2.3 + aFase * 1.7);');
  };
  luz.customProgramCacheKey = () => 'c4cidadeLuz';
  MC = {
    pano: new THREE.MeshLambertMaterial({ map: panoTexture(), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }),
    luz,
  };
  return MC;
}

// ══ UM ACUMULADOR de quadrados (um desenho no fim): posição, normal, uv, cor e a fase da vela ══
export class Acc {
  pos: number[] = [];
  nor: number[] = [];
  uv: number[] = [];
  col: number[] = [];
  fase: number[] = [];
  // a, b, c, d em volta; `n` = para onde a face olha (a ordem se ajusta); `cor` = uma cor ou uma por canto
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, n: THREE.Vector3, cor: number[] | number[][], fase = 0, uvs: number[][] = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    const pts = [a, b, c, d];
    const cs = typeof cor[0] === 'number' ? [cor, cor, cor, cor] : (cor as number[][]);
    let ord = [0, 1, 2, 0, 2, 3];
    const fn = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
    if (fn.dot(n) < 0) ord = [0, 2, 1, 0, 3, 2];
    for (const i of ord) {
      this.pos.push(pts[i].x, pts[i].y, pts[i].z);
      this.nor.push(n.x, n.y, n.z);
      this.uv.push(uvs[i][0], uvs[i][1]);
      this.col.push(...(cs[i] as number[]));
      this.fase.push(fase);
    }
  }
  // um triângulo com a normal da própria face (virada para o lado de `n`): as pregas do pano pegam a luz cada uma de um lado
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, n: THREE.Vector3, cor: number[], ua: number[], ub: number[], uc: number[]) {
    const fn = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    const pts = fn.dot(n) < 0 ? [a, c, b] : [a, b, c];
    const uvs = fn.dot(n) < 0 ? [ua, uc, ub] : [ua, ub, uc];
    if (fn.dot(n) < 0) fn.negate();
    for (let i = 0; i < 3; i++) {
      this.pos.push(pts[i].x, pts[i].y, pts[i].z);
      this.nor.push(fn.x, fn.y, fn.z);
      this.uv.push(uvs[i][0], uvs[i][1]);
      this.col.push(cor[0], cor[1], cor[2]);
      this.fase.push(0);
    }
  }
  // uma geometria inteira (já no lugar) com uma cor, o UV num ponto liso da textura
  geo(g0: THREE.BufferGeometry, cor: number[], uv: [number, number] = [0.15, 0.75]) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    g.computeVertexNormals();
    const p = g.attributes.position as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      this.nor.push(n.getX(i), n.getY(i), n.getZ(i));
      this.uv.push(uv[0], uv[1]);
      this.col.push(cor[0], cor[1], cor[2]);
      this.fase.push(0);
    }
    if (g !== g0) g.dispose();
    g0.dispose();
  }
  mesh(mat: THREE.Material) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aFase', new THREE.Float32BufferAttribute(this.fase, 1));
    const m = new THREE.Mesh(g, mat);
    m.userData.noCollide = true;
    m.userData.noPlan = true;
    return m;
  }
}

// tira de uma caixa os dois triângulos que olham para `-n` (a face encostada na parede)
function semCostas(geo: THREE.BufferGeometry, n: THREE.Vector3) {
  const ix = geo.index;
  const nr = geo.attributes.normal as THREE.BufferAttribute;
  if (!ix) return;
  const keep: number[] = [];
  for (let t = 0; t < ix.count; t += 3) {
    const a = ix.getX(t);
    if (nr.getX(a) * n.x + nr.getY(a) * n.y + nr.getZ(a) * n.z < -0.9) continue;
    keep.push(a, ix.getX(t + 1), ix.getX(t + 2));
  }
  geo.setIndex(keep);
}

// ══ A PAREDE como referência: `w` = a coordenada da FACE; o lado diz para onde ela olha (para dentro da sala); `a` corre ao longo dela ══
export type Lado = 'x+' | 'x-' | 'z+' | 'z-';
interface Parede {
  lado: Lado;
  w: number;
}
const normalDe = (P: Parede) => (P.lado === 'x+' ? V(1, 0, 0) : P.lado === 'x-' ? V(-1, 0, 0) : P.lado === 'z+' ? V(0, 0, 1) : V(0, 0, -1));
// o ponto da parede em (a ao longo, y, d para fora da face)
const pt = (P: Parede, a: number, y: number, d: number) => {
  const n = normalDe(P);
  return P.lado[0] === 'x' ? V(P.w + n.x * d, y, a) : V(a, y, P.w + n.z * d);
};
// a caixa (a0..a1 ao longo, y0..y1, d0..d1 para fora) no mundo
const caixaW = (P: Parede, a0: number, a1: number, y0: number, y1: number, d0: number, d1: number) => {
  const p = pt(P, a0, y0, d0);
  const q = pt(P, a1, y1, d1);
  return { min: p.clone().min(q), max: p.max(q) };
};

// O TIPO (as medidas que a sala passa)
export interface Peca {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y: (x: number) => number;
}
export interface ArteCidade {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  X0: number;
  X1: number;
  Z0: number;
  PR: number[];
  RU: number[];
  CA: number[];
  YC: number;
  HP: number;
  HR: number;
  HC: number;
  janelas: [number, number, number, number, number][];
  pecas: Peca[]; // a escada das fachadas: [balcão, L1, patamar W de cima, L2, patamar E, L3, patamar W de baixo, L4]
  espinha: number; // a face sul da espinha (z)
  balcao: { x0: number; x1: number; z0: number; z1: number; y: number };
  casas: Record<'H1' | 'H2' | 'H3', { rect: number[]; porta: number[]; mesa: number[]; parede: number[]; fundos?: number[] }>;
  assento: Record<string, { x: number; z: number; yaw: number }>;
  alt: number; // a altura das paredes das casas
  pw: number; // a meia espessura delas
  esconderijo: { rect: number[]; tampa: number[] };
  sino: number[];
  mesa: { p: number[]; tamanho: number[]; altura: number };
  lema: { muro: number[][]; altura: number; p37: number[] };
  elevador: number[];
  arcoRio: { z0: number; z1: number; h: number };
  canal: { CW0: number; CW1: number; CN0: number; CN1: number };
  pontes: { ew: { x0: number; x1: number }; ns: { z0: number; z1: number }; rua: { z0: number; z1: number } };
  escCais: { x0: number; x1: number; z0: number; z1: number };
  pocaX1: number;
  porta11: number; // o z da porta da s11 (parede leste)
  contador: number[]; // (x, y, z) do muro claro do Contador
  placa: number[];
  longe: [number, number, number, number][]; // (as casas de pontos, a tampa, as escritas: o cristal fica longe)
  planos: THREE.Mesh[]; // (o atlas da sala: os planos pintados com textura própria entram nele)
}

export function arteCidade(o: ArteCidade) {
  const { kit, B, M, boxes, rects, X0, X1, Z0, PR, RU, CA, YC } = o;
  const MCi = matsCidade();
  const luz = new Acc();
  const pano = new Acc();
  let s = 10777;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  // a pedra lavrada numa caixa da parede; `sol` = colisão (o dado; e o jogador se for baixo)
  const pedra = (P: Parede, a0: number, a1: number, y0: number, y1: number, d0: number, d1: number, mat: THREE.Material = M.dressed, sol = true) => {
    const { min, max } = caixaW(P, Math.min(a0, a1), Math.max(a0, a1), y0, y1, d0, d1);
    const m = stoneBox(max.x - min.x, max.y - min.y, max.z - min.z, mat, (min.x + max.x) / 2, (min.y + max.y) / 2, (min.z + max.z) / 2);
    if (d0 < 0.01) semCostas(m.geometry, normalDe(P));
    B.add(m);
    // (toda pedra segura o dado; o jogador: as do chão, um obstáculo com o alto; as altas, um obstáculo com o pé, para quem anda nas escadas
    // e nos patamares naquela altura, sem barrar quem passa embaixo)
    boxes.push({ min, max });
    if (sol) {
      if (min.y < 1.9 && max.y > 0.05) rects.push([min.x, min.z, max.x, max.z, max.y]);
    } else if (min.y > 0.4) rects.push([min.x, min.z, max.x, max.z, max.y, min.y - 1.25]); // (o motor ignora quem tem os pés abaixo de «pé − 0,5»: barra só quem bateria a cabeça)
  };
  const solid = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, rect: boolean | 'cheio' = true) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect === 'cheio') rects.push([x0, z0, x1, z1]);
    else if (rect && y0 < 1.9) rects.push([x0, z0, x1, z1, y1]);
    else if (y0 > 0.4) rects.push([x0, z0, x1, z1, y1, y0 - 1.25]);
  };
  const quente = (k: number) => [k, k * 0.64, k * 0.32];
  const BARRO = [0.5, 0.33, 0.22]; // (o barro das bilhas: no desenho dos panos)

  // ── UM VÃO (porta ou janela) numa parede: ombreiras e verga de pedra lavrada, a soleira; dentro, o escuro, a luz, o pano ou a folha de tábua ──
  type Tipo = 'escuro' | 'pano' | 'tabua' | 'acesa' | 'acesaPano';
  // (as tintas de quem mora: o ocre, a ferrugem, o anil apagado, o linho cru e o oliva; vivas o bastante para a paleta não as levar ao cinza)
  const CORES_PANO = [
    [0.78, 0.52, 0.24],
    [0.66, 0.3, 0.2],
    [0.38, 0.42, 0.58],
    [0.74, 0.64, 0.46],
    [0.5, 0.54, 0.3],
  ];
  // A VARA de madeira em que o pano pende, logo embaixo da verga, um palmo mais larga que o vão
  const vara = (P: Parede, a: number, yTop: number, w: number) => pedra(P, a - w / 2 - 0.06, a + w / 2 + 0.06, yTop - 0.1, yTop - 0.04, 0.03, 0.09, M.wood, false);
  // O PANO EM PREGAS: a malha em zigue-zague (as pregas, faceadas: cada uma pega a luz de um lado), mais funda embaixo, onde o pano fica solto;
  // a bainha desigual; `junta`: amarrado de lado (embaixo, a largura cai para essa fração, as pregas se apertam)
  const panoPregas = (P: Parede, a0: number, a1: number, yTop: number, yBot: number, cor: number[], o2: { junta?: number; prega?: number } = {}) => {
    const n = normalDe(P);
    const W = a1 - a0;
    const cols = Math.max(4, 2 * Math.round(Math.abs(W) / 0.2));
    const rows = 4;
    const G: { p: THREE.Vector3; u: number; v: number }[][] = [];
    for (let r = 0; r <= rows; r++) {
      const t = r / rows; // 0 = a vara, 1 = a bainha
      const yb = yBot + (r === rows ? (rnd() - 0.5) * 0.06 : 0);
      const y = yTop + (yb - yTop) * t;
      const linha: { p: THREE.Vector3; u: number; v: number }[] = [];
      for (let c = 0; c <= cols; c++) {
        let u = c / cols;
        if (o2.junta !== undefined) u *= 1 - (1 - o2.junta) * Math.pow(t, 1.4);
        const aa = a0 + W * u;
        const amp = (o2.prega ?? 0.03) * (0.55 + 0.9 * t) * (o2.junta !== undefined ? 1 + t : 1);
        const d = 0.045 + (c % 2 ? amp : 0) + 0.006 * Math.sin(c * 1.7 + r * 2.1);
        linha.push({ p: pt(P, aa, y, d), u: Math.abs(aa - a0), v: (y - yBot) / 2 });
      }
      G.push(linha);
    }
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const A = G[r][c];
        const Bq = G[r][c + 1];
        const Cq = G[r + 1][c + 1];
        const D = G[r + 1][c];
        pano.tri(A.p, Bq.p, Cq.p, n, cor, [A.u, A.v], [Bq.u, Bq.v], [Cq.u, Cq.v]);
        pano.tri(A.p, Cq.p, D.p, n, cor, [A.u, A.v], [Cq.u, Cq.v], [D.u, D.v]);
      }
  };
  // (§257) `frente`: a porta que se vê de perto (no chão e nas escadas) fica numa FRENTE DE CANTARIA, o painel da casa em volta dela, com a faixa
  // em cima: de perto, a rocha crua mostra o grão em Bayer da textura em blocos (lia como xadrez em volta da ombreira) e a porta numa parede de
  // rocha lia como buraco. `lim`: até onde o painel vai ao longo da parede (a ponta da parede)
  const vao = (P0: Parede, a: number, y: number, tipo: Tipo, w = 0.9, h = 1.95, fase = rnd() * 6.28, frente = y < 0.5, lim: [number, number] = [-1e9, 1e9]) => {
    const n = normalDe(P0);
    const J = 0.15; // a ombreira
    if (frente) {
      const m = 0.7;
      const a0 = Math.max(lim[0], a - w / 2 - m);
      const a1 = Math.min(lim[1], a + w / 2 + m);
      const topo = y + h + (y < 0.5 ? 0.45 : 0.6);
      pedra(P0, a0, a1, y < 0.5 ? 0 : y - 0.3, topo, 0, 0.04, M.dressed, y < 0.5);
      pedra(P0, Math.max(lim[0], a0 - 0.06), Math.min(lim[1], a1 + 0.06), topo, topo + 0.12, 0, 0.1, M.dressed, false);
    }
    // (com a frente, a porta inteira fica um dedo à frente dela)
    const P: Parede = frente ? { lado: P0.lado, w: P0.w + (P0.lado[1] === '+' ? 0.04 : -0.04) } : P0;
    if (tipo !== 'escuro' || frente) {
      pedra(P, a - w / 2 - J, a - w / 2, y, y + h, 0, 0.1, M.dressed, y < 0.5);
      pedra(P, a + w / 2, a + w / 2 + J, y, y + h, 0, 0.1, M.dressed, y < 0.5);
    }
    pedra(P, a - w / 2 - J - 0.08, a + w / 2 + J + 0.08, y + h, y + h + 0.24, 0, 0.13, M.dressed, false);
    // o fundo: o escuro de dentro (um dedo para dentro do plano da parede: lê como fundo)
    const fundo = (cor: number[] | number[][], f = 0) => luz.quad(pt(P, a - w / 2, y, 0.004), pt(P, a + w / 2, y, 0.004), pt(P, a + w / 2, y + h, 0.004), pt(P, a - w / 2, y + h, 0.004), n, cor, f);
    if (tipo === 'acesa' || tipo === 'acesaPano') {
      // a luz de dentro: mais forte embaixo (o fogo está no chão do cômodo), mais fraca em cima
      const k = 0.75 + rnd() * 0.25;
      const bx = quente(k);
      const cx = quente(k * 0.42);
      fundo([bx, bx, cx, cx], fase);
      if (tipo === 'acesaPano') {
        // o pano puxado para um lado e amarrado (a luz aparece pela fresta): da vara até embaixo, as pregas se juntam para o lado
        const lado = rnd() < 0.5 ? -1 : 1;
        vara(P, a, y + h, w);
        const a0 = a - lado * (w / 2 + 0.03);
        panoPregas(P, a0, a + lado * (w * 0.18), y + h - 0.08, y + 0.08, CORES_PANO[Math.floor(rnd() * CORES_PANO.length)], { junta: 0.42, prega: 0.045 });
        // a amarra (a corda que segura o pano de lado, na altura da mão)
        pedra(P, a0 + lado * 0.02, a0 + lado * 0.3, y + 0.95, y + 1.0, 0.06, 0.1, M.wood, false);
      }
    } else {
      fundo([0.02, 0.018, 0.016]);
      if (tipo === 'pano') {
        vara(P, a, y + h, w);
        panoPregas(P, a - w / 2 - 0.03, a + w / 2 + 0.03, y + h - 0.08, y + 0.06 + rnd() * 0.12, CORES_PANO[Math.floor(rnd() * CORES_PANO.length)]);
      } else if (tipo === 'tabua') {
        pedra(P, a - w / 2, a + w / 2, y, y + h, 0.02, 0.07, M.wood, y < 0.5);
        pedra(P, a - w / 2 + 0.04, a + w / 2 - 0.04, y + h * 0.62, y + h * 0.62 + 0.07, 0.07, 0.09, M.iron, false);
      }
    }
  };

  // ── UM TERRAÇO ao longo de uma parede: a laje sobre mísulas, o parapeito baixo (com folga onde chega uma escada de mão), as portas escuras no
  // fundo dele entre as que a sala já tem acesas (`acesas`: o `a` de cada uma) ──
  const terraco = (P: Parede, a0: number, a1: number, y: number, acesas: number[], o2: { prof?: number; escadas?: number[]; passo?: number; semPortas?: boolean } = {}) => {
    const prof = o2.prof ?? 0.85;
    // a laje: inteira; com o ALÇAPÃO de cada escada de mão que chega de baixo (`escadas`), a parte da frente em pedaços
    const furos = (o2.escadas ?? []).filter((e) => e > a0 && e < a1);
    if (!furos.length) pedra(P, a0, a1, y - 0.24, y, 0, prof);
    else {
      pedra(P, a0, a1, y - 0.24, y, 0, 0.3);
      let a = a0;
      for (const e of [...(o2.escadas ?? []).filter((e) => e > a0 && e < a1)].sort((p, q) => p - q)) {
        if (e - 0.34 - a > 0.05) pedra(P, a, e - 0.34, y - 0.24, y, 0.3, prof);
        a = e + 0.34;
      }
      if (a1 - a > 0.05) pedra(P, a, a1, y - 0.24, y, 0.3, prof);
    }
    // as mísulas
    const queda = y < 4.5 ? 0.46 : 0.72; // (nos andares baixos da rua, a mísula curta passa por cima das portas do chão)
    for (let a = a0 + 0.5; a < a1 - 0.3; a += 3.8 + rnd() * 0.6) if (!(o2.escadas ?? []).some((e) => Math.abs(e - a) < 0.5)) pedra(P, a - 0.12, a + 0.12, y - queda, y - 0.24, 0, prof * 0.65, M.dressed, false);
    // o parapeito (0,55 m), com as folgas das escadas
    const folgas = (o2.escadas ?? []).map((e) => [e - 0.45, e + 0.45]);
    let a = a0;
    for (const [f0, f1] of [...folgas, [a1, a1]].sort((p, q) => p[0] - q[0])) {
      if (f0 - a > 0.2) pedra(P, a, f0, y, y + 0.55, prof - 0.14, prof, M.dressed, false);
      a = Math.max(a, f1);
    }
    // as portas do fundo: escuras na maioria, umas com pano, umas de tábua; longe das acesas e das pontas
    if (o2.semPortas) return;
    const passo = o2.passo ?? 4.0;
    for (let p = a0 + 1.1; p < a1 - 0.9; p += passo + (rnd() - 0.5) * 0.6) {
      if (acesas.some((x) => Math.abs(x - p) < 1.5)) continue;
      const r = rnd();
      vao(P, p, y, r < 0.45 ? 'escuro' : r < 0.8 ? 'pano' : 'tabua', 0.85, 1.85);
    }
  };
  // ── A ESCADA DE MÃO (madeira): de um terraço ao de cima, encostada na parede, um palmo à frente do parapeito ──
  const escadaMao = (P: Parede, a: number, y0: number, y1: number, d = 0.58) => {
    const n = normalDe(P);
    const alto = y1 - y0 + 0.9;
    const inc = 0.1 / alto; // (o pé um palmo mais longe da parede que o alto)
    for (const s2 of [-0.22, 0.22]) {
      const p0 = pt(P, a + s2, y0, d);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, alto, 0.07), M.wood);
      m.position.set(p0.x, y0 + alto / 2, p0.z);
      if (P.lado[0] === 'x') m.rotation.z = n.x * inc;
      else m.rotation.x = -n.z * inc;
      B.add(m);
    }
    for (let y = y0 + 0.3; y < y1 + 0.6; y += 0.5) {
      const t = (y - y0) / alto;
      const p0 = pt(P, a, y, d + 0.05 - t * 0.1);
      const m = new THREE.Mesh(new THREE.BoxGeometry(P.lado[0] === 'x' ? 0.05 : 0.48, 0.05, P.lado[0] === 'x' ? 0.48 : 0.05), M.wood);
      m.position.copy(p0);
      B.add(m);
    }
  };

  // ══ 1 · AS FACHADAS DA PRAÇA: três andares de terraços nas paredes oeste, leste e sul (as casas acesas são as `janelas` da sala, agora PORTAS
  // acesas no fundo dos terraços: o eco de longe fica de pé na frente delas) ══
  const PW_ = { lado: 'x+', w: X0 } as Parede;
  const PE_ = { lado: 'x-', w: X1 } as Parede;
  const PS_ = { lado: 'z-', w: PR[3] } as Parede;
  const acesas = new Map<string, number[]>(); // (a parede e o andar → os `a` das acesas)
  const chave = (x: number, y: number, z: number, nx: number, nz: number) => `${nx},${nz},${Math.abs(nx) > 0.5 ? x.toFixed(1) : z.toFixed(1)},${y}`;
  for (const [x, y, z, nx, nz] of o.janelas) {
    const k = chave(x, y, z, nx, nz);
    const arr = acesas.get(k) ?? [];
    arr.push(Math.abs(nx) > 0.5 ? z : x);
    acesas.set(k, arr);
  }
  const ac = (P: Parede, y: number) => acesas.get(`${normalDe(P).x},${normalDe(P).z},${P.w.toFixed(1)},${y}`) ?? [];
  // (os andares: o chão de cada terraço fica na altura em que o eco de longe pisa, a da janela menos 0,6)
  const AND = [6.5, 10.5, 15.0];
  // a parede oeste: o 1º andar em dois trechos (o arco do rio no meio), o 2º inteiro; o 3º em sacadas
  const SUL = PR[3] - 0.9;
  terraco(PW_, -69.8, -65.9, AND[0] - 0.6, ac(PW_, AND[0]));
  terraco(PW_, -60.3, SUL, AND[0] - 0.6, ac(PW_, AND[0]));
  terraco(PW_, -69.8, SUL, AND[1] - 0.6, ac(PW_, AND[1]), { escadas: [-49.6] });
  escadaMao(PW_, -49.6, AND[0] - 0.6, AND[1] - 0.6);
  escadaMao(PW_, -51.8, AND[1] - 0.6, AND[2] - 0.6);
  // a parede leste
  terraco(PE_, -69.4, SUL, AND[0] - 0.6, ac(PE_, AND[0]));
  terraco(PE_, -71.0, SUL, AND[1] - 0.6, ac(PE_, AND[1]), { escadas: [-57.0] });
  escadaMao(PE_, -57.0, AND[0] - 0.6, AND[1] - 0.6);
  escadaMao(PE_, -52.85, AND[1] - 0.6, AND[2] - 0.6);
  // a parede sul: os dois lados da boca da rua; no 3º andar, a galeria que passa por cima da rua (a ponte de pedra)
  terraco(PS_, X0, RU[0] - 0.2, AND[0] - 0.6, ac(PS_, AND[0]));
  terraco(PS_, X0, RU[0] - 0.2, AND[1] - 0.6, ac(PS_, AND[1]), { escadas: [-6.0] });
  terraco(PS_, RU[2] + 0.2, X1, AND[0] - 0.6, ac(PS_, AND[0]), { semPortas: true });
  terraco(PS_, RU[2] + 0.2, X1, AND[1] - 0.6, ac(PS_, AND[1]), { semPortas: true });
  terraco(PS_, X0, X1, AND[2] - 0.6, ac(PS_, AND[2]), { prof: 1.1, passo: 3.6 });
  escadaMao(PS_, -6.0, AND[0] - 0.6, AND[1] - 0.6);
  // as sacadas do 3º andar (oeste e leste): uma laje com parapeito na frente de cada acesa
  for (const P of [PW_, PE_]) for (const a of ac(P, AND[2])) terraco(P, a - 0.95, a + 0.95, AND[2] - 0.6, [a], { semPortas: true, escadas: [-51.8, -52.85] });
  // a verga da boca da rua (a rua sai da praça por um vão de 10 × 12 m: a cinta de pedra em cima dele)
  pedra(PS_, RU[0] - 0.3, RU[2] + 0.3, o.HR - 0.1, o.HR + 0.55, 0, 0.3, M.dressed, false);
  // (as ombreiras da boca, só na parede: a faixa de 1,2 m entre a parede oeste da rua e o canal fica livre)
  for (const [a0, a1] of [[RU[0] - 0.32, RU[0]], [RU[2], RU[2] + 0.32]]) pedra(PS_, a0, a1, 0, o.HR - 0.1, 0, 0.16, M.dressed, true);
  // as acesas (as portas do fundo dos terraços e das sacadas) e o eco que fica nelas
  for (const [x, y, z, nx, nz] of o.janelas) {
    const P: Parede = Math.abs(nx) > 0.5 ? { lado: nx > 0 ? 'x+' : 'x-', w: x - nx * 0.02 } : { lado: nz > 0 ? 'z+' : 'z-', w: z - nz * 0.02 };
    vao(P, Math.abs(nx) > 0.5 ? z : x, y - 0.6, rnd() < 0.35 ? 'acesaPano' : 'acesa', 0.9, 1.95);
  }
  // umas portas no chão da praça (fechadas: pano ou tábua), longe da porta da s11, da placa, do Contador e da tocha
  vao(PE_, -45.6, 0, 'pano', 0.95, 2.1, undefined, true, [-1e9, PR[3] - 0.05]);
  vao(PS_, 8.55, 0, 'tabua', 0.9, 2.05, undefined, true, [RU[2] + 0.34, X1 - 0.05]);

  // ══ 2 · A ESCADA DAS FACHADAS: portas talhadas na parede norte (ao longo de L1 e L3, que passam na frente delas) e na face sul da espinha (ao
  // longo de L2 e L4, o que se vê da praça); a cornija da espinha; a passagem do patamar leste com ombreira e verga; a capa do balcão ══
  {
    const PN = { lado: 'z+', w: Z0 } as Parede;
    const PX = { lado: 'z+', w: o.espinha } as Parede;
    const [, L1, , L2, , L3, , L4] = o.pecas;
    const naEscada = (P: Parede, L: Peca, xs: [number, Tipo][]) => {
      for (const [x, t] of xs) {
        // (a soleira no degrau mais alto que a moldura cobre: a verga nunca fica na altura da cabeça de quem desce)
        const y = Math.max(L.y(x - 0.66), L.y(x + 0.66)) + 0.01;
        vao(P, x, y, t, 0.85, 1.9, undefined, P.w === Z0);
      }
    };
    naEscada(PN, L1, [[-6.4, 'acesaPano'], [-3.2, 'pano']]);
    naEscada(PN, L3, [[-6.2, 'tabua'], [-2.6, 'acesa'], [0.9, 'escuro']]);
    naEscada(PX, L2, [[-5.4, 'pano'], [-1.4, 'escuro']]);
    naEscada(PX, L4, [[-6.7, 'pano']]);
    // (§257) A LAJE DOS LANCES NO AR: embaixo de L1 e de L2, uma laje de pedra inclinada (a rampa que segura os degraus), de parede a parede da
    // faixa; o serrote dos degraus soltos, visto da praça e de L3, lia como lance quebrado. Só o dado bate nela (o caminho não muda: ela fica
    // inteira embaixo dos degraus, longe da cabeça de quem anda embaixo)
    for (const L of [L1, L2]) {
      const xa = L.x0 + 0.25;
      const xb = L.x1 - 0.25;
      const ya = L.y(xa);
      const yb = L.y(xb);
      const f = (x: number) => ya + ((x - xa) * (yb - ya)) / (xb - xa);
      const g = new THREE.BoxGeometry(1, 1, 1);
      const p = g.attributes.position as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k++) {
        const X = L.x0 + (p.getX(k) + 0.5) * (L.x1 - L.x0);
        const Y = f(X) - 1.0 + (p.getY(k) + 0.5) * 0.66;
        const Z = L.z0 + 0.02 + (p.getZ(k) + 0.5) * (L.z1 - L.z0 - 0.04);
        p.setXYZ(k, X, Y, Z);
      }
      const g2 = g.toNonIndexed();
      g.dispose();
      g2.computeVertexNormals();
      B.add(new THREE.Mesh(uvMetros(g2, 10901), M.dressed));
      for (let x = L.x0; x < L.x1 - 1e-6; x += 0.5) {
        const lo = Math.min(f(x), f(x + 0.5)) - 1.0;
        boxes.push({ min: V(x, lo, L.z0), max: V(x + 0.5, Math.max(L.y(x + 0.25), lo + 0.3), L.z1) });
      }
    }
    // os patamares do oeste: uma porta na parede oeste em cada um
    vao(PW_, -74.0, o.pecas[2].y(-9), 'escuro', 0.85, 1.9, undefined, true, [Z0 + 0.05, -70.2]);
    vao(PW_, -73.6, o.pecas[6].y(-9), 'acesaPano', 0.85, 1.9, undefined, true, [Z0 + 0.05, -70.2]);
    // a cornija da espinha, abaixo de L2 e acima de L4 (corre a espinha inteira), e a de cima, abaixo do balcão
    pedra(PX, -8.5, 3.5, 6.3, 6.55, 0, 0.3, M.dressed, true);
    pedra(PX, -8.5, 3.5, 6.12, 6.3, 0, 0.16, M.dressed, false);
    // a passagem do patamar leste (de uma faixa à outra, a +9,5): a ombreira do oeste e a verga
    const E2 = o.pecas[4].y(3);
    pedra(PX, 2.3, 2.5, E2, E2 + 2.6, 0, 0.12, M.dressed, false);
    pedra(PX, 2.2, 3.5, E2 + 2.6, E2 + 2.88, 0, 0.16, M.dressed, false);
    // a CAPA do balcão: o parapeito do balcão é o alto da espinha (e o peitoril do leste); a capa sai para os dois lados
    const b = o.balcao;
    solid(b.x0, b.y + 0.72, o.espinha - 0.36, b.x1, b.y + 0.82, o.espinha + 0.08, M.dressed, false);
    // as mísulas embaixo da beira do balcão (vistas da praça): o balcão é uma laje que sai da parede
    for (const x of [b.x0 + 0.4, (b.x0 + b.x1) / 2, b.x1 - 0.4]) pedra(PX, x - 0.14, x + 0.14, b.y - 1.6, b.y + 0.2, 0, 0.34, M.dressed, false);
    pedra(PX, b.x0 - 0.2, b.x1 + 0.2, b.y + 0.2, b.y + 0.42, 0, 0.36, M.dressed, false);
  }

  // ══ 3 · A RUA DO CANAL: o cânion de fachadas (as portas no chão, fechadas; os terraços; a ponte de tábuas por cima da rua) ══
  {
    const RW = { lado: 'x+', w: RU[0] } as Parede;
    const RE = { lado: 'x-', w: RU[2] } as Parede;
    const ANDR = [3.5, 7.0, 10.0];
    // o chão: as portas fechadas e duas acesas (o pano aberto, a poça de luz na rua)
    for (const [z, t] of [[-38.6, 'tabua'], [-29.4, 'acesaPano'], [-23.4, 'pano'], [-15.6, 'tabua']] as const) vao(RW, z, 0, t, 0.85, 2.1);
    for (const [z, t] of [[-42.0, 'pano'], [-36.6, 'tabua'], [-23.2, 'acesaPano'], [-19.0, 'pano']] as const) vao(RE, z, 0, t, 0.9, 2.1);
    // os terraços (o 1º com folga em cima da volta do altar e da tocha; o 3º, sacadas)
    terraco(RW, -43.8, -34.5, ANDR[0] - 0.6, ac(RW, ANDR[0]), { prof: 0.75 });
    terraco(RW, -31.5, -10.4, ANDR[0] - 0.6, ac(RW, ANDR[0]), { prof: 0.75, escadas: [-12.6] });
    terraco(RW, -43.8, -10.4, ANDR[1] - 0.6, ac(RW, ANDR[1]), { prof: 0.75, escadas: [-12.6] });
    terraco(RE, -43.8, -31.3, ANDR[0] - 0.6, ac(RE, ANDR[0]), { prof: 0.8 });
    terraco(RE, -28.7, -17.0, ANDR[0] - 0.6, ac(RE, ANDR[0]), { prof: 0.8 });
    terraco(RE, -43.8, -10.4, ANDR[1] - 0.6, ac(RE, ANDR[1]), { prof: 0.8, escadas: [-41.4] });
    escadaMao(RW, -12.6, ANDR[0] - 0.6, ANDR[1] - 0.6, 0.5);
    escadaMao(RW, -39.3, ANDR[1] - 0.6, ANDR[2] - 0.6, 0.5);
    escadaMao(RE, -41.4, ANDR[0] - 0.6, ANDR[1] - 0.6, 0.52);
    for (const P of [RW, RE]) for (const a of ac(P, ANDR[2])) terraco(P, a - 0.95, a + 0.95, ANDR[2] - 0.6, [a], { semPortas: true, prof: 0.75, escadas: [-39.3] });
    // a PONTE de tábuas por cima da rua, de um terraço ao outro (no 2º andar), com as cordas de corrimão
    const yP = ANDR[1] - 0.6;
    const zP = -24.6;
    for (let x = RU[0] + 0.7; x < RU[2] - 0.75; x += 0.5) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 1.0), M.wood);
      m.position.set(x + 0.23, yP - 0.03 - Math.sin(((x - RU[0]) / (RU[2] - RU[0])) * Math.PI) * 0.18, zP + (rnd() - 0.5) * 0.04);
      m.rotation.y = (rnd() - 0.5) * 0.05;
      B.add(m);
    }
    for (const dz of [-0.48, 0.48]) {
      for (let k = 0; k < 5; k++) {
        const xa = RU[0] + 0.75 + ((RU[2] - RU[0] - 1.5) * k) / 5;
        const xb = RU[0] + 0.75 + ((RU[2] - RU[0] - 1.5) * (k + 1)) / 5;
        const ya = yP + 0.85 - Math.sin(((xa - RU[0]) / (RU[2] - RU[0])) * Math.PI) * 0.28;
        const yb = yP + 0.85 - Math.sin(((xb - RU[0]) / (RU[2] - RU[0])) * Math.PI) * 0.28;
        const m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(xb - xa, yb - ya), 0.035, 0.035), M.wood);
        m.position.set((xa + xb) / 2, (ya + yb) / 2, zP + dz);
        m.rotation.z = Math.atan2(yb - ya, xb - xa);
        B.add(m);
      }
      for (const x of [RU[0] + 0.75, (RU[0] + RU[2]) / 2, RU[2] - 0.75]) B.stone(0.05, 0.9, 0.05, M.woodV, x, yP + 0.42 - (x === (RU[0] + RU[2]) / 2 ? 0.18 : 0), zP + dz);
    }
    boxes.push({ min: V(RU[0], yP - 0.3, zP - 0.5), max: V(RU[2], yP, zP + 0.5) });
  }

  // ══ 4 · O CAIS: o terraço sobre a água, os frades de pedra na beira do caminho, as argolas de amarrar ══
  {
    const CW = { lado: 'x+', w: CA[0] } as Parede;
    terraco(CW, -9.8, -0.4, YC + 2.6, ac(CW, YC + 3.2), { prof: 0.7, semPortas: true });
    for (const z of [-7.6, -3.4]) {
      const m = new THREE.Mesh(blocoGeo(0.3, 0.55, 0.3, 10811 + Math.round(-z)), M.dressed);
      m.position.set(o.pocaX1 + 0.32, YC + 0.275, z);
      B.add(m);
      boxes.push({ min: V(o.pocaX1 + 0.17, YC, z - 0.15), max: V(o.pocaX1 + 0.47, YC + 0.55, z + 0.15) });
      rects.push([o.pocaX1 + 0.17, z - 0.15, o.pocaX1 + 0.47, z + 0.15]);
      kit.contact(o.pocaX1 + 0.32, z, 0.7, 0.7, YC);
      // a argola de ferro na beira, um palmo abaixo do caminho (para a corda de um barco que não está mais)
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 4, 10), M.iron);
      t.position.set(o.pocaX1 - 0.1, YC + 0.32, z + 0.9);
      t.rotation.y = Math.PI / 2;
      B.add(t);
    }
  }

  // ══ 5 · AS TRÊS CASAS DE BAIXO: a capa nas paredes (pedra do templo reaproveitada), a ombreira e a verga da porta, e as coisas de quem mora ══
  {
    const A = o.alt;
    const capa = (x0: number, z0: number, x1: number, z1: number, h = 0.12) => solid(x0 - 0.04, A, z0 - 0.04, x1 + 0.04, A + h, z1 + 0.04, M.dressed, false);
    for (const k of ['H1', 'H2', 'H3'] as const) {
      const h = o.casas[k];
      const [x0, z0, x1, z1] = h.rect;
      const pw = o.pw;
      if (k === 'H3') {
        capa(x0 - pw, z0, x1, z0 + 2 * pw);
        capa(x0 - pw, z1 - 2 * pw, x1, z1);
        capa(x0 - pw, z0, x0 + pw, z1, 0.14);
      } else {
        capa(x0, z0, x1 + pw, z0 + 2 * pw);
        capa(x0, z1 - 2 * pw, x1 + pw, z1);
        capa(x1 - pw, z0, x1 + pw, z1, 0.14);
      }
      // a porta: ombreiras e verga por fora (a parede da porta olha para a praça)
      const out = k === 'H3' ? -1 : 1;
      const xf = k === 'H3' ? x0 - pw : x1 + pw;
      const P: Parede = { lado: out > 0 ? 'x+' : 'x-', w: xf };
      const zp = h.porta[1];
      pedra(P, zp - 0.75, zp - 0.6, 0, 2.3, 0, 0.08);
      pedra(P, zp + 0.6, zp + 0.75, 0, 2.3, 0, 0.08);
      pedra(P, zp - 0.82, zp + 0.82, 2.3, 2.55, 0, 0.1, M.dressed, false);
      // a soleira gasta
      const m = new THREE.Mesh(blocoGeo(0.5, 0.04, 1.2, 10831), M.dressed);
      m.position.set(xf - out * 0.1, 0.0, zp);
      B.add(m);
    }
    // as coisas de cada casa (nunca no tampo da mesa, nunca na frente da parede da família)
    const bilha = (x: number, y: number, z: number, h = 0.42) => {
      const pf = [V(0.001, 0, 0), V(h * 0.26, 0, 0), V(h * 0.36, h * 0.35, 0), V(h * 0.2, h * 0.8, 0), V(h * 0.15, h, 0), V(0.001, h, 0)];
      const g = new THREE.LatheGeometry(pf.map((p) => new THREE.Vector2(p.x, p.y)), 6);
      g.translate(x, y, z);
      return g;
    };
    const barro: THREE.BufferGeometry[] = [];
    const prateleira = (P: Parede, a: number, y: number, larg: number) => {
      pedra(P, a - larg / 2, a + larg / 2, y - 0.07, y, 0, 0.3, M.dressed, true);
      for (const s2 of [-1, 1]) pedra(P, a + s2 * (larg / 2 - 0.15) - 0.06, a + s2 * (larg / 2 - 0.15) + 0.06, y - 0.32, y - 0.07, 0, 0.2, M.dressed, false);
      for (const [da, hh] of [[-larg / 4, 0.36], [larg / 8, 0.3], [larg / 3, 0.22]] as const) {
        const p = pt(P, a + da, y, 0.15);
        barro.push(bilha(p.x, p.y, p.z, hh));
      }
    };
    const esteira = (x0: number, z0: number, x1: number, z1: number, cor: number[]) => {
      pano.quad(V(x0, 0.03, z0), V(x1, 0.03, z0), V(x1, 0.03, z1), V(x0, 0.03, z1), V(0, 1, 0), cor, 0, [[0, 0.3], [0.9, 0.3], [0.9, 0.62], [0, 0.62]]);
    };
    // a bilha no chão: o barro e a colisão
    const bilhaChao = (x: number, z: number, h: number) => {
      barro.push(bilha(x, 0, z, h));
      boxes.push({ min: V(x - h * 0.36, 0, z - h * 0.36), max: V(x + h * 0.36, h, z + h * 0.36) });
      rects.push([x - h * 0.36, z - h * 0.36, x + h * 0.36, z + h * 0.36, h]);
    };
    const H1 = o.casas.H1;
    const H2 = o.casas.H2;
    const H3 = o.casas.H3;
    // H1: a prateleira na parede norte (por dentro), a esteira no canto noroeste, a bilha de água no canto sudoeste
    prateleira({ lado: 'z+', w: H1.rect[1] + 2 * o.pw }, -8.0, 1.55, 1.5);
    esteira(-9.4, -60.6, -8.5, -59.0, [0.5, 0.36, 0.24]);
    bilhaChao(-9.15, -55.75, 0.55);
    // H2: a prateleira na parede sul (por dentro), a esteira no noroeste
    prateleira({ lado: 'z-', w: H2.rect[3] - 2 * o.pw }, -8.0, 1.55, 1.5);
    esteira(-9.4, -53.6, -8.5, -52.0, [0.36, 0.38, 0.4]);
    bilhaChao(-9.15, -49.1, 0.5);
    // H3: a prateleira na parede sul (por dentro), a esteira no sudeste; embaixo da cadeira vazia, os sapatos pequenos
    prateleira({ lado: 'z-', w: H3.rect[3] - 2 * o.pw }, 6.6, 1.55, 1.4);
    esteira(8.4, -68.95, 9.35, -67.95, [0.55, 0.5, 0.36]);
    {
      const c3 = o.assento.C3;
      for (const dx of [-0.06, 0.07]) {
        const m = new THREE.Mesh(blocoGeo(0.07, 0.05, 0.14, 10841), M.wood);
        m.position.set(c3.x + dx, 0.025, c3.z + 0.05);
        m.rotation.y = dx * 2;
        B.add(m);
      }
    }
    // o pano de sombra: uma trave de parede a parede e o pano por cima do canto da esteira (a mesa fica à vista de cima)
    for (const [zT, z2, x0, x1] of [[-59.0, -60.5, -9.5, -5.15], [-52.0, -53.4, -9.5, -5.15], [-69.0, -67.75, 4.15, 9.5]] as const) {
      solid(x0, A - 0.12, zT - 0.07, x1, A + 0.02, zT + 0.07, M.wood, false);
      pano.quad(V(x0 + 0.05, A + 0.04, zT), V(x1 - 0.05, A + 0.04, zT), V(x1 - 0.05, A - 0.08, z2), V(x0 + 0.05, A - 0.08, z2), V(0, -1, 0), [0.66, 0.5, 0.32], 0, [[0, 0.3], [4, 0.3], [4, 0.95], [0, 0.95]]);
    }
    // o canto escondido: o pote de brasa (de onde vem a luz quente dele) e o cobertor de quem esperou ali
    {
      const ES = o.esconderijo.rect;
      bilhaChao(ES[0] + 2.6, ES[1] + 1.55, 0.3);
      luz.quad(V(ES[0] + 2.53, 0.24, ES[1] + 1.48), V(ES[0] + 2.67, 0.24, ES[1] + 1.48), V(ES[0] + 2.67, 0.24, ES[1] + 1.62), V(ES[0] + 2.53, 0.24, ES[1] + 1.62), V(0, 1, 0), quente(1.0), 1.3);
      esteiraNoCanto(pano, ES);
    }
    for (const b of barro) pano.geo(b, BARRO);
  }

  // ══ 6 · A PRAÇA: a mesa de lance com a borda e o dado de pedra partido, o sino de bronze sem badalo, o muro do lema, o beco, o arco do rio ══
  {
    // a MESA DE LANCE: a borda (o dado não cai do tampo) e o degrau gasto em volta
    const ML = o.mesa;
    const [w, d] = ML.tamanho;
    const [mx, mz] = ML.p;
    for (const [x0, z0, x1, z1] of [
      [mx - w / 2, mz - d / 2, mx + w / 2, mz - d / 2 + 0.08],
      [mx - w / 2, mz + d / 2 - 0.08, mx + w / 2, mz + d / 2],
      [mx - w / 2, mz - d / 2 + 0.08, mx - w / 2 + 0.08, mz + d / 2 - 0.08],
      [mx + w / 2 - 0.08, mz - d / 2 + 0.08, mx + w / 2, mz + d / 2 - 0.08],
    ])
      solid(x0, ML.altura, z0, x1, ML.altura + 0.06, z1, M.stone, false);
    kit.contact(mx, mz, w + 0.9, d + 0.9);
    // o dado de pedra partido no pé dela (o lance de antes): a metade de baixo inteira, um caco em cima, os pontos escuros
    {
      const dx = mx + 2.0;
      const dzz = mz - 2.0;
      const m = new THREE.Mesh(blocoGeo(0.52, 0.3, 0.52, 10861), M.stone);
      m.position.set(dx, 0.15, dzz);
      m.rotation.y = 0.42;
      B.add(m);
      const c = new THREE.Mesh(blocoGeo(0.3, 0.2, 0.26, 10863), M.stone);
      c.position.set(dx + 0.1, 0.38, dzz - 0.06);
      c.rotation.set(0.25, 0.9, 0.12);
      B.add(c);
      const cs = Math.cos(0.42);
      const sn = Math.sin(0.42);
      for (const [u, v] of [[-0.13, -0.13], [0.13, 0.13]]) B.stone(0.07, 0.012, 0.07, M.iron, dx + u * cs + v * sn, 0.302, dzz - u * sn + v * cs);
      boxes.push({ min: V(dx - 0.36, 0, dzz - 0.36), max: V(dx + 0.36, 0.48, dzz + 0.36) });
      rects.push([dx - 0.36, dzz - 0.36, dx + 0.36, dzz + 0.36]);
      kit.contact(dx, dzz, 1.0, 1.0);
    }
    // o SINO: a coroa e a boca de metal velho (sem o badalo: dentro, só a argola onde ele pendia), as bases e os capitéis da armação
    {
      const [sx, sz] = o.sino;
      const pf = [[0.62, 0], [0.6, 0.05], [0.52, 0.14], [0.44, 0.32], [0.4, 0.55], [0.37, 0.72], [0.33, 0.84], [0.24, 0.92], [0.001, 0.95]].map(([r, y]) => new THREE.Vector2(r, y));
      const g = new THREE.LatheGeometry(pf, 14);
      const sino = new THREE.Mesh(g, M.iron);
      sino.position.set(sx, 2.6, sz);
      B.add(sino);
      // a faixa na boca (a borda grossa)
      const t = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 3, 14), M.iron);
      t.rotation.x = Math.PI / 2;
      t.position.set(sx, 2.64, sz);
      B.add(t);
      const al = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 4, 8), M.iron);
      al.position.set(sx, 3.42, sz);
      B.add(al);
      for (const ddx of [-0.9, 0.9]) {
        solid(sx + ddx - 0.3, 0, sz - 0.3, sx + ddx + 0.3, 0.3, sz + 0.3, M.dressed, 'cheio');
        solid(sx + ddx - 0.27, 3.32, sz - 0.27, sx + ddx + 0.27, 3.6, sz + 0.27, M.dressed, false);
        kit.contact(sx + ddx, sz, 1.0, 1.0);
      }
      // (a pedra em volta gasta pelos pés de quem tocava)
    }
    // o MURO DO LEMA: o rodapé e a capa (a frase e a figura ficam onde estão)
    {
      const [[mx0, mzz], [mx1]] = o.lema.muro;
      solid(mx0, 0, mzz - 0.25, mx1 + 0.08, 0.28, mzz + 0.25, M.dressed, true);
      solid(mx0, o.lema.altura, mzz - 0.24, mx1 + 0.06, o.lema.altura + 0.14, mzz + 0.24, M.dressed, false);
      // o BECO: as contagens a giz de quem se escondeu ali (os riscos de cinco, nunca glifo), o cobertor e as bilhas no canto
      const [bx, bz] = o.lema.p37;
      for (const [w, h, y, dz, dias] of [[0.7, 0.35, 1.25, 0.2, 31], [0.5, 0.25, 0.9, 0.85, 18]] as const) {
        const t = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tallyTexture(dias) }));
        t.position.set(mx0 + 0.012, y, bz + dz);
        t.rotation.y = Math.PI / 2;
        o.planos.push(t);
      }
      pano.quad(V(bx + 0.9, 0.03, bz - 0.6), V(bx + 1.8, 0.03, bz - 0.6), V(bx + 1.8, 0.03, bz + 0.8), V(bx + 0.9, 0.03, bz + 0.8), V(0, 1, 0), [0.42, 0.34, 0.26], 0, [[0, 0.3], [0.9, 0.3], [0.9, 0.66], [0, 0.66]]);
      for (const [dx, dz2, h] of [[3.2, 0.7, 0.5], [3.55, 0.75, 0.36], [3.3, 0.35, 0.3]] as const) {
        const pf = [V(0.001, 0, 0), V(h * 0.26, 0, 0), V(h * 0.36, h * 0.35, 0), V(h * 0.2, h * 0.8, 0), V(h * 0.15, h, 0), V(0.001, h, 0)];
        const g = new THREE.LatheGeometry(pf.map((p) => new THREE.Vector2(p.x, p.y)), 6);
        g.translate(bx + dx, 0, bz + dz2);
        pano.geo(g, BARRO);
      }
      boxes.push({ min: V(bx + 2.9, 0, bz + 0.1), max: V(bx + 3.9, 0.5, bz + 1.0) });
      rects.push([bx + 2.9, bz + 0.1, bx + 3.9, bz + 1.0, 0.5]);
    }
    // o ARCO DO RIO na parede oeste: as aduelas em volta da boca, as ombreiras (a água entra por um arco do templo)
    {
      const R = o.arcoRio;
      const zc = (R.z0 + R.z1) / 2;
      const rr = (R.z1 - R.z0) / 2;
      const yc = R.h - rr;
      const NV = 9;
      for (let k = 0; k < NV; k++) {
        const ang = Math.PI - ((k + 0.5) / NV) * Math.PI;
        const m = new THREE.Mesh(blocoGeo(0.36, 0.5, 0.6, 10871 + k), M.dressed);
        m.position.set(X0 + 0.12, yc + Math.sin(ang) * (rr + 0.18), zc + Math.cos(ang) * (rr + 0.18));
        m.rotation.x = -(ang - Math.PI / 2);
        B.add(m);
      }
      // (a do norte mais estreita: encosta na parede da 1ª casa sem entrar nela)
      for (const [z0, z1] of [[R.z0 - 0.44, R.z0], [R.z1, R.z1 + 0.28]]) solid(X0, 0, z0, X0 + 0.3, yc, z1, M.dressed, true);
      boxes.push({ min: V(X0, yc, R.z0 - 0.4), max: V(X0 + 0.32, R.h + 0.6, R.z1 + 0.4) });
    }
  }

  // ══ 7 · O CHÃO GASTO (os caminhos de quem mora: do pé da escada à mesa de lance e às casas, pelas pontes, até a rua e o cais) ══
  {
    const n0 = kit.group.children.length;
    const P = o.pontes;
    kit.wear([[-1.2, -69.0], [-3.0, -66.4], [-4.8, -64.9], [-4.75, -62.0], [-4.4, -58.0], [-4.4, -51.0]], 1.2);
    kit.wear([[-1.2, -69.0], [1.6, -66.0], [3.2, -71.5]], 1.0);
    kit.wear([[1.6, -66.0], [3.0, -58.0], [1.2, -52.25], [-0.5, (P.ns.z0 + P.ns.z1) / 2], [-3.6, -51.6]], 1.0);
    kit.wear([[3.0, -58.0], [3.4, -46.0], [3.0, -30.0], [3.6, -14.0], [6.75, -10.5]], 1.4);
    kit.wear([[3.0, -58.0], [8.2, -62.0]], 1.0);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
  }

  // (§257) as pedras no canal (a água espuma em volta delas: `PEDRAS_CANAL`, a mesma lista da água)
  for (const [x, z, r] of [...PEDRAS_CANAL.ew, ...PEDRAS_CANAL.ns]) {
    const m = new THREE.Mesh(blocoGeo(r * 1.5, 0.5, r * 1.3, Math.round(-z * 7)), M.dressed);
    m.position.set(x, -0.33, z);
    m.rotation.set(0.12, (x + z) % 1.7, -0.08);
    B.add(m);
    boxes.push({ min: V(x - r * 0.8, -0.6, z - r * 0.8), max: V(x + r * 0.8, -0.08, z + r * 0.8) });
  }

  // ══ 8 · A ÁGUA FRIA: a crosta na linha d'água das paredes do canal e o cristal no fecho do arco do rio, por onde o líquido entra (longe das
  // casas de pontos, da tampa e das escritas) ══
  {
    const lf = criaLuzFria({ seed: 10991, longe: o.longe });
    const C = o.canal;
    lf.crosta(V(X0 + 0.4, -0.12, C.CW0 + 0.06), V(X0 + 4.5, -0.12, C.CW0 + 0.06), V(0, 0.3, 1), { tam: 0.06, falhas: 0.35 });
    lf.crosta(V(X0 + 0.4, -0.12, C.CW1 - 0.06), V(X0 + 3.0, -0.12, C.CW1 - 0.06), V(0, 0.3, -1), { tam: 0.05, falhas: 0.4 });
    lf.crosta(V(C.CN1 - 0.06, -0.12, -14.5), V(C.CN1 - 0.06, -0.12, -10.4), V(-1, 0.3, 0), { tam: 0.06, falhas: 0.3 });
    lf.crosta(V(C.CN0 + 0.06, -0.12, -13.5), V(C.CN0 + 0.06, -0.12, -10.4), V(1, 0.3, 0), { tam: 0.06, falhas: 0.3 });
    const R = o.arcoRio;
    lf.cacho(V(X0 + 0.32, R.h + 0.15, (R.z0 + R.z1) / 2 - 0.5), V(1, -0.4, 0), 0.38, { quantos: 5 });
    lf.cacho(V(X0 + 0.3, 2.6, R.z0 - 0.05), V(1, 0, 0.2), 0.24, { quantos: 3 });
    // o cais: na racha alta da parede, onde a água da rua respinga e seca
    lf.cacho(V(CA[0] + 0.05, YC + 5.2, -0.3), V(1, -0.2, 0), 0.36, { quantos: 4 });
    for (const m of lf.malhas()) kit.group.add(m);
  }

  // ══ 9 · A JANELA DA CASA DO CONTADOR: ao lado do muro em que ele se desenha, no lado sul. É ela que faz do muro a frente de uma casa, e a luz dela
  // (a sala põe o ponto de luz) corre rente à pedra e acende o giz. No fim, para não mudar o sorteio do resto ══
  vao(PE_, o.contador[2] + 2.72, 1.5, 'acesa', 0.62, 0.95, 1.8, false);

  // ══ OS DESENHOS (um cada): a luz pintada e os panos (§257: sem halo: o degradê aditivo virava xadrez com a paleta e o pontilhado) ══
  kit.group.add(luz.mesh(MCi.luz));
  kit.group.add(pano.mesh(MCi.pano));
}

// o cobertor de quem esperou no canto escondido (encostado na parede oeste dele, longe da tampa e das duas casas de pontos)
function esteiraNoCanto(pano: Acc, ES: number[]) {
  const x0 = ES[0] + 0.15;
  const z0 = ES[1] + 0.35;
  pano.quad(V(x0, 0.03, z0), V(x0 + 1.0, 0.03, z0), V(x0 + 1.0, 0.03, z0 + 1.3), V(x0, 0.03, z0 + 1.3), V(0, 1, 0), [0.4, 0.3, 0.24], 0, [[0, 0.3], [0.9, 0.3], [0.9, 0.66], [0, 0.66]]);
}

// ══ A CABINE DO ELEVADOR PARADA: a gaiola de ferro da Casa (a mesma da viagem 3→4: as cantoneiras, a chapa de baixo, as barras, as cintas, os X
// dos lados, o teto fechado com a forquilha e a roldana, as correntes subindo pelo poço), o piso de tábuas; tudo no lote da sala ══
export function cabineElevador(B: Batch, M: C4Mats, cx: number, cz: number, alto: number) {
  const L = 1.2;
  const H = 2.45;
  const cx0 = cx;
  const caixa = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material = M.iron, rz = 0, ry = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(cx0 + x, y, cz + z);
    m.rotation.set(0, ry, rz);
    B.add(m);
  };
  // o piso de tábuas e a cantoneira em volta
  for (let k = 0; k < 8; k++) caixa(2 * L / 8 - 0.015, 0.1, 2 * L, -L + (k + 0.5) * (2 * L) / 8, 0.12, 0, M.wood);
  for (const sg of [-1, 1]) {
    caixa(2 * L + 0.06, 0.16, 0.03, 0, 0.1, sg * (L + 0.01));
    caixa(0.03, 0.16, 2 * L + 0.06, sg * (L + 0.01), 0.1, 0);
  }
  // as cantoneiras dos cantos
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    caixa(0.1, H, 0.03, sx * (L - 0.05), H / 2 + 0.17, sz * L);
    caixa(0.03, H, 0.1, sx * L, H / 2 + 0.17, sz * (L - 0.05));
  }
  // os três lados fechados (norte, sul e leste; a porta é o oeste): a chapa de baixo, as barras, as cintas, os X (no norte e no sul)
  const CH = 0.46;
  for (const [lado, nx, nz] of [[0, 0, -1], [1, 0, 1], [2, 1, 0]] as const) {
    const ao = (u: number) => (nz !== 0 ? [u, nz * L] : [nx * L, u]);
    const larg = 2 * L - 0.1;
    if (nz !== 0) caixa(larg, CH, 0.02, 0, 0.18 + CH / 2, nz * L);
    else caixa(0.02, CH, larg, nx * L, 0.18 + CH / 2, 0);
    for (let k = 1; k < 8; k++) {
      const [x, z] = ao(-L + (k * 2 * L) / 8);
      caixa(0.03, H - CH - 0.06, 0.03, x, 0.18 + CH + (H - CH) / 2 - 0.03, z);
    }
    for (const y of [0.18 + CH, 1.5, H + 0.12]) {
      if (nz !== 0) caixa(larg, 0.06, 0.025, 0, y, nz * (L + 0.005));
      else caixa(0.025, 0.06, larg, nx * (L + 0.005), y, 0);
    }
    if (lado < 2) {
      const dx = 2 * L - 0.2;
      const dy = H + 0.12 - 1.5;
      const len = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx);
      for (const sg of [1, -1]) caixa(len, 0.045, 0.02, 0, 1.5 + dy / 2, nz * (L + 0.015), M.iron, sg * a);
    }
  }
  // o teto: a chapa, a forquilha e a roldana; as correntes subindo até o alto do poço
  caixa(2 * L + 0.06, 0.05, 2 * L + 0.06, 0, H + 0.2, 0);
  for (const sg of [-1, 1]) caixa(0.06, 0.55, 0.12, sg * 0.55, H + 0.5, 0);
  caixa(1.22, 0.1, 0.14, 0, H + 0.8, 0);
  const roda = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 5, 14), M.iron);
  roda.position.set(cx0, H + 1.02, cz);
  B.add(roda);
  for (const x of [-0.55, 0.55]) caixa(0.045, alto - (H + 0.85), 0.045, x, H + 0.85 + (alto - (H + 0.85)) / 2, 0, M.chain);
}

// (§257) AS PEDRAS NO CANAL: blocos caídos do templo, um palmo fora d'água; a água espuma em volta e deixa a esteira (x, z, raio da espuma)
export const PEDRAS_CANAL: { ew: [number, number, number][]; ns: [number, number, number][] } = {
  ew: [[-7.4, -64.15, 0.32], [-2.9, -63.8, 0.3]],
  ns: [[-0.75, -57.2, 0.3], [-0.3, -44.6, 0.28], [-0.8, -38.6, 0.3], [-0.35, -21.5, 0.28]],
};

// ══ A ÁGUA QUE CORRE (agua.ts, a mesma do respiro 1, a s5): o canal em dois trechos (do arco do rio para o leste; e para o sul, pela rua, até
// cair no cais), a queda do rio no canal, a queda do canal no cais e a água do cais, que sai por baixo do portão. O LÍQUIDO que brilha
// (verde-cobre, como o rio da s5) ══
export interface AguaCidade {
  kit: Kit;
  X0: number;
  arcoX0: number; // (o fundo do túnel do rio: a parede da s5)
  canal: { CW0: number; CW1: number; CN0: number; CN1: number; y: number };
  arcoZ: number; // (o meio do canal, onde o rio cai)
  rioY: number;
  RU3: number;
  CA: number[];
  YC: number;
  pocaX1: number;
  chamas: Emitter[];
}
const deitado = (x0: number, x1: number, z0: number, z1: number, y: number, along: 'x' | 'z', filas: number) => {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, along === 'x' ? filas : 1, along === 'z' ? filas : 1);
  g.rotateX(-Math.PI / 2);
  g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) uv.setXY(i, along === 'z' ? p.getX(i) - x0 : p.getZ(i) - z0, along === 'z' ? p.getZ(i) : p.getX(i));
  return g;
};
// (§257) A BORDA MOLHADA: nas paredes da vala, da água até a beira, a pedra escura de molhada e, por cima, o REFLEXO da água que brilha (o
// líquido é luz fria): manchas claras que correm com a água e tremem, mais altas onde a onda bate. Em pixel (32 por metro, a altura em 6
// degraus), sem degradê: o escuro é uma camada fosca, o claro é recortado. Um desenho só para todas as paredes
function bordaMolhada(faixas: { a: THREE.Vector3; b: THREE.Vector3; y0: number; y1: number; n: THREE.Vector3; vel: number }[]) {
  const pos: number[] = [];
  const aH: number[] = [];
  const aS: number[] = [];
  for (const f of faixas) {
    const L = f.a.distanceTo(f.b);
    const off = f.n.clone().multiplyScalar(0.006);
    const P = [f.a.clone().add(off).setY(f.y0), f.b.clone().add(off).setY(f.y0), f.b.clone().add(off).setY(f.y1), f.a.clone().add(off).setY(f.y1)];
    const H = [0, 0, 1, 1];
    const S = [0, L * f.vel, L * f.vel, 0];
    const fn = new THREE.Vector3().subVectors(P[1], P[0]).cross(new THREE.Vector3().subVectors(P[2], P[0]));
    const ord = fn.dot(f.n) < 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
    for (const i of ord) {
      pos.push(P[i].x, P[i].y, P[i].z);
      aH.push(H[i]);
      aS.push(S[i] + (f.a.x * 0.7 + f.a.z * 0.3));
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aH', new THREE.Float32BufferAttribute(aH, 1));
  g.setAttribute('aS', new THREE.Float32BufferAttribute(aS, 1));
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uT = fxClock;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aH; attribute float aS; varying float vH; varying float vS;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vH = aH; vS = aS;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uT; varying float vH; varying float vS;')
      .replace(
        'vec4 diffuseColor = vec4( diffuse, opacity );',
        `float sq = floor(vS * 32.0) / 32.0;
        float hq = floor(vH * 6.0) / 6.0;
        // a onda que bate na parede: mais alta e mais baixa ao longo dela, correndo com a água
        float onda = 0.5 + 0.5 * sin(sq * 4.1 - uT * 2.3 + sin(sq * 1.3 + uT * 0.6) * 1.8);
        float molhado = step(hq, 0.35 + 0.4 * onda);
        // (§259) o reflexo: a REDE de luz que a água joga na pedra, em fios finos que correm e se abrem, mais fraca no alto (não mais manchas soltas)
        float hf = floor(vH * 14.0) / 14.0;
        float n1 = sin(sq * 5.2 - uT * 1.5 + sin(hf * 4.0 + uT * 0.9) * 1.1) + sin(sq * 3.1 + hf * 5.0 + uT * 0.8 + sin(sq * 1.7 - uT * 0.5));
        float brilho = smoothstep(0.42, 0.0, abs(n1)) * (1.0 - hf) * (0.45 + 0.55 * onda);
        vec3 cor = mix(vec3(0.015, 0.03, 0.025), vec3(0.42, 0.56, 0.58), brilho);
        vec4 diffuseColor = vec4(cor, max(molhado * 0.55 * (1.0 - hq * 0.6), brilho * 0.6));`,
      );
  };
  mat.customProgramCacheKey = () => 'c4cidadeBorda';
  const m = new THREE.Mesh(g, mat);
  m.renderOrder = 2;
  m.userData.noCollide = true;
  m.userData.noPlan = true;
  m.frustumCulled = false;
  return m;
}

export function aguaCidade(o: AguaCidade) {
  const { kit, canal: C } = o;
  const FRIO = 0xc4d6d8;
  // (as cores do rio da s5, o fundo um tom abaixo: visto de perto e de lado, o canal raso precisava do contraste para a onda e a espuma lerem)
  const cores = { deep: 0x0b181c, lit: 0x2c444a, env: 0x2c3c40, foamColor: FRIO, fundo: [0.5, 0.5, 0.9] as [number, number, number], opacidade: 0.42, f0: 0.14, espelha: 1, turva: 1.6 };
  const perto = (x: number, z: number, r: number) => o.chamas.filter((e) => Math.hypot(e.pos.x - x, e.pos.z - z) < r).slice(0, 4);
  const zc = (C.CW0 + C.CW1) / 2;
  // o RIO DO TÚNEL (vem do abismo da s5): corre para a praça e ACELERA até a quina, onde cai no canal
  const CA = o.CA;
  // (§260) os reflexos: no PC em alta, UM espelho de verdade para o canal inteiro; nas outras, a foto do lugar (uma da praça, uma da rua, uma do cais)
  const espelho = new Espelho(V((C.CN0 + C.CN1) / 2, C.y, C.CW1), 60);
  const sPraca = new Sonda({ at: V(-4.5, 1.2, zc), box: [o.X0, C.y, -76, -o.X0, 20, -44], perto: 26, k: 1.35 });
  const sRua = new Sonda({ at: V((C.CN0 + C.CN1) / 2, 1.2, -32), box: [-2.5, C.y, -64, 7.5, 12, -10], perto: 24, k: 1.35 });
  const sCais = new Sonda({ at: V(0.6, o.YC + 1.6, -5), box: [CA[0], o.YC + 0.3, CA[1], CA[2], 8, CA[3]], perto: 16, k: 1.35 });
  const tunel = superficie(kit, { geo: deitado(o.arcoX0, o.X0 - 0.08, C.CW0, C.CW1, o.rioY, 'x', 12), flow: [1.5, 0], turb: 0.9, scale: 0.8, foam: 0.12, edgeFoam: 0.9, width: C.CW1 - C.CW0, ...cores, borda: { x: o.X0 - 0.08, z: zc, len: 1.3, desce: 0.07 }, estrela: [1, 0] });
  // o canal: a correnteza com corpo (ondas grandes, espuma solta, a beira branca, as pedras com espuma e esteira), do arco para o leste e pela rua
  const ew = superficie(kit, { geo: deitado(o.X0 - 0.2, C.CN1, C.CW0, C.CW1, C.y, 'x', 14), flow: [1.35, 0], turb: 0.8, scale: 0.85, foam: 0.16, edgeFoam: 0.9, curva: [C.CN0, C.CN1], agito: [0.34, 8, 0], estrela: [0.2, 0.45], mirror: espelho, sonda: sPraca, width: C.CW1 - C.CW0, ...cores, source: [o.X0 + 0.2, o.arcoZ, 1.0, 1.25], rocks: PEDRAS_CANAL.ew, flames: perto(-4.5, -64, 9) });
  const ns = superficie(kit, { geo: deitado(C.CN0, C.CN1, C.CW1, o.RU3, C.y, 'z', 70), flow: [0, 1.35], turb: 0.8, scale: 0.85, foam: 0.16, edgeFoam: 0.9, width: C.CN1 - C.CN0, ...cores, rocks: PEDRAS_CANAL.ns, agito: [0.34, 0, 7], estrela: [0.2, 0], mirror: espelho, sonda: sRua, borda: { x: (C.CN0 + C.CN1) / 2, z: o.RU3, len: 2.6, desce: 0.1 }, flames: perto(-0.5, -30, 26) });
  // o cais: a água que a queda revira (a espuma grande no pé dela) e que sai por baixo do portão
  const cais = superficie(kit, { geo: deitado(CA[0], o.pocaX1, CA[1], CA[3] + 1.4, o.YC + 0.3, 'z', 10), agito: [0.4, 6, 0], estrela: [0.35, 0.8], sonda: sCais, flow: [0, 0.55], turb: 0.75, scale: 0.8, foam: 0.14, edgeFoam: 0.5, width: o.pocaX1 - CA[0], ...cores, source: [(C.CN0 + C.CN1) / 2, o.RU3 + 0.6, 1.7, 1.4], flames: perto(2, -5, 9) });
  for (const s of [tunel, ew, ns, cais]) s.mesh.userData.noPlan = true;
  const corQueda = { dark: 0x16262c, mid: 0x587278, foamColor: FRIO, estrela: 0.8 };
  // as QUEDAS com corpo (a lâmina grossa num jorro só, a espuma onde bate): a do rio no canal e a do canal no cais (com a pedra molhada atrás)
  const q1 = cachoeira(kit, { x: o.X0 - 0.08, y: o.rioY - 0.07, z: o.arcoZ, nx: 1, nz: 0, w: 1.36, wBot: 1.3, bolo: 0.12, fio: 2.6, yBot: C.y, v0: 1.3, maxOut: 0.7, seed: 61, jorros: 1, crista: 0.2, espessura: 0.7, parede: false, fios: false, ...corQueda });
  const q2 = cachoeira(kit, { x: (C.CN0 + C.CN1) / 2, y: C.y - 0.1, z: o.RU3, nx: 0, nz: 1, w: 1.45, wBot: 1.9, bolo: 0.45, fio: 1.8, yBot: o.YC + 0.3, v0: 1.4, maxOut: 1.2, seed: 63, jorros: 1, crista: 0.18, espessura: 0.6, ...corQueda });
  // o respingo no pé das duas e a NÉVOA que sobe do cais (poucos tufos, pontilhados)
  const br1 = borrifo(kit, { x: q1.pe.x, y: C.y + 0.02, z: q1.pe.z, r: 0.55, n: 14, up: 1.2 });
  const br = borrifo(kit, { x: q2.pe.x, y: o.YC + 0.32, z: q2.pe.z, r: 0.8, n: 26, up: 2.2 });
  const vp = vapor(kit, { x: q2.pe.x, y: o.YC + 0.1, z: q2.pe.z + 0.3, r: 1.2, rise: 4.5, n: 7, size: [1.4, 3.0], rate: 0.04, color: 0x7a9094, k: 0.55 });
  // a borda molhada e o reflexo frio nas paredes da vala, do túnel e do cais
  const fx: Parameters<typeof bordaMolhada>[0] = [];
  const ya = C.y - 0.02;
  fx.push({ a: V(o.X0, 0, C.CW0 + 0.05), b: V(C.CN1, 0, C.CW0 + 0.05), y0: ya, y1: 0.0, n: V(0, 0, 1), vel: 1 });
  fx.push({ a: V(o.X0, 0, C.CW1 - 0.05), b: V(C.CN0, 0, C.CW1 - 0.05), y0: ya, y1: 0.0, n: V(0, 0, -1), vel: 1 });
  fx.push({ a: V(C.CN0 + 0.05, 0, C.CW1), b: V(C.CN0 + 0.05, 0, o.RU3), y0: ya, y1: 0.0, n: V(1, 0, 0), vel: 1 });
  fx.push({ a: V(C.CN1 - 0.05, 0, C.CW0), b: V(C.CN1 - 0.05, 0, o.RU3), y0: ya, y1: 0.0, n: V(-1, 0, 0), vel: 1 });
  fx.push({ a: V(CA[0] + 0.01, 0, CA[1]), b: V(CA[0] + 0.01, 0, CA[3]), y0: o.YC + 0.28, y1: o.YC + 0.95, n: V(1, 0, 0), vel: 0.5 });
  fx.push({ a: V(o.pocaX1 - 0.1, 0, CA[1]), b: V(o.pocaX1 - 0.1, 0, CA[3]), y0: o.YC + 0.28, y1: o.YC + 0.4, n: V(-1, 0, 0), vel: 0.5 });
  fx.push({ a: V(C.CN0, 0, o.RU3), b: V(C.CN1, 0, o.RU3), y0: o.YC + 0.28, y1: o.YC + 1.6, n: V(0, 0, 1), vel: 0.3 });
  kit.group.add(bordaMolhada(fx));
  return {
    update() {
      tunel.update();
      ew.update();
      ns.update();
      cais.update();
      q1.update();
      q2.update();
      br1.update();
      br.update();
      vp.update();
    },
  };
}

// ══ UM ATLAS para os planos pintados soltos da sala (os tampos com os nomes, os desenhos a giz): cada um traz a sua textura de canvas; aqui elas
// vão empilhadas num canvas só, o UV de cada plano aponta para a faixa dele, e todos entram no lote com UM material (seis desenhos viram um) ══
export function juntaAtlas(B: Batch, planos: THREE.Mesh[]) {
  if (!planos.length) return;
  const imgs = planos.map((m) => ((m.material as THREE.MeshLambertMaterial).map as THREE.CanvasTexture).image as HTMLCanvasElement);
  const W = Math.max(...imgs.map((c) => c.width));
  const H = imgs.reduce((a, c) => a + c.height, 0);
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  const tex = new THREE.CanvasTexture(cv);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -2 });
  let y = 0;
  planos.forEach((m, i) => {
    const c = imgs[i];
    g.drawImage(c, 0, y);
    // (o canvas desce em y; o UV sobe em v)
    const u1 = c.width / W;
    const v0 = 1 - (y + c.height) / H;
    const v1 = 1 - y / H;
    const uv = m.geometry.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * u1, v0 + uv.getY(k) * (v1 - v0));
    y += c.height;
    const old = m.material as THREE.MeshLambertMaterial;
    old.map?.dispose();
    old.dispose();
    m.material = mat;
    B.add(m);
  });
}
