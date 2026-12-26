// A CORRENTE NA RODA (docs/cap2/puzzles.md §1.2 e §1.5; DESIGN.md §128): duas peças penduradas na MESMA corrente, uma de cada lado de uma roda
// com catraca (a laje ou a gaiola de um lado, o cesto ou outra laje do outro). Serve às salas 3 (O Contrapeso), 8, 9, 15 e à C7. A regra é uma só
// e não muda no capítulo:
//  - o lado mais PESADO desce, e o outro sobe o mesmo tanto (a corrente não estica);
//  - IGUAL, a peça FICA ONDE ESTÁ: a catraca da roda segura, no fim do curso ou no meio dele (é a diferença para a balança, que volta ao meio);
//  - a Casa NÃO PESA GENTE: conta só a massa de cada lado (PEQUENO = 1, GRANDE = 2) e o dado de PESO (2) parado na peça, com a face 2 e em
//    repouso (com outra face, «Leve demais», menos o de Fogo arremessado, que fica calado);
//  - o dado parado numa peça (qualquer face) anda com ela. O jogador em cima também: isso é da sala, que lê a altura da peça no `groundY` (o motor
//    cola o jogador no chão que sobe, e no que desce devagar: o `vertical` de scene.ts);
//  - ~1 m/s, com arranque curto; a catraca freia seco. O som: a corrente correndo e a peça arrancando (`chainRun`, `liftStart`), o freio
//    (`liftStop`) e o peso que bate no batente do fim do curso (`weightDown`).
// A roda não desenha nada: a sala põe as peças nas alturas `ya` e `yb` e gira as rodas com `turn`.
import { T } from '../i18n';
import type { Ctx } from './types';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Kit } from './kit';
import type { PesoMats } from './peso';
import { DURO } from './plan'; // (L2, DESIGN.md §159: com as leis novas, sem «Leve demais»)

export interface RodaLado {
  mass: number; // o que este lado pesa sozinho (as pedras presas; o dado não entra aqui)
  top: number; // a altura da peça quando está EM CIMA (local da sala)
  on(): boolean; // o dado (qualquer face) está parado nesta peça
}
export interface Roda {
  readonly k: number; // 0 = o lado A em cima (B embaixo) .. 1 = A embaixo (B em cima)
  readonly ya: number; // a altura da peça A agora
  readonly yb: number;
  readonly moving: boolean;
  readonly equal: boolean; // os dois lados pesam o mesmo agora
  readonly held: boolean; // IGUAL: a catraca segura (os dois lados iguais e a roda parada, depois de ter andado)
  readonly turn: number; // quanto a corrente já correu (m): para girar as rodas
  mass(side: 'a' | 'b'): number;
  update(dt: number): void;
  set(k: number): void; // (salvamento e reinício: sem som, sem andar)
  reset(): void;
}

