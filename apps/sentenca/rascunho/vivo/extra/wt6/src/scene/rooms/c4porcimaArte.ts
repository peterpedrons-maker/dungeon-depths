// A ARTE DA s6 «POR CIMA DAS CASAS» (cenógrafo, DESIGN.md §251): o que é só lugar, fora do puzzle. A sala chama `arteOficina` antes do `B.flush`.
// O LUGAR: a oficina onde os Contáveis separavam as pedras das casas, pendurada no teto da caverna, por cima da praça. Foi construída até a
// cornija (as pilastras, a cantaria); dali para cima é a rocha da caverna, de onde pinga a luz fria. Quatro LUGARES de trabalho iguais (cada um com
// a laje clara e gasta onde alguém ficou de pé ou sentado, anos a fio): três com o eco trabalhando e um vazio, o banco do guincho na beira da laje,
// com as coisas de quem foi chamado (a corda enrolada, as luvas, a bilha, a corda amarrada no anel). O CABIDE é guarda: uma régua de
// parede, nenhuma laje embaixo, e a marca clara na parede suja onde outra tábua já ficou. A LAJE PARTIDA: as rachas em volta da boca, a laje
// quebrada por baixo, e o quente da cidade subindo por ela.
// Nada aqui é casa, nada brilha como o puzzle (nenhum gancho a mais, nenhuma pedra lavrada solta, nenhuma escrita), nada passa entre o chão e os
// ganchos e nichos, e toda massa tem colisão (`rects` do jogador, `boxes` do dado).
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box, Rect } from '../types';
import { caixaM, pilastra, type C4Mats } from './c4kit';
import { mergeInto, rockSheet } from '../rocha';
import { crackTexture } from '../textures';

export const CORNIJA = 4.6; // (a altura da cornija: a cantaria até aqui, a rocha da caverna em cima)

