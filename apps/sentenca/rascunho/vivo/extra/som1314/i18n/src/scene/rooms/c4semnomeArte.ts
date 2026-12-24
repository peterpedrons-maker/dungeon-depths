// A ARTE DA s12 «SEM NOME» (cenógrafo, docs/cap4/arte.md §s12): o que é só lugar, fora do puzzle. A sala chama `arteSemNome` antes do `B.flush`.
// O LUGAR: o Arquivo na rocha, um poço de 18 m forrado de nichos, um para cada um que passou. A Casa nunca para de julgar, e o Arquivo nunca para de
// crescer: lá em cima, à direita da estante, a cantaria nova ainda está pela metade, com o andaime do canteiro e a escada de mão; no canto da entrada, a BANCADA
// onde as tábuas são talhadas (o maço, os cinzéis, as lascas, as tábuas lisas esperando a vez); numa mesa e num carrinho, as que faltam guardar; na parede
// oeste, a escada comprida do arquivista, encostada no trilho de ferro. Um ARCO de pedra segura a montanha no meio do caminho e dá a medida da altura.
// Só o fogo das tochas (a da bancada é a única a mais); a parede sobe até onde a luz não chega. Sem cristal, sem água, sem eco, sem giz nenhum e NENHUMA
// contagem (HISTORIA.md, P1). Nada escrito aqui: as tábuas desta arte são lisas ou estão de bruços. O trecho da cena do Escrivão (a parede leste, z -8,6
// a -0,9), o caminho dele até a porta e a frente da estante ficam livres.
// DESEMPENHO: tudo no lote da sala (pedra, madeira, rocha, ferro), nenhum material novo; duas nuvens de pó fino.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { blocoGeo, caixaM, escadaDeMao, uvMetros, vara, type C4Mats } from './c4kit';
import { rockSheet } from '../rocha';
import { fineDust } from '../fx';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export interface ArteSemNome {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  prof: number; // a fundura dos nichos
  pat: { x0: number; x1: number; z0: number; y: number };
  pass: { x0: number; x1: number; z1: number; y: number; parapeito: number };
  esc: { x0: number; z0: number; z1: number }; // a escada de pedra (leste)
}

