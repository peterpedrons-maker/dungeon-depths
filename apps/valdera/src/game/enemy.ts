import * as THREE from "three";
import { MonsterView } from "./monster";
import { aggroed, isAlive, spawnMonster, type MonsterSim } from "../sim/monsterAI";
import type { Rng } from "../sim/rng";

// O que o combate do jogador precisa saber de um alvo (posição, raio, se está vivo…).
export interface Enemy {
  id: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  radius: number;
  readonly alive: boolean;
  readonly airborne: boolean;
  readonly hp: number;
  readonly state: string;
  readonly hostile: boolean; // está atrás do jogador
  chest(out: THREE.Vector3): THREE.Vector3;
}

// Monstro no mundo: estado/IA em src/sim (MonsterSim) + modelo animado (MonsterView).
// A posição é um Vector3 compartilhado: a lógica escreve, o desenho e o combate leem.
export class Mob implements Enemy {
  sim: MonsterSim;
  view: MonsterView;
  pos = new THREE.Vector3();
  vel = new THREE.Vector3();
  zone: number;

  constructor(tplId: string, level: number, x: number, z: number, pack: number, zone: number, scene: THREE.Scene, rng: Rng) {
    this.sim = spawnMonster(tplId, level, x, z, pack, this.pos, this.vel, rng);
    this.view = new MonsterView(this.sim, scene);
    this.zone = zone;
  }
  get id() {
    return this.sim.id;
  }
  get radius() {
    return this.sim.tpl.radius * this.view.size;
  }
  get alive() {
    return isAlive(this.sim);
  }
  get airborne() {
    return this.pos.y > 0.02 || this.sim.state === "air";
  }
  get hp() {
    return this.sim.hp;
  }
  get state() {
    return this.sim.state;
  }
  get hostile() {
    return aggroed(this.sim);
  }
  chest(out: THREE.Vector3) {
    return out.copy(this.pos).add(new THREE.Vector3(0, this.sim.state === "down" || this.sim.state === "dead" ? 0.3 : this.view.chestY, 0));
  }
  dispose() {
    this.view.dispose();
  }
}

export function turnToward(cur: number, target: number, maxStep: number) {
  let d = target - cur;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return cur + THREE.MathUtils.clamp(d, -maxStep, maxStep);
}
