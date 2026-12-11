// OS ECOS MUDOS (DIRECAO_DE_ARTE.md §10 e §10.1): vultos do tamanho de uma pessoa feitos de 120 a 250 pontos de UM pixel (como a poeira fina,
// fx.ts), mais densos na borda (os pontos moram na PELE do vulto: projetada, a pele junta pontos na silhueta e deixa o meio quase vazio), na
// cor branco-palha fria da poeira num feixe (nunca dourado: é a escrita acesa; nunca verde-limão: é a cal). Cintilam como a poeira e tremem um
// pixel. Repetem UM gesto só, num laço longo (6 a 10 s) com uma pausa, cada eco no seu atraso; entram e saem por dissolução pontilhada.
// Sem rosto, sem dedos, sem roupa, sem capuz, sem capa em V, sem roxo: de longe, gente; de perto, poeira. Um objeto na mão (um caderno) vira
// um retângulo de pontos. Um desenho por eco (THREE.Points); a pose é montada no processador (uns 200 pontos por quadro: nada).
// Por ora só as salas-quadro de estilo usam (`?vitrine=cap3`, `?vitrine=cap4`, `?vitrine=juiz`).
import * as THREE from 'three';
import { FOG_PARS, fogFade, fxClock, fxDim, share, withFog } from './fx';

// a pose: ângulos em radianos (0 = de pé, braços caídos). O vulto olha para +z local.
export interface EcoPose {
  sit?: number; // 0..1: sentado (a bacia desce ao assento e as coxas vão para a frente)
  seat?: number; // a altura do assento (m)
  crouch?: number; // 0..1: agachado (joelhos dobrados, a bacia desce)
  lean?: number; // o tronco para a frente
  twist?: number; // o tronco gira (em y)
  head?: number; // + olha para baixo, - para cima
  headYaw?: number;
  armR?: [number, number, number]; // [para a frente/cima, para o lado, dobra do cotovelo]
  armL?: [number, number, number];
  legR?: [number, number]; // [coxa para a frente, dobra do joelho]
  legL?: [number, number];
  book?: number; // 0..1: o caderno na mão esquerda
}
type Seg = { a: number; b: number; rx: number; ry: number };
// as juntas: 0 bacia, 1 peito, 2 pescoço, 3 cabeça, 4..6 ombro/cotovelo/mão dir., 7..9 esq., 10..12 quadril/joelho/pé dir., 13..15 esq.
const SEGS: Seg[] = [
  { a: 0, b: 1, rx: 0.17, ry: 0.11 }, // o tronco (achatado)
  { a: 1, b: 2, rx: 0.06, ry: 0.06 },
  { a: 4, b: 5, rx: 0.055, ry: 0.055 },
  { a: 5, b: 6, rx: 0.045, ry: 0.045 },
  { a: 7, b: 8, rx: 0.055, ry: 0.055 },
  { a: 8, b: 9, rx: 0.045, ry: 0.045 },
  { a: 10, b: 11, rx: 0.075, ry: 0.075 },
  { a: 11, b: 12, rx: 0.055, ry: 0.055 },
  { a: 13, b: 14, rx: 0.075, ry: 0.075 },
  { a: 14, b: 15, rx: 0.055, ry: 0.055 },
  { a: 4, b: 7, rx: 0.06, ry: 0.07 }, // a linha dos ombros
];

const rotX = (v: THREE.Vector3, a: number) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return v.set(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
};
const rotZ = (v: THREE.Vector3, a: number) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return v.set(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
};
const rotY = (v: THREE.Vector3, a: number) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return v.set(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
};

