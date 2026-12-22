import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { LR, P, capeCloth, panelCloth, restHead, sculptBoth, skin, skinGroups, type CapeStyle, type Geo, type WeaponId } from "./rig";
import { box, carve, cone, ell, markShiny, mirrorPrim, paint, ring, sculpt, SCULPT_LOD, type Prim } from "./sculpt";

// =============================================================================
// Equipamentos: o personagem é um corpo base (aparência: pele, rosto, cabelo, barba,
// roupa de baixo) + uma peça por slot. Cada peça acrescenta formas às regiões do corpo
// (tronco, cabeça, ombro, braço, mão, perna) — como são campos de distância somados, a peça
// "veste" o que está por baixo e a cor de fora aparece. Trocar uma peça = remontar o corpo
// (com cache), então o visual muda de verdade: elmo, peitoral, ombreiras, manoplas, calças,
// botas, capa e arma.
// =============================================================================

export type Slot = "head" | "chest" | "shoulders" | "hands" | "legs" | "feet" | "back" | "weapon" | "offhand";
export const SLOTS: { id: Slot; name: string }[] = [
  { id: "weapon", name: "Arma" },
  { id: "offhand", name: "Escudo" },
  { id: "head", name: "Cabeça" },
  { id: "chest", name: "Peito" },
  { id: "shoulders", name: "Ombros" },
  { id: "hands", name: "Mãos" },
  { id: "legs", name: "Pernas" },
  { id: "feet", name: "Pés" },
  { id: "back", name: "Costas" },
];

export type Rarity = "comum" | "raro" | "épico" | "lendário";
export const RARITY_COLOR: Record<Rarity, string> = { comum: "#d8d8d8", raro: "#4aa8ff", épico: "#c070ff", lendário: "#ffb43a" };
// nível mínimo sugerido de cada raridade (o item de fim de jogo é o lendário)
export const RARITY_LEVEL: Record<Rarity, number> = { comum: 1, raro: 20, épico: 35, lendário: 50 };

export interface Appearance {
  female: boolean;
  skin: string;
  hair: "swept" | "wild" | "braid" | "short" | "none";
  hair1: string;
  hair2: string;
  beard: "short" | "big" | "long" | "none";
  shirt: string; // roupa de baixo (aparece onde nenhuma peça cobre)
  pants: string;
}

// regiões onde as peças acrescentam formas
interface Ctx {
  a: Appearance;
  fem: boolean;
  torso: Prim[];
  head: Prim[];
  hat: Prim[];
  collar: Prim[];
  pad: Prim[];
  arm: Prim[];
  hand: Prim[];
  leg: Prim[];
  foot: Prim[];
  cloth: Geo[];
  hideHair: boolean;
  hideTail: boolean;
  hideLocks: boolean;
  hideBeard: boolean;
  longSkirt: boolean;
}

export interface Item {
  id: string;
  name: string;
  slot: Slot;
  rarity: Rarity;
  def?: number;
  atk?: number;
  weapon?: { type: WeaponId; variant: number };
  shield?: number;
  hides?: { hair?: boolean; tail?: boolean; locks?: boolean; beard?: boolean };
  build?: (c: Ctx) => void;
}


// ------------------------------------------------------------------ paletas de material
const STEEL = { m: "#b8c3d3", d: "#7f8ca2", l: "#e4ecf6", gold: "#f2bd3e", goldD: "#b0802a" };
const HOLY = { m: "#f2ead6", d: "#c9b994", l: "#fffaf0", gold: "#ffcc44", goldD: "#c08a20" };
const LEATHER = { m: "#a8723e", d: "#7a4c2a", l: "#c8905a", stitch: "#e8c080" };
// metais reluzem (brilho especular no material do personagem)
markShiny(1, STEEL.m, STEEL.l, HOLY.m, HOLY.l, STEEL.gold, HOLY.gold);
markShiny(0.6, STEEL.d, HOLY.d, STEEL.goldD, HOLY.goldD, "#a4a6b4", "#8a8694", "#6a7282", "#c8ccd8", "#d8a84a", "#e0b23e", "#f0c84a");

// ------------------------------------------------------------------ corpo base
function baseBody(c: Ctx) {
  const { a, fem } = c;
  const sh = a.shirt;
  // tronco: pelve, cintura, caixa torácica, peitoral/busto, trapézio — formas anatômicas
  // fundidas suavemente (k alto) em vez de um ovo só
  c.torso.push(
    ell(P("hips", 0, -0.02), [fem ? 0.165 : 0.16, 0.11, 0.125], a.pants, 0.05),
    ell(P("spine", 0, 0.03, 0.005), [fem ? 0.122 : 0.142, 0.1, 0.112], sh, 0.07),
    ell(P("spine2", 0, 0.04, 0.008), [fem ? 0.128 : 0.152, 0.09, 0.118], sh, 0.07),
    ell(P("chest", 0, 0.06, 0.012), [fem ? 0.158 : 0.195, 0.12, 0.135], sh, 0.07),
    ell(P("chest2", 0, 0.02, -0.004), [fem ? 0.17 : 0.21, 0.112, 0.135], sh, 0.07),
    cone(P("chest2", 0.03, 0.11, -0.02), P("chest2", 0.17, 0.08, -0.01), 0.05, 0.045, sh, 0.06),
    cone(P("chest2", -0.03, 0.11, -0.02), P("chest2", -0.17, 0.08, -0.01), 0.05, 0.045, sh, 0.06),
  );
  if (fem) c.torso.push(ell(P("chest2", 0.058, -0.045, 0.075), [0.062, 0.058, 0.058], sh, 0.05), ell(P("chest2", -0.058, -0.045, 0.075), [0.062, 0.058, 0.058], sh, 0.05));
  else c.torso.push(ell(P("chest2", 0.07, -0.025, 0.085), [0.08, 0.058, 0.05], sh, 0.05), ell(P("chest2", -0.07, -0.025, 0.085), [0.08, 0.058, 0.05], sh, 0.05));
  // gola da camisa e pescoço com o músculo lateral (esternocleidomastoideo)
  c.torso.push(
    paint(ring(P("chest2", 0, 0.12, 0.0), 0.075, 0.014, shade(sh, 0.8), 0, { sz: 1.1 })),
    cone(P("neck", 0, -0.03), P("neck2", 0, 0.05, 0.008), fem ? 0.046 : 0.056, fem ? 0.041 : 0.05, a.skin, 0.035),
    cone(P("neck", 0.035, -0.03, 0.02), P("neck2", 0.0, 0.03, 0.045), 0.018, 0.014, a.skin, 0.03),
    cone(P("neck", -0.035, -0.03, 0.02), P("neck2", 0.0, 0.03, 0.045), 0.018, 0.014, a.skin, 0.03),
  );
  // braço: manga curta, bíceps/tríceps, cotovelo e antebraço afunilando até o punho
  const ak = fem ? 0.82 : 1;
  c.arm.push(
    ell(P("upperArmL", 0.004, -0.035), [0.06 * ak, 0.088, 0.062 * ak], sh, 0.045),
    cone(P("upperArmL", 0, -0.02), P("upperArmL2", 0, -0.04), 0.058 * ak, 0.054 * ak, sh, 0.04),
    ell(P("upperArmL", 0, -0.13, 0.018), [0.05 * ak, 0.075, 0.048 * ak], sh, 0.05),
    paint(ring(P("upperArmL2", 0, -0.035), 0.064 * ak, 0.012, shade(sh, 0.8))),
    cone(P("upperArmL2", 0, -0.05), P("foreArmL", 0, 0.0), 0.056 * ak, 0.05 * ak, a.skin, 0.04),
    ell(P("foreArmL", 0, -0.04, 0.01), [0.05 * ak, 0.08, 0.048 * ak], a.skin, 0.05),
    cone(P("foreArmL", 0, -0.02), P("handL", 0, 0.01), 0.048 * ak, 0.034 * ak, a.skin, 0.04),
  );
  // mão: palma, dedos com falanges, polegar
  const hk = fem ? 0.84 : 1;
  c.hand.push(...handPrims(a.skin, hk));
  // pernas: calça com coxa cheia, joelho e panturrilha
  const tk = fem ? 0.9 : 1;
  c.leg.push(
    cone(P("thighL", 0, 0.01), P("thighL2", 0, -0.02), 0.1 * tk, 0.088 * tk, a.pants, 0.04),
    cone(P("thighL2", 0, -0.02), P("shinL", 0, 0.02), 0.088 * tk, 0.068 * tk, a.pants, 0.04),
    ell(P("shinL", 0, 0.0, 0.02), [0.06 * tk, 0.055, 0.055 * tk], a.pants, 0.04),
    ell(P("shinL", 0, -0.11, -0.025), [0.062 * tk, 0.1, 0.06 * tk], a.pants, 0.05),
    cone(P("shinL", 0, -0.04), P("shinL2", 0, -0.08), 0.064 * tk, 0.05 * tk, a.pants, 0.04),
  );
  // pés: sapato simples de pano
  c.foot.push(
    cone(P("shinL2", 0, -0.08), P("footL", 0, 0.03), 0.055 * tk, 0.058 * tk, "#6a5040", 0.03),
    ell(P("footL", 0, -0.005, 0.045), [0.066 * tk, 0.05, 0.115 * tk], "#6a5040", 0.03),
    ell(P("toeL", 0, -0.005, 0.02), [0.06 * tk, 0.042, 0.06 * tk], "#6a5040", 0.03),
    paint(ell(P("footL", 0, -0.055, 0.05), [0.09, 0.014, 0.2], "#3e2a1e")),
  );
}

