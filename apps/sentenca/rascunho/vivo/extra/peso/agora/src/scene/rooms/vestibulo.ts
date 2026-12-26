// O Vestíbulo dos Números: salas pequenas e ruinosas que ensinam ACENDER, UM, DOIS e TRÊS sem uma
// palavra de explicação (ver DESIGN.md §9 e PUZZLES.md). O jogador começa SEM NADA nas mãos.
//   1 · O Poço       porta trancada; o dado caído "fala" e vai para a mão; ACENDER · UM · BRASEIRO
//   2 · O Vestíbulo  ACENDER · DOIS · BRASEIRO   três braseiros; só abre com EXATAMENTE dois acesos
//   3 · Os Quatro    ACENDER · TRÊS · BRASEIRO   quatro braseiros; só abre com EXATAMENTE três acesos
//   5 · A Lacuna     ACENDER · ▢ · BRASEIRO      (depois do Escrivão, com o giz) escreva o número que falta
// Cada sala tem um tamanho diferente.

import * as THREE from 'three';
import { holeRim } from '../skyhole';
import { floorTexture, brickTexture } from '../textures';
import { ARCH_TOP, buildDoor, buildEntrance, doorFrame, Kit, lambert, LAMP_OFF, T } from '../kit';
import { planDoors } from '../plan';
import { breath, makeBrazier, type Brazier } from '../brazier';
import { glyphsOf } from '../../story/lexicon';
import { diary } from '../../story/diary';
import { ui } from '../../story/ui';
import type { Box, Ctx, Room } from '../types';
import { beamMotes, column, drip, flagstones, floorPlane, groinVault, masonry, reliefMat, ST, stoneBox, torchSmoke, transverseArch } from '../arch';
import { fineDust, lightShaft } from '../fx';
import { windNear } from '../ambience';
import { propsVestibulo } from './cap1Props';
import { rarosFila } from '../sonsCap1';
import { T as Tr } from '../../i18n';
import type { Text } from '../../i18n';

export type VestVariant = 1 | 2 | 3 | 4;

interface Dim {
  hx: number; // meia-largura
  z0: number; // parede do fundo (a da frente é sempre z = 2)
  h: number;
  theme: string;
  name: string;
  subtitle: Text;
  fog: { color: string; near: number; far: number };
  ambient: { color: number; intensity: number };
}

// tamanhos bem diferentes: pequena e abafada, um salão comprido, média, baixa e apertada
const DIMS: Record<VestVariant, Dim> = {
  // (o "Sala N · " destes nomes não vale: world.ts numera toda sala pela ordem do jogo e a tela mostra esse número. As variantes 3 e 4 estão
  // fora do jogo (reserva); se a 4 voltar, o nome «A Lacuna» bate com a chave da s12 do cap. 2 (roomnames.ts) e precisa de outro. Narrador, 02/12)
  1: { hx: 3.4, z0: -9, h: 3.2, theme: 'ruin', name: 'Sala 1 · O Poço', subtitle: Tr('Uma porta. Um braseiro frio.', 'A door. A cold brazier.', 'Una puerta. Un brasero frío.'), fog: { color: '#090a11', near: 3, far: 15 }, ambient: { color: 0x6a72a4, intensity: 1.45 } },
  2: { hx: 4.7, z0: -15, h: 3.9, theme: 'ruin', name: 'Sala 2 · O Vestíbulo', subtitle: Tr('A escrita mudou.', 'The writing changed.', 'La escritura cambió.'), fog: { color: '#07070c', near: 4, far: 22 }, ambient: { color: 0x524e78, intensity: 0.5 } },
  3: { hx: 3.7, z0: -11.5, h: 3.4, theme: 'ruin', name: 'Sala 3 · Os Quatro', subtitle: Tr('Quatro braseiros. Outro número.', 'Four braziers. Another number.', 'Cuatro braseros. Otro número.'), fog: { color: '#0a0a11', near: 3.5, far: 17 }, ambient: { color: 0x706ea8, intensity: 1.6 } },
  4: { hx: 3.3, z0: -8, h: 3.0, theme: 'crypt', name: 'Sala 5 · A Lacuna', subtitle: Tr('Falta uma palavra na frase.', 'A word is missing from the sentence.', 'Falta una palabra en la frase.'), fog: { color: '#0b0912', near: 3.5, far: 15 }, ambient: { color: 0x7a78b8, intensity: 1.7 } },
};

const Z1 = 2;
const mkBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): Box => ({
  min: new THREE.Vector3(x0, y0, z0),
  max: new THREE.Vector3(x1, y1, z1),
});

// O RALO DO POÇO (DESIGN.md §229; docs/CAPITULOS_4-7.md §6, D5): um ralo redondo de ferro velho no meio do chão, bem embaixo do furo do UM. A luz
// do furo desce por ele (até a sala do Juiz, no capítulo 7): uma pista plantada desde o primeiro minuto, discreta. `r` = o raio do vão; `aro` = o
// aro de ferro; `colar` = o colar de pedra lavrada em volta (o mesmo aro dos furos do teto, deitado no chão); `fundo` = até onde o poço desce.
// Rente ao chão: nada aqui é sólido (o jogador anda por cima e o dado pousa nas barras, no chão de sempre, y = 0).
const RALO = { r: 0.46, aro: 0.06, colar: 0.13, fundo: 5, barra: 0.045, passo: 0.15 };
// o chão com o vão redondo do ralo: o mesmo plano de antes (mesma textura, mesmos UV), só que furado
function drainFloor(x0: number, x1: number, z0: number, z1: number, hx: number, hz: number, hr: number, mat: THREE.Material) {
  const W = x1 - x0;
  const L = z1 - z0;
  const zm = (z0 + z1) / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x0, -L / 2);
  shape.lineTo(x1, -L / 2);
  shape.lineTo(x1, L / 2);
  shape.lineTo(x0, L / 2);
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(hx, zm - hz, hr, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ShapeGeometry(shape, 28);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / W, (pos.getY(i) + L / 2) / L); // (os UV do plano inteiro de antes)
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, 0, zm);
  return m;
}

