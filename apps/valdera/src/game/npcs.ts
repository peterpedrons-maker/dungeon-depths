import * as THREE from "three";
import { Animator, compileClip, type Clip, type ClipDef, type PoseDef } from "./anim";
import { Articulation, HERO_SPRINGS } from "./articulation";
import { CLIPS } from "./clips";
import { characterGeometry, type Appearance, type Equipment } from "./gear";
import { animeMaterial } from "./materials";
import { DETAIL } from "./detail";
import { Rig, type WeaponId } from "./rig";
import type { Overlay } from "./overlay";
import { CAMP, FARM, LANDMARKS, PIER, STONES, WALL_Z, roadX } from "../sim/data/vale";

// Gente do vale (por enquanto só presença: conversam sozinhos, passeiam e trabalham). Usam o mesmo
// corpo e roupas do personagem do jogador. O corpo de cada um só é montado quando o jogador chega
// perto, um por vez, pra não travar o começo do jogo.

const P = (...p: PoseDef[]): PoseDef => Object.assign({}, ...p);
const REST: PoseDef = {
  h: -0.01, hips: [0, 4, 0], spine: [1, -2, 0], chest: [0, -2, 0], head: [2, 0, 0],
  upperArmL: [4, 0, 11], foreArmL: [-16, 0, 0], upperArmR: [2, 0, -11], foreArmR: [-20, 0, 0],
  thighL: [-3, 0, 5], shinL: [4, 0, 0], thighR: [2, 0, -5], shinR: [3, 0, 0],
};
const def = (name: string, d: ClipDef) => compileClip("npc-" + name, d);
const step = (s: 1 | -1, h: number): PoseDef =>
  P(REST, {
    h, hips: [2, 5 * s, 0], chest: [2, -7 * s, 0],
    thighL: [-24 * s - 2, 0, 3], shinL: [s > 0 ? 6 : 26, 0, 0], footL: [s > 0 ? 6 : -12, 0, 0],
    thighR: [24 * s - 2, 0, -3], shinR: [s > 0 ? 26 : 6, 0, 0], footR: [s > 0 ? -12 : 6, 0, 0],
    upperArmL: [20 * s, 0, 9], foreArmL: [-18, 0, 0], upperArmR: [-20 * s, 0, -9], foreArmR: [-18, 0, 0],
  });
const passing = (s: 1 | -1): PoseDef =>
  P(REST, { h: 0.015, thighL: [s > 0 ? 2 : -20, 0, 3], shinL: [s > 0 ? 4 : 48, 0, 0], thighR: [s > 0 ? -20 : 2, 0, -3], shinR: [s > 0 ? 48 : 4, 0, 0] });

