// O DADO NO MUNDO (DESIGN.md §146: saiu do scene.ts; o estado do dado continua no createScene e chega pelo contexto, cx). Duas fábricas,
// cada uma chamada no ponto do createScene onde o trecho estava:
//  · createDie: a física do dado arremessado (colisão com as caixas da sala, quiques, rolar, a brasa do Fogo), a mão no mundo, o recolher e o
//    olhar dirigido;
//  · createDieThrow: arremessar, a mira de posicionar (aimPoint), posicionar, a ação (E / AGIR) e escolher a face.
import * as THREE from 'three';
import { mao } from '../../story/mao';
import { conquistas } from '../../story/conquistas';
import type { BoxT } from './kinds';
import type { makePuffs } from '../puffs';
import type { Sfx } from '../audio';
import type { DieState, Room, Socket } from '../types';
import { T, type Text } from '../../i18n';
import { FACES } from '../../faces';
import type { Place } from '../place';
import type { Connector } from '../connector';
import type { Tool } from './api';
import { PAINEL, type PainelApi } from './painel';
import { ecoAoRecolher } from './eco';
import { naoLarga, naoTocado } from './nao';
import { trocaLivre, trocaMira, trocaPontos } from './troca';
import { rumble } from '../../input/gamepad';
import { dieFaceHud, faceKindOf } from '../../story/dieface';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface DieCtx {
  readonly feetY: number;
  animT: number;
  readonly camera: THREE.PerspectiveCamera;
  camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number };
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly dieP: THREE.Vector3;
  dieRoll: number;
  readonly dieRoom: number;
  dieState: DieState;
  readonly dieV: THREE.Vector3;
  readonly dieW: THREE.Vector3;
  readonly faceQ: (n: number) => THREE.Quaternion;
  readonly fwdV: THREE.Vector3;
  readonly gN: THREE.Vector3;
  landQ: THREE.Quaternion | null;
  readonly PHYS: Record<number, { speed: number; up: number; g: number; e: number; fr: number }>;
  readonly pitch: number;
  readonly pos: THREE.Vector3;
  readonly puffs: ReturnType<typeof makePuffs>;
  readonly R: number;
  readonly restQ: THREE.Quaternion;
  restReturn: number;
  restTimer: number;
  readonly rightV: THREE.Vector3;
  readonly rooms: Room[];
  readonly sfx: Sfx;
  readonly thrownFace: number;
  readonly tmpAxis: THREE.Vector3;
  readonly tmpC: THREE.Vector3;
  readonly tmpN: THREE.Vector3;
  readonly tmpQ: THREE.Quaternion;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly worldDie: THREE.Group;
  readonly yaw: number;
}

