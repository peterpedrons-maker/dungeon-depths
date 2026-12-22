import * as THREE from "three";
import { LOOK, setSmoothLook } from "./materials";
import { HAZE, buildSky } from "./sky";
import { terrainH } from "../sim/terrain";
import { Ambient } from "./ambient";
import { Critters } from "./critters";
import { Npcs } from "./npcs";
import { PixelRenderer } from "./render";
import { PLAYER_START, SPAWN_ZONES, WORLD_HALF, buildWorld, type Torch, type WorldBuild } from "./world";
import type { ObstacleGrid } from "../sim/collision";
import { BRIDGE, LAKE, PIER, WALL_Z, areaAt, pushFromDeepWater, waterAt } from "../sim/data/vale";
import { VFX, WAVE_SPEED } from "./vfx";
import { Overlay } from "./overlay";
import { Input, type Action } from "./input";
import { Mob } from "./enemy";
import { Player, type Gesture } from "./player";
import { Projectiles } from "./projectiles";
import { CLASS_APPEARANCE, type Equipment } from "./gear";
import { sfx, unlockAudio } from "./audio";
import type { GameCtx, HitDef } from "./ctx";
import { Character, saveCharacter, type CharacterData } from "../sim/character";
import { CLASSES, SKILL_MP } from "../sim/data/classes";
import { tpl } from "../sim/data/items";
import { rollHit } from "../sim/combat";
import { rollDrops, type Drop } from "../sim/loot";
import { aggroed, isAlive, kill, knock, updateMonster, type AttackEvent } from "../sim/monsterAI";
import { levelDiffXp } from "../sim/progression";
import { Rng } from "../sim/rng";
import { GRADE_COLOR } from "../sim/stats";
import type { EquipSlot, Primary } from "../sim/types";

// =============================================================================
// Valdera — protótipo (etapa 1). Esta classe é a "apresentação": desenha, toca som, lê o
// teclado e repassa tudo pra lógica em src/sim (personagem, combate, drop, IA dos
// monstros). As regras ficam lá.
// =============================================================================

export interface LogLine {
  id: number;
  text: string;
  color: string;
  ch: "sistema" | "geral" | "mundo";
  who?: string;
}

// o arauto de Tresvias fala no canal Mundo de tempos em tempos (dicas e história)
const HERALD = [
  "Os lobos da Campina andam em bando. Quem luta sozinho, recua para o portão.",
  "Dizem que o Urso-Rei dorme na clareira ao norte. Ninguém que foi lá voltou sem cicatrizes.",
  "A ponte do Rio Manso é o único caminho seguro para o norte.",
  "O moleiro paga bem por quem espanta os javalis do trigal.",
  "As Pedras Antigas brilham nas noites sem lua. Desde que a Pedra-Mãe se partiu, nada mais é como antes.",
  "Pedras de Refino caem dos bichos do vale. Guarde-as: o Ferreiro de Tresvias abre as portas em breve.",
  "O caçador do acampamento a oeste conhece cada trilha da mata.",
  "A Estrada Velha está fechada por ordem da guarda. Bandidos rondam o norte.",
];

export interface HudState {
  v: number; // muda quando inventário/equipamento/atributos mudam
  name: string;
  cls: string;
  level: number;
  hp: number;
  hpMax: number;
  mp: number;
  mpMax: number;
  xp: number;
  xpNeed: number;
  gold: number;
  points: number;
  hotbar: { tpl: string | null; name: string; count: number }[];
  skills: { name: string; key: string; frac: number; left: number; mp: number; noMana: boolean }[];
  target: { kind: string; name: string; level: number; frac: number; hp: number; hpMax: number; color: string } | null;
  dead: boolean;
  deadT: number;
  log: LogLine[];
  buffs: { id: string; name: string; left: number; frac: number }[];
  x: number;
  z: number;
  lootNear: string | null;
  levelUp: number; // tempo desde o último "subiu de nível" (pra o aviso grande)
  zone: string;
  north: number; // ângulo (graus, horário) do norte do mapa em relação ao "pra cima" da tela
}

interface GroundLoot {
  id: string;
  drop: Drop;
  pos: THREE.Vector3;
  obj: THREE.Object3D;
  born: number;
  name: string;
  color: string;
}

// direção (do alvo pra câmera), atualizada a cada quadro — usada na bússola
const CAM_DIR = new THREE.Vector3(0, 0.4, 1).normalize();
// enquadramento padrão: um pouco acima e atrás (entre WoW e Priston), personagem no terço de baixo
const CAM_PITCH = { def: 0.3, min: 0.06, max: 1.25 };
const CAM_DIST = { def: 8.5, min: 3.2, max: 22 };
// sol mais baixo (fim de tarde): sombras mais longas e luz mais quente dão volume ao cenário
export const SUN_OFFSET = new THREE.Vector3(16, 13, 7);
const ACTIVE_RANGE = 38; // monstros mais longe que isso ficam "dormindo"

export class Game implements GameCtx {
  now = 0;
  vfx: VFX;
  overlay: Overlay;
  input = new Input();
  enemies: Mob[] = [];
  projectiles: Projectiles;
  player: Player;
  ch: Character;
  camRight = new THREE.Vector3();
  camFwd = new THREE.Vector3();
  rng = new Rng();
  version = 1;

