// A PAREDE ESCRITA DA S15 (docs/cap6/textos.md §17.3; docs/cap6/puzzles.md §16): fileiras de pedra de 0,75 m, uma frase confirmada em cada uma, repetida ao longo dela com um vão largo.
// É UMA parede só, vista de dois lugares: de perto, na s15 (c6vintepassos.ts), e pela fresta da s1, 15 m acima (c6papelempeArte.ts). As duas usam isto: a mesma fileira, a mesma
// pedra e a mesma frase no mesmo sítio. As vinte de baixo são as do narrador (`C6_PASSOS.parede`); daí até ao teto, a ordem recomeça.
// O desenho da pedra e da luz é o que o cenógrafo fez para a vista da s1 (docs/cap6/arte.md); aqui só mudou de casa.
import * as THREE from 'three';
import { C6_PASSOS } from '../../story/c6textos';
import { fxDim } from '../fx';
import { glyphStrip, rng } from '../fundo';
import { enfeite, texturaFolhas } from './c6arte';

export const FIADA = 0.75; // a altura de uma fileira (m): vinte fazem os 15 m até à fresta
const LETRA = 0.54; // a altura da escrita (m)
const [W, CEL] = [2048, 64];
const LINHAS = C6_PASSOS.parede;
export const fraseDaFileira = (n: number) => LINHAS[(((n - 1) % LINHAS.length) + LINHAS.length) % LINHAS.length]; // (a 1ª é a do chão)
export const saiDaFileira = (n: number) => 0.12 + 0.3 * ((n * 0.618) % 1) * (n % 2 ? 1 : 0.55); // o quanto ela sai da parede (m)

// as oito frases numa folha: cada linha dá a volta certa na largura (repete sem emenda)
let folha: { t: THREE.CanvasTexture; linha: Map<string, number>; periodo: number[]; cheio: number[]; alt: number[] } | null = null;
export function folhaDaParede() {
  if (folha) return folha;
  const frases = [...new Map(LINHAS.map((f) => [f.join(), f])).values()];
  const cv = document.createElement('canvas');
  [cv.width, cv.height] = [W, CEL * 8];
  const g = cv.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, CEL * 8);
  const linha = new Map<string, number>();
  const [periodo, cheio, alts]: [number[], number[], number[]] = [[], [], []];
  frases.forEach((f, i) => {
    linha.set(f.join(), i);
    const s = glyphStrip([f, []], { ink: '#fff', thick: 6, seed: 6170 + i, lineGap: 2.6 }).canvas;
    const so = glyphStrip([f], { ink: '#fff', thick: 6, seed: 6170 + i }).canvas.width;
    const n = Math.max(1, Math.round((W * s.height) / (s.width * (CEL - 14)))); // (quantas vezes cabe, com a letra o maior que dá)
    const alt = CEL - 14;
    for (let k = 0; k < n; k++) g.drawImage(s, (k * W) / n, i * CEL + 7, W / n, alt);
    periodo.push((s.width / s.height) * LETRA * n); // os metros da folha inteira
    cheio.push(so / s.width / n); // a parte da folha que uma frase ocupa
    alts.push(alt / CEL);
  });
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  return (folha = { t, linha, periodo, cheio, alt: alts });
}

