// CAPÍTULO 2 · SALA 7 · A BALANÇA ACESA (docs/cap2/puzzles.md, ficha s7, 3ª rodada; nível 5; `tools/verify_c2_balanca_acesa.mjs`; DESIGN.md §132).
// Fogo + Peso: o canto sudeste do salão de pesos, no subsolo fundo (o furo da face 4 fica no meio da sala, à direita, longe da balança).
// Uma balança de pratos por cima (`pesoRoberval.ts`: os travessões embaixo, por cima dos pratos nada), travada pelo ferrolho. Sobre cada bacia,
// braseirinhos de ferro PENDURADOS por cordas que descem até a boca deles: o dado de Fogo acende um, a corda queima (quando a cena do dado
// queimando termina) e ele CAI na areia da bacia, ainda aceso. O que se acende é o que pesa (PEQUENO 1, GRANDE 2); o número na plaqueta do aro é
// o NOME. A porta: «ACENDER TRÊS BRASEIRO» (três soquetes; a 3ª ignição esfria os outros) e, na cartela da balança, «IGUAL CONFIRMADO». Na
// moldura, atrás da balança: «UM BOATO IGUAL VERDADE CONFIRMADO» e quatro boatos.
// O dado de Peso parado numa bacia (com os três caídos) manda a Casa pesar: o ferrolho corre e a balança vai para o lado do peso. Não ficou no
// meio: MAIS e MENOS acendem nos aventais, e o escuro. Ficou no meio: a Casa conta, os boatos verdadeiros daquele conjunto acendem um por um;
// um só, CONFIRMADO acende e a porta abre; senão o UM da lei pulsa, e o escuro. No escuro a Casa repõe (os braseiros voltam ao alto, apagados).
// Solução (o verificador prova): acender o TRÊS, o CINCO e o GRANDE e pôr o dado de Peso na bacia da ESQUERDA.
// (A ARTE fina é do cenógrafo: aqui é o funcional legível.)
import * as THREE from 'three';
import { buildDoor, buildEntrance, Kit, type Emitter } from '../kit';
import { floorPlane, ST } from '../arch';
import { ceilingWithHoles } from '../skyhole';
import { Batch, narrowHole, perMeter, pesoMats, seep, shallowPool, tideLine, wetPatch } from '../peso';
import { makeRoberval } from '../pesoRoberval';
import { FLAME_H, FLAME_W } from '../textures';
import { shotGate } from './shell';
import { PLANTA_ON, planDoors } from '../plan';
import type { Inscription } from '../inscription';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// ── A SALA (tools/verify_c2_balanca_acesa.mjs LÊ este bloco: JSON puro entre `const SALA =` e `// fim da SALA`) ──
// Coordenadas locais: x para a direita de quem entra, z para trás (a entrada em +z). `lado` -1 = a bacia da esquerda; `dx` = do centro da bacia;
// `dz` = os braseiros, atrás do centro da bacia (a metade da frente fica para o dado, em `dado_z`); `pendura` = o pé dos braseiros pendurados.
// prettier-ignore
const SALA = {"sala":{"RX":8,"Z1":2,"Z0":-14,"TETO":4.4},"furo":[4,-7],"balanca":{"x":-2.5,"z":-8.0,"arm":1.37,"panR":0.84,"panY":0.8,"thmax":0.11,"cartela":1.05},"braseiros":[{"nome":"n1","lado":-1,"tam":"P","dx":-0.45},{"nome":"n2","lado":-1,"tam":"P","dx":0},{"nome":"n3","lado":-1,"tam":"P","dx":0.45},{"nome":"n4","lado":1,"tam":"P","dx":-0.52},{"nome":"grande","lado":1,"tam":"G","dx":0},{"nome":"n5","lado":1,"tam":"P","dx":0.52}],"dz":-0.22,"dado_z":0.4,"pendura":2.25,"aro":0.15,"aroG":0.2,"tam":{"P":{"r":0.17,"h":0.24,"peso":1},"G":{"r":0.28,"h":0.4,"peso":2}},"dado":2,"porta":{"n":3,"frase":["acender","n3","brasa"],"x":3.3,"y":1.75},"fiel":["igual","conf"],"boatos":[{"e":[0],"w":["acender","brasa","n1","boato"]},{"e":[0,4],"w":["n1","e","grande","boato"]},{"e":[2,3],"w":["n3","e","n4","boato"]},{"e":[2,4],"w":["n3","e","grande","boato"]}],"lei":{"k":1,"w":["n1","boato","igual","verdade","conf"]},"moldura":{"x":-2.5,"z":-9.475,"lei":2.33,"leiSize":0.27,"linhas":[1.96,1.62],"col":0.95,"size":0.22,"w":3.9,"h":2.75,"d":0.25},"chamaCaida":{"P":0.2,"G":0.28},"leitura":[-2.5,-6.0],"frente":0.5,"solucao":{"set":["n3","n5","grande"],"lado":"esq"},"tempo":{"corda":0.8,"queda":0.45,"leitura":0.6,"pesa":1.4,"conta":0.75}}; // fim da SALA

