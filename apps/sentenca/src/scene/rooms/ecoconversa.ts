// A CONVERSA COM O ECO (?vitrine=ecoconversa; docs/IDEIAS_PUZZLES.md, ideia 20; docs/cap3/arte.md). Um TESTE VISUAL, fora do jogo: sem
// puzzle, sem reconhecimento de escrita, nada salvo, nenhum furo contado. O cenário é o quadro do capítulo 3 (cap3estilo.ts, a galeria das
// testemunhas), sem mudar nada nele; a cena acontece no trecho livre da cantaria entre a última pilastra (z = −22) e a porta, no frio do poço.
// A CENA (um laço de 12 s, roteirizado): um eco anda devagar pela galeria, vindo da porta; o jogador chega perto; o eco para, vira a cabeça e
// ergue a mão (o cumprimento). O jogador escreve com o giz na parede, traço a traço, VOCÊ PERGUNTA («você?»); o eco o olha escrever, vem até
// a parede, se inclina para a escrita (lê) e responde ESCREVENDO ao lado, em pontos de luz da matéria dele (o branco-palha frio dos ecos, nunca
// dourado), que acendem ponto a ponto atrás da mão dele: EU ESPERAR (eu, ficar, depois). Depois aponta o caminho (a porta), a escrita dele se
// desfaz em pó de luz, e ele vai embora se desfazendo. As palavras são PROVISÓRIAS (o texto é do `narrador`).
// Em desenvolvimento a câmera é roteirizada (pela `__trailerCam` do motor) e a mão do giz risca sozinha (`__handDraw`); `&livre=1` solta a
// câmera. Para as capturas: `__ecoConversa = { t }` congela o instante (s); `__ecoConversaLoop` é a duração do laço.
import * as THREE from 'three';
import { buildCap3Estilo } from './cap3estilo';
import { ecoJoints, makeEco, type EcoOpts, type EcoPose } from '../ecos';
import { Chalk } from '../chalk';
import { FOG_PARS, fogFade, fxClock, fxDim, withFog } from '../fx';
import { glyphsOf, type GlyphDef } from '../../story/lexicon';
import type { ChalkDot, Ctx, Room } from '../types';

