import type * as THREE from "three";
import type { VFX } from "./vfx";
import type { Overlay } from "./overlay";
import type { Input } from "./input";
import type { Enemy } from "./enemy";
import type { Projectiles } from "./projectiles";

export interface HitDef {
  t0: number;
  t1: number;
  range: number;
  // meio-ângulo do arco à frente, em graus (>=180 = em volta toda)
  arc: number;
  dmg: number;
  kb: number;
  launch?: number;
  airBump?: number;
  spike?: boolean;
  heavy?: boolean;
  hitstop: number;
  shake: number;
  yMin?: number;
  yMax?: number;
  // desloca o centro do teste pra frente do personagem (golpes de área tipo pancada no chão)
  center?: number;
}

export interface GameCtx {
  now: number;
  vfx: VFX;
  overlay: Overlay;
  input: Input;
  enemies: Enemy[];
  projectiles: Projectiles;
  camRight: THREE.Vector3;
  camFwd: THREE.Vector3;
  applyHit(e: Enemy, h: HitDef, dir: THREE.Vector3): void;
  shake(amount: number): void;
  hitstop(t: number): void;
  flash(amount: number, color?: string): void;
  hurtPlayer(from: Enemy, dir: THREE.Vector3): void;
  // linhas de velocidade em volta do jogador (0..1), pedidas a cada quadro
  speedLines(amount: number): void;
  // "impact frame" de anime: quadro em alto contraste por `t` segundos (tempo real)
  impactFrame(t: number): void;
  // Valdera: paga o custo de mana da skill i (0–3); false = não tem mana
  trySkill?(i: number): boolean;
}
