// A CASA QUE VIRA FRASE (?vitrine=casafrase; &fase=2 = o momento avançado; docs/casa_frase.md). FORA da lista de salas do jogo: um teste de
// arte da ideia do Pedro, «como se toda a casa estivesse se transformando nos textos; a casa quebrando a própria realidade e virando a frase».
// O LUGAR: uma galeria de cantaria do jeito do capítulo 1 (abóbada de berço, arcos de pedra lavrada, pilastras, lajes no chão, um braseiro
// aceso), a Casa como o jogador a conheceu, lembrada perto do centro. E ela se desfaz pelo que sempre foi: as JUNTAS da cantaria viram as
// ligações dos glifos e cada bloco, ao se soltar, mostra um símbolo dos Contáveis e vira ele, solto no ar, indo para o centro; atrás da pedra
// que cai não há terra nem rocha: há LINHAS DA SENTENÇA, fileira sobre fileira (a parede era escrita o tempo todo). No fundo, as linhas
// convergem para um ponto de luz (o centro, para onde a frase vai ser lida).
// Os dois momentos: 1) o começo: a galeria inteira perto de quem olha; no meio, as juntas e os primeiros blocos soltando; no fundo, a abóbada já
// aberta em escrita; 2) avançada: quase tudo é linha e glifo no ar; o que sobra de pedra são ilhas (o chão em volta do braseiro, um arco,
// dois tocos de pilastra). O FOGO FICA (é a chama que o jogador carrega): o braseiro continua aceso numa ilha de lajes.
// A GRAMÁTICA: a escrita da Casa que se desfaz é a CAL BRANCA das escritas comuns (não o marfim das acendíveis: nada aqui se acende); o dourado
// só numa linha, no fundo, no 2º momento: a Casa lendo em voz alta a frase que vai para o centro.
// (As linhas são as sete da acusação, HISTORIA.md Parte C, do narrador; aqui só para ver o desenho.)
import * as THREE from 'three';
import { Kit } from '../kit';
import { makeBrazier } from '../brazier';
import { fbm, glyphAtlas, glyphCloud, glyphStrip, pxTex, rng, stripMesh, usePalette, type GlyphQuad } from '../fundo';
import type { Ctx, Room } from '../types';
import { T } from '../../i18n';

const FASE = new URLSearchParams(location.search).get('fase') === '2' ? 2 : 1;
// (&mover=1: a Casa se desfaz EM MOVIMENTO, do 1º momento ao 2º e além, até a galeria inteira; para o trailer, docs/TRAILER_ROTEIRO.md. O avanço
// vem do relógio, num laço de 16 s, ou, em desenvolvimento, de `__casaFrase = { p }`, de 0 (o 1º momento) a ~1,6 (quase tudo no ar))
const MOVER = new URLSearchParams(location.search).has('mover');
const LINES = [
  ['voce', 'acender', 'casa', 'boato'],
  ['pena', 'igual', 'crime', 'boato'],
  ['voce', 'acender', 'denovo', 'boato'],
  ['trocar', 'alguem', 'voce', 'boato'],
  ['sentenca', 'seguir', 'fogo', 'boato'],
  ['voce', 'atravessar', 'dizer', 'atravessar', 'boato'],
  ['voce', 'condenado'],
];
const WORDS = [...new Set(LINES.flat())];
const HW = 2.2; // a meia largura da galeria
const SPR = 2.8; // a altura do arranque da abóbada
const Z0 = 3;
const Z1 = -26; // o fundo (o arco da saída)
const RIB = [-2, -6, -10, -14, -18, -22];
const BRAZ = { x: -1.15, z: -8.2 };
const CAL = '#f1ebd9';
const HALO = 'rgba(241,235,217,A)';

// a face de um bloco de cantaria (do capítulo 1): pedra cinza-castanha, a borda escura (a junta), a aresta de cima mais clara, marcas de cinzel
function blockTexture(seed: number, base: [number, number, number]) {
  const W = 32;
  const H = 16;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  const r = rng(seed);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      let k = 0.9 + r() * 0.12 + fbm(x * 0.2, y * 0.3, seed, 2) * 0.08;
      if (y === 0 || x === 0) k *= 0.55;
      else if (y === H - 1 || x === W - 1) k *= 0.62;
      else if (y === 1) k *= 1.12;
      if (r() < 0.04) k *= 0.8;
      const i = (y * W + x) * 4;
      img.data[i] = base[0] * k;
      img.data[i + 1] = base[1] * k;
      img.data[i + 2] = base[2] * k;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return pxTex(c, false);
}

