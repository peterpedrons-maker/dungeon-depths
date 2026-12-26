// MIUDEZAS DE ARTE das salas 6, 7 e 8 do capítulo 3 (cenógrafo, 13/12; DESIGN.md §202): uma textura de pixel feita à mão num canvas pequeno
// (na régua de pixel das peças do jogo, sem filtro) e o FIO DE FUMAÇA de uma chama que acabou de apagar. E, das salas 9 e 11 (§207): a LANTERNA
// de gaiola (a mesma da porta de Ninguém em Casa), as GOTAS que caem no vazio, a casa de pontos talhada e a pedra aferida dos pesos. Nada aqui é
// puzzle.
import * as THREE from 'three';
import { settle } from '../firefx';
import { lambert, type Kit } from '../kit';
import type { Batch } from '../peso';
import type { Box } from '../types';
import { FOG_PARS, fogFade, share, withFog } from '../fx';

// o pontilhado 4 × 4 (o mesmo degrau das texturas do jogo)
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dith = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// uma textura de pixel: `draw(g, rnd)` pinta num canvas de w × h; sai sem filtro e em sRGB
export function pixTex(w: number, h: number, seed: number, draw: (g: CanvasRenderingContext2D, rnd: () => number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  let s = seed >>> 0 || 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) & 0xffff) / 0x10000;
  draw(g, rnd);
  const t = new THREE.CanvasTexture(settle(c)); // (§225: os mesmos pixels num canvas sem a lista do que se desenhou)
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// O FIO DE FUMAÇA (a lamparina que apagou): uns poucos pontos cinzentos que sobem ondulando do pavio e somem em ~3 s. Um desenho só, e só enquanto
// sobe (fora disso, invisível: não custa nada). `start(t)` acende o fio; `update(t)` anda com ele.
export function smokeWisp(kit: Kit, x: number, y: number, z: number, o: { n?: number; color?: number; life?: number } = {}) {
  const N = o.n ?? 12;
  const LIFE = o.life ?? 3.2;
  const pos = new Float32Array(N * 3);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: o.color ?? 0x7c7f8a, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.visible = false;
  pts.userData.noCollide = true;
  pts.userData.noPlan = true;
  kit.group.add(pts);
  let t0 = -99;
  return {
    start(t: number) {
      t0 = t;
      pts.visible = true;
    },
    stop() {
      t0 = -99;
      pts.visible = false;
    },
    update(t: number) {
      const a = t - t0;
      if (a < 0 || a > LIFE) {
        if (pts.visible) pts.visible = false;
        return;
      }
      for (let i = 0; i < N; i++) {
        const born = (i / N) * LIFE * 0.45; // (os pontos saem um a um do pavio)
        const ai = Math.max(0, a - born);
        const up = ai * 0.24;
        const sway = Math.sin(ai * 2.6 + i * 1.7) * 0.018 * (1 + ai * 1.4);
        pos[i * 3] = x + sway;
        pos[i * 3 + 1] = a < born ? -99 : y + up;
        pos[i * 3 + 2] = z + Math.cos(ai * 2.1 + i) * 0.01 * (1 + ai);
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = 0.6 * Math.min(1, a / 0.25) * (1 - a / LIFE);
    },
  };
}

// A LANTERNA DE GAIOLA (§207; a mesma da porta de Ninguém em Casa, §202): quatro hastes de ferro, o chapéu e a base, o vidro âmbar aceso por dentro,
// o brilho no ar e a luz. `arm`: sai da parede (para onde ela olha, `nx`, `nz`) num braço de `len` metros, com o pino de pendurar; `hang`: pende de
// uma corrente curta, `hang` metros até o gancho. O ferro vai no lote `B`; o vidro (um material só para todas) e o brilho, à parte. Devolve a luz e
// a caixa (o dado bate nela; quem anda passa por baixo: a lanterna fica acima da cabeça).
let vidroM: THREE.MeshBasicMaterial | null = null;
export function lanterna(
  kit: Kit,
  B: Batch,
  iron: THREE.Material,
  x: number,
  y: number,
  z: number,
  o: { arm?: { nx: number; nz: number; len: number }; hang?: number; color?: number; k?: number; range?: number; soot?: boolean; glow?: number } = {},
) {
  const st = (w: number, h: number, d: number, px: number, py: number, pz: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), iron);
    m.position.set(px, py, pz);
    B.add(m);
  };
  for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) st(0.016, 0.2, 0.016, x + ax * 0.06, y, z + az * 0.06);
  st(0.17, 0.025, 0.17, x, y + 0.105, z);
  st(0.09, 0.03, 0.09, x, y + 0.13, z);
  st(0.14, 0.02, 0.14, x, y - 0.105, z);
  st(0.02, 0.06, 0.02, x, y + 0.17, z);
  if (o.arm) {
    const { nx, nz, len } = o.arm;
    // o braço (da parede até o pino) e a escora por baixo (da parede, 0,25 m abaixo, até o meio do braço)
    const ay = y + 0.22;
    st(Math.abs(nx) > 0.5 ? len : 0.035, 0.035, Math.abs(nz) > 0.5 ? len : 0.035, x - (nx * len) / 2, ay, z - (nz * len) / 2);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.025, Math.hypot(len / 2, 0.25), 0.025), iron);
    br.position.set(x - nx * len * 0.75, ay - 0.125, z - nz * len * 0.75);
    br.rotation.set(nz * Math.atan2(len / 2, 0.25), 0, -nx * Math.atan2(len / 2, 0.25));
    B.add(br);
  } else if (o.hang) {
    for (let k = 0; k < Math.max(1, Math.round(o.hang / 0.09)); k++) st(k % 2 ? 0.012 : 0.03, 0.07, k % 2 ? 0.03 : 0.012, x, y + 0.2 + k * 0.09, z);
  }
  vidroM ??= new THREE.MeshBasicMaterial({ color: 0xffc070 });
  const gl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.17, 0.1), vidroM);
  gl.position.set(x, y, z);
  gl.userData.noCollide = true;
  gl.userData.noShadow = true;
  kit.group.add(gl);
  kit.flameGlow(x, y, z, o.glow ?? 0.45, 0xffb060);
  const light = kit.light(x + (o.arm?.nx ?? 0) * 0.15, y - 0.12, z + (o.arm?.nz ?? 0) * 0.15, o.color ?? 0xffb060, o.k ?? 9);
  light.range = o.range ?? 5;
  if (o.soot && o.arm) kit.soot(x - o.arm.nx * o.arm.len, y + 0.1, z - o.arm.nz * o.arm.len, o.arm.nx, o.arm.nz, 0.5, 0.9);
  const box: Box = { min: new THREE.Vector3(x - 0.09, y - 0.12, z - 0.09), max: new THREE.Vector3(x + 0.09, y + 0.2, z + 0.09) };
  return { light, box, glass: gl };
}

