// O JUIZ COMO PERSONAGEM: quadro de teste (?vitrine=juiz; docs/cap7/arte.md). FORA do jogo: sem puzzle, nada salvo, nenhum furo contado.
// A concha, a pedra lisa, a trilha e a luz do poço são as do quadro do capítulo 7 (cap7estilo.ts). O que muda: o Juiz ganha UM LUGAR.
// A FORMA: uma CÁTEDRA, o assento de tribunal, alta demais para gente (o assento a 5,6 m, os degraus de 1 m), VAZIA, saindo do chão liso da
// concha sem junta nenhuma (a Casa a formou; ninguém a construiu: o "nada construído" do capítulo continua valendo). O espaldar é uma
// ESTELA (a pedra da lei, onde a primeira sentença foi talhada) que sobe até se perder no escuro, com a luz do poço subindo por ela; os
// braços são taludes (largos no pé, estreitos em cima) que sobem em rampa até ela. As duas marcas ficam na frente de cada braço:
// CONFIRMADO à esquerda, BOATO à direita, as duas mãos de quem julga. O lugar vazio é o corpo que ele não tem (DIRECAO_DE_ARTE.md §10.1).
// ELE RESPIRA: de tempos em tempos (9 s) o assento vazio se enche de uma luz marfim, devagar, e no fim do sopro um pouco de pó sobe da borda
// do assento. Marfim, frio e lento: nunca o laranja da brasa que pulsa num soquete (aquilo diz "acendível"; isto diz "há alguém aqui").
// ELE FALA: a BOCA sem rosto é um losango talhado no espaldar, logo acima do assento (o mesmo losango que, em ponto pequeno, abre as frases
// da Casa: ele é a origem dessa escrita). Quando ele fala, o losango acende em dourado, a luz sobe por uma haste, abre-se para os dois lados
// num risco talhado e a linha é TALHADA AO VIVO sobre ele, símbolo a símbolo (a frase acendível de sempre, burnline.ts, mais devagar), com um
// ponto de luz que talha na ponta e o pó da pedra caindo. Depois a luz assenta, apaga, e a pedra se fecha de novo: ele fala sempre dali.
// OS OUTROS: quatro ecos de pontos (ecos.ts) no pé dos degraus, virados para a cátedra (um de pé é a régua de tamanho), cabeça baixa e
// apagados no silêncio, acendem e erguem o rosto quando ele fala; o Escrivão, longe, numa varanda talhada na concha, contra a luz fria da fenda
// de onde veio, de cabeça baixa (não olha).
// Para as capturas: `__juiz = { speak: segundos de fala | null, breath: 0..1 | null }` congela o momento; `__estilo()` dá as câmeras.
// (DESIGN.md §210) A cátedra, os ecos, a boca e a varanda são uma PEÇA (`makeJuizSet`): a vitrine a monta na concha do quadro e a anima no laço de
// sempre; a SALA do Juiz (`?ir=juiz`, juizsala.ts) monta a mesma peça na concha fechada dela, sem ela na varanda, e a anima pela revelação.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from '../kit';
import { makeBurnLine } from '../burnline';
import { makeEco, type EcoOpts, type EcoPose } from '../ecos';
import { makeScribeRig } from '../scribeRig';
import { adoptLayers } from '../models';
import { pxTex, rng, usePalette, worldUV } from '../fundo';
import { FOG_PARS, fogFade, fxClock, fxDim, share, withFog } from '../fx';
import { PER_GLYPH, softCapsule } from '../firefx';
import { CELL, PAD } from '../glyphcell';
import { glyphsOf } from '../../story/lexicon';
import { LIGHT as LUZ_QUADRO, ZW, pathTexture, shellGeo, smoothTexture } from './cap7estilo';
import type { Ctx, Room } from '../types';
import { T } from '../../i18n';

const ss0 = THREE.MathUtils.smoothstep;
const CLARA = import.meta.env.DEV && new URLSearchParams(location.search).has('clara');
// ══ A CÁTEDRA (x simétrico; o fundo encosta na parede lisa, z = ZW) ══
export const D1 = { f: -9.4, h: 1.0, w: 10.8 }; // o 1º degrau
const D2 = { f: -10.0, h: 2.0, w: 10.0 }; // o 2º degrau (o estrado)
export const SEAT = { f: -11.2, lip: -10.75, top: 5.6, w: 3.7 }; // o bloco do assento (recuado) e a laje de cima, que sobra na frente (a sombra embaixo)
const ARM = { f: -10.6, top: 7.5, x0: 3.7, x1: 8.8 }; // a frente do braço (onde fica a marca); por cima ele sobe em rampa até a estela
// a ESTELA (o espaldar): sobe até se perder no escuro, estreitando um pouco (de ±4,7 m no assento a ±3,85 m lá em cima); atrás dela, uma laje
// mais larga e mais baixa (o espaldar em duas camadas: a silhueta em degraus contra a concha)
export const BACK = { f: -12.8, w: 4.7, y0: 5.0, top: 41, taper: 0.82 };
const SLAB = { f: -13.6, w: 6.7, top: 31, taper: 0.8 };
const backHalf = (y: number) => BACK.w * (1 - (1 - BACK.taper) * THREE.MathUtils.clamp((y - BACK.y0) / (BACK.top - BACK.y0), 0, 1));
export const MOUTH = { y: 7.45, s: 1.7 }; // a boca: o losango (centro, lado)
export const RULE_Y = 10.0; // o risco onde a linha assenta (a haste sobe 1,75 m da boca até ele)
const MARK = 6.4; // o painel das marcas (o desenho ocupa ~4,4 m dele: cabe na frente do braço)
const MARK_Y = 4.95;
const ARM_TAPER = 0.3; // o braço estreita para cima pelo lado de fora (o pé largo, a cabeça estreita: talude de monumento, não almofada)
const MARK_X = ARM.x0 + ((ARM.x1 - ARM.x0) * (1 - ARM_TAPER * 0.33)) / 2; // (o meio da face na altura da marca)
// a linha provisória (a 1ª da acusação, HISTORIA.md C; o texto final é do narrador)
const WORDS = ['voce', 'acender', 'casa', 'boato'];
const GLYPH_S = 0.34; // segundos por símbolo quando ELE talha (o jogador acende a 0,2: ele é mais lento, pesado)
const WORD_GAP = 0.35; // (o mesmo da burnline)
const T_STEM = 0.7; // a luz sobe pela haste
const T_RULE = 1.5; // o risco se abre para os dois lados
const SILENT = 10; // segundos de silêncio (respirando) entre uma fala e outra, no laço ao vivo
// ══ A VARANDA, onde ela está: uma fenda talhada na própria concha (na curva esquerda) ══
const LEDGE_A = 0.5; // o ângulo na curva (rad)
const LEDGE_Y = 8.6;

// O SOPRO no relógio (9 s): 0,4 inspira; segura; 0,4 expira; descansa. E o pó do fim do sopro
const ssB = THREE.MathUtils.smoothstep;
export const breathAt = (t: number) => {
  const p = (((t % 9) + 9) % 9) / 9;
  return p < 0.4 ? ssB(p, 0, 0.4) : p < 0.5 ? 1 : p < 0.9 ? 1 - ssB(p, 0.5, 0.9) : 0;
};
export const exhaleAt = (t: number) => {
  const p = (((t % 9) + 9) % 9) / 9;
  return p >= 0.47 && p < 0.92 ? Math.sin((Math.PI * (p - 0.47)) / 0.45) : 0;
};