function handPrims(col: string, hk: number, knuckle?: string): Prim[] {
  const h: Prim[] = [
    box(P("handL", 0, -0.045, 0.012), [0.03 * hk, 0.045 * hk, 0.05 * hk], col, 0.022, [0, 0, 0], 0.02),
    ell(P("fingL1", 0, -0.02, -0.012), [0.03 * hk, 0.028 * hk, 0.036 * hk], col, 0.014),
    ell(P("fingL2", 0, -0.017, -0.012), [0.027 * hk, 0.025 * hk, 0.032 * hk], col, 0.014),
    cone(P("idxL1"), P("idxL2"), 0.019 * hk, 0.017 * hk, col, 0.012),
    cone(P("idxL2"), P("idxL2", 0, -0.03), 0.017 * hk, 0.014 * hk, col, 0.012),
    cone(P("thumbL", 0, 0.01), P("thumbL", 0, -0.035, 0.03), 0.021 * hk, 0.015 * hk, col, 0.014),
  ];
  if (knuckle) h.push(box(P("handL", 0, -0.07, 0.01), [0.036 * hk, 0.02, 0.056 * hk], knuckle, 0.01, [0, 0, 0], 0.008));
  return h;
}

function shade(hex: string, k: number) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(k);
  return "#" + c.getHexString();
}

// ------------------------------------------------------------------ cabeça, rosto, cabelo
function buildHead(c: Ctx) {
  const { a, fem } = c;
  const s = a.skin;
  const lip = shade(s, 0.78);
  // crânio + rosto: maçãs, mandíbula (quadrada no masculino, fina no feminino), queixo,
  // arco das sobrancelhas, nariz com ponte e ponta, orelhas com concha
  c.head.push(
    ell(P("head", 0, 0.148, -0.008), [0.118, 0.128, 0.128], s, 0.03),
    ell(P("head", 0, 0.085, 0.03), [fem ? 0.088 : 0.098, 0.09, 0.095], s, 0.06),
    fem
      ? ell(P("head", 0, 0.035, 0.068), [0.042, 0.035, 0.045], s, 0.05)
      : box(P("head", 0, 0.04, 0.055), [0.064, 0.038, 0.058], s, 0.032, [0.15, 0, 0], 0.05),
    ell(P("head", 0.058, 0.108, 0.082), [0.034, 0.026, 0.03], s, 0.04),
    ell(P("head", -0.058, 0.108, 0.082), [0.034, 0.026, 0.03], s, 0.04),
    cone(P("head", 0, 0.148, 0.122), P("head", 0, 0.092, 0.148), 0.012, fem ? 0.013 : 0.016, s, 0.02),
    ell(P("head", 0, 0.09, 0.146), [fem ? 0.016 : 0.02, 0.015, 0.014], s, 0.015),
    ell(P("head", 0.116, 0.112, -0.005), [0.016, 0.034, 0.026], s, 0.02),
    ell(P("head", -0.116, 0.112, -0.005), [0.016, 0.034, 0.026], s, 0.02),
    carve(ell(P("head", 0.128, 0.11, 0.0), [0.008, 0.02, 0.014], s)),
    carve(ell(P("head", -0.128, 0.11, 0.0), [0.008, 0.02, 0.014], s)),
    paint(ell(P("head", 0, 0.062, 0.128), [0.028, 0.008, 0.02], lip)),
  );
  if (!fem) c.head.push(ell(P("head", 0, 0.158, 0.11), [0.085, 0.018, 0.028], s, 0.03));
  if (fem) c.head.push(paint(ell(P("head", 0.058, 0.098, 0.1), [0.024, 0.014, 0.02], "#f0a090")), paint(ell(P("head", -0.058, 0.098, 0.1), [0.024, 0.014, 0.02], "#f0a090")));
  if (c.hideBeard) return;
  const h = a.hair1;
  if (a.beard === "short") {
    // barba rente que acompanha a mandíbula + bigode
    c.head.push(
      box(P("head", 0, 0.032, 0.06), [0.07, 0.04, 0.062], h, 0.035, [0.15, 0, 0], 0.04),
      paint(ell(P("head", 0, 0.065, 0.06), [0.108, 0.045, 0.085], h)),
      cone(P("head", 0.035, 0.076, 0.138), P("head", -0.035, 0.076, 0.138), 0.01, 0.01, h, 0.01),
    );
  } else if (a.beard === "big") {
    c.head.push(
      ell(P("head", 0, 0.025, 0.07), [0.105, 0.075, 0.072], h, 0.04),
      cone(P("head", 0, 0.0, 0.09), P("head", 0, -0.12, 0.1), 0.07, 0.022, h, 0.04),
      cone(P("head", 0.04, 0.077, 0.14), P("head", 0.08, 0.05, 0.13), 0.013, 0.008, h, 0.01),
      cone(P("head", -0.04, 0.077, 0.14), P("head", -0.08, 0.05, 0.13), 0.013, 0.008, h, 0.01),
      paint(cone(P("head", 0, -0.02, 0.15), P("head", 0, -0.1, 0.13), 0.012, 0.01, "#f2bd3e", 0)),
    );
  } else if (a.beard === "long") {
    c.head.push(
      ell(P("head", 0, 0.03, 0.07), [0.105, 0.07, 0.07], h, 0.04),
      cone(P("head", 0, 0.0, 0.09), P("head", 0, -0.26, 0.12), 0.08, 0.02, h, 0.04),
      cone(P("head", 0.03, 0.08, 0.14), P("head", 0.1, 0.05, 0.12), 0.016, 0.006, h, 0.01),
      cone(P("head", -0.03, 0.08, 0.14), P("head", -0.1, 0.05, 0.12), 0.016, 0.006, h, 0.01),
    );
  }
}

function buildHair(c: Ctx) {
  const { a } = c;
  const h = a.hair1, l = a.hair2;
  if (c.hideHair || a.hair === "none") return;
  if (a.hair === "short") {
    c.hat.push(ell(P("head", 0, 0.18, -0.02), [0.126, 0.1, 0.134], h, 0.03), paint(ell(P("head", -0.03, 0.26, 0.03), [0.06, 0.025, 0.08], l)));
    return;
  }
  // calota que acompanha o crânio, deixando testa e têmporas
  c.hat.push(ell(P("head", 0, 0.165, -0.02), [0.128, 0.124, 0.138], h, 0.03), ell(P("head", 0, 0.12, -0.062), [0.126, 0.1, 0.106], h, 0.04));
  if (a.hair === "swept") {
    // mechas penteadas pra trás, cada uma um fuso que afina — com repartido e franja
    for (const x of [-0.1, -0.05, 0, 0.05, 0.1]) c.hat.push(cone(P("head", x * 0.8, 0.228, 0.098), P("head", x * 0.8, 0.17 - Math.abs(x) * 0.3, -0.14), 0.022 + (0.1 - Math.abs(x)) * 0.06, 0.02, h, 0.035));
    // vãos entre as mechas (linhas escuras) e brilho em faixa — o cabelo lê como fios penteados
    for (const x of [-0.075, -0.025, 0.025, 0.075]) c.hat.push(paint(cone(P("head", x * 0.8, 0.29, 0.1), P("head", x * 1.2, 0.25, -0.2), 0.007, 0.005, shade(h, 0.62), 0)));
    c.hat.push(
      cone(P("head", 0.03, 0.265, 0.11), P("head", 0.085, 0.19, 0.142), 0.032, 0.008, h, 0.02),
      cone(P("head", 0.115, 0.2, 0.05), P("head", 0.12, 0.12, 0.06), 0.03, 0.01, h, 0.02),
      cone(P("head", -0.115, 0.2, 0.05), P("head", -0.12, 0.12, 0.06), 0.03, 0.01, h, 0.02),
      paint(cone(P("head", -0.04, 0.285, 0.06), P("head", -0.05, 0.27, -0.08), 0.014, 0.01, l, 0)),
      paint(cone(P("head", 0.03, 0.27, 0.08), P("head", 0.05, 0.25, -0.1), 0.012, 0.01, shade(h, 0.7), 0)),
    );
  } else if (a.hair === "wild") {
    for (let i = 0; i < 11; i++) {
      const t = (i / 10) * Math.PI;
      c.hat.push(cone(P("head", Math.cos(t) * 0.1, 0.17, -0.03 - Math.sin(t) * 0.04), P("head", Math.cos(t) * 0.21, 0.02 - Math.sin(t) * 0.04, -0.1 - Math.sin(t) * 0.1), 0.05, 0.01, h, 0.03));
    }
    for (const x of [-0.07, 0, 0.07]) c.hat.push(cone(P("head", x, 0.26, 0.06), P("head", x * 1.4, 0.32, -0.04), 0.04, 0.008, h, 0.03));
    c.hat.push(paint(ell(P("head", -0.04, 0.26, 0.0), [0.08, 0.03, 0.1], l)));
    for (let i = 0; i < 10; i++) {
      const t = ((i + 0.5) / 10) * Math.PI;
      c.hat.push(paint(cone(P("head", Math.cos(t) * 0.12, 0.2, -0.03 - Math.sin(t) * 0.05), P("head", Math.cos(t) * 0.22, 0.0 - Math.sin(t) * 0.04, -0.11 - Math.sin(t) * 0.1), 0.008, 0.005, shade(h, 0.6), 0)));
    }
  } else if (a.hair === "braid") {
    // franja repartida que emoldura o rosto
    for (const x of [-0.09, -0.035, 0.03, 0.08]) c.hat.push(cone(P("head", x * 0.9, 0.25, 0.1), P("head", x * 1.35, 0.16, 0.135), 0.036, 0.008, h, 0.02));
    for (const x of [-0.06, 0.0, 0.055]) c.hat.push(paint(cone(P("head", x, 0.31, 0.0), P("head", x * 1.3, 0.24, -0.15), 0.007, 0.005, shade(h, 0.65), 0)));
    c.hat.push(paint(ell(P("head", 0.04, 0.27, 0.03), [0.05, 0.022, 0.09], l)));
  }
}

