// A ARTE DA VIAGEM (DESIGN.md §239, «A arte da viagem e a luz do capítulo 4»): o POÇO e a CABINE do elevador que liga as duas metades do
// mundo (a regra do Pedro, CLAUDE.md «O MUNDO EM DUAS METADES»: o carregamento é a própria viagem). O motor (engine/viagem.ts) é dono da viagem;
// aqui fica só o desenho.
//
// O CONTRATO com o motor:
//  · coordenadas locais: a origem é o MEIO do poço, na altura do chão de CIMA; o poço desce até y = -queda; o lado da PORTA (por onde se entra
//    em cima e se sai embaixo) é o +Z. O motor gira e põe o `grupo` no mundo;
//  · `cabine`: o grupo da cabine, com a origem no meio do chão dela; o motor só muda o `position.y` (de 0 a -queda);
//  · `porta(k)`: a grade da cabine, 0 = fechada, 1 = aberta (sobe);
//  · `luzes`: as chamas do poço (a lanterna e o líquen), com a posição no MUNDO: o motor as põe no rodízio das luzes dele (engine/lights.ts),
//    sem luz nova na cena; dentro do poço fechado, só elas acendem;
//  · `tick(dt, t, v)`: a cada quadro, com a altura da cabine, a velocidade, o quanto já desceu (0..1) e se está parada no meio (o tranco);
//  · `dispose()`.
//
// O QUE O JOGADOR VÊ: ele fica no meio da cabine, olhando para a porta (+Z), com o olhar preso (a cena é do motor). A parede +Z do poço passa
// pela grade de cima a baixo: é ela que conta a PASSAGEM, como um rolo (as paredes do lado quase não entram no quadro: só as quinas).
//   0 a -5 m   · a CASA: a cantaria cinza do capítulo 3, a soleira gasta da boca de cima, uma tocha velha apagada no suporte, com a fuligem
//                antiga em cima (a última luz da Casa foi deixada lá), uma argola de puxar; a umidade sobe de baixo; a ÚLTIMA FIADA, uma cinta de
//                pedra lavrada, e embaixo dela os blocos acabam em degraus (a obra parou ali);
//   -5 a -12   · a ROCHA bruta: lascas, estratos, raízes de pedra; a ÁGUA (ouve-se antes de ver): um filete sai de uma trinca, corre num sulco,
//                pula de uma laje e cai numa FENDA que a engole; a 1ª JANELA: uma fresta à esquerda por onde, por um instante, se vê o
//                vazio, a névoa fria e pontos de líquen muito longe;
//   -12 a -18  · o TEMPLO ANTIGO: blocos enormes e gastos, o alto partido em degraus (a rocha engoliu o templo); a água volta a escorrer pela
//                cantaria e é ali que o LÍQUEN nasce, frio, cada vez mais denso; a porta de baixo é o PORTAL do templo: uma coluna meio
//                enterrada na rocha de um lado, um pilar do outro, a verga inteiriça com o friso gasto e, em cima dela, o ARCO DE
//                DESCARGA PARTIDO: o enchimento caiu (o entulho ficou na verga) e pelo buraco se vê a 2ª JANELA, a caverna enorme do
//                capítulo 4, com a névoa embaixo, colunas de pé ao longe e o líquen como estrelas.
// A LUZ CONTA A MESMA COISA: em cima só a lanterna (quente, a última luz da Casa, com a sombra da grade varrendo a parede); ela perde força
// conforme desce, e a luz fria do líquen sobe de baixo; no fundo o frio já manda e o fogo da lanterna é a única coisa quente do quadro.
//
// Custo (o celular é o público): nenhuma luz nova na cena (as duas chamas entram no rodízio do motor); ~25 desenhos (o poço por material, a
// cabine em três, a água, o líquen num desenho só, as duas janelas num quadrado cada); a única coisa somada por cima é o brilho da lanterna;
// as janelas e o líquen são opacos (o «brilho» do líquen é pontilhado, não transparência). Qualidade baixa: menos líquen, sem fios na água;
// «reduzir movimento»: a lanterna quase não balança, o líquen não respira, o pó do tranco não cai.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { masonry, reliefMat, ST, stoneBox, type Tex2 } from './arch';
import { fazRocha, rockField, rockMass, rockMat, rockSheet, rockTexture } from './rocha';
import { THEMES, flameFrames, flameGlowTexture, sootTexture } from './textures';
import { Emitter, type Kit } from './kit';
import { cachoeira } from './agua';
import { criaLuzFria } from './luzfria';
import { BAYER4, fxClock } from './fx';
import { configStore } from '../story/config';

export interface ViagemArte {
  grupo: THREE.Group;
  cabine: THREE.Group;
  luzes: Emitter[];
  porta(k: number): void;
  tick(dt: number, t: number, v: { y: number; vel: number; k: number; parada: boolean }): void;
  dispose(): void;
}

const R = 1.75; // o meio-lado de dentro do poço
const VAO = { w: 2.2, h: 2.5 }; // a boca do poço, em cima e embaixo, no lado da porta
const L = 1.25; // o meio-lado da cabine
const H = 2.45; // a altura da cabine (o teto)
const UP = new THREE.Vector3(0, 1, 0);

// as quatro paredes, vistas de DENTRO: `a` anda para a direita de quem olha a parede, `o` é o quanto se sai da parede para dentro do poço
type V3 = THREE.Vector3;
// (olhando para +Z, a direita é -X)
const FACE: { n: V3; r: V3; to: (a: number, y: number, o: number, out?: V3) => V3; de: (p: V3) => number }[] = [
  { n: new THREE.Vector3(0, 0, -1), r: new THREE.Vector3(-1, 0, 0), to: (a, y, o, out = new THREE.Vector3()) => out.set(-a, y, R - o), de: (p) => -p.x }, // +Z, a porta
  { n: new THREE.Vector3(-1, 0, 0), r: new THREE.Vector3(0, 0, 1), to: (a, y, o, out = new THREE.Vector3()) => out.set(R - o, y, a), de: (p) => p.z }, // +X
  { n: new THREE.Vector3(0, 0, 1), r: new THREE.Vector3(1, 0, 0), to: (a, y, o, out = new THREE.Vector3()) => out.set(a, y, -(R - o)), de: (p) => p.x }, // -Z
  { n: new THREE.Vector3(1, 0, 0), r: new THREE.Vector3(0, 0, -1), to: (a, y, o, out = new THREE.Vector3()) => out.set(-(R - o), y, -a), de: (p) => -p.z }, // -X
];

// as faixas da descida (y do poço)
const CASA_FIM = -4.75; // a última fiada da Casa (a cinta)
const ROCHA_TOPO = -4.55; // a rocha começa atrás da cinta
const TEMPLO_TOPO = -12.1; // o alto da cantaria do templo (os blocos partidos sobem até ~-11,2)
const ROCHA_FIM = -12.5;

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// uma textura de pixel feita à mão (ImageData), nítida, repetindo
function pixTex(w: number, h: number, pinta: (put: (x: number, y: number, c: [number, number, number], a?: number) => void) => void, srgb = true) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  const img = g.createImageData(w, h);
  pinta((x, y, col, a = 255) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const o = (y * w + x) * 4;
    img.data[o] = col[0];
    img.data[o + 1] = col[1];
    img.data[o + 2] = col[2];
    img.data[o + 3] = a;
  });
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapLinearFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const hx = (c: string): [number, number, number] => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const tom = (c: [number, number, number], k: number): [number, number, number] => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];

// O PISO DA CABINE: tábuas gastas (oito, ao comprido, para a porta), com as emendas, os pregos, o caminho gasto no meio (onde todos ficaram de
// pé, virados para a porta) e a sujeira nos cantos. Uma textura para o piso inteiro (2,5 m → 128 px).
function tabuasTex() {
  const r = rng(2391);
  const tons = ['#4e3a2a', '#5a4431', '#46352a', '#544030', '#4a3b2e'].map(hx);
  return pixTex(128, 128, (put) => {
    for (let p = 0; p < 8; p++) {
      const base = tons[Math.floor(r() * tons.length)];
      const emenda = 20 + Math.floor(r() * 88);
      const fase = r() * 6;
      for (let y = 0; y < 128; y++)
        for (let x = p * 16; x < p * 16 + 16; x++) {
          const lx = x - p * 16;
          let k = 0.92 + 0.1 * Math.sin((lx + fase) * 1.9 + Math.sin(y * 0.11 + p) * 1.4) + 0.06 * (r() - 0.5);
          if (lx === 0) k = 0.35; // a fresta entre as tábuas
          else if (lx === 1) k *= 1.1;
          else if (lx === 15) k *= 0.8;
          if (y === emenda || y === emenda + 1) k = y === emenda ? 0.4 : 1.12;
          // o caminho gasto: o meio da cabine, mais claro e sem cor (a madeira lixada pelos pés)
          const cx = (x - 64) / 44;
          const cy = (y - 70) / 56;
          const gasto = Math.max(0, 1 - cx * cx - cy * cy);
          // a sujeira nos cantos e na beirada
          const borda = Math.min(x, y, 127 - x, 127 - y);
          const suja = borda < 10 ? (10 - borda) / 10 : 0;
          let c = tom(base, k * (1 + 0.28 * gasto) * (1 - 0.45 * suja));
          if (gasto > 0.25) {
            const m = (c[0] + c[1] + c[2]) / 3;
            c = [c[0] * 0.7 + m * 0.3, c[1] * 0.7 + m * 0.3, c[2] * 0.7 + m * 0.3];
          }
          put(x, y, c);
        }
      // os pregos: dois por ponta de tábua e na emenda
      for (const yy of [3, 124, emenda - 3, emenda + 4])
        for (const xx of [p * 16 + 4, p * 16 + 11]) {
          put(xx, yy, [120, 112, 100]);
          put(xx + 1, yy + 1, [40, 32, 26]);
        }
    }
  });
}

// O FERRO da cabine: escuro, quente, com batidas e a ferrugem que escorre (marrom apagada, nunca no vermelho do fogo)
function ferroTex() {
  const r = rng(771);
  return pixTex(32, 64, (put) => {
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 32; x++) {
        const v = r();
        const rust = Math.sin(x * 0.5 + Math.sin(y * 0.15) * 2) + Math.sin(y * 0.07 + x * 0.21) > 1.35;
        const c = rust ? (v < 0.5 ? '#4a3426' : '#5a4030') : v < 0.07 ? '#141210' : v < 0.6 ? '#2e2926' : v < 0.92 ? '#38322d' : '#4a443e';
        put(x, y, hx(c));
      }
  });
}