export function makeRoda(ctx: Ctx, o: { a: RodaLado; b: RodaLado; travel: number; k0: number; speed?: number; accel?: number }): Roda {
  const speed = (o.speed ?? 1.0) / o.travel; // (em k por segundo)
  const accel = (o.accel ?? 3.0) / o.travel;
  const brake = 8.0 / o.travel; // (a catraca: freia seco)
  let k = o.k0;
  let v = 0;
  let moved = false;
  let wasMoving = false;
  const told = { a: false, b: false }; // («Leve demais»: uma vez por pouso)
  const heavy = (l: RodaLado) => l.on() && ctx.die.state === 'rest' && ctx.die.face === 2;
  const massOf = (l: RodaLado) => l.mass + (heavy(l) ? 2 : 0);
  const ya = () => o.a.top - k * o.travel;
  const yb = () => o.b.top - (1 - k) * o.travel;
  const self: Roda = {
    get k() {
      return k;
    },
    get ya() {
      return ya();
    },
    get yb() {
      return yb();
    },
    get moving() {
      return Math.abs(v) > 1e-4;
    },
    get equal() {
      return massOf(o.a) === massOf(o.b);
    },
    get held() {
      return moved && Math.abs(v) < 1e-4 && massOf(o.a) === massOf(o.b);
    },
    get turn() {
      return k * o.travel;
    },
    mass: (s) => massOf(s === 'a' ? o.a : o.b),
    update(dt) {
      // («Leve demais» é para quem PÕE o dado leve na peça: o de Fogo ARREMESSADO, que erra uma corda ou uma tocha e cai num cesto, fica calado,
      // como nas Gangorras, na Lousa de Pedra e na Balança Acesa; um aviso no meio da queima confundia. A lição já veio na placa da s1)
      const quiet = ctx.die.face === 3 && ctx.die.thrown;
      for (const s of ['a', 'b'] as const) {
        const l = o[s];
        const here = l.on() && ctx.die.state === 'rest';
        if (here && ctx.die.face !== 2 && !quiet && !told[s]) {
          told[s] = true;
          if (!DURO) ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado move a corrente.', 'Only the heavy die moves the chain.', 'Solo el dado pesado mueve la cadena.'), '#d9a066');
        }
        if (!here) told[s] = false;
      }
      const ma = massOf(o.a);
      const mb = massOf(o.b);
      // para onde a corrente quer ir: o lado mais pesado desce; IGUAL, nada (a catraca)
      let dir = ma > mb ? 1 : mb > ma ? -1 : 0;
      if ((dir > 0 && k >= 1) || (dir < 0 && k <= 0)) dir = 0;
      if (dir === 0) v = v > 0 ? Math.max(0, v - brake * dt) : Math.min(0, v + brake * dt);
      else {
        const tv = dir * speed;
        v = v < tv ? Math.min(tv, v + accel * dt) : Math.max(tv, v - accel * dt);
      }
      const y0a = ya();
      const y0b = yb();
      k += v * dt;
      let hit = false;
      if (k >= 1 || k <= 0) {
        k = Math.min(1, Math.max(0, k));
        if (Math.abs(v) > 1e-4) hit = true;
        v = 0;
      }
      // o dado parado numa peça anda com ela (como no prato da balança)
      if (ctx.die.state === 'rest') {
        if (o.a.on()) ctx.die.pos.y += ya() - y0a;
        else if (o.b.on()) ctx.die.pos.y += yb() - y0b;
      }
      const moving = Math.abs(v) > 1e-4;
      if (moving) moved = true;
      if (moving) ctx.chain?.(Math.min(1, Math.abs(v) / speed)); // (a corrente correndo enquanto anda; DESIGN.md §180)
      if (moving && !wasMoving) {
        ctx.sfx('chainRun');
        ctx.sfx('liftStart');
      }
      if (!moving && wasMoving) {
        ctx.sfx('liftStop');
        if (hit) ctx.sfx('weightDown');
      }
      wasMoving = moving;
    },
    set(nk) {
      k = Math.min(1, Math.max(0, nk));
      v = 0;
      wasMoving = false;
    },
    reset() {
      k = o.k0;
      v = 0;
      moved = false;
      wasMoving = false;
      told.a = told.b = false;
    },
  };
  return self;
}

// ── O DESENHO: a roda de ferro e a corrente que corre (cenógrafo, DESIGN.md §128.1) ─────────────────────────────────────────────────────────
// A regra acima não desenha nada; estas peças desenham, e servem às mesmas salas (3, 8, 9, 15, C7). A leitura que elas carregam: as duas peças
// são UMA corrente (os elos andam por cima da roda de uma para a outra, e a roda gira o mesmo tanto), e a roda tem CATRACA (o dente e a lingueta,
// que estala enquanto a corrente corre e para seca quando ela para).
//   rodaWheel: a roda (aro com o canal da corrente, seis raios, o cubo) num plano vertical; `axis` = o eixo ('x' ou 'z'); `aSide` = um ponto do
//     lado da peça `a` da roda (a corrente corre para lá por cima quando `turn` cresce, isto é, quando `a` desce). `ratchet` (opcional) = a roda
//     dentada da catraca no mesmo eixo, deslocada `ratchet` m ao longo dele, com a lingueta parada por cima. `spin(turn)` gira a roda.
//   rodaChain: a corrente em elos ao longo de um caminho que a sala dá a cada quadro (da orelha da peça `a`, por cima das rodas, até a orelha da
//     peça `b`; o comprimento total não muda, então os elos ficam presos à orelha de `a` e correm por cima das rodas). Um desenho por corrente.
//   arcOver: os pontos do caminho por cima de uma roda (meia volta, do lado `from` para o outro).
// A corrente e as rodas ficam FORA da colisão automática (`noCollide`): a sala põe as caixas e os retângulos onde elas passam ao alcance (as
// partes que andam mudam de altura com as peças; DESIGN.md §124).