function buildHairChains(c: Ctx, out: Geo[]) {
  const { a } = c;
  const h = a.hair1;
  const tailOk = !c.hideTail && (a.hair === "swept" || a.hair === "braid");
  if (tailOk) {
    const long = a.hair === "braid";
    const tail: Prim[] = [
      cone(P("hairB1", 0, 0.02, 0.02), P("hairB2"), long ? 0.04 : 0.045, long ? 0.036 : 0.038, h, 0.03),
      cone(P("hairB2"), P("hairB3"), long ? 0.036 : 0.038, 0.03, h, 0.03),
      cone(P("hairB3"), P("hairB3", 0, long ? -0.12 : -0.06, long ? -0.06 : -0.08), 0.03, 0.006, h, 0.03),
      ring(P("hairB1", 0, 0.0, 0.01), 0.04, 0.012, "#f2bd3e", 0.005, { sz: 1 }),
    ];
    if (long) for (const k of [0.3, 0.6]) tail.push(ring(P("hairB2", 0, -0.066 * k * 2, -0.088 * k * 2), 0.036, 0.012, h, 0.004));
    out.push(skin(sculpt(tail, 0.011), ["head", "hairB1", "hairB2", "hairB3"], null, 6));
  }
  if (!c.hideLocks && a.hair !== "none" && a.hair !== "short") {
    const lock: Prim[] = [cone(P("hairSL1", 0, 0.03, 0), P("hairSL2"), 0.028, 0.022, h, 0.02), cone(P("hairSL2"), P("hairSL2", 0, -0.06, 0.01), 0.022, 0.004, h, 0.02)];
    sculptBoth(out, lock, ["head", "hairSL1", "hairSL2"], 0.01);
  }
}

// ------------------------------------------------------------------ itens
const tabard = (c: Ctx, main: string, dark: string, trim: string, emblem: string | null, len = 0.36) => {
  const hipY = restHead("hips").y;
  c.cloth.push(skin(panelCloth([0, hipY - 0.01, 0.168], 0.22, len, 1, main, trim, emblem, 0.9, 2.5), ["hips", "tabardF1", "tabardF2"], null, 6));
  c.cloth.push(skin(panelCloth([0, hipY - 0.01, -0.168], 0.24, len, -1, dark, trim, null, 0.9, 2.5), ["hips", "tabardB1", "tabardB2"], null, 6));
};
const belt = (c: Ctx, strap: string, buckle: string, r = 0.172) => {
  c.torso.push(
    ring(P("spine", 0, -0.04), r, 0.03, strap, 0.008, { sz: 0.8 }),
    box(P("spine", 0, -0.04, r * 0.8 + 0.006), [0.04, 0.034, 0.012], buckle, 0.009, [0, 0, 0], 0.006),
    paint(box(P("spine", 0, -0.04, r * 0.8 + 0.02), [0.022, 0.016, 0.02], strap, 0.004)),
  );
};

// peitoral de placas: dois volumes abaulados com quilha central, lâminas na cintura
// (faulds) e gorjal — tudo com borda dourada
function plateChest(c: Ctx, M: typeof STEEL, emblem: string, holy: boolean) {
  c.torso.push(
    ell(P("chest", 0, 0.065, 0.028), [0.222, 0.135, 0.158], M.m, 0.035),
    ell(P("chest2", 0, 0.02, 0.012), [0.236, 0.122, 0.158], M.m, 0.035),
    box(P("chest", 0, 0.06, 0.16), [0.012, 0.12, 0.024], M.l, 0.01, [0.28, 0, 0], 0.03),
    ring(P("neck", 0, -0.025), 0.086, 0.034, M.d, 0.01, { sz: 0.94 }),
    paint(ell(P("chest", 0, -0.066, 0.1), [0.25, 0.013, 0.12], M.gold)),
    paint(ell(P("chest2", 0, 0.105, 0.12), [0.2, 0.012, 0.08], M.gold)),
    paint(cone(P("chest2", 0.2, 0.06, 0.05), P("chest", 0.2, -0.05, 0.05), 0.012, 0.012, M.goldD, 0)),
    paint(cone(P("chest2", -0.2, 0.06, 0.05), P("chest", -0.2, -0.05, 0.05), 0.012, 0.012, M.goldD, 0)),
  );
  for (let i = 0; i < 3; i++) {
    const y = 0.05 - i * 0.055;
    c.torso.push(ell(P("spine2", 0, y, 0.01), [0.178 + i * 0.006, 0.036, 0.14 + i * 0.004], i % 2 ? M.d : M.m, 0.006));
  }
  if (holy) {
    c.torso.push(
      paint(ell(P("chest2", 0, 0.0, 0.17), [0.1, 0.1, 0.07], M.gold)),
      paint(ell(P("chest2", 0, 0.0, 0.18), [0.05, 0.05, 0.07], M.m)),
      paint(ell(P("chest2", 0, 0.0, 0.185), [0.026, 0.026, 0.07], emblem)),
    );
  } else {
    c.torso.push(
      ell(P("chest2", 0, 0.0, 0.165), [0.05, 0.055, 0.03], M.gold, 0.01),
      ell(P("chest2", 0, 0.0, 0.18), [0.026, 0.03, 0.02], emblem, 0.006),
    );
  }
  belt(c, LEATHER.d, M.gold, 0.176);
  // mangas de cota de malha
  c.arm.push(
    cone(P("upperArmL", 0, -0.01), P("upperArmL2", 0, -0.06), 0.076, 0.066, "#8d96a6", 0.02),
    paint(ring(P("upperArmL2", 0, -0.055), 0.07, 0.012, "#6a7282")),
  );
}

