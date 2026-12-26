// OS OSSOS QUE BALANÇAM no Escrivão: o bico do capuz (2 ossos até a ponta) e o pêndulo da chave no cinto. O resto da roupa (a saia, a capa, as
// mangas, a estola) é tecido de verdade, ponto a ponto: `scribePano.ts`.
//
// A cada quadro, depois da animação e dos braços por código, cada osso é uma MOLA COM PESO: a ponta é um ponto com inércia, puxado de volta para
// onde a animação a deixaria, com gravidade e atrito do ar, simulada no mundo. O modelo ainda traz as correntes antigas das outras peças
// (`tools/escrivao_pano.glb`); aqui elas são ignoradas.
import * as THREE from 'three';

interface Params {
  k: number; // rigidez (1/s²): quanto a ponta volta para onde a animação a deixaria
  damp: number; // atrito do ar, por passo de 1/60 s
  grav: number; // fração da gravidade
  hang: number; // 0 = a ponta volta para onde o corpo a leva; 1 = ela PENDE (só segue para onde o corpo está virado, não a inclinação dele)
  r: number; // espessura do pano na ponta (m), para as colisões
  cols: string[]; // as cápsulas que empurram esta peça
}
// (por família de corrente: o nome do osso é pano_<família><n>_<k>)
const PARAMS: Record<string, Params> = {
  capuz: { k: 38, damp: 0.08, grav: 0.4, hang: 0, r: 0.02, cols: [] },
  chave: { k: 6, damp: 0.08, grav: 1, hang: 1, r: 0.03, cols: ['coxaR', 'canelaR'] },
};
// as cápsulas: dois pontos (na pose de ligação, coordenadas do modelo: y para cima, frente +z), cada um preso a um osso, e o raio (m)
const CAPSULES: Record<string, { a: [string, [number, number, number] | null]; b: [string, [number, number, number] | null]; r: number }> = {
  coxaR: { a: ['RightUpLeg', null], b: ['RightLeg', null], r: 0.14 },
  canelaR: { a: ['RightLeg', null], b: ['RightFoot', null], r: 0.12 },
};
const H = 1 / 120; // o passo fixo; entre um quadro e outro o corpo vai em linha reta, e o que sobra do passo é interpolado (igual em 30, 60 e 144)
const G = 9.8;

interface Joint {
  bone: THREE.Bone;
  p: Params;
  restQ: THREE.Quaternion; // o giro local de repouso
  tailLocal: THREE.Vector3; // a ponta, no espaço do próprio osso
  tail: THREE.Vector3; // a ponta simulada (mundo)
  prev: THREE.Vector3;
  head: THREE.Vector3;
  restDir: THREE.Vector3;
  hangDir: THREE.Vector3; // a direção de repouso na pose de ligação, no espaço do modelo (de pé)
  len: number;
  cols: Capsule[];
  depth: number;
  target: THREE.Vector3; // a ponta de repouso deste passo
  h0: THREE.Vector3; // a cabeça e a ponta de repouso: no quadro anterior e neste
  h1: THREE.Vector3;
  t0: THREE.Vector3;
  t1: THREE.Vector3;
}
interface Capsule {
  a: THREE.Object3D;
  al: THREE.Vector3;
  b: THREE.Object3D;
  bl: THREE.Vector3;
  r: number;
  wa: THREE.Vector3;
  wb: THREE.Vector3;
}

const _q = new THREE.Quaternion();
const _q2 = new THREE.Quaternion();
const _q3 = new THREE.Quaternion();
const _v = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _s = new THREE.Vector3();
const DOWN = new THREE.Vector3(0, -1, 0);

export class ClothSim {
  joints: Joint[] = [];
  key: THREE.Object3D | null = null;
  private acc = 0;
  private fresh = true;
  private lastRoot = new THREE.Vector3();
  private caps: Capsule[] = [];
  private model: THREE.Object3D;
  private levels: Joint[][] = [];
  wind = 0; // brisa (lugares abertos): 0 a 1