export function buildVestibulo(ctx: Ctx, v: VestVariant): Room {
  const D = DIMS[v];
  const X0 = -D.hx;
  const X1 = D.hx;
  const Z0 = D.z0;
  const H = D.h;
  const kit = new Kit(D.theme);
  const W = X1 - X0;
  const L = Z1 - Z0;
  const zm = (Z0 + Z1) / 2;
  const SHAFT = { x: 0, z: Z0 + 5.4, r: 1.2 }; // boca larga o bastante para, de baixo, se ver o Escrivão debruçado sobre ela
  // névoa mística do pátio lá fora (sala 1): manchas de névoa PIXELADAS que passeiam devagar em volta do poço
  const mist: { s: THREE.Sprite; a: number; r: number; y: number; sp: number; ph: number; base: number }[] = [];
  let ashFall: ((dt: number, t: number) => void) | null = null;

  // SALA 2, O SALÃO DE COLUNAS (DESIGN.md §61): cantaria com relevo, lajes grandes, abóbadas de aresta sobre arcos e colunas redondas
  const A2 = v === 2;
  const RISE = 1.9; // a abóbada sobe 1,9 m acima do nascimento (H)
  const HT = A2 ? H + RISE : H; // altura das paredes
  const WIN = { z: -12.25, y: 4.75, w: 0.62, h: 0.9 }; // a fresta alta da parede direita (sala 2)
  // A PLANTA NOVA (DESIGN.md §73, passo 3): a porta da sala 2 sai pela parede DIREITA, no primeiro tramo (logo à direita de quem entra; no
  // fundo ela cairia em cima de um braseiro e embaixo da fresta). A parede do fundo fica inteira, com a frase.
  const PD = v === 2 ? planDoors('O Vestíbulo') : null;
  const SIDE = !!PD && PD.exit.side === 'R' && A2;
  if (PD && PD.exit.side !== 'B' && !SIDE) throw new Error('O Vestíbulo: só porta no fundo ou na direita');
  const DZ = SIDE ? PD!.exit.at : 0; // o meio da porta na parede direita
  const DSPAN = 1.6; // a peça da porta (com o arco) vai de DZ - 1,6 a DZ + 1,6; o resto da parede são blocos
  const DOORH = 3.4;
  const wallM = A2 ? reliefMat(masonry({ rows: [16, 24], blocks: [26, 60], seed: 301, theme: D.theme }), 4.5) : null;
  if (A2) kit.add(floorPlane(X0, X1, Z0, Z1, 0, reliefMat(flagstones(303, D.theme), 4.5), 2 * ST));
  else if (v === 1) kit.add(drainFloor(X0, X1, Z0, Z1, SHAFT.x, SHAFT.z, RALO.r + RALO.aro * 0.5, lambert(floorTexture([W / T, L / T], D.theme)))); // (o chão do Poço, com o vão do ralo: DESIGN.md §229)
  else kit.plane(W, L, lambert(floorTexture([W / T, L / T], D.theme)), 0, 0, zm, -Math.PI / 2);
  // teto (o primeiro tem o poço)
  if (v === 1) {
    const shape = new THREE.Shape();
    shape.moveTo(X0, Z0 - zm);
    shape.lineTo(X1, Z0 - zm);
    shape.lineTo(X1, Z1 - zm);
    shape.lineTo(X0, Z1 - zm);
    shape.closePath();
    const hole = new THREE.Path();
    hole.absarc(SHAFT.x, SHAFT.z - zm, SHAFT.r, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const ceil = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), lambert(brickTexture([1 / T, 1 / T], 0.6, 17, D.theme)));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.set(0, H, zm);
    kit.add(ceil);
    // o poço sobe até uma luz distante
    const shaftH = 16;
    const tube = new THREE.Mesh(
      new THREE.CylinderGeometry(SHAFT.r, SHAFT.r, shaftH, 20, 1, true),
      lambert(brickTexture([6, shaftH / T], 0.75, 41, D.theme)),
    );
    (tube.material as THREE.MeshLambertMaterial).side = THREE.BackSide;
    tube.position.set(SHAFT.x, H + shaftH / 2, SHAFT.z);
    kit.group.add(tube);
    holeRim(kit, SHAFT.x, SHAFT.z, H, SHAFT.r); // o aro de pedra lavrada: o poço é o furo do UM, e os 21 furos têm a mesma cara (DESIGN.md §72, §73)
    // ── LÁ EM CIMA, do lado de fora (abertura, DESIGN.md §33): a boca do poço num pátio em ruínas, sob um céu pálido de madrugada ──
    // Tudo acima do teto da sala: de dentro só se vê pelo poço (o céu, a trave e a corda em silhueta).
    const TOP = H + shaftH;
    const out = new THREE.Group();
    out.position.set(SHAFT.x, TOP, SHAFT.z);
    kit.group.add(out);
    // céu: meia esfera (só a parte de cima, para nunca aparecer dentro das salas), degradê de escuro no horizonte a quase branco no alto
    const skyCv = document.createElement('canvas');
    skyCv.width = 4;
    skyCv.height = 64;
    {
      const g = skyCv.getContext('2d')!;
      const grd = g.createLinearGradient(0, 0, 0, 64);
      // (DESIGN.md §99: a NEBLINA. O céu não é céu: é a mesma névoa, mais clara no alto; embaixo ele tem a cor exata da névoa do chão, então
      // não há horizonte, nem nada lá longe)
      grd.addColorStop(0, '#e6e3dc');
      grd.addColorStop(0.35, '#bdbbc6');
      grd.addColorStop(0.7, '#8e8c9e');
      grd.addColorStop(1, '#8e8c9e');
      g.fillStyle = grd;
      g.fillRect(0, 0, 4, 64);
    }
    const skyTex = new THREE.CanvasTexture(skyCv);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(19, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), // cabe no alcance da câmera (40 m) visto lá de baixo
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false }),
    );
    dome.position.y = -0.6;
    dome.renderOrder = -1;
    out.add(dome);
    // chão do pátio (anel em volta do furo) e a mureta do poço
    const ground = new THREE.Mesh(new THREE.RingGeometry(SHAFT.r, 30, 28, 1), lambert(floorTexture([18, 18], D.theme)));
    ground.rotation.x = -Math.PI / 2;
    out.add(ground);
    const RIM = SHAFT.r + 0.43; // raio de fora da mureta (scene.ts: RIM_OUT)
    const rimProf: [number, number][] = [[SHAFT.r, -0.05], [SHAFT.r, 0.72], [SHAFT.r + 0.05, 0.8], [RIM - 0.05, 0.8], [RIM, 0.72], [RIM, 0]];
    const rimGeo = new THREE.LatheGeometry(rimProf.map(([rr, y]) => new THREE.Vector2(rr, y)), 22);
    const rimMesh = new THREE.Mesh(rimGeo, lambert(brickTexture([5, 0.7], 0.8, 47, D.theme)));
    (rimMesh.material as THREE.MeshLambertMaterial).side = THREE.DoubleSide;
    out.add(rimMesh);
    // dois postes, a trave com o sarilho e a corda que desce pelo poço
    const wood = new THREE.MeshLambertMaterial({ color: 0x5a4636, emissive: 0x1a120c });
    for (const x of [-(RIM + 0.05), RIM + 0.05]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.15, 0.15), wood);
      post.position.set(x, 1.07, 0);
      post.rotation.z = x * -0.02;
      out.add(post);
    }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2 * RIM + 0.5, 0.13, 0.13), wood);
    bar.position.set(0, 2.08, 0);
    out.add(bar);
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.9, 10), wood);
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, 1.86, 0);
    out.add(roll);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 4.6, 5), new THREE.MeshLambertMaterial({ color: 0x8a7656, emissive: 0x1e170e }));
    rope.position.set(0.16, 1.86 - 2.3, 0.02);
    out.add(rope);
    // ruínas em volta: muretas quebradas, um pilar tombado, pedras (o resto some na neblina)
    const ruin = (w: number, h: number, d: number, x: number, z: number, ry: number, seed: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lambert(brickTexture([w / T, h / T], 0.85, seed, D.theme)));
      m.position.set(x, h / 2, z);
      m.rotation.y = ry;
      out.add(m);
    };
    ruin(3.2, 1.1, 0.5, -3.6, 2.4, 0.5, 51);
    ruin(2.4, 1.7, 0.5, 3.9, -1.2, -0.9, 52);
    ruin(0.6, 2.8, 0.6, -2.8, -2.6, 0.2, 53);
    ruin(1.8, 0.7, 0.45, 2.6, 3.2, 0.25, 54);
    for (const [x, z, sz] of [[1.9, 1.0, 0.22], [-1.7, -1.1, 0.3], [-2.2, 1.4, 0.18], [2.3, -2.4, 0.26]]) {
      const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), kit.stone);
      rk.position.set(x, sz * 0.6, z);
      rk.rotation.set(x, z, 0);
      out.add(rk);
    }
    // névoa: textura de nuvem em blocos de pixel, com a transparência em PONTILHADO (o mesmo pontilhado do resto do jogo)
    const mistTex = (() => {
      const N = 48;
      const cv = document.createElement('canvas');
      cv.width = N;
      cv.height = N;
      const g = cv.getContext('2d')!;
      const img = g.createImageData(N, N);
      const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
      const blobs = [[0.5, 0.55, 0.36], [0.3, 0.6, 0.22], [0.7, 0.58, 0.24], [0.45, 0.42, 0.2], [0.62, 0.45, 0.18]];
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          let d = 0;
          for (const [bx, by, br] of blobs) d = Math.max(d, 1 - Math.hypot(x / N - bx, (y / N - by) * 1.6) / br);
          d = Math.max(0, Math.min(1, d * 1.3));
          const level = Math.floor(d * 3.999); // 0..3 degraus
          const th = BAYER[(y % 4) * 4 + (x % 4)] / 16;
          const on = d > th * 0.9 + 0.05;
          const o = (y * N + x) * 4;
          img.data[o] = 176;
          img.data[o + 1] = 174;
          img.data[o + 2] = 196;
          img.data[o + 3] = on ? [0, 40, 66, 92][level] : 0;
        }
      g.putImageData(img, 0, 0);
      const t = new THREE.CanvasTexture(cv);
      t.magFilter = THREE.NearestFilter;
      t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const rnd = (k: number) => {
      const x = Math.sin(k * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    // (a névoa em camadas: 24 fiapos no ar, de 1,8 a 9 m do poço, e 14 bancos baixos e largos rente ao chão, que engolem o pé das ruínas e a barra
    // da túnica dele. Nenhum fica a menos de 1,8 m da boca do poço: o capuz debruçado e o dado na mão continuam limpos)
    for (let i = 0; i < 38; i++) {
      const low = i >= 24;
      // (sem a névoa da cena: um fiapo um pouco mais claro que a neblina se vê mesmo longe, passando devagar; é o que dá volume ao branco)
      const m = new THREE.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, fog: false, opacity: 0.8 });
      const sp = new THREE.Sprite(m);
      const sz = low ? 3.4 + rnd(i) * 3 : 2.4 + rnd(i) * 3.8;
      sp.scale.set(sz * (low ? 2.4 : 1.6), sz * (low ? 0.55 : 1), 1);
      mist.push({
        s: sp,
        a: rnd(i + 9) * Math.PI * 2,
        r: 1.8 + rnd(i + 3) * (low ? 6 : 7.2),
        y: low ? 0.12 + rnd(i + 5) * 0.4 : 0.35 + rnd(i + 5) * 2.6,
        sp: (rnd(i + 7) - 0.5) * (low ? 0.04 : 0.07),
        ph: rnd(i + 11) * 6,
        base: low ? 0.5 + rnd(i + 13) * 0.3 : 0.3 + rnd(i + 13) * 0.35,
      });
      out.add(sp);
    }
    // a cinza que cai: pontinhos claros descendo devagar e se desviando no ar (como neve que não derrete); somem na névoa de longe
    {
      const N = 170;
      const pos = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const a = rnd(i + 101) * Math.PI * 2;
        const r = 0.6 + Math.sqrt(rnd(i + 202)) * 9;
        pos.set([Math.sin(a) * r, rnd(i + 303) * 6, Math.cos(a) * r], i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const ash = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xdcdae4, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.85, depthWrite: false, fog: true }));
      ash.frustumCulled = false;
      out.add(ash);
      ashFall = (dt: number, t: number) => {
        const p = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < N; i++) {
          let y = p.getY(i) - dt * (0.18 + rnd(i + 404) * 0.16);
          if (y < 0) y += 6;
          p.setY(i, y);
          p.setX(i, p.getX(i) + Math.sin(t * 0.7 + i) * dt * 0.08);
          p.setZ(i, p.getZ(i) + Math.cos(t * 0.5 + i * 1.3) * dt * 0.06);
        }
        p.needsUpdate = true;
      };
    }
    // (as torres escuras da Casa contra o céu saíram, DESIGN.md §99: lá fora não se sabe o que existe)
    // a mancha de luz no chão (a coluna de luz agora é o FEIXE do `beamDust`, DESIGN.md §100: antes era um tubo de cor chapada)
    // (um anel, e não um disco: a mancha não clareia o escuro do vão do ralo, DESIGN.md §229)
    const pool = new THREE.Mesh(
      new THREE.RingGeometry(RALO.r, 1.6, 24, 1),
      new THREE.MeshBasicMaterial({ color: 0xcfd8f0, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(SHAFT.x, 0.02, SHAFT.z);
    kit.group.add(pool);
    // ── O RALO (DESIGN.md §229): o colar de pedra, o aro e as barras de ferro, e embaixo o poço fundo onde a luz se perde ──
    {
      const { r: R, aro, colar, fundo, barra, passo } = RALO;
      const flat = (g: THREE.BufferGeometry, y: number) => g.rotateX(-Math.PI / 2).translate(SHAFT.x, y, SHAFT.z);
      const iron = new THREE.MeshLambertMaterial({ color: 0x34333c });
      const rust = new THREE.MeshLambertMaterial({ color: 0x383236 }); // (ferro velho: umas barras mais comidas de ferrugem; quase a mesma cor, sem laranja)
      const part = (g: THREE.BufferGeometry, m: THREE.Material) => {
        const o = new THREE.Mesh(g, m);
        o.userData.noPlan = true; // (não entra na planta da sala nem no mapa)
        o.userData.noCollide = o.userData.noShadow = true; // (rente ao chão ou abaixo dele: o chão de sempre segura o jogador e o dado, §124)
        if (m === iron || m === rust) o.userData.merge = true; // (o ferro num desenho por material: `kit.bake`)
        kit.group.add(o);
        return o;
      };
      // o colar de pedra lavrada, rente ao chão (a textura em metros, como o resto da pedra)
      const colG = flat(new THREE.RingGeometry(R + aro - 0.01, R + aro + colar, 28, 1), 0.004);
      {
        const p = colG.attributes.position;
        const u = colG.attributes.uv;
        for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 1.2, p.getZ(i) / 1.2);
      }
      // (a pedra lavrada de sempre, mais escura: bem embaixo do furo ela pegava a luz toda e virava a coisa mais clara da sala)
      const colM = kit.slab.clone();
      colM.color.multiplyScalar(0.5);
      part(colG, colM);
      // a junta escura entre o colar e o chão (o colar foi assentado depois: um fio de sombra em volta)
      part(flat(new THREE.RingGeometry(R + aro + colar, R + aro + colar + 0.022, 28, 1), 0.003), new THREE.MeshBasicMaterial({ color: 0x0c0b10 }));
      // o aro de ferro: a face de cima e a borda de dentro, que desce um dedo
      part(flat(new THREE.RingGeometry(R, R + aro, 28, 1), 0.006), iron);
      const lip = new THREE.MeshLambertMaterial({ color: 0x24232a, side: THREE.BackSide });
      part(new THREE.CylinderGeometry(R, R, 0.06, 28, 1, true).translate(SHAFT.x, -0.024, SHAFT.z), lip);
      // os cravos do aro (quatro, fora de esquadro: foi posto à mão)
      for (const a of [0.5, 2.2, 3.5, 5.3]) part(new THREE.BoxGeometry(0.035, 0.012, 0.035).translate(SHAFT.x + Math.cos(a) * (R + aro / 2), 0.01, SHAFT.z + Math.sin(a) * (R + aro / 2)), rust);
      // as barras (ao comprido da sala: de quem entra e de quem sai, o olho corre por elas e vê o escuro entre uma e outra); o topo rente ao chão
      for (let k = -2; k <= 2; k++) {
        const bx = k * passo + (k === 1 ? 0.012 : 0); // (uma saiu do lugar)
        const hl = Math.sqrt(R * R - bx * bx);
        part(new THREE.BoxGeometry(barra, 0.04, 2 * hl).translate(SHAFT.x + bx, -0.018, SHAFT.z), k === -1 || k === 2 ? rust : iron);
      }
      // as duas travessas, por baixo
      for (const bz of [-0.2, 0.22]) {
        const hl = Math.sqrt(R * R - bz * bz);
        part(new THREE.BoxGeometry(2 * hl, 0.03, 0.05).translate(SHAFT.x, -0.055, SHAFT.z + bz), iron);
      }
      // o poço embaixo: a alvenaria pega a luz só na boca e some no preto (a cor de cada carreira desce com a fundura)
      const pitG = new THREE.CylinderGeometry(R + 0.03, R + 0.03, fundo, 20, 12, true).translate(SHAFT.x, -fundo / 2 - 0.05, SHAFT.z);
      {
        const p = pitG.attributes.position;
        const col = new Float32Array(p.count * 3);
        for (let i = 0; i < p.count; i++) {
          const d = Math.max(0, -p.getY(i) - 0.05);
          const k = 0.85 * Math.max(0, 1 - d / 2.4) ** 2;
          col.set([k * 0.86, k * 0.9, k], i * 3); // (a luz do furo é fria)
        }
        pitG.setAttribute('color', new THREE.BufferAttribute(col, 3));
      }
      const pitM = lambert(brickTexture([4, fundo / T], 0.75, 43, D.theme));
      pitM.side = THREE.BackSide;
      pitM.vertexColors = true;
      part(pitG, pitM);
      const dark = part(new THREE.CircleGeometry(R + 0.03, 20).rotateX(-Math.PI / 2).translate(SHAFT.x, -fundo - 0.05, SHAFT.z), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
      dark.userData.noShadow = true;
      // a luz do furo continua descendo pelo vão, fraca, e se perde lá dentro
      lightShaft(kit.group, new THREE.Vector3(SHAFT.x, -0.07, SHAFT.z), new THREE.Vector3(SHAFT.x, -3.4, SHAFT.z), R * 0.82, R * 0.6, 0xcfdcff, 0.06);
      // («Mais vida», fim do DESIGN.md) e a poeira continua caindo nela, entre as barras, até sumir no escuro (poucos grãos, mais fracos que
      // os de cima: era o único feixe forte do jogo sem pó)
      fineDust(kit.group, new THREE.Vector3(SHAFT.x, -0.12, SHAFT.z), new THREE.Vector3(SHAFT.x, -3.0, SHAFT.z), R * 0.74, R * 0.55, 70, 0xdce6f4, 0.6);
      // A TAMPA DA MIRA: o vão é chão para a mira e para o que se lê (o Posicionar põe o dado nas barras, y = 0); invisível, e o giz não risca nela
      const lid = new THREE.Mesh(new THREE.CircleGeometry(R + aro, 20).rotateX(-Math.PI / 2).translate(SHAFT.x, 0.001, SHAFT.z), new THREE.MeshBasicMaterial({ visible: false }));
      lid.userData.aimOnly = true;
      lid.userData.noPlan = true;
      kit.add(lid);
    }
    kit.light(SHAFT.x, H - 0.3, SHAFT.z, 0xcfdcff, 70);
    kit.beamDust(SHAFT.x, SHAFT.z, SHAFT.r * 1.0, 0.1, H, 44, 0xe8eeff, 0.15); // o feixe do poço e a poeira fina dentro dele (o mais forte do jogo: é o furo do UM)
  } else if (A2) {
    // três abóbadas de aresta, uma por tramo (entre a entrada, os dois pares de colunas e a porta); pedra mais miúda e escura que a parede
    const vaultM = reliefMat(masonry({ rows: [12, 16], blocks: [22, 42], seed: 302, theme: D.theme, tint: 0.8, cracks: 0.3 }), 2.2);
    for (const [za, zb] of [[-5, Z1], [-9.5, -5], [Z0, -9.5]]) kit.add(groinVault(X0, X1, za, zb, H, RISE, vaultM));
  } else {
    kit.plane(W, L, kit.brick([W / T, L / T], 0.65, 17 + v), 0, H, zm, Math.PI / 2);
  }
  if (v === 1) kit.plane(W, H, kit.brick([W / T, H / T], 1, 23), 0, H / 2, Z1, 0, Math.PI);
  const entrance = v > 1 ? buildEntrance(kit, A2 ? { x0: X0, x1: X1, z: Z1, h: HT, wallMat: wallM!, uvScale: ST, thick: 0.45 } : { x0: X0, x1: X1, z: Z1, h: H }) : null;
  if (A2) {
    // paredes de verdade: blocos com espessura (por fora da sala), até o alto das lunetas da abóbada
    kit.add(stoneBox(0.5, HT, L + 1, wallM!, X0 - 0.25, HT / 2, zm));
    // a parede da direita tem uma FRESTA alta no último tramo (na luneta da abóbada): a parede é montada em volta do vão
    const wz0 = WIN.z - WIN.w / 2;
    const wz1 = WIN.z + WIN.w / 2;
    const wy0 = WIN.y - WIN.h / 2;
    const wy1 = WIN.y + WIN.h / 2;
    const zA = Z0 - 0.5;
    const zB = Z1 + 0.5;
    if (SIDE) {
      // o vão da porta: a parede de baixo em dois pedaços, e um bloco em cima da peça da porta
      const da = DZ - DSPAN;
      const db = DZ + DSPAN;
      kit.add(stoneBox(0.5, wy0, da - zA, wallM!, X1 + 0.25, wy0 / 2, (zA + da) / 2));
      kit.add(stoneBox(0.5, wy0, zB - db, wallM!, X1 + 0.25, wy0 / 2, (db + zB) / 2));
      kit.add(stoneBox(0.5, wy0 - DOORH, db - da, wallM!, X1 + 0.25, (DOORH + wy0) / 2, DZ));
      // o fundo, inteiro
      kit.add(stoneBox(W + 1, HT, 0.5, wallM!, 0, HT / 2, Z0 - 0.25));
    } else kit.add(stoneBox(0.5, wy0, zB - zA, wallM!, X1 + 0.25, wy0 / 2, (zA + zB) / 2));
    kit.add(stoneBox(0.5, HT - wy1, zB - zA, wallM!, X1 + 0.25, (wy1 + HT) / 2, (zA + zB) / 2));
    kit.add(stoneBox(0.5, wy1 - wy0, wz0 - zA, wallM!, X1 + 0.25, WIN.y, (zA + wz0) / 2));
    kit.add(stoneBox(0.5, wy1 - wy0, zB - wz1, wallM!, X1 + 0.25, WIN.y, (wz1 + zB) / 2));
  } else {
    kit.plane(L, H, kit.brick([L / T, H / T], 0.95, 31 + v), X0, H / 2, zm, 0, Math.PI / 2);
    kit.plane(L, H, kit.brick([L / T, H / T], 0.95, 37 + v), X1, H / 2, zm, 0, -Math.PI / 2);
  }

  const door = buildDoor(
    kit,
    SIDE
      ? { x0: 0, x1: 0, z0: 0, h: DOORH, lamps: 1, connected: true, theme: D.theme, wallMat: wallM!, uvScale: ST, thick: 0.45, frame: doorFrame('R', DZ, X0, X1, DZ - DSPAN, DZ + DSPAN) }
      : A2
        ? { x0: X0, x1: X1, z0: Z0, h: HT, lamps: 1, connected: true, theme: D.theme, wallMat: wallM!, uvScale: ST, thick: 0.45 }
        : { x0: X0, x1: X1, z0: Z0, h: H, lamps: 1, connected: true, theme: D.theme },
  );

  // a frase talhada: v1–v3 na parede do fundo, à esquerda da porta; a lacuna (v4) na parede esquerda, bem maior
  // UMA palavra nova por sala (DESIGN.md §24): 1 = só ACENDER; 2 = ACENDER + DOIS; 3 = ACENDER + TRÊS + BRASEIRO (o desenho do braseiro aparece no dado)
  const words: (string | null)[] = v === 1 ? ['acender'] : v === 2 ? ['acender', 'n2'] : v === 3 ? ['acender', 'n3', 'brasa'] : ['acender', null, 'brasa', 'conf'];
  const onBack = v !== 4;
  const units = words.reduce((a, w) => a + (w ? Math.max(1, glyphsOf(w).length) : 1) + 0.2917, 0) + 0.55 * (words.length - 1) + 1.4;
  const size = onBack ? Math.min(0.5, (D.hx - 1.5) / units) : 0.55;
  const ins = onBack
    ? kit.inscribe({ words, x: -(D.hx + 1.25) / 2, y: 1.6, z: Z0 + 0.025, nx: 0, nz: 1, size, age: 0.4 - v * 0.05, seed: 3 + v * 11, lead: true })
    : kit.inscribe({ words, x: X0 + 0.025, y: 1.55, z: Z0 + 4.4, nx: 1, nz: 0, size, age: 0.2, seed: 3 + v * 11, lead: true });

  // braseiros (posições relativas ao tamanho da sala)
  const spots: [number, number][] =
    v === 1
      ? [[X1 - 0.8, Z0 + 1.0]]
      : v === 2
        ? [[X0 + 1.0, Z0 + 3.8], [X1 - 1.0, Z0 + 3.8], [X1 - 1.0, Z0 + 10]]
        : v === 3
          ? [[X0 + 1.0, Z0 + 2.4], [X1 - 1.0, Z0 + 2.4], [X0 + 1.0, Z0 + 6.8], [X1 - 1.0, Z0 + 6.8]]
          : [[X1 - 0.9, Z0 + 1.0], [X1 - 0.9, Z0 + 4.4], [X1 - 0.9, Z0 + 7.2]];
  const emBefore = kit.emitters.length;
  // (DESIGN.md §183) um salvo no Poço com o braseiro já aceso e sem o caderno (o caderno era da sala 2 até 08/12, ou o jogador salvou entre os
  // dois): o braseiro volta aceso e o caderno espera no chão; o dado chama por ele e a porta só abre depois
  const relit = v === 1 && ctx.flag('fogo') && !ctx.flag('caderno');
  const braziers: Brazier[] = spots.map(([x, z]) => makeBrazier(kit, ctx, x, z, v === 4 || relit));
  if (A2) kit.emitters.slice(emBefore).forEach((e) => (e.shadow = true)); // braseiro aceso faz sombra de verdade

  // ── sala 1: entulho embaixo do poço; é ali que o dado caiu junto com você ──
  let dieLie: THREE.Vector3 | undefined;
  if (v === 1) {
    const rocks: [number, number, number, number][] = [
      [-0.9, 0.6, 0.34, 0.3],
      [0.8, -0.8, 0.28, 1.1],
      [1.3, 0.5, 0.2, 2.0],
      [-0.5, -0.7, 0.16, 0.4],
      [-1.5, -0.5, 0.22, 2.4],
    ];
    for (const [dx, dz, sz, rot] of rocks) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), kit.stone);
      m.position.set(SHAFT.x + dx, sz * 0.7, SHAFT.z + dz);
      m.rotation.set(rot, rot * 1.7, 0);
      kit.group.add(m);
      kit.solid(m, { pad: -0.04 }); // (o entulho segura o jogador e o dado, DESIGN.md §124)
    }
    kit.zone('rubble', (x, z) => (x - SHAFT.x) ** 2 + (z - SHAFT.z) ** 2 < 1.8 ** 2); // os passos no entulho (som, §60)
    dieLie = new THREE.Vector3(SHAFT.x - 0.15, 0.0, SHAFT.z + 1.05); // no chão, à beira da mancha de luz
    kit.crate(X0 + 0.7, Z1 - 1.8, 0.7, 0.5); // restos de caixa
    kit.web(X0, H - 0.45, Z1 - 0.45, 1, 0);
    kit.web(X1, H - 0.45, Z1 - 0.45, -1, 0, true);
  }
  // rachaduras e umidade: a Casa está velha
  kit.damp(X0, 1.0, Z0 + 4.4, 1, 0, 1.9);
  kit.damp(X1, 2.2, Z0 + 3.8, -1, 0, 1.5);
  if (!A2) kit.skirting(X0, X1, Z0, Z1, 1.3);
  kit.aoSides(X0, X1, Z0, Z1, H, 0, SIDE ? { R: [DZ] } : {});
  kit.cornice(X0, X1, Z0, Z1, H);
  if (!A2) {
    kit.pilaster(X0, Z0 + 5.5, 1, 0, H);
    kit.pilaster(X1, Z0 + 5.5, -1, 0, H);
  }
  const lifeFx: ((t: number) => void)[] = []; // fumaça, gota: o que se mexe na sala
  const casters: THREE.Object3D[] = []; // o que faz sombra nas chamas (colunas, arcos, banco, entulho)
  // peça estática de pedra: entra solta no grupo (o kit.bake junta as do mesmo material numa malha só) e faz sombra
  const piece = (o: THREE.Object3D) => {
    const list = o instanceof THREE.Group ? [...o.children] : [o];
    for (const m of list) {
      const mesh = m as THREE.Mesh;
      if (mesh.geometry?.index) mesh.geometry = mesh.geometry.toNonIndexed(); // (para juntar malhas de tipos diferentes)
      m.userData.merge = true;
      m.castShadow = true;
      kit.group.add(m);
    }
  };
  if (v >= 2) {
    const e0 = kit.emitters.length;
    kit.torch(X0 + 0.1, 1.8, -1.2, 1, 0, 0.7, 0xff9a3c, A2 ? 58 : 42);
    // (com a porta na parede direita, a tocha dela vai para a frente da porta, perto da entrada)
    const TZR = SIDE ? Math.min(Z1 - 0.7, DZ + DSPAN + 0.6) : -1.2;
    kit.torch(X1 - 0.1, 1.8, TZR, -1, 0, 2.4, 0xff9a3c, A2 ? 58 : 42);
    if (A2) {
      kit.lively = true;
      kit.emitters.slice(e0).forEach((e) => (e.shadow = true));
      // fuligem na parede acima das tochas (a fumaça sobe) e a fumaça subindo
      kit.soot(X0, 2.25, -1.2, 1, 0, 1.0, 2.2);
      kit.soot(X1, 2.25, TZR, -1, 0, 1.0, 2.2);
      lifeFx.push(torchSmoke(kit.group, X0 + 0.26, 2.45, -1.2, 1, 0), torchSmoke(kit.group, X1 - 0.26, 2.45, TZR, -1, 0));
    }
  }
  if (v === 3) kit.torch(-D.hx + 0.9, 1.8, Z0 + 0.1, 0, 1, 4.1);
  const colBoxes: Box[] = [];
  let moon: THREE.SpotLight | undefined;
  if (A2) {
    // o salão de colunas: quatro colunas redondas encostadas às paredes; delas nascem os dois arcos que dividem a abóbada em três tramos
    const shaftM = reliefMat(masonry({ rows: [28, 36], blocks: [128, 128], vjoint: false, seed: 304, theme: D.theme, tint: 1.04, cracks: 0.15 }), 2.0);
    const dressedM = reliefMat(masonry({ rows: [22, 30], blocks: [44, 72], seed: 305, theme: D.theme, tint: 1.14, cracks: 0.1 }), 2.0);
    const ringM = reliefMat(masonry({ w: 128, h: 32, rows: [32, 32], blocks: [32, 32], seed: 306, theme: D.theme, tint: 1.1, cracks: 0.25 }), 2.2);
    ringM.side = THREE.DoubleSide;
    const fillM = (wallM as THREE.MeshLambertMaterial).clone();
    fillM.side = THREE.DoubleSide;
    const CX = X1 - 0.37;
    const iron = new THREE.MeshLambertMaterial({ color: 0x3a3430 });
    let abacusW = 0.7;
    for (const z of [-5, -9.5]) {
      for (const sx of [-1, 1]) {
        const c = column(sx * CX, z, H, shaftM, dressedM);
        abacusW = c.abacusW;
        piece(c.group);
        kit.contact(sx * CX, z, 1.2);
        colBoxes.push(mkBox(sx * CX - 0.3, 0, z - 0.3, sx * CX + 0.3, H, z + 0.3));
      }
      const arch = transverseArch({
        zc: z,
        depth: 0.56,
        xs: CX - abacusW / 2,
        spring: H,
        rise: RISE,
        thick: 0.4,
        wallX: X1,
        top: (x) => H + RISE * Math.sqrt(Math.max(0, 1 - (x / D.hx) ** 2)),
        ring: ringM,
        fill: fillM,
      });
      piece(arch);
    }
    // o banco de pedra entre as colunas da direita: aqui os condenados esperavam (argolas de ferro na parede, acima dele)
    const benchZ0 = -8.45;
    const benchZ1 = -6.05;
    const seat = stoneBox(0.5, 0.1, benchZ1 - benchZ0, dressedM, X1 - 0.27, 0.45, (benchZ0 + benchZ1) / 2);
    piece(seat);
    for (const z of [benchZ0 + 0.3, benchZ1 - 0.3]) {
      const leg = stoneBox(0.4, 0.4, 0.24, dressedM, X1 - 0.27, 0.2, z);
      piece(leg);
    }
    kit.contact(X1 - 0.27, (benchZ0 + benchZ1) / 2, 0.9, 2.6);
    colBoxes.push(mkBox(X1 - 0.52, 0, benchZ0, X1, 0.5, benchZ1));
    for (const z of [-6.75, -7.75]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.12), iron);
      plate.position.set(X1 - 0.02, 1.25, z);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 4, 10), iron);
      ring.position.set(X1 - 0.06, 1.16, z);
      ring.rotation.set(0.25, Math.PI / 2, 0);
      kit.group.add(plate, ring);
      casters.push(ring);
    }
    // uma aduela caiu do arco do fundo (a Casa está velha): o bloco quebrado no chão, lascas em volta; acima, a rachadura que pinga
    const fallen = stoneBox(0.52, 0.34, 0.4, ringM, -3.55, 0.17, -7.6);
    fallen.rotation.set(0.12, 0.7, 0.18);
    fallen.position.y = 0.2;
    piece(fallen);
    for (const [dx, dz, sz] of [[0.45, 0.3, 0.12], [-0.35, 0.42, 0.09], [0.2, -0.45, 0.1], [0.62, -0.15, 0.07]] as [number, number, number][]) {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(sz, 0), dressedM);
      m.position.set(-3.55 + dx, sz * 0.6, -7.6 + dz);
      m.rotation.set(dx * 7, dz * 5, 0);
      piece(m);
    }
    kit.contact(-3.55, -7.6, 1.3);
    colBoxes.push(mkBox(-3.85, 0, -7.9, -3.25, 0.4, -7.3));
    kit.puddle(-2.15, -7.7, 1.3, 0.4);
    lifeFx.push(drip(kit.group, -2.15, H + RISE * Math.sqrt(1 - ((-7.7 + 7.25) / 2.25) ** 2) - 0.03, -7.7, 2.9));
    // A FRESTA: luz fria de fora (lua), a única luz que não é fogo. Cai em diagonal no fundo do salão, sobre a frase da porta, e as
    // grades fazem sombra no chão. É a luz principal com sombra da sala (Room.shadowLight), como a chama do nicho na sala 3.
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, WIN.h), new THREE.MeshBasicMaterial({ color: 0xa9bce6, fog: false }));
    glow.position.set(X1 + 0.48, WIN.y, WIN.z);
    glow.rotation.y = -Math.PI / 2;
    kit.group.add(glow);
    for (const dz of [-0.17, 0, 0.17]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, WIN.h, 0.045), iron);
      bar.position.set(X1 + 0.12, WIN.y, WIN.z + dz);
      kit.group.add(bar);
      casters.push(bar);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, WIN.w), iron);
    cross.position.set(X1 + 0.12, WIN.y + 0.12, WIN.z);
    kit.group.add(cross);
    casters.push(cross);
    moon = new THREE.SpotLight(0xa8bce8, 70, 16, 0.3, 0.55, 1.4);
    moon.position.set(X1 + 0.42, WIN.y, WIN.z);
    moon.target.position.set(-2.4, 0.5, -14.1);
    moon.castShadow = true;
    moon.shadow.mapSize.set(512, 512);
    moon.shadow.camera.near = 0.2;
    moon.shadow.camera.far = 16;
    moon.shadow.bias = -0.002;
    kit.group.add(moon, moon.target);
    // o feixe da fresta no ar e a poeira fina dentro dele (DESIGN.md §100; antes só 56 grãos de 2 × 2 pixels, sem feixe: a paleta achatava o
    // cone de cor chapada num bloco)
    lifeFx.push(beamMotes(kit.group, moon.position.clone(), moon.target.position.clone(), 56, 0xc8d4f0, 0.5));
    // o caminho gasto da entrada à porta, teias nos cantos altos do fundo
    kit.wear([[0, 1.6], [0, -6], [0.2, -14.4]], 1.5);
    kit.web(X0, H + 0.2, Z0 + 0.5, 1, 0);
    kit.web(X1, H + 0.2, Z0 + 0.5, -1, 0, true);
  }

  // lacuna (v4): como dividir a placa em 3×3 para ler o que o jogador riscou
  const gapMesh = ins.gap;
  const gapCenter = new THREE.Vector3();
  let gapHalf = 0.23;
  const ry = onBack ? 0 : Math.PI / 2; // a parede olha +z (fundo) ou +x (esquerda)
  if (gapMesh) {
    gapCenter.copy(gapMesh.position);
    // o miolo liso da placa (sem a moldura): CELL / (CELL + 2·PAD) da largura
    gapHalf = (gapMesh.geometry as THREE.PlaneGeometry).parameters.width * (96 / 124) * 0.5;
  }
  // o 3 (três pontos na diagonal) ocupa as casas 0, 4 e 8 da placa
  const gapReads = () => {
    if (!gapMesh) return false;
    const cnt = new Array(9).fill(0);
    for (const d of ctx.chalk.dotsOn(gapMesh)) {
      // eixo "à direita de quem lê": (cos ry, 0, -sin ry)
      const u = ((d.x - gapCenter.x) * Math.cos(ry) - (d.z - gapCenter.z) * Math.sin(ry)) / gapHalf;
      const w = (d.y - gapCenter.y) / gapHalf;
      if (Math.abs(u) > 1.05 || Math.abs(w) > 1.05) continue;
      const col = u < -1 / 3 ? 0 : u > 1 / 3 ? 2 : 1;
      const row = w > 1 / 3 ? 0 : w < -1 / 3 ? 2 : 1;
      cnt[row * 3 + col]++;
    }
    const on = (i: number) => cnt[i] >= 2;
    return on(0) && on(4) && on(8) && !on(2) && !on(6) && cnt[1] < 7 && cnt[3] < 7 && cnt[5] < 7 && cnt[7] < 7;
  };

  // sólidos pro dado
  const boxes: Box[] = [];
  braziers.forEach((b) => boxes.push(...b.boxes));
  boxes.push(...colBoxes);
  boxes.push(mkBox(-1.25, 0, Z0, -0.95, ARCH_TOP, Z0 + 0.3));
  boxes.push(mkBox(0.95, 0, Z0, 1.25, ARCH_TOP, Z0 + 0.3));
  boxes.push(mkBox(-1.25, ARCH_TOP - 0.3, Z0, 1.25, H, Z0 + 0.3));

  let doorOpen = 0;
  let prevWant = 0;
  let solved = false;
  let forced = false; // (salvamento) a sala já tinha sido resolvida
  let evalT = 0;
  let lastRev = -1;
  let overlit = 0; // v2/v3: tempo com braseiros demais
  // os glifos da frase REAGEM ao que o jogador faz (DESIGN.md §24): ACENDER brilha enquanto há fogo; o número enche conforme os braseiros acesos; BRASEIRO
  // pisca ao acender; a marca final brilha quando a porta abre
  let flash = 0;
  let readT = 0; // há quanto tempo a porta está aberta (a Casa lê a frase)
  let prevLit = 0;
  const glow = (id: string, target: number, dt: number) => {
    for (const p of ins.panels) if (p.id === id) p.fire = (p.fire ?? 0) + (target - (p.fire ?? 0)) * Math.min(1, dt * 6);
  };
  let marked = false;
  let tried = false; // v1: já tentou abrir a porta
  let nudge = -1; // v1: segundos desde que o dado pediu para acender (-1 = ainda não pediu); se demorar, ele repete
  const doorPos = new THREE.Vector3(0, 1.0, Z0 + 0.5);

  // ── sala 1: a porta trancada, o dado que CAI do poço e a cena de pegá-lo (DESIGN.md §29) ──
  const interactables: Room['interactables'] = [];
  const diePos = new THREE.Vector3(); // onde o dado está no chão (acompanha onde ele parou)
  let pickingUp = false;
  let murmurT = 0;
  let murmurN = 0;
  // o que o dado murmura enquanto espera ajuda: bem curto, em glifos
  const MURMURS: string[][] = [['voce', 'ajudar', 'eu', 'perg'], ['voce', 'vir'], ['eu', 'esperar']];
  if (v === 1 && dieLie) {
    interactables.push({
      pos: doorPos,
      r: 2.6,
      label: Tr('Tentar abrir a porta', 'Try to open the door', 'Intentar abrir la puerta'),
      enabled: () => !ctx.have().die && doorOpen < 0.05 && !pickingUp,
      use: () => {
        if (tried || ctx.flag('caiu')) {
          ctx.say([{ who: 'thought', text: Tr('Continua trancada.', 'Still locked.', 'Sigue cerrada.') }], { block: true });
          return;
        }
        tried = true;
        ctx.sfx('error');
        ctx.say([{ who: 'thought', text: Tr('Trancada.', 'Locked.', 'Cerrada.') }], {
          block: true,
          onEnd: () => {
            // um barulho lá em cima: algo cai pelo poço (a câmera vira para o buraco)
            // o jogador desconfia, anda até o poço e vê o Escrivão lá no alto, que fala e JOGA o dado (o motor conduz a cena: scene.ts, startScribeDrop)
            ctx.freeze(true);
            ctx.dropDie(() => {
              // a cena acabou com o dado caído à vista (ele já falou, ainda na cena): fica TRAVADA até o jogador pegá-lo
              ctx.pin(true);
              ctx.freeze(false);
            });
          },
        });
      },
    });
    // pegar o dado do chão (depois de ele ter caído): ele vai para a mão, vem para o CENTRO da tela e explica, em glifos
    interactables.push({
      pos: diePos,
      r: 2.6,
      label: Tr('Pegar o dado', 'Take the die', 'Tomar el dado'),
      enabled: () => ctx.flag('caiu') && !ctx.have().die && ctx.die.state === 'rest' && !pickingUp,
      use: () => {
        pickingUp = true;
        const gen = ctx.introGen();
        ctx.freeze(true);
        ctx.pin(false); // sai da trava da abertura (o resto da cena segue com freeze)
        ctx.dieGlow(1);
        ctx.lookAt(diePos, 0.6);
        ctx.giveDie(() => {
          // o dado está na mão: cinema (faixas, dado grande no centro) e a explicação, uma frase curta por vez
          ctx.dieCenter(true);
          const ms = ctx.dieTalk([{ glyphs: ['voce', 'condenado', 'boato'] }, { glyphs: ['eu', 'ajudar', 'voce'] }, { glyphs: ['acender', 'brasa'], pic: 'braseiro' }], { delay: 1.3 }); // (a 1ª frase: «dizem que você está condenado»; só se lê no fim)
          window.setTimeout(() => {
            pickingUp = false;
            nudge = 0; // a partir daqui, se o jogador demorar a acender, o dado repete o pedido
            if (ctx.introGen() !== gen) return; // (pulou a abertura: a cena já foi desmontada)
            ctx.dieCenter(false);
            ctx.freeze(false);
            ctx.say([{ who: 'thought', text: Tr('Pesa como se me conhecesse.', 'It weighs as if it knew me.', 'Pesa como si me conociera.') }], { block: true });
          }, 1300 + ms);
        });
      },
    });
  }

  // ── O CADERNO ACHADO (PUZZLES_PROPOSTAS.md §5; DESIGN.md §41, e desde §183 NO POÇO). É o caderno de "a que veio antes", que vira o diário do
  // jogador. Até 06/12 ficava caído no Vestíbulo (sala 2) e trancava a porta de lá; pedido do Pedro (§183): ele fica DENTRO do Poço, caído perto
  // da porta de saída, à vista (com luz), e RESPIRA como o braseiro (o mesmo pulso, `breath`) até ser pego. Só se pega com o dado já na mão (a
  // abertura vem antes: a porta trancada, o Escrivão, o dado); o jogador pega ele mesmo («Pegar o caderno»), e a porta do Poço só abre depois
  // dele (e do braseiro). O dado chama («LIVRO», «VOCÊ PEGAR LIVRO», olhando para ele) se o jogador acende o braseiro e o caderno continua no
  // chão. Uma palavra nova por frase: quem pega antes de o dado chamar ouve «LIVRO» antes de «VOCÊ ABRIR LIVRO». «EU SENTIR ALEGRIA» vem UMA vez
  // no Poço, quando as duas coisas estão feitas (a porta abre): depois do braseiro, se o caderno já foi lido; senão, ao guardar o caderno.
  type NbState = 'shown' | 'talked' | 'taken' | 'call' | 'done';
  let nb: NbState = v === 1 && !ctx.flag('caderno') ? 'shown' : 'done';
  let nbT = 0;
  let nbWait = 0.8; // (segundos com o braseiro aceso antes de o dado chamar; a comemoração do fogo estica)
  const nbPos = new THREE.Vector3(-1.45, 0.05, Z0 + 1.55); // à esquerda da porta, embaixo de ACENDER (o braseiro fica à direita)
  const nbGroup = new THREE.Group();
  const nbMats: THREE.MeshLambertMaterial[] = [];
  let nbGlow: THREE.Sprite | null = null;
  let nbPool: THREE.MeshBasicMaterial | null = null;
  // o caderno só existe (e respira) com o dado na mão e a explicação dele terminada
  const nbReady = () => ctx.have().die && !pickingUp;
  if (v === 1) {
    const cover = new THREE.MeshLambertMaterial({ color: 0x5a2216, emissive: 0x000000 });
    const paperM = new THREE.MeshLambertMaterial({ color: 0xd8b880, emissive: 0x000000 });
    nbMats.push(cover, paperM);
    // caído aberto, de bruços torto: duas metades de capa, as folhas e uma folha solta levantada
    for (const sgn of [-1, 1]) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.28), cover);
      c.position.set(sgn * 0.1, 0.006, 0);
      c.rotation.z = sgn * 0.08;
      nbGroup.add(c);
      const pg = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.022, 0.26), paperM);
      pg.position.set(sgn * 0.097, 0.022, 0);
      pg.rotation.z = sgn * 0.08;
      nbGroup.add(pg);
    }
    const loose = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.003, 0.24), paperM);
    loose.position.set(0.07, 0.06, 0.01);
    loose.rotation.z = -0.5;
    nbGroup.add(loose);
    nbGroup.position.copy(nbPos);
    nbGroup.rotation.y = -0.5;
    nbGroup.scale.setScalar(1.45);
    nbGroup.visible = nb !== 'done';
    kit.group.add(nbGroup);
    kit.contact(nbPos.x, nbPos.z, 0.7);
    // à vista: uma luz fria e baixa (o mesmo céu do poço, rebatido na parede do fundo) deixa o canto do caderno legível desde o acordar; e o
    // pulso quente dele (o mesmo da brasa): o papel acende e apaga, um brilho no ar em cima e uma poça fraca no chão
    const nbLamp = kit.light(nbPos.x + 0.35, 1.25, nbPos.z + 0.55, 0xb9c6ea, 9);
    nbLamp.range = 4;
    nbGlow = kit.flameGlow(nbPos.x, 0.16, nbPos.z, 0.95, 0xffc878);
    nbGlow.visible = false;
    nbPool = kit.lightPool(nbPos.x, nbPos.z, 0.55, 0, 0xffc070);
    nbPool.opacity = 0;
    interactables.push({
      pos: nbPos,
      r: 2.3,
      label: Tr('Pegar o caderno', 'Take the notebook', 'Tomar el cuaderno'),
      enabled: () => (nb === 'shown' || nb === 'talked') && nbReady(),
      use: () => {
        const called = nb === 'talked';
        nb = 'taken';
        nbGroup.visible = false;
        if (nbGlow) nbGlow.visible = false;
        if (nbPool) nbPool.opacity = 0;
        ctx.sfx('gem');
        ctx.milestone('caderno');
        // o que o jogador já viu (o Poço) entra no caderno como "avistado"
        diary.markSeen('acender');
        diary.markSeen('brasa');
        ctx.freeze(true);
        // (uma palavra nova por frase: sem o chamado, LIVRO chega antes, sozinho)
        const lines = called ? [{ glyphs: ['voce', 'abrir', 'livro'], pic: 'abrir' }] : [{ glyphs: ['livro'], pic: 'livro' }, { glyphs: ['voce', 'abrir', 'livro'], pic: 'abrir' }];
        const ms = ctx.dieTalk(lines, { delay: 0.6 });
        window.setTimeout(() => {
          nb = 'call';
          nbT = 0;
          ui.setBookCall(true); // o botão do diário aparece pela 1ª vez, pulsando; a tela escurece em volta (no PC, com o aviso da tecla: App.tsx)
        }, ms + 600);
      },
    });
  }
  // o braseiro do Poço respira até o 1º uso (DESIGN.md §183: a ÚNICA dica de mecânica do jogo, só aqui, só a 1ª vez); o marco `fogo` vem com o
  // 1º fogo nele e fica no salvo: depois disso, nunca mais
  if (v === 1) braziers[0].enableBreath();
  const breathing = () => v === 1 && !ctx.flag('fogo') && !braziers[0].lit && !forced && ctx.have().die && !pickingUp;
  const updateNotebook = (dt: number, nLit: number, t: number) => {
    if (v !== 1) return;
    braziers[0].breathe(breathing() ? breath(t) : 0);
    if (nb === 'done') return;
    // (um marco dado de fora: um teste, ou o salvo que já tinha o caderno)
    if ((nb === 'shown' || nb === 'talked') && ctx.flag('caderno')) {
      nb = 'done';
      nbGroup.visible = false;
      if (nbGlow) nbGlow.visible = false;
      if (nbPool) nbPool.opacity = 0;
      return;
    }
    if (nb === 'shown' || nb === 'talked') {
      // respira (o mesmo pulso da brasa) só depois de o dado estar na mão
      const k = nbReady() ? breath(t) : 0;
      for (const m of nbMats) m.emissive.setRGB(0.42 * k, 0.27 * k, 0.1 * k);
      if (nbGlow) {
        nbGlow.visible = k > 0.001;
        nbGlow.material.opacity = 0.22 * k;
      }
      if (nbPool) nbPool.opacity = 0.2 * k;
    }
    if (nb === 'shown') {
      // acendeu o braseiro e o caderno continua no chão: o dado chama, olhando para ele
      if (nLit > 0 && nbReady()) nbT += dt;
      if (nbT > nbWait && !ctx.paused()) {
        nb = 'talked';
        ctx.lookAt(nbPos, 0.9);
        // enquanto o dado fala do caderno, o olhar fica nele (a cena trava; o jogador ainda pode pegar o caderno)
        ctx.pin(true);
        const ms = ctx.dieTalk([{ glyphs: ['livro'], pic: 'livro' }, { glyphs: ['voce', 'pegar', 'livro'], pic: 'pegar' }], { delay: 0.5 });
        window.setTimeout(() => ctx.pin(false), ms + 900);
      }
    }
    if (nb === 'call') {
      if (ui.bookCall() && !ui.diaryOpen()) {
        nbT += dt;
        if (nbT > 8) {
          nbT = 0;
          ctx.dieSay(['voce', 'abrir', 'livro'], { pic: 'abrir' }); // demorou: o dado repete, olhando para o canto
        }
      } else if (!ui.bookCall() && !ui.guided() && !ui.diaryOpen()) {
        nb = 'done';
        ctx.freeze(false);
        // a alegria uma vez só: aqui se o braseiro já arde (a porta abre agora); senão, ela vem com o fogo
        if (nLit > 0 || forced) ctx.dieTalk([{ glyphs: ['eu', 'sentir', 'alegria'], joy: true }], { delay: 0.6 });
        else if (nudge >= 0) nudge = 0; // (o pedido de acender recomeça a contar)
      }
    }
  };

  if (A2) propsVestibulo(kit, X0, X1, Z0, Z1); // (22/12, docs/props_salas.md: a fila de quem esperava a vez; o último tramo fica vazio)
  kit.bake();
  if (A2) {
    kit.group.userData.ownShadows = true;
    // tudo recebe sombra; fazem sombra só as peças de dentro da sala (as paredes e a abóbada são o limite)
    kit.group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.receiveShadow = true;
    });
    for (const c of casters) c.traverse((o) => (o.castShadow = true));
  }

  return {
    name: D.name,
    subtitle: D.subtitle,
    group: kit.group,
    surfaces: kit.surfaces,
    emitters: kit.emitters,
    inscriptions: kit.inscriptions,
    interactables,
    dieLie,
    shadowLight: moon,
    shaft: v === 1 ? new THREE.Vector3(SHAFT.x, H + 2.5, SHAFT.z) : undefined,
    skyHoles: v === 1 ? [[SHAFT.x, SHAFT.z]] : undefined, // o furo do UM (DESIGN.md §73, passo 4)
    wellTop: v === 1 ? new THREE.Vector3(SHAFT.x, H + 16, SHAFT.z) : undefined,
    doorZ: Z0,
    entranceZ: Z1,
    exit: door.exit,
    // 1ª sala: o jogador acorda perto da luz do poço, olhando pra ela
    start: v === 1 ? new THREE.Vector3(0.35, 0, SHAFT.z + 1.2) : new THREE.Vector3(0, 0, 1.2),
    startYaw: 0,
    fog: D.fog,
    ambient: D.ambient,
    boxes: [...boxes, ...kit.boxes],
    sockets: braziers.map((b) => b.socket),
    rects() {
      const r: ReturnType<Room['rects']> = braziers.map((b) => b.rect);
      r.push(...kit.rects);
      r.push([X0 - 2, Z0, X0, Z1 + 0.5]);
      if (SIDE) r.push([X1, Z0, X1 + 2, DZ - DSPAN], [X1, DZ + DSPAN, X1 + 2, Z1 + 0.5], [X0 - 1, Z0 - 2, X1 + 1, Z0]);
      else r.push([X1, Z0, X1 + 2, Z1 + 0.5]);
      if (v === 1) r.push([X0 - 2, Z1, X1 + 2, Z1 + 0.5]);
      else r.push(...(entrance?.rects() ?? []));
      if (v === 2) {
        for (const z of [-5, -9.5]) r.push([X0, z - 0.4, X0 + 0.8, z + 0.4], [X1 - 0.8, z - 0.4, X1, z + 0.4]);
        r.push([X1 - 0.55, -8.45, X1, -6.05], [-3.9, -7.95, -3.2, -7.25]); // o banco e a aduela caída
      }
      r.push(...door.rects(doorOpen > 0.85));
      return r;
    },
    clampDie(p, vel, e, R) {
      const inShaft = v === 1 && Math.hypot(p.x - SHAFT.x, p.z - SHAFT.z) < SHAFT.r - R; // dentro do poço o "teto" é lá em cima
      if (p.y > H - R && p.y < H + 0.6 && !inShaft) { // o teto só existe na altura do teto (lá em cima, no pátio, o dado cai livre)
        p.y = H - R;
        if (vel.y > 0) vel.y = -vel.y * e;
      }
      if (p.x < X0 + R) {
        p.x = X0 + R;
        if (vel.x < 0) vel.x = -vel.x * e;
      } else if (p.x > X1 - R) {
        p.x = X1 - R;
        if (vel.x > 0) vel.x = -vel.x * e;
      }
      if (p.z < Z0 + R + 0.03) {
        p.z = Z0 + R + 0.03;
        if (vel.z < 0) vel.z = -vel.z * e;
      } else if (p.z > Z1 - R) {
        p.z = Z1 - R;
        if (vel.z > 0) vel.z = -vel.z * e;
      }
    },
    groundY: () => 0,
    surfaceAt: (x, z) => kit.surfaceAt(x, z),
    // o som do lugar (§60): no Poço, o vento lá de fora desce pela boca do poço e uma gota cai lá de cima no entulho; a sala é pequena e abafada
    ambience:
      v === 1
        ? {
            size: 0.3,
            wind: windNear([{ x: SHAFT.x, z: SHAFT.z, y: H, r: 6, k: 0.5 }], 0.05),
            drips: [
              { x: SHAFT.x + 0.5, y: 0.1, z: SHAFT.z - 0.4 },
              { x: X0 + 0.2, y: 0.1, z: Z0 + 4.4 },
            ],
          }
        : A2
          ? { raros: rarosFila(X0) } // (o banco e a corda da fila, de longe em longe)
          : undefined,
    dieFloor: () => 0,
    holdsDie: () => false,
    update(dt, t) {
      // a névoa do pátio gira devagar em volta do poço, sobe e desce, engrossa e afina; a cinza cai
      ashFall?.(dt, t);
      for (const m of mist) {
        m.a += m.sp * dt;
        m.s.position.set(Math.sin(m.a) * m.r, m.y + Math.sin(t * 0.3 + m.ph) * 0.25, Math.cos(m.a) * m.r);
        (m.s.material as THREE.SpriteMaterial).opacity = m.base * (0.75 + 0.25 * Math.sin(t * 0.21 + m.ph));
      }
      kit.tick(dt, t);
      for (const f of lifeFx) f(t);
      if (v === 1 && ctx.flag('caiu') && !ctx.have().die) {
        // o dado no chão pede ajuda: pulsa e murmura, enquanto o jogador não o pega
        diePos.copy(ctx.die.pos);
        ctx.dieGlow(0.5 + 0.35 * Math.sin(t * 2.4));
        if (!pickingUp && !ctx.paused()) {
          murmurT += dt;
          if (murmurT > 25) { // raro: enquanto ele fala o "Pegar o dado" some (nada se sobrepõe), então ele quase não interrompe
            murmurT = 0;
            ctx.dieSay(MURMURS[murmurN++ % MURMURS.length]); // o dado fala por balão, nunca pela caixa de conversa
          }
        }
      }
      // acender
      for (const b of braziers) {
        if (v !== 4 && b.touched()) {
          b.light(true);
          if (v === 1) ctx.milestone('fogo');
        }
        b.update(t);
      }
      const nLit = braziers.filter((b) => b.lit).length;
      updateNotebook(dt, nLit, t);
      if (v === 1) {
        if (nudge >= 0 && nLit === 0 && !ctx.paused()) {
          nudge += dt;
          if (nudge > 50) {
            nudge = 0;
            ctx.dieSay(['acender', 'brasa']); // repete o pedido se o jogador demorar
          }
        }
        if (nLit > 0 && nudge >= 0) {
          nudge = -1;
          // comemoração: ele reage quando o braseiro pega (depois da cena do fogo): "VOCÊ ACENDER CONFIRMADO", e logo em seguida a alegria dele.
          // (DESIGN.md §183) A alegria só com o caderno já lido (a porta abre agora); senão ela espera o caderno, e o dado chama por ele depois
          const ms = ctx.dieTalk(nb === 'done' ? [{ glyphs: ['voce', 'acender', 'conf'], joy: true }, { glyphs: ['eu', 'sentir', 'alegria'] }] : [{ glyphs: ['voce', 'acender', 'conf'], joy: true }], { delay: 1.9 });
          nbWait = ms / 1000 + 1.2;
        }
      }
      if (nLit > prevLit) flash = 1;
      prevLit = nLit;
      flash = Math.max(0, flash - dt / 1.3);
      let want = 0;
      if (v === 1) want = nLit >= 1 && nb === 'done' ? 1 : 0; // (DESIGN.md §183) sem o caderno, a porta do Poço não abre
      else if (v === 2 || v === 3) {
        // o número tem que ser EXATO: com mais braseiros do que o pedido, a Casa apaga tudo
        const need = v === 2 ? 2 : 3;
        want = nLit === need ? 1 : 0; // (o trinco do caderno saiu daqui: desde §183 ele fica no Poço)
        if (nLit > need) {
          overlit += dt;
          if (overlit > 1.6) {
            braziers.forEach((b) => b.light(false));
            overlit = 0;
          }
        } else overlit = 0;
      } else {
        evalT -= dt;
        if (!solved && evalT <= 0 && ctx.chalk.revision !== lastRev) {
          evalT = 0.25;
          lastRev = ctx.chalk.revision;
          if (gapReads()) {
            solved = true;
            ctx.sfx('piece');
          }
        }
        want = solved ? 1 : 0;
      }
      if (forced && (v !== 1 || nb === 'done')) want = 1; // (no Poço, a sala resolvida de um salvo antigo ainda espera o caderno: §183)
      if (want && !prevWant) {
        ctx.sfx('door');
        if (!marked) {
          marked = true;
          if (v <= 3) ctx.milestone(v === 1 ? 'fogo' : v === 2 ? 'dois' : 'tres');
        }
      } else if (!want && prevWant && doorOpen > 0.15) ctx.sfx('doorClose');
      prevWant = want;
      doorOpen += (want - doorOpen) * Math.min(1, dt * 2.4);
      door.setOpen(doorOpen);
      door.lampMats[0].color.setHex(want ? 0xff7a2e : LAMP_OFF);
      // reações dos glifos
      const open = doorOpen > 0.5;
      glow('acender', v === 4 ? (open ? 1 : 0) : nLit > 0 ? 1 : 0, dt);
      glow('brasa', Math.max(flash, open ? 0.6 : 0), dt);
      glow('conf', open ? 1 : 0, dt);
      // a Casa "lê" a frase quando a porta abre: as palavras acendem uma a uma, da esquerda para a direita
      readT = open ? readT + dt : 0;
      ins.panels.forEach((p, k) => {
        if (open && readT > 0.15 + k * 0.4 && p.id) p.fire = Math.max(p.fire ?? 0, Math.min(1, (readT - (0.15 + k * 0.4)) * 4));
      });
      if (v === 2 || v === 3) glow(v === 2 ? 'n2' : 'n3', open ? 1 : Math.min(1, nLit / (v === 2 ? 2 : 3)) * (nLit > (v === 2 ? 2 : 3) ? 0.3 : 1), dt);
    },
    skip() {
      forced = true;
      solved = true;
      readT = 99;
      prevWant = 1;
      doorOpen = 1;
      marked = true;
    },
    isSolved: () => (v === 1 ? (forced && nb === 'done') || doorOpen > 0.5 : forced || solved || doorOpen > 0.5),
    reset() {
      braziers.forEach((b) => b.light(v === 4, true));
      doorOpen = 0;
      prevWant = 0;
      solved = false;
      overlit = 0;
      door.setOpen(0);
    },
    dispose() {},
  };
}