const ITEM_LIST: Item[] = [
  // ---------------- cabeça
  {
    id: "elmo-cavaleiro", name: "Elmo do Cavaleiro", slot: "head", rarity: "raro", def: 6, hides: { hair: true, tail: true, locks: true },
    build: (c) => {
      // bacinete aberto: cúpula, abertura do rosto recortada, protetor nasal e de bochecha
      c.hat.push(
        ell(P("head", 0, 0.17, -0.01), [0.148, 0.155, 0.158], STEEL.m, 0.02),
        box(P("head", 0, 0.29, 0.0), [0.012, 0.03, 0.14], STEEL.l, 0.01, [0, 0, 0], 0.02),
        carve(ell(P("head", 0, 0.085, 0.15), [0.092, 0.105, 0.1], STEEL.m), 0.01),
        box(P("head", 0, 0.13, 0.15), [0.013, 0.05, 0.012], STEEL.d, 0.008, [0.1, 0, 0], 0.006),
        paint(ring(P("head", 0, 0.2, -0.01), 0.152, 0.016, STEEL.gold, 0, { sz: 1.04 })),
        paint(ell(P("head", 0, 0.205, 0.15), [0.028, 0.03, 0.03], "#c8303c")),
        cone(P("head", 0, 0.33, -0.05), P("head", 0, 0.28, -0.24), 0.035, 0.012, "#c8303c", 0.03),
      );
    },
  },
  {
    id: "elmo-sagrado", name: "Elmo Alado Sagrado", slot: "head", rarity: "épico", def: 8, hides: { hair: true, tail: true, locks: true },
    build: (c) => {
      c.hat.push(
        ell(P("head", 0, 0.19, -0.01), [0.152, 0.122, 0.158], HOLY.m, 0.02),
        cone(P("head", 0.12, 0.17, 0.04), P("head", 0.112, 0.04, 0.07), 0.035, 0.028, HOLY.m, 0.02),
        cone(P("head", -0.12, 0.17, 0.04), P("head", -0.112, 0.04, 0.07), 0.035, 0.028, HOLY.m, 0.02),
        paint(ring(P("head", 0, 0.2, -0.01), 0.15, 0.016, HOLY.gold, 0, { sz: 1.04 })),
        paint(ell(P("head", 0, 0.24, 0.15), [0.03, 0.04, 0.03], "#3ab8ff")),
      );
      // asas: penas em leque, cada uma um fuso achatado
      for (const s of [1, -1]) for (let i = 0; i < 4; i++) {
        const t = i / 3;
        c.hat.push(cone(P("head", s * 0.14, 0.22, -0.02), P("head", s * (0.2 + t * 0.03), 0.3 + t * 0.06, -0.08 - t * 0.09), 0.024, 0.006, i % 2 ? HOLY.gold : HOLY.l, 0.01, { sz: 0.5 }));
      }
    },
  },
  {
    id: "elmo-chifres", name: "Elmo de Chifres", slot: "head", rarity: "raro", def: 5, hides: { hair: true },
    build: (c) => {
      // cabelo escapando por baixo do elmo, atrás e dos lados
      if (c.a.hair !== "none")
        for (let i = 0; i < 9; i++) {
          const t = (i / 8) * Math.PI;
          c.hat.push(cone(P("head", Math.cos(t) * 0.11, 0.16, -0.04 - Math.sin(t) * 0.05), P("head", Math.cos(t) * 0.2, 0.0 - Math.sin(t) * 0.04, -0.1 - Math.sin(t) * 0.1), 0.045, 0.01, c.a.hair1, 0.03));
        }
      c.hat.push(ell(P("head", 0, 0.215, -0.01), [0.148, 0.1, 0.152], "#a4a6b4", 0.02), paint(ring(P("head", 0, 0.19, -0.01), 0.15, 0.016, "#5a5a66", 0, { sz: 1.03 })));
      for (let i = 0; i < 6; i++) c.hat.push(paint(ell(P("head", Math.sin((i / 5) * Math.PI - Math.PI / 2) * 0.13, 0.2, Math.cos((i / 5) * Math.PI - Math.PI / 2) * 0.13), [0.012, 0.012, 0.012], "#d8d0c0")));
      for (const s of [1, -1]) {
        c.hat.push(cone(P("head", s * 0.13, 0.22, 0), P("head", s * 0.24, 0.27, 0.02), 0.04, 0.03, "#e8dcc0", 0.02));
        c.hat.push(cone(P("head", s * 0.24, 0.27, 0.02), P("head", s * 0.27, 0.4, 0.07), 0.03, 0.005, "#e8dcc0", 0.02));
        c.hat.push(paint(ring(P("head", s * 0.2, 0.25, 0.01), 0.035, 0.008, "#8a6a4a")));
      }
    },
  },
  {
    id: "gorro-couro", name: "Gorro de Couro", slot: "head", rarity: "comum", def: 1, hides: { hair: true, locks: false },
    build: (c) => {
      // gorro de couro costurado, com aba curta e protetores de orelha amarrados
      const L = "#7a5434", D = "#5a3a22", S = "#c8a070";
      c.hat.push(
        ell(P("head", 0, 0.2, -0.015), [0.152, 0.118, 0.158], L, 0.02),
        paint(ring(P("head", 0, 0.165, -0.01), 0.153, 0.018, D, 0, { sz: 1.04 })),
        paint(box(P("head", 0, 0.3, -0.01), [0.008, 0.012, 0.15], S, 0.004, [0, 0, 0], 0.01)),
        box(P("head", 0, 0.165, 0.15), [0.11, 0.012, 0.035], D, 0.006, [-0.25, 0, 0], 0.008),
      );
      for (const s of [1, -1]) c.hat.push(box(P("head", s * 0.145, 0.09, -0.01), [0.018, 0.075, 0.06], L, 0.012, [0, 0, s * 0.12], 0.015), paint(ell(P("head", s * 0.155, 0.04, 0.0), [0.012, 0.012, 0.012], S)));
    },
  },
  {
    id: "capuz-cacador", name: "Capuz do Caçador", slot: "head", rarity: "comum", def: 2, hides: { hair: true, locks: false },
    build: (c) => {
      c.hat.push(
        ell(P("head", 0, 0.17, -0.02), [0.165, 0.165, 0.168], "#3a8a52", 0.03),
        carve(ell(P("head", 0, 0.11, 0.1), [0.12, 0.13, 0.1], "#3a8a52"), 0.0),
        cone(P("head", 0, 0.24, -0.12), P("head", 0, 0.05, -0.24), 0.07, 0.02, "#3a8a52", 0.04),
        paint(ring(P("head", 0, 0.12, 0.1), 0.12, 0.012, "#d8b070", 0, { sz: 0.6 })),
      );
    },
  },
  {
    id: "chapeu-arcano", name: "Chapéu Arcano", slot: "head", rarity: "raro", def: 2, atk: 3, hides: { hair: true, tail: true },
    build: (c) => {
      c.hat.push(
        ring(P("head", 0, 0.22, -0.01), 0.2, 0.028, "#4a3aa8", 0.02, { sz: 1 }),
        cone(P("head", 0, 0.22, -0.01), P("head", 0.04, 0.5, -0.06), 0.15, 0.05, "#4a3aa8", 0.04),
        cone(P("head", 0.04, 0.5, -0.06), P("head", 0.14, 0.6, -0.16), 0.05, 0.008, "#4a3aa8", 0.03),
        paint(ring(P("head", 0, 0.27, -0.015), 0.135, 0.022, "#f2c84a", 0)),
        paint(ell(P("head", 0.06, 0.34, 0.1), [0.03, 0.03, 0.04], "#5ae0ff")),
      );
      if (c.a.hair !== "none") {
        c.hat.push(cone(P("head", 0.12, 0.18, -0.02), P("head", 0.13, 0.02, -0.04), 0.05, 0.02, c.a.hair1, 0.03), cone(P("head", -0.12, 0.18, -0.02), P("head", -0.13, 0.02, -0.04), 0.05, 0.02, c.a.hair1, 0.03));
      }
    },
  },
  {
    id: "tiara", name: "Tiara de Ouro", slot: "head", rarity: "raro", def: 1, atk: 2,
    build: (c) => {
      c.hat.push(ring(P("head", 0, 0.2, 0.0), 0.142, 0.012, "#f2bd3e", 0.006, { sz: 1.05 }), ell(P("head", 0, 0.23, 0.145), [0.022, 0.03, 0.014], "#f2bd3e", 0.006), ell(P("head", 0, 0.23, 0.155), [0.012, 0.016, 0.01], "#5ae0ff", 0));
    },
  },

  // ---------------- peito
  { id: "couraca-cavaleiro", name: "Couraça do Cavaleiro", slot: "chest", rarity: "raro", def: 14, build: (c) => { plateChest(c, STEEL, "#c8303c", false); tabard(c, "#2f5fd0", "#1f3c8e", "#f2bd3e", "#f2bd3e"); } },
  { id: "couraca-sagrada", name: "Couraça Sagrada", slot: "chest", rarity: "épico", def: 18, build: (c) => { plateChest(c, HOLY, "#3ab8ff", true); tabard(c, "#f4f0e8", "#cfc6b4", "#ffcc44", "#3ab8ff", 0.4); } },
  {
    id: "gibao-couro", name: "Gibão de Couro", slot: "chest", rarity: "comum", def: 8,
    build: (c) => {
      const f = c.fem ? 0.86 : 1;
      c.torso.push(
        ell(P("spine", 0, 0.035, 0.012), [0.138 * f, 0.1, 0.122], LEATHER.m, 0.05),
        ell(P("spine2", 0, 0.04, 0.012), [0.145 * f, 0.092, 0.125], LEATHER.m, 0.05),
        ell(P("chest", 0, 0.055, 0.02), [0.18 * f, 0.122, 0.142], "#3a8a4a", 0.05),
        ell(P("chest2", 0, 0.012, 0.008), [0.198 * f, 0.114, 0.142], "#3a8a4a", 0.05),
        box(P("spine2", 0, 0.03, 0.112), [0.1 * f, 0.09, 0.03], LEATHER.d, 0.02, [0.12, 0, 0], 0.02),
        paint(cone(P("spine2", 0, 0.11, 0.14), P("spine", 0, -0.02, 0.13), 0.005, 0.005, LEATHER.stitch, 0)),
        paint(cone(P("chest2", 0.13, 0.1, 0.1), P("spine2", -0.11, -0.02, 0.12), 0.01, 0.01, LEATHER.d, 0)),
        // aljava nas costas
        cone(P("chest2", -0.06, 0.12, -0.15), P("spine", 0.06, -0.05, -0.18), 0.045, 0.04, LEATHER.d, 0.01),
        cone(P("chest2", -0.075, 0.16, -0.14), P("chest2", -0.09, 0.24, -0.13), 0.012, 0.012, "#f2ece0", 0.0),
        cone(P("chest2", -0.04, 0.16, -0.15), P("chest2", -0.05, 0.25, -0.14), 0.012, 0.012, "#c8303c", 0.0),
      );
      if (c.fem) c.torso.push(ell(P("chest2", 0.058, -0.045, 0.08), [0.064, 0.06, 0.06], "#3a8a4a", 0.04), ell(P("chest2", -0.058, -0.045, 0.08), [0.064, 0.06, 0.06], "#3a8a4a", 0.04));
      belt(c, LEATHER.d, "#d8b070", c.fem ? 0.15 : 0.168);
      c.arm.push(
        cone(P("upperArmL", 0, -0.01), P("upperArmL2", 0, -0.06), 0.064 * f, 0.058 * f, "#3a8a4a", 0.02),
        paint(ring(P("upperArmL", 0, 0.0), 0.062 * f, 0.009, "#2a6a38")),
        ring(P("upperArmL2", 0, -0.062), 0.06 * f, 0.013, "#2a6a38", 0.006),
      );
      c.torso.push(
        paint(cone(P("chest2", 0, 0.1, 0.13), P("chest", 0, -0.02, 0.15), 0.012, 0.012, "#2a6a38", 0)),
        paint(cone(P("chest2", 0.02, 0.06, 0.15), P("chest2", -0.02, 0.03, 0.152), 0.004, 0.004, LEATHER.stitch, 0)),
        paint(cone(P("chest2", -0.02, 0.06, 0.15), P("chest2", 0.02, 0.03, 0.152), 0.004, 0.004, LEATHER.stitch, 0)),
        paint(cone(P("chest", 0.02, 0.1, 0.155), P("chest", -0.02, 0.07, 0.157), 0.004, 0.004, LEATHER.stitch, 0)),
        paint(cone(P("chest", -0.02, 0.1, 0.155), P("chest", 0.02, 0.07, 0.157), 0.004, 0.004, LEATHER.stitch, 0)),
        ring(P("chest2", 0, 0.115, 0.0), 0.08, 0.016, LEATHER.m, 0.01, { sz: 1.12 }),
        // o gibão cobre os ombros (trapézio) e o peito de cima: a manga nasce da mesma peça
        ell(P("chest2", 0, 0.055, 0.0), [0.205 * f, 0.085, 0.14], "#3a8a4a", 0.05),
        cone(P("chest2", 0.03, 0.115, -0.02), P("chest2", 0.18, 0.085, -0.01), 0.058, 0.052, "#3a8a4a", 0.05),
        cone(P("chest2", -0.03, 0.115, -0.02), P("chest2", -0.18, 0.085, -0.01), 0.058, 0.052, "#3a8a4a", 0.05),
        // decote em V mostrando a camisa
        paint(cone(P("chest2", 0.05, 0.11, 0.1), P("chest2", 0, 0.02, 0.14), 0.022, 0.01, c.a.shirt, 0)),
        paint(cone(P("chest2", -0.05, 0.11, 0.1), P("chest2", 0, 0.02, 0.14), 0.022, 0.01, c.a.shirt, 0)),
      );
      const hipY = restHead("hips").y;
      c.cloth.push(skin(panelCloth([0, hipY - 0.02, 0.152], 0.2, 0.26, 1, LEATHER.m, LEATHER.stitch, null, 1.0, 2.5), ["hips", "tabardF1", "tabardF2"], null, 6));
      c.cloth.push(skin(panelCloth([0, hipY - 0.02, -0.152], 0.22, 0.26, -1, LEATHER.d, LEATHER.stitch, null, 1.0, 2.5), ["hips", "tabardB1", "tabardB2"], null, 6));
    },
  },
  {
    id: "arnes-guerreiro", name: "Arnês do Bárbaro", slot: "chest", rarity: "comum", def: 5, atk: 4,
    build: (c) => {
      // peito nu com músculos marcados + tiras de couro em X e tatuagens
      const s = c.a.skin;
      c.torso.push(
        ell(P("spine", 0, 0.035, 0.01), [0.15, 0.1, 0.12], s, 0.06),
        ell(P("spine2", 0, 0.04, 0.014), [0.163, 0.09, 0.128], s, 0.06),
        ell(P("chest", 0, 0.06, 0.028), [0.218, 0.128, 0.152], s, 0.06),
        ell(P("chest2", 0, 0.0, 0.018), [0.232, 0.12, 0.148], s, 0.06),
        ell(P("chest2", -0.078, -0.01, 0.11), [0.078, 0.062, 0.05], s, 0.04),
        ell(P("chest2", 0.078, -0.01, 0.11), [0.078, 0.062, 0.05], s, 0.04),
        box(P("spine2", 0.035, 0.03, 0.125), [0.03, 0.028, 0.012], s, 0.012, [0, 0, 0], 0.03),
        box(P("spine2", -0.035, 0.03, 0.125), [0.03, 0.028, 0.012], s, 0.012, [0, 0, 0], 0.03),
        box(P("spine", 0.035, 0.06, 0.12), [0.028, 0.026, 0.012], s, 0.012, [0, 0, 0], 0.03),
        box(P("spine", -0.035, 0.06, 0.12), [0.028, 0.026, 0.012], s, 0.012, [0, 0, 0], 0.03),
        cone(P("chest2", 0.19, 0.08, 0.02), P("spine", -0.15, 0.0, 0.02), 0.028, 0.028, LEATHER.d, 0.01, { sz: 1 }),
        cone(P("chest2", -0.19, 0.08, 0.02), P("spine", 0.15, 0.0, 0.02), 0.028, 0.028, LEATHER.d, 0.01, { sz: 1 }),
        ell(P("spine2", 0, -0.02, 0.15), [0.035, 0.035, 0.02], "#d8d0c0", 0.006),
        paint(cone(P("chest2", 0.09, 0.02, 0.15), P("chest", 0.05, 0.0, 0.17), 0.012, 0.01, "#3a6ad8", 0)),
        paint(cone(P("chest2", -0.09, 0.02, 0.15), P("chest", -0.05, 0.0, 0.17), 0.012, 0.01, "#3a6ad8", 0)),
      );
      belt(c, LEATHER.d, "#d8d0c0", 0.17);
      c.arm.push(cone(P("upperArmL", 0, -0.01), P("upperArmL2", 0, -0.05), 0.08, 0.068, s, 0.04), paint(ring(P("upperArmL2", 0, -0.02), 0.075, 0.012, "#3a6ad8")));
      const hipY = restHead("hips").y;
      c.cloth.push(skin(panelCloth([0, hipY - 0.02, 0.16], 0.26, 0.34, 1, LEATHER.m, "#6a4a2a", null, 0.9, 2.5), ["hips", "tabardF1", "tabardF2"], null, 6));
      c.cloth.push(skin(panelCloth([0, hipY - 0.02, -0.16], 0.28, 0.34, -1, LEATHER.d, "#6a4a2a", null, 0.9, 2.5), ["hips", "tabardB1", "tabardB2"], null, 6));
    },
  },
  {
    id: "robe-arcano", name: "Robe Arcano", slot: "chest", rarity: "raro", def: 4, atk: 8,
    build: (c) => {
      const cl = "#5a44c8", cd = "#3a2a90", tr = "#f2c84a";
      c.longSkirt = true;
      c.torso.push(
        ell(P("spine", 0, 0.04, 0.01), [0.16, 0.1, 0.13], cl, 0.06),
        ell(P("spine2", 0, 0.04, 0.01), [0.165, 0.09, 0.13], cl, 0.06),
        ell(P("chest", 0, 0.05, 0.02), [0.205, 0.122, 0.145], cl, 0.06),
        ell(P("chest2", 0, 0.01, 0.01), [0.218, 0.112, 0.142], cl, 0.06),
        ring(P("neck", 0, -0.01), 0.09, 0.04, cd, 0.02, { sz: 0.92 }),
        paint(cone(P("chest2", 0, 0.1, 0.145), P("spine", 0, -0.06, 0.135), 0.03, 0.04, tr, 0, { sz: 0.5 })),
        ring(P("spine", 0, -0.02), 0.165, 0.03, tr, 0.012, { sz: 0.8 }),
        box(P("spine", 0.06, -0.04, 0.142), [0.026, 0.06, 0.01], tr, 0.008, [0, 0, 0.1], 0.006),
        paint(ell(P("chest2", 0, 0.0, 0.15), [0.03, 0.03, 0.04], "#5ae0ff")),
      );
      // manga larga que abre no antebraço
      c.arm.push(
        cone(P("upperArmL", 0, -0.01), P("upperArmL2", 0, -0.06), 0.074, 0.066, cl, 0.03),
        cone(P("upperArmL2", 0, -0.06), P("foreArmL", 0, 0.0), 0.066, 0.06, cl, 0.03),
        cone(P("foreArmL", 0, 0.0), P("foreArmL2", 0, -0.08), 0.062, 0.11, cl, 0.03),
        carve(cone(P("foreArmL2", 0, -0.02), P("foreArmL2", 0, -0.12), 0.07, 0.1, cl), 0.01),
        paint(ring(P("foreArmL2", 0, -0.065), 0.105, 0.016, tr)),
      );
      const hipY = restHead("hips").y;
      c.cloth.push(skin(sculpt([cone(P("hips", 0, 0.02), P("hips", 0, -0.42), 0.18, 0.25, cd, 0.03, { sz: 0.85 })], 0.022), ["hips", "thighL", "thighR"], null, 3));
      c.cloth.push(skin(panelCloth([0, hipY + 0.03, 0.15], 0.42, 0.86, 1, cl, tr, null, 1.3, 3, false), ["hips", "tabardF1", "tabardF2"], null, 6));
      c.cloth.push(skin(panelCloth([0, hipY + 0.03, -0.15], 0.44, 0.86, -1, cd, tr, null, 1.3, 3, false), ["hips", "tabardB1", "tabardB2"], null, 6));
    },
  },

  // ---------------- ombros
  {
    id: "ombreiras-aco", name: "Ombreiras de Aço", slot: "shoulders", rarity: "raro", def: 6,
    build: (c) => pauldron(c, STEEL, 1, "#c8303c"),
  },
  {
    id: "ombreiras-sagradas", name: "Ombreiras Sagradas", slot: "shoulders", rarity: "épico", def: 8,
    build: (c) => {
      pauldron(c, HOLY, 1.12, "#3ab8ff");
      c.pad.push(ell(P("padL", -0.01, 0.065, -0.02), [0.07, 0.045, 0.1], HOLY.gold, 0.02), paint(ell(P("padL", -0.01, 0.1, -0.02), [0.04, 0.02, 0.08], HOLY.m)));
    },
  },
  {
    id: "ombreiras-couro", name: "Ombreiras de Couro", slot: "shoulders", rarity: "comum", def: 3,
    build: (c) => {
      c.pad.push(
        ell(P("padL", 0.0, -0.005, 0), [0.08, 0.045, 0.09], LEATHER.m, 0.015),
        carve(ell(P("padL", 0.0, -0.045, 0), [0.075, 0.05, 0.085], LEATHER.m), 0.01),
        ell(P("padL", 0.03, -0.045, 0), [0.07, 0.03, 0.085], LEATHER.d, 0.012),
        paint(ell(P("padL", 0.0, 0.0, 0), [0.095, 0.01, 0.105], LEATHER.stitch)),
      );
    },
  },
  {
    id: "manto-pele", name: "Manto de Pele", slot: "shoulders", rarity: "comum", def: 4,
    build: (c) => {
      const fur = "#8a6440", furL = "#b08a5e";
      c.torso.push(ell(P("chest2", 0, 0.12, -0.02), [0.25, 0.08, 0.17], fur, 0.04), paint(ell(P("chest2", 0, 0.08, 0.0), [0.27, 0.03, 0.19], shade(fur, 0.75))));
      for (let i = 0; i < 11; i++) {
        const ang = (i / 10) * Math.PI - Math.PI / 2;
        c.torso.push(cone(P("chest2", Math.sin(ang) * 0.22, 0.13, Math.cos(ang) * 0.1 - 0.04), P("chest2", Math.sin(ang) * 0.29, 0.0, Math.cos(ang) * 0.13 - 0.04), 0.04, 0.008, i % 2 ? fur : furL, 0.03));
      }
      c.pad.push(ell(P("padL", 0.0, 0.01, 0), [0.1, 0.06, 0.11], fur, 0.03));
    },
  },
  {
    id: "gola-arcana", name: "Gola Arcana", slot: "shoulders", rarity: "raro", def: 2, atk: 3,
    build: (c) => {
      c.pad.push(ell(P("padL", 0.0, 0.0, 0), [0.11, 0.06, 0.12], "#3a2a90", 0.03), paint(ell(P("padL", 0.02, -0.03, 0), [0.12, 0.012, 0.13], "#f2c84a")));
      c.torso.push(cone(P("chest2", 0, 0.1, -0.08), P("head", 0, 0.1, -0.14), 0.12, 0.14, "#3a2a90", 0.02, { sz: 0.55 }), carve(cone(P("chest2", 0, 0.12, -0.03), P("head", 0, 0.12, -0.08), 0.105, 0.13, "#3a2a90"), 0.01));
    },
  },

  // ---------------- mãos
  {
    id: "manoplas-aco", name: "Manoplas de Aço", slot: "hands", rarity: "raro", def: 5,
    build: (c) => {
      // braçal articulado, cotoveleira com aleta e manopla de dedos em placas
      c.arm.push(
        ell(P("foreArmL", 0, 0.0, -0.012), [0.062, 0.056, 0.066], STEEL.m, 0.015),
        cone(P("foreArmL", 0, 0.03, -0.056), P("foreArmL", 0, -0.04, -0.08), 0.03, 0.006, STEEL.d, 0.01),
        cone(P("foreArmL2", 0, 0.05), P("handL", 0, 0.03), 0.058, 0.07, STEEL.m, 0.015),
        paint(ring(P("foreArmL2", 0, 0.02), 0.068, 0.012, STEEL.gold)),
        paint(ring(P("handL", 0, 0.03), 0.075, 0.01, STEEL.goldD)),
      );
      c.hand.length = 0;
      c.hand.push(...handPrims(STEEL.m, 1.08, STEEL.d));
    },
  },
  {
    id: "bracadeiras-couro", name: "Braçadeiras de Couro", slot: "hands", rarity: "comum", def: 2,
    build: (c) => {
      const k = c.fem ? 0.84 : 1;
      c.arm.push(
        cone(P("foreArmL2", 0, 0.06), P("handL", 0, 0.02), 0.052 * k, 0.06 * k, LEATHER.m, 0.015),
        paint(ring(P("foreArmL2", 0, 0.03), 0.06 * k, 0.008, LEATHER.stitch)),
        paint(ring(P("foreArmL2", 0, -0.04), 0.062 * k, 0.008, LEATHER.stitch)),
      );
      c.hand.length = 0;
      c.hand.push(...handPrims(LEATHER.d, k));
    },
  },
  {
    id: "luvas-seda", name: "Luvas de Seda", slot: "hands", rarity: "raro", def: 1, atk: 3,
    build: (c) => {
      const k = c.fem ? 0.84 : 1;
      c.arm.push(cone(P("foreArmL2", 0, 0.04), P("handL", 0, 0.02), 0.048 * k, 0.058 * k, "#e8e4f4", 0.015), paint(ring(P("handL", 0, 0.025), 0.06 * k, 0.01, "#f2c84a")));
      c.hand.length = 0;
      c.hand.push(...handPrims("#e8e4f4", k));
    },
  },

  // ---------------- pernas
  {
    id: "grevas-aco", name: "Grevas de Aço", slot: "legs", rarity: "raro", def: 7,
    build: (c) => {
      c.leg.push(
        ell(P("thighL", 0, -0.12, 0.035), [0.092, 0.12, 0.072], STEEL.m, 0.012),
        ell(P("shinL", 0, 0.01, 0.05), [0.066, 0.068, 0.05], STEEL.m, 0.012),
        cone(P("shinL", 0.06, 0.02, 0.03), P("shinL", 0.08, 0.06, -0.02), 0.028, 0.006, STEEL.d, 0.01),
        cone(P("shinL", 0, 0.07, 0.08), P("shinL", 0, 0.1, 0.1), 0.028, 0.008, STEEL.gold, 0.01),
        cone(P("shinL", 0, -0.05), P("shinL2", 0, -0.06), 0.07, 0.064, STEEL.m, 0.02),
        box(P("shinL", 0, -0.14, 0.06), [0.012, 0.1, 0.014], STEEL.l, 0.008, [0.08, 0, 0], 0.02),
        paint(ring(P("thighL", 0, -0.22), 0.098, 0.012, STEEL.gold)),
      );
    },
  },
  {
    id: "calca-couro", name: "Calça de Couro", slot: "legs", rarity: "comum", def: 3,
    build: (c) => {
      const tk = c.fem ? 0.9 : 1;
      c.leg.push(
        cone(P("thighL", 0, 0.01), P("thighL2", 0, -0.02), 0.104 * tk, 0.092 * tk, "#7a5a40", 0.03),
        cone(P("thighL2", 0, -0.02), P("shinL", 0, 0.02), 0.092 * tk, 0.072 * tk, "#7a5a40", 0.03),
        ell(P("shinL", 0, 0.0, 0.05), [0.058, 0.06, 0.04], LEATHER.d, 0.012),
        paint(cone(P("thighL", 0.09, 0.0, 0.0), P("shinL", 0.065, 0.02, 0.0), 0.008, 0.008, LEATHER.stitch, 0)),
      );
    },
  },
  {
    id: "perneiras-sagradas", name: "Perneiras Sagradas", slot: "legs", rarity: "épico", def: 9,
    build: (c) => {
      c.leg.push(
        ell(P("thighL", 0, -0.12, 0.035), [0.094, 0.12, 0.074], HOLY.m, 0.012),
        ell(P("shinL", 0, 0.01, 0.05), [0.07, 0.072, 0.052], HOLY.gold, 0.012),
        cone(P("shinL", 0, -0.05), P("shinL2", 0, -0.06), 0.07, 0.064, HOLY.m, 0.02),
        paint(ring(P("thighL", 0, -0.22), 0.1, 0.012, HOLY.gold)),
        paint(ell(P("shinL", 0, 0.01, 0.1), [0.02, 0.02, 0.02], "#3ab8ff")),
      );
    },
  },

  // ---------------- pés
  {
    id: "botas-couro", name: "Botas de Couro", slot: "feet", rarity: "comum", def: 2,
    build: (c) => boot(c, "#7a4e30", LEATHER.m, LEATHER.stitch, false),
  },
  {
    id: "botas-aco", name: "Sabatons de Aço", slot: "feet", rarity: "raro", def: 5,
    build: (c) => {
      boot(c, STEEL.d, STEEL.m, STEEL.gold, false);
      // biqueira em lâminas sobrepostas
      for (let i = 0; i < 3; i++) c.foot.push(box(P("footL", 0, 0.012 - i * 0.004, 0.05 + i * 0.045), [0.064 - i * 0.004, 0.032, 0.03], i % 2 ? STEEL.d : STEEL.m, 0.014, [0.25, 0, 0], 0.004));
    },
  },
  {
    id: "botas-pele", name: "Botas de Pele", slot: "feet", rarity: "comum", def: 3,
    build: (c) => boot(c, "#7a5434", "#a8845a", "#d8d0c0", true),
  },
  {
    id: "sapatos-arcanos", name: "Sapatos Arcanos", slot: "feet", rarity: "raro", def: 1, atk: 2,
    build: (c) => {
      c.foot.length = 0;
      c.foot.push(
        cone(P("shinL2", 0, -0.08), P("footL", 0, 0.03), 0.055, 0.058, "#3a2a4a", 0.03),
        ell(P("footL", 0, -0.005, 0.05), [0.064, 0.048, 0.12], "#3a2a4a", 0.03),
        cone(P("toeL", 0, -0.005, 0.0), P("toeL", 0, 0.05, 0.1), 0.05, 0.008, "#3a2a4a", 0.03),
        paint(ring(P("footL", 0, 0.03, 0.0), 0.06, 0.01, "#f2c84a")),
      );
    },
  },

  // ---------------- costas
  {
    id: "capa-viagem", name: "Capa de Viagem", slot: "back", rarity: "comum", def: 1,
    build: (c) => {
      // pano curto e gasto, sem barra, amarrado com cordão simples
      c.collar.push(ell(P("chest2", 0, 0.12, -0.105), [0.17, 0.045, 0.065], "#7a5a3a", 0.04), cone(P("chest2", 0.1, 0.11, 0.08), P("chest2", -0.1, 0.11, 0.08), 0.01, 0.01, "#4a3020", 0.01));
      capeBody(c, 0.38, 0.58, "#7a5a3a", "#5e4228", { ragged: true, hem: 0, flare: 0.2 });
    },
  },
  {
    id: "capa-cacador", name: "Capa do Caçador", slot: "back", rarity: "comum", def: 2,
    build: (c) => {
      // capuz dobrado atrás do pescoço e barra recortada em folhas
      c.collar.push(ell(P("chest2", 0, 0.13, -0.12), [0.16, 0.07, 0.09], "#2f6a3c", 0.04), carve(ell(P("chest2", 0, 0.17, -0.1), [0.12, 0.05, 0.06], "#2f6a3c"), 0.01));
      clasps(c, "#d8b070", false);
      capeBody(c, 0.42, 0.66, "#2f6a3c", "#1e4a2a", { ragged: true, hem: 0.08 });
    },
  },
  { id: "capa-carmesim", name: "Capa Carmesim", slot: "back", rarity: "raro", def: 3, build: (c) => cape(c, "#b8283a", "#f2bd3e", 0.76, {}) },
  {
    id: "capa-sagrada", name: "Capa Sagrada", slot: "back", rarity: "épico", def: 5,
    build: (c) => {
      // duas camadas: capa longa com sol nas costas + mantelete curto por cima dos ombros
      cape(c, "#f2ede2", "#ffcc44", 0.86, { emblem: "#ffcc44" });
      const c1 = restHead("cape1");
      c.cloth.push(skin(capeCloth([0, c1.y + 0.05, c1.z + 0.0], 0.52, 0.3, "#e6dcc4", "#ffcc44", { hem: 0.2, flare: 0.5, lift: 0.025 }), CAPE_BONES, null, 6));
    },
  },
  {
    id: "manto-estrelado", name: "Manto Estrelado", slot: "back", rarity: "épico", def: 2, atk: 5,
    build: (c) => cape(c, "#2a2460", "#5ae0ff", 0.9, { stars: "#e8f4ff", hem: 0.06, flare: 0.45 }),
  },
  {
    id: "manto-real", name: "Manto Real", slot: "back", rarity: "lendário", def: 7, atk: 3,
    build: (c) => {
      // manto longo e largo com gola de arminho (branco com pintas), brasão de coroa e
      // fivelas grandes com gemas ligadas por corrente
      const fur = "#f4f0e6";
      c.collar.push(ring(P("chest2", 0, 0.11, -0.02), 0.17, 0.055, fur, 0.03, { sz: 0.9 }), ell(P("chest2", 0, 0.12, -0.12), [0.22, 0.07, 0.09], fur, 0.04));
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        c.collar.push(paint(ell(P("chest2", Math.cos(a) * 0.2, 0.15, -0.02 + Math.sin(a) * 0.18), [0.012, 0.018, 0.012], "#1a1a1a")));
      }
      for (const s of [1, -1]) c.collar.push(ell(P("chest2", s * 0.12, 0.09, 0.14), [0.036, 0.036, 0.024], "#f2bd3e", 0.008), ell(P("chest2", s * 0.12, 0.09, 0.16), [0.018, 0.018, 0.012], "#c8303c", 0));
      c.collar.push(cone(P("chest2", 0.11, 0.08, 0.16), P("chest2", 0, 0.03, 0.18), 0.008, 0.008, "#f2bd3e", 0.004), cone(P("chest2", -0.11, 0.08, 0.16), P("chest2", 0, 0.03, 0.18), 0.008, 0.008, "#f2bd3e", 0.004));
      capeBody(c, 0.56, 0.98, "#a02848", "#f2bd3e", { emblem: "#f2bd3e", hem: 0.08, flare: 0.5 });
    },
  },

  // ---------------- armas (o tipo define a classe/moveset; a variante é só o visual)
  { id: "montante-ferro", name: "Montante de Ferro", slot: "weapon", rarity: "comum", atk: 14, weapon: { type: "greatsword", variant: 0 } },
  { id: "montante-cavaleiro", name: "Montante do Cavaleiro", slot: "weapon", rarity: "raro", atk: 22, weapon: { type: "greatsword", variant: 1 } },
  { id: "montante-dragao", name: "Montante do Dragão Ancião", slot: "weapon", rarity: "lendário", atk: 34, weapon: { type: "greatsword", variant: 2 } },
  { id: "espada-curta", name: "Espada Curta", slot: "weapon", rarity: "comum", atk: 8, weapon: { type: "sword", variant: 0 } },
  { id: "espada-templario", name: "Espada do Templário", slot: "weapon", rarity: "raro", atk: 14, weapon: { type: "sword", variant: 1 } },
  { id: "lamina-aurora", name: "Lâmina da Aurora", slot: "weapon", rarity: "lendário", atk: 24, weapon: { type: "sword", variant: 2 } },
  { id: "machado-lenhador", name: "Machado de Lenhador", slot: "weapon", rarity: "comum", atk: 10, weapon: { type: "axe", variant: 0 } },
  { id: "machado-guerra", name: "Machado de Guerra", slot: "weapon", rarity: "raro", atk: 20, weapon: { type: "axe", variant: 1 } },
  { id: "ceifador-runico", name: "Ceifador Rúnico", slot: "weapon", rarity: "lendário", atk: 30, weapon: { type: "axe", variant: 2 } },
  { id: "arco-curto", name: "Arco Curto", slot: "weapon", rarity: "comum", atk: 9, weapon: { type: "bow", variant: 0 } },
  { id: "arco-longo", name: "Arco Longo", slot: "weapon", rarity: "raro", atk: 15, weapon: { type: "bow", variant: 1 } },
  { id: "arco-elfico", name: "Arco Élfico", slot: "weapon", rarity: "lendário", atk: 24, weapon: { type: "bow", variant: 2 } },
  { id: "cajado-carvalho", name: "Cajado de Carvalho", slot: "weapon", rarity: "comum", atk: 8, weapon: { type: "staff", variant: 0 } },
  { id: "cajado-cristal", name: "Cajado de Cristal", slot: "weapon", rarity: "raro", atk: 17, weapon: { type: "staff", variant: 1 } },
  { id: "cajado-arquimago", name: "Cajado do Arquimago", slot: "weapon", rarity: "lendário", atk: 26, weapon: { type: "staff", variant: 2 } },

  // ---------------- escudos (só o Paladino, que usa espada de uma mão)
  { id: "broquel-madeira", name: "Broquel de Madeira", slot: "offhand", rarity: "comum", def: 4, shield: 0 },
  { id: "escudo-templario", name: "Escudo do Templário", slot: "offhand", rarity: "raro", def: 10, shield: 1 },
  { id: "egide-solar", name: "Égide Solar", slot: "offhand", rarity: "lendário", def: 18, shield: 2 },
];
export const ITEMS: Record<string, Item> = Object.fromEntries(ITEM_LIST.map((i) => [i.id, i]));
export const itemsForSlot = (slot: Slot, weapon?: WeaponId) =>
  ITEM_LIST.filter((i) => i.slot === slot && (slot !== "weapon" || i.weapon!.type === weapon) && (slot !== "offhand" || weapon === "sword"));
