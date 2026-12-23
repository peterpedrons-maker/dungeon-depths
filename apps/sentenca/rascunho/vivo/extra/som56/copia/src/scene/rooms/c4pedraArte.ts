// A ARTE DA s9 «A PEDRA MAIS VELHA» (cenógrafo, DESIGN.md §255): o que é só lugar, fora do puzzle. A sala chama `artePedra` antes do `B.flush`.
// O LUGAR: a sala mais velha do templo, que a caverna engoliu primeiro. Do templo de antes sobrou o CHÃO de lajes da cela (gasto, com lajes
// faltando, a borda leste roída), o pé das paredes dela (o norte e o sul em degraus, quebrados), uns blocos caídos e, de pé, só o ARCO da porta:
// a forma mais velha, dois pilares de três blocos enormes e a VERGA monolítica, rachada no meio e um tico cedida. Dentro do que foi a cela, no
// estrado, a PEDRA MAIS VELHA: a pedra mais gasta do jogo (o alto arredondado pelo tempo, as quinas comidas), lida pelo braseiro. A parede sul é a
// fachada da sala de depois (a cantaria da porta do balcão, com os registros); o resto é a rocha da caverna, em folhas. O 2º furo pinga a chuva no
// chão do caminho antes do arco: a mancha úmida, o limo em volta, a crosta de cristal na boca do poço. No fundo do vão atrás da pedra, o NICHO do
// segredo ganhou a moldura de cantaria (o fundo lavrado: a lei perdida se lê na pedra lisa).
// Nada aqui é casa: nenhuma pedra clara solta, nenhuma escrita, nada pendurado; nada entre o patamar e a pedra (a vista pelo arco e os arremessos),
// nada na frente dos registros nem da porta; o cristal fica longe das palavras; toda massa tem colisão (`rects` do jogador, `boxes` do dado).
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { blocoGeo, uvMetros, type C4Mats } from './c4kit';
import { mergeInto, noise3, rockSheet } from '../rocha'; // (mergeInto: as lajes da cela)
import { stainTexture } from '../textures';
import { criaLuzFria } from '../luzfria';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export interface ArtePedra {
  kit: Kit;
  B: Batch;
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  pat: { x0: number; z0: number; x1: number; z1: number; y: number };
  escX0: number; // o pé dos degraus do patamar
  arco: { x: number; z0: number; z1: number; h: number; w: number };
  estrado: { x0: number; z0: number; x1: number; z1: number; y: number };
  pedra: { x0: number; x1: number; z0: number; z1: number; h: number };
  nicho: { z0: number; z1: number; prof: number; h: number };
  vao: { x0: number; z0: number; x1: number; z1: number };
  furo: { x: number; z: number; r: number };
  porta: { x: number; vao: [number, number] };
  longe: [number, number, number, number][]; // (as palavras: o cristal fica longe)
}

