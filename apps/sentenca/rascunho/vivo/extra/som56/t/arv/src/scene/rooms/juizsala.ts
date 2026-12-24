// A SALA DO JUIZ (?ir=juiz; DESIGN.md §210). Pedido do Pedro (14/12): o Juiz deixa de ser só quadro de teste e vira uma SALA em que se anda, em
// primeira pessoa, com a mão e o dado de sempre. FORA do jogo e da planta (o capítulo 7 ainda não tem mapa: CLAUDE.md, «o mapa vem antes»): uma
// sala só, atrás da chave, sem puzzle; nada é gravado, nenhum furo, gema ou salvo conta.
// O CAMINHO, contínuo (o jogador anda para −z o tempo todo):
//  1. O CORREDOR QUE SE DESFAZ (a galeria de `?vitrine=casafrase&mover=1`, que o Pedro aprovou: casafrase.ts): a cantaria do capítulo 1 solta os
//     blocos, cada um vira um símbolo e voa para o fundo; atrás da pedra, as linhas da sentença. O avanço da Casa se desfazendo segue os passos
//     (nunca volta). Lá no fundo, o ponto de luz do centro cresce e, perto do fim, TUDO CLAREIA ATÉ O BRANCO (o véu do pós-processo: o mundo vai
//     para o branco e a mão e o dado ficam por cima).
//  2. O BRANCO fica um instante e, DE REPENTE, TUDO APAGA: o ESCURO TOTAL. Não há nada desenhado (a galeria e a concha escondidas); só o dado na
//     mão e os passos, mais lentos, num lugar que soa enorme.
//  3. NUM PONTO FIXO (2 m dentro da concha, a 17,4 m do 1º degrau: dali o Juiz cabe INTEIRO na tela, pedido do Pedro) a CASA TREME (o tremor da
//     passagem de capítulo, com a Casa se acomodando), o passo fica preso, o controle trava, a música corta e o olhar vai sozinho para a frente.
//  4. A REVELAÇÃO, devagar: uma LINHA DE LUZ sobe do chão e acende só as QUINAS da cátedra (os degraus, o assento, os braços, a estela) e se perde
//     lá em cima, no escuro da estela (nada de linha reta atravessando a imagem: o que o Pedro aprovou no trailer); o assento vazio se enche de
//     marfim e ESVAZIA (a respiração, com o pó); os ecos aparecem de cabeça baixa; a luz do poço chega ao lugar do acusado. Então ele FALA: o
//     losango acende em dourado e TALHA a linha, símbolo a símbolo (a nota da escrita que acende em cada um), os ecos erguem a cabeça, o dado olha
//     para a boca dele.
//  5. A luz assenta, a pedra se fecha, o controle volta: o jogador pode olhar em volta e andar pela concha. O Juiz segue respirando; não fala mais.
// ELA não está (pedido do Pedro: o Escrivão fora do trailer); a varanda dela também não (sem ela, a fenda de luz fria só tirava o olho do Juiz).
// A CONCHA desta sala é a do quadro do cap. 7 FECHADA: as curvas dão a volta inteira e a parede de trás tem uma GARGANTA (a fenda por onde se
// chega), da largura da galeria; atrás de quem olha, o chão e a garganta somem no escuro.
// Para gravar (só em desenvolvimento): `__juizSala` (etapas, tempos, o HUD sem a mira com a mão e o dado), abaixo.
import * as THREE from 'three';
import { Kit } from '../kit';
import { usePalette } from '../fundo';
import { CASA, makeCasaFrase } from './casafrase';
import { makeJuizSet } from './juiz';
import { COVE, ZW, smoothTexture } from './cap7estilo';
import type { Box, Ctx, Rect, Room } from '../types';
import { T } from '../../i18n';

