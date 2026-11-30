// A GANGORRA (docs/cap2/puzzles.md §1.2 e §1.5; DESIGN.md §131): uma calha de pedra num eixo, entre dois braseiros, com óleo dentro. Serve às
// salas 6 (As Gangorras) e 16 (O Fio Pesado). A regra é uma só e não muda no capítulo:
//  - a ponta mais PESADA desce; o óleo escorre para a ponta BAIXA e o fogo desce com ele (é a canaleta do Fio de Fogo, com o sentido que vira);
//  - vazia ou IGUAL, FICA como está (as pontas descansam em batentes: é a diferença para a balança, que tem o eixo em cima e volta ao meio). O
//    IGUAL talhado nas bochechas do eixo acende enquanto ela segura sozinha, como o da roda no Contrapeso;
//  - a que PENDE tem uma pedra PEQUENA (1) presa numa ponta: o dado de Peso (2) na outra a vira, e recolhido ela volta;
//  - a Casa NÃO PESA GENTE; o dado só pesa com a face 2 e parado (com outra face, «Leve demais»); perto do eixo (`morto`) ele não vira nada;
//  - virar leva `vira` s (a calha bate no batente: `heavyDrag`) e o óleo leva `oleo` s para escorrer até a ponta nova. Só então ela está
//    ASSENTADA e carrega fogo. Cada calha tem UMA carga de óleo (a sala decide, com `spend`, quando ela se gasta).
// O fogo: a sala põe a calha na `FireGrid` como uma aresta (`edge`), cujas pontas `a`/`b` a sala acerta a cada quadro pelo sentido assentado
// (`low()`); o desenho da queima (`edge.vis`) corre da ponta alta para a baixa.
// Coordenadas LOCAIS da sala; a calha vai da ponta `a` (perto do braseiro `ia`) à ponta `b` (perto do `ib`).
import * as THREE from 'three';
import type { Kit } from './kit';
import { burntTexture, grooveTexture, type GridEdge } from './firegrid';
import type { PesoMats } from './peso';
import type { Ctx, Rect } from './types';
import type { Inscription } from './inscription';
import { T } from '../i18n';

export interface GangorraOpts {
  a: [number, number]; // o centro do braseiro da ponta a (x, z)
  b: [number, number];
  ia: number; // as casas da grade (para a FireGrid)
  ib: number;
  tipo: 'IGUAL' | 'PENDE';
  baixa: number; // a casa da ponta que começa BAIXA (na que pende, a da pedra)
  folga: number; // do centro do braseiro à ponta da calha
  largura: number;
  eixo: number; // a altura do eixo
  ponta: number; // quanto a ponta sobe ou desce do meio (m)
  morto: number; // a meia zona do eixo em que o dado não vira nada
  vira: number; // s, de um batente ao outro
  oleo: number; // s, o óleo de uma ponta à outra
  seed?: number;
}
export interface Gangorra {
  readonly o: GangorraOpts;
  readonly edge: GridEdge;
  readonly tau: number; // -1 = a ponta a embaixo .. +1 = a ponta b embaixo
  low(): number | null; // a casa da ponta baixa, se ela está ASSENTADA (no batente e com o óleo já lá); senão null
  moved(): boolean; // já saiu do sentido em que começou
  dieOn(): boolean; // o dado (qualquer face) parado nela
  top(x: number, z: number): number | null; // o alto da calha nesse ponto (o chão do dado), ou null fora dela
  rects(): Rect[];
  update(dt: number, t: number, quiet: boolean): void;
  spend(node: number): void; // a poça da ponta `node` queima ali (o fogo não sobe) e a calha fica gasta
  reset(): void; // (o escuro: volta ao começo na hora, óleo novo)
  force(baixa: number): void; // (salvamento: a sala resolvida)
  aimPoint(side: number): THREE.Vector3; // (testes) um ponto em cima da calha, a meio caminho entre o eixo e a ponta da casa `side`
}

const BEAM_H = 0.16;