const UPV = new THREE.Vector3(0, 1, 0);
let chainMatC: THREE.MeshLambertMaterial | null = null;
// o ferro da corrente: o do capítulo, um pouco mais claro e com um fio de brilho próprio (no alto escuro a corrente sumia; é ela que o olho segue)
export function rodaChainMat(M: PesoMats) {
  return (chainMatC ??= new THREE.MeshLambertMaterial({ map: M.iron.map, color: 0xffffff, emissive: 0x1c2026 }));
}

export function arcOver(c: THREE.Vector3, r: number, from: THREE.Vector3, n = 12) {
  const f = from.clone().setY(0).normalize();
  const out: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * Math.PI;
    out.push(c.clone().addScaledVector(f, Math.cos(th) * r).addScaledVector(UPV, Math.sin(th) * r));
  }
  return out;
}

export function rodaWheel(kit: Kit, M: PesoMats, o: { c: THREE.Vector3; r: number; axis: 'x' | 'z'; aSide: THREE.Vector3; tube?: number; ratchet?: number }) {
  const g = new THREE.Group(); // (parado: o eixo)
  g.position.copy(o.c);
  if (o.axis === 'x') g.rotation.y = Math.PI / 2; // (o eixo local z vira o x do mundo)
  const spinG = new THREE.Group();
  g.add(spinG);
  const r = o.r;
  const tube = o.tube ?? Math.max(0.045, r * 0.05);
  const parts: THREE.BufferGeometry[] = [];
  const put = (geo: THREE.BufferGeometry, m4?: THREE.Matrix4) => {
    let gg = geo.index ? geo.toNonIndexed() : geo;
    if (m4) gg = gg.applyMatrix4(m4);
    gg.deleteAttribute('uv');
    parts.push(gg);
  };
  const seg = Math.max(16, Math.round(r * 22));
  put(new THREE.TorusGeometry(r, tube, 5, seg)); // o aro
  for (const s of [-1, 1]) put(new THREE.TorusGeometry(r + tube * 0.6, tube * 0.55, 4, seg), new THREE.Matrix4().makeTranslation(0, 0, s * tube * 1.3)); // as bordas do canal
  const nSp = r > 0.8 ? 4 : 3; // (barras pelo cubo: 8 raios na roda grande, 6 na pequena)
  for (let i = 0; i < nSp; i++) put(new THREE.BoxGeometry(tube * 1.1, 2 * r - tube, tube * 0.9), new THREE.Matrix4().makeRotationZ((i * Math.PI) / nSp));
  put(new THREE.CylinderGeometry(r * 0.16 + 0.05, r * 0.16 + 0.05, tube * 4, 10), new THREE.Matrix4().makeRotationX(Math.PI / 2)); // o cubo
  // a catraca: a roda dentada no mesmo eixo (gira com a roda)
  const TEETH = 18;
  let rr = 0;
  if (o.ratchet !== undefined) {
    rr = Math.max(0.16, r * 0.3);
    const zt = o.ratchet;
    put(new THREE.CylinderGeometry(rr - 0.03, rr - 0.03, 0.05, 18), new THREE.Matrix4().makeRotationX(Math.PI / 2).premultiply(new THREE.Matrix4().makeTranslation(0, 0, zt)));
    for (let i = 0; i < TEETH; i++) {
      const a = (i / TEETH) * Math.PI * 2;
      // o dente: uma cunha (caixa inclinada) na borda
      const m4 = new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * (rr - 0.005), Math.sin(a) * (rr - 0.005), zt), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a + 0.5), new THREE.Vector3(1, 1, 1));
      put(new THREE.BoxGeometry(0.07, 0.035, 0.05), m4);
    }
    put(new THREE.CylinderGeometry(0.035, 0.035, Math.abs(zt) + 0.1, 6), new THREE.Matrix4().makeRotationX(Math.PI / 2).premultiply(new THREE.Matrix4().makeTranslation(0, 0, zt / 2))); // o eixo até ela
  }
  const wheel = new THREE.Mesh(mergeGeometries(parts)!, M.iron);
  wheel.castShadow = true;
  wheel.userData.noCollide = true; // (a sala põe a caixa da roda: a malha vazada passaria a mira e o dado entre os raios)
  spinG.add(wheel);
  // a lingueta da catraca: parada no garfo, por cima da roda dentada, bate de dente em dente enquanto a corrente corre
  let pawl: THREE.Mesh | null = null;
  if (o.ratchet !== undefined) {
    const pg = new THREE.BoxGeometry(0.05, rr * 0.9, 0.04).translate(0, -rr * 0.45, 0);
    pawl = new THREE.Mesh(pg, M.ironDark);
    pawl.position.set(-rr * 0.55, rr + 0.12, o.ratchet);
    pawl.userData.noCollide = true; // (dentro da caixa da roda)
    g.add(pawl);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 6).rotateX(Math.PI / 2), M.iron);
    pin.position.copy(pawl.position);
    pin.userData.noCollide = true;
    g.add(pin);
  }
  kit.group.add(g);
  // o sentido: por cima, a corrente anda para o lado de `a` quando `turn` cresce (a desce)
  const axisW = o.axis === 'x' ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
  const d = o.aSide.clone().sub(o.c).setY(0).normalize();
  const sgn = Math.sign(new THREE.Vector3().crossVectors(UPV, d).dot(axisW)) || 1;
  let lastTurn = NaN;
  return {
    group: g,
    spin(turn: number) {
      if (turn === lastTurn) return;
      lastTurn = turn;
      const ang = (sgn * turn) / r; // (o eixo local z da roda é o +x ou o +z do mundo)
      spinG.rotation.z = ang;
      if (pawl) {
        // (um dente a cada 2π/TEETH da roda dentada: a lingueta sobe na rampa do dente e cai seca no próximo)
        const ph = (((ang * TEETH) / (Math.PI * 2)) % 1 + 1) % 1;
        pawl.rotation.z = -0.32 * (sgn > 0 ? ph : 1 - ph);
      }
    },
  };
}