  // `bones`: os ossos pelo nome (sem "mixamorig"); chamar com o esqueleto na pose de ligação (antes da primeira animação)
  constructor(root: THREE.Object3D, bones: Record<string, THREE.Bone>) {
    this.model = root;
    root.updateMatrixWorld(true);
    const rootQi = root.getWorldQuaternion(new THREE.Quaternion()).invert();
    const inv = new THREE.Matrix4();
    const capByName: Record<string, Capsule> = {};
    for (const [n, c] of Object.entries(CAPSULES)) {
      const ba = bones[c.a[0]];
      const bb = bones[c.b[0]];
      if (!ba || !bb) continue;
      const local = (bone: THREE.Bone, p: [number, number, number] | null) => {
        if (!p) return new THREE.Vector3();
        inv.copy(bone.matrixWorld).invert();
        return new THREE.Vector3(...p).applyMatrix4(root.matrixWorld).applyMatrix4(inv);
      };
      capByName[n] = { a: ba, al: local(ba, c.a[1]), b: bb, bl: local(bb, c.b[1]), r: c.r, wa: new THREE.Vector3(), wb: new THREE.Vector3() };
    }
    this.caps = Object.values(capByName);
    const names = Object.keys(bones).filter((n) => /^pano_.+_\d+$/.test(n));
    const depth = (o: THREE.Object3D) => {
      let d = 0;
      for (let p = o.parent; p; p = p.parent) d++;
      return d;
    };
    for (const n of names) {
      // pano_<família>[<n> ou L/R/F/C]_<k>
      const m = /^pano_([a-z]+?)([LRCF]|\d+)?_(\d+)$/.exec(n);
      if (!m) continue;
      const p = PARAMS[m[1]];
      if (!p) continue; // (as correntes antigas da roupa: hoje é o tecido que cuida)
      const k = +m[3];
      const pre = n.slice(0, n.lastIndexOf('_'));
      const tailBone = bones[`${pre}_${k + 1}`] ?? bones[`${pre}_fim`];
      const bone = bones[n];
      if (!tailBone || !bone) continue;
      this.joints.push({
        bone,
        p,
        restQ: bone.quaternion.clone(),
        tailLocal: tailBone.position.clone(),
        tail: new THREE.Vector3(),
        prev: new THREE.Vector3(),
        head: new THREE.Vector3(),
        restDir: new THREE.Vector3(),
        hangDir: tailBone.position.clone().normalize().applyQuaternion(bone.getWorldQuaternion(new THREE.Quaternion())).applyQuaternion(rootQi),
        len: 0,
        cols: p.cols.map((c) => capByName[c]).filter((c) => c),
        depth: depth(bone),
        target: new THREE.Vector3(),
        h0: new THREE.Vector3(),
        h1: new THREE.Vector3(),
        t0: new THREE.Vector3(),
        t1: new THREE.Vector3(),
      });
    }
    // os pais antes dos filhos
    this.joints.sort((x, y) => x.depth - y.depth);
    for (const j of this.joints) {
      const L = this.levels[this.levels.length - 1];
      if (L && L[0].depth === j.depth) L.push(j);
      else this.levels.push([j]);
    }
  }

  reset() {
    this.fresh = true;
  }

  private inv = new THREE.Matrix4();
  private gm = new THREE.Matrix4();
  private spring = new THREE.Vector3();
  private modelQ = new THREE.Quaternion();
  private hang = new THREE.Vector3();