// AS GOTAS (§207): de cada `fonte` (onde a pedra sua), uma gota se forma devagar, se solta e cai até `y1`, sumindo na névoa. Tudo no shader, um
// desenho só; cada fonte no seu ritmo (`period` s, com variação), e de vez em quando duas seguidas. Água fria e pouca: um pixel claro.
export function gotas(kit: Kit, fontes: [number, number, number][], y1: number, o: { period?: number; color?: number; perFonte?: number } = {}) {
  const per = o.perFonte ?? 2;
  const n = fontes.length * per;
  const seed = new Float32Array(n * 4);
  fontes.forEach(([x, y, z], i) => {
    for (let k = 0; k < per; k++) {
      const j = i * per + k;
      seed[j * 4] = x;
      seed[j * 4 + 1] = y;
      seed[j * 4 + 2] = z;
      seed[j * 4 + 3] = (i * 7.31 + k * 3.17) % 10;
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(fontes[0][0], (fontes[0][1] + y1) / 2, fontes[0][2]), 40);
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({ uT: { value: 0 }, uDim: { value: 1 }, uColor: { value: new THREE.Color(o.color ?? 0xc4d4ec) }, uY1: { value: y1 }, uP: { value: o.period ?? 5.5 } }),
      vertexShader: `
        ${FOG_PARS}
        uniform float uT; uniform float uY1; uniform float uP;
        attribute vec4 aSeed;
        varying float vA;
        void main(){
          float k = aSeed.w;
          float P = uP * (0.7 + 0.6 * fract(k * 0.37));
          float ph = fract(uT / P + fract(k * 0.61));
          float tt = ph * P;
          float grow = 0.55 * P; // (a gota se forma, parada, e então cai)
          float t = max(0.0, tt - grow);
          vec3 p = aSeed.xyz;
          p.y -= 4.9 * t * t;
          float fell = step(grow, tt);
          vA = mix(0.35 + 0.4 * (tt / grow), 1.0, fell) * step(uY1, p.y) * (1.0 - smoothstep(uY1 + 3.0, uY1, p.y) * 0.8);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = -mv.z < 3.0 ? 2.0 : 1.0;
          vA *= ${fogFade('-mv.z')};
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uDim;
        varying float vA;
        void main(){ if (vA < 0.02) discard; gl_FragColor = vec4(uColor, vA * 0.85 * uDim); }`,
      transparent: true,
      depthWrite: false,
      fog: true,
    }),
  );
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 5;
  pts.userData.noCollide = true;
  pts.userData.noPlan = true;
  kit.group.add(pts);
  return pts;
}

