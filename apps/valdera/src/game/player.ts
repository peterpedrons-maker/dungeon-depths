import * as THREE from "three";
import { Animator, BONE_IDX } from "./anim";
import { CapeWind, JiggleChain } from "./jiggle";
import { GAIT } from "./gait";
import { CLIPS } from "./clips";
import { toon } from "./materials";
import { CLASS_APPEARANCE, CLASS_LOADOUT, ITEMS, characterGeometry, faceLook, type Appearance, type Equipment, type Slot } from "./gear";
import { Rig, WEAPON_INFO, canStow, EMPTY_PARTS, TABARD_SEG, HAIR_SEG, LOCK_SEG, ARM_UPPER, ARM_LOWER, type WeaponId } from "./rig";
import { Articulation, HERO_SPRINGS, type HandPose } from "./articulation";
import type { Expr } from "./face";
import { Projectiles, type Proj, type ShotKind } from "./projectiles";
import { WORLD_HALF as ARENA_HALF } from "./world";
import { sfx } from "./audio";
import { turnToward, type Enemy } from "./enemy";
import type { GameCtx, HitDef } from "./ctx";

const G = 32;
const RUN_SPEED = 6.8;
const ARMED_TIME = 5; // segundos sem lutar até guardar a arma

type MoveName =
  | "a1" | "a2" | "a3" | "a4" | "launcher" | "air1" | "air2" | "air3"
  | "plungeLand" | "dashSlash" | "quake" | "celestial"
  | "gs1" | "gs2" | "gs3" | "gsLauncher" | "gsAir1" | "gsAir2"
  | "ax1" | "ax2" | "ax3" | "axLauncher" | "axAir1" | "axAir2"
  | "bow1" | "bow2" | "bow3" | "bowLaunch" | "bowAir" | "bowAirK" | "bowFan" | "bowPierce" | "bowRain" | "bowBomb"
  | "st1" | "st2" | "st3" | "stLaunch" | "stAir" | "stNova" | "stChain" | "stMeteor" | "stOrb"
  | "warcry" | "fury" | "divine" | "consecrate" | "judgment" | "aurora" | "axeThrow";

interface MoveDef {
  clip: string;
  dur: number;
  hits: HitDef[];
  // a partir daqui aceita o próximo golpe / cancelamento
  cancel: number;
  // a partir daqui o movimento do analógico interrompe o golpe
  recover: number;
  air?: boolean;
  // queda bem lenta durante o golpe (combos aéreos "pairando")
  hang?: boolean;
  lunge?: [number, number, number];
  trail?: [number, number, string];
  sfx?: [number, keyof typeof sfx][];
  events?: [number, string][];
  fade?: number;
  // golpe à distância: mira no inimigo mais próximo dentro desse alcance
  ranged?: number;
}

const SWIPE: Omit<HitDef, "t0" | "t1"> = { range: 2.05, arc: 80, dmg: 12, kb: 3.2, hitstop: 0.06, shake: 0.08 };
const AIRSWIPE: Omit<HitDef, "t0" | "t1"> = { range: 2.15, arc: 95, dmg: 10, kb: 1.2, airBump: 5, hitstop: 0.055, shake: 0.07, yMin: -1.7, yMax: 1.9 };
const LAUNCH_HIT: HitDef = { range: 2.1, arc: 75, dmg: 14, kb: 1.2, launch: 13.5, hitstop: 0.08, shake: 0.15, t0: 0.1, t1: 0.22, yMax: 2.6 };
const shot = (clip: string, dur: number, t: number, id: string, extra: Partial<MoveDef> = {}): MoveDef => ({
  clip,
  dur,
  hits: [],
  cancel: Math.min(dur, t + 0.08),
  recover: Math.min(dur, t + 0.16),
  events: [[t, id]],
  ranged: 14,
  fade: 0.04,
  ...extra,
});

const MOVES: Record<MoveName, MoveDef> = {
  // ---------------------------------------------------------------- espada
  a1: { clip: "a1", dur: 0.46, hits: [{ ...SWIPE, t0: 0.08, t1: 0.2 }], cancel: 0.19, recover: 0.34, lunge: [0.04, 0.14, 0.45], trail: [0.05, 0.24, "#c4f1ff"], sfx: [[0.06, "swing"]] },
  a2: { clip: "a2", dur: 0.46, hits: [{ ...SWIPE, t0: 0.07, t1: 0.19, dmg: 13 }], cancel: 0.19, recover: 0.34, lunge: [0.03, 0.13, 0.4], trail: [0.04, 0.23, "#c4f1ff"], sfx: [[0.05, "swing"]] },
  a3: { clip: "a3", dur: 0.5, hits: [{ range: 2.5, arc: 38, dmg: 16, kb: 5, hitstop: 0.07, shake: 0.12, t0: 0.12, t1: 0.24 }], cancel: 0.26, recover: 0.4, lunge: [0.1, 0.18, 1.1], trail: [0.1, 0.3, "#c4f1ff"], sfx: [[0.1, "swing"]] },
  a4: {
    clip: "a4", dur: 0.82, hits: [{ range: 2.3, arc: 70, dmg: 28, kb: 8.5, launch: 6, heavy: true, hitstop: 0.13, shake: 0.35, t0: 0.26, t1: 0.36, center: 0.4 }],
    cancel: 0.55, recover: 0.62, lunge: [0.14, 0.3, 0.6], trail: [0.18, 0.42, "#ffd47f"], sfx: [[0.2, "heavySwing"]], events: [[0.3, "a4Impact"]],
  },
  launcher: { clip: "launcher", dur: 0.45, hits: [LAUNCH_HIT], cancel: 0.3, recover: 0.45, trail: [0.1, 0.32, "#ffe28a"], sfx: [[0.1, "heavySwing"]], events: [[0.14, "selfLaunch"]] },
  air1: { clip: "air1", dur: 0.36, air: true, hang: true, hits: [{ ...AIRSWIPE, t0: 0.05, t1: 0.16 }], cancel: 0.16, recover: 0.3, trail: [0.02, 0.2, "#c4f1ff"], sfx: [[0.04, "swing"]] },
  air2: { clip: "air2", dur: 0.36, air: true, hang: true, hits: [{ ...AIRSWIPE, t0: 0.05, t1: 0.16, dmg: 11 }], cancel: 0.16, recover: 0.3, trail: [0.02, 0.2, "#c4f1ff"], sfx: [[0.04, "swing"]] },
  air3: {
    clip: "air3", dur: 0.46, air: true, hang: true,
    hits: [{ ...AIRSWIPE, arc: 130, airBump: 6.5, dmg: 9, t0: 0.04, t1: 0.15 }, { ...AIRSWIPE, arc: 130, airBump: 7, dmg: 12, kb: 2, t0: 0.17, t1: 0.3, hitstop: 0.08, shake: 0.12 }],
    cancel: 0.32, recover: 0.42, trail: [0.0, 0.34, "#ffe28a"], sfx: [[0.03, "swing"], [0.16, "swing"]],
  },
  plungeLand: { clip: "plungeLand", dur: 0.55, hits: [], cancel: 0.3, recover: 0.36, fade: 0.02 },
  dashSlash: { clip: "dashSlash", dur: 0.5, hits: [{ range: 2.4, arc: 100, dmg: 22, kb: 7, heavy: true, hitstop: 0.1, shake: 0.25, t0: 0.04, t1: 0.16 }], cancel: 0.3, recover: 0.36, trail: [0.02, 0.24, "#9fe0ff"], sfx: [[0.03, "heavySwing"]], fade: 0.03 },
  quake: { clip: "quake", dur: 0.98, hits: [], cancel: 0.72, recover: 0.76, trail: [0.26, 0.46, "#ffb35a"], sfx: [[0.3, "heavySwing"]], events: [[0.3, "quakeJump"], [0.38, "quake"]] },
  celestial: { clip: "celestial", dur: 1.02, hits: [{ range: 2.3, arc: 70, dmg: 18, kb: 4, heavy: true, hitstop: 0.06, shake: 0.2, t0: 0.55, t1: 0.66 }], cancel: 0.86, recover: 0.86, trail: [0.5, 0.72, "#9fe8ff"], events: [[0.04, "charge"], [0.59, "celestial"]] },

  // ---------------------------------------------------------------- montante: lento, largo, pesado
  gs1: { clip: "gs1", dur: 0.66, hits: [{ range: 2.7, arc: 115, dmg: 20, kb: 5, hitstop: 0.09, shake: 0.18, t0: 0.17, t1: 0.3 }], cancel: 0.32, recover: 0.48, lunge: [0.12, 0.24, 0.45], trail: [0.13, 0.36, "#d6f0ff"], sfx: [[0.15, "heavySwing"]] },
  gs2: { clip: "gs2", dur: 0.64, hits: [{ range: 2.4, arc: 90, dmg: 22, kb: 2, launch: 7.5, hitstop: 0.1, shake: 0.2, t0: 0.13, t1: 0.26, yMax: 2.4 }], cancel: 0.34, recover: 0.46, lunge: [0.08, 0.18, 0.35], trail: [0.11, 0.36, "#d6f0ff"], sfx: [[0.11, "heavySwing"]] },
  gs3: {
    clip: "gs3", dur: 0.92, hits: [{ range: 2.7, arc: 60, dmg: 36, kb: 9, launch: 6, heavy: true, hitstop: 0.15, shake: 0.42, t0: 0.34, t1: 0.44, center: 0.5 }],
    cancel: 0.62, recover: 0.7, lunge: [0.16, 0.36, 0.6], trail: [0.26, 0.48, "#ffd47f"], sfx: [[0.28, "heavySwing"]], events: [[0.38, "a4Impact"]],
  },
  gsLauncher: { clip: "launcher", dur: 0.5, hits: [{ ...LAUNCH_HIT, dmg: 18, range: 2.4 }], cancel: 0.34, recover: 0.5, trail: [0.1, 0.34, "#ffe28a"], sfx: [[0.1, "heavySwing"]], events: [[0.15, "selfLaunch"]] },
  gsAir1: { clip: "gsAir1", dur: 0.46, air: true, hang: true, hits: [{ ...AIRSWIPE, range: 2.5, arc: 120, dmg: 15, airBump: 5.5, hitstop: 0.07, t0: 0.1, t1: 0.24 }], cancel: 0.26, recover: 0.4, trail: [0.06, 0.3, "#d6f0ff"], sfx: [[0.08, "heavySwing"]] },
  gsAir2: { clip: "gsAir2", dur: 0.52, air: true, hang: true, hits: [{ ...AIRSWIPE, range: 2.4, arc: 90, dmg: 18, kb: 1, spike: true, heavy: true, hitstop: 0.1, shake: 0.25, t0: 0.2, t1: 0.32 }], cancel: 0.36, recover: 0.48, trail: [0.14, 0.4, "#ffd47f"], sfx: [[0.16, "heavySwing"]] },

  // ---------------------------------------------------------------- machado: machadadas de cima pra baixo
  ax1: { clip: "ax1", dur: 0.58, hits: [{ range: 2.2, arc: 70, dmg: 19, kb: 4.5, hitstop: 0.1, shake: 0.2, t0: 0.18, t1: 0.28, center: 0.3 }], cancel: 0.3, recover: 0.44, lunge: [0.12, 0.22, 0.45], trail: [0.14, 0.34, "#e8f0ff"], sfx: [[0.14, "heavySwing"]], events: [[0.24, "axImpact"]] },
  ax2: { clip: "ax2", dur: 0.56, hits: [{ range: 2.2, arc: 95, dmg: 17, kb: 5, hitstop: 0.08, shake: 0.14, t0: 0.12, t1: 0.24 }], cancel: 0.28, recover: 0.42, lunge: [0.06, 0.16, 0.4], trail: [0.1, 0.3, "#e8f0ff"], sfx: [[0.1, "swing"]] },
  ax3: {
    clip: "ax3", dur: 0.9, hits: [{ range: 2.5, arc: 70, dmg: 34, kb: 8, launch: 7, heavy: true, hitstop: 0.15, shake: 0.45, t0: 0.36, t1: 0.46, center: 0.5 }],
    cancel: 0.64, recover: 0.7, trail: [0.26, 0.5, "#ffb35a"], sfx: [[0.3, "heavySwing"]], events: [[0.3, "quakeJump"], [0.4, "a4Impact"]],
  },
  axLauncher: { clip: "launcher", dur: 0.48, hits: [{ ...LAUNCH_HIT, dmg: 17 }], cancel: 0.32, recover: 0.48, trail: [0.1, 0.32, "#ffe28a"], sfx: [[0.1, "heavySwing"]], events: [[0.14, "selfLaunch"]] },
  axAir1: {
    clip: "axAir1", dur: 0.52, air: true, hang: true,
    hits: [{ ...AIRSWIPE, arc: 130, dmg: 12, airBump: 6, t0: 0.06, t1: 0.2 }, { ...AIRSWIPE, arc: 130, dmg: 14, airBump: 6.5, t0: 0.26, t1: 0.4, hitstop: 0.08, shake: 0.12 }],
    cancel: 0.4, recover: 0.48, trail: [0.0, 0.42, "#ffe28a"], sfx: [[0.04, "swing"], [0.24, "swing"]],
  },
  axAir2: { clip: "gsAir2", dur: 0.52, air: true, hang: true, hits: [{ ...AIRSWIPE, range: 2.2, arc: 90, dmg: 18, kb: 1, spike: true, heavy: true, hitstop: 0.1, shake: 0.25, t0: 0.2, t1: 0.32 }], cancel: 0.36, recover: 0.48, trail: [0.14, 0.4, "#ffb35a"], sfx: [[0.16, "heavySwing"]] },

  // ---------------------------------------------------------------- arco: projéteis, dá pra andar atirando
  bow1: shot("bowShot", 0.42, 0.14, "shot:arrow"),
  bow2: shot("bowShot", 0.42, 0.14, "shot:arrow"),
  bow3: shot("bowShot", 0.46, 0.14, "shot:tri", { cancel: 0.26, recover: 0.34 }),
  bowLaunch: shot("bowPower", 0.78, 0.53, "shot:arrowLaunch", { sfx: [[0.05, "charge"]] }),
  bowAir: shot("bowAir", 0.36, 0.13, "shot:arrow", { air: true, hang: true }),
  bowAirK: shot("bowAir", 0.42, 0.13, "shot:tri", { air: true, hang: true }),
  bowFan: shot("bowShot", 0.55, 0.15, "shot:fan"),
  bowPierce: shot("bowPower", 0.78, 0.53, "shot:arrowPierce", { sfx: [[0.05, "charge"]] }),
  bowRain: shot("bowSky", 0.8, 0.47, "shot:rain"),
  bowBomb: { ...shot("backflipShot", 0.62, 0.39, "shot:arrowBomb"), events: [[0.01, "hopBack"], [0.39, "shot:arrowBomb"]], cancel: 0.5, recover: 0.58 },

  // ---------------------------------------------------------------- cajado: magia à distância
  st1: shot("staffCast", 0.4, 0.15, "shot:bolt"),
  st2: shot("staffCast2", 0.4, 0.15, "shot:bolt"),
  st3: shot("staffBig", 0.72, 0.36, "shot:fireball", { cancel: 0.5, recover: 0.56 }),
  stLaunch: shot("staffSlam", 0.66, 0.28, "pillar", { cancel: 0.44, recover: 0.5 }),
  stAir: shot("staffAir", 0.36, 0.1, "shot:bolt", { air: true, hang: true }),
  stNova: shot("staffSlam", 0.7, 0.28, "nova", { cancel: 0.5, recover: 0.56 }),
  stChain: shot("staffCast", 0.5, 0.15, "chain"),
  stMeteor: shot("staffBig", 0.8, 0.36, "meteor", { cancel: 0.56, recover: 0.6 }),
  stOrb: shot("staffBig", 0.8, 0.36, "shot:orb", { cancel: 0.56, recover: 0.6 }),

  // ---------------------------------------------------------------- skills das classes
  warcry: { clip: "warcry", dur: 0.95, hits: [], cancel: 0.7, recover: 0.72, sfx: [[0.3, "heavySwing"]], events: [[0.36, "warcry"]], fade: 0.06 },
  fury: { clip: "warcry", dur: 0.95, hits: [], cancel: 0.7, recover: 0.72, sfx: [[0.3, "heavySwing"]], events: [[0.36, "fury"]], fade: 0.06 },
  divine: { clip: "divine", dur: 0.95, hits: [], cancel: 0.75, recover: 0.78, events: [[0.05, "charge"], [0.42, "divine"]] },
  consecrate: { clip: "consecrate", dur: 0.85, hits: [], cancel: 0.62, recover: 0.66, trail: [0.18, 0.34, "#ffe28a"], events: [[0.32, "consecrate"]] },
  judgment: { clip: "judgment", dur: 0.85, hits: [], cancel: 0.62, recover: 0.66, trail: [0.3, 0.46, "#fff0a0"], events: [[0.06, "charge"], [0.44, "judgment"]], ranged: 12 },
  aurora: { clip: "celestial", dur: 1.02, hits: [{ range: 2.4, arc: 75, dmg: 20, kb: 4, heavy: true, hitstop: 0.06, shake: 0.2, t0: 0.55, t1: 0.66 }], cancel: 0.86, recover: 0.86, trail: [0.5, 0.72, "#ffe28a"], events: [[0.04, "charge"], [0.59, "aurora"]] },
  axeThrow: { clip: "axeThrow", dur: 0.62, hits: [], cancel: 0.42, recover: 0.46, sfx: [[0.26, "heavySwing"]], events: [[0.3, "axeThrow"]], ranged: 12 },
};

