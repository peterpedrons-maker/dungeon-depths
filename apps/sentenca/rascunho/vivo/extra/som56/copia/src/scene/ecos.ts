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
  bob?: number; // (m) a bacia sobe (+) ou desce (−): o sobe e desce do andar (`ecoWalker`)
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
  const hipH = 0.92 - sit * (0.92 - (p.seat ?? 0.46)) - cr * 0.42 + (p.bob ?? 0);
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
  return { sit: n(a.sit, b.sit), seat: a.seat ?? b.seat, crouch: n(a.crouch, b.crouch), lean: n(a.lean, b.lean), twist: n(a.twist, b.twist), head: n(a.head, b.head), headYaw: n(a.headYaw, b.headYaw), armR: v3(a.armR, b.armR), armL: v3(a.armL, b.armL), legR: v2(a.legR, b.legR), legL: v2(a.legL, b.legL), book: n(a.book, b.book), bob: n(a.bob, b.bob) };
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
  // O SUMIÇO (cap. 4, a cidade): 0 = inteiro; de 0 a 1 os pontos se soltam e apagam; 1 = sumiu; de 1 a 2 volta, pontilhado (2 = 0)
  some(v: number): void;
  // (DESIGN.md §250, a s6 do capítulo 4: os ecos como peça) O GESTO MUDA: as poses-chave e o laço novos entram no FIM do laço em que ele está
  // (sem piscar e sem cortar o gesto no meio; chamar de novo antes disso troca o que vai entrar). `ja` = agora (no escuro da recusa, quando a sala
  // volta ao começo). O laço novo começa do 0
  gesto(keys: [number, EcoPose][], period: number, ja?: boolean): void;
  // em que ponto do laço ele está (0..1) e o gesto que está fazendo agora (as mesmas `keys` passadas: quem chama as reconhece), no último `update`
  fase(): number;
  keys(): [number, EcoPose][];
}