const LOOP = 12;
const XL = -3.4; // a face da parede de cantaria (cap3estilo.ts)
const Y = new THREE.Vector3(0, 1, 0);
const sm = (a: number, b: number, t: number) => {
  const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// ══ A ESCRITA: os glifos de verdade (o mesmo desenho de book/font.ts: a moldura de meia-largura 56, as casas a 34, os pontos de raio 7 e 10 e o
// anel de 20, em unidades do símbolo), deitados na parede: u para a direita de quem olha a parede (−z), v para cima ══
type P2 = [number, number]; // [z, y] na parede
type Stroke = { pts: P2[]; dot?: number; ring?: number }; // um traço (polilinha), um ponto (raio, m) ou um anel (lado, m)
function glyphStrokesWall(g: GlyphDef, zc: number, yc: number, h: number): Stroke[] {
  const k = h / 56;
  const at = (gx: number, gy: number): P2 => [zc - gx * k, yc - gy * k];
  const cell = (i: number): P2 => at(((i % 3) - 1) * 34, (Math.floor(i / 3) - 1) * 34);
  const L = -56;
  const R = 56;
  const T = -56;
  const B = 56;
  const out: Stroke[] = [];
  // a moldura é UM traço (a mão não levanta nos cantos)
  const fr: Record<string, [number, number][]> = {
    full: [[L, T], [R, T], [R, B], [L, B], [L, T]],
    U: [[L, T], [L, B], [R, B], [R, T]],
    N: [[L, B], [L, T], [R, T], [R, B]],
    R: [[R, T], [L, T], [L, B], [R, B]],
    L: [[L, T], [R, T], [R, B], [L, B]],
  };
  if (g.F === 'V') out.push({ pts: [at(L, T), at(L, B)] }, { pts: [at(R, T), at(R, B)] });
  else if (g.F && fr[g.F]) out.push({ pts: fr[g.F].map(([x, y]) => at(x, y)) });
  for (const [a, b] of g.l) out.push({ pts: [cell(a), cell(b)] });
  for (const i of g.p) out.push({ pts: [cell(i)], dot: (g.big.includes(i) ? 10 : g.s ? 4.2 : 7) * k });
  for (const i of g.ring) out.push({ pts: [cell(i)], ring: 20 * k });
  return out;
}
// uma frase: as palavras (as compostas viram os símbolos delas), da esquerda para a direita de quem olha a parede; dentro da palavra os
// símbolos ficam mais juntos que entre as palavras
function lineStrokes(words: string[], z0: number, yc: number, h: number, inWord: number, between: number): Stroke[][] {
  const out: Stroke[][] = [];
  let z = z0 - h;
  words.forEach((w, wi) => {
    glyphsOf(w).forEach((g, gi) => {
      if (gi > 0) z -= 2 * h + inWord;
      else if (wi > 0) z -= 2 * h + between;
      out.push(glyphStrokesWall(g, z, yc, h));
    });
  });
  return out;
}
const polyLen = (p: P2[]) => p.reduce((a, q, i) => (i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
const along = (p: P2[], d: number): P2 => {
  for (let i = 1; i < p.length; i++) {
    const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (d <= l) return [mix(p[i - 1][0], p[i][0], d / (l || 1)), mix(p[i - 1][1], p[i][1], d / (l || 1))];
    d -= l;
  }
  return p[p.length - 1];
};
// um ruído liso de uma dimensão (o tremor da mão)
const wob = (s: number, seed: number) => Math.sin(s * 23 + seed * 1.7) * 0.6 + Math.sin(s * 41 + seed * 3.1) * 0.4;

// ══ O ROTEIRO (segundos do laço) ══
const ME = { from: 3.45, speed: 1.6, lift: 0.07, glyphGap: 0.15, dotS: 0.1 }; // o jogador escreve (a mão de quem risca depressa)
const HE = { from: 6.98, to: 8.75 }; // o eco escreve
const OFF = 9.7; // a escrita dele começa a se desfazer
// onde (na parede): a do jogador à esquerda (junto da pilastra), a dele ao lado, à direita, do mesmo tamanho e um pouco mais alta (outra mão)
const ME_LINE = lineStrokes(['voce', 'perg'], -22.75, 1.46, 0.2, 0.07, 0.14);
const HE_LINE = lineStrokes(['eu', 'esperar'], -23.95, 1.5, 0.2, 0.06, 0.14);

// o plano da escrita do jogador: cada traço com o seu começo e fim no tempo
type Timed = { pts: P2[]; t0: number; t1: number; dot?: number };
const ME_PLAN: Timed[] = (() => {
  const out: Timed[] = [];
  let t = ME.from;
  ME_LINE.forEach((gl, gi) => {
    if (gi > 0) t += ME.glyphGap;
    gl.forEach((s, si) => {
      if (si > 0) t += ME.lift;
      if (s.dot != null) {
        // o ponto, a giz: um rabisco miúdo em volta do centro (duas voltas)
        const r = Math.max(0.008, s.dot * 0.5);
        const [cz, cy] = s.pts[0];
        const pts: P2[] = [];
        for (let a = 0; a <= Math.PI * 4; a += 0.5) pts.push([cz + Math.cos(a) * r * (1 - a / 20), cy + Math.sin(a) * r * (1 - a / 20)]);
        out.push({ pts, t0: t, t1: t + ME.dotS, dot: r });
        t += ME.dotS;
      } else if (s.ring != null) {
        const d = s.ring / 2;
        const [cz, cy] = s.pts[0];
        const pts: P2[] = [[cz + d, cy + d], [cz - d, cy + d], [cz - d, cy - d], [cz + d, cy - d], [cz + d, cy + d]];
        const T = polyLen(pts) / ME.speed;
        out.push({ pts, t0: t, t1: t + T });
        t += T;
      } else {
        const T = polyLen(s.pts) / ME.speed;
        out.push({ pts: s.pts, t0: t, t1: t + T });
        t += T;
      }
    });
  });
  return out;
})();
const ME_END = ME_PLAN[ME_PLAN.length - 1].t1;
// a ponta do giz do jogador no instante t (null = a mão no ar)
function meTip(t: number): P2 | null {
  for (const s of ME_PLAN) if (t >= s.t0 && t <= s.t1) return along(s.pts, ((t - s.t0) / (s.t1 - s.t0)) * polyLen(s.pts));
  return null;
}
function meTipNear(t: number): P2 {
  // (a mão no ar entre um traço e outro: a última ponta, ou a primeira se ainda não começou)
  let last: P2 = ME_PLAN[0].pts[0];
  for (const s of ME_PLAN) {
    if (t < s.t0) return last;
    if (t <= s.t1) return meTip(t)!;
    last = s.pts[s.pts.length - 1];
  }
  return last;
}

// os pontos de luz da escrita dele: ao longo dos traços (a cada ~1,1 cm, tremidos meio centímetro), os pontos do glifo em tufos e os anéis
// num quadrado de pontos; cada ponto com o instante em que acende (a ordem da escrita)
type LightPt = { z: number; y: number; b: number };
const HE_PTS: LightPt[] = (() => {
  const raw: { z: number; y: number; d: number }[] = [];
  let d0 = 0;
  let sd = 7;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) & 0xffff) / 0x10000;
  const pushPath = (pts: P2[], step: number) => {
    const L = polyLen(pts);
    const n = Math.max(1, Math.round(L / step));
    for (let i = 0; i <= n; i++) {
      const [z, y] = along(pts, (i / n) * L);
      raw.push({ z: z + (rnd() - 0.5) * 0.006, y: y + (rnd() - 0.5) * 0.006, d: d0 + (i / n) * L });
      // (um segundo fio, colado e mais solto: o traço de luz tem corpo, não é um pontilhado de um pixel)
      if (rnd() < 0.7) raw.push({ z: z + (rnd() - 0.5) * 0.016, y: y + (rnd() - 0.5) * 0.016, d: d0 + (i / n) * L + 0.004 });
    }
    d0 += L;
  };
  HE_LINE.forEach((gl) => {
    gl.forEach((s) => {
      if (s.dot != null) {
        // o ponto do glifo: um tufo cheio (um miolo e uma volta)
        const [cz, cy] = s.pts[0];
        const r = s.dot;
        raw.push({ z: cz, y: cy, d: d0 });
        for (let a = 0; a < 8; a++) raw.push({ z: cz + Math.cos(a * 0.785) * r * 0.75, y: cy + Math.sin(a * 0.785) * r * 0.75, d: d0 + 0.004 * a });
        for (let a = 0; a < 4; a++) raw.push({ z: cz + Math.cos(a * 1.57 + 0.4) * r * 0.35, y: cy + Math.sin(a * 1.57 + 0.4) * r * 0.35, d: d0 + 0.03 });
        d0 += 0.05;
      } else if (s.ring != null) {
        const d = s.ring / 2;
        const [cz, cy] = s.pts[0];
        pushPath([[cz + d, cy + d], [cz - d, cy + d], [cz - d, cy - d], [cz + d, cy - d], [cz + d, cy + d]], 0.009);
      } else pushPath(s.pts, 0.009);
    });
    d0 += 0.12; // (entre um símbolo e outro a mão vai sem escrever)
  });
  const total = d0;
  return raw.map((r) => ({ z: r.z, y: r.y, b: HE.from + (r.d / total) * (HE.to - HE.from) }));
})();
// a ponta da escrita dele no instante t (o último ponto aceso), e o ponto mais à direita já escrito (ele anda de lado atrás dele)
function heTip(t: number): P2 {
  let best = HE_PTS[0];
  for (const p of HE_PTS) if (p.b <= t && p.b >= best.b) best = p;
  return [best.z, best.y];
}
function heRight(t: number): number {
  let z = HE_PTS[0].z;
  for (const p of HE_PTS) if (p.b <= t) z = Math.min(z, p.z);
  return z;
}

function makeLightWriting(): { obj: THREE.Points; uT: { value: number } } {
  const N = HE_PTS.length;
  const pos = new Float32Array(N * 3);
  const b = new Float32Array(N);
  const seed = new Float32Array(N * 2);
  let s = 91;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  HE_PTS.forEach((p, i) => {
    pos.set([XL + 0.012, p.y, p.z], i * 3);
    b[i] = p.b;
    seed[i * 2] = rnd();
    seed[i * 2 + 1] = rnd() * 10;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aB', new THREE.BufferAttribute(b, 1));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));
  const uT = { value: 0 };
  const mat = new THREE.ShaderMaterial({
    uniforms: withFog({ uT, uClock: fxClock, uDim: fxDim, uOff: { value: OFF }, uColor: { value: new THREE.Color(0xdcdcc8) } }),
    vertexShader: `
      ${FOG_PARS}
      uniform float uT; uniform float uClock; uniform float uOff;
      attribute float aB; attribute vec2 aSeed;
      varying float vA;
      void main(){
        vec3 p = position;
        float k = aSeed.y;
        float age = uT - aB;
        float on = step(0.0, age);
        float flash = on * exp(-age * 5.0); // (o ponto nasce aceso e assenta)
        // treme um pixel, como a matéria dele
        p += vec3(sin(uClock * 3.1 + k * 7.0), sin(uClock * 2.3 + k * 5.0), cos(uClock * 2.7 + k * 3.0)) * 0.003;
        // O PÓ DE LUZ: cada ponto se solta no seu tempo (na ordem da escrita, com sorte), sai da parede, deriva de lado e cai devagar, e apaga
        float od = uT - (uOff + aSeed.x * 0.45 + (aB - ${HE.from.toFixed(2)}) * 0.18);
        float gone = 1.0;
        if (od > 0.0) {
          p.x += (0.05 + 0.09 * aSeed.x) * od;
          p.y += (0.05 * sin(k * 3.0) - 0.16 * od) * od;
          p.z += (fract(k * 3.7) - 0.5) * 0.18 * od;
          gone = (1.0 - smoothstep(0.0, 0.5 + aSeed.x * 0.5, od)) * (1.0 + 0.9 * exp(-od * 6.0));
        }
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = flash > 0.4 ? 2.0 : 1.0;
        float tw = 0.5 + 0.5 * sin(uClock * (0.9 + fract(k * 2.1) * 1.4) + k * 20.0);
        vA = on * (0.8 + 0.35 * tw + 1.1 * flash) * gone * ${fogFade('-mv.z')};
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uDim;
      varying float vA;
      void main(){ if (vA < 0.1) discard; gl_FragColor = vec4(uColor * min(vA, 1.5) * uDim, 1.0); }`,
    transparent: false,
    depthWrite: false,
    fog: true,
  });
  mat.uniforms.uClock = fxClock; // (o `withFog` copia os valores: o relógio tem de ser o mesmo objeto)
  mat.uniforms.uDim = fxDim;
  mat.uniforms.uT = uT;
  const obj = new THREE.Points(geo, mat);
  obj.frustumCulled = false;
  obj.renderOrder = 6;
  obj.userData.noPlan = true;
  obj.userData.noCollide = true;
  return { obj, uT };
}

// ══ O ECO: onde está, para onde olha e a pose, a cada instante ══
const A = new THREE.Vector3(-0.05, 0, -28.2); // aparece (na boca da porta)
const B = new THREE.Vector3(-0.95, 0, -25.9); // para e cumprimenta (contra o escuro da porta: o vulto de pontos lê no preto)
const RD = new THREE.Vector3(-2.62, 0, -23.95); // lê (diante da escrita do jogador)
const DOOR = new THREE.Vector3(0.2, 1.45, -29);

// a mão do eco num ponto (local ao vulto): devolve o braço [frente, lado, dobra] da conta do vulto (ecos.ts). O braço é um plano só (ombro,
// cotovelo e mão no mesmo plano, que contém a frente do vulto): basta achar o plano que passa pela mão e o ângulo do cotovelo
function reach(pose: EcoPose, side: 1 | -1, target: THREE.Vector3): [number, number, number] {
  const J = ecoJoints(pose);
  const d = target.clone().sub(J[side === 1 ? 4 : 7]).applyAxisAngle(Y, -(pose.twist ?? 0));
  const a = 0.3;
  const b = 0.27;
  const dist = clamp(d.length(), 0.08, a + b - 0.004);
  d.normalize();
  const fw = Math.asin(clamp(d.z, -1, 1));
  const ab = Math.atan2(d.x, -d.y);
  const gam = Math.acos(clamp((a * a + b * b - dist * dist) / (2 * a * b), -1, 1));
  const del = Math.asin(clamp((b * Math.sin(gam)) / dist, -1, 1));
  return [fw - del, ab * side, Math.PI - gam];
}
const toLocal = (w: THREE.Vector3, pos: THREE.Vector3, yaw: number) => w.clone().sub(pos).applyAxisAngle(Y, -yaw);
const yawTo = (from: THREE.Vector3, to: THREE.Vector3) => Math.atan2(to.x - from.x, to.z - from.z);
const angMix = (a: number, b: number, k: number) => {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
};
// a cabeça vira para um ponto do mundo (o pescoço não passa de ~70°)
function lookAt(pose: EcoPose, pos: THREE.Vector3, yaw: number, w: THREE.Vector3) {
  const l = toLocal(w, pos, yaw);
  const neck = 1.5;
  pose.headYaw = clamp(Math.atan2(l.x, l.z) - (pose.twist ?? 0), -1.25, 1.25);
  pose.head = clamp(Math.atan2(neck - l.y, Math.hypot(l.x, l.z)) - (pose.lean ?? 0), -0.6, 0.8);
}
// as pernas e os braços de quem anda (φ: a fase do passo; k: o quanto anda, 0..1)
function walkPose(phi: number, k: number): EcoPose {
  const s = Math.sin(phi);
  return {
    lean: 0.05 * k,
    legR: [0.42 * s * k, (0.08 + 0.62 * Math.max(0, Math.cos(phi))) * k],
    legL: [-0.42 * s * k, (0.08 + 0.62 * Math.max(0, -Math.cos(phi))) * k],
    armR: [0.06 - 0.28 * s * k, 0.08, 0.22],
    armL: [0.06 + 0.28 * s * k, 0.08, 0.22],
  };
}
// um trecho de caminhada de `p` a `q` entre t0 e t1 (arranca e assenta): a posição e a fase do passo
function walkSeg(p: THREE.Vector3, q: THREE.Vector3, t0: number, t1: number, t: number) {
  const u = clamp((t - t0) / (t1 - t0), 0, 1);
  const e = u * u * (3 - 2 * u);
  const pos = p.clone().lerp(q, e);
  const dist = p.distanceTo(q) * e;
  const k = Math.sin(Math.PI * u) ** 0.6; // (o passo cresce e morre com a velocidade)
  return { pos, phi: (dist / 0.62) * Math.PI, k: u > 0 && u < 1 ? k : 0 };
}

type EcoState = { pos: THREE.Vector3; yaw: number; pose: EcoPose; fade: number };
function ecoAt(t: number, cam: THREE.Vector3): EcoState {
  const camH = new THREE.Vector3(cam.x, 1.55, cam.z);
  // 0 a 2,3 s: aparece perto da porta (dissolução pontilhada) e vem andando devagar, de frente
  if (t < 2.35) {
    const w = walkSeg(A, B, 0.45, 2.35, t);
    const yaw = yawTo(A, B);
    const pose = walkPose(w.phi, w.k);
    lookAt(pose, w.pos, yaw, new THREE.Vector3(B.x, 1.3, B.z + 2)); // (olha o caminho, um pouco para baixo)
    pose.head = (pose.head ?? 0) + 0.1;
    if (t > 1.6) {
      // ainda andando, nota o jogador: a cabeça vira antes do corpo
      const k = sm(1.6, 2.3, t);
      const p2 = { ...pose };
      lookAt(p2, w.pos, yaw, camH);
      pose.headYaw = mix(pose.headYaw ?? 0, p2.headYaw ?? 0, k);
      pose.head = mix(pose.head ?? 0, p2.head ?? 0, k);
    }
    return { pos: w.pos, yaw, pose, fade: sm(0, 0.7, t) };
  }
  // 2,35 a 3,35 s: para, o corpo vira para o jogador, e o cumprimento: o braço sobe de lado, a mão no alto acena duas vezes, a cabeça baixa um
  // tico (o braço do vulto dobra num plano só: de lado e para cima, ele lê de frente; a mão erguida na frente do corpo sumia no peito)
  if (t < 3.35) {
    const yaw = angMix(yawTo(A, B), yawTo(B, cam), sm(2.35, 2.75, t));
    const pose: EcoPose = { lean: 0.02 };
    lookAt(pose, B, yaw, camH);
    const up = sm(2.45, 2.7, t) * (1 - sm(3.1, 3.35, t));
    const wave = Math.sin((t - 2.7) * Math.PI * 2 * 2.4) * sm(2.68, 2.78, t) * (1 - sm(3.0, 3.12, t));
    // (o braço do lado de quem olha: o `armL` da conta do vulto é o direito dele, à esquerda na tela, longe da mão do giz)
    pose.armL = [mix(0.06, 0.1, up), mix(0.08, 2.55 + wave * 0.28, up), mix(0.22, 0.25, up)];
    pose.head = (pose.head ?? 0) + 0.3 * Math.sin(Math.PI * sm(2.85, 3.3, t)); // (o aceno de cabeça)
    pose.lean = 0.02 + 0.1 * Math.sin(Math.PI * sm(2.85, 3.3, t));
    return { pos: B.clone(), yaw, pose, fade: 1 };
  }
  // 3,35 a 5,5 s: olha o jogador escrever (a cabeça acompanha a ponta do giz) e, curioso, chega mais perto devagar
  const B2 = new THREE.Vector3(-2.3, 0, -24.95);
  if (t < 5.5) {
    const w = walkSeg(B, B2, 4.2, 5.45, t);
    const yaw = angMix(yawTo(B, cam), yawTo(B2, new THREE.Vector3(XL, 0, -23.2)), sm(4.2, 5.4, t));
    const pose = walkPose(w.phi, w.k * 0.8);
    const tip = meTipNear(t);
    const k = sm(3.35, 3.75, t);
    const p2: EcoPose = { ...pose };
    lookAt(pose, w.pos, yaw, camH);
    lookAt(p2, w.pos, yaw, new THREE.Vector3(XL, tip[1], tip[0]));
    pose.headYaw = mix(pose.headYaw ?? 0, p2.headYaw ?? 0, k);
    pose.head = mix(pose.head ?? 0, (p2.head ?? 0) + 0.05, k);
    return { pos: w.pos, yaw, pose, fade: 1 };
  }
  // 5,5 a 6,15 s: vai até a parede, diante da escrita do jogador
  const yWall = -Math.PI / 2;
  const meMid = new THREE.Vector3(XL, 1.42, -23.22);
  if (t < 6.15) {
    const w = walkSeg(B2, RD, 5.5, 6.15, t);
    const yaw = angMix(yawTo(B2, RD), yWall + 0.45, sm(5.75, 6.15, t));
    const pose = walkPose(w.phi, w.k);
    lookAt(pose, w.pos, yaw, meMid);
    return { pos: w.pos, yaw, pose, fade: 1 };
  }
  // 6,15 a 6,8 s: LÊ: se inclina para a escrita, a cabeça baixa e chega perto
  if (t < 6.8) {
    const yaw = yWall + 0.45;
    const k = sm(6.15, 6.4, t) * (1 - sm(6.62, 6.8, t) * 0.7);
    const pose: EcoPose = { lean: 0.42 * k, twist: 0.25 * k, armR: [0.1, 0.1, 0.4], armL: [0.1, 0.1, 0.4] };
    lookAt(pose, RD, yaw, new THREE.Vector3(XL, 1.42, mix(-22.9, -23.6, sm(6.2, 6.65, t)))); // (os olhos correm a palavra)
    return { pos: RD.clone(), yaw, pose, fade: 1 };
  }
  // 6,8 a 8,85 s: ESCREVE ao lado, em pontos de luz; anda de lado acompanhando a mão (fica à direita do que escreve, para não tapá-lo)
  if (t < 8.85) {
    const tip = heTip(Math.min(t, HE.to));
    const tz = t < HE.from ? HE_PTS[0].z : tip[0];
    const want = new THREE.Vector3(-2.93, 0, heRight(Math.min(t, HE.to)) - 0.34);
    const pos = RD.clone().lerp(want, sm(6.8, 7.05, t));
    const yaw = yWall + 0.3;
    const pose: EcoPose = { lean: 0.16, twist: 0.32, armL: [0.15, 0.1, 0.3] };
    const tipW = new THREE.Vector3(XL + 0.02, t < HE.from ? HE_PTS[0].y : tip[1], tz);
    const reachK = sm(6.8, 6.98, t) * (1 - sm(8.75, 8.9, t));
    const aim = reach(pose, 1, toLocal(tipW, pos, yaw));
    pose.armR = [mix(0.1, aim[0], reachK), mix(0.1, aim[1], reachK), mix(0.3, aim[2], reachK)];
    lookAt(pose, pos, yaw, tipW);
    return { pos, yaw, pose, fade: 1 };
  }
  // 8,85 a 10,5 s: se ergue, olha o jogador e APONTA o caminho (a porta); fica apontando
  const W1 = new THREE.Vector3(-2.93, 0, heRight(HE.to) - 0.34);
  if (t < 10.5) {
    const yaw = angMix(yWall + 0.3, angMix(yawTo(W1, cam), yawTo(W1, DOOR), 0.55), sm(8.85, 9.25, t));
    const pose: EcoPose = { lean: 0.03 };
    lookAt(pose, W1, yaw, camH);
    const pk = sm(9.15, 9.45, t) * (1 - sm(10.25, 10.5, t));
    if (t > 9.45) {
      // (a cabeça vai para onde a mão aponta, e volta ao jogador)
      const p2: EcoPose = { ...pose };
      lookAt(p2, W1, yaw, DOOR);
      const k = sm(9.45, 9.75, t) * (1 - sm(10.0, 10.3, t));
      pose.headYaw = mix(pose.headYaw ?? 0, p2.headYaw ?? 0, k);
      pose.head = mix(pose.head ?? 0, p2.head ?? 0, k);
    }
    const far = toLocal(DOOR, W1, yaw);
    const sh = ecoJoints(pose)[7];
    const dir = far.sub(sh).normalize().multiplyScalar(0.56).add(sh);
    const aim = reach(pose, -1, dir);
    pose.armL = [mix(0.06, aim[0], pk), mix(0.08, aim[1], pk), mix(0.22, aim[2], pk)];
    return { pos: W1, yaw, pose, fade: 1 };
  }
  // 10,5 a 12 s: vai embora pelo caminho que apontou, se desfazendo
  const W2 = new THREE.Vector3(-1.9, 0, -27.3);
  const w = walkSeg(W1, W2, 10.45, 12.2, t);
  const yaw = angMix(angMix(yawTo(W1, cam), yawTo(W1, DOOR), 0.55), yawTo(W1, W2), sm(10.45, 10.8, t));
  const pose = walkPose(w.phi, w.k);
  return { pos: w.pos, yaw, pose, fade: 1 - sm(10.9, 11.75, t) };
}

// ══ A CÂMERA (os olhos do jogador, à altura do olho): chaves [t, posição, alvo]; enquanto escreve, o olhar segue a ponta do giz (no PC o
// giz risca onde a mira está) ══
const EYE = 1.6;
const P0 = new THREE.Vector3(-0.85, EYE, -22.45);
const DOOR_LOOK = new THREE.Vector3(-0.9, 1.35, -29);
const CAM: [number, THREE.Vector3, THREE.Vector3][] = [
  [0.0, P0, DOOR_LOOK],
  [0.5, P0, DOOR_LOOK],
  [2.3, new THREE.Vector3(-1.7, EYE, -22.8), new THREE.Vector3(-0.55, 1.3, -26.0)],
  [3.15, new THREE.Vector3(-1.85, EYE, -22.9), new THREE.Vector3(-0.6, 1.32, -26.0)],
  [3.5, new THREE.Vector3(-2.15, EYE, -23.05), new THREE.Vector3(XL, 1.42, -22.95)],
  [5.45, new THREE.Vector3(-2.15, EYE, -23.05), new THREE.Vector3(XL, 1.42, -23.5)],
  [6.25, new THREE.Vector3(-1.05, EYE, -22.25), new THREE.Vector3(-3.1, 1.28, -24.6)],
  [7.0, new THREE.Vector3(-0.98, EYE, -22.22), new THREE.Vector3(-3.1, 1.26, -25.0)],
  [8.8, new THREE.Vector3(-0.95, EYE, -22.2), new THREE.Vector3(-3.1, 1.25, -25.2)],
  [9.8, new THREE.Vector3(-0.6, EYE, -21.8), new THREE.Vector3(-2.6, 1.29, -26.05)],
  [10.4, new THREE.Vector3(-0.68, EYE, -21.95), new THREE.Vector3(-2.1, 1.32, -26.7)],
  [11.6, P0, DOOR_LOOK],
  [12.0, P0, DOOR_LOOK],
];
function camAt(t: number): { p: THREE.Vector3; t: THREE.Vector3 } {
  let i = 0;
  while (i < CAM.length - 2 && t >= CAM[i + 1][0]) i++;
  const [t0, p0, a0] = CAM[i];
  const [t1, p1, a1] = CAM[i + 1];
  const k = sm(t0, t1, t);
  const p = p0.clone().lerp(p1, k);
  const tg = a0.clone().lerp(a1, k);
  // escrevendo: o olhar vai atrás da ponta (uma média dos últimos 0,4 s: a mão guia, o olho acompanha)
  const wk = sm(3.3, 3.55, t) * (1 - sm(ME_END, ME_END + 0.5, t));
  if (wk > 0) {
    let z = 0;
    let y = 0;
    for (let j = 0; j < 8; j++) {
      const q = meTipNear(t - j * 0.05);
      z += q[0] / 8;
      y += q[1] / 8;
    }
    tg.lerp(new THREE.Vector3(XL, mix(1.42, y, 0.55), mix(-23.22, z, 0.55)), wk);
  }
  // o andar: o balanço da cabeça enquanto o jogador anda (chega perto, recua)
  const walking = sm(0.5, 0.8, t) * (1 - sm(2.6, 3.0, t)) + sm(5.55, 5.7, t) * (1 - sm(6.0, 6.2, t)) + sm(10.4, 10.6, t) * (1 - sm(11.3, 11.6, t));
  p.y += Math.sin(t * Math.PI * 2 * 1.7) * 0.018 * walking;
  return { p, t: tg };
}

export function buildEcoConversa(ctx: Ctx): Room {
  const room = buildCap3Estilo(ctx);
  room.name = 'Quadro de teste · A conversa com o eco'; // i18n-ok (o nome é chave, como nos outros quadros)
  room.start = new THREE.Vector3(P0.x, 0, P0.z);
  room.startYaw = Math.atan2(-(DOOR_LOOK.x - P0.x), -(DOOR_LOOK.z - P0.z));
  // o giz do jogador: o mesmo giz do jogo (os quadradinhos de rgb(240,236,220) colados na parede, `chalk.ts`), refeito a cada instante
  const chalk = new Chalk();
  room.group.add(chalk.mesh);
  const store: ChalkDot[] = [];
  const nW = new THREE.Vector3(1, 0, 0);
  const pW = new THREE.Vector3();
  const paint = (t: number) => {
    store.length = 0;
    chalk.use(store);
    let si = 0;
    for (const s of ME_PLAN) {
      if (t < s.t0) break;
      chalk.beginStroke();
      const L = polyLen(s.pts);
      const upto = t >= s.t1 ? L : ((t - s.t0) / (s.t1 - s.t0)) * L;
      for (let d = 0; d <= upto + 1e-6; d += 0.008) {
        const [z, y] = along(s.pts, d);
        const j = s.dot != null ? 0 : 0.0045; // (o tremor da mão no traço; o ponto é um rabisco)
        chalk.add(pW.set(XL, y + wob(d, si) * j, z + wob(d + 7, si) * j * 0.6), nW, 1);
      }
      si++;
    }
  };
  const light = makeLightWriting();
  room.group.add(light.obj);
  const eco: EcoOpts = { x: A.x, z: A.z, yaw: 0, keys: [[0, {}]], period: 1, n: 250, seed: 41, gain: 3.2, limbs: 3 };
  const fig = makeEco(eco);
  room.group.add(fig.points);
  const fadeU = (fig.points.material as THREE.ShaderMaterial).uniforms.uFade;
  const livre = typeof location !== 'undefined' && new URLSearchParams(location.search).has('livre');
  let lastT = -1;
  let toolSet = false;
  const base = room.update.bind(room);
  room.update = (dt, t) => {
    base(dt, t);
    const G = globalThis as Record<string, unknown>;
    const C = G.__ecoConversa as { t?: number } | undefined;
    const st = C?.t != null ? C.t : t % LOOP;
    const cam = camAt(st);
    if (import.meta.env.DEV && !livre) {
      G.__trailerCam = { p: cam.p.toArray(), t: cam.t.toArray(), fov: 66 };
      G.__handDraw = meTip(st) != null;
      G.__noDieHand = true; // (só o giz na mão: o dado na outra tapava a escrita)
      if (!toolSet && (G.__mdd as { tool?: (k: string) => void } | undefined)?.tool) {
        (G.__mdd as { tool: (k: string) => void }).tool('chalk');
        toolSet = true;
      }
    }
    light.uT.value = st;
    const e = ecoAt(st, cam.p);
    fig.points.position.set(e.pos.x, 0, e.pos.z);
    fig.points.rotation.y = e.yaw;
    eco.keys = [[0, e.pose]];
    fadeU.value = e.fade;
    fig.update(0);
    // (os pés no chão: o vulto desce ou sobe o que o passo levantou)
    {
      const J = ecoJoints(e.pose);
      fig.points.position.y = 0.04 - Math.min(J[12].y, J[15].y);
    }
    if (st !== lastT) {
      paint(st);
      lastT = st;
    }
  };
  if (import.meta.env.DEV) {
    const G = globalThis as Record<string, unknown>;
    G.__ecoConversaLoop = LOOP;
    G.__ecoConversaTimes = { meEnd: ME_END, heFrom: HE.from, heTo: HE.to, off: OFF };
    G.__ecoConversaResp = 9.6; // (o instante da resposta inteira, para a captura parada)
  }
  return room;
}