const ss = THREE.MathUtils.smoothstep;
// ══ O CAMINHO (z local; o jogador anda para −z) ══
const OZ = 36; // a galeria fica 36 m para trás: o fim dela (o z −26 dela) encosta na boca da garganta (z = 10)
const Z_START = CASA.Z0 + OZ - 0.8; // onde se começa, dentro da galeria
const Z_WHITE0 = 28.5; // o branco começa a subir
const Z_WHITE1 = 19.5; // tudo branco
const HOLD_WHITE = 0.9; // segundos de branco inteiro antes de tudo apagar
const Z_STOP = 8; // o tremor (o Juiz inteiro na tela)
const LOOK = new THREE.Vector3(0, 5.4, -10.5); // para onde o olhar vai no tremor (o meio da cátedra, um pouco acima do assento)
// ══ A CONCHA FECHADA ══
const WALL_H = 46; // (a altura da parede da concha do quadro, cap7estilo.ts)
const LW = 11; // meia largura da parede das marcas (a mesma do quadro)
const RA = 12; // o raio das curvas dos lados (o mesmo)
const BACKZ = ZW + 2 * RA; // a parede de trás (z = 10): as curvas dão a volta inteira
const THROAT = CASA.HW + COVE; // a garganta: a base da parede a 5,4 m do meio; com a curva do chão, o piso fica com 2,2 m (o da galeria)
const RHO = 1.2; // o raio da quina da boca da garganta
const Z_END = CASA.Z0 + OZ + 2; // até onde a garganta vai (atrás do começo da galeria: some no escuro antes)
const FLOOR_BACK = BACKZ - COVE; // onde o piso da concha acaba atrás (o pé da curva da parede de trás)
// ══ O TEMPO DA REVELAÇÃO (segundos desde o tremor) ══
const TL = {
  shake: 2.4, // o tremor
  reveal: 3.2, // a cátedra aparece: a linha de luz sai do chão
  riseTop: 8.4, // ela chega ao alto da cátedra (13 m)
  riseEnd: 10.0, // e se perde lá em cima, na estela (28 m), apagando
  inhale: 6.4, // o assento se enche de marfim...
  hold: 9.6,
  exhale: 10.4, // ...e esvazia, com o pó (2,2 s)
  ecos: 7.2, // os ecos aparecem (2 s)
  luz: 8.4, // a luz do poço chega (3 s)
  speak: 12.8, // ele fala (o losango acende)
};

type Fase = 'corredor' | 'branco' | 'escuro' | 'juiz';

// a concha do quadro do cap. 7 (cap7estilo.ts) com a volta inteira e a garganta: em planta, de uma ponta da garganta à outra, passando pela
// parede das marcas; o perfil é o mesmo (a curva em que o chão vira parede e a parede reta até se perder)
function shellLoopGeo() {
  const right: [number, number, number, number][] = []; // x, z, nx, nz (a normal para dentro)
  for (let i = 0; i <= 11; i++) right.push([(LW * i) / 11, ZW, 0, 1]);
  for (let i = 1; i <= 48; i++) {
    const a = (Math.PI * i) / 48;
    right.push([LW + Math.sin(a) * RA, ZW + RA - Math.cos(a) * RA, -Math.sin(a), Math.cos(a)]);
  }
  for (let i = 1; i <= 6; i++) right.push([LW + ((THROAT + RHO - LW) * i) / 6, BACKZ, 0, -1]);
  for (let i = 1; i <= 8; i++) {
    const b = -Math.PI / 2 - (Math.PI / 2) * (i / 8);
    right.push([THROAT + RHO + RHO * Math.cos(b), BACKZ + RHO + RHO * Math.sin(b), Math.cos(b), Math.sin(b)]);
  }
  const zs = BACKZ + RHO;
  for (let i = 1; i <= 10; i++) right.push([THROAT, zs + ((Z_END - zs) * i) / 10, -1, 0]);
  // a volta inteira: da ponta esquerda da garganta até o meio da frente (o lado esquerdo, espelhado e de trás para a frente), e o direito
  const plan = [...right.slice(1).reverse().map(([x, z, nx, nz]) => [-x, z, -nx, nz] as [number, number, number, number]), ...right];
  const prof: [number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * (Math.PI / 2);
    prof.push([COVE - Math.sin(a) * COVE, COVE - Math.cos(a) * COVE]);
  }
  for (let y = COVE + 4; y <= WALL_H; y += 6) prof.push([0, y]);
  const ud: number[] = [0];
  for (let j = 1; j < prof.length; j++) ud.push(ud[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let acc = 0;
  plan.forEach(([x, z, nx, nz], i) => {
    if (i) acc += Math.hypot(x - plan[i - 1][0], z - plan[i - 1][1]);
    prof.forEach(([inw, h], j) => {
      pos.push(x + nx * inw, h, z + nz * inw);
      uv.push(acc / 3, ud[j] / 3);
    });
  });
  const W = prof.length;
  for (let i = 0; i < plan.length - 1; i++)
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

// a pedra lisa que apaga para trás: atrás da parede de trás (a garganta, o chão por onde se veio) ela some no escuro em vez de acabar
function fadeBack(mat: THREE.MeshLambertMaterial) {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vWZ;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWZ = (modelMatrix * vec4(transformed, 1.0)).z;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vWZ;')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>\ngl_FragColor.rgb *= 1.0 - smoothstep(${(BACKZ - 1).toFixed(1)}, ${(BACKZ + 9).toFixed(1)}, vWZ);`);
  };
  mat.customProgramCacheKey = () => 'juizsala:fadeBack';
}

// esconde (ou mostra) uma parte da sala: some da imagem E da mira (a camada 1, que nem a câmera nem a mira enxergam: o fantasma do posicionar
// não pode aparecer num chão escondido, no escuro)
function hidePart(g: THREE.Object3D, hidden: boolean) {
  g.visible = !hidden;
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh || (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints) o.layers.set(hidden ? 1 : 0);
  });
}