// o material dos pontos de um eco (cintila, treme um pixel, dissolve pelo `uFade`, `uGain` = o brilho)
function ecoMat(color: number, gain: number) {
  // (`share`: o `withFog` copia os valores, e sem isto o relógio ficava parado e os pontos não cintilavam nem tremiam)
  return share(new THREE.ShaderMaterial({
    uniforms: withFog({ uT: fxClock, uDim: fxDim, uColor: { value: new THREE.Color(color) }, uFade: { value: 1 }, uGain: { value: gain }, uSome: { value: 0 } }),
    vertexShader: `
      ${FOG_PARS}
      uniform float uT; uniform float uFade; uniform float uGain;
      attribute vec2 aSeed;
      uniform float uSome;
      #ifdef SOME_PONTO
      attribute float aSome;
      #endif
      varying float vA;
      void main(){
        float k = aSeed.y;
        vec3 p = position;
        // treme um pixel (cada ponto no seu tempo)
        p += vec3(sin(uT * 3.1 + k * 7.0), sin(uT * 2.3 + k * 5.0), cos(uT * 2.7 + k * 3.0)) * 0.006;
        // O SUMIÇO (Eco.some): de 0 a 1 os pontos se soltam do vulto, um pouco antes ou depois uns dos outros, sobem um palmo e apagam; de 1 a 2
        // ele volta, pontilhado, no lugar
        float some = uSome;
        #ifdef SOME_PONTO
        some = max(some, aSome);
        #endif
        float solta = 1.0;
        if (some > 1.0) solta = step(aSeed.x, some - 1.0);
        else if (some > 0.0) {
          float s = clamp((some - aSeed.x * 0.45) / 0.55, 0.0, 1.0);
          p += vec3(sin(k * 13.0) * 0.2, 0.3 + fract(k * 3.3) * 0.45, cos(k * 17.0) * 0.2) * s * s;
          solta = (1.0 + 2.0 * smoothstep(0.0, 0.15, s)) * (1.0 - smoothstep(0.35 + 0.4 * fract(k * 5.7), 1.0, s));
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = 1.0;
        float tw = 0.5 + 0.5 * sin(uT * (0.7 + fract(k * 2.1) * 1.6) + k * 20.0);
        float on = step(aSeed.x, uFade); // a dissolução pontilhada: cada ponto some no seu limiar
        tw = tw * tw * tw;
        vA = on * solta * (0.12 + 0.7 * tw) * uGain * ${fogFade('-mv.z')}; // (quase sempre fraco, de vez em quando aceso: poeira, não corpo)
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uDim;
      varying float vA;
      void main(){ if (vA < 0.1) discard; gl_FragColor = vec4(uColor * min(vA, 1.0) * uDim, 1.0); }`,
    transparent: false,
    depthWrite: false,
    fog: true,
  }));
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
  const mat = ecoMat(o.color ?? 0xdcdcc8, o.gain ?? 1);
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
  // o gesto de agora (o laço começa em `base`, no relógio dele: t + atraso) e o que vai entrar no fim deste laço
  let K0 = o.keys;
  let P0 = o.period;
  let base = 0;
  let prox: { keys: [number, EcoPose][]; period: number } | null = null;
  let fAgora = 0;
  const poseAt = (f: number): EcoPose => {
    const K = K0;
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
  let tUlt = 0;
  const update = (t: number) => {
    const tt = t + (o.delay ?? 0);
    tUlt = t;
    if (prox) {
      // o laço acabou (ou o relógio voltou): o gesto novo começa no começo do laço de agora
      const n = Math.floor((tt - base) / P0);
      if (n !== 0) {
        base = n > 0 ? base + n * P0 : tt;
        K0 = prox.keys;
        P0 = prox.period;
        prox = null;
      }
    }
    const raw = (tt - base) / P0;
    if (!prox && (raw >= 1 || raw < 0)) base += Math.floor(raw) * P0; // (o laço corre: a base acompanha, para o fim do laço ser achado)
    const f = ((((tt - base) / P0) % 1) + 1) % 1;
    fAgora = f;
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
  return {
    points,
    update,
    gain: (v: number) => void (mat.uniforms.uGain.value = v),
    some: (v: number) => void (mat.uniforms.uSome.value = v >= 2 ? 0 : v),
    gesto(keys, period, ja) {
      if (ja) {
        K0 = keys;
        P0 = period;
        prox = null;
        base = tUlt + (o.delay ?? 0);
        return;
      }
      if (keys === K0 && period === P0) prox = null;
      else prox = { keys, period };
    },
    fase: () => fAgora,
    keys: () => K0,
  };
}

// a pose de um laço de poses-chave na fase f (0..1), suave entre uma e outra: a mesma conta do `makeEco` (para quem monta a pose fora dele, como
// quem anda: a pose do gesto e, por cima, as pernas do andar)
export function keyPose(K: [number, number][] | [number, EcoPose][], f: number): EcoPose {
  const KK = K as [number, EcoPose][];
  if (KK.length === 1) return KK[0][1];
  for (let i = 0; i < KK.length; i++) {
    const [t0, p0] = KK[i];
    const [t1, p1] = KK[(i + 1) % KK.length];
    const end = i + 1 < KK.length ? t1 : t1 + 1;
    if (f >= t0 && f < end) {
      const u = (f - t0) / Math.max(1e-4, end - t0);
      return lerpPose(p0, p1, u * u * (3 - 2 * u));
    }
  }
  const [tl, pl] = KK[KK.length - 1];
  const u = (f + 1 - tl) / Math.max(1e-4, 1 + KK[0][0] - tl);
  return lerpPose(pl, KK[0][1], u * u * (3 - 2 * u));
}

// ── O ANDAR (§202, pedido do Pedro: «os ecos andam deslizando»). Um ciclo de passo de verdade, o mesmo para todo eco que anda: quem chama só
// diz ONDE o eco está e PARA ONDE olha a cada quadro (`update`), e pede a pose (`pose(base)`). Por dentro:
//  · a FASE do passo anda com a DISTÂNCIA percorrida (não com o tempo): um ciclo = dois passos = `2 × step` metros. O pé de apoio fica PARADO no
//    chão (no vulto, ele recua exatamente o que o corpo avança) e o outro passa por cima, levantando; as pernas saem de uma conta de dois ossos
//    (coxa e canela de 0,44 m: o pé vai aonde tem de ir, o joelho dobra o que precisa);
//  · a bacia desce no apoio duplo e sobe no meio do passo; os braços vão em contrafase com as pernas; o tronco inclina um nada para a frente e o
//    peito gira um pouco contra a bacia;
//  · ENTRADA E SAÍDA suaves: o peso do andar (`k`) sobe e desce com a velocidade (≈0,25 s), e as passadas encolhem junto (os pés voltam para
//    baixo do corpo ao parar);
//  · VIRAR NO LUGAR: girando parado, a fase anda com o giro (passinhos curtos, `turnStep` m por radiano), sem rodar como pião.
export interface EcoWalker {
  update(x: number, z: number, yaw: number, dt: number): void;
  pose(base: EcoPose): EcoPose;
  reset(x: number, z: number, yaw: number): void;
  readonly k: number;
  readonly phase: number;
}
export function ecoWalker(o: { step?: number; turnStep?: number; duty?: number } = {}): EcoWalker {
  const STEP = o.step ?? 0.42; // (m) o comprimento de um passo
  const C = 2 * STEP; // um ciclo
  const D = o.duty ?? 0.6; // a parte do ciclo em que cada pé fica no chão
  const TURN = o.turnStep ?? 0.22;
  let px = NaN;
  let pz = 0;
  let pyaw = 0;
  let dist = 0; // a distância andada (que dirige a fase)
  let k = 0; // o peso do andar (0 = parado, 1 = andando)
  let amp = 0; // o tamanho da passada (1 = passo inteiro; virando no lugar, menor)
  let fwd = 1; // (para a frente ou de ré: o pé de apoio recua no sentido do movimento)
  const A = 0.44; // coxa = canela
  // a perna que leva o pé de (0, alturaDaBacia) até (fz, fy), no plano do vulto: [coxa para a frente, dobra do joelho]
  const ik = (hipY: number, fz: number, fy: number): [number, number] => {
    const dy = hipY - fy;
    let L = Math.hypot(fz, dy);
    L = Math.min(L, 2 * A - 0.004);
    const cin = Math.max(-1, Math.min(1, 1 - (L * L) / (2 * A * A)));
    const bend = Math.PI - Math.acos(cin);
    const ang = Math.atan2(fz, dy);
    return [ang + bend / 2, bend];
  };
  // a posição do pé de uma perna na fase u (0..1, 0 = o pé tocando o chão na frente): [z no vulto, altura]
  const foot = (u: number): [number, number] => {
    const half = (C * D) / 2;
    if (u < D) return [half - (u / D) * 2 * half, 0]; // no chão: recua o que o corpo anda
    const v = (u - D) / (1 - D); // no ar: volta para a frente, levantando
    const e = v * v * (3 - 2 * v);
    return [-half + e * 2 * half, Math.sin(Math.PI * v) * 0.09];
  };
  const self: EcoWalker = {
    get k() {
      return k;
    },
    get phase() {
      return ((dist / C) % 1 + 1) % 1;
    },
    reset(x, z, yaw) {
      px = x;
      pz = z;
      pyaw = yaw;
      k = 0;
      amp = 0;
    },
    update(x, z, yaw, dt) {
      if (Number.isNaN(px) || dt <= 0) return self.reset(x, z, yaw);
      const dx = x - px;
      const dz = z - pz;
      let dyaw = yaw - pyaw;
      dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
      px = x;
      pz = z;
      pyaw = yaw;
      const d = Math.hypot(dx, dz);
      if (d > 1.2) return self.reset(x, z, yaw); // (um salto: o laço recomeçou)
      // para onde ele anda, no vulto (o vulto olha para +z local): de ré, o pé recua para o outro lado
      const along = dx * Math.sin(yaw) + dz * Math.cos(yaw);
      if (d > 1e-5) fwd = along >= -0.3 * d ? 1 : -1;
      const turn = Math.abs(dyaw) * TURN;
      dist += d + turn;
      const v = (d + turn) / dt;
      const alvo = Math.min(1, v / 0.35);
      k += (alvo - k) * Math.min(1, dt / 0.22);
      const ampAlvo = d > turn * 0.5 ? 1 : 0.45;
      amp += (ampAlvo - amp) * Math.min(1, dt / 0.3);
    },
    pose(base) {
      if (k < 0.01) return base;
      const f = self.phase;
      const w = k * k * (3 - 2 * k);
      const a = w * amp;
      // a bacia: mais baixa no apoio duplo (as duas pernas abertas), mais alta no meio do passo
      const bob = (-0.022 - 0.018 * Math.cos(f * 4 * Math.PI)) * a;
      const hipY = 0.92 + (base.bob ?? 0) + bob - 0.03;
      const legOf = (u: number): [number, number] => {
        const [fz, fy] = foot(u);
        return ik(hipY, fz * a * fwd, 0.012 + fy * a);
      };
      const lR = legOf(f);
      const lL = legOf((f + 0.5) % 1);
      const mix2 = (b: [number, number] | undefined, q: [number, number]): [number, number] => [(b?.[0] ?? 0) * (1 - w) + q[0] * w, (b?.[1] ?? 0) * (1 - w) + q[1] * w];
      const sw = Math.cos(f * 2 * Math.PI) * 0.32 * a * fwd; // (o pé direito na frente em f = 0: o braço direito atrás)
      const armR = base.armR ?? [0.05, 0.08, 0.12];
      const armL = base.armL ?? [0.05, 0.08, 0.12];
      return {
        ...base,
        bob: (base.bob ?? 0) + bob,
        lean: (base.lean ?? 0) + 0.07 * a,
        twist: (base.twist ?? 0) + 0.07 * Math.cos(f * 2 * Math.PI) * a,
        legR: mix2(base.legR, lR),
        legL: mix2(base.legL, lL),
        armR: [armR[0] - sw, armR[1], armR[2] + 0.18 * a],
        armL: [armL[0] + sw, armL[1], armL[2] + 0.18 * a],
      };
    },
  };
  return self;
}

// (DESIGN.md §250) UMA COISA EM PONTOS, como os ecos (o mesmo material: cintila, treme, dissolve): a cópia de uma pedra na mão de um eco, o pó de
// luz de uma batida. Um bloco `w × h × d` com os pontos na pele (mais nas arestas: o bloco se lê), o meio no 0 do grupo. `fade(v)` (0..1) dissolve
// pontilhado, `gain(v)` acende
export function ecoCaixa(w: number, h: number, d: number, o: { n?: number; seed?: number; color?: number; gain?: number } = {}) {
  const N = o.n ?? 90;
  let s = ((o.seed ?? 3) * 9301 + 49297) >>> 0 || 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffffff) / 0x1000000;
  const pos = new Float32Array(N * 3);
  const seed = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    // metade nas arestas (o desenho do bloco), metade nas faces
    const q = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
    const eixo = Math.floor(rnd() * 3);
    q[eixo] = rnd() < 0.5 ? -0.5 : 0.5;
    if (i % 2 === 0) {
      const outro = (eixo + 1 + Math.floor(rnd() * 2)) % 3;
      q[outro] = rnd() < 0.5 ? -0.5 : 0.5;
    }
    pos.set([q[0] * w, q[1] * h, q[2] * d], i * 3);
    seed[i * 2] = rnd();
    seed[i * 2 + 1] = rnd() * 10;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));
  const mat = ecoMat(o.color ?? 0xdcdcc8, o.gain ?? 1.4);
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 6;
  points.userData.noPlan = true;
  points.userData.noCollide = true;
  return {
    points,
    fade: (v: number) => void (mat.uniforms.uFade.value = v),
    gain: (v: number) => void (mat.uniforms.uGain.value = v),
  };
}
