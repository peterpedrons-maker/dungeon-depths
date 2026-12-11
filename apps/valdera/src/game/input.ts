export type Action = "attack" | "heavy" | "jump" | "dodge" | "s1" | "s2" | "s3" | "s4" | "taunt" | "victory" | "w1" | "w2" | "w3" | "w4" | "w5" | "wprev" | "wnext" | "p1" | "p2" | "p3" | "p4" | "pickup" | "sit";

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
  KeyX: "sit",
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
  rotDelta = 0; // giro da câmera acumulado por arrasto (radianos), consumido pelo jogo
  pitchDelta = 0; // inclinação da câmera acumulada por arrasto vertical (radianos)
  // botão direito: golpe pesado se só clicar; girar a câmera se arrastar
  private rDown: { x: number; y: number; moved: boolean } | null = null;
  // um dedo arrastando no chão (fora dos controles) gira a câmera
  private touchRot: { id: number; x: number; y: number } | null = null;
  // o jogador está segurando a câmera (aí ela não volta sozinha pras costas do personagem)
  get dragging() {
    return !!(this.rDown?.moved || this.touchRot);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat || (e.target as HTMLElement)?.tagName === "INPUT") return;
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
    if (e.button === 2) this.rDown = { x: e.clientX, y: e.clientY, moved: false };
  };
  private onMouseMove = (e: MouseEvent) => {
    if (!this.rDown) return;
    const dx = e.clientX - this.rDown.x, dy = e.clientY - this.rDown.y;
    if (!this.rDown.moved && Math.hypot(dx, dy) > 5) this.rDown.moved = true;
    if (this.rDown.moved) {
      this.rotDelta += dx * 0.008;
      this.pitchDelta += dy * 0.006;
      this.rDown.x = e.clientX;
      this.rDown.y = e.clientY;
    }
  };
  private onMouseUp = (e: MouseEvent) => {
    if (e.button !== 2 || !this.rDown) return;
    if (!this.rDown.moved) this.press("heavy");
    this.rDown = null;
  };
  private onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "touch" || (e.target as HTMLElement)?.tagName !== "CANVAS" || this.touchRot) return;
    this.touchRot = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  private onPointerMove = (e: PointerEvent) => {
    if (!this.touchRot || e.pointerId !== this.touchRot.id) return;
    this.rotDelta += (e.clientX - this.touchRot.x) * 0.012;
    this.pitchDelta += (e.clientY - this.touchRot.y) * 0.008;
    this.touchRot.x = e.clientX;
    this.touchRot.y = e.clientY;
  };
  private onPointerUp = (e: PointerEvent) => {
    if (this.touchRot && e.pointerId === this.touchRot.id) this.touchRot = null;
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
    window.addEventListener("mousemove", this.onMouseMove);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("pointerdown", this.onPointerDown);
    window.addEventListener("pointermove", this.onPointerMove);
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
    window.addEventListener("contextmenu", this.onContext);
    window.addEventListener("wheel", this.onWheel, { passive: true });
  }

  // Q/E giram a câmera enquanto seguradas
  rotKeys(): number {
    return (this.keys.has("KeyE") ? 1 : 0) - (this.keys.has("KeyQ") ? 1 : 0);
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
    window.removeEventListener("mousemove", this.onMouseMove);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
    window.removeEventListener("contextmenu", this.onContext);
    window.removeEventListener("wheel", this.onWheel);
  }
}
