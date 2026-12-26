// A ARTE DA s7 «O PÁTIO PARTIDO» (cenógrafo, DESIGN.md §253): o que é só lugar, fora do puzzle. A sala chama `artePatio` antes do `B.flush`.
// O LUGAR: o pátio de um templo, de pilastras e cornija, que a terra partiu ao meio numa FALHA de leste a oeste (a beira). A metade sul ficou de pé,
// SECA: as lajes inteiras, a cornija inteira, o pó gasto nos caminhos entre as estelas. A metade norte desceu um metro, MOLHADA: as lajes quebradas
// no chão, as pilastras partidas, a cornija caída, e a rocha da caverna descendo pela parede onde o templo cedeu. A falha sobe pelas paredes e corre
// pelo teto, e é por ela que a água fria entra: o CACHO de cristal grande pende do teto em cima da beira (a única luz fria), a crosta segue a racha,
// dois fios descem pelas paredes até a metade que caiu. A metade de pé fica seca (nada de cristal no pátio de cima). O nicho da gema fica longe de
// todo cristal (gema não é cristal, HISTORIA.md B12).
// Nada aqui é casa, nada se parece com as estelas (nenhuma pedra clara em pé, nenhuma escrita), nada fica entre o pátio e a tela, nem entre o chão
// que caiu e o verso dela; toda massa tem colisão (`rects` do jogador, `boxes` do dado).
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { caixaM, type C4Mats } from './c4kit';
import { mergeInto, rockSheet } from '../rocha';
import { crackTexture } from '../textures';
import type { LuzFria } from '../luzfria';
import type { Opening } from '../kit';
import { ST } from '../arch';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// o UV em metros pela posição NA SALA (como o `stoneBox`: a cantaria do portal continua a da parede, sem costura)
function uvSala(geo: THREE.BufferGeometry) {
  const p = geo.attributes.position as THREE.BufferAttribute;
  const n = geo.attributes.normal as THREE.BufferAttribute;
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const [ax, ay, az] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    if (ax >= ay && ax >= az) uv.setXY(i, (n.getX(i) > 0 ? -z : z) / ST, y / ST);
    else if (ay >= az) uv.setXY(i, x / ST, -z / ST);
    else uv.setXY(i, (n.getZ(i) > 0 ? x : -x) / ST, y / ST);
  }
  uv.needsUpdate = true;
  return geo;
}