interface Moveset {
  ground: MoveName[];
  launcher: MoveName;
  air: MoveName[];
  // K no ar: mergulho (golpe pesado) ou um golpe aéreo próprio
  airHeavy: MoveName | "plunge";
  idle: string;
  skills: { name: string; cd: number; move: MoveName | "whirl" | "dash" | "leap" }[];
}
// cada arma é uma classe, com 4 skills próprias
const WARRIOR_SKILLS: Moveset["skills"] = [
  { name: "Investida", cd: 3, move: "dash" },
  { name: "Redemoinho", cd: 4.5, move: "whirl" },
  { name: "Grito de Guerra", cd: 10, move: "warcry" },
  { name: "Lâmina Celestial", cd: 8, move: "celestial" },
];
const PALADIN_SKILLS: Moveset["skills"] = [
  { name: "Julgamento", cd: 4, move: "judgment" },
  { name: "Escudo Divino", cd: 12, move: "divine" },
  { name: "Consagração", cd: 7, move: "consecrate" },
  { name: "Aurora", cd: 8, move: "aurora" },
];
const BARBARIAN_SKILLS: Moveset["skills"] = [
  { name: "Fúria", cd: 12, move: "fury" },
  { name: "Machado Giratório", cd: 4, move: "axeThrow" },
  { name: "Salto Devastador", cd: 6, move: "leap" },
  { name: "Terremoto", cd: 7, move: "quake" },
];
export const MOVESETS: Record<WeaponId, Moveset> = {
  // Paladino: espada de uma mão + escudo
  sword: { ground: ["a1", "a2", "a3", "a4"], launcher: "launcher", air: ["air1", "air2", "air3"], airHeavy: "plunge", idle: "idle", skills: PALADIN_SKILLS },
  // Guerreiro: montante de duas mãos
  greatsword: { ground: ["gs1", "gs2", "gs3"], launcher: "gsLauncher", air: ["gsAir1", "gsAir2"], airHeavy: "plunge", idle: "gsIdle", skills: WARRIOR_SKILLS },
  axe: { ground: ["ax1", "ax2", "ax3"], launcher: "axLauncher", air: ["axAir1", "axAir2"], airHeavy: "plunge", idle: "axIdle", skills: BARBARIAN_SKILLS },
  bow: {
    ground: ["bow1", "bow2", "bow3"], launcher: "bowLaunch", air: ["bowAir", "bowAir", "bowAirK"], airHeavy: "bowAirK", idle: "bowIdle",
    skills: [
      { name: "Leque de Flechas", cd: 3, move: "bowFan" },
      { name: "Flecha Perfurante", cd: 4, move: "bowPierce" },
      { name: "Chuva de Flechas", cd: 6, move: "bowRain" },
      { name: "Flecha Explosiva", cd: 6, move: "bowBomb" },
    ],
  },
  staff: {
    ground: ["st1", "st2", "st3"], launcher: "stLaunch", air: ["stAir", "stAir", "stAir"], airHeavy: "plunge", idle: "stIdle",
    skills: [
      { name: "Nova Gélida", cd: 4.5, move: "stNova" },
      { name: "Corrente de Raios", cd: 3, move: "stChain" },
      { name: "Meteoro", cd: 7, move: "stMeteor" },
      { name: "Orbe Arcano", cd: 8, move: "stOrb" },
    ],
  },
};
export const WEAPON_LIST: { id: WeaponId; name: string }[] = [
  { id: "greatsword", name: "Guerreiro" },
  { id: "sword", name: "Paladino" },
  { id: "axe", name: "Bárbaro" },
  { id: "bow", name: "Caçadora" },
  { id: "staff", name: "Mago" },
];

type State = "ground" | "air" | "attack" | "roll" | "whirl" | "dash" | "plunge" | "emote" | "hurt" | "leap" | "dead";

// gestos de MMO em que a mão esquerda fica livre (sem segurar o cabo da arma)
const FREE_LEFT = new Set(["drink", "pickup", "sitDown", "sit", "standUp", "wave", "bow", "dance", "respawn", "die"]);
export type Gesture = "drink" | "pickup" | "wave" | "bow" | "dance" | "victory" | "taunt";

const LOADOUT_KEY = "arena-guerreiro:equip:v2";
function loadLoadouts(): Record<WeaponId, Equipment> {
  const out = JSON.parse(JSON.stringify(CLASS_LOADOUT)) as Record<WeaponId, Equipment>;
  try {
    const saved = JSON.parse(localStorage.getItem(LOADOUT_KEY) ?? "null") as Record<string, Equipment> | null;
    if (saved)
      for (const k of Object.keys(out) as WeaponId[]) {
        const eq = saved[k];
        if (!eq) continue;
        // só aceita itens que existem e combinam com o slot
        const clean: Equipment = {};
        for (const [slot, id] of Object.entries(eq))
          if (id && ITEMS[id]?.slot === slot && (slot !== "weapon" || ITEMS[id].weapon!.type === k) && (slot !== "offhand" || k === "sword")) clean[slot as Slot] = id;
        if (!clean.weapon) clean.weapon = out[k].weapon;
        out[k] = clean;
      }
  } catch {
    /* sem storage: usa o padrão */
  }
  return out;
}
function saveLoadouts(l: Record<WeaponId, Equipment>) {
  try {
    localStorage.setItem(LOADOUT_KEY, JSON.stringify(l));
  } catch {
    /* ignora */
  }
}

// cor de cada classe (rastro, auras, luzes)
export const CLASS_COLOR: Record<WeaponId, string> = { greatsword: "#9fe0ff", sword: "#ffe28a", axe: "#ff7a4a", bow: "#b8ff9a", staff: "#c79aff" };

