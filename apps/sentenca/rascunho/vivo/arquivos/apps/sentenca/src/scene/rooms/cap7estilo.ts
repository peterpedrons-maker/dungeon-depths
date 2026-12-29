// A SALA-QUADRO DE ESTILO DO CAPÍTULO 7 · O VEREDITO (?vitrine=cap7; docs/cap7/arte.md). FORA da lista de salas do jogo: sem puzzle, nada
// salvo, nenhum furo contado. É só o quadro.
// O LUGAR: "o centro". Nada construído e nada escavado (DIRECAO_DE_ARTE.md §9): uma concha lisa, sem quina nenhuma, onde o chão sobe em curva
// e vira parede, alta de perder de vista. Uma luz só, a do poço, que cai de muito alto num disco no chão. Na parede, enormes (3,6 m), as duas
// marcas do Juiz: CONFIRMADO e BOATO, talhadas no sulco marfim das frases acendíveis; ele não tem corpo, não tem rosto, não se mexe: a voz dele
// é a marca que acende (§10.1). Aqui, CONFIRMADO acende (a primeira coisa que ele talhou, HISTORIA.md B2) e BOATO fica apagado. Acima de cada
// marca, a fuligem de todas as vezes que ela acendeu. No chão liso, uma única trilha mais clara, gasta pelos pés de todos os que vieram antes
// (UM ZERO ZERO ZERO deles), da entrada até a luz.
// (A sala do Juiz como PERSONAGEM, ?vitrine=juiz, juiz.ts, usa a concha, a pedra e a trilha daqui.)
// O CAMINHO DO OLHO: a trilha leva ao disco de luz; o feixe desce do alto do quadro até ele; atrás, as duas marcas, uma acesa.
import * as THREE from 'three';
import { MEIO, VELHO } from '../pedra';
import { Kit } from '../kit';
import { makeBurnLine } from '../burnline';
import { pxTex, rng, usePalette } from '../fundo';
import type { Ctx, Room } from '../types';
import { T } from '../../i18n';

const CLARA = import.meta.env.DEV && new URLSearchParams(location.search).has('clara');
export const COVE = 3.2; // o raio da curva em que o chão vira parede
const HW = 46; // a altura da parede
export const LIGHT = { x: 0.3, z: -6.2, r: 2.2, top: 40 }; // o poço: de onde a luz cai e onde ela bate
const MARK_Y = 7.2;
const MARK = 9; // (o painel; o desenho do símbolo ocupa ~4 m dele: as marcas ficam com os 3 a 4 m da direção de arte)

// a pedra lisa: quase sem textura (um ruído muito fraco, para o pontilhado ter onde pegar)
export function smoothTexture(seed: number, base: number) {
  const N = VELHO ? 64 : MEIO ? 128 : 256; // (§333: a régua da cantaria, 107 px por metro; no celular, metade)
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d')!;
  const img = g.createImageData(N, N);
  const r = rng(seed);
  // o mesmo ruído de antes, metade em manchas macias (a cada 4 cm) e metade no pixel
  const G = 64;
  const m = Float32Array.from({ length: G * G }, () => r());
  const mancha = (x: number, y: number) => {
    const u = (x / N) * G;
    const v = (y / N) * G;
    const [a, b] = [Math.floor(u), Math.floor(v)];
    const at = (p: number, q: number) => m[(q % G) * G + (p % G)];
    return (at(a, b) * (1 - u + a) + at(a + 1, b) * (u - a)) * (1 - v + b) + (at(a, b + 1) * (1 - u + a) + at(a + 1, b + 1) * (u - a)) * (v - b);
  };
  for (let i = 0; i < N * N; i++) {
    const k = base * (0.97 + (mancha(i % N, Math.floor(i / N)) * 0.5 + r() * 0.5) * 0.05);
    img.data[i * 4] = k;
    img.data[i * 4 + 1] = k;
    img.data[i * 4 + 2] = k * 1.02;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return pxTex(c);
}

// A TRILHA GASTA: uma faixa mais clara e mais lisa no chão, com a borda que se desfaz (os pés não pisam sempre no mesmo lugar)
export function pathTexture() {
  const W = 32;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  const r = rng(707);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = Math.abs(x + 0.5 - W / 2) / (W / 2);
      const a = Math.max(0, 1 - d * d * (1.1 + Math.sin(y * 0.21) * 0.15)) * (0.8 + r() * 0.2);
      const i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 255);
    }
  g.putImageData(img, 0, 0);
  const t = pxTex(c);
  t.wrapS = THREE.ClampToEdgeWrapping;
  return t;
}