// O PORTAL DA ENTRADA (cenógrafo, 21/12; DESIGN.md §253): o arco da parede oeste do pátio de cima é UMA peça de templo. Os dois UMBRAIS (as
// coisas, colar «umbral»: a sala os põe) SÃO as ombreiras: cada um assenta numa base clara (o colar dele) e leva em cima a IMPOSTA de pedra
// lavrada, de onde nasce o ARCO de aduelas (a chave no meio, mais alta e mais saliente). Tudo atravessa a parede: do corredor se vê o mesmo
// portal (as aduelas, as impostas, as ombreiras), com a soleira no chão. A parede é cortada no tamanho do portal (o vão de 1,24 m entre os
// umbrais, a volta inteira por cima); a pedra das aduelas é a mesma da parede (escura: só as coisas são claras). Nada acima da chave: o título dos
// autos (a giz) fica na parede, logo acima dela.
// Coordenadas da sala: a parede vai de x0 - 0,45 (o corredor) a x0 (o pátio); `zc` é o meio do vão; tudo a partir do chão `PY`.
export interface ArcoEntrada {
  B: Batch;
  M: C4Mats;
  kit: Kit;
  boxes: Box[];
  X0: number;
  Z0: number;
  Z1: number;
  H: number;
  PY: number;
  zc: number;
  u: { x0: number; x1: number; w: number; vao: number; pe: number; h: number; imposta: number };
}
export function arcoEntrada(o: ArcoEntrada): { entry: Opening; rects: () => Rect[] } {
  const { B, M, kit, boxes, X0, Z0, Z1, H, PY, zc, u } = o;
  const T = 0.45; // (a espessura da parede)
  const XW = X0 - T;
  const ri = u.vao / 2; // o intradorso (o vão entre os umbrais)
  const ro = ri + u.w; // a face de fora dos umbrais (dentro da parede)
  const RA = ro + 0.02; // o vão cortado na parede (2 cm de junta escura em volta das ombreiras e das aduelas)
  const S = u.pe + u.h + u.imposta; // onde o arco nasce (em cima das impostas)
  // ── a parede com o vão do portal (a forma em (z, y); extrudada em x) ──
  {
    const sh = new THREE.Shape();
    sh.moveTo(Z0, 0);
    sh.lineTo(zc - RA, 0);
    sh.lineTo(zc - RA, S);
    sh.absarc(zc, S, RA, Math.PI, 0, true);
    sh.lineTo(zc + RA, 0);
    sh.lineTo(Z1, 0);
    sh.lineTo(Z1, H - PY);
    sh.lineTo(Z0, H - PY);
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: T, bevelEnabled: false, curveSegments: 18 });
    geo.rotateY(-Math.PI / 2); // (a forma: x → z da sala; a extrusão vai para -x, do pátio para o corredor)
    geo.translate(X0, PY, 0);
    const g2 = geo.index ? geo.toNonIndexed() : geo;
    g2.computeVertexNormals();
    B.add(new THREE.Mesh(uvSala(g2), M.dressed));
  }
  // ── as bases dos umbrais (o colar: a laje clara do pé, um palmo maior que a pedra), as impostas em cima deles e a soleira ──
  const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, solid = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    m.updateMatrix();
    m.geometry.applyMatrix4(m.matrix);
    m.position.set(0, 0, 0);
    uvSala(m.geometry);
    B.add(m);
    if (solid) boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
  };
  const rs: Rect[] = [];
  for (const s of [-1, 1]) {
    const [za, zb] = s < 0 ? [zc - ro - 0.05, zc - ri + 0.03] : [zc + ri - 0.03, zc + ro + 0.05];
    caixa(XW - 0.13, PY, za, X0 + 0.18, PY + u.pe, zb, M.collar); // a base (o colar do umbral)
    // a imposta: a laje saliente e, embaixo dela, o filete recuado (a moldura em dois degraus)
    const [ia, ib] = s < 0 ? [zc - RA - 0.06, zc - ri + 0.06] : [zc + ri - 0.06, zc + RA + 0.06];
    const [fa, fb] = s < 0 ? [zc - RA, zc - ri + 0.03] : [zc + ri - 0.03, zc + RA];
    caixa(XW - 0.08, PY + S - 0.15, fa, X0 + 0.11, PY + S - 0.09, fb, M.dressed);
    caixa(XW - 0.12, PY + S - 0.09, ia, X0 + 0.16, PY + S, ib, M.dressed);
    // (o jogador: a base saliente só para fora; do lado do vão, a linha da ombreira, para a passagem ficar com os 1,24 m)
    rs.push(s < 0 ? [XW - 0.13, za, X0 + 0.18, zc - ri] : [XW - 0.13, zc + ri, X0 + 0.18, zb]);
    kit.contact(X0 + 0.28, zc + s * (ri + u.w / 2), 0.75, 0.62, PY);
  }
  caixa(XW - 0.04, PY, zc - ri + 0.04, X0 + 0.22, PY + 0.022, zc + ri - 0.04, M.dressed, false); // a soleira (gasta no meio: o `wear`)
  kit.wear([[XW - 0.3, zc], [X0 + 0.9, zc]], 0.75, PY + 0.022);
  // ── o arco: nove aduelas em cunha (a chave no meio, mais alta e mais saliente; as outras, uma sim, uma não, um dedo recuadas, para a junta se
  // ler de longe) ──
  const NV = 9;
  const jun = 0.022; // (a junta, no meio da aduela)
  for (let k = 0; k < NV; k++) {
    const chave = k === (NV - 1) / 2;
    const r1 = chave ? RA + 0.08 : RA;
    const dAng = jun / ((ri + r1) / 2) / 2;
    const a0 = Math.PI - (k / NV) * Math.PI - (k === 0 ? 0 : dAng);
    const a1 = Math.PI - ((k + 1) / NV) * Math.PI + (k === NV - 1 ? 0 : dAng);
    const sh = new THREE.Shape();
    sh.moveTo(zc + ri * Math.cos(a0), S + ri * Math.sin(a0));
    sh.lineTo(zc + r1 * Math.cos(a0), S + r1 * Math.sin(a0));
    sh.lineTo(zc + r1 * Math.cos(a1), S + r1 * Math.sin(a1));
    sh.lineTo(zc + ri * Math.cos(a1), S + ri * Math.sin(a1));
    sh.closePath();
    const xb = X0 + (chave ? 0.19 : k % 2 ? 0.115 : 0.13); // a face do pátio
    const xa = XW - (chave ? 0.06 : 0.04); // a do corredor
    const geo = new THREE.ExtrudeGeometry(sh, { depth: xb - xa, bevelEnabled: false, curveSegments: 1 });
    geo.rotateY(-Math.PI / 2);
    geo.translate(xb, PY, 0);
    const g2 = geo.index ? geo.toNonIndexed() : geo;
    g2.computeVertexNormals();
    B.add(new THREE.Mesh(uvSala(g2), M.dressed));
    const ys = [a0, a1].flatMap((a) => [S + ri * Math.sin(a), S + r1 * Math.sin(a)]);
    const zs = [a0, a1].flatMap((a) => [zc + ri * Math.cos(a), zc + r1 * Math.cos(a)]);
    // (o dado bate na face saliente do arco; a parte de dentro da parede o `clampDie` já segura)
    boxes.push({ min: V(X0 - 0.02, PY + Math.min(...ys), Math.min(...zs)), max: V(xb, PY + Math.max(...ys), Math.max(...zs)) });
  }
  // a racha da ruína: sai das costas do arco, ao norte, e sobe pela parede (a falha mexeu o templo inteiro; longe do título, que fica em cima
  // da chave)
  for (const [y, dz, h, rz] of [[S + 0.95, -1.05, 0.55, 0.35], [S + 1.42, -1.28, 0.5, -0.15]] as const) {
    const d = kit.decal(0.3, h, 'c4s7falha', crackTexture, X0 + 0.012, PY + y, zc + dz, 0, Math.PI / 2, rz);
    d.userData.merge = true;
  }
  // a LUZ que desenha o portal por dentro: a do corredor (quente) que entra pelo vão e pega de raspão nas ombreiras, no pé das bases, no
  // intradorso e no chão logo à frente (sem fonte à vista: no capítulo 4, chama é casa de fogo)
  const luz = kit.light(X0 + 0.7, PY + 2.05, zc, 0xf0c896, 8.5);
  luz.range = 4.2;
  const entry: Opening = { x: X0, z: zc, dx: 1, dz: 0 };
  return {
    entry,
    rects: () => [[XW - 0.05, Z0 - 1, X0, zc - RA], [XW - 0.05, zc + RA, X0, Z1 + 1], ...rs],
  };
}