// espaços que a classe usa (escudo só com espada de uma mão)
export const slotsFor = (weapon: WeaponId) => SLOTS.filter((s) => s.id !== "offhand" || weapon === "sword");

function pauldron(c: Ctx, M: typeof STEEL, big: number, gem: string) {
  // ombreira em 3 lâminas sobrepostas que abraçam o ombro e descem pelo braço, com friso
  c.pad.push(
    ell(P("padL", 0.02, 0.0, 0), [0.108 * big, 0.082 * big, 0.118 * big], M.m, 0.012),
    carve(ell(P("padL", 0.02, -0.06, 0), [0.09 * big, 0.06, 0.1 * big], M.m), 0.01),
    ell(P("padL", 0.062, -0.05, 0), [0.098 * big, 0.044, 0.112 * big], M.d, 0.01),
    ell(P("padL", 0.088, -0.094, 0), [0.086 * big, 0.04, 0.102 * big], M.m, 0.01),
    paint(ell(P("padL", 0.02, -0.02, 0), [0.125 * big, 0.013, 0.135 * big], M.gold)),
    paint(ell(P("padL", 0.088, -0.122, 0), [0.1 * big, 0.011, 0.115 * big], M.goldD)),
    ell(P("padL", 0.0, 0.065, 0.075), [0.022, 0.022, 0.02], gem, 0.004),
  );
  for (const z of [-0.07, 0.07]) c.pad.push(paint(ell(P("padL", 0.07, 0.03, z), [0.012, 0.012, 0.012], M.l)));
}