// A CONCHA: o chão que sobe em curva e vira parede, sem quina nem junta. Em planta, um trecho reto no meio (a parede das marcas, lisa e plana:
// a marca enorme não pode dobrar com a parede) e, dos dois lados, a parede vira em curva e volta para trás de quem entra
export const ZW = -14; // a parede do meio (onde a concha começa a subir fica COVE m antes)
const LW = 11; // meia largura do trecho reto
const RA = 12; // o raio das curvas dos lados
function planAt(t: number): [number, number, number, number] {
  // t de -1 a 1: (x, z) da base da parede e (nx, nz), a normal para dentro
  const Ls = LW;
  const La = (RA * Math.PI) / 1.6; // o comprimento de cada curva
  const L = Ls + La;
  const d = Math.abs(t) * L;
  const sg = Math.sign(t) || 1;
  if (d <= Ls) return [sg * d, ZW, 0, 1];
  const a = (d - Ls) / RA; // o ângulo já virado
  const cx = sg * Ls;
  const cz = ZW + RA;
  return [cx + sg * Math.sin(a) * RA, cz - Math.cos(a) * RA, -sg * Math.sin(a), Math.cos(a)];
}
export function shellGeo() {
  const prof: [number, number][] = []; // (quanto para dentro da base da parede, altura)
  const N0 = 10;
  for (let i = 0; i <= N0; i++) {
    const a = (i / N0) * (Math.PI / 2);
    prof.push([COVE - Math.sin(a) * COVE, COVE - Math.cos(a) * COVE]);
  }
  for (let y = COVE + 4; y <= HW; y += 6) prof.push([0, y]);
  const NA = 96;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const ud: number[] = [0];
  for (let j = 1; j < prof.length; j++) ud.push(ud[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
  let acc = 0;
  let prev: [number, number] | null = null;
  for (let i = 0; i <= NA; i++) {
    const [x, z, nx, nz] = planAt(-1 + (2 * i) / NA);
    if (prev) acc += Math.hypot(x - prev[0], z - prev[1]);
    prev = [x, z];
    for (let j = 0; j < prof.length; j++) {
      const [inw, h] = prof[j];
      pos.push(x + nx * inw, h, z + nz * inw);
      uv.push(acc / 3, ud[j] / 3);
    }
  }
  const W = prof.length;
  for (let i = 0; i < NA; i++)
    for (let j = 0; j < W - 1; j++) {
      const p = i * W + j;
      idx.push(p, p + W, p + 1, p + 1, p + W, p + W + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

export function buildCap7Estilo(ctx: Ctx): Room {
  usePalette(7);
  void ctx;
  const kit = new Kit('crypt');
  const upd: ((dt: number, t: number) => void)[] = [];
  const stoneTex = smoothTexture(701, 150);
  const STONE = new THREE.MeshLambertMaterial({ map: stoneTex, side: THREE.DoubleSide });

  // ══ O CHÃO e A CONCHA (liso; nada construído, nada escavado) ══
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

  // ══ A TRILHA dos que vieram antes: da entrada (atrás de quem olha) até a luz ══
  {
    const len = 18 + LIGHT.z * -1 - 10;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, len), new THREE.MeshBasicMaterial({ map: pathTexture(), color: 0x9a9aa0, transparent: true, opacity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(0.15, 0.005, LIGHT.z + len / 2 - 0.4);
    m.renderOrder = 1;
    kit.group.add(m);
  }

  // ══ A LUZ: uma só, a do poço, de muito alto. O disco no chão, o feixe no ar e a poeira só dentro dele ══
  const spot = new THREE.SpotLight(0xf4f2ec, 9, 0, Math.atan(LIGHT.r / LIGHT.top) * 1.08, 0.35, 0);
  spot.position.set(LIGHT.x, LIGHT.top, LIGHT.z);
  spot.target.position.set(LIGHT.x, 0, LIGHT.z);
  kit.group.add(spot, spot.target);
  kit.beamDust(LIGHT.x, LIGHT.z, LIGHT.r * 0.9, 0.05, LIGHT.top - 2, 60, 0xf0f0f4, 0.045);
  // o disco claro no chão (por cima da luz de verdade: o branco da luz do poço lê no pixel mesmo de longe)
  kit.lightPool(LIGHT.x, LIGHT.z, LIGHT.r * 1.25, 0.01, 0xd8d8e0);
  // o que a luz do disco devolve para a parede (fraco): as marcas apagadas se leem, de longe
  const bounce = kit.light(LIGHT.x, 1.2, LIGHT.z - 1, 0xd8d6d0, 26);
  bounce.range = 30;
  const wash = kit.light(2.6, 3.0, ZW + 5.0, 0xd8d6d0, 30);
  wash.range = 12;
  // (e um pouco mais na marca apagada: o marfim tem de se ler, fosco, ao lado da que fala)
  const ivory = kit.light(4.2, MARK_Y + 0.4, ZW + 1.5, 0xe0dccf, 9);
  ivory.range = 4.5;

  // ══ O JUIZ: as duas marcas, enormes, na parede do centro (a frase acendível de sempre, no tamanho dele) ══
  const wallZ = ZW + 0.06;
  // a FULIGEM de todas as vezes que cada marca acendeu: larga e macia, escura logo acima do sulco e sumindo para cima (a fumaça sobe)
  const sootMat = (() => {
    const c = document.createElement('canvas');
    c.width = 32;
    c.height = 64;
    const g = c.getContext('2d')!;
    const img = g.createImageData(32, 64);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 32; x++) {
        const v = y / 63; // (a textura sobe virada: a linha 63 do canvas é o pé do plano) 1 embaixo, perto da marca; 0 em cima
        const d = Math.abs(x + 0.5 - 16) / 16;
        const a = Math.max(0, 1 - d * d * (1.2 - v * 0.5)) * Math.pow(v, 1.4) * 0.75 * Math.min(1, (1 - v) * 9 + 0.05);
        img.data[(y * 32 + x) * 4 + 3] = Math.round(a * 255);
      }
    g.putImageData(img, 0, 0);
    return new THREE.MeshBasicMaterial({ map: pxTex(c, false), color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  })();
  const marks = [
    { id: 'conf', x: -4.2, lit: true },
    { id: 'boato', x: 4.2, lit: false },
  ].map((m, i) => {
    const ins = kit.inscribe({ words: [m.id], x: m.x, y: MARK_Y, z: wallZ, nx: 0, nz: 1, size: MARK, age: 0.12, seed: 731 + i });
    const line = makeBurnLine(kit, ins, { size: MARK, seed: 741 + i });
    if (m.lit) line.set(true, true);
    upd.push((dt, t) => line.update(dt, t));
    // a fuligem de todas as vezes que ela acendeu: sobe alto (a fumaça sobe) e se abre
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(MARK * 0.62, MARK * 1.25), sootMat);
    sm.position.set(m.x, MARK_Y + MARK * 0.5, wallZ + 0.03);
    sm.renderOrder = 2;
    kit.group.add(sm);
    return line;
  });
  // a luz da marca acesa (dourada; é a voz dele): acende o pedaço de parede em volta
  const voice = kit.light(-4.2, MARK_Y - 1.5, wallZ + 3.2, 0xffc870, 6);
  voice.range = 8;
  void marks;

  kit.bake();
  kit.group.userData.ownShadows = false;

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__estilo = () => ({
      quadro: { p: [0.5, 1.62, 3.4], t: [0.0, 5.4, -14], fov: 62 },
      alto: { p: [0.6, 1.62, 8.5], t: [0.0, 14, -24], fov: 70 },
    });
  }

  return {
    chapter: 7,
    name: 'Quadro de estilo · Capítulo 7',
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
    fog: CLARA ? { color: '#030303', near: 100, far: 300 } : { color: '#020203', near: 16, far: 62 },
    ambient: CLARA ? { color: 0xffffff, intensity: 2.5 } : { color: 0x8a8a92, intensity: 0.3 },
    boxes: [...kit.boxes],
    rects: () => [[-30, 12, 30, 14]],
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