export const CORNIJA_PATIO = 5.0; // (a cornija do pátio: 4 m acima das lajes de cima)
// o CACHO GRANDE (a única luz fria): pende do teto em cima da beira, a oeste do portão (a poça dele cai no chão que caiu, fora dos degraus)
export const CACHO_PATIO = { x: -2.7, z: -12.4 }; // (1,3 m do poste da trave: nada pende em cima dela)
// (o teto de rocha fica rente ao teto da sala ao longo da falha: a crosta e o cacho encostam na pedra)
export const FALHA_FIXOS: [number, number, number][] = [[CACHO_PATIO.x, CACHO_PATIO.z, 1.4], [-5.5, -10.7, 1.1], [-3.6, -10.8, 1.0], [3.4, -10.6, 1.0], [5.6, -10.6, 1.1]];

export interface ArtePatio {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  PY: number; // o pátio de cima
  ZB: number; // a beira (a falha)
  lf: LuzFria;
  berços: { x: number; z: number }[]; // (os plintos das estelas: a sombra de contato e o caminho gasto em volta)
}

export function artePatio(o: ArtePatio) {
  const { kit, B, M, boxes, rects, H, PY, ZB, lf } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  let s = 7707;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;

  // ══ AS PILASTRAS: inteiras no pátio de cima (do chão dele até a cornija), partidas na metade que caiu ══
  const C = CORNIJA_PATIO;
  const pil = (x: number, z: number, nx: number, nz: number, y0: number, quebra?: number) => {
    const w = 0.62;
    const pf = 0.22;
    const along = Math.abs(nz) > 0.5;
    const peca = (ww: number, hh: number, dd: number, y: number) => {
      const sx = along ? ww : dd;
      const sz = along ? dd : ww;
      B.stone(sx, hh, sz, M.dressed, x + nx * (dd / 2 - 0.01), y + hh / 2, z + nz * (dd / 2 - 0.01));
    };
    const top = quebra !== undefined ? y0 + quebra : C;
    peca(w + 0.18, 0.32, pf + 0.1, y0); // a base
    peca(w + 0.08, 0.1, pf + 0.05, y0 + 0.32); // o toro
    if (quebra === undefined) {
      peca(w, C - y0 - 0.8, pf, y0 + 0.42); // o fuste
      peca(w + 0.1, 0.14, pf + 0.06, C - 0.38); // o colarinho
      peca(w + 0.24, 0.24, pf + 0.14, C - 0.24); // o ábaco (a cornija assenta nele)
    } else {
      // (partida: o fuste para numa altura, e um toco mais curto de um lado: a quebra em degrau)
      peca(w, top - y0 - 0.42, pf, y0 + 0.42);
      const lado = rnd() < 0.5 ? -1 : 1;
      const tx = along ? x + lado * w * 0.22 : x + nx * (pf / 2 - 0.01);
      const tz = along ? z + nz * (pf / 2 - 0.01) : z + lado * w * 0.22;
      B.stone(along ? w * 0.56 : pf, 0.32, along ? pf : w * 0.56, M.dressed, tx, top + 0.16, tz);
    }
    // a colisão: a base inteira (o jogador e o dado)
    const hw = (w + 0.18) / 2;
    const d = pf + 0.1;
    const [ax0, ax1] = along ? [x - hw, x + hw] : [Math.min(x, x + nx * d), Math.max(x, x + nx * d)];
    const [az0, az1] = along ? [Math.min(z, z + nz * d), Math.max(z, z + nz * d)] : [z - hw, z + hw];
    boxes.push({ min: V(ax0, y0, az0), max: V(ax1, top + (quebra !== undefined ? 0.32 : 0), az1) });
    rects.push([ax0, az0, ax1, az1, top + (quebra !== undefined ? 0.32 : 0)]);
  };
  // o pátio de cima (entre as fileiras da guarda; o arco da entrada fica livre)
  pil(X0, -3.5, 1, 0, PY);
  for (const z of [-3.5, -6.1, -8.7]) pil(X1, z, -1, 0, PY);
  for (const x of [-3.6, 3.6]) pil(x, Z1, 0, -1, PY);
  // a metade que caiu: partidas, cada uma numa altura
  pil(X0, -13.8, 1, 0, 0, 2.6);
  pil(X0, -16.6, 1, 0, 0, 1.3);
  pil(X1, -13.4, -1, 0, 0, 3.3);
  pil(X1, -16.2, -1, 0, 0, 1.8);
  pil(-5.8, Z0, 0, 1, 0, 2.2);
  pil(2.9, Z0, 0, 1, 0, 3.0);

  // ══ A CORNIJA: inteira em volta do pátio de cima; na falha ela acaba quebrada em degrau, e da metade que caiu sobraram só tocos ══
  const cor = (x0: number, z0: number, x1: number, z1: number, y = C) => {
    B.stone(x1 - x0, 0.26, z1 - z0, M.dressed, (x0 + x1) / 2, y + 0.13, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y, z0), max: V(x1, y + 0.26, z1) });
  };
  cor(X0, Z1 - 0.34, X1, Z1);
  cor(X0, ZB - 0.25, X0 + 0.34, Z1 - 0.34);
  cor(X1 - 0.34, ZB + 0.15, X1, Z1 - 0.34);
  // (a ponta quebrada: dois blocos mais curtos, um abaixo do outro, como se o resto tivesse caído com o chão)
  cor(X0, ZB - 0.75, X0 + 0.24, ZB - 0.25, C - 0.02);
  cor(X1 - 0.24, ZB - 0.3, X1, ZB + 0.15, C - 0.03);
  // os tocos da metade que caiu (em cima das pilastras partidas mais altas não há cornija: ela caiu)
  cor(X0, Z0, X0 + 0.3, Z0 + 0.9, C - 0.6);
  cor(X1 - 0.3, Z0, X1, Z0 + 1.4, C - 0.5);

  // ══ A ROCHA da caverna: em cima da cornija, no pátio de cima; na metade que caiu ela desce pela parede (a borda de baixo torta) ══
  const rochas: THREE.BufferGeometry[] = [];
  const prende = (lu: number) => (u: number, t: number) => Math.min(1, u / 0.6, (lu - u) / 0.6, t / 0.5 + 0.15);
  const altoS = H - C - 0.26;
  rochas.push(
    rockSheet({ origin: V(X1, C + 0.26, Z1 - 0.12), u: V(-1, 0, 0), v: V(0, 1, 0), lu: X1 - X0, lv: altoS, amp: 0.22, freq: 0.75, seed: 7731, pin: prende(X1 - X0) }),
    rockSheet({ origin: V(X0 + 0.12, C + 0.26, Z1), u: V(0, 0, -1), v: V(0, 1, 0), lu: Z1 - ZB, lv: altoS, amp: 0.22, freq: 0.75, seed: 7732, pin: prende(Z1 - ZB) }),
    rockSheet({ origin: V(X1 - 0.12, C + 0.26, ZB), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - ZB, lv: altoS, amp: 0.22, freq: 0.75, seed: 7733, pin: prende(Z1 - ZB) }),
  );
  // a metade que caiu: a rocha desce até ~3,2 m (a borda de baixo em dente: as lascas abaixo dela não entram)
  const bordaN = (u: number, seed: number) => 3.1 + 0.55 * Math.sin(u * 1.3 + seed) + 0.35 * Math.sin(u * 3.7 + seed * 2.1);
  const y0N = 2.4;
  const lvN = H - y0N;
  rochas.push(
    rockSheet({ origin: V(X0, y0N, Z0 + 0.12), u: V(1, 0, 0), v: V(0, 1, 0), lu: X1 - X0, lv: lvN, amp: 0.26, freq: 0.7, seed: 7734, pin: prende(X1 - X0), skip: (p) => p.y < bordaN(p.x, 1) }),
    rockSheet({ origin: V(X0 + 0.12, y0N, ZB - 0.2), u: V(0, 0, -1), v: V(0, 1, 0), lu: ZB - 0.2 - Z0, lv: lvN, amp: 0.26, freq: 0.7, seed: 7735, pin: prende(ZB - 0.2 - Z0), skip: (p) => p.y < bordaN(p.z, 2) + 0.4 }),
    rockSheet({ origin: V(X1 - 0.12, y0N, Z0), u: V(0, 0, 1), v: V(0, 1, 0), lu: ZB - 0.2 - Z0, lv: lvN, amp: 0.26, freq: 0.7, seed: 7736, pin: prende(ZB - 0.2 - Z0), skip: (p) => p.y < bordaN(p.z, 3) + 0.2 }),
  );
  kit.group.add(mergeInto(rochas, M.rock));
  // (a rocha sai até ~0,4 m da cantaria: o dado bate nela, não na parede de trás)
  boxes.push(
    { min: V(X0, C, Z1 - 0.45), max: V(X1, H, Z1) },
    { min: V(X0, C, ZB), max: V(X0 + 0.45, H, Z1) },
    { min: V(X1 - 0.45, C, ZB), max: V(X1, H, Z1) },
    { min: V(X0, y0N, Z0), max: V(X1, H, Z0 + 0.45) },
    { min: V(X0, y0N, Z0), max: V(X0 + 0.45, H, ZB - 0.2) },
    { min: V(X1 - 0.45, y0N, Z0), max: V(X1, H, ZB - 0.2) },
  );

  // ══ A FALHA: a racha que sobe pelas duas paredes na beira (e segue no teto, onde está o cristal) ══
  for (const [x, nx] of [[X0 + 0.012, 1], [X1 - 0.012, -1]] as const) {
    let y = 0.3;
    let z = ZB - 0.15;
    for (let i = 0; i < 9 && y < C; i++) {
      const h = 0.5 + rnd() * 0.3;
      const d = kit.decal(0.34, h, 'c4s7falha', crackTexture, x, y + h / 2, z, 0, nx > 0 ? Math.PI / 2 : -Math.PI / 2, (rnd() - 0.5) * 0.5);
      d.userData.merge = true;
      y += h * 0.85;
      z += (rnd() - 0.5) * 0.18;
    }
  }

  // ══ A BEIRA: a laje de cima quebrada em dentes por cima da parede de 1 m (fora dos degraus), o aterro escorrido no pé ══
  for (const [a0, a1] of [[X0 + 0.3, -1.3], [1.3, X1 - 0.3]] as const) {
    let a = a0;
    while (a < a1 - 0.25) {
      const w = Math.min(0.35 + rnd() * 0.6, a1 - a);
      const fora = 0.05 + rnd() * 0.16;
      const m = new THREE.Mesh(caixaM(w, 0.14, fora + 0.08, Math.floor(a * 37)), M.slabs);
      m.position.set(a + w / 2, PY - 0.07 - rnd() * 0.03, ZB - fora / 2 + 0.03);
      m.rotation.set((rnd() - 0.3) * 0.12, (rnd() - 0.5) * 0.08, (rnd() - 0.5) * 0.06);
      B.add(m);
      a += w + 0.04 + rnd() * 0.22;
    }
  }
  rects.push([X0, ZB - 0.24, -1.2, ZB], [1.2, ZB - 0.24, X1, ZB]);
  boxes.push({ min: V(X0, PY - 0.2, ZB - 0.24), max: V(-1.22, PY, ZB) }, { min: V(1.22, PY - 0.2, ZB - 0.24), max: V(X1, PY, ZB) });

  // ══ O CHÃO QUE CAIU: as lajes do pátio partidas e desencontradas sobre a terra (planos rente ao chão: nada em que se tropece) ══
  {
    const lajes: THREE.BufferGeometry[] = [];
    const T2 = 4.8; // (a régua das lajes, como o pátio de cima: `floorPlane` com 2 × ST)
    const livres = (x: number, z: number) => !(Math.abs(x) < 1.6 && z > -12.2) && !(x > 4.0 && x < 7.2 && z < -16.2);
    for (let k = 0; k < 26; k++) {
      const x = X0 + 0.6 + rnd() * (X1 - X0 - 1.2);
      const z = Z0 + 0.6 + rnd() * (ZB - 0.8 - Z0 - 0.6);
      if (!livres(x, z)) continue;
      const w = 0.7 + rnd() * 0.9;
      const d = 0.5 + rnd() * 0.8;
      // (um polígono torto: o quadrado com as quinas puxadas, uma delas lascada)
      const pts = [V(-w / 2, 0, -d / 2), V(w / 2, 0, -d / 2), V(w / 2, 0, d / 2), V(-w / 2, 0, d / 2)].map((p) => p.add(V((rnd() - 0.5) * 0.18, 0, (rnd() - 0.5) * 0.18)));
      const ang = rnd() * Math.PI;
      const cs = Math.cos(ang);
      const sn = Math.sin(ang);
      const P = pts.map((p) => V(x + p.x * cs - p.z * sn, 0.006 + k * 0.0004, z + p.x * sn + p.z * cs));
      const pos: number[] = [];
      const uv: number[] = [];
      for (const [a, b, c] of [[0, 2, 1], [0, 3, 2]]) for (const p of [P[a], P[b], P[c]]) {
        pos.push(p.x, p.y, p.z);
        uv.push(p.x / T2, -p.z / T2);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      lajes.push(g);
    }
    const m = mergeInto(lajes, M.slabs);
    m.userData.noCollide = true;
    m.userData.noPlan = true;
    kit.group.add(m);
    // as rachas entre elas
    for (let k = 0; k < 10; k++) {
      const x = X0 + 1 + rnd() * (X1 - X0 - 2);
      const z = Z0 + 1 + rnd() * (ZB - 1.4 - Z0 - 1);
      const d = kit.decal(0.9 + rnd() * 0.6, 0.3, 'c4s7racha', crackTexture, x, 0.012, z, -Math.PI / 2, 0, rnd() * Math.PI);
      d.userData.merge = true;
    }
  }

  // ══ O PÓ E O GASTO do pátio de cima: o caminho do arco ao portão, as voltas em torno das fileiras da guarda; a sombra de cada plinto ══
  kit.wear([[X0 + 0.6, -8.0], [-3.5, -8.9], [-0.2, -9.4]], 1.1, PY);
  kit.wear([[-3.5, -8.9], [-3.5, -1.0], [3.5, -1.0], [3.5, -9.0], [0.2, -9.4]], 0.9, PY);
  kit.wear([[-7.0, -6.1], [7.0, -6.1]], 0.7, PY);
  for (const b of o.berços) kit.contact(b.x, b.z, 1.45, 0.8, PY);

  // ══ A ÁGUA FRIA pela falha: o cacho grande no teto (a única luz fria), a crosta ao longo da racha, os fios pelas paredes até o chão que caiu ══
  lf.cacho(V(CACHO_PATIO.x, H + 0.02, CACHO_PATIO.z), V(0, -1, 0), 0.7, { quantos: 7, abre: 0.7 });
  lf.cacho(V(CACHO_PATIO.x - 1.0, H + 0.02, CACHO_PATIO.z + 0.6), V(0, -1, 0), 0.3, { quantos: 4 });
  lf.poca(CACHO_PATIO.x - 0.1, 0.004, CACHO_PATIO.z - 0.1, 0.38);
  lf.crosta(V(-6.6, H + 0.01, -10.7), V(-2.8, H + 0.01, -11.4), V(0, -1, 0), { tam: 0.09 });
  lf.crosta(V(2.6, H + 0.01, -10.6), V(6.6, H + 0.01, -10.5), V(0, -1, 0), { tam: 0.08 });
  lf.cacho(V(X0 + 0.1, 5.6, ZB - 0.35), V(1, -0.15, 0), 0.32, { quantos: 4 });
  lf.fio(V(X0 + 0.03, 5.4, ZB - 0.4), V(X0 + 0.03, 0.03, ZB - 0.7), V(1, 0, 0), { poca: 0.28 });
  lf.cacho(V(X1 - 0.1, 4.6, ZB - 0.3), V(-1, -0.15, 0), 0.28, { quantos: 3 });
  lf.fio(V(X1 - 0.03, 4.4, ZB - 0.35), V(X1 - 0.03, 0.03, ZB - 0.8), V(-1, 0, 0), { poca: 0.25 });
  // a rocha molhada do canto noroeste (onde a caverna entrou mais): um fio da borda da rocha até o chão
  lf.fio(V(-6.9, 3.4, Z0 + 0.03), V(-7.2, 0.03, Z0 + 0.03), V(0, 0, 1), { poca: 0.22 });
  const luz = kit.light(CACHO_PATIO.x - 0.4, 6.0, CACHO_PATIO.z + 0.6, 0x9ad8bc, 40); // (1,5 m do poste: a madeira não estoura)
  luz.range = 15;
}