function boot(c: Ctx, main: string, cuff: string, trim: string, fur: boolean) {
  const tk = c.fem ? 0.9 : 1;
  c.foot.length = 0;
  c.foot.push(
    cone(P("shinL2", 0, 0.03), P("footL", 0, 0.02), 0.078 * tk, 0.074 * tk, main, 0.03),
    ell(P("shinL2", 0, fur ? 0.06 : 0.05, 0), [fur ? 0.11 : 0.092 * tk, fur ? 0.06 : 0.034, fur ? 0.11 : 0.092 * tk], cuff, 0.016),
    ell(P("footL", 0, 0.0, 0.05), [0.076 * tk, 0.058, 0.128 * tk], main, 0.03),
    ell(P("toeL", 0, 0.0, 0.03), [0.07 * tk, 0.05, 0.072 * tk], main, 0.03),
    box(P("footL", 0, -0.05, 0.06), [0.078 * tk, 0.012, 0.17 * tk], shade(main, 0.6), 0.008, [0, 0, 0], 0.02),
  );
  if (!fur) c.foot.push(paint(ring(P("shinL2", 0, 0.05), 0.094 * tk, 0.01, trim, 0)), paint(cone(P("footL", 0, 0.05, 0.09), P("shinL2", 0, -0.02, 0.07), 0.008, 0.008, trim, 0)));
}

