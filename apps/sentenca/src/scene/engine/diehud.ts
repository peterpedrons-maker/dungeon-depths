// O DADO (as malhas e o HUD): o dado da mão e o do mundo, a sombra dele, o corpo invisível do jogador, o fantasma do posicionar, o giro e
// a inclinação, o dado vivo (olhar, falas, desenho do glifo), as faces e o rosto de cada número.
// Saiu do scene.ts (DESIGN.md §146); o estado (a face, o giro, as falas) continua no createScene e chega pelo contexto (cx).
import { guarda } from '../../story/guarda';
import * as THREE from 'three';
import { DIE_FACES, FACE_EULER, BENCH } from './constants';
import { FACES } from '../../faces';

import { blobShadowTexture } from '../textures';
import { dieFaceTexture, dieGlowTexture, dieFlashTextures, dieSketchBlend, dieRostoBlend, faceMarks } from '../dietex';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { DieLife, type LifeTarget } from '../dielife';
import { chatterStore, chatter } from '../../story/chatter';
import { lineMs, LINGER_MS } from '../../story/writing';
import type { SketchKind } from '../sketch';
import { saves, slotKey } from '../../story/save';
import { diaryStore } from '../../story/diary';
import { LEX } from '../../story/lexicon';
import { progressStore } from '../../story/progress';
import { faceWord } from '../../story/faceglyph';
import { createFaceFlash, FIRE_FRAMES } from './faceflash';
import { dieFaceHud } from '../../story/dieface';
import { makeCorpo } from '../corpo';
import type { Sfx } from '../audio';
import type { DieState, Room } from '../types';
import type { Opening } from '../kit';
import type { Tool } from './api';

const LUZ_NEUTRA = new THREE.Color('#e8e4dc');
const LUZ_PESO = '#d9a066'; // (a luz que a mão carrega no Peso continua a de sempre, morna: só o dado e a plaquinha viraram ferro)

// O OURO DO DADO PEGA A COR DA FACE (DESIGN.md §318, pedido do Pedro, 27/12): o filete e os cravos da beirada de cada face, e os rebites dos cantos,
// passam do ouro para a cor da face escolhida. Só no dado DA MÃO: o que está lá fora continua em ouro, que é o que o faz ser achado nos capítulos
// quase sem cor (5 a 7), e a plaquinha menor diz a face dele. O rosto e o glifo continuam em ouro. É um cálculo a mais no desenho do próprio material (nenhuma textura refeita): `k` 0 = o ouro de sempre, 1 = a cor inteira; `em` = quanto a beirada
// brilha sozinha, para se ler no escuro
interface Tinta { cor: { value: THREE.Color }; k: { value: number }; em: { value: number } }
// a tinta do dado da mão, que o pós-processo também lê: a paleta de cada capítulo não tem todas as cores das faces (o ciano do Eco virava o verde do
// Deslizar do capítulo 2 em diante), então o pixel tingido vai marcado (alfa 0,75 no quadro do HUD) e sai em degraus da própria cor (post.ts)
export const TINTA_MAO = { value: new THREE.Color(0xd4ac4e) };
function tingeOuro(m: THREE.MeshLambertMaterial, t: Tinta, rebite = false) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTCor = t.cor;
    sh.uniforms.uTK = t.k;
    sh.uniforms.uTEm = rebite ? { value: 0 } : t.em; // (o rebite já brilha pela cor dele)
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n#ifdef OPAQUE\nif (ouroK > 0.5) gl_FragColor.a = 0.75;\n#endif');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uTCor; uniform float uTK; uniform float uTEm; float ouroK = 0.0;')
      .replace(
        '#include <map_fragment>',
        rebite ? '#include <map_fragment>\nouroK = uTK;' : `#include <map_fragment>
        { // a beirada (os 9 pixels de fora dos 64) e, nela, só o que é ouro (mais vermelho que azul; a pedra é violeta)
          vec2 b9 = min(vMapUv, 1.0 - vMapUv);
          ouroK = step(min(b9.x, b9.y), 9.0 / 64.0) * smoothstep(0.03, 0.1, diffuseColor.r - diffuseColor.b) * uTK;
          float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) / 0.42;
          diffuseColor.rgb = mix(diffuseColor.rgb, uTCor * lum, ouroK);
        }`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uTCor * (ouroK * uTEm);');
  };
  m.customProgramCacheKey = () => `dado-tinta${rebite ? 1 : 0}`; // i18n-ok (chave interna do material)
}

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface DieHudCtx {
  readonly accentLight: THREE.PointLight;
  readonly activeRooms: Set<number>;
  readonly booting: boolean;
  readonly burnHeat: number;
  readonly camera: THREE.PerspectiveCamera;
  chatCool: number;
  readonly cineCam: object | null;
  readonly curRoom: number;
  readonly devNoHud: boolean;
  readonly dieCine: number;
  readonly dieCineTarget: number;
  dieCssX: number;
  dieCssY: number;
  readonly dieInWorld: boolean;
  readonly dieState: DieState;
  readonly exitOf: (r: Room) => Opening;
  readonly eyesShut: boolean;
  face: number;
  readonly forcedLook: { p: THREE.Vector3; until: number } | null;
  readonly handDim: number;
  handPop: number;
  handTalk: number;
  readonly hasDie: boolean;
  readonly lifeGlow: number;
  readonly loadTarget: () => LifeTarget | null;
  readonly lookDir: THREE.Vector3;
  readonly lookedT: number;
  readonly mode: 'title' | 'play' | 'load';
  readonly rooms: Room[];
  spin: number;
  spinHold: number;
  spinTo: number | null;
  readonly scene: THREE.Scene;
  readonly sfx: Sfx;
  sketchOn: {
    i: number;
    age: number;
    word: string;
    kind: SketchKind;
    spoke: boolean;
    map: THREE.Texture | null;
    em: THREE.Texture | null;
    blend: ReturnType<typeof dieSketchBlend>;
  } | null;
  readonly talkGen: number;
  readonly talkGlow: number;
  talkUntil: number;
  readonly thrownFace: number;
  readonly titleTarget: LifeTarget | null;
  readonly toIns: THREE.Vector3;
  readonly tool: Tool;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
}

