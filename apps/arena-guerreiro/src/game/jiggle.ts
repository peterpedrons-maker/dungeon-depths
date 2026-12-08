import * as THREE from "three";

// Cadeia de ossos com física Verlet no espaço do mundo (capa, penacho, tabardo).
// Cada osso tem um ponto de massa na sua ponta; o ponto sofre inércia, gravidade e uma mola
// que o puxa de volta pra direção de repouso, e depois o comprimento do osso é reimposto.
// Daí a rotação local do osso é recalculada pra apontar pro ponto simulado.
export interface JiggleOpts {
  // direção da ponta em repouso, no espaço local do osso
  restDir: THREE.Vector3;
  stiffness: number;
  damping: number;
  gravity: number;
  // restrição opcional (ex.: não atravessar o corpo), recebe a ponta em espaço de mundo
  constrain?: (p: THREE.Vector3, index: number) => void;
}

const _q = new THREE.Quaternion();
const _qp = new THREE.Quaternion();
const _head = new THREE.Vector3();
const _target = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _vel = new THREE.Vector3();

export class JiggleChain {
  private bones: THREE.Bone[];
  private lens: number[];
  private cur: THREE.Vector3[];
  private prev: THREE.Vector3[];
  private o: JiggleOpts;
  private acc = 0;
  private started = false;

  constructor(bones: THREE.Bone[], lens: number[], o: JiggleOpts) {
    this.bones = bones;
    this.lens = lens;
    this.o = o;
    this.cur = bones.map(() => new THREE.Vector3());
    this.prev = bones.map(() => new THREE.Vector3());
  }

  reset() {
    this.started = false;
  }

  update(dt: number) {
    if (!this.started) {
      this.snap();
      this.started = true;
      return;
    }
    // raiz da cadeia: posição do 1º osso e orientação do pai dele (matrizes já atualizadas)
    const first = this.bones[0];
    first.parent!.getWorldQuaternion(this.rootQ);
    first.getWorldPosition(this.rootPos);
    // passos fixos: estável mesmo com quadros irregulares
    this.acc = Math.min(this.acc + dt, 0.05);
    const h = 1 / 120;
    while (this.acc >= h) {
      this.step(h);
      this.acc -= h;
    }
    this.applyRotations();
  }

  private snap() {
    for (let i = 0; i < this.bones.length; i++) {
      const b = this.bones[i];
      b.quaternion.identity();
      b.updateMatrixWorld(true);
      b.getWorldPosition(_head);
      b.getWorldQuaternion(_q);
      this.cur[i].copy(_dir.copy(this.o.restDir).applyQuaternion(_q).multiplyScalar(this.lens[i]).add(_head));
      this.prev[i].copy(this.cur[i]);
    }
  }

  private rootQ = new THREE.Quaternion();
  private rootPos = new THREE.Vector3();

  private step(h: number) {
    const { stiffness, damping, gravity } = this.o;
    for (let i = 0; i < this.bones.length; i++) {
      // cabeça do osso = ponta simulada do anterior (ou a raiz real da cadeia)
      if (i === 0) _head.copy(this.rootPos);
      else _head.copy(this.cur[i - 1]);
      // direção de repouso: a do pai (raiz da cadeia ou o segmento simulado anterior)
      if (i === 0) _target.copy(this.o.restDir).applyQuaternion(this.rootQ);
      else _target.subVectors(this.cur[i - 1], i === 1 ? this.rootPos : this.cur[i - 2]).normalize();
      _target.multiplyScalar(this.lens[i]).add(_head);
      const c = this.cur[i];
      _vel.subVectors(c, this.prev[i]).multiplyScalar(damping);
      this.prev[i].copy(c);
      c.add(_vel);
      c.y -= gravity * h * h;
      c.lerp(_target, stiffness);
      this.o.constrain?.(c, i);
      _dir.subVectors(c, _head);
      const len = _dir.length() || 1e-5;
      c.copy(_head).addScaledVector(_dir, this.lens[i] / len);
    }
  }

  private applyRotations() {
    // orientação de mundo vai sendo propagada pela cadeia sem recalcular a árvore inteira
    _qp.copy(this.rootQ);
    for (let i = 0; i < this.bones.length; i++) {
      const b = this.bones[i];
      const head = i === 0 ? this.rootPos : this.cur[i - 1];
      _dir.subVectors(this.cur[i], head).normalize().applyQuaternion(_q.copy(_qp).invert());
      b.quaternion.setFromUnitVectors(_target.copy(this.o.restDir).normalize(), _dir);
      _qp.multiply(b.quaternion);
    }
    this.bones[0].updateMatrixWorld(true);
  }
}
