// O LAÇO: o quadro (frame), o laço que o chama (loop), o guarda das cenas (DESIGN.md §144), o erro guardado e a sala vizinha só quando se vê (§106).
// Saiu do scene.ts (DESIGN.md §146); o estado do motor chega pelo contexto (cx). Caminho quente: nada de alocar por quadro aqui.
import { quadros } from '../../ui/quadros';
import { visto } from '../visto';
import { PLAYTEST } from '../../instalado';
import { foto } from '../../story/relato';
import * as THREE from 'three';
import { FACES } from '../../faces';
import type { DieState, AltarPhase, Room } from '../types';
import { T, tx, type Text } from '../../i18n';
import { conto } from '../../story/conto';
import { ui } from '../../story/ui';
import { diary, diaryStore } from '../../story/diary';
import { CAP2 } from '../plan';
import { progress, type Flag } from '../../story/progress';
import { roomTitle } from '../../story/roomnames';
import { dialogueStore } from '../../story/dialogue';
import { chatterStore, chatter } from '../../story/chatter';
import { dbg } from '../kit';
import type { StepKind, Sfx } from '../audio';
import { BENCH, METADES } from './constants';
import { GEMS } from '../../story/gems';
import { fxEye } from '../fx';
import { trocaGuia, trocaTick, trocaVoo } from './troca';
import { entaoSegura, entaoTick, entaoVoo } from './entao';
import { naoSegura, naoTick, naoVoo } from './nao';
import type { createDiaryBook } from '../../book/book3d';
import type { Chalk } from '../chalk';
import type { Connector } from '../connector';
import type { makeGemScene } from '../gemscene';
import type { DieLife, LifeTarget } from '../dielife';
import type { makePuffs } from '../puffs';
import type { SceneOptions, Tool } from './api';
import type { PassPhase } from './kinds';
import type { ScribePose } from '../scribe';
import type { SketchKind } from '../sketch';
import type { dieSketchBlend } from '../dietex';
import { dieFaceHud, type EcoTut } from '../../story/dieface';
import { ECO_FACE } from './eco';
import type { Corpo } from '../corpo';
import { cortaPelasPortas, type Passagem } from './corteporta';
import { juntaEscuro } from './roomctx';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface FrameCtx {
  accentK: number;
  readonly accentLight: THREE.PointLight;
  accentNear: number;
  readonly activeRooms: Set<number>;
  readonly aimPoint: () => { p: THREE.Vector3; n: THREE.Vector3; room: number; obj: THREE.Object3D | null; } | null;
  readonly altar: null | {
    t: number;
    room: number;
    at: THREE.Vector3; // o fundo do nicho (local)
    mouth: THREE.Vector3; // a boca do nicho, um palmo para fora (local)
    q: THREE.Quaternion; // a face `face` virada para fora da parede (para o jogador)
    flag: Flag;
    face: number;
    on: (p: AltarPhase) => void;
    fired: Set<string>;
  };
  readonly altarTick: (dt: number) => void;
  readonly emprestimo: object | null;
  readonly emprestimoTick: (dt: number) => void;
  readonly ambient: THREE.AmbientLight;
  readonly ambientSound: (paused: boolean) => void;
  readonly animFrom: THREE.Vector3;
  animT: number;
  readonly animTo: THREE.Vector3;
  readonly announced: Set<number>;
  readonly applyActive: () => void;
  readonly benchCam: { yaw: number; pitch: number } | null;
  readonly blendAtmosphere: (dt: number, snap?: boolean) => void;
  bob: number;
  bobAmp: number;
  readonly body: THREE.Group;
  readonly corpo: Corpo;
  readonly book: ReturnType<typeof createDiaryBook>;
  readonly bookCanvas: HTMLCanvasElement;
  readonly bookRenderer: THREE.WebGLRenderer;
  readonly bookScene: THREE.Scene;
  bookShown: boolean;
  bookSkip: number;
  readonly booting: boolean;
  readonly bootTick: (rdt: number) => void;
  readonly brush: { active: boolean; erase: boolean; id: number; ndc: THREE.Vector2; mouse: boolean; };
  burn: null | { t: number; dur: number };
  readonly busy: () => boolean;
  readonly calmFx: boolean;
  readonly camera: THREE.PerspectiveCamera;
  camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number };
  readonly canvas: HTMLCanvasElement;
  readonly caption: (title: Text, sub: Text, color: string, kind?: 'room' | 'recusa') => void | undefined;
  readonly captureThumb: () => void;
  readonly chalk: Chalk;
  readonly chalkDust: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  chatCool: number;
  readonly chatFn: (key: string) => void;
  readonly chatTick: (dt: number, moving: boolean) => void;
  readonly cineCam: null | { pos: THREE.Vector3; look: THREE.Vector3 };
  readonly cineDroop: number;
  readonly cineHop: number;
  cineWas: boolean | null;
  readonly cineWig: number;
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly coarse: boolean;
  readonly COARSE: boolean;
  complete: boolean;
  readonly computeTarget: (n: number, spin: number) => THREE.Quaternion;
  readonly connectorAt: (p: THREE.Vector3, y?: number) => Connector | null;
  readonly connectors: Connector[];
  readonly trocaPasso: (ms?: number) => boolean;
  readonly trocando: () => boolean;
  readonly cullOn: boolean;
  readonly curQ: THREE.Quaternion;
  curRoom: number;
  darkCb: (() => void) | null;
  darkHold: number;
  darkK: number;
  darkQ: { secs: number; onDark?: () => void } | null;
  readonly devNoHud: boolean;
  diaryWas: boolean;
  readonly DIE_IN_HAND: number;
  readonly dieBaseY: number;
  readonly dieCam: THREE.PerspectiveCamera;
  dieCine: number;
  readonly dieCineTarget: number;
  readonly dieGroup: THREE.Group;
  readonly dieHolder: THREE.Group;
  readonly dieInWorld: boolean;
  dieLow: number;
  readonly dieP: THREE.Vector3;
  readonly dieRoll: number;
  readonly dieRoom: number;
  readonly dieScaleBase: number;
  readonly dieScene: THREE.Scene;
  readonly dieShadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  readonly dieShadowMat: THREE.MeshBasicMaterial;
  dieState: DieState;
  readonly dieThrown: boolean;
  dieU: number;
  readonly dieV: THREE.Vector3;
  readonly dieW: THREE.Vector3;
  readonly disTick: (dt: number) => void;
  drawn: number;
  drawnSize: number;
  readonly dripUpd: ((t: number) => void)[][];
  dropWatch: { t: number; cb: () => void } | null;
  readonly dustN: number;
  readonly dynTick: (now: number, counting: boolean) => void;
  readonly endBurn: () => void;
  readonly endSketch: () => void;
  eraseArmed: number;
  readonly EYE: number;
  readonly face: number;
  readonly fallQ: { t: number; at: THREE.Vector3; n: number; spread: number; floor: number }[];
  readonly feetY: number;
  readonly finishGo: (lock: boolean) => void;
  readonly fogColor: string;
  readonly fovBase: number;
  readonly fovCine: number;
  readonly fpsCap: number;
  readonly faceFlash: { sink: () => number; tilt: () => number };
  readonly gemFx: ReturnType<typeof makeGemScene>;
  gems: number;
  readonly ghost: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  readonly ghostMat: THREE.MeshBasicMaterial;
  goT: number;
  handDim: number;
  handPop: number;
  readonly handWorld: (out: THREE.Vector3) => THREE.Vector3;
  readonly handX: number;
  readonly hasChalk: boolean;
  hasDie: boolean;
  readonly idQ: THREE.Quaternion;
  readonly introDrop: number;
  readonly introEase: (u: number) => number;
  readonly introRoll: number;
  readonly introSkippable: () => boolean;
  landKick: number;
  readonly landQ: THREE.Quaternion | null;
  last: number;
  lastStepIdx: number;
  lastStepY: number;
  lateAnnounce: number;
  readonly lcl: THREE.Vector3;
  readonly life: DieLife;
  lifeGlow: number;
  readonly lifeQ: THREE.Quaternion;
  readonly lifeTarget: () => LifeTarget | null;
  readonly lightScale: () => number;
  readonly loadBackTick: (dt: number) => void;
  loadT: number;
  readonly locked: () => boolean;
  lookedT: number;
  readonly lookLocked: () => boolean;
  readonly hudQuiet: () => boolean;
  readonly MAX_SPEED: number;
  readonly mode: 'title' | 'play' | 'load';
  readonly move: (dt: number) => boolean;
  readonly moveVel: THREE.Vector3;
  readonly opts: SceneOptions;
  readonly paintAt: (ndc: THREE.Vector2, erase: boolean) => void;
  readonly passage: null | { t: number; fired: Set<string>; end: number; mode: 'fim' | 'desce'; ph: PassPhase; t0: number; room: number; i: number; iMeio: number };
  readonly passageSkippable: () => boolean;
  readonly passageTick: (dt: number) => void;
  readonly viagemTick: (dt: number) => void; // (§239)
  readonly finais: { tick(dt: number, t: number): void; noPalco(): boolean };
  readonly viagemFechada: () => boolean; // (§239) a cabine dentro do poço fechado: nenhuma sala precisa ser desenhada
  readonly passRoll: number;
  pickup: (() => void) | null;
  pitch: number;
  playTime: number;
  readonly portals: Passagem[];
  readonly culledRooms: Set<number>;
  readonly pos: THREE.Vector3;
  readonly postCam: THREE.OrthographicCamera;
  readonly postMat: THREE.ShaderMaterial;
  readonly postScene: THREE.Scene;
  readonly publishDieScreen: () => void;
  readonly puffs: ReturnType<typeof makePuffs>;
  readonly puffWarm: THREE.Color;
  readonly quizShake: number;
  readonly quizTick: (dt: number) => void;
  readonly R: number;
  raf: number;
  readonly readInscriptions: (dt: number) => void;
  readonly readyTick: (dt: number) => void;
  readonly recall: () => void;
  readonly renderer: THREE.WebGLRenderer;
  readonly resetDie: () => void;
  readonly restQ: THREE.Quaternion;
  restReturn: number;
  restTimer: number;
  readonly roomAt: (p: THREE.Vector3, feet?: number) => number;
  readonly tapado: () => boolean;
  readonly segura: () => boolean; // (§339) os materiais do que está à vista ainda se montam: fica a última imagem
  readonly rooms: Room[];
  readonly roomSkippable: () => boolean;
  readonly rostoP: number[];
  readonly rt: THREE.WebGLRenderTarget;
  readonly rtHud: THREE.WebGLRenderTarget;
  readonly rtSnap: THREE.WebGLRenderTarget;
  readonly saveGame: (then?: () => void, quiet?: boolean) => void;
  saveIn: number;
  readonly scanFireAim: () => void;
  readonly scanInteract: () => void;
  readonly painel: import('./painel').PainelApi;
  readonly scene: THREE.Scene;
  readonly scribeDrop: null | { ph: number; t: number; done: () => void; thrown: boolean; pose: ScribePose; yaw: number; arrived: boolean; leanT?: number };
  readonly setCulled: (i: number, hide: boolean) => void;
  readonly sfx: Sfx;
  readonly shadowsDirty: boolean;
  readonly shadowsOn: boolean;
  readonly shakeK: number;
  shakeT: number;
  readonly shapeLight: () => void;
  readonly SK_IN1: number;
  readonly SK_LIFE: number;
  readonly SKETCH_SPIN: number;
  readonly sketchOn: {
    i: number;
    age: number;
    word: string;
    kind: SketchKind;
    spoke: boolean;
    map: THREE.Texture | null;
    em: THREE.Texture | null;
    blend: ReturnType<typeof dieSketchBlend>;
  } | null;
  readonly sketchP: () => number;
  skipWas: boolean | null;
  snapWant: 'frame' | 'black' | null;
  readonly SOAP_ROT: THREE.Euler;
  readonly soapBase: THREE.Vector3;
  readonly soapGroup: THREE.Group;
  readonly soapHolder: THREE.Group;
  soapKick: number;
  soapU: number;
  readonly solvedTick: () => void;
  spin: number;
  spinHold: number;
  readonly spinSnap: (x: number) => number;
  spinTo: number | null;
  readonly startPassage: (mode?: "fim" | "desce", n?: number) => void;
  readonly stepDie: (dt: number) => void;
  stillT: number;
  readonly STRIDE: number;
  t: number;
  talkGlow: number;
  readonly talkingNow: () => boolean;
  readonly talkUntil: number;
  readonly targetQ: THREE.Quaternion;
  readonly thrownFace: number;
  thumbAge: number;
  thumbPending: boolean;
  thumbWant: boolean;
  readonly tilt: THREE.Quaternion;
  readonly tiltNow: THREE.Quaternion;
  readonly titleCam: () => void;
  readonly titleGone: boolean;
  readonly titleIdle: number;
  readonly titlePose: (dt: number, lo: { dx: number; dy: number; scale: number; }) => void;
  readonly titleTick: (dt: number) => void;
  readonly titleTr: { k: 'new' | 'go' | 'out'; t: number; done?: () => void; snapped?: boolean } | null;
  readonly titleY: number;
  readonly tmpAxis: THREE.Vector3;
  readonly tmpQ: THREE.Quaternion;
  readonly tmpV: THREE.Vector3;
  readonly bounds: THREE.Box3[];
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly tool: Tool;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly updateBurn: (dt: number, time: number) => void;
  readonly updateGrade: (dt: number) => void;
  readonly updateHot: (t: number) => void;
  readonly updateIntro: (dt: number) => void;
  readonly updateLights: (dt: number) => void;
  readonly updateMats: () => void;
  readonly updateRostos: (dt: number) => void;
  readonly updateScribeDrop: (dt: number, t: number) => void;
  readonly updateWorld: () => void;
  readonly veilTick: (dt: number) => void;
  readonly vertical: (dt: number) => void;
  readonly eyeOff: (dt: number) => number;
  readonly vy: number;
  wakeHop: number;
  wakeHopV: number;
  readonly wobble: THREE.Quaternion;
  readonly wobbleEuler: THREE.Euler;
  readonly worldDie: THREE.Group;
  worldDim: boolean;
  readonly worldModel: THREE.Group;
  readonly wtmp: THREE.Vector3;
  yaw: number;
}