const Y_AXIS = new THREE.Vector3(0, 1, 0);
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Player {
  // equipamento de cada classe (salvo no navegador); o corpo é remontado a cada troca
  loadouts: Record<WeaponId, Equipment> = loadLoadouts();
  rig = new Rig({ parts: EMPTY_PARTS, weapon: "greatsword", face: true });
  art = new Articulation(this.rig.bones, { springs: HERO_SPRINGS, fingers: true, pads: true });
  weapon: WeaponId = "greatsword";
  anim = new Animator(this.rig.bones);
  pos = new THREE.Vector3(0, 0, 3.2);
  vel = new THREE.Vector3();
  facing = Math.PI;
  state: State = "ground";
  cooldowns = [0, 0, 0, 0];
  lastMoveLabel = "";

  private move: MoveDef | null = null;
  private moveName: MoveName | null = null;
  private moveT = 0;
  private hitDone = new Set<string>();
  private comboStep = 0;
  private comboTimer = 0;
  private airStep = 0;
  private airAttacks = 0;
  private canDouble = true;
  private flipping = 0;
  private stateT = 0;
  private spin = 0;
  private ghostT = 0;
  private rollDir = new THREE.Vector3();
  private rollDur = 0.5;
  private whirlTick = 0;
  private dashHit = new Set<number>();
  private charging = false;
  // camada de locomoção (pernas) misturada por cima dos golpes quando anda atacando
  private loco = new Animator(this.rig.bones, true);
  private moveW = 0;
  // arma na mão (em combate) ou guardada; `over` toca o gesto de guardar por cima da passada
  drawn = false;
  private armedT = 0;
  private stowT = -1;
  private over = new Animator(this.rig.bones, true);
  private aimW = 0;
  private lead = 0;
  private loneW = 0;
  private jiggles: JiggleChain[] = [];
  private cape!: CapeWind;
  private capeFollow = 0;
  private turnV = 0;
  private hipsInv = new THREE.Matrix4();
  private kneeL = new THREE.Vector3();
  private kneeR = new THREE.Vector3();
  private bank = 0;
  private pitch = 0;
  private headYaw = 0;
  private prevFacing = Math.PI;
  private prevSpeed = 0;
  private idleT = 0;
  private qa = new THREE.Quaternion();
  private ikW = 0;
  private invuln = 0;
  private hurtFlash = 0;
  private qb = new THREE.Quaternion();
  private stepT = 0;
  // buffs e efeitos das skills
  private warcryT = 0;
  private furyT = 0;
  private divineT = 0;
  private auraT = 0;
  private zones: { pos: THREE.Vector3; t: number; tick: number }[] = [];
  private leapFrom = new THREE.Vector3();
  private leapTo = new THREE.Vector3();
  private axeProj: Proj | null = null;
  private swordMat: THREE.MeshToonMaterial;
  private tmpA = new THREE.Vector3();
  private tmpB = new THREE.Vector3();
  private tmpC = new THREE.Vector3();

  private bottle: THREE.Group;
  private bottleMat: THREE.MeshToonMaterial;

  constructor(scene: THREE.Scene) {
    scene.add(this.rig.group);
    // frasco de poção que aparece na mão esquerda ao beber
    this.bottleMat = toon("#e0303a");
    const glass = toon("#dfe8f0");
    const cork = toon("#8a6440");
    this.bottle = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), this.bottleMat);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.05, 6), glass);
    neck.position.y = 0.055;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.02, 6), cork);
    top.position.y = 0.088;
    this.bottle.add(body, neck, top);
    this.bottle.rotation.x = Math.PI / 2;
    this.bottle.position.set(0, -0.07, 0.04);
    this.bottle.visible = false;
    this.rig.bones.handL.add(this.bottle);
    // o corpo é montado no setOutfit, com o equipamento do personagem
    this.swordMat = this.rig.weaponMaterial as THREE.MeshToonMaterial;
    this.anim.play(CLIPS.idle, 0);
    this.buildJiggles();
  }

  private buildJiggles() {
    const B = this.rig.bones;
    const local = new THREE.Vector3();
    const toLocal = (p: THREE.Vector3) => local.copy(p).applyMatrix4(this.hipsInv);
    const fromLocal = (p: THREE.Vector3) => p.copy(local).applyMatrix4(B.hips.matrixWorld);
    const down = new THREE.Vector3(0, -1, 0);
    this.cape = new CapeWind([
      [B.cape1, B.cape2, B.cape3, B.cape4, B.cape5],
      [B.scarf1, B.scarf2, B.scarf3, B.scarf4, B.scarf5],
    ]);
    // cabelo: rabo de cavalo e mechas laterais
    this.jiggles.push(
      new JiggleChain([B.hairB1, B.hairB2, B.hairB3], [HAIR_SEG, HAIR_SEG, HAIR_SEG], {
        restDir: new THREE.Vector3(0, -0.6, -0.8),
        stiffness: 0.16,
        damping: 0.88,
        gravity: 5,
      }),
    );
    for (const side of ["L", "R"]) {
      this.jiggles.push(
        new JiggleChain([B["hairS" + side + "1"], B["hairS" + side + "2"]], [LOCK_SEG, LOCK_SEG], {
          restDir: down,
          stiffness: 0.22,
          damping: 0.85,
          gravity: 6,
        }),
      );
    }
    // tabardo: as coxas empurram a aba da frente e a de trás
    this.jiggles.push(
      new JiggleChain([B.tabardF1, B.tabardF2], [TABARD_SEG, TABARD_SEG], {
        restDir: down,
        stiffness: 0.09,
        damping: 0.955,
        gravity: 14,
        constrain: (p) => {
          toLocal(p);
          const lim = Math.max(0.13, Math.max(this.kneeL.z, this.kneeR.z) * (local.y < -0.15 ? 1 : 0.5) + 0.08);
          if (local.z < lim) {
            local.z = lim;
            fromLocal(p);
          }
        },
      }),
    );
    this.jiggles.push(
      new JiggleChain([B.tabardB1, B.tabardB2], [TABARD_SEG, TABARD_SEG], {
        restDir: down,
        stiffness: 0.09,
        damping: 0.955,
        gravity: 14,
        constrain: (p) => {
          toLocal(p);
          const lim = Math.min(-0.13, Math.min(this.kneeL.z, this.kneeR.z) * (local.y < -0.15 ? 1 : 0.5) - 0.08);
          if (local.z > lim) {
            local.z = lim;
            fromLocal(p);
          }
        },
      }),
    );
  }

  get set() {
    return MOVESETS[this.weapon];
  }

  get skillDefs() {
    return this.set.skills;
  }

  // corrida: braços soltos com a arma guardada; em combate, cada arma tem o seu jeito de levar
  get runClip() {
    if (!this.drawn && canStow(this.weapon)) return GAIT.jog;
    return { sword: GAIT.jogSh, greatsword: GAIT.jogGs, axe: GAIT.jogGs, bow: CLIPS.runBow, staff: CLIPS.runSt }[this.weapon];
  }
  get idleClip() {
    return !this.drawn && canStow(this.weapon) ? GAIT.rest : CLIPS[this.set.idle];
  }

  // saca a arma na hora (qualquer golpe, skill ou pancada recebida) e renova o tempo de combate
  private draw() {
    this.armedT = ARMED_TIME;
    this.stowT = -1;
    if (this.drawn) return;
    this.drawn = true;
    this.rig.stow(false);
  }
  // sem luta por perto há alguns segundos: guarda a arma, parado ou correndo
  private updateStow(dt: number, ctx: GameCtx) {
    if (!["ground", "air", "emote", "roll", "dead"].includes(this.state)) this.draw();
    else if (this.drawn && ctx.enemies.some((e) => e.alive && e.hostile && Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) < 14)) this.armedT = ARMED_TIME;
    else if (this.state === "ground" && !this.drawn && ctx.enemies.some((e) => e.alive && e.hostile && Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z) < 6)) this.draw();
    if (this.drawn && canStow(this.weapon)) {
      this.armedT -= dt;
      if (this.armedT <= 0 && this.stowT < 0 && this.state === "ground") {
        this.stowT = 0;
        this.over.play(this.weapon === "sword" ? GAIT.stowHip : GAIT.stowBack, 0);
      }
    }
    if (this.stowT < 0) return;
    const was = this.stowT;
    this.stowT += dt;
    if (was < 0.33 && this.stowT >= 0.33) {
      this.drawn = false;
      this.rig.stow(true);
      sfx.swing(0.5);
    }
    this.over.update(dt);
    // só braços, peito e cabeça; as pernas continuam andando
    const w = THREE.MathUtils.smoothstep(this.stowT, 0, 0.14) * (1 - THREE.MathUtils.smoothstep(this.stowT, 0.42, 0.62));
    for (const b of ["chest", "head", "clavicleR", "upperArmR", "foreArmR", "handR", "clavicleL", "upperArmL", "foreArmL"] as const) this.rig.bones[b].quaternion.slerp(this.over.out[BONE_IDX[b]], w);
    if (this.stowT > 0.62) this.stowT = -1;
  }

  // corrida de combate com arma de duas mãos: a lâmina descansa no ombro direito, apontando pra
  // trás e pra cima — nunca cruza a cabeça
  private aimBlade(dt: number) {
    const on = this.drawn && this.stowT < 0 && this.state === "ground" && this.anim.clip === GAIT.jogGs;
    this.aimW += ((on ? 1 : 0) - this.aimW) * (1 - Math.exp(-13 * dt));
    if (this.aimW < 0.02) return;
    const B = this.rig.bones;
    B.chest2.updateWorldMatrix(true, false);
    B.foreArmR2.updateWorldMatrix(true, false);
    const cq = this.rig.group.getWorldQuaternion(new THREE.Quaternion());
    const z = new THREE.Vector3(-0.1, 0.46, -0.88).normalize().applyQuaternion(cq);
    const x = new THREE.Vector3(1, 0, 0.1).applyQuaternion(cq);
    x.addScaledVector(z, -x.dot(z)).normalize();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(z, x), z));
    q.premultiply(B.foreArmR2.getWorldQuaternion(new THREE.Quaternion()).invert());
    B.handR.quaternion.slerp(q, this.aimW);
  }

  // multiplicador de dano dos buffs (Grito de Guerra, Fúria)
  // buffs ativos (pra barra de buffs do HUD)
  get buffs(): { id: string; name: string; left: number; max: number }[] {
    const b: { id: string; name: string; left: number; max: number }[] = [];
    if (this.warcryT > 0) b.push({ id: "warcry", name: "Grito de Guerra (+30% de dano)", left: this.warcryT, max: 8 });
    if (this.furyT > 0) b.push({ id: "fury", name: "Fúria (+25% de dano)", left: this.furyT, max: 8 });
    if (this.divineT > 0) b.push({ id: "divine", name: "Escudo Divino (invulnerável)", left: this.divineT, max: 4 });
    return b;
  }

  get dmgMul() {
    return (this.warcryT > 0 ? 1.3 : 1) * (this.furyT > 0 ? 1.25 : 1);
  }

  get equipment(): Equipment {
    return this.loadouts[this.weapon];
  }

  // remonta o personagem com o equipamento atual da classe
  private applyLook() {
    const id = this.weapon;
    const eq = this.loadouts[id];
    this.rig.setGeometry(characterGeometry(CLASS_APPEARANCE[id], eq));
    const w = eq.weapon ? ITEMS[eq.weapon]?.weapon : undefined;
    this.rig.setWeapon(id, w && w.type === id ? w.variant : 0);
    // escudo só na mão do Paladino (espada de uma mão)
    const sh = id === "sword" && eq.offhand ? ITEMS[eq.offhand]?.shield : undefined;
    this.rig.setShield(sh ?? null);
    this.rig.stow(!this.drawn && canStow(id), eq.back ? 0.075 : 0);
    this.rig.face?.setLook(faceLook(CLASS_APPEARANCE[id], eq));
  }

  // equipa (ou tira, com null) um item no slot; arma só do tipo da classe atual
  equip(slot: Slot, itemId: string | null) {
    const eq = { ...this.loadouts[this.weapon] };
    if (itemId) {
      const it = ITEMS[itemId];
      if (!it || it.slot !== slot) return;
      if (slot === "weapon" && it.weapon!.type !== this.weapon) return;
      if (slot === "offhand" && this.weapon !== "sword") return;
      eq[slot] = itemId;
    } else {
      if (slot === "weapon") return;
      delete eq[slot];
    }
    this.loadouts[this.weapon] = eq;
    saveLoadouts(this.loadouts);
    this.applyLook();
  }

  // Valdera: aparência e equipamento vêm do personagem (src/sim), não dos loadouts da arena
  setOutfit(id: WeaponId, app: Appearance, eq: Equipment, variant: number, shield: number | null) {
    const changed = id !== this.weapon;
    this.weapon = id;
    this.rig.setGeometry(characterGeometry(app, eq));
    this.rig.setWeapon(id, variant);
    this.rig.setShield(id === "sword" ? shield : null);
    this.rig.stow(!this.drawn && canStow(id), eq.back ? 0.075 : 0);
    this.rig.face?.setLook(faceLook(app, eq));
    if (changed) {
      this.comboStep = 0;
      this.airStep = 0;
      this.anim.play(this.idleClip, 0.1);
    }
  }

  setWeapon(id: WeaponId, ctx?: GameCtx) {
    if (id === this.weapon) return;
    this.weapon = id;
    // cada arma é uma classe: troca aparência, equipamento e rosto
    this.applyLook();
    this.comboStep = 0;
    this.airStep = 0;
    this.lastMoveLabel = WEAPON_LIST.find((w) => w.id === id)!.name;
    if (this.state === "ground" || this.state === "emote") {
      this.state = "ground";
      this.anim.play(id === "bow" ? CLIPS[this.set.idle] : CLIPS.swap, 0.1);
    }
    if (ctx) {
      const h = this.rig.bones[WEAPON_INFO[id].hand].getWorldPosition(new THREE.Vector3());
      for (let i = 0; i < 18; i++)
        ctx.vfx.spark({
          pos: h,
          vel: new THREE.Vector3((Math.random() - 0.5) * 4, Math.random() * 3, (Math.random() - 0.5) * 4),
          color: "#ffffff",
          color2: "#ffd47f",
          life: 0.35,
          size: 2,
          drag: 3,
        });
      sfx.respawn();
    }
  }

  // golpe de inimigo: cambaleia, é empurrado e fica invulnerável por um instante
  takeHit(dir: THREE.Vector3, ctx: GameCtx): boolean {
    if (this.invuln > 0 || this.divineT > 0 || this.state === "roll" || this.state === "dash" || this.state === "whirl" || this.state === "plunge" || this.state === "leap") {
      if (this.divineT > 0) ctx.vfx.impact(this.pos.clone().setY(1.0), false, "#ffe28a");
      return false;
    }
    this.state = "hurt";
    this.stateT = 0;
    this.move = null;
    this.spin = 0;
    this.charging = false;
    ctx.vfx.trail.active = false;
    this.vel.set(dir.x * 6, Math.max(0, this.vel.y), dir.z * 6);
    this.invuln = 0.9;
    this.hurtFlash = 0.25;
    this.anim.play(CLIPS.hurt, 0.03);
    this.rig.face?.flash("hurt", 0.6);
    ctx.shake(0.28);
    ctx.flash(0.12, "#ff4a4a");
    ctx.vfx.impact(this.pos.clone().setY(this.pos.y + 0.9), false, "#ff8a7a");
    sfx.hit(true);
    return true;
  }

  get forward() {
    return this.tmpC.set(Math.sin(this.facing), 0, Math.cos(this.facing));
  }

  // ------------------------------------------------------------------ atualização
  update(dt: number, ctx: GameCtx) {
    if (dt <= 0) return;
    for (let i = 0; i < 4; i++) this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
    this.comboTimer -= dt;
    if (this.comboTimer <= 0) this.comboStep = 0;
    this.stateT += dt;
    if (this.flipping > 0) this.flipping -= dt;
    this.invuln = Math.max(0, this.invuln - dt);
    this.hurtFlash = Math.max(0, this.hurtFlash - dt);
    this.warcryT = Math.max(0, this.warcryT - dt);
    this.furyT = Math.max(0, this.furyT - dt);
    this.divineT = Math.max(0, this.divineT - dt);
    this.updateBuffs(dt, ctx);
    // machado voltou pra mão
    if (this.axeProj && Projectiles.dead(this.axeProj)) {
      this.axeProj = null;
      if (this.rig.weapon) this.rig.weapon.visible = true;
      sfx.swing(0.8);
    }

    // troca de arma (no chão, no ar ou parado — não no meio de um golpe)
    if (this.state === "ground" || this.state === "air" || this.state === "emote") {
      const inp = ctx.input;
      const idx = WEAPON_LIST.findIndex((w) => w.id === this.weapon);
      let next = -1;
      (["w1", "w2", "w3", "w4", "w5"] as const).forEach((a, i) => {
        if (inp.take(a)) next = i;
      });
      if (inp.take("wnext")) next = (idx + 1) % WEAPON_LIST.length;
      if (inp.take("wprev")) next = (idx + WEAPON_LIST.length - 1) % WEAPON_LIST.length;
      if (next >= 0) this.setWeapon(WEAPON_LIST[next].id, ctx);
    }

    const ax = ctx.input.axis();
    const dir = this.tmpA.copy(ctx.camRight).multiplyScalar(ax.x).addScaledVector(ctx.camFwd, ax.y);
    const hasDir = dir.lengthSq() > 0.04;

    switch (this.state) {
      case "ground":
        this.updateGround(dt, ctx, dir, hasDir);
        break;
      case "air":
        this.updateAir(dt, ctx, dir, hasDir);
        break;
      case "attack":
        // Fúria: golpes 30% mais rápidos
        this.updateAttack(this.furyT > 0 ? dt * 1.3 : dt, ctx, dir, hasDir);
        break;
      case "leap":
        this.updateLeap(dt, ctx);
        break;
      case "roll":
        this.updateRoll(dt, ctx);
        break;
      case "whirl":
        this.updateWhirl(dt, ctx, dir, hasDir);
        break;
      case "dash":
        this.updateDash(dt, ctx);
        break;
      case "plunge":
        this.updatePlunge(dt, ctx);
        break;
      case "emote":
        this.updateEmote(dt, ctx, hasDir);
        break;
      case "dead":
        break;
      case "hurt":
        this.vel.multiplyScalar(Math.exp(-7 * dt));
        this.pos.x += this.vel.x * dt;
        this.pos.z += this.vel.z * dt;
        if (this.pos.y > 0 || this.vel.y > 0) {
          this.vel.y -= G * dt;
          this.pos.y = Math.max(0, this.pos.y + this.vel.y * dt);
        }
        if (this.stateT > 0.42) {
          this.state = this.pos.y > 0.01 ? "air" : "ground";
          this.anim.play(CLIPS[this.set.idle], 0.15);
        }
        break;
    }

    this.pos.x = THREE.MathUtils.clamp(this.pos.x, -ARENA_HALF, ARENA_HALF);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, -ARENA_HALF, ARENA_HALF);

    this.anim.update(this.state === "attack" && this.furyT > 0 ? dt * 1.3 : dt);
    this.bottle.visible = this.state === "emote" && this.anim.clip === CLIPS.drink && this.anim.time > 0.12 && this.anim.time < 0.9;
    this.layerLegs(dt, dir, hasDir);
    this.updateStow(dt, ctx);
    // gesto com a esquerda e arma guardada: o braço direito fica solto ao lado
    const lone = !this.drawn && this.state === "emote" && [CLIPS.drink, CLIPS.wave, CLIPS.bow].includes(this.anim.clip!);
    this.loneW += ((lone ? 1 : 0) - this.loneW) * (1 - Math.exp(-12 * dt));
    if (this.loneW > 0.02) for (const b of ["clavicleR", "upperArmR", "foreArmR", "handR"] as const) this.rig.bones[b].quaternion.slerp(GAIT.rest.keys[0].q[BONE_IDX[b]], this.loneW);
    this.proceduralPolish(dt, ctx);
    this.handPoses();
    this.art.preUpdate(dt);
    this.rig.group.position.copy(this.pos);
    this.rig.group.rotation.y = this.facing + this.spin;
    this.rig.group.updateMatrixWorld(true);
    // follow-through: braço, cotovelo, punho e cabeça seguem com atraso amortecido
    this.art.postUpdate(dt);
    this.rig.face?.update(dt, this.mood());
    this.aimBlade(dt);
    // armas de duas mãos: a mão esquerda segura o cabo por IK
    this.leftHandIK(dt);
    // física secundária (capa, penacho, tabardo) depois da pose final do quadro
    const B = this.rig.bones;
    this.hipsInv.copy(B.hips.matrixWorld).invert();
    this.kneeL.copy(B.shinL.getWorldPosition(this.kneeL)).applyMatrix4(this.hipsInv);
    this.kneeR.copy(B.shinR.getWorldPosition(this.kneeR)).applyMatrix4(this.hipsInv);
    for (const j of this.jiggles) j.update(dt);
    const f = this.forward;
    const rolling = this.state === "dead" || (this.state === "roll" && this.weapon !== "sword") || this.sitting;
    this.capeFollow += ((rolling ? 1 : 0) - this.capeFollow) * (1 - Math.exp(-16 * dt));
    const rush = this.state === "roll" ? this.rollDir.dot(f) * 8 : this.vel.x * f.x + this.vel.z * f.z;
    this.cape.update(dt, this.facing + this.spin, rush, this.vel.y, this.turnV, this.capeFollow);

    // brilho da arma nas skills (cajado: o cristal pulsa sempre)
    let glow = this.charging ? 0.6 + 0.4 * Math.sin(ctx.now * 30) : this.state === "whirl" ? 0.5 : 0;
    if (this.weapon === "staff") glow = Math.max(glow, 0.25 + 0.1 * Math.sin(ctx.now * 4));
    this.swordMat.emissive.setRGB(glow * 0.45, glow * 0.85, glow);
    this.rig.material instanceof THREE.MeshToonMaterial && this.rig.material.emissive.setRGB(this.hurtFlash > 0 ? 0.8 : 0, 0, 0);
    if (this.charging) this.chargeFx(ctx);

    // rastro da arma
    const info = WEAPON_INFO[this.weapon];
    const wp = this.rig.weapon!;
    if (info.trail && wp.visible && this.drawn) {
      wp.localToWorld(this.tmpA.set(...info.trail[0]));
      wp.localToWorld(this.tmpB.set(...info.trail[1]));
      ctx.vfx.trail.push(this.tmpA, this.tmpB, ctx.now);
    }
  }

  // IK analítico de 2 ossos: ombro→cotovelo→mão até o ponto de empunhadura da arma
  private leftHandIK(dt: number) {
    const info = WEAPON_INFO[this.weapon];
    const twoHandState =
      (this.state === "ground" && (Math.hypot(this.vel.x, this.vel.z) < 1.2 || this.weapon === "greatsword" || this.weapon === "axe")) ||
      this.state === "attack" ||
      this.state === "whirl" ||
      this.state === "dash" ||
      this.state === "emote";
    // montante: as duas mãos SEMPRE no cabo (menos rolando, apanhando ou no grito de guerra)
    const gsHold = this.weapon === "greatsword" && this.state !== "roll" && this.state !== "hurt" && this.moveName !== "warcry";
    const want = info.grip && this.drawn && this.stowT < 0 && !this.freeLeft && (gsHold || (twoHandState && !(this.move?.air && this.weapon !== "staff"))) ? 1 : 0;
    this.ikW += (want - this.ikW) * (1 - Math.exp(-14 * dt));
    if (!info.grip || this.ikW < 0.02) return;
    const B = this.rig.bones;
    const up = B.upperArmL;
    const fore = B.foreArmL;
    const target = this.rig.weapon!.localToWorld(new THREE.Vector3(...info.grip));
    const S = up.getWorldPosition(new THREE.Vector3());
    const a = ARM_UPPER;
    const b = ARM_LOWER;
    const toT = target.clone().sub(S);
    const d = THREE.MathUtils.clamp(toT.length(), 0.08, a + b - 0.005);
    const n = toT.normalize();
    const cosA = THREE.MathUtils.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
    const sinA = Math.sqrt(1 - cosA * cosA);
    // cotovelo aponta pra baixo e pra fora (esquerda do personagem)
    const pole = new THREE.Vector3(0.7, -1, -0.3).applyQuaternion(this.rig.group.quaternion).normalize();
    const perp = pole.sub(n.clone().multiplyScalar(pole.dot(n))).normalize();
    const elbow = S.clone().addScaledVector(n, a * cosA).addScaledVector(perp, a * sinA);
    const down = new THREE.Vector3(0, -1, 0);
    const pq = up.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
    const q1 = new THREE.Quaternion().setFromUnitVectors(down, elbow.clone().sub(S).normalize().applyQuaternion(pq));
    up.quaternion.slerp(q1, this.ikW);
    up.updateMatrixWorld(true);
    const E = fore.getWorldPosition(new THREE.Vector3());
    const pq2 = fore.parent!.getWorldQuaternion(new THREE.Quaternion()).invert();
    const q2 = new THREE.Quaternion().setFromUnitVectors(down, target.clone().sub(E).normalize().applyQuaternion(pq2));
    fore.quaternion.slerp(q2, this.ikW);
    fore.updateMatrixWorld(true);
  }

  // K no ar: mergulho (armas de corpo a corpo / cajado) ou golpe aéreo próprio (arco)
  private airHeavy(ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const h = this.set.airHeavy;
    if (h === "plunge") return this.startPlunge(ctx, dir, hasDir);
    return this.startMove(h, ctx, dir, hasDir);
  }

  // alvo pra tiros: o inimigo mais próximo à frente (cone de ~70°), senão o mais próximo
  private rangedTarget(ctx: GameCtx, range = 14): Enemy | null {
    const f = this.forward;
    let best: Enemy | null = null;
    let bestScore = 1e9;
    for (const e of ctx.enemies) {
      if (!e.alive) continue;
      const dx = e.pos.x - this.pos.x;
      const dz = e.pos.z - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > range) continue;
      const cos = (dx * f.x + dz * f.z) / Math.max(d, 1e-4);
      const score = d * (cos > 0.6 ? 1 : 3);
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  private shotOrigin(): THREE.Vector3 {
    const info = WEAPON_INFO[this.weapon];
    const o = this.rig.weapon!.localToWorld(new THREE.Vector3(...info.tip));
    if (this.weapon === "bow") o.addScaledVector(this.forward, 0.15);
    return o;
  }

  private fireAt(ctx: GameCtx, kind: ShotKind, target: Enemy | null, spreadDeg = 0) {
    const o = this.shotOrigin();
    const dir = target ? target.chest(new THREE.Vector3()).sub(o) : this.forward.clone().setY(this.pos.y > 0.3 ? -0.25 : 0);
    if (spreadDeg) dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), (spreadDeg * Math.PI) / 180);
    ctx.projectiles.fire(kind, o, dir.normalize(), target);
  }

  private rangedEvent(id: string, ctx: GameCtx): boolean {
    const target = this.rangedTarget(ctx);
    const f = this.forward;
    if (id.startsWith("shot:")) {
      const kind = id.slice(5);
      if (kind === "tri") {
        for (const a of [-12, 0, 12]) this.fireAt(ctx, "arrow", target, a);
      } else if (kind === "fan") {
        for (let i = -3; i <= 3; i++) this.fireAt(ctx, "arrow", target, i * 10);
      } else if (kind === "rain") {
        const c = target ? target.pos.clone() : this.pos.clone().addScaledVector(f, 5);
        this.fireAt(ctx, "arrow", null);
        ctx.projectiles.fire("arrow", this.shotOrigin(), new THREE.Vector3(f.x * 0.3, 1, f.z * 0.3).normalize());
        for (let i = 0; i < 18; i++) {
          const a = Math.random() * Math.PI * 2;
          const r = Math.sqrt(Math.random()) * 2.4;
          const from = new THREE.Vector3(c.x + Math.cos(a) * r - f.x * 1.5, 5 + Math.random() * 5, c.z + Math.sin(a) * r - f.z * 1.5);
          ctx.projectiles.fire("rainArrow", from, new THREE.Vector3(f.x * 0.25, -1, f.z * 0.25));
        }
      } else {
        this.fireAt(ctx, kind as ShotKind, target);
      }
      if (this.weapon === "bow") sfx.swing(1.6);
      else sfx.release();
      return true;
    }
    if (id === "hopBack") {
      this.vel.set(-f.x * 6.5, 7.5, -f.z * 6.5);
      this.pos.y = Math.max(this.pos.y, 0.01);
      sfx.jump();
      return true;
    }
    if (id === "pillar") {
      const c = target && Math.hypot(target.pos.x - this.pos.x, target.pos.z - this.pos.z) < 9 ? target.pos.clone().setY(0) : this.pos.clone().addScaledVector(f, 3).setY(0);
      ctx.vfx.ring(c, 1.8, 0.35, "#ff8a3a");
      ctx.vfx.crack(c, 1.8);
      for (let i = 0; i < 40; i++)
        ctx.vfx.spark({
          pos: c.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.05, (Math.random() - 0.5) * 0.8)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 2, 6 + Math.random() * 9, (Math.random() - 0.5) * 2),
          color: "#fff0b8",
          color2: "#ff5a1a",
          life: 0.6,
          size: 3,
          drag: 1.5,
        });
      for (const e of ctx.enemies) {
        if (!e.alive || Math.hypot(e.pos.x - c.x, e.pos.z - c.z) > 1.5 + e.radius || e.pos.y > 2.5) continue;
        ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 16, kb: 0.5, launch: 13, heavy: true, hitstop: 0.09, shake: 0.18 }, f.clone());
      }
      ctx.shake(0.25);
      sfx.slam();
      return true;
    }
    if (id === "nova") {
      ctx.vfx.ring(this.pos, 3.6, 0.45, "#8fe6ff", 0.3);
      ctx.vfx.ring(this.pos, 2.2, 0.3, "#ffffff", 0.2);
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * Math.PI * 2;
        ctx.vfx.spark({
          pos: this.pos.clone().add(new THREE.Vector3(Math.cos(a) * 0.4, 0.2 + Math.random() * 0.6, Math.sin(a) * 0.4)),
          vel: new THREE.Vector3(Math.cos(a) * (7 + Math.random() * 4), 1 + Math.random() * 3, Math.sin(a) * (7 + Math.random() * 4)),
          color: "#ffffff",
          color2: "#5fc8ff",
          life: 0.5,
          size: 3,
          drag: 3,
        });
      }
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = new THREE.Vector3(e.pos.x - this.pos.x, 0, e.pos.z - this.pos.z);
        if (d.length() > 3.5 + e.radius || e.pos.y > 2.5) continue;
        if (d.lengthSq() < 1e-4) d.copy(f);
        ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 18, kb: 6, launch: 9, heavy: true, hitstop: 0.1, shake: 0.2 }, d.normalize());
      }
      ctx.flash(0.15, "#bff0ff");
      ctx.shake(0.3);
      sfx.release();
      return true;
    }
    if (id === "chain") {
      const pts = [this.shotOrigin()];
      const hit = new Set<number>();
      let cur: Enemy | null = target;
      let from = this.pos.clone();
      for (let k = 0; k < 4 && cur; k++) {
        if (Math.hypot(cur.pos.x - from.x, cur.pos.z - from.z) > (k === 0 ? 11 : 6)) break;
        hit.add(cur.id);
        const c = cur.chest(new THREE.Vector3());
        pts.push(c);
        const dir = new THREE.Vector3(cur.pos.x - from.x, 0, cur.pos.z - from.z);
        if (dir.lengthSq() < 1e-4) dir.copy(f);
        ctx.applyHit(cur, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 16, kb: 2, airBump: 5, hitstop: 0.05, shake: 0.1 }, dir.normalize());
        from = cur.pos.clone();
        let next: Enemy | null = null;
        let nd = 1e9;
        for (const e of ctx.enemies) {
          if (!e.alive || hit.has(e.id)) continue;
          const d = e.pos.distanceTo(from);
          if (d < nd) {
            nd = d;
            next = e;
          }
        }
        cur = next;
      }
      if (pts.length < 2) pts.push(this.pos.clone().addScaledVector(f, 5).setY(1));
      ctx.projectiles.lightning(pts);
      ctx.flash(0.12, "#bfe8ff");
      sfx.release();
      return true;
    }
    if (id === "meteor") {
      const c = target ? target.pos.clone().setY(0) : this.pos.clone().addScaledVector(f, 5).setY(0);
      const from = c.clone().add(new THREE.Vector3(-f.x * 3, 10, -f.z * 3));
      ctx.projectiles.fire("meteor", from, c.clone().sub(from), null);
      sfx.charge();
      return true;
    }
    return false;
  }

  private updateGround(dt: number, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const inp = ctx.input;
    if (inp.take("jump")) return this.jump(ctx);
    if (inp.take("dodge")) return this.startRoll(ctx, hasDir ? dir : this.forward);
    if (inp.take("attack")) return this.startMove(this.set.ground[this.comboStep % this.set.ground.length], ctx, dir, hasDir);
    if (inp.take("heavy")) return this.startMove(this.set.launcher, ctx, dir, hasDir);
    if (this.trySkills(ctx, dir, hasDir)) return;
    if (inp.take("taunt")) return this.startEmote(CLIPS.taunt, "Saudação");
    if (inp.take("sit")) {
      this.sit();
      return;
    }
    if (inp.take("victory")) {
      this.rig.face?.flash("happy", 2.0);
      return this.startEmote(CLIPS.victory, "Pose de Vitória");
    }

    const target = this.tmpB.copy(dir).multiplyScalar(RUN_SPEED);
    // arranca rápido, mas com peso: acelera em ~0,2 s e freia um pouco mais firme
    const k = 1 - Math.exp(-(hasDir ? 11 : 15) * dt);
    this.vel.x += (target.x - this.vel.x) * k;
    this.vel.z += (target.z - this.vel.z) * k;
    this.vel.y = 0;
    this.pos.x += this.vel.x * dt;
    this.pos.z += this.vel.z * dt;
    this.pos.y = 0;
    const speed = Math.hypot(this.vel.x, this.vel.z);
    if (hasDir) this.facing = turnToward(this.facing, Math.atan2(dir.x, dir.z), 12 * dt);
    if (speed > 0.8) {
      this.anim.play(this.runClip, 0.16, Math.max(0.65, speed / RUN_SPEED), false);
      this.stepT -= dt;
      if (this.stepT <= 0) {
        this.stepT = 0.14;
        ctx.vfx.puff({
          pos: this.tmpB.copy(this.pos).addScaledVector(this.forward, -0.2).setY(0.05),
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.6, (Math.random() - 0.5) * 0.8),
          color: "#b9a585",
          color2: "#8a7a62",
          life: 0.35,
          size: 2,
          drag: 3,
        });
      }
      this.idleT = 0;
    } else {
      // parada: planta a perna da frente e recompõe
      const armed = this.drawn || !canStow(this.weapon);
      if (this.prevSpeed > 5 && !hasDir && this.anim.clip === this.runClip) {
        this.anim.play(armed ? CLIPS.skid : GAIT.halt, 0.09);
        ctx.vfx.dustBurst(this.pos, 4, 1.2);
      }
      const c = this.anim.clip;
      const busy = (c === CLIPS.land || c === CLIPS.skid || c === GAIT.halt || c === CLIPS.swap) && !this.anim.finished;
      if (!busy) this.anim.play(this.idleClip, armed ? 0.2 : 0.35, 1, false);
      this.idleT += dt;
      if (this.idleT > (armed ? 5 : 8) && c === this.idleClip && this.stowT < 0) {
        // variações de parado: floreio da arma, mãos na cintura, solta o ombro
        if (!armed) return this.startEmote(Math.random() < 0.5 ? GAIT.restHips : GAIT.restRoll, "");
        const look = ({ sword: "idleLook", greatsword: "gsLook", axe: "axLook", bow: "bowLook", staff: "idleLook" } as const)[this.weapon];
        const pick = this.weapon === "sword" && Math.random() < 0.5 ? CLIPS.idleFlourish : CLIPS[look];
        return this.startEmote(pick, "");
      }
    }
  }

  // ---------------------------------------------------------------- gestos de MMO
  get freeLeft() {
    return (this.state === "emote" || this.state === "dead") && !!this.anim.clip && FREE_LEFT.has(this.anim.clip.name);
  }
  get sitting() {
    return this.state === "emote" && (this.anim.clip === CLIPS.sit || this.anim.clip === CLIPS.sitDown);
  }
  get alive() {
    return this.state !== "dead";
  }
  canGesture() {
    return (this.state === "ground" || this.state === "emote") && this.pos.y <= 0.001;
  }
  gesture(g: Gesture, potionColor?: string): boolean {
    if (!this.canGesture()) return false;
    // bebendo correndo: só cura, sem parar o personagem
    if (g === "drink" && Math.hypot(this.vel.x, this.vel.z) > 1.5) return false;
    if (g === "drink" && potionColor) this.bottleMat.color.set(potionColor);
    if (g === "victory") this.rig.face?.flash("happy", 2.0);
    if (g === "wave" || g === "dance") this.rig.face?.flash("happy", 1.6);
    const labels: Record<Gesture, string> = { drink: "", pickup: "", wave: "Acenar", bow: "Reverência", dance: "Dança", victory: "Pose de Vitória", taunt: "Saudação" };
    this.startEmote(CLIPS[g], labels[g]);
    return true;
  }
  sit(): boolean {
    if (!this.canGesture() || this.sitting) return false;
    this.startEmote(CLIPS.sitDown, "Descansar");
    return true;
  }
  die() {
    this.state = "dead";
    this.stateT = 0;
    this.vel.set(0, 0, 0);
    this.move = null;
    this.charging = false;
    this.anim.play(CLIPS.die, 0.06);
    this.rig.face?.flash("hurt", 99);
  }
  revive() {
    this.state = "emote";
    this.stateT = 0;
    this.vel.set(0, 0, 0);
    this.anim.play(CLIPS.respawn, 0);
    this.rig.face?.flash("neutral", 0.1);
  }

  private startEmote(clip: (typeof CLIPS)[string], label: string) {
    this.state = "emote";
    this.stateT = 0;
    this.idleT = 0;
    this.vel.set(0, 0, 0);
    this.anim.play(clip, 0.15);
    if (label) this.lastMoveLabel = label;
  }

  private updateEmote(dt: number, ctx: GameCtx, hasDir: boolean) {
    const inp = ctx.input;
    // sentado: termina de sentar e fica em loop; X de novo levanta
    if (this.anim.clip === CLIPS.sitDown && this.anim.finished) this.anim.play(CLIPS.sit, 0.2);
    if (inp.take("sit")) {
      // X sentado levanta; X no meio de outro gesto senta
      if (this.sitting) this.anim.play(CLIPS.standUp, 0.1);
      else this.startEmote(CLIPS.sitDown, "Descansar");
      return;
    }
    const interrupt = hasDir || ["attack", "heavy", "jump", "dodge", "s1", "s2", "s3", "s4"].some((a) => inp.peek(a as never));
    if (interrupt || this.anim.finished) {
      this.state = "ground";
      this.idleT = 0;
      if (!interrupt) this.anim.play(this.idleClip, 0.25);
      return;
    }
    void dt;
  }

  private updateAir(dt: number, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const inp = ctx.input;
    if (inp.take("jump") && this.canDouble) {
      this.canDouble = false;
      this.vel.y = 11;
      this.flipping = 0.4;
      this.anim.play(CLIPS.flip, 0.04);
      sfx.jump();
      ctx.vfx.ring(this.pos.clone().setY(this.pos.y), 1.1, 0.25, "#cfefff", 0.2, this.pos.y + 0.05);
    }
    if (inp.take("attack") && this.airAttacks < 9) return this.startMove(this.set.air[this.airStep % this.set.air.length], ctx, dir, hasDir);
    if (inp.take("heavy")) return this.airHeavy(ctx, dir, hasDir);

    const target = this.tmpB.copy(dir).multiplyScalar(5.5);
    const k = 1 - Math.exp(-5 * dt);
    this.vel.x += (target.x - this.vel.x) * k;
    this.vel.z += (target.z - this.vel.z) * k;
    if (hasDir) this.facing = turnToward(this.facing, Math.atan2(dir.x, dir.z), 8 * dt);
    this.vel.y -= G * dt;
    this.pos.addScaledVector(this.vel, dt);
    if (this.flipping <= 0) {
      if (this.vel.y > 1.5 && this.anim.clip !== CLIPS.jump) this.anim.play(CLIPS.jump, 0.08);
      else if (this.vel.y <= 1.5 && this.anim.clip !== CLIPS.fall) this.anim.play(CLIPS.fall, 0.2);
    }
    if (this.pos.y <= 0 && this.vel.y <= 0) this.land(ctx);
  }

  private updateAttack(dt: number, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const m = this.move!;
    const prevT = this.moveT;
    this.moveT += dt;
    const t = this.moveT;
    const fwd = this.forward;

    // avanço do golpe (root motion simples)
    if (m.lunge) {
      const [l0, l1, dist] = m.lunge;
      const a = Math.max(prevT, l0);
      const b = Math.min(t, l1);
      if (b > a && !this.blockedAhead(ctx)) this.pos.addScaledVector(fwd, (dist * (b - a)) / (l1 - l0));
    }

    // física vertical durante o golpe
    const airborne = this.pos.y > 0.001 || this.vel.y > 0;
    if (airborne) {
      const g = m.hang ? G * 0.2 : G;
      this.vel.y -= g * dt;
      if (m.hang) this.vel.y = Math.max(this.vel.y, -3.5);
      this.pos.y += this.vel.y * dt;
      this.vel.x *= Math.exp(-4 * dt);
      this.vel.z *= Math.exp(-4 * dt);
      this.pos.x += this.vel.x * dt;
      this.pos.z += this.vel.z * dt;
      if (this.pos.y <= 0 && this.vel.y <= 0) {
        this.pos.y = 0;
        this.vel.y = 0;
        if (m.air) {
          ctx.vfx.trail.cut();
          return this.land(ctx);
        }
      }
    } else {
      // continua andando durante o golpe, mais devagar (as pernas recebem a camada de corrida)
      this.pos.y = 0;
      this.vel.y = 0;
      const target = this.tmpB.set(0, 0, 0);
      if (hasDir && !m.air) target.copy(dir).multiplyScalar(RUN_SPEED * 0.42);
      const k = 1 - Math.exp(-12 * dt);
      this.vel.x += (target.x - this.vel.x) * k;
      this.vel.z += (target.z - this.vel.z) * k;
      this.pos.x += this.vel.x * dt;
      this.pos.z += this.vel.z * dt;
      if (hasDir && t > (m.hits[0]?.t1 ?? 0)) this.facing = turnToward(this.facing, Math.atan2(dir.x, dir.z), 2.5 * dt);
    }

    // janelas de acerto
    m.hits.forEach((h, i) => {
      if (t >= h.t0 && prevT < h.t1) this.processHit(h, i, ctx);
    });
    for (const [et, id] of m.events ?? []) if (prevT < et && t >= et) this.onEvent(id, ctx, dir, hasDir);
    for (const [st, name] of m.sfx ?? []) if (prevT < st && t >= st) (sfx[name] as (p?: number) => void)(this.moveName === "a2" ? 1.15 : 1);

    // rastro ativo só na janela do corte
    const tr = m.trail;
    ctx.vfx.trail.active = !!tr && t >= tr[0] && t <= tr[1];
    // rastro na cor da classe (vermelho em Fúria); finalizadores dourados misturam
    if (tr) ctx.vfx.trail.color.set(this.furyT > 0 ? "#ff4a2a" : CLASS_COLOR[this.weapon]).lerp(new THREE.Color(tr[2]), 0.25);

    // encadeamento / cancelamentos
    if (t >= m.cancel) {
      const inp = ctx.input;
      const onGround = this.pos.y <= 0.001;
      if (inp.peek("attack")) {
        if (m.air && !onGround && this.airAttacks < 9) {
          inp.take("attack");
          return this.startMove(this.set.air[this.airStep % this.set.air.length], ctx, dir, hasDir);
        }
        if (!m.air && onGround && this.moveName && this.set.ground.includes(this.moveName)) {
          inp.take("attack");
          return this.startMove(this.set.ground[this.comboStep % this.set.ground.length], ctx, dir, hasDir);
        }
      }
      if (inp.peek("heavy")) {
        inp.take("heavy");
        if (!onGround) return this.airHeavy(ctx, dir, hasDir);
        return this.startMove(this.set.launcher, ctx, dir, hasDir);
      }
      if (inp.peek("jump")) {
        inp.take("jump");
        if (onGround) return this.jump(ctx);
        if (this.canDouble) {
          this.state = "air";
          this.move = null;
          ctx.vfx.trail.active = false;
          this.canDouble = false;
          this.vel.y = 11;
          this.flipping = 0.4;
          this.anim.play(CLIPS.flip, 0.04);
          sfx.jump();
          return;
        }
      }
      if (onGround && inp.take("dodge")) return this.startRoll(ctx, hasDir ? dir : fwd);
      if (onGround && this.trySkills(ctx, dir, hasDir)) return;
    }

    if (t >= m.recover && hasDir && this.pos.y <= 0.001) return this.endMove();
    if (t >= m.dur) this.endMove();
  }

  private updateRoll(dt: number, ctx: GameCtx) {
    const dur = this.rollDur;
    const f = this.stateT / dur;
    const v = 10.6 * Math.max(0, 1 - f * f * f);
    this.pos.addScaledVector(this.rollDir, v * dt);
    // poeira levantada pelo corpo no chão
    this.ghostT -= dt;
    if (this.ghostT <= 0 && f < 0.85) {
      this.ghostT = 0.06;
      ctx.vfx.dustBurst(this.pos, 3, 1.1);
    }
    if (this.stateT > 0.3 && ctx.input.peek("attack")) {
      ctx.input.take("attack");
      this.comboStep = 0;
      return this.startMove("a1", ctx, this.rollDir, true);
    }
    if (this.stateT >= dur) {
      this.state = "ground";
      this.vel.copy(this.rollDir).multiplyScalar(4);
    }
  }

  private updateWhirl(dt: number, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const dur = 1.4;
    this.spin += 20 * dt;
    if (hasDir) this.pos.addScaledVector(dir, 3.4 * dt);
    ctx.vfx.trail.active = true;
    ctx.vfx.trail.color.set(CLASS_COLOR[this.weapon]);
    this.whirlTick -= dt;
    if (this.whirlTick <= 0) {
      this.whirlTick = 0.12;
      this.hitDone.clear();
      sfx.whirl();
      ctx.vfx.ring(this.pos, 2.5, 0.22, "#7fe6ff", 1.2);
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = this.tmpB.copy(e.pos).sub(this.pos);
        const dy = d.y;
        d.y = 0;
        if (d.length() > 2.4 + e.radius || dy > 2.4 || dy < -0.8) continue;
        const out = d.lengthSq() > 1e-4 ? d.normalize() : this.forward.clone();
        ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 6, kb: 2.2, airBump: 3.8, hitstop: 0.02, shake: 0.05 }, out);
      }
    }
    for (let i = 0; i < 2; i++) {
      const a = Math.random() * Math.PI * 2;
      ctx.vfx.spark({
        pos: this.tmpB.set(this.pos.x + Math.cos(a) * 1.8, 0.2 + Math.random() * 1.4, this.pos.z + Math.sin(a) * 1.8),
        vel: new THREE.Vector3(-Math.sin(a) * 7, 0.8, Math.cos(a) * 7),
        color: "#e9fdff",
        color2: "#3aaeff",
        life: 0.25,
        size: 2,
        drag: 2,
      });
    }
    if (this.stateT >= dur) {
      this.state = "ground";
      this.spin = 0;
      ctx.vfx.trail.active = false;
      this.anim.play(CLIPS[this.set.idle], 0.2);
    }
  }

  private updateDash(dt: number, ctx: GameCtx) {
    const dur = 0.2;
    const fwd = this.forward;
    this.pos.addScaledVector(fwd, 32 * dt);
    this.ghostT -= dt;
    if (this.ghostT <= 0) {
      this.ghostT = 0.022;
      ctx.vfx.afterimage(this.rig, CLASS_COLOR[this.weapon], 0.32, 0.6);
    }
    ctx.vfx.spark({
      pos: this.tmpB.copy(this.pos).setY(0.1 + Math.random() * 1.4),
      vel: new THREE.Vector3(-fwd.x * 6, 0.5, -fwd.z * 6),
      color: "#dff6ff",
      color2: "#2f7dff",
      life: 0.3,
      size: 2,
      drag: 3,
    });
    for (const e of ctx.enemies) {
      if (!e.alive || this.dashHit.has(e.id)) continue;
      const d = this.tmpB.copy(e.pos).sub(this.pos);
      if (Math.abs(d.y) > 1.8) continue;
      d.y = 0;
      if (d.length() > 1.5) continue;
      this.dashHit.add(e.id);
      const side = new THREE.Vector3(fwd.z, 0, -fwd.x);
      if (side.dot(d) < 0) side.negate();
      ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 10, kb: 5, hitstop: 0.03, shake: 0.1 }, side.addScaledVector(fwd, 0.6).normalize());
    }
    if (this.stateT >= dur || Math.abs(this.pos.x) >= ARENA_HALF || Math.abs(this.pos.z) >= ARENA_HALF) {
      this.startMove("dashSlash", ctx, fwd, false, true);
    }
  }

  private updatePlunge(dt: number, ctx: GameCtx) {
    if (this.stateT < 0.13) {
      this.vel.y = 2;
      if (this.stateT + dt >= 0.13) {
        // primeiro golpe da descida: crava pra baixo quem está perto no ar
        const f = this.forward;
        for (const e of ctx.enemies) {
          if (!e.alive || !e.airborne) continue;
          const dx = e.pos.x - this.pos.x;
          const dz = e.pos.z - this.pos.z;
          const dy = e.pos.y - this.pos.y;
          if (Math.hypot(dx, dz) > 2.8 || dy < -2.5 || dy > 2) continue;
          const dir = new THREE.Vector3(dx, 0, dz);
          if (dir.lengthSq() < 1e-4) dir.copy(f);
          ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 14, kb: 0.5, spike: true, heavy: true, hitstop: 0.09, shake: 0.2 }, dir.normalize());
        }
      }
    } else {
      this.vel.y = -30;
      ctx.vfx.trail.active = true;
      ctx.vfx.trail.color.set("#ffd27f");
      this.ghostT -= dt;
      if (this.ghostT <= 0) {
        this.ghostT = 0.04;
        ctx.vfx.afterimage(this.rig, "#ffb35a", 0.2, 0.45);
      }
    }
    this.pos.y += this.vel.y * dt;
    if (this.pos.y <= 0) {
      this.pos.y = 0;
      this.vel.set(0, 0, 0);
      ctx.vfx.trail.active = false;
      this.meteorImpact(ctx);
      this.startMove("plungeLand", ctx, this.forward, false, true);
    }
  }

  // ------------------------------------------------------------------ ações
  private jump(ctx: GameCtx) {
    this.state = "air";
    this.move = null;
    ctx.vfx.trail.active = false;
    this.vel.y = 11.5;
    this.anim.play(CLIPS.jump, 0.05);
    sfx.jump();
    ctx.vfx.dustBurst(this.pos, 8, 2.2);
  }

  private land(ctx: GameCtx) {
    this.pos.y = 0;
    this.vel.y = 0;
    this.state = "ground";
    this.move = null;
    this.airStep = 0;
    this.airAttacks = 0;
    this.canDouble = true;
    this.flipping = 0;
    ctx.vfx.trail.active = false;
    this.anim.play(CLIPS.land, 0.05);
    sfx.land();
    ctx.vfx.dustBurst(this.pos, 10, 2.6);
  }

  private startRoll(ctx: GameCtx, dir: THREE.Vector3) {
    this.state = "roll";
    this.stateT = 0;
    this.move = null;
    ctx.vfx.trail.active = false;
    this.rollDir.copy(dir).setY(0).normalize();
    this.ghostT = 0;
    if (this.weapon === "sword") {
      // Paladino: avança baixo atrás do escudo; se for pra trás, salta mantendo a guarda
      this.draw();
      const back = this.rollDir.dot(this.forward) < -0.3;
      if (!back) this.facing = Math.atan2(this.rollDir.x, this.rollDir.z);
      else this.facing = Math.atan2(-this.rollDir.x, -this.rollDir.z);
      this.anim.play(back ? GAIT.shieldHop : GAIT.shieldRush, 0.05);
      this.rollDur = back ? 0.42 : 0.46;
    } else {
      this.facing = Math.atan2(this.rollDir.x, this.rollDir.z);
      this.anim.play(GAIT.rollShoulder, 0.05);
      this.rollDur = 0.5;
    }
    sfx.roll();
    ctx.vfx.dustBurst(this.pos, 10, 2.4);
  }

  private startPlunge(ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    this.aim(ctx, dir, hasDir, 6);
    this.state = "plunge";
    this.stateT = 0;
    this.move = null;
    this.ghostT = 0;
    this.anim.play(CLIPS.plunge, 0.04);
    this.lastMoveLabel = "Queda Meteoro";
    sfx.heavySwing();
  }

  private trySkills(ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean): boolean {
    const inp = ctx.input;
    const keys = ["s1", "s2", "s3", "s4"] as const;
    for (let i = 0; i < 4; i++) {
      if (!inp.peek(keys[i])) continue;
      inp.take(keys[i]);
      if (this.cooldowns[i] > 0) continue;
      // custo de mana (Valdera): o jogo decide se dá pra usar
      if (ctx.trySkill && !ctx.trySkill(i)) continue;
      const sk = this.set.skills[i];
      this.cooldowns[i] = sk.cd;
      if (sk.move === "leap") {
        this.startLeap(ctx, dir, hasDir);
      } else if (sk.move !== "whirl" && sk.move !== "dash") {
        if (sk.move === "axeThrow" && this.axeProj) {
          this.cooldowns[i] = 0;
          continue;
        }
        this.aim(ctx, dir, hasDir, 14);
        this.startMove(sk.move, ctx, dir, hasDir, true);
      } else if (sk.move === "whirl") {
        this.state = "whirl";
        this.stateT = 0;
        this.move = null;
        this.whirlTick = 0;
        this.anim.play(CLIPS.whirl, 0.06);
      } else {
        this.aim(ctx, dir, hasDir, 8);
        this.state = "dash";
        this.stateT = 0;
        this.move = null;
        this.dashHit.clear();
        this.ghostT = 0;
        this.anim.play(CLIPS.dash, 0.04);
        sfx.dash();
        ctx.vfx.dustBurst(this.pos, 12, 3);
      }
      this.lastMoveLabel = sk.name;
      this.rig.face?.flash("shout", 0.7);
      return true;
    }
    return false;
  }

  private startMove(name: MoveName, ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean, keepFacing = false) {
    const m = MOVES[name];
    if (!keepFacing) this.aim(ctx, dir, hasDir, m.ranged ?? (m.air ? 4 : 4.5));
    else if (hasDir) this.facing = Math.atan2(dir.x, dir.z);
    this.state = "attack";
    this.move = m;
    this.moveName = name;
    this.moveT = 0;
    this.hitDone.clear();
    ctx.vfx.trail.cut();
    this.anim.play(CLIPS[m.clip], m.fade ?? 0.05);
    if (this.set.ground.includes(name)) {
      this.comboStep = (this.comboStep + 1) % this.set.ground.length;
      this.comboTimer = 0.9;
    } else if (name === this.set.launcher) {
      this.comboStep = 0;
    }
    if (m.air) {
      if (this.set.air.includes(name)) this.airStep = (this.airStep + 1) % this.set.air.length;
      this.airAttacks++;
      this.vel.y = Math.max(this.vel.y, this.airAttacks <= 6 ? 2.2 : 0);
      this.vel.x *= 0.3;
      this.vel.z *= 0.3;
    }
    this.lastMoveLabel = LABELS[name] ?? this.lastMoveLabel;
  }

  private endMove() {
    const g = this.set.ground;
    const wasGroundCombo = this.moveName && g.includes(this.moveName);
    this.move = null;
    this.state = this.pos.y > 0.001 ? "air" : "ground";
    if (wasGroundCombo) this.comboTimer = this.moveName === g[g.length - 1] ? 0 : 0.45;
    if (this.state === "air") this.anim.play(CLIPS.fall, 0.15);
  }

  // vira pra direção do analógico, ou pro boneco mais próximo se não houver input
  private aim(ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean, range: number) {
    if (hasDir) {
      this.facing = Math.atan2(dir.x, dir.z);
      return;
    }
    let best: Enemy | null = null;
    let bestD = range;
    for (const e of ctx.enemies) {
      if (!e.alive) continue;
      const d = Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z);
      if (d < bestD && Math.abs(e.pos.y - this.pos.y) < 3) {
        bestD = d;
        best = e;
      }
    }
    if (best) this.facing = Math.atan2(best.pos.x - this.pos.x, best.pos.z - this.pos.z);
  }

  private blockedAhead(ctx: GameCtx) {
    const f = this.forward;
    for (const e of ctx.enemies) {
      if (!e.alive || Math.abs(e.pos.y - this.pos.y) > 1.2) continue;
      const dx = e.pos.x - this.pos.x;
      const dz = e.pos.z - this.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.95 && (dx * f.x + dz * f.z) / Math.max(d, 1e-4) > 0.5) return true;
    }
    return false;
  }

  private processHit(h: HitDef, idx: number, ctx: GameCtx) {
    const f = this.forward;
    const center = this.tmpB.copy(this.pos).addScaledVector(f, h.center ?? 0);
    const cosArc = Math.cos((Math.min(h.arc, 180) * Math.PI) / 180);
    for (const e of ctx.enemies) {
      if (!e.alive) continue;
      const key = `${idx}:${e.id}`;
      if (this.hitDone.has(key)) continue;
      const dy = e.pos.y - this.pos.y;
      if (dy < (h.yMin ?? -0.7) || dy > (h.yMax ?? 2.0)) continue;
      const dx = e.pos.x - center.x;
      const dz = e.pos.z - center.z;
      const d = Math.hypot(dx, dz);
      if (d > h.range + e.radius) continue;
      if (h.arc < 180 && d > 0.5) {
        const px = e.pos.x - this.pos.x;
        const pz = e.pos.z - this.pos.z;
        const pd = Math.hypot(px, pz);
        if ((px * f.x + pz * f.z) / Math.max(pd, 1e-4) < cosArc) continue;
      }
      this.hitDone.add(key);
      const dir = new THREE.Vector3(e.pos.x - this.pos.x, 0, e.pos.z - this.pos.z);
      if (dir.lengthSq() < 1e-4) dir.copy(f);
      dir.normalize();
      ctx.applyHit(e, h, dir);
      if (this.move?.air) this.vel.y = Math.max(this.vel.y, this.airAttacks <= 6 ? 3 : 0.5);
    }
  }

  // ------------------------------------------------------------------ eventos das skills
  private onEvent(id: string, ctx: GameCtx, _dir: THREE.Vector3, _hasDir: boolean) {
    if (this.rangedEvent(id, ctx)) return;
    const f = this.forward;
    if (id === "selfLaunch") {
      this.vel.y = 12.5;
      this.pos.y = Math.max(this.pos.y, 0.01);
      ctx.vfx.dustBurst(this.pos, 12, 3);
      ctx.vfx.ring(this.pos, 1.6, 0.3, "#ffe28a");
    } else if (id === "a4Impact") {
      const p = this.tmpB.copy(this.pos).addScaledVector(f, 1.6);
      ctx.vfx.ring(p, 2.6, 0.4, "#ffd47f");
      ctx.vfx.crack(p, 2.4);
      ctx.vfx.dustBurst(p, 20, 4.5);
      for (let i = 0; i < 5; i++) {
        const a = this.facing + (i - 2) * 0.35;
        ctx.vfx.spike(new THREE.Vector3(p.x + Math.sin(a) * 1.0, 0, p.z + Math.cos(a) * 1.0), i * 0.02, 0.6);
      }
      ctx.shake(0.3);
      sfx.slam();
    } else if (id === "axImpact") {
      const p = this.tmpB.copy(this.pos).addScaledVector(f, 1.3);
      ctx.vfx.dustBurst(p, 12, 3);
      ctx.vfx.crack(p, 1.4);
      ctx.shake(0.18);
    } else if (id === "quakeJump") {
      ctx.vfx.dustBurst(this.pos, 10, 2.5);
    } else if (id === "quake") {
      const c = this.tmpB.copy(this.pos).addScaledVector(f, 0.8).setY(0);
      ctx.vfx.ring(c, 5.4, 0.55, "#ffae4a", 0.4);
      ctx.vfx.crack(c, 5);
      ctx.vfx.impact(c.clone().setY(0.4), true, "#ffb35a");
      ctx.vfx.ring(c, 3.2, 0.35, "#fff1c4", 0.2);
      const radii = [1.5, 2.6, 3.7];
      radii.forEach((r, ri) => {
        const n = 6 + ri * 4;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + ri * 0.3;
          ctx.vfx.spike(new THREE.Vector3(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r), ri * 0.07 + Math.random() * 0.03, 0.9 + ri * 0.25);
        }
      });
      ctx.vfx.dustBurst(c, 40, 7);
      for (let i = 0; i < 30; i++) {
        ctx.vfx.spark({
          pos: c.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 0.1, (Math.random() - 0.5) * 2)),
          vel: new THREE.Vector3((Math.random() - 0.5) * 10, 4 + Math.random() * 8, (Math.random() - 0.5) * 10),
          color: "#fff0b8",
          color2: "#ff7a2a",
          life: 0.6,
          size: 3,
          gravity: 14,
          drag: 1,
        });
      }
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = new THREE.Vector3(e.pos.x - c.x, 0, e.pos.z - c.z);
        if (d.length() > 5 + e.radius || e.pos.y > 2.5) continue;
        if (d.lengthSq() < 1e-4) d.copy(f);
        ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 32, kb: 5, launch: 12, heavy: true, hitstop: 0.14, shake: 0.2 }, d.normalize());
      }
      ctx.shake(0.65);
      ctx.flash(0.3, "#ffc27a");
      sfx.slam();
    } else if (this.classEvent(id, ctx)) {
      return;
    } else if (id === "charge") {
      this.charging = true;
      sfx.charge();
    } else if (id === "celestial") {
      this.charging = false;
      const p = this.pos.clone().addScaledVector(f, 1.0).setY(0);
      ctx.vfx.wave(p, f.clone());
      ctx.vfx.ring(this.pos, 2.4, 0.3, "#9fe8ff");
      ctx.shake(0.35);
      ctx.flash(0.22, "#b8f0ff");
      sfx.release();
    }
  }

  // ------------------------------------------------------------------ skills das classes
  private classEvent(id: string, ctx: GameCtx): boolean {
    const f = this.forward;
    const chest = this.pos.clone().setY(this.pos.y + 1.1);
    const shock = (color: string, radius: number, dmg: number, kb: number, launch = 0) => {
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = new THREE.Vector3(e.pos.x - this.pos.x, 0, e.pos.z - this.pos.z);
        if (d.length() > radius + e.radius || e.pos.y > 3) continue;
        if (d.lengthSq() < 1e-4) d.copy(f);
        ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg, kb, launch: launch || undefined, heavy: true, hitstop: 0.08, shake: 0.15 }, d.normalize());
      }
      ctx.vfx.ring(this.pos, radius, 0.4, color, 0.3);
      ctx.vfx.ring(this.pos, radius * 0.7, 0.3, "#ffffff", 0.2);
    };
    switch (id) {
      case "warcry":
        this.warcryT = 8;
        shock("#ff6a4a", 3.2, 4, 5);
        ctx.vfx.light(chest, "#ff7a4a", 9, 0.5, 7);
        ctx.shake(0.4);
        ctx.flash(0.15, "#ff8a6a");
        this.rig.face?.flash("shout", 0.8);
        for (let i = 0; i < 30; i++) {
          const a = (i / 30) * Math.PI * 2;
          ctx.vfx.spark({ pos: chest, vel: new THREE.Vector3(Math.cos(a) * 9, 1 + Math.random() * 2, Math.sin(a) * 9), color: "#fff0d0", color2: "#ff4a2a", life: 0.4, size: 3, drag: 3 });
        }
        sfx.slam();
        return true;
      case "fury":
        this.furyT = 8;
        shock("#ff3a2a", 2.6, 6, 3);
        ctx.vfx.light(chest, "#ff3a2a", 10, 0.6, 7);
        ctx.shake(0.45);
        ctx.flash(0.2, "#ff4a3a");
        this.rig.face?.flash("shout", 1);
        for (let i = 0; i < 40; i++) ctx.vfx.spark({ pos: this.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 0.1, (Math.random() - 0.5) * 1.2)), vel: new THREE.Vector3((Math.random() - 0.5) * 3, 4 + Math.random() * 5, (Math.random() - 0.5) * 3), color: "#ffd08a", color2: "#ff2a1a", life: 0.7, size: 3, drag: 1.5 });
        sfx.slam();
        return true;
      case "divine":
        this.charging = false;
        this.divineT = 4;
        ctx.vfx.bubble(this.pos, "#ffd86a", 4);
        ctx.vfx.pillar(this.pos.clone(), "#ffe28a", 0.6, 1.3);
        shock("#ffe28a", 2.4, 6, 6);
        ctx.flash(0.2, "#fff2b0");
        sfx.release();
        return true;
      case "consecrate": {
        const c = this.pos.clone().addScaledVector(f, 0.9).setY(0);
        this.zones.push({ pos: c, t: 4.5, tick: 0 });
        ctx.vfx.zone(c, 3, "#ffd04a", 4.5);
        ctx.vfx.crack(c, 1.6);
        ctx.vfx.light(c.clone().setY(0.8), "#ffd04a", 9, 0.5, 7);
        ctx.shake(0.3);
        sfx.slam();
        return true;
      }
      case "judgment": {
        this.charging = false;
        const t = this.rangedTarget(ctx, 12);
        const c = t ? t.pos.clone().setY(0) : this.pos.clone().addScaledVector(f, 4).setY(0);
        ctx.vfx.pillar(c, "#fff0a0", 0.75, 1.0);
        ctx.vfx.crack(c, 2);
        for (let i = 0; i < 24; i++) ctx.vfx.spark({ pos: c.clone().setY(0.2), vel: new THREE.Vector3((Math.random() - 0.5) * 6, 6 + Math.random() * 8, (Math.random() - 0.5) * 6), color: "#ffffff", color2: "#ffcf4a", life: 0.6, size: 3, gravity: 6, drag: 1 });
        for (const e of ctx.enemies) {
          if (!e.alive) continue;
          const d = new THREE.Vector3(e.pos.x - c.x, 0, e.pos.z - c.z);
          if (d.length() > 1.6 + e.radius) continue;
          ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 26, kb: 1, launch: 11, heavy: true, hitstop: 0.12, shake: 0.3 }, d.lengthSq() > 1e-4 ? d.normalize() : f.clone());
        }
        ctx.shake(0.4);
        ctx.flash(0.18, "#fff4c0");
        sfx.release();
        return true;
      }
      case "aurora": {
        this.charging = false;
        const p = this.pos.clone().addScaledVector(f, 1.0).setY(0);
        ctx.vfx.wave(p, f.clone(), "#ffcf4a", 1.25);
        ctx.vfx.ring(this.pos, 2.8, 0.3, "#ffe28a");
        ctx.vfx.light(chest, "#ffd86a", 10, 0.5, 8);
        ctx.shake(0.35);
        ctx.flash(0.22, "#fff0b0");
        sfx.release();
        return true;
      }
      case "axeThrow": {
        const t = this.rangedTarget(ctx, 12);
        const from = this.pos.clone().setY(this.pos.y + 1.2).addScaledVector(f, 0.5);
        const d = t ? t.chest(new THREE.Vector3()).sub(from).setY(0) : f.clone();
        if (t) this.facing = Math.atan2(d.x, d.z);
        this.axeProj = ctx.projectiles.fire("axe", from, d.normalize(), null, this.pos);
        if (this.rig.weapon) this.rig.weapon.visible = false;
        return true;
      }
    }
    return false;
  }

  // auras dos buffs, consagração causando dano por tempo
  private updateBuffs(dt: number, ctx: GameCtx) {
    this.auraT -= dt;
    if (this.auraT <= 0 && (this.warcryT > 0 || this.furyT > 0 || this.divineT > 0)) {
      this.auraT = 0.04;
      const col = this.furyT > 0 ? ["#ffd08a", "#ff2a1a"] : this.divineT > 0 ? ["#ffffff", "#ffcf4a"] : ["#ffe0c0", "#ff6a3a"];
      const a = Math.random() * Math.PI * 2;
      const r = 0.35 + Math.random() * 0.3;
      ctx.vfx.spark({
        pos: this.pos.clone().add(new THREE.Vector3(Math.cos(a) * r, 0.1 + Math.random() * 1.6, Math.sin(a) * r)),
        vel: new THREE.Vector3(0, 1.5 + Math.random() * 1.5, 0),
        color: col[0],
        color2: col[1],
        life: 0.5,
        size: 2,
        drag: 1,
      });
    }
    for (const z of this.zones) {
      z.t -= dt;
      z.tick -= dt;
      if (Math.random() < dt * 30) {
        const a = Math.random() * Math.PI * 2, r = Math.random() * 2.9;
        ctx.vfx.spark({ pos: z.pos.clone().add(new THREE.Vector3(Math.cos(a) * r, 0.05, Math.sin(a) * r)), vel: new THREE.Vector3(0, 1.5 + Math.random() * 2, 0), color: "#fff6c8", color2: "#ffb82a", life: 0.6, size: 2, drag: 0.5 });
      }
      if (z.tick <= 0) {
        z.tick = 0.5;
        for (const e of ctx.enemies) {
          if (!e.alive) continue;
          const d = new THREE.Vector3(e.pos.x - z.pos.x, 0, e.pos.z - z.pos.z);
          if (d.length() > 3 + e.radius || e.pos.y > 2) continue;
          ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 5, kb: 0.4, hitstop: 0.01, shake: 0.02 }, d.lengthSq() > 1e-4 ? d.normalize() : this.forward.clone());
        }
      }
    }
    this.zones = this.zones.filter((z) => z.t > 0);
  }

  // salto devastador: arco até o alvo e cai esmagando (área + lançamento)
  private startLeap(ctx: GameCtx, dir: THREE.Vector3, hasDir: boolean) {
    const t = this.rangedTarget(ctx, 9);
    this.leapFrom.copy(this.pos);
    if (t) this.leapTo.set(t.pos.x, 0, t.pos.z).addScaledVector(new THREE.Vector3(this.pos.x - t.pos.x, 0, this.pos.z - t.pos.z).normalize(), 0.9);
    else this.leapTo.copy(this.pos).addScaledVector(hasDir ? dir.clone().normalize() : this.forward, 5).setY(0);
    this.leapTo.x = THREE.MathUtils.clamp(this.leapTo.x, -ARENA_HALF, ARENA_HALF);
    this.leapTo.z = THREE.MathUtils.clamp(this.leapTo.z, -ARENA_HALF, ARENA_HALF);
    const d = this.leapTo.clone().sub(this.pos);
    if (d.lengthSq() > 0.01) this.facing = Math.atan2(d.x, d.z);
    this.state = "leap";
    this.stateT = 0;
    this.move = null;
    this.hitDone.clear();
    this.anim.play(CLIPS.leap, 0.05);
    ctx.vfx.dustBurst(this.pos, 10, 3);
    sfx.jump();
  }
  private updateLeap(dt: number, ctx: GameCtx) {
    const t = this.stateT;
    const k = THREE.MathUtils.clamp((t - 0.14) / 0.46, 0, 1);
    if (t >= 0.14 && t < 0.6) {
      this.pos.lerpVectors(this.leapFrom, this.leapTo, k * k * (3 - 2 * k));
      this.pos.y = Math.sin(k * Math.PI) * 2.8;
      ctx.vfx.trail.active = true;
      ctx.vfx.trail.color.set(CLASS_COLOR[this.weapon]);
      this.ghostT -= dt;
      if (this.ghostT <= 0) {
        this.ghostT = 0.045;
        ctx.vfx.afterimage(this.rig, "#ff7a4a", 0.3, 0.45);
      }
    }
    if (t >= 0.6 && t - dt < 0.6) {
      this.pos.copy(this.leapTo).setY(0);
      ctx.vfx.trail.active = false;
      const c = this.pos.clone().addScaledVector(this.forward, 0.8);
      ctx.vfx.ring(c, 4, 0.45, "#ff8a4a", 0.3);
      ctx.vfx.crack(c, 3.2);
      ctx.vfx.impact(c.clone().setY(0.4), true, "#ff9a5a");
      ctx.vfx.dustBurst(c, 34, 6);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.vfx.spike(new THREE.Vector3(c.x + Math.cos(a) * 1.8, 0, c.z + Math.sin(a) * 1.8), Math.random() * 0.05, 0.8);
      }
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = new THREE.Vector3(e.pos.x - c.x, 0, e.pos.z - c.z);
        if (d.length() > 3 + e.radius || e.pos.y > 2.5) continue;
        ctx.applyHit(e, { t0: 0, t1: 0, range: 0, arc: 180, dmg: 30, kb: 5, launch: 10, heavy: true, hitstop: 0.14, shake: 0.3 }, d.lengthSq() > 1e-4 ? d.normalize() : this.forward.clone());
      }
      ctx.shake(0.6);
      ctx.flash(0.2, "#ffb07a");
      sfx.slam();
    }
    if (t >= 1.0) {
      this.state = "ground";
      this.anim.play(CLIPS[this.set.idle], 0.2);
    }
  }

  private meteorImpact(ctx: GameCtx) {
    const c = this.tmpB.copy(this.pos).addScaledVector(this.forward, 0.6).setY(0);
    ctx.vfx.ring(c, 3.6, 0.42, "#ffcf7a", 0.3);
    ctx.vfx.crack(c, 3.4);
    ctx.vfx.impact(c.clone().setY(0.3), true, "#ffcf7a");
    ctx.vfx.ring(c, 2.0, 0.25, "#ffffff", 0.2);
    ctx.vfx.dustBurst(c, 34, 6);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.vfx.spike(new THREE.Vector3(c.x + Math.cos(a) * 1.6, 0, c.z + Math.sin(a) * 1.6), 0.02 + Math.random() * 0.04, 0.7);
    }
    for (const e of ctx.enemies) {
      if (!e.alive) continue;
      const d = new THREE.Vector3(e.pos.x - c.x, 0, e.pos.z - c.z);
      if (d.length() > 3.3 + e.radius || e.pos.y > 4) continue;
      if (d.lengthSq() < 1e-4) d.copy(this.forward);
      const air = e.airborne;
      ctx.applyHit(
        e,
        air
          ? { t0: 0, t1: 0, range: 0, arc: 180, dmg: 26, kb: 2, spike: true, heavy: true, hitstop: 0.12, shake: 0.2 }
          : { t0: 0, t1: 0, range: 0, arc: 180, dmg: 20, kb: 4, launch: 9, heavy: true, hitstop: 0.1, shake: 0.2 },
        d.normalize(),
      );
    }
    ctx.shake(0.5);
    sfx.slam();
  }

  private chargeFx(ctx: GameCtx) {
    const tip = this.rig.weapon!.localToWorld(this.tmpB.set(...WEAPON_INFO[this.weapon].tip));
    for (let i = 0; i < 3; i++) {
      const off = new THREE.Vector3((Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 2.4);
      ctx.vfx.spark({
        pos: tip.clone().add(off),
        vel: off.multiplyScalar(-4.5),
        color: "#ffffff",
        color2: "#56c8ff",
        life: 0.22,
        size: 2,
        drag: 0,
      });
    }
  }

  // pernas: quando anda atacando, coxas/canelas/pés vêm do ciclo de corrida (ou de recuo, se
  // estiver andando pra trás), compensando o giro do quadril do golpe pra elas seguirem o chão.
  private layerLegs(dt: number, dir: THREE.Vector3, hasDir: boolean) {
    const moving = this.state === "attack" && !!this.move && !this.move.air && this.pos.y <= 0.001 && hasDir;
    this.moveW += ((moving ? 1 : 0) - this.moveW) * (1 - Math.exp(-10 * dt));
    if (this.moveW < 0.01) return;
    let yaw = hasDir ? wrapAngle(Math.atan2(dir.x, dir.z) - this.facing) : 0;
    let sign = 1;
    if (Math.abs(yaw) > Math.PI / 2) {
      yaw = wrapAngle(yaw + Math.PI);
      sign = -1;
    }
    const spd = Math.hypot(this.vel.x, this.vel.z);
    this.loco.play(GAIT.jog, 0.12, sign * Math.max(0.55, (spd / RUN_SPEED) * 1.7), false);
    this.loco.update(dt);
    const B = this.rig.bones;
    const o = this.loco.out;
    const w = this.moveW;
    const hipsInv = this.qa.copy(B.hips.quaternion).invert();
    const frame = this.qb.setFromAxisAngle(Y_AXIS, yaw).multiply(o[BONE_IDX.hips]);
    const tmp = new THREE.Quaternion();
    for (const side of ["L", "R"] as const) {
      const thigh = B["thigh" + side];
      tmp.copy(hipsInv).multiply(frame).multiply(o[BONE_IDX[("thigh" + side) as "thighL"]]);
      thigh.quaternion.slerp(tmp, w);
      for (const part of ["shin", "foot", "toe"]) {
        const name = (part + side) as "shinL";
        B[name].quaternion.slerp(o[BONE_IDX[name]], w);
      }
    }
    B.hips.position.y += (this.loco.outH - this.anim.outH) * w * 0.7;
  }

  // pose das mãos (dedos) conforme arma e estado
  private handPoses() {
    const w = this.weapon;
    const st = this.state;
    const act = st === "attack" || st === "whirl" || st === "dash" || st === "plunge";
    let L: HandPose = act ? "fist" : "relax";
    let R: HandPose = act ? "fist" : "grip";
    if (w === "bow") {
      L = act ? "fist" : "grip";
      R = st === "attack" ? "grip" : "relax";
    }
    if (!this.drawn && canStow(w) && !act) L = R = "relax";
    if (WEAPON_INFO[w].grip && this.ikW > 0.5) L = "grip";
    if (w === "staff" && st === "attack") L = "spread";
    if (st === "hurt") {
      if (w !== "bow") L = "spread";
      else R = "spread";
    }
    if (st === "air" && this.vel.y > 0) L = w === "bow" ? L : "open";
    if (st === "emote") {
      if (this.anim.clip === CLIPS.victory) L = "point";
      else if (this.anim.clip === CLIPS.taunt) L = "open";
    }
    this.art.handL = L;
    this.art.handR = R;
  }

  private mood(): Expr {
    switch (this.state) {
      case "attack":
      case "whirl":
      case "dash":
      case "plunge":
        return "angry";
      case "hurt":
        return "hurt";
      case "emote":
        return this.anim.clip === CLIPS.taunt ? "happy" : "neutral";
      default:
        return "neutral";
    }
  }

  // inclinação nas curvas/acelerações e cabeça acompanhando o boneco mais próximo
  private proceduralPolish(dt: number, ctx: GameCtx) {
    const B = this.rig.bones;
    const speed = Math.hypot(this.vel.x, this.vel.z);
    const grounded = this.state === "ground" || (this.state === "attack" && this.pos.y <= 0.001);
    const turn = wrapAngle(this.facing - this.prevFacing) / dt;
    this.turnV = THREE.MathUtils.clamp(turn, -8, 8);
    const accel = (speed - this.prevSpeed) / dt;
    this.prevFacing = this.facing;
    this.prevSpeed = speed;
    const bankT = grounded ? THREE.MathUtils.clamp(-turn * 0.045 * Math.min(1, speed / 4), -0.38, 0.38) : 0;
    const pitchT = grounded ? THREE.MathUtils.clamp(accel * 0.012, -0.22, 0.25) : 0;
    const k = 1 - Math.exp(-9 * dt);
    this.bank += (bankT - this.bank) * k;
    this.pitch += (pitchT - this.pitch) * k;
    B.hips.quaternion.premultiply(this.qa.setFromAxisAngle(new THREE.Vector3(0, 0, 1), this.bank));
    B.spine.quaternion.premultiply(this.qa.setFromAxisAngle(new THREE.Vector3(1, 0, 0), this.pitch));

    // o tronco e a cabeça entram na curva antes do quadril
    const leadT = grounded ? THREE.MathUtils.clamp(turn * 0.05 * Math.min(1, speed / 4), -0.5, 0.5) : 0;
    this.lead += (leadT - this.lead) * k;
    B.chest.quaternion.premultiply(this.qa.setFromAxisAngle(Y_AXIS, this.lead * 0.6));
    B.neck.quaternion.premultiply(this.qa.setFromAxisAngle(Y_AXIS, this.lead * 0.5));

    let want = 0;
    if (this.state === "ground" || this.state === "attack" || this.state === "emote") {
      let best = 7;
      for (const e of ctx.enemies) {
        if (!e.alive) continue;
        const d = Math.hypot(e.pos.x - this.pos.x, e.pos.z - this.pos.z);
        if (d < best) {
          best = d;
          want = wrapAngle(Math.atan2(e.pos.x - this.pos.x, e.pos.z - this.pos.z) - this.facing);
        }
      }
      want = THREE.MathUtils.clamp(want, -1.0, 1.0) * (this.state === "attack" ? 0.4 : 1);
    }
    this.headYaw += (want - this.headYaw) * (1 - Math.exp(-6 * dt));
    B.neck.quaternion.premultiply(this.qa.setFromAxisAngle(Y_AXIS, this.headYaw * 0.4));
    B.head.quaternion.premultiply(this.qa.setFromAxisAngle(Y_AXIS, this.headYaw * 0.6));
  }
}