export function createDie(cx: DieCtx) {
  // as constantes do createScene declaradas antes desta fábrica, lidas uma vez (no caminho quente, sem passar pelo getter a cada uso)
  const {
    camera, clamp, dieP, dieV, dieW, faceQ, fwdV, gN, PHYS, pos, puffs, R, restQ, rightV, rooms, sfx, tmpAxis, tmpC, tmpN, tmpQ, toW, worldDie,
  } = cx;
  // ── movimento e colisão do dado ─────────────────────────────────────────
  const collideBox = (b: BoxT, e: number): THREE.Vector3 | null => {
    tmpC.set(clamp(dieP.x, b.min.x, b.max.x), clamp(dieP.y, b.min.y, b.max.y), clamp(dieP.z, b.min.z, b.max.z));
    tmpN.subVectors(dieP, tmpC);
    const d2 = tmpN.lengthSq();
    if (d2 >= R * R) return null;
    let pen: number;
    if (d2 > 1e-10) {
      const d = Math.sqrt(d2);
      tmpN.divideScalar(d);
      pen = R - d;
    } else {
      // centro dentro da caixa: empurra pelo eixo de menor penetração
      const opts6: [number, number, number, number][] = [
        [dieP.x - b.min.x, -1, 0, 0],
        [b.max.x - dieP.x, 1, 0, 0],
        [dieP.y - b.min.y, 0, -1, 0],
        [b.max.y - dieP.y, 0, 1, 0],
        [dieP.z - b.min.z, 0, 0, -1],
        [b.max.z - dieP.z, 0, 0, 1],
      ];
      opts6.sort((p, q) => p[0] - q[0]);
      tmpN.set(opts6[0][1], opts6[0][2], opts6[0][3]);
      pen = opts6[0][0] + R;
    }
    dieP.addScaledVector(tmpN, pen);
    const vn = dieV.dot(tmpN);
    if (vn < 0) dieV.addScaledVector(tmpN, -(1 + e) * vn);
    return tmpN;
  };

  const puffWarm = new THREE.Color(0.3, 0.24, 0.18); // (um tanto da luz quente das chamas, que a ambiente não conta)
  const puffN = new THREE.Vector3();
  const puffAt = new THREE.Vector3();
  let emberAcc = 0;
  const stepDie = (dt: number) => {
    const ph = PHYS[cx.thrownFace] ?? PHYS[1];
    dieV.y -= ph.g * dt;
    dieP.addScaledVector(dieV, dt);
    const vx0 = dieV.x;
    const vy0 = dieV.y;
    const vz0 = dieV.z;
    let ground = false;
    let flat = true;
    // chão (plano ou rampa)
    const room = rooms[cx.dieRoom];
    const fy = room.dieFloor(dieP.x, dieP.z) + R;
    if (dieP.y < fy) {
      const eps = 0.05;
      const gx = (room.dieFloor(dieP.x + eps, dieP.z) - room.dieFloor(dieP.x - eps, dieP.z)) / (2 * eps);
      const gz = (room.dieFloor(dieP.x, dieP.z + eps) - room.dieFloor(dieP.x, dieP.z - eps)) / (2 * eps);
      gN.set(-gx, 1, -gz).normalize();
      dieP.y = fy;
      const vn = dieV.dot(gN);
      if (vn < 0) dieV.addScaledVector(gN, -(1 + ph.e) * vn);
      ground = true;
      flat = gN.y > 0.98;
    }
    room.clampDie(dieP, dieV, ph.e, R);
    for (const b of room.boxes) {
      const n = collideBox(b, ph.e);
      if (n && n.y > 0.7) ground = true;
    }
    const imp = Math.hypot(dieV.x - vx0, dieV.y - vy0, dieV.z - vz0);
    sfx.bounce(imp);
    if (imp > 1.4) rumble('die', Math.min(1, (imp - 1.4) / 5)); // (§222: o dado batendo, leve, no controle)
    // a pancada levanta poeira (DESIGN.md §100): no ponto do toque, espalhando rente à superfície. A normal é a direção do tranco
    if (imp > 1.7) {
      puffN.set(dieV.x - vx0, dieV.y - vy0, dieV.z - vz0).divideScalar(imp);
      puffAt.copy(dieP).addScaledVector(puffN, -R);
      toW(cx.dieRoom, puffN.add(puffAt), puffN);
      toW(cx.dieRoom, puffAt);
      puffs.hit(puffAt, puffN.sub(puffAt).normalize(), Math.min(1, (imp - 1.7) / 6));
    }
    // o dado de Fogo deixa brasas para trás no voo
    if (cx.thrownFace === 3 && (emberAcc += dt) > 0.034) {
      emberAcc = 0;
      toW(cx.dieRoom, dieP, puffAt);
      puffs.ember(puffAt, dieV);
    }
    if (ground) {
      const k = Math.exp(-ph.fr * dt);
      dieV.x *= k;
      dieV.z *= k;
      if (flat && Math.abs(dieV.y) < 0.6) dieV.y = 0;
      dieW.set(dieV.z, 0, -dieV.x).divideScalar(R * 1.6); // rola no chão
    }
    cx.dieRoll = ground && flat ? Math.min(1, Math.hypot(dieV.x, dieV.z) / 6) : 0;
    if (ground && dieV.length() < 0.45) cx.restTimer += dt;
    else cx.restTimer = 0;
    if (cx.restTimer > 0.2) {
      cx.dieState = 'rest';
      dieV.set(0, 0, 0);
      cx.restReturn = 0;
      if (cx.landQ) {
        restQ.copy(cx.landQ); // o dado da abertura já chegou assim: nada de se debater no chão
        cx.landQ = null;
      } else {
        const yawQ = tmpQ.setFromAxisAngle(tmpAxis.set(0, 1, 0), Math.random() * Math.PI * 2);
        restQ.copy(yawQ).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))).multiply(faceQ(cx.thrownFace));
      }
      room.onDieRest?.();
      sfx.play('rest');
      cx.dieRoll = 0;
    }
  };

  // onde fica o dado na mão (em coordenadas do mundo): por aqui ele sai e volta
  const handWorld = (out: THREE.Vector3) => {
    camera.updateMatrixWorld();
    camera.getWorldDirection(fwdV);
    rightV.set(Math.cos(cx.yaw), 0, -Math.sin(cx.yaw));
    return out.copy(camera.position).addScaledVector(fwdV, 0.6).addScaledVector(rightV, 0.3).setY(camera.position.y - 0.26);
  };
  const animFrom = new THREE.Vector3();
  const animTo = new THREE.Vector3();

  // recolher: o dado voa de volta até a mão (em vez de sumir)
  const recall = () => {
    if (cx.dieState === 'hand' || cx.dieState === 'returning' || cx.dieState === 'placing') return;
    if (worldDie.position.y < cx.feetY - 14) conquistas.fez('abismo'); // (caiu no abismo ou na fenda)
    animFrom.copy(worldDie.position);
    cx.animT = 0;
    mao.fez('recolhe');
    cx.dieState = 'returning';
    sfx.play('recall', naoLarga() ? 0.3 : 1);
  };

  // vira a câmera suavemente para um ponto do MUNDO (o `ctx.lookAt` das salas faz o mesmo com um ponto da sala)
  const lookAtWorld = (gp: THREE.Vector3, dur: number) => {
    const wx = gp.x - pos.x;
    const wy = gp.y - pos.y;
    const wz = gp.z - pos.z;
    const y1 = Math.atan2(-wx, -wz);
    const dy = Math.atan2(Math.sin(y1 - cx.yaw), Math.cos(y1 - cx.yaw)); // caminho mais curto
    cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: cx.yaw + dy, p1: clamp(Math.atan2(wy, Math.hypot(wx, wz)), -1.0, 1.0), t: 0, dur };
  };
  return { puffWarm, stepDie, handWorld, animFrom, animTo, recall, lookAtWorld };
}

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface DieThrowCtx {
  readonly animFrom: THREE.Vector3;
  animT: number;
  readonly animTo: THREE.Vector3;
  readonly applyFace: (n: number) => void;
  readonly arcTo: (a: THREE.Vector3, b: THREE.Vector3, speed: number, g: number, alto?: boolean) => THREE.Vector3 | null;
  readonly busy: () => boolean;
  readonly camera: THREE.PerspectiveCamera;
  readonly caption: (title: Text, sub: Text, color: string, kind?: 'room' | 'recusa') => void | undefined;
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly connectorAt: (p: THREE.Vector3, y?: number) => Connector | null;
  readonly curRoom: number;
  readonly dieP: THREE.Vector3;
  dieRoom: number;
  dieState: DieState;
  dieThrown: boolean;
  readonly dieV: THREE.Vector3;
  readonly dieW: THREE.Vector3;
  readonly face: number;
  readonly fireAimOn: boolean;
  readonly fireAimPt: THREE.Vector3;
  readonly flashFace: (n: number) => void;
  readonly fwdV: THREE.Vector3;
  readonly handWorld: (out: THREE.Vector3) => THREE.Vector3;
  readonly hasDie: boolean;
  readonly inExitCorridor: (r: Room, p: THREE.Vector3, d0?: number, d1?: number, w?: number) => boolean;
  readonly interact: (tiro?: boolean) => boolean;
  readonly moveVel: THREE.Vector3;
  readonly ndc0: THREE.Vector2;
  readonly nearSurfaces: () => THREE.Object3D[];
  readonly painel: PainelApi; // (§184, ?painel=1) a auto-mira
  readonly PHYS: Record<number, { speed: number; up: number; g: number; e: number; fr: number }>;
  readonly places: Place[];
  readonly R: number;
  readonly ray: THREE.Raycaster;
  readonly recall: () => void;
  restTimer: number;
  readonly roomAt: (p: THREE.Vector3, feet?: number) => number;
  readonly rooms: Room[];
  readonly setTool: (t: Tool) => void;
  readonly sfx: Sfx;
  thrownFace: number;
  readonly tmpAxis: THREE.Vector3;
  readonly tmpV: THREE.Vector3;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly tool: Tool;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly updateMats: () => void;
  readonly worldDie: THREE.Group;
  readonly worldModel: THREE.Group;
  readonly wtmp: THREE.Vector3;
}