interface Block {
  p: THREE.Vector3; // centro
  n: THREE.Vector3; // a face que olha para dentro da galeria
  q: THREE.Quaternion; // a orientação (x = comprimento, y = altura, z = espessura ao longo da normal)
  s: THREE.Vector3; // as medidas
  kind: 'wall' | 'vault' | 'rib' | 'floor' | 'pil';
}

export function buildCasaFrase(ctx: Ctx): Room {
  const ch = usePalette(FASE === 2 ? 62 : 61);
  const kit = new Kit('crypt');
  kit.lively = true;
  const casa = makeCasaFrase(kit, ctx, { mover: MOVER });
  kit.bake();
  kit.group.userData.ownShadows = false;

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__estilo = () => ({
      quadro: { p: [0.35, 1.6, 2.2], t: [-0.1, 2.5, -24], fov: 66 },
      alto: { p: [0.35, 1.6, 2.2], t: [0, 4.6, -18], fov: 70 },
    });
  }

  return {
    chapter: ch,
    name: 'Teste · A Casa que vira frase',
    subtitle: T('A sentença.', 'The sentence.', 'La sentencia.'),
    theme: 'crypt',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: Z1,
    entranceZ: Z0,
    start: new THREE.Vector3(0, 0, 2.2),
    startYaw: 0,
    fog: { color: '#050405', near: 12, far: 70 },
    ambient: FASE === 1 ? { color: 0x8a7c74, intensity: 0.8 } : { color: 0x7a7a80, intensity: 0.4 },
    boxes: [...kit.boxes],
    rects: () => [[-HW - 1, Z1, -HW, Z0], [HW, Z1, HW + 1, Z0], [-HW, Z0, HW, Z0 + 1]],
    clampDie() {},
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      casa.update(dt, t);
    },
    reset() {},
    dispose() {},
  };
}