// as juntas (locais ao vulto) para uma pose; altura ~1,72 m de pé
function joints(p: EcoPose, J: THREE.Vector3[]) {
  const sit = p.sit ?? 0;
  const cr = p.crouch ?? 0;
  const hipH = 0.92 - sit * (0.92 - (p.seat ?? 0.46)) - cr * 0.42;
  J[0].set(0, hipH, -cr * 0.08);
  const spine = rotY(rotX(new THREE.Vector3(0, 1, 0), p.lean ?? 0), p.twist ?? 0);
  J[1].copy(J[0]).addScaledVector(spine, 0.5);
  J[2].copy(J[1]).addScaledVector(spine, 0.1);
  const hd = rotY(rotX(new THREE.Vector3(0, 1, 0), (p.lean ?? 0) + (p.head ?? 0)), (p.twist ?? 0) + (p.headYaw ?? 0));
  J[3].copy(J[2]).addScaledVector(hd, 0.12);
  const right = rotY(new THREE.Vector3(1, 0, 0), p.twist ?? 0);
  const arm = (side: 1 | -1, a: [number, number, number] | undefined, s: number, e: number, h: number) => {
    const [fw, ab, bend] = a ?? [0.05, 0.08, 0.12];
    J[s].copy(J[1]).addScaledVector(right, 0.19 * side).addScaledVector(spine, -0.04);
    const up = rotY(rotZ(rotX(new THREE.Vector3(0, -1, 0), -fw), ab * side), p.twist ?? 0);
    J[e].copy(J[s]).addScaledVector(up, 0.3);
    const lo = rotY(rotZ(rotX(new THREE.Vector3(0, -1, 0), -fw - bend), ab * side), p.twist ?? 0);
    J[h].copy(J[e]).addScaledVector(lo, 0.27);
  };
  arm(1, p.armR, 4, 5, 6);
  arm(-1, p.armL, 7, 8, 9);
  const leg = (side: 1 | -1, l: [number, number] | undefined, hp: number, kn: number, ft: number) => {
    const fw = (l?.[0] ?? 0) + sit * 1.5 + cr * 1.1;
    const bend = (l?.[1] ?? 0) + sit * 1.5 + cr * 2.1;
    J[hp].copy(J[0]).add(new THREE.Vector3(0.1 * side, -0.03, 0));
    J[kn].copy(J[hp]).addScaledVector(rotX(new THREE.Vector3(0, -1, 0), -fw), 0.44);
    J[ft].copy(J[kn]).addScaledVector(rotX(new THREE.Vector3(0, -1, 0), -fw + bend), 0.44);
  };
  leg(1, p.legR, 10, 11, 12);
  leg(-1, p.legL, 13, 14, 15);
}

// (as juntas de uma pose, para quem precisa saber onde fica o ombro ou a mão: a vitrine da conversa, `?vitrine=ecoconversa`, mira a mão do eco
// na ponta do que ele escreve)
export const ecoJoints = (p: EcoPose) => {
  const J = Array.from({ length: 16 }, () => new THREE.Vector3());
  joints(p, J);
  return J;
};