const LABELS: Partial<Record<MoveName, string>> = {
  gs1: "Varredura",
  gs2: "Corte Ascendente Pesado",
  gs3: "Golpe Colossal",
  gsLauncher: "Lançador Pesado",
  gsAir1: "Varredura Aérea",
  gsAir2: "Queda do Gigante",
  ax1: "Machadada",
  ax2: "Gancho",
  ax3: "Racha-Crânio",
  axLauncher: "Machadada Ascendente",
  axAir1: "Giro Cortante",
  axAir2: "Machadada Descendente",
  bow1: "Disparo",
  bow2: "Disparo",
  bow3: "Disparo Triplo",
  bowLaunch: "Flecha Lançadora",
  bowAir: "Disparo Aéreo",
  bowAirK: "Disparo Triplo Aéreo",
  st1: "Projétil Arcano",
  st2: "Projétil Arcano",
  st3: "Bola de Fogo",
  stLaunch: "Erupção",
  stAir: "Projétil Aéreo",
  a1: "Corte I",
  a2: "Corte II",
  a3: "Estocada",
  a4: "Golpe Esmagador",
  launcher: "Corte Ascendente",
  air1: "Corte Aéreo I",
  air2: "Corte Aéreo II",
  air3: "Mortal Cortante",
  dashSlash: "Investida",
  quake: "Terremoto",
  celestial: "Lâmina Celestial",
};
