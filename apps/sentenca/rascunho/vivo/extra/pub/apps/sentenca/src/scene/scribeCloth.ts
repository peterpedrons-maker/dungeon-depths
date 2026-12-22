// A ROUPA DO ESCRIVÃO COM VIDA (DESIGN.md §114). O arquivo do Escrivão animado traz, além do esqueleto do Mixamo, "ossos de pano"
// (`tools/escrivao_pano.py`): correntes que nascem no corpo e vão até a ponta de cada peça solta — a barra (8 correntes do cinto ao joelho e do
// joelho à barra), a ponta da estola, a capa curta (8), o capuz (2 ossos até a ponta), as mangas em sino e o pêndulo da chave. Cada corrente
// termina num osso "_fim", que diz onde fica a ponta em repouso.
//
// Aqui, a cada quadro, depois da animação e dos braços por código, cada osso de pano é uma MOLA COM PESO (a ponta é um ponto com inércia, puxado
// de volta para onde a animação a deixaria, com gravidade e atrito do ar), simulada no mundo: quando o Escrivão anda, a barra fica para trás e
// balança a cada passo; quando ele para, o pano ainda vai um pouco e assenta; quando ele se debruça, a capa e a estola pendem; com o braço
// erguido, a boca da manga cai. E nada atravessa nada: as pernas, o tronco e os braços são cápsulas que EMPURRAM o pano (a perna que vai à
// frente leva a barra junto; a manga não entra no casaco), a mureta à frente (`pose.press`) achata a barra em vez de deixá-la atravessar, e o
// chão a segura. As correntes da mesma roda (as 8 da barra, as 8 da capa) se seguram umas às outras: o pano anda como uma peça só, sem abrir
// fendas entre elas nem embolar.
//
// A MANGA ENCOSTA NO CORPO (`bodyPush`): além disso, cada ponto da manga e da luva é empurrado para fora do volume do corpo (o tronco e o sino
// da túnica, que pende na vertical) na placa de vídeo, depois do esqueleto (`scribeRig.ts`): com o braço junto do corpo, a manga se achata
// contra a roupa em vez de entrar nela.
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
  // (a barra pende: quando ele se debruça, o quadril inclina mas o pano cai na vertical, em vez de inclinar junto como uma tábua)
  // (pano pesado: balança devagar e assenta logo, sem tremer)
  saia: { k: 20, damp: 0.11, grav: 0.55, hang: 0.85, r: 0.035, cols: ['coxaL', 'coxaR', 'canelaL', 'canelaR'] },
  estola: { k: 18, damp: 0.08, grav: 0.7, hang: 0.95, r: 0.07, cols: ['coxaL', 'coxaR', 'canelaL', 'canelaR'] },
  capa: { k: 70, damp: 0.12, grav: 0.4, hang: 0.4, r: 0.04, cols: ['bracoL', 'bracoR'] },
  capuz: { k: 38, damp: 0.08, grav: 0.4, hang: 0, r: 0.02, cols: [] },
  manga: { k: 45, damp: 0.1, grav: 0.7, hang: 0, r: 0.07, cols: ['tronco', 'coxaL', 'coxaR'] },
  chave: { k: 3, damp: 0.035, grav: 1, hang: 1, r: 0.03, cols: ['coxaR', 'canelaR'] },
};
// as cápsulas: dois pontos (na pose de ligação, coordenadas do modelo: y para cima, frente +z), cada um preso a um osso, e o raio (m)
const CAPSULES: Record<string, { a: [string, [number, number, number] | null]; b: [string, [number, number, number] | null]; r: number }> = {
  coxaL: { a: ['LeftUpLeg', null], b: ['LeftLeg', null], r: 0.14 },
  coxaR: { a: ['RightUpLeg', null], b: ['RightLeg', null], r: 0.14 },
  canelaL: { a: ['LeftLeg', null], b: ['LeftFoot', null], r: 0.12 },
  canelaR: { a: ['RightLeg', null], b: ['RightFoot', null], r: 0.12 },
  // (o tronco pelo meio do manto: os ossos do Mixamo ficam na frente do corpo, não no meio dele)
  tronco: { a: ['Hips', [0, 0.95, 0]], b: ['Spine2', [0, 1.32, 0]], r: 0.25 },
  bracoL: { a: ['LeftArm', null], b: ['LeftForeArm', null], r: 0.11 },
  bracoR: { a: ['RightArm', null], b: ['RightForeArm', null], r: 0.11 },
};
const H = 1 / 60;
const G = 9.8;
const RING_STIFF = 0.6; // o quanto as correntes vizinhas se seguram (0 = soltas, 1 = presas)
// O CORPO para a manga encostar (coordenadas do modelo, na pose de ligação): o tronco do meio da cintura ao peito, e o sino da túnica da cintura
// para baixo, em pé (ela pende na vertical); raios um pouco menores que a roupa, para a manga encostar nela e não flutuar longe
export const BODY = { waist: [0, 1.0, 0] as [number, number, number], chest: [0, 1.3, 0] as [number, number, number], rTorso: 0.27, r0: 0.28, slope: 0.19 };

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
  ring: string | null; // a roda de correntes (as 8 da barra no mesmo nível, as 8 da capa), e a posição nela
  ringIx: number;
  target: THREE.Vector3; // a ponta de repouso deste quadro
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
  private levels: { joints: Joint[]; rings: Joint[][] }[] = [];
  private waistB: THREE.Bone | null = null;
  private waistL = new THREE.Vector3();
  private chestB: THREE.Bone | null = null;
  private chestL = new THREE.Vector3();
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
    // o corpo para a manga encostar: pontos presos ao quadril e ao peito
    const toLocal = (bone: THREE.Bone, p: [number, number, number]) => new THREE.Vector3(...p).applyMatrix4(root.matrixWorld).applyMatrix4(inv.copy(bone.matrixWorld).invert());
    if (bones.Hips && bones.Spine2) {
      this.waistB = bones.Hips;
      this.waistL = toLocal(bones.Hips, BODY.waist);
      this.chestB = bones.Spine2;
      this.chestL = toLocal(bones.Spine2, BODY.chest);
    }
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
      const p = PARAMS[m[1]] ?? PARAMS.saia;
      const k = +m[3];
      const inRing = (m[1] === 'saia' || m[1] === 'capa') && m[2] !== undefined && /^\d+$/.test(m[2]);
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
        ring: inRing ? `${m[1]}_${k}` : null,
        ringIx: inRing ? +m[2] : 0,
        target: new THREE.Vector3(),
      });
    }
    // os pais antes dos filhos; cada nível de profundidade anda junto (para as rodas se segurarem)
    this.joints.sort((x, y) => x.depth - y.depth);
    for (const j of this.joints) {
      let L = this.levels[this.levels.length - 1];
      if (!L || L.joints[0].depth !== j.depth) this.levels.push((L = { joints: [], rings: [] }));
      L.joints.push(j);
    }
    for (const L of this.levels) {
      const by: Record<string, Joint[]> = {};
      for (const j of L.joints) if (j.ring) (by[j.ring] ??= []).push(j);
      L.rings = Object.values(by).map((r) => r.sort((a, b) => a.ringIx - b.ringIx));
    }
  }

  // o corpo, neste quadro (mundo): a cintura, o peito e os raios, para a manga encostar
  body(out: { waist: THREE.Vector3; chest: THREE.Vector3 }) {
    if (!this.waistB || !this.chestB) return false;
    out.waist.copy(this.waistL).applyMatrix4(this.waistB.matrixWorld);
    out.chest.copy(this.chestL).applyMatrix4(this.chestB.matrixWorld);
    return true;
  }

  reset() {
    this.fresh = true;
  }

  private inv = new THREE.Matrix4();
  private gm = new THREE.Matrix4();
  private spring = new THREE.Vector3();

  // depois da animação e dos braços; `group` = o Escrivão inteiro (para a mureta, em coordenadas dele); `press` = a mureta a esta distância à frente
  step(dt: number, t: number, group: THREE.Object3D, press?: number) {
    if (!this.joints.length) return;
    const root = this.joints[0].bone.parent!;
    root.updateMatrixWorld(true);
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
    this.acc = Math.min(this.acc + dt, 4 * H);
    let n = 0;
    while (this.acc >= H) {
      this.acc -= H;
      n++;
    }
    this.gm.copy(group.matrixWorld);
    this.inv.copy(group.matrixWorld).invert();
    const fresh = this.fresh;
    this.fresh = false;
    const modelQ = this.model.getWorldQuaternion(new THREE.Quaternion());
    const hang = new THREE.Vector3();
    for (const L of this.levels) {
      for (const j of L.joints) {
        const parent = j.bone.parent!;
        // a cabeça do osso e a ponta de repouso (onde a animação a deixaria)
        j.bone.quaternion.copy(j.restQ);
        j.bone.updateMatrixWorld(false);
        j.bone.getWorldPosition(j.head);
        parent.getWorldQuaternion(_q).multiply(j.restQ);
        j.len = j.tailLocal.length() * j.bone.getWorldScale(_v2).x;
        j.restDir.copy(j.tailLocal).normalize().applyQuaternion(_q);
        // a ponta de repouso: para onde o corpo a leva, misturado com o pano pendendo de pé (`hang`)
        hang.copy(j.hangDir).applyQuaternion(modelQ).multiplyScalar(j.p.hang).addScaledVector(j.restDir, 1 - j.p.hang).normalize();
        j.target.copy(j.head).addScaledVector(hang, j.len);
        if (fresh) {
          j.tail.copy(j.target);
          j.prev.copy(j.target);
        }
      }
      for (let i = 0; i < n; i++) {
        for (const j of L.joints) {
          // inércia + mola para o repouso + gravidade (+ brisa)
          _v2.subVectors(j.tail, j.prev).multiplyScalar(1 - j.p.damp);
          j.prev.copy(j.tail);
          this.spring.subVectors(j.target, j.tail);
          j.tail.add(_v2).addScaledVector(this.spring, j.p.k * H * H).addScaledVector(DOWN, G * j.p.grav * sc * H * H);
          if (this.wind > 0) {
            const w = this.wind * (0.6 + 0.4 * Math.sin(t * 1.7 + j.head.y * 3) * Math.sin(t * 0.63)) * 2.2 * sc * H * H;
            j.tail.x += w * 0.8;
            j.tail.z += w * 0.5;
          }
        }
        // as vizinhas da mesma roda se seguram (a distância entre as pontas volta para a de repouso)
        for (const R of L.rings) {
          for (let it = 0; it < 2; it++)
            for (let a = 0; a < R.length; a++) {
              const A = R[a];
              const B = R[(a + 1) % R.length];
              const d0 = A.target.distanceTo(B.target);
              _v2.subVectors(B.tail, A.tail);
              const d = _v2.length();
              if (d < 1e-6) continue;
              const c = ((d - d0) / d) * 0.5 * RING_STIFF;
              A.tail.addScaledVector(_v2, c);
              B.tail.addScaledVector(_v2, -c);
            }
        }
        for (const j of L.joints) this.constrain(j, sc, press);
      }
      for (const j of L.joints) {
        // o osso aponta para a ponta simulada
        const parent = j.bone.parent!;
        _v2.subVectors(j.tail, j.head).normalize();
        _q2.setFromUnitVectors(j.restDir, _v2);
        parent.getWorldQuaternion(_q);
        const world = _q2.multiply(_q.clone().multiply(j.restQ));
        j.bone.quaternion.copy(_q.invert().multiply(world));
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