export const lerpPose = (a: EcoPose, b: EcoPose, k: number): EcoPose => {
  const n = (x?: number, y?: number) => (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k;
  const v3 = (x?: [number, number, number], y?: [number, number, number]): [number, number, number] => {
    const d: [number, number, number] = [0.05, 0.08, 0.12];
    const p = x ?? d;
    const q = y ?? d;
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  };
  const v2 = (x?: [number, number], y?: [number, number]): [number, number] => [n(x?.[0], y?.[0]), n(x?.[1], y?.[1])];
  return { sit: n(a.sit, b.sit), seat: a.seat ?? b.seat, crouch: n(a.crouch, b.crouch), lean: n(a.lean, b.lean), twist: n(a.twist, b.twist), head: n(a.head, b.head), headYaw: n(a.headYaw, b.headYaw), armR: v3(a.armR, b.armR), armL: v3(a.armL, b.armL), legR: v2(a.legR, b.legR), legL: v2(a.legL, b.legL), book: n(a.book, b.book) };
};

export interface EcoOpts {
  x: number;
  y?: number;
  z: number;
  yaw: number; // para onde ele olha (0 = +z)
  // o gesto: as poses-chave e o laço. `keys` = [tempo no laço (0..1), pose]; entre uma e outra, suave
  keys: [number, EcoPose][];
  period: number; // segundos do laço (6 a 10)
  delay?: number; // o atraso deste eco (s)
  n?: number; // pontos (120 a 250)
  color?: number;
  seed?: number;
  fade?: [number, number]; // a parte do laço em que ele aparece inteiro (fora dela, dissolve); padrão: o laço inteiro
  gain?: number; // o brilho dos pontos (1 = o de sempre; mais = mais pontos acesos ao mesmo tempo); `Eco.gain()` muda na hora
  limbs?: number; // o peso dos BRAÇOS na conta dos pontos (1 = o de sempre; 3 = um eco que fala com as mãos: o gesto lê, o tronco fica mais ralo)
}
export interface Eco {
  points: THREE.Points;
  update(t: number): void;
  gain(v: number): void;
}

export function makeEco(o: EcoOpts): Eco {
  const N = o.n ?? 220;
  let s = ((o.seed ?? 1) * 9301 + 49297) >>> 0 || 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  // cada ponto mora numa parte: 0..10 = os segmentos, 11 = a cabeça, 12 = o caderno
  type Pt = { part: number; u: number; a: number; k: number };
  const areas = SEGS.map((g) => g.rx * 2.2 * 0.4);
  areas[0] = 0.55;
  areas[10] = 0.06;
  for (const i of [2, 3, 4, 5]) areas[i] *= o.limbs ?? 1;
  const head = 0.16;
  const book = 0.05;
  const tot = areas.reduce((a, b) => a + b, 0) + head + book;
  const pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    let r = rnd() * tot;
    let part = 0;
    for (; part < SEGS.length; part++) {
      if (r < areas[part]) break;
      r -= areas[part];
    }
    if (part === SEGS.length) part = r < head ? 11 : 12;
    pts.push({ part, u: rnd(), a: rnd() * Math.PI * 2, k: 0.92 + rnd() * 0.12 });
  }
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    seed[i * 2] = rnd(); // o limiar da dissolução
    seed[i * 2 + 1] = rnd() * 10; // a "pessoa" do ponto (o cintilar)
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));
  // (`share`: o `withFog` copia os valores, e sem isto o relógio ficava parado e os pontos não cintilavam nem tremiam)
  const mat = share(new THREE.ShaderMaterial({
    uniforms: withFog({ uT: fxClock, uDim: fxDim, uColor: { value: new THREE.Color(o.color ?? 0xdcdcc8) }, uFade: { value: 1 }, uGain: { value: o.gain ?? 1 } }),
    vertexShader: `
      ${FOG_PARS}
      uniform float uT; uniform float uFade; uniform float uGain;
      attribute vec2 aSeed;
      varying float vA;
      void main(){
        float k = aSeed.y;
        vec3 p = position;
        // treme um pixel (cada ponto no seu tempo)
        p += vec3(sin(uT * 3.1 + k * 7.0), sin(uT * 2.3 + k * 5.0), cos(uT * 2.7 + k * 3.0)) * 0.006;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = 1.0;
        float tw = 0.5 + 0.5 * sin(uT * (0.7 + fract(k * 2.1) * 1.6) + k * 20.0);
        float on = step(aSeed.x, uFade); // a dissolução pontilhada: cada ponto some no seu limiar
        tw = tw * tw * tw;
        vA = on * (0.12 + 0.7 * tw) * uGain * ${fogFade('-mv.z')}; // (quase sempre fraco, de vez em quando aceso: poeira, não corpo)
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uDim;
      varying float vA;
      void main(){ if (vA < 0.1) discard; gl_FragColor = vec4(uColor * min(vA, 1.0) * uDim, 1.0); }`,
    transparent: false,
    depthWrite: false,
    fog: true,
  }));
  const points = new THREE.Points(geo, mat);
  points.position.set(o.x, o.y ?? 0, o.z);
  points.rotation.y = o.yaw;
  points.frustumCulled = false;
  points.renderOrder = 6;
  points.userData.noPlan = true;
  points.userData.noCollide = true;
  const J = Array.from({ length: 16 }, () => new THREE.Vector3());
  const ax = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const fwd = new THREE.Vector3(0, 0, 1);
  const tmp = new THREE.Vector3();
  const poseAt = (f: number): EcoPose => {
    const K = o.keys;
    if (K.length === 1) return K[0][1];
    for (let i = 0; i < K.length; i++) {
      const [t0, p0] = K[i];
      const [t1, p1] = K[(i + 1) % K.length];
      const end = i + 1 < K.length ? t1 : t1 + 1;
      if (f >= t0 && f < end) {
        const u = (f - t0) / Math.max(1e-4, end - t0);
        return lerpPose(p0, p1, u * u * (3 - 2 * u));
      }
    }
    // antes da primeira chave: o fim do laço volta para ela
    const [tl, pl] = K[K.length - 1];
    const u = (f + 1 - tl) / Math.max(1e-4, 1 + K[0][0] - tl);
    return lerpPose(pl, K[0][1], u * u * (3 - 2 * u));
  };
  const update = (t: number) => {
    const f = ((((t + (o.delay ?? 0)) / o.period) % 1) + 1) % 1;
    const p = poseAt(f);
    joints(p, J);
    if (o.fade) {
      const [a, b] = o.fade;
      const w = 0.08;
      mat.uniforms.uFade.value = Math.min(THREE.MathUtils.smoothstep(f, a - w, a), 1 - THREE.MathUtils.smoothstep(f, b, b + w));
    }
    for (let i = 0; i < N; i++) {
      const q = pts[i];
      if (q.part < SEGS.length) {
        const g = SEGS[q.part];
        ax.subVectors(J[g.b], J[g.a]);
        const len = ax.length();
        ax.divideScalar(len || 1);
        e1.crossVectors(ax, Math.abs(ax.dot(fwd)) > 0.9 ? new THREE.Vector3(0, 1, 0) : fwd).normalize(); // (a largura)
        e2.crossVectors(e1, ax).normalize(); // (a espessura)
        // o tronco: mais largo nos ombros que na cintura
        const rx = q.part === 0 ? g.rx * (0.78 + 0.3 * q.u) : g.rx;
        tmp.copy(J[g.a]).lerp(J[g.b], q.u).addScaledVector(e1, Math.cos(q.a) * rx * q.k).addScaledVector(e2, Math.sin(q.a) * g.ry * q.k);
      } else if (q.part === 11) {
        // a cabeça: um ovo (um pouco mais alto que largo)
        const th = Math.acos(2 * q.u - 1);
        tmp.set(Math.sin(th) * Math.cos(q.a) * 0.095, Math.cos(th) * 0.12, Math.sin(th) * Math.sin(q.a) * 0.1).multiplyScalar(q.k).add(J[3]);
      } else {
        // o caderno: um retângulo de pontos (só a borda e umas linhas) na mão esquerda, junto do peito
        const on = (p.book ?? 0) > 0.5;
        const per = q.u * 4;
        const side = Math.floor(per);
        const w = per - side;
        const bw = 0.17;
        const bh = 0.23;
        const lx = side === 0 ? w * bw : side === 1 ? bw : side === 2 ? (1 - w) * bw : 0;
        const ly = side === 0 ? 0 : side === 1 ? w * bh : side === 2 ? bh : (1 - w) * bh;
        tmp.set(lx - bw * 0.2, ly - bh * 0.5, 0.06).add(J[9]);
        if (!on) tmp.set(0, -10, 0);
      }
      pos[i * 3] = tmp.x;
      pos[i * 3 + 1] = tmp.y;
      pos[i * 3 + 2] = tmp.z;
    }
    geo.attributes.position.needsUpdate = true;
  };
  update(0);
  return { points, update, gain: (v: number) => void (mat.uniforms.uGain.value = v) };
}
