export type Action = "attack" | "heavy" | "jump" | "dodge" | "s1" | "s2" | "s3" | "s4" | "taunt" | "victory" | "w1" | "w2" | "w3" | "w4" | "w5" | "wprev" | "wnext" | "p1" | "p2" | "p3" | "p4" | "pickup";

const KEYMAP: Record<string, Action> = {
  KeyJ: "attack",
  KeyK: "heavy",
  Space: "jump",
  ShiftLeft: "dodge",
  ShiftRight: "dodge",
  KeyL: "dodge",
  KeyU: "s1",
  KeyI: "s2",
  KeyO: "s3",
  KeyP: "s4",
  // Valdera: 1–4 são os atalhos de poção; Z pega o item no chão
  Digit1: "p1",
  Digit2: "p2",
  Digit3: "p3",
  Digit4: "p4",
  KeyZ: "pickup",
  KeyT: "taunt",
  KeyY: "victory",
};

const BUFFER = 0.28;

// Teclado + toque. Ações vão pra um buffer curto pra que um golpe apertado um pouco antes
// da janela de combo ainda conte (sensação de jogo de ação).
export class Input {
  private keys = new Set<string>();
  private buffer = new Map<Action, number>();
  private stick = { x: 0, y: 0 };
  onFirstInput: (() => void) | null = null;
  zoomDelta = 0;

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat) return;
    this.first();
    this.keys.add(e.code);
    const a = KEYMAP[e.code];
    if (a) {
      this.press(a);
      e.preventDefault();
    }
    if (e.code === "Equal" || e.code === "NumpadAdd") this.zoomDelta -= 1;
    if (e.code === "Minus" || e.code === "NumpadSubtract") this.zoomDelta += 1;
    if (e.code.startsWith("Arrow")) e.preventDefault();
  };
  private onKeyUp = (e: KeyboardEvent) => this.keys.delete(e.code);
  private onBlur = () => this.keys.clear();
  private onMouse = (e: MouseEvent) => {
    if ((e.target as HTMLElement)?.tagName !== "CANVAS") return;
    this.first();
    if (e.button === 0) this.press("attack");
    if (e.button === 2) this.press("heavy");
  };
  private onContext = (e: MouseEvent) => {
    if ((e.target as HTMLElement)?.tagName === "CANVAS") e.preventDefault();
  };
  private onWheel = (e: WheelEvent) => {
    if ((e.target as HTMLElement)?.tagName !== "CANVAS") return;
    this.zoomDelta += Math.sign(e.deltaY);
  };

  constructor() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    window.addEventListener("mousedown", this.onMouse);
    window.addEventListener("contextmenu", this.onContext);
    window.addEventListener("wheel", this.onWheel, { passive: true });
  }

  private first() {
    if (this.onFirstInput) {
      this.onFirstInput();
    }
  }

  press(a: Action) {
    this.first();
    this.buffer.set(a, performance.now() / 1000);
  }

  setStick(x: number, y: number) {
    this.stick.x = x;
    this.stick.y = y;
  }

  // consome uma ação se ela foi apertada há pouco
  take(a: Action): boolean {
    const t = this.buffer.get(a);
    if (t === undefined) return false;
    this.buffer.delete(a);
    return performance.now() / 1000 - t <= BUFFER;
  }

  peek(a: Action): boolean {
    const t = this.buffer.get(a);
    return t !== undefined && performance.now() / 1000 - t <= BUFFER;
  }

  // eixo de movimento na tela: x = direita, y = cima
  axis(): { x: number; y: number } {
    let x = this.stick.x;
    let y = this.stick.y;
    if (this.keys.has("KeyA") || this.keys.has("ArrowLeft")) x -= 1;
    if (this.keys.has("KeyD") || this.keys.has("ArrowRight")) x += 1;
    if (this.keys.has("KeyW") || this.keys.has("ArrowUp")) y += 1;
    if (this.keys.has("KeyS") || this.keys.has("ArrowDown")) y -= 1;
    const len = Math.hypot(x, y);
    if (len > 1) {
      x /= len;
      y /= len;
    }
    return { x, y };
  }

  dispose() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    window.removeEventListener("mousedown", this.onMouse);
    window.removeEventListener("contextmenu", this.onContext);
    window.removeEventListener("wheel", this.onWheel);
  }
}