// ══ A GALERIA COMO PEÇA (DESIGN.md §210): a vitrine a monta sozinha; a SALA do Juiz (`?ir=juiz`, juizsala.ts) monta a mesma galeria, em
// movimento, como o corredor por onde o jogador chega ao centro. `P` = o avanço da Casa se desfazendo (sem ele, `__casaFrase` ou o relógio); `cam` =
// onde está o olho, nas coordenadas da galeria (os símbolos soltos não passam colados nele) ══
export const CASA = { HW, Z0, Z1, RIB, BRAZ };
export interface CasaFraseOpts {
  mover: boolean;
  P?: (t: number) => number;
  cam?: () => THREE.Vector3 | null;
}
export function makeCasaFrase(kit: Kit, ctx: Ctx, o: CasaFraseOpts) {
  const r = rng(900 + FASE);
  const upd: ((dt: number, t: number) => void)[] = [];

  // ══ A GALERIA, bloco por bloco ══
  const blocks: Block[] = [];
  // (a orientação de um bloco: x = o comprimento, y = a altura; z sai do produto, sempre destro)
  const qFrom = (xAxis: THREE.Vector3, yAxis: THREE.Vector3, _z?: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(xAxis, yAxis, xAxis.clone().cross(yAxis)));
  // as paredes: fiadas de alturas diferentes, blocos de comprimentos diferentes, juntas desencontradas
  for (const side of [-1, 1]) {
    let y = 0;
    let row = 0;
    while (y < SPR - 0.05) {
      const h = Math.min(SPR - y, 0.36 + r() * 0.14);
      let z = Z0 + (row % 2) * 0.4 + r() * 0.2;
      while (z > Z1) {
        const len = Math.min(z - Z1, 0.6 + r() * 0.55);
        const n = new THREE.Vector3(-side, 0, 0);
        blocks.push({ p: new THREE.Vector3(side * (HW + 0.22), y + h / 2, z - len / 2), n, q: qFrom(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)), s: new THREE.Vector3(len - 0.025, h - 0.025, 0.44), kind: 'wall' });
        z -= len;
      }
      y += h;
      row++;
    }
  }
  // a abóbada: anéis de aduelas, de meio em meio metro (as juntas desencontradas de um anel para o outro)
  const NV = 13;
  for (let z = Z0; z > Z1 + 0.01; z -= 0.5) {
    const sh = (Math.round((Z0 - z) / 0.5) % 2) * 0.5;
    for (let i = 0; i < NV; i++) {
      const a = (Math.PI * (i + 0.5 + sh * (i < NV - 1 ? 1 : 0))) / NV;
      if (a > Math.PI) continue;
      const rr = HW + 0.22;
      const p = new THREE.Vector3(-Math.cos(a) * rr, SPR + Math.sin(a) * rr, z - 0.25);
      const n = new THREE.Vector3(Math.cos(a), -Math.sin(a), 0); // para dentro
      const tan = new THREE.Vector3(Math.sin(a), Math.cos(a), 0);
      blocks.push({ p, n, q: qFrom(tan, new THREE.Vector3(0, 0, 1), n.clone().negate()), s: new THREE.Vector3((Math.PI * HW) / NV - 0.03, 0.47, 0.44), kind: 'vault' });
    }
  }
  // os arcos (aduelas maiores, de pedra lavrada, saltando 15 cm para dentro) e as pilastras embaixo deles
  for (const zr of RIB) {
    for (let i = 0; i < 11; i++) {
      const a = (Math.PI * (i + 0.5)) / 11;
      const rr = HW + 0.05;
      const p = new THREE.Vector3(-Math.cos(a) * rr, SPR + Math.sin(a) * rr, zr);
      const n = new THREE.Vector3(Math.cos(a), -Math.sin(a), 0);
      const tan = new THREE.Vector3(Math.sin(a), Math.cos(a), 0);
      blocks.push({ p, n, q: qFrom(tan, new THREE.Vector3(0, 0, 1), n.clone().negate()), s: new THREE.Vector3((Math.PI * rr) / 11 - 0.03, 0.62, 0.42), kind: 'rib' });
    }
    for (const side of [-1, 1])
      for (let y = 0; y < SPR - 0.01; y += 0.56) {
        const n = new THREE.Vector3(-side, 0, 0);
        blocks.push({ p: new THREE.Vector3(side * (HW - 0.12), y + 0.27, zr), n, q: qFrom(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-side, 0, 0)), s: new THREE.Vector3(0.6, 0.52, 0.36), kind: 'pil' });
      }
  }
  // o chão: lajes grandes
  for (let z = Z0; z > Z1; ) {
    const len = 0.9 + r() * 0.4;
    for (let x = -HW; x < HW - 0.05; ) {
      const w = Math.min(HW - x, 0.8 + r() * 0.5);
      blocks.push({ p: new THREE.Vector3(x + w / 2, -0.11, z - len / 2), n: new THREE.Vector3(0, 1, 0), q: qFrom(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)), s: new THREE.Vector3(w - 0.03, len - 0.03, 0.22), kind: 'floor' });
      x += w;
    }
    z -= len;
  }

  // ══ O QUANTO CADA BLOCO JÁ SE DESFEZ (0 = inteiro; 0,25 a 0,6 = soltando, com o símbolo aparecendo; acima = já é só o símbolo no ar) ══
  const sm = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const dissolve = (b: Block) => {
    const p = b.p;
    const nz = fbm(p.x * 0.7, p.y * 0.7, p.z * 0.35, 77, 3) * 0.5;
    let d: number;
    // (o ruído e a altura pesam mais onde a dissolução já chegou: perto de quem olha, a galeria fica inteira)
    const base = FASE === 1 ? sm(-1, -15, p.z) : sm(1.5, -8.5, p.z);
    d = base * (FASE === 1 ? 1.1 : 1.25) + nz * (0.2 + 0.6 * base) + (p.y / 5) * 0.25 * base + (FASE === 2 ? 0.04 : 0);
    if (b.kind === 'floor') d -= FASE === 1 ? 0.35 : 0.2;
    if (b.kind === 'rib' || b.kind === 'pil') d -= 0.12; // a pedra lavrada segura mais
    // as ILHAS que ficam: o chão em volta do braseiro; no 2º momento, um arco inteiro (o do z = -10) e o pé de duas pilastras
    if (b.kind === 'floor' && Math.hypot((p.x - BRAZ.x) * 1.2, p.z - BRAZ.z) < 2.0) d -= 0.8;
    if (FASE === 2 && b.kind === 'rib' && Math.abs(p.z + 10) < 0.1) d -= 0.75;
    if (FASE === 2 && b.kind === 'pil' && p.y < 1.2 && (Math.abs(p.z + 6) < 0.1 || Math.abs(p.z + 14) < 0.1)) d -= 0.9;
    return d;
  };

  // ══ A PEDRA (o que ainda é pedra: inteira ou soltando) ══
  // (no 2º momento a pedra lembrada já perdeu a cor: o mesmo bloco em cinza)
  const gray = (c: [number, number, number]): [number, number, number] => (FASE === 1 ? c : [(c[0] + c[1] + c[2]) / 3, (c[0] + c[1] + c[2]) / 3, (c[0] + c[1] + c[2]) / 3 + 2]);
  const texWall = blockTexture(911, gray([98, 80, 72]));
  const texDressed = blockTexture(913, gray([124, 106, 92]));
  const texFloor = blockTexture(915, gray([84, 70, 64]));
  const glyphs = glyphAtlas(WORDS, { ink: CAL, halo: HALO, thick: 3 });
  const quads: GlyphQuad[] = [];
  const quadsOnStone: GlyphQuad[] = [];
  const byMat = new Map<THREE.Texture, { m: THREE.Matrix4; c: THREE.Color }[]>();
  const push = (t: THREE.Texture, m: THREE.Matrix4, c: THREE.Color) => {
    if (!byMat.has(t)) byMat.set(t, []);
    byMat.get(t)!.push({ m, c });
  };
  const center = new THREE.Vector3(0, 1.7, -35.5); // para onde a frase vai (o motor não desenha além de 40 m)
  if (o.mover) moverCasa(kit, blocks, upd, { texWall, texDressed, texFloor, glyphs, center, r, P: o.P, cam: o.cam });
  else {
  for (const b of blocks) {
    const d = dissolve(b);
    const tex = b.kind === 'floor' ? texFloor : b.kind === 'rib' || b.kind === 'pil' ? texDressed : texWall;
    const tint = 0.9 + r() * 0.18;
    if (d < 0.25) {
      push(tex, new THREE.Matrix4().compose(b.p, b.q, b.s), new THREE.Color(tint, tint, tint));
      // as JUNTAS que acordam (só perto da frente da dissolução): um símbolo raso aparece na face, ainda preso na pedra
      if (d > 0.13 && r() < 0.6 && b.kind !== 'floor') quadsOnStone.push({ p: b.p.clone().addScaledVector(b.n, b.s.z / 2 + 0.012), n: b.n.clone(), s: Math.min(b.s.x, b.s.y) * 0.92, uv: glyphs.uv(Math.floor(r() * 999)), bob: 0 });
      continue;
    }
    if (d < 0.6) {
      // SOLTANDO: sai da parede para dentro, gira um pouco, escurece; o símbolo já está na face
      const k = (d - 0.25) / 0.35;
      const p = b.p.clone().addScaledVector(b.n, k * (0.25 + r() * 0.9)).add(new THREE.Vector3(0, 0, -k * r() * 0.8));
      const q = b.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * k * 0.9, (r() - 0.5) * k * 0.9, (r() - 0.5) * k * 0.9)));
      const sc = b.s.clone().multiplyScalar(1 - k * 0.25);
      push(tex, new THREE.Matrix4().compose(p, q, sc), new THREE.Color(tint * (1 - k * 0.35), tint * (1 - k * 0.35), tint * (1 - k * 0.3)));
      const nn = b.n.clone().applyQuaternion(q.clone().multiply(b.q.clone().invert()));
      quadsOnStone.push({ p: p.clone().addScaledVector(nn, (sc.z / 2) + 0.015), n: nn, s: Math.min(sc.x, sc.y) * 0.95, uv: glyphs.uv(Math.floor(r() * 999)), bob: 0 });
      continue;
    }
    // JÁ É SÓ O SÍMBOLO: no ar, saindo do lugar da pedra para o meio da galeria e para o fundo (para o centro); vira-se um pouco para quem olha
    const k = Math.min(1, (d - 0.6) / 0.7);
    const toAxis = new THREE.Vector3(0, 1.7, b.p.z).sub(b.p).multiplyScalar(k * (0.35 + r() * 0.35));
    const toCenter = center.clone().sub(b.p).multiplyScalar(k * k * (0.02 + r() * 0.06));
    // (de longe, um símbolo pequeno vira ruído no pixel: quanto mais fundo, menos deles ficam no ar)
    if (r() < sm(-9, -17, b.p.z) * 0.93) continue;
    const p = b.p.clone().add(toAxis).add(toCenter);
    const n = b.n.clone().lerp(new THREE.Vector3(0, 0, 1), 0.45 + k * 0.3).normalize();
    if (p.distanceTo(new THREE.Vector3(0.35, 1.6, 2.2)) < 2.6) continue;
    quads.push({ p, n, s: Math.min(0.46, Math.min(b.s.x, b.s.y) * (0.95 - k * 0.3)), roll: (r() - 0.5) * k * 0.6, uv: glyphs.uv(Math.floor(r() * 999)), bob: 0.03 + k * 0.06 });
  }
  const unit = new THREE.BoxGeometry(1, 1, 1);
  for (const [tex, list] of byMat) {
    const im = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ map: tex }), list.length);
    list.forEach((it, i) => {
      im.setMatrixAt(i, it.m);
      im.setColorAt(i, it.c);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.userData.noCollide = true; // (a pedra da Casa se desfazendo: os blocos soltos cruzam o caminho e viram símbolo; as paredes de pé são os `rects`)
    kit.add(im);
  }
  // o símbolo na face da pedra: a cal da escrita comum, com luz (é talhado ainda; não brilha sozinho)
  if (quadsOnStone.length) {
    const g = glyphCloud(quadsOnStone, glyphs.tex, 0xffffff, 1);
    (g.material as THREE.MeshBasicMaterial).color.setRGB(0.62, 0.6, 0.56);
    g.userData.noCollide = true; // (escrita: não é sólido)
    kit.group.add(g);
  }
  // os símbolos soltos no ar (brilham: são escrita da Casa, já sem pedra)
  if (quads.length) {
    const g = glyphCloud(quads, glyphs.tex, 0xffffff, 1);
    g.userData.noCollide = true; // (os símbolos no ar: não é sólido)
    kit.group.add(g);
  }

  }
  // ══ ATRÁS DA PEDRA: AS LINHAS DA SENTENÇA (a parede era escrita) ══
  const strips = LINES.map((l, i) => glyphStrip([l, LINES[(i + 3) % LINES.length]], { ink: CAL, halo: HALO, thick: 2, fade: 0.08, seed: 930 + i }));
  const zA = Z0 - 0.2;
  const len = zA - Z1 - 0.2;
  const dirZ = new THREE.Vector3(0, 0, -1);
  let si = 0;
  const BEHIND = FASE === 1 ? 0xbdbab2 : 0x9a9894; // (as linhas de trás um pouco mais apagadas que os símbolos soltos: o olho vai ao que se mexe)
  for (const side of [-1, 1])
    for (let y = 0.25; y < SPR; y += 0.42) kit.group.add(stripMesh(strips[si++ % strips.length], new THREE.Vector3(side * (HW + 0.5), y, zA), dirZ, new THREE.Vector3(-side, 0, 0), len, 0.3, { offset: r(), color: BEHIND }));
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * (i + 0.5)) / 12;
    const rr = HW + 0.5;
    kit.group.add(stripMesh(strips[si++ % strips.length], new THREE.Vector3(-Math.cos(a) * rr, SPR + Math.sin(a) * rr, zA), dirZ, new THREE.Vector3(Math.cos(a), -Math.sin(a), 0), len, 0.3, { offset: r(), color: BEHIND }));
  }
  for (let x = -HW + 0.3; x < HW; x += 0.46) kit.group.add(stripMesh(strips[si++ % strips.length], new THREE.Vector3(x, -0.3, zA), dirZ, new THREE.Vector3(0, 1, 0), len, 0.3, { offset: r(), color: BEHIND }));

  // ══ O FUNDO: as linhas de trás não acabam com a galeria: seguem retas para o escuro e se juntam lá longe, no centro (a perspectiva as junta;
  // a névoa as apaga). No 2º momento, a do meio do chão é DOURADA: a Casa lendo em voz alta a frase que vai para o centro ══
  {
    const far = FASE === 2 ? 17 : 15;
    let k = 0;
    for (const side of [-1, 1])
      for (let y = 0.25; y < SPR; y += 0.84) kit.group.add(stripMesh(strips[k++ % strips.length], new THREE.Vector3(side * (HW + 0.5), y, Z1 + 0.2), dirZ, new THREE.Vector3(-side, 0, 0), far, 0.3, { offset: r(), color: BEHIND }));
    for (let i = 1; i < 12; i += 2) {
      const a = (Math.PI * (i + 0.5)) / 12;
      const rr = HW + 0.5;
      kit.group.add(stripMesh(strips[k++ % strips.length], new THREE.Vector3(-Math.cos(a) * rr, SPR + Math.sin(a) * rr, Z1 + 0.2), dirZ, new THREE.Vector3(Math.cos(a), -Math.sin(a), 0), far, 0.3, { offset: r(), color: BEHIND }));
    }
    if (FASE === 2) {
      // a LINHA QUE A CASA LÊ AGORA: uma só, inteira e legível no meio do redemoinho, atravessada na galeria, dourada (a escrita acesa)
      const gl = glyphStrip([LINES[0]], { ink: '#fff1c8', halo: 'rgba(255,214,120,A)', thick: 3, seed: 951 });
      const w = gl.units * 0.4;
      kit.group.add(stripMesh(gl, new THREE.Vector3(-w / 2 + 0.2, 2.45, -6.4), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), w, 0.4, { color: 0xffc85a }));
      kit.light(0.2, 2.4, -6.0, 0xffc870, 8).range = 4;
    }
  }
  // o ponto de luz do centro
  // (o ponto e o fundo preto não são sólidos: são a luz lá longe e o escuro atrás dela, aonde ninguém chega andando)
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.45, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
  sun.position.copy(center);
  sun.userData.noCollide = true;
  kit.group.add(sun);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  back.position.set(0, 4, center.z - 2);
  back.userData.noCollide = true;
  kit.group.add(back);

  // ══ A LUZ: o braseiro (o fogo fica) e a luz branca da escrita, mais forte onde a Casa já é só frase ══
  const braz = makeBrazier(kit, ctx, BRAZ.x, BRAZ.z, true, 1, 0, 1.9, 0.75);
  const lights: { e: ReturnType<Kit['light']>; k: number }[] = [];
  for (const [x, y, z, k] of FASE === 1 ? [[0, 2.6, -15, 10], [0, 3.4, -21, 16], [0, 2.2, -25, 18]] : [[0, 2.6, -2, 8], [0.4, 3.2, -6, 12], [-0.3, 2.4, -13, 14], [0, 2.2, -20, 18], [0, 2.2, -25, 20]]) {
    const e = kit.light(x, y, z, 0xece8dc, k);
    e.range = 8;
    lights.push({ e, k });
  }

  return {
    update(dt: number, t: number) {
      braz.update(t);
      for (const f of upd) f(dt, t);
    },
    braz,
    sun,
    back,
    lights,
    center,
  };
}