// os pontos que sobem ou caem (o pó do sopro, o pó da pedra que ele talha): um desenho só, um pixel cada, como a poeira (fx.ts)
function makeStream(n: number, color: number, seed: number) {
  const r = rng(seed);
  const aS = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) aS[i] = i % 4 === 0 ? r() : r() - 0.5;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aS', new THREE.BufferAttribute(aS, 4));
  const u = { uOn: { value: 0 }, uO: { value: new THREE.Vector3() }, uSpread: { value: new THREE.Vector3(1, 1, 1) }, uVel: { value: new THREE.Vector3(0, 1, 0) }, uGrav: { value: 0 }, uRate: { value: 0.5 } };
  const mat = share(
    new THREE.ShaderMaterial({
      uniforms: withFog({ uT: fxClock, uDim: fxDim, uColor: { value: new THREE.Color(color) }, ...u }),
      vertexShader: `
        ${FOG_PARS}
        uniform float uT; uniform float uOn; uniform vec3 uO; uniform vec3 uSpread; uniform vec3 uVel; uniform float uGrav; uniform float uRate;
        attribute vec4 aS;
        varying float vA;
        void main(){
          float l = fract(uT * uRate + aS.x);
          vec3 p = uO + uSpread * aS.yzw + uVel * l * (0.7 + aS.w) - vec3(0.0, uGrav, 0.0) * l * l;
          p.x += sin(uT * 1.7 + aS.y * 40.0) * 0.04 * l;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = 1.0;
          float tw = 0.5 + 0.5 * sin(uT * (1.0 + aS.z * 3.0) + aS.y * 30.0);
          vA = uOn * smoothstep(0.0, 0.12, l) * (1.0 - l) * (0.35 + 0.65 * tw) * ${fogFade('-mv.z')};
        }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uDim;
        varying float vA;
        void main(){ if (vA < 0.08) discard; gl_FragColor = vec4(uColor * min(1.0, vA * 1.6) * uDim, 1.0); }`,
      depthWrite: false,
      fog: true,
    }),
  );
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 6;
  pts.userData.noPlan = true;
  pts.userData.noCollide = true;
  return { pts, u: mat.uniforms as unknown as typeof u };
}

// um losango em sulco (o contorno escuro, o anel marfim; o meio liso: sem ponto no meio, que leria como olho)
function diamondCanvas(fill: string, groove: string | null, n = 64) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d')!;
  const d = (r: number, col: string) => {
    g.fillStyle = col;
    for (let y = -r; y <= r; y++) g.fillRect(n / 2 - (r - Math.abs(y)), n / 2 + y, 2 * (r - Math.abs(y)) + 1, 1);
  };
  if (groove) {
    d(30, groove);
    d(26, fill);
    d(19, groove);
    g.globalCompositeOperation = 'destination-out';
    d(16, '#000');
  } else {
    d(28, fill);
    g.globalCompositeOperation = 'destination-out';
    d(17, '#000');
  }
  return c;
}
// um risco talhado (horizontal): o sulco escuro com o marfim dentro
function grooveCanvas(w: number, fill: string, groove: string | null) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = 8;
  const g = c.getContext('2d')!;
  if (groove) {
    g.fillStyle = groove;
    g.fillRect(0, 0, w, 8);
    g.fillStyle = fill;
    g.fillRect(1, 2, w - 2, 4);
  } else {
    g.fillStyle = fill;
    g.fillRect(0, 1, w, 6);
  }
  return c;
}
const IVORY = '#ddd3b8';
const SULCO = '#15110f';