const N: Record<string, Clip> = {
  idle: def("idle", { dur: 5, loop: true, keys: [{ t: 0, p: REST }, { t: 1.4, p: P(REST, { head: [2, 22, 0], chest: [2, 2, 0], h: -0.015 }) }, { t: 2.6, p: P(REST, { head: [4, 18, 0], hips: [0, -4, 0] }) }, { t: 3.6, p: P(REST, { head: [0, -20, 0], hips: [0, -5, 0], thighL: [2, 0, 5], thighR: [-4, 0, -5] }) }, { t: 5, p: REST }] }),
  talk: def("talk", { dur: 4.2, loop: true, keys: [
    { t: 0, p: REST },
    { t: 0.5, p: P(REST, { upperArmR: [-38, 0, -16], foreArmR: [-78, 20, 0], handR: [-20, 0, 0], head: [-3, 6, 0], chest: [3, 4, 0] }) },
    { t: 1.0, p: P(REST, { upperArmR: [-30, 0, -26], foreArmR: [-62, 40, 0], handR: [-30, 0, 0], head: [4, -6, 0] }) },
    { t: 1.6, p: P(REST, { upperArmR: [-40, 0, -14], foreArmR: [-84, 10, 0], upperArmL: [-34, 0, 18], foreArmL: [-70, -20, 0], head: [-2, 4, 0], chest: [4, 0, 0] }) },
    { t: 2.3, p: P(REST, { upperArmR: [-24, 0, -32], foreArmR: [-56, 40, 0], upperArmL: [-24, 0, 32], foreArmL: [-56, -40, 0], head: [-6, 0, 6] }) },
    { t: 3.0, p: P(REST, { head: [6, 0, 0] }) }, { t: 3.4, p: P(REST, { head: [-2, 0, 0] }) }, { t: 4.2, p: REST }] }),
  sell: def("sell", { dur: 5, loop: true, keys: [
    { t: 0, p: P(REST, { upperArmL: [-34, 0, 14], foreArmL: [-48, 0, 0], upperArmR: [-34, 0, -14], foreArmR: [-48, 0, 0], chest: [10, 0, 0] }) },
    { t: 1.2, p: P(REST, { upperArmL: [-34, 0, 14], foreArmL: [-48, 0, 0], upperArmR: [-120, 0, -30], foreArmR: [-50, 0, 0], handR: [0, 0, 20], chest: [-2, -8, 0], head: [-6, -14, 0] }) },
    { t: 1.6, p: P(REST, { upperArmL: [-34, 0, 14], foreArmL: [-48, 0, 0], upperArmR: [-128, 0, -18], foreArmR: [-40, 0, 0], handR: [0, 0, -20], chest: [-2, -8, 0], head: [-6, -14, 0] }) },
    { t: 2.0, p: P(REST, { upperArmL: [-34, 0, 14], foreArmL: [-48, 0, 0], upperArmR: [-120, 0, -30], foreArmR: [-50, 0, 0], handR: [0, 0, 20], chest: [-2, -8, 0], head: [-6, 10, 0] }) },
    { t: 3.2, p: P(REST, { upperArmL: [-46, 10, 10], foreArmL: [-40, 0, 0], upperArmR: [-40, -10, -10], foreArmR: [-46, 0, 0], chest: [16, 12, 0], head: [10, 8, 0] }) },
    { t: 5, p: P(REST, { upperArmL: [-34, 0, 14], foreArmL: [-48, 0, 0], upperArmR: [-34, 0, -14], foreArmR: [-48, 0, 0], chest: [10, 0, 0] }) }] }),
  guard: def("guard", { dur: 6, loop: true, keys: [
    { t: 0, p: P(REST, { hips: [0, 0, 0], chest: [-3, 0, 0], upperArmR: [-14, 0, -14], foreArmR: [-78, 0, 0], handR: [-8, 0, 0], upperArmL: [-16, 10, 16], foreArmL: [-72, 0, 0] }) },
    { t: 2, p: P(REST, { hips: [0, 0, 0], chest: [-3, 0, 0], head: [0, 26, 0], upperArmR: [-14, 0, -14], foreArmR: [-80, 0, 0], handR: [-6, 0, 0], upperArmL: [-16, 10, 16], foreArmL: [-72, 0, 0] }) },
    { t: 4.2, p: P(REST, { hips: [0, 0, 0], chest: [-2, 0, 0], head: [0, -24, 0], upperArmR: [-14, 0, -14], foreArmR: [-78, 0, 0], handR: [-8, 0, 0], upperArmL: [-16, 10, 16], foreArmL: [-72, 0, 0] }) },
    { t: 6, p: P(REST, { hips: [0, 0, 0], chest: [-3, 0, 0], upperArmR: [-14, 0, -14], foreArmR: [-78, 0, 0], handR: [-8, 0, 0], upperArmL: [-16, 10, 16], foreArmL: [-72, 0, 0] }) }] }),
  walk: def("walk", { dur: 1.05, loop: true, keys: [{ t: 0, p: step(1, -0.03), e: "lin" }, { t: 0.26, p: passing(1), e: "lin" }, { t: 0.525, p: step(-1, -0.03), e: "lin" }, { t: 0.785, p: passing(-1), e: "lin" }, { t: 1.05, p: step(1, -0.03), e: "lin" }] }),
  statue: def("statue", { dur: 1, loop: true, keys: [{ t: 0, p: P(REST, { hips: [0, 0, 0], chest: [-6, 0, 0], head: [-6, 0, 0], upperArmR: [-168, 0, -14], foreArmR: [-12, 0, 0], handR: [66, 0, 0], upperArmL: [-14, 10, 22], foreArmL: [-66, 0, 0], thighL: [-18, 0, 8], shinL: [18, 0, 0], thighR: [10, 0, -8], shinR: [6, 0, 0] }) }] }),
};

const LOD = 1.55; // figurante: escultura mais grossa que a do jogador (monta ~3× mais rápido)

interface NpcDef {
  id: string;
  name: string;
  role: string;
  app: Appearance;
  eq: Equipment;
  weapon?: [WeaponId, number, number | null];
  x: number;
  z: number;
  face: number;
  clip: Clip;
  scale?: number;
  path?: [number, number][]; // passeia entre os pontos
  speed?: number;
  say?: string[];
  y?: number;
}

