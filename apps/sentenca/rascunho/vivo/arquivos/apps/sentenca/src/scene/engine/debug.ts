// Os ganchos de teste (window.__mdd): só em desenvolvimento, não vão para o build (o scene.ts só chama com import.meta.env.DEV).
// Usados pelos verificadores em tools/verify_*.mjs. Saiu do scene.ts (DESIGN.md §145); o estado do motor chega pelo contexto (cx).
import * as THREE from 'three';
import { conquistas } from '../../story/conquistas';
import { makePuffs } from '../puffs';
import { aimNoteStore, lookingStore, readingStore } from '../../story/reading';
import { FACES } from '../../faces';
import { dieSketchBlend, dieRostoCanvas, type Expr, type RostoLook } from '../dietex';
import { Chalk } from '../chalk';
import { getWorld } from '../../story/worldmap';
import { Sfx, type StepKind } from '../audio';
import { dbg, DOOR_PEEK } from '../kit';
import { Place } from '../place';
import { CHALK_SPOTS, type Connector } from '../connector';
import type { Opening } from '../kit';
import { createDiaryBook } from '../../book/book3d';
import { diary, diaryStore } from '../../story/diary';
import { dialogue } from '../../story/dialogue';
import { ui } from '../../story/ui';
import { progress, progressStore, type Flag } from '../../story/progress';
import { chatterStore } from '../../story/chatter';
import { QUIZ, quiz, type QuizDef } from '../../story/quiz';
import { saves } from '../../story/save';
import type { SketchKind } from '../sketch';
import { DieLife, type LifeTarget } from '../dielife';
import { layout as bookLayout, mapPreview } from '../../book/pages';
import { configStore } from '../../story/config';
import type { AltarPhase, Ctx, DieState, Rect, Room } from '../types';
import { mundo } from './constants';
import type { ScribePose } from '../scribe';
import { makeScribeRig } from '../scribeRig';
import { chaveCorredor } from '../pe';
import { makeGemScene } from '../gemscene';
import { loading } from '../../story/loading';
import type { PassPhase, Slot, TitleAct } from './kinds';
import type { SceneOptions, Tool } from './api';
import { ESTADO0, RECUSAS } from './roomctx';
import { trocaAoRecolher, trocaDebug, trocaToque } from './troca';
import { entaoDebug, entaoEmpurra } from './entao';
import { naoDebug } from './nao';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface installDebugHooksCtx {
  dieCineTarget: number;
  readonly action: () => void;
  readonly activeRooms: Set<number>;
  readonly ehFantasma: (r: Room | undefined) => boolean;
  readonly mapaCru: (tudo?: boolean) => unknown;
  readonly trocando: () => boolean;
  readonly memNaChegada: { geo: number; tex: number } | null;
  readonly viajarTeste: (para: number, sala?: string) => boolean;
  readonly viagemParte: (de: number, para: number) => boolean;
  readonly viagemEstado: () => unknown;
  readonly viagemCabine: (de: number) => boolean;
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
  autoWalk: null | { x: number; z: number; speed: number };
  readonly book: ReturnType<typeof createDiaryBook>;
  readonly bookCanvas: HTMLCanvasElement;
  readonly bookRenderer: THREE.WebGLRenderer;
  readonly bounds: THREE.Box3[];
  readonly burn: null | { t: number; dur: number };
  readonly busy: () => boolean;
  readonly hudQuiet: () => boolean;
  readonly ghost: THREE.Object3D;
  readonly camera: THREE.PerspectiveCamera;
  readonly ceilingDust: (ri: number) => void;
  readonly chalk: Chalk;
  chatCool: number;
  readonly chatFn: (key: string) => void;
  readonly cineCam: null | { pos: THREE.Vector3; look: THREE.Vector3 };
  readonly cineStats: { worstFrame: number; worstGap: number; slow: number; frames: number; worldDraws: number; bookDraws: number; aborted: string[]; };
  complete: boolean;
  readonly connectors: Connector[];
  readonly culledRooms: Set<number>;
  cullOn: boolean;
  curRoom: number;
  readonly darkK: number;
  darkQ: { secs: number; onDark?: () => void } | null;
  devNoHud: boolean;
  dieCssX: number;
  dieCssY: number;
  readonly dieGroup: THREE.Group<THREE.Object3DEventMap>;
  readonly dieHolder: THREE.Group<THREE.Object3DEventMap>;
  readonly dieP: THREE.Vector3;
  dieRoom: number;
  readonly dieShadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial, THREE.Object3DEventMap>;
  readonly dieShadowMat: THREE.MeshBasicMaterial;
  dieState: DieState;
  dieThrown: boolean;
  readonly dieV: THREE.Vector3;
  readonly dieW: THREE.Vector3;
  drawn: number;
  readonly dynEma: number;
  dynStep: number;
  readonly entryOf: (r: Room) => Opening;
  readonly exitOf: (r: Room) => Opening;
  readonly EYE: number;
  face: number;
  readonly FACE_N: THREE.Vector3[];
  feetY: number;
  readonly FRONT: THREE.Vector3;
  readonly gemFx: ReturnType<typeof makeGemScene>;
  gems: number;
  hasChalk: boolean;
  hasDie: boolean;
  holds: number;
  readonly interact: () => boolean;
  readonly painel: import('./painel').PainelApi;
  readonly aimPoint: () => { p: THREE.Vector3 } | null;
  readonly intro: null | { ph: number; t: number };
  readonly lcl: THREE.Vector3;
  readonly life: DieLife;
  lifeGlow: number;
  readonly lifeTarget: () => LifeTarget | null;
  readonly makeCtx: (idx: number) => Ctx;
  mode: 'title' | 'play' | 'load';
  readonly moveVel: THREE.Vector3;
  readonly nW: THREE.Vector3;
  readonly opts: SceneOptions;
  readonly paintAt: (ndc: THREE.Vector2, erase: boolean) => void;
  readonly passage: null | { t: number; fired: Set<string>; end: number; mode: 'fim' | 'desce'; ph: PassPhase; t0: number; room: number; i: number; iMeio: number };
  passRoll: number;
  pinned: boolean;
  pitch: number;
  readonly place: () => void;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  readonly postMat: THREE.ShaderMaterial;
  promptLabel: string | null;
  readonly puffs: ReturnType<typeof makePuffs>;
  quizBeat: boolean;
  readonly quizCalm: () => boolean;
  quizDef: QuizDef | null;
  quizPh: 'idle' | 'shake' | 'rise' | 'glyph' | 'say' | 'ask' | 'react';
  quizRoom: string;
  quizT: number;
  readonly quizWhere: () => { room: string; at: "after" | "arrive"; } | null;
  readySent: boolean;
  readonly renderer: THREE.WebGLRenderer;
  readonly reset: () => void;
  restTimer: number;
  readonly roomAt: (p: THREE.Vector3, feet?: number) => number;
  readonly rooms: Room[];
  readonly rostoP: number[];
  readonly rt: THREE.WebGLRenderTarget<THREE.Texture<unknown, THREE.TextureEventMap>>;
  readonly rtHud: THREE.WebGLRenderTarget<THREE.Texture<unknown, THREE.TextureEventMap>>;
  readonly saveGame: (then?: () => void, quiet?: boolean) => void;
  readonly finais: ReturnType<typeof import('./finais').createFinais>;
  readonly saySay: (glyphs: string[], o?: { pic?: string; delay?: number; joy?: boolean; }) => void;
  readonly scene: THREE.Scene<THREE.Object3DEventMap>;
  readonly scribeDrop: null | { ph: number; t: number; done: () => void; thrown: boolean; pose: ScribePose; yaw: number; arrived: boolean; leanT?: number };
  readonly scribeHand: THREE.Vector3;
  readonly selectFace: (n: number) => void;
  readonly faceFlash: { freeze: (t: number | null) => void };
  readonly setTool: (t: Tool) => void;
  readonly sfx: Sfx;
  readonly restoDoMundo: () => object;
  readonly showSketch: (word: string, force?: boolean) => void;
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
  readonly slots: Slot[];
  readonly solvedRang: Set<number>;
  readonly spawnIn: (i: number) => void;
  readonly sslots: (Slot & { fresh: boolean; lastBody: THREE.Vector3; lastDie: THREE.Vector3 })[];
  readonly startPassage: (mode?: "fim" | "desce", n?: number) => void;
  readonly stillT: number;
  readonly swapTool: () => void;
  tAct: TitleAct | null;
  tActIn: number;
  readonly talkingNow: () => boolean;
  readonly talkUntil: number;
  readonly TB: { blur: number; };
  readonly texQueue: THREE.Texture[];
  thrownFace: number;
  readonly thumbAge: number;
  thumbPending: boolean;
  readonly titleActTick: (dt: number) => void;
  readonly titleFocus: THREE.Vector3;
  titleIdle: number;
  readonly tmpV: THREE.Vector3;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  tool: Tool;
  readonly topScribe: ReturnType<typeof makeScribeRig> | null;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly TT: { cx: number; cy: number; cz: number; nx: number; nxNarrow: number; ny: number; far: number; turn: number; };
  readonly veil: number;
  readonly VRAM: { keep: number; drop: number; } | null;
  vramRoom: number;
  readonly vramStats: { dropped: number; kept: number; queued: number; };
  vy: number;
  stickX: number; // (trailer) o analógico, como o do celular
  stickY: number;
  warmState: 'no' | 'going' | 'done';
  readonly segura: () => boolean;
  readonly wellWorld: () => THREE.Vector3;
  readonly worldDie: THREE.Group<THREE.Object3DEventMap>;
  readonly worldModel: THREE.Group<THREE.Object3DEventMap>;
  yaw: number;
}