// A PEDRA MAIS GASTA DO JOGO (w em x, h, d em z; o meio na origem; a face leste, x = +w/2, é a da pergunta e fica PLANA onde ela está): o alto
// arredondado pelo tempo (mais baixo nas pontas, em crista), as quatro arestas em pé comidas em curva, uma lasca grande no alto do canto de trás e
// as costas e os lados com o grão mole. Tudo para DENTRO da caixa (a colisão e a mira não mudam).
export function pedraGasta(w: number, h: number, d: number, seed: number) {
  const g = new THREE.BoxGeometry(w, h, d, 2, 10, 10);
  const p = g.attributes.position as THREE.BufferAttribute;
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;
  const R = 0.16; // o raio das arestas em pé
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    // as arestas em pé: o canto vira curva
    const cx = Math.sign(x) * (hw - R);
    const cz = Math.sign(z) * (hd - R);
    if (Math.abs(x) > hw - R && Math.abs(z) > hd - R) {
      const dx = x - cx;
      const dz = z - cz;
      const L = Math.hypot(dx, dz) || 1;
      const k = Math.min(1, R / L);
      x = cx + dx * k;
      z = cz + dz * k;
    }
    // o alto em crista (mais baixo nas pontas e nas bordas), a partir de 0,4 m do topo
    const top = Math.max(0, (y - (hh - 0.45)) / 0.45);
    if (top > 0) {
      const u = z / hd;
      const v = x / hw;
      const n = noise3(x * 3.1, 0.5, z * 3.1, seed) - 0.5;
      let baixa = 0.2 * u * u * u * u + 0.07 * v * v + 0.025 * n;
      // a lasca do canto de trás (o noroeste), funda
      const lx = (x + hw) / 0.5;
      const lz = (z + hd) / 0.8;
      if (lx < 1 && lz < 1) baixa += 0.22 * (1 - lx) * (1 - lz);
      y -= Math.max(0, baixa) * top * top;
    }
    // as costas e os lados: o grão mole (só para dentro), nunca na face da pergunta
    if (x < hw - 0.02) {
      const n = Math.abs(noise3(x * 2.3, y * 2.3, z * 2.3, seed + 7) - 0.5) * 0.06;
      if (Math.abs(z) > hd - 0.01) z -= Math.sign(z) * n;
      else if (x < -hw + 0.01) x += n;
    }
    p.setXYZ(i, x, y, z);
  }
  const g2 = g.toNonIndexed();
  g.dispose();
  g2.computeVertexNormals();
  return uvMetros(g2, seed);
}