const A = (o: Partial<Appearance>): Appearance => ({ female: false, skin: "#eab48e", hair: "swept", hair1: "#5a3a24", hair2: "#8a5e3c", beard: "none", shirt: "#d8ccb0", pants: "#4a4458", ...o });
const GUARD = A({ beard: "short" });
const GUARD_EQ: Equipment = { head: "elmo-cavaleiro", chest: "couraca-cavaleiro", shoulders: "ombreiras-aco", hands: "manoplas-aco", legs: "grevas-aco", feet: "botas-aco" };
const MAN = A({ beard: "short", shirt: "#4a7a5a", pants: "#4a3a2a" });
const WOMAN = A({ female: true, hair: "braid", hair1: "#7a3a1e", hair2: "#c06a3a", shirt: "#b8485a", pants: "#4a3448", skin: "#f4c4a0" });
const KID = A({ hair: "wild", hair1: "#b8642a", hair2: "#f0a050", shirt: "#4a7ac0", pants: "#6a4a30", skin: "#f8cca8" });

const walkRoad = (z0: number, z1: number, off: number): [number, number][] => {
  const out: [number, number][] = [];
  const n = Math.ceil(Math.abs(z1 - z0) / 5);
  for (let i = 0; i <= n; i++) {
    const z = z0 + ((z1 - z0) * i) / n;
    out.push([roadX(z) + off, z]);
  }
  return out;
};

const NPCS: NpcDef[] = [
  { id: "g1", name: "Guarda Henrique", role: "Guarda de Tresvias", app: GUARD, eq: GUARD_EQ, weapon: ["sword", 1, 1], x: 3.6, z: WALL_Z - 3.2, face: Math.PI - 0.15, clip: N.guard, say: ["Portão fechado por ordem da guarda. Volte mais tarde.", "Cuidado com os lobos da Campina."] },
  { id: "g2", name: "Guarda Osvaldo", role: "Guarda de Tresvias", app: GUARD, eq: GUARD_EQ, weapon: ["sword", 1, 1], x: -3.6, z: WALL_Z - 3.2, face: Math.PI + 0.15, clip: N.guard, say: ["Ninguém entra sem ordem da Coroa.", "A Estrada Velha está cheia de bandido."] },
  { id: "berta", name: "Berta", role: "Quitandeira", app: WOMAN, eq: { feet: "botas-couro" }, x: -9.9, z: 151.2, face: 1.15, clip: N.sell, say: ["Maçã fresquinha! Colhida hoje no sítio!", "Leva uma abóbora, freguês?"] },
  { id: "tobias", name: "Tobias", role: "Padeiro", app: A({ beard: "big", hair1: "#6a4a2a", hair2: "#a87a4a", shirt: "#f0e6d0", pants: "#6a5238" }), eq: { feet: "botas-couro" }, x: 10.3, z: 151.45, face: -1.1, clip: N.sell, say: ["Pão quente! O trigo é do nosso vale!"] },
  { id: "nilo", name: "Nilo", role: "Mercador de armas", app: A({ beard: "short", hair1: "#2a2228", hair2: "#4a4048", skin: "#a86c48", shirt: "#6a4a8a" }), eq: { chest: "gibao-couro", feet: "botas-couro", hands: "bracadeiras-couro" }, x: 13.8, z: 138.6, face: -1.55, clip: N.sell, say: ["Aço bom não é barato. Barato é o caixão.", "Logo mais o Ferreiro abre as portas."] },
  { id: "lia", name: "Lia", role: "Moradora", app: WOMAN, eq: { feet: "botas-couro" }, x: 1, z: 150, face: 0, clip: N.idle, path: [...walkRoad(156, 126, 1.4), ...walkRoad(126, 156, 1.4)], speed: 1.35, say: ["Bom dia! Vai pro sítio também?"] },
  { id: "davi", name: "Davi", role: "Viajante", app: MAN, eq: { feet: "botas-couro", back: "capa-viagem", head: "gorro-couro" }, x: -3.5, z: 142.6, face: 1.3, clip: N.talk },
  { id: "rui", name: "Rui", role: "Carroceiro", app: A({ beard: "big", hair: "wild", hair1: "#3a2a22", hair2: "#6a4a38", shirt: "#c08a3a", pants: "#4a4a5a" }), eq: { feet: "botas-couro" }, x: -1.9, z: 143.1, face: -1.85, clip: N.talk, say: ["…e aí a carroça tombou lá no norte, perto das Pedras Antigas.", "Dizem que as runas acendem sozinhas."] },
  { id: "pip", name: "Pip", role: "Criança", app: KID, eq: {}, x: 5, z: 146, face: 0, clip: N.idle, scale: 0.66, path: [[5, 146], [2, 151], [-4, 152], [-6, 147], [-2, 142], [4, 141]], speed: 3.4, say: ["Você não me pega!"] },
  { id: "anselmo", name: "Anselmo", role: "Moleiro", app: A({ beard: "long", hair1: "#d8d4cc", hair2: "#fbf8f0", shirt: "#f0e8d8", pants: "#7a5a3a" }), eq: { head: "gorro-couro", feet: "botas-couro" }, x: FARM.x + 1.6, z: FARM.z + 8.2, face: 0.4, clip: N.talk, path: [[FARM.x + 1.6, FARM.z + 8.2], [FARM.x + 8, FARM.z + 5.4], [FARM.x + 12, FARM.z + 1.2], [FARM.x + 8, FARM.z + 5.4]], speed: 1.1, say: ["Esses javalis estão acabando com o meu trigal!", "O moinho não para. Farinha não se faz sozinha."] },
  { id: "ivo", name: "Ivo", role: "Caçador", app: A({ beard: "short", hair1: "#4a2e1c", hair2: "#7a5236", shirt: "#5a6a42", pants: "#4a3a2a" }), eq: { head: "capuz-cacador", chest: "gibao-couro", hands: "bracadeiras-couro", legs: "calca-couro", feet: "botas-couro" }, x: CAMP.x + 1.5, z: CAMP.z + 1.7, face: -2.4, clip: CLIPS.sit, say: ["Senta aí. O ensopado é de javali.", "A alcateia dorme numa toca, lá no nordeste."] },
  { id: "tereza", name: "Tereza", role: "Pescadora", app: A({ female: true, hair: "braid", hair1: "#2a2020", hair2: "#4a3a38", skin: "#c08058", shirt: "#5a8aa8", pants: "#5a4a3a" }), eq: { feet: "botas-couro", head: "gorro-couro" }, x: PIER.x + PIER.fx * (PIER.len - 0.5), z: PIER.z + PIER.fz * (PIER.len - 0.5), face: PIER.ry, clip: CLIPS.sit, y: 0.06, say: ["Shhh… vai espantar os peixes."] },
  { id: "selene", name: "Selene", role: "Erudita", app: A({ female: true, hair: "braid", hair1: "#c8c8d8", hair2: "#ffffff", skin: "#f0c8b0" }), eq: { chest: "robe-arcano", shoulders: "gola-arcana", feet: "sapatos-arcanos", hands: "luvas-seda" }, weapon: ["staff", 1, null], x: STONES.x + 2.6, z: STONES.z + 3.2, face: Math.PI + 0.6, clip: CLIPS.stIdle ?? N.idle, say: ["As runas respondem à Pedra-Mãe. Consegue ouvir?", "Não toque nas lascas. Morvan tocou."] },
];