export function makeGangorra(kit: Kit, ctx: Ctx, M: PesoMats, o: GangorraOpts): Gangorra {
  const [ax, az] = o.a;
  const [bx, bz] = o.b;
  const D = Math.hypot(bx - ax, bz - az);
  const ux = (bx - ax) / D;
  const uz = (bz - az) / D;
  const L = D - 2 * o.folga;
  const H = L / 2;
  const mx = (ax + bx) / 2;
  const mz = (az + bz) / 2;
  const W = o.largura;
  const theta = Math.asin(o.ponta / H);
  const sideOf = (node: number) => (node === o.ia ? -1 : 1);
  const tau0 = sideOf(o.baixa);
  // local da calha: s ao longo (de a para b), t de lado
  const sOf = (x: number, z: number) => (x - mx) * ux + (z - mz) * uz;
  const tOf = (x: number, z: number) => -(x - mx) * uz + (z - mz) * ux;

  // ── o desenho: as bochechas e o eixo (paradas), a calha (vira), a pedra presa (na que pende) ──
  const G0 = new THREE.Group();
  G0.position.set(mx, 0, mz);
  G0.rotation.y = Math.atan2(-uz, ux); // (o x local aponta de a para b)
  kit.group.add(G0);
  const tag = (m: THREE.Mesh) => {
    // (a calha e as peças dela andam: a colisão é da sala, pelos `rects` em pedaços e pelo chão do dado `top`, DESIGN.md §124)
    m.userData.noCollide = true;
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  for (const sz of [-1, 1]) {
    const ch = tag(new THREE.Mesh(new THREE.BoxGeometry(0.42, o.eixo + 0.14, 0.12), M.dressed));
    ch.position.set(0, (o.eixo + 0.14) / 2, sz * (W / 2 + 0.08));
    G0.add(ch);
  }
  const axle = tag(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, W + 0.36, 8).rotateX(Math.PI / 2), M.iron));
  axle.position.set(0, o.eixo, 0);
  G0.add(axle);
  // os batentes: dois tocos de pedra embaixo das pontas (é neles que ela descansa: por isso fica)
  for (const sx of [-1, 1]) {
    const hh = o.eixo - o.ponta - 0.02;
    const st = tag(new THREE.Mesh(new THREE.BoxGeometry(0.2, hh, W * 0.7), M.dressed));
    st.position.set(sx * (H - 0.18), hh / 2, 0);
    G0.add(st);
  }
  const GB = new THREE.Group();
  GB.position.set(0, o.eixo, 0);
  G0.add(GB);
  const beam = tag(new THREE.Mesh(new THREE.BoxGeometry(L, BEAM_H, W), M.dressed));
  beam.position.set(0, BEAM_H / 2, 0);
  GB.add(beam);
  kit.surfaces.push(beam); // (a mira do posicionar)
  // as bordas da calha (o sulco do óleo fica entre elas) e o sulco com os chevrons, que apontam para a ponta baixa
  for (const sz of [-1, 1]) {
    const lip = tag(new THREE.Mesh(new THREE.BoxGeometry(L, 0.05, 0.06), M.dressed));
    lip.position.set(0, BEAM_H + 0.025, sz * (W / 2 - 0.03));
    GB.add(lip);
  }
  const gt = grooveTexture().clone();
  gt.needsUpdate = true;
  const groove = new THREE.Mesh(new THREE.PlaneGeometry(L - 0.08, W - 0.16).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: gt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
  groove.position.set(0, BEAM_H + 0.004, 0);
  GB.add(groove);
  // o óleo: uma poça escura e lisa na ponta baixa (anda de uma ponta à outra quando a calha vira)
  const OIL = 0.5;
  const oilMat = new THREE.MeshBasicMaterial({ color: 0x120c08, transparent: true, opacity: 0.88, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -6 });
  const oilM = new THREE.Mesh(new THREE.PlaneGeometry(OIL, W - 0.18).rotateX(-Math.PI / 2), oilMat);
  GB.add(oilM);
  const shine = new THREE.Mesh(new THREE.PlaneGeometry(OIL * 0.5, 0.05).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6a5a48, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -7 }));
  oilM.add(shine);
  shine.position.set(0.04, 0.001, -0.05);
  // a queima: o sulco escurece da ponta alta para a baixa, com a frente de fogo e a luz andando (como `makeFloorChannel`)
  const bt = burntTexture().clone();
  bt.needsUpdate = true;
  bt.repeat.set((L - 0.08) / 0.32, 1);
  const burnMat = new THREE.MeshBasicMaterial({ map: bt, fog: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -8 });
  const burnGeo = new THREE.PlaneGeometry(1, W - 0.2).rotateX(-Math.PI / 2);
  burnGeo.translate(0.5, 0, 0);
  const burn = new THREE.Mesh(burnGeo, burnMat);
  burn.visible = false;
  GB.add(burn);
  const front = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  front.scale.set(0.42, 0.36, 1);
  front.center.set(0.5, 0);
  front.visible = false;
  kit.group.add(front);
  const lamp = kit.light(mx, 0.6, mz, 0xff7a2e, 0);
  // a pedra presa (só na que pende): um PEQUENO, a pedra do capítulo, cintada de ferro na ponta baixa
  if (o.tipo === 'PENDE') {
    const ps = sideOf(o.baixa);
    const peb = tag(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.3), M.dressed));
    peb.position.set(ps * (H - 0.24), BEAM_H + 0.12, 0);
    GB.add(peb);
    for (const dx of [-0.08, 0.08]) {
      const strap = tag(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.27, W + 0.03), M.iron));
      strap.position.set(ps * (H - 0.24) + dx, BEAM_H + 0.1, 0);
      GB.add(strap);
    }
  }
  // o IGUAL nas bochechas (as duas faces de fora), na que é IGUAL
  const iguais: Inscription[] = [];
  if (o.tipo === 'IGUAL') {
    for (const sz of [-1, 1]) {
      const nxw = -uz * sz;
      const nzw = ux * sz;
      const off = W / 2 + 0.14 + 0.005;
      iguais.push(kit.inscribe({ words: ['igual'], x: mx + nxw * off, y: o.eixo * 0.55, z: mz + nzw * off, nx: nxw, nz: nzw, size: 0.2, age: 0.25, seed: (o.seed ?? 600) + (sz > 0 ? 1 : 0) }));
    }
  }
  // a chama que queima a poça na ponta (o fogo chegou por baixo e não sobe)
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.frames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  flare.center.set(0.5, 0);
  flare.visible = false;
  kit.group.add(flare);

  // ── o estado ──
  let tau = tau0;
  let oil = tau0; // onde está o óleo (-1 na ponta a, +1 na b)
  let started = false; // (já virou alguma vez desde o começo: o IGUAL acende quando ela segura sozinha)
  let spent = false;
  let flareT = -1;
  let flareSide = 1;
  let runSide = 0; // a ponta baixa da queima que está correndo (fixa durante a corrida)
  let glow = 0;
  let told = false;
  const topAt = (s: number) => o.eixo + BEAM_H - (tau * s * o.ponta) / H;
  const dieS = () => sOf(ctx.die.pos.x, ctx.die.pos.z);
  const on = () => {
    const d = ctx.die;
    if (d.state !== 'rest' && d.state !== 'placing') return false;
    const s = sOf(d.pos.x, d.pos.z);
    const t = tOf(d.pos.x, d.pos.z);
    return Math.abs(s) <= H + 0.06 && Math.abs(t) <= W / 2 + 0.14 && d.pos.y < topAt(s) + d.R + 0.2;
  };
  const edge: GridEdge = { a: o.baixa === o.ia ? o.ib : o.ia, b: o.baixa, vis: undefined };
  const worldAt = (s: number, y: number, out: THREE.Vector3) => out.set(mx + ux * s, y, mz + uz * s);
  const tmp = new THREE.Vector3();
  edge.vis = {
    set(k, burnt) {
      if (k > 0.001 && !runSide) runSide = sideOf(edge.b);
      const sgn = runSide || 1;
      const len = (L - 0.08) * Math.max(0.0001, k);
      burn.visible = k > 0.001;
      burn.scale.set(len, 1, 1);
      // (da ponta alta para a baixa: a ponta alta é -sgn·H)
      burn.position.set(-sgn * (H - 0.04), BEAM_H + 0.006, 0);
      burn.rotation.y = sgn > 0 ? 0 : Math.PI;
      burnMat.color.setScalar(burnt ? 0.7 : 1);
      front.visible = k > 0.001 && k < 1;
      const s = -sgn * (H - 0.04) + sgn * len;
      worldAt(s, topAt(s) + 0.02, front.position);
      front.material.map = kit.frame(performance.now() / 110);
      worldAt(s, topAt(s) + 0.45, tmp);
      lamp.pos.copy(tmp);
      lamp.intensity = front.visible ? 16 : 0;
      if (k <= 0.001) runSide = 0;
    },
  };
  const setVisual = () => {
    GB.rotation.z = -tau * theta;
    const dir = tau >= 0 ? 1 : -1;
    gt.repeat.set((dir * (L - 0.08)) / 0.32, 1);
    const so = oil * (H - 0.04 - OIL / 2);
    oilM.position.set(so, BEAM_H + 0.006, 0);
    oilMat.color.setHex(spent ? 0x050403 : 0x120c08);
    shine.visible = !spent;
  };
  setVisual();
  const self: Gangorra = {
    o,
    edge,
    get tau() {
      return tau;
    },
    low: () => (Math.abs(tau) === 1 && oil === tau ? (tau > 0 ? o.ib : o.ia) : null),
    moved: () => started,
    dieOn: () => on(),
    top(x, z) {
      const s = sOf(x, z);
      if (Math.abs(s) > H + 0.05 || Math.abs(tOf(x, z)) > W / 2 + 0.12) return null;
      return topAt(Math.max(-H, Math.min(H, s)));
    },
    rects() {
      const out: Rect[] = [];
      const n = Math.max(2, Math.ceil(L / 0.3));
      for (let k = 0; k <= n; k++) {
        const s = -H + (L * k) / n;
        const x = mx + ux * s;
        const z = mz + uz * s;
        out.push([x - 0.24, z - 0.24, x + 0.24, z + 0.24, 0.75]);
      }
      return out;
    },
    update(dt, t, quiet) {
      // o que pesa em cada ponta: a pedra presa e o dado de Peso parado (fora da zona do eixo)
      let ma = o.tipo === 'PENDE' && sideOf(o.baixa) < 0 ? 1 : 0;
      let mb = o.tipo === 'PENDE' && sideOf(o.baixa) > 0 ? 1 : 0;
      const here = on() && ctx.die.state === 'rest';
      if (here && ctx.die.face === 2) {
        const s = dieS();
        if (s < -o.morto) ma += 2;
        else if (s > o.morto) mb += 2;
      }
      if (here && ctx.die.face !== 2 && !told && !quiet) {
        told = true;
        ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado vira a calha.', 'Only the heavy die tips the trough.', 'Solo el dado pesado inclina la canaleta.'), '#d9a066');
      }
      if (!here) told = false;
      // para onde ela vai: o mais pesado desce; IGUAL, fica (no meio do caminho, cai para o lado em que já está inclinada)
      const want = mb > ma ? 1 : ma > mb ? -1 : tau > 0 ? 1 : tau < 0 ? -1 : 0;
      const prev = tau;
      if (want !== 0 && tau !== want) {
        tau = want > 0 ? Math.min(1, tau + (2 * dt) / o.vira) : Math.max(-1, tau - (2 * dt) / o.vira);
        if (Math.abs(tau) === 1 && Math.abs(prev) < 1) ctx.sfx('heavyDrag'); // (bate no batente)
      }
      if (tau !== tau0) started = true;
      // o óleo só escorre com a calha no batente
      if (Math.abs(tau) === 1 && oil !== tau) oil = tau > 0 ? Math.min(1, oil + (2 * dt) / o.oleo) : Math.max(-1, oil - (2 * dt) / o.oleo);
      // o dado parado nela anda com ela
      if (here) ctx.die.pos.y = topAt(Math.max(-H, Math.min(H, dieS()))) + ctx.die.R;
      // o IGUAL acende enquanto ela segura sozinha, virada
      const hold = o.tipo === 'IGUAL' && started && Math.abs(tau) === 1 && !(here && ctx.die.face === 2);
      glow += ((hold ? 1 : 0) - glow) * Math.min(1, dt * 3);
      for (const ins of iguais) for (const p of ins.panels) p.fire = glow;
      // a poça queimando na ponta
      if (flareT >= 0) {
        flareT += dt;
        const k = flareT < 0.2 ? flareT / 0.2 : Math.max(0, 1 - (flareT - 0.2) / 1.0);
        flare.visible = k > 0.02;
        const s = flareSide * (H - 0.28);
        worldAt(s, topAt(s), flare.position);
        flare.scale.set(0.5 * k + 0.05, 0.55 * k + 0.05, 1);
        flare.material.map = kit.frame(t * 10 + mx);
        if (flareT > 1.2) {
          flareT = -1;
          flare.visible = false;
        }
      }
      setVisual();
    },
    spend(node) {
      if (spent) return;
      spent = true;
      flareSide = sideOf(node);
      // (só há o que queimar se o óleo está daquele lado: a poça da ponta baixa)
      if (Math.sign(oil) === flareSide) flareT = 0;
    },
    reset() {
      tau = oil = tau0;
      started = false;
      spent = false;
      flareT = -1;
      flare.visible = false;
      runSide = 0;
      glow = 0;
      edge.a = o.baixa === o.ia ? o.ib : o.ia;
      edge.b = o.baixa;
      edge.vis!.set(0, false);
      setVisual();
    },
    force(baixa) {
      tau = oil = sideOf(baixa);
      started = tau !== tau0;
      setVisual();
    },
    aimPoint(side) {
      const sgn = sideOf(side);
      const s = sgn * (o.morto + (H - o.morto) / 2);
      return worldAt(s, topAt(s), new THREE.Vector3());
    },
  };
  return self;
}