export function artePedra(o: ArtePedra) {
  const { kit, B, M, boxes, rects, H } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  const A = o.arco;
  let s = 9901;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  const bloco = (w: number, h: number, d: number, seed: number, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0, mat: THREE.Material = M.dressed) => {
    const m = new THREE.Mesh(blocoGeo(w, h, d, seed), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    B.add(m);
  };

  // ══ O ARCO SOZINHO: a forma mais velha. Cada pilar: o plinto, três blocos enormes um em cima do outro (um tico desencontrados) e o cepo; em
  // cima, a VERGA de uma pedra só, rachada no meio e cedida (as duas metades se apoiam uma na outra) ══
  const PW = A.w + 0.04; // (um palmo a mais que o pilar do graybox: a sala aumentou a caixa junto)
  for (const [k, z] of [A.z0, A.z1].entries()) {
    bloco(PW + 0.26, 0.32, PW + 0.26, 9911 + k, A.x, 0.16, z);
    const alt = [1.62, 1.78, 1.48];
    let y = 0.32;
    alt.forEach((h, j) => {
      const dz = (rnd() - 0.5) * 0.05;
      const dx = (rnd() - 0.5) * 0.05;
      bloco(PW - Math.abs(dx) * 2, h - 0.012, PW - Math.abs(dz) * 2, 9921 + k * 7 + j, A.x + dx, y + h / 2, z + dz, (rnd() - 0.5) * 0.06);
      y += h;
    });
    // o cepo (o capitel mais velho: uma laje que alarga), um dedo abaixo da verga
    bloco(PW + 0.18, A.h - y, PW + 0.18, 9931 + k, A.x, (y + A.h) / 2, z);
    kit.contact(A.x, z, PW + 1.3, PW + 1.3);
  }
  {
    // a verga: duas metades (a racha no meio), cada uma cedida 2 cm na ponta de dentro
    const z0 = A.z0 - A.w / 2 - 0.18;
    const z1 = A.z1 + A.w / 2 + 0.18;
    const zm = (z0 + z1) / 2 + 0.12;
    const vh = 0.6;
    for (const [a, b, sg] of [[z0, zm, 1], [zm, z1, -1]] as const) {
      const L = b - a - 0.015;
      bloco(A.w + 0.06, vh, L, 9941 + sg, A.x, A.h + vh / 2 - 0.012, (a + b) / 2, 0, sg * 0.012);
    }
  }
  // a SOLEIRA do arco: a laje que ficou embaixo dele, gasta no meio (rente ao chão)
  {
    const m = new THREE.Mesh(blocoGeo(PW + 0.2, 0.05, A.z1 - A.z0 - PW, 9951), M.dressed);
    m.position.set(A.x, 0.0, (A.z0 + A.z1) / 2);
    B.add(m);
  }

  // ══ O CHÃO DA CELA (o templo de antes): lajes gastas e desencontradas, com as que faltam (a rocha aparece); a borda leste roída, um pouco além do
  // arco. Planos rente ao chão: nada em que se tropece ══
  const CZ0 = -12.9;
  const CZ1 = -3.1;
  {
    const lajes: THREE.BufferGeometry[] = [];
    const T2 = 4.8;
    let z = CZ0;
    let row = 0;
    while (z < CZ1 - 0.2) {
      const dz = Math.min(0.62 + rnd() * 0.3, CZ1 - z);
      // até onde a fileira vai, a leste (mais longe no meio, onde se passava pelo arco)
      const meio = 1 - Math.abs((z + dz / 2 - (CZ0 + CZ1) / 2) / ((CZ1 - CZ0) / 2));
      const xFim = A.x + 0.4 + meio * 1.6 + (rnd() - 0.5) * 0.7;
      let x = X0 + (row % 2 ? 0.3 : 0);
      while (x < xFim - 0.25) {
        const dx = Math.min(0.75 + rnd() * 0.5, xFim - x);
        const falta = rnd() < (x > A.x ? 0.3 : 0.08); // (a laje que falta)
        if (!falta) {
          const j = 0.025; // a junta
          const P = [V(x + j, 0, z + j), V(x + dx - j, 0, z + j), V(x + dx - j, 0, z + dz - j), V(x + j, 0, z + dz - j)].map((q) => q.add(V((rnd() - 0.5) * 0.04, 0.006 + rnd() * 0.004, (rnd() - 0.5) * 0.04)));
          const pos: number[] = [];
          const uv: number[] = [];
          for (const [a, b, c] of [[0, 2, 1], [0, 3, 2]])
            for (const q of [P[a], P[b], P[c]]) {
              pos.push(q.x, q.y, q.z);
              uv.push(q.x / T2, -q.z / T2);
            }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
          g.computeVertexNormals();
          lajes.push(g);
        }
        x += dx;
      }
      z += dz;
      row++;
    }
    const m = mergeInto(lajes, M.slabs);
    m.userData.noCollide = true;
    m.userData.noPlan = true;
    kit.group.add(m);
  }

  // ══ O PÉ DAS PAREDES DA CELA: o norte e o sul em fiadas que acabam em degrau (mais altas junto da rocha, rentes perto do arco), e as pontas da
  // parede do arco só nos cantos (entre elas e os pilares, 1,8 m livres: passa-se em volta do arco) ══
  const fiada = (eixo: 'x' | 'z', a0: number, a1: number, c: number, alto: (t: number) => number, seed: number) => {
    let a = a0;
    let k = 0;
    while (a < a1 - 0.2) {
      const L = Math.min(0.85 + rnd() * 0.5, a1 - a);
      const n = Math.max(0, Math.round(alto((a + L / 2 - a0) / (a1 - a0))));
      for (let j = 0; j < n; j++) {
        const h = 0.44;
        const dd = 0.3 + (rnd() - 0.5) * 0.04;
        const y = j * 0.45 + h / 2;
        // (caixas simples: baixas e gastas, a quina chanfrada não se vê; o desenho fica leve)
        if (eixo === 'x') B.stone(L - 0.02, h, dd, M.dressed, a + L / 2, y, c + (rnd() - 0.5) * 0.03);
        else B.stone(dd, h, L - 0.02, M.dressed, c + (rnd() - 0.5) * 0.03, y, a + L / 2);
        void seed;
      }
      if (n > 0) {
        const top = n * 0.45;
        if (eixo === 'x') {
          boxes.push({ min: V(a, 0, c - 0.17), max: V(a + L, top, c + 0.17) });
          rects.push([a, c - 0.17, a + L, c + 0.17]);
        } else {
          boxes.push({ min: V(c - 0.17, 0, a), max: V(c + 0.17, top, a + L) });
          rects.push([c - 0.17, a, c + 0.17, a + L]);
        }
      }
      a += L;
      k++;
    }
  };
  fiada('x', X0, A.x - 0.5, CZ0 + 0.15, (t) => 4.2 - t * 3.4 + (rnd() < 0.3 ? -1 : 0), 9961);
  fiada('x', X0, A.x - 0.9, CZ1 - 0.15, (t) => 3.6 - t * 3.0 + (rnd() < 0.3 ? -1 : 0), 9971);
  fiada('z', CZ0, CZ0 + 1.2, A.x, () => 1, 9981);
  fiada('z', CZ1 - 1.2, CZ1, A.x, () => 1, 9985);
  for (const z of [CZ0 + 0.15, CZ1 - 0.15]) kit.contact((X0 + A.x) / 2 - 0.4, z, A.x - X0, 0.9);

  // ══ OS BLOCOS CAÍDOS (da parede do arco): grandes, deitados de través, longe do caminho do patamar ao arco e do caminho até a porta ══
  const caido = (w: number, h: number, d: number, seed: number, x: number, z: number, ry: number, rx = 0, rz = 0) => {
    bloco(w, h, d, seed, x, h / 2 - 0.04, z, ry, rx, rz);
    const c = Math.abs(Math.cos(ry));
    const sn = Math.abs(Math.sin(ry));
    const hx = (w * c + d * sn) / 2;
    const hz = (w * sn + d * c) / 2;
    boxes.push({ min: V(x - hx, 0, z - hz), max: V(x + hx, h, z + hz) });
    rects.push([x - hx, z - hz, x + hx, z + hz]);
    kit.contact(x, z, 2 * hx + 0.7, 2 * hz + 0.7);
  };
  caido(1.5, 0.62, 0.66, 9991, -5.0, -13.9, 0.45, 0, 0.04);
  caido(0.9, 0.5, 0.6, 9993, -3.8, -14.9, -0.3);
  caido(1.3, 0.6, 0.62, 9995, -5.4, -1.7, -0.6, 0.03);

  // ══ A ROCHA DA CAVERNA nas paredes de rocha (o norte, o oeste e o leste), em folhas um palmo à frente do bloco; a sul é a cantaria da sala de
  // depois (a porta do balcão). Folgas: o vão atrás da pedra e o nicho (a parede lisa), o patamar e a entrada ══
  {
    const rochas: THREE.BufferGeometry[] = [];
    const prende = (lu: number, lv: number) => (u: number, t: number) => Math.min(1, u / 0.7, (lu - u) / 0.7, t / 0.6 + 0.1, (lv - t) / 0.6);
    rochas.push(
      rockSheet({ origin: V(X0, 0, Z0 + 0.1), u: V(1, 0, 0), v: V(0, 1, 0), lu: X1 - X0, lv: H, cell: 1.0, amp: 0.26, freq: 0.55, seed: 9401, pin: prende(X1 - X0, H) }),
      rockSheet({ origin: V(X0 + 0.1, 0, Z1), u: V(0, 0, -1), v: V(0, 1, 0), lu: Z1 - Z0, lv: H, cell: 1.0, amp: 0.26, freq: 0.55, seed: 9402, pin: prende(Z1 - Z0, H), skip: (p) => p.z > o.vao.z0 - 0.5 && p.z < o.vao.z1 + 0.5 && p.y < o.nicho.h + 1.2 }),
      rockSheet({ origin: V(X1 - 0.1, 0, Z0), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0, lv: H, cell: 1.0, amp: 0.26, freq: 0.55, seed: 9403, pin: prende(Z1 - Z0, H), skip: (p) => p.z > o.pat.z0 - 0.4 && p.z < o.pat.z1 + 0.4 && p.y < o.pat.y + 3.4 }),
    );
    // (no lote da rocha das paredes: o mesmo desenho)
    for (const g of rochas) B.add(new THREE.Mesh(g, M.rock));
    // (a rocha sai até ~0,32 m da parede: o jogador e o dado batem nela, não na parede de trás; as folgas ficam como eram)
    const t = 0.32;
    const td = 0.46; // (o dado: a rocha sai até ~0,45 m onde ela incha)
    boxes.push({ min: V(X0, 0, Z0), max: V(X1, H, Z0 + td) });
    rects.push([X0, Z0, X1, Z0 + t]);
    for (const [za, zb] of [[Z0, o.vao.z0 - 0.5], [o.vao.z1 + 0.5, Z1]]) {
      boxes.push({ min: V(X0, 0, za), max: V(X0 + td, H, zb) });
      rects.push([X0, za, X0 + t, zb]);
    }
    boxes.push({ min: V(X0, o.nicho.h + 1.2, o.vao.z0 - 0.5), max: V(X0 + td, H, o.vao.z1 + 0.5) });
    // (nas bordas da folga do vão, um palmo para dentro dela: as lascas da beira; o meio do vão fica livre até a lâmpada)
    for (const [za, zb] of [[o.vao.z0 - 0.5, o.vao.z0], [o.vao.z1, o.vao.z1 + 0.5]]) boxes.push({ min: V(X0, 0, za), max: V(X0 + 0.2, o.nicho.h + 1.2, zb) });
    for (const [za, zb] of [[Z0, o.pat.z0 - 0.4], [o.pat.z1 + 0.4, Z1]]) {
      boxes.push({ min: V(X1 - td, 0, za), max: V(X1, H, zb) });
      rects.push([X1 - t, za, X1, zb]);
    }
    boxes.push({ min: V(X1 - td, o.pat.y + 3.4, o.pat.z0 - 0.4), max: V(X1, H, o.pat.z1 + 0.4) });
    // (na folga do patamar e da entrada: um palmo, só para o dado; o jogador entra pelo patamar como antes)
    boxes.push({ min: V(X1 - 0.22, 0, o.pat.z0 - 0.4), max: V(X1, o.pat.y + 3.4, o.pat.z1 + 0.4) });
  }

  // ══ A CANTARIA DA PAREDE SUL (a fachada da sala de depois): o rodapé de blocos e a cornija lá no alto, longe da verga, dos registros e da
  // lanterna ══
  {
    const face = Z1; // (a face da parede da porta, virada para dentro da sala)
    const [v0, v1] = o.porta.vao;
    for (const [a, b] of [[X0 + 0.32, v0 - 0.35], [v1 + 0.35, X1 - 0.32]]) {
      B.stone(b - a, 0.34, 0.12, M.dressed, (a + b) / 2, 0.17, face - 0.06);
      boxes.push({ min: V(a, 0, face - 0.12), max: V(b, 0.34, face) });
      rects.push([a, face - 0.12, b, face]);
    }
    B.stone(X1 - X0 - 0.64, 0.3, 0.24, M.dressed, (X0 + X1) / 2, 6.35, face - 0.12);
    B.stone(X1 - X0 - 0.64, 0.12, 0.14, M.dressed, (X0 + X1) / 2, 6.14, face - 0.07);
    boxes.push({ min: V(X0, 6.08, face - 0.24), max: V(X1, 6.5, face) });
  }

  // ══ O NICHO DO SEGREDO: a moldura de cantaria (as ombreiras, a verga, a soleira), rente à rocha lisa do vão. O fundo é lavrado (a sala põe o
  // bloco de trás na pedra lavrada): a lei perdida e o desenho se leem na pedra lisa, à luz da lâmpada ══
  {
    const N = o.nicho;
    const xa = X0;
    const fora = 0.1;
    for (const [za, zb] of [[N.z0 - 0.13, N.z0], [N.z1, N.z1 + 0.13]]) {
      bloco(fora + 0.02, N.h + 0.02, zb - za, 9501 + Math.round(za), xa + fora / 2 - 0.01, (N.h + 0.02) / 2, (za + zb) / 2);
      boxes.push({ min: V(xa, 0, za), max: V(xa + fora, N.h, zb) });
      rects.push([xa, za, xa + fora, zb]);
    }
    bloco(fora + 0.06, 0.26, N.z1 - N.z0 + 0.4, 9505, xa + fora / 2 + 0.01, N.h + 0.13, (N.z0 + N.z1) / 2);
    boxes.push({ min: V(xa, N.h, N.z0 - 0.2), max: V(xa + fora + 0.04, N.h + 0.26, N.z1 + 0.2) });
    bloco(N.prof + 0.1, 0.04, N.z1 - N.z0, 9507, xa - N.prof / 2 + 0.04, 0.01, (N.z0 + N.z1) / 2);
  }

  // ══ O DESGASTE: o caminho de quem entrou (a entrada → os degraus → o furo → o arco → a pedra; e dos degraus à porta do balcão); as sombras de
  // contato do estrado e da pedra ══
  {
    const n0 = kit.group.children.length;
    kit.wear([[X1 - 0.2, (o.pat.z0 + o.pat.z1) / 2], [o.pat.x0 + 0.2, (o.pat.z0 + o.pat.z1) / 2]], 1.1, o.pat.y);
    kit.wear([[o.escX0 - 0.2, -8.0], [o.furo.x, -8.1], [A.x + 0.8, -8.0], [o.estrado.x1 + 0.3, -8.0]], 1.25);
    kit.wear([[o.escX0 - 0.3, -7.4], [o.porta.x + 0.4, -2.2], [o.porta.x, Z1 - 0.6]], 1.0);
    for (const c of kit.group.children.slice(n0)) c.userData.merge = true; // (um desenho só)
    kit.contact((o.estrado.x0 + o.estrado.x1) / 2, (o.estrado.z0 + o.estrado.z1) / 2, o.estrado.x1 - o.estrado.x0 + 0.9, o.estrado.z1 - o.estrado.z0 + 0.9);
    kit.contact((o.pedra.x0 + o.pedra.x1) / 2, (o.pedra.z0 + o.pedra.z1) / 2, o.pedra.x1 - o.pedra.x0 + 0.5, o.pedra.z1 - o.pedra.z0 + 0.4, o.estrado.y);
  }

  // ══ O FURO PINGA: a chuva que desce pelo poço molha o chão do caminho (a mancha úmida) e seca em CRISTAL na boca do poço (só ali: um cacho
  // solto numa parede, visto do patamar, lia como um pontinho perdido); longe de tudo o que se lê ══
  {
    const F = o.furo;
    const d1 = kit.decal(1.6, 1.6, 'damp', () => stainTexture('damp'), F.x + 0.15, 0.012, F.z - 0.1, -Math.PI / 2, 0, 0.7);
    d1.userData.merge = true;
    // o limo no pé da rocha do norte (a umidade sobe do chão) e nos cantos
    for (const [x, z, nx, nz] of [[-9.0, Z0 + 0.12, 0, 1], [6.5, Z0 + 0.12, 0, 1], [X0 + 0.12, -14.0, 1, 0]] as const) {
      const d = kit.damp(x, 0.7, z, nx, nz, 1.5);
      d.userData.merge = true;
    }
    const lf = criaLuzFria({ seed: 9431, longe: o.longe });
    lf.cacho(V(F.x + F.r + 0.12, H + 0.02, F.z + 0.18), V(0, -1, 0), 0.32, { quantos: 4, abre: 0.6 });
    lf.crosta(V(F.x - F.r - 0.1, H + 0.01, F.z - 0.25), V(F.x + 0.1, H + 0.01, F.z - F.r - 0.12), V(0, -1, 0), { tam: 0.07 });
    lf.crosta(V(F.x - 0.2, H + 0.01, F.z + F.r + 0.1), V(F.x + F.r + 0.05, H + 0.01, F.z + 0.35), V(0, -1, 0), { tam: 0.06 });
    for (const m of lf.malhas()) kit.group.add(m);
  }
}
