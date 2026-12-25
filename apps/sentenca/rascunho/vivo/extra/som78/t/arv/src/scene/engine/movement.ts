// O MOVIMENTO DO JOGADOR: a colisão (círculo contra os retângulos das salas e corredores), andar, correr, o bastão, as rampas,
// os degraus e a gravidade (move / vertical). Saiu do scene.ts (DESIGN.md §145); o estado do motor chega pelo contexto (cx).
import * as THREE from 'three';
import type { Connector } from '../connector';
import { Sfx } from '../audio';
import { Place } from '../place';
import type { DieState, Rect, Room } from '../types';
import { pad, padGame } from '../../input/gamepad';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface MovementCtx {
  autoWalk: null | { x: number; z: number; speed: number; pitch?: number }; // (`pitch`: para onde o olhar desce andando; §191, a escada)
  readonly bounds: THREE.Box3[];
  readonly busy: () => boolean;
  readonly painel: import('./painel').PainelApi;
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly connectorAt: (p: THREE.Vector3, y?: number) => Connector | null;
  readonly chaoViagem: () => number | null; // (§239) o chão da cabine da viagem (null = sem viagem)
  readonly connectors: Connector[];
  readonly curRoom: number;
  readonly dieP: THREE.Vector3;
  readonly dieState: DieState;
  feetY: number;
  readonly keys: Set<string>;
  landKick: number;
  readonly moveVel: THREE.Vector3;
  readonly pinned: boolean;
  pitch: number;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  readonly R: number;
  readonly roomAt: (p: THREE.Vector3, feet?: number) => number;
  readonly rooms: Room[];
  readonly sfx: Sfx;
  readonly shakeHold: number;
  readonly shakeT: number;
  readonly stickX: number;
  readonly stickY: number;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  vy: number;
  readonly walkK: number;
  yaw: number;
}