interface Npc {
  d: NpcDef;
  rig: Rig;
  anim: Animator;
  art: Articulation;
  x: number;
  z: number;
  face: number;
  i: number;
  wait: number;
  sayT: number;
  sayI: number;
}

export class Npcs {
  private list: Npc[] = [];
  private queue: NpcDef[];
  private buildT = 0;

  constructor(private scene: THREE.Scene, private overlay: Overlay) {
    this.queue = [...NPCS];
    // a turma do portão já nasce pronta (é a primeira coisa que se vê)
    this.buildNear(0, 148, 26);
    this.statue();
  }

  // estátua do primeiro rei: o cavaleiro da guarda em pedra, espada erguida
  private statue() {
    const mat = animeMaterial({ vertexColors: false, color: "#b8b4b2", detail: DETAIL.stone });
    const rig = new Rig({ parts: () => characterGeometry(GUARD, GUARD_EQ, LOD), weapon: "sword", material: mat, weaponMaterial: mat });
    rig.setGeometry(characterGeometry(GUARD, GUARD_EQ, LOD));
    rig.setWeapon("sword", 2);
    rig.setShield(2);
    const a = new Animator(rig.bones), art = new Articulation(rig.bones, {});
    a.play(N.statue, 0);
    a.update(0.01);
    art.preUpdate(0.001);
    rig.group.position.set(LANDMARKS.statue[0], 2.36, LANDMARKS.statue[1]);
    rig.group.rotation.y = 0.35;
    rig.group.scale.setScalar(2.1);
    this.scene.add(rig.group);
  }