// um PERFIL (u = −z, v = y) puxado ao longo de x, de x0 a x1, com as quinas macias (a pedra que saiu do chão já nesta forma)
function profileX(shape: THREE.Shape, x0: number, x1: number, bevel = 0.14) {
  const geo = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.01, x1 - x0 - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 10 });
  // (u, v, w) → (x = w, y = v, z = −u): uma rotação (não espelha: as faces continuam viradas para fora)
  geo.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, x0 + bevel, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1));
  return geo;
}
const shapeZY = (pts: [number, number][]) => new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(-z, y)));
// a pedra escurece para cima (a luz do poço não chega lá): a estela some no escuro em vez de acabar. E (DESIGN.md §210, só na sala do Juiz) O
// CONTORNO QUE ACENDE: uma linha de luz sobe pela cátedra (`uRise`, a altura dela) e acende só as QUINAS (onde a normal da pedra vira depressa na
// tela: as arestas macias dos blocos), nunca a face lisa (pedido do Pedro no trailer: nada de linha reta atravessando a imagem); o que ela já
// passou fica aceso de leve (`uEdge`). A frente da luz é uma cabeça curta com um rastro embaixo (uma luz que SOBE; a cabeça sozinha, nas quinas
// em pé da estela, parecia a chama de uma vela, e chama na parede é gramática de puzzle)
type Reveal = { uRise: { value: number }; uEdge: { value: number }; uEdgeCol: { value: THREE.Color } };
function stoneFx(mat: THREE.MeshLambertMaterial, fade: [number, number, number] | null, rv: Reveal | null) {
  if (!fade && !rv) return;
  mat.onBeforeCompile = (sh) => {
    if (rv) Object.assign(sh.uniforms, rv);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vWY;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWY = (modelMatrix * vec4(transformed, 1.0)).y;');
    let tail = '';
    if (fade) tail += `\ngl_FragColor.rgb *= mix(1.0, ${fade[2].toFixed(3)}, smoothstep(${fade[0].toFixed(2)}, ${fade[1].toFixed(2)}, vWY));`;
    if (rv)
      tail += `
        {
          float rvE = clamp(length(fwidth(normal)) * 3.2 - 0.12, 0.0, 1.0);
          float rvPast = 1.0 - smoothstep(uRise - 0.2, uRise + 0.2, vWY);
          float rvD = uRise - vWY;
          float rvBand = (exp(-rvD * rvD / 0.1) * 0.55 + step(0.0, rvD) * exp(-rvD / 1.6) * 0.45) * (1.0 - 0.85 * smoothstep(10.0, 18.0, vWY));
          gl_FragColor.rgb += uEdgeCol * rvE * (rvPast * uEdge + rvBand * 1.5);
        }`;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vWY;${rv ? '\nuniform float uRise; uniform float uEdge; uniform vec3 uEdgeCol;' : ''}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>${tail}`);
  };
  mat.customProgramCacheKey = () => `fadeUp:${fade?.join(':') ?? '-'}:${rv ? 'rv' : ''}`;
}
// um degradê de luz (alfa) para lavar uma face de baixo para cima: forte logo acima do pé, apagando para cima e nas bordas
function washCanvas() {
  const c = document.createElement('canvas');
  c.width = 16;
  c.height = 64;
  const g = c.getContext('2d')!;
  const img = g.createImageData(16, 64);
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 16; x++) {
      const v = 1 - y / 63; // 0 embaixo
      const e = Math.abs(x + 0.5 - 8) / 8;
      const a = THREE.MathUtils.smoothstep(v, 0, 0.06) * Math.pow(1 - v, 2.4) * (1 - e * e * 0.85);
      const i = (y * 16 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 255);
    }
  g.putImageData(img, 0, 0);
  return c;
}

// ══ A PEÇA: a cátedra, a luz do poço, as marcas, a boca, a linha, os ecos e (opcional) a varanda com ela ══
export interface JuizSetOpts {
  ela?: boolean; // (padrão sim) ela na varanda da concha; a sala do Juiz não a mostra (pedido do Pedro: o Escrivão fora do trailer)
  revelar?: boolean; // o contorno que acende de baixo para cima (`JuizQuadro.rise`/`edge`): monta o sombreamento na pedra da cátedra
  hold?: number; // segundos que a linha fica acesa depois de talhada (padrão 5)
  onGlyph?: (i: number, n: number, at: THREE.Vector3) => void; // cada símbolo que ele talha (local da sala): a nota da escrita que acende
  poco?: { x: number; z: number; r: number; top: number }; // (cap. 7, s2) onde cai a luz do poço (padrão: a do quadro de estilo)
  ecos?: false; // (cap. 7, s2) sem os quatro ecos do quadro: a sala põe os dela
  luzes?: THREE.Object3D; // onde fica a luz de verdade do poço (padrão o grupo do kit; a sala a põe fora do grupo que ela esconde)
}
// o que a peça mostra num quadro
export interface JuizQuadro {
  E: number; // segundos de fala (< 0 = calado)
  bt?: number; // o relógio do sopro (padrão o `t` do jogo)
  breath?: number | null; // o sopro forçado (0..1); sem ele, o do relógio
  puff?: number; // o pó do fim do sopro forçado (padrão: com o sopro acima de 0,6)
  snap?: boolean; // os ecos erguem a cabeça na hora (o instante congelado das capturas)
  semEla?: boolean;
  luz?: number; // 0..1: a luz do lugar (o poço, o disco, o feixe, o que ele devolve, as lavagens, a trilha) (padrão 1)
  ecos?: number; // 0..1: os ecos (padrão 1)
  rise?: number; // a altura (m) da linha de luz que sobe pelo contorno (só com `revelar`)
  edge?: number; // quanto o contorno que ela já passou continua aceso (0..1)
}
export function makeJuizSet(kit: Kit, o: JuizSetOpts = {}) {
  const upd: ((dt: number, t: number) => void)[] = [];
  const luzes = o.luzes ?? kit.group;
  const LIGHT = o.poco ?? LUZ_QUADRO;
  // a pedra da cátedra: a MESMA pedra lisa (é o chão que subiu), um tom acima, para a silhueta se ler contra a parede
  const SEATSTONE = new THREE.MeshLambertMaterial({ map: smoothTexture(709, 162) });
  // (a cor das quinas acesas: um ouro pálido, puxado para o marfim; o ouro cheio, na meia-luz, caía no vermelho do fogo da paleta)
  const RV: Reveal | null = o.revelar ? { uRise: { value: -50 }, uEdge: { value: 0 }, uEdgeCol: { value: new THREE.Color(0xffdc9c) } } : null;
  // (os braços são FACETADOS: a luz que acha as quinas pela curva da normal não os vê. Para eles, as arestas viram linhas: as dobras do perfil
  // e as bordas chanfradas, acesas pela mesma linha que sobe)
  const edgeGeos: THREE.BufferGeometry[] = [];
  stoneFx(SEATSTONE, CLARA ? null : [12.5, 30, 0.16], RV);
  const rects: [number, number, number, number][] = [];
  // os brilhos que somem com a luz do lugar (o disco, o feixe, a trilha, a lavagem fria da estela): o material e a força de sempre
  const lit: { m: { opacity: number }; k: number }[] = [];
  const litE: { e: ReturnType<Kit['light']>; k: number }[] = [];
  const dimU = { value: 1 }; // (o feixe e a poeira do poço: o `uDim` deles passa a ser este, a luz do lugar vezes o escuro da Casa)

  // a trilha dos que vieram antes: da entrada até a luz (o lugar do acusado, diante da cátedra)
  {
    const len = 18 + LIGHT.z * -1 - 10;
    const mat = new THREE.MeshBasicMaterial({ map: pathTexture(), color: 0x9a9aa0, transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, len), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(0.15, 0.005, LIGHT.z + len / 2 - 0.4);
    m.renderOrder = 1;
    kit.group.add(m);
    lit.push({ m: mat, k: 0.2 });
  }

  // ══ A CÁTEDRA: blocos de quina arredondada, sem junta (a pedra saiu do chão já nesta forma) ══
  const block = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, r = 0.35, mat = SEATSTONE) => {
    const geo = new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 3, r);
    geo.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    worldUV(geo, 3);
    const m = new THREE.Mesh(geo, mat);
    kit.add(m);
    kit.boxes.push({ min: new THREE.Vector3(x0, y0, z0), max: new THREE.Vector3(x1, y1, z1) });
    return m;
  };
  const BZ = ZW - 0.6; // (o fundo de tudo entra na parede: a curva da concha some dentro da cátedra)
  const solid = (geo: THREE.BufferGeometry) => {
    worldUV(geo, 3);
    kit.add(new THREE.Mesh(geo, SEATSTONE));
    geo.computeBoundingBox();
    kit.boxes.push({ min: geo.boundingBox!.min.clone(), max: geo.boundingBox!.max.clone() });
  };
  // (estreita um bloco para cima, em volta de x = 0)
  // (na sala, com `revelar`, a estela guarda as normais macias da quina redonda: recalculadas, elas viram facetas e a luz das quinas não as acha;
  // o estreitamento é de 1,3°, a luz nem nota)
  const taper = (geo: THREE.BufferGeometry, y0: number, y1: number, k: number) => {
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 - (1 - k) * THREE.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0, 1)));
    if (!RV) geo.computeVertexNormals();
    return geo;
  };
  block(-D1.w, -0.5, BZ, D1.w, D1.h, D1.f, 0.3);
  block(-D2.w, -0.5, BZ, D2.w, D2.h, D2.f, 0.3);
  // o assento: o bloco recuado e a laje grossa por cima, que sobra 0,45 m na frente (a linha de sombra que diz "assento", não "caixa")
  block(-SEAT.w + 0.15, D2.h - 0.1, BZ, SEAT.w - 0.15, SEAT.top - 0.6, SEAT.f, 0.25);
  block(-SEAT.w - 0.1, SEAT.top - 0.75, BZ, SEAT.w + 0.1, SEAT.top, SEAT.lip, 0.1);
  // os braços: de lado, a frente reta (a marca), uma quina chanfrada e a rampa que sobe até encostar na estela (braço e espaldar uma pedra só);
  // por fora, um contraforte mais baixo, também em rampa: a silhueta desce em degraus até o estrado, nada de almofada
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-ARM.x1, -ARM.x0] : [ARM.x0, ARM.x1];
    // (o talude: cada ponto vai para o lado de dentro na proporção da altura, preso na borda de dentro)
    const batter = (geo: THREE.BufferGeometry, xin: number, y0: number, y1: number, k: number) => {
      const p = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) p.setX(i, xin + (p.getX(i) - xin) * (1 - k * THREE.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0, 1)));
      geo.computeVertexNormals();
      return geo;
    };
    const xin = s * ARM.x0;
    const armGeo = batter(profileX(shapeZY([[ARM.f, D2.h - 0.1], [ARM.f, ARM.top], [ARM.f - 0.4, ARM.top + 0.6], [ARM.f - 1.1, ARM.top + 0.85], [BACK.f - 0.3, 12.6], [BZ, 12.6], [BZ, D2.h - 0.1]]), a, b, 0.16), xin, D2.h, 12.6, ARM_TAPER);
    solid(armGeo);
    const [c, d] = s < 0 ? [-D2.w + 0.05, -ARM.x1 + 0.4] : [ARM.x1 - 0.4, D2.w - 0.05];
    const butGeo = batter(profileX(shapeZY([[ARM.f + 0.2, D2.h - 0.1], [ARM.f + 0.2, 3.3], [ARM.f - 0.5, 3.6], [-12.9, 6.9], [BZ, 6.9], [BZ, D2.h - 0.1]]), c, d, 0.16), xin, D2.h, 12.6, ARM_TAPER);
    solid(butGeo);
    if (RV) edgeGeos.push(new THREE.EdgesGeometry(armGeo, 28), new THREE.EdgesGeometry(butGeo, 28));
  }
  // o espaldar: a laje larga de trás e a ESTELA na frente, as duas subindo até sumir (o fim delas nunca se vê)
  solid(taper(new RoundedBoxGeometry(SLAB.w * 2, SLAB.top - 1.9, SLAB.f - BZ, 3, 0.4).translate(0, (SLAB.top + 1.9) / 2, (SLAB.f + BZ) / 2), 1.9, SLAB.top, SLAB.taper));
  solid(taper(new RoundedBoxGeometry(BACK.w * 2, BACK.top - BACK.y0, BACK.f - BZ, 3, 0.3).translate(0, (BACK.top + BACK.y0) / 2, (BACK.f + BZ) / 2), BACK.y0, BACK.top, BACK.taper));
  rects.push([-D1.w, ZW, D1.w, D1.f]);
  if (RV && edgeGeos.length) {
    const merged = mergeGeometries(edgeGeos);
    if (merged) {
      const lines = new THREE.LineSegments(
        merged,
        new THREE.ShaderMaterial({
          uniforms: RV,
          vertexShader: `
            varying float vWY;
            void main(){
              vWY = (modelMatrix * vec4(position, 1.0)).y;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              mv.xyz *= 0.996; // (um pouco para a frente da pedra: a linha não briga com a face)
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `
            uniform float uRise; uniform float uEdge; uniform vec3 uEdgeCol;
            varying float vWY;
            void main(){
              float past = 1.0 - smoothstep(uRise - 0.2, uRise + 0.2, vWY);
              float d = uRise - vWY;
              float band = (exp(-d * d / 0.1) * 0.55 + step(0.0, d) * exp(-d / 1.6) * 0.45) * (1.0 - 0.85 * smoothstep(10.0, 18.0, vWY));
              float a = past * uEdge + band * 1.5;
              if (a < 0.03) discard;
              gl_FragColor = vec4(uEdgeCol * a * 0.8, 1.0);
            }`,
          transparent: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );
      lines.userData.noCollide = true;
      lines.renderOrder = 3;
      kit.group.add(lines);
    }
    edgeGeos.forEach((g) => g.dispose());
  }
  // a sombra de contato no pé dos degraus e no encontro do assento com o espaldar (o peso assentado no chão)
  {
    const sh = new THREE.MeshBasicMaterial({ map: softCapsule(), color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const foot = new THREE.Mesh(new THREE.PlaneGeometry(D1.w * 2 + 2.4, 2.2), sh);
    foot.rotation.x = -Math.PI / 2;
    foot.position.set(0, 0.012, D1.f + 0.25);
    foot.renderOrder = 1;
    kit.group.add(foot);
    const nook = new THREE.Mesh(new THREE.PlaneGeometry(SEAT.w * 2 + 0.6, 1.4), sh.clone());
    (nook.material as THREE.MeshBasicMaterial).opacity = 0.7;
    nook.position.set(0, SEAT.top + 0.35, BACK.f + 0.03);
    nook.renderOrder = 1;
    kit.group.add(nook);
  }

  // ══ A LUZ DO POÇO: uma só, de muito alto, no lugar do acusado ══
  const spot = new THREE.SpotLight(0xf4f2ec, 9, 0, Math.atan(LIGHT.r / LIGHT.top) * 1.08, 0.35, 0);
  spot.position.set(LIGHT.x, LIGHT.top, LIGHT.z);
  spot.target.position.set(LIGHT.x, 0, LIGHT.z);
  luzes.add(spot, spot.target);
  {
    const n0 = kit.group.children.length;
    kit.beamDust(LIGHT.x, LIGHT.z, LIGHT.r * 0.9, 0.05, LIGHT.top - 2, 60, 0xf0f0f4, 0.045);
    // (o feixe e a poeira dele apagam junto com a luz do lugar, além do escuro da Casa: o `uDim` deles vira o daqui)
    if (o.revelar)
      for (const ch of kit.group.children.slice(n0)) {
        const m = (ch as THREE.Mesh).material as THREE.ShaderMaterial | undefined;
        if (m?.uniforms?.uDim) m.uniforms.uDim = dimU;
      }
  }
  lit.push({ m: kit.lightPool(LIGHT.x, LIGHT.z, LIGHT.r * 1.25, 0.01, 0xd8d8e0), k: 0.32 });
  // o que o disco devolve: a frente da cátedra se lê, fosca (as marcas apagadas, os degraus)
  const bounce = kit.light(LIGHT.x, 1.4, LIGHT.z - 1.2, 0xd8d6d0, 24);
  bounce.range = 14;
  litE.push({ e: bounce, k: 24 });
  for (const s of [-1, 1]) {
    const w = kit.light(s * MARK_X, MARK_Y + 0.4, ARM.f + 2.6, 0xe0dccf, 9);
    w.range = 5.5;
    litE.push({ e: w, k: 9 });
  }
  // A LUZ DO POÇO SOBE PELA ESTELA: o que o disco branco devolve lava a pedra de baixo para cima e apaga lá no alto (um plano somado na face,
  // estreitando como ela). Três camadas no mesmo lugar: a de sempre (fria), a do sopro (marfim) e a da voz (dourada)
  const washTex = pxTex(washCanvas(), false);
  const washGeo = (() => {
    const y0 = SEAT.top - 0.2;
    const h = 27;
    const g = new THREE.PlaneGeometry(1, h, 1, 8);
    g.translate(0, h / 2 + y0, 0);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setX(i, Math.sign(p.getX(i)) * (backHalf(p.getY(i)) - 0.15));
    return g;
  })();
  const wash = (color: number, opacity: number) => {
    const m = new THREE.Mesh(washGeo, new THREE.MeshBasicMaterial({ map: washTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    m.position.z = BACK.f + 0.015;
    m.renderOrder = 1;
    kit.group.add(m);
    return m.material;
  };
  lit.push({ m: wash(0xc8c8d0, 0.16), k: 0.16 });
  const washBreath = wash(0xf2efe6, 0);
  const washVoice = wash(0xffc870, 0);

  // ══ AS DUAS MARCAS, uma na frente de cada braço ══
  const markSoot = (() => {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 64;
    const g = c.getContext('2d')!;
    const img = g.createImageData(32, 64);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 32; x++) {
        const v = y / 63;
        const d = Math.abs(x + 0.5 - 16) / 16;
        const a = Math.max(0, 1 - d * d * (1.2 - v * 0.5)) * Math.pow(v, 1.2) * 0.7 * Math.min(1, (1 - v) * 9 + 0.05);
        img.data[(y * 32 + x) * 4 + 3] = Math.round(a * 255);
      }
    g.putImageData(img, 0, 0);
    return new THREE.MeshBasicMaterial({ map: pxTex(c, false), color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  })();
  const hideStrays = (from: number) => {
    // (a fuligem velha que a frase acendível põe por cima de si mesma é da largura do painel, 11 m: na frente de um braço de 5 m ela sobraria
    // no ar. A das marcas é a de baixo, do tamanho do braço)
    for (const ob of kit.group.children.slice(from)) {
      const m = (ob as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (m && m.map === softCapsule() && m.opacity > 0.1 && m.opacity < 0.3) ob.visible = false;
    }
  };
  const marks = [
    { id: 'conf', x: -MARK_X },
    { id: 'boato', x: MARK_X },
  ].map((m, i) => {
    const n0 = kit.group.children.length;
    const ins = kit.inscribe({ words: [m.id], x: m.x, y: MARK_Y, z: ARM.f + 0.2, // (a face do braço fica 0,16 m à frente do perfil: a quina macia)
      nx: 0, nz: 1, size: MARK, age: 0.12, seed: 731 + i });
    const line = makeBurnLine(kit, ins, { size: MARK, seed: 741 + i });
    hideStrays(n0);
    upd.push((dt, t) => line.update(dt, t));
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(4.4, ARM.top - 0.1 - (MARK_Y - 1.4)), markSoot);
    sm.position.set(m.x, (ARM.top - 0.1 + MARK_Y - 1.4) / 2, ARM.f + 0.23);
    sm.renderOrder = 2;
    kit.group.add(sm);
    return line;
  });

  // ══ A BOCA: o losango no espaldar; a haste; o risco. Marfim fosco (apagados) e as camadas de luz por cima (o sopro marfim, a voz dourada) ══
  const zB = BACK.f + 0.03;
  const decal = (c: HTMLCanvasElement, w: number, h: number, x: number, y: number, z: number, add: boolean, color = 0xffffff) => {
    const t = pxTex(c, false);
    const mat = add
      ? new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })
      : new THREE.MeshLambertMaterial({ map: t, color: 0xc7c4bf, transparent: true, alphaTest: 0.05, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.renderOrder = add ? 4 : 1;
    kit.group.add(m);
    return m;
  };
  const stemY0 = MOUTH.y + MOUTH.s / 2 - 0.05;
  const stemH = RULE_Y - stemY0;
  // (as medidas da linha: GRANDE, de uma borda à outra da estela, na altura em que fica: uma sentença talhada na pedra, não uma legenda)
  const units = WORDS.map((w) => glyphsOf(w).length);
  const totalUnits = units.reduce((a, b) => a + b, 0) + WORD_GAP * (WORDS.length - 1);
  const wordW = (p: number) => (p * CELL + PAD * 2) / CELL;
  const LSIZE = Math.min(1.3, (backHalf(RULE_Y + 1.2) * 2 - 1.1) / (units.reduce((a, p) => a + wordW(p), 0) + 0.55 * (WORDS.length - 1)));
  const lineW = (units.reduce((a, p) => a + wordW(p), 0) + 0.55 * (WORDS.length - 1)) * LSIZE;
  const ruleW = lineW + 0.5;
  decal(diamondCanvas(IVORY, SULCO), MOUTH.s, MOUTH.s, 0, MOUTH.y, zB, false);
  const stem = decal(grooveCanvas(64, IVORY, SULCO), stemH, 0.2, 0, stemY0 + stemH / 2, zB, false);
  stem.rotation.z = Math.PI / 2;
  decal(grooveCanvas(64, IVORY, SULCO), ruleW, 0.16, 0, RULE_Y, zB, false);
  // o sopro (marfim, macio) e a voz (dourada) no losango
  const mouthBreath = decal(diamondCanvas('#ffffff', null), MOUTH.s * 1.02, MOUTH.s * 1.02, 0, MOUTH.y, zB + 0.004, true, 0xf2efe6);
  const mouthVoice = decal(diamondCanvas('#ffffff', null), MOUTH.s * 1.02, MOUTH.s * 1.02, 0, MOUTH.y, zB + 0.006, true, 0xffcf6a);
  const mouthHalo = decal(
    (() => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d')!;
      const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      gr.addColorStop(0, 'rgba(255,255,255,0.9)');
      gr.addColorStop(0.35, 'rgba(255,255,255,0.35)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
      return c;
    })(),
    MOUTH.s * 2.4,
    MOUTH.s * 2.4,
    0,
    MOUTH.y,
    zB + 0.002,
    true,
    0xffc060,
  );
  // a luz que sobe pela haste e se abre pelo risco (escala a partir do pé / do meio)
  const stemGold = decal(grooveCanvas(64, '#fff0c0', null), 0.19, stemH, 0, stemY0 + stemH / 2, zB + 0.006, true, 0xffcf6a);
  const ruleGold = decal(grooveCanvas(64, '#fff0c0', null), ruleW, 0.15, 0, RULE_Y, zB + 0.006, true, 0xffcf6a);
  stemGold.geometry.translate(0, stemH / 2, 0);
  stemGold.position.y = stemY0;

  // ══ A LINHA que ele talha (a frase acendível de sempre: o mesmo sulco marfim e a mesma luz dourada; escondida até ser talhada) ══
  const lineY = RULE_Y + ((CELL + PAD * 2) / CELL) * LSIZE * 0.5 + 0.06;
  const ins = kit.inscribe({ words: WORDS, x: 0, y: lineY, z: zB + 0.01, nx: 0, nz: 1, size: LSIZE, age: 0.05, seed: 777, hidden: true });
  const nV = kit.group.children.length;
  const voice = makeBurnLine(kit, ins, { size: LSIZE, seed: 778, onGlyph: o.onGlyph });
  // (quando a linha dele apaga não fica a fuligem do ERRO: aquela é a Casa recusando, não ele calando. A fuligem velha, acima, fica: ele já
  // falou ali muitas vezes)
  for (const ob of kit.group.children.slice(nV)) {
    const m = (ob as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
    if (m && m.map === softCapsule() && m.opacity === 0) ob.visible = false;
  }
  const wordT0: number[] = [];
  {
    let u = 0;
    for (const p of units) {
      wordT0.push(u);
      u += p + WORD_GAP;
    }
  }
  // a ponta que talha: um ponto de luz que anda com a escrita, e o pó da pedra caindo dela
  const tip = kit.flameGlow(0, lineY, zB + 0.12, 0.3 * (LSIZE / 0.86), 0xffe0a0);
  const chips = makeStream(110, 0xddd3b8, 4041);
  chips.u.uSpread.value.set(0.16, 0.16, 0.06);
  chips.u.uVel.value.set(0, -0.25, 0.25);
  chips.u.uGrav.value = 2.6;
  chips.u.uRate.value = 1.3;
  kit.group.add(chips.pts);
  // (DESIGN.md §211) O BRILHO DO FIM: quando ele termina de talhar, um clarão dourado corre pela linha talhada, da primeira letra à última, e
  // a linha fica acesa um pouco mais forte, assentando (a sentença dita está completa). Dois véus de luz (aditivos) por cima da linha: a cabeça
  // que corre e o rastro que ela deixa, e uma luz da sala que anda com a cabeça
  const glowMat = (color: number) => new THREE.MeshBasicMaterial({ map: softCapsule(), color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const gx0 = voice.start.x - 0.35; // de onde o rastro começa (um pouco antes da 1ª letra)
  const gx1 = voice.end.x + 0.35;
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(1, LSIZE * 1.05).translate(0.5, 0, 0), glowMat(0xffc860));
  trail.position.set(gx0, lineY, zB + 0.02);
  trail.renderOrder = 5;
  trail.visible = false;
  kit.group.add(trail);
  const head = new THREE.Mesh(new THREE.PlaneGeometry(LSIZE * 2.2, LSIZE * 1.2), glowMat(0xfff0c8));
  head.position.set(gx0, lineY, zB + 0.03);
  head.renderOrder = 6;
  head.visible = false;
  kit.group.add(head);
  const sweepL = kit.light(gx0, lineY, zB + 1.4, 0xffc870, 0);
  sweepL.range = 9;
  // o sopro: o pó que sobe da borda do assento vazio no fim de cada respiração
  const puff = makeStream(50, 0xe6e0cf, 4051);
  puff.u.uO.value.set(0, SEAT.top + 0.05, SEAT.lip - 0.25);
  puff.u.uSpread.value.set(SEAT.w * 1.8, 0.1, 0.3);
  puff.u.uVel.value.set(0, 1.3, 0.45);
  puff.u.uRate.value = 0.28;
  kit.group.add(puff.pts);
  // as luzes dele: o sopro (marfim, dentro do assento) e a voz (dourada, na boca)
  const breathL = kit.light(0, SEAT.top + 1.2, SEAT.lip - 0.8, 0xe8dcc0, 0);
  breathL.range = 7;
  const voiceL = kit.light(0, MOUTH.y - 0.4, BACK.f + 3.2, 0xffc870, 0);
  voiceL.range = 12;

  // ══ OS ECOS: quatro dos que vieram antes, entre o lugar do acusado e a cátedra, virados para ela ══
  // (o primeiro, de pé no pé dos degraus, é a RÉGUA: um corpo de gente ao lado de um degrau de 1 m e de um assento a 5,6 m. Mais pontos e mais
  // brilho que os ecos do cap. 3: aqui eles são o povo do tribunal. No silêncio, cabeça baixa e apagados; quando ele fala, acendem e erguem o
  // rosto para a estela, cada um no seu tempo)
  const toThrone = (x: number, z: number) => Math.atan2(0 - x, -11.5 - z);
  const ecoDefs: { x: number; z: number; rest: EcoPose; look: EcoPose; lag: number; seed: number; n: number }[] = o.ecos === false ? [] : [
    { x: -3.3, z: -8.75, rest: { head: 0.7, lean: 0.14 }, look: { head: -0.8, lean: -0.1 }, lag: 0.0, seed: 71, n: 300 },
    { x: 3.5, z: -8.3, rest: { crouch: 0.85, head: 0.7, lean: 0.45, armR: [0.5, 0.1, 0.6], armL: [0.5, 0.1, 0.6] }, look: { crouch: 0.85, head: -0.6, lean: 0.0, armR: [0.3, 0.1, 0.4], armL: [0.3, 0.1, 0.4] }, lag: 0.5, seed: 73, n: 270 },
    { x: -6.9, z: -7.4, rest: { book: 1, head: 0.6, lean: 0.12, armL: [0.9, 0.12, 1.25] }, look: { book: 1, head: -0.6, lean: -0.06, armL: [0.35, 0.12, 0.7] }, lag: 0.9, seed: 79, n: 290 },
    { x: 7.0, z: -6.9, rest: { head: 0.75, lean: 0.2, armR: [0.15, 0.05, 0.2], armL: [0.15, 0.05, 0.2] }, look: { head: -0.6, lean: -0.08 }, lag: 1.3, seed: 83, n: 270 },
  ];
  const ecos = ecoDefs.map((d) => {
    const eo: EcoOpts = { x: d.x, z: d.z, yaw: toThrone(d.x, d.z), period: 10, seed: d.seed, n: d.n, gain: 1.7, keys: [[0, d.rest], [0.5, d.look]] };
    const e = makeEco(eo);
    kit.group.add(e.points);
    return { e, lag: d.lag, look: 0 };
  });
  // (o chão devolve um pouco do corpo deles: uma sombra de contato macia sob cada um, para não flutuarem)
  {
    const sh = new THREE.MeshBasicMaterial({ map: softCapsule(), color: 0x000000, transparent: true, opacity: 0.35, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    for (const d of ecoDefs) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), sh);
      m.rotation.x = -Math.PI / 2;
      m.position.set(d.x, 0.013, d.z);
      m.renderOrder = 1;
      kit.group.add(m);
    }
  }

  // ══ A VARANDA e ELA (só com `ela`) ══
  let scribe: ReturnType<typeof makeScribeRig> | null = null;
  if (o.ela !== false) {
    // Uma FENDA talhada na própria concha (na curva esquerda, onde a parede é vertical): a pedra incha em volta de uma abertura alta de topo
    // ogival, e dela sai uma varanda, sustentada por uma mísula que nasce da parede numa curva (sem junta: a mesma pedra). Dentro da fenda, a
    // luz fria da passagem de onde ela veio: a silhueta dela se lê CONTRA ela. Uma luz fraca de cima e da frente acha o manto.
    const LX = -11 - Math.sin(LEDGE_A) * 12;
    const LZ = ZW + 12 - Math.cos(LEDGE_A) * 12;
    const ln = new THREE.Vector3(Math.sin(LEDGE_A), 0, Math.cos(LEDGE_A)); // para dentro
    const bal = new THREE.Object3D(); // (o referencial da varanda: x ao longo da parede, z para fora dela)
    bal.position.set(LX, 0, LZ);
    bal.rotation.y = Math.atan2(ln.x, ln.z);
    bal.updateMatrixWorld(true);
    const toW = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(bal.matrixWorld);
    const balStone = (geo: THREE.BufferGeometry) => {
      geo.applyMatrix4(bal.matrixWorld);
      worldUV(geo, 3);
      kit.add(new THREE.Mesh(geo, SEATSTONE));
    };
    const LY = LEDGE_Y;
    const rb = (w: number, h: number, d: number, x: number, y: number, z: number, r: number) => new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z);
    balStone(rb(3.6, 0.45, 2.1, 0, LY - 0.225, 0.72, 0.15)); // o piso (o fundo entra na parede)
    balStone(rb(3.6, 0.72, 0.28, 0, LY + 0.31, 1.62, 0.13)); // o peitoril da frente (baixo: de lá de baixo, o corpo dela tem de aparecer)
    for (const s of [-1, 1]) balStone(rb(0.26, 0.72, 1.75, s * 1.67, LY + 0.31, 0.78, 0.1)); // os dos lados
    {
      // a mísula: o piso desce em curva até sumir na parede
      const cs = new THREE.Shape();
      cs.moveTo(0.35, LY - 0.42);
      cs.lineTo(-1.6, LY - 0.42);
      cs.quadraticCurveTo(-0.15, LY - 0.95, 0.35, LY - 3.8);
      cs.lineTo(0.35, LY - 0.42);
      balStone(profileX(cs, -1.6, 1.6, 0.12));
    }
    const slotPath = (hw: number, y0: number, ys: number, ry: number, p: THREE.Path) => {
      p.moveTo(-hw, y0);
      p.lineTo(hw, y0);
      p.lineTo(hw, ys);
      p.absellipse(0, ys, hw, ry, 0, Math.PI, false);
      p.lineTo(-hw, y0);
      return p;
    };
    {
      // a pedra que incha em volta da fenda
      // (desce afinando por baixo da mísula até sumir na parede: o piso, a mísula e a fenda são uma peça só)
      const outer = new THREE.Shape();
      outer.moveTo(0, LY - 4.6);
      outer.quadraticCurveTo(1.55, LY - 2.4, 1.55, LY - 0.6);
      outer.lineTo(1.55, LY + 2.7);
      outer.absellipse(0, LY + 2.7, 1.55, 1.95, 0, Math.PI, false);
      outer.lineTo(-1.55, LY - 0.6);
      outer.quadraticCurveTo(-1.55, LY - 2.4, 0, LY - 4.6);
      outer.holes.push(slotPath(0.78, LY - 0.3, LY + 2.7, 1.25, new THREE.Path()));
      const geo = new THREE.ExtrudeGeometry(outer, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.14, bevelSegments: 2, curveSegments: 14 });
      geo.translate(0, 0, -0.05);
      balStone(geo);
    }
    {
      // dentro da fenda: a luz fria da passagem (mais clara na altura dela, apagando para cima e para as bordas)
      const sh = slotPath(0.8, LY - 0.3, LY + 2.7, 1.27, new THREE.Shape()) as THREE.Shape;
      const geo = new THREE.ShapeGeometry(sh, 14);
      const p = geo.attributes.position as THREE.BufferAttribute;
      const uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 0.8) / 1.6, (p.getY(i) - (LY - 0.3)) / 4.3);
      geo.translate(0, 0, 0.05);
      geo.applyMatrix4(bal.matrixWorld);
      const c = document.createElement('canvas');
      c.width = 16;
      c.height = 32;
      const g = c.getContext('2d')!;
      for (let y = 0; y < 32; y++)
        for (let x = 0; x < 16; x++) {
          const v = 1 - y / 31;
          const e = Math.abs(x + 0.5 - 8) / 8;
          const k = (0.35 + 0.65 * Math.exp(-((v - 0.32) ** 2) / 0.05)) * (1 - 0.55 * e * e) * (1 - 0.75 * ss0(v, 0.55, 1));
          const l = Math.round(30 + 200 * k);
          g.fillStyle = `rgb(${l},${l},${l + 6})`;
          g.fillRect(x, y, 1, 1);
        }
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: pxTex(c, false), fog: true, color: new THREE.Color(1.7, 1.7, 1.85) }));
      kit.group.add(m);
    }
    const sc = makeScribeRig();
    scribe = sc;
    void sc.ready.then((ok) => ok && adoptLayers(kit.group, sc.group));
    const sp = toW(0.1, LY, 1.12);
    sc.group.position.copy(sp);
    {
      // ela olha para fora da fenda, virada um pouco para o lugar do acusado (a luz); não para a cátedra
      const out = Math.atan2(ln.x, ln.z);
      const toL = Math.atan2(LIGHT.x - sp.x, LIGHT.z - sp.z);
      let dd = toL - out;
      dd = Math.atan2(Math.sin(dd), Math.cos(dd));
      sc.group.rotation.y = out + THREE.MathUtils.clamp(dd, -0.4, 0.4);
    }
    sc.setKey?.(true); // (cap. 7: a chave já foi vista no cap. 4; daqui de longe não se lê)
    kit.group.add(sc.group);
    // a luz dela (o pintor: um ponto de luz, o resto em penumbra): fria e fraca, de cima e da frente
    const hp = toW(0.2, LY + 1.3, 3.1);
    const herL = kit.light(hp.x, hp.y, hp.z, 0xc8c8d4, 10);
    herL.range = 6;
    // o desgaste do cap. 7 (DIRECAO_DE_ARTE.md §10.2): um pouco de pó de giz caindo da barra; de longe quase não se vê
    const chalkDust = makeStream(26, 0xd8d6cc, 4061);
    chalkDust.u.uO.value.set(sp.x, LEDGE_Y + 0.35, sp.z);
    chalkDust.u.uSpread.value.set(0.55, 0.3, 0.55);
    chalkDust.u.uVel.value.set(0, -0.2, 0);
    chalkDust.u.uGrav.value = 0.15;
    chalkDust.u.uRate.value = 0.22;
    chalkDust.u.uOn.value = 0.9;
    kit.group.add(chalkDust.pts);
  }

  // ══ O TEMPO DELE: respirar, falar, calar ══
  const lineEnd = T_RULE + totalUnits * GLYPH_S;
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__juizLinha = { rule: T_RULE, end: lineEnd }; // (o trailer casa o cinzel com o som)
  const T_FADE = lineEnd + (o.hold ?? 5); // a luz apaga
  // (§211) o brilho: começa logo depois do último símbolo acender inteiro, corre a linha em SWEEP s e assenta em SETTLE s (antes de a luz apagar)
  const SWEEP = 0.7;
  const SETTLE = 0.9;
  const T_GLOW = lineEnd + 0.3;
  const T_CLOSE = T_FADE + 2; // a pedra se fecha
  const SPEECH = T_FADE + 4;
  let lineE = -1; // até onde a frase acesa já foi levada
  const ss = THREE.MathUtils.smoothstep;
  const tipPos = new THREE.Vector3();
  const update = (dt: number, t: number, q: JuizQuadro) => {
    for (const f of upd) f(dt, t);
    const E = q.E;
    const speaking = E >= 0 && E < T_CLOSE;
    const L = q.luz ?? 1;
    for (const l of lit) l.m.opacity = l.k * L;
    for (const l of litE) l.e.intensity = l.k * L;
    spot.intensity = 9 * L;
    dimU.value = L * fxDim.value;
    if (RV) {
      RV.uRise.value = q.rise ?? -50;
      RV.uEdge.value = q.edge ?? 0;
    }
    // o sopro: só no silêncio (quando ele fala, o sopro vira voz)
    const quiet = E < 0 ? 1 : E > T_CLOSE ? ss(E, T_CLOSE, SPEECH) : 1 - ss(E, 0, 0.5);
    const bt = q.bt ?? t;
    const b = (q.breath != null ? q.breath : breathAt(bt)) * quiet;
    const ex = (q.breath != null ? (q.puff ?? (q.breath > 0.6 ? 0.8 : 0)) : exhaleAt(bt)) * quiet;
    breathL.intensity = (1.2 + 9 * b) * Math.min(1, L + b);
    washBreath.opacity = 0.2 * b; // (o sopro sobe pela estela)
    (mouthBreath.material as THREE.MeshBasicMaterial).opacity = (0.06 * L + 0.3 * b);
    puff.u.uOn.value = ex * 0.75;
    // a voz
    const vOn = E < 0 ? 0 : E < T_FADE ? ss(E, 0, 0.35) : 1 - ss(E, T_FADE, T_FADE + 1.2);
    const stemK = E < 0 ? 0 : ss(E, 0.05, T_STEM);
    const ruleK = E < 0 ? 0 : ss(E, T_STEM, T_RULE);
    (mouthVoice.material as THREE.MeshBasicMaterial).opacity = 0.95 * vOn;
    (mouthHalo.material as THREE.MeshBasicMaterial).opacity = 0.14 * vOn * (0.85 + 0.15 * Math.sin(t * 7.3));
    stemGold.scale.y = Math.max(0.001, stemK);
    (stemGold.material as THREE.MeshBasicMaterial).opacity = 0.95 * vOn;
    ruleGold.scale.x = Math.max(0.001, ruleK);
    (ruleGold.material as THREE.MeshBasicMaterial).opacity = 0.9 * vOn;
    voiceL.intensity = 5 * vOn;
    washVoice.opacity = 0.13 * vOn * stemK;
    // a linha: talhada palavra a palavra quando a luz chega; acesa atrás da ponta; apaga; a pedra se fecha
    const run = E < T_RULE ? 0 : Math.min(totalUnits, (E - T_RULE) / GLYPH_S);
    const close = E < 0 ? 1 : ss(E, T_CLOSE, T_CLOSE + 1.6);
    WORDS.forEach((_, i) => ins.setReveal(i, E < 0 ? 0 : Math.min(1, Math.max(0, (run - wordT0[i]) / 0.5)) * (1 - close)));
    if (E >= T_RULE && E < T_FADE) {
      if (lineE < 0 || E < lineE) {
        voice.set(false, true);
        voice.set(true);
        lineE = T_RULE;
      }
      voice.update(((E - lineE) * PER_GLYPH) / GLYPH_S, t);
      lineE = E;
    } else {
      if (lineE >= 0) voice.set(false);
      lineE = -1;
      voice.update(dt, t);
      for (const p of ins.panels) p.mat.color.setRGB(0.78, 0.77, 0.75); // (o marfim não escurece ao apagar: ver acima)
    }
    const writing = E >= T_RULE && run < totalUnits;
    tipPos.copy(voice.start).lerp(voice.end, run / totalUnits);
    tip.position.set(tipPos.x, lineY, zB + 0.15);
    (tip.material as THREE.SpriteMaterial).opacity = writing ? 0.85 + 0.15 * Math.sin(t * 23) : 0;
    chips.u.uO.value.set(tipPos.x, lineY - LSIZE * 0.35, zB + 0.05);
    chips.u.uOn.value = writing ? 1 : 0;
    // (§211) o brilho do fim: a cabeça corre a linha; o rastro fica forte atrás dela e assenta num brilho leve, que apaga junto com a voz
    {
      const u = (E - T_GLOW) / SWEEP;
      const on = E >= T_GLOW && E < T_FADE + 1.2;
      const hx = gx0 + (gx1 - gx0) * ss(u, 0, 1);
      const hk = on ? ss(u, 0, 0.12) * (1 - ss(u, 0.8, 1.08)) : 0;
      const settle = u <= 1 ? 1 : 1 - 0.75 * ss(E, T_GLOW + SWEEP, T_GLOW + SWEEP + SETTLE);
      const tk = on ? ss(u, 0, 0.1) * settle * (E < T_FADE ? 1 : 1 - ss(E, T_FADE, T_FADE + 1.2)) : 0;
      head.visible = hk > 0.003;
      head.position.x = hx;
      (head.material as THREE.MeshBasicMaterial).opacity = 0.95 * hk;
      trail.visible = tk > 0.003;
      trail.scale.x = Math.max(0.001, hx - gx0);
      (trail.material as THREE.MeshBasicMaterial).opacity = 0.6 * tk;
      sweepL.pos.x = hx;
      sweepL.intensity = (14 * hk + 4 * tk) * L;
    }
    // os ecos: no silêncio, cabeça baixa; quando ele fala, erguem a cabeça (cada um no seu tempo)
    const EK = q.ecos ?? 1;
    for (const e of ecos) {
      const want = speaking && E > e.lag ? 1 : 0;
      e.look = q.snap ? want : e.look + (want - e.look) * Math.min(1, dt * 1.4);
      e.e.update(0.5 * e.look * 10);
      e.e.gain((1.7 + 1.5 * e.look) * EK); // (quando ele fala, eles acendem)
      e.e.points.visible = EK > 0.01;
    }
    // ela: a silhueta do Poço (debruçada no peitoril, a mão pousada), de cabeça baixa. Não olha para ele
    if (scribe) {
      scribe.group.visible = !q.semEla;
      scribe.animate(dt, t, { lean: 0.68, headPitch: 0.95, rest: 1, ledgeY: 0.68, press: 0.2 });
    }
  };

  return {
    update,
    rects,
    tempos: { rule: T_RULE, lineEnd, glow: [T_GLOW, T_GLOW + SWEEP, T_GLOW + SWEEP + SETTLE], fade: T_FADE, close: T_CLOSE, speech: SPEECH, silent: SILENT, glyphs: Math.round(totalUnits - WORD_GAP * (WORDS.length - 1)) },
    marks, // (os finais: CONFIRMADO e BOATO, para acender e apagar)
    mouth: new THREE.Vector3(0, MOUTH.y, zB),
  };
}

