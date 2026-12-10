// O JUIZ COMO PERSONAGEM: quadro de teste (?vitrine=juiz; docs/cap7/arte.md). FORA do jogo: sem puzzle, nada salvo, nenhum furo contado.
// A concha, a pedra lisa, a trilha e a luz do poço são as do quadro do capítulo 7 (cap7estilo.ts). O que muda: o Juiz ganha UM LUGAR.
// A FORMA: uma CÁTEDRA, o assento de tribunal, alta demais para gente (o assento a 5,6 m, os degraus de 1 m), VAZIA, saindo do chão liso da
// concha sem junta nenhuma (a Casa a formou; ninguém a construiu: o "nada construído" do capítulo continua valendo). O espaldar é uma
// ESTELA de topo redondo (a pedra da lei, onde a primeira sentença foi talhada). As duas marcas ficam NELE, uma na frente de cada braço:
// CONFIRMADO à esquerda, BOATO à direita, as duas mãos de quem julga. O lugar vazio é o corpo que ele não tem (DIRECAO_DE_ARTE.md §10.1).
// ELE RESPIRA: de tempos em tempos (9 s) o assento vazio se enche de uma luz marfim, devagar, e no fim do sopro um pouco de pó sobe da borda
// do assento. Marfim, frio e lento: nunca o laranja da brasa que pulsa num soquete (aquilo diz "acendível"; isto diz "há alguém aqui").
// ELE FALA: a BOCA sem rosto é um losango talhado no espaldar, logo acima do assento (o mesmo losango que, em ponto pequeno, abre as frases
// da Casa: ele é a origem dessa escrita). Quando ele fala, o losango acende em dourado, a luz sobe por uma haste, abre-se para os dois lados
// num risco talhado e a linha é TALHADA AO VIVO sobre ele, símbolo a símbolo (a frase acendível de sempre, burnline.ts, mais devagar), com um
// ponto de luz que talha na ponta e o pó da pedra caindo. Depois a luz assenta, apaga, e a pedra se fecha de novo: ele fala sempre dali.
// OS OUTROS: três ecos de pontos (ecos.ts) virados para a cátedra, cabeça baixa no silêncio, erguem a cabeça quando ele fala; o Escrivão, longe,
// numa mureta alta da concha, de cabeça baixa (não olha).
// Para as capturas: `__juiz = { speak: segundos de fala | null, breath: 0..1 | null }` congela o momento; `__estilo()` dá as câmeras.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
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
import { LIGHT, ZW, pathTexture, shellGeo, smoothTexture } from './cap7estilo';
import type { Ctx, Room } from '../types';
import { T } from '../../i18n';

const CLARA = import.meta.env.DEV && new URLSearchParams(location.search).has('clara');
// ══ A CÁTEDRA (x simétrico; o fundo encosta na parede lisa, z = ZW) ══
const D1 = { f: -9.4, h: 1.0, w: 10.8 }; // o 1º degrau
const D2 = { f: -10.0, h: 2.0, w: 10.0 }; // o 2º degrau (o estrado)
const SEAT = { f: -11.0, top: 5.6, w: 3.7 };
const ARM = { f: -10.6, top: 8.4, x0: 3.6, x1: 9.4 };
const BACK = { f: -12.8, w: 3.4, top: 17.0 }; // + o topo redondo (raio = w)
const MOUTH = { y: 7.45, s: 1.7 }; // a boca: o losango (centro, lado)
const RULE_Y = 9.15; // o risco onde a linha assenta
const MARK = 6.4; // o painel das marcas (o desenho ocupa ~4,4 m dele: cabe na frente do braço)
const MARK_Y = 5.15;
// a linha provisória (a 1ª da acusação, HISTORIA.md C; o texto final é do narrador)
const WORDS = ['voce', 'acender', 'casa', 'boato'];
const GLYPH_S = 0.34; // segundos por símbolo quando ELE talha (o jogador acende a 0,2: ele é mais lento, pesado)
const WORD_GAP = 0.35; // (o mesmo da burnline)
const T_STEM = 0.7; // a luz sobe pela haste
const T_RULE = 1.5; // o risco se abre para os dois lados
const SILENT = 10; // segundos de silêncio (respirando) entre uma fala e outra, no laço ao vivo
// ══ A MURETA ALTA, onde ela está (na curva esquerda da concha) ══
const LEDGE_A = 0.62; // o ângulo na curva (rad)
const LEDGE_Y = 8.6;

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