export interface Pano {
  em(a: number, y: number, d: number): THREE.Vector3; // `a` cresce para a direita de quem lê; `d` = para fora da parede
  a0: number; // (a pedra conta-se a partir daqui: a mesma nas duas vistas)
  a1: number;
  y0: number; // o pé da 1ª fileira
  de: number; // a primeira e a última fileira que se desenham aqui
  ate: number;
  sai?: number; // 1 = como na parede do fundo; 0 = lisa
  vaos?: [number, number, number, number][]; // a0, a1, fileira, fileira: onde não há parede (uma porta)
}
type Quad = (p: THREE.Vector3[], luz: number | number[], tom: number, pe?: number) => void;
// `some` = de que altura a que altura ela se perde no escuro; `ar` = vista de longe, pelo ar; `mais` = o que a vista da s1 junta (os lados da câmara)
// `perto` = a vista de dentro da s15: a escrita TALHADA (a luz vem de cima: a beira do sulco em cima faz sombra, a de baixo pega luz), com a luz da sala; o que se lê de perto é claro, e
// o que está longe é textura. Vale igual para todas as fileiras: a distância e a luz é que mudam, nunca a pedra de uma
export interface DePerto {
  pars: string; // GLSL: `float luz15(vec3 P, vec3 N)`
  uniforms: Record<string, { value: unknown }>;
  porta: THREE.Vector4; // a da entrada, no plano z = 0: o meio em x, o pé, a meia largura e a altura
}
export function paredeEscrita(panos: Pano[], o: { some?: [number, number]; escuro?: [number, number]; ar?: boolean; mais?: (q: Quad) => void; perto?: DePerto } = {}) {
  const F = folhaDaParede();
  const pos: number[] = [];
  const uv: number[] = [];
  const dado: number[] = []; // a luz, o tom, se tem escrita, se a camada da pedra corre em pé
  const quad = (p: THREE.Vector3[], q: [number, number][] | null, luz: number | number[], tom: number, pe = 0) => {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      pos.push(p[i].x, p[i].y, p[i].z);
      uv.push(...(q ? q[i] : [0, 0]));
      dado.push(Array.isArray(luz) ? luz[i] : luz, tom, q ? 1 : 0, pe);
    }
  };
  const [s0, s1] = o.some ?? [900, 999];
  for (const P of panos) {
    const k0 = P.sai ?? 1;
    const sai = (n: number) => 0.02 + (saiDaFileira(n) - 0.02) * k0;
    for (let n = P.de; n <= P.ate; n++) {
      const r = rng(6111 + n * 17);
      const y = P.y0 + (n - 1) * FIADA;
      const li = F.linha.get(fraseDaFileira(n).join())!;
      const Pm = F.periodo[li];
      const v0 = 1 - (li + 1) / 8;
      const topo = 0.95 - 1.5 * Math.max(0, Math.min(1, (sai(n + 1) - sai(n)) * 2.2)); // (a fileira de cima, mais para fora, faz sombra nesta)
      const des = r() * Pm;
      const escuro = 1 - 0.94 * THREE.MathUtils.smoothstep(y, s0, s1); // o alto mais escuro: a parede não acaba, some
      const vs = (P.vaos ?? []).filter((v) => n >= v[2] && n <= v[3]);
      for (let a = P.a0; a < P.a1 - 0.01; ) {
        const w = Math.min(P.a1 - a, 1.1 + r() * 2.7);
        const b = P.a1 - a - w < 0.6 ? P.a1 : a + w;
        const d = sai(n) + (r() - 0.5) * 0.12 * k0;
        const tom = (0.72 + r() * 0.5) * escuro;
        // (a pedra que cai num vão: só o que sobra dos dois lados)
        let partes: [number, number][] = [[a, b]];
        for (const v of vs) partes = partes.flatMap(([p, q]) => ([[p, Math.min(q, v[0])], [Math.max(p, v[1]), q]] as [number, number][]).filter(([x, z]) => z - x > 0.05));
        for (const [p, q] of partes) {
          const [a0, a1, h0, h1] = [p + 0.015, q - 0.015, y + 0.03, y + FIADA - 0.02];
          const U = (aa: number, yy: number): [number, number] => [(aa - des) / Pm, v0 + (((yy - (y + FIADA / 2)) / LETRA) * F.alt[li] + 0.5) / 8];
          const E = P.em;
          quad([E(a0, h0, d), E(a1, h0, d), E(a1, h1, d), E(a0, h1, d)], [U(a0, h0), U(a1, h0), U(a1, h1), U(a0, h1)], [1, 1, topo, topo], tom);
          quad([E(a0, h1, d), E(a1, h1, d), E(a1, h1, 0), E(a0, h1, 0)], null, [2.4, 2.4, 0.6, 0.6], tom); // o alto da fileira, aceso pela linha de cima
          quad([E(a1, h0, d), E(a0, h0, d), E(a0, h0, 0), E(a1, h0, 0)], null, 0.02, tom);
          // (de perto, só os topos que se veem, os das pontas: entre duas pedras são fios de lado, e um fio visto de topo põe pontos na tela por cima de tudo o que está à frente)
          for (const [x, s] of [[a0, 1], [a1, -1]] as const) if (!o.perto || (s > 0 ? p - P.a0 < 0.05 : P.a1 - q < 0.05) || vs.some((v) => Math.abs(p - v[1]) < 0.01 || Math.abs(q - v[0]) < 0.01)) quad(s > 0 ? [E(x, h0, 0), E(x, h0, d), E(x, h1, d), E(x, h1, 0)] : [E(x, h0, d), E(x, h0, 0), E(x, h1, 0), E(x, h1, d)], null, 0.18, tom);
        }
        a = b;
      }
    }
    // o vão atrás das fileiras
    const [ya, yb] = [P.y0 + (P.de - 1) * FIADA, P.y0 + P.ate * FIADA];
    if (!P.vaos?.length) quad([P.em(P.a0, ya, 0), P.em(P.a1, ya, 0), P.em(P.a1, yb, 0), P.em(P.a0, yb, 0)], null, 0.02, 0.6);
  }
  o.mais?.((p, luz, tom, pe) => quad(p, null, luz, tom, pe));
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  G.setAttribute('aD', new THREE.Float32BufferAttribute(dado, 4));
  if (o.perto) return enfeite(new THREE.Mesh(G, talhada(F.t, o.perto)));
  const m = new THREE.Mesh(
    G,
    new THREE.ShaderMaterial({
      uniforms: { uAt: { value: F.t }, uTx: { value: texturaFolhas() }, uDim: fxDim, uSo: { value: new THREE.Vector2(...(o.escuro ?? [900, 999])) }, uAr: { value: o.ar ? 1 : 0 } },
      side: THREE.DoubleSide,
      vertexShader: 'attribute vec4 aD; varying vec4 vD; varying vec2 vU; varying vec3 vP; varying float vZ; void main(){ vD = aD; vU = uv; vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vZ = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: /* glsl */ `
        uniform sampler2D uAt; uniform sampler2D uTx; uniform float uDim; uniform vec2 uSo; uniform float uAr; varying vec4 vD; varying vec2 vU; varying vec3 vP; varying float vZ;
        void main(){
          // (deitadas: as camadas da pedra correm com as linhas)
          float ao = vP.z + (1.0 - uAr) * vP.x;
          vec2 q = vD.w > 0.5 ? vec2(vP.x + vP.z, vP.y) / vec2(4.0, 8.0) : vec2(vP.y + uAr * vP.x, ao) / vec2(4.0, 8.0);
          float t = texture2D(uTx, q).r;
          float l = 0.62 * vD.y * t * vD.x;
          float alto = 1.0 - 0.94 * smoothstep(uSo.x, uSo.y, vP.y);
          if (vD.z > 0.5) {
            float halo = texture2D(uAt, vU, 3.2).r;
            float a = texture2D(uAt, vU).r;
            l = max(l, 0.02) * 0.8 + halo * 0.42 * min(vD.y, 1.0);
            l = mix(min(l, 0.42), 1.0, smoothstep(0.17, 0.42, a) * alto);
          } else l = min(l, 1.0);
          // (entre o cinza mais claro e o branco não há pedra: só o marfim das frases acendíveis)
          l = l > 0.47 ? max(l, 0.86) : min(l, 0.42);
          // o ar entre aqui e lá, claro do que ela dá: o escuro das juntas sobe
          l = max(l, mix(l, 0.1, uAr * clamp((vZ - 9.0) / 22.0, 0.0, 0.5)));
          gl_FragColor = vec4(vec3(l, l, l * 1.03) * uDim, 1.0);
        }`,
    }),
  );
  return enfeite(m);
}

// a pedra da s15
function talhada(uAt: THREE.Texture, L: DePerto) {
  const e = ((0.024 / LETRA) * ((CEL - 14) / CEL)) / 8; // (a meia largura do sulco, na folha)
  return new THREE.ShaderMaterial({
    uniforms: { uAt: { value: uAt }, uTx: { value: texturaFolhas() }, uDim: fxDim, uPorta: { value: L.porta }, ...L.uniforms },
    side: THREE.DoubleSide,
    vertexShader: 'attribute vec4 aD; varying vec4 vD; varying vec2 vU; varying vec3 vP; varying vec3 vO; void main(){ vD = aD; vU = uv; vP = position; vO = (inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uAt; uniform sampler2D uTx; uniform float uDim; uniform vec4 uPorta; varying vec4 vD; varying vec2 vU; varying vec3 vP; varying vec3 vO;
      ${L.pars}
      float h7(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n7(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h7(i), h7(i + vec2(1.0, 0.0)), f.x), mix(h7(i + vec2(0.0, 1.0)), h7(i + 1.0), f.x), f.y); }
      void main(){
        // (vista da s14: só o que a porta da entrada deixa ver. O resto está atrás da parede de lá, e um topo de fileira visto de raspão ainda punha um ponto por cima dela)
        if (vO.z > 0.3 && vO.y < 6.0) {
          vec2 Q = mix(vO.xy, vP.xy, vO.z / (vO.z - vP.z)) - uPorta.xy;
          if (abs(Q.x) > uPorta.z || Q.y < -0.1 || Q.y > uPorta.w) discard;
        }
        vec3 N = normalize(cross(dFdx(vP), dFdy(vP)));
        vec3 V = vO - vP;
        float longe = length(V);
        if (dot(N, V) < 0.0) N = -N;
        float ao = vP.z + vP.x;
        vec4 T = texture2D(uTx, vec2(vP.y, ao) / vec2(4.0, 8.0)); // (deitadas: as camadas da pedra correm com as linhas)
        float dentro = luz15(vP, N);
        float sobe = smoothstep(4.0, 23.0, vP.y);
        float amb = 0.95 * mix(1.0, 0.55, sobe);
        float grao = n7(vec2(ao, vP.y) * vec2(1.3, 3.1)); // (manchas largas, deitadas)
        float pedra = 0.036 * mix(1.0, vD.y, 0.7) * (0.25 + 1.5 * T.r * T.r + 0.05 * T.g) * (0.6 + 0.8 * grao) * (amb * vD.x + 3.0 * dentro);
        float l = pedra;
        if (vD.z > 0.5) {
          float a = smoothstep(0.2, 0.55, texture2D(uAt, vU).r);
          float cima = texture2D(uAt, vU + vec2(0.0, ${e.toFixed(5)})).r, baixo = texture2D(uAt, vU - vec2(0.0, ${e.toFixed(5)})).r;
          float quina = clamp(cima - baixo, 0.0, 1.0), sombra = clamp(baixo - cima, 0.0, 1.0);
          // a idade: a cal saiu em lascas, aqui e ali, na parede toda por igual
          float gasta = smoothstep(0.62, 0.8, 0.6 * n7(vec2(ao, vP.y) * vec2(3.1, 5.0)) + 0.4 * n7(vec2(ao, vP.y) * 19.0));
          float ve = mix(1.0, 0.5, smoothstep(6.5, 20.0, longe)) * mix(1.0, 0.75, sobe);
          float cal = mix(0.36, 0.13, gasta) * (0.8 + 0.35 * T.r) * (ve + 2.6 * dentro);
          l = mix(pedra * (1.0 + 0.5 * texture2D(uAt, vU, 3.0).r), cal, a);
          l *= 1.0 - 0.62 * sombra;
          l += quina * 0.16 * (ve + 2.0 * dentro);
        }
        l = l > 0.55 ? max(l, 0.86) : min(l, 0.4);
        gl_FragColor = vec4(vec3(l, l, l * 1.03) * uDim, 1.0);
      }`,
  });
}