  private build(d: NpcDef) {
    const geo = characterGeometry(d.app, d.eq, LOD);
    const rig = new Rig({ parts: () => geo, face: true });
    rig.setGeometry(geo);
    rig.face?.setVariant(d.app.female ? "fem" : "male");
    if (d.weapon) {
      rig.setWeapon(d.weapon[0], d.weapon[1]);
      rig.setShield(d.weapon[2]);
    }
    const anim = new Animator(rig.bones);
    anim.play(d.clip, 0);
    anim.time = Math.random() * d.clip.dur;
    rig.group.scale.setScalar(d.scale ?? 1);
    this.scene.add(rig.group);
    this.list.push({ d, rig, anim, art: new Articulation(rig.bones, { springs: HERO_SPRINGS, fingers: true }), x: d.x, z: d.z, face: d.face, i: 0, wait: 0, sayT: 2 + Math.random() * 4, sayI: 0 });
  }

  private buildNear(x: number, z: number, r: number, max = 99) {
    for (const d of [...this.queue]) {
      if (max <= 0 || Math.hypot(d.x - x, d.z - z) > r) continue;
      this.queue.splice(this.queue.indexOf(d), 1);
      this.build(d);
      max--;
    }
  }

  update(dt: number, player: THREE.Vector3) {
    if (this.queue.length && (this.buildT -= dt) < 0) {
      this.buildT = 0.6;
      this.buildNear(player.x, player.z, 70, 1);
    }
    for (const n of this.list) {
      const dist = Math.hypot(n.x - player.x, n.z - player.z);
      const vis = dist < 65;
      n.rig.group.visible = vis;
      const show = dist < 18;
      const top = 2.05 * (n.d.scale ?? 1) * (n.d.clip === CLIPS.sit ? 0.68 : 1) + (n.d.y ?? 0);
      this.overlay.tag("npc-" + n.d.id, new THREE.Vector3(n.x, top, n.z), `${n.d.name} · ${n.d.role}`, "#ffe08a", show, "name-tag npc-tag");
      if (!vis) continue;
      // passeio: anda de ponto em ponto; para e olha se o jogador chegar bem perto
      const near = dist < 2.6;
      let moving = false;
      if (n.d.path) {
        const [gx, gz] = n.d.path[n.i];
        const dx = gx - n.x, dz = gz - n.z, d = Math.hypot(dx, dz);
        if (near && n.d.speed! < 3) n.wait = 0.8;
        if ((n.wait -= dt) <= 0) {
          moving = true;
          const want = Math.atan2(dx, dz);
          n.face += Math.atan2(Math.sin(want - n.face), Math.cos(want - n.face)) * Math.min(1, dt * 6);
          const st = Math.min(d, n.d.speed! * dt);
          n.x += (dx / Math.max(d, 1e-3)) * st;
          n.z += (dz / Math.max(d, 1e-3)) * st;
          if (d < 0.25) {
            n.i = (n.i + 1) % n.d.path.length;
            if (n.d.speed! < 1.2 || Math.random() < 0.08) n.wait = 3 + Math.random() * 4;
          }
        }
        const run = n.d.speed! > 2.5;
        n.anim.play(moving ? (run ? CLIPS.run : N.walk) : n.d.clip === N.talk && near ? N.talk : N.idle, 0.2, moving && !run ? n.d.speed! / 1.25 : run ? 0.8 : 1, false);
      }
      if (near && !moving && n.d.clip !== N.guard && n.d.clip !== CLIPS.sit && n.d.clip !== N.sell) {
        const want = Math.atan2(player.x - n.x, player.z - n.z);
        n.face += Math.atan2(Math.sin(want - n.face), Math.cos(want - n.face)) * Math.min(1, dt * 4);
      }
      n.anim.update(dt);
      n.art.preUpdate(dt);
      n.rig.group.position.set(n.x, n.d.y ?? 0, n.z);
      n.rig.group.rotation.y = n.face;
      n.rig.group.updateMatrixWorld(true);
      n.art.postUpdate(dt);
      n.rig.face?.update(dt, "neutral");
      // fala solta em balão quando alguém passa perto
      if (n.d.say) {
        n.sayT -= dt;
        const on = n.sayT < 0 && n.sayT > -4.5 && dist < 9;
        if (n.sayT <= -4.5) {
          n.sayT = 6 + Math.random() * 9;
          n.sayI = (n.sayI + 1) % n.d.say.length;
          this.overlay.removeTag("say-" + n.d.id);
        }
        if (n.sayT < 0 && n.sayT > -0.1 && dist >= 9) n.sayT = 1;
        if (on || n.sayT < 0) this.overlay.tag("say-" + n.d.id, new THREE.Vector3(n.x, top + 0.34, n.z), n.d.say[n.sayI], "#2a2030", on, "npc-bubble");
      }
    }
  }
}