export function buildJuiz(ctx: Ctx): Room {
  usePalette(7);
  void ctx;
  const kit = new Kit('crypt');
  const upd: ((dt: number, t: number) => void)[] = [];
  const STONE = new THREE.MeshLambertMaterial({ map: smoothTexture(701, 150), side: THREE.DoubleSide });
  // a pedra da cátedra: a MESMA pedra lisa (é o chão que subiu), um tom acima, para a silhueta se ler contra a parede
  const SEATSTONE = new THREE.MeshLambertMaterial({ map: smoothTexture(709, 162) });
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
  // a trilha dos que vieram antes: da entrada até a luz (o lugar do acusado, diante da cátedra)
  {
    const len = 18 + LIGHT.z * -1 - 10;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, len), new THREE.MeshBasicMaterial({ map: pathTexture(), color: 0x9a9aa0, transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(0.15, 0.005, LIGHT.z + len / 2 - 0.4);
    m.renderOrder = 1;
    kit.group.add(m);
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
  block(-D1.w, -0.5, BZ, D1.w, D1.h, D1.f, 0.3);
  block(-D2.w, -0.5, BZ, D2.w, D2.h, D2.f, 0.3);
  block(-SEAT.w, D2.h - 0.1, BZ, SEAT.w, SEAT.top, SEAT.f, 0.3);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-ARM.x1, -ARM.x0] : [ARM.x0, ARM.x1];
    block(a, D2.h - 0.1, BZ, b, ARM.top, ARM.f, 0.5);
  }
  // o espaldar: a estela, de topo redondo
  block(-BACK.w, SEAT.top - 0.5, BZ, BACK.w, BACK.top, BACK.f, 0.3);
  {
    const geo = new THREE.CylinderGeometry(BACK.w, BACK.w, BACK.f - BZ, 40, 1, false, 0, Math.PI);
    geo.rotateX(Math.PI / 2);
    geo.rotateZ(Math.PI / 2);
    geo.translate(0, BACK.top - 0.02, (BACK.f + BZ) / 2);
    worldUV(geo, 3);
    kit.add(new THREE.Mesh(geo, SEATSTONE));
  }
  rects.push([-D1.w, ZW, D1.w, D1.f]);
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
  kit.group.add(spot, spot.target);
  kit.beamDust(LIGHT.x, LIGHT.z, LIGHT.r * 0.9, 0.05, LIGHT.top - 2, 60, 0xf0f0f4, 0.045);
  kit.lightPool(LIGHT.x, LIGHT.z, LIGHT.r * 1.25, 0.01, 0xd8d8e0);
  // o que o disco devolve: a frente da cátedra se lê, fosca (as marcas apagadas, os degraus)
  const bounce = kit.light(LIGHT.x, 1.4, LIGHT.z - 1.2, 0xd8d6d0, 24);
  bounce.range = 14;
  for (const s of [-1, 1]) {
    const w = kit.light(s * 6.5, MARK_Y + 0.4, ARM.f + 2.6, 0xe0dccf, 9);
    w.range = 5.5;
  }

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
    for (const o of kit.group.children.slice(from)) {
      const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
      if (m && m.map === softCapsule() && m.opacity > 0.1 && m.opacity < 0.3) o.visible = false;
    }
  };
  const marks = [
    { id: 'conf', x: -6.5 },
    { id: 'boato', x: 6.5 },
  ].map((m, i) => {
    const n0 = kit.group.children.length;
    const ins = kit.inscribe({ words: [m.id], x: m.x, y: MARK_Y, z: ARM.f + 0.04, nx: 0, nz: 1, size: MARK, age: 0.12, seed: 731 + i });
    const line = makeBurnLine(kit, ins, { size: MARK, seed: 741 + i });
    hideStrays(n0);
    upd.push((dt, t) => line.update(dt, t));
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(4.6, ARM.top - 0.25 - (MARK_Y - 1.4)), markSoot);
    sm.position.set(m.x, (ARM.top - 0.25 + MARK_Y - 1.4) / 2, ARM.f + 0.07);
    sm.renderOrder = 2;
    kit.group.add(sm);
    return line;
  });
  void marks;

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
  // (as medidas da linha: o `size` que cabe no espaldar)
  const units = WORDS.map((w) => glyphsOf(w).length);
  const totalUnits = units.reduce((a, b) => a + b, 0) + WORD_GAP * (WORDS.length - 1);
  const wordW = (p: number) => (p * CELL + PAD * 2) / CELL;
  const LSIZE = Math.min(0.86, (BACK.w * 2 - 0.9) / (units.reduce((a, p) => a + wordW(p), 0) + 0.55 * (WORDS.length - 1)));
  const lineW = (units.reduce((a, p) => a + wordW(p), 0) + 0.55 * (WORDS.length - 1)) * LSIZE;
  const ruleW = lineW + 0.5;
  decal(diamondCanvas(IVORY, SULCO), MOUTH.s, MOUTH.s, 0, MOUTH.y, zB, false);
  const stem = decal(grooveCanvas(64, IVORY, SULCO), stemH, 0.15, 0, stemY0 + stemH / 2, zB, false);
  stem.rotation.z = Math.PI / 2;
  decal(grooveCanvas(64, IVORY, SULCO), ruleW, 0.11, 0, RULE_Y, zB, false);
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
  const stemGold = decal(grooveCanvas(64, '#fff0c0', null), 0.14, stemH, 0, stemY0 + stemH / 2, zB + 0.006, true, 0xffcf6a);
  const ruleGold = decal(grooveCanvas(64, '#fff0c0', null), ruleW, 0.1, 0, RULE_Y, zB + 0.006, true, 0xffcf6a);
  stemGold.geometry.translate(0, stemH / 2, 0);
  stemGold.position.y = stemY0;

  // ══ A LINHA que ele talha (a frase acendível de sempre: o mesmo sulco marfim e a mesma luz dourada; escondida até ser talhada) ══
  const lineY = RULE_Y + ((CELL + PAD * 2) / CELL) * LSIZE * 0.5 + 0.06;
  const ins = kit.inscribe({ words: WORDS, x: 0, y: lineY, z: zB + 0.01, nx: 0, nz: 1, size: LSIZE, age: 0.05, seed: 777, hidden: true });
  const nV = kit.group.children.length;
  const voice = makeBurnLine(kit, ins, { size: LSIZE, seed: 778 });
  // (quando a linha dele apaga não fica a fuligem do ERRO: aquela é a Casa recusando, não ele calando. A fuligem velha, acima, fica: ele já
  // falou ali muitas vezes)
  for (const o of kit.group.children.slice(nV)) {
    const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined;
    if (m && m.map === softCapsule() && m.opacity === 0) o.visible = false;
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
  const tip = kit.flameGlow(0, lineY, zB + 0.12, 0.3, 0xffe0a0);
  const chips = makeStream(70, 0xddd3b8, 4041);
  chips.u.uSpread.value.set(0.12, 0.12, 0.06);
  chips.u.uVel.value.set(0, -0.25, 0.25);
  chips.u.uGrav.value = 2.6;
  chips.u.uRate.value = 1.3;
  kit.group.add(chips.pts);
  // o sopro: o pó que sobe da borda do assento vazio no fim de cada respiração
  const puff = makeStream(50, 0xe6e0cf, 4051);
  puff.u.uO.value.set(0, SEAT.top + 0.05, SEAT.f + 0.15);
  puff.u.uSpread.value.set(SEAT.w * 1.8, 0.1, 0.3);
  puff.u.uVel.value.set(0, 1.3, 0.45);
  puff.u.uRate.value = 0.28;
  kit.group.add(puff.pts);
  // as luzes dele: o sopro (marfim, dentro do assento) e a voz (dourada, na boca)
  const breathL = kit.light(0, SEAT.top + 1.2, SEAT.f - 0.4, 0xe8dcc0, 0);
  breathL.range = 7;
  const voiceL = kit.light(0, MOUTH.y - 0.4, BACK.f + 3.2, 0xffc870, 0);
  voiceL.range = 12;

  // ══ OS ECOS: três dos que vieram antes, em volta do lugar do acusado, virados para a cátedra ══
  const toThrone = (x: number, z: number) => Math.atan2(0 - x, -11.5 - z);
  const ecoDefs: { x: number; z: number; rest: EcoPose; look: EcoPose; lag: number; seed: number; n: number }[] = [
    { x: -2.7, z: -5.0, rest: { head: 0.6, lean: 0.12 }, look: { head: -0.55, lean: -0.06 }, lag: 0.0, seed: 71, n: 210 },
    { x: -6.2, z: -3.6, rest: { crouch: 0.85, head: 0.65, lean: 0.4, armR: [0.5, 0.1, 0.6], armL: [0.5, 0.1, 0.6] }, look: { crouch: 0.85, head: -0.35, lean: 0.05, armR: [0.3, 0.1, 0.4], armL: [0.3, 0.1, 0.4] }, lag: 0.5, seed: 73, n: 190 },
    { x: -7.6, z: -0.8, rest: { book: 1, head: 0.55, lean: 0.1, armL: [0.9, 0.12, 1.25] }, look: { book: 1, head: -0.4, lean: -0.04, armL: [0.35, 0.12, 0.7] }, lag: 0.9, seed: 79, n: 220 },
  ];
  const ecos = ecoDefs.map((d) => {
    const o: EcoOpts = { x: d.x, z: d.z, yaw: toThrone(d.x, d.z), period: 10, seed: d.seed, n: d.n, keys: [[0, d.rest], [0.5, d.look]] };
    const e = makeEco(o);
    kit.group.add(e.points);
    return { e, lag: d.lag, look: 0 };
  });

  // ══ A MURETA ALTA e ELA ══
  // (na curva esquerda da concha: a parede ali é vertical; a mureta sai dela sem junta, como a cátedra)
  const LX = -11 - Math.sin(LEDGE_A) * 12;
  const LZ = ZW + 12 - Math.cos(LEDGE_A) * 12;
  const ln = new THREE.Vector3(Math.sin(LEDGE_A), 0, Math.cos(LEDGE_A)); // para dentro
  const lt = new THREE.Vector3(ln.z, 0, -ln.x);
  // (a mureta e ela olham para o lugar do acusado, a luz; não para a cátedra)
  const lf = new THREE.Vector3(LIGHT.x - LX, 0, LIGHT.z - LZ).normalize();
  const ledge = new THREE.Group();
  ledge.position.set(LX, 0, LZ);
  ledge.rotation.y = Math.atan2(lf.x, lf.z);
  const lb = (w: number, h: number, d: number, y: number, z: number, r: number) => {
    const geo = new RoundedBoxGeometry(w, h, d, 3, r);
    const m = new THREE.Mesh(geo, SEATSTONE);
    m.position.set(0, y, z);
    ledge.add(m);
  };
  lb(4.4, 0.7, 3.6, LEDGE_Y - 0.35, 0.9, 0.25); // o piso da mureta (o fundo entra na parede)
  lb(3.2, 1.6, 2.4, LEDGE_Y - 1.4, 0.4, 0.5); // o que a sustenta (a pedra que saiu da parede)
  lb(4.4, 0.86, 0.3, LEDGE_Y + 0.43, 2.55, 0.12); // a mureta
  kit.add(ledge);
  ledge.updateMatrixWorld(true);
  // a passagem escura atrás dela (de onde ela veio)
  {
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.5), new THREE.MeshBasicMaterial({ color: 0x050506 }));
    door.position.set(LX + ln.x * 0.04 + lt.x * 1.0, LEDGE_Y + 1.25, LZ + ln.z * 0.04 + lt.z * 1.0);
    door.rotation.y = Math.atan2(ln.x, ln.z);
    kit.group.add(door);
  }
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  const sp = new THREE.Vector3(LX, LEDGE_Y, LZ).addScaledVector(lf, 2.2);
  scribe.group.position.copy(sp);
  scribe.group.rotation.y = Math.atan2(lf.x, lf.z);
  scribe.setKey?.(true); // (cap. 7: a chave já foi vista no cap. 4; daqui de longe não se lê)
  kit.group.add(scribe.group);
  // a luz dela (o pintor: um ponto de luz, o resto em penumbra): fria, de cima e da frente
  const herL = kit.light(sp.x + lf.x * 2.0, LEDGE_Y + 2.4, sp.z + lf.z * 2.0, 0xc8c8d4, 12);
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

  // ══ O TEMPO DELE: respirar, falar, calar ══
  const lineEnd = T_RULE + totalUnits * GLYPH_S;
  const T_FADE = lineEnd + 5; // a luz apaga
  const T_CLOSE = lineEnd + 7; // a pedra se fecha
  const SPEECH = lineEnd + 9;
  let lineE = -1; // até onde a frase acesa já foi levada
  const ss = THREE.MathUtils.smoothstep;
  const breathAt = (t: number) => {
    const p = (t % 9) / 9; // 0,4 inspira; segura; 0,4 expira; descansa
    return p < 0.4 ? ss(p, 0, 0.4) : p < 0.5 ? 1 : p < 0.9 ? 1 - ss(p, 0.5, 0.9) : 0;
  };
  const exhaleAt = (t: number) => {
    const p = (t % 9) / 9;
    return p >= 0.47 && p < 0.92 ? Math.sin((Math.PI * (p - 0.47)) / 0.45) : 0;
  };
  const tipPos = new THREE.Vector3();
  upd.push((dt, t) => {
    const J = (globalThis as Record<string, unknown>).__juiz as { speak?: number | null; breath?: number | null } | undefined;
    const cyc = t % (SILENT + SPEECH);
    const E = J?.speak != null ? J.speak : cyc >= SILENT ? cyc - SILENT : -1;
    const speaking = E >= 0 && E < T_CLOSE;
    // o sopro: só no silêncio (quando ele fala, o sopro vira voz)
    const quiet = E < 0 ? 1 : E > T_CLOSE ? ss(E, T_CLOSE, SPEECH) : 1 - ss(E, 0, 0.5);
    const b = (J?.breath != null ? J.breath : breathAt(t)) * quiet;
    const ex = (J?.breath != null ? (J.breath > 0.6 ? 0.8 : 0) : exhaleAt(t)) * quiet;
    breathL.intensity = 1.2 + 9 * b;
    (mouthBreath.material as THREE.MeshBasicMaterial).opacity = 0.06 + 0.3 * b;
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
    chips.u.uO.value.set(tipPos.x, lineY - LSIZE * 0.3, zB + 0.05);
    chips.u.uOn.value = writing ? 1 : 0;
    // os ecos: no silêncio, cabeça baixa; quando ele fala, erguem a cabeça (cada um no seu tempo)
    for (const e of ecos) {
      const want = speaking && E > e.lag ? 1 : 0;
      e.look = J?.speak != null ? want : e.look + (want - e.look) * Math.min(1, dt * 1.4);
      e.e.update(0.5 * e.look * 10);
    }
    // ela: a silhueta do Poço (debruçada na mureta, a mão pousada), de cabeça baixa. Não olha para ele
    scribe.animate(dt, t, { lean: 0.45, headPitch: 1.1, rest: 1, ledgeY: 0.86, press: 0.2 });
  });

  kit.bake();
  kit.group.userData.ownShadows = false;

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__estilo = () => ({
      repouso: { p: [0.4, 1.62, 4.2], t: [0.0, 7.4, -12.5], fov: 62 },
      fala: { p: [0.3, 1.62, 2.0], t: [0.0, 7.9, -12.8], fov: 54 },
      ela: { p: [-11, 7.8, -5.5], t: [-15.8, 9.4, -9.4], fov: 40 },
      larga: { p: [-6.5, 1.7, 4.5], t: [-6.0, 7.0, -12.0], fov: 66 },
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
      for (const f of upd) f(dt, t);
    },
    reset() {},
    dispose() {},
  };
}