export function buildJuiz(ctx: Ctx): Room {
  usePalette(7);
  void ctx;
  const kit = new Kit('crypt');
  const STONE = new THREE.MeshLambertMaterial({ map: smoothTexture(701, 150), side: THREE.DoubleSide });
  const rects: [number, number, number, number][] = [[-30, 12, 30, 14]];

  // ══ O CHÃO e A CONCHA (do quadro do cap. 7) ══
  {
    const g = new THREE.PlaneGeometry(70, 50);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (70 / 3), uv.getY(i) * (50 / 3));
    const floor = new THREE.Mesh(g, STONE);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, ZW + 25 - 0.5);
    kit.add(floor);
  }
  kit.add(new THREE.Mesh(shellGeo(), STONE));
  const set = makeJuizSet(kit, { ela: true });
  rects.push(...set.rects);
  const SPEECH = set.tempos.speech;

  kit.bake();
  kit.group.userData.ownShadows = false;

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__estilo = () => ({
      // (de BAIXO: do lugar do acusado, na altura do olho; a régua é o eco de pé no pé dos degraus)
      repouso: { p: [0.6, 1.6, 0.5], t: [-0.3, 5.6, -13.0], fov: 72 },
      fala: { p: [0.3, 1.6, -4.6], t: [0.0, 8.9, -13.0], fov: 58 },
      ela: { p: [-9.5, 6.5, -5.5], t: [-15.6, 9.6, -11.8], fov: 40 },
      larga: { p: [-2.5, 1.6, 2.5], t: [-2.0, 8.0, -12.5], fov: 72 },
    });
  }

  return {
    chapter: 7,
    name: 'Quadro de teste · O Juiz',
    subtitle: T('O centro.', 'The center.', 'El centro.'),
    theme: 'crypt',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: ZW,
    entranceZ: 12,
    start: new THREE.Vector3(0, 0, 8.5),
    startYaw: 0,
    fog: CLARA ? { color: '#030303', near: 100, far: 300 } : { color: '#020203', near: 18, far: 66 },
    ambient: CLARA ? { color: 0xffffff, intensity: 2.5 } : { color: 0x8a8a92, intensity: 0.3 },
    boxes: [...kit.boxes],
    rects: () => rects,
    clampDie() {},
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      const J = (globalThis as Record<string, unknown>).__juiz as { speak?: number | null; breath?: number | null; ease?: boolean; semEla?: boolean } | undefined; // (`ease`: os ecos erguem a cabeça devagar mesmo com o instante congelado; `semEla`: o trailer não a mostra)
      const cyc = t % (SILENT + SPEECH);
      const E = J?.speak != null ? J.speak : cyc >= SILENT ? cyc - SILENT : -1;
      set.update(dt, t, { E, breath: J?.breath ?? null, snap: J?.speak != null && !J.ease, semEla: J?.semEla });
    },
    reset() {},
    dispose() {},
  };
}