const CAPE_BONES = ["chest2", "cape1", "cape2", "cape3", "cape4", "cape5", "scarf1", "scarf2", "scarf3", "scarf4", "scarf5"];
function capeBody(c: Ctx, width: number, len: number, main: string, trim: string, st: CapeStyle) {
  const c1 = restHead("cape1");
  c.cloth.push(skin(capeCloth([0, c1.y + 0.04, c1.z - 0.01], width, len, main, trim, st), CAPE_BONES, null, 6));
}
function clasps(c: Ctx, color: string, big: boolean) {
  const r = big ? 0.034 : 0.026;
  c.collar.push(ell(P("chest2", 0.12, 0.1, 0.13), [r, r, 0.02], color, 0.008), ell(P("chest2", -0.12, 0.1, 0.13), [r, r, 0.02], color, 0.008));
}
// capa padrão: gola enrolada atrás do pescoço + fivelas na frente dos ombros
function cape(c: Ctx, main: string, trim: string, len: number, st: CapeStyle) {
  c.collar.push(
    ell(P("chest2", 0, 0.12, -0.105), [0.2, 0.055, 0.075], main, 0.04),
    ell(P("chest2", 0.13, 0.11, 0.02), [0.05, 0.05, 0.11], main, 0.03),
    ell(P("chest2", -0.13, 0.11, 0.02), [0.05, 0.05, 0.11], main, 0.03),
  );
  clasps(c, "#f2bd3e", false);
  capeBody(c, 0.46, len, main, trim, st);
}