export function rodaChain(kit: Kit, M: PesoMats, path: () => THREE.Vector3[], o: { link?: number; thick?: number } = {}) {
  const LINK = o.link ?? 0.16;
  const step = LINK * 0.78;
  const lenOf = (p: THREE.Vector3[]) => p.reduce((s, v, i) => (i ? s + v.distanceTo(p[i - 1]) : 0), 0);
  const L0 = lenOf(path());
  const N = Math.ceil(L0 / step) + 4;
  const geo = new THREE.TorusGeometry(LINK * 0.32, o.thick ?? LINK * 0.2, 4, 8).scale(1, 1.55, 1);
  const inst = new THREE.InstancedMesh(geo, rodaChainMat(M), N);
  inst.castShadow = false; // (a sombra de elos de 3 cm não se vê no pixel, e a corrente andando refaria os mapas de sombra das chamas perto)
  inst.frustumCulled = false;
  inst.userData.noCollide = true; // (a sala põe a colisão onde a corrente passa ao alcance: ver o cabeçalho)
  kit.group.add(inst);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const qTurn = new THREE.Quaternion().setFromAxisAngle(UPV, Math.PI / 2);
  const one = new THREE.Vector3(1, 1, 1);
  const pos = new THREE.Vector3();
  const dir = new THREE.Vector3();
  let key = '';
  const update = (force = false) => {
    const p = path();
    const k = `${p[0].y.toFixed(4)}|${p[p.length - 1].y.toFixed(4)}`;
    if (!force && k === key) return;
    key = k;
    let n = 0;
    let s0 = 0;
    let idx = 0;
    for (let i = 0; i + 1 < p.length && n < N; i++) {
      const segLen = p[i].distanceTo(p[i + 1]);
      if (segLen < 1e-5) continue;
      dir.subVectors(p[i + 1], p[i]).divideScalar(segLen);
      q.setFromUnitVectors(UPV, dir);
      // (os elos ficam presos à orelha de `a`: o elo k está a (k + ½) passos dela, ao longo do caminho de agora)
      while (n < N) {
        const s = (idx + 0.5) * step;
        if (s > s0 + segLen) break;
        pos.copy(p[i]).addScaledVector(dir, s - s0);
        const qq = idx % 2 ? q.clone().multiply(qTurn) : q;
        m4.compose(pos, qq, one);
        inst.setMatrixAt(n++, m4);
        idx++;
      }
      s0 += segLen;
    }
    inst.count = n;
    inst.instanceMatrix.needsUpdate = true;
  };
  update(true);
  return { mesh: inst, update };
}