export function arteSemNome(o: ArteSemNome) {
  const { kit, B, M, boxes, rects, H, prof } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  let s = 12811;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const peca = (mat: THREE.Material, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, rect = false) => {
    B.stone(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, y0, z0), max: V(x1, y1, z1) });
    if (rect) rects.push([x0, z0, x1, z1, y1]);
  };
  const solta = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, seed = 7) => {
    const m = new THREE.Mesh(caixaM(w, h, d, seed + x * 3 + z), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    B.add(m);
  };
  const T = { w: 0.86, h: 0.78, d: 0.05 }; // (uma tábua, a medida de todas)

  // ══ 1 · O ARCO que segura a montanha: de parede a parede, as mísulas a 8 m, as aduelas grandes; da entrada ele emoldura a estante inteira ══
  {
    const zc = -11.42;
    const D = 0.85;
    const y0 = 9.4;
    const [a, b] = [8.35, 7.35]; // (o intradorso: meia-elipse)
    const esp = 0.72;
    const N = 25;
    for (let k = 0; k < N; k++) {
      const chave = k === (N - 1) / 2;
      const t0 = Math.PI * (1 - k / N) - 0.002;
      const t1 = Math.PI * (1 - (k + 1) / N) + 0.002;
      const e = esp + (chave ? 0.3 : (k % 2) * 0.06);
      const sh = new THREE.Shape();
      const p = (t: number, d: number) => [Math.cos(t) * (a + d), Math.sin(t) * (b + d)] as const;
      const d0 = chave ? -0.14 : 0;
      sh.moveTo(...p(t0, d0));
      sh.lineTo(...p(t0, e));
      sh.lineTo(...p(t1, e));
      sh.lineTo(...p(t1, d0));
      sh.closePath();
      const dd = D + (chave ? 0.16 : (k % 3) * 0.03);
      const g = new THREE.ExtrudeGeometry(sh, { depth: dd, bevelEnabled: false }).translate(0, y0, zc - dd / 2);
      uvMetros(g, 200 + k * 5);
      B.add(new THREE.Mesh(g, M.dressed));
    }
    for (const q of [-1, 1]) {
      const xw = q * X1;
      // a mísula em três degraus, saindo da rocha
      for (const [w, ya, yb] of [[0.95, 8.95, 9.4], [0.7, 8.4, 8.95], [0.42, 7.7, 8.4]] as const) peca(M.dressed, Math.min(xw, xw - q * w), ya, zc - D / 2 - 0.06, Math.max(xw, xw - q * w), yb, zc + D / 2 + 0.06);
    }
  }

  // ══ 2 · A ROCHA nas paredes onde não há nichos (as folhas dos estratos, só acima da cabeça: o pé da sala não muda) ══
  {
    const folha = (origin: THREE.Vector3, u: THREE.Vector3, lu: number, lv: number, seed: number, skip?: (p: THREE.Vector3) => boolean) =>
      B.add(new THREE.Mesh(rockSheet({ origin, u, v: V(0, 1, 0), lu, lv, cell: 0.95, amp: 0.3, freq: 0.5, seed, bulge: (_u, t) => 0.06 + 0.05 * Math.sin(t * 1.1), pin: (a, t) => Math.min(1, a / 0.7, (lu - a) / 0.7, t / 0.7, (lv - t) / 0.7), skip }), M.rock));
    folha(V(X0, 3.5, -10.75), V(0, 0, -1), Z0 * -1 - 10.75, H - 3.5, 12821); // o oeste, em cima da porta
    folha(V(X1, 6.2, Z0), V(0, 0, 1), 11, H - 6.2, 12822); // o leste, em cima da escada
    folha(V(2.6, 7.4, Z0), V(1, 0, 0), 6.4, H - 7.4, 12823); // o norte, atrás da obra
    folha(V(-4.35, 3.95 + 1.4, Z0), V(1, 0, 0), 1.75, H - 5.35, 12824);
    folha(V(2.3, 3.75, Z1), V(-1, 0, 0), 4.6, H - 3.75, 12825); // o sul, em cima da entrada
    boxes.push({ min: V(X0, 3.5, Z0), max: V(X0 + 0.4, H, -10.75) }, { min: V(-4.35, 5.4, Z0), max: V(-2.6, H, Z0 + 0.4) }, { min: V(X1 - 0.4, 6.2, Z0), max: V(X1, H, -7.0) });
  }

  // ══ 3 · AS PAREDES QUE CRESCEM: os nichos do sul, dos dois lados da entrada, em cima de uma cornija sobre mísulas (só na sala: `gradeAlta`) ══
  for (const [a0, a1] of [[-8.45, -2.45], [2.45, 8.45]]) {
    peca(M.collar, a0 - 0.1, 4.12, Z1 - prof - 0.1, a1 + 0.1, 4.3, Z1);
    for (let x = a0 + 0.5; x < a1; x += (a1 - a0 - 1) / 4) {
      peca(M.dressed, x - 0.13, 3.72, Z1 - 0.34, x + 0.13, 4.12, Z1);
      peca(M.dressed, x - 0.1, 3.45, Z1 - 0.18, x + 0.1, 3.72, Z1);
    }
  }

  // ══ 4 · A OBRA lá em cima, à direita da estante: os nichos novos pela metade (as fiadas acabam em degrau) e o andaime do canteiro ══
  {
    const xs = [3.35, 4.35, 5.35, 6.35, 7.35, 8.35];
    const y0 = 7.65;
    const passo = 0.95;
    const alt = [6, 5, 5, 3, 1]; // quantas fileiras já tem cada coluna
    B.stone(5.1, 0.16, prof, M.dressed, 5.85, y0 - 0.08, Z0 + prof / 2);
    alt.forEach((n, i) => {
      for (let j = 0; j < n; j++) {
        const y = y0 + (j + 1) * passo;
        B.stone(1.04, 0.09, prof, M.dressed, xs[i] + 0.5, y, Z0 + prof / 2);
        if (j < 3 && i < 3 && rnd() < 0.75) solta(M.stone, T.w, T.h, T.d, xs[i] + 0.5, y - passo / 2 - 0.02, Z0 + prof - 0.1);
      }
      const nl = Math.max(n, alt[i - 1] ?? 0);
      B.stone(0.1, nl * passo, prof, M.dressed, xs[i], y0 + (nl * passo) / 2, Z0 + prof / 2);
      // os blocos marcados na rocha, ainda por abrir: o quadro raso em volta do nicho que vem
      if (i > 1) B.stone(0.86, 0.8, 0.06, M.dressed, xs[i] + 0.5, y0 + (n + 0.5) * passo, Z0 + 0.42);
    });
    // o andaime: as traves cravadas na parede, os três tabuados, os montantes e a cruz
    const zf = Z0 + 1.55;
    for (const y of [9.35, 12.1]) {
      for (const x of [3.7, 5.9, 8.1]) vara(B, M.wood, V(x, y - 0.12, Z0), V(x, y - 0.12, zf + 0.2), 0.13);
      for (let k = 0; k < 4; k++) solta(M.wood, 5.2 - rnd() * 0.5, 0.05, 0.26, 5.9 + (rnd() - 0.5) * 0.3, y - 0.03, Z0 + 0.56 + k * 0.28, 0, (rnd() - 0.5) * 0.02);
    }
    for (const x of [3.7, 5.9, 8.1]) vara(B, M.woodV, V(x, 7.9, zf), V(x, 13.2, zf), 0.12);
    vara(B, M.wood, V(3.7, 9.4, zf + 0.09), V(5.9, 12.0, zf + 0.09), 0.08);
    vara(B, M.wood, V(8.1, 9.4, zf + 0.09), V(5.9, 12.0, zf + 0.09), 0.08);
    for (const x of [3.7, 5.9, 8.1]) vara(B, M.woodV, V(x, 6.9, Z0 + 0.05), V(x, 9.2, zf - 0.05), 0.1); // (as escoras, da parede)
    vara(B, M.wood, V(3.5, 13.0, zf), V(8.3, 13.0, zf), 0.08);
    boxes.push({ min: V(3.3, 9.1, Z0), max: V(8.5, 9.4, zf + 0.2) }, { min: V(3.3, 11.85, Z0), max: V(8.5, 12.15, zf + 0.2) });
    // no tabuado: as tábuas lisas que subiram, um balde
    for (let k = 0; k < 4; k++) solta(M.stone, T.w, 0.055, T.h, 5.1 + rnd() * 0.05, 9.4 + k * 0.06, Z0 + 1.05, 0, (rnd() - 0.5) * 0.2);
    B.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.3, 9).translate(7.1, 9.52, Z0 + 1.1), M.wood));
    // a ESCADA DE MÃO, do canto do patamar ao andaime
    escadaDeMao(B, M, V(8.55, o.pass.y, Z0 + 0.75), V(8.55, 10.2, Z0 + 0.34), V(1, 0, 0));
    rects.push([8.22, Z0, 8.88, Z0 + 0.84, undefined, 3.0]);
    boxes.push({ min: V(8.24, o.pass.y, Z0 + 0.4), max: V(8.86, 7.2, Z0 + 0.82) });
  }

  // ══ 5 · A PASSARELA: o tabuado por baixo (as traves), as mãos-francesas dos postes, os montantes e o corrimão do parapeito de tábuas ══
  {
    const P = o.pass;
    for (let x = P.x0 + 0.5; x < P.x1 - 0.1; x += 0.92) B.stone(0.13, 0.15, P.z1 - Z0 - 0.2, M.wood, x, P.y - 0.235, (Z0 + P.z1) / 2 - 0.1);
    boxes.push({ min: V(P.x0, P.y - 0.32, Z0), max: V(P.x1, P.y - 0.16, P.z1) });
    for (const x of [P.x0 + 0.12, 3.4]) {
      for (const q of [-1, 1]) if (x > 0 || q > 0) vara(B, M.woodV, V(x + q * 0.07, P.y - 1.15, P.z1 - 0.1), V(x + q * 0.8, P.y - 0.32, P.z1 - 0.1), 0.1);
      for (const q of [-1, 1])
        if (x > 0 || q > 0)
          for (const [a, b, ya, yb] of [[0.05, 0.36, -1.2, -0.76], [0.28, 0.6, -0.95, -0.5], [0.5, 0.86, -0.72, -0.3]] as const) boxes.push({ min: V(Math.min(x + q * a, x + q * b), P.y + ya, P.z1 - 0.16), max: V(Math.max(x + q * a, x + q * b), P.y + yb, P.z1 - 0.04) });
      const b = new THREE.Mesh(blocoGeo(0.3, 0.26, 0.3, 231), M.dressed);
      b.position.set(x, 0.13, P.z1 - 0.1);
      B.add(b);
      boxes.push({ min: V(x - 0.15, 0, P.z1 - 0.25), max: V(x + 0.15, 0.26, P.z1 + 0.05) });
      rects.push([x - 0.15, P.z1 - 0.25, x + 0.15, P.z1 + 0.05, 0.26]);
    }
    // o parapeito cheio (a peça do puzzle, no lugar e na altura de sempre): por fora, os montantes e as duas réguas; em cima, o corrimão gasto
    const zp = P.z1 + 0.15;
    for (let x = P.x0 - 0.05; x < P.x1; x += 1.12) B.stone(0.12, P.parapeito, 0.05, M.woodV, x, P.y + P.parapeito / 2, zp + 0.02);
    for (const y of [0.12, P.parapeito - 0.26]) B.stone(P.x1 - P.x0 + 0.15, 0.1, 0.035, M.wood, (P.x0 + P.x1) / 2 - 0.07, P.y + y, zp + 0.012);
    B.stone(P.x1 - P.x0 + 0.2, 0.07, 0.24, M.wood, (P.x0 + P.x1) / 2 - 0.08, P.y + P.parapeito + 0.01, P.z1 + 0.075);
    boxes.push({ min: V(P.x0 - 0.2, P.y, P.z1), max: V(P.x1, P.y + P.parapeito + 0.05, zp + 0.05) });
    // a ponta da beira do tabuado, vista de baixo: a viga em que ele assenta na pedra da escada
    const n0 = kit.group.children.length;
    kit.wear([[P.x1 + 0.2, (Z0 + P.z1) / 2 + 0.2], [P.x0 + 0.4, (Z0 + P.z1) / 2 + 0.2]], 0.9, P.y);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
  }

  // ══ 6 · A ESCADA COMPRIDA do arquivista, na parede oeste: o trilho de ferro na frente dos nichos, a escada presa nele, o cesto no pé ══
  {
    const xg = X0 + prof; // a face dos nichos
    const Y = 6.62;
    vara(B, M.iron, V(xg + 0.16, Y, -10.5), V(xg + 0.16, Y, -0.7), 0.06);
    for (let z = -10.4; z < -0.6; z += 1.94) vara(B, M.iron, V(xg - 0.02, Y, z), V(xg + 0.18, Y, z), 0.05);
    const z = -7.1;
    escadaDeMao(B, M, V(xg + 0.92, 0, z), V(xg + 0.2, Y + 0.32, z), V(0, 0, 1), { larg: 0.52 });
    rects.push([xg, z - 0.32, xg + 0.98, z + 0.32]);
    for (let k = 0; k < 4; k++) boxes.push({ min: V(xg + 0.72 - k * 0.12, k * 0.8, z - 0.32), max: V(xg + 1.0 - k * 0.1, (k + 1) * 0.8, z + 0.32) });
    kit.contact(xg + 0.85, z, 0.7, 0.9);
    // as tábuas que caíram do alto e ninguém recolheu: em pedaços, de bruços, no pé dos nichos (longe da estante e das seis do puzzle)
    for (const [x, zz, w, d, r] of [[-7.75, -9.7, 0.5, 0.7, 0.4], [-7.35, -9.2, 0.34, 0.42, -0.5], [-7.95, -9.05, 0.4, 0.3, 1.1], [-7.9, -4.5, 0.86, 0.5, 0.2], [-7.45, -4.05, 0.42, 0.34, -0.7]] as const) solta(M.stone, w, 0.05, d, x, 0.03, zz, (rnd() - 0.5) * 0.06, r, (rnd() - 0.5) * 0.06);
    for (let k = 0; k < 16; k++) solta(M.stone, 0.05 + rnd() * 0.08, 0.03 + rnd() * 0.03, 0.05 + rnd() * 0.07, -8.2 + rnd() * 1.4, 0.015, (k % 2 ? -9.4 : -4.3) + (rnd() - 0.5) * 1.5, 0, rnd() * 3);
  }

  // ══ 7 · A BANCADA DE TALHAR, no canto da entrada: a mesa de pedra e madeira, a tábua por fazer, o maço e os cinzéis, as lascas; as lisas esperando ══
  {
    const [cx, cz] = [-5.35, -0.62];
    for (const q of [-1, 1]) peca(M.dressed, cx + q * 0.78 - 0.14, 0, cz - 0.3, cx + q * 0.78 + 0.14, 0.76, cz + 0.32);
    peca(M.wood, cx - 1.08, 0.76, cz - 0.38, cx + 1.08, 0.86, cz + 0.36);
    B.stone(1.3, 0.05, 0.4, M.wood, cx, 0.26, cz + 0.02);
    boxes.push({ min: V(cx - 1.08, 0, cz - 0.38), max: V(cx + 1.08, 0.86, cz + 0.36) });
    rects.push([cx - 1.08, cz - 0.38, cx + 1.08, cz + 0.36, 0.86]);
    kit.contact(cx, cz, 2.8, 1.4);
    // o calço inclinado com a tábua LISA em cima (a próxima); o maço, os cinzéis em leque, a escova
    solta(M.wood, 0.7, 0.16, 0.12, cx - 0.12, 0.94, cz + 0.2);
    solta(M.stone, T.w, T.d, T.h * 0.8, cx - 0.12, 0.98, cz - 0.02, 0.3, 0.06);
    const maco = V(cx + 0.62, 0.93, cz - 0.05);
    B.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.19, 9).rotateX(Math.PI / 2).rotateY(0.6).translate(maco.x, maco.y, maco.z), M.wood));
    vara(B, M.wood, maco.clone().add(V(0.06, 0, 0.08)), maco.clone().add(V(0.21, -0.02, 0.27)), 0.035);
    for (let k = 0; k < 4; k++) {
      const p = V(cx - 0.94 + k * 0.1, 0.885, cz - 0.14 + k * 0.015);
      const f = V(-0.05 + k * 0.03, 0, 0.27);
      vara(B, M.iron, p, p.clone().add(f), 0.03);
      vara(B, M.wood, p.clone().addScaledVector(f, 0.62), p.clone().addScaledVector(f, 1.16), 0.042);
    }
    boxes.push({ min: V(cx - 0.58, 0.86, cz - 0.38), max: V(cx + 0.34, 1.14, cz + 0.32) }, { min: V(cx + 0.48, 0.86, cz - 0.2), max: V(cx + 0.9, 1.04, cz + 0.26) });
    // a pilha das prontas (deitadas, de bruços), embaixo e ao lado; as lisas em pé, encostadas na parede
    let y = 0.02;
    for (let k = 0; k < 7; k++) {
      solta(M.stone, T.w, 0.055, T.h, cx + 1.78 + (rnd() - 0.5) * 0.06, y + 0.03, cz + 0.02 + (rnd() - 0.5) * 0.05, 0, (rnd() - 0.5) * 0.14);
      y += 0.06;
    }
    boxes.push({ min: V(cx + 1.3, 0, cz - 0.42), max: V(cx + 2.26, y, cz + 0.46) });
    rects.push([cx + 1.3, cz - 0.42, cx + 2.26, cz + 0.46, y]);
    kit.contact(cx + 1.78, cz, 1.4, 1.3);
    for (let k = 0; k < 4; k++) solta(M.stone, T.w, T.h, T.d, cx - 1.95 + k * 0.05, 0.4, Z1 - 0.12 - k * 0.075, -0.13 - k * 0.012, 0, 0);
    boxes.push({ min: V(cx - 2.42, 0, Z1 - 0.52), max: V(cx - 1.35, 0.82, Z1) });
    rects.push([cx - 2.42, Z1 - 0.52, cx - 1.35, Z1, 0.82]);
    // o cepo de sentar
    const c = new THREE.Mesh(blocoGeo(0.4, 0.42, 0.36, 251), M.wood);
    c.position.set(cx - 0.1, 0.21, cz - 0.86);
    c.rotation.y = 0.25;
    B.add(c);
    boxes.push({ min: V(cx - 0.35, 0, cz - 1.09), max: V(cx + 0.15, 0.42, cz - 0.63) });
    rects.push([cx - 0.33, cz - 1.07, cx + 0.13, cz - 0.65, 0.42]);
    kit.contact(cx - 0.1, cz - 0.86, 0.8, 0.8);
    // as LASCAS de anos: o montinho embaixo da mesa e o que se espalhou
    for (let k = 0; k < 46; k++) {
      const perto = k < 26;
      solta(M.stone, 0.04 + rnd() * 0.09, 0.02 + rnd() * 0.04, 0.04 + rnd() * 0.08, cx + 0.2 + (rnd() - 0.5) * (perto ? 1.1 : 2.6), perto ? 0.02 + rnd() * 0.07 : 0.012, cz - (perto ? 0.42 + rnd() * 0.32 : 0.5 + rnd() * 1.0), rnd() * 0.5, rnd() * 3);
    }
  }

  // ══ 8 · A MESA DE TRIAGEM e o CARRINHO: as tábuas que faltam guardar (lisas para cima só na borda: viradas de bruços) ══
  {
    const [x0, z0, x1, z1] = [-5.5, -7.1, -4.4, -4.5];
    for (const z of [z0 + 0.3, z1 - 0.3]) peca(M.dressed, x0 + 0.14, 0, z - 0.14, x1 - 0.14, 0.7, z + 0.14);
    peca(M.dressed, x0, 0.7, z0, x1, 0.82, z1);
    boxes.push({ min: V(x0, 0, z0), max: V(x1, 0.82, z1) });
    rects.push([x0, z0, x1, z1, 0.82]);
    kit.contact((x0 + x1) / 2, (z0 + z1) / 2, 1.9, 3.4);
    const pilha = (x: number, z: number, n: number, y: number, ry = 0) => {
      for (let k = 0; k < n; k++) solta(M.stone, T.h, 0.052, T.w, x + (rnd() - 0.5) * 0.07, y + 0.028 + k * 0.056, z + (rnd() - 0.5) * 0.07, 0, ry + (rnd() - 0.5) * 0.16);
      boxes.push({ min: V(x - 0.5, y, z - 0.5), max: V(x + 0.5, y + n * 0.056, z + 0.5) });
    };
    pilha(-4.97, -6.62, 9, 0.82);
    pilha(-4.93, -5.7, 4, 0.82, 0.08);
    solta(M.stone, T.h, T.d, T.w * 0.7, -4.97, 0.86, -4.86, 0, 0.12);
    boxes.push({ min: V(-5.5, 0.82, -5.25), max: V(-4.4, 0.9, -4.5) });
    // o CARRINHO: o estrado, as duas rodas, os varais no chão; carregado de tábuas em pé
    const [cx, cz, yaw] = [5.6, -12.6, 0.5];
    const g = new THREE.Group();
    const poe = (mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, rx = 0, rz = 0) => {
      const m = new THREE.Mesh(caixaM(w, h, d, x * 7 + z * 3 + 11), mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, 0, rz);
      g.add(m);
    };
    for (const z of [-0.33, 0, 0.33]) poe(M.wood, 1.35, 0.06, 0.31, 0, 0.5, z);
    poe(M.wood, 0.06, 0.62, 0.98, 0.66, 0.82, 0);
    for (const q of [-1, 1]) {
      poe(M.wood, 0.95, 0.06, 0.06, -1.06, 0.36, q * 0.36, 0, 0.3);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.045, 4, 14), M.wood);
      r.position.set(0.15, 0.35, q * 0.56);
      g.add(r);
      for (let k = 0; k < 3; k++) {
        const e = new THREE.Mesh(caixaM(0.6, 0.05, 0.04, k), M.wood);
        e.position.set(0.15, 0.35, q * 0.56);
        e.rotation.z = (k * Math.PI) / 3 + 0.2;
        g.add(e);
      }
    }
    poe(M.iron, 0.06, 0.06, 1.2, 0.15, 0.35, 0);
    for (let k = 0; k < 6; k++) poe(M.stone, 0.052, T.h, T.w, 0.56 - k * 0.075, 0.94, (rnd() - 0.5) * 0.05, 0, 0.12 + rnd() * 0.03);
    g.position.set(cx, 0, cz);
    g.rotation.y = yaw;
    B.addGroup(g);
    boxes.push({ min: V(cx - 1.55, 0, cz - 0.95), max: V(cx + 0.95, 1.4, cz + 1.1) });
    rects.push([cx - 1.55, cz - 0.82, cx + 0.9, cz + 1.1]);
    kit.contact(cx, cz, 2.3, 2.0);
  }

  // ══ 9 · O DESGASTE e as MANCHAS: o caminho do arquivista (a entrada → a estante → a porta; → a escada; a bancada), a fuligem em cima das tochas ══
  {
    const n0 = kit.group.children.length;
    kit.wear([[0, -3.3], [0, -9.0], [0, -15.2]], 1.5);
    kit.wear([[-0.4, -10.4], [-4.6, -12.6], [X0 + 0.7, -13.0]], 1.25);
    kit.wear([[0.6, -5.5], [5.0, -8.4], [8.2, -8.9]], 1.15);
    kit.wear([[-1.2, -3.4], [-4.6, -1.9]], 1.0);
    kit.wear([[-2.6, -15.9], [2.9, -15.9]], 1.0);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true;
    for (const [x, y, z, nx, nz] of [[-4.12, 3.3, Z0, 0, 1], [3.6, 6.3, Z0, 0, 1], [X1, 3.1, -0.45, -1, 0], [X0, 3.1, -15.6, 1, 0], [-5.35, 3.35, Z1, 0, -1]] as const) kit.soot(x, y, z, nx, nz, 0.9, 1.5).userData.merge = true;
    // as teias nas quinas dos nichos em que ninguém mexe
    for (const [x, y, z, nx, nz, f] of [[X1 - prof, 6.2, -1.45, -1, 0, false], [X0 + prof, 7.1, -9.6, 1, 0, true], [-7.9, 5.3, Z0 + prof, 0, 1, false], [-3.0, 5.0, Z1 - prof, 0, -1, true]] as const) kit.web(x, y, z, nx, nz, f, 0.8).userData.merge = true;
  }
  // O PÓ da pedra no ar, só onde há luz: na frente da estante e em cima da bancada
  fineDust(kit.group, V(0, 6.6, -15.2), V(0, 0.4, -15.2), 2.6, 2.8, 170, 0xe8d8b8, 0.6);
  fineDust(kit.group, V(-5.35, 3.4, -1.2), V(-5.35, 0.3, -1.2), 1.0, 1.4, 90, 0xe8d8b8, 0.7);
}