  // depois da animação e dos braços; `group` = o Escrivão inteiro (para a mureta, em coordenadas dele); `press` = a mureta a esta distância à frente
  step(dt: number, t: number, group: THREE.Object3D, press?: number) {
    if (!this.joints.length) return;
    this.model.updateMatrixWorld(true);
    group.getWorldScale(_s);
    const sc = _s.x;
    // um salto (a cena trocou de lugar, ou o jogo parou um tempo): recomeça do repouso
    group.getWorldPosition(_v);
    if (dt > 0.25 || _v.distanceTo(this.lastRoot) > 0.6 * sc) this.fresh = true;
    this.lastRoot.copy(_v);
    for (const c of this.caps) {
      c.wa.copy(c.al).applyMatrix4(c.a.matrixWorld);
      c.wb.copy(c.bl).applyMatrix4(c.b.matrixWorld);
    }
    const acc0 = this.acc;
    this.acc = Math.min(this.acc + dt, 30 * H);
    let n = 0;
    while (this.acc >= H) {
      this.acc -= H;
      n++;
    }
    this.gm.copy(group.matrixWorld);
    this.inv.copy(group.matrixWorld).invert();
    const fresh = this.fresh;
    this.fresh = false;
    const modelQ = this.model.getWorldQuaternion(this.modelQ);
    const hang = this.hang;
    for (const L of this.levels) {
      for (const j of L) {
        const parent = j.bone.parent!;
        // a cabeça do osso e a ponta de repouso (onde a animação a deixaria)
        j.bone.quaternion.copy(j.restQ);
        j.bone.updateMatrixWorld(false);
        j.h0.copy(j.h1);
        j.t0.copy(j.t1);
        j.bone.getWorldPosition(j.h1);
        parent.getWorldQuaternion(_q).multiply(j.restQ);
        j.len = j.tailLocal.length() * j.bone.getWorldScale(_v2).x;
        j.restDir.copy(j.tailLocal).normalize().applyQuaternion(_q);
        // a ponta de repouso: para onde o corpo a leva, misturado com o pano pendendo de pé (`hang`)
        hang.copy(j.hangDir).applyQuaternion(modelQ).multiplyScalar(j.p.hang).addScaledVector(j.restDir, 1 - j.p.hang).normalize();
        j.t1.copy(j.h1).addScaledVector(hang, j.len);
        if (fresh) {
          j.h0.copy(j.h1);
          j.t0.copy(j.t1);
          j.tail.copy(j.t1);
          j.prev.copy(j.t1);
        }
      }
      for (let i = 0; i < n; i++) {
        const u = Math.min(1, Math.max(0, ((i + 1) * H - acc0) / Math.max(dt, 1e-6)));
        for (const j of L) {
          j.head.lerpVectors(j.h0, j.h1, u);
          j.target.lerpVectors(j.t0, j.t1, u);
          // inércia + mola para o repouso + gravidade (+ brisa)
          _v2.subVectors(j.tail, j.prev).multiplyScalar(Math.sqrt(1 - j.p.damp));
          j.prev.copy(j.tail);
          this.spring.subVectors(j.target, j.tail);
          j.tail.add(_v2).addScaledVector(this.spring, j.p.k * H * H).addScaledVector(DOWN, G * j.p.grav * sc * H * H);
          if (this.wind > 0) {
            const w = this.wind * (0.6 + 0.4 * Math.sin(t * 1.7 + j.head.y * 3) * Math.sin(t * 0.63)) * 2.2 * sc * H * H;
            j.tail.x += w * 0.8;
            j.tail.z += w * 0.5;
          }
        }
        for (const j of L) this.constrain(j, sc, press);
      }
      for (const j of L) {
        // o osso aponta para a ponta simulada
        const parent = j.bone.parent!;
        _v2.lerpVectors(j.prev, j.tail, this.acc / H).sub(j.h1).normalize();
        _q2.setFromUnitVectors(j.restDir, _v2);
        parent.getWorldQuaternion(_q);
        _q2.multiply(_q3.copy(_q).multiply(j.restQ));
        j.bone.quaternion.copy(_q.invert().multiply(_q2));
        j.bone.updateMatrixWorld(true);
      }
    }
  }

  private constrain(j: Joint, sc: number, press?: number) {
    for (let pass = 0; pass < 2; pass++) {
      // o comprimento do pano não muda
      _v2.subVectors(j.tail, j.head);
      const d = _v2.length() || 1e-6;
      j.tail.copy(j.head).addScaledVector(_v2, j.len / d);
      // as cápsulas empurram a ponta para fora
      for (const c of j.cols) {
        const r = (c.r + j.p.r) * sc;
        const ab = _s.subVectors(c.wb, c.wa);
        const tt = THREE.MathUtils.clamp(_v2.subVectors(j.tail, c.wa).dot(ab) / Math.max(ab.lengthSq(), 1e-9), 0, 1);
        const cp = _v2.copy(c.wa).addScaledVector(ab, tt);
        const off = cp.sub(j.tail).negate(); // da cápsula até a ponta
        const dist = off.length();
        if (dist < r && dist > 1e-6) j.tail.addScaledVector(off, (r - dist) / dist);
      }
      // a mureta à frente (abaixo de 0,9 m o pano se achata contra ela) e o chão (a barra não entra nele)
      const lp = _v2.copy(j.tail).applyMatrix4(this.inv);
      let moved = false;
      if (press !== undefined && lp.y < 0.9 && lp.z > press - j.p.r) {
        lp.z = press - j.p.r;
        moved = true;
      }
      if (lp.y < 0.015) {
        lp.y = 0.015;
        moved = true;
      }

      if (moved) j.tail.copy(lp.applyMatrix4(this.gm));
    }
  }
}
