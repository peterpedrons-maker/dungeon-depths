// A SALA-QUADRO DE ESTILO DO CAPÍTULO 6 · ATRAVESSAR (?vitrine=cap6; docs/cap6/arte.md). FORA da lista de salas do jogo: sem puzzle, nada
// salvo, nenhum furo. É só o quadro.
// O LUGAR: "a casca do centro". Fendas entre LÂMINAS de rocha finas como página, altas de perder de vista, que não foram feitas por mão
// nenhuma: lascas que a Casa soltou de si mesma. Não há fogo, não há céu, não há ninguém. A única luz é a ESCRITA: linhas brancas que correm
// pelas lâminas como estratos, como se a rocha, tão perto do centro, já fosse feita de frase. A pedra é cinza sem cor; o branco da escrita
// manda (DIRECAO_DE_ARTE.md §9).
// O CAMINHO DO OLHO: perspectiva de um ponto só, a fenda que se estreita lá no fundo, onde uma lâmina atravessada corta o caminho e a escrita
// fica mais forte (para onde se vai); as linhas das lâminas, que se inclinam para dentro, levam o olho para lá e para cima.
// (As linhas escritas são as cinco primeiras da acusação, HISTORIA.md Parte C, já do narrador; aqui só para ver o desenho e a luz.)
import * as THREE from 'three';
import { Kit } from '../kit';
import { dustTexture, glyphStrip, rng, rockGeo, stripMesh, strataTexture, usePalette } from '../fundo';
import type { Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

const CLARA = import.meta.env.DEV && new URLSearchParams(location.search).has('clara');
const LINES = [
  ['voce', 'acender', 'casa', 'boato'],
  ['pena', 'igual', 'crime', 'boato'],
  ['voce', 'acender', 'denovo', 'boato'],
  ['trocar', 'alguem', 'voce', 'boato'],
  ['sentenca', 'seguir', 'fogo', 'boato'],
];
const INK = '#f4f0e4';
const HALO = 'rgba(240,236,224,A)';

export function buildCap6Estilo(_ctx: Ctx): Room {
  usePalette(6);
  const kit = new Kit('crypt');
  const rect: Rect[] = [];
  const r = rng(601);

  // a rocha das lâminas: cinza neutro, clivada em veios verticais finos (a lâmina se solta assim), quase sem textura
  const bladeTex = strataTexture(611, [96, 96, 100], { bands: 2, veins: 1, vertical: true, speck: 0.01 });
  const BLADE = new THREE.MeshLambertMaterial({ map: bladeTex });
  const dust = dustTexture(613, [92, 92, 94]);
  dust.repeat.set(1, 1);

  // ══ O CHÃO: pó fino que assentou (ninguém pisou), entre as lâminas ══
  {
    const g = new THREE.PlaneGeometry(30, 60);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 15, uv.getY(i) * 30);
    const floor = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: dust }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, -20);
    kit.add(floor);
  }

  // ══ AS LÂMINAS ══
  // cada lado: duas ou três camadas de lâminas escalonadas; as de dentro inclinam para o meio (no alto a fenda quase fecha), as de fora são
  // mais altas e mais retas. `faceX` = onde fica a face que olha para o caminho (é nela que a escrita corre)
  interface Blade { x: number; z: number; len: number; h: number; th: number; yaw: number; lean: number; side: number; faceX: number }
  const blades: Blade[] = [];
  const W0 = 1.25; // a meia largura do caminho no chão
  for (const side of [-1, 1]) {
    // a camada de DENTRO: lâminas soltas, com vãos entre elas (por eles se vê a camada de trás); inclinam para o meio
    let z = side < 0 ? 1.2 : 2.2;
    while (z > -33) {
      const len = 3.6 + r() * 3.4;
      const x = side * (W0 + 0.12 + r() * 0.3);
      const th = 0.16 + r() * 0.14;
      const h = 12 + r() * 7;
      blades.push({ x, z: z - len / 2, len, h, th, yaw: (r() - 0.5) * 0.16, lean: -side * (0.9 + r() * 1.5), side, faceX: x - side * (th / 2) });
      z -= len + 0.6 + r() * 1.1;
    }
    // a camada de TRÁS: mais altas, mais retas, viradas um pouco (as quinas finas aparecem nos vãos)
    z = 4;
    while (z > -36) {
      const len = 6 + r() * 5;
      const x = side * (W0 + 1.35 + r() * 0.6);
      const th = 0.22 + r() * 0.16;
      const h = 20 + r() * 9;
      blades.push({ x, z: z - len / 2, len, h, th, yaw: side * (0.02 + r() * 0.07), lean: -side * (0.2 + r() * 0.5), side, faceX: x - side * (th / 2) });
      z -= len * 0.8;
    }
  }
  // a lâmina ATRAVESSADA no fundo, com a fenda estreita por onde o caminho segue
  const XZ = -31;
  blades.push({ x: -2.6, z: XZ, len: 4.2, h: 24, th: 0.45, yaw: Math.PI / 2 + 0.06, lean: 0.4, side: 0, faceX: 0 });
  blades.push({ x: 2.75, z: XZ - 0.4, len: 4.6, h: 24, th: 0.45, yaw: Math.PI / 2 - 0.05, lean: -0.5, side: 0, faceX: 0 });
  // fundo de tudo: escuro
  const back = new THREE.Mesh(new THREE.PlaneGeometry(10, 30), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  back.position.set(0, 12, XZ - 7);
  kit.group.add(back);
  // ALÉM DA FENDA: uma parede inteira de escrita (o que se vê pela fresta é só linha sobre linha; é para lá que se vai)
  {
    const wall = LINES.map((l, i) => glyphStrip([l, LINES[(i + 2) % LINES.length]], { ink: INK, halo: HALO, thick: 2, fade: 0.1, seed: 690 + i }));
    for (let k = 0; k < 16; k++) kit.group.add(stripMesh(wall[k % wall.length], new THREE.Vector3(-3, 0.5 + k * 0.42, XZ - 6.9), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), 6, 0.3, { offset: k * 0.37 }));
  }
  for (const [i, b] of blades.entries()) {
    const g = rockGeo(b.th, b.h, b.len, { seed: 620 + i, amp: 0.07, freq: 0.5, seg: 8, lean: b.lean, tile: 2 });
    const m = new THREE.Mesh(g, BLADE);
    m.position.set(b.x, b.h / 2 - 0.3, b.z);
    m.rotation.y = b.yaw;
    kit.add(m);
    if (b.side) rect.push([Math.min(b.x, b.faceX) - 0.2, b.z - b.len / 2, Math.max(b.x, b.faceX) + 0.2, b.z + b.len / 2]);
  }
  // as LASCAS caídas de uma lâmina que quebrou (a lâmina é fina: quebra), no pé dela, à esquerda; uma ainda com um pedaço de linha
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(rockGeo(0.25, 0.9 + r() * 1.2, 0.6 + r() * 0.8, { seed: 680 + i, amp: 0.05, freq: 1 }), BLADE);
    m.position.set(-W0 + 0.25 + r() * 0.5, 0.15, -14 - i * 0.7 - r() * 0.4);
    m.rotation.set(Math.PI / 2 - 0.2 + r() * 0.4, r() * 3, r() * 0.6);
    kit.add(m);
  }

  // ══ A ESCRITA É A LUZ: as linhas brancas nas faces das lâminas que olham para o caminho ══
  const strips = LINES.map((l, i) => glyphStrip([l, l], { ink: INK, halo: HALO, thick: 2, fade: 0.15 + (i % 3) * 0.1, seed: 650 + i }));
  const dimStrips = LINES.map((l, i) => glyphStrip([l], { ink: '#bdb9ae', thick: 2, fade: 0.5, seed: 660 + i }));
  let li = 0;
  const lights: [number, number, number][] = [];
  for (const b of blades) {
    if (!b.side) continue;
    // a face de dentro, num ponto do meio da lâmina: as linhas correm ao longo dela (na direção do comprimento), em duas ou três alturas
    const n = new THREE.Vector3(-b.side, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), b.yaw);
    const dir = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), b.yaw);
    const heights = [0.9 + r() * 0.5, 2.3 + r() * 0.8, 4.4 + r() * 2, 8 + r() * 3].filter(() => r() < 0.8);
    for (const y of heights) {
      // a lâmina inclina: no alto a face está mais para dentro
      const t = (y + 0.3) / b.h;
      const lean = b.lean * t * t;
      const a = new THREE.Vector3(b.faceX + lean - b.side * 0.03, y, b.z).addScaledVector(dir, -b.len / 2 + 0.3 + r() * 0.6);
      const len = b.len - 0.9 - r() * 1.2;
      const hh = y > 6 ? 0.44 : 0.3;
      const far = y > 3.5;
      const st = far && r() < 0.5 ? dimStrips[li % LINES.length] : strips[li % LINES.length];
      kit.group.add(stripMesh(st, a, dir, n, len, hh, { offset: r() }));
      if (y < 3.2 && b.z > -30 && b.th < 0.31 && !lights.some((q) => Math.abs(q[2] - b.z) < 2.5 && Math.sign(q[0]) === b.side)) lights.push([a.x + n.x * 0.9 + dir.x * len * 0.5, y, a.z + n.z * 0.9 + dir.z * len * 0.5]);
      li++;
    }
  }
  // as linhas da lâmina atravessada, no fundo: mais fortes, de um lado ao outro da fenda (é para lá que se vai)
  for (const [k, y] of [1.3, 2.2, 3.4, 5.2].entries()) {
    const st = strips[(k + 2) % LINES.length];
    kit.group.add(stripMesh(st, new THREE.Vector3(-4.4, y, XZ + 0.32), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), 3.4, 0.34, { offset: k * 0.3 }));
    kit.group.add(stripMesh(st, new THREE.Vector3(1.0, y + 0.1, XZ - 0.08), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), 3.6, 0.34, { offset: k * 0.5 + 0.2 }));
  }
  // a luz da escrita: branca, fraca, curta (a pedra só clareia perto das linhas); as mais perto do jogador o motor acende de verdade
  for (const [x, y, z] of lights) {
    const e = kit.light(x, y, z, 0xe6e2d6, 5);
    e.range = 4.5;
  }
  const far = kit.light(0, 2.2, XZ + 1.6, 0xf0ece0, 60);
  far.range = 10;

  kit.bake();
  kit.group.userData.ownShadows = false;

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__estilo = () => ({
      quadro: { p: [0.15, 1.6, 2.0], t: [0.0, 4.6, -30], fov: 62 },
      alto: { p: [0.0, 1.6, -6], t: [0, 9, -24], fov: 62 },
    });
  }

  return {
    chapter: 6,
    name: 'Quadro de estilo · Capítulo 6',
    subtitle: T('A casca do centro.', 'The shell of the center.', 'La cáscara del centro.'),
    theme: 'crypt',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: XZ,
    entranceZ: 3,
    start: new THREE.Vector3(0, 0, 2),
    startYaw: 0,
    fog: CLARA ? { color: '#050506', near: 100, far: 300 } : { color: '#050506', near: 14, far: 70 },
    ambient: CLARA ? { color: 0xffffff, intensity: 2.5 } : { color: 0x8a8a90, intensity: 0.32 },
    boxes: [...kit.boxes],
    rects: () => [...rect, [-3, 3, 3, 5]],
    clampDie() {},
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
    },
    reset() {},
    dispose() {},
  };
}