export function createDieThrow(cx: DieThrowCtx) {
  // as constantes do createScene declaradas antes desta fábrica, lidas uma vez (no caminho quente, sem passar pelo getter a cada uso)
  const {
    animFrom, animTo, applyFace, busy, camera, caption, clamp, connectorAt, dieP, dieV, dieW, fwdV, handWorld, inExitCorridor, moveVel, ndc0,
    nearSurfaces, PHYS, places, R, ray, recall, roomAt, rooms, setTool, sfx, tmpAxis, tmpV, toL, toW, updateMats, worldDie, worldModel, wtmp,
  } = cx;
  const throwDie = () => {
    if (cx.dieState !== 'hand' || busy()) return;
    mao.fez('arremessa');
    cx.thrownFace = cx.face;
    cx.dieThrown = true;
    updateMats();
    const ph = PHYS[cx.face] ?? PHYS[1];
    camera.getWorldDirection(fwdV);
    cx.dieRoom = cx.curRoom;
    handWorld(dieP);
    toL(cx.dieRoom, dieP); // a posição (e a velocidade) do dado são locais à sala dele
    const eyeL = toL(cx.dieRoom, new THREE.Vector3().copy(camera.position));
    const hit = (p: THREE.Vector3) => rooms[cx.dieRoom].boxes.some((b) => (p.x - clamp(p.x, b.min.x, b.max.x)) ** 2 + (p.y - clamp(p.y, b.min.y, b.max.y)) ** 2 + (p.z - clamp(p.z, b.min.z, b.max.z)) ** 2 < R * R);
    {
      // (enigmista, DESIGN.md §123) a mão fica 0,6 m à frente do olho: colado numa grade ou num muro, o dado nascia DO OUTRO LADO deles.
      // Agora ele sai do último ponto livre entre o olho e a mão (no espaço aberto, nada muda)
      const q = new THREE.Vector3();
      let free = 0;
      for (let k = 1; k <= 12; k++) {
        q.lerpVectors(eyeL, dieP, k / 12);
        if (hit(q)) break;
        free = k / 12;
      }
      if (free < 1) dieP.copy(q.lerpVectors(eyeL, dieP, free));
    }
    dieV.copy(fwdV).multiplyScalar(ph.speed);
    dieV.y += ph.up * ph.speed;
    dieV.addScaledVector(moveVel, 0.6); // herda um pouco do movimento de quem arremessa
    places[cx.dieRoom].dirToLocal(dieV);
    const mag = PAINEL ? cx.painel.aimMagnet() : null;
    if (cx.face === 3 && cx.fireAimOn) {
      // MIRA DE FOGO: o dado vai até o ponto da frase realçada
      const v = cx.arcTo(dieP, toL(cx.dieRoom, cx.fireAimPt, tmpV), ph.speed, ph.g);
      if (v) dieV.copy(v);
    } else if (mag) {
      // (§184, ?painel=1) AUTO-MIRA: a mira grudou num alvo de perto; o arremesso vai até ele (o arco calculado, como na mira de Fogo)
      toL(cx.dieRoom, tmpV.copy(mag));
      const antiga = import.meta.env.DEV && (globalThis as Record<string, unknown>).__miraAntiga; // (testes: medir como era)
      const am = rooms[cx.dieRoom].autoAim;
      const chega = !antiga && am && (typeof am.chega === 'function' ? am.chega(tmpV, cx.face) : am.chega);
      // (`Room.autoAim.chega`) se a força da face não alcança: a menor que alcança, com 3% de folga
      const dy = tmpV.y - dieP.y;
      const vMin = 1.03 * Math.sqrt(ph.g * (dy + Math.hypot(tmpV.x - dieP.x, dy, tmpV.z - dieP.z)));
      let v = cx.arcTo(dieP, tmpV, ph.speed, ph.g) ?? (chega ? cx.arcTo(dieP, tmpV, vMin, ph.g) : null);
      // (docs/cap4/puzzles.md §M.6, caso 9) a Troca: com a mira grudada numa casa, o voo é para ela (engine/troca.ts). Se o arco baixo bate em alguma coisa
      // no caminho, vai o alto (a mesma força, por cima) ou, onde o alcance não conta, o mais curto dos que passam
      if (cx.face === 4) {
        trocaMira(cx.dieRoom, mag);
        if (v && !antiga && !trocaLivre(cx.dieRoom, dieP, v, ph.g, 0.04)) {
          // (o meio dela primeiro; se nenhum passa, outro ponto da mesma casa)
          const procura = (de: THREE.Vector3, folga: number): THREE.Vector3 | null => {
            for (const p of [tmpV, ...trocaPontos(cx.dieRoom, de)]) {
              const dy2 = p.y - de.y;
              const vm = 1.03 * Math.sqrt(ph.g * (dy2 + Math.hypot(p.x - de.x, dy2, p.z - de.z)));
              for (const f of chega ? [ph.speed, vm, vm * 1.12, vm * 1.3] : [ph.speed])
                for (const alto of [false, true]) {
                  const q = cx.arcTo(de, p, f, ph.g, alto);
                  if (q && trocaLivre(cx.dieRoom, de, q, ph.g, folga)) return q;
                }
            }
            return null;
          };
          // De onde ele sai: da MÃO, que fica 0,3 m à direita e 0,6 m à frente do olho. Rente a uma coluna, o olho vê a casa e a mão não: se nenhum
          // arco passa dali, ele sai da linha do olho (à frente dele; ou junto dele, quando a pedra está colada na mão). Com 4 cm de folga; se
          // nenhum dos três tem, sem folga
          const saidas = [dieP.clone()];
          for (const k of [0.5, 0.05]) {
            const de = tmpV.clone().sub(eyeL).normalize().multiplyScalar(k).add(eyeL);
            de.y = Math.min(de.y, eyeL.y) - 0.1;
            if (!hit(de)) saidas.push(de);
          }
          let livre: THREE.Vector3 | null = null;
          for (const folga of [0.04, 0])
            for (const de of livre ? [] : saidas)
              if (!livre && (livre = procura(de, folga))) dieP.copy(de);
          v = livre ?? v;
        }
      }
      if (v) dieV.copy(v);
    }
    if (cx.face === 4 && !mag) trocaMira(cx.dieRoom, null);
    dieW.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
    toW(cx.dieRoom, dieP, worldDie.position);
    worldModel.scale.setScalar(0.42);
    worldDie.visible = true;
    cx.dieState = 'flying';
    cx.restTimer = 0;
    sfx.play('throw');
  };

  // Posicionar: em vez de arremessar, o jogador coloca o dado com cuidado no ponto
  // que a mira aponta (alcance curto). Serve pra apertar placa e acender o braseiro
  // com precisão — mas o dado "posicionado" não pega segredos: pra eles
  // ainda é preciso arremessar.
  const PLACE_RANGE = 3.2;
  const aimPoint = (): { p: THREE.Vector3; n: THREE.Vector3; room: number; obj: THREE.Object3D | null } | null => {
    camera.updateMatrixWorld();
    ray.setFromCamera(ndc0, camera);
    if (PAINEL && cx.painel.aimMagnet()) cx.painel.aimDir(ray.ray.direction); // (§184) a mira grudada num alvo de perto
    ray.far = PLACE_RANGE;
    // só dá pra posicionar dentro do salão (não no corredor, que é só passagem)
    const inside = (pt: THREE.Vector3) => {
      const cn = connectorAt(pt);
      if (cn) return cx.face === 6 && naoTocado(cn.from, pt) ? cn.from : -1; // (com o NÃO na mão, uma palavra riscável do corredor que a sala veste: FECHAR, na ponte do capítulo 3)
      const ri = roomAt(pt);
      const lp = toL(ri, pt, wtmp);
      if (lp.z < rooms[ri].doorZ - 0.1 || lp.z > rooms[ri].entranceZ - 0.15) return -1; // (a própria porta conta: há portas que são lousas)
      if (inExitCorridor(rooms[ri], lp, 0.1)) return -1;
      return ri;
    };
    if (PAINEL) {
      // (§184) a mira grudada num braseiro, cesto ou soquete: o dado assenta nele (o mesmo encaixe de quem mira a cesta), se o ponto passa nos
      // MESMOS testes do posicionar (o alcance, o corredor, a porta, a saída; docs/AUTOMIRA_PAINEL.md regra 1). Senão, vale o raio cru
      const sp = cx.painel.magnetSocket();
      if (sp && sp.distanceTo(ray.ray.origin) <= PLACE_RANGE) {
        const si = inside(sp);
        if (si >= 0) return { p: sp, n: new THREE.Vector3(0, 1, 0), room: si, obj: null };
      }
      if (sp) ray.setFromCamera(ndc0, camera);
    }
    const hit = ray.intersectObjects(nearSurfaces(), false)[0];
    if (!hit || !hit.face) return null;
    const ri = inside(hit.point);
    if (ri < 0) return null;
    const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if (n.dot(ray.ray.direction) > 0) n.negate();
    return { p: hit.point, n, room: ri, obj: hit.object };
  };
  const placeDie = () => {
    if (cx.dieState !== 'hand' || busy()) return;
    const a = aimPoint();
    if (!a) {
      caption(T('Longe demais', 'Too far', 'Demasiado lejos'), '', '#cfc6e8');
      return;
    }
    placeDieAt(a);
  };
  // o POSICIONAR a partir do ponto achado (`a`: ponto e normal do MUNDO, a sala, a superfície). A lousa-painel (§184, painel.ts) chama direto,
  // com o ponto da casa tocada: o mesmo caminho de hoje
  const placeDieAt = (a: { p: THREE.Vector3; n: THREE.Vector3; room: number; obj: THREE.Object3D | null }) => {
    if (cx.dieState !== 'hand' || busy()) return;
    mao.fez('posiciona');
    cx.thrownFace = cx.face;
    cx.dieThrown = false;
    updateMats();
    cx.dieRoom = a.room;
    animTo.copy(a.p).addScaledVector(a.n, R + 0.02);
    // encaixe: perto de um braseiro/altar, o dado vai exatamente pro centro, em cima dele
    const ap = toL(a.room, a.p, wtmp);
    let best = 0.6; // tolerância vertical (m)
    for (const s of rooms[a.room].sockets ?? []) {
      const dh = Math.hypot(ap.x - s.x, ap.z - s.z);
      const dy = Math.abs(ap.y - s.y);
      if (dh <= s.r && dy < best) {
        best = dy;
        toW(a.room, animTo.set(s.x, s.y + R + 0.02, s.z));
      }
    }
    // a mira caiu no braseiro (o cilindro invisível do modelo 3D, em qualquer altura): o dado vai para cima da cesta
    const sk = a.obj?.userData.socket as Socket | undefined;
    if (sk && sk.r > 0) toW(a.room, animTo.set(sk.x, sk.y + R + 0.02, sk.z));
    handWorld(animFrom);
    cx.animT = 0;
    dieV.set(0, 0, 0);
    dieW.set(0, 0, 0);
    worldDie.position.copy(animFrom);
    worldModel.scale.setScalar(0.3);
    worldDie.quaternion.setFromAxisAngle(tmpAxis.set(0, 1, 0), Math.random() * Math.PI * 2);
    worldDie.visible = true;
    cx.dieState = 'placing';
    sfx.play('throw', 0.4);
  };

  // (§192) o jogador recolhe: com a face DE NOVO na mão e o dado parado numa sala que ecoa, fica o eco (engine/eco.ts)
  const place = () => {
    if (!cx.hasDie || cx.tool !== 'die') return;
    if (cx.dieState === 'hand') placeDie();
    else {
      ecoAoRecolher();
      recall();
    }
  };

  // `tiro`: veio do clique, do Espaço ou do botão de arremessar, que atiram o dado (e não da tecla de agir)
  const action = (tiro = false) => {
    if (cx.interact(tiro)) return; // algo ao alcance (a porta, o giz no chão)? usa isso em vez de arremessar
    if (!cx.hasDie || cx.tool !== 'die') return;
    if (cx.dieState === 'hand') throwDie();
    else {
      ecoAoRecolher();
      recall();
    }
  };

  const selectFace = (n: number) => {
    const f = FACES[n - 1];
    if (!f) return;
    // (DESIGN.md §147: sem número nem nome na tela; o glifo pintado na face de cima do dado da mão acende, com o efeito dela: faceflash.ts)
    if (!f.unlocked) {
      cx.flashFace(n); // (selada: nada acende, só o som)
      sfx.play('locked');
      dieFaceHud.flash('nope'); // (§218: a plaquinha da face estremece e fica como estava)
      return;
    }
    if (cx.tool !== 'die') setTool('die');
    applyFace(n);
    sfx.play('face', n);
    cx.flashFace(n);
    dieFaceHud.flash(faceKindOf(n)); // (§218: a plaquinha da face na tela acende com a assinatura dela, mesmo com o dado lá fora)
  };
  const cycleFace = (dir: number) => {
    if (cx.tool !== 'die') {
      setTool('die');
      return;
    }
    let n = cx.face;
    for (let i = 0; i < 6; i++) {
      n = ((n - 1 + dir + 6) % 6) + 1;
      if (FACES[n - 1].unlocked) break;
    }
    selectFace(n);
  };
  return { aimPoint, place, placeDieAt, action, selectFace, cycleFace };
}