  private container: HTMLElement;
  private canvas: HTMLCanvasElement;
  private pr: PixelRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.1, 900);
  private camTarget = new THREE.Vector3();
  camLift = 0;
  private sun: THREE.DirectionalLight;
  private spinners: { obj: THREE.Object3D; speed: number }[] = [];
  private hemi: THREE.HemisphereLight;
  // câmera em 3ª pessoa estilo WoW: gira (yaw), inclina (pitch) e aproxima (dist) em volta do
  // personagem; fica parada no ângulo que o jogador escolheu
  camYaw = 0;
  private camYawTarget = 0;
  private camPitch = CAM_PITCH.def;
  private camPitchTarget = CAM_PITCH.def;
  private camDist = CAM_DIST.def;
  private camDistTarget = CAM_DIST.def;
  private camGap = 99;
  private sky: { update(camPos: THREE.Vector3, t: number): void };
  private ambient: Ambient;
  private critters: Critters;
  private npcs: Npcs;
  private torches: Torch[];
  private grid: ObstacleGrid;
  private world: WorldBuild;
  minimap: HTMLCanvasElement;
  private raf = 0;
  private last = 0;
  private freeze = 0;
  private slowT = 0;
  private shakeAmt = 0;
  private flashAmt = 0;
  private flashColor = new THREE.Color();
  private speedTarget = 0;
  private speedAmt = 0;
  private impactT = 0;
  private lastImpact = -10;
  private realTime = 0;
  private cssW = 1;
  private cssH = 1;
  private ro: ResizeObserver;

  private loot: GroundLoot[] = [];
  private lootSeq = 1;
  private respawnQ: { zone: number; at: number }[] = [];
  private lastCombat = -99;
  private potCd = 0;
  private dead = false;
  private deadT = 0;
  private saveT = 0;
  private target: Mob | null = null;
  private targetT = 0;
  private log: LogLine[] = [];
  private heraldT = 25;
  private heraldI = Math.floor(Math.random() * HERALD.length);
  private targetRing: THREE.Mesh;
  private logSeq = 1;
  private levelUpT = 99;
  private noManaT = 0;
  private lootBeamGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.4, 6, 1, true);
  private bagGeo = new THREE.BoxGeometry(0.28, 0.22, 0.22);
  private coinGeo = new THREE.CylinderGeometry(0.16, 0.18, 0.1, 10);

  constructor(container: HTMLElement, data: CharacterData) {
    this.container = container;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "game-canvas";
    container.appendChild(this.canvas);
    this.pr = new PixelRenderer(this.canvas);
    this.overlay = new Overlay(container);
    this.ch = new Character(data);

    // visual liso (sem pixel art): sombreado em degradê, sem contorno, imagem macia
    setSmoothLook(true);
    this.pr.smooth = true;
    this.pr.grade = 1;
    this.pr.artPx = 1000; // ~resolução cheia (com MSAA); telas 4K renderizam pela metade
    this.scene.background = HAZE.clone();
    this.scene.fog = new THREE.Fog(HAZE.clone(), 70, 240);
    // sol quente e forte + céu frio e fraco: a sombra fica de verdade mais escura e azulada
    this.hemi = new THREE.HemisphereLight("#d8e4ff", "#7a6648", 1.55);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight("#ffeac8", 2.15);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -26;
    sc.right = 26;
    sc.top = 26;
    sc.bottom = -26;
    sc.near = 1;
    sc.far = 80;
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);

    this.sky = buildSky(this.scene);
    const w = buildWorld(this.scene);
    this.torches = w.torches;
    this.grid = w.grid;
    this.world = w;
    this.minimap = w.minimap;
    this.spinners = w.spinners;
    this.vfx = new VFX(this.scene);
    this.ambient = new Ambient(this.scene, w.mist);
    this.critters = new Critters(this.scene, (x, z, r) => this.grid.free(x, z, r));
    this.npcs = new Npcs(this.scene, this.overlay);
    this.projectiles = new Projectiles(this.scene);
    this.player = new Player(this.scene);
    // anel de seleção sob o alvo (estilo MMO)
    this.targetRing = new THREE.Mesh(
      new THREE.RingGeometry(0.82, 1, 32, 1),
      new THREE.MeshBasicMaterial({ color: "#ffd04a", transparent: true, opacity: 0.85, depthWrite: false }),
    );
    this.targetRing.rotation.x = -Math.PI / 2;
    this.targetRing.visible = false;
    this.scene.add(this.targetRing);
    this.player.pos.copy(PLAYER_START);
    this.player.facing = Math.PI;
    this.applyLook();

    SPAWN_ZONES.forEach((z, i) => {
      for (let k = 0; k < z.groups; k++) this.spawnGroup(i);
    });

    this.camTarget.copy(this.player.pos);
    this.camYaw = this.camYawTarget = this.player.facing + Math.PI;
    this.updateCamBasis();

    this.input.onFirstInput = () => unlockAudio();
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    try {
      const q = Number(localStorage.getItem("valdera-quality"));
      if (q > 0 && q <= 3) this.setQuality(Math.floor(q) - 1); // tenta um degrau acima do que ficou
    } catch {
      /* idem */
    }
    this.say(`Bem-vindo a Valdera, ${this.ch.d.name}. Os lobos rondam a orla da floresta a oeste.`, "#ffd47f");

    (window as unknown as { __valdera: Game }).__valdera = this;
    (window as unknown as { __vale: unknown }).__vale = { BRIDGE, PIER, LAKE };
  }

  start() {
    this.last = performance.now();
    const loop = (t: number) => {
      this.raf = requestAnimationFrame(loop);
      this.frame(t);
    };
    this.raf = requestAnimationFrame(loop);
  }

  dispose() {
    this.save();
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    this.input.dispose();
    this.overlay.dispose();
    this.pr.dispose();
    this.canvas.remove();
  }

  save() {
    saveCharacter(this.ch.d);
  }

  private resize() {
    const r = this.container.getBoundingClientRect();
    this.cssW = Math.max(1, r.width);
    this.cssH = Math.max(1, r.height);
    this.pr.setSize(this.cssW, this.cssH);
    this.updateFrustum();
  }

  // base de movimento: "frente" = pra onde a câmera olha (no chão), "direita" = direita da tela
  private updateCamBasis() {
    const cp = Math.cos(this.camPitch);
    CAM_DIR.set(Math.sin(this.camYaw) * cp, Math.sin(this.camPitch), Math.cos(this.camYaw) * cp);
    this.camFwd.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    this.camRight.set(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
  }

  // R / bússola: câmera de volta pras costas do personagem, na inclinação e distância padrão
  recenterCam() {
    let d = this.player.facing + Math.PI - this.camYawTarget;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    this.camYawTarget += d;
    this.camPitchTarget = CAM_PITCH.def;
    this.camDistTarget = CAM_DIST.def;
  }

  updateFrustum() {
    this.camera.aspect = this.cssW / this.cssH;
    this.camera.updateProjectionMatrix();
  }

  // ------------------------------------------------------------------ aparência a partir do equipamento
  applyLook() {
    const d = this.ch.d;
    const cls = CLASSES[d.cls];
    const eq: Equipment = {};
    for (const [slot, it] of Object.entries(d.equip) as [EquipSlot, NonNullable<(typeof d.equip)[EquipSlot]>][]) {
      const t = tpl(it.tpl);
      if (t.visual && slot !== "weapon" && slot !== "offhand") eq[slot as "head"] = t.visual;
    }
    const w = d.equip.weapon ? tpl(d.equip.weapon.tpl).weaponVisual : undefined;
    const sh = d.equip.offhand ? tpl(d.equip.offhand.tpl).shieldVisual ?? null : null;
    this.player.setOutfit(cls.weapon, CLASS_APPEARANCE[cls.weapon], eq, w?.variant ?? 0, sh);
    this.version++;
  }

  // ------------------------------------------------------------------ ações da interface
  equip(uid: string) {
    const r = this.ch.equip(uid);
    if (!r.ok && r.reason) this.say(r.reason, "#ff8a7a");
    if (r.ok) {
      this.applyLook();
      sfx.swing(1.3);
    }
    this.version++;
    this.save();
  }
  unequip(slot: EquipSlot) {
    const r = this.ch.unequip(slot);
    if (!r.ok && r.reason) this.say(r.reason, "#ff8a7a");
    if (r.ok) this.applyLook();
    this.version++;
    this.save();
  }
  allocate(p: Primary) {
    if (this.ch.allocate(p)) {
      this.version++;
      this.save();
    }
  }
  moveItem(uid: string, x: number, y: number) {
    if (this.ch.moveItem(uid, x, y)) this.version++;
  }
  useItem(uid: string) {
    const e = this.ch.d.inv.find((q) => q.item.uid === uid);
    if (!e) return;
    const t = tpl(e.item.tpl);
    if (t.slot) this.equip(uid);
    else if (t.heal) this.drinkPotion(e.item.tpl);
  }
  dropItem(uid: string) {
    const it = this.ch.dropItem(uid);
    if (!it) return;
    this.spawnLoot({ kind: "item", item: it }, this.player.pos.clone().add(new THREE.Vector3(0.6, 0, 0.6)));
    this.version++;
    this.save();
  }
  setHotbar(i: number, tplId: string | null) {
    this.ch.d.hotbar[i] = tplId;
    this.version++;
  }
  respawnNow() {
    if (!this.dead || this.deadT < 1.2) return;
    this.dead = false;
    this.ch.revive();
    this.player.pos.copy(PLAYER_START);
    this.player.vel.set(0, 0, 0);
    this.player.facing = Math.PI;
    this.player.revive();
    this.vfx.pillar(this.player.pos.clone(), "#bfe8ff", 0.8, 0.8);
    sfx.respawn();
    this.version++;
    this.save();
  }

  say(text: string, color = "#f2ead8", ch: LogLine["ch"] = "sistema", who?: string) {
    this.log.push({ id: this.logSeq++, text, color, ch, who });
    if (this.log.length > 80) this.log.shift();
    this.version++;
  }

  // mensagem digitada no chat (por enquanto só aparece pra você; no online vai pro servidor)
  chat(text: string) {
    const t = text.trim().slice(0, 140);
    if (!t) return;
    // comandos de gesto, como nos MMOs
    if (t.startsWith("/")) {
      const cmd = t.slice(1).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const map: Record<string, Gesture | "sit"> = {
        acenar: "wave", oi: "wave", ola: "wave", tchau: "wave",
        curvar: "bow", reverencia: "bow",
        dancar: "dance", danca: "dance",
        sentar: "sit", descansar: "sit",
        vitoria: "victory", comemorar: "victory",
        saudar: "taunt", provocar: "taunt",
      };
      const g = map[cmd];
      if (!g) {
        this.say("Comandos: /acenar, /curvar, /dançar, /sentar, /vitória, /saudar", "#a8a0c0");
        return;
      }
      if (this.dead) return;
      const ok = g === "sit" ? this.player.sit() : this.player.gesture(g);
      if (!ok) this.say("Agora não dá: pare de se mexer primeiro.", "#ff8a7a");
      return;
    }
    this.say(t, "#f2ead8", "geral", this.ch.d.name);
  }

  // ------------------------------------------------------------------ monstros
  private spawnGroup(zi: number) {
    const z = SPAWN_ZONES[zi];
    const n = this.rng.int(z.groupSize[0], z.groupSize[1]);
    // escolhe um ponto livre na zona
    let cx = z.x, cz = z.z;
    for (let tries = 0; tries < 12; tries++) {
      const a = this.rng.range(0, Math.PI * 2);
      const r = Math.sqrt(this.rng.next()) * z.radius;
      cx = z.x + Math.cos(a) * r;
      cz = z.z + Math.sin(a) * r;
      if (this.grid.free(cx, cz, 1.2) && waterAt(cx, cz).inside < -1.5 && Math.hypot(cx - this.player.pos.x, cz - this.player.pos.z) > 9) break;
    }
    const pack = this.rng.int(1, 1e9);
    const [lo, hi] = z.levels;
    for (let i = 0; i < n; i++) {
      const lvl = this.rng.int(lo, hi);
      this.enemies.push(new Mob(z.monster, lvl, cx + this.rng.range(-1.2, 1.2), cz + this.rng.range(-1.2, 1.2), pack, zi, this.scene, this.rng));
    }
  }

  // golpe do jogador num monstro: dano pela fórmula da lógica, efeitos aqui
  applyHit(e: Mob, h: HitDef, dir: THREE.Vector3) {
    if (!e.alive) return;
    const s = this.ch.stats;
    const r = rollHit(
      { atk: s.atk * this.player.dmgMul, acc: s.acc, critRate: s.critRate, critDmg: s.critDmg, pen: s.pen },
      { def: e.sim.stats.def, eva: e.sim.stats.eva },
      h.dmg / 12,
      this.rng,
    );
    this.lastCombat = this.now;
    this.target = e;
    this.targetT = 6;
    const p = e.chest(new THREE.Vector3()).addScaledVector(dir, -0.25);
    if (e.sim.state === "idle" || e.sim.state === "wander" || e.sim.state === "return") this.alertPack(e);
    if (r.miss) {
      this.overlay.damage(p.clone().add(new THREE.Vector3(0, 0.5, 0)), "Errou", "miss");
      sfx.swing(0.8);
      return;
    }
    e.sim.hp = Math.max(0, e.sim.hp - r.dmg);
    knock(e.sim, dir.x, dir.z, h.kb, h.launch, !!h.heavy);
    e.view.flash();
    this.vfx.hitBurst(p, dir, !!h.heavy || r.crit);
    this.hitstop(h.hitstop + (r.crit ? 0.03 : 0));
    this.shake(h.shake + (r.crit ? 0.1 : 0));
    sfx.hit(!!h.heavy || r.crit);
    this.overlay.damage(p.clone().add(new THREE.Vector3(0, 0.6, 0)), r.crit ? `${r.dmg}!` : r.dmg, r.crit ? "crit" : h.heavy ? "big" : "normal");
    if (e.sim.hp <= 0) this.onKill(e);
    else if (h.heavy) this.impactFrame(0.06);
  }

  private alertPack(e: Mob) {
    for (const o of this.enemies) {
      if (!o.alive || o.sim.pack !== e.sim.pack) continue;
      if (o.sim.state === "idle" || o.sim.state === "wander" || o === e) {
        o.sim.state = "chase";
        o.sim.t = 0;
      }
    }
  }

  private onKill(e: Mob) {
    kill(e.sim);
    this.slowT = 0.35;
    this.impactFrame(0.08);
    sfx.ko();
    const lvl = this.ch.d.level;
    const xp = Math.round(e.sim.stats.xp * levelDiffXp(e.sim.level - lvl));
    this.ch.gainXp(xp);
    this.overlay.damage(e.pos.clone().add(new THREE.Vector3(0, e.view.topY + 0.3, 0)), `+${xp} XP`, "xp");
    const drops = rollDrops(e.sim.tpl, e.sim.level, lvl, this.ch.d.cls, this.rng, () => this.ch.uid());
    drops.forEach((d, i) => {
      const a = (i / Math.max(1, drops.length)) * Math.PI * 2 + this.rng.range(0, 1);
      this.spawnLoot(d, e.pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7)));
    });
    this.respawnQ.push({ zone: e.zone, at: this.now + SPAWN_ZONES[e.zone].respawn * this.rng.range(0.85, 1.25) / Math.max(1, SPAWN_ZONES[e.zone].groupSize[1]) });
  }

  // golpe de monstro no jogador
  hurtPlayer(_from: unknown, dir: THREE.Vector3) {
    if (this.player.takeHit(dir, this)) this.hitstop(0.06);
  }
  private monsterAttack(ev: AttackEvent) {
    if (this.dead) return;
    const dir = new THREE.Vector3(ev.dirX, 0, ev.dirZ);
    // esquiva/invulnerabilidade do combate de ação: se o jogador está rolando, não leva
    if (!this.player.takeHit(dir, this)) return;
    const s = this.ch.stats;
    const st = ev.m.stats;
    const r = rollHit({ atk: st.atk, acc: st.acc, critRate: 5, critDmg: 50, pen: 0 }, { def: s.def, eva: s.eva, block: this.ch.d.equip.offhand ? s.block : 0 }, ev.power, this.rng);
    this.lastCombat = this.now;
    const p = this.player.pos.clone().add(new THREE.Vector3(0, 1.6, 0));
    if (r.miss) {
      this.overlay.damage(p, "Esquivou", "miss");
      return;
    }
    this.hitstop(0.05);
    this.shake(0.18);
    this.flash(0.12, "#ff4a4a");
    sfx.hit(false);
    this.overlay.damage(p, r.blocked ? `${r.dmg} (bloqueou)` : r.dmg, r.blocked ? "block" : "player");
    if (this.ch.takeDamage(r.dmg)) this.onPlayerDeath();
  }

  private onPlayerDeath() {
    this.dead = true;
    this.deadT = 0;
    const loss = this.ch.die();
    this.say(`Você foi derrotado e perdeu ${loss} de XP.`, "#ff6a6a");
    this.flash(0.4, "#ff2a2a");
    sfx.ko();
    this.player.die();
    for (const m of this.enemies) if (aggroed(m.sim)) m.sim.state = "return";
    this.save();
  }

  // ------------------------------------------------------------------ itens no chão
  private spawnLoot(d: Drop, at: THREE.Vector3) {
    const id = "L" + this.lootSeq++;
    const grp = new THREE.Group();
    let name: string, color: string;
    if (d.kind === "gold") {
      name = `${d.amount} de ouro`;
      color = "#ffd84a";
      const coin = new THREE.Mesh(this.coinGeo, new THREE.MeshToonMaterial({ color: "#f2c040", emissive: "#5a3a00" }));
      coin.position.y = 0.05;
      grp.add(coin);
    } else {
      const t = tpl(d.item.tpl);
      name = t.name + (d.item.qty > 1 ? ` ×${d.item.qty}` : "");
      color = d.item.grade ? GRADE_COLOR[d.item.grade] : "#e8e8e8";
      const bag = new THREE.Mesh(this.bagGeo, new THREE.MeshToonMaterial({ color: t.kind === "potion" ? (t.heal?.hp ? "#d8404a" : "#4a6ad8") : "#9a7048" }));
      bag.position.y = 0.11;
      grp.add(bag);
      if (t.slot) {
        // feixe de luz na cor do grau (o Lendário é bem visível)
        const beam = new THREE.Mesh(
          this.lootBeamGeo,
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: d.item.grade === "lendario" ? 0.85 : 0.5, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        beam.position.y = 1.2;
        beam.scale.set(d.item.grade === "lendario" ? 2.2 : 1, 1, d.item.grade === "lendario" ? 2.2 : 1);
        grp.add(beam);
        if (d.item.grade === "lendario") {
          this.say(`Um item LENDÁRIO caiu: ${t.name}!`, color);
          this.vfx.pillar(at.clone(), color, 1.2, 1.2);
        }
      }
    }
    at.x = THREE.MathUtils.clamp(at.x, -WORLD_HALF, WORLD_HALF);
    at.z = THREE.MathUtils.clamp(at.z, -WORLD_HALF, WORLD_HALF);
    grp.position.copy(at).setY(0);
    this.scene.add(grp);
    this.loot.push({ id, drop: d, pos: grp.position, obj: grp, born: this.now, name, color });
  }

  private removeLoot(l: GroundLoot) {
    l.obj.removeFromParent();
    this.overlay.removeTag(l.id);
    this.loot.splice(this.loot.indexOf(l), 1);
  }

  private nearestLoot(maxD: number) {
    let best: GroundLoot | null = null;
    let bd = maxD;
    for (const l of this.loot) {
      if (l.drop.kind === "gold") continue;
      const d = Math.hypot(l.pos.x - this.player.pos.x, l.pos.z - this.player.pos.z);
      if (d < bd) {
        bd = d;
        best = l;
      }
    }
    return best;
  }

  private updateLoot() {
    for (const l of [...this.loot]) {
      const d = Math.hypot(l.pos.x - this.player.pos.x, l.pos.z - this.player.pos.z);
      // ouro e poções são recolhidos passando por cima; equipamento com Z
      const auto = l.drop.kind === "gold" || (l.drop.kind === "item" && !tpl(l.drop.item.tpl).slot);
      if (auto && d < 1.7 && !this.dead) {
        this.collect(l);
        continue;
      }
      if (this.now - l.born > 120) {
        this.removeLoot(l);
        continue;
      }
      l.obj.rotation.y += 0.02;
      this.overlay.tag(l.id, l.pos.clone().add(new THREE.Vector3(0, 0.55, 0)), l.name, l.color, d < 14);
    }
    if (this.input.take("pickup")) {
      const l = this.nearestLoot(1.8);
      if (l) {
        this.player.gesture("pickup");
        this.collect(l);
      }
    }
  }

  private collect(l: GroundLoot) {
    if (l.drop.kind === "gold") {
      this.ch.addGold(l.drop.amount);
      sfx.swing(2);
      this.removeLoot(l);
    } else {
      const left = this.ch.pickUp(l.drop.item);
      if (left <= 0) {
        this.removeLoot(l);
        sfx.swing(1.8);
      } else l.drop.item.qty = left;
    }
    this.version++;
  }

  // ------------------------------------------------------------------ poções e mana
  private drinkPotion(tplId: string) {
    if (this.potCd > 0 || this.dead) return;
    if (this.ch.count(tplId) <= 0) {
      this.say("Você não tem essa poção.", "#ff8a7a");
      return;
    }
    const hp0 = this.ch.d.hp, mp0 = this.ch.d.mp;
    if (!this.ch.usePotion(tplId)) return;
    this.potCd = 0.8;
    const p = this.player.pos.clone().add(new THREE.Vector3(0, 1.7, 0));
    const dh = Math.round(this.ch.d.hp - hp0), dm = Math.round(this.ch.d.mp - mp0);
    if (dh > 0) this.overlay.damage(p, `+${dh}`, "heal");
    if (dm > 0) this.overlay.damage(p.add(new THREE.Vector3(0.3, 0, 0)), `+${dm} MP`, "heal");
    this.vfx.ring(this.player.pos, 0.9, 0.4, dh > 0 ? "#7aff8a" : "#7ab8ff");
    this.player.gesture("drink", dh > 0 ? "#e0303a" : "#3a6ae0");
    this.version++;
  }

  trySkill(i: number) {
    const cost = SKILL_MP[i];
    if (this.ch.spendMp(cost)) {
      this.lastCombat = this.now;
      return true;
    }
    this.noManaT = 1.2;
    if (this.now - (this.lastNoMana ?? -9) > 1.5) {
      this.say("Mana insuficiente.", "#7ab8ff");
      this.lastNoMana = this.now;
    }
    return false;
  }
  private lastNoMana?: number;

  shake(a: number) {
    this.shakeAmt = Math.max(this.shakeAmt, a);
  }
  hitstop(t: number) {
    this.freeze = Math.max(this.freeze, t);
  }
  speedLines(a: number) {
    this.speedTarget = Math.max(this.speedTarget, a);
  }
  impactFrame(t: number) {
    if (this.realTime - this.lastImpact < 0.45) return;
    this.lastImpact = this.realTime;
    this.impactT = Math.max(this.impactT, t);
  }
  flash(a: number, color = "#ffffff") {
    if (a >= this.flashAmt) this.flashColor.set(color);
    this.flashAmt = Math.max(this.flashAmt, a);
  }

  // ------------------------------------------------------------------ HUD
  // teste visual: veste um conjunto qualquer no personagem (não mexe no inventário)
  debugOutfit(eq: Equipment) {
    const cls = CLASSES[this.ch.d.cls];
    this.player.setOutfit(cls.weapon, CLASS_APPEARANCE[cls.weapon], eq, 1, cls.weapon === "sword" ? 1 : null);
  }

  // marcadores do minimapa (jogador, direção da câmera, monstros e itens no chão)
  mapMarkers() {
    const p = this.player.pos;
    const lvl = this.ch.d.level;
    return {
      x: p.x,
      z: p.z,
      facing: this.player.facing,
      fwdX: this.camFwd.x,
      fwdZ: this.camFwd.z,
      dead: this.dead,
      mobs: this.enemies
        .filter((e) => e.alive && Math.abs(e.pos.x - p.x) < 120 && Math.abs(e.pos.z - p.z) < 120)
        .map((e) => ({ x: e.pos.x, z: e.pos.z, aggro: aggroed(e.sim), color: levelColor(e.sim.level - lvl) })),
      loot: this.loot.filter((l) => l.drop.kind === "item").map((l) => ({ x: l.pos.x, z: l.pos.z, color: l.color })),
    };
  }

  getHud(): HudState {
    const d = this.ch.d;
    const s = this.ch.stats;
    const tg = this.target && this.targetT > 0 && this.target.alive ? this.target : null;
    const near = this.nearestLoot(1.8);
    return {
      v: this.version,
      name: d.name,
      cls: CLASSES[d.cls].name,
      level: d.level,
      hp: Math.ceil(d.hp),
      hpMax: s.hpMax,
      mp: Math.floor(d.mp),
      mpMax: s.mpMax,
      xp: d.xp,
      xpNeed: this.ch.xpNeed,
      gold: d.gold,
      points: d.points,
      hotbar: d.hotbar.map((t) => ({ tpl: t, name: t ? tpl(t).name : "", count: t ? this.ch.count(t) : 0 })),
      skills: this.player.skillDefs.map((sk, i) => ({
        name: sk.name,
        key: "UIOP"[i],
        frac: this.player.cooldowns[i] / sk.cd,
        left: this.player.cooldowns[i],
        mp: SKILL_MP[i],
        noMana: d.mp < SKILL_MP[i],
      })),
      target: tg
        ? { kind: tg.sim.tpl.id, name: tg.sim.tpl.name, level: tg.sim.level, frac: tg.sim.hp / tg.sim.stats.hpMax, hp: Math.ceil(tg.sim.hp), hpMax: tg.sim.stats.hpMax, color: levelColor(tg.sim.level - d.level) }
        : null,
      dead: this.dead,
      deadT: this.deadT,
      log: this.log,
      buffs: [
        ...this.player.buffs.map((b) => ({ id: b.id, name: b.name, left: b.left, frac: b.left / b.max })),
        ...(this.player.sitting ? [{ id: "rest", name: "Descansando: vida e mana voltam 3× mais rápido", left: -1, frac: 1 }] : []),
      ],
      x: Math.round(this.player.pos.x),
      z: Math.round(-this.player.pos.z),
      lootNear: near ? near.name : null,
      levelUp: this.levelUpT,
      zone: areaAt(this.player.pos.x, this.player.pos.z),
      north: (Math.atan2(CAM_DIR.x, CAM_DIR.z) * 180) / Math.PI,
    };
  }

  // ------------------------------------------------------------------ loop
  private frame(t: number) {
    this.watchFps((t - this.last) / 1000);
    const realDt = Math.min(0.05, (t - this.last) / 1000);
    this.last = t;
    let dt = realDt;
    if (this.slowT > 0) {
      this.slowT -= realDt;
      dt *= 0.4;
    }
    if (this.freeze > 0) {
      this.freeze -= realDt;
      dt = 0;
    }
    this.now += dt;

    if (this.input.zoomDelta) {
      this.camDistTarget = THREE.MathUtils.clamp(this.camDistTarget * (1 + this.input.zoomDelta * 0.12), CAM_DIST.min, CAM_DIST.max);
      this.input.zoomDelta = 0;
    }

    if (dt > 0) this.speedTarget = 0;
    if (!this.dead) {
      this.player.update(dt, this);
      for (const [i, a] of (["p1", "p2", "p3", "p4"] as Action[]).entries()) {
        if (this.input.take(a)) {
          const tp = this.ch.d.hotbar[i];
          if (tp) this.drinkPotion(tp);
        }
      }
    } else {
      this.deadT += realDt;
      // caído no chão (animação de morte, segura a última pose)
      for (const a of ["attack", "heavy", "jump", "dodge", "s1", "s2", "s3", "s4", "p1", "p2", "p3", "p4", "pickup", "sit"] as Action[]) this.input.take(a);
      this.player.update(dt, this);
    }
    this.potCd = Math.max(0, this.potCd - dt);
    this.noManaT = Math.max(0, this.noManaT - dt);
    this.targetT -= dt;
    this.levelUpT += realDt;

    // IA dos monstros (lógica) + desenho
    const attacks: AttackEvent[] = [];
    const pl = { x: this.player.pos.x, z: this.player.pos.z, alive: !this.dead };
    for (const m of this.enemies) {
      const far = Math.hypot(m.pos.x - pl.x, m.pos.z - pl.z) > ACTIVE_RANGE;
      if (dt > 0 && (!far || aggroed(m.sim) || !isAlive(m.sim))) {
        const was = aggroed(m.sim);
        updateMonster(m.sim, dt, pl, this.rng, attacks);
        if (!was && aggroed(m.sim)) this.alertPack(m);
      }
      m.view.group.visible = !far;
      if (!far) m.view.update(dt);
    }
    for (const a of attacks) this.monsterAttack(a);
    // remove os mortos e agenda o respawn
    for (const m of [...this.enemies]) {
      if (m.sim.state === "dead" && m.sim.deadT > 4) {
        m.dispose();
        this.overlay.removeBar(m.id);
        this.enemies.splice(this.enemies.indexOf(m), 1);
        if (this.target === m) this.target = null;
      }
    }
    for (const r of [...this.respawnQ]) {
      if (this.now >= r.at) {
        this.respawnQ.splice(this.respawnQ.indexOf(r), 1);
        const alive = this.enemies.filter((m) => m.zone === r.zone).length;
        const z = SPAWN_ZONES[r.zone];
        if (alive < z.groups * z.groupSize[1]) this.spawnGroup(r.zone);
      }
    }

    if (dt > 0) {
      this.projectiles.update(dt, this);
      this.resolveCollisions();
      this.updateWaves(dt);
      this.splashes(dt);
      // sentado descansando: regeneração 3× mais rápida (fora de combate)
      const inCombat = this.now - this.lastCombat < 5;
      this.ch.regen(dt * (this.player.sitting && !inCombat ? 3 : 1), inCombat);
    }
    this.updateLoot();

    // eventos do personagem → mensagens e efeitos
    for (const ev of this.ch.takeEvents()) {
      if (ev.type === "levelUp") {
        this.say(`Você subiu para o nível ${ev.level}! +3 pontos de atributo (tecla C).`, "#ffd84a");
        this.levelUpT = 0;
        this.vfx.pillar(this.player.pos.clone(), "#ffe28a", 1.1, 1.1);
        this.vfx.ring(this.player.pos, 2.4, 0.6, "#ffd84a");
        this.flash(0.25, "#fff2b0");
        sfx.respawn();
        this.version++;
        this.save();
      } else if (ev.type === "gold") this.say(`+${ev.amount} de ouro`, "#ffd84a");
      else if (ev.type === "loot") this.say(`Pegou ${ev.name}${ev.qty > 1 ? ` ×${ev.qty}` : ""}`, "#cfe8ff");
      else if (ev.type === "invFull") this.say(`Mochila cheia: não coube ${ev.name}.`, "#ff8a7a");
    }

    this.saveT += realDt;
    if (this.saveT > 15) {
      this.saveT = 0;
      this.save();
    }
    this.render(realDt);
  }

  // qualidade automática: se o jogo passa uns segundos abaixo de ~35 quadros/s, desce um degrau
  // (menos grama, menor alcance, menos resolução). Lembra o degrau pra próxima vez.
  private quality = 0;
  private slowAcc = 0;
  private setQuality(q: number) {
    this.quality = q;
    const [grass, draw, px, shadow] = [[1, 1, 1000, 2048], [0.6, 0.8, 860, 1024], [0.35, 0.62, 680, 1024], [0.12, 0.45, 520, 512]][q];
    this.world.setQuality(grass, draw);
    this.pr.artPx = px;
    if (this.sun.shadow.mapSize.x !== shadow) {
      this.sun.shadow.mapSize.set(shadow, shadow);
      this.sun.shadow.map?.dispose();
      this.sun.shadow.map = null;
    }
    this.resize();
    try {
      localStorage.setItem("valdera-quality", String(q));
    } catch {
      /* sem armazenamento: começa sempre no máximo */
    }
  }
  private watchFps(rawDt: number) {
    if (this.realTime < 5 || rawDt > 0.4 || document.hidden) return; // carregando ou aba parada
    this.slowAcc = Math.max(0, this.slowAcc + (rawDt > 1 / 35 ? rawDt : -rawDt * 1.5));
    if (this.slowAcc > 4 && this.quality < 3) {
      this.slowAcc = 0;
      this.setQuality(this.quality + 1);
    }
  }

  private render(realDt: number) {
    this.vfx.update(realDt);
    this.vfx.trail.update(this.now);
    for (const tc of this.torches) {
      const f = 0.75 + 0.25 * Math.sin(this.now * 13 + tc.seed) * Math.sin(this.now * 7.3 + tc.seed * 2);
      tc.light.intensity = tc.power * f;
      tc.flame.scale.set(1, 1.2 + f * 0.7, 1);
      tc.flame.rotation.y += realDt * 3;
    }
    for (const sp of this.spinners) sp.obj.rotation.z -= realDt * sp.speed;
    // o chão é pintado em volta de um ponto à frente da câmera (onde o jogador está olhando)
    this.world.update(realDt, this.camTarget.clone().addScaledVector(this.camFwd, Math.min(36, this.camDist * 2.5)), this.camera.position, this.player.pos);
    {
      const tg = this.target && this.targetT > 0 && this.target.alive ? this.target : null;
      this.targetRing.visible = !!tg;
      if (tg) {
        const r = tg.radius * 1.6 + 0.25;
        this.targetRing.position.set(tg.pos.x, 0.04, tg.pos.z);
        this.targetRing.scale.setScalar(r * (1 + Math.sin(this.realTime * 5) * 0.04));
        this.targetRing.rotation.z += realDt * 0.8;
        (this.targetRing.material as THREE.MeshBasicMaterial).color.set(aggroed(tg.sim) ? "#ff5a3a" : "#ffd04a");
      }
    }
    this.heraldT -= realDt;
    if (this.heraldT <= 0) {
      this.heraldT = 70 + Math.random() * 60;
      this.say(HERALD[this.heraldI++ % HERALD.length], "#ffc870", "mundo", "Arauto de Tresvias");
    }

    // câmera: Q/E e arrasto (botão direito / dedo) giram e inclinam; roda e +/− aproximam.
    // Ela fica onde o jogador deixou (não gira sozinha ao andar); R volta pras costas
    this.camYawTarget += this.input.rotKeys() * realDt * 2.2 + this.input.rotDelta;
    this.camPitchTarget = THREE.MathUtils.clamp(this.camPitchTarget + this.input.pitchDelta, CAM_PITCH.min, CAM_PITCH.max);
    this.input.rotDelta = 0;
    this.input.pitchDelta = 0;
    this.camYaw += (this.camYawTarget - this.camYaw) * (1 - Math.exp(-14 * realDt));
    this.camPitch += (this.camPitchTarget - this.camPitch) * (1 - Math.exp(-14 * realDt));
    this.camDist += (this.camDistTarget - this.camDist) * (1 - Math.exp(-10 * realDt));
    this.updateCamBasis();

    // segue o personagem suavemente (olhando pra altura do peito/cabeça) e treme nos impactos
    const p = this.player.pos;
    // olha um pouco acima da cabeça: o personagem fica no terço de baixo e o horizonte aparece
    const desired = new THREE.Vector3(p.x, Math.min(p.y, 3) * 0.6 + this.camLift + 2.0 + terrainH(p.x, p.z), p.z);
    this.camTarget.lerp(desired, 1 - Math.exp(-10 * realDt));
    this.shakeAmt = Math.max(0, this.shakeAmt - realDt * 1.8);
    const s = this.shakeAmt * this.shakeAmt * 0.6;
    const look = this.camTarget.clone();
    if (s > 0) look.add(new THREE.Vector3((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s));
    // não atravessa a muralha de Tresvias: encurta a distância quando ela está atrás da câmera
    const wallGap = WALL_Z - 1.9 - look.z;
    let reach = CAM_DIR.z > 1e-3 ? Math.min(this.camDist, Math.max(1.2, wallGap / CAM_DIR.z)) : this.camDist;
    // nem entra em construção ou pedestal: para antes do primeiro que cruza a linha até o jogador
    const flat = Math.hypot(CAM_DIR.x, CAM_DIR.z);
    if (flat > 0.2) {
      const ux = CAM_DIR.x / flat, uz = CAM_DIR.z / flat;
      let gap = reach;
      for (const o of this.world.solids) {
        const dx = o.x - look.x, dz = o.z - look.z;
        const along = dx * ux + dz * uz;
        if (along < 0 || along > reach * flat + o.r + 0.4) continue;
        const off2 = dx * dx + dz * dz - along * along, R = o.r + 0.35;
        if (off2 >= R * R || dx * dx + dz * dz < R * R) continue;
        const hit = (along - Math.sqrt(R * R - off2)) / flat;
        // passa por cima do que for baixo (~3 m)
        if (look.y + CAM_DIR.y * hit < 3.4) gap = Math.min(gap, Math.max(1.4, hit));
      }
      this.camGap += (gap - this.camGap) * (1 - Math.exp(-(gap < this.camGap ? 22 : 5) * realDt));
      reach = Math.min(reach, this.camGap);
    }
    const cpos = look.clone().addScaledVector(CAM_DIR, reach);
    const groundAtCam = terrainH(cpos.x, cpos.z);
    if (cpos.y < groundAtCam + 0.6) cpos.y = groundAtCam + 0.6; // não entra no chão (nem no morro)
    this.camera.position.copy(cpos);
    this.camera.lookAt(look);
    this.camera.updateMatrixWorld();
    this.pr.offset = new THREE.Vector2();
    this.sky.update(this.camera.position, this.realTime);
    LOOK.uTime.value = this.realTime;
    LOOK.uCamD.value = this.camDist;
    this.ambient.update(realDt, this.realTime, this.player.pos);
    this.critters.update(realDt, this.player.pos);
    this.npcs.update(realDt, this.player.pos);
    // o sol (e a sombra) acompanham o jogador
    const st = new THREE.Vector3(Math.round(this.camTarget.x), terrainH(this.camTarget.x, this.camTarget.z), Math.round(this.camTarget.z));
    this.sun.position.copy(st).add(SUN_OFFSET);
    this.sun.target.position.copy(st);
    this.sun.target.updateMatrixWorld();

    this.realTime += realDt;
    this.impactT = Math.max(0, this.impactT - realDt);
    this.pr.impact = this.impactT > 0 ? 1 : 0;
    this.speedAmt += (this.speedTarget - this.speedAmt) * (1 - Math.exp(-(this.speedTarget > this.speedAmt ? 20 : 6) * realDt));
    if (this.speedAmt > 0.01) {
      const sp = this.player.pos.clone().setY(this.player.pos.y + 0.8 + terrainH(this.player.pos.x, this.player.pos.z)).project(this.camera);
      this.pr.setSpeedLines(this.speedAmt, ((sp.x * 0.5 + 0.5) * this.canvas.width) / this.pr.scale, ((sp.y * 0.5 + 0.5) * this.canvas.height) / this.pr.scale, this.realTime);
    } else this.pr.setSpeedLines(0, 0, 0, this.realTime);
    this.flashAmt = Math.max(0, this.flashAmt - realDt * 2.2);
    this.pr.flash = this.flashAmt;
    this.pr.flashColor = this.flashColor;

    this.pr.render(this.scene, this.camera);

    const lvl = this.ch.d.level;
    for (const e of this.enemies) {
      const near = Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 16;
      // nome e barra só do que importa: alvo, quem está lutando ou ferido, e o que está bem perto
      const show = e.alive && near && (this.target === e || aggroed(e.sim) || e.sim.hp < e.sim.stats.hpMax || Math.hypot(e.pos.x - p.x, e.pos.z - p.z) < 5);
      this.overlay.bar(e.id, e.pos.clone().add(new THREE.Vector3(0, e.view.topY + 0.15, 0)), e.sim.hp / e.sim.stats.hpMax, show, `${e.sim.tpl.name} · Nv ${e.sim.level}`, levelColor(e.sim.level - lvl));
    }
    this.overlay.tag("player-name", this.player.pos.clone().add(new THREE.Vector3(0, 2.25, 0)), this.ch.d.name, "#9cff8a", !this.dead, "name-tag");
    this.overlay.update(realDt, this.camera, this.cssW, this.cssH);
  }

  // andando no raso: marolinhas em volta das pernas (jogador e monstros perto)
  private splashT = 0;
  private lastSplashPos = new THREE.Vector3();
  private splashes(dt: number) {
    this.splashT -= dt;
    if (this.splashT > 0) return;
    this.splashT = 0.22;
    const p = this.player.pos;
    const moved = p.distanceTo(this.lastSplashPos) > 0.15;
    this.lastSplashPos.copy(p);
    if (moved && p.y < 0.2 && waterAt(p.x, p.z).inside > 0.05) this.vfx.ring(p, 0.75, 0.6, "#cfeaf2", 0.15, 0.0);
    for (const e of this.enemies) {
      if (!e.alive || e.pos.distanceTo(p) > 14) continue;
      if (waterAt(e.pos.x, e.pos.z).inside > 0.05 && e.sim.state !== "idle") this.vfx.ring(e.pos, 0.6 + e.radius, 0.6, "#cfeaf2", 0.15, 0.0);
    }
  }

  private resolveCollisions() {
    const pl = this.player;
    const solid = (o: { x: number; z: number }, r: number) => {
      this.grid.push(o, r);
      pushFromDeepWater(o);
    };
    solid(pl.pos, 0.35);
    for (let i = 0; i < this.enemies.length; i++) {
      const a = this.enemies[i];
      if (!a.alive) continue;
      solid(a.pos, a.radius * 0.8);
      for (let j = i + 1; j < this.enemies.length; j++) {
        const b = this.enemies[j];
        if (!b.alive || a.sim.state === "down" || b.sim.state === "down") continue;
        const dx = a.pos.x - b.pos.x, dz = a.pos.z - b.pos.z;
        const d = Math.hypot(dx, dz);
        const min = (a.radius + b.radius) * 0.9;
        if (d < min && d > 1e-4 && Math.abs(a.pos.y - b.pos.y) < 1.2) {
          const push = ((min - d) / d) * 0.5;
          a.pos.x += dx * push;
          a.pos.z += dz * push;
          b.pos.x -= dx * push;
          b.pos.z -= dz * push;
        }
      }
    }
    if (pl.state === "dash" || pl.state === "roll") return;
    for (const e of this.enemies) {
      if (!e.alive || e.sim.state === "down") continue;
      if (Math.abs(e.pos.y - pl.pos.y) > 1.4) continue;
      const dx = pl.pos.x - e.pos.x, dz = pl.pos.z - e.pos.z;
      const d = Math.hypot(dx, dz);
      const min = 0.4 + e.radius;
      if (d < min && d > 1e-4) {
        const push = (min - d) / d;
        pl.pos.x += dx * push * 0.7;
        pl.pos.z += dz * push * 0.7;
        e.pos.x -= dx * push * 0.3;
        e.pos.z -= dz * push * 0.3;
      }
    }
  }

  private updateWaves(dt: number) {
    this.vfx.advanceWaves(dt);
    for (const w of this.vfx.waves) {
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const rel = new THREE.Vector3(e.pos.x - w.pos.x, 0, e.pos.z - w.pos.z);
        const along = rel.dot(w.dir);
        const lateral = Math.abs(rel.x * w.dir.z - rel.z * w.dir.x);
        if (Math.abs(along) > 1.1 || lateral > 2.1 || e.pos.y > 3.4) continue;
        const key = e as unknown as object;
        const cd = ((w.hitTimers as Map<object, number>).get(key) ?? 0) - dt;
        (w.hitTimers as Map<object, number>).set(key, cd);
        const count = (w.hitCounts as Map<object, number>).get(key) ?? 0;
        if (cd > 0 || count >= 6) continue;
        (w.hitTimers as Map<object, number>).set(key, 0.09);
        (w.hitCounts as Map<object, number>).set(key, count + 1);
        const last = count === 5;
        this.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: last ? 24 : 12, kb: last ? 9 : WAVE_SPEED + 1.5, launch: last ? 9 : 3.5, airBump: 4, heavy: last, hitstop: last ? 0.1 : 0.03, shake: last ? 0.3 : 0.08 }, w.dir);
      }
    }
  }
}


// cor do nome do monstro pela diferença de nível (cinza = fácil demais, vermelho = perigoso)
export function levelColor(diff: number) {
  if (diff >= 5) return "#ff5a4a";
  if (diff >= 2) return "#ffa53a";
  if (diff >= -2) return "#f2ead8";
  if (diff >= -6) return "#7ad87a";
  return "#9a9aa8";
}