export function createFrame(cx: FrameCtx) {
  // as constantes do createScene declaradas antes desta fábrica, lidas uma vez (no caminho quente, sem passar pelo getter a cada uso)
  const {
    accentLight, activeRooms, aimPoint, altarTick, ambient, ambientSound, animFrom, animTo, announced, applyActive, blendAtmosphere, body, book,
    bookCanvas, bookRenderer, bookScene, bootTick, brush, busy, camera, canvas, caption, captureThumb, chalk, chalkDust, chatTick, clamp, coarse,
    COARSE, computeTarget, connectorAt, connectors, curQ, DIE_IN_HAND, dieCam, dieGroup, dieHolder, dieP, dieScene, dieShadow, dieShadowMat, dieV,
    dieW, disTick, dripUpd, dustN, dynTick, endBurn, endSketch, EYE, fallQ, finishGo, gemFx, ghost, ghostMat, handWorld, idQ, introEase,
    introSkippable, lcl, life, lifeQ, lifeTarget, lightScale, loadBackTick, locked, lookLocked, hudQuiet, MAX_SPEED, move, moveVel, opts, paintAt,
    passageSkippable, passageTick, portals, pos, postCam, postMat, postScene, publishDieScreen, puffs, puffWarm, quizTick, R, readInscriptions,
    readyTick, recall, renderer, resetDie, restQ, roomAt, rooms, roomSkippable, rostoP, rt, rtHud, rtSnap, saveGame, scanFireAim, scanInteract, scene,
    setCulled, sfx, shapeLight, SK_IN1, SK_LIFE, SKETCH_SPIN, sketchP, SOAP_ROT, soapBase, soapGroup, soapHolder, solvedTick, spinSnap, startPassage,
    stepDie, STRIDE, talkingNow, targetQ, tilt, tiltNow, titleCam, titlePose, titleTick, tmpAxis, tmpQ, tmpV, toL, toW, updateBurn, updateGrade,
    updateHot, updateIntro, updateLights, updateMats, updateRostos, updateScribeDrop, updateWorld, veilTick, vertical, eyeOff, wobble, wobbleEuler, worldDie,
    worldModel, wtmp, faceFlash,
  } = cx;
  let gizBaixo = 0;
  let lastRev = 0;
  let emittedDie: DieState | null = null;
  let ecoTutStep: EcoTut = null; // (§219) o passo do tutorial guiado do Eco
  let aimTick = 0;
  let aimCache: ReturnType<typeof cx.aimPoint> = null;
  // O quadro seguinte é pedido ANTES de desenhar este: um erro no meio de um quadro (de qualquer parte do jogo) não pode mais parar o jogo
  // inteiro. Antes, o próximo quadro só era pedido no fim, e um erro deixava a imagem congelada (o Pedro, no celular, ao pegar a gema da
  // Cisterna). O erro é guardado (`mdd-erro`) e aparece uma vez numa legenda discreta, para a gente saber o que foi.
  let loopErrs = 0;
  const loopError = (e: unknown, where: string) => {
    loopErrs++;
    const msg = e instanceof Error ? e.message : String(e);
    if (loopErrs <= 3) console.error(`[sentença] erro em ${where}:`, e);
    if (loopErrs === 1) {
      try {
        localStorage.setItem('mdd-erro', JSON.stringify({ where, msg, stack: e instanceof Error ? (e.stack ?? '').slice(0, 1200) : '', room: rooms[cx.curRoom]?.name ?? '', at: new Date().toISOString(), ua: navigator.userAgent }));
      } catch {
        /* sem armazenamento: tudo bem */
      }
      caption(T('Algo falhou (o jogo seguiu)', 'Something failed (the game went on)', 'Algo falló (el juego siguió)'), `${where}: ${msg}`.slice(0, 90), '#c89a90');
    }
  };
  // O GUARDA DAS CENAS (DESIGN.md §144, o congelamento da gema). Fora do quadro, para valer mesmo que o quadro quebre antes de chegar na cena:
  //  · a cena da gema, a do dado queimando e o giro de câmera têm um tempo máximo de RELÓGIO; passou, a cena acaba e o jogador volta a mexer;
  //  · em desenvolvimento, um quadro de mais de 200 ms numa cena (gema, caderno, dado queimando, altar, passagem) avisa no console;
  //  · `cineStats` guarda o pior quadro e o pior intervalo entre quadros nas cenas (tools/verify_gema.mjs e o teste de desempenho)
  const cineStats = { worstFrame: 0, worstGap: 0, slow: 0, frames: 0, worldDraws: 0, bookDraws: 0, aborted: [] as string[] };
  let cinePrev = 0;
  let burnWall = 0;
  let tweenWall = 0;
  const guardScenes = (now: number, ms: number) => {
    const cine = gemFx.active() || book.isOut() || cx.burn !== null || cx.altar !== null || cx.passage !== null;
    if (cine) {
      const gap = cinePrev ? now - cinePrev : 0;
      cinePrev = now;
      cineStats.frames++;
      cineStats.worstFrame = Math.max(cineStats.worstFrame, ms);
      cineStats.worstGap = Math.max(cineStats.worstGap, gap);
      if (ms > 200 || gap > 250) {
        cineStats.slow++;
        if (import.meta.env.DEV) console.warn(`[quadro lento numa cena] ${Math.round(ms)} ms de trabalho, ${Math.round(gap)} ms desde o anterior (gema ${gemFx.active()}, caderno ${book.opened().toFixed(2)}, queimar ${cx.burn !== null}, altar ${cx.altar !== null})`, PROBE?.[PROBE.length - 1] ?? '');
      }
    } else cinePrev = 0;
    const out = (what: string) => {
      cineStats.aborted.push(what);
      console.warn(`[guarda das cenas] ${what} passou do tempo máximo e foi encerrada`);
    };
    try {
      if (gemFx.overdue()) {
        out('gema');
        gemFx.abort();
      }
    } catch {
      /* (a cena da gema se encerra sozinha no próximo quadro) */
    }
    burnWall = cx.burn ? burnWall || now : 0;
    if (cx.burn && now - burnWall > 8000) {
      out('dado queimando'); // i18n-ok (só no console)
      try {
        endBurn();
      } catch {
        cx.burn = null;
      }
    }
    tweenWall = cx.camTween ? tweenWall || now : 0;
    if (cx.camTween && now - tweenWall > 8000) {
      out('giro de câmera'); // i18n-ok (só no console)
      cx.camTween = null;
    }
  };
  const loop = (now: number) => {
    cx.raf = requestAnimationFrame(loop);
    const f0 = performance.now();
    try {
      cx.trocaPasso(); // (§234: a troca de metade anda um passo por quadro, durante a viagem)
      frame(now);
    } catch (e) {
      loopError(e, tx(T('quadro', 'frame', 'fotograma')));
    }
    guardScenes(now, performance.now() - f0);
    dynTick(now, cx.mode === 'play' && ui.menu() === null && !book.isOut() && !gemFx.active() && !document.hidden);
  };
  let rsFrames = 0;
  let rsRoom = -1;
  const rsBody = new THREE.Vector3();
  let rsPose = -1;
  const rsDie = new THREE.Vector3();
  // SÓ DESENHAR A SALA VIZINHA QUANDO DÁ PARA VÊ-LA (DESIGN.md §106). O motor desenha a sala do jogador e as duas vizinhas; atrás das paredes, a
  // vizinha não aparece, mas cada peça dela ainda custava uma ordem de desenho (no Claustro, a vizinha tinha o dobro de peças do próprio
  // Claustro). Agora a vizinha só vai para o desenho se a passagem até ela (porta, corredor, entrada) está no campo de visão e mais perto que
  // o fim da névoa. As salas que se veem de um caminho especial (a Biblioteca, da passarela) ficam sempre.
  const cullFrustum = new THREE.Frustum();
  const cullM = new THREE.Matrix4();
  const cullNeighbors = () => {
    camera.updateMatrixWorld();
    cullM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    cullFrustum.setFromProjectionMatrix(cullM);
    const far = ((scene.fog as THREE.Fog | null)?.far ?? 60) + 2;
    const seeing = new Set<number>();
    for (const c of connectors) if (c.from === cx.curRoom) for (const k of c.see) seeing.add(k);
    // (§239) dentro do poço da viagem só o poço aparece: as salas (a de partida saindo, a de chegada entrando) ficam fora da vista, e a placa
    // desenha pouco enquanto a troca trabalha
    if (cx.viagemFechada() || cx.finais.noPalco()) {
      activeRooms.forEach((i) => setCulled(i, true));
      return;
    }
    activeRooms.forEach((i) => {
      if (!cx.cullOn || i === cx.curRoom || seeing.has(i) || cx.mode !== 'play') {
        setCulled(i, false);
        return;
      }
      let linked = false;
      let vis = false;
      for (const pt of portals) {
        if (!((pt.a === cx.curRoom && pt.b === i) || (pt.b === cx.curRoom && pt.a === i))) continue;
        linked = true;
        if (pt.quando && !pt.quando()) continue;
        if (pt.box.containsPoint(camera.position) || (cullFrustum.intersectsBox(pt.box) && pt.box.distanceToPoint(camera.position) < far)) vis = true;
      }
      setCulled(i, linked ? !vis : false);
    });
  };
  const cortePorta = cortaPelasPortas(cx);
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__cortePorta = Object.assign(cortePorta.estado, { antes: cortePorta.antes, volta: cortePorta.volta }); // (testes: `.on = false` desliga)
  let stillYaw = 0;
  let stillPitch = 0;
  const PROBE = import.meta.env.DEV ? ((globalThis as Record<string, unknown>).__probe = (globalThis as Record<string, unknown>).__probe ?? []) as Record<string, number | string>[] : null;
  let pf: Record<string, number | string> = {};
  // O JOGO NA VELOCIDADE DO RELÓGIO EM MÁQUINA FRACA (DESIGN.md §231). O passo de tempo de um quadro é cortado em 50 ms (para a colisão e as
  // contas não darem saltos); com isso, abaixo de 20 quadros por segundo o jogo inteiro andava em CÂMERA LENTA (a 8 quadros por segundo, a
  // 40% da velocidade: o andar, as janelas de tempo dos puzzles, as cenas). Agora, quando um quadro demora mais que 50 ms, a simulação dá
  // VÁRIOS passos de até 50 ms (no máximo `SUB_MAX`, isto é, velocidade certa até 5 quadros por segundo) e só o último é desenhado. Os passos
  // a mais só custam as contas do jogo, não o desenho; se as contas sozinhas já comem um terço do quadro, param de alcançar (antes devagar
  // que travado). Na pausa e na tela de carregamento não há o que alcançar. (`__noCatchUp`, só em desenvolvimento, desliga.)
  const SUB_MAX = 4;
  let shadowOwed = false;
  // O LIMITE DE FPS (Configurações; DESIGN.md §341): cada quadro tem a sua hora marcada, e a hora seguinte conta-se da marcada, não da que saiu (contada da que saiu, 60 num
  // monitor de 100 Hz dava 50). Se o limite é o do próprio monitor (100 num de 100), não há o que limitar: pular um quadro de vez em quando é que seria um engasgo
  let vez = 0;
  let volta = 0;
  let ritmo = 0; // ms entre as voltas do monitor (a média das curtas)
  const fpsDemais = (now: number) => {
    const d = now - volta;
    volta = now;
    if (d > 1 && d < 40) ritmo = ritmo ? ritmo + (Math.min(d, ritmo * 1.5) - ritmo) * 0.05 : d;
    if (cx.fpsCap <= 0) return false;
    const passo = 1000 / cx.fpsCap;
    if (ritmo > passo * 0.96) return false;
    if (now < vez - 1) return true;
    vez = Math.max(vez + passo, now);
    return false;
  };
  const frame = (now: number) => {
    if (fpsDemais(now)) return;
    quadros.n++;
    const gap = now - cx.last;
    if (gap > 50 && cx.last > 0 && cx.mode !== 'load' && ui.menu() !== 'pause' && !(import.meta.env.DEV && (globalThis as Record<string, unknown>).__noCatchUp)) {
      const n = Math.min(SUB_MAX, Math.ceil(gap / 50));
      const s0 = performance.now();
      for (let k = n - 1; k >= 1; k--) {
        step(now - k * 50, false);
        if (performance.now() - s0 > gap * 0.33) break;
      }
    }
    step(now, true);
  };
  const step = (now: number, draw: boolean) => {
    const p0 = performance.now();
    if (PROBE) pf = { room: cx.curRoom };
    // pausa e tela de carregamento: o mundo pára (fogo, tempo), só a imagem continua; na tela de carregamento o dado do canto vive (rdt)
    const paused = ui.menu() === 'pause' || cx.mode === 'load';
    const rdt = Math.max(0, Math.min(0.05, (now - cx.last) / 1000));
    // (DESIGN.md §144) o caderno e a cena da gema andam no RELÓGIO (até 1/4 s por quadro): com o tempo cortado em 50 ms, a 3 quadros por segundo
    // a cena da gema durava sete vezes mais, com o jogador travado, e parecia o jogo congelado
    const wallDt = paused ? 0 : Math.max(0, Math.min(0.25, (now - cx.last) / 1000));
    const dt = paused ? 0 : rdt * (import.meta.env.DEV ? (((globalThis as Record<string, unknown>).__timeScale as number | undefined) ?? 1) : 1); // (testes: câmera lenta)
    const ldt = cx.mode === 'load' ? Math.max(0, Math.min(0.25, (now - cx.last) / 1000)) : rdt; // (§317) a tela de carregamento anda no RELÓGIO também: com o tempo cortado, num aparelho lento a barra e a frase dela levavam várias vezes mais do que o carregamento
    cx.last = now;
    cx.t += dt;
    disTick(Math.max(0, Math.min(0.05, (now - cx.last + 16) / 1000)));
    veilTick(rdt);
    readyTick(ldt);
    if (cx.mode === 'title') {
      titleTick(dt);
      titleCam();
      if (cx.booting) bootTick(rdt);
    } else if (cx.mode === 'load') {
      cx.loadT += ldt;
      if (cx.goT >= 0) {
        cx.goT += rdt;
        if (cx.goT >= 0.5) {
          cx.goT = -1;
          finishGo(false);
        }
      }
      if (cx.mode === 'load') loadBackTick(ldt);
    } else if (!paused) {
      cx.playTime += dt;
      cx.saveIn -= dt;
      if (cx.saveIn <= 0) saveGame(undefined, true);
      const dOpen = ui.diaryOpen();
      if (cx.diaryWas && !dOpen) cx.saveIn = Math.min(cx.saveIn, 0.6); // fechou o diário: salva
      cx.diaryWas = dOpen;
    }

    if (ui.diaryOpen() && locked()) document.exitPointerLock(); // o diário precisa do mouse livre
    const moving = move(dt);
    vertical(dt);
    const ri = roomAt(pos, cx.feetY);
    if (ri !== cx.curRoom && cx.mode === 'play' && !cx.trocando()) {
      cx.curRoom = ri;
      cx.saveIn = Math.min(cx.saveIn, 0.25); // entrou numa sala: salva
      const pa = performance.now();
      diary.visitRoom(rooms[ri].name);
      if (PROBE) pf.visit = performance.now() - pa;
      const pb = performance.now();
      applyActive();
      if (PROBE) pf.active = performance.now() - pb;
      // saiu da sala do dado: o dado volta pra mão (a porta atrás fecha)
      if (cx.dieState !== 'hand' && cx.dieRoom !== cx.curRoom) resetDie();
      if (/Mirante/.test(rooms[ri].name)) cx.chatFn('cold');
      else if (!announced.has(ri) && Math.random() < 0.3) cx.chatFn('room');
      if (!announced.has(ri)) {
        announced.add(ri);
        // (a sala da passagem entre capítulos: a tira do nome espera a descida acabar, para não cobrir «a Casa pende»; §30, revisão do narrador)
        // (§191: e a descida «Até a Rocha» do 2→3, que se atravessa com a passagem em curso: o nome espera o título do capítulo 3 sumir)
        if (CAP2 && rooms[ri].passage && (cx.passage !== null || !progress.has('passagem1'))) cx.lateAnnounce = ri;
        else {
          if (!rooms[ri].quieta) sfx.play('room');
          caption(roomTitle(rooms[ri].name), rooms[ri].subtitle, '#ffd36b', 'room');
        }
      }
    }
    blendAtmosphere(dt);
    // o escuro: espera a conversa e o balão do dado; cai em 0,15 s, fica, volta em 0,6 s
    if (cx.darkQ && !dialogueStore.get() && !chatterStore.get()) {
      cx.darkHold = Math.max(cx.darkHold, cx.darkQ.secs);
      cx.darkCb = juntaEscuro(cx.darkCb ? { secs: 0, onDark: cx.darkCb } : null, cx.darkQ).onDark ?? null;
      cx.darkQ = null;
      sfx.play('dark');
    }
    if (cx.darkHold > 0) {
      cx.darkK = Math.min(1, cx.darkK + dt / 0.15);
      if (cx.darkK >= 1) {
        if (cx.darkCb) {
          const f = cx.darkCb;
          cx.darkCb = null;
          f();
        }
        cx.darkHold -= dt;
      }
    } else cx.darkK = Math.max(0, cx.darkK - dt / 0.6);
    // (DESIGN.md §138) com o GIZ na mão, a luz da face baixa a um quarto: de perto (menos de 1 m) ela vence as tochas e tingia de laranja a pedra
    // clara que se esfrega e se lê com o giz (a tábua do ensino da s10, a lisa); o dado foi para a outra mão, a cor da face não é a ferramenta
    cx.accentK += ((cx.tool === 'chalk' ? 0.25 : 1) - cx.accentK) * Math.min(1, dt * 6);
    {
      // (DESIGN.md §139.1) a distância do que está na mira (a mesma conta do fantasma do posicionar, até 3,2 m; sem mira, longe)
      const dA = aimCache ? aimCache.p.distanceTo(camera.position) : 9;
      const want = Math.max(0.35, Math.min(1, (dA / 1.3) ** 2));
      cx.accentNear += (want - cx.accentNear) * Math.min(1, dt * 5);
    }
    accentLight.intensity = cx.cineCam && cx.devNoHud ? 0 : 6 * cx.accentK * cx.accentNear * lightScale(); // (numa cena de final não há mão, nem a luz dela)
    // a luz que o dado da mão carrega também apaga (numa sala baixa ela acendia o teto)
    shapeLight();
    cx.landKick = Math.max(0, cx.landKick - dt * 4);
    // o tremor do chão (ctx.shake): uns milímetros de câmera e um quase nada de giro, que somem no fim; "reduzir movimento" não treme
    cx.shakeT = Math.max(0, cx.shakeT - dt);
    const shakeA = cx.shakeT > 0 && dbg.bob ? cx.shakeK * Math.min(1, cx.shakeT / 0.12) : 0;
    const shX = shakeA * 0.012 * (Math.sin(cx.t * 67) + 0.6 * Math.sin(cx.t * 41 + 1.7));
    const shY = shakeA * 0.01 * (Math.sin(cx.t * 59 + 0.4) + 0.5 * Math.sin(cx.t * 97));
    const shR = shakeA * 0.004 * Math.sin(cx.t * 47 + 2.1);
    const speedFrac = Math.min(1, Math.hypot(moveVel.x, moveVel.z) / MAX_SPEED);
    // sensação de velocidade: o campo de visão abre um pouquinho correndo
    const campo = cx.mode === 'play' && !busy() ? (rooms[cx.curRoom]?.campo?.(cx.fovBase, canvas.height, dt) ?? 0) : 0; // (a s15: ler a porta de longe)
    const fovTarget = cx.fovCine > 0 ? cx.fovCine : campo > 0 ? campo : cx.fovBase + (dbg.bob ? 2.5 : 0) * Math.min(1.3, speedFrac); // (reduzir movimento: sem o campo de visão abrindo)
    if (Math.abs(camera.fov - fovTarget) > 0.01) {
      camera.fov += (fovTarget - camera.fov) * Math.min(1, dt * (cx.fovCine > 0 ? 2.2 : 8));
      camera.updateProjectionMatrix();
    }
    cx.bobAmp += (speedFrac - cx.bobAmp) * Math.min(1, dt * 8);
    // 1 passo (meio ciclo do balanço) a cada STRIDE metros: sincroniza balanço e som
    const walkSpeed = Math.hypot(moveVel.x, moveVel.z);
    cx.bob += dt * Math.PI * (walkSpeed / STRIDE);
    const stepIdx = Math.floor(cx.bob / Math.PI);
    if (speedFrac <= 0.12) cx.lastStepY = cx.feetY;
    if (stepIdx !== cx.lastStepIdx) {
      cx.lastStepIdx = stepIdx;
      if (speedFrac > 0.12 && cx.vy === 0) {
        const sr = roomAt(pos, cx.feetY);
        toL(sr, pos, lcl);
        let kind: StepKind = connectorAt(pos, cx.feetY + 0.1) ? 'stone' : (rooms[sr].surfaceAt?.(lcl.x, lcl.z) ?? 'stone');
        // o passo subiu ou desceu (escada, rampa): o degrau, com o peso do corpo
        if (kind === 'stone' && Math.abs(cx.feetY - cx.lastStepY) > 0.12) kind = 'stair';
        cx.lastStepY = cx.feetY;
        sfx.step(kind);
        rooms[sr].onStep?.(kind, lcl.x, lcl.z); // (o pé na água: o respingo e o anel, agua.ts)
      }
    }
    const olhoY = eyeOff(dt); // (§258: o olho liso na escada, também com o movimento reduzido)
    const bobY = (dbg.bob ? Math.sin(cx.bob) * 0.026 * cx.bobAmp - cx.landKick * 0.18 : 0) + (cx.mode === 'title' ? 0 : olhoY);
    pos.y = cx.mode === 'title' ? cx.titleY : cx.feetY + EYE; // tela inicial: a câmera fica na altura que titleCam escolheu (baixa, no chão)
    updateIntro(dt);
    updateScribeDrop(dt, cx.t);
    if (cx.camTween) {
      const c = cx.camTween;
      c.t += dt;
      const u = introEase(clamp(c.t / c.dur, 0, 1));
      cx.yaw = c.y0 + (c.y1 - c.y0) * u;
      cx.pitch = c.p0 + (c.p1 - c.p0) * u;
      if (c.t >= c.dur) cx.camTween = null;
    }
    if (cx.benchCam) {
      // o teste de desempenho segura a câmera: parada na entrada da sala, girando devagar (nenhuma cena nem toque a tira de lá)
      cx.yaw = cx.benchCam.yaw;
      cx.pitch = cx.benchCam.pitch;
    }
    camera.position.set(pos.x + shX * Math.cos(cx.yaw), pos.y + bobY - cx.introDrop + shY, pos.z - shX * Math.sin(cx.yaw));
    camera.rotation.set(cx.pitch + shR, cx.yaw, cx.introRoll + cx.passRoll + shR * 0.6);
    cx.painel.frame(dt); // (§184, ?painel=1) a câmera desliza até a lousa-painel e volta
    cx.finais.tick(dt, cx.t); // (os finais do jogo: a câmera, o véu e o palco)
    if (cx.cineCam && !cx.benchCam) {
      // câmera de cinema (cena da abertura): solta do jogador
      camera.position.copy(cx.cineCam.pos);
      camera.lookAt(cx.cineCam.look);
    }
    // (só em desenvolvimento) a câmera do TRAILER (tools/trailer/): posição e alvo no mundo, campo de visão e giro; assume a imagem
    // enquanto `__trailerCam` estiver definida
    if (import.meta.env.DEV) {
      const tc = (globalThis as Record<string, unknown>).__trailerCam as { p: number[]; t: number[]; fov?: number; roll?: number } | undefined;
      if (tc) {
        camera.position.set(tc.p[0], tc.p[1], tc.p[2]);
        camera.up.set(0, 1, 0);
        camera.lookAt(tc.t[0], tc.t[1], tc.t[2]);
        if (tc.roll) camera.rotateZ(tc.roll);
        if (tc.fov && Math.abs(camera.fov - tc.fov) > 1e-3) {
          camera.fov = tc.fov;
          camera.updateProjectionMatrix();
        }
      }
    }

    // ── dado no mundo ──
    cx.wakeHopV -= 22 * dt;
    cx.wakeHop = Math.max(0, cx.wakeHop + cx.wakeHopV * dt);
    if (cx.wakeHop === 0 && cx.wakeHopV < 0) cx.wakeHopV = 0;
    worldModel.position.y = cx.wakeHop * 0.4;
    if (cx.emprestimo) cx.emprestimoTick(dt); // (cap. 4: o dado na mão do Escrivão)
    if (cx.altar) altarTick(dt); // (a cena do altar move o dado ela mesma; na volta, o recolher de sempre)
    if (cx.dieState === 'flying') {
      const n = Math.max(1, Math.ceil(dt / (1 / 120)));
      if (cx.dropWatch && cx.scribeDrop) {
        // caindo pelo poço: velocidade-limite (o "ar" do poço) e uma leve guia para cair na frente do jogador, dentro da luz
        dieV.y = Math.max(dieV.y, -6.5);
        const sh0 = rooms[0].shaft!;
        if (dieP.y > sh0.y - 2.5) {
          // no poço: desce pelo meio, um pouco para longe do jogador; ao sair pelo furo do teto ganha um empurrão para a frente (quica e rola à vista)
          dieV.x += ((sh0.x + 0.05 - dieP.x) * 1.4 - dieV.x) * Math.min(1, dt * 4);
          dieV.z += ((sh0.z + 0.3 - dieP.z) * 1.4 - dieV.z) * Math.min(1, dt * 4);
          if (dieP.y < sh0.y - 2.5 + 1.2) dieV.z = 0.8;
        }
        // do tamanho da mão (lá em cima) ao tamanho do mundo (ao passar pelo teto da sala)
        const topY = rooms[0].wellTop ? rooms[0].wellTop.y + 1.5 : sh0.y + 14;
        const kk = clamp((dieP.y - (sh0.y - 2.5)) / (topY - (sh0.y - 2.5)), 0, 1);
        worldModel.scale.setScalar(0.42 + (DIE_IN_HAND - 0.42) * kk * kk);
      }
      if (cx.thrownFace === 3 && cx.dieThrown && !cx.dropWatch) {
        // AJUDA DE MIRA: um arremesso de Fogo que passa a ~0,5 m (0,75 m no celular) de uma frase acendível se curva até ela
        const near = rooms[cx.dieRoom].fireNear?.(dieP, coarse ? 0.75 : 0.5);
        if (near) {
          tmpV.copy(near).sub(dieP);
          const dist = tmpV.length();
          if (dist > 0.02 && tmpV.dot(dieV) > 0) {
            tmpV.multiplyScalar(Math.max(5, dieV.length()) / dist);
            dieV.lerp(tmpV, 1 - Math.exp(-dt * 14));
          }
        }
      }
      // (docs/cap4/puzzles.md §M.3) A TROCA: a face 4 se curva até um gancho de perto (a ajuda de mira) e, a cada passo do voo, toca a 1ª casa em que
      // entra (engine/troca.ts; o dado volta sozinho para a mão)
      if (cx.thrownFace === 4) trocaGuia(dt, coarse ? 0.75 : 0.5);
      for (let i = 0; i < n && cx.dieState === 'flying'; i++) {
        if (cx.thrownFace === 6 && naoVoo(dt / n)) break; // (docs/REGRAS_FACES.md §4: ele se crava na 1ª coisa riscável que toca)
        stepDie(dt / n);
        if (cx.thrownFace === 4 && trocaVoo()) break;
        if (cx.thrownFace === 5) entaoVoo(dt / n); // (docs/REGRAS_FACES.md §3: perto de uma parada, ele assenta nela)
      }
      toW(cx.dieRoom, dieP, worldDie.position);
      const w = dieW.length();
      if (w > 1e-4) {
        tmpQ.setFromAxisAngle(tmpAxis.copy(dieW).normalize(), w * dt);
        worldDie.quaternion.premultiply(tmpQ);
      }
      if (cx.landQ && cx.dropWatch) {
        // nos últimos metros da queda o giro se acomoda: o dado chega ao chão já com a face certa para cima
        const ceil = rooms[0].shaft!.y - 2.5;
        if (dieP.y < ceil + 3.5) {
          const k = 1 - clamp(dieP.y / (ceil + 3.5), 0, 1);
          worldDie.quaternion.slerp(cx.landQ, 1 - Math.exp(-dt * (3 + 10 * k)));
          dieW.multiplyScalar(Math.exp(-dt * 6));
        }
      }
    } else if (cx.dieState === 'placing' && !cx.altar && !cx.emprestimo) {
      cx.animT += dt / 0.36;
      const u = Math.min(1, cx.animT);
      const e = u * u * (3 - 2 * u);
      handWorld(animFrom);
      worldDie.position.lerpVectors(animFrom, animTo, e);
      worldDie.position.y += Math.sin(Math.PI * u) * 0.28;
      worldModel.scale.setScalar(0.3 + 0.12 * e);
      if (u >= 1) {
        toL(cx.dieRoom, animTo, dieP);
        dieV.set(0, 0, 0);
        dieW.set(0, 0, 0);
        worldModel.scale.setScalar(0.42);
        cx.restTimer = 0;
        cx.dieState = 'flying';
        sfx.play('put');
      }
    } else if (cx.dieState === 'returning') {
      cx.animT += dt / 0.4;
      const u = Math.min(1, cx.animT);
      const e = u * u; // acelera em direção à mão
      handWorld(animTo);
      worldDie.position.lerpVectors(animFrom, animTo, e);
      worldDie.position.y += Math.sin(Math.PI * u) * 0.25;
      worldModel.scale.setScalar(0.42 - 0.17 * e);
      tmpQ.setFromAxisAngle(tmpAxis.set(0.6, 1, 0.3).normalize(), dt * 14);
      worldDie.quaternion.premultiply(tmpQ);
      if (u >= 1) {
        cx.dieState = 'hand';
        worldDie.visible = false;
        worldModel.scale.setScalar(0.42);
        cx.handPop = 1;
        sfx.play('catch');
        if (!cx.hasDie) {
          cx.hasDie = true;
          cx.talkGlow = 0;
          cx.chatCool = 70; // acabou de ganhar o dado: um tempo calado
          progress.set('dado');
          opts.onInventory?.({ die: cx.hasDie, chalk: cx.hasChalk });
          const f = cx.pickup;
          cx.pickup = null;
          f?.();
        }
      }
    } else if (cx.dieState === 'rest') {
      worldDie.quaternion.slerp(restQ, 1 - Math.exp(-dt * 12));
      toW(cx.dieRoom, dieP, worldDie.position);
      if (cx.hasDie && !rooms[cx.dieRoom].holdsDie() && !entaoSegura() && !naoSegura() && !(import.meta.env.DEV && (globalThis as Record<string, unknown>).__semVolta)) {
        cx.restReturn += dt;
        if (cx.restReturn > 1.8) recall();
      }
    }

    if (cx.dropWatch && !cx.camTween && (cx.dieState === 'flying' || cx.dieState === 'rest')) {
      // a câmera ACOMPANHA o dado despencando (cinema): do buraco até o chão
      toW(0, dieP, wtmp);
      const wx = wtmp.x - pos.x;
      const wy = wtmp.y - pos.y;
      const wz = wtmp.z - pos.z;
      const ty = Math.atan2(-wx, -wz);
      const tp = clamp(Math.atan2(wy, Math.hypot(wx, wz)), -1.0, 1.5);
      cx.yaw += Math.atan2(Math.sin(ty - cx.yaw), Math.cos(ty - cx.yaw)) * Math.min(1, dt * 5);
      cx.pitch += (tp - cx.pitch) * Math.min(1, dt * 5);
    }
    if (cx.dropWatch && cx.dieState === 'rest') {
      cx.dropWatch.t += dt;
      if (cx.dropWatch.t > 0.8) {
        const f = cx.dropWatch.cb;
        cx.dropWatch = null;
        progress.set('caiu');
        f();
      }
    }
    if (worldDie.visible && rooms[cx.dieRoom]) {
      const fy = rooms[cx.dieRoom].dieFloor(dieP.x, dieP.z);
      const hgt = Math.max(0, dieP.y - R - fy);
      dieShadow.visible = hgt < 3;
      toW(cx.dieRoom, dieShadow.position.set(dieP.x, fy + 0.015, dieP.z));
      dieShadow.scale.setScalar(0.62 + hgt * 0.25);
      dieShadowMat.opacity = Math.max(0, 1 - hgt / 3);
    } else dieShadow.visible = false;
    updateBurn(dt, cx.t);
    naoTick(dt); // (o Atravessar: o que o dado e o eco riscam não é; o que volta espera ficar livre: engine/nao.ts)
    entaoTick(dt); // (o Deslizar: o dado que corre de parada em parada, o rastro e os pulsos: engine/entao.ts)
    trocaTick(dt); // (a marca da Troca segue a casa e some quando o jogador sai da sala; o quique volta; a troca à vista: engine/troca.ts)
    if (cx.mode === 'play' && !BENCH) {
      chatTick(dt, moving);
      quizTick(dt);
    }
    // (§218) a plaquinha da face: a face do dado que está lá fora (0 = na mão, ou já voltando para ela)
    dieFaceHud.out(cx.hasDie && cx.dieState !== 'hand' && cx.dieState !== 'returning' ? cx.thrownFace : 0);
    // (§219) o dado PARADO lá fora numa sala que ecoa (com o DE NOVO na mão, recolher deixa o eco: o rótulo do recolher diz isso)
    dieFaceHud.ecoRest(cx.hasDie && cx.dieState === 'rest' && !!rooms[cx.dieRoom]?.eco);
    // (§219) O TUTORIAL GUIADO DO ECO (a Vertigem, `Room.ecoTut`, até o marco `ecoTut`): o passo segue o estado real do dado. Com o dado na mão (ou
    // parado fora de uma placa, ou lá fora com outra face que não o Peso): pôr o dado de Peso numa placa; o Peso parado numa placa: girar até o
    // DE NOVO; o DE NOVO já na mão: recolher. Em voo, posicionando ou voltando, fica o passo de antes (nada pisca). O marco vem da sala, quando o
    // 1º eco nasce nela (c3vertigem.ts)
    {
      const tr = rooms[cx.curRoom];
      if (!tr?.ecoTut || cx.mode !== 'play' || !cx.hasDie || progress.has('ecoTut')) ecoTutStep = null;
      else if (cx.dieState === 'hand' || ecoTutStep === null) ecoTutStep = 'a';
      if (ecoTutStep !== null && cx.dieState === 'rest') {
        const onPlate = cx.dieRoom === cx.curRoom && cx.thrownFace === 2 && tr.holdsDie();
        ecoTutStep = !onPlate ? 'a' : cx.face === ECO_FACE ? 'c' : 'b';
      }
      dieFaceHud.tut(ecoTutStep);
    }
    if (cx.dieState !== emittedDie) {
      emittedDie = cx.dieState;
      opts.onDie?.(cx.dieState === 'returning' || cx.dieState === 'placing' ? 'flying' : cx.dieState);
    }

    // ── salas ──
    // (um erro na lógica de uma sala não pode parar o desenho: o quadro segue, e o erro fica guardado)
    const qr = PROBE ? performance.now() : 0;
    visto.quadro(camera, cx.mode === 'play' && !cx.cineCam);
    activeRooms.forEach((i) => {
      try {
        rooms[i].update(dt, cx.t);
      } catch (e) {
        loopError(e, rooms[i].name);
      }
    });
    activeRooms.forEach((i) => dripUpd[i]?.forEach((f) => f(cx.t)));
    if (PROBE) pf.rooms = performance.now() - qr;
    const q0 = PROBE ? performance.now() : 0;
    solvedTick();
    readInscriptions(dt);
    const q1 = PROBE ? performance.now() : 0;
    cx.painel.scanMagnet(dt); // (§184, ?painel=1: a auto-mira; sem a chave não faz nada)
    scanInteract();
    scanFireAim();
    const q2 = PROBE ? performance.now() : 0;
    updateLights(dt);
    if (PROBE) {
      pf.read = q1 - q0;
      pf.scan = q2 - q1;
      pf.lights = performance.now() - q2;
    }
    // a poeira pega a luz da sala (e some no escuro da Casa); o pó do teto solta na hora marcada
    puffs.light.copy(ambient.color).multiplyScalar(Math.min(0.8, ambient.intensity * 0.32)).add(puffWarm).multiplyScalar(lightScale());
    for (let k = fallQ.length - 1; k >= 0; k--) {
      const f = fallQ[k];
      if ((f.t -= dt) <= 0) {
        puffs.fall(f.at, f.n, f.spread, f.floor);
        fallQ.splice(k, 1);
      }
    }
    puffs.update(dt);
    // (§191) a sala do FECHO de um capítulo (`fecho`, a Balança Grande) dispara na porta mesmo quando não é a última (com ?cap3=1 a descida do
    // capítulo 3 vem depois dela); uma vez só, se a descida já foi feita (o marco `passagem2`)
    const cr = rooms[cx.curRoom];
    // (§271) com o capítulo 4 no jogo, a última sala da metade de CIMA também fecha (o capítulo 3), uma vez: até ele ter descido (o marco `passagem3`)
    const fim3 = METADES[1].length > 0 && cx.curRoom === METADES[0].length - 1;
    const fimSala = ((fim3 ? !progress.has('passagem3') : cx.curRoom === rooms.length - 1) || (!!cr?.fecho && !progress.has('passagem2'))) && !!cr?.exitReached?.();
    if (!cx.complete && !cx.passage && (fimSala || cr?.demoEnd?.())) {
      cx.complete = true;
      // (com o capítulo 2 no jogo, a última sala é a Balança Grande: o fecho do capítulo 2, DESIGN.md §161; a Biblioteca, `demoEnd`, é só o fim)
      // (§217) o capítulo que fecha é o da sala do fecho: a Balança Grande fecha o 2; «Todos Contra Mim» (com ?cap3=1), o 3
      const fimCap = rooms[cx.curRoom]?.fecho ? (rooms[cx.curRoom].chapter ?? 2) : 0;
      const fim2 = CAP2 && fimCap >= 2;
      cx.gems = (diaryStore.get().gems ?? []).filter((g) => GEMS.some((x) => x.id === g && x.chapter === (fim2 ? fimCap : 1))).length;
      progress.set('cap1'); // fim do capítulo 1: a tela inicial passa a mostrar o último lugar salvo
      if (fim2) progress.set('cap2');
      if (fimCap >= 3) progress.set('cap3');
      cx.saveIn = 0.5;
      // (com o capítulo 2 no jogo, a passagem 1→2 já foi dada na entrada dele; no fim dele, a passagem de fecho 2→3, até o cartão e a tela de fim)
      if (fim2) startPassage('fim', fimCap);
      else if (CAP2) opts.onComplete?.({ gem: cx.gems >= GEMS.filter((x) => x.chapter === 1).length, cap: 1 });
      else startPassage();
    }
    // COM O CAPÍTULO 2 NO JOGO (o padrão desde §182; antes só com ?cap2=1): a passagem começa quando o jogador entra no Poço de Carga (a sala com `passage`; uma vez só: o marco
    // `passagem1`)
    if (CAP2 && !cx.passage && !cx.complete && rooms[cx.curRoom]?.passage && (rooms[cx.curRoom].passage!.abre ?? 2) === 2 && !progress.has('passagem1') && cx.mode === 'play' && !busy()) {
      progress.set('cap1');
      progress.set('passagem1');
      cx.saveIn = 0.5;
      startPassage('desce');
    }
    passageTick(dt); // (§191: a cada quadro, com ou sem passagem; o cartão de capítulo segue o relógio do jogo)
    cx.viagemTick(dt); // (§239: a viagem entre as metades)

    // ── giz ──
    cx.eraseArmed = Math.max(0, cx.eraseArmed - dt);
    if (brush.active && cx.tool === 'chalk') paintAt(brush.ndc, brush.erase);
    const rv = chalk.revision;
    sfx.scratch(brush.active && cx.tool === 'chalk' && rv !== lastRev ? 1 : 0, brush.erase);
    lastRev = rv;
    sfx.roll(cx.dieState === 'flying' ? cx.dieRoll : 0);
    ambientSound(paused);
    sfx.tick(dt);

    // fantasma de onde o dado seria posicionado
    // (§152) no momento de roteiro (`hudQuiet`) o fantasma some NA HORA, sem esperar o cache da mira (renovado a cada 0,05 s de tempo de jogo);
    // antes ele só sumia com `busy`, e nas cenas que não paravam o jogador (o dado no centro, a passagem, a fala do Peso) ficava "rodando ao fundo"
    const quiet = hudQuiet();
    aimTick -= dt;
    if (aimTick <= 0) {
      aimTick = 0.05;
      aimCache = cx.dieState === 'hand' && cx.tool === 'die' && !busy() && !quiet ? aimPoint() : null;
    }
    const aim = cx.dieState === 'hand' && cx.tool === 'die' && !quiet ? aimCache : null;
    // some quando o ponto está colado na câmera (o fantasma tamparia a tela toda)
    ghost.visible = !!aim && !rooms[cx.curRoom]?.semMira && aim.p.distanceTo(camera.position) > 1.1 && !cx.devNoHud && cx.darkK < 0.3 && !(import.meta.env.DEV && (globalThis as Record<string, unknown>).__semMira); // (no escuro, a marca some: não cobre a cal; `__semMira`: o trailer)
    if (aim) {
      ghost.position.copy(aim.p).addScaledVector(aim.n, R + 0.02);
      ghost.rotation.y = cx.t * 0.8;
      // (a cor da face, não a da luz da mão: na face 4 a luz é lavada, §241; no capítulo 6, cinza claro: a paleta de lá não tem as cores das faces e o fantasma virava um quadrado roxo)
      ghostMat.color.set((rooms[cx.curRoom]?.chapter ?? 1) >= 6 ? '#d8d8d8' : (FACES[cx.face - 1]?.color ?? '#ffffff'));
    }

    // ── mãos (dado e giz trocam de lugar com um deslize suave) ──
    const hdt = cx.mode === 'load' ? rdt : dt; // (na tela de carregamento o mundo pára, mas o dado do canto vive)
    const swapK = Math.min(1, hdt * 9);
    cx.dieU += ((cx.tool === 'die' ? 0 : 1) - cx.dieU) * swapK;
    cx.soapU += ((cx.tool === 'chalk' ? 0 : 1) - cx.soapU) * swapK;
    const ease = (u: number) => u * u * (3 - 2 * u);
    cx.handPop = Math.max(0, cx.handPop - hdt * 4);
    if (cx.sketchOn) {
      // o dado para de girar com a face do desenho de pé para quem olha, e volta a girar quando o desenho some
      cx.sketchOn.age += hdt;
      if (import.meta.env.DEV && typeof (globalThis as Record<string, unknown>).__skAge === 'number') cx.sketchOn.age = (globalThis as Record<string, unknown>).__skAge as number; // teste: congela a linha do tempo
      cx.sketchOn.blend.set(sketchP());
      if (!cx.sketchOn.spoke && cx.sketchOn.age >= SK_IN1) {
        // o dado FALA: o glifo da palavra e o desenho dela, juntos (fala sincera: as gemas ficam firmes e quentes)
        cx.sketchOn.spoke = true;
        if (performance.now() >= cx.talkUntil) {
          // (se o dado está no meio de uma fala da história, o desenho aparece na face mas ele não fala por cima)
          chatter.say([cx.sketchOn.word], cx.sketchOn.kind);
          sfx.play('uiblip', 0.6);
        }
      }
      let dsp = (SKETCH_SPIN - cx.spin) % (Math.PI * 2);
      if (dsp > Math.PI) dsp -= Math.PI * 2;
      if (dsp < -Math.PI) dsp += Math.PI * 2;
      cx.spin += dsp * Math.min(1, hdt * 5);
      cx.spinTo = null;
      if (cx.sketchOn.age >= SK_LIFE) endSketch();
    } else if (cx.dieCine > 0.3) {
      // na cena, o dado para de girar com uma face de frente para o jogador (o rosto aparece)
      let dsp = (Math.PI - cx.spin) % (Math.PI * 2);
      if (dsp > Math.PI) dsp -= Math.PI * 2;
      if (dsp < -Math.PI) dsp += Math.PI * 2;
      cx.spin += dsp * Math.min(1, hdt * 3);
      cx.spinTo = null;
    } else if (!(import.meta.env.DEV && (globalThis as Record<string, unknown>).__spinFreeze !== undefined)) {
      // na mão: fica um bom tempo com UMA face (o rosto) reta para o jogador e, de vez em quando, vira devagar um quarto de volta
      if (cx.spinTo === null) cx.spinTo = spinSnap(cx.spin);
      cx.spinHold -= hdt;
      if (cx.spinHold <= 0) {
        cx.spinHold = 11 + Math.random() * 6;
        cx.spinTo = spinSnap(cx.spinTo) + Math.PI / 2;
      }
      cx.spin += (cx.spinTo - cx.spin) * (1 - Math.exp(-hdt * 1.6));
    }
    else cx.spin = (globalThis as Record<string, unknown>).__spinFreeze as number;
    cx.handDim += ((cx.dieState === 'hand' ? 0 : 1) - cx.handDim) * Math.min(1, hdt * 8);
    cx.lookedT += hdt;
    cx.dieCine += (cx.dieCineTarget - cx.dieCine) * Math.min(1, hdt * 2.6);
    const cn = cx.dieCine * cx.dieCine * (3 - 2 * cx.dieCine);
    tiltNow.copy(idQ).slerp(tilt, 1 - cn);
    const lo =
      cx.mode === 'title' && !cx.booting
        ? life.update({ dt: hdt, t: cx.t, idle: cx.titleIdle > 1, target: lifeTarget(), busy: false, sleepAfter: 30, face: Math.max(...rostoP), lively: true, glare: true })
        : cx.mode === 'load' || cx.booting
        ? life.update({ dt: hdt, t: cx.t, idle: false, target: lifeTarget(), busy: false, face: 1, lively: true })
        : life.update({ dt: hdt, t: cx.t, idle: !moving && !busy() && cx.dieState === 'hand', target: lifeTarget(), busy: busy(), face: Math.max(...rostoP), talking: talkingNow() });
    if (import.meta.env.DEV && (globalThis as Record<string, unknown>).__olharFixo) {
      // (trailer) os olhos do dado no meio, olhando reto para quem assiste
      lo.look.x = 0;
      lo.look.y = 0;
      lo.look.side = 0;
    }
    cx.lifeGlow = lo.glow * (cx.quizShake > 0.05 && !cx.calmFx ? (Math.sin(cx.t * 26) > 0 ? 1.9 : 0.55) : 1); // tremendo: as gemas piscam
    updateMats();
    computeTarget(cx.face, cx.spin);
    curQ.slerp(targetQ, 1 - Math.exp(-hdt * 9));
    wobble.setFromEuler(wobbleEuler.set(Math.sin(cx.t * 1.1) * 0.012 * (1 - cn), 0, Math.sin(cx.t * 0.8) * 0.012 * (1 - cn)));
    lifeQ.copy(lo.quat).slerp(idQ, cn);
    dieHolder.quaternion.copy(lifeQ).multiply(curQ).multiply(wobble);
    {
      // (DESIGN.md §147) na troca de face o dado se inclina um pouco para a frente: a face de cima (a escolhida, com o glifo acendendo) fica mais de frente
      const ft = faceFlash.tilt();
      if (ft > 0) dieHolder.quaternion.premultiply(tmpQ.setFromEuler(wobbleEuler.set(ft * (1 - cn), 0, 0)));
    }
    if (cn > 0.01 && (cx.cineDroop > 0.01 || cx.cineWig > 0.01)) dieHolder.quaternion.premultiply(tmpQ.setFromEuler(wobbleEuler.set(0.42 * cx.cineDroop * cn, 0, Math.sin(cx.t * 15) * 0.2 * cx.cineWig * cn)));
    const du = ease(cx.dieU);
    dieGroup.scale.setScalar(cx.dieScaleBase * (1 + cx.handPop * 0.3) * (1 - 0.38 * du) * lo.scale * (1 + 0.75 * cn));
    {
      // (DESIGN.md §139.1) olhando para baixo mais de 20°, o dado da mão baixa, no máximo um terço da altura dele (a 45° ou mais): no celular ele
      // cobria o que se olha embaixo (o canto do 8 da s6, o prato visto do parapeito). Só no jogo: nas cenas, no título e no carregamento, não
      const pd = -cx.pitch;
      const want = cx.mode === 'play' && !lookLocked() ? Math.max(0, Math.min(1, (pd - 0.349) / (0.785 - 0.349))) : 0;
      cx.dieLow += (want * want * (3 - 2 * want) - cx.dieLow) * Math.min(1, hdt * 6);
    }
    // (§184, ?painel=1) na lousa-painel o dado da mão desce para o canto (ele tapava as casas da direita); (§210) e quando a sala pede (o Juiz)
    const pk = Math.max(cx.painel.maoK(), cx.rooms[cx.curRoom]?.maoNoCanto?.() ?? 0); // (§223: `maoFora`, para fora da tela)
    dieGroup.position.set(
      pk * 0.13 + ((cx.handX + (-cx.handX - cx.handX) * du) + lo.dx + Math.sin(cx.t * 71) * 0.011 * cx.quizShake * (cx.calmFx ? 0.25 : 1)) * (1 - cn), // na cena: exatamente no centro da tela
      (cx.dieBaseY - pk * 0.17 - (cx.dieLow * dieGroup.scale.y) / 3 - faceFlash.sink() * 0.09 * dieGroup.scale.y + Math.sin(cx.t * 1.6) * 0.012 + (moving ? Math.sin(cx.bob + 1) * 0.012 : 0) + Math.sin(Math.PI * du) * 0.05 + lo.dy + Math.sin(cx.t * 93) * 0.008 * cx.quizShake * (cx.calmFx ? 0.25 : 1)) * (1 - cn) + (cx.cineHop * 0.11 - cx.cineDroop * 0.05) * cn,
      -1,
    );
    if (cx.mode === 'title' || cx.titleTr) titlePose(hdt, lo);
    updateRostos(hdt);
    publishDieScreen();
    dieCam.position.set(0, 0, 0);

    cx.soapKick = Math.max(0, cx.soapKick - dt * 3.5);
    const su = ease(cx.soapU);
    // (só em desenvolvimento: `__handDraw` faz a mão do giz riscar sem ninguém riscar; a vitrine da conversa com o eco, `?vitrine=ecoconversa`)
    const drawing = (brush.active && cx.tool === 'chalk' && !brush.erase) || (import.meta.env.DEV && cx.tool === 'chalk' && !!(globalThis as Record<string, unknown>).__handDraw);
    const erasing = brush.active && cx.tool === 'chalk' && brush.erase;
    const kk = Math.max(Math.sin(cx.soapKick * Math.PI), drawing ? 0.55 + 0.25 * Math.sin(cx.t * 17) : erasing ? 0.5 + 0.3 * Math.sin(cx.t * 22) : 0);
    soapGroup.scale.setScalar(cx.dieScaleBase * 1.18 * (1 - 0.34 * su));
    // x: de +handX (principal) para -handX (auxiliar); o golpe puxa um pouco pro centro
    const toCenter = -1 + 2 * su;
    soapGroup.position.set(
      cx.handX + (-cx.handX - cx.handX) * su + toCenter * kk * 0.15,
      soapBase.y - Math.max(cx.painel.kNow() * 0.3, cx.tool === 'chalk' ? cx.painel.maoK() * 0.45 : 0) + /* (cap. 7, s3: no painel de escrever, o giz sai de cima das covinhas) */ Math.sin(cx.t * 1.4 + 1.3) * 0.012 + kk * 0.07 + (moving ? Math.sin(cx.bob) * 0.012 : 0) + Math.sin(Math.PI * su) * 0.05,
      soapBase.z,
    );
    const sgn = 2 * su - 1; // espelha a inclinação conforme a mão
    {
      const arr = chalkDust.geometry.attributes.position.array as Float32Array;
      const active = drawing ? 1 : 0.25;
      for (let i = 0; i < dustN; i++) {
        const ph = (cx.t * (0.7 + active) + i * 0.1) % 1;
        arr[i * 3] = Math.sin(i * 12.9 + cx.t) * 0.12 * ph;
        arr[i * 3 + 1] = -ph * 0.55 * active;
        arr[i * 3 + 2] = 0.78 + Math.cos(i * 7.7) * 0.08;
      }
      chalkDust.geometry.attributes.position.needsUpdate = true;
      chalkDust.visible = drawing || su < 0.5;
    }
    soapHolder.rotation.set(
      SOAP_ROT.x + kk * 0.5,
      sgn * SOAP_ROT.y + Math.sin(cx.t * 0.9) * 0.05 + sgn * kk * 0.3,
      sgn * SOAP_ROT.z + Math.sin(cx.t * 1.1) * 0.03,
    );

    // ── o diário: sobe da bolsa, abre a capa e vira as páginas ──
    {
      dieGroup.visible = ((cx.hasDie && cx.dieState === 'hand' && cx.mode === 'play') || (cx.mode === 'title' && !cx.titleGone && !cx.booting) || cx.titleTr?.k === 'new') && !cx.devNoHud && !(import.meta.env.DEV && !!(globalThis as Record<string, unknown>).__noDieHand); // (só em desenvolvimento: `__noDieHand` tira o dado da mão e deixa o giz; a vitrine da conversa com o eco) // (na tela de carregamento o dado é o 2D, pintado no fundo) // sem dado/giz nas mãos até achá-los; arremessado ou posicionado, o dado NÃO fica na mão
      soapGroup.visible = cx.hasChalk && cx.mode === 'play' && !cx.devNoHud && !(import.meta.env.DEV && (globalThis as Record<string, unknown>).__semGiz); // (testes, capturas: `noHud` tira também o giz da mão)
      // (a cena da gema nunca pode prender o jogo: um erro nela a encerra com a gema guardada, e o caderno, se foi aberto por cima dela, fecha)
      try {
        if (gemFx.active() && ui.diaryOpen()) ui.setDiary(false);
        gemFx.update(dt > 0 ? wallDt : 0);
      } catch (e) {
        loopError(e, tx(T('cena da gema', 'gem scene', 'escena de la gema')));
        gemFx.abort();
      }
      const hide = book.update(dt > 0 ? wallDt : 0, cx.t);
      gizBaixo += ((cx.emprestimo || cx.rooms[cx.curRoom]?.gizFora?.() ? 1 : 0) - gizBaixo) * (1 - Math.exp(-dt * 5)); // (cap. 4: com o dado na mão do Escrivão, o giz desce e não cobre a cena)
      if (gizBaixo > 0.002) soapGroup.position.y -= gizBaixo * 0.95;
      if (hide > 0) {
        dieGroup.position.y -= hide * 0.95; // dado e giz saem da frente enquanto o livro está na mão
        soapGroup.position.y -= hide * 0.95;
      }
    }

    body.position.set(pos.x, cx.feetY, pos.z);
    cx.corpo.update(dt, { yaw: cx.yaw, pitch: cx.pitch, bob: cx.bob, amp: cx.bobAmp, dado: cx.hasDie && cx.dieState === 'hand' });
    // A SOMBRA DA LUZ PRINCIPAL DA SALA (a fresta, o furo do teto; DESIGN.md §106) era refeita TODO quadro: a sala inteira desenhada de
    // novo para o mapa, mesmo com tudo parado (e era aí, girando a câmera parado, que o quadro escapava). Agora: quando o jogador ou o dado
    // se mexem (a cada 2 quadros: a sombra dele acompanha a 30 por segundo), ao chegar na sala, e, de garantia, 10 vezes por segundo (o que se
    // mexe na sala: pilares que sobem, pesos que caem, portas)
    let roomShadow = false;
    const rsl = cx.shadowsOn ? rooms[cx.curRoom]?.shadowLight : undefined;
    if (rsl) {
      rsFrames++;
      const moved = rsPose !== cx.corpo.versao() || rsBody.distanceToSquared(body.position) > 0.0004 || rsDie.distanceToSquared(worldDie.position) > 0.0004;
      if (rsRoom !== cx.curRoom || rsl.shadow.needsUpdate || (moved && rsFrames >= 2) || rsFrames >= 6) {
        rsl.shadow.needsUpdate = true;
        roomShadow = true;
        rsRoom = cx.curRoom;
        rsFrames = 0;
        rsPose = cx.corpo.versao();
        rsBody.copy(body.position);
        rsDie.copy(worldDie.position);
      }
    }
    // (§231) num passo sem desenho, o pedido de refazer sombra fica guardado para o passo que desenha
    shadowOwed = shadowOwed || roomShadow || cx.shadowsDirty;
    renderer.shadowMap.needsUpdate = shadowOwed;
    if (draw) shadowOwed = false;
    if (PROBE) pf.rs = roomShadow ? 1 : 0;
    fxEye.copy(camera.position);
    updateHot(cx.t);
    updateGrade(dt);
    if (!draw) return; // (§231) um passo a mais de simulação: nada de desenho, de caderno nem de miniatura
    cullNeighbors();
    updateWorld();
    // (bug do Pedro, DESIGN.md §117: tela preta ao abrir o caderno no celular) com o caderno TODO aberto, cobrindo a tela, o mundo atrás só é
    // redesenhado a cada 4 quadros: o jogador está parado e o caderno tem o seu próprio contexto gráfico; os dois a toda velocidade esgotavam a
    // placa de vídeo do celular, e o navegador derrubava o contexto. (O canvas do jogo guarda o último quadro desenhado.)
    // (DESIGN.md §144) a cena da gema era a única exceção, e é nela que os dois contextos desenhavam a toda velocidade ao mesmo tempo: agora o
    // caderno aberto vale também para ela, e, enquanto a gema voa (o jogador parado, só o fogo da sala se mexe), no celular o mundo é
    // redesenhado em quadros alternados
    // (pedido do Pedro, §144) com o caderno TODO aberto o mundo NÃO é redesenhado: o canvas do jogo mostra o último quadro (só se a tela mudou
    // de tamanho, quando o canvas se apaga, ele desenha de novo)
    const bookCovers = (book.opened() >= 0.99 && cx.mode === 'play') || conto.tapado(); // (ou o filme do Contador, story/conto.ts)
    const worldEvery = gemFx.active() && COARSE ? 2 : 1;
    cx.bookSkip = worldEvery > 1 ? (cx.bookSkip + 1) % worldEvery : 0;
    const sizeNow = canvas.width * 65536 + canvas.height;
    if ((cx.bookSkip === 0 && !bookCovers) || sizeNow !== cx.drawnSize) {
    cx.drawnSize = sizeNow;
    renderer.info.reset();
    const pr = performance.now();
    if (PROBE) pf.logic = pr - p0;
    const progs0 = renderer.info.programs?.length ?? 0;
    const tex0 = renderer.info.memory.textures;
    const tapado = cx.tapado();
    if (!tapado) rooms[cx.curRoom]?.antesDoQuadro?.(renderer);
    const segura = !tapado && cx.segura();
    renderer.setRenderTarget(rt);
    renderer.setClearColor(cx.fogColor, 1);
    if (!segura) renderer.clear();
    if (segura) {
      // (§339) a última imagem do mundo continua no alvo; as sombras pedidas ficam para o primeiro desenho
      shadowOwed = true;
    } else if (tapado) {
      // (§317) atrás da tela de carregamento, com o mundo ainda a montar-se: o véu é preto e o mundo não se vê; pintar tudo a cada quadro só atrasava a montagem
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
    } else {
      cortePorta.antes(camera); // (da vizinha, só o que a porta deixa ver: engine/corteporta.ts)
      renderer.render(scene, camera);
      cortePorta.volta();
    }
    if (PROBE) {
      pf.render = performance.now() - pr;
      pf.newProgs = (renderer.info.programs?.length ?? 0) - progs0;
      pf.newTex = renderer.info.memory.textures - tex0;
    }
    // dado e giz do HUD: alvo à parte (fundo transparente), colados por cima no pós-processo
    renderer.setRenderTarget(rtHud);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(dieScene, cx.dieInWorld ? camera : dieCam);
    renderer.setRenderTarget(null);
    {
      const ty = Math.tan((camera.fov * Math.PI) / 360);
      postMat.uniforms.uTan.value.set(ty * camera.aspect, ty);
    }
    renderer.render(postScene, postCam);
    cx.drawn++;
    if (gemFx.active() || book.isOut()) cineStats.worldDraws++;
    }
    const bookOut = book.isOut() || gemFx.active();
    if (bookOut !== cx.bookShown) {
      cx.bookShown = bookOut;
      bookCanvas.style.display = bookOut ? 'block' : 'none';
    }
    {
      // (pedido do Pedro, §144) com o caderno na mão, o mundo atrás fica ESCURECIDO e um pouco borrado: quando o caderno termina de abrir, o
      // mundo para de ser desenhado e o que se vê atrás é o último quadro, parado (o filtro é da página, não custa nada à cena)
      const dim = book.isOut() && cx.mode === 'play';
      if (dim !== cx.worldDim) {
        cx.worldDim = dim;
        canvas.style.transition = 'filter 0.45s ease-out';
        canvas.style.filter = dim ? 'brightness(0.5) saturate(0.75) blur(1.5px)' : '';
      }
    }
    if (bookOut) {
      bookRenderer.render(bookScene, dieCam);
      cineStats.bookDraws++;
    }
    {
      const c = hudQuiet(); // (§152: a condição única do HUD quieto; a tela inicial e a de carregamento contam como cena: a mira só aparece com o jogo de fato começado)
      if (c !== cx.cineWas) {
        cx.cineWas = c;
        opts.onCine?.(c);
      }
      const sk = introSkippable() || passageSkippable() || roomSkippable();
      if (sk !== cx.skipWas) {
        cx.skipWas = sk;
        opts.onIntroSkip?.(sk, cx.passage || roomSkippable() ? 'passage' : 'intro');
      }
    }
    // a foto da miniatura espera o jogador parar (ou, no máximo, 30 s)
    if (cx.thumbPending && !cx.thumbWant && cx.mode === 'play') {
      const turning = Math.abs(cx.yaw - stillYaw) + Math.abs(cx.pitch - stillPitch) > 0.002;
      cx.stillT = moveVel.lengthSq() < 0.0025 && !turning && !cx.cineCam && !ui.diaryOpen() && !book.isOut() && !gemFx.active() ? cx.stillT + rdt : 0; // (nem no meio da cena da gema, §144)
      cx.thumbAge += rdt;
      if (cx.stillT >= 0.6 || cx.thumbAge > 30) {
        cx.thumbWant = true;
        cx.thumbPending = false;
      }
    }
    stillYaw = cx.yaw;
    stillPitch = cx.pitch;
    if (PLAYTEST && foto.tira) foto.tira(canvas); // (a foto do «Relatar um problema», logo depois de desenhar)
    if (cx.thumbWant) {
      const pt = performance.now();
      captureThumb(); // (logo depois de desenhar: a imagem ainda está no canvas)
      if (PROBE) pf.thumb = performance.now() - pt;
    }
    if (PROBE) {
      pf.total = performance.now() - p0;
      PROBE.push(pf);
      if (PROBE.length > 4000) PROBE.splice(0, 1000);
    }
    if (cx.snapWant) {
      // guarda a imagem (ou o preto) para a transição em pontilhado
      const u = postMat.uniforms.uDis.value;
      postMat.uniforms.uDis.value = -1;
      renderer.setRenderTarget(rtSnap);
      if (cx.snapWant === 'black') {
        renderer.setClearColor(0x0b0912, 1);
        renderer.clear();
      } else renderer.render(postScene, postCam);
      renderer.setRenderTarget(null);
      postMat.uniforms.uDis.value = u;
      cx.snapWant = null;
    }
  };
  return { cineStats, loop };
}