// ══ A CASA SE DESFAZENDO EM MOVIMENTO (&mover=1) ══
// A mesma regra dos dois momentos parados, com o avanço `P` no lugar da fase: a frente da dissolução vem do fundo para quem olha; cada bloco
// segue o caminho de sempre (inteiro → as juntas acordam → solta, gira e escurece com o símbolo na face → só o símbolo no ar), e o símbolo, depois
// de ir para o meio da galeria, continua voando para o centro e some lá. O sorteio de cada bloco é fixo (nada pisca de um quadro para o outro).
function moverCasa(
  kit: Kit,
  blocks: Block[],
  upd: ((dt: number, t: number) => void)[],
  o: { texWall: THREE.Texture; texDressed: THREE.Texture; texFloor: THREE.Texture; glyphs: ReturnType<typeof glyphAtlas>; center: THREE.Vector3; r: () => number; P?: (t: number) => number; cam?: () => THREE.Vector3 | null },
) {
  const { r, center, glyphs } = o;
  const sm = (a: number, b: number, x: number) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  const R = blocks.map((b) => ({
    nz: fbm(b.p.x * 0.7, b.p.y * 0.7, b.p.z * 0.35, 77, 3) * 0.5,
    tint: 0.9 + r() * 0.18,
    out: 0.25 + r() * 0.9,
    back: r() * 0.8,
    eu: [r() - 0.5, r() - 0.5, r() - 0.5],
    gS: Math.floor(r() * 999),
    gA: Math.floor(r() * 999),
    joint: r() < 0.6,
    ax: 0.35 + r() * 0.35,
    ce: 0.02 + r() * 0.06,
    cull: r(),
    roll: r() - 0.5,
    lag: r() * 0.25,
  }));
  const dAt = (b: Block, i: number, P: number) => {
    const p = b.p;
    const q = Math.min(1, P);
    const base = sm(-1 + 2.5 * P, -15 + 6.5 * P, p.z);
    let d = base * (1.1 + 0.15 * q) + R[i].nz * (0.2 + 0.6 * base) + (p.y / 5) * 0.25 * base + 0.04 * q - R[i].lag * base * 0.3;
    if (b.kind === 'floor') d -= 0.35 - 0.15 * q;
    if (b.kind === 'rib' || b.kind === 'pil') d -= 0.12;
    if (b.kind === 'floor' && Math.hypot((p.x - BRAZ.x) * 1.2, p.z - BRAZ.z) < 2.0) d -= 0.8;
    if (b.kind === 'rib' && Math.abs(p.z + 10) < 0.1) d -= 0.75 * q;
    if (b.kind === 'pil' && p.y < 1.2 && (Math.abs(p.z + 6) < 0.1 || Math.abs(p.z + 14) < 0.1)) d -= 0.9 * q;
    return d;
  };
  // a pedra: uma malha por textura, um lugar por bloco (o que já virou símbolo fica com tamanho zero)
  const texOf = (b: Block) => (b.kind === 'floor' ? o.texFloor : b.kind === 'rib' || b.kind === 'pil' ? o.texDressed : o.texWall);
  const groups = new Map<THREE.Texture, { im: THREE.InstancedMesh; idx: number[] }>();
  blocks.forEach((b, i) => {
    const t = texOf(b);
    if (!groups.has(t)) groups.set(t, { im: null as unknown as THREE.InstancedMesh, idx: [] });
    groups.get(t)!.idx.push(i);
  });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  for (const [tex, g] of groups) {
    g.im = new THREE.InstancedMesh(unit, new THREE.MeshLambertMaterial({ map: tex }), g.idx.length);
    g.im.frustumCulled = false;
    g.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    g.im.userData.noCollide = true; // (a pedra se desfazendo: os blocos soltos cruzam o caminho e viram símbolo; as paredes de pé são os `rects` de quem monta)
    kit.group.add(g.im);
  }
  // os símbolos: duas nuvens de quadrados reescritas a cada quadro (os da face da pedra, com luz baixa; os do ar, acesos)
  const N = blocks.length;
  const dummy: GlyphQuad[] = [{ p: new THREE.Vector3(), n: new THREE.Vector3(0, 0, 1), s: 0, uv: [0, 0, 0, 0], bob: 0 }];
  const mkCloud = (bob: boolean) => {
    const quads = Array.from({ length: N }, () => ({ ...dummy[0], p: new THREE.Vector3(), bob: bob ? 0.05 : 0 }));
    const m = glyphCloud(quads, glyphs.tex, 0xffffff, 1);
    (m.geometry.attributes.position as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    m.userData.noCollide = true; // (escrita: não é sólido)
    kit.group.add(m);
    return m;
  };
  const onStone = mkCloud(false);
  (onStone.material as THREE.MeshBasicMaterial).color.setRGB(0.62, 0.6, 0.56);
  const inAir = mkCloud(true);
  const up = new THREE.Vector3();
  const right = new THREE.Vector3();
  const Rr = new THREE.Vector3();
  const Uu = new THREE.Vector3();
  const write = (m: THREE.Mesh, k: number, p: THREE.Vector3 | null, n?: THREE.Vector3, s = 0, roll = 0, uv?: [number, number, number, number]) => {
    const pos = m.geometry.attributes.position as THREE.BufferAttribute;
    const uva = m.geometry.attributes.uv as THREE.BufferAttribute;
    if (!p || !n || !uv || s <= 0) {
      for (let j = 0; j < 4; j++) pos.setXYZ(k * 4 + j, 0, -50, 0);
      return;
    }
    const nn = n.clone().normalize();
    up.set(0, 1, 0);
    if (Math.abs(nn.y) > 0.95) up.set(0, 0, -1);
    right.crossVectors(up, nn).normalize();
    up.crossVectors(nn, right).normalize();
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);
    Rr.copy(right).multiplyScalar(cr).addScaledVector(up, sr);
    Uu.copy(up).multiplyScalar(cr).addScaledVector(right, -sr);
    const h = s / 2;
    const C = [[-h, -h], [h, -h], [h, h], [-h, h]];
    const UV = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]];
    for (let j = 0; j < 4; j++) {
      pos.setXYZ(k * 4 + j, p.x + Rr.x * C[j][0] + Uu.x * C[j][1], p.y + Rr.y * C[j][0] + Uu.y * C[j][1], p.z + Rr.z * C[j][0] + Uu.z * C[j][1]);
      uva.setXY(k * 4 + j, UV[j][0], UV[j][1]);
    }
  };
  const M = new THREE.Matrix4();
  const Z = new THREE.Matrix4().makeScale(0, 0, 0);
  const Q = new THREE.Quaternion();
  const E = new THREE.Euler();
  const pp = new THREE.Vector3();
  const cam = new THREE.Vector3();
  const slot = new Map<number, [THREE.InstancedMesh, number]>();
  for (const [, g] of groups) g.idx.forEach((bi, k) => slot.set(bi, [g.im, k]));
  const col = new THREE.Color();
  let lastP = -1;
  const lastCam = new THREE.Vector3(1e9, 0, 0);
  upd.push((_dt, t) => {
    const G = globalThis as Record<string, unknown>;
    const C = import.meta.env.DEV ? (G.__casaFrase as { p?: number } | undefined) : undefined;
    const P = o.P ? o.P(t) : C?.p != null ? C.p : Math.min(1.6, ((t % 16) / 14) * 1.6);
    const tc = import.meta.env.DEV ? (G.__trailerCam as { p: number[] } | undefined) : undefined;
    // (o olho: quem monta a galeria diz onde ele está; senão a câmera do trailer ou o ponto do quadro)
    const oc = o.cam?.();
    if (oc) cam.copy(oc);
    else if (tc) cam.fromArray(tc.p);
    else cam.set(0.35, 1.6, 2.2);
    const moved = cam.distanceToSquared(lastCam) > 0.0025;
    if (Math.abs(P - lastP) < 1e-5 && !tc && !moved) return;
    lastP = P;
    lastCam.copy(cam);
    blocks.forEach((b, i) => {
      const rr = R[i];
      const d = dAt(b, i, P);
      const [im, k] = slot.get(i)!;
      write(onStone, i, null);
      write(inAir, i, null);
      if (d < 0.25) {
        im.setMatrixAt(k, M.compose(b.p, b.q, b.s));
        im.setColorAt(k, col.setRGB(rr.tint, rr.tint, rr.tint));
        if (d > 0.13 && rr.joint && b.kind !== 'floor') {
          pp.copy(b.p).addScaledVector(b.n, b.s.z / 2 + 0.012);
          write(onStone, i, pp, b.n, Math.min(b.s.x, b.s.y) * 0.92 * sm(0.13, 0.17, d), 0, glyphs.uv(rr.gS));
        }
        return;
      }
      if (d < 0.6) {
        const kk = (d - 0.25) / 0.35;
        pp.copy(b.p).addScaledVector(b.n, kk * rr.out);
        pp.z -= kk * rr.back;
        Q.copy(b.q).multiply(new THREE.Quaternion().setFromEuler(E.set(rr.eu[0] * kk * 0.9, rr.eu[1] * kk * 0.9, rr.eu[2] * kk * 0.9)));
        const sc = b.s.clone().multiplyScalar(1 - kk * 0.25);
        im.setMatrixAt(k, M.compose(pp, Q, sc));
        im.setColorAt(k, col.setRGB(rr.tint * (1 - kk * 0.35), rr.tint * (1 - kk * 0.35), rr.tint * (1 - kk * 0.3)));
        const nn = b.n.clone().applyQuaternion(Q.clone().multiply(b.q.clone().invert()));
        write(onStone, i, pp.clone().addScaledVector(nn, sc.z / 2 + 0.015), nn, Math.min(sc.x, sc.y) * 0.95, 0, glyphs.uv(rr.gS));
        return;
      }
      im.setMatrixAt(k, Z);
      // só o símbolo: para o meio da galeria, depois para o centro, e some lá
      const kk = (d - 0.6) / 0.7;
      if (rr.cull < sm(-9, -17, b.p.z) * 0.93) return;
      const k1 = Math.min(1, kk);
      const fly = Math.min(1, k1 * k1 * rr.ce + Math.max(0, kk - 1) ** 2 * 0.55);
      if (fly > 0.93) return;
      pp.set(0, 1.7, b.p.z).sub(b.p).multiplyScalar(k1 * rr.ax).add(b.p);
      pp.lerp(center, fly);
      if (pp.distanceTo(cam) < 1.4) return;
      const n = b.n.clone().lerp(new THREE.Vector3(0, 0, 1), 0.45 + k1 * 0.3).normalize();
      const s = Math.min(0.46, Math.min(b.s.x, b.s.y) * (0.95 - k1 * 0.3)) * (1 - fly * 0.6);
      write(inAir, i, pp, n, s, rr.roll * k1 * 0.6 + Math.max(0, kk - 1) * rr.roll * 2, glyphs.uv(rr.gA));
    });
    for (const [, g] of groups) {
      g.im.instanceMatrix.needsUpdate = true;
      if (g.im.instanceColor) g.im.instanceColor.needsUpdate = true;
    }
    for (const m of [onStone, inAir]) {
      m.geometry.attributes.position.needsUpdate = true;
      m.geometry.attributes.uv.needsUpdate = true;
    }
  });
}