// O FRISO GASTO da verga do portal (o templo antigo): uma faixa de degraus que se repetem (a grega dos Contáveis, não um texto) roída pela
// água; cor e relevo juntos (128 × 24 px = a verga de 2,9 × 0,55 m)
function frisoTex(): Tex2 {
  const r = rng(5501);
  const W = 128;
  const Hh = 24;
  const alt = new Float32Array(W * Hh);
  for (let y = 0; y < Hh; y++)
    for (let x = 0; x < W; x++) {
      let h = 0.55 + 0.08 * r();
      // a faixa do meio (y 7..17): o motivo em degraus, um sulco de 2 px
      if (y >= 6 && y <= 18) {
        const u = x % 16;
        const v = y - 6;
        const sulco = (v === 0 || v === 12) || (u === 0 && v < 9) || (u === 8 && v > 3) || (v === 9 && u < 9) || (v === 3 && u >= 8);
        if (sulco) h = 0.18;
      }
      // a erosão: manchas onde o relevo sumiu (a água lambeu a pedra)
      const er = Math.sin(x * 0.09 + 1.3) * Math.sin(y * 0.4 + x * 0.03) + Math.sin(x * 0.23 + 4) * 0.5;
      if (er > 0.55) h = 0.5 + 0.1 * r();
      alt[y * W + x] = h;
    }
  const map = pixTex(W, Hh, (put) => {
    const base = hx('#5e5a52');
    for (let y = 0; y < Hh; y++)
      for (let x = 0; x < W; x++) {
        const h = alt[y * W + x];
        const luz = x > 0 ? h - alt[y * W + x - 1] : 0; // a quina que pega a luz
        put(x, y, tom(base, (h < 0.3 ? 0.55 : 0.92 + 0.12 * r()) + luz * 0.5 - (y > 20 ? 0.12 : 0)));
      }
  });
  const bump = pixTex(
    W,
    Hh,
    (put) => {
      for (let y = 0; y < Hh; y++)
        for (let x = 0; x < W; x++) {
          const v = Math.round(alt[y * W + x] * 255);
          put(x, y, [v, v, v]);
        }
    },
    false,
  );
  for (const t of [map, bump]) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return { map, bump } as Tex2;
}