export function createMovement(cx: MovementCtx) {
  // Colisão do jogador: círculo (raio PR) contra retângulos no plano XZ.
  const PR = 0.3;
  const pushOut = (r: Rect) => {
    if (r[4] !== undefined && cx.feetY >= r[4] - 0.3) return; // por cima do obstáculo: não bloqueia
    if (r[5] !== undefined && cx.feetY < r[5] - 0.5) return; // por baixo (o parapeito de uma galeria alta): não bloqueia
    const qx = cx.clamp(cx.pos.x, r[0], r[2]);
    const cz = cx.clamp(cx.pos.z, r[1], r[3]);
    const dx = cx.pos.x - qx;
    const dz = cx.pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= PR * PR) return;
    let nx: number;
    let nz: number;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2);
      nx = dx / d;
      nz = dz / d;
      cx.pos.x = qx + nx * PR;
      cx.pos.z = cz + nz * PR;
    } else {
      // centro dentro do retângulo: sai pelo lado mais próximo
      const l = cx.pos.x - r[0];
      const rr = r[2] - cx.pos.x;
      const f = cx.pos.z - r[1];
      const b = r[3] - cx.pos.z;
      const m = Math.min(l, rr, f, b);
      nx = m === l ? -1 : m === rr ? 1 : 0;
      nz = m === f ? -1 : m === b ? 1 : 0;
      if (nx !== 0) cx.pos.x = nx < 0 ? r[0] - PR : r[2] + PR;
      else cx.pos.z = nz < 0 ? r[1] - PR : r[3] + PR;
    }
    const vn = cx.moveVel.x * nx + cx.moveVel.z * nz;
    if (vn < 0) {
      cx.moveVel.x -= nx * vn;
      cx.moveVel.z -= nz * vn;
    }
  };

  const lcl = new THREE.Vector3();
  // obstáculos das salas vizinhas, em coordenadas do mundo
  const worldRects = (): Rect[] => {
    const out: Rect[] = [];
    for (let i = Math.max(0, cx.curRoom - 1); i <= Math.min(cx.rooms.length - 1, cx.curRoom + 1); i++) {
      const pl = cx.places[i];
      // (uma sala por cima ou por baixo da outra: acima do teto dela, ou bem abaixo do chão, as paredes dela não contam)
      const b = cx.bounds[i];
      if (cx.feetY > pl.pos.y + b.max.y - 0.2 || cx.feetY + 1.8 < pl.pos.y + b.min.y) continue;
      for (const r of cx.rooms[i].rects(cx.feetY - pl.pos.y)) out.push(pl.rectToWorld(r));
    }
    // (DESIGN.md §135: o corredor de uma ligação fora da fila conta também na sala de chegada, a Biblioteca)
    for (const c of cx.connectors) if (c.from === cx.curRoom || c.from === cx.curRoom - 1 || c.to === cx.curRoom) out.push(...c.rects);
    return out;
  };

  const MAX_SPEED = 4.2; // m/s (antes 2,7)
  const STRIDE = 1.7; // metros por passo
  const SPRINT = 1.35; // Shift (PC)
  let levado = false; // (a sala o leva neste quadro: sem passo, sem gravidade, sentado)
  let senta = 0;
  const move = (dt: number) => {
    levado = false;
    if (cx.autoWalk) {
      // cena: o personagem anda sozinho até um ponto fixo, a passo constante, virando o rosto para onde vai
      const dx = cx.autoWalk.x - cx.pos.x;
      const dz = cx.autoWalk.z - cx.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.04) {
        cx.autoWalk = null;
        cx.moveVel.set(0, 0, 0);
        return false;
      }
      const sp = Math.min(cx.autoWalk.speed, d * 3 + 0.25); // freia no fim
      cx.moveVel.set((dx / d) * sp, 0, (dz / d) * sp);
      const step = Math.min(d, sp * dt);
      cx.pos.x += (dx / d) * step;
      cx.pos.z += (dz / d) * step;
      if (d > 0.35) {
        const ty = Math.atan2(-dx, -dz);
        cx.yaw += Math.atan2(Math.sin(ty - cx.yaw), Math.cos(ty - cx.yaw)) * Math.min(1, dt * 4);
        cx.pitch += ((cx.autoWalk.pitch ?? -0.06) - cx.pitch) * Math.min(1, dt * 3);
      }
      return true;
    }
    const parado = cx.busy() || cx.pinned || cx.painel.painelAny();
    if (parado && !cx.rooms[cx.curRoom].leva) {
      cx.moveVel.set(0, 0, 0);
      return false;
    }
    const kf = (cx.keys.has('w') || cx.keys.has('arrowup') ? 1 : 0) - (cx.keys.has('s') || cx.keys.has('arrowdown') ? 1 : 0);
    const ks = (cx.keys.has('d') || cx.keys.has('arrowright') ? 1 : 0) - (cx.keys.has('a') || cx.keys.has('arrowleft') ? 1 : 0);
    // analógico: zona morta pequena e resposta suave (empurrar pouco = andar devagar)
    const sl = Math.hypot(cx.stickX, cx.stickY);
    const sk = sl < 0.12 ? 0 : Math.min(1, (sl - 0.12) / 0.78) ** 1.2 / sl;
    // (§222) o analógico esquerdo do controle (a zona morta e a curva já vêm de input/gamepad.ts), só quando o controle manda no jogo
    const [plx, ply] = pad.context() === 'game' ? pad.left() : [0, 0];
    let fwd = kf - cx.stickY * sk - ply;
    let str = ks + cx.stickX * sk + plx;
    const len = Math.hypot(fwd, str);
    if (len > 1) {
      fwd /= len;
      str /= len;
    }
    // (cap. 5, s13) a sala LEVA o jogador (a calha em que se escorrega): ela diz onde ele está; a vista gira com o caminho e o resto dela é livre
    const leva = cx.rooms[cx.curRoom].leva;
    if (leva) {
      cx.toL(cx.curRoom, cx.pos, lcl);
      const py = cx.places[cx.curRoom].pos.y;
      const o = leva(parado ? 0 : dt, { f: parado ? 0 : fwd, s: parado ? 0 : str, giro: cx.yaw - cx.places[cx.curRoom].yaw }, lcl.x, lcl.z, cx.feetY - py);
      if (o) {
        cx.toW(cx.curRoom, lcl.set(o.x, 0, o.z), cx.pos);
        cx.feetY = o.y + py;
        cx.vy = 0;
        cx.yaw += o.giro;
        cx.moveVel.set(0, 0, 0);
        levado = true;
        return false;
      }
      if (parado) {
        cx.moveVel.set(0, 0, 0);
        return false;
      }
    }
    // (§209) a sala pode pedir um passo mais lento num ponto (os degraus de mão)
    const rr = cx.rooms[cx.curRoom];
    const rit = rr.ritmo ? (cx.toL(cx.curRoom, cx.pos, lcl), rr.ritmo(lcl.x, lcl.z, cx.feetY - cx.places[cx.curRoom].pos.y)) : 1;
    const run = ((cx.keys.has('shift') || padGame.run) && rit === 1 ? SPRINT : 1) * cx.walkK * rit * (cx.shakeT > 0 ? 1 - cx.shakeHold : 1); // (o chão tremendo pode prender o passo: ctx.shake)
    // A inércia é calculada NO REFERENCIAL DA CÂMERA (f = pra frente, s = pra direita). Antes era no
    // mundo: ao girar andando, a velocidade demorava a acompanhar e o personagem "escorregava".
    const cyw = Math.cos(cx.yaw);
    const syw = Math.sin(cx.yaw);
    let vf = -syw * cx.moveVel.x - cyw * cx.moveVel.z;
    let vs = cyw * cx.moveVel.x - syw * cx.moveVel.z;
    const k = 1 - Math.exp(-dt * (len > 0.02 ? 15 : 20)); // arranca e freia rápido
    vf += (fwd * MAX_SPEED * run - vf) * k;
    vs += (str * MAX_SPEED * run - vs) * k;
    cx.moveVel.x = -syw * vf + cyw * vs;
    cx.moveVel.z = -cyw * vf - syw * vs;
    const sp = Math.hypot(cx.moveVel.x, cx.moveVel.z);
    if (sp < 0.02) {
      cx.moveVel.set(0, 0, 0);
      return false;
    }
    // passos curtos pra nunca atravessar parede
    const steps = Math.max(1, Math.ceil((sp * dt) / 0.1));
    for (let i = 0; i < steps; i++) {
      cx.pos.x += (cx.moveVel.x * dt) / steps;
      cx.pos.z += (cx.moveVel.z * dt) / steps;
      for (let pass = 0; pass < 2; pass++) {
        for (const r of worldRects()) pushOut(r);
        if (cx.dieState === 'rest') {
          const dx = cx.pos.x - cx.dieP.x;
          const dz = cx.pos.z - cx.dieP.z;
          const d = Math.hypot(dx, dz);
          if (d < PR + cx.R && Math.abs(cx.dieP.y - cx.feetY) < 1.2) {
            const nx = d > 1e-6 ? dx / d : 1;
            const nz = d > 1e-6 ? dz / d : 0;
            cx.pos.x = cx.dieP.x + nx * (PR + cx.R);
            cx.pos.z = cx.dieP.z + nz * (PR + cx.R);
          }
        }
      }
      const cr = cx.rooms[cx.curRoom];
      if (cr.clampPlayer) {
        cx.toL(cx.curRoom, cx.pos, lcl);
        cr.clampPlayer(lcl);
        cx.toW(cx.curRoom, lcl, cx.pos);
      }
    }
    return sp > 0.35;
  };

  // (§258) O OLHO NA ESCADA: os pés sobem e descem de degrau em degrau (~28 cm de uma vez); o olho não pula com eles: guarda a diferença e a desfaz
  // numa mola criticamente amortecida (sem balançar). Só a câmera: a colisão, a queda e os pés não mudam
  let olho = 0;
  let olhoV = 0;
  const MOLA = 18; // (1/s: num lance a passo cheio, o olho atrasa ~25 cm e a subida fica lisa)
  const SENTADO = 0.5; // (o quanto o olho baixa enquanto a sala o leva)
  const DEGRAU = 0.34; // o maior degrau que se desce andando, sem cair (os do cais têm 30 cm)
  const eyeOff = (dt: number) => {
    const h = Math.min(dt, 0.1);
    const k = Math.exp(-MOLA * h);
    const j = (olhoV + MOLA * olho) * h;
    olhoV = (olhoV - MOLA * j) * k;
    olho = (olho + j) * k;
    if (Math.abs(olho) < 1e-4 && Math.abs(olhoV) < 1e-3) olho = olhoV = 0;
    senta += ((levado ? 1 : 0) - senta) * Math.min(1, h * 5);
    if (senta < 1e-3) senta = 0;
    return olho - SENTADO * senta;
  };
  // gravidade: subir rampa gruda no chão; ladeira abaixo acompanha; beirada = queda
  const vertical = (dt: number) => {
    if (levado) return;
    // (§239) dentro da cabine da viagem, o chão é o dela
    const cv = cx.chaoViagem();
    if (cv !== null) {
      cx.feetY = cv;
      cx.vy = 0;
      return;
    }
    const cn = cx.connectorAt(cx.pos, cx.feetY + 0.1);
    const ri = cx.roomAt(cx.pos, cx.feetY);
    cx.toL(ri, cx.pos, lcl);
    const py = cx.places[ri].pos.y;
    const gy = cn ? cn.y : cx.rooms[ri].groundY(lcl.x, lcl.z, cx.feetY - py) + py;
    const diff = gy - cx.feetY;
    if (diff >= 0 || (diff > -DEGRAU && cx.vy === 0)) {
      if (Math.abs(diff) < 0.6) olho = cx.clamp(olho - diff, -0.6, 0.6); // (um salto maior é um teletransporte, não um degrau)
      cx.feetY = gy;
      cx.vy = 0;
    } else {
      cx.vy -= 22 * dt;
      cx.feetY += cx.vy * dt;
      if (cx.feetY <= gy) {
        cx.landKick = Math.min(1, -cx.vy / 9);
        cx.sfx.play('land', cx.landKick);
        cx.feetY = gy;
        cx.vy = 0;
      }
    }
  };
  return { lcl, MAX_SPEED, STRIDE, move, vertical, eyeOff };

}