export interface ArteOficina {
  kit: Kit;
  B: Batch;
  BF: Batch; // (o que fica embaixo do chão, na boca: `noPlan`)
  M: C4Mats;
  boxes: Box[];
  rects: Rect[];
  caixa: { X0: number; X1: number; Z0: number; Z1: number };
  H: number;
  laje: { x0: number; z0: number; x1: number; z1: number; borda: number };
  banco: { x: number; z: number; postes: number; trave: number }; // (o banco vazio; o x dos postes do guincho; a altura da trave)
  roldana: { x: number; y: number; z: number };
  corda: THREE.Material;
  lugares: [number, number, number, number][]; // (x, z, largura em x, fundo em z) da laje gasta de cada lugar
  postos: [number, number, number, number][]; // (x, z da parede, nx, nz para dentro) dos três postos com eco: o tapume atrás de cada um
}

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// uma corda (ou haste) reta de `a` a `b`, de seção `r`
function fio(B: Batch, mat: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, r: number) {
  const d = b.clone().sub(a);
  const m = new THREE.Mesh(new THREE.BoxGeometry(r, d.length(), r), mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  B.add(m);
}

export function arteOficina(o: ArteOficina) {
  const { kit, B, BF, M, boxes, rects, H } = o;
  const { X0, X1, Z0, Z1 } = o.caixa;
  const L = o.laje;
  let s = 7717;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;

  // ══ A ARQUITETURA: as pilastras entre os lugares, a cornija em volta e, em cima dela, a ROCHA da caverna (a oficina foi erguida até ali) ══
  const pil = (x: number, z: number, nx: number, nz: number) => {
    pilastra(B, M, x, z, nx, nz, CORNIJA, { boxes });
    const hw = 0.42;
    if (Math.abs(nz) > 0.5) rects.push([x - hw, Math.min(z, z + nz * 0.32), x + hw, Math.max(z, z + nz * 0.32)]);
    else rects.push([Math.min(x, x + nx * 0.32), z - hw, Math.max(x, x + nx * 0.32), z + hw]);
  };
  // (o norte: entre o patamar e quem escolhe, entre quem escolhe e quem conta, no canto; o leste: no canto, entre quem pega e a porta, e dois
  // no trecho livre; o sul: dos dois lados do cabide; o oeste: no trecho livre, ao lado da laje)
  for (const x of [-5.3, 0.75, 7.0]) pil(x, Z0, 0, 1);
  for (const z of [-14.2, -10.05, -4.6, -1.7]) pil(X1, z, -1, 0);
  for (const x of [-6.6, 2.4, 6.2]) pil(x, Z1, 0, -1);
  for (const z of [-10.4, -6.2, -2.2]) pil(X0, z, 1, 0);
  // a cornija (a faixa de pedra lavrada que corre as quatro paredes) e o dado bate nela
  const C = CORNIJA;
  const cor = (x0: number, z0: number, x1: number, z1: number) => {
    B.stone(x1 - x0, 0.26, z1 - z0, M.dressed, (x0 + x1) / 2, C + 0.13, (z0 + z1) / 2);
    boxes.push({ min: V(x0, C, z0), max: V(x1, C + 0.26, z1) });
  };
  cor(X0, Z0, X1, Z0 + 0.34);
  cor(X0, Z1 - 0.34, X1, Z1);
  cor(X0, Z0 + 0.34, X0 + 0.34, Z1 - 0.34);
  cor(X1 - 0.34, Z0 + 0.34, X1, Z1 - 0.34);
  // a rocha em cima da cornija (as folhas deformadas da caverna, um palmo à frente da cantaria, presas nas quinas e na cornija)
  const rochas: THREE.BufferGeometry[] = [];
  const lv = H - C - 0.2;
  const prende = (lu: number) => (u: number, t: number) => Math.min(1, u / 0.6, (lu - u) / 0.6, t / 0.5 + 0.15);
  rochas.push(
    rockSheet({ origin: V(X0, C + 0.2, Z0 + 0.12), u: V(1, 0, 0), v: V(0, 1, 0), lu: X1 - X0, lv, amp: 0.24, freq: 0.75, seed: 6611, pin: prende(X1 - X0) }),
    rockSheet({ origin: V(X1, C + 0.2, Z1 - 0.12), u: V(-1, 0, 0), v: V(0, 1, 0), lu: X1 - X0, lv, amp: 0.24, freq: 0.75, seed: 6612, pin: prende(X1 - X0) }),
    rockSheet({ origin: V(X0 + 0.12, C + 0.2, Z1), u: V(0, 0, -1), v: V(0, 1, 0), lu: Z1 - Z0, lv, amp: 0.24, freq: 0.75, seed: 6613, pin: prende(Z1 - Z0) }),
    rockSheet({ origin: V(X1 - 0.12, C + 0.2, Z0), u: V(0, 0, 1), v: V(0, 1, 0), lu: Z1 - Z0, lv, amp: 0.24, freq: 0.75, seed: 6614, pin: prende(Z1 - Z0) }),
  );
  kit.group.add(mergeInto(rochas, M.rock));

  // ══ A LAJE PARTIDA: as rachas no chão em volta da boca; por baixo, a laje quebrada em dentes (não um poço de tijolo) ══
  for (let i = 0; i < 9; i++) {
    const lado = i % 4;
    const t = rnd();
    const b = L.borda;
    const x = lado === 0 ? L.x0 - b : lado === 1 ? L.x1 + b : L.x0 + t * (L.x1 - L.x0);
    const z = lado === 2 ? L.z0 - b : lado === 3 ? L.z1 + b : L.z0 + t * (L.z1 - L.z0);
    const ang = lado === 0 ? Math.PI : lado === 1 ? 0 : lado === 2 ? Math.PI / 2 : -Math.PI / 2;
    const len = 0.6 + rnd() * 0.7;
    const a = ang + (rnd() - 0.5) * 0.8;
    const d = kit.decal(len, 0.32, 'c4s6racha', crackTexture, x + Math.cos(a) * len * 0.5, 0.011, z - Math.sin(a) * len * 0.5, -Math.PI / 2, 0, a);
    d.userData.merge = true;
  }
  {
    // os dentes da laje quebrada, por dentro da boca, abaixo do meio-fio (a laje tinha 0,7 m: a cantaria em cima, o cascalho embaixo)
    const dentes: [number, number, number, number][] = []; // x, z, w (ao longo), lado
    for (let lado = 0; lado < 4; lado++) {
      const ao = lado < 2 ? [L.x0, L.x1] : [L.z0, L.z1];
      let a = ao[0];
      while (a < ao[1] - 0.2) {
        const w = 0.35 + rnd() * 0.55;
        dentes.push([a + w / 2, lado, Math.min(w, ao[1] - a), 0]);
        a += w + rnd() * 0.3;
      }
    }
    for (const [c, lado, w] of dentes) {
      const fora = 0.06 + rnd() * 0.22; // (o quanto o dente sai para dentro da boca)
      const hh = 0.25 + rnd() * 0.35;
      const y = -0.12 - hh / 2 - rnd() * 0.2;
      const g = caixaM(lado < 2 ? w : fora * 2, hh, lado < 2 ? fora * 2 : w, Math.floor(c * 31) + lado);
      const m = new THREE.Mesh(g, M.rock);
      if (lado === 0) m.position.set(c, y, L.z0);
      if (lado === 1) m.position.set(c, y, L.z1);
      if (lado === 2) m.position.set(L.x0, y, c);
      if (lado === 3) m.position.set(L.x1, y, c);
      m.rotation.set((rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.25);
      BF.add(m);
    }
  }

  // ══ OS QUATRO LUGARES: a laje clara e gasta onde alguém trabalhou (a mesma nos quatro: o banco vazio é um lugar como os outros) ══
  for (const [x, z, w, d] of o.lugares) {
    B.stone(w, 0.014, d, M.collar, x, 0.007, z);
    kit.contact(x, z, w * 0.9, d * 0.9);
  }
  // O TAPUME de cada posto de trabalho: as tábuas escuras encostadas na parede atrás do eco (o fundo do posto; a madeira da oficina, não um nicho
  // de pedra: nada aqui imita o berço de uma casa). Os pontos claros do eco se leem contra ele; a tábua com a frase pende logo acima
  {
    const tap = (M.woodV as THREE.MeshLambertMaterial).clone();
    tap.color = new THREE.Color(0xd0c8be); // (um tom abaixo da madeira da obra; a cor vira linear: 0xd0 ≈ 0,63)
    for (const [cx, cz, nx, nz] of o.postos) {
      const ao = Math.abs(nz) > 0.5; // (a parede corre em x)
      const W = 1.7;
      const add = (w: number, h: number, d: number, mat: THREE.Material, u: number, y: number, fora: number) => {
        const m = new THREE.Mesh(caixaM(ao ? w : d, h, ao ? d : w, Math.floor((cx + cz) * 13)), mat);
        m.position.set(ao ? cx + u : cx + nx * fora, y, ao ? cz + nz * fora : cz + u);
        B.add(m);
      };
      // (tábuas soltas de alturas desiguais, encostadas, sem esteio nem travessa: um tapume, não uma porta)
      const n = 6;
      for (let k = 0; k < n; k++) {
        const h = 1.45 + rnd() * 0.4;
        add(W / n - 0.025, h, 0.045 + (k % 2) * 0.015, tap, -W / 2 + (k + 0.5) * (W / n), 0.4 + h / 2, 0.03 + (k % 2) * 0.008);
      }
      const [ax0, az0, ax1, az1] = ao ? [cx - W / 2 - 0.15, Math.min(cz, cz + nz * 0.12), cx + W / 2 + 0.15, Math.max(cz, cz + nz * 0.12)] : [Math.min(cx, cx + nx * 0.12), cz - W / 2 - 0.15, Math.max(cx, cx + nx * 0.12), cz + W / 2 + 0.15];
      boxes.push({ min: V(ax0, 0, az0), max: V(ax1, 2.27, az1) });
    }
  }

  // ══ O BANCO VAZIO: o sarilho do guincho entre os postes (o tambor com a corda enrolada, a manivela), a corda do tambor à roldana, as luvas no
  // banco, a bilha no pé dele; a ponta da corda amarrada no anel, embaixo da laje (quem descia as pedras parou ali) ══
  {
    const { x: bx, z: bz, postes: px } = o.banco;
    const Y = 0.95;
    const tambor = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.5, 10), M.woodV);
    tambor.rotation.x = Math.PI / 2;
    tambor.position.set(px, Y, bz);
    B.add(tambor);
    const enrolada = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.62, 12), o.corda);
    enrolada.rotation.x = Math.PI / 2;
    enrolada.position.set(px, Y, bz + 0.25);
    B.add(enrolada);
    // a manivela (no norte, por fora do poste)
    B.stone(0.05, 0.05, 0.16, M.iron, px, Y, bz - 0.86);
    B.stone(0.05, 0.42, 0.05, M.iron, px, Y - 0.19, bz - 0.92);
    B.stone(0.05, 0.05, 0.2, M.wood, px, Y - 0.38, bz - 1.0);
    rects.push([px - 0.2, bz - 0.8, px + 0.2, bz + 0.8], [px - 0.08, bz - 1.12, px + 0.08, bz - 0.8]);
    boxes.push({ min: V(px - 0.18, Y - 0.18, bz - 0.8), max: V(px + 0.18, Y + 0.18, bz + 0.8) }, { min: V(px - 0.06, Y - 0.45, bz - 1.12), max: V(px + 0.06, Y + 0.05, bz - 0.8) });
    // a corda do tambor sobe reta, rente ao poste, até a trave, e corre por cima dela até a roldana (nada solto no ar: a cabeça e o dado batem
    // só no que tem caixa)
    const T = o.banco.trave + 0.26;
    fio(B, o.corda, V(px - 0.12, Y + 0.1, bz + 0.3), V(px - 0.12, T, bz + 0.3), 0.035);
    fio(B, o.corda, V(px - 0.12, T, bz + 0.3), V(o.roldana.x + 0.17, T, bz + 0.03), 0.035);
    boxes.push({ min: V(px - 0.16, Y, bz + 0.26), max: V(px - 0.08, T + 0.03, bz + 0.34) }, { min: V(o.roldana.x, T - 0.03, bz - 0.02), max: V(px - 0.08, T + 0.03, bz + 0.34) });
    // as luvas de couro em cima do banco (do lado da corda enrolada, não), e a bilha no chão, ao pé dele
    const couro = new THREE.MeshLambertMaterial({ color: 0x4e3826 });
    for (const [dx, dz, r] of [[-0.06, -0.42, 0.3], [0.1, -0.3, -0.5]] as const) {
      const m = new THREE.Mesh(caixaM(0.11, 0.035, 0.22, 3), couro);
      m.position.set(bx + dx, 0.47, bz + dz);
      m.rotation.y = r;
      B.add(m);
    }
    const barro = new THREE.MeshLambertMaterial({ color: 0x7a4a32 });
    const perfil = [V(0, 0, 0), V(0.1, 0, 0), V(0.13, 0.08, 0), V(0.14, 0.18, 0), V(0.1, 0.28, 0), V(0.05, 0.32, 0), V(0.055, 0.38, 0), V(0.0, 0.38, 0)].map((p) => new THREE.Vector2(p.x, p.y));
    const bilha = new THREE.Mesh(new THREE.LatheGeometry(perfil, 9), barro);
    const jx = bx + 0.55;
    const jz = bz + 0.62;
    bilha.position.set(jx, 0, jz);
    B.add(bilha);
    kit.contact(jx, jz, 0.4, 0.4);
    rects.push([jx - 0.16, jz - 0.16, jx + 0.16, jz + 0.16]);
    boxes.push({ min: V(jx - 0.14, 0, jz - 0.14), max: V(jx + 0.14, 0.38, jz + 0.14) });
    // a ponta da corda que desce pela roldana: amarrada num anel de ferro logo abaixo da laje (a carga foi solta; ninguém a puxou de volta)
    const anel = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 5, 10), M.iron);
    anel.position.set(o.roldana.x + 0.17, -0.6, bz);
    BF.add(anel);
    fio(BF, o.corda, V(o.roldana.x + 0.17, -0.62, bz), V(o.roldana.x + 0.3, -0.95, bz + 0.08), 0.025);
  }

  // ══ O CABIDE (guarda): duas mãos-francesas de ferro sob a régua e, no meio dos dois ganchos, a MARCA CLARA na parede onde uma terceira tábua
  // ficou pendurada muito tempo (a pedra limpa, o rasgo do grampo arrancado); nenhum gancho ali (não é casa) ══
  {
    for (const x of [-4.55, 0.55]) {
      B.stone(0.05, 0.22, 0.12, M.iron, x, 2.55, Z1 - 0.06);
      boxes.push({ min: V(x - 0.03, 2.44, Z1 - 0.12), max: V(x + 0.03, 2.66, Z1) });
    }
    const tex = () => {
      const c = document.createElement('canvas');
      c.width = 24;
      c.height = 12;
      const g = c.getContext('2d')!;
      let r = 9091;
      const rr = () => ((r = (r * 16807) % 2147483647) & 0xffff) / 0x10000;
      // a pedra limpa (um tom acima da parede), a borda esfarelada, e os dois furos do grampo em cima
      for (let y = 0; y < 12; y++)
        for (let x = 0; x < 24; x++) {
          const borda = Math.min(x, 23 - x, y, 11 - y);
          if (borda === 0 && rr() < 0.5) continue;
          g.fillStyle = rr() < 0.7 ? '#6a6458' : '#5e584c';
          g.fillRect(x, y, 1, 1);
        }
      // (o rasgo do grampo arrancado: um risco só, no meio do alto, e a ferrugem que escorreu dele)
      g.fillStyle = '#1a1612';
      g.fillRect(10, 1, 4, 1);
      g.fillStyle = '#4a3a2c';
      g.fillRect(12, 2, 1, 3);
      const t = new THREE.CanvasTexture(c);
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    // (1,2 × 0,6 m, no meio dos dois ganchos, na altura em que as tábuas deles pendem)
    kit.decal(1.2, 0.6, 'c4s6marca', tex, -2.0, 2.0, Z1 - 0.012, 0, Math.PI, 0);
  }

  // ══ O DESGASTE: o caminho de quem passa (do pé da escada à porta) e o das pedras (de quem pega ao banco do guincho), lascas onde se lavrava ══
  kit.wear([[-4.6, -14.0], [-0.2, -12.0], [3.8, -10.0], [X1 - 0.8, -8.0]], 1.2);
  kit.wear([[5.4, -11.0], [2.2, -8.8], [-0.2, -6.6]], 0.7);
  // (sem lascas soltas perto dos lugares: uma lasca de 0,26 m leria como uma pedra PEQUENA)
}