export function installDebugHooks(cx: installDebugHooksCtx) {
  // Só em desenvolvimento: gancho pra testes automatizados (não vai pro build).
  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__mdd = {
      yaw: () => cx.yaw,
      quiz: () => ({ ph: cx.quizPh, where: cx.quizWhere(), calm: cx.quizCalm(), why: { hasDie: cx.hasDie, caderno: progress.has('caderno'), dieState: cx.dieState, tool: cx.tool, busy: cx.busy(), pinned: cx.pinned, autoWalk: cx.autoWalk, sketchOn: !!cx.sketchOn, vy: cx.vy, chatter: chatterStore.get() !== null, talk: performance.now() > cx.talkUntil + 400 }, ...quiz.debug() }),
      dieShadow: () => ({ vis: cx.dieShadow.visible, p: cx.dieShadow.position.toArray().map((v) => +v.toFixed(2)), s: cx.dieShadow.scale.x, o: cx.dieShadowMat.opacity, die: cx.worldDie.position.toArray().map((v) => +v.toFixed(2)) }),
      pick: () => {
        const rc = new THREE.Raycaster();
        rc.setFromCamera(new THREE.Vector2(0, 0), cx.camera);
        return rc.intersectObjects(cx.rooms[cx.curRoom].group.children, true).slice(0, 4).map((h) => {
          const m = h.object as THREE.Mesh;
          const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshLambertMaterial;
          const lp = cx.toL(cx.curRoom, h.point.clone());
          const pa = m.geometry?.attributes.position as THREE.BufferAttribute | undefined;
          const tri = h.face && pa ? [h.face.a, h.face.b, h.face.c].map((k) => cx.toL(cx.curRoom, new THREE.Vector3().fromBufferAttribute(pa, k).applyMatrix4(m.matrixWorld)).toArray().map((v) => +v.toFixed(2))) : null;
          return { type: m.type, geo: m.geometry?.type, color: mat?.color?.getHexString?.(), op: mat?.opacity, tr: mat?.transparent, p: lp.toArray().map((v) => +v.toFixed(2)), d: +h.distance.toFixed(2), tri };
        });
      },
      quizAnswer: (i: number) => quiz.answer(i),
      quizRead: (w: string) => quiz.wordRead(w), // (testes) como se o jogador lesse uma inscrição nova com a palavra
      passage: (n = 1) => {
        // (testes) a passagem de fecho sem jogar o Tribunal (n = 2: o fecho do capítulo 2, na sala em que o jogador está; §191)
        if (!cx.complete) {
          cx.complete = true;
          cx.startPassage('fim', n);
        }
      },
      passageState: () => (cx.passage ? { t: cx.passage.t, end: cx.passage.end, roll: cx.passRoll, ph: cx.passage.ph, i: cx.passage.i } : null),
      // (testes) dispara a pergunta `id` agora, sem esperar o corredor nem a calma
      quizGo: (id: string) => {
        const d = QUIZ.find((q) => q.id === id);
        if (!d || cx.quizPh !== 'idle') return false;
        cx.quizDef = d;
        cx.quizRoom = cx.quizWhere()?.room ?? '';
        cx.quizPh = 'shake';
        cx.quizT = 0;
        cx.quizBeat = false;
        return true;
      },
      feet: () => +(cx.feetY - cx.places[cx.curRoom].pos.y).toFixed(2),
      surface: () => {
        const sr = cx.roomAt(cx.pos, cx.feetY);
        cx.toL(sr, cx.pos, cx.lcl);
        return cx.rooms[sr].surfaceAt?.(cx.lcl.x, cx.lcl.z) ?? 'stone';
      },
      sfx: (n: string, v = 1) => cx.sfx.play(n as never, v),
      say: (lines: Parameters<typeof dialogue.say>[0], block = true) => dialogue.say(lines, { block }),
      seen: (id: string) => diary.markSeen(id, cx.rooms[cx.curRoom]?.name),
      visit: (name: string) => diary.visitRoom(name),
      autosRead: (name: string) => diary.markAutos(name),
      bookClick: (id: string) => cx.book.click(id),
      // (§234, tools/verify_metades.mjs) as duas metades: qual está montada, quantas salas são de verdade, e a troca de teste
      metade: () => ({ metade: mundo.metade, montadas: cx.rooms.filter((r) => !cx.ehFantasma(r)).length, fantasmas: cx.rooms.filter((r) => cx.ehFantasma(r)).length, trocando: cx.trocando(), placa: cx.warmState, naChegada: cx.memNaChegada, geo: cx.renderer.info.memory.geometries, tex: cx.renderer.info.memory.textures }),
      viajar: (para: number, sala?: string) => cx.viajarTeste(para, sala),
      // (docs/cap4/puzzles.md §M.5) A TROCA: a marca, as trocas e o conteúdo de cada casa da sala do jogador; `trocaToque` = o toque numa casa da
      // sala do jogador, como se o dado da face 4 chegasse nela (a mesma regra, sem a física: os testes de solução)
      troca: () => trocaDebug(),
      trocaToque: (id: string) => trocaToque(cx.curRoom, id),
      trocaRecolher: () => trocaAoRecolher(),
      // (docs/REGRAS_FACES.md §3) O DESLIZAR: os rastros, os pulsos e as paradas da sala; `entaoEmpurra(id)` = o empurrão para a parada, sem a mira
      entao: () => entaoDebug(),
      entaoEmpurra: (id: string) => entaoEmpurra(id),
      nao: () => naoDebug(), // (docs/REGRAS_FACES.md §4) O ATRAVESSAR: o que o dado e o eco riscam, e o que não é agora
      // (§239) a VIAGEM de verdade, da sala de agora (a cabine, a descida, a troca, a chegada) e o estado dela
      viagem: (para = 1) => cx.viagemParte(cx.curRoom, para),
      viagemEstado: () => cx.viagemEstado(),
      // (testes) o meio da cabine de uma sala, no mundo, e a direção da porta
      cabine: (i = cx.curRoom) => {
        const c = cx.rooms[i]?.cabines?.[0];
        if (!c) return null;
        const m = cx.places[i].toWorld(new THREE.Vector3(c.x, c.y, c.z));
        const d = cx.places[i].dirToWorld(new THREE.Vector3(c.dx, 0, c.dz));
        return { x: m.x, y: m.y, z: m.z, dx: d.x, dz: d.z };
      },
      partida: () => cx.viagemCabine(cx.curRoom),
      // (testes) o tutorial do caderno: abre como na 1ª vez; o estado dele; um risco no mapa
      bookTutorial: () => {
        progress.set('caderno');
        ui.setBookCall(false);
        ui.setGuided(true);
        ui.setDiary(true);
      },
      bookTut: () => cx.book.tut(),
      bookInk: () => cx.book.ink(), // (testes) a face nova entrando a tinta no caderno (§149): o instante, ou null
      bookStroke: () => diary.addStroke({ f: 0, c: 0, p: [80, 120, 110, 140, 140, 120] }),
      bookLayout: () => bookLayout(diaryStore.get()),
      strokes: () => diaryStore.get().strokes.length,
      stamps: () => diaryStore.get().stamps.length,
      inv: () => ({ die: cx.hasDie, chalk: cx.hasChalk, prompt: cx.promptLabel }),
      interact: () => cx.interact(),
      painel: () => cx.painel.debug(), // (§184, ?painel=1) a lousa-painel e a auto-mira
      localToWorld: (i: number, x: number, y: number, z: number) => cx.toW(i, new THREE.Vector3(x, y, z)).toArray(), // (verify_automira)
      worldToLocal: (i: number, x: number, y: number, z: number) => cx.toL(i, new THREE.Vector3(x, y, z)).toArray(),
      aimProbe: () => cx.aimPoint()?.p.toArray().map((v) => +v.toFixed(3)) ?? null, // (verify_automira) o ponto do posicionar agora
      interactables: () => cx.rooms[cx.curRoom].interactables?.map((it) => ({ l: it.label, on: it.enabled(), p: it.pos.toArray().map((v) => +v.toFixed(2)), cam: (cx.toL(cx.curRoom, cx.camera.position, cx.lcl), [+cx.lcl.x.toFixed(2), +cx.lcl.z.toFixed(2)]) })),
      chat: (k: string) => { cx.chatCool = 0; cx.chatFn(k); },
      // (para o desenho do mapa, DESIGN.md §73: a planta de cada sala no chão, em coordenadas da sala, sem o corredor da porta e sem o que fica lá fora)
      // (testes) o que de uma sala entra na planta de OUTRA (um nicho cavado na parede que fura a sala vizinha deixa ver o segredo pelo outro lado)
      intrusions: (pad = 0.2) => {
        const out: { i: number; j: number; type: string; min: number[]; max: number[] }[] = [];
        const bb = new THREE.Box3();
        cx.rooms.forEach((r, i) => {
          r.group.updateMatrixWorld(true);
          r.group.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh || m.userData.noPlan) return;
            bb.setFromObject(m);
            if (bb.isEmpty() || bb.getSize(new THREE.Vector3()).length() > 30) return;
            cx.bounds.forEach((B, j) => {
              if (j === i) return;
              // (a planta de cada sala é local a ela: os cantos da caixa do objeto, levados para o chão da sala j)
              const lb = new THREE.Box3();
              for (let c = 0; c < 8; c++) lb.expandByPoint(cx.toL(j, new THREE.Vector3(c & 1 ? bb.max.x : bb.min.x, c & 2 ? bb.max.y : bb.min.y, c & 4 ? bb.max.z : bb.min.z)));
              if (!B.clone().expandByScalar(-pad).intersectsBox(lb)) return;
              out.push({ i, j, type: m.geometry.type, min: lb.min.toArray().map((v) => +v.toFixed(2)), max: lb.max.toArray().map((v) => +v.toFixed(2)) });
            });
          });
        });
        return out;
      },
      footprints: () =>
        cx.rooms.map((r, i) => {
          const box = cx.bounds[i]; // (a mesma planta que o motor usa: sem o pátio de fora, os céus e os corredores das portas)
          const ex = cx.exitOf(r);
          const en = cx.entryOf(r);
          return { i, n: r.name, x0: +box.min.x.toFixed(1), x1: +box.max.x.toFixed(1), z0: +box.min.z.toFixed(1), z1: +box.max.z.toFixed(1), y0: +box.min.y.toFixed(1), y1: +box.max.y.toFixed(1), door: r.doorZ, ent: r.entranceZ, entY: r.entranceY ?? 0, exitDy: r.exitDy ?? 0, offY: +cx.places[i].pos.y.toFixed(1), q: cx.places[i].q, exit: [ex.x, ex.z, ex.dx, ex.dz].map((v) => +v.toFixed(3)), entry: [en.x, en.z, en.dx, en.dz].map((v) => +v.toFixed(3)) };
        }),
      rooms: () => cx.rooms.map((r, i) => ({ n: r.name, z: +cx.places[i].pos.z.toFixed(1), x: +cx.places[i].pos.x.toFixed(2), y: +cx.places[i].pos.y.toFixed(2), q: cx.places[i].q, door: r.doorZ, dy: r.exitDy ?? 0, sx: r.start.x, sz: r.start.z, sy: r.startYaw, ent: r.entranceZ })),
      // (testes) os furos de luz de cada sala, no mundo (DESIGN.md §73, passo 4)
      skyHoles: () => cx.rooms.flatMap((r, i) => (r.skyHoles ?? []).map(([hx, hz]) => { const [x, z] = cx.places[i].xz(hx, hz); return { n: r.name, x: +x.toFixed(2), z: +z.toFixed(2) }; })),
      flags: () => ({ ...progressStore.get().flags, stage: progress.stage() }),
      cine: () => ({ intro: cx.intro ? cx.intro.ph : null, burn: cx.burn ? +cx.burn.t.toFixed(2) : null, holds: cx.holds }),
      // (testes, §152) o HUD quieto: a condição única, o fantasma do dado e o aviso de ação
      hud: () => ({ quiet: cx.hudQuiet(), ghost: cx.ghost.visible, prompt: cx.promptLabel }),
      // (testes) a cena da gema: uma gema `id` 1,2 m à frente dos olhos; `first` = a cena inteira
      gem: (id: string, first = true) => {
        if (first) progressStore.set((st) => ({ ...st, flags: { ...st.flags, gema: undefined } }));
        progress.set('caderno');
        const at = cx.toL(cx.curRoom, new THREE.Vector3(-Math.sin(cx.yaw) * 1.2, -0.25, -Math.cos(cx.yaw) * 1.2).add(cx.pos));
        cx.makeCtx(cx.curRoom).gem(id, at);
      },
      gemState: () => ({ active: cx.gemFx.active(), gems: [...(diaryStore.get().gems ?? [])], book: cx.book.opened() }),
      // (testes, §144) o pior quadro e o pior intervalo nas cenas desde a última leitura, e quantas vezes cada contexto desenhou
      cineStats: (reset = false) => {
        const r = { ...cx.cineStats, worstFrame: Math.round(cx.cineStats.worstFrame), worstGap: Math.round(cx.cineStats.worstGap), aborted: [...cx.cineStats.aborted] };
        if (reset) Object.assign(cx.cineStats, { worstFrame: 0, worstGap: 0, slow: 0, frames: 0, worldDraws: 0, bookDraws: 0, aborted: [] });
        return r;
      },
      // (testes, DESIGN.md §144) abrir/guardar o caderno como a tecla J, e a memória dos DOIS contextos gráficos (o do jogo e o do caderno)
      diary: (on: boolean) => ui.setDiary(on),
      gfx: () => {
        const one = (r: THREE.WebGLRenderer) => ({ geo: r.info.memory.geometries, tex: r.info.memory.textures, progs: r.info.programs?.length ?? 0, w: r.domElement.width, h: r.domElement.height });
        return { game: one(cx.renderer), book: one(cx.bookRenderer), bookCanvas: cx.bookCanvas.style.display, texQueue: cx.texQueue.length, vram: cx.VRAM ? { ...cx.vramStats, room: cx.vramRoom } : null, dyn: { step: cx.dynStep, ema: Math.round(cx.dynEma), lines: cx.renderer.domElement.height } };
      },
      altarState: () => (cx.altar ? { t: +cx.altar.t.toFixed(2), die: cx.dieState, holds: cx.holds } : null), // (testes) a cena do altar (DESIGN.md §77)
      // (testes) uma folha dela achada agora (o aviso: pensamento, botão pulsando, o caderno abre nela; §78), um marco, e "já sabe que é dela"
      addPage: (id: string) => diary.addPage(id),
      setFlag: (f: Flag) => progress.set(f),
      knowHer: () => diary.knowHer(),
      newPage: () => diaryStore.get().newPage ?? null,
      newFace: () => diaryStore.get().newFace ?? null, // (testes) a face nova que faz o caderno pulsar (§149)
      setNewFace: (n: number) => diary.setNewFace(n), // (testes) o que o altar faz quando o balão do dado some (§149): o caderno pulsa e abre nas faces
      inscriptions: () => cx.rooms.map((r) => (r.inscriptions ?? []).map((i) => ({ w: i.words.join('+'), read: i.read, autos: !!(i as { autos?: boolean }).autos, h: i.hidden, c: i.center.toArray().map((v) => +v.toFixed(2)), n: i.normal.toArray().map((v) => +v.toFixed(2)) }))), // (c, n: o centro e a normal, locais da sala; autos: o título dos autos)
      progressReset: () => progress.reset(),
      sketch: (w = 'brasa') => cx.showSketch(w, true),
      dieSay: (g: string[], pic?: string) => cx.saySay(g, { pic }),
      opening: () => ({ ph: cx.scribeDrop ? cx.scribeDrop.ph : null, cine: !!cx.cineCam, headW: cx.topScribe && cx.rooms[0].wellTop ? (cx.topScribe.head.getWorldPosition(cx.tmpV), [+(cx.tmpV.x - cx.wellWorld().x).toFixed(2), +(cx.tmpV.y - cx.wellWorld().y).toFixed(2), +(cx.tmpV.z - cx.wellWorld().z).toFixed(2)]) : null, hand: cx.topScribe && cx.rooms[0].wellTop ? (cx.topScribe.hand.getWorldPosition(cx.scribeHand), [+(cx.scribeHand.x - cx.wellWorld().x).toFixed(2), +(cx.scribeHand.y - cx.wellWorld().y).toFixed(2), +(cx.scribeHand.z - cx.wellWorld().z).toFixed(2)]) : null, pinned: cx.pinned, walk: !!cx.autoWalk, fov: +cx.camera.fov.toFixed(1), pos: [+cx.pos.x.toFixed(2), +cx.pos.z.toFixed(2)], pitch: +cx.pitch.toFixed(2), die: cx.dieState, dieY: +cx.dieP.y.toFixed(2), dieXZ: [+cx.dieP.x.toFixed(2), +cx.dieP.z.toFixed(2)], sh: cx.rooms[0].shaft ? [cx.rooms[0].shaft.x, cx.rooms[0].shaft.z] : null, off0: [cx.places[0].pos.x, cx.places[0].pos.z] }),
      lifeDbg: () => ({ talking: cx.talkingNow(), look: { ...cx.life.out.look }, rostoP: cx.rostoP.map((v) => +v.toFixed(2)), dots: cx.FACE_N.map((n) => +cx.nW.copy(n).applyQuaternion(cx.dieHolder.quaternion).dot(cx.FRONT).toFixed(2)), out: [cx.life.out.dx, cx.life.out.dy, cx.life.out.scale, cx.life.out.glow, cx.life.out.quat.toArray()], tgt: cx.lifeTarget(), glow: cx.lifeGlow, pos: cx.dieGroup.position.toArray(), scale: cx.dieGroup.scale.x, q: cx.dieHolder.quaternion.toArray(), vis: cx.dieGroup.visible, css: [cx.dieCssX, cx.dieCssY] }),
      rostoSheet: () => {
        // prévia dos 6 rostos (face e brilho) em grande, só para avaliar o desenho
        const S = 6;
        const cv = document.createElement('canvas');
        cv.width = 64 * S * 6;
        cv.height = 64 * S * 2;
        const g = cv.getContext('2d')!;
        g.imageSmoothingEnabled = false;
        for (let n = 1; n <= 6; n++) {
          const r = dieRostoCanvas(n, FACES[n - 1].color, false, 0);
          g.drawImage(r.face, (n - 1) * 64 * S, 0, 64 * S, 64 * S);
          g.drawImage(r.glow, (n - 1) * 64 * S, 64 * S, 64 * S, 64 * S);
        }
        return cv.toDataURL('image/png');
      },
      // (testes, §190) as caras do dado: `expr('alegria', 5, 1)` põe uma cara agora (grau 1 leve, 2 forte; `brusco` = o susto, num piscar);
      // `exprSheet()` devolve a folha com todas lado a lado, nos dois graus (PNG); `exprFrames(...)` a mesma coisa para uma lista de rostos
      expr: (e: Expr, secs = 6, grau: 1 | 2 = 2, brusco = false) => cx.life.expr(e, secs, grau, brusco),
      exprNow: () => cx.life.exprNow,
      glance: (x: number, y: number, secs = 0.6) => cx.life.glance(x, y, secs),
      // (trailer) o dado da mão no meio da tela, de frente (a cena do dado que explica), sem as faixas
      dieCenter: (on: boolean) => (cx.dieCineTarget = on ? 1 : 0),
      // (trailer, tools/trailer/v5) o analógico do celular (x para a direita, y para trás: -1 = em frente), para andar devagar como gente; e o
      // Escrivão da abertura escondido (o corpo some; o dado na mão dele fica, para a queda começar com ele lá em cima)
      stick: (x: number, y: number) => {
        cx.stickX = x;
        cx.stickY = y;
      },
      semEscrivao: (on: boolean) => {
        const s = cx.topScribe;
        if (!s) return false;
        const keep = new Set<THREE.Object3D>();
        s.hand.children.forEach((c) => c.traverse((o) => keep.add(o)));
        s.group.traverse((o) => {
          const d = o as THREE.Mesh & { isSprite?: boolean; isPoints?: boolean; isLine?: boolean };
          if ((d.isMesh || d.isSprite || d.isPoints || d.isLine) && !keep.has(o)) o.visible = !on;
        });
        return true;
      },
      // (trailer) onde estão, no mundo, a mão dele (com o dado), a boca do poço e o furo do teto do Poço (a câmera da queda é feita com eles)
      pocoMundo: () => {
        const sl = cx.rooms[0].shaft;
        const sh = sl ? cx.toW(0, new THREE.Vector3(sl.x, 0, sl.z)) : null;
        const hand = cx.topScribe ? cx.topScribe.hand.getWorldPosition(new THREE.Vector3()) : null;
        return { well: cx.wellWorld().toArray(), shaft: sh && sl ? [sh.x, cx.places[0].pos.y + sl.y, sh.z] : null, hand: hand ? hand.toArray() : null, die: cx.worldDie.position.toArray(), dieVis: cx.worldDie.visible, floor: cx.places[0].pos.y };
      },
      exprSheet: (o: { S?: number; n?: number; look?: Partial<RostoLook> } = {}) => {
        const S = o.S ?? 4;
        const EX: Expr[] = ['neutro', 'alegria', 'medo', 'curioso', 'triste', 'desconfia', 'sono'];
        const n = o.n ?? 3;
        const pad = 12;
        const cw = 64 * S + pad;
        const rowH = 64 * S + 26;
        const cv = document.createElement('canvas');
        cv.width = EX.length * cw + pad + 90;
        cv.height = pad + 2 * rowH + 64 + pad * 2;
        const g = cv.getContext('2d')!;
        g.fillStyle = '#141018';
        g.fillRect(0, 0, cv.width, cv.height);
        g.imageSmoothingEnabled = false;
        const faceOf = (lk: RostoLook) => {
          const r = dieRostoCanvas(n, FACES[n - 1].color, false, 0, lk);
          const c = document.createElement('canvas');
          c.width = c.height = 64;
          const cg = c.getContext('2d')!;
          cg.drawImage(r.face, 0, 0);
          cg.globalCompositeOperation = 'lighter';
          cg.globalAlpha = 0.35;
          cg.drawImage(r.glow, 0, 0);
          return c;
        };
        g.font = '18px monospace';
        g.fillStyle = '#e8d8b0';
        g.fillText('forte', 6, pad + 30); // i18n-ok (folha de teste)
        g.fillText('leve', 6, pad + rowH + 30); // i18n-ok (folha de teste)
        EX.forEach((e, k) => {
          const x = 90 + pad + k * cw;
          [2, 1].forEach((gr, row) => {
            if (e === 'neutro' && row === 1) return;
            const p = `${e}:${gr}`;
            const c = faceOf({ ex: 0, ey: 0, by: 0, closed: false, ...o.look, pb: p, pe: p, pm: p });
            const y = pad + row * rowH;
            g.drawImage(c, x, y, 64 * S, 64 * S);
            g.fillStyle = '#e8d8b0';
            g.fillText(e, x + 4, y + 64 * S + 19); // i18n-ok (folha de teste)
            // embaixo, o tamanho do jogo (64 px)
            g.drawImage(c, x + row * 72, pad + 2 * rowH + 8, 64, 64);
          });
        });
        return cv.toDataURL('image/png');
      },
      freezeSpin: (v: number | null) => { (globalThis as Record<string, unknown>).__spinFreeze = v === null ? undefined : v; },
      life: (k: string) => { if (k === 'sleep') cx.life.sleepNow(); else if (k === 'sigh') cx.life.sighNow(); else cx.life.react(k as never); },
      // (testes) a tela inicial: dispara uma ação do dado ('rock', 'turn', 'up', 'hop') e lê o estado da abertura
      titleAct: (k: 'rock' | 'turn' | 'up' | 'hop') => {
        cx.titleIdle = 2;
        cx.tAct = null;
        cx.tActIn = 0;
        const r0 = Math.random;
        const pickR = { rock: 0.1, turn: 0.5, up: 0.7, hop: 0.95 }[k];
        let first = true;
        Math.random = () => (first ? ((first = false), pickR) : r0());
        cx.titleActTick(0.001);
        Math.random = r0;
      },
      // (testes) o rosto desenhado com um olhar qualquer (folha de expressões)
      rosto: (look: Record<string, number | boolean>) => dieRostoCanvas(3, FACES[2].color, false, 0, { ex: 0, ey: 0, by: 0, closed: false, ...look }).face.toDataURL(),
      lifeLook: () => ({ ...cx.life.out.look }),
      remonta: () => cx.segura(), // (testes, §339) os materiais à vista se montando
      boot: () => ({ mode: cx.mode, veil: +cx.veil.toFixed(2), drawn: cx.drawn, ready: cx.readySent, models: loading.models(), audio: +cx.sfx.progress.toFixed(2), live: cx.sfx.unlocked, resto: cx.restoDoMundo(), room: cx.curRoom }),
      glyphFire: (ri: number) => (cx.rooms[ri]?.inscriptions ?? []).map((ins) => ins.panels.filter((p) => p.id).map((p) => `${p.id}:${(p.fire ?? 0).toFixed(2)}`).join(' ')),
      sketchAge: (v: number | null) => { (globalThis as Record<string, unknown>).__skAge = v === null ? undefined : v; },
      sfxStep: (s: StepKind) => cx.sfx.step(s),
      sfxPlay: (n: Parameters<Sfx['play']>[0], v = 1, key?: string) => cx.sfx.play(n, v, key), // (testes)
      sfxBounce: (i: number) => cx.sfx.bounce(i),
      sfxMode: (m: 0 | 1 | 2) => cx.sfx.setMode(m),
      audio: () => ({ state: cx.sfx.state, played: cx.sfx.played, steps: cx.sfx.steps, loaded: cx.sfx.ready, log: cx.sfx.log.slice(-60), logN: cx.sfx.logN, amb: cx.sfx.debug(), music: cx.sfx.music() }),
      // (testes) a música: o estado (cena, fase, quanto falta) e encurtar frases/silêncios (`{ chords, rest, end, restNow }`)
      music: () => cx.sfx.music(),
      musicTest: (o: Parameters<Sfx['musicTest']>[0]) => cx.sfx.musicTest(o),
      // (testes) quais salas já tocaram o resolvido
      solvedRang: () => [...cx.solvedRang],
      // (testes) grava uma faixa de demonstração com o motor de som num OfflineAudioContext (devolve um WAV em base64; ver audioRender.ts)
      renderAudio: (secs: number, ops: unknown[], dry = false) => import('../audioRender').then((m) => m.renderAudio(secs, ops as never, 48000, dry)),
      state: () => ({
        room: cx.curRoom,
        dieState: cx.dieState,
        face: cx.face,
        tool: cx.tool,
        complete: cx.complete,
        x: cx.pos.x,
        y: cx.feetY,
        z: cx.pos.z,
        die: [cx.dieP.x, cx.dieP.y, cx.dieP.z].map((v) => +v.toFixed(2)),
        marks: cx.chalk.count,
        vx: cx.moveVel.x,
        vz: cx.moveVel.z,
        gems: cx.gems,
      }),
      // (testes) vira o olhar (yaw, pitch do mundo) sem mexer na posição
      look: (y: number, p: number) => {
        cx.yaw = y;
        cx.pitch = p;
      },
      place: (x: number, z: number, y: number, p: number, feet?: number) => {
        if (feet !== undefined) cx.feetY = feet; // (testes, capturas: os pés numa altura do mundo, num andar de cima)
        cx.pos.set(x, cx.feetY + cx.EYE, z);
        cx.yaw = y;
        cx.pitch = p;
      },
      face: (n: number) => cx.selectFace(n),
      faceFx: (t: number | null) => cx.faceFlash.freeze(t), // (testes, gravações) congela o efeito da troca de face no instante t (s)
      act: () => cx.action(),
      put: () => cx.place(),
      reset: () => cx.reset(),
      // (L3, DESIGN.md §159) a recusa da Casa: pedir uma na sala i (como se o julgamento tivesse falhado), o estado do puzzle agora e o do
      // começo, e a conta das recusas (com `difere` = a última não voltou ao começo)
      recusa: (i: number, o?: { entrada?: boolean }) => cx.rooms[i] && cx.makeCtx(i).recusa(o),
      estado: (i: number) => cx.rooms[i]?.estado?.() ?? null,
      estado0: (i: number) => (ESTADO0[i] ? JSON.parse(ESTADO0[i]!) : null),
      recusas: () => ({ ...RECUSAS }),
      conquistas: () => conquistas.estado(),
      goto: (i: number) => cx.spawnIn(i),
      // (testes) põe o jogador num ponto LOCAL da sala i (x, z da sala; o ângulo também é o da sala)
      // (testes, gravações) vira o olhar sem mexer o corpo (ângulos da sala), e a posição do jogador na sala
      lookIn: (i: number, y: number, p: number) => {
        cx.yaw = y + cx.places[i].yaw;
        cx.pitch = p;
      },
      // (testes) os finais: começar um, ver onde está, saltar para um plano
      fimPasso: (dt: number, t: number) => (cx.finais.passo(dt, t), cx.finais.estado()), // (tools: filmar um final quadro a quadro)
      fim: (id?: import('../../story/c7textos').FimId, plano?: number, ate?: number, para?: boolean) => (id && (cx.finais.larga(), cx.finais.comeca(id)), plano !== undefined && cx.finais.vai(plano, ate, para), cx.finais.estado()),
      fimVem: (id: import('../../story/c7textos').FimId) => cx.finais.prepara(id),
      fimPreparo: () => cx.finais.preparo(),
      fimJa: (id: import('../../story/c7textos').FimId) => cx.finais.comeca(id), // (como a parede o pede: com o que já está preparado)
      where: (i: number) => {
        const l = cx.toL(i, cx.pos.clone());
        return { x: +l.x.toFixed(2), z: +l.z.toFixed(2), yaw: +(cx.yaw - cx.places[i].yaw).toFixed(3), pitch: +cx.pitch.toFixed(3), pes: +(cx.feetY - cx.places[i].pos.y).toFixed(3) };
      },
      placeIn: (i: number, x: number, z: number, y: number, p: number, feet?: number) => {
        cx.toW(i, cx.pos.set(x, 0, z));
        cx.feetY = cx.places[i].pos.y + (feet ?? cx.rooms[i].groundY(x, z, cx.feetY - cx.places[i].pos.y));
        cx.vy = 0;
        cx.pos.y = cx.feetY + cx.EYE;
        cx.yaw = y + cx.places[i].yaw;
        cx.pitch = p;
      },
      // (testes) o mapa do caderno com todas as salas visitadas, como imagem (data URL)
      mapImage: (floor = 0, scale = 4) => {
        const d = { ...diaryStore.get(), rooms: getWorld().rooms.map((r) => r.key), here: cx.rooms[cx.curRoom].name };
        const src = mapPreview(d, floor);
        const cv = document.createElement('canvas');
        cv.width = src.width * scale;
        cv.height = src.height * scale;
        const g = cv.getContext('2d')!;
        g.imageSmoothingEnabled = false;
        g.drawImage(src, 0, 0, cv.width, cv.height);
        return cv.toDataURL('image/png');
      },
      // (testes) os obstáculos (mundo) perto de um ponto, para achar quem barra o jogador
      rectsNear: (x: number, z: number, r = 0.6) => {
        const out: unknown[] = [];
        const near = (q: Rect) => x > q[0] - r && x < q[2] + r && z > q[1] - r && z < q[3] + r;
        const fmt = (q: Rect) => q.map((v) => (v === undefined ? null : +(+v).toFixed(2)));
        for (let i = Math.max(0, cx.curRoom - 1); i <= Math.min(cx.rooms.length - 1, cx.curRoom + 1); i++) {
          const pl = cx.places[i];
          cx.rooms[i].rects(cx.feetY - pl.pos.y).forEach((q, k) => {
            const w = pl.rectToWorld(q);
            if (near(w)) out.push({ sala: i, k, local: fmt(q), mundo: fmt(w) });
          });
        }
        for (const c of cx.connectors) if (c.from === cx.curRoom || c.from === cx.curRoom - 1) c.rects.forEach((q, k) => near(q) && out.push({ corredor: c.from, k, mundo: fmt(q) }));
        return out;
      },
      // (testes) DE ONDE SE CAI: anda pela sala i com as regras do movimento (o raio do jogador, os retângulos e o `groundY` pelos pés) e devolve cada
      // beirada em que um passo dá numa queda maior que `alt`, juntas por trecho: [x, z, dos pés, para o chão]
      quedas: (i: number, alt = 0.7, G = 0.1) => {
        const r = cx.rooms[i];
        const y0 = r.entranceY ?? 0;
        const s0 = r.start;
        const PR = 0.3;
        const cache = new Map<number, Rect[]>();
        const livre = (x: number, z: number, y: number) => {
          const k = Math.round(y * 4);
          let rs = cache.get(k);
          if (!rs) cache.set(k, (rs = r.rects(y)));
          for (const q of rs) {
            if (q[4] !== undefined && y >= q[4] - 0.3) continue;
            if (q[5] !== undefined && y < q[5] - 0.5) continue;
            if (Math.hypot(x - Math.max(q[0], Math.min(q[2], x)), z - Math.max(q[1], Math.min(q[3], z))) < PR - 1e-6) return false;
          }
          return true;
        };
        const visto = new Set<string>();
        const fila: [number, number, number][] = [[Math.round(s0.x / G), Math.round(s0.z / G), y0]];
        const fora: number[][] = [];
        while (fila.length && visto.size < 400000) {
          const [a, b, y] = fila.pop()!;
          for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const na = a + da;
            const nb = b + db;
            if (!livre(na * G, nb * G, y)) continue;
            const g = r.groundY(na * G, nb * G, y);
            if (y - g > alt) fora.push([+(na * G).toFixed(1), +(nb * G).toFixed(1), +y.toFixed(1), +g.toFixed(1)]);
            const ch = `${na},${nb},${Math.round(g * 4)}`;
            if (visto.has(ch)) continue;
            visto.add(ch);
            fila.push([na, nb, g]);
          }
        }
        return { casas: visto.size, quedas: fora };
      },
      // (testes) cada ligação em coordenadas do MUNDO: a porta (e para onde ela sai), o caminho do corredor de ligação e a entrada da próxima
      paths: () =>
        cx.rooms.slice(0, -1).map((r, i) => {
          const ex = cx.exitOf(r);
          const en = cx.entryOf(cx.rooms[i + 1]);
          const dw = cx.toW(i, new THREE.Vector3(ex.x, r.exitDy ?? 0, ex.z));
          const dd = cx.places[i].dirToWorld(new THREE.Vector3(ex.dx, 0, ex.dz));
          const ew = cx.toW(i + 1, new THREE.Vector3(en.x, cx.rooms[i + 1].entranceY ?? 0, en.z));
          const ed = cx.places[i + 1].dirToWorld(new THREE.Vector3(en.dx, 0, en.dz));
          const c = cx.connectors.find((q) => q.from === i);
          const r2 = (v: number) => +v.toFixed(2);
          return { i, door: [r2(dw.x), r2(dw.y), r2(dw.z)], out: [Math.round(dd.x), Math.round(dd.z)], pts: c ? c.pts.map(([x, z]) => [r2(x), r2(z)]) : [], ent: [r2(ew.x), r2(ew.y), r2(ew.z)], in: [Math.round(ed.x), Math.round(ed.z)], local: [ex.x, ex.z, ex.dx, ex.dz, r.exitDy ?? 0] };
        }),
      connectors: () => cx.connectors.map((c) => ({ from: c.from, to: c.to, y: c.y, pts: c.pts.map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]) })),
      skipRoom: (i: number) => cx.rooms[i].skip?.(),
      // (testes) as caixas do dado da sala i perto de um ponto (local)
      boxesNear: (i: number, x: number, y: number, z: number, r = 0.5) =>
        cx.rooms[i].boxes.filter((b) => x > b.min.x - r && x < b.max.x + r && y > b.min.y - r && y < b.max.y + r && z > b.min.z - r && z < b.max.z + r).map((b) => [...b.min.toArray(), ...b.max.toArray()].map((v) => +v.toFixed(2))),
      // (tools/bake_pe.mjs) onde a terra do pé das paredes pode ficar (§267): cada sala montada e cada corredor
      assaPe: async (i: number) => (cx.rooms[i]?.group ? (await import('../pebake')).assaPe(cx.rooms[i].group) : []),
      assaPeCorredor: async (k: number) => (await import('../pebake')).assaPe(cx.connectors[k].group),
      mapaCru: () => cx.mapaCru(true), // (tools/bake_mapa.mjs: a metade montada, para o mapa do caderno)
      mapa: () => getWorld(),
      chavesPe: () => ({ salas: cx.rooms.map((r) => (r?.name ?? '').replace(/^Sala \d+ · /, '')), corredores: cx.connectors.map((c) => chaveCorredor(c.pts, c.y)) }),
      // (testes) a conferência de colisão da sala i (DESIGN.md §124, src/scene/colcheck.ts; tools/verify_colisao.mjs roda em todas)
      colisao: async (i: number, o?: { G?: number; trace?: [number, number] }) => {
        // (as paredes dos corredores de ligação desta sala, na coordenada dela: o jogador não sai pela passagem)
        const pl = cx.places[i];
        const extra: Rect[] = [];
        for (const c of cx.connectors)
          if (c.from === i || c.from === i - 1)
            for (const r of c.rects) {
              const a = pl.toLocal(new THREE.Vector3(r[0], 0, r[1]));
              const b = pl.toLocal(new THREE.Vector3(r[2], 0, r[3]));
              extra.push([Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), r[4] === undefined ? undefined : r[4] - pl.pos.y, r[5] === undefined ? undefined : r[5] - pl.pos.y]);
            }
        const { collisionCheck } = await import('../colcheck');
        const pes0 = cx.feetY;
        const r = collisionCheck(cx.rooms[i], cx.bounds[i], { ...o, extra, pes: (F) => void (cx.feetY = pl.pos.y + F) });
        cx.feetY = pes0;
        return r;
      },
      save: () => cx.saveGame(),
      darkLevel: () => cx.darkK,
      blackout: (s: number) => (cx.darkQ = { secs: s }),
      titleTune: (o: Partial<typeof cx.TT> & { blur?: number }) => { if (o.blur !== undefined) cx.TB.blur = o.blur; Object.assign(cx.TT, o); },
      titleDbg: () => ({ focus: cx.titleFocus.toArray(), cam: cx.camera.position.toArray(), fov: cx.camera.fov, die: cx.dieGroup.position.toArray(), s: cx.dieGroup.scale.x, vis: cx.dieGroup.visible, focusZ: cx.postMat.uniforms.uFocus.value, mode: cx.mode }),
      // (testes) a câmera de frente para o desenho a giz número k dos corredores
      chalkSpot: (k: number) => {
        const q = CHALK_SPOTS[k];
        if (!q) return null;
        cx.feetY = q.y;
        cx.pos.set(q.x + q.nx * 1.4, cx.feetY + cx.EYE, q.z + q.nz * 1.4);
        cx.yaw = Math.atan2(q.nx, q.nz);
        cx.pitch = -0.02;
        return { n: CHALK_SPOTS.length, kind: q.kind };
      },
      // (testes) onde está o título dos autos da sala i (centro e normal, nas coordenadas da sala)
      autos: (i: number) => {
        const ins = cx.rooms[i]?.inscriptions?.find((x) => x.autos);
        return ins ? [ins.center.x, ins.center.y, ins.center.z, ins.normal.x, ins.normal.z] : null;
      },
      autosHide: (i: number, v = false) => cx.rooms[i]?.inscriptions?.filter((x) => x.autos).forEach((x) => x.panels.forEach((p) => (p.mesh.visible = v))),
      // (testes, a legibilidade dos glifos, DESIGN.md §236) mostra/esconde a inscrição k da sala i (as palavras, a moldura, o que a frase acendível
      // pôs por cima) e devolve onde ela cai na tela (NDC: x0, y0, x1, y1), para comparar a parede com e sem a escrita
      inscVis: (i: number, k: number, v: boolean) => {
        const ins = cx.rooms[i]?.inscriptions?.[k];
        if (!ins) return null;
        const mats = new Set<THREE.Material>(ins.extras);
        const box = new THREE.Box3();
        for (const p of ins.panels) {
          p.mesh.visible = v;
          p.mesh.traverse((o) => (o.visible = v));
          box.expandByObject(p.mesh);
        }
        cx.rooms[i].group.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.Material | undefined;
          if (m && mats.has(m)) o.visible = v;
        });
        cx.camera.updateMatrixWorld();
        const q = [Infinity, Infinity, -Infinity, -Infinity];
        for (let c = 0; c < 8; c++) {
          const pt = new THREE.Vector3(c & 1 ? box.max.x : box.min.x, c & 2 ? box.max.y : box.min.y, c & 4 ? box.max.z : box.min.z).project(cx.camera);
          q[0] = Math.min(q[0], pt.x);
          q[1] = Math.min(q[1], pt.y);
          q[2] = Math.max(q[2], pt.x);
          q[3] = Math.max(q[3], pt.y);
        }
        return q;
      },
      autosDbg: (i: number) => {
        const ins = cx.rooms[i]?.inscriptions?.find((x) => x.autos);
        if (!ins) return null;
        const m = ins.panels[0]?.mesh;
        const w = m ? m.getWorldPosition(new THREE.Vector3()) : null;
        return { w: w?.toArray(), vis: m?.visible, layers: m?.layers.mask, op: ins.panels[0]?.mat.opacity, parent: m?.parent?.type, cam: cx.camera.position.toArray(), n: ins.panels.length };
      },
      noHud: (v = true) => {
        cx.devNoHud = v;
      },
      // (testes, capturas) prende todas as portas num ponto do curso (0..1); null solta (DESIGN.md §189)
      doorPeek: (v: number | null) => {
        DOOR_PEEK.v = v;
      },
      // (TRAILER, tools/trailer/) os soquetes da sala i (coordenadas locais) e um ponto local da sala i no mundo
      sockets: (i: number) => (cx.rooms[i].sockets ?? []).map((k) => [k.x, k.y, k.z]),
      w: (i: number, x: number, y: number, z: number) => {
        const v = cx.toW(i, new THREE.Vector3(x, 0, z));
        return [v.x, cx.places[i].pos.y + y, v.z];
      },
      prompt: (l: string | null) => cx.opts.onPrompt?.(l), // (testes: mostra um aviso de ação)
      meta: () => saves.meta(),
      solved: () => cx.rooms.map((r) => r.isSolved?.() ?? null),
      tool: (tl: Tool) => cx.setTool(tl),
      swap: () => cx.swapTool(),
      // coordenadas de tela (NDC) de um ponto do mundo
      ndc: (x: number, y: number, z: number) => {
        cx.camera.updateMatrixWorld();
        const v = new THREE.Vector3(x, y, z).project(cx.camera);
        return [v.x, v.y];
      },
      stroke: (pts: [number, number][], erase = false) => {
        cx.chalk.beginStroke();
        for (const [x, y] of pts) cx.paintAt(new THREE.Vector2(x, y), erase);
        cx.chalk.beginStroke();
      },
      dbg,
      exp: (k: string) => {
        if (k === 'pal1') {
        }
        if (k === 'noao') cx.scene.traverse((o) => { if (o.renderOrder === 2 || o.renderOrder === 3) o.visible = false; });
        if (k === 'nobloom') cx.postMat.uniforms.uBloom.value = 0;
        if (k === 'aoview') cx.postMat.uniforms.uAO.value = -Math.abs(cx.postMat.uniforms.uAO.value || 1); // (testes: a oclusão sozinha, em cinza)
        if (k.startsWith('ao=')) cx.postMat.uniforms.uAO.value = Number(k.slice(3));
        if (k === 'noadd') cx.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m) && m.blending === THREE.AdditiveBlending) o.visible = false; });
        if (k === 'noshadow') cx.renderer.shadowMap.enabled = false;
        if (k === 'notrans') cx.scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m) && m.transparent) o.visible = false; });
        if (k === 'nokey') cx.rooms.forEach((r) => { if (r.shadowLight) r.shadowLight.intensity = 0; });
        if (k === 'nolights') cx.scene.traverse((o) => { if ((o as THREE.Light).isLight && !(o as THREE.AmbientLight).isAmbientLight) o.visible = false; });
        if (k === 'half') { cx.renderer.setSize(200, 90, false); cx.rt.setSize(200, 90); cx.rtHud.setSize(200, 90); cx.postMat.uniforms.uRes.value.set(200, 90); }
      },
      perf: () => ({ calls: cx.renderer.info.render.calls, tris: cx.renderer.info.render.triangles, lights: cx.scene.children.length }),
      three: () => ({ scene: cx.scene, camera: cx.camera, renderer: cx.renderer, rooms: cx.rooms, postMat: cx.postMat }), // (testes: medir luz e objetos de perto)
      puffs: () => cx.puffs.count(), // (testes) quantos grãos de poeira/fagulha estão vivos
      note: (id: string, text: string) => diary.setNote(id, text), // (testes) escreve uma anotação no caderno
      cull: (on: boolean) => (cx.cullOn = on), // (testes) liga/desliga o corte das salas vizinhas (DESIGN.md §106)
      drawn: () => cx.rooms.map((_, i) => (cx.activeRooms.has(i) ? `${i}:${cx.culledRooms.has(i) ? '-' : 'v'}` : '')).filter(Boolean).join(' '),
      // (testes) os programas de desenho já montados pela placa de vídeo, e se a preparação de todas as salas terminou (DESIGN.md §104)
      progs: () => ({ warm: cx.warmState, list: (cx.renderer.info.programs ?? []).map((pg) => [pg.name, (pg as unknown as { cacheKey: string }).cacheKey]) }),
      // (testes) quanta memória de vídeo as texturas de cada sala ocupam (MB, com mipmaps)
      texMem: () => {
        const seen = new Set<THREE.Texture>();
        const per = cx.rooms.map((r) => {
          let b = 0;
          r.group.traverse((o) => {
            const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
            if (!m) return;
            for (const mt of Array.isArray(m) ? m : [m])
              for (const v of Object.values(mt as unknown as Record<string, unknown>)) {
                const tx = v as THREE.Texture;
                if (!tx?.isTexture || seen.has(tx)) continue;
                seen.add(tx);
                const im = tx.image as { width?: number; height?: number } | undefined;
                if (im?.width && im?.height) b += im.width * im.height * 4 * (tx.generateMipmaps ? 1.33 : 1);
              }
          });
          return [r.name, +(b / 1048576).toFixed(1)] as [string, number];
        });
        return { total: +per.reduce((a, p) => a + p[1], 0).toFixed(1), count: seen.size, per };
      },
      thumbState: () => ({ thumbPending: cx.thumbPending, stillT: +cx.stillT.toFixed(2), thumbAge: +cx.thumbAge.toFixed(1), v: +cx.moveVel.length().toFixed(3) }),
      cfg: (k: string, v: unknown) => configStore.set((c) => ({ ...c, [k]: v })), // (testes) muda uma configuração
      reading: () => ({ r: readingStore.get(), look: lookingStore.get(), aim: aimNoteStore.get(), copy: diaryStore.get().copy ?? null }),
      ceilingDust: () => cx.ceilingDust(cx.curRoom),
      shadows: () => cx.sslots.map((sl) => ({ on: !!sl.em, i: +sl.light.intensity.toFixed(1), p: sl.light.position.toArray().map((v) => +v.toFixed(2)), cast: sl.light.castShadow })),
      // (testes) as luzes comuns emprestadas agora: de que sala, a força e a nota (força / (1 + distância²)) com que ganharam a vaga
      lights: () => cx.slots.filter((sl) => sl.em).map((sl) => ({ sala: sl.room, i: +sl.em!.intensity.toFixed(1), nota: +(sl.em!.intensity / (1 + sl.light.position.distanceToSquared(cx.camera.position))).toFixed(2) })),
      chalkCount: () => cx.chalk.count,
      // coloca o dado direto num ponto (para testes de puzzle)
      drop: (x: number, y: number, z: number) => {
        cx.dieRoom = cx.curRoom;
        cx.thrownFace = cx.face;
        cx.dieThrown = true;
        cx.dieP.set(x, y, z);
        cx.dieV.set(0, 0, 0);
        const spin = (globalThis as Record<string, unknown>).__dropSpin as number[] | undefined; // (trailer: o dado cai girando)
        cx.dieW.set(spin?.[0] ?? 0, spin?.[1] ?? 0, spin?.[2] ?? 0);
        cx.worldDie.position.copy(cx.dieP);
        cx.worldModel.scale.setScalar(0.42);
        cx.worldDie.visible = true;
        cx.dieState = 'flying';
        cx.restTimer = 0;
      },
    };
  }

}