type PState = 'hang' | 'lit' | 'fall' | 'down';
interface Pend {
  i: number;
  x: number;
  z: number;
  r: number;
  h: number;
  g: THREE.Group;
  rope: THREE.Mesh;
  ropeMat: THREE.MeshLambertMaterial;
  flame: THREE.Sprite;
  glow: THREE.Sprite;
  light: Emitter;
  coal: THREE.MeshLambertMaterial;
  label: Inscription;
  state: PState;
  waitHand: boolean; // (acabou de acender: a corda só começa a queimar com o dado de volta na mão, o fim da cena do dado queimando)
  t: number;
  y: number; // o deslocamento (para baixo) desde o alto
  vy: number;
  box: Box;
}

export function buildC2BalancaAcesa(ctx: Ctx): Room {
  const kit = new Kit('umida');
  kit.lively = true;
  const M = pesoMats(770);
  const B = new Batch();
  const boxes: Box[] = [];
  const rects: Rect[] = [];
  const { RX, Z1, Z0, TETO: RH } = SALA.sala;
  const BA = SALA.balanca;
  const MO = SALA.moldura;
  const [HX, HZ] = SALA.furo;
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const TW = 0.4;
  const wallBox = (x0: number, z0: number, x1: number, z1: number, h: number) => {
    B.stone(x1 - x0, h, z1 - z0, M.wall, (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    boxes.push({ min: V(x0, 0, z0), max: V(x1, h, z1) });
    rects.push([x0, z0, x1, z1]);
  };
  const PD = planDoors('A Balança Acesa'); // i18n-ok (a chave da planta)
  if (import.meta.env.DEV && PLANTA_ON && (PD.exit.side !== 'B' || PD.entry.side !== 'F')) console.warn('A Balança Acesa: a planta não põe a porta no fundo e a entrada na frente', PD); // i18n-ok

  // ══ O CHÃO, O TETO (com o furo da face 4) E AS PAREDES ══
  kit.add(floorPlane(-RX, RX, Z0, Z1, 0, M.floor, 2 * ST));
  const ceilM = perMeter(M.ceil);
  ceilM.side = THREE.DoubleSide;
  kit.group.add(ceilingWithHoles(-RX, RX, Z0, Z1, RH, [[HX, HZ]], ceilM, 0.5));
  wallBox(-RX - TW, Z0, -RX, Z1, RH);
  wallBox(RX, Z0, RX + TW, Z1, RH);
  const entrance = buildEntrance(kit, { x0: -RX, x1: RX, z: Z1, h: RH, wallMat: M.wall, uvScale: ST, thick: TW });
  const door = buildDoor(kit, { x0: -RX, x1: RX, z0: Z0, h: RH, lamps: 2, connected: true, wallMat: M.wall, uvScale: ST, thick: TW });
  // o furo (um dos quatro da face 4: `skyHoles`) e o que a água fez embaixo dele
  narrowHole(kit, HX, HZ, RH, { r: 0.5, tube: 3.4, floorY: 0, light: 14 });
  shallowPool(kit, HX + 0.1, 0, HZ + 0.15, 0.9, 0.7, 11, 0.3);
  wetPatch(kit, HX, 0, HZ, 1.9, 1.5, 12, 0.2);

  // ══ A BALANÇA ══
  const bal = makeRoberval(kit, ctx, B, M, { x: BA.x, z: BA.z, arm: BA.arm, panR: BA.panR, panY: BA.panY, thmax: BA.thmax, cartela: BA.cartela, dadoZ: SALA.dado_z, words: SALA.fiel, seed: 771 });
  const conf = bal.words.cartela.panels[1];

  // ══ A MOLDURA (atrás da balança): a lei em cima, os quatro boatos em duas colunas ══
  const mz = MO.z - MO.d / 2;
  B.stone(MO.w, MO.h, MO.d, M.dressed, MO.x, MO.h / 2, mz);
  B.stone(MO.w + 0.12, 0.08, MO.d + 0.1, M.dressed, MO.x, MO.h + 0.04, mz);
  boxes.push({ min: V(MO.x - MO.w / 2, 0, MO.z - MO.d), max: V(MO.x + MO.w / 2, MO.h + 0.08, MO.z) });
  // (o jogador não passa entre a balança e a moldura: um bloco só, da frente dos pratos até o fundo da moldura)
  rects.push([MO.x - MO.w / 2, MO.z - MO.d, MO.x + MO.w / 2, BA.z - BA.panR, MO.h + 0.1]);
  const WZ = MO.z + 0.012;
  const lei = kit.inscribe({ words: SALA.lei.w, x: MO.x, y: MO.lei, z: WZ, nx: 0, nz: 1, size: MO.leiSize, age: 0.12, seed: 781, plaque: true });
  const boatos = SALA.boatos.map((b, k) =>
    kit.inscribe({ words: b.w, x: MO.x + (k % 2 ? 1 : -1) * MO.col, y: MO.linhas[Math.floor(k / 2)], z: WZ, nx: 0, nz: 1, size: MO.size, age: 0.18, seed: 783 + k * 2, lead: true }),
  );

  // ══ A FRASE DA PORTA (à direita do arco) e os três soquetes ══
  const PO = SALA.porta;
  const frase = kit.inscribe({ words: PO.frase, x: PO.x, y: PO.y, z: Z0 + 0.03, nx: 0, nz: 1, size: 0.26, age: 0.2, seed: 791, lead: true });
  const socks: THREE.MeshBasicMaterial[] = [];
  for (let j = 0; j < PO.n; j++) {
    const sx = PO.x - 0.4 + j * 0.4;
    const sy = PO.y - 0.42;
    kit.box(0.24, 0.24, 0.12, kit.stone, sx, sy, Z0 + 0.06, false);
    boxes.push({ min: V(sx - 0.12, sy - 0.12, Z0), max: V(sx + 0.12, sy + 0.12, Z0 + 0.12) });
    const m = new THREE.MeshBasicMaterial({ color: 0x2a1a14, fog: false });
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.065, 6), m);
    dot.position.set(sx, sy, Z0 + 0.125);
    kit.group.add(dot);
    socks.push(m);
  }
  rects.push([PO.x - 0.6, Z0 - 0.05, PO.x + 0.6, Z0 + 0.13, PO.y - 0.3]);

  // ══ OS BRASEIROS PENDURADOS ══
  const ironBowl = M.iron;
  const ropeGeo = new THREE.BoxGeometry(0.035, 1, 0.035);
  const pend: Pend[] = SALA.braseiros.map((b, i) => {
    const S = SALA.tam[b.tam as 'P' | 'G'];
    const x = BA.x + b.lado * BA.arm + b.dx;
    const z = BA.z + SALA.dz;
    const g = new THREE.Group();
    g.position.set(x, SALA.pendura, z);
    kit.group.add(g);
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, px: number, py: number, pz: number) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(px, py, pz);
      m.castShadow = true;
      m.userData.noCollide = true; // (pendurado acima da cabeça; caído, a caixa `box` responde por ele)
      g.add(m);
      return m;
    };
    // a cesta: o corpo de ferro, a borda, as brasas e a travessa por onde a corda entra na boca
    add(new THREE.CylinderGeometry(S.r, S.r * 0.72, S.h, 12), ironBowl, 0, S.h / 2, 0);
    add(new THREE.TorusGeometry(S.r, 0.016, 4, 14).rotateX(Math.PI / 2), M.ironDark, 0, S.h, 0);
    add(new THREE.BoxGeometry(2 * S.r, 0.025, 0.025), M.ironDark, 0, S.h * 0.75, 0);
    const coal = new THREE.MeshLambertMaterial({ color: 0x1c1516, emissive: 0x000000 });
    for (let k = 0; k < 4; k++) add(new THREE.DodecahedronGeometry(S.r * 0.32), coal, Math.cos(k * 1.7) * S.r * 0.45, S.h - 0.02, Math.sin(k * 1.7) * S.r * 0.45);
    // o NOME no corpo da cesta, de frente para quem lê a moldura: os pontos do número (ou o glifo GRANDE) talhados no ferro, com cal, sem
    // plaqueta nem moldura (uma plaqueta quadrada com pontos lia como a face de um dado, a lição da pedra da s5)
    const lab = b.tam === 'G' ? SALA.aroG : SALA.aro;
    const label = kit.inscribe({ words: [b.nome], x, y: SALA.pendura + S.h * 0.5, z: z + S.r + 0.012, nx: 0, nz: 1, size: lab, age: 0.12, seed: 801 + i * 3 });
    for (const p of label.panels) g.attach(p.mesh);
    // a corda: do furo de ferro do teto até a boca
    const ropeMat = new THREE.MeshLambertMaterial({ color: 0x8a7550 });
    const rope = new THREE.Mesh(ropeGeo, ropeMat);
    rope.userData.noCollide = true;
    kit.group.add(rope);
    kit.box(0.12, 0.04, 0.12, M.ironDark, x, RH - 0.02, z, false); // (a bucha de ferro no teto)
    // a chama (aparece acesa) e a luz dela
    const fw = S.r * 2.8;
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    flame.center.set(0.5, 0);
    flame.scale.set(fw, fw * (FLAME_H / FLAME_W), 1);
    flame.position.set(0, S.h - 0.03, 0);
    flame.visible = false;
    g.add(flame);
    const glow = kit.flameGlow(0, S.h + 0.2, 0, S.r * 7);
    g.add(glow);
    glow.visible = false;
    const light = kit.light(x, SALA.pendura + S.h + 0.3, z + 0.3, 0xff8a2a, 0);
    light.range = 6;
    const pb: Box = { min: V(x - S.r, -50, z - S.r), max: V(x + S.r, -50, z + S.r) };
    return { i, x, z, r: S.r, h: S.h, g, rope, ropeMat, flame, glow, light, coal, label, state: 'hang' as PState, waitHand: false, t: 0, y: 0, vy: 0, box: pb };
  });
  const isLit = (p: Pend) => p.state !== 'hang';
  const setRope = (p: Pend, len: number) => {
    p.rope.visible = len > 0.01;
    p.rope.scale.y = Math.max(0.01, len);
    p.rope.position.set(p.x, RH - len / 2, p.z);
  };
  const ropeFull = (p: Pend) => RH - (SALA.pendura + p.h * 0.75);
  const hang = (p: Pend) => {
    p.state = 'hang';
    p.waitHand = false;
    p.t = 0;
    p.y = 0;
    p.vy = 0;
    p.g.position.y = SALA.pendura;
    p.ropeMat.color.setHex(0x8a7550);
    setRope(p, ropeFull(p));
    p.box.min.y = p.box.max.y = -50;
  };
  pend.forEach(hang);
  const sandAt = (p: Pend) => bal.panY(SALA.braseiros[p.i].lado as -1 | 1);
  const panLoad = (): [number, number] => {
    const l: [number, number] = [0, 0];
    for (const p of pend) if (p.state === 'down') l[SALA.braseiros[p.i].lado < 0 ? 0 : 1] += SALA.tam[SALA.braseiros[p.i].tam as 'P' | 'G'].peso;
    return l;
  };

  // ══ A LUZ (tochas nas paredes dos lados, longe das escritas e do furo) e o desgaste ══
  for (const sx of [-1, 1]) {
    for (const z of [-2.8, -11.8]) {
      kit.torch(sx * (RX - 0.05), 2.0, z, -sx, 0, z + sx, 0xff9a3c, 30);
      kit.soot(sx * RX, 2.5, z, -sx, 0, 0.6, Math.min(0.9, RH - 2.55));
    }
  }
  tideLine(kit, -RX, Z1, -RX, Z0, 0, 1, 0, 0.6);
  tideLine(kit, RX, Z1, RX, Z0, 0, -1, 0, 0.5);
  seep(kit, RX, RH - 0.05, -4.0, -1, 0, 2.2, 0.5);
  seep(kit, -RX, RH - 0.05, -12.6, 1, 0, 2.4, 0.5);
  wetPatch(kit, 5.6, 0, -12.2, 0.8, 1.1, 13, 0.1);

  B.flush(kit);
  kit.bake();
  kit.group.userData.ownShadows = false;

  // ══ O ESTADO ══
  type Fase = 'livre' | 'pesa' | 'conta' | 'certo' | 'erro';
  let fase: Fase = 'livre';
  let ft = 0; // o tempo na fase
  let used = 0; // ignições («ACENDER TRÊS BRASEIRO»: a 3ª esfria os outros)
  let readT = 0;
  let failT = -1;
  let pulse = false; // o UM da lei pulsando (a Casa contou e a lei não valeu)
  let verdade: number[] = []; // os boatos verdadeiros do conjunto que caiu (a Casa os acende um por um)
  let shown = 0;
  let solved = false;
  let doorK = 0;
  let releaseDie = false;
  let clock = 0;
  let aimIdx = -1;
  let lastAim = -1;
  let lastAimT = -1;
  let lock = -1;
  let prevState = ctx.die.state;
  const gate = shotGate(ctx.die);
  const armed = () => !solved && fase === 'livre' && used < PO.n;
  const bowlC = (p: Pend) => V(p.x, p.g.position.y + p.h / 2, p.z);
  const holdsB = (k: number) => SALA.boatos[k].e.every((i) => isLit(pend[i]));
  const ignite = (p: Pend) => {
    p.state = 'lit';
    p.waitHand = true;
    p.t = 0;
    used++;
    ctx.sfx('ignite', `bacesa${p.i}`);
  };
  const resetAll = () => {
    pend.forEach(hang);
    bal.reset();
    used = 0;
    readT = 0;
    failT = -1;
    pulse = false;
    verdade = [];
    shown = 0;
    fase = 'livre';
    ft = 0;
  };
  const fail = (t: number) => {
    fase = 'erro';
    failT = t;
    ctx.sfx('error');
    ctx.caption(T('A Casa não aceitou', 'The House did not accept it', 'La Casa no lo aceptó'), T('Não era isso.', "That wasn't it.", 'No era eso.'), '#cfc6e8');
  };

  const update = (dt: number, t: number) => {
    clock += dt;
    gate.tick();
    const d = ctx.die;
    if (prevState === 'hand' && d.state === 'flying') lock = d.face === 3 && clock - lastAimT < 0.25 ? lastAim : -1;
    if (d.state === 'hand') {
      lock = -1;
      releaseDie = false;
      for (const p of pend) p.waitHand = false;
    }
    prevState = d.state;
    // ── o dado de Fogo num braseiro pendurado ──
    if (d.face === 3 && (d.state === 'flying' || d.state === 'rest') && gate.ready()) {
      for (const p of pend) {
        if (p.state !== 'hang') continue;
        if (lock >= 0 && lock !== p.i) continue;
        if (bowlC(p).distanceTo(d.pos) > p.r + 0.15) continue;
        if (!gate.take()) break;
        if (armed()) ignite(p);
        else ctx.sfx('error'); // (frio: os três já foram, ou a Casa está pesando)
        break;
      }
    }
    // ── a corda queimando, a queda, o pouso na areia ──
    for (const p of pend) {
      if (p.state === 'lit') {
        if (!p.waitHand && !ctx.paused()) p.t += dt;
        const k = Math.min(1, p.t / SALA.tempo.corda);
        p.ropeMat.color.setHex(k > 0.5 ? 0x2a2018 : p.waitHand ? 0x8a7550 : 0x5a4630);
        if (k >= 1) {
          p.state = 'fall';
          p.vy = 0;
          setRope(p, ropeFull(p) * 0.45); // (o pedaço de cima fica na bucha, queimado)
        }
      } else if (p.state === 'fall') {
        p.vy -= 14 * dt;
        p.y += p.vy * dt;
        const floor = sandAt(p) - SALA.pendura;
        if (p.y <= floor) {
          p.y = floor;
          p.state = 'down';
          ctx.sfx('weightDown');
        }
      }
      if (p.state === 'down') p.y = sandAt(p) - SALA.pendura; // (anda com a bacia)
      p.g.position.y = SALA.pendura + p.y;
      if (p.state === 'down') {
        p.box.min.y = p.g.position.y;
        p.box.max.y = p.g.position.y + p.h;
      }
      // a chama: acesa desde o fogo, na corda, na queda e na areia
      const on = isLit(p);
      p.flame.visible = on;
      p.glow.visible = on;
      p.coal.emissive.setHex(on ? 0x6a1c08 : 0x000000);
      if (on) {
        // na areia a chama abaixa (a areia abafa a cesta): uma língua baixa por cima das brasas, que não tapa a moldura atrás da balança
        const low = p.state === 'down';
        const tam = SALA.braseiros[p.i].tam as 'P' | 'G';
        const fw = p.r * (low ? 1.7 : 2.8);
        p.flame.scale.set(fw, low ? SALA.chamaCaida[tam] : fw * (FLAME_H / FLAME_W), 1);
        p.glow.scale.setScalar(p.r * (low ? 4 : 7));
        p.flame.material.map = kit.frame(t * 9 + p.i * 2, true);
        p.glow.material.opacity = 0.26 + 0.05 * Math.sin(t * 13 + p.i);
      }
      p.light.intensity = on ? (p.r > 0.2 ? 12 : 8) * (0.92 + 0.08 * Math.sin(t * 11 + p.i * 3)) : 0;
      p.light.pos.set(p.x, p.g.position.y + p.h + 0.3, p.z + 0.3);
    }
    // o braseiro sob a mira clareia a corda
    const aimed = aimIdx;
    aimIdx = -1;
    for (const p of pend) if (p.state === 'hang') p.ropeMat.color.setHex(aimed === p.i ? 0xe0b878 : 0x8a7550);
    // ── a balança e o julgamento ──
    bal.load = panLoad();
    bal.update(dt);
    if (fase === 'livre' && !solved) {
      const side = bal.dieSide();
      const ready = used === PO.n && pend.every((p) => p.state === 'hang' || p.state === 'down') && side !== 0 && d.state === 'rest' && d.face === 2;
      if (ready) {
        if (!ctx.paused()) readT += dt;
        if (readT > SALA.tempo.leitura) {
          // a Casa pesa: o veredito é o que ela pesou no pouso (recolher o dado agora não muda nada)
          readT = 0;
          fase = 'pesa';
          ft = 0;
          bal.dieFrozen = side;
          bal.show = true;
          bal.unlock();
        }
      } else readT = 0;
    } else if (fase === 'pesa') {
      ft += dt;
      if (ft > SALA.tempo.pesa && bal.settled) {
        if (bal.target() !== 0) fail(2.4); // (pende: MAIS e MENOS dizem o lado; o erro é de peso)
        else {
          fase = 'conta';
          ft = 0;
          verdade = SALA.boatos.map((_, k) => k).filter(holdsB);
          shown = 0;
        }
      }
    } else if (fase === 'conta') {
      ft += dt;
      const C = SALA.tempo.conta;
      while (shown < verdade.length && ft > C * (shown + 1)) {
        shown++;
        ctx.sfx('spread');
      }
      if (ft > C * (verdade.length + 1) + 0.3) {
        if (verdade.length === SALA.lei.k) {
          fase = 'certo';
          solved = true;
          ctx.sfx('piece');
          ctx.sfx('door');
          door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
        } else {
          pulse = true;
          fail(2.6);
        }
      }
    } else if (fase === 'erro') {
      if (!ctx.paused() && failT < 90) failT -= dt;
      if (failT < 0) {
        failT = 99; // (o escuro: espera a Casa repor)
        ctx.blackout(2.5, () => {
          resetAll();
          releaseDie = true;
          ctx.sfx('rise');
        });
      }
    }
    // ── as escritas ──
    const ease = (p: { fire?: number; mat: THREE.MeshLambertMaterial }, v: number, floor = 0.62) => {
      p.fire = (p.fire ?? 0) + (v - (p.fire ?? 0)) * Math.min(1, dt * 6);
      p.mat.color.setScalar(floor + (1 - floor) * Math.min(1, p.fire));
    };
    boatos.forEach((ins, k) => {
      const on = (fase === 'conta' || fase === 'erro' || fase === 'certo') && verdade.slice(0, shown).includes(k) ? 1 : 0;
      for (const p of ins.panels) ease(p, on);
    });
    lei.panels.forEach((p, j) => {
      const v = solved ? 1 : pulse && j === 0 ? 0.5 + 0.5 * Math.sin(clock * 9) : 0;
      ease(p, v);
    });
    ease(conf, solved ? 1 : 0, 0.5);
    frase.panels.forEach((p) => {
      const v = solved ? 1 : p.id === 'acender' ? (used > 0 ? 0.7 : 0) : p.id === 'n3' ? used / PO.n : 0;
      ease(p, v);
    });
    socks.forEach((m, j) => m.color.setHex(solved ? 0xffd36b : j < used ? 0xff7a2e : 0x2a1a14));
    doorK += ((solved && ft > 0.8 ? 1 : 0) - doorK) * Math.min(1, dt * 2.2);
    if (solved) ft += dt;
    door.setOpen(doorK);
  };

  if (import.meta.env.DEV)
    (globalThis as Record<string, unknown>).__balancaAcesa = {
      state: () => ({
        fase,
        used,
        solved,
        door: +doorK.toFixed(2),
        theta: +bal.theta.toFixed(3),
        locked: bal.locked,
        load: bal.load,
        dieSide: bal.dieSide(),
        verdade,
        shown,
        pend: pend.map((p) => `${SALA.braseiros[p.i].nome}:${p.state}`),
      }),
      bowl: (i: number) => bowlC(pend[i]).toArray(),
      pan: (side: -1 | 1) => [bal.panX(side), bal.panY(side), BA.z + SALA.dado_z],
      ignite: (i: number) => armed() && pend[i].state === 'hang' && ignite(pend[i]),
      SALA,
    };

  return {
    chapter: 2,
    name: 'A Balança Acesa',
    subtitle: T('O que se acende, pesa.', 'What is lit has weight.', 'Lo que se enciende, pesa.'), // (provisório: o narrador revisa)
    theme: 'umida',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    entry: entrance.entry,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    skyHoles: [[HX, HZ]],
    fog: { color: '#080b0b', near: 7, far: 30 },
    ambient: { color: 0x5c7c76, intensity: 1.0 },
    boxes: [...boxes, ...kit.boxes, ...bal.boxes, ...pend.map((p) => p.box)],
    sockets: bal.sockets,
    ambience: { size: 0.85, drips: [{ x: HX + 0.1, y: 0, z: HZ + 0.15 }, { x: 5.6, y: 0, z: -12.2 }] },
    rects: () => [...rects, ...kit.rects, ...entrance.rects(), ...door.rects(doorK > 0.9), ...bal.rects],
    // a mira de Fogo: sobre um braseiro ainda pendurado, enquanto há ignições
    fireAim(o, dir) {
      let best: THREE.Vector3 | null = null;
      let bt = Infinity;
      let bi = -1;
      if (armed())
        for (const p of pend) {
          if (p.state !== 'hang') continue;
          const c = bowlC(p);
          const tt = (c.x - o.x) * dir.x + (c.y - o.y) * dir.y + (c.z - o.z) * dir.z;
          if (!(tt > 0.3 && tt < 12)) continue;
          const lat = Math.hypot(o.x + dir.x * tt - c.x, o.y + dir.y * tt - c.y, o.z + dir.z * tt - c.z);
          if (lat > p.r + 0.12) continue;
          // (o mais perto da mira, não o mais perto do olho: com a folga do raio, a mira num braseiro pegava o vizinho da frente)
          if (lat < bt) {
            bt = lat;
            bi = p.i;
            best = c;
          }
        }
      aimIdx = bi;
      lastAim = bi;
      lastAimT = clock;
      return best;
    },
    fireNear(p, r) {
      if (!gate.ready() || !armed()) return null;
      let best: THREE.Vector3 | null = null;
      let bd = r;
      for (const q of pend) {
        if (q.state !== 'hang' || (lock >= 0 && lock !== q.i)) continue;
        const c = bowlC(q);
        const dd = c.distanceTo(p);
        if (dd < bd) {
          bd = dd;
          best = c;
        }
      }
      return best;
    },
    clampDie(p, vel, e, R) {
      if (p.y > RH - R) {
        p.y = RH - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < -RX + R) {
        p.x = -RX + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > RX - R) {
        p.x = RX - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + R + 0.03) {
        p.z = Z0 + R + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY: () => 0,
    dieFloor: () => 0,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o dado de Peso numa bacia fica (é ele que manda pesar); o de Fogo volta sozinho; depois do erro, o de Peso também volta
    holdsDie: () => !releaseDie && ctx.die.face === 2 && bal.dieSide() !== 0,
    exitReached: () => ctx.player.pos.z < Z0 - 1.2,
    update(dt, t) {
      kit.tick(dt, t);
      update(dt, t);
    },
    reset() {
      resetAll();
      solved = false;
      doorK = 0;
      door.setOpen(0);
      releaseDie = false;
    },
    skip() {
      // resolvida: o TRÊS, o CINCO e o GRANDE acesos nas bacias, a balança no meio, a lei e IGUAL CONFIRMADO acesos e a porta aberta, sem som
      for (const p of pend) {
        if (!SALA.solucao.set.includes(SALA.braseiros[p.i].nome)) continue;
        p.state = 'down';
        setRope(p, ropeFull(p) * 0.45);
        p.ropeMat.color.setHex(0x2a2018);
      }
      bal.load = panLoad();
      bal.dieFrozen = -1; // (o dado pesou na esquerda)
      bal.force(0, false);
      bal.show = true;
      used = PO.n;
      verdade = SALA.boatos.map((_, k) => k).filter(holdsB);
      shown = verdade.length;
      fase = 'certo';
      solved = true;
      ft = 99;
      doorK = 1;
      door.setOpen(1);
      door.lampMats.forEach((m) => m.color.setHex(0xff7a2e));
    },
    isSolved: () => solved,
    dispose() {},
  };
}