// barras pintadas em anel (punhos, cintos, canos de bota, bordas de placa) ganham relevo: além
// da cor, um friso sólido fino que salta da superfície — a divisão entre peças fica visível
function emboss(prims: Prim[]): Prim[] {
  return prims.flatMap((p) => (p.paint && p.kind === "ring" && !p.sub ? [p, { ...p, paint: false, r: p.r * 0.7, k: 0.004 } as Prim] : [p]));
}

// ------------------------------------------------------------------ montagem
export type Equipment = Partial<Record<Slot, string>>;

export function buildCharacter(a: Appearance, eq: Equipment): Geo {
  const c: Ctx = {
    a, fem: a.female, torso: [], head: [], hat: [], collar: [], pad: [], arm: [], hand: [], leg: [], foot: [], cloth: [],
    hideHair: false, hideTail: false, hideLocks: false, hideBeard: false, longSkirt: false,
  };
  const items = SLOTS.map((s) => (eq[s.id] ? ITEMS[eq[s.id]!] : null)).filter((i): i is Item => !!i);
  for (const it of items) {
    if (it.hides?.hair) c.hideHair = true;
    if (it.hides?.tail) c.hideTail = true;
    if (it.hides?.locks) c.hideLocks = true;
    if (it.hides?.beard) c.hideBeard = true;
  }
  baseBody(c);
  buildHead(c);
  buildHair(c);
  // ordem de vestir: de dentro pra fora (calça → bota → peito → mãos → ombros → capa → cabeça)
  const order: Slot[] = ["legs", "feet", "chest", "hands", "shoulders", "back", "head"];
  for (const s of order) {
    const it = eq[s] ? ITEMS[eq[s]!] : null;
    it?.build?.(c);
  }
  const g: Geo[] = [];
  // cada região é esculpida uma vez por combinação de formas (cache pela descrição das
  // primitivas): trocar as botas só reesculpe as pernas, o resto vem pronto
  const part = (prims: Prim[], bones: string[], voxel: number, ao?: number) => cached("s", prims, bones, voxel, () => skin(sculpt(prims, voxel, ao), bones, null));
  const both = (prims: Prim[], bones: string[], voxel: number) => cached("b", prims, bones, voxel, () => {
    const out: Geo[] = [];
    sculptBoth(out, prims, bones, voxel);
    return mergeGeometries(out)!;
  });
  // corpo contínuo: tronco + braços + pernas numa superfície só (cada parte com os próprios ossos)
  const TORSO = ["hips", "spine", "spine2", "chest", "chest2", "neck", "neck2"];
  const ARM = ["chest2", "clavicleL", "upperArmL", "upperArmL2", "foreArmL", "foreArmL2", "handL"];
  const LEG = ["hips", "thighL", "thighL2", "shinL", "shinL2", "footL", "toeL"];
  const legs = emboss([...c.leg, ...c.foot]);
  const torso = emboss(c.torso);
  const arm = emboss(c.arm);
  const groups: [Prim[], string[]][] = [
    [torso, TORSO],
    [arm, ARM],
    [arm.map(mirrorPrim), ARM.map((b) => LR(b, "R"))],
    [legs, LEG],
    [legs.map(mirrorPrim), LEG.map((b) => LR(b, "R"))],
  ];
  g.push(
    cached("body", [...c.torso, ...c.arm, ...legs], [], 0.014, () =>
      skinGroups(
        sculpt(groups.flatMap(([p]) => p), 0.014, 0.4, { groups: groups.map(([p]) => p), k: 0.03 }),
        groups.map(([, b]) => b),
      ),
    ),
  );
  g.push(part(c.head, ["neck2", "head"], 0.009, 0.25));
  if (c.hat.length) g.push(part(c.hat, ["head"], 0.011));
  if (c.collar.length) g.push(part(c.collar, ["chest2", "neck"], 0.013));
  const chains: Geo[] = [];
  buildHairChains(c, chains);
  g.push(...chains);
  if (c.pad.length) g.push(both(c.pad, ["padL"], 0.012));
  g.push(both(c.hand, ["handL", "idxL1", "idxL2", "fingL1", "fingL2", "thumbL"], 0.009));
  g.push(...c.cloth);
  return mergeGeometries(g)!;
}

const partCache = new Map<string, Geo>();
function cached(kind: string, prims: Prim[], bones: string[], voxel: number, make: () => Geo): Geo {
  const key = kind + voxel * SCULPT_LOD.k + bones.join() + JSON.stringify(prims, (k, v) => (k === "m" ? undefined : typeof v === "number" ? Math.round(v * 1e5) / 1e5 : v));
  let g = partCache.get(key);
  if (!g) {
    g = make();
    partCache.set(key, g);
  }
  return g;
}

const charCache = new Map<string, Geo>();
export function characterGeometry(a: Appearance, eq: Equipment, lod = 1): Geo {
  // a arma não muda o corpo
  const key = JSON.stringify(a) + "|" + SLOTS.filter((s) => s.id !== "weapon" && s.id !== "offhand").map((s) => eq[s.id] ?? "-").join(",") + "@" + lod;
  let g = charCache.get(key);
  if (!g) {
    SCULPT_LOD.k = lod;
    try {
      g = buildCharacter(a, eq);
    } finally {
      SCULPT_LOD.k = 1;
    }
    charCache.set(key, g);
  }
  return g;
}

export function equipStats(eq: Equipment) {
  let def = 0, atk = 0;
  for (const s of SLOTS) {
    const it = eq[s.id] ? ITEMS[eq[s.id]!] : null;
    if (it) {
      def += it.def ?? 0;
      atk += it.atk ?? 0;
    }
  }
  return { def, atk };
}

// ------------------------------------------------------------------ classes: aparência + equipamento inicial
export const CLASS_APPEARANCE: Record<WeaponId, Appearance> = {
  // Guerreiro (montante de 2 mãos) e Paladino (espada + escudo)
  greatsword: { female: false, skin: "#f0bb94", hair: "swept", hair1: "#7a4a2a", hair2: "#b07a48", beard: "short", shirt: "#d8ccb0", pants: "#3a3f6a" },
  sword: { female: false, skin: "#eab48e", hair: "swept", hair1: "#e8c870", hair2: "#fff0b0", beard: "short", shirt: "#e8e0cc", pants: "#5a5a78" },
  axe: { female: false, skin: "#e2a47c", hair: "wild", hair1: "#c4502a", hair2: "#f08a4a", beard: "big", shirt: "#8a6a4a", pants: "#5a3a22" },
  bow: { female: true, skin: "#f4c4a0", hair: "braid", hair1: "#e8c060", hair2: "#fff0a0", beard: "none", shirt: "#d8ccb0", pants: "#4a4030" },
  staff: { female: false, skin: "#f0bf9a", hair: "none", hair1: "#e8e8f0", hair2: "#ffffff", beard: "long", shirt: "#d8ccb0", pants: "#2a2450" },
};

export const CLASS_LOADOUT: Record<WeaponId, Equipment> = {
  greatsword: { weapon: "montante-cavaleiro", chest: "couraca-cavaleiro", shoulders: "ombreiras-aco", hands: "manoplas-aco", legs: "grevas-aco", feet: "botas-couro", back: "capa-carmesim" },
  sword: { weapon: "espada-templario", offhand: "escudo-templario", head: "elmo-sagrado", chest: "couraca-sagrada", shoulders: "ombreiras-sagradas", hands: "manoplas-aco", legs: "perneiras-sagradas", feet: "botas-aco", back: "capa-sagrada" },
  axe: { weapon: "machado-guerra", head: "elmo-chifres", chest: "arnes-guerreiro", shoulders: "manto-pele", hands: "bracadeiras-couro", legs: "calca-couro", feet: "botas-pele" },
  bow: { weapon: "arco-longo", head: "capuz-cacador", chest: "gibao-couro", shoulders: "ombreiras-couro", hands: "bracadeiras-couro", legs: "calca-couro", feet: "botas-couro", back: "capa-cacador" },
  staff: { weapon: "cajado-cristal", head: "chapeu-arcano", chest: "robe-arcano", shoulders: "gola-arcana", hands: "luvas-seda", feet: "sapatos-arcanos" },
};