// o contorno do dado: as doze arestas (barras) e os oito cantos (cubinhos), do tamanho de um dado de lado 1
function contornoDado() {
  const B = 0.06;
  const H = 0.5 - B / 2;
  const partes: THREE.BufferGeometry[] = [];
  for (const a of [-H, H])
    for (const b of [-H, H]) {
      partes.push(new THREE.BoxGeometry(1 - B * 3, B, B).translate(0, a, b), new THREE.BoxGeometry(B, 1 - B * 3, B).translate(a, 0, b), new THREE.BoxGeometry(B, B, 1 - B * 3).translate(a, b, 0));
      for (const c of [-H, H]) partes.push(new THREE.BoxGeometry(B * 2, B * 2, B * 2).translate(a, b, c));
    }
  return mergeGeometries(partes)!;
}

export function createDieHud(cx: DieHudCtx) {
  // as constantes do createScene declaradas antes desta fábrica, lidas uma vez (no caminho quente, sem passar pelo getter a cada uso)
  const { accentLight, camera, scene, sfx } = cx;
  // ── o dado ──────────────────────────────────────────────────────────────
  // Cubo arredondado de obsidiana com filete dourado e gemas no lugar dos
  // pontos (cada face com a cor da sua habilidade; as bloqueadas ficam
  // apagadas). A face ESCOLHIDA é sempre a que está virada pra CIMA.
  const makeMats = () =>
    DIE_FACES.map((n) => {
      const f = FACES[n - 1];
      return new THREE.MeshLambertMaterial({
        map: dieFaceTexture(n, f.color, !f.unlocked),
        emissive: 0xffffff,
        emissiveMap: dieGlowTexture(n, f.color, !f.unlocked),
        emissiveIntensity: 0.5,
      });
    });
  const dieMats = makeMats(); // dado arremessado (dentro da sala)
  const handMats = makeMats(); // dado do HUD: escurece enquanto o outro está fora
  const dieGeo = new RoundedBoxGeometry(1, 1, 1, 4, 0.15);
  // rebites dourados nos 8 cantos
  const studGeo = new THREE.IcosahedronGeometry(0.075, 1);
  const studMat = new THREE.MeshLambertMaterial({ color: 0xd4ac4e, emissive: 0x6a4a10, emissiveIntensity: 0.6 });
  const OURO = new THREE.Color(0xd4ac4e);
  const OURO_EM = new THREE.Color(0x6a4a10);
  const tMao: Tinta = { cor: TINTA_MAO, k: { value: 0 }, em: { value: 0 } };
  handMats.forEach((m) => tingeOuro(m, tMao));
  const studMao = studMat.clone();
  tingeOuro(studMao, tMao, true);
  const buildDie = (mats: THREE.Material[], studMat: THREE.Material) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(dieGeo, mats));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const st = new THREE.Mesh(studGeo, studMat);
      st.position.set(sx * 0.41, sy * 0.41, sz * 0.41);
      g.add(st);
    }
    return g;
  };

  // dado do HUD: cena separada, desenhada por cima da sala, sempre visível
  const dieScene = new THREE.Scene();
  dieScene.add(new THREE.AmbientLight(0x9a8aa8, 1.6));
  const key = new THREE.DirectionalLight(0xffe2b8, 2.2);
  key.position.set(-1, 1.6, 1.4);
  dieScene.add(key);
  const fill = new THREE.DirectionalLight(0x6a88ff, 0.7);
  fill.position.set(1.2, -0.6, 1);
  dieScene.add(fill);
  const dieCam = new THREE.PerspectiveCamera(45, 1, 0.05, 10);
  const dieGroup = new THREE.Group();
  dieScene.add(dieGroup);
  const dieHolder = new THREE.Group();
  dieGroup.add(dieHolder);
  dieHolder.add(buildDie(handMats, studMao));
  // tela inicial: quanto a sala desfoca
  const TB = { blur: 0.9 };
  // onde o dado da mão está na tela (NDC)
  const dieOnScreen = (out: THREE.Vector3) => out.copy(dieGroup.position).project(cx.dieInWorld ? camera : dieCam);
  // TELA INICIAL: uma luz fria de trás no dado do HUD (o feixe do poço). O chão e o entulho em volta dele são os DA SALA (ver titlePose)
  const titleRim = new THREE.DirectionalLight(0xc8d6ff, 0);
  titleRim.position.set(-0.4, 1.2, -1.6);
  dieScene.add(titleRim);

  // dado arremessado: vive dentro da sala, com física própria
  const worldDie = new THREE.Group();
  const worldModel = buildDie(dieMats, studMat);
  worldModel.scale.setScalar(0.42);
  worldModel.traverse((o) => (o.castShadow = true)); // o dado pousado também faz sombra nas chamas que projetam sombra
  worldDie.add(worldModel);
  worldDie.visible = false;
  scene.add(worldDie);
  // sombra de contato do dado no mundo (pontilhada): embaixo dele no chão; maior e mais fraca quanto mais alto ele está
  const dieShadowMat = new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 });
  const dieShadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), dieShadowMat);
  dieShadow.rotation.x = -Math.PI / 2;
  dieShadow.renderOrder = 3;
  dieShadow.visible = false;
  scene.add(dieShadow);
  // o CORPO do jogador para as sombras: invisível (não pinta nada), mas projeta a sombra dele quando há uma luz que projeta sombra (corpo.ts)
  const corpo = makeCorpo(new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }));
  const body = new THREE.Group();
  body.add(corpo.malha);
  scene.add(body);
  // "fantasma" do dado: mostra onde ele ficaria se for posicionado
  // (§322, o Pedro: «o que é isso aí no chão?») um cubo cheio de uma cor só lia-se como uma mancha. Agora é o CONTORNO do dado: as doze arestas e os
  // cantos na cor da face, como no dado da mão, com o miolo quase transparente
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, fog: false });
  const ghost = new THREE.Mesh(contornoDado(), ghostMat);
  const miolo = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.1, depthWrite: false, fog: false });
  miolo.color = ghostMat.color; // (a cor muda com a face, num lugar só)
  ghost.add(new THREE.Mesh(dieGeo, miolo));
  ghost.scale.setScalar(0.42);
  ghost.visible = false;
  scene.add(ghost);

  // visto de cima e de frente, girando devagar em torno do eixo vertical
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, 0, 0)); // pouca inclinação: o rosto da frente fica reto para o jogador, e ainda se vê um pouco da face de cima
  const targetQ = new THREE.Quaternion();
  const curQ = new THREE.Quaternion();
  const wobble = new THREE.Quaternion();
  const wobbleEuler = new THREE.Euler();
  const spinQ = new THREE.Quaternion();
  const Y_AXIS = new THREE.Vector3(0, 1, 0);
  const faceQ = (n: number) => {
    const [x, y, z] = FACE_EULER[n] ?? FACE_EULER[1];
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  };
  // leva a face n para CIMA (+y)
  const upQ = (n: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)).multiply(faceQ(n));
  const tiltNow = new THREE.Quaternion(); // a inclinação do dado: some na cena (o dado fica de frente, sem inclinar)
  const idQ = new THREE.Quaternion();
  const lifeQ = new THREE.Quaternion();
  const computeTarget = (n: number, spin: number) =>
    targetQ.copy(tiltNow).multiply(spinQ.setFromAxisAngle(Y_AXIS, spin)).multiply(upQ(n));
  let rostosDirty = false; // a face escolhida mudou: refazer os rostos
  // ── o dado vivo: olha, pisca, se assusta, cochila (ver dielife.ts) ──
  const rostoP = [0, 0, 0, 0, 0, 0]; // 0..1: quanto cada face é rosto agora
  const life = new DieLife();
  const dieNdc = new THREE.Vector3();
  const tgtNdc = new THREE.Vector3();
  const lookedPos = new THREE.Vector3(); // última inscrição que o jogador encarou
  // para onde o dado olha agora: inscrição encarada > braseiro à frente > porta > nada (ele vagueia)
  const lifeTarget = (): LifeTarget | null => {
    if (cx.mode === 'load' || cx.booting) return cx.loadTarget();
    if (cx.mode === 'title') return cx.titleTarget;
    if (cx.dieCineTarget > 0.5) return { dx: 0, dy: 0, player: true }; // na cena, o dado olha DIRETO para o jogador
    if (cx.forcedLook && performance.now() < cx.forcedLook.until) {
      // o dado MOSTRA uma coisa (apontar): inclina-se para ela, com vontade
      dieOnScreen(dieNdc);
      // (a coisa está ATRÁS do jogador: a projeção inverteria o lado; ele se inclina todo para o lado dela, "olha por cima do ombro")
      tgtNdc.copy(cx.forcedLook.p).applyMatrix4(camera.matrixWorldInverse);
      if (tgtNdc.z > -0.3) return { dx: tgtNdc.x >= 0 ? 1 : -1, dy: 0.15, eager: true, player: false };
      tgtNdc.copy(cx.forcedLook.p).project(camera);
      const fx = tgtNdc.x - dieNdc.x;
      const fy = tgtNdc.y - dieNdc.y;
      if (Number.isFinite(fx + fy)) return { dx: fx, dy: fy, eager: true, player: false };
    }
    camera.getWorldDirection(cx.lookDir);
    const pick = (p: THREE.Vector3, minCos: number, maxD: number): number => {
      cx.toIns.copy(p).sub(camera.position);
      const d = cx.toIns.length();
      if (d > maxD || d < 0.3) return -1;
      cx.toIns.divideScalar(d);
      const c = cx.lookDir.dot(cx.toIns);
      return c > minCos ? c : -1;
    };
    const ndcOf = (p: THREE.Vector3, eager = false, player = false): LifeTarget | null => {
      dieOnScreen(dieNdc);
      tgtNdc.copy(p).project(camera);
      const dx = tgtNdc.x - dieNdc.x;
      const dy = tgtNdc.y - dieNdc.y;
      return Number.isFinite(dx + dy) ? { dx, dy, eager, player } : null;
    };
    if (cx.lookedT < 1.6) return ndcOf(lookedPos);
    if (cx.dieState === 'hand') {
      const eagerFire = cx.hasDie && cx.tool === 'die' && cx.face === 3;
      let best: THREE.Vector3 | null = null;
      let bc = 0;
      const sp = new THREE.Vector3();
      for (const i of cx.activeRooms) {
        for (const s of cx.rooms[i].sockets ?? []) {
          if (s.r <= 0) continue; // pilar ainda escondido: o dado não o "vê"
          cx.toW(i, sp.set(s.x, s.y, s.z));
          const c = pick(sp, 0.35, 7);
          if (c > bc) {
            bc = c;
            best = sp.clone();
          }
        }
      }
      if (best) return ndcOf(best, eagerFire);
      const r = cx.rooms[cx.curRoom];
      if (r) {
        const ex = cx.exitOf(r);
        cx.toW(cx.curRoom, sp.set(ex.x, 1.4 + (r.exitDy ?? 0), ex.z));
        if (pick(sp, 0.6, 10) > 0) return ndcOf(sp);
      }
    }
    return null;
  };
  // a boca mexe enquanto a fala está sendo ESCRITA no balão (o tempo real de escrita de cada fala)
  let mouthUntil = 0;
  let mouthId = -1;
  const talkingNow = () => {
    const ch = chatterStore.get();
    if (ch && ch.id !== mouthId) {
      mouthId = ch.id;
      mouthUntil = performance.now() + lineMs(ch.glyphs, !!ch.pic);
    }
    return !!ch && performance.now() < mouthUntil;
  };
  const saySay = (glyphs: string[], o?: { pic?: string; delay?: number; joy?: boolean }) => {
    cx.talkUntil = Math.max(cx.talkUntil, performance.now() + (o?.delay ?? 0) * 1000 + 150 + lineMs(glyphs, !!o?.pic) + LINGER_MS);
    const gen = cx.talkGen;
    window.setTimeout(() => {
      if (gen !== cx.talkGen) return;
      if (!cx.hasDie && !worldDie.visible) return;
      chatter.say(glyphs, o?.pic);
      cx.handTalk = 1;
      cx.handPop = Math.max(cx.handPop, 0.5);
      cx.chatCool = Math.max(cx.chatCool, 30); // depois de falar de propósito, fica calado um tempo
      sfx.play('uiblip', 0.6);
      if (o?.joy) {
        life.react('joy');
        life.speak(glyphs, true); // (a cara: dieexpr.ts)
      }
    }, (o?.delay ?? 0) * 1000);
  };
  // posição do dado na tela, em % da janela (o balão de fala se centra nela)
  let dieUp = 19;
  const publishDieScreen = () => {
    // nas cenas dos finais o dado da mão não está na imagem, e quem põe o balão é a cena (finais.ts, `balao`): os dois a escrever o lugar dele faziam-no piscar
    if (cx.cineCam && cx.devNoHud) {
      cx.dieCssX = cx.dieCssY = dieUp = -1e3; // (quando a mão voltar, escreve-se tudo de novo)
      return;
    }
    // de onde o balão de fala sai: do dado da mão, ou (antes de o jogador pegá-lo) do dado caído no chão
    let x: number;
    let y: number;
    let up: number;
    if (dieGroup.visible || !worldDie.visible) {
      dieOnScreen(dieNdc);
      x = ((dieNdc.x + 1) / 2) * 100;
      y = ((1 - dieNdc.y) / 2) * 100;
      up = 19 + 15 * cx.dieCine; // o balão sobe junto quando o dado cresce na cena
    } else {
      // a ponta do balão no TOPO do dado (com o zoom da abertura ele fica grande: o balão não cobre o rosto)
      dieNdc.copy(worldDie.position).setY(worldDie.position.y + 0.42 * worldModel.scale.x + 0.05).project(camera);
      x = Math.max(14, Math.min(86, ((dieNdc.x + 1) / 2) * 100));
      y = Math.max(26, Math.min(92, ((1 - dieNdc.y) / 2) * 100));
      up = 2;
    }
    if (Math.abs(x - cx.dieCssX) > 0.15 || Math.abs(y - cx.dieCssY) > 0.15) {
      cx.dieCssX = x;
      cx.dieCssY = y;
      const st = document.documentElement.style;
      st.setProperty('--die-x', `${x.toFixed(2)}%`);
      st.setProperty('--die-y', `${y.toFixed(2)}%`);
    }
    if (Math.abs(up - dieUp) > 0.2) {
      dieUp = up;
      document.documentElement.style.setProperty('--die-up', `${up.toFixed(1)}vh`);
    }
  };
  // ── o dado "traduz" o glifo: ao olhar uma palavra que tem desenho, a face de CIMA mostra o rabisco por alguns segundos ──
  const SKETCH_WORDS: Record<string, SketchKind> = { brasa: 'braseiro', acender: 'chama', porta: 'porta', placa: 'placa' }; // palavra (id do léxico) -> desenho
  const SKETCH_MAX = 3; // só nas primeiras vezes que a palavra aparece: a ajuda diminui
  const SKETCH_KEY = slotKey('sketch');
  const SKETCH_SPIN = 0; // giro (rad) em que o desenho fica de pé para quem olha; o dado para de girar enquanto ele aparece
  const sketchCount: Record<string, number> = (() => {
    try {
      return JSON.parse(localStorage.getItem(SKETCH_KEY) || '{}');
    } catch {
      return {};
    }
  })();
  // linha do tempo (s): 0 a 0,4 as gemas escurecem e o dado dá um impulso; 0,4 a 1,3 o desenho entra pontilhado; ~1,3 o dado FALA (glifo + desenho);
  // segura; nos últimos 0,9 s o desenho se desfaz do mesmo jeito e as gemas voltam.
  const SK_IN0 = 0.4;
  const SK_IN1 = 1.3;
  const SK_LIFE = 6;
  const SK_OUT = 0.9;
  const endSketch = () => {
    if (!cx.sketchOn) return;
    const m = handMats[cx.sketchOn.i];
    m.map = cx.sketchOn.map;
    m.emissiveMap = cx.sketchOn.em;
    m.needsUpdate = true;
    cx.sketchOn.blend.dispose();
    cx.sketchOn = null;
  };
  // 0 = face normal, 1 = desenho inteiro
  const sketchP = () => {
    if (!cx.sketchOn) return 0;
    const a = cx.sketchOn.age;
    const k = a < SK_IN1 ? Math.max(0, (a - SK_IN0) / (SK_IN1 - SK_IN0)) : a > SK_LIFE - SK_OUT ? Math.max(0, (SK_LIFE - a) / SK_OUT) : 1;
    return k * k * (3 - 2 * k);
  };
  const showSketch = (word: string, force = false) => {
    const kind = SKETCH_WORDS[word];
    if (!kind || cx.sketchOn) return;
    if (!force && performance.now() < cx.talkUntil) return; // o dado está no meio de uma fala da história
    if (!force) {
      if ((sketchCount[word] ?? 0) >= SKETCH_MAX) return;
      sketchCount[word] = (sketchCount[word] ?? 0) + 1;
      try {
        if (!BENCH && saves.saving()) guarda(SKETCH_KEY, JSON.stringify(sketchCount)); // (jogo de teste não grava: §191)
      } catch {
        /* sem armazenamento: tudo bem */
      }
    }
    const i = DIE_FACES.indexOf(cx.face);
    const f = FACES[cx.face - 1];
    const m = handMats[i];
    const blend = dieSketchBlend(cx.face, f.color, !f.unlocked, kind);
    cx.sketchOn = { i, age: 0, word, kind, spoke: false, map: m.map, em: m.emissiveMap, blend };
    m.map = blend.map; // com p = 0 a mistura é idêntica à face normal: nenhum salto
    m.emissiveMap = blend.glow;
    m.needsUpdate = true;
    cx.handPop = Math.max(cx.handPop, 0.5); // o impulso do dado
    cx.chatCool = Math.max(cx.chatCool, 20); // não fala outra coisa por cima
    life.mood('traduz');
  };
  // ── a TROCA DE FACE (DESIGN.md §147): o glifo JÁ PINTADO na face escolhida (a de cima do dado da mão) acende com a assinatura da face
  // (faceflash.ts: o relógio e as curvas; textures.ts dieFlashTextures: as variantes prontas do brilho), e o dado brilha na cor dela ──
  const flash = createFaceFlash();
  const flashCol = new THREE.Color();
  const flashTex = new Map<string, THREE.CanvasTexture[]>(); // variantes do brilho por face e glifo (feitas uma vez)
  let flashMaps: THREE.CanvasTexture[] | null = null; // as do efeito atual (fogo: os quadros; Peso: uma)
  let flashMat = -1; // o material (índice em DIE_FACES) da face que está acendendo
  let flashSaved: THREE.Texture | null = null; // o brilho que a face tinha antes (o do rosto/da face), para devolver
  let flashOn = false;
  const flashFace = (n: number) => {
    const f = FACES[n - 1];
    if (!f || !f.unlocked) return; // selada: só o som de selada (a marca apagada fica como está)
    if (!(dieGroup.visible && cx.dieState === 'hand' && cx.mode === 'play')) return; // o dado não está na mão: nada a acender
    const w = faceWord(n, diaryStore.get());
    const g = w ? LEX[w]?.g : undefined;
    const kind = !g ? 'base' : n === 3 ? 'fire' : n === 2 ? 'weight' : n === 1 ? 'echo' : 'base';
    flashMaps = null;
    if (g && (kind === 'fire' || kind === 'weight')) {
      const key = `${n}:${w}:${kind}`;
      let tx = flashTex.get(key);
      if (!tx) {
        tx = dieFlashTextures(n, f.color, g, kind === 'fire' ? 'fire' : 'dull', kind === 'fire' ? FIRE_FRAMES : 1);
        flashTex.set(key, tx);
      }
      flashMaps = tx;
    }
    // o glifo DE PÉ para quem olha: o dado já tomba para trazer a face nova para cima; junto, o giro vai para o quarto de volta em que a face
    // de cima fica direita (giro 0, o mesmo do desenho do dado; ele vira por curQ, suave) e fica ali um tempo
    if (!cx.sketchOn) {
      const up = Math.round(cx.spin / (Math.PI * 2)) * Math.PI * 2;
      cx.spin = up;
      cx.spinTo = up;
      cx.spinHold = Math.max(cx.spinHold, 8);
    }
    restoreFlashMap(); // (uma troca no meio de outra: a face anterior volta ao normal antes)
    flashMat = DIE_FACES.indexOf(n);
    flashCol.set(f.color);
    cx.handPop = Math.max(cx.handPop, 0.35); // (§218) o dado dá um pulinho na mão ao virar
    flash.play(kind);
    sfx.faceMark(kind); // (a assinatura da face no som, junto com o brilho: audio.ts)
  };
  const restoreFlashMap = () => {
    if (flashMat >= 0 && flashSaved && handMats[flashMat].emissiveMap !== flashSaved) {
      handMats[flashMat].emissiveMap = flashSaved;
      handMats[flashMat].needsUpdate = false; // (trocar uma textura por outra não muda o programa de desenho)
    }
    flashSaved = null;
  };
  // chamado no fim do updateRostos (que pode remontar os brilhos das faces): põe a variante do quadro na face escolhida, ou devolve a normal
  const applyFlashMap = () => {
    const t = flash.time();
    if (t < 0 || !flashMaps || flashMat < 0) {
      if (flashSaved) restoreFlashMap();
      return;
    }
    const m = handMats[flashMat];
    const want = flashMaps.length > 1 ? flashMaps[Math.max(0, flash.fireFrame())] : flashMaps[0];
    if (!flashMaps.includes(m.emissiveMap as THREE.CanvasTexture)) flashSaved = m.emissiveMap; // (o rosto pode ter remontado o brilho)
    if (m.emissiveMap !== want) m.emissiveMap = want;
  };
  // o brilho na cor da face vem das luzes que o dado da mão JÁ tem (nenhuma luz nova): a de baixo (fill) puxa para a cor da face e a de trás
  // (a da tela inicial, apagada durante o jogo) acende um contorno na cor dela; tudo volta ao normal quando o efeito acaba
  const FILL_COL = fill.color.clone();
  const FILL_I = fill.intensity;
  // a tinta anda para a cor da face em ~0,2 s; nas cenas, no título e com uma face só, o ouro de sempre
  const tCor = new THREE.Color();
  let pronto = false; // (o 1º applyFace roda antes de o createScene ter o modo do jogo)
  const tinge = (t: Tinta, n: number, on: boolean, studs: THREE.MeshLambertMaterial, brilho: number) => {
    const alvo = on ? 1 : 0;
    t.k.value += (alvo - t.k.value) * 0.16;
    if (Math.abs(alvo - t.k.value) < 0.004) t.k.value = alvo;
    if (on) t.cor.value.lerp(tCor.set(FACES[n - 1]?.color ?? '#d4ac4e'), t.k.value < 0.05 ? 1 : 0.22);
    t.em.value = (n === 2 ? 0.14 : 0.34) * brilho;
    studs.color.copy(OURO).lerp(t.cor.value, t.k.value);
    studs.emissive.copy(OURO_EM).lerp(tCor.copy(t.cor.value).multiplyScalar(n === 2 ? 0.2 : 0.42), t.k.value);
  };
  const updateMats = () => {
    const jogo = pronto && cx.mode === 'play' && !cx.booting && cx.dieCineTarget < 0.5 && !cx.cineCam && FACES.some((f) => f.unlocked && f.n !== 3);
    tinge(tMao, cx.face, jogo, studMao, 1 - 0.65 * cx.handDim);
    const fg = flash.glow(); // (só passa de 0 durante o efeito, que só começa com o dado na mão, no jogo)
    const fm = flash.mark();
    if (fg > 0) {
      fill.color.copy(FILL_COL).lerp(flashCol, Math.min(1, 1.6 * fg));
      fill.intensity = FILL_I + 3 * fg;
      titleRim.color.copy(flashCol);
      titleRim.intensity = 6 * fg;
      flashOn = true;
    } else if (flashOn) {
      fill.color.copy(FILL_COL);
      fill.intensity = FILL_I;
      titleRim.color.setHex(0xc8d6ff);
      titleRim.intensity = 0;
      flashOn = false;
    }
    DIE_FACES.forEach((n, i) => {
      handMats[i].emissiveIntensity = (n === cx.face ? 1.6 : 0.5) * (i === flashMat ? 1 + fm : 1) * (1 - 0.65 * cx.handDim) * (1 + 1.6 * cx.handTalk) * (cx.sketchOn && cx.sketchOn.i === i ? 1 + 0.5 * sketchP() : 1) * (cx.sketchOn && cx.sketchOn.age < SK_IN0 ? 1 - 0.6 * (cx.sketchOn.age / SK_IN0) : 1) * cx.lifeGlow * (1 + 0.7 * rostoP[i])
      handMats[i].color.setScalar(1 - 0.5 * cx.handDim);
      dieMats[i].emissiveIntensity = (n === cx.thrownFace ? 1.4 : 0.5) * (1 + 2.2 * cx.burnHeat + 2.4 * cx.talkGlow);
    });
  };
  const applyFace = (n: number) => {
    endSketch();
    cx.face = n;
    dieFaceHud.face(n); // (a plaquinha da face na tela, §218)
    rostosDirty = true;
    updateMats();
    accentLight.color.set(n === 2 ? LUZ_PESO : (FACES[n - 1]?.color ?? '#ffffff'));
    // (cenógrafo, 20/12, DESIGN.md §241) a luz que a mão carrega na face 4 é o roxo da Troca LAVADO: o roxo cheio pintava de roxo a pedra perto
    // (a pedra clara das casas, os colares) e brigava com o verde-cobre do capítulo. A face continua roxa no dado, na plaquinha e no fantasma
    // do posicionar (frame.ts lê a cor da face, não a da luz); só a luz que bate no mundo fica quase neutra
    if (n === 4) accentLight.color.lerp(LUZ_NEUTRA, 0.62);
  };
  applyFace(3); // o jogo começa na face Fogo
  computeTarget(cx.face, 0);
  // ── o ROSTO de cada número: a face virada para o jogador (a de baixo, que ele vê de frente) vira um rosto; as gemas viram os olhos (ver `dieRostoBlend`) ──
  let rostos: ReturnType<typeof dieRostoBlend>[] = [];
  const rostoLast = [0, 0, 0, 0, 0, 0];
  const rostoKey: string[] = ['', '', '', '', '', ''];
  // quantos giros de 90° cada face lateral precisa para o rosto ficar de pé quando ela vem para a frente (depende da face escolhida, que fica em cima)
  const FACE_UP = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0)];
  const faceTurn = (i: number) => {
    const q = upQ(cx.face);
    const nw = new THREE.Vector3().copy(FACE_N_LOCAL[i]).applyQuaternion(q);
    if (Math.abs(nw.y) > 0.9) return 0; // a de cima (escolhida) e a de baixo
    const up = new THREE.Vector3().copy(FACE_UP[i]).applyQuaternion(q);
    up.applyAxisAngle(Y_AXIS, -Math.atan2(nw.x, nw.z)); // traz a face para a frente do jogador
    const k = Math.round(Math.atan2(up.x, up.y) / (Math.PI / 2));
    return (4 - (((k % 4) + 4) % 4)) % 4; // giros horários para desfazer a rotação
  };
  const buildRostos = () => {
    rostos.forEach((r) => r.dispose());
    rostos = DIE_FACES.map((n, i) => {
      const f = FACES[n - 1];
      const b = dieRostoBlend(n, f.color, !f.unlocked, faceTurn(i));
      handMats[i].map = b.map;
      handMats[i].emissiveMap = b.glow;
      handMats[i].needsUpdate = true;
      b.set(rostoP[i]);
      rostoKey[i] = '';
      return b;
    });
  };
  const FRONT = new THREE.Vector3(0, -0.72, 0.7).normalize(); // para o jogador e para baixo
  const FACE_N_LOCAL = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)];
  const FACE_N = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)];
  const nW = new THREE.Vector3();
  let rostoLookT = 1;
  let rostoLookUsed = false;
  const updateRostos = (dt: number) => {
    rostoLookT += dt;
    // o RELANCE (§190): os olhos correm até o que causou a reação (a porta que abriu, o que acendeu, a parede da recusa)
    const rq = life.relanceReq;
    if (rq) {
      life.relanceReq = null;
      dieOnScreen(dieNdc);
      tgtNdc.copy(rq.p).applyMatrix4(camera.matrixWorldInverse);
      let gx: number;
      let gy: number;
      if (tgtNdc.z > -0.3) {
        gx = tgtNdc.x >= 0 ? 1 : -1; // (atrás: por cima do ombro)
        gy = 0.2;
      } else {
        tgtNdc.copy(rq.p).project(camera);
        gx = Math.max(-1, Math.min(1, (tgtNdc.x - dieNdc.x) * 1.6));
        gy = Math.max(-1, Math.min(1, (tgtNdc.y - dieNdc.y) * 1.6));
      }
      if (Number.isFinite(gx + gy)) life.glance(gx, gy, rq.secs);
    }
    rostoLookUsed = false;
    if (rostosDirty) {
      rostosDirty = false;
      buildRostos(); // a face escolhida mudou: as faces laterais giram de outro jeito
    }
    FRONT.set(0, -0.72 * (1 - cx.dieCine), 0.7 + 0.3 * cx.dieCine).normalize(); // na cena, o rosto fica de frente (sem inclinar)
    if (cx.mode === 'load') FRONT.set(-dieGroup.position.x, -dieGroup.position.y, -dieGroup.position.z).normalize(); // (no canto: a face que olha para a câmera)
    DIE_FACES.forEach((_, i) => {
      nW.copy(FACE_N[i]).applyQuaternion(dieHolder.quaternion);
      const d = nW.dot(FRONT);
      const k = Math.max(0, Math.min(1, (d - 0.55) / 0.33));
      const target = k * k * (3 - 2 * k);
      rostoP[i] += (target - rostoP[i]) * Math.min(1, dt * 5);
      // o rosto que está à vista olha em volta: os olhos e as sobrancelhas acompanham o olhar do dado (só refaz a textura quando o olhar muda um pixel)
      if (rostoP[i] > 0.05 && rostos[i]) {
        const lk = life.out.look;
        const q = {
          ex: Math.round(lk.x * 5),
          ey: Math.round(-lk.y * 4),
          by: Math.round(-lk.brow * 3),
          closed: lk.closed || cx.eyesShut,
          mo: cx.eyesShut ? 0 : Math.round(lk.mouth * 4),
          mx: Math.round(lk.mx * 2),
          mw: Math.round(lk.mw * 3),
          sq: Math.round(lk.squint * 3),
          nose: lk.nose,
          bl: Math.round(lk.bl * 1.45),
          br: Math.round(lk.br * 1.45),
          sd: Math.round(lk.side * 4),
          ir: lk.iris < -0.5 ? -1 : 0,
          pb: lk.pb,
          pe: lk.pe,
          pm: lk.pm,
        };
        const key = `${q.ex},${q.ey},${q.by},${q.closed},${q.mo},${q.mx},${q.mw},${q.sq},${q.nose},${q.bl},${q.br},${q.sd},${q.ir},${q.pb},${q.pe},${q.pm}`;
        // (o olhar refaz a textura no máximo ~20 vezes por segundo: cada troca recompõe e reenvia duas imagens à placa de vídeo, e o olho em
        // pixel andando a 20 quadros por segundo não se nota; DESIGN.md §106; era 15, subiu com os passos das caras do §190. O olho que FECHA ou
        // ABRE passa na frente: o susto troca de cara num piscar, e o piscar não pode cair entre duas trocas)
        const blinkEdge = rostoKey[i].split(',')[3] !== String(q.closed);
        if (rostoKey[i] !== key && (rostoLookT >= 1 / 20 || blinkEdge)) {
          rostoKey[i] = key;
          rostos[i].setLook(q);
          rostoLookUsed = true;
        }
      }
      // (Pedro, 16/12: o celular congelava parado numa sala) o dado da mão balança sozinho, e as faces de lado ficavam sempre a meio caminho:
      // cada uma recompunha o rosto e reenviava DUAS imagens à placa de vídeo a cada quadro (~330 envios por segundo, ~6,5 MB/s de lixo que o
      // celular não dava conta de limpar). Agora a passagem vai em 8 degraus (o pontilhado já é em degraus): só refaz quando muda de degrau
      const qp = rostoP[i] < 0.005 ? 0 : rostoP[i] > 0.995 ? 1 : Math.round(rostoP[i] * 8) / 8;
      if (qp !== rostoLast[i]) {
        if (!(cx.sketchOn && cx.sketchOn.i === i)) rostos[i]?.set(qp);
        rostoLast[i] = qp;
      }
    });
    if (rostoLookUsed) rostoLookT = 0;
    applyFlashMap();
  };
  // a MARCA de cada face: o glifo do efeito (3 Fogo = ACENDER, 2 Peso = IGUAL/PESAR, 1 Eco = ECO), só depois de o jogador ter visto a palavra e com a face liberada;
  // as outras ficam com a marca apagada (a palavra delas ainda não está definida na língua). Ver DESIGN.md §27 e story/faceglyph.ts.
  const marksSig = () => {
    let sig = '';
    for (let n = 1; n <= 6; n++) {
      const w = faceWord(n, diaryStore.get());
      const g = w ? LEX[w]?.g : undefined;
      if (g) faceMarks[n] = g;
      else faceMarks[n] = 'blank';
      sig += g ? '1' : '0';
    }
    return sig;
  };
  // faces liberadas pela história: refaz as texturas do dado quando um marco libera uma nova
  let facesSig = FACES.map((f) => +f.unlocked).join('') + marksSig();
  const refreshFaces = () => {
    const sig = FACES.map((f) => +f.unlocked).join('') + marksSig();
    if (sig === facesSig) return; // só refaz se uma face mudou (o progresso também guarda outras coisas)
    facesSig = sig;
    endSketch();
    for (const mats of [dieMats, handMats]) {
      DIE_FACES.forEach((n, i) => {
        const f = FACES[n - 1];
        mats[i].map = dieFaceTexture(n, f.color, !f.unlocked);
        mats[i].emissiveMap = dieGlowTexture(n, f.color, !f.unlocked);
        mats[i].needsUpdate = true;
      });
    }
    buildRostos(); // o dado da mão volta a ter os rostos
  };
  const unsubProgress0 = progressStore.subscribe(refreshFaces);
  // toda fala do dado (qualquer balão) pode mudar a cara dele: as palavras dela, na tabela FALA de dieexpr.ts (§190)
  let chatSeen = 0;
  const unsubChatExpr = chatterStore.subscribe(() => {
    const ch = chatterStore.get();
    if (!ch || ch.id === chatSeen) return;
    chatSeen = ch.id;
    life.speak(ch.glyphs);
  });
  const unsubProgress = () => {
    unsubProgress0();
    unsubChatExpr();
  };
  const unsubDiaryFaces = diaryStore.subscribe(refreshFaces);
  buildRostos();
  curQ.copy(targetQ);
  pronto = true;
  const spinSnap = (x: number) => Math.PI + Math.round((x - Math.PI) / (Math.PI / 2)) * (Math.PI / 2);
  return { dieMats, dieScene, key, fill, dieCam, dieGroup, dieHolder, TB, dieOnScreen, titleRim, worldDie, worldModel, dieShadowMat, dieShadow, body, corpo, ghostMat, ghost, tilt, targetQ, curQ, wobble, wobbleEuler, Y_AXIS, faceQ, tiltNow, idQ, lifeQ, computeTarget, rostoP, life, dieNdc, lookedPos, lifeTarget, talkingNow, saySay, publishDieScreen, SKETCH_WORDS, SKETCH_MAX, SKETCH_SPIN, sketchCount, SK_IN1, SK_LIFE, endSketch, sketchP, showSketch, updateMats, applyFace, FACE_UP, FRONT, FACE_N_LOCAL, FACE_N, nW, updateRostos, unsubProgress, unsubDiaryFaces, spinSnap, flash, flashFace };
}