// ── as JANELAS: um quadrado só, com a vista pintada em profundidade (cada camada a uma distância: a vista anda com o olho como se fosse longe) ──
const VISTA_VS = /* glsl */ `
  varying vec3 vP; varying vec3 vE;
  void main(){
    vP = position;
    vE = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const VISTA_FS = /* glsl */ `
  uniform float uT; uniform float uK; uniform float uKind; uniform float uY; uniform float uMov; uniform vec2 uEixo;
  uniform vec3 cFundo; uniform vec3 cNevoa; uniform vec3 cNevoa2; uniform vec3 cNevoa3; uniform vec3 cLiq; uniform vec3 cLiq2; uniform vec3 cSil; uniform vec3 cBorda;
  varying vec3 vP; varying vec3 vE;
  float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n11(float x){ float i = floor(x); float f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h21(vec2(i, 1.7)), h21(vec2(i + 1.0, 1.7)), f); }
  // (o ponto da camada a D metros atrás da janela, medido em volta do EIXO da vista: a linha que sai do meio do poço e passa pelo meio da
  // janela; assim a fresta e a caverna se abrem para quem está na cabine, e não de frente para a parede)
  vec2 at(vec3 d, float D){ return vP.xy + d.xy * (D / max(-d.z, 0.06)) - uEixo * D; }
  void main(){
    vec3 d = normalize(vP - vE);
    bool cave = uKind > 0.5;
    // O FUNDO (longe): o escuro, a névoa deitada um pouco abaixo da janela e o líquen como estrelas, mais denso perto da névoa (onde a água corre)
    float D0 = cave ? 34.0 : 24.0;
    vec2 q = at(d, D0);
    float y = q.y + uY;
    float hz = uY - (cave ? 5.0 : 3.0);
    float sg = cave ? 8.0 : 4.5;
    float mist = exp(-pow((y - hz) / sg, 2.0));
    mist = max(mist, (cave ? 0.3 : 0.2) * smoothstep(hz + 22.0, hz, y));
    mist *= 0.72 + 0.28 * n11(q.x * 0.12 + uT * 0.04 * uMov);
    float mk = clamp(mist * (0.6 + 0.4 * uK) * 1.7, 0.0, 1.0);
    vec3 c = mix(cFundo, cNevoa, smoothstep(0.0, 0.5, mk));
    c = mix(c, cNevoa2, smoothstep(0.45, 0.9, mk));
    c = mix(c, cNevoa3, smoothstep(0.88, 1.0, mk) * 0.6);
    // (o ponto: ~2 px na tela a qualquer distância; uma célula a cada ~0,06 rad)
    float cs = 0.06 * D0;
    vec2 g = q / cs;
    vec2 gi = floor(g);
    vec2 gf = fract(g);
    float hh = h21(gi);
    float dens = (cave ? 0.5 : 0.3) * (0.3 + 0.7 * smoothstep(hz + 14.0, hz - 1.0, y));
    if (hh < dens) {
      vec2 c0 = vec2(h21(gi + 3.1), h21(gi + 7.7)) * 0.7 + 0.15;
      float r = 0.075 + 0.05 * step(0.8, h21(gi + 1.3));
      vec2 dd = abs(gf - c0);
      if (max(dd.x, dd.y) < r) {
        float tw = 0.75 + 0.25 * sin(uT * (0.5 + h21(gi + 9.0)) * uMov + hh * 40.0);
        c = mix(cLiq2, cLiq, step(0.65, h21(gi + 5.5))) * (0.6 + 0.4 * uK) * tw;
      }
    }
    if (cave) {
      // O MEIO: a COLUNATA do templo ao longe (umas inteiras, com o capitel e um pedaço de arquitrave; outras partidas), recortada contra a
      // névoa, com a borda que pega o líquen
      vec2 m = at(d, 12.0);
      float ym = m.y + uY;
      float u = (m.x + 100.0) / 3.1;
      float cell = floor(u);
      float cx = fract(u) - 0.5;
      float br = h21(vec2(cell, 2.0));
      bool inteira = br <= 0.5;
      float top = inteira ? uY + 2.6 : uY - 0.5 - 4.5 * h21(vec2(cell, 4.0));
      float w = 0.1 + (inteira && ym > top - 0.45 ? 0.05 : 0.0);
      float pe = exp(-pow((ym - hz) / 4.5, 2.0)); // (a névoa come o pé delas)
      if (abs(cx) < w && ym < top && ym > uY - 14.0) {
        float edge = step(w - 0.03, abs(cx)) * step(0.0, cx);
        vec3 col = mix(cSil, cBorda * (0.5 + 0.5 * uK), edge);
        c = mix(col, c, clamp(pe * 1.2, 0.0, 0.9));
      }
      if (inteira && ym > top - 0.1 && ym < top + 0.35 && cx > -0.15) c = mix(cSil, c, pe * 0.5);
      // O PERTO: o entulho do chão da caverna (embaixo) e o teto com as pontas de pedra (em cima), quase pretos, com o fio de líquen na borda
      vec2 nq = at(d, 4.5);
      float yn = nq.y + uY;
      float chao = uY - 2.7 + 0.5 * n11(nq.x * 1.6) + 0.22 * n11(nq.x * 5.1);
      float teto = uY + 2.1 - 1.1 * pow(n11(nq.x * 2.3 + 7.0), 3.0) - 0.18 * n11(nq.x * 7.0);
      if (yn < chao) c = (yn > chao - 0.05) ? cBorda * (0.4 + 0.4 * uK) : cSil * 0.6;
      if (yn > teto) c = cSil * 0.5;
    } else {
      // A FRESTA: as paredes dela se fecham e abrem em três planos (o vazio fica no fim); a borda de cada uma pega o frio
      for (int i = 0; i < 3; i++) {
        float D = i == 0 ? 7.0 : (i == 1 ? 3.6 : 1.4);
        vec2 nq = at(d, D);
        float yn = nq.y;
        float hw = (i == 0 ? 2.4 : (i == 1 ? 1.1 : 0.6)) + 0.35 * n11(yn * 1.7 + float(i) * 5.0) - 0.15 * n11(yn * 4.3 + float(i));
        float off = 0.25 * sin(yn * 0.7 + float(i));
        float ax = abs(nq.x - off);
        if (ax > hw) {
          float rim = step(ax, hw + 0.05 * (1.0 + float(i)));
          c = mix(cSil * (0.5 + 0.25 * float(2 - i)), cBorda * (0.35 + 0.45 * uK), rim * 0.8);
        }
      }
    }
    gl_FragColor = vec4(c, 1.0);
  }`;

// ── o LÍQUEN: manchas de pontinhos acesos (o miolo) e o brilho delas na pedra, em pontilhado preso ao pixel da tela (não é transparência) ──
const LIQ_VS = /* glsl */ `
  attribute vec3 aCor; attribute vec3 aInfo; // (fase, halo 0/1, raio local)
  varying vec3 vCor; varying vec3 vInfo; varying vec2 vUv;
  void main(){
    vCor = aCor; vInfo = aInfo; vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;
const LIQ_FS = /* glsl */ `
  uniform float uT; uniform float uK; uniform float uMov; uniform vec3 cHalo;
  varying vec3 vCor; varying vec3 vInfo; varying vec2 vUv;
  ${BAYER4}
  void main(){
    float resp = 0.8 + 0.2 * sin(uT * 0.7 * uMov + vInfo.x);
    if (vInfo.y > 0.5) {
      // o brilho na pedra: um disco que some em degraus pontilhados (pixel da tela)
      float r = length(vUv - 0.5) * 2.0;
      float k = (1.0 - r) * (0.35 + 0.65 * uK) * resp;
      if (k <= 0.0 || bayer4(gl_FragCoord.xy) > k * 0.95) discard;
      gl_FragColor = vec4(cHalo * (0.6 + 0.4 * uK), 1.0);
      return;
    }
    gl_FragColor = vec4(vCor * (0.55 + 0.45 * uK) * resp, 1.0);
  }`;

// (DESIGN.md §341) monta-se AOS POUCOS: cada `yield` é um sítio onde se pode parar até ao quadro seguinte (engine/viagem.ts, enquanto ele ainda anda pela sala da cabine)
export function* fazArteViagem(o: { queda: number }): Generator<undefined | void, ViagemArte, unknown> {
  const Q = o.queda;
  const cfg = configStore.get();
  const qual = cfg.quality as 'alta' | 'media' | 'baixa';
  const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
  const pouco = qual === 'baixa' ? 0.4 : qual === 'media' || COARSE ? 0.7 : 1;
  const reduz = !!cfg.reduceMotion;
  const grupo = new THREE.Group();
  grupo.name = 'viagem';
  const texs: THREE.Texture[] = []; // as texturas feitas aqui (as do kit que são de todos, como a chama e a fuligem, não entram)
  const tx = <T extends THREE.Texture>(t: T) => (texs.push(t), t);
  const tex2 = (t: Tex2) => (texs.push(t.map, t.bump), t);

  // ══ OS MATERIAIS ══
  // a pedra da Casa (a cantaria cinza do capítulo 3: o mesmo tema das salas de cima) e a do templo (a do capítulo 4). `??=`: quem chegar antes
  THEMES.eco ??= {
    stone: [[74, 74, 82], [84, 83, 92], [66, 66, 74], [80, 80, 90]],
    mortar: '#0d0f15',
    floor: [[60, 61, 70], [70, 70, 79], [53, 54, 61]],
    floorGap: '#0a0c10',
  };
  THEMES.troca ??= {
    stone: [[92, 86, 76], [102, 95, 84], [84, 79, 70], [98, 92, 82]],
    mortar: '#100e0c',
    floor: [[82, 77, 68], [92, 86, 76], [74, 70, 62]],
    floorGap: '#0c0b09',
  };
  const mCasa = reliefMat(tex2(masonry({ rows: [16, 26], blocks: [30, 66], seed: 9511, theme: 'eco', cracks: 0.4, streaks: 2 })), 4.5);
  yield;
  // (a parede em volta da boca de cima é vista também do corredor: dos dois lados, para o fim do corredor não abrir para dentro do poço)
  const mCasa2 = mCasa.clone();
  mCasa2.side = THREE.DoubleSide;
  mCasa2.onBeforeCompile = mCasa.onBeforeCompile;
  mCasa2.customProgramCacheKey = mCasa.customProgramCacheKey;
  const mCasaLav = reliefMat(tex2(masonry({ rows: [24, 34], blocks: [44, 80], seed: 9512, theme: 'eco', tint: 1.12, cracks: 0.18 })), 3);
  yield;
  // (cenógrafo, §248) a rocha do poço: os ESTRATOS (a mesma rocha das salas do capítulo 4, no cinza da Casa), em vez das lascas soltas
  const rochaT = yield* fazRocha({ seed: 9513, base: ['#26282d', '#2d2f34', '#35363a', '#3e3d3c', '#484541', '#524e48'], umido: 4 });
  yield;
  texs.push(rochaT.map, rochaT.bump);
  const mRocha = rockMat(rochaT, { bump: 6 });
  // a rocha onde a água passa: mais escura e com os VEIOS frios (o líquen começa como fio nas trincas molhadas)
  const rochaMT = yield* fazRocha({ seed: 9514, base: ['#1a201f', '#1f2625', '#252d2b', '#2c3431', '#333b37'], umido: 7, veio: { color: '#1e4a36', glow: '#5cbc88', n: 2 } });
  yield;
  texs.push(rochaMT.map, rochaMT.bump);
  if (rochaMT.glow) texs.push(rochaMT.glow);
  const mRochaM = rockMat(rochaMT, { bump: 5, glowK: 0.0 });
  // o CALCÁRIO que a água deixou (as raízes de pedra): claro, liso, contra a rocha escura
  const calcT = rockTexture({ seed: 9519, base: ['#4c4a44', '#58554e', '#636058', '#6f6a60'], crack: '#1c1a16', cells: 24, strata: 1, cracks: 1 });
  yield;
  texs.push(calcT.map, calcT.bump);
  const mCalc = rockMat(calcT, { bump: 3 });
  const mTemplo = reliefMat(tex2(masonry({ rows: [34, 50], blocks: [64, 110], seed: 9515, theme: 'troca', tint: 0.95, cracks: 0.55 })), 3);
  yield;
  const mTemploM = reliefMat(tex2(masonry({ rows: [34, 50], blocks: [64, 110], seed: 9516, theme: 'troca', tint: 0.72, cracks: 0.6, streaks: 4, wet: 1 })), 3);
  yield;
  const mTambor = reliefMat(tex2(masonry({ rows: [28, 36], blocks: [128, 128], vjoint: false, seed: 9517, theme: 'troca', tint: 0.92, cracks: 0.7 })), 2.5);
  yield;
  const mMono = reliefMat(tex2(masonry({ rows: [128, 128], blocks: [128, 128], seed: 9518, theme: 'troca', tint: 1.0, cracks: 0.6 })), 3);
  yield;
  const mFriso = reliefMat(tex2(frisoTex()), 3);
  yield;
  const ferroT = tx(ferroTex());
  yield;
  const mFerro = new THREE.MeshLambertMaterial({ map: ferroT });
  const mFerroEsc = new THREE.MeshLambertMaterial({ map: ferroT, color: 0x8a8480 });
  const mPiso = new THREE.MeshLambertMaterial({ map: tx(tabuasTex()) });
  const mMadeira = new THREE.MeshLambertMaterial({ color: 0x3a2c22 });
  const mCarvao = new THREE.MeshLambertMaterial({ color: 0x0c0a09 });
  const mFuligem = new THREE.MeshBasicMaterial({ map: sootTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const mEscuro = new THREE.MeshBasicMaterial({ color: 0x020303 });

  // ══ O LOTE: as peças paradas juntam-se numa malha por material (poucos desenhos) ══
  const lote = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const lean = (g: THREE.BufferGeometry) => {
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    return g;
  };
  const poe = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const l = lote.get(m) ?? [];
    l.push(lean(g));
    lote.set(m, l);
  };
  const poeMesh = (me: THREE.Mesh) => {
    me.updateMatrix();
    poe(me.geometry.clone().applyMatrix4(me.matrix), me.material as THREE.Material);
    me.geometry.dispose();
  };
  const assa = (pai: THREE.Object3D, o: { cast?: boolean; receive?: boolean } = {}) => {
    lote.forEach((geos, m) => {
      const g = mergeGeometries(geos);
      geos.forEach((x) => x.dispose());
      if (!g) return;
      const me = new THREE.Mesh(g, m);
      me.castShadow = !!o.cast;
      me.receiveShadow = o.receive ?? true;
      pai.add(me);
    });
    lote.clear();
  };
  // uma caixa de pedra (UV em metros) encostada numa parede: `pro` é o quanto ela sai da parede para dentro, `d` a profundidade total
  const bloco = (f: number, a: number, y: number, w: number, h: number, d: number, pro: number, m: THREE.Material) => {
    const c = FACE[f].to(a, y, pro - d / 2);
    poeMesh(f % 2 === 0 ? stoneBox(w, h, d, m, c.x, c.y, c.z) : stoneBox(d, h, w, m, c.x, c.y, c.z));
  };
  const caixa = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material, ry = 0, rz = 0) => {
    const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    me.position.set(x, y, z);
    me.rotation.set(0, ry, rz);
    poeMesh(me);
  };

  // uma parede (ou um pedaço) a partir de uma forma (a, y) com furos, na face `f`, UV em metros
  const parede = (f: number, forma: THREE.Shape, m: THREE.Material, off = 0, tile = ST) => {
    const g0 = new THREE.ShapeGeometry(forma, 10);
    const g = g0.toNonIndexed();
    g0.dispose();
    const p = g.attributes.position as THREE.BufferAttribute;
    const F = FACE[f];
    const n = p.count;
    const pos = new Float32Array(n * 3);
    const nor = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    const w = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const a = p.getX(i);
      const y = p.getY(i);
      F.to(a, y, off, w);
      pos[i * 3] = w.x;
      pos[i * 3 + 1] = w.y;
      pos[i * 3 + 2] = w.z;
      nor[i * 3] = F.n.x;
      nor[i * 3 + 1] = F.n.y;
      nor[i * 3 + 2] = F.n.z;
      uv[i * 2] = a / tile;
      uv[i * 2 + 1] = y / tile;
    }
    // a face vira para dentro do poço (a forma é desenhada de frente para quem olha; a troca de mão das faces pode inverter)
    const A = new THREE.Vector3().fromArray(pos, 0);
    const e1 = new THREE.Vector3().fromArray(pos, 3).sub(A);
    const e2 = new THREE.Vector3().fromArray(pos, 6).sub(A);
    if (e1.cross(e2).dot(F.n) < 0)
      for (let t = 0; t < n; t += 3) {
        for (let k = 0; k < 3; k++) [pos[(t + 1) * 3 + k], pos[(t + 2) * 3 + k]] = [pos[(t + 2) * 3 + k], pos[(t + 1) * 3 + k]];
        for (let k = 0; k < 2; k++) [uv[(t + 1) * 2 + k], uv[(t + 2) * 2 + k]] = [uv[(t + 2) * 2 + k], uv[(t + 1) * 2 + k]];
      }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    poe(out, m);
  };
  const ret = (a0: number, a1: number, y0: number, y1: number) => {
    const s = new THREE.Shape();
    s.moveTo(a0, y0);
    s.lineTo(a1, y0);
    s.lineTo(a1, y1);
    s.lineTo(a0, y1);
    s.closePath();
    return s;
  };
  const furoRet = (a0: number, a1: number, y0: number, y1: number) => {
    const h = new THREE.Path();
    h.moveTo(a0, y0);
    h.lineTo(a0, y1);
    h.lineTo(a1, y1);
    h.lineTo(a1, y0);
    h.closePath();
    return h;
  };

  yield;
  // ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  // 1 · A CASA (de 4 m acima do chão de cima até a última fiada)
  // ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  const B0 = VAO.w / 2;
  {
    // a parede da porta, com a boca de cima (dos dois lados: do corredor ela é o fim dele)
    const s = ret(-R - 0.02, R + 0.02, CASA_FIM, 4);
    s.holes.push(furoRet(-B0, B0, 0, VAO.h));
    parede(0, s, mCasa2);
    for (const f of [1, 2, 3]) parede(f, ret(-R - 0.02, R + 0.02, CASA_FIM, 4), mCasa);
    // o batente da boca: as ombreiras e a verga de pedra lavrada (a Casa fez esta porta), e a SOLEIRA gasta no meio
    bloco(0, -B0 - 0.12, VAO.h / 2, 0.24, VAO.h, 0.3, 0.06, mCasaLav);
    bloco(0, B0 + 0.12, VAO.h / 2, 0.24, VAO.h, 0.3, 0.06, mCasaLav);
    bloco(0, 0, VAO.h + 0.18, VAO.w + 0.62, 0.36, 0.32, 0.07, mCasaLav);
    bloco(0, 0, -0.17, VAO.w + 0.3, 0.34, 0.16, 0.14, mCasaLav);
    // a chapa de ferro que faz a ponte entre a soleira e a cabine parada (fica lá em cima quando ela desce)
    caixa(VAO.w - 0.1, 0.025, R - 0.14 - (L + 0.03), 0, -0.0125, (R - 0.14 + L + 0.03) / 2, mFerro);
    // A ÚLTIMA FIADA: a cinta de pedra lavrada que dá a volta no poço, e embaixo dela os blocos que acabam em degraus (a obra parou ali)
    const r = rng(441);
    for (let f = 0; f < 4; f++) {
      bloco(f, 0, CASA_FIM - 0.15, 2 * R + 0.3, 0.3, 0.4, 0.15, mCasaLav);
      // os degraus: em cada coluna de ~0,5 m a cantaria desce mais um pouco ou menos (nunca mais de três fiadas)
      let a = -R;
      while (a < R - 0.05) {
        const w = 0.35 + r() * 0.4;
        const n = Math.floor(r() * 3.2);
        for (let k = 0; k < n; k++) {
          const hh = 0.28 + r() * 0.1;
          const yy = CASA_FIM - 0.15 - k * 0.36 - hh / 2;
          const ww = Math.min(w - 0.02, R - a) * (k === n - 1 ? 0.6 + r() * 0.4 : 1);
          if (ww > 0.12) bloco(f, a + ww / 2, yy, ww, hh, 0.32, 0.05, mCasa);
        }
        a += w;
      }
    }
    // A TOCHA VELHA, apagada no suporte, com a fuligem de antes em cima: a última luz da Casa ficou lá em cima
    {
      const a = -0.95;
      const y = -2.15;
      const w = FACE[0].to(a, y, 0);
      caixa(0.16, 0.05, 0.05, w.x, y - 0.05, w.z - 0.025, mFerro); // a chapa
      caixa(0.04, 0.04, 0.22, w.x, y, w.z - 0.12, mFerro); // o braço
      const anel = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 4, 10), mFerro);
      anel.rotation.x = Math.PI / 2;
      anel.position.set(w.x, y + 0.01, w.z - 0.22);
      poeMesh(anel);
      // o cabo (meio torto no anel) e a ponta queimada
      caixa(0.06, 0.62, 0.06, w.x + 0.02, y + 0.16, w.z - 0.22, mMadeira, 0, -0.12);
      caixa(0.085, 0.15, 0.085, w.x - 0.012, y + 0.52, w.z - 0.22, mCarvao, 0, -0.12);
      const ful = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.5), mFuligem);
      ful.position.set(w.x, y + 0.35 + 0.75, w.z - 0.012);
      ful.rotation.y = Math.PI;
      poeMesh(ful);
    }
    // a ARGOLA de puxar (alguém descia coisas por aqui) e um gancho torto
    {
      const w = FACE[0].to(1.05, -3.05, 0);
      caixa(0.14, 0.14, 0.03, w.x, -2.95, w.z - 0.015, mFerro);
      const anel = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 4, 12), mFerro);
      anel.position.set(w.x, -3.1, w.z - 0.05);
      anel.rotation.set(0.25, 0, 0);
      poeMesh(anel);
    }
    // o teto do poço, lá no alto: lajes escuras e a viga da roldana
    const tt = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), mEscuro);
    tt.rotation.x = Math.PI / 2;
    tt.position.y = 4;
    poeMesh(tt);
    caixa(2 * R, 0.3, 0.3, 0, 3.85, 0, mCasaLav);
  }

  yield;
  // ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  // 2 · A ROCHA (-4,5 a -12,5): lascas, raízes de pedra, a ÁGUA, a FENDA e a 1ª JANELA
  // ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  const AG = { a: 0.4, y0: -6.45, laje: -8.5, fenda: -10.25 }; // a água: a trinca, a laje, a fenda (entre as duas mãos, no meio do quadro)
  const J1 = { a: -0.62, y: -7.7, rx: 0.5, ry: 0.42 }; // a 1ª janela (a fresta)
  const dentroJ1 = (a: number, y: number) => {
    const dx = (a - J1.a) / J1.rx;
    const dy = (y - J1.y) / J1.ry;
    return dx * dx + dy * dy < 1 + 0.25 * Math.sin(a * 9 + y * 5);
  };
  const naFenda = (a: number, y: number) => a > 0.1 && Math.abs(y - (AG.fenda + (a - AG.a) * 0.22)) < 0.09 + 0.05 * Math.sin(a * 11);
  yield;
  // os parâmetros das folhas de rocha (guardados: o líquen acha a superfície delas)
  type Folha = { f: number; a0: number; a1: number; amp: number; freq: number; seed: number; bulge: (a: number, y: number) => number; pin: (a: number, y: number) => number };
  const folhas: Folha[] = [];
  const recuo = (y: number) => {
    // a rocha se esconde atrás da cinta da Casa e atrás do alto do templo
    const t1 = smooth(ROCHA_TOPO, ROCHA_TOPO - 1.2, y);
    const t2 = smooth(ROCHA_FIM, ROCHA_FIM + 0.9, y);
    return Math.min(t1, t2);
  };
  const folha = (f: number, a0: number, a1: number, m: THREE.Material, seed: number, extra?: { bulge?: (a: number, y: number) => number; skip?: (a: number, y: number) => boolean }) => {
    const amp = 0.14;
    const freq = 0.95;
    const F = FACE[f];
    const fo: Folha = {
      f,
      a0,
      a1,
      amp,
      freq,
      seed,
      pin: (_a, y) => recuo(y),
      bulge: (a, y) => {
        const k = recuo(y);
        let b = -0.14 * (1 - k) + k * (0.05 * Math.sin(y * 0.9 + f * 2.1 + a * 0.6) + 0.06 * Math.sin(y * 2.3 + a * 1.7 + f));
        if (extra?.bulge) b += extra.bulge(a, y);
        return b;
      },
    };
    folhas.push(fo);
    const g = rockSheet({
      origin: F.to(a0, ROCHA_FIM, -0.06),
      u: F.r,
      v: UP,
      lu: a1 - a0,
      lv: ROCHA_TOPO - ROCHA_FIM,
      cell: f === 0 ? 0.2 : 0.3,
      amp,
      freq,
      seed,
      pin: (s, t) => fo.pin(a0 + s, ROCHA_FIM + t),
      bulge: (s, t) => fo.bulge(a0 + s, ROCHA_FIM + t),
      skip: extra?.skip
        ? (p) => {
            return extra.skip!(F.de(p), p.y);
          }
        : undefined,
    });
    poe(g, m);
  };
  yield;
  // o sulco por onde o filete corre (a rocha cede atrás da água)
  const sulco = (a: number, y: number) => -0.16 * Math.exp(-(((a - AG.a) / 0.22) ** 2)) * smooth(AG.y0 + 0.3, AG.y0 - 0.2, y) * smooth(AG.fenda - 0.6, AG.fenda, y);
  folha(0, -R - 0.15, 0.02, mRocha, 961, { skip: (a, y) => dentroJ1(a, y) });
  folha(0, 0.02, R + 0.15, mRochaM, 962, { bulge: sulco, skip: (a, y) => naFenda(a, y) });
  folha(1, -R - 0.15, R + 0.15, mRocha, 963);
  folha(2, -R - 0.15, R + 0.15, mRocha, 964);
  folha(3, -R - 0.15, R + 0.15, mRocha, 965);
  yield;
  // a superfície de uma folha num ponto (o quanto ela sai da parede): o líquen e as raízes encostam nela
  const sup = (fo: Folha, a: number, y: number) => {
    const p = FACE[fo.f].to(a, y, -0.06);
    const d = rockField(p, fo.amp * fo.pin(a, y), fo.freq, fo.seed, new THREE.Vector3());
    return -0.06 + fo.bulge(a, y) + d.dot(FACE[fo.f].n);
  };
  const folhaEm = (f: number, a: number) => folhas.find((x) => x.f === f && a >= x.a0 && a <= x.a1)!;

  yield;
  // a FENDA: a trinca escura que corre na parede e, onde a água cai, a beira de pedra com a boca preta que a engole
  {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.6), mEscuro);
    const w = FACE[0].to(AG.a + 0.55, AG.fenda + 0.03 + 0.12, -0.32);
    g.position.copy(w);
    g.rotation.set(0, Math.PI, -0.22);
    poeMesh(g);
    const boca = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 0.3), mEscuro);
    boca.position.copy(FACE[0].to(AG.a, AG.fenda + 0.012, 0.22));
    poeMesh(boca);
  }
  yield;
  // a LAJE de onde a água pula (uma lasca que sai da parede) e as RAÍZES DE PEDRA (o calcário que a água deixou, escorrido em cordas)
  const pedras: THREE.BufferGeometry[] = [];
  const pedrasM: THREE.BufferGeometry[] = [];
  const raizes: THREE.BufferGeometry[] = [];
  {
    const w = FACE[0].to(AG.a, AG.laje - 0.1, 0.06);
    pedrasM.push(rockMass({ x: w.x, y: w.y, z: w.z, w: 0.55, h: 0.22, d: 0.42, seed: 9701, amp: 0.05, round: 0.3, cell: 0.12 }));
    // (a beira da fenda, embaixo: a água cai na boca preta em cima dela)
    const w2 = FACE[0].to(AG.a, AG.fenda - 0.12, 0.16);
    pedrasM.push(rockMass({ x: w2.x, y: w2.y, z: w2.z, w: 0.75, h: 0.26, d: 0.6, seed: 9702, amp: 0.05, round: 0.3, cell: 0.12 }));
    // as raízes: cordas de pedra que descem pela parede e se juntam (perto da água e em volta da janela)
    const raiz = (a: number, y0: number, y1: number, seed: number) => {
      const n = Math.max(2, Math.round((y0 - y1) / 0.35));
      for (let i = 0; i < n; i++) {
        const y = y0 - ((y0 - y1) * (i + 0.5)) / n;
        const aa = a + 0.06 * Math.sin(i * 1.3 + seed);
        const fo = folhaEm(0, aa);
        const s = fo ? sup(fo, aa, y) : 0;
        const ww = 0.1 + 0.05 * Math.sin(i * 2.1 + seed) * (1 - i / n);
        const p = FACE[0].to(aa, y, s + 0.02);
        raizes.push(rockMass({ x: p.x, y: p.y, z: p.z, w: ww, h: ((y0 - y1) / n) * 1.25, d: 0.12, seed: seed * 31 + i, amp: 0.02, round: 0.6, cell: 0.06 }));
      }
    };
    raiz(0.12, -5.6, -9.0, 3);
    raiz(0.95, -7.0, -9.9, 5);
    raiz(1.45, -6.0, -8.8, 13);
    raiz(-1.52, -6.2, -8.6, 7);
    raiz(-0.08, -6.9, -8.1, 11); // (desce pela borda da janela)
    // as bordas da fresta: lascas que dão espessura ao buraco
    for (let i = 0; i < 9; i++) {
      const t = (i / 9) * Math.PI * 2;
      const a = J1.a + Math.cos(t) * (J1.rx + 0.05);
      const y = J1.y + Math.sin(t) * (J1.ry + 0.04);
      const p = FACE[0].to(a, y, -0.04);
      pedras.push(rockMass({ x: p.x, y: p.y, z: p.z, w: 0.22, h: 0.2, d: 0.3, seed: 9750 + i, amp: 0.05, round: 0.4, cell: 0.1 }));
    }
  }
  if (pedras.length) poe(mergeGeometries(pedras.map(lean))!, mRocha);
  if (pedrasM.length) poe(mergeGeometries(pedrasM.map(lean))!, mRochaM);
  if (raizes.length) poe(mergeGeometries(raizes.map(lean))!, mCalc);

  yield;
  // A ÁGUA: o filete que sai da trinca e corre no sulco até a laje; da laje ela pula e cai na fenda (o kit da água, agua.ts)
  const aguaG = new THREE.Group();
  grupo.add(aguaG);
  {
    const kitAgua = { group: aguaG } as unknown as Kit; // (a água só usa o grupo do kit para se pendurar)
    const fo = folhaEm(0, AG.a);
    const s0 = sup(fo, AG.a, AG.y0 - 0.2);
    cachoeira(kitAgua, { x: AG.a, y: AG.y0, z: R - s0 - 0.02, nx: 0, nz: -1, w: 0.1, wBot: 0.15, yBot: AG.laje + 0.02, v0: 0.05, maxOut: 0.06, jorros: 1, crista: 0.06, espessura: 0.4, espuma: false, fios: false, seed: 21 });
    const lip = FACE[0].to(AG.a, AG.laje + 0.01, 0.24);
    cachoeira(kitAgua, { x: lip.x, y: lip.y, z: lip.z, nx: 0, nz: -1, w: 0.17, wBot: 0.26, yBot: AG.fenda + 0.03, v0: 0.22, maxOut: 0.1, jorros: 2, crista: 0.22, espessura: 0.55, seed: 22, parede: false, espuma: false });
  }

  yield;
  // a 1ª JANELA: a vista pintada atrás da fresta
  const vistaMats: THREE.ShaderMaterial[] = [];
  const vista = (kind: number, a: number, y: number, w: number, h: number, fundo: number) => {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uT: { value: 0 },
        uK: { value: 0 },
        uKind: { value: kind },
        uY: { value: y },
        uEixo: { value: new THREE.Vector2() },
        uMov: { value: reduz ? 0 : 1 },
        // (as cores entram LINEARES no shader: os tons da paleta escritos em sRGB ficam bem mais escuros aqui; por isso a névoa usa os claros)
        cFundo: { value: new THREE.Color('#0c1414') },
        cNevoa: { value: new THREE.Color('#3a5654') },
        cNevoa2: { value: new THREE.Color('#7a9692') },
        cNevoa3: { value: new THREE.Color('#c4dad4') },
        cLiq: { value: new THREE.Color('#c4f6e4') },
        cLiq2: { value: new THREE.Color('#6fd0bc') },
        cSil: { value: new THREE.Color('#0a0d0d') },
        cBorda: { value: new THREE.Color('#4fb89c') },
      },
      vertexShader: VISTA_VS,
      fragmentShader: VISTA_FS,
    });
    m.uniforms.uT = fxClock;
    vistaMats.push(m);
    const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    me.position.copy(FACE[0].to(a, y, -fundo));
    me.rotation.y = Math.PI; // (de frente para dentro do poço)
    grupo.add(me);
    // o eixo: de onde fica o olho (o meio do poço) até o meio da janela, no espaço da janela
    me.updateMatrix();
    const olho = new THREE.Vector3(0, y, 0).applyMatrix4(me.matrix.clone().invert());
    m.uniforms.uEixo.value.set(-olho.x / olho.z, 0);
  };
  vista(0, J1.a, J1.y, 1.8, 1.5, 0.45);

  yield;
  // ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  // 3 · O TEMPLO ANTIGO (-11 a -18): o alto partido, a água que volta, o PORTAL com a coluna, a verga, o arco partido e a 2ª JANELA
  // ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  const FUNDO = -Q;
  const VERGA = { y0: FUNDO + VAO.h, y1: FUNDO + VAO.h + 0.55 }; // -15,5 a -14,95
  const ARCO = { c: 0.0, y: VERGA.y1, ri: 0.78, re: 1.16 };
  const COL = { a: -1.43, r: 0.27 }; // a coluna meio enterrada à esquerda da porta
  const AGUA2 = 1.32; // por onde a água volta a escorrer, à direita da porta
  {
    // a parede da porta embaixo: em volta da boca, da verga e do arco (o buraco do arco é a janela)
    const furo = new THREE.Path();
    furo.moveTo(-B0, FUNDO - 0.01);
    furo.lineTo(-B0, VERGA.y1);
    furo.lineTo(ARCO.c - ARCO.re, VERGA.y1);
    furo.absarc(ARCO.c, VERGA.y1, ARCO.re, Math.PI, 0, true);
    furo.lineTo(B0, VERGA.y1);
    furo.lineTo(B0, FUNDO - 0.01);
    furo.closePath();
    // (a parte da direita, onde a água escorre, é a cantaria molhada: a forma é cortada em duas)
    const esq = new THREE.Shape();
    const corte = 1.3; // (além do arco: o furo não pode cruzar a borda da forma)
    esq.moveTo(-R - 0.02, FUNDO - 0.25);
    esq.lineTo(corte, FUNDO - 0.25);
    esq.lineTo(corte, TEMPLO_TOPO);
    esq.lineTo(-R - 0.02, TEMPLO_TOPO);
    esq.closePath();
    esq.holes.push(furo);
    parede(0, esq, mTemplo);
    parede(0, ret(corte, R + 0.02, FUNDO - 0.25, TEMPLO_TOPO), mTemploM);
    for (const f of [1, 2, 3]) parede(f, ret(-R - 0.02, R + 0.02, FUNDO - 0.25, TEMPLO_TOPO), f === 1 ? mTemploM : mTemplo);
    // o ALTO PARTIDO: a última fiada inteira do templo e, em cima dela, os blocos que sobraram, em degraus (a rocha engoliu o resto)
    const r = rng(553);
    for (let f = 0; f < 4; f++) {
      let a = -R;
      while (a < R - 0.05) {
        const w = 0.55 + r() * 0.6;
        const n = Math.floor(r() * 2.6);
        for (let k = 0; k < n; k++) {
          const hh = 0.42 + r() * 0.1;
          const ww = Math.min(w - 0.03, R - a) * (k === n - 1 ? 0.55 + r() * 0.45 : 1);
          if (ww > 0.2) bloco(f, a + ww / 2, TEMPLO_TOPO + hh / 2 + k * 0.5, ww, hh, 0.4, 0.05 + r() * 0.04, f === 0 && a > 0.9 ? mTemploM : mTemplo);
        }
        a += w;
      }
      // a fiada de cima, que avança um pouco (a cornija gasta)
      bloco(f, 0, TEMPLO_TOPO - 0.2, 2 * R + 0.3, 0.4, 0.4, 0.09, f === 0 ? mTemplo : mTemplo);
    }
    // A COLUNA meio enterrada (o fuste em tambores, sem base à vista: o chão do templo é mais fundo; o capitel quebrado lá em cima, na rocha)
    {
      const c = FACE[0].to(COL.a, 0, -0.08);
      const h0 = FUNDO - 0.2;
      const h1 = TEMPLO_TOPO + 0.55;
      const prof: [number, number][] = [
        [COL.r * 1.0, h0],
        [COL.r * 0.97, (h0 + h1) / 2],
        [COL.r * 0.92, h1 - 0.5],
        [COL.r * 1.05, h1 - 0.46],
        [COL.r * 1.05, h1 - 0.41],
        [COL.r * 0.95, h1 - 0.38],
        [COL.r * 1.2, h1 - 0.18], // (o equino, partido: a quina de cima foi embora)
        [COL.r * 1.1, h1 - 0.05],
        [COL.r * 0.6, h1],
        [0, h1],
      ];
      const lathe = new THREE.LatheGeometry(prof.map(([pr, py]) => new THREE.Vector2(pr, py)), 12);
      const uv = lathe.attributes.uv as THREE.BufferAttribute;
      const p = lathe.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * 2 * Math.PI * COL.r) / ST, p.getY(i) / ST);
      lathe.translate(c.x, 0, c.z);
      poe(lathe, mTambor);
      // a rocha que engoliu o alto da coluna
      const pr = FACE[0].to(COL.a + 0.05, h1 + 0.15, 0.02);
      poe(lean(rockMass({ x: pr.x, y: pr.y, z: pr.z, w: 0.9, h: 0.6, d: 0.5, seed: 9801, amp: 0.1, round: 0.5, cell: 0.14 })), mRocha);
    }
    // o PILAR da direita (blocos grandes, mais saliente) e a VERGA inteiriça com o friso
    for (let k = 0; k < 5; k++) {
      const hh = VAO.h / 5;
      bloco(0, B0 + 0.3, FUNDO + hh * (k + 0.5), 0.6 - (k % 2) * 0.06, hh - 0.01, 0.45, 0.1, k > 1 ? mTemploM : mTemplo);
    }
    {
      const c = FACE[0].to(-0.02, (VERGA.y0 + VERGA.y1) / 2, 0.11 - 0.25);
      const g = new THREE.BoxGeometry(2.95, VERGA.y1 - VERGA.y0, 0.5);
      // (o friso só na face que olha para o poço: a de -Z da caixa; as outras são a pedra inteiriça)
      const me = new THREE.Mesh(g, [mMono, mMono, mMono, mMono, mMono, mFriso]);
      me.position.copy(c);
      grupo.add(me);
      me.receiveShadow = true;
    }
    // o ARCO DE DESCARGA em cima da verga: as aduelas (as da direita caíram; ficou o buraco em degraus) e o entulho do enchimento na verga
    {
      const N = 9;
      const cai = new Set([6, 7]);
      for (let i = 0; i < N; i++) {
        if (cai.has(i)) continue;
        const t0 = Math.PI - (i / N) * Math.PI;
        const t1 = Math.PI - ((i + 1) / N) * Math.PI;
        const sh = new THREE.Shape();
        const pts: [number, number][] = [
          [Math.cos(t0) * ARCO.ri, Math.sin(t0) * ARCO.ri],
          [Math.cos(t0) * ARCO.re, Math.sin(t0) * ARCO.re],
          [Math.cos(t1) * ARCO.re, Math.sin(t1) * ARCO.re],
          [Math.cos(t1) * ARCO.ri, Math.sin(t1) * ARCO.ri],
        ];
        sh.moveTo(pts[0][0], pts[0][1]);
        for (let k = 1; k < 4; k++) sh.lineTo(pts[k][0], pts[k][1]);
        sh.closePath();
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.42, bevelEnabled: false });
        // (a aduela 8, a última da direita, escorregou: desce um dedo e gira)
        if (i === 8) g.rotateZ(-0.06).translate(0.02, -0.05, 0);
        g.scale(0.985, 0.985, 1);
        const uv = g.attributes.uv as THREE.BufferAttribute;
        const p = g.attributes.position as THREE.BufferAttribute;
        for (let k = 0; k < uv.count; k++) uv.setXY(k, (p.getX(k) + p.getZ(k)) / ST, p.getY(k) / ST);
        // a extrusão vai de z 0 a 0,42: a frente (z 0) vira para dentro do poço, saindo 0,08 da parede
        g.rotateY(Math.PI);
        g.translate(ARCO.c, ARCO.y, R - 0.08 + 0.42);
        poe(g, mMono);
      }
      // a rocha que se vê onde as aduelas caíram (e o resto do enchimento lá dentro)
      const pr = FACE[0].to(ARCO.c + 0.72, ARCO.y + 0.62, -0.3);
      poe(lean(rockMass({ x: pr.x, y: pr.y, z: pr.z, w: 0.62, h: 0.5, d: 0.4, seed: 9811, amp: 0.08, round: 0.4, cell: 0.12 })), mRocha);
      // o entulho do enchimento, caído em cima da verga, recortado contra a janela
      const rr = rng(77);
      for (let i = 0; i < 6; i++) {
        const a = ARCO.c - 0.55 + i * 0.22 + rr() * 0.06;
        const w = 0.14 + rr() * 0.14;
        const hh = 0.08 + rr() * 0.12;
        const p = FACE[0].to(a, VERGA.y1 + hh / 2, -0.15 - rr() * 0.15);
        const me = stoneBox(w, hh, 0.2 + rr() * 0.1, mTemplo, p.x, p.y, p.z);
        me.rotation.set(0, rr() * 0.6, (rr() - 0.5) * 0.4);
        poeMesh(me);
      }
    }
    // a SOLEIRA do portal: uma laje inteira, gasta no meio pelos pés de antes (dois degraus rasos), e a chapa de ferro até a cabine
    bloco(0, 0, FUNDO - 0.15, VAO.w + 0.1, 0.3, 0.5, 0.16, mMono);
    caixa(VAO.w - 0.1, 0.025, R - 0.16 - (L + 0.03), 0, FUNDO - 0.0125, (R - 0.16 + L + 0.03) / 2, mFerroEsc);
    // o fundo do poço (embaixo da cabine parada)
    const fd = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), mTemplo);
    fd.rotation.x = -Math.PI / 2;
    fd.position.y = FUNDO - 0.25;
    poeMesh(fd);
  }
  vista(1, ARCO.c, VERGA.y1 + 0.55, 2.8, 1.5, 0.5);

  yield;
  // ══ OS TRILHOS da cabine (as paredes do lado, de cima a baixo: as presilhas passando dão a velocidade nas quinas do quadro) ══
  for (const f of [1, 3]) {
    const w0 = FACE[f].to(0, 0, 0);
    const sx = Math.sign(w0.x);
    const xr = sx * (R - 0.3);
    caixa(0.012, 4 + Q + 0.2, 0.08, xr, (4 + FUNDO - 0.2) / 2, 0, mFerroEsc); // a lâmina
    caixa(0.1, 4 + Q + 0.2, 0.014, xr + sx * 0.05, (4 + FUNDO - 0.2) / 2, 0, mFerroEsc); // a aba
    for (let y = 3.2; y > FUNDO; y -= 1.5) {
      const naRocha = y < CASA_FIM - 0.4 && y > TEMPLO_TOPO + 0.4;
      // a presilha (do trilho à parede); na rocha, presa num calço de madeira cravado na pedra
      const fo = naRocha ? folhaEm(f, 0) : null;
      const s = fo ? Math.max(-0.25, Math.min(0.15, sup(fo, 0, y))) : 0; // (o quanto a parede sai para dentro ali)
      const len = 0.3 - s;
      caixa(len, 0.07, 0.16, sx * (R - 0.3 + len / 2), y, 0, mFerro);
      if (naRocha) caixa(0.14, 0.24, 0.3, sx * (R - s - 0.03), y, 0, mMadeira);
    }
  }

  yield;
  assa(grupo);

  yield;
  // ══ O LÍQUEN (um desenho só): nasce onde a água passa, mais denso quanto mais fundo; nada na boca de baixo nem nas janelas ══
  const mLiq = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uK: { value: 0 }, uMov: { value: reduz ? 0 : 1 }, cHalo: { value: new THREE.Color('#2a7466') } },
    vertexShader: LIQ_VS,
    fragmentShader: LIQ_FS,
  });
  mLiq.uniforms.uT = fxClock;
  {
    const P: number[] = [];
    const U: number[] = [];
    const C: number[] = [];
    const I: number[] = [];
    const idx: number[] = [];
    const cores = ['#a6f0d6', '#4fb89c', '#4fb89c', '#2a7466'].map((c) => new THREE.Color(c));
    const r = rng(8123);
    const quad = (f: number, a: number, y: number, o: number, s: number, cor: THREE.Color, ph: number, halo: boolean) => {
      const F = FACE[f];
      const base = P.length / 3;
      for (const [da, dy, u, v] of [
        [-1, -1, 0, 0],
        [1, -1, 1, 0],
        [1, 1, 1, 1],
        [-1, 1, 0, 1],
      ]) {
        const w = F.to(a + da * s, y + dy * s, o);
        P.push(w.x, w.y, w.z);
        U.push(u, v);
        C.push(cor.r, cor.g, cor.b);
        I.push(ph, halo ? 1 : 0, s);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
    const livre = (f: number, a: number, y: number) => {
      if (f === 0) {
        if (Math.abs(a) < B0 + 0.04 && y < FUNDO + VAO.h + 0.05) return false; // a boca de baixo
        if (Math.abs(a) < B0 + 0.04 && y > -0.4 && y < VAO.h + 0.4) return false; // a de cima
        if (dentroJ1(a, y)) return false;
        if (Math.hypot(a - ARCO.c, Math.max(0, y - VERGA.y1)) < ARCO.ri + 0.02 && y > VERGA.y1) return false;
        if (y > VERGA.y0 - 0.02 && y < VERGA.y1 && Math.abs(a) < 1.5) return false; // (a verga: o friso fica limpo)
        if (Math.abs(a - COL.a) < COL.r + 0.04 && y < TEMPLO_TOPO) return false; // (a coluna é redonda)
      }
      return true;
    };
    // o quanto a parede sai para dentro ali (no templo e na Casa é plana; na rocha, a superfície da folha)
    const saida = (f: number, a: number, y: number) => {
      if (f === 0 && a > B0 - 0.02 && a < B0 + 0.62 && y < FUNDO + VAO.h) return 0.105; // (o pilar da direita da porta)
      if (y > ROCHA_TOPO - 0.6 || y < TEMPLO_TOPO) return 0;
      const fo = folhaEm(f, a);
      return fo ? sup(fo, a, y) : 0;
    };
    // uma MANCHA: o brilho na pedra (o halo pontilhado) e o miolo, pontinhos de 1 a 2 px juntos no meio (uma colônia, não confete)
    const mancha = (f: number, a: number, y: number, raio: number, n0: number) => {
      if (!livre(f, a, y)) return;
      const o = saida(f, a, y);
      const ph = r() * 6.28;
      quad(f, a, y, o + 0.003, raio * (2.0 + r()), cores[3], ph, true);
      const n = n0 * 3;
      for (let k = 0; k < n; k++) {
        const g = () => (r() + r() + r() - 1.5) * 0.8;
        const aa = a + g() * raio;
        const yy = y + g() * raio * 0.85;
        if (!livre(f, aa, yy)) continue;
        const oo = saida(f, aa, yy);
        const forte = r() < 0.15;
        quad(f, aa, yy, oo + 0.006, forte ? 0.0065 : 0.0032 + r() * 0.0025, forte ? cores[0] : cores[1 + Math.floor(r() * 2)], ph + r(), false);
      }
    };
    const N = (x: number) => Math.round(x * pouco);
    // (a) a água que volta pela cantaria à direita da porta: uma fita densa até o chão
    for (let i = 0; i < N(70); i++) {
      const y = TEMPLO_TOPO - 0.3 - r() * (TEMPLO_TOPO - FUNDO - 0.3);
      mancha(0, AGUA2 + (r() - 0.5) * 0.5 * (1 + (TEMPLO_TOPO - y) * 0.12), y, 0.05 + r() * 0.07, 6);
    }
    // (b) a beira da fenda e o pé da laje (o primeiro líquen, onde a água entra na pedra)
    for (let i = 0; i < N(26); i++) {
      const a = AG.a - 0.3 + r() * 1.4;
      const y = AG.fenda + (a - AG.a) * 0.22 - 0.12 - r() * 0.5;
      mancha(0, a, y, 0.03 + r() * 0.04, 4);
    }
    for (let i = 0; i < N(8); i++) mancha(0, AG.a + (r() - 0.5) * 0.4, AG.laje - 0.15 - r() * 0.5, 0.025 + r() * 0.03, 3);
    // (c) as juntas do templo, em todas as paredes: cada vez mais, quanto mais fundo
    for (let i = 0; i < N(70); i++) {
      const f = r() < 0.6 ? 0 : 1 + Math.floor(r() * 3);
      const y = FUNDO + 0.05 + Math.pow(r(), 2.4) * (TEMPLO_TOPO - FUNDO);
      const a = (r() - 0.5) * 2 * (R - 0.1);
      mancha(f, a, y, 0.03 + r() * 0.06, 3 + Math.floor(r() * 4));
    }
    // (d) o portal: o pé da coluna, a borda do arco partido, o entulho
    for (let i = 0; i < N(18); i++) mancha(0, COL.a + 0.38 + r() * 0.2, FUNDO + 0.1 + r() * 1.4, 0.03 + r() * 0.04, 4);
    for (let i = 0; i < N(14); i++) {
      const t = Math.PI * (0.05 + r() * 0.9);
      mancha(0, ARCO.c + Math.cos(t) * (ARCO.re + 0.08), VERGA.y1 + Math.sin(t) * (ARCO.re + 0.08), 0.03 + r() * 0.03, 3);
    }
    // (e) uns poucos pontos na rocha de baixo (a semente do que vem)
    for (let i = 0; i < N(22); i++) mancha(Math.floor(r() * 4), (r() - 0.5) * 2 * (R - 0.2), TEMPLO_TOPO + 0.4 + r() * 2.2, 0.02 + r() * 0.03, 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    g.setAttribute('aCor', new THREE.Float32BufferAttribute(C, 3));
    g.setAttribute('aInfo', new THREE.Float32BufferAttribute(I, 3));
    g.setIndex(idx);
    mLiq.side = THREE.DoubleSide; // (as manchas ficam rentes à parede: dos dois lados não custa nada e não depende da mão de cada face)
    const me = new THREE.Mesh(g, mLiq);
    me.frustumCulled = false;
    grupo.add(me);
  }

  yield;
  // ══ OS PRIMEIROS FIOS DE LUZ FRIA (cenógrafo, §249; docs/cap4/textos.md §10: «nas trincas do poço, quando a luz muda»): o LÍQUIDO que brilha
  // (luzfria.ts, o mesmo das salas) começa aqui, nas juntas do templo, embaixo da última fiada inteira (a cinta): onde a água volta a escorrer
  // pela cantaria à direita da porta, um fio grosso até o pilar; nas duas quinas de lado que a grade mostra, um fio fino cada; um cacho miúdo de
  // cristal na junta de onde o fio da porta sai (cristal em cima, onde seca). Ele acorda junto com a luz fria do fundo (o `uK`, no `tick`) ══
  const lfMats: THREE.ShaderMaterial[] = [];
  {
    const lf = criaLuzFria({ seed: 9811 });
    const topo = TEMPLO_TOPO - 0.42; // (a junta embaixo da cinta)
    const n0 = FACE[0].n;
    // a água que volta pela cantaria, à direita da porta (o pilar dela começa em FUNDO + VAO.h)
    lf.cacho(FACE[0].to(AGUA2 + 0.06, topo + 0.02, 0.0), n0.clone().add(new THREE.Vector3(0, -0.45, 0)), 0.2, { quantos: 3 });
    lf.fio(FACE[0].to(AGUA2 + 0.06, topo, 0.0), FACE[0].to(AGUA2 - 0.04, FUNDO + VAO.h + 0.14, 0.0), n0, { w: 0.17 });
    // as quinas de lado (+X e -X, junto da parede da porta): fios finos, da junta até o pé
    lf.fio(FACE[1].to(R - 0.32, topo - 0.3, 0.0), FACE[1].to(R - 0.38, FUNDO + 0.08, 0.0), FACE[1].n, { w: 0.12 });
    lf.fio(FACE[3].to(-(R - 0.3), topo - 0.5, 0.0), FACE[3].to(-(R - 0.24), FUNDO + 0.08, 0.0), FACE[3].n, { w: 0.11 });
    for (const me of lf.malhas()) {
      lfMats.push(me.material as THREE.ShaderMaterial);
      me.frustumCulled = false;
      grupo.add(me);
    }
  }

  yield;
  // ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  // 4 · A CABINE: a gaiola de ferro da Casa (cantoneiras, rebites, a chapa de baixo, os X dos lados), o piso de tábuas gastas, o teto fechado
  // com a forquilha e a roldana das correntes, a alavanca do freio, e a LANTERNA de verdade
  // ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
  const cabine = new THREE.Group();
  grupo.add(cabine);
  {
    // o piso: as tábuas (a textura é do piso inteiro) e a cantoneira em volta
    const piso = new THREE.Mesh(new THREE.BoxGeometry(2 * L, 0.1, 2 * L), mPiso);
    piso.position.y = -0.05;
    piso.receiveShadow = true;
    piso.castShadow = true;
    cabine.add(piso);
    const rv: THREE.Vector3[] = []; // os rebites
    for (const s of [-1, 1]) {
      caixa(2 * L + 0.06, 0.16, 0.014, 0, -0.06, s * (L + 0.01), mFerro);
      caixa(0.014, 0.16, 2 * L + 0.06, s * (L + 0.01), -0.06, 0, mFerro);
    }
    // os cantos: cantoneiras em L, do piso ao teto
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      caixa(0.1, H, 0.014, sx * (L - 0.05), H / 2, sz * L, mFerro);
      caixa(0.014, H, 0.1, sx * L, H / 2, sz * (L - 0.05), mFerro);
      for (let y = 0.2; y < H; y += 0.42) rv.push(new THREE.Vector3(sx * (L - 0.05), y, sz * (L + 0.009)), new THREE.Vector3(sx * (L + 0.009), y, sz * (L - 0.05)));
    }
    // os três lados fechados (-Z, -X, +X): a chapa de baixo, as barras, as cintas, os X
    const CH = 0.46; // a altura da chapa de baixo
    for (let lado = 0; lado < 3; lado++) {
      const ang = [0, Math.PI / 2, -Math.PI / 2][lado];
      const face = new THREE.Group();
      face.rotation.y = ang;
      const add = (w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) => {
        const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mFerro);
        me.position.set(x, y, z);
        me.rotation.z = rz;
        face.add(me);
      };
      add(2 * L - 0.1, CH, 0.012, 0, CH / 2 + 0.01, -L + 0.004);
      for (let k = 1; k < 10; k++) add(0.028, H - CH - 0.06, 0.028, -L + (k * 2 * L) / 10, CH + (H - CH) / 2 - 0.03, -L);
      for (const y of [CH + 0.01, 1.3, H - 0.05]) add(2 * L - 0.1, 0.06, 0.016, 0, y, -L - 0.004);
      // os X dos lados (só nos dois lados: no fundo fica a lanterna)
      if (lado > 0) {
        const dx = 2 * L - 0.2;
        const dy = H - 0.05 - 1.3;
        const len = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        add(len, 0.045, 0.012, 0, 1.3 + dy / 2, -L - 0.012, a);
        add(len, 0.045, 0.012, 0, 1.3 + dy / 2, -L - 0.012, -a);
      }
      face.updateMatrixWorld(true);
      face.children.forEach((c) => {
        const me = c as THREE.Mesh;
        me.updateMatrixWorld(true);
        poe(me.geometry.clone().applyMatrix4(me.matrixWorld), mFerro);
        me.geometry.dispose();
      });
      // os rebites: nos cruzamentos das cintas com as barras e em fila na chapa de baixo
      const lv = (x: number, y: number) => rv.push(new THREE.Vector3(x, y, -L - 0.012).applyAxisAngle(UP, ang));
      for (let k = 1; k < 10; k++) for (const y of [CH + 0.01, 1.3, H - 0.05]) lv(-L + (k * 2 * L) / 10, y);
      for (let x = -L + 0.12; x < L - 0.1; x += 0.2) {
        lv(x, 0.06);
        lv(x, CH - 0.04);
      }
    }
    for (const p of rv) caixa(0.022, 0.022, 0.022, p.x, p.y, p.z, mFerroEsc);
    // o teto fechado: a chapa, as vigas por baixo (a do meio com o gancho da lanterna) e a forquilha em cima, com a roldana
    caixa(2 * L + 0.06, 0.05, 2 * L + 0.06, 0, H + 0.025, 0, mFerroEsc);
    for (const z of [-0.8, 0.8]) caixa(2 * L, 0.1, 0.06, 0, H - 0.05, z, mFerro);
    caixa(0.08, 0.12, 2 * L, 0, H - 0.06, 0, mFerro);
    for (const s of [-1, 1]) caixa(0.06, 0.55, 0.12, s * 0.55, H + 0.3, 0, mFerro);
    caixa(1.22, 0.1, 0.14, 0, H + 0.6, 0, mFerro);
    const roda = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 5, 14), mFerroEsc);
    roda.position.set(0, H + 0.82, 0);
    poeMesh(roda);
    // os PATINS que correm nos trilhos (dos dois lados, em cima e embaixo)
    for (const s of [-1, 1])
      for (const y of [0.15, H - 0.15]) {
        caixa(0.12, 0.2, 0.06, s * (L + 0.06), y, 0.07, mFerroEsc);
        caixa(0.12, 0.2, 0.06, s * (L + 0.06), y, -0.07, mFerroEsc);
      }
    // as GUIAS da grade, nos postes da frente, subindo além do teto (a grade sobe por elas), e as roldanas dos contrapesos no alto delas
    for (const s of [-1, 1]) {
      caixa(0.1, H + 2.4, 0.014, s * (L + 0.02), (H + 2.4) / 2, L + 0.1, mFerro);
      caixa(0.014, H + 2.4, 0.1, s * (L + 0.07), (H + 2.4) / 2, L + 0.05, mFerro);
      const rd = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 4, 10), mFerroEsc);
      rd.rotation.y = Math.PI / 2;
      rd.position.set(s * (L + 0.12), H + 2.4, L + 0.06);
      poeMesh(rd);
    }
    assa(cabine, { cast: true });
  }
  yield;
  // a GRADE da porta (+Z): sobe pelas guias, puxada pelos dois contrapesos que descem ao lado
  const grade = new THREE.Group();
  cabine.add(grade);
  {
    const gg: THREE.BufferGeometry[] = [];
    const add = (w: number, h: number, d: number, x: number, y: number, z: number) => gg.push(lean(new THREE.BoxGeometry(w, h, d).translate(x, y, z)));
    for (let k = 1; k < 10; k++) add(0.026, H - 0.1, 0.026, -L + (k * 2 * L) / 10, (H - 0.1) / 2 + 0.03, L + 0.04);
    for (const y of [0.05, 0.5, 1.3, H - 0.1]) add(2 * L - 0.04, 0.055, 0.02, 0, y, L + 0.055);
    for (let k = 1; k < 10; k++) for (const y of [0.05, 0.5, 1.3, H - 0.1]) add(0.02, 0.02, 0.02, -L + (k * 2 * L) / 10, y, L + 0.07);
    const me = new THREE.Mesh(mergeGeometries(gg)!, mFerro);
    gg.forEach((x) => x.dispose());
    me.castShadow = true;
    me.receiveShadow = true;
    grade.add(me);
  }
  const pesos: THREE.Mesh[] = [];
  const cordas: THREE.Mesh[] = [];
  yield;
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 0.08), mFerroEsc);
    p.position.set(s * (L + 0.17), 0, L + 0.06);
    p.castShadow = true;
    cabine.add(p);
    pesos.push(p);
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.016, 1, 0.016), mFerroEsc);
    c.position.set(s * (L + 0.17), 0, L + 0.06);
    cabine.add(c);
    cordas.push(c);
  }
  yield;
  // a ALAVANCA do freio, no lado direito perto da porta (a Casa é quem puxa; no tranco ela pula)
  const alavanca = new THREE.Group();
  {
    const quadrante = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.32, 0.22), mFerro);
    quadrante.position.set(L - 0.02, 1.0, 0.75);
    cabine.add(quadrante);
    alavanca.position.set(L - 0.05, 0.9, 0.75);
    const braco = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.03), mFerro);
    braco.position.y = 0.25;
    alavanca.add(braco);
    const cabo = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), mMadeira);
    cabo.position.y = 0.52;
    alavanca.add(cabo);
    alavanca.rotation.x = -0.35;
    cabine.add(alavanca);
  }
  yield;
  // as CORRENTES: da forquilha até o teto do poço, qualquer que seja a altura da cabine
  const correntes: THREE.Mesh[] = [];
  yield;
  for (const x of [-0.55, 0.55]) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1, 0.045), mFerroEsc);
    c.position.set(x, H + 0.6, 0);
    cabine.add(c);
    correntes.push(c);
  }

  yield;
  // A LANTERNA: pendurada da viga do teto, no canto de trás à esquerda (atrás de quem olha a porta: a luz dela joga a sombra da grade na parede
  // que passa). Ferro em gaiola, o chapéu, a alça, a chama de verdade dentro (a mesma chama baixa dos lampiões) e o brilho no ar
  const lanterna = new THREE.Group();
  const GANCHO = new THREE.Vector3(-0.72, H - 0.1, -0.8);
  lanterna.position.copy(GANCHO);
  cabine.add(lanterna);
  const CHAMA_Y = -0.42; // (em relação ao gancho)
  let chama: THREE.Sprite;
  let brilho: THREE.Sprite;
  {
    const gg: THREE.BufferGeometry[] = [];
    const add = (g: THREE.BufferGeometry, x: number, y: number, z: number) => gg.push(lean(g.translate(x, y, z)));
    add(new THREE.BoxGeometry(0.012, 0.14, 0.012), 0, -0.07, 0); // o elo que desce do gancho
    add(new THREE.TorusGeometry(0.035, 0.008, 4, 8), 0, -0.16, 0); // a argola da alça
    add(new THREE.ConeGeometry(0.11, 0.09, 4).rotateY(Math.PI / 4), 0, -0.235, 0); // o chapéu
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 6), 0, -0.175, 0); // a chaminé
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ])
      add(new THREE.BoxGeometry(0.012, 0.22, 0.012), sx * 0.065, -0.38, sz * 0.065);
    add(new THREE.BoxGeometry(0.15, 0.025, 0.15), 0, -0.5, 0); // o pé
    add(new THREE.BoxGeometry(0.15, 0.015, 0.015), 0, -0.28, 0.065);
    add(new THREE.BoxGeometry(0.15, 0.015, 0.015), 0, -0.28, -0.065);
    add(new THREE.BoxGeometry(0.06, 0.03, 0.06), 0, -0.475, 0); // o bico do pavio
    const me = new THREE.Mesh(mergeGeometries(gg)!, mFerroEsc);
    gg.forEach((x) => x.dispose());
    lanterna.add(me);
    chama = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameFrames()[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    chama.scale.set(0.085, 0.085 * (10 / 12) * 1.25, 1);
    chama.center.set(0.5, 0.1);
    chama.position.set(0, -0.465, 0);
    lanterna.add(chama);
    brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameGlowTexture(), color: 0xffa040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.32 }));
    brilho.scale.set(0.75, 0.75, 1);
    brilho.position.set(0, CHAMA_Y, 0);
    brilho.renderOrder = 3;
    lanterna.add(brilho);
  }
  const frames = flameFrames();

  yield;
  // O PÓ DO TRANCO: grãos que caem do teto da cabine e das frestas quando a máquina dá um tranco (um desenho; nenhum com «reduzir movimento»)
  const NP = reduz ? 0 : Math.round(48 * pouco);
  const poPos = new Float32Array(Math.max(1, NP) * 3);
  const poVel = new Float32Array(Math.max(1, NP) * 3);
  const poVida = new Float32Array(Math.max(1, NP));
  const po = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(poPos, 3)),
    new THREE.PointsMaterial({ color: 0x8a8070, size: 2, sizeAttenuation: false, fog: false }),
  );
  po.frustumCulled = false;
  po.visible = false;
  cabine.add(po);
  const rp = rng(31);
  const tranco = (forca: number) => {
    if (!NP) return;
    let n = Math.round(NP * forca);
    for (let i = 0; i < NP && n > 0; i++) {
      if (poVida[i] > 0) continue;
      n--;
      const fora = rp() < 0.6; // (do lado de fora da grade, descendo junto da parede, ou de dentro, das frestas do teto)
      poPos[i * 3] = (rp() - 0.5) * 2 * (L - 0.1);
      poPos[i * 3 + 1] = H - 0.05 + (fora ? 0.3 + rp() * 0.6 : 0);
      poPos[i * 3 + 2] = fora ? L + 0.15 + rp() * 0.3 : (rp() - 0.5) * 2 * (L - 0.2);
      poVel[i * 3] = (rp() - 0.5) * 0.2;
      poVel[i * 3 + 1] = -0.2 - rp() * 0.6;
      poVel[i * 3 + 2] = (rp() - 0.5) * 0.2;
      poVida[i] = 0.9 + rp() * 0.8;
    }
    po.visible = true;
  };

  yield;
  // ══ AS LUZES (entram no rodízio do motor): a lanterna (quente, com sombra) e o líquen (fria, lá embaixo) ══
  const luzQ = new Emitter(new THREE.Vector3(), 0xffa850, 28);
  luzQ.range = 9;
  luzQ.shadow = true;
  const luzF = new Emitter(new THREE.Vector3(), 0x6fd0c0, 0);
  luzF.range = 7.5;
  const FRIA = new THREE.Vector3(0, FUNDO + 1.5, 0.45); // (o meio do fundo, perto da porta de baixo: o líquen é mais denso ali)
  const luzes = [luzQ, luzF];

  yield;
  // o estado do que balança
  let ang = 0;
  let angV = 0;
  let angZ = 0;
  let angZV = 0;
  let paradaAntes = false;
  let velAntes = 0;
  let gradeK = 1;
  let ultimoRelogio = -1;
  let alav = 0;
  const atualizaPesos = () => {
    // a grade sobe gradeK·(H − 0,25); os contrapesos descem o mesmo (a corrente passa pela roldana no alto da guia)
    const gy = gradeK * (H - 0.25);
    grade.position.y = gy;
    const topoGuia = H + 2.4;
    // (fechada, o topo do contrapeso fica 0,5 m abaixo da roldana, acima do teto; aberta, ele desceu ao lado da porta)
    for (const p of pesos) p.position.y = topoGuia - 0.5 - gy - 0.17;
    for (let i = 0; i < 2; i++) {
      const topo = pesos[i].position.y + 0.17;
      const len = Math.max(0.02, topoGuia - topo);
      cordas[i].scale.y = len;
      cordas[i].position.y = topo + len / 2;
    }
  };
  atualizaPesos();

  return {
    grupo,
    cabine,
    luzes,
    porta(k) {
      gradeK = Math.max(0, Math.min(1, k));
      atualizaPesos();
    },
    tick(dt, t, v) {
      // (o relógio dos efeitos: se nenhuma sala o andou neste quadro, como no meio da troca das metades, anda aqui; a água não congela)
      if (fxClock.value === ultimoRelogio) fxClock.value += dt;
      ultimoRelogio = fxClock.value;
      const k = v.k;
      // as correntes vão até o teto do poço, qualquer que seja a altura da cabine
      const alto = 3.85 - (v.y + H + 0.6);
      for (const c of correntes) {
        c.scale.y = Math.max(0.01, alto);
        c.position.y = H + 0.6 + alto / 2;
      }
      // os TRANCOS: a partida, a parada no meio, a volta e a chegada (o pó cai, a lanterna e a alavanca pulam)
      const parado = Math.abs(v.vel) < 0.05;
      const andava = Math.abs(velAntes) > 0.05;
      let kick = 0;
      if (v.parada && !paradaAntes) kick = 1;
      else if (!v.parada && paradaAntes) kick = 0.6;
      else if (!parado && !andava && v.y < -0.001) kick = 0.35;
      else if (parado && andava && v.y < -Q + 0.2) kick = 0.7;
      paradaAntes = v.parada;
      velAntes = v.vel;
      if (kick > 0) {
        tranco(kick);
        const m = reduz ? 0.25 : 1;
        angV += (rp() < 0.5 ? -1 : 1) * 2.2 * kick * m;
        angZV += (rp() < 0.5 ? -1 : 1) * 1.6 * kick * m;
        alav = 1;
      }
      // a lanterna: um pêndulo curto (o tremor da descida a mantém viva; o tranco a joga)
      const dtt = Math.min(dt, 0.05);
      const sacode = reduz ? 0 : Math.min(1, Math.abs(v.vel) / 2) * 0.9 + (v.parada ? 0.6 : 0);
      angV += (-40 * ang - 1.6 * angV + sacode * (Math.sin(t * 13.1) + Math.sin(t * 7.7)) * 0.9) * dtt;
      angZV += (-40 * angZ - 1.6 * angZV + sacode * (Math.sin(t * 11.3 + 1) + Math.sin(t * 5.9)) * 0.7) * dtt;
      ang += angV * dtt;
      angZ += angZV * dtt;
      ang = Math.max(-0.45, Math.min(0.45, ang));
      angZ = Math.max(-0.45, Math.min(0.45, angZ));
      lanterna.rotation.set(ang, 0, angZ);
      alav = Math.max(0, alav - dt * 2.5);
      alavanca.rotation.x = -0.35 + (reduz ? 0 : 0.12 * alav * Math.sin(t * 40));
      // a chama: o quadro anda, a chama estica com a luz, e a luz perde força conforme desce (a luz fria toma o lugar)
      const flick = 1 + 0.07 * Math.sin(t * 5.3) + 0.05 * Math.sin(t * 11.9 + 1.3) + 0.03 * Math.sin(t * 21.1);
      chama.material.map = frames[((Math.floor(t * 9) % frames.length) + frames.length) % frames.length];
      chama.scale.y = 0.085 * 1.04 * (0.95 + 0.08 * (flick - 1) * 4);
      const quente = 1 - 0.6 * smooth(0.15, 0.95, k);
      luzQ.intensity = 28 * flick * quente;
      luzQ.range = 9 - 2.5 * smooth(0.2, 1, k);
      brilho.material.opacity = 0.3 * flick * (0.7 + 0.3 * quente);
      cabine.updateMatrixWorld(true);
      brilho.getWorldPosition(luzQ.pos);
      luzQ.jit.set(0, 0, 0);
      // a luz fria do líquen sobe de baixo: acorda na rocha de baixo e manda no templo
      const fria = smooth(0.42, 0.92, k);
      luzF.intensity = 14 * fria * (0.92 + 0.08 * Math.sin(t * 0.9));
      grupo.localToWorld(luzF.pos.copy(FRIA));
      // o líquen e as janelas acordam junto
      mLiq.uniforms.uK.value = 0.35 + 0.65 * smooth(0.3, 0.9, k);
      for (const m of lfMats) m.uniforms.uK.value = 0.2 + 0.8 * smooth(0.4, 0.92, k); // (os fios do líquido: pretos de pedra molhada em cima, acesos no fundo)
      for (const m of vistaMats) m.uniforms.uK.value = 0.4 + 0.6 * smooth(0.25, 0.85, k);
      // o pó que caiu no tranco
      if (po.visible) {
        let vivo = false;
        for (let i = 0; i < NP; i++) {
          if (poVida[i] <= 0) {
            poPos[i * 3 + 1] = -999;
            continue;
          }
          vivo = true;
          poVida[i] -= dt;
          poVel[i * 3 + 1] -= 4.5 * dt;
          poPos[i * 3] += poVel[i * 3] * dt;
          poPos[i * 3 + 1] += poVel[i * 3 + 1] * dt;
          poPos[i * 3 + 2] += poVel[i * 3 + 2] * dt;
          if (poPos[i * 3 + 1] < 0.01 && Math.abs(poPos[i * 3 + 2]) < L) {
            poPos[i * 3 + 1] = 0.01;
            poVel[i * 3] = poVel[i * 3 + 1] = poVel[i * 3 + 2] = 0;
          }
        }
        (po.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
        if (!vivo) po.visible = false;
      }
    },
    dispose() {
      grupo.removeFromParent();
      const mats = new Set<THREE.Material>();
      grupo.traverse((ob) => {
        const me = ob as THREE.Mesh;
        if (me.geometry) me.geometry.dispose();
        const m = me.material as THREE.Material | THREE.Material[] | undefined;
        if (m) for (const x of Array.isArray(m) ? m : [m]) mats.add(x);
      });
      mats.forEach((m) => m.dispose());
      for (const t of texs) t.dispose();
    },
  };
}

// a mesma, de uma vez
export function criaArteViagem(o: { queda: number }): ViagemArte {
  const g = fazArteViagem(o);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}
