// A SALA-QUADRO DE ESTILO DO CAPÍTULO 5 · DESLIZAR (?vitrine=cap5; docs/cap5/arte.md). FORA da lista de salas do jogo: sem puzzle, nada salvo,
// nenhum furo. É só o quadro: como o capítulo se vê.
// O LUGAR: "o abismo polido". Perto do centro do dado a Casa já não foi construída nem escavada: foi GASTA. Algo escorregou por aqui por tanto
// tempo que a rocha ficou lisa como um espelho. Fica-se de pé no alto de um tobogã natural (a calha polida, com os dois sulcos de quem desceu
// por ela mil vezes: os trilhos da face), que desce em curva até um lago parado e preto, que espelha tudo. Do outro lado, numa laje lisa, um
// braseiro aceso e, de pé ao lado dele, o Escrivão (a coisa de mais cor do quadro, sem fazer nada). Atrás, a fenda por onde se segue, com o
// título a giz já escrito em cima (os autos já escritos, HISTORIA.md F5 s4). As lâminas de rocha polida sobem do lago como dedos.
// O CAMINHO DO OLHO: as bordas da calha levam para baixo e para a esquerda, a curva devolve o olho para a direita, o lago devolve o fogo de
// cabeça para baixo; o fogo e ela estão no terço direito, a fenda escura logo atrás.
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { Kit } from '../kit';
import { makeBrazier } from '../brazier';
import { makeScribeRig } from '../scribeRig';
import { adoptLayers } from '../models';
import { fbm, pxTex, rng, rockGeo, strataTexture, usePalette, worldUV } from '../fundo';
import type { Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

// (?clara=1, só para conferir a montagem: tudo iluminado e sem névoa)
const CLARA = import.meta.env.DEV && new URLSearchParams(location.search).has('clara');
const POOL_Y = -8.3; // o espelho d'água
const SLIDE_LEN = 19;
const DROP = 8;
const R = 1.45; // o raio da calha
const TH_MAX = (72 * Math.PI) / 180;
// a linha do fundo da calha (s de 0 a 1)
const slideAt = (s: number) => new THREE.Vector3(-4.0 * Math.sin(Math.PI * s) - 2.2 * s * s, -DROP * (1 - Math.pow(1 - Math.min(1, s * 1.04), 1.9)), -SLIDE_LEN * s);

// o material da rocha POLIDA: o brilho comprido da chama na pedra lisa (Phong, normais suaves); o tom é o violeta frio do capítulo
function polished(tex: THREE.Texture, color = 0xffffff, shine = 70, spec = 0x5a5070) {
  return new THREE.MeshPhongMaterial({ map: tex, color, shininess: shine, specular: spec });
}

// A CALHA POLIDA: um meio-tubo que desce em curva (o fundo liso, com os dois sulcos de quem desceu: os trilhos) e, dos dois lados, a borda
// arredondada e o barranco que cai para o escuro. Uma malha só, dois materiais (o de dentro, mais polido)
function slideGeo(seed: number) {
  const prof: [number, number, boolean][] = []; // (lateral, altura, dentro da calha)
  const LIP = R * (1 - Math.cos(TH_MAX));
  prof.push([-R - 2.6, -7.5, false], [-R - 1.5, LIP - 1.3, false], [-R - 0.75, LIP - 0.3, false], [-R - 0.25, LIP + 0.06, false]);
  const NT = 16;
  for (let i = 0; i <= NT; i++) {
    const th = -TH_MAX + (2 * TH_MAX * i) / NT;
    prof.push([R * Math.sin(th), R * (1 - Math.cos(th)), true]);
  }
  prof.push([R + 0.25, LIP + 0.06, false], [R + 0.75, LIP - 0.3, false], [R + 1.5, LIP - 1.3, false], [R + 2.6, -7.5, false]);
  const NS = 90;
  const pos: number[] = [];
  const uv: number[] = [];
  const idxIn: number[] = [];
  const idxOut: number[] = [];
  // a distância ao longo do perfil (u, em metros, com o fundo da calha em 0)
  const ud: number[] = [0];
  for (let j = 1; j < prof.length; j++) ud.push(ud[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
  const mid = ud[4 + NT / 2];
  let vAcc = 0;
  let prev = slideAt(0);
  for (let k = 0; k <= NS; k++) {
    const s = k / NS;
    const c = slideAt(s);
    if (k) vAcc += c.distanceTo(prev);
    prev = c;
    const t = slideAt(Math.min(1, s + 0.01)).sub(slideAt(Math.max(0, s - 0.01)));
    t.y = 0;
    t.normalize();
    const lat = new THREE.Vector3(-t.z, 0, t.x); // para a direita de quem desce
    for (let j = 0; j < prof.length; j++) {
      const [a, h, inside] = prof[j];
      // fora da calha a rocha é irregular (o barranco); dentro, lisa
      const nz = inside ? 0 : fbm(c.x * 0.5 + a * 0.3, h * 0.4, c.z * 0.5, seed, 3) * 0.5;
      const p = c.clone().addScaledVector(lat, a + nz * Math.sign(a)).add(new THREE.Vector3(0, h + (inside ? 0 : nz * 0.6), 0));
      pos.push(p.x, p.y, p.z);
      uv.push((ud[j] - mid) / 4 + 0.5, vAcc / 4);
    }
  }
  const W = prof.length;
  for (let k = 0; k < NS; k++)
    for (let j = 0; j < W - 1; j++) {
      const a = k * W + j;
      const b = a + 1;
      const c2 = a + W;
      const d = c2 + 1;
      const tgt = prof[j][2] && prof[j + 1][2] ? idxIn : idxOut;
      tgt.push(a, b, c2, b, d, c2);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex([...idxIn, ...idxOut]);
  geo.addGroup(0, idxIn.length, 0);
  geo.addGroup(idxIn.length, idxOut.length, 1);
  geo.computeVertexNormals();
  return geo;
}

// o fundo da calha: polido no sentido da descida (riscos compridos), com os DOIS SULCOS (os trilhos) a 0,4 m do meio, a borda clara de cada um
// pegando luz. 4 m por ladrilho, 32 px por metro
function slideTexture(seed: number) {
  const W = 128;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const img = g.createImageData(W, H);
  const r = rng(seed);
  const streak: number[] = [];
  for (let x = 0; x < W; x++) streak.push(0.9 + r() * 0.12 + Math.sin(x * 0.7) * 0.02);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const k = streak[x] * (0.97 + Math.sin((y / H) * Math.PI * 2 * 2 + x * 0.05) * 0.03);
      const i = (y * W + x) * 4;
      img.data[i] = 120 * k;
      img.data[i + 1] = 108 * k;
      img.data[i + 2] = 158 * k;
      img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  // os sulcos: escuro no meio, claro na borda de cima (o polimento de quem desceu)
  for (const off of [-0.4, 0.4]) {
    const x = Math.round(W / 2 + (off * W) / 4);
    g.fillStyle = '#16121f';
    g.fillRect(x - 1, 0, 3, H);
    g.fillStyle = '#8a80a8';
    g.fillRect(x - 2, 0, 1, H);
    g.fillRect(x + 2, 0, 1, H);
  }
  return pxTex(c);
}

export function buildCap5Estilo(ctx: Ctx): Room {
  usePalette(5);
  const kit = new Kit('crypt');
  kit.lively = true;
  const upd: ((dt: number, t: number) => void)[] = [];
  const rect: Rect[] = [];

  const rockTex = strataTexture(51, [112, 100, 150], { bands: 4, veins: 2 });
  const rockTex2 = strataTexture(57, [88, 78, 118], { bands: 6, veins: 1 });
  const ROCK = polished(rockTex, 0xffffff, 55);
  const ROCK2 = polished(rockTex2, 0xffffff, 40);
  const ROUGH = new THREE.MeshLambertMaterial({ map: rockTex2, color: 0xb8b0c8 });

  // ══ A CALHA (o marco da sala e a linha do olho) ══
  const st = slideTexture(53);
  const slide = new THREE.Mesh(slideGeo(55), [polished(st, 0xffffff, 90, 0x6a6090), ROCK2]);
  kit.add(slide);
  // a pedra que desceu e parou na boca da calha, já dentro d'água (uma esfera polida: o que desliza)
  {
    const e = slideAt(0.995);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.55, 18, 12), polished(rockTex, 0xd8d0e8, 110, 0x9088b0));
    ball.position.set(e.x + 0.6, POOL_Y + 0.38, e.z - 2.2);
    kit.add(ball);
  }
  // atrás de quem está no alto: a boca de onde a calha nasce (a rocha fecha por trás e por cima)
  for (const [x, y, z, w, h, d, sd] of [
    [0.4, 0.3, 6.4, 7.5, 4.2, 5.5, 61],
    [-5.2, 3.0, 2.2, 3.2, 9, 6, 62],
    [5.6, 3.2, 2.6, 3.2, 9, 6, 63],
  ] as const) {
    const m = new THREE.Mesh(rockGeo(w, h, d, { seed: sd, amp: 0.5, freq: 0.35, smooth: true, seg: 7 }), ROCK2);
    m.position.set(x, y, z);
    kit.add(m);
  }

  // ══ O LAGO-ESPELHO (de verdade: a cena se reflete nele, `Reflector`) ══
  const mirror = new Reflector(new THREE.PlaneGeometry(40, 28), { textureWidth: 512, textureHeight: 384, color: 0xa8a0cc, clipBias: 0.003 });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(-1, POOL_Y, -26);
  kit.group.add(mirror);
  // o fundo de verdade embaixo do espelho (se o reflexo falhar, o lago é só escuro)
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(40, 28), new THREE.MeshBasicMaterial({ color: 0x050409 }));
  bed.rotation.x = -Math.PI / 2;
  bed.position.set(-1, POOL_Y - 0.05, -26);
  kit.group.add(bed);
  // as pedras da margem, meio afundadas, lisas
  const r = rng(71);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const x = -1 + Math.cos(a) * (16 + r() * 3);
    const z = -24 + Math.sin(a) * (11 + r() * 2);
    if (z > -13) continue;
    const w = 2.5 + r() * 3;
    const m = new THREE.Mesh(rockGeo(w, 1.2 + r(), w * 0.7, { seed: 80 + i, amp: 0.35, freq: 0.6, smooth: true }), ROCK);
    m.position.set(x, POOL_Y + 0.1, z);
    m.rotation.y = r() * 3;
    kit.add(m);
  }

  // ══ AS PAREDES DA CAVERNA e AS LÂMINAS POLIDAS que sobem do lago ══
  const mass = (x: number, y: number, z: number, w: number, h: number, d: number, sd: number, o: Parameters<typeof rockGeo>[3] = {}, mat: THREE.Material = ROCK2) => {
    const m = new THREE.Mesh(rockGeo(w, h, d, { seed: sd, smooth: true, ...o }), mat);
    m.position.set(x, y, z);
    kit.add(m);
    return m;
  };
  // a parede da esquerda e a da direita (blocos enormes, um pouco virados), sumindo no escuro de cima
  for (let k = 0; k < 5; k++) {
    mass(-20 - (k % 2) * 2, POOL_Y + 11, -4 - k * 8, 6, 26, 10.5, 100 + k, { amp: 1.4, freq: 0.16, seg: 8, lean: 1.5 });
    mass(16 + (k % 2) * 1.5, POOL_Y + 11, -3 - k * 8, 6, 26, 10.5, 110 + k, { amp: 1.4, freq: 0.16, seg: 8, lean: -1.8 });
  }
  // o fundo, com a FENDA (o caminho segue por ela: o vão escuro entre dois blocos)
  const GAP = { x: 3.8, w: 2.4, z: -39.5 };
  mass(GAP.x - GAP.w / 2 - 7.5, POOL_Y + 12, GAP.z, 15, 30, 5, 120, { amp: 1.1, freq: 0.18, seg: 8 });
  mass(GAP.x + GAP.w / 2 + 6, POOL_Y + 12, GAP.z + 0.5, 12, 30, 5, 121, { amp: 1.1, freq: 0.18, seg: 8 });
  // a verga natural por cima da fenda (lisa: é onde o título foi escrito)
  {
    const lint = new THREE.Mesh(new THREE.BoxGeometry(GAP.w + 2.4, 2.2, 1.6, 4, 2, 1), ROCK);
    worldUV(lint.geometry, 2);
    lint.position.set(GAP.x, POOL_Y + 5.6, GAP.z + 1.6);
    kit.add(lint);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(GAP.w + 1, 5), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    back.position.set(GAP.x, POOL_Y + 2.4, GAP.z - 1.5);
    kit.group.add(back);
    // OS AUTOS JÁ ESCRITOS: o título a giz em cima da fenda (as palavras aqui são só para ver o lugar e o tamanho; o texto final é do narrador)
    kit.inscribe({ words: ['sentenca', 'seguir', 'fogo'], x: GAP.x, y: POOL_Y + 5.5, z: GAP.z + 2.42, nx: 0, nz: 1, size: 0.42, age: 0.15, seed: 501, chalk: true });
  }
  // a LAJE do outro lado (onde está o braseiro) e o degrau que desce para a água
  const SHELF_Y = POOL_Y + 0.75;
  mass(3.0, SHELF_Y - 1.2, -33.5, 10, 2.4, 6.5, 130, { amp: 0.25, freq: 0.4, seg: 7, flatBottom: true }, ROCK);
  const top = new THREE.Mesh(new THREE.CircleGeometry(4.2, 24), polished(rockTex, 0xcfc8e0, 80));
  top.rotation.x = -Math.PI / 2;
  top.scale.set(1.15, 0.72, 1);
  top.position.set(3.0, SHELF_Y + 0.01, -33.5);
  worldUV(top.geometry, 2);
  kit.add(top);
  // as LÂMINAS (dedos de rocha lisa, inclinados, gastos pelo que escorrega): os altos somem no escuro
  for (const [x, z, w, h, d, sd, lean, leanZ] of [
    [-8.5, -19, 1.6, 17, 4.2, 140, 1.8, -0.6],
    [-6.2, -31.5, 1.3, 19, 3.2, 141, -1.2, 0.4],
    [8.2, -21, 1.4, 16, 3.6, 142, -2.2, 0.3],
    [-12, -11, 1.8, 15, 4.5, 143, 1.0, 0],
    [10.4, -10, 1.5, 14, 3.4, 144, -1.4, -0.4],
    [-1.8, -37, 1.0, 18, 2.4, 145, 0.6, 0],
  ] as const) {
    const m = mass(x, POOL_Y - 1 + h / 2, z, w, h, d, sd, { amp: 0.45, freq: 0.32, seg: 9, taper: 0.55, lean, leanZ }, ROCK);
    m.rotation.y = (sd % 5) * 0.35;
  }
  // o teto (só para fechar: a névoa o come)
  if (!CLARA) mass(-1, POOL_Y + 27, -24, 50, 4, 56, 150, { amp: 2, freq: 0.12, seg: 6 }, ROUGH);

  // ══ A LUZ: muito escura; só o fogo, e o fogo desliza junto (o reflexo comprido na pedra polida e o espelho do lago) ══
  // o braseiro aceso na laje, do outro lado
  const BZ = { x: 1.7, z: -32.4 };
  const braz = makeBrazier(kit, ctx, BZ.x, BZ.z, true, 1.15, SHELF_Y, 2.4, 1.0);
  for (const e of kit.emitters) e.range = 26;
  // uma tocha na lâmina da esquerda, a meia descida (alguém deixou fogo no caminho; a mais perto: o brilho comprido na calha)
  kit.torch(-7.55, POOL_Y + 3.2, -19.4, 1, 0, 1.3, 0xff9a3c, 30);
  kit.emitters[kit.emitters.length - 1].range = 18;
  // a luz fria que vem de lugar nenhum (a pedra lembra o céu que não tem): fraca, de cima e de trás, para os polidos pegarem o violeta
  const cold = kit.light(-3, 9, -14, 0x9080d0, 22);
  cold.range = 40;

  // ══ ELA: de pé ao lado do braseiro, virada para a calha (para quem desce). O modelo de hoje, inteiro (o desgaste do manto é só depois da nota) ══
  const scribe = makeScribeRig();
  void scribe.ready.then((ok) => ok && adoptLayers(kit.group, scribe.group));
  scribe.group.position.set(BZ.x + 1.7, SHELF_Y, BZ.z + 0.3);
  scribe.group.rotation.y = -0.35;
  scribe.setKey?.(false);
  kit.group.add(scribe.group);
  upd.push((dt, t) => {
    if (import.meta.env.DEV) scribe.group.visible = !(globalThis as Record<string, unknown>).__semEla; // (o trailer não a mostra)
    scribe.animate(dt, t, { walk: 0, headPitch: 0.22, headYaw: 0.1 });
  });

  kit.bake();
  kit.group.userData.ownShadows = false;

  if (import.meta.env.DEV) {
    // (para as capturas: a câmera de cinema, posição e alvo no mundo e o campo de visão)
    (globalThis as Record<string, unknown>).__estilo = () => ({
      quadro: { p: [0.5, 4.05, 3.3], t: [1.0, -6.0, -24], fov: 56 },
      meio: { p: [-3.0, POOL_Y + 4.4, -10.2], t: [-0.6, POOL_Y - 0.2, -31], fov: 62 },
      perto: { p: [0.2, 4.05, 3.3], t: [1.6, -6.9, -28], fov: 40 },
      cima: { p: [0, 45, -18], t: [0, -10, -22], fov: 70 },
      lado: { p: [13, 6, 4], t: [-2, -6, -22], fov: 70 },
      lago: { p: [1.5, POOL_Y + 2.6, -20], t: [3, POOL_Y + 1.6, -32], fov: 60 },
    });
  }

  return {
    chapter: 5,
    name: 'Quadro de estilo · Capítulo 5',
    subtitle: T('O abismo polido.', 'The polished abyss.', 'El abismo pulido.'),
    theme: 'crypt',
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    doorZ: -44,
    entranceZ: 2.5,
    start: new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: CLARA ? { color: '#06050a', near: 100, far: 300 } : { color: '#06050a', near: 16, far: 58 },
    ambient: CLARA ? { color: 0xffffff, intensity: 2.5 } : { color: 0x6a5c9c, intensity: 1.25 },
    boxes: [...kit.boxes],
    rects: () => [...rect, [-3, 1.6, 3, 3], [-3, -2, -R, 2], [R, -2, 3, 2], [-R, -2.2, R, -2]],
    clampDie() {},
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      kit.tick(dt, t);
      braz.update(t);
      for (const f of upd) f(dt, t);
    },
    reset() {},
    dispose() {},
  };
}
