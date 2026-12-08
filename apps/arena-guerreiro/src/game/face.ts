import * as THREE from "three";
import { LAYER_FX } from "./render";

// =============================================================================
// Rosto anime em pixel art: um atlas pequeno de expressões desenhado pixel a pixel,
// aplicado num decalque curvo preso ao osso da cabeça. Trocar de expressão = trocar a
// célula do atlas (piscar, raiva, dor, grito, alegria).
// =============================================================================

export type Expr = "neutral" | "blink" | "angry" | "hurt" | "shout" | "happy";
const ORDER: Expr[] = ["neutral", "blink", "angry", "hurt", "shout", "happy"];

const CW = 16;
const CH = 12;
const PAL: Record<string, string> = {
  k: "#1b1030",
  b: "#2a5bd8",
  c: "#6ec8ff",
  w: "#ffffff",
  m: "#8a2b3a",
  r: "#e05060",
  p: "#ff9a9a",
};

// 16×12 por expressão: olhos grandes (6 linhas) com brilho, boca pequena
const CELLS: Record<Expr, string[]> = {
  neutral: [
    "................",
    "................",
    ".kkkkk....kkkkk.",
    "..bwwb....bwwb..",
    "..bwbb....bwbb..",
    "..bbcb....bbcb..",
    "..bccb....bccb..",
    "...cc......cc...",
    "................",
    ".......mm.......",
    "................",
    "................",
  ],
  blink: [
    "................",
    "................",
    "................",
    "................",
    "................",
    ".kkkkk....kkkkk.",
    "..kkk......kkk..",
    "................",
    "................",
    ".......mm.......",
    "................",
    "................",
  ],
  angry: [
    "................",
    ".kk..........kk.",
    "...kkk....kkk...",
    ".kkkkk....kkkkk.",
    "..bwbb....bwbb..",
    "..bbcb....bbcb..",
    "..bccb....bccb..",
    "................",
    "................",
    "......mmmm......",
    "................",
    "................",
  ],
  hurt: [
    "................",
    "................",
    ".kk..........kk.",
    "...kk......kk...",
    ".....k....k.....",
    "...kk......kk...",
    ".kk..........kk.",
    "................",
    "......mmmm......",
    "......mrrm......",
    "................",
    "................",
  ],
  shout: [
    "................",
    ".kk..........kk.",
    ".kkkkk....kkkkk.",
    "..bwwb....bwwb..",
    "..bwbb....bwbb..",
    "..bbcb....bbcb..",
    "..bccb....bccb..",
    "...cc......cc...",
    "......mmmm......",
    "......mrrm......",
    ".......mm.......",
    "................",
  ],
  happy: [
    "................",
    "................",
    "................",
    "................",
    "..kkk......kkk..",
    ".k...k....k...k.",
    "................",
    "..pp........pp..",
    "......m..m......",
    ".......mm.......",
    "................",
    "................",
  ],
};

let atlas: THREE.CanvasTexture | null = null;
function faceAtlas(): THREE.CanvasTexture {
  if (atlas) return atlas;
  const cv = document.createElement("canvas");
  cv.width = CW * ORDER.length;
  cv.height = CH;
  const g = cv.getContext("2d")!;
  ORDER.forEach((e, i) => {
    CELLS[e].forEach((row, y) => {
      for (let x = 0; x < CW; x++) {
        const c = PAL[row[x]];
        if (!c) continue;
        g.fillStyle = c;
        g.fillRect(i * CW + x, y, 1, 1);
      }
    });
  });
  atlas = new THREE.CanvasTexture(cv);
  atlas.colorSpace = THREE.SRGBColorSpace;
  atlas.magFilter = THREE.NearestFilter;
  atlas.minFilter = THREE.NearestFilter;
  atlas.generateMipmaps = false;
  return atlas;
}

// decalque curvo que acompanha a frente da cabeça (y = altura no osso da cabeça)
function faceGeometry(): THREE.BufferGeometry {
  const w = 0.3;
  const h = (w * CH) / CW;
  const g = new THREE.PlaneGeometry(w, h, 10, 5);
  const pos = g.attributes.position;
  const R = 0.2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i) + 0.125;
    const z = 0.198 - Math.max(0, 0.17 - y) * 0.2 - (R - Math.sqrt(R * R - x * x));
    pos.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

export class Face {
  mesh: THREE.Mesh;
  expr: Expr = "neutral";
  private tex: THREE.Texture;
  private blinkT = 2 + Math.random() * 2;
  private blinking = 0;
  private hold = 0;
  private held: Expr = "neutral";

  constructor(headBone: THREE.Bone) {
    const base = faceAtlas();
    this.tex = base.clone();
    this.tex.repeat.set(1 / ORDER.length, 1);
    this.tex.needsUpdate = true;
    // polygonOffset: o decalque sempre ganha da pele logo atrás dele
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
    this.mesh = new THREE.Mesh(faceGeometry(), mat);
    this.mesh.layers.set(LAYER_FX);
    this.mesh.renderOrder = 1;
    headBone.add(this.mesh);
    this.set("neutral");
  }

  private set(e: Expr) {
    if (e === this.expr && this.tex.offset.x === ORDER.indexOf(e) / ORDER.length) return;
    this.expr = e;
    this.tex.offset.set(ORDER.indexOf(e) / ORDER.length, 0);
  }

  // expressão momentânea (ex.: grito numa skill) que dura `t` segundos
  flash(e: Expr, t: number) {
    this.held = e;
    this.hold = t;
  }

  // `mood` = expressão do estado atual; o rosto pisca sozinho por cima dela
  update(dt: number, mood: Expr) {
    this.hold = Math.max(0, this.hold - dt);
    this.blinkT -= dt;
    if (this.blinkT <= 0) {
      this.blinking = 0.12;
      this.blinkT = 2.2 + Math.random() * 3;
    }
    this.blinking = Math.max(0, this.blinking - dt);
    let e = this.hold > 0 ? this.held : mood;
    if (this.blinking > 0 && (e === "neutral" || e === "angry")) e = "blink";
    this.set(e);
  }
}
