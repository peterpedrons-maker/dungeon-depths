import * as THREE from "three";

interface Num {
  el: HTMLDivElement;
  pos: THREE.Vector3;
  t: number;
  dur: number;
  alive: boolean;
  dx: number;
}

// Textos em DOM por cima do canvas: números de dano e barras de vida dos bonecos.
export class Overlay {
  root: HTMLDivElement;
  private nums: Num[] = [];
  private bars = new Map<number, { el: HTMLDivElement; fill: HTMLDivElement; ghost: HTMLDivElement; ghostFrac: number }>();
  private v = new THREE.Vector3();

  constructor(container: HTMLElement) {
    this.root = document.createElement("div");
    this.root.className = "overlay";
    container.appendChild(this.root);
  }

  damage(pos: THREE.Vector3, amount: number, big: boolean) {
    let n = this.nums.find((x) => !x.alive);
    if (!n) {
      const el = document.createElement("div");
      el.className = "dmg";
      this.root.appendChild(el);
      n = { el, pos: new THREE.Vector3(), t: 0, dur: 0.8, alive: false, dx: 0 };
      this.nums.push(n);
    }
    n.alive = true;
    n.t = 0;
    n.dur = big ? 1.0 : 0.75;
    n.pos.copy(pos).add(new THREE.Vector3(0, 0.4, 0));
    n.dx = (Math.random() - 0.5) * 30;
    n.el.textContent = String(Math.round(amount));
    n.el.className = big ? "dmg big" : "dmg";
    n.el.style.display = "block";
  }

  bar(id: number, pos: THREE.Vector3, frac: number, visible: boolean) {
    let b = this.bars.get(id);
    if (!b) {
      const el = document.createElement("div");
      el.className = "hpbar";
      const ghost = document.createElement("div");
      ghost.className = "hpghost";
      const fill = document.createElement("div");
      fill.className = "hpfill";
      el.append(ghost, fill);
      this.root.appendChild(el);
      b = { el, fill, ghost, ghostFrac: 1 };
      this.bars.set(id, b);
    }
    b.el.style.display = visible ? "block" : "none";
    if (!visible) return;
    b.ghostFrac = frac > b.ghostFrac ? frac : b.ghostFrac + (frac - b.ghostFrac) * 0.06;
    b.fill.style.width = `${frac * 100}%`;
    b.ghost.style.width = `${b.ghostFrac * 100}%`;
    (b.el as HTMLDivElement & { _pos?: THREE.Vector3 })._pos = pos;
  }

  update(dt: number, camera: THREE.Camera, w: number, h: number) {
    for (const b of this.bars.values()) {
      const p = (b.el as HTMLDivElement & { _pos?: THREE.Vector3 })._pos;
      if (!p || b.el.style.display === "none") continue;
      this.v.copy(p).project(camera);
      b.el.style.transform = `translate(${((this.v.x + 1) / 2) * w}px, ${((1 - this.v.y) / 2) * h}px) translate(-50%, -100%)`;
    }
    for (const n of this.nums) {
      if (!n.alive) continue;
      n.t += dt;
      const f = n.t / n.dur;
      if (f >= 1) {
        n.alive = false;
        n.el.style.display = "none";
        continue;
      }
      this.v.copy(n.pos).project(camera);
      const x = ((this.v.x + 1) / 2) * w + n.dx * f;
      const y = ((1 - this.v.y) / 2) * h - 46 * (1 - Math.pow(1 - f, 2));
      const s = f < 0.12 ? 1.6 - f * 5 : 1;
      n.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s})`;
      n.el.style.opacity = String(f > 0.7 ? 1 - (f - 0.7) / 0.3 : 1);
    }
  }

  dispose() {
    this.root.remove();
  }
}