export function buildJuizSala(ctx: Ctx): Room {
  usePalette(61);
  usePalette(7);
  const root = new THREE.Group();

  // ══ A GALERIA QUE SE DESFAZ (a peça do casafrase.ts, 36 m para trás) ══
  const kitC = new Kit('crypt');
  kitC.lively = true;
  let P = 0.12; // o avanço da Casa se desfazendo (só cresce)
  const eye = new THREE.Vector3();
  const camC = new THREE.Vector3();
  const casa = makeCasaFrase(kitC, ctx, {
    mover: true,
    P: () => P,
    cam: () => {
      // (o olho, nas coordenadas da galeria; com a câmera do trailer, a dela)
      const tc = import.meta.env.DEV ? ((globalThis as Record<string, unknown>).__trailerCam as { p: number[] } | undefined) : undefined;
      if (tc) return camC.set(tc.p[0], tc.p[1], tc.p[2] - OZ);
      return camC.copy(ctx.player.pos).setZ(ctx.player.pos.z - OZ);
    },
  });
  kitC.bake();
  kitC.group.position.z = OZ;
  // (as luzes da galeria em coordenadas da SALA: o motor as põe pela sala, não pelo grupo)
  for (const e of kitC.emitters) {
    e.pos.z += OZ;
    e.hot?.setZ(e.hot.z + OZ);
    e.moth?.setZ(e.moth.z + OZ);
  }
  root.add(kitC.group);
  const casaE = kitC.emitters.map((e) => e.intensity);
  // o que segura o jogador e o dado na galeria: as pilastras (saltam 30 cm da parede) e o braseiro
  const RIB_Z = CASA.RIB.map((z) => z + OZ);
  const rectsCasa: Rect[] = [];
  const boxesCasa: Box[] = [];
  for (const z of RIB_Z)
    for (const s of [-1, 1]) {
      rectsCasa.push(s < 0 ? [-CASA.HW, z - 0.3, -CASA.HW + 0.3, z + 0.3] : [CASA.HW - 0.3, z - 0.3, CASA.HW, z + 0.3]);
      boxesCasa.push({ min: new THREE.Vector3(s < 0 ? -CASA.HW - 0.1 : CASA.HW - 0.32, 0, z - 0.32), max: new THREE.Vector3(s < 0 ? -CASA.HW + 0.32 : CASA.HW + 0.1, 2.85, z + 0.32) });
    }
  {
    const r = casa.braz.rect;
    rectsCasa.push([r[0], r[1] + OZ, r[2], r[3] + OZ]);
    for (const b of casa.braz.boxes) boxesCasa.push({ min: b.min.clone().setZ(b.min.z + OZ), max: b.max.clone().setZ(b.max.z + OZ) });
  }

  // ══ O CENTRO: o chão, a concha fechada e a cátedra (a peça do juiz.ts, sem ela) ══
  const kitJ = new Kit('crypt');
  const STONE = new THREE.MeshLambertMaterial({ map: smoothTexture(701, 150), side: THREE.DoubleSide });
  fadeBack(STONE);
  {
    const zf0 = ZW - 0.5;
    const L = Z_END - zf0;
    const g = new THREE.PlaneGeometry(70, L);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (70 / 3), uv.getY(i) * (L / 3));
    const floor = new THREE.Mesh(g, STONE);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, zf0 + L / 2);
    kitJ.add(floor);
  }
  kitJ.add(new THREE.Mesh(shellLoopGeo(), STONE));
  const set = makeJuizSet(kitJ, {
    ela: false,
    revelar: true,
    hold: 2.6,
    luzes: root, // (a luz do poço fica fora do que se esconde: o número de luzes não muda, nada recompila na hora da revelação)
    onGlyph: (i, n, at) => ctx.glyphLight?.(i, n, at), // (a nota da escrita que acende, em cada símbolo que ele talha)
  });
  kitJ.bake();
  root.add(kitJ.group);
  const tempos = set.tempos;
  const T_CONTROL = TL.speak + tempos.fade + 1.3; // o controle volta: a linha já apagou e a luz assentou

  // ══ O ESTADO ══
  let fase: Fase = 'corredor';
  let tw = 0; // (o branco inteiro) há quanto tempo
  let Tj = 0; // (fase do Juiz) segundos desde o tremor
  let tIn = 0; // segundos na galeria
  let frozen = false;
  let partsKey = ''; // (o que está escondido agora: refeito quando muda, e depois de o motor repor as camadas)
  const fired = new Set<string>();
  let pausaT: number | null = null; // (só em desenvolvimento: o instante congelado para as capturas)
  const FOG_C = { color: '#050405', near: 12, far: 70 };
  const PAL = { de: 61, para: 7, k: 0 }; // (os mesmos objetos a cada quadro: nada novo na memória)
  const VEU: [number, number, number, number] = [1, 1, 1, 0];
  const FOG_J = { color: '#020203', near: 18, far: 66 };
  const room: Room = {
    chapter: 7,
    name: 'Teste · A sala do Juiz',
    subtitle: T('O centro.', 'The center.', 'El centro.'),
    theme: 'crypt',
    group: root,
    surfaces: [...kitC.surfaces, ...kitJ.surfaces],
    emitters: [...kitC.emitters, ...kitJ.emitters],
    inscriptions: [...kitJ.inscriptions],
    doorZ: ZW,
    entranceZ: CASA.Z0 + OZ,
    start: new THREE.Vector3(0, 0, Z_START),
    startYaw: 0,
    fog: { ...FOG_C },
    ambient: { color: 0x8a7c74, intensity: 0.8 },
    boxes: [...kitJ.boxes, ...boxesCasa],
    rects: () => (fase === 'corredor' || fase === 'branco' ? RECTS_C : RECTS),
    clampPlayer(p) {
      // as curvas dos lados da concha: o piso acaba onde a parede começa a subir (a 3,2 m da base dela)
      const ax = Math.abs(p.x);
      if (ax <= LW) return;
      const dx = ax - LW;
      const dz = p.z - (ZW + RA);
      const d = Math.hypot(dx, dz);
      const max = RA - COVE - 0.3;
      if (d > max) {
        p.x = Math.sign(p.x) * (LW + (dx / d) * max);
        p.z = ZW + RA + (dz / d) * max;
      }
    },
    clampDie(p, v, e, R) {
      if (p.y < R) {
        p.y = R;
        if (v.y < 0) v.y = -v.y * e;
      }
      const ax = Math.abs(p.x);
      // a galeria e a garganta (atrás do pé da parede de trás): só o piso dela, |x| < 2,2
      const xin = CASA.HW - R;
      const zb = FLOOR_BACK - R;
      if (p.z > zb && ax > xin) {
        if (p.z - zb < ax - xin) {
          p.z = zb;
          if (v.z > 0) v.z = -v.z * e;
        } else {
          p.x = Math.sign(p.x) * xin;
          if (v.x * p.x > 0) v.x = -v.x * e;
        }
      }
      if (p.z > CASA.Z0 + OZ - R) {
        p.z = CASA.Z0 + OZ - R;
        if (v.z > 0) v.z = -v.z * e;
      }
      // a frente (o pé da curva da parede das marcas, atrás da cátedra) e as curvas dos lados
      if (ax <= LW && p.z < ZW + COVE + R) {
        p.z = ZW + COVE + R;
        if (v.z < 0) v.z = -v.z * e;
      }
      if (ax > LW) {
        const dx = ax - LW;
        const dz = p.z - (ZW + RA);
        const d = Math.hypot(dx, dz);
        const max = RA - COVE - R;
        if (d > max) {
          const nx = (Math.sign(p.x) * dx) / d;
          const nz = dz / d;
          p.x = Math.sign(p.x) * (LW + (dx / d) * max);
          p.z = ZW + RA + nz * max;
          const vn = v.x * nx + v.z * nz;
          if (vn > 0) {
            v.x -= (1 + e) * vn * nx;
            v.z -= (1 + e) * vn * nz;
          }
        }
      }
    },
    groundY: () => 0,
    dieFloor: () => 0,
    holdsDie: () => false,
    // o passo: devagar no corredor, mais devagar no escuro (pisando onde não se vê); na concha, depois da fala, solene
    ritmo: () => (fase === 'corredor' ? 0.55 : fase === 'branco' ? 0.5 : fase === 'escuro' ? 0.42 : 0.75),
    // o som do lugar: a galeria abafada; do escuro em diante, enorme (os passos voltam de longe)
    ambience: { size: () => (fase === 'corredor' || fase === 'branco' ? 0.45 : 1), quiet: true },
    // a cor: a da Casa lembrada (a pedra do capítulo 1 que ainda resiste) até o branco; depois, a do capítulo 7
    paleta: () => ((PAL.k = fase === 'corredor' || fase === 'branco' ? 0 : 1), PAL),
    veu: () => (fase === 'corredor' || fase === 'branco' ? (white > 0.001 ? ((VEU[3] = white), VEU) : null) : null),
    // na revelação a mão desce para o canto (o Juiz inteiro na tela: o dado tapava o braço direito); volta com o controle
    maoNoCanto: () => corner,
    update(dt, t) {
      update(dt, t);
    },
    reset() {
      setFase('corredor');
      partsKey = '';
    },
    dispose() {},
  };
  // os obstáculos que ficam sempre: a galeria e a garganta (só o piso do meio), o começo da galeria (atrás de quem chega), a curva do chão na
  // frente e a cátedra
  const RECTS: Rect[] = [
    [-30, FLOOR_BACK, -CASA.HW, Z_END + 1],
    [CASA.HW, FLOOR_BACK, 30, Z_END + 1],
    [-CASA.HW, CASA.Z0 + OZ, CASA.HW, Z_END + 1],
    [-LW, ZW - 6, LW, ZW + COVE],
    ...set.rects,
  ];
  const RECTS_C: Rect[] = [...RECTS, ...rectsCasa];

  // ══ AS PARTES À VISTA ══
  // (o motor repõe as camadas da sala inteira quando o jogador nasce nela: uma peça de cada parte diz se a camada ainda é a que deixamos)
  const firstMesh = (g: THREE.Object3D) => {
    let m: THREE.Object3D | null = null;
    g.traverse((o) => {
      if (!m && (o as THREE.Mesh).isMesh) m = o;
    });
    return m as THREE.Object3D | null;
  };
  const sentC = firstMesh(kitC.group);
  const sentJ = firstMesh(kitJ.group);
  const applyParts = () => {
    const key = fase === 'corredor' || fase === 'branco' ? 'C' : fase === 'escuro' || Tj < TL.reveal ? '-' : 'J';
    const layersOk = (!sentC || sentC.layers.mask === (key === 'C' ? 1 : 2)) && (!sentJ || sentJ.layers.mask === (key === 'J' ? 1 : 2));
    if (key === partsKey && layersOk) return;
    partsKey = key;
    hidePart(kitC.group, key !== 'C');
    hidePart(kitJ.group, key !== 'J');
    if (key !== 'C') for (const e of kitC.emitters) e.intensity = 0;
    else kitC.emitters.forEach((e, i) => (e.intensity = casaE[i]));
  };
  const freeze = (on: boolean) => {
    if (on === frozen) return;
    frozen = on;
    ctx.freeze(on);
  };
  const setFase = (f: Fase) => {
    fase = f;
    if (f === 'corredor') {
      P = 0.12;
      tIn = 0;
      tw = 0;
      white = 0;
      corner = 0;
      Tj = 0;
      fired.clear();
      freeze(false);
      ctx.musica?.(true);
      Object.assign(room.fog, FOG_C);
      room.ambient.color = 0x8a7c74;
      room.ambient.intensity = 0.8;
    } else if (f === 'escuro') {
      Object.assign(room.fog, FOG_J);
      room.ambient.color = 0x8a8a92;
      room.ambient.intensity = 0;
      white = 0;
    }
    applyParts();
  };
  // O TREMOR: o chão treme e prende o passo, o controle trava, a música corta, a Casa se acomoda, o dado se encolhe; o olhar vai para a frente
  // (com `quieto`, só o estado: as capturas que começam mais adiante)
  const trigger = (quieto = false) => {
    fase = 'juiz';
    Tj = 0;
    fired.clear();
    fired.add('tremor');
    freeze(true);
    ctx.musica?.(false);
    if (!quieto) {
      ctx.shake(1.25, TL.shake, 1);
      ctx.sfx('houseSettle');
      ctx.dieReact('shake');
      ctx.lookAt(LOOK, 2.2);
    }
    applyParts();
  };
  let white = 0;
  let corner = 0; // (a mão no canto: suave)
  const sun0 = casa.sun.scale.x;

  const update = (dt: number, t: number) => {
    const p = ctx.player.pos;
    eye.copy(p);
    corner += ((fase === 'juiz' && Tj < T_CONTROL ? 1.5 : 0) - corner) * Math.min(1, dt * 1.6);
    if (fase === 'corredor' || fase === 'branco') {
      tIn += dt;
      const u = THREE.MathUtils.clamp((Z_START - p.z) / (Z_START - Z_WHITE1), 0, 1);
      // a Casa se desfaz com os passos (e um pouco sozinha, para quem para no começo); nunca se refaz
      P = Math.max(P, 0.12 + 1.5 * u, Math.min(0.55, 0.12 + 0.02 * tIn));
      const w = Math.pow(ss(-p.z, -Z_WHITE0, -Z_WHITE1), 1.6);
      white = fase === 'branco' ? 1 : w;
      // a luz do fundo cresce: o ponto de luz do centro e as luzes brancas da galeria
      casa.sun.scale.setScalar(sun0 * (1 + 11 * Math.pow(u, 2.2)));
      for (const l of casa.lights) l.e.intensity = l.k * (1 + 2.5 * u);
      casa.update(dt, t);
      if (fase === 'corredor' && w >= 0.999) {
        fase = 'branco';
        tw = 0;
      }
      if (fase === 'branco') {
        tw += dt;
        if (tw >= HOLD_WHITE) setFase('escuro'); // DE REPENTE, TUDO APAGA
      }
    } else if (fase === 'escuro') {
      if (p.z <= Z_STOP) trigger();
    } else {
      // ── A REVELAÇÃO ──
      if (pausaT == null) Tj += dt;
      else Tj = pausaT;
      const once = (k: string, at: number, f: () => void) => {
        if (Tj >= at && !fired.has(k)) {
          fired.add(k);
          f();
        }
      };
      once('revela', TL.reveal, () => {
        ctx.sfx('altarGlow'); // (o som da luz que acende no nicho do altar: a revelação, discreta, sem pedra)
        ctx.dieReact('perk');
      });
      once('fala', TL.speak, () => ctx.dieLook(set.mouth, tempos.lineEnd + 2)); // (o dado olha para a boca dele enquanto ele talha)
      once('controle', T_CONTROL, () => freeze(false));
      // a linha de luz que sobe pelo contorno: devagar nos degraus, mais depressa no assento e nos braços, devagar na boca; depois se perde
      // lá em cima, acelerando, na estela
      let rise = -50;
      if (Tj >= TL.reveal) {
        rise =
          Tj < TL.riseTop
            ? -0.4 + 13.4 * ss(Tj, TL.reveal, TL.riseTop)
            : Tj < TL.riseEnd
              ? 13 + 15 * ((Tj - TL.riseTop) / (TL.riseEnd - TL.riseTop)) ** 2
              : 60;
      }
      // o contorno já aceso: forte enquanto a luz sobe (a cátedra é só um desenho de luz no escuro) e some quando a luz do poço chega (a pedra
      // aparece; o desenho por cima dela virava planta de arquiteto)
      const edge = 0.75 * (1 - ss(Tj, TL.luz, TL.luz + 2));
      // o sopro: uma respiração inteira (encher, segurar, esvaziar com o pó), antes de falar; depois da fala, o relógio dele
      const E = Tj >= TL.speak ? Tj - TL.speak : -1;
      const talking = E >= 0 && E < tempos.speech;
      let breath: number | null = null;
      let puff = 0;
      if (E < 0) {
        breath = Tj < TL.hold ? ss(Tj, TL.inhale, TL.hold) : Tj < TL.exhale ? 1 : 1 - ss(Tj, TL.exhale, TL.exhale + 2.2);
        puff = Tj >= TL.exhale && Tj < TL.exhale + 2.2 ? 0.8 * Math.sin((Math.PI * (Tj - TL.exhale)) / 2.2) : 0;
      }
      const luz = ss(Tj, TL.luz, TL.luz + 3);
      room.ambient.intensity = 0.3 * luz;
      set.update(dt, t, {
        E: talking ? E : -1,
        bt: Tj - TL.speak - tempos.speech + 8.2, // (depois da fala: o sopro recomeça logo, do descanso)
        breath: talking ? null : breath,
        puff,
        luz,
        ecos: ss(Tj, TL.ecos, TL.ecos + 2),
        rise,
        edge,
      });
      applyParts();
      return;
    }
    // (antes da revelação a cátedra fica apagada e escondida: tudo dela em zero)
    set.update(dt, t, { E: -1, breath: 0, puff: 0, luz: 0, ecos: 0, rise: -50, edge: 0 });
    applyParts();
  };

  // ══ PARA GRAVAR (só em desenvolvimento; tools/trailer/, o relógio virtual vt.js): tudo anda pelo relógio do jogo, quadro a quadro ══
  if (import.meta.env.DEV) {
    const G = globalThis as Record<string, unknown>;
    const mdd = () => G.__mdd as { place(x: number, z: number, yaw: number, pitch: number): void; w(i: number, x: number, y: number, z: number): number[] } | undefined;
    const put = (z: number, yaw = 0, pitch = -0.04) => {
      const m = mdd();
      if (!m) return;
      const w = m.w(0, 0, 0, z);
      m.place(w[0], w[2], yaw, pitch);
    };
    // o olhar já virado para a cátedra (do lugar do tremor)
    const lookFrom = (z: number) => {
      const dz = LOOK.z - z;
      return { yaw: Math.atan2(-LOOK.x, -dz), pitch: Math.atan2(LOOK.y - 1.6, Math.abs(dz)) };
    };
    let hudTag: HTMLStyleElement | null = null;
    G.__juizSala = {
      // os tempos, para casar a imagem com o som (segundos desde o tremor; `linha` = do 1º ao último símbolo talhado)
      tempos: {
        tremor: [0, TL.shake],
        revela: TL.reveal,
        contornoNoAlto: TL.riseTop,
        assentoCheio: TL.hold,
        sopro: [TL.exhale, TL.exhale + 2.2],
        ecos: TL.ecos,
        luzDoPoco: [TL.luz, TL.luz + 3],
        fala: TL.speak,
        linha: [TL.speak + tempos.rule, TL.speak + tempos.lineEnd],
        // (§211) o brilho do fim: começa, chega à última letra, assentou
        brilho: tempos.glow.map((x) => TL.speak + x),
        simbolos: tempos.glyphs,
        apaga: TL.speak + tempos.fade,
        controle: T_CONTROL,
        z: { comeco: Z_START, brancoComeca: Z_WHITE0, brancoInteiro: Z_WHITE1, segurarBranco: HOLD_WHITE, tremor: Z_STOP },
      },
      // começa numa etapa: 'corredor' (o começo), 'branco' (tudo branco, prestes a apagar), 'escuro' (logo depois do corte), 'tremor' (no ponto
      // dele, agora), 'revela' | 'fala' | 'depois' (o controle de volta), com `s` segundos já passados nela
      etapa(nome: string, s = 0) {
        setFase('corredor');
        partsKey = '';
        if (nome === 'corredor') {
          put(Z_START);
          tIn = s;
          return;
        }
        if (nome === 'branco') {
          put(Z_WHITE1);
          P = 1.62;
          fase = 'branco';
          tw = s;
          white = 1;
          applyParts();
          return;
        }
        setFase('escuro');
        if (nome === 'escuro') {
          put(Z_WHITE1 - 1 - s * 4.2 * 0.42);
          return;
        }
        const lk = lookFrom(Z_STOP);
        if (nome === 'tremor') {
          put(Z_STOP);
          trigger();
          Tj = s;
          return;
        }
        put(Z_STOP, lk.yaw, lk.pitch);
        trigger(true);
        const at = nome === 'revela' ? TL.reveal : nome === 'fala' ? TL.speak : T_CONTROL;
        Tj = at + s;
        // (o que já passou fica feito, em silêncio: só o estado)
        if (Tj >= TL.reveal) fired.add('revela');
        if (Tj >= TL.speak) fired.add('fala');
        if (Tj >= T_CONTROL) {
          fired.add('controle');
          freeze(false);
        }
        applyParts();
      },
      // congela o relógio da revelação num instante (s desde o tremor; null solta)
      pausa(v: number | null) {
        pausaT = v;
      },
      estado: () => ({ fase, T: +Tj.toFixed(3), z: +eye.z.toFixed(2), P: +P.toFixed(3), branco: +white.toFixed(3), travado: frozen, partes: partsKey }),
      // o HUD fora (a mira, os botões, os avisos, a tira do nome), com a mão e o dado na tela
      hud(on = false) {
        hudTag?.remove();
        hudTag = null;
        G.__semMira = !on;
        if (on) return;
        hudTag = document.createElement('style');
        hudTag.textContent = '.clicktoplay,.crosshair,.prompt,.skipintro,.toast,.hint-pc,.touchbtns,.diary-btn,.book-call,.btn-throw,.overlay,.start,.help,.hint,.save-spin,.saving,.caption,.pause-btn{display:none!important}';
        document.head.appendChild(hudTag);
      },
    };
    G.__estilo = () => ({
      // do lugar do tremor, na altura do olho (o Juiz inteiro); e de mais perto, do lugar do acusado
      parada: { p: [0, 1.6, Z_STOP], t: LOOK.toArray(), fov: 66 },
      acusado: { p: [0.3, 1.6, -2.5], t: [0, 7.2, -12.5], fov: 66 },
      corredor: { p: [0, 1.6, Z_START], t: [0, 2.2, Z_START - 20], fov: 66 },
    });
  }
  setFase('corredor');
  return room;
}