// O SOM DAS GOTAS (sonoplasta, §212 e §213): a MESMA conta do shader de `gotas` (as mesmas fontes, `y1`, `period` e `perFonte`; o relógio é o `t`
// da sala, o mesmo que o `Kit.tick` põe no `fxClock`), feita no processador só para saber QUANDO cada gota chega ao chão: devolve uma função que,
// chamada a cada quadro com o `t`, chama `bate(x, z)` no quadro em que uma gota bate na poça (a que se vê). Só a conta: quem toca é a sala.
export function gotasBatem(fontes: [number, number, number][], y1: number, o: { period?: number; perFonte?: number } = {}) {
  const per = o.perFonte ?? 2;
  const fr = (v: number) => v - Math.floor(v);
  const gs: { x: number; z: number; P: number; f: number; tq: number; ult: number }[] = [];
  fontes.forEach(([x, y, z], i) => {
    for (let k = 0; k < per; k++) {
      const s = (i * 7.31 + k * 3.17) % 10;
      const P = (o.period ?? 5.5) * (0.7 + 0.6 * fr(s * 0.37));
      const tq = 0.55 * P + Math.sqrt(Math.max(0, y - y1) / 4.9); // (forma-se parada 55 % do ciclo; então cai: y = y0 - 4,9 t²)
      if (tq < P) gs.push({ x, z, P, f: fr(s * 0.61), tq, ult: NaN });
    }
  });
  return (t: number, bate: (x: number, z: number) => void) => {
    for (const g of gs) {
      const c = t / g.P + g.f;
      const n = Math.floor(c);
      const tt = (c - n) * g.P;
      const ja = tt >= g.tq ? n : n - 1; // (o último ciclo em que ela já bateu)
      if (Number.isNaN(g.ult)) g.ult = ja; // (ao começar a ouvir: nada do que já caiu)
      else if (ja > g.ult) {
        g.ult = ja;
        if (ja === n && tt - g.tq < 0.25) bate(g.x, g.z); // (um salto grande no tempo, uma pausa: não toca o atrasado)
      }
    }
  };
}

// A CASA DE PONTOS TALHADA (§207; a de Arrepio, §202): a pedra lisa, as nove covinhas a ponteiro (a borda de cima na sombra, o lábio de baixo pegando
// luz: lê como buraco, não como ponto pintado) e o quadrado da moldura riscado de leve. `F`: a meia largura da moldura; `S`: o passo da grade.
const casaTexs = new Map<string, THREE.CanvasTexture>();
export function casaPontosTexture(F: number, S: number) {
  const key = `${F}|${S}`;
  const old = casaTexs.get(key);
  if (old) return old;
  const N = 64;
  const t = pixTex(N, N, 733, (g, rnd) => {
    g.fillStyle = '#41464a';
    g.fillRect(0, 0, N, N);
    for (let k = 0; k < 260; k++) {
      g.fillStyle = rnd() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.05)';
      g.fillRect(Math.floor(rnd() * N), Math.floor(rnd() * N), 1, 1);
    }
    const px = (m: number) => Math.round(N / 2 + (m / (F + 0.03)) * (N / 2));
    g.fillStyle = 'rgba(20,22,24,0.55)';
    for (const q of [px(-F), px(F)]) {
      g.fillRect(px(-F), q, px(F) - px(-F) + 1, 1);
      g.fillRect(q, px(-F), 1, px(F) - px(-F) + 1);
    }
    for (let i = 0; i < 9; i++) {
      const cx = px(((i % 3) - 1) * S);
      const cy = px((Math.floor(i / 3) - 1) * S);
      g.fillStyle = '#121416';
      g.fillRect(cx - 1, cy - 1, 4, 4);
      g.fillStyle = '#26292c';
      g.fillRect(cx - 1, cy + 1, 4, 2);
      g.fillStyle = '#0a0b0c';
      g.fillRect(cx - 1, cy - 2, 4, 1);
      g.fillStyle = 'rgba(160,166,170,0.45)';
      g.fillRect(cx - 1, cy + 3, 4, 1);
    }
    g.fillStyle = '#16181a';
    g.fillRect(0, 0, N, 1);
    g.fillRect(0, N - 1, N, 1);
    g.fillRect(0, 0, 1, N);
    g.fillRect(N - 1, 0, 1, N);
  });
  casaTexs.set(key, t);
  return t;
}

// o PÓ DE GIZ no peitoril de baixo de uma casa (§202): grãos claros, mais densos no meio, rareando para as pontas
let gizPo: THREE.CanvasTexture | null = null;
export function gizPoTexture() {
  return (gizPo ??= pixTex(32, 8, 7331, (g, rnd) => {
    for (let k = 0; k < 90; k++) {
      const x = Math.floor(16 + (rnd() + rnd() + rnd() - 1.5) * 14);
      const y = Math.floor(rnd() * 8);
      if (x < 0 || x > 31) continue;
      g.fillStyle = rnd() < 0.3 ? '#d8d6cc' : '#a9a79f';
      g.fillRect(x, y, 1, 1);
    }
  }));
}

// o material liso e claro de uma peça de ferro gasta pela mão ou pelo pé (a quina de cima da língua, o tampo das teclas)
export const ferroGasto = () => lambert(null, 0x7d889c);
