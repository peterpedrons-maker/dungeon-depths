// Motor do jogo: renderização pixel art (alvo de baixa resolução + paleta fixa +
// contorno + dithering), mãos no HUD (dado e pedra-sabão), física do dado, movimento
// do jogador, giz livre e a passagem de uma sala para a outra.
// Os subsistemas grandes moram em engine/ (DESIGN.md §145): cada um é uma fábrica que recebe `cx`, o contexto com getters e setters das
// variáveis daqui; o createScene continua sendo o dono do estado e do laço.

import * as THREE from 'three';
import { makePuffs } from './puffs';
import { fxEye, fxView } from './fx';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { T, tx, type Text } from '../i18n';
import { roomTitle } from '../story/roomnames';
import { FACES } from '../faces';
import {
  blobShadowTexture,
  dieFaceTexture,
  dieSketchBlend,
  dieRostoBlend,
  faceMarks,
  dieGlowTexture,
  flameFrames,
  soapSideTexture,
  soapTipTexture,
  soapWrapTexture,
} from './textures';
import { Chalk } from './chalk';
import { Sfx, type StepKind } from './audio';
import { dbg } from './kit';
import { Place } from './place';
import { CAP2, PLANTA_ON } from './plan';
import { createDiaryBook } from '../book/book3d';
import { diary, diaryStore } from '../story/diary';
import { LEX } from '../story/lexicon';
import { dialogue, dialogueStore } from '../story/dialogue';
import { ui } from '../story/ui';
import { MAX_STAGE, progress, progressStore, type Flag } from '../story/progress';
import { chatter, chatterStore } from '../story/chatter';
import { quiz, type QuizDef } from '../story/quiz';
import { saves, slotKey, type SlotMeta } from '../story/save';
import { layoutWorld, setWorld } from '../story/worldmap';
import type { SketchKind } from './sketch';
import { DieLife, type LifeTarget } from './dielife';
import { configStore } from '../story/config';
import type { AltarPhase, Ctx, DieState, Interactable, Room, Socket } from './types';
import { LINGER_MS, lineMs } from '../story/writing';
import { type ScribePose } from './scribe';
import { makeScribeRig, preloadScribeRig } from './scribeRig';
import { makeGemScene } from './gemscene';
import { GEMS } from '../story/gems';
import { stats } from '../story/stats';
import { players } from '../story/players';

import { BENCH, DIE_FACES, FACE_EULER, FOG, LAB, QUARTO, VITRINE } from './engine/constants';
import type { BoxT, PassPhase, Slot, TitleAct } from './engine/kinds';
import type { ChalkMode, SceneApi, SceneOptions, Tool } from './engine/api';
export type { ChalkMode, SceneApi, SceneOptions, StickState, Tool } from './engine/api';
import { createQuiz } from './engine/quiz';
import { installDebugHooks } from './engine/debug';
import { createPassage } from './engine/passage';
import { createBoot } from './engine/boot';
import { createTitle } from './engine/title';
import { createPost } from './engine/post';
import { createOpening } from './engine/opening';
import { createRoomCtx } from './engine/roomctx';
import { createWorld } from './engine/world';
import { createReading } from './engine/reading';
import { BUDGET, SHADOWS, createLights } from './engine/lights';
import { createInput } from './engine/input';
import { createMovement } from './engine/movement';

export function createScene(canvas: HTMLCanvasElement, opts: SceneOptions = {}): SceneApi {
  // ── o contexto dos módulos de engine/ (DESIGN.md §145): getters (e setters) das variáveis daqui que eles usam (lidos na hora do uso) ──
  const cx = {
    get action() { return action; }, get activeRooms() { return activeRooms; }, get altar() { return altar; }, get announced() { return announced; },
    get applyFace() { return applyFace; }, get autoWalk() { return autoWalk; }, set autoWalk(v) { autoWalk = v; }, get begin() { return begin; },
    get blendAtmosphere() { return blendAtmosphere; }, get body() { return body; }, get book() { return book; },
    get bookCanvas() { return bookCanvas; }, get bookRenderer() { return bookRenderer; }, get bookScene() { return bookScene; },
    get booting() { return booting; }, set booting(v) { booting = v; }, get bounds() { return bounds; }, get brush() { return brush; },
    get budget() { return budget; }, set budget(v) { budget = v; }, get burn() { return burn; }, get busy() { return busy; },
    get CAM_FAR() { return CAM_FAR; }, get CAM_NEAR() { return CAM_NEAR; }, get camera() { return camera; },
    get camTween() { return camTween; }, set camTween(v) { camTween = v; }, get canvas() { return canvas; }, get caption() { return caption; },
    get ceilingDust() { return ceilingDust; }, get chalk() { return chalk; }, get CHALK_OK() { return CHALK_OK; },
    get chalkMode() { return chalkMode; }, get chatCool() { return chatCool; }, set chatCool(v) { chatCool = v; }, get chatFn() { return chatFn; },
    get cineCam() { return cineCam; }, set cineCam(v) { cineCam = v; }, get cineDroop() { return cineDroop; }, set cineDroop(v) { cineDroop = v; },
    get cineHop() { return cineHop; }, set cineHop(v) { cineHop = v; }, get cineHopV() { return cineHopV; }, set cineHopV(v) { cineHopV = v; },
    get cineStats() { return cineStats; }, get cineWig() { return cineWig; }, set cineWig(v) { cineWig = v; }, get clamp() { return clamp; },
    get clearChalk() { return clearChalk; }, get COARSE() { return COARSE; }, get complete() { return complete; }, set complete(v) { complete = v; },
    get connectorAt() { return connectorAt; }, get connectors() { return connectors; }, get culledRooms() { return culledRooms; },
    get cullOn() { return cullOn; }, set cullOn(v) { cullOn = v; }, get curQ() { return curQ; },
    get curRoom() { return curRoom; }, set curRoom(v) { curRoom = v; }, get cycleFace() { return cycleFace; }, get darkK() { return darkK; },
    get darkQ() { return darkQ; }, set darkQ(v) { darkQ = v; }, get devNoHud() { return devNoHud; }, set devNoHud(v) { devNoHud = v; },
    get DIE_IN_HAND() { return DIE_IN_HAND; }, get dieCam() { return dieCam; }, get dieCine() { return dieCine; }, set dieCine(v) { dieCine = v; },
    get dieCineTarget() { return dieCineTarget; }, set dieCineTarget(v) { dieCineTarget = v; },
    get dieCssX() { return dieCssX; }, set dieCssX(v) { dieCssX = v; }, get dieCssY() { return dieCssY; }, set dieCssY(v) { dieCssY = v; },
    get dieGroup() { return dieGroup; }, get dieHolder() { return dieHolder; },
    get dieInWorld() { return dieInWorld; }, set dieInWorld(v) { dieInWorld = v; }, get dieMats() { return dieMats; },
    get dieNdc() { return dieNdc; }, get dieOnScreen() { return dieOnScreen; }, get dieP() { return dieP; },
    get dieRoom() { return dieRoom; }, set dieRoom(v) { dieRoom = v; }, get dieScene() { return dieScene; }, get dieShadow() { return dieShadow; },
    get dieShadowMat() { return dieShadowMat; }, get dieState() { return dieState; }, set dieState(v) { dieState = v; },
    get dieThrown() { return dieThrown; }, set dieThrown(v) { dieThrown = v; }, get dieV() { return dieV; }, get dieW() { return dieW; },
    get disDir() { return disDir; }, set disDir(v) { disDir = v; }, get disT() { return disT; }, set disT(v) { disT = v; },
    get drawn() { return drawn; }, set drawn(v) { drawn = v; }, get dropWatch() { return dropWatch; }, set dropWatch(v) { dropWatch = v; },
    get dynEma() { return dynEma; }, get dynStep() { return dynStep; }, set dynStep(v) { dynStep = v; },
    get endWorldRosto() { return endWorldRosto; }, get entryOf() { return entryOf; }, get exitOf() { return exitOf; }, get EYE() { return EYE; },
    get eyesShut() { return eyesShut; }, set eyesShut(v) { eyesShut = v; }, get face() { return face; }, set face(v) { face = v; },
    get FACE_N() { return FACE_N; }, get FACE_N_LOCAL() { return FACE_N_LOCAL; }, get FACE_UP() { return FACE_UP; }, get faceQ() { return faceQ; },
    get fadeMat() { return fadeMat; }, get fadeQuad() { return fadeQuad; }, get fallQ() { return fallQ; }, get FAR() { return FAR; },
    get feetY() { return feetY; }, set feetY(v) { feetY = v; }, get fill() { return fill; },
    get forcedLook() { return forcedLook; }, set forcedLook(v) { forcedLook = v; },
    get fovCine() { return fovCine; }, set fovCine(v) { fovCine = v; }, get FRONT() { return FRONT; }, get gemFx() { return gemFx; },
    get gems() { return gems; }, set gems(v) { gems = v; }, get goT() { return goT; }, set goT(v) { goT = v; },
    get handPop() { return handPop; }, set handPop(v) { handPop = v; }, get handTalk() { return handTalk; }, set handTalk(v) { handTalk = v; },
    get hasChalk() { return hasChalk; }, set hasChalk(v) { hasChalk = v; }, get hasDie() { return hasDie; }, set hasDie(v) { hasDie = v; },
    get heldPiece() { return heldPiece; }, get holds() { return holds; }, set holds(v) { holds = v; },
    get inExitCorridor() { return inExitCorridor; }, get inscGlow() { return inscGlow; }, set inscGlow(v) { inscGlow = v; },
    get interact() { return interact; }, get intro() { return intro; }, get introGen() { return introGen; }, get invY() { return invY; },
    get key() { return key; }, get keys() { return keys; }, get landKick() { return landKick; }, set landKick(v) { landKick = v; },
    get landQ() { return landQ; }, set landQ(v) { landQ = v; },
    get lateAnnounce() { return lateAnnounce; }, set lateAnnounce(v) { lateAnnounce = v; }, get lcl() { return lcl; }, get life() { return life; },
    get lifeGlow() { return lifeGlow; }, set lifeGlow(v) { lifeGlow = v; }, get lifeTarget() { return lifeTarget; },
    get lightScale() { return lightScale; }, get loadT() { return loadT; }, set loadT(v) { loadT = v; }, get locked() { return locked; },
    get lookAtWorld() { return lookAtWorld; }, get lookedPos() { return lookedPos; },
    get lookedT() { return lookedT; }, set lookedT(v) { lookedT = v; }, get lookLocked() { return lookLocked; }, get lutFor() { return lutFor; },
    get makeCtx() { return makeCtx; }, get mode() { return mode; }, set mode(v) { mode = v; }, get moveVel() { return moveVel; },
    get nrmW() { return nrmW; }, get nW() { return nW; }, get onMilestone() { return onMilestone; }, get opts() { return opts; },
    get outdoor() { return outdoor; }, get outsideAtmo() { return outsideAtmo; }, set outsideAtmo(v) { outsideAtmo = v; },
    get paintAt() { return paintAt; }, get panOf() { return panOf; }, get passage() { return passage; }, set passage(v) { passage = v; },
    get passRoll() { return passRoll; }, set passRoll(v) { passRoll = v; }, get pickup() { return pickup; }, set pickup(v) { pickup = v; },
    get pinned() { return pinned; }, set pinned(v) { pinned = v; }, get pitch() { return pitch; }, set pitch(v) { pitch = v; },
    get place() { return place; }, get places() { return places; }, get pos() { return pos; }, get postMat() { return postMat; },
    get promptLabel() { return promptLabel; }, set promptLabel(v) { promptLabel = v; }, get puffs() { return puffs; },
    get quizBeat() { return quizBeat; }, set quizBeat(v) { quizBeat = v; }, get quizCalm() { return quizCalm; },
    get quizDef() { return quizDef; }, set quizDef(v) { quizDef = v; }, get quizPh() { return quizPh; }, set quizPh(v) { quizPh = v; },
    get quizRoom() { return quizRoom; }, set quizRoom(v) { quizRoom = v; },
    get quizShake() { return quizShake; }, set quizShake(v) { quizShake = v; }, get quizT() { return quizT; }, set quizT(v) { quizT = v; },
    get quizWhere() { return quizWhere; }, get R() { return R; }, get readySent() { return readySent; }, set readySent(v) { readySent = v; },
    get recall() { return recall; }, get renderer() { return renderer; }, get requestLock() { return requestLock; }, get reset() { return reset; },
    get restTimer() { return restTimer; }, set restTimer(v) { restTimer = v; }, get RIM_OUT() { return RIM_OUT; }, get roomAt() { return roomAt; },
    get rooms() { return rooms; }, get roomSkip() { return roomSkip; }, set roomSkip(v) { roomSkip = v; }, get rostoP() { return rostoP; },
    get rt() { return rt; }, get rtHud() { return rtHud; }, get rtSnap() { return rtSnap; }, get saveGame() { return saveGame; },
    get saveIn() { return saveIn; }, set saveIn(v) { saveIn = v; }, get saySay() { return saySay; }, get scene() { return scene; },
    get SCRIBE_AT() { return SCRIBE_AT; }, get SCRIBE_FROM() { return SCRIBE_FROM; },
    get scribeDie() { return scribeDie; }, set scribeDie(v) { scribeDie = v; },
    get scribeDrop() { return scribeDrop; }, set scribeDrop(v) { scribeDrop = v; }, get scribeHand() { return scribeHand; },
    get scribeLook() { return scribeLook; }, get selectFace() { return selectFace; }, get sensMouse() { return sensMouse; },
    get sensTouch() { return sensTouch; }, get setTool() { return setTool; }, get sfx() { return sfx; },
    get shadowCfg() { return shadowCfg; }, set shadowCfg(v) { shadowCfg = v; },
    get shadowsDirty() { return shadowsDirty; }, set shadowsDirty(v) { shadowsDirty = v; }, get shaftWorld() { return shaftWorld; },
    get shakeHold() { return shakeHold; }, set shakeHold(v) { shakeHold = v; }, get shakeK() { return shakeK; }, set shakeK(v) { shakeK = v; },
    get shakeT() { return shakeT; }, set shakeT(v) { shakeT = v; }, get showSketch() { return showSketch; }, get SKETCH_MAX() { return SKETCH_MAX; },
    get SKETCH_WORDS() { return SKETCH_WORDS; }, get sketchCount() { return sketchCount; }, get sketchOn() { return sketchOn; },
    get slots() { return slots; }, set slots(v) { slots = v; }, get snapWant() { return snapWant; }, set snapWant(v) { snapWant = v; },
    get soapKick() { return soapKick; }, set soapKick(v) { soapKick = v; }, get solvedRang() { return solvedRang; },
    get spawnIn() { return spawnIn; }, get sPos() { return sPos; }, get sslots() { return sslots; }, set sslots(v) { sslots = v; },
    get stageK() { return stageK; }, get startAltar() { return startAltar; }, get startBurn() { return startBurn; },
    get startIntro() { return startIntro; }, get startPassage() { return startPassage; }, get startScribeDrop() { return startScribeDrop; },
    get stickX() { return stickX; }, set stickX(v) { stickX = v; }, get stickY() { return stickY; }, set stickY(v) { stickY = v; },
    get stillT() { return stillT; }, get swapTool() { return swapTool; }, get tAct() { return tAct; }, set tAct(v) { tAct = v; },
    get tActIn() { return tActIn; }, set tActIn(v) { tActIn = v; }, get talkGlow() { return talkGlow; }, set talkGlow(v) { talkGlow = v; },
    get talkingNow() { return talkingNow; }, get talkSeq() { return talkSeq; },
    get talkUntil() { return talkUntil; }, set talkUntil(v) { talkUntil = v; }, get targetQ() { return targetQ; }, get TB() { return TB; },
    get texQueue() { return texQueue; }, get thrownFace() { return thrownFace; }, set thrownFace(v) { thrownFace = v; },
    get thumbAge() { return thumbAge; }, get thumbPending() { return thumbPending; }, set thumbPending(v) { thumbPending = v; },
    get titleActTick() { return titleActTick; }, get titleCreditsOn() { return titleCreditsOn; }, get titleDieHome() { return titleDieHome; },
    get titleFocus() { return titleFocus; }, get titleGone() { return titleGone; }, set titleGone(v) { titleGone = v; },
    get titleIdle() { return titleIdle; }, set titleIdle(v) { titleIdle = v; }, get titleRim() { return titleRim; },
    get titleShadow() { return titleShadow; }, get titleTarget() { return titleTarget; }, set titleTarget(v) { titleTarget = v; },
    get titleTr() { return titleTr; }, set titleTr(v) { titleTr = v; }, get titleY() { return titleY; }, set titleY(v) { titleY = v; },
    get tmpV() { return tmpV; }, get toL() { return toL; }, get tool() { return tool; }, set tool(v) { tool = v; },
    get topScribe() { return topScribe; }, set topScribe(v) { topScribe = v; }, get toW() { return toW; }, get TT() { return TT; },
    get veil() { return veil; }, set veil(v) { veil = v; }, get veilGo() { return veilGo; }, set veilGo(v) { veilGo = v; },
    get veilQuad() { return veilQuad; }, set veilQuad(v) { veilQuad = v; }, get VRAM() { return VRAM; },
    get vramRoom() { return vramRoom; }, set vramRoom(v) { vramRoom = v; }, get vramStats() { return vramStats; },
    get vy() { return vy; }, set vy(v) { vy = v; }, get wakeHopV() { return wakeHopV; }, set wakeHopV(v) { wakeHopV = v; },
    get walkK() { return walkK; }, set walkK(v) { walkK = v; }, get warmState() { return warmState; }, set warmState(v) { warmState = v; },
    get warmT0() { return warmT0; }, set warmT0(v) { warmT0 = v; }, get wellWorld() { return wellWorld; }, get worldDie() { return worldDie; },
    get worldModel() { return worldModel; }, get wtmp() { return wtmp; }, get Y_AXIS() { return Y_AXIS; },
    get yaw() { return yaw; }, set yaw(v) { yaw = v; },
  };
  // ── (fim do contexto) ──
  // som: só liga depois do primeiro toque/tecla (regra dos navegadores)
  const sfx = new Sfx();
  sfx.prepare(); // as gravações já baixam e decodificam agora (o som só sai depois do 1º gesto)
  const unlockAudio = () => sfx.unlock();
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio);
  const onVis = () => sfx.suspend(document.hidden);
  document.addEventListener('visibilitychange', onVis);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  renderer.autoClear = false;
  renderer.info.autoReset = false; // contamos as chamadas do quadro inteiro (cena + HUD + pós)
  renderer.setPixelRatio(1);
  renderer.setClearColor(FOG, 1);
  // sombras: só a luz principal de algumas salas projeta (mapa pequeno e filtro duro, que combina com o pixel); o motor liga a atualização
  // do mapa só na sala dela (Room.shadowLight)
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.BasicShadowMap;
  renderer.shadowMap.autoUpdate = false;

  // sala (com textura de profundidade, usada pro contorno) e dado/pedra do HUD
  const rt = new THREE.WebGLRenderTarget(64, 64, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    type: THREE.HalfFloatType,
    depthTexture: Object.assign(new THREE.DepthTexture(64, 64), { type: THREE.UnsignedIntType }),
  });
  const rtHud = new THREE.WebGLRenderTarget(64, 64, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    type: THREE.HalfFloatType,
  });
  // a última imagem pronta, guardada para as transições em pontilhado (tela inicial → jogo)
  const rtSnap = new THREE.WebGLRenderTarget(64, 64, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const CAM_NEAR = 0.15;
  const CAM_FAR = 40;

  // ── O PÓS-PROCESSO (engine/post.ts) ──
  const { lutFor, postScene, postCam, postMat } = createPost(cx);
  // ── sala e cena ─────────────────────────────────────────────────────────
  const scene = new THREE.Scene();
  // a poeira das pancadas, as fagulhas e o pó que cai (DESIGN.md §100)
  const puffs = makePuffs(scene);
  const fallQ: { t: number; at: THREE.Vector3; n: number; spread: number; floor: number }[] = []; // pó do teto ainda por soltar
  // `ambient` é a luz ambiente "lógica" de cada sala (cor e força vêm da sala e da história). Na cena ela é repartida em três luzes que DEFINEM
  // as formas: uma ambiente menor, uma luz de cima (o que olha para cima fica mais claro, o que olha para baixo, mais escuro: pisos de degrau
  // claros, espelhos e o avesso das coisas mais escuros) e uma luz fraca de lado (paredes que se encontram num canto não ficam do mesmo tom).
  const ambient = new THREE.AmbientLight(0x7a78b8, 1.9);
  const ambReal = new THREE.AmbientLight(0x7a78b8, 1.9);
  const hemi = new THREE.HemisphereLight(0x7a78b8, 0x1e1c2a, 1);
  const sideKey = new THREE.DirectionalLight(0xffffff, 0);
  sideKey.position.set(0.55, 0.35, 0.75); // de cima, à direita, de quem entra (o mesmo em todas as salas)
  scene.add(ambReal, hemi, sideKey);
  const AMB_K = 0.56;
  const HEMI_K = 0.62;
  const SIDE_K = 0.16;
  // ── O ESCURO da Casa (ctx.blackout): a luz cai a ~8% ──
  let darkK = 0; // 0 = luz normal, 1 = escuro
  let darkHold = 0; // segundos de escuro que faltam
  let darkQ: { secs: number; onDark?: () => void } | null = null; // pedido esperando a conversa acabar
  let darkCb: (() => void) | null = null;
  const lightScale = () => 1 - 0.92 * darkK;
  // O ESCURO DE VERDADE (DESIGN.md §100): dentro da Casa a luz que vem "de todo lado" caiu um quinto. O que as chamas não alcançam fica mais
  // fundo (os cantos, o alto das paredes, o avesso das coisas) e as poças de luz das tochas e dos braseiros se destacam. Lá fora (a abertura,
  // na neblina) não muda.
  const DARK_K = 0.8;
  const shapeLight = () => {
    const dk = outsideAtmo ? 1 : DARK_K;
    ambReal.color.copy(ambient.color);
    ambReal.intensity = ambient.intensity * AMB_K * dk * lightScale();
    hemi.color.copy(ambient.color);
    hemi.groundColor.copy(ambient.color).multiplyScalar(0.22);
    hemi.intensity = ambient.intensity * HEMI_K * dk * lightScale();
    sideKey.color.copy(ambient.color);
    sideKey.intensity = ambient.intensity * SIDE_K * lightScale();
  };
  const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
  let yaw = 0;
  let pitch = -0.04;
  const camera = new THREE.PerspectiveCamera(66, 1, CAM_NEAR, CAM_FAR);
  camera.rotation.order = 'YXZ';
  scene.add(camera);
  // preto que cobre a tela (cena de acordar): é um plano colado na câmera, então passa pelo mesmo filtro pixelado
  const fadeMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false });
  const fadeQuad = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), fadeMat);
  fadeQuad.position.z = -0.3;
  fadeQuad.renderOrder = 999;
  fadeQuad.frustumCulled = false;
  fadeQuad.visible = false;
  camera.add(fadeQuad);
  // Luz presa à câmera, na cor da face escolhida: tinge de leve o que está perto.
  // (DESIGN.md §139.1) junto do olho, um palmo à direita e abaixo (era 60 cm à frente: a menos de 1 m de uma parede ela ficava a 40 cm da pedra e
  // vencia as tochas, a pedra clara virava laranja de chapa); um pouco mais forte para o tingido a 3 m continuar quase o mesmo, e mais fraca de
  // perto (`accentNear`, pela distância do que está na mira)
  const accentLight = new THREE.PointLight(0x5be7ff, 6, 0, 2);
  accentLight.position.set(0.15, -0.12, -0.12);
  camera.add(accentLight);
  let accentK = 1; // (o quanto dela: baixa com o giz na mão, DESIGN.md §138)
  let accentNear = 1; // (de perto ela baixa: a menos de 1,3 m do que está na mira, pelo quadrado da distância, até 35%)
  let fogColor = FOG;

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
  const buildDie = (mats: THREE.Material[]) => {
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
  dieHolder.add(buildDie(handMats));
  // tela inicial: quanto a sala desfoca
  const TB = { blur: 0.9 };
  // Na tela inicial o dado da mão é desenhado com a CÂMERA DO MUNDO, no ponto do chão da sala em que ele caiu (perspectiva e profundidade da
  // sala), mas continua na camada dele (luz própria, nítido, sem o bloom da sala). No jogo, com a câmera do HUD.
  let dieInWorld = false;
  // onde o dado da mão está na tela (NDC)
  const dieOnScreen = (out: THREE.Vector3) => out.copy(dieGroup.position).project(dieInWorld ? camera : dieCam);
  // TELA INICIAL: uma luz fria de trás no dado do HUD (o feixe do poço). O chão e o entulho em volta dele são os DA SALA (ver titlePose)
  const titleRim = new THREE.DirectionalLight(0xc8d6ff, 0);
  titleRim.position.set(-0.4, 1.2, -1.6);
  dieScene.add(titleRim);

  // dado arremessado: vive dentro da sala, com física própria
  const worldDie = new THREE.Group();
  const worldModel = buildDie(dieMats);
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
  // o CORPO do jogador para as sombras: invisível (não pinta nada), mas projeta a sombra dele quando há uma luz que projeta sombra
  const bodyMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const body = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 1.3, 8), bodyMat);
  torso.position.y = 0.75;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), bodyMat);
  head.position.y = 1.55;
  for (const m of [torso, head]) {
    m.castShadow = true;
    body.add(m);
  }
  scene.add(body);
  // "fantasma" do dado: mostra onde ele ficaria se for posicionado
  const ghostMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false, fog: false });
  const ghost = new THREE.Mesh(dieGeo, ghostMat);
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

  let face = 1; // face escolhida (virada pra cima no HUD)
  let rostosDirty = false; // a face escolhida mudou: refazer os rostos
  let thrownFace = 3; // face do dado que está lá fora
  let dieThrown = true; // false = foi posicionado (não pega a gema)
  let handDim = 0; // 0 = dado na mão, 1 = dado lá fora
  let burnHeat = 0; // 0..1: o dado esquentando na cena de queimar
  let talkGlow = 0; // o dado caído brilha quando fala
  let handTalk = 0; // o dado da mão pulsa quando fala
  // ── o dado vivo: olha, pisca, se assusta, cochila (ver dielife.ts) ──
  const rostoP = [0, 0, 0, 0, 0, 0]; // 0..1: quanto cada face é rosto agora
  let eyesShut = false; // (tela inicial: o piscar lento antes do jogo novo)
  const life = new DieLife();
  let lifeGlow = 1; // multiplicador do brilho das gemas vindo da "vida"
  const dieNdc = new THREE.Vector3();
  const tgtNdc = new THREE.Vector3();
  const lookedPos = new THREE.Vector3(); // última inscrição que o jogador encarou
  let lookedT = 99; // há quanto tempo
  // para onde o dado olha agora: inscrição encarada > braseiro à frente > porta > nada (ele vagueia)
  let titleTarget: LifeTarget | null = null; // tela inicial: para onde o olho do dado vai (o mouse, a opção marcada, o dedo)
  const lifeTarget = (): LifeTarget | null => {
    if (mode === 'load' || booting) return loadTarget();
    if (mode === 'title') return titleTarget;
    if (dieCineTarget > 0.5) return { dx: 0, dy: 0, player: true }; // na cena, o dado olha DIRETO para o jogador
    if (forcedLook && performance.now() < forcedLook.until) {
      // o dado MOSTRA uma coisa (apontar): inclina-se para ela, com vontade
      dieOnScreen(dieNdc);
      // (a coisa está ATRÁS do jogador: a projeção inverteria o lado; ele se inclina todo para o lado dela, "olha por cima do ombro")
      tgtNdc.copy(forcedLook.p).applyMatrix4(camera.matrixWorldInverse);
      if (tgtNdc.z > -0.3) return { dx: tgtNdc.x >= 0 ? 1 : -1, dy: 0.15, eager: true, player: false };
      tgtNdc.copy(forcedLook.p).project(camera);
      const fx = tgtNdc.x - dieNdc.x;
      const fy = tgtNdc.y - dieNdc.y;
      if (Number.isFinite(fx + fy)) return { dx: fx, dy: fy, eager: true, player: false };
    }
    camera.getWorldDirection(lookDir);
    const pick = (p: THREE.Vector3, minCos: number, maxD: number): number => {
      toIns.copy(p).sub(camera.position);
      const d = toIns.length();
      if (d > maxD || d < 0.3) return -1;
      toIns.divideScalar(d);
      const c = lookDir.dot(toIns);
      return c > minCos ? c : -1;
    };
    const ndcOf = (p: THREE.Vector3, eager = false, player = false): LifeTarget | null => {
      dieOnScreen(dieNdc);
      tgtNdc.copy(p).project(camera);
      const dx = tgtNdc.x - dieNdc.x;
      const dy = tgtNdc.y - dieNdc.y;
      return Number.isFinite(dx + dy) ? { dx, dy, eager, player } : null;
    };
    if (lookedT < 1.6) return ndcOf(lookedPos);
    if (dieState === 'hand') {
      const eagerFire = hasDie && tool === 'die' && face === 3;
      let best: THREE.Vector3 | null = null;
      let bc = 0;
      const sp = new THREE.Vector3();
      for (const i of activeRooms) {
        for (const s of rooms[i].sockets ?? []) {
          if (s.r <= 0) continue; // pilar ainda escondido: o dado não o "vê"
          toW(i, sp.set(s.x, s.y, s.z));
          const c = pick(sp, 0.35, 7);
          if (c > bc) {
            bc = c;
            best = sp.clone();
          }
        }
      }
      if (best) return ndcOf(best, eagerFire);
      const r = rooms[curRoom];
      if (r) {
        const ex = exitOf(r);
        toW(curRoom, sp.set(ex.x, 1.4 + (r.exitDy ?? 0), ex.z));
        if (pick(sp, 0.6, 10) > 0) return ndcOf(sp);
      }
    }
    return null;
  };
  // fala do dado (balão): da mão ou, antes de pegá-lo, do dado caído no chão.
  // As falas da HISTÓRIA têm prioridade: enquanto uma está sendo escrita ou lida (`talkUntil`), a tradução por desenho e os comentários soltos esperam
  // (antes os dois disputavam o mesmo balão e um apagava o outro no meio da escrita).
  let talkUntil = 0;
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
  let forcedLook: { p: THREE.Vector3; until: number } | null = null;
  let talkGen = 0; // (pular a abertura cancela as falas do dado que ainda iam aparecer)
  const saySay = (glyphs: string[], o?: { pic?: string; delay?: number; joy?: boolean }) => {
    talkUntil = Math.max(talkUntil, performance.now() + (o?.delay ?? 0) * 1000 + 150 + lineMs(glyphs, !!o?.pic) + LINGER_MS);
    const gen = talkGen;
    window.setTimeout(() => {
      if (gen !== talkGen) return;
      if (!hasDie && !worldDie.visible) return;
      chatter.say(glyphs, o?.pic);
      handTalk = 1;
      handPop = Math.max(handPop, 0.5);
      chatCool = Math.max(chatCool, 30); // depois de falar de propósito, fica calado um tempo
      sfx.play('uiblip', 0.6);
      if (o?.joy) life.react('joy');
    }, (o?.delay ?? 0) * 1000);
  };
  // posição do dado na tela, em % da janela (o balão de fala se centra nela)
  let dieUp = 19;
  let dieCssX = -1;
  let dieCssY = -1;
  const publishDieScreen = () => {
    // de onde o balão de fala sai: do dado da mão, ou (antes de o jogador pegá-lo) do dado caído no chão
    let x: number;
    let y: number;
    let up: number;
    if (dieGroup.visible || !worldDie.visible) {
      dieOnScreen(dieNdc);
      x = ((dieNdc.x + 1) / 2) * 100;
      y = ((1 - dieNdc.y) / 2) * 100;
      up = 19 + 15 * dieCine; // o balão sobe junto quando o dado cresce na cena
    } else {
      // a ponta do balão no TOPO do dado (com o zoom da abertura ele fica grande: o balão não cobre o rosto)
      dieNdc.copy(worldDie.position).setY(worldDie.position.y + 0.42 * worldModel.scale.x + 0.05).project(camera);
      x = Math.max(14, Math.min(86, ((dieNdc.x + 1) / 2) * 100));
      y = Math.max(26, Math.min(92, ((1 - dieNdc.y) / 2) * 100));
      up = 2;
    }
    if (Math.abs(x - dieCssX) > 0.15 || Math.abs(y - dieCssY) > 0.15) {
      dieCssX = x;
      dieCssY = y;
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
  let sketchOn: {
    i: number;
    age: number;
    word: string;
    kind: SketchKind;
    spoke: boolean;
    map: THREE.Texture | null;
    em: THREE.Texture | null;
    blend: ReturnType<typeof dieSketchBlend>;
  } | null = null;
  const endSketch = () => {
    if (!sketchOn) return;
    const m = handMats[sketchOn.i];
    m.map = sketchOn.map;
    m.emissiveMap = sketchOn.em;
    m.needsUpdate = true;
    sketchOn.blend.dispose();
    sketchOn = null;
  };
  // 0 = face normal, 1 = desenho inteiro
  const sketchP = () => {
    if (!sketchOn) return 0;
    const a = sketchOn.age;
    const k = a < SK_IN1 ? Math.max(0, (a - SK_IN0) / (SK_IN1 - SK_IN0)) : a > SK_LIFE - SK_OUT ? Math.max(0, (SK_LIFE - a) / SK_OUT) : 1;
    return k * k * (3 - 2 * k);
  };
  const showSketch = (word: string, force = false) => {
    const kind = SKETCH_WORDS[word];
    if (!kind || sketchOn) return;
    if (!force && performance.now() < talkUntil) return; // o dado está no meio de uma fala da história
    if (!force) {
      if ((sketchCount[word] ?? 0) >= SKETCH_MAX) return;
      sketchCount[word] = (sketchCount[word] ?? 0) + 1;
      try {
        if (!BENCH) localStorage.setItem(SKETCH_KEY, JSON.stringify(sketchCount));
      } catch {
        /* sem armazenamento: tudo bem */
      }
    }
    const i = DIE_FACES.indexOf(face);
    const f = FACES[face - 1];
    const m = handMats[i];
    const blend = dieSketchBlend(face, f.color, !f.unlocked, kind);
    sketchOn = { i, age: 0, word, kind, spoke: false, map: m.map, em: m.emissiveMap, blend };
    m.map = blend.map; // com p = 0 a mistura é idêntica à face normal: nenhum salto
    m.emissiveMap = blend.glow;
    m.needsUpdate = true;
    handPop = Math.max(handPop, 0.5); // o impulso do dado
    chatCool = Math.max(chatCool, 20); // não fala outra coisa por cima
  };
  const updateMats = () => {
    DIE_FACES.forEach((n, i) => {
      handMats[i].emissiveIntensity = (n === face ? 1.6 : 0.5) * (1 - 0.65 * handDim) * (1 + 1.6 * handTalk) * (sketchOn && sketchOn.i === i ? 1 + 0.5 * sketchP() : 1) * (sketchOn && sketchOn.age < SK_IN0 ? 1 - 0.6 * (sketchOn.age / SK_IN0) : 1) * lifeGlow * (1 + 0.7 * rostoP[i])
      handMats[i].color.setScalar(1 - 0.5 * handDim);
      dieMats[i].emissiveIntensity = (n === thrownFace ? 1.4 : 0.5) * (1 + 2.2 * burnHeat + 2.4 * talkGlow);
    });
  };
  const applyFace = (n: number) => {
    endSketch();
    face = n;
    rostosDirty = true;
    updateMats();
    accentLight.color.set(FACES[n - 1]?.color ?? '#ffffff');
  };
  applyFace(3); // o jogo começa na face Fogo
  computeTarget(face, 0);
  // ── o ROSTO de cada número: a face virada para o jogador (a de baixo, que ele vê de frente) vira um rosto; as gemas viram os olhos (ver `dieRostoBlend`) ──
  let rostos: ReturnType<typeof dieRostoBlend>[] = [];
  const rostoLast = [0, 0, 0, 0, 0, 0];
  const rostoKey: string[] = ['', '', '', '', '', ''];
  // quantos giros de 90° cada face lateral precisa para o rosto ficar de pé quando ela vem para a frente (depende da face escolhida, que fica em cima)
  const FACE_UP = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0)];
  const faceTurn = (i: number) => {
    const q = upQ(face);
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
    rostoLookUsed = false;
    if (rostosDirty) {
      rostosDirty = false;
      buildRostos(); // a face escolhida mudou: as faces laterais giram de outro jeito
    }
    FRONT.set(0, -0.72 * (1 - dieCine), 0.7 + 0.3 * dieCine).normalize(); // na cena, o rosto fica de frente (sem inclinar)
    if (mode === 'load') FRONT.set(-dieGroup.position.x, -dieGroup.position.y, -dieGroup.position.z).normalize(); // (no canto: a face que olha para a câmera)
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
          closed: lk.closed || eyesShut,
          mo: eyesShut ? 0 : Math.round(lk.mouth * 4),
          mx: Math.round(lk.mx * 2),
          mw: Math.round(lk.mw * 3),
          sq: Math.round(lk.squint * 3),
          nose: lk.nose,
          bl: Math.round(lk.bl * 1.45),
          br: Math.round(lk.br * 1.45),
          sd: Math.round(lk.side * 4),
          ir: lk.iris < -0.5 ? -1 : 0,
        };
        const key = `${q.ex},${q.ey},${q.by},${q.closed},${q.mo},${q.mx},${q.mw},${q.sq},${q.nose},${q.bl},${q.br},${q.sd},${q.ir}`;
        // (o olhar refaz a textura no máximo ~15 vezes por segundo: cada troca recompõe e reenvia duas imagens à placa de vídeo, e o olho em
        // pixel andando a 15 quadros por segundo não se nota; DESIGN.md §106)
        if (rostoKey[i] !== key && rostoLookT >= 1 / 15) {
          rostoKey[i] = key;
          rostos[i].setLook(q);
          rostoLookUsed = true;
        }
      }
      if (Math.abs(rostoP[i] - rostoLast[i]) > 0.03 || (rostoP[i] < 0.005 && rostoLast[i] > 0) || (rostoP[i] > 0.995 && rostoLast[i] < 1)) {
        if (!(sketchOn && sketchOn.i === i)) rostos[i]?.set(rostoP[i]);
        rostoLast[i] = rostoP[i];
      }
    });
    if (rostoLookUsed) rostoLookT = 0;
  };
  // a MARCA de cada face: o glifo do efeito (3 Fogo = ACENDER, 2 Peso = IGUAL/PESAR, 1 Ricochete = ECO), só depois de o jogador ter visto a palavra e com a face liberada;
  // as outras ficam com a marca apagada (a palavra delas ainda não está definida na língua). Ver DESIGN.md §27.
  const FACE_WORD: Record<number, string> = { 3: 'acender', 2: 'igual', 1: 'eco' };
  const marksSig = () => {
    let sig = '';
    for (let n = 1; n <= 6; n++) {
      const w = FACE_WORD[n];
      const g = w && FACES[n - 1].unlocked && diaryStore.get().seen[w] ? LEX[w]?.g : undefined;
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
  const unsubProgress = progressStore.subscribe(refreshFaces);
  const unsubDiaryFaces = diaryStore.subscribe(refreshFaces);
  buildRostos();
  curQ.copy(targetQ);
  let spin = Math.PI; // começa com uma face lateral bem de frente
  let spinTo: number | null = null; // o próximo quarto de volta (o dado vira em PASSOS, não sem parar)
  let spinHold = 9;
  const spinSnap = (x: number) => Math.PI + Math.round((x - Math.PI) / (Math.PI / 2)) * (Math.PI / 2);


  // ── pedra-sabão (giz) ───────────────────────────────────────────────────
  // Bastão verde-acinzentado com a ponta de escrever coberta de pó branco. Infinita.
  // Fica numa das mãos: a principal (direita, em uso) ou a auxiliar (esquerda, guardada).
  const soapMats = [
    soapSideTexture(true),
    soapSideTexture(true),
    soapSideTexture(false),
    soapSideTexture(false),
    soapTipTexture(true),
    soapTipTexture(false),
  ].map((map) => new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.22 }));
  const soapGroup = new THREE.Group();
  const soapHolder = new THREE.Group();
  soapHolder.add(new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.5, 1.45, 3, 0.13), soapMats));
  const wrapMat = new THREE.MeshLambertMaterial({ map: soapWrapTexture() });
  const wrap = new THREE.Mesh(new RoundedBoxGeometry(0.57, 0.57, 0.36, 2, 0.1), wrapMat);
  wrap.position.z = -0.18;
  soapHolder.add(wrap);
  const capMat = new THREE.MeshLambertMaterial({ color: 0x3a3a48 });
  const cap = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.54, 0.1, 2, 0.05), capMat);
  cap.position.z = -0.73;
  soapHolder.add(cap);
  // pó de giz: grãozinhos que caem da ponta
  const dustN = 10;
  const dustPos = new Float32Array(dustN * 3);
  const chalkDust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dustPos, 3)),
    new THREE.PointsMaterial({ color: 0xeef3ea, size: 2, sizeAttenuation: false, transparent: true, opacity: 0.9 }),
  );
  chalkDust.frustumCulled = false;
  soapHolder.add(chalkDust);
  soapGroup.add(soapHolder);
  dieScene.add(soapGroup);
  const SOAP_ROT = new THREE.Euler(-0.95, 0.55, 0.5);
  soapHolder.rotation.copy(SOAP_ROT);
  let soapKick = 0;

  // ── o diário: livro de verdade (src/book/) ──
  let hudHalfW = 0.7;
  // o DIÁRIO tem o seu próprio canvas, em resolução cheia, por cima do jogo: as páginas continuam em pixel art, mas cada pixel do papel vira
  // vários pixels de tela, nítidos (no canvas do jogo, de ~200 linhas, as letras se desmanchavam). Cliques seguem pelo canvas do jogo (mesmo lugar).
  const bookCanvas = document.createElement('canvas');
  bookCanvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:none;image-rendering:pixelated';
  canvas.insertAdjacentElement('afterend', bookCanvas);
  const bookRenderer = new THREE.WebGLRenderer({ canvas: bookCanvas, alpha: true, antialias: false, powerPreference: 'high-performance' });
  bookRenderer.setClearColor(0x000000, 0);
  const bookScene = new THREE.Scene();
  bookScene.add(new THREE.AmbientLight(0x9a8aa8, 1.6), key.clone(), fill.clone());
  const COARSE = window.matchMedia('(pointer: coarse)').matches;
  // (no celular e no tablet, além do 1,5, no máximo ~0,9 milhão de pixels no caderno, DESIGN.md §144: um tablet deitado a 1,5 passava de 2 milhões)
  const bookDpr = () => Math.min(COARSE ? Math.min(1.5, Math.sqrt(0.9e6 / Math.max(1, window.innerWidth * window.innerHeight))) : 2, window.devicePixelRatio || 1);
  const sizeBook = () => {
    // (no celular, no máximo 1,5: as páginas são pixel art ampliada e continuam nítidas, e o contexto do caderno pesa bem menos na placa; §117)
    bookRenderer.setPixelRatio(bookDpr());
    bookRenderer.setSize(window.innerWidth, window.innerHeight, false);
  };
  sizeBook();
  window.addEventListener('resize', sizeBook);
  let bookShown = false;
  let bookSkip = 0;
  let drawnSize = 0; // (o tamanho do canvas do jogo no último quadro desenhado)
  let worldDim = false; // (o mundo escurecido atrás do caderno)
  // A PLACA DE VÍDEO CAIU (DESIGN.md §117): no celular, sem memória, o navegador derruba o contexto gráfico (do jogo ou do caderno) e a tela
  // fica preta; o three tenta reerguer, mas o jogo voltava estragado. Em vez disso: salva (sem foto) e recarrega a página já dentro do mesmo
  // jogo (saves.play), como quem aperta Continuar. Fora do jogo (tela inicial, carregamento), só recarrega.
  let disposed = false;
  let recovering = false;
  const onContextLost = (ev: Event) => {
    if (disposed || recovering) return;
    recovering = true;
    // (DESIGN.md §144) o que estava acontecendo quando a placa de vídeo caiu, para a gente saber da próxima vez (o mesmo `mdd-erro` dos erros)
    try {
      localStorage.setItem('mdd-erro', JSON.stringify({ where: ev.target === bookCanvas ? 'contexto do caderno perdido' : 'contexto do jogo perdido', msg: `gema ${gemFx.active() ? 'em cena' : 'não'}, caderno ${book.opened().toFixed(2)}`, room: rooms[curRoom]?.name ?? '', at: new Date().toISOString(), ua: navigator.userAgent })); // i18n-ok
    } catch {
      /* sem armazenamento */
    }
    try {
      if (mode === 'play') writeSave();
    } catch {
      /* (salvar é o melhor que dá; se não der, volta do último salvamento) */
    }
    window.setTimeout(() => {
      if (mode === 'play' && saves.saving()) saves.play(saves.active());
      else location.reload();
    }, 300);
  };
  canvas.addEventListener('webglcontextlost', onContextLost);
  bookCanvas.addEventListener('webglcontextlost', onContextLost);
  const book = createDiaryBook({ scene: bookScene, cam: dieCam, dom: canvas, sound: (n) => sfx.play(n), halfW: () => hudHalfW });
  let pixScale = 3; // quantos pixels de tela tem um pixel do jogo (resize)
  // a cena da gema (DESIGN.md §69): na cena do livro, por cima do jogo
  const gemFx = makeGemScene({ scene: bookScene, cam: dieCam, book, sfx: (n) => sfx.play(n), px: () => pixScale / bookDpr() });

  let tool: Tool = 'die';
  let dieU = 0; // 0 = dado na mão principal, 1 = na auxiliar
  let soapU = 1;
  let chalkMode: ChalkMode = 'draw';
  const setTool = (t: Tool) => {
    if (tool === t || (t === 'chalk' && !hasChalk)) return;
    tool = t;
    sfx.play('swap');
    brush.active = false;
    chalk.beginStroke();
    opts.onTool?.(tool);
  };
  const swapTool = () => {
    if (!hasDie || !hasChalk) return; // sem giz (ou sem dado) não há o que trocar
    setTool(tool === 'die' ? 'chalk' : 'die');
  };

  const chalk = new Chalk();
  scene.add(chalk.mesh);
  const ray = new THREE.Raycaster();
  const ndc0 = new THREE.Vector2(0, 0);
  const brush = { active: false, erase: false, id: -1, ndc: new THREE.Vector2(0, 0), mouse: false };
  const nrm = new THREE.Vector3();
  let eraseArmed = 0;

  // risca (ou apaga) onde o NDC aponta
  const paintAt = (ndc: THREE.Vector2, erase: boolean) => {
    camera.updateMatrixWorld();
    ray.setFromCamera(ndc, camera);
    ray.far = 4.5;
    const hit = ray.intersectObjects(nearSurfaces(), false).find((h) => !h.object.userData.aimOnly); // (a mira invisível do braseiro não leva giz)
    if (!hit || !hit.face) {
      chalk.beginStroke();
      return;
    }
    nrm.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
    if (nrm.dot(ray.ray.direction) > 0) nrm.negate(); // sempre de frente pra quem olha
    if (erase) chalk.erase(hit.point, 0.1);
    else chalk.add(hit.point, nrm, hit.object.id);
  };

  const clearChalk = () => {
    if (chalk.count === 0) {
      caption(T('Nada pra apagar', 'Nothing to erase', 'Nada que borrar'), T('Não há marcas de giz nesta sala.', 'There are no chalk marks in this room.', 'No hay marcas de tiza en esta sala.'), '#cfc6e8');
      return;
    }
    if (eraseArmed <= 0) {
      eraseArmed = 2;
      caption(T('Apagar tudo?', 'Erase everything?', '¿Borrar todo?'), T('Aperte de novo para confirmar.', 'Press again to confirm.', 'Pulsa otra vez para confirmar.'), '#ff9aa8');
      return;
    }
    eraseArmed = 0;
    sfx.play('sweep');
    chalk.clear();
    soapKick = 1;
    caption(T('Giz apagado', 'Chalk erased', 'Tiza borrada'), T('A sala está limpa.', 'The room is clean.', 'La sala está limpia.'), '#cfc6e8');
  };

  // ── regras físicas ──────────────────────────────────────────────────────
  // Cada face muda como o dado se comporta ao ser arremessado.
  const PHYS: Record<number, { speed: number; up: number; g: number; e: number; fr: number }> = {
    1: { speed: 11, up: 0.14, g: 14, e: 0.9, fr: 0.5 }, // Ricochete: leve e saltitante
    2: { speed: 6.5, up: 0.1, g: 30, e: 0.12, fr: 7 }, // Peso: cai e fica
    3: { speed: 8.5, up: 0.12, g: 16, e: 0.5, fr: 2.5 }, // Fogo: meio-termo
  };
  const R = 0.22;
  let dieRoll = 0;
  let dieState: DieState = 'hand';
  const dieP = new THREE.Vector3();
  const dieV = new THREE.Vector3();
  const dieW = new THREE.Vector3();
  let restTimer = 0;
  let restReturn = 0;
  let handPop = 0;
  const restQ = new THREE.Quaternion();
  let landQ: THREE.Quaternion | null = null; // abertura: a posição em que o dado que o Escrivão soltou vai PARAR (já com a face certa para cima)
  const tmpC = new THREE.Vector3();
  const tmpN = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const tmpAxis = new THREE.Vector3();
  const fwdV = new THREE.Vector3();
  const rightV = new THREE.Vector3();
  const gN = new THREE.Vector3();

  const caption = (title: Text, sub: Text, color: string, kind?: 'room') => opts.onCaption?.(tx(title), tx(sub), color, kind); // (os três idiomas: src/i18n.ts)

  // ── jogador ─────────────────────────────────────────────────────────────
  const EYE = 1.6;
  const pos = new THREE.Vector3(0, EYE, 0); // olhos
  let feetY = 0;
  let vy = 0;
  let landKick = 0;
  // o chão tremendo (ctx.shake): força, segundos que faltam e quanto prende o passo
  let shakeK = 0;
  let shakeT = 0;
  let shakeHold = 0;
  const moveVel = new THREE.Vector3(); // velocidade horizontal (m/s)

  // ── mundo: as salas ficam lado a lado, ligadas por corredores abertos ───
  // Cada sala é construída em coordenadas próprias e posta no mundo por um `Place` (posição + giro em quartos de volta; place.ts, DESIGN.md §73)
  // pra que o corredor da porta de uma desemboque na entrada da próxima: nada de carregar. Toda conversão sala <-> mundo passa por toW/toL.
  const rooms: Room[] = [];
  const places: Place[] = [];
  const toW = (i: number, v: THREE.Vector3, out: THREE.Vector3 = v) => places[i].toWorld(v, out);
  const toL = (i: number, v: THREE.Vector3, out: THREE.Vector3 = v) => places[i].toLocal(v, out);
  const insN = new THREE.Vector3();
  const nrmW = (i: number, n: THREE.Vector3) => places[i].dirToWorld(n, insN); // normal (da sala) -> mundo
  const wtmp = new THREE.Vector3();
  let curRoom = 0;
  // cenas: quem "segura" o jogador (freeze), o giro suave da câmera (lookAt), a cena de acordar e o dado queimando
  let holds = 0;
  // o jogador começa SEM NADA nas mãos: o dado e o giz são achados (progresso salvo)
  let hasDie = progress.has('dado');
  // o GIZ só existe a partir do capítulo 2 (DIRECAO_DE_ARTE.md §4.9): no capítulo 1 ele não aparece nem em saves antigos; só na sala de teste e
  // com o capítulo 2 (`?cap2=1`: o giz da cena da s9 continua na mão ao voltar ao jogo salvo, e o Arquivo Alto o pede, §136)
  const CHALK_OK = LAB || CAP2;
  let hasChalk = CHALK_OK && progress.has('giz');

  let camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number } = null;
  let intro: null | { ph: number; t: number } = null;
  let burn: null | { t: number; dur: number } = null;
  let dropWatch: { t: number; cb: () => void } | null = null; // esperando o dado que caiu do poço parar no chão
  // ── abertura (DESIGN.md §32–33): o barulho no poço, o jogador desconfia, ANDA até o poço e olha para cima; CORTE para fora: o Escrivão chega
  // andando à boca do poço e se debruça; de baixo, ele fala; de lado, tira o dado de dentro do manto; close na mão; ele solta; a câmera desce
  // POR BAIXO do dado que cai; o dado bate no chão; olhando de novo, ele sumiu; a câmera volta para a frente e a cena fica travada até pegar o dado ──
  let pinned = false; // cena travada esperando uma ação: não anda nem olha, mas interage
  let autoWalk: null | { x: number; z: number; speed: number } = null; // o personagem anda sozinho (cena) até um ponto fixo
  let fovCine = 0; // > 0: campo de visão da cena (zoom)
  let cineCam: null | { pos: THREE.Vector3; look: THREE.Vector3 } = null; // câmera de cinema, solta do jogador
  let scribeDrop: null | { ph: number; t: number; done: () => void; thrown: boolean; pose: ScribePose; yaw: number; arrived: boolean; leanT?: number } = null;
  let topScribe: ReturnType<typeof makeScribeRig> | null = null;
  void preloadScribeRig(); // o Escrivão animado (DESIGN.md §70) começa a baixar já: a cena do poço vem logo
  let scribeDie: THREE.Object3D | null = null;
  const outdoor = new THREE.DirectionalLight(0xd8dcf4, 0); // luz da madrugada lá fora (só acesa nos planos de fora)
  scene.add(outdoor, outdoor.target);
  const shaftWorld = () => toW(0, rooms[0].shaft!.clone().setY(rooms[0].shaft!.y - 2.5)); // centro do furo no TETO
  const wellWorld = () => toW(0, rooms[0].wellTop!.clone()); // a boca do poço, lá fora (nível do chão do pátio)
  const scribeHand = new THREE.Vector3();
  const sPos = new THREE.Vector3();
  const scribeLook = new THREE.Vector3();
  const tmpV = new THREE.Vector3();
  const DIE_IN_HAND = 0.22;
  const SCRIBE_FROM = new THREE.Vector3(-3.9, 0, 4.2); // de onde ele vem (atrás da mureta), relativo à boca do poço: de dentro da neblina (DESIGN.md §99)
  const RIM_OUT = 1.63; // raio de fora da mureta do poço (vestibulo.ts: SHAFT.r + 0,43)
  const SCRIBE_AT = new THREE.Vector3(0, 0, RIM_OUT + 0.12); // encostado na mureta: abaixo da borda o pano se achata contra ela (`press`)
  // uma conversa do dado em várias frases, uma depois da outra; devolve a duração total (ms, até o balão sumir)
  const talkSeq = (lines: { glyphs: string[]; pic?: string; joy?: boolean }[], o?: { delay?: number; gap?: number }) => {
    let at = (o?.delay ?? 0) * 1000;
    const gap = (o?.gap ?? 1.7) * 1000; // respiro entre uma frase e a seguinte (a anterior fica à vista, completa)
    lines.forEach((l, i) => {
      saySay(l.glyphs, { pic: l.pic, joy: l.joy, delay: at / 1000 });
      at += 150 + lineMs(l.glyphs, !!l.pic) + (i < lines.length - 1 ? gap : LINGER_MS);
    });
    return at - (o?.delay ?? 0) * 1000;
  };
  // ── A ABERTURA (engine/opening.ts) ──
  let wakeHop = 0;
  let wakeHopV = 0;
  const { endWorldRosto, startScribeDrop, updateScribeDrop } = createOpening(cx);
  let dieCine = 0; // 0 = dado na mão de sempre, 1 = dado no centro da tela (cena)
  let dieCineTarget = 0;
  // a pergunta do dado (quizTick): fase, tremor na mão, freio do jogador e o corpo do dado na cena (pulo, balanço, cabeça baixa)
  let quizPh: 'idle' | 'shake' | 'rise' | 'glyph' | 'say' | 'ask' | 'react' = 'idle';
  let quizShake = 0;
  let walkK = 1;
  let cineHop = 0;
  let cineHopV = 0;
  let cineWig = 0;
  let cineDroop = 0;
  let pickup: (() => void) | null = null; // chamado quando o dado caído chega na mão
  let dieRoom = 0; // sala onde o dado está (a posição dieP é local a ela)
  let gems = 0;
  let complete = false;
  const announced = new Set<number>();
  const FAR = new THREE.Vector3(0, -99, 0);

  // de que lado (-1 esquerda .. 1 direita) está um ponto do mundo, para quem olha na direção `yaw` (som espacial: fogo, gotas, a escrita)
  const panOf = (wx: number, wz: number) => {
    const dx = wx - pos.x;
    const dz = wz - pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.3) return 0;
    return Math.max(-1, Math.min(1, (dx * Math.cos(yaw) - dz * Math.sin(yaw)) / d)) * Math.min(1, d / 1.5);
  };

  // ── O CONTEXTO DAS SALAS (engine/roomctx.ts) ──
  let heldPiece: number[] = [];
  const { solvedWas, solvedRang, solveWatch, makeCtx } = createRoomCtx(cx);

  // ── O MUNDO (engine/world.ts) ──
  const { bounds, dripUpd, connectors, portals, connectorAt, buildWorld, realWorld, exitOf, entryOf, inExitCorridor, roomAt, activeRooms, updateWorld, culledRooms, setCulled, applyActive, nearSurfaces } = createWorld(cx);

  // ── O MOTOR DE LUZ (engine/lights.ts) ──
  let budget = BUDGET.alta;
  let shadowCfg = SHADOWS.altas;
  let slots: Slot[] = [];
  let sslots: (Slot & { fresh: boolean; lastBody: THREE.Vector3; lastDie: THREE.Vector3 })[] = [];
  let shadowsDirty = false;
  const { buildLightPools, updateLights } = createLights(cx);

  // o dado caído no chão da 1ª sala (antes de o jogador pegá-lo)
  const layDie = () => {
    const lie = rooms[0]?.dieLie;
    if (!lie) {
      hasDie = true; // sala sem dado caído: não deixa o jogo sem dado
      return false;
    }
    dieRoom = 0;
    dieP.set(lie.x, lie.y + R, lie.z);
    dieV.set(0, 0, 0);
    dieW.set(0, 0, 0);
    restQ.setFromEuler(new THREE.Euler(-Math.PI / 2 + 0.35, 0.9, 0.2));
    toW(0, dieP, worldDie.position);
    worldDie.quaternion.copy(restQ);
    worldModel.scale.setScalar(0.42);
    // o dado SÓ está no chão depois de ter caído do poço (cena da porta trancada, `ctx.dropDie`); antes disso a sala não tem dado
    worldDie.visible = progress.has('caiu');
    thrownFace = 3;
    dieState = 'rest';
    restReturn = 0;
    return true;
  };
  const resetDie = () => {
    if (!hasDie && layDie()) return;
    dieState = 'hand';
    worldDie.visible = false;
    worldModel.scale.setScalar(0.42);
    dieV.set(0, 0, 0);
    handPop = 1;
  };

  // põe o jogador no ponto de início de uma sala
  const spawnIn = (i: number) => {
    const r = rooms[i];
    toW(i, r.start, pos);
    feetY = pos.y;
    pos.y = feetY + EYE;
    yaw = r.startYaw + places[i].yaw;
    pitch = -0.04;
    vy = 0;
    moveVel.set(0, 0, 0);
    brush.active = false;
    curRoom = i;
    dieRoom = i;
    resetDie();
    applyActive();
  };

  // luz, névoa e clima acompanham a sala onde o jogador está (suave, sem corte)
  const fogC = new THREE.Color();
  const ambC = new THREE.Color();
  // A Casa "acorda" conforme a história avança (marcos em src/story/progress.ts): a luz esquenta e
  // clareia aos poucos, a névoa recua e a cal das inscrições passa a brilhar.
  const WARM_FOG = new THREE.Color('#1c100c');
  const WARM_AMB = new THREE.Color(0xffc890);
  let stageK = progress.stage(); // suavizado: a mudança acontece ao longo de alguns segundos
  let inscGlow = 0;
  let outsideAtmo = false; // abertura: os planos de FORA do poço têm o próprio ar (névoa pálida da madrugada, mais luz)
  const blendAtmosphere = (dt: number, snap = false) => {
    if (outsideAtmo) {
      const f = scene.fog as THREE.Fog;
      // A NEBLINA (pedido do Pedro, DESIGN.md §99): clara e fechada, como em Silent Hill. A 8 m já não se vê nada: nem ruína, nem torre, nem
      // horizonte. O Escrivão sai dela primeiro como sombra. (A cor é a mesma do pé do céu, em vestibulo.ts)
      f.color.set('#8e8c9e');
      f.near = 0.8;
      f.far = 8.5;
      ambient.color.setHex(0xa8a6c4);
      ambient.intensity = 1.3;
      fogColor = '#' + f.color.getHexString();
      postMat.uniforms.uEdgeFog.value.set(f.near + 1, f.far * 0.85, 1);
      return;
    }
    postMat.uniforms.uEdgeFog.value.z = 0;
    const r = rooms[curRoom];
    const k = snap ? 1 : 1 - Math.exp(-dt * 2.2);
    stageK += (progress.stage() - stageK) * (snap ? 1 : Math.min(1, dt * 0.35));
    const sf = stageK / MAX_STAGE;
    fogC.set(r.fog.color).lerp(WARM_FOG, sf * 0.3);
    const f = scene.fog as THREE.Fog;
    f.color.lerp(fogC, k);
    f.near += (r.fog.near - f.near) * k;
    f.far += (r.fog.far + 3.5 * sf - f.far) * k;
    ambC.setHex(r.ambient.color).lerp(WARM_AMB, sf * 0.3);
    ambient.color.lerp(ambC, k);
    ambient.intensity += (r.ambient.intensity * (1 + 0.22 * sf) - ambient.intensity) * k;
    fogColor = '#' + f.color.getHexString();
  };

  // ── A LEITURA (engine/reading.ts) ──
  const { lookDir, toIns, readInscriptions } = createReading(cx);

  // ── movimento e colisão do dado ─────────────────────────────────────────
  const collideBox = (b: BoxT, e: number): THREE.Vector3 | null => {
    tmpC.set(clamp(dieP.x, b.min.x, b.max.x), clamp(dieP.y, b.min.y, b.max.y), clamp(dieP.z, b.min.z, b.max.z));
    tmpN.subVectors(dieP, tmpC);
    const d2 = tmpN.lengthSq();
    if (d2 >= R * R) return null;
    let pen: number;
    if (d2 > 1e-10) {
      const d = Math.sqrt(d2);
      tmpN.divideScalar(d);
      pen = R - d;
    } else {
      // centro dentro da caixa: empurra pelo eixo de menor penetração
      const opts6: [number, number, number, number][] = [
        [dieP.x - b.min.x, -1, 0, 0],
        [b.max.x - dieP.x, 1, 0, 0],
        [dieP.y - b.min.y, 0, -1, 0],
        [b.max.y - dieP.y, 0, 1, 0],
        [dieP.z - b.min.z, 0, 0, -1],
        [b.max.z - dieP.z, 0, 0, 1],
      ];
      opts6.sort((p, q) => p[0] - q[0]);
      tmpN.set(opts6[0][1], opts6[0][2], opts6[0][3]);
      pen = opts6[0][0] + R;
    }
    dieP.addScaledVector(tmpN, pen);
    const vn = dieV.dot(tmpN);
    if (vn < 0) dieV.addScaledVector(tmpN, -(1 + e) * vn);
    return tmpN;
  };

  const puffWarm = new THREE.Color(0.3, 0.24, 0.18); // (um tanto da luz quente das chamas, que a ambiente não conta)
  const puffN = new THREE.Vector3();
  const puffAt = new THREE.Vector3();
  let emberAcc = 0;
  const stepDie = (dt: number) => {
    const ph = PHYS[thrownFace] ?? PHYS[1];
    dieV.y -= ph.g * dt;
    dieP.addScaledVector(dieV, dt);
    const vx0 = dieV.x;
    const vy0 = dieV.y;
    const vz0 = dieV.z;
    let ground = false;
    let flat = true;
    // chão (plano ou rampa)
    const room = rooms[dieRoom];
    const fy = room.dieFloor(dieP.x, dieP.z) + R;
    if (dieP.y < fy) {
      const eps = 0.05;
      const gx = (room.dieFloor(dieP.x + eps, dieP.z) - room.dieFloor(dieP.x - eps, dieP.z)) / (2 * eps);
      const gz = (room.dieFloor(dieP.x, dieP.z + eps) - room.dieFloor(dieP.x, dieP.z - eps)) / (2 * eps);
      gN.set(-gx, 1, -gz).normalize();
      dieP.y = fy;
      const vn = dieV.dot(gN);
      if (vn < 0) dieV.addScaledVector(gN, -(1 + ph.e) * vn);
      ground = true;
      flat = gN.y > 0.98;
    }
    room.clampDie(dieP, dieV, ph.e, R);
    for (const b of room.boxes) {
      const n = collideBox(b, ph.e);
      if (n && n.y > 0.7) ground = true;
    }
    const imp = Math.hypot(dieV.x - vx0, dieV.y - vy0, dieV.z - vz0);
    sfx.bounce(imp);
    // a pancada levanta poeira (DESIGN.md §100): no ponto do toque, espalhando rente à superfície. A normal é a direção do tranco
    if (imp > 1.7) {
      puffN.set(dieV.x - vx0, dieV.y - vy0, dieV.z - vz0).divideScalar(imp);
      puffAt.copy(dieP).addScaledVector(puffN, -R);
      toW(dieRoom, puffN.add(puffAt), puffN);
      toW(dieRoom, puffAt);
      puffs.hit(puffAt, puffN.sub(puffAt).normalize(), Math.min(1, (imp - 1.7) / 6));
    }
    // o dado de Fogo deixa brasas para trás no voo
    if (thrownFace === 3 && (emberAcc += dt) > 0.034) {
      emberAcc = 0;
      toW(dieRoom, dieP, puffAt);
      puffs.ember(puffAt, dieV);
    }
    if (ground) {
      const k = Math.exp(-ph.fr * dt);
      dieV.x *= k;
      dieV.z *= k;
      if (flat && Math.abs(dieV.y) < 0.6) dieV.y = 0;
      dieW.set(dieV.z, 0, -dieV.x).divideScalar(R * 1.6); // rola no chão
    }
    dieRoll = ground && flat ? Math.min(1, Math.hypot(dieV.x, dieV.z) / 6) : 0;
    if (ground && dieV.length() < 0.45) restTimer += dt;
    else restTimer = 0;
    if (restTimer > 0.2) {
      dieState = 'rest';
      dieV.set(0, 0, 0);
      restReturn = 0;
      if (landQ) {
        restQ.copy(landQ); // o dado da abertura já chegou assim: nada de se debater no chão
        landQ = null;
      } else {
        const yawQ = tmpQ.setFromAxisAngle(tmpAxis.set(0, 1, 0), Math.random() * Math.PI * 2);
        restQ.copy(yawQ).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0))).multiply(faceQ(thrownFace));
      }
      room.onDieRest?.();
      sfx.play('rest');
      dieRoll = 0;
    }
  };

  // onde fica o dado na mão (em coordenadas do mundo): por aqui ele sai e volta
  const handWorld = (out: THREE.Vector3) => {
    camera.updateMatrixWorld();
    camera.getWorldDirection(fwdV);
    rightV.set(Math.cos(yaw), 0, -Math.sin(yaw));
    return out.copy(camera.position).addScaledVector(fwdV, 0.6).addScaledVector(rightV, 0.3).setY(camera.position.y - 0.26);
  };
  const animFrom = new THREE.Vector3();
  const animTo = new THREE.Vector3();
  let animT = 0;

  // recolher: o dado voa de volta até a mão (em vez de sumir)
  const recall = () => {
    if (dieState === 'hand' || dieState === 'returning' || dieState === 'placing') return;
    animFrom.copy(worldDie.position);
    animT = 0;
    dieState = 'returning';
    sfx.play('recall');
  };

  // vira a câmera suavemente para um ponto do MUNDO (o `ctx.lookAt` das salas faz o mesmo com um ponto da sala)
  const lookAtWorld = (gp: THREE.Vector3, dur: number) => {
    const wx = gp.x - pos.x;
    const wy = gp.y - pos.y;
    const wz = gp.z - pos.z;
    const y1 = Math.atan2(-wx, -wz);
    const dy = Math.atan2(Math.sin(y1 - yaw), Math.cos(y1 - yaw)); // caminho mais curto
    camTween = { y0: yaw, p0: pitch, y1: yaw + dy, p1: clamp(Math.atan2(wy, Math.hypot(wx, wz)), -1.0, 1.0), t: 0, dur };
  };

  // ── O ALTAR (DESIGN.md §77): o dado sai da mão, para na boca de um nicho da parede, vira para o jogador a face ainda selada e entra DEVAGAR;
  // a pedra fecha, a luz acende lá dentro (o marco que libera a face nova), a pedra abre e ele sai com a face nova virada para o jogador e volta
  // para a mão. Uma vez só no jogo, sem pular. A SALA anima a pedra pelas fases (`onPhase`); o motor cuida do dado, da câmera e do som. ──
  const AL = { fly: 0.9, turn: 1.8, inEnd: 4.4, shut: 4.6, shutHit: 5.2, glow: 6.1, open: 8.6, out: 9.2, outEnd: 10.0, back: 11.2 };
  let altar: null | {
    t: number;
    room: number;
    at: THREE.Vector3; // o fundo do nicho (local)
    mouth: THREE.Vector3; // a boca do nicho, um palmo para fora (local)
    q: THREE.Quaternion; // a face `face` virada para fora da parede (para o jogador)
    flag: Flag;
    face: number;
    on: (p: AltarPhase) => void;
    fired: Set<string>;
  } = null;
  const altarFrom = new THREE.Vector3();
  const startAltar = (room: number, o: Parameters<Ctx['altar']>[0]) => {
    if (altar || dieState !== 'hand' || !hasDie || busy()) return false;
    const nW = places[room].dirToWorld(o.n.clone().setY(0)).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), nW).multiply(faceQ(o.face));
    altar = { t: 0, room, at: o.at.clone(), mouth: o.at.clone().addScaledVector(o.n, 0.75), q, flag: o.flag, face: o.face, on: o.onPhase, fired: new Set() };
    if (tool !== 'die') setTool('die');
    endSketch();
    dieRoom = room;
    thrownFace = o.face; // (a face que brilha mais no dado lá fora: a que vai mudar)
    dieThrown = false;
    updateMats();
    handWorld(altarFrom);
    worldDie.position.copy(altarFrom);
    worldDie.quaternion.setFromAxisAngle(tmpAxis.set(0, 1, 0), yaw);
    worldModel.scale.setScalar(0.3);
    worldDie.visible = true;
    dieV.set(0, 0, 0);
    dieW.set(0, 0, 0);
    dieState = 'placing';
    holds++;
    ui.setBars(true);
    lookAtWorld(toW(room, o.at.clone().addScaledVector(o.n, 0.25)), 1.1);
    sfx.play('throw', 0.35);
    o.onPhase('in');
    return true;
  };
  const altarTick = (dt: number) => {
    const a = altar!;
    a.t += dt;
    const t = a.t;
    const once = (k: string, at: number, f: () => void) => {
      if (t >= at && !a.fired.has(k)) {
        a.fired.add(k);
        f();
      }
    };
    const ease = (u: number) => u * u * (3 - 2 * u);
    if (dieState === 'placing') {
      if (t < AL.fly) {
        // da mão até a boca do nicho, num arco curto
        const u = t / AL.fly;
        handWorld(altarFrom);
        worldDie.position.lerpVectors(altarFrom, toW(a.room, tmpV.copy(a.mouth)), ease(u));
        worldDie.position.y += Math.sin(Math.PI * u) * 0.22;
        worldModel.scale.setScalar(0.3 + 0.12 * ease(u));
        worldDie.quaternion.slerp(a.q, 1 - Math.exp(-dt * 3.5));
      } else if (t < AL.turn) {
        // para na boca, de frente, respirando: a face ainda selada virada para o jogador
        toW(a.room, worldDie.position.copy(a.mouth));
        worldDie.position.y += Math.sin((t - AL.fly) * 5) * 0.012;
        worldModel.scale.setScalar(0.42);
        worldDie.quaternion.slerp(a.q, 1 - Math.exp(-dt * 6));
      } else if (t < AL.out) {
        // entra devagar (2,6 s) e fica lá dentro
        const u = Math.min(1, (t - AL.turn) / (AL.inEnd - AL.turn));
        toW(a.room, worldDie.position.lerpVectors(a.mouth, a.at, ease(u)));
        worldDie.quaternion.copy(a.q);
      } else if (t < AL.outEnd) {
        // sai, já com a face nova virada para o jogador
        const u = (t - AL.out) / (AL.outEnd - AL.out);
        toW(a.room, worldDie.position.lerpVectors(a.at, a.mouth, 1 - (1 - u) * (1 - u)));
        worldDie.quaternion.copy(a.q);
      } else if (t < AL.back) {
        // um instante na boca, um pouco mais alto, brilhando
        toW(a.room, worldDie.position.copy(a.mouth));
        worldDie.position.y += 0.05 * Math.min(1, (t - AL.outEnd) * 3) + Math.sin((t - AL.outEnd) * 4) * 0.015;
        worldDie.quaternion.copy(a.q);
      } else {
        // volta para a mão como sempre (o recolher)
        animFrom.copy(worldDie.position);
        animT = 0;
        dieState = 'returning';
        sfx.play('recall');
      }
      toL(a.room, worldDie.position, dieP);
    }
    // o dado brilha quando sai (a face nova), e o brilho assenta até a mão
    talkGlow = t > AL.open ? Math.max(0, 1 - (t - AL.open) / 3.2) : 0;
    once('slide', AL.turn, () => sfx.play('altarSlide'));
    once('shut', AL.shut, () => a.on('shut'));
    once('shutHit', AL.shutHit, () => sfx.play('altarShut'));
    once('glow', AL.glow, () => {
      progress.set(a.flag); // a face nova (story/progress.ts): o dado lá dentro já volta com ela
      sfx.play('altarGlow');
      a.on('glow');
    });
    once('open', AL.open, () => {
      sfx.play('altarOpen');
      a.on('open');
    });
    once('out', AL.out, () => a.on('out'));
    if (t > AL.back && dieState === 'hand') {
      altar = null;
      holds = Math.max(0, holds - 1);
      ui.setBars(false);
      talkGlow = 0;
      selectFace(a.face); // a face nova na mão, com a legenda dela
      life.react('joy');
      saveIn = Math.min(saveIn, 1.5);
      a.on('done');
    }
  };

  // ── A PASSAGEM ENTRE CAPÍTULOS (engine/passage.ts) ──
  let passage: null | { t: number; fired: Set<string>; end: number; mode: 'fim' | 'desce'; ph: PassPhase; t0: number; room: number; i: number; iMeio: number } = null;
  let passRoll = 0;
  let lateAnnounce = -1; // (a sala cuja tira do nome ficou para depois da passagem)
  const { startPassage, passageTick, passageSkippable, skipPassage } = createPassage(cx);
  // nas CENAS o jogador não olha em volta (a câmera é da cena) e a mira some: abertura, o dado falando no centro, cenas travadas, o caderno achado
  const lookLocked = () => pinned || holds > 0 || intro !== null || camTween !== null || dieCine > 0.5 || ui.bookCall() || gemFx.active() || altar !== null || passage !== null;
  let cineWas: boolean | null = null; // (null: avisa a interface já no 1º quadro)
  let skipWas: boolean | null = null;
  const busy = () => complete || ui.blocked() || book.isOut() || holds > 0 || intro !== null || burn !== null || gemFx.active() || altar !== null; // fim de jogo, conversa ou diário (inclusive o livro subindo/descendo): o jogador fica parado

  // ── marcos da história ──
  const onMilestone = (f: Flag) => {
    void f; // (por enquanto os marcos só mudam a luz e a cal; faces novas chegam bem depois)
  };

  // ── dado queimando (acender com o Fogo): ~1,5 s, câmera parada, qualquer toque pula o resto ──
  const BURN_FIRST = 1.5;
  const BURN_AGAIN = 0.3;
  const burnFrames = flameFrames();
  const burnSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: burnFrames[0], fog: false, alphaTest: 0.4, depthWrite: false }));
  burnSprite.visible = false;
  scene.add(burnSprite);
  let skipScene = false;
  const startBurn = (first: boolean) => {
    if (burn || (dieState !== 'flying' && dieState !== 'rest')) return;
    if (dieState === 'flying') {
      restQ.copy(worldDie.quaternion);
      dieState = 'rest';
    }
    dieV.set(0, 0, 0);
    dieW.set(0, 0, 0);
    restReturn = 0;
    burn = { t: 0, dur: first ? BURN_FIRST : BURN_AGAIN };
    skipScene = false;
  };
  const endBurn = () => {
    burn = null;
    burnHeat = 0;
    burnSprite.visible = false;
    for (const m of dieMats) {
      m.emissive.setHex(0xffffff);
      m.color.setScalar(1);
    }
    resetDie(); // o dado renasce na mão
    handPop = 1.6;
    sfx.play('catch');
  };
  const updateBurn = (dt: number, time: number) => {
    if (!burn) return;
    burn.t += dt * (skipScene ? 5 : 1);
    const u = Math.min(1, burn.t / burn.dur);
    // 0–0.25: a chama sobe; 0.25–0.7: o dado esquenta e escurece; 0.7–1: vira brasa e some
    const grow = u < 0.25 ? u / 0.25 : u < 0.7 ? 1 : Math.max(0, 1 - (u - 0.7) / 0.3);
    burnHeat = u < 0.6 ? u / 0.6 : Math.max(0, 1 - (u - 0.6) / 0.4) * 1;
    const char = clamp((u - 0.35) / 0.4, 0, 1);
    for (const m of dieMats) {
      m.emissive.setRGB(1, 1 - 0.5 * burnHeat, 1 - 0.85 * burnHeat);
      m.color.setScalar(1 - 0.7 * char);
    }
    worldDie.visible = true;
    const shrink = u > 0.7 ? 1 - ((u - 0.7) / 0.3) * 0.92 : 1;
    worldModel.scale.setScalar(0.42 * shrink);
    worldDie.position.x += Math.sin(time * 60) * 0.004 * burnHeat;
    burnSprite.visible = grow > 0.02;
    burnSprite.position.copy(worldDie.position);
    burnSprite.position.y += 0.2 + 0.12 * grow;
    burnSprite.scale.set(0.2 + 0.85 * grow, 0.16 + 0.72 * grow, 1);
    burnSprite.material.map = burnFrames[Math.floor(time * 14) % burnFrames.length];
    if (u >= 1) endBurn();
  };

  // ── cena de acordar (só na primeira vez): escuro, o corpo no chão, o poço de luz no teto ──
  const introEase = (u: number) => u * u * (3 - 2 * u);
  let introDrop = 0; // quanto a câmera está abaixo dos olhos (deitado)
  let introRoll = 0;
  const INTRO_LINES = {
    lying: [
      { who: 'thought' as const, text: T('Dói tudo.', 'Everything hurts.', 'Me duele todo.') },
      { who: 'thought' as const, text: T('Caí? Ou me jogaram?', 'Did I fall? Or was I thrown?', '¿Me caí? ¿O me tiraron?') },
    ],
    shaft: [
      { who: 'thought' as const, text: T('Luz, lá em cima. Alto demais.', 'Light, up there. Too high.', 'Luz, allá arriba. Demasiado alto.') },
      { who: 'thought' as const, text: T('Preciso de uma porta.', 'I need a door.', 'Necesito una puerta.') },
    ],
  };
  const startIntro = () => {
    intro = { ph: 0, t: 0 };
    introDrop = 1.25;
    introRoll = 0.34;
    fadeQuad.visible = true;
    fadeMat.opacity = 1;
    yaw = rooms[0].startYaw + 0.55;
    pitch = -0.42;
  };
  // o ponto de onde cada fase do giro parte (e o ponto onde ele pára)
  let introY0 = 0;
  let introP0 = 0;
  let introY1 = 0;
  let introP1 = 0;
  const updateIntro = (dt: number) => {
    if (!intro) return;
    intro.t += dt;
    const I = intro;
    const sy = rooms[0].startYaw;
    if (I.ph === 0 || I.ph === 1) {
      yaw = sy + 0.55;
      pitch = -0.42;
      introDrop = 1.25 + Math.sin(I.t * 1.5) * 0.012;
      introRoll = 0.34 + Math.sin(I.t * 0.9) * 0.02;
    }
    if (I.ph === 0) {
      // preto, um baque, e a vista volta devagar
      if (I.t > 0.5 && I.t - dt <= 0.5) sfx.play('rest');
      fadeMat.opacity = 1 - introEase(clamp((I.t - 0.8) / 2.4, 0, 1));
      if (I.t > 3.6) {
        fadeQuad.visible = false;
        I.ph = 1;
        I.t = 0;
        dialogue.say(INTRO_LINES.lying, {
          block: true,
          onEnd: () => {
            if (!intro) return;
            intro.ph = 2;
            intro.t = 0;
            introY0 = yaw;
            introP0 = pitch;
          },
        });
      }
    } else if (I.ph === 2) {
      // levanta
      const u = introEase(clamp(I.t / 2.6, 0, 1));
      introDrop = 1.25 * (1 - u);
      introRoll = 0.34 * (1 - u);
      pitch = introP0 + (-0.04 - introP0) * u;
      yaw = introY0 + (sy - introY0) * u;
      if (I.t >= 2.6) {
        I.ph = 3;
        I.t = 0;
        introY0 = yaw;
        introP0 = pitch;
        // para onde olhar: o poço
        const sh = rooms[0].shaft;
        const w = sh ? toW(0, sh.clone()) : new THREE.Vector3(0, 8, -4);
        const y1 = Math.atan2(-(w.x - pos.x), -(w.z - pos.z));
        introY1 = introY0 + Math.atan2(Math.sin(y1 - introY0), Math.cos(y1 - introY0));
        introP1 = clamp(Math.atan2(w.y - (pos.y - 0.05), Math.hypot(w.x - pos.x, w.z - pos.z)), -0.2, 1.45);
      }
    } else if (I.ph === 3) {
      // olha o poço no teto
      const u = introEase(clamp(I.t / 1.8, 0, 1));
      yaw = introY0 + (introY1 - introY0) * u;
      pitch = introP0 + (introP1 - introP0) * u;
      if (I.t >= 1.8) {
        I.ph = 4;
        I.t = 0;
        dialogue.say(INTRO_LINES.shaft, {
          block: true,
          onEnd: () => {
            if (!intro) return;
            intro.ph = 5;
            intro.t = 0;
          },
        });
      }
    } else if (I.ph === 4) {
      yaw = introY1;
      pitch = introP1;
    } else if (I.ph === 5) {
      // baixa os olhos de volta: o jogo começa
      const u = introEase(clamp(I.t / 1.6, 0, 1));
      yaw = introY1 + (sy - introY1) * u;
      pitch = introP1 + (-0.04 - introP1) * u;
      if (I.t >= 1.6) {
        pitch = -0.04;
        yaw = sy;
        intro = null;
        introDrop = 0;
        introRoll = 0;
        progress.set('intro');
      }
    }
  };

  const throwDie = () => {
    if (dieState !== 'hand' || busy()) return;
    thrownFace = face;
    dieThrown = true;
    updateMats();
    const ph = PHYS[face] ?? PHYS[1];
    camera.getWorldDirection(fwdV);
    dieRoom = curRoom;
    handWorld(dieP);
    toL(dieRoom, dieP); // a posição (e a velocidade) do dado são locais à sala dele
    {
      // (enigmista, DESIGN.md §123) a mão fica 0,6 m à frente do olho: colado numa grade ou num muro, o dado nascia DO OUTRO LADO deles.
      // Agora ele sai do último ponto livre entre o olho e a mão (no espaço aberto, nada muda)
      const eyeL = toL(dieRoom, new THREE.Vector3().copy(camera.position));
      const q = new THREE.Vector3();
      const hit = (p: THREE.Vector3) => rooms[dieRoom].boxes.some((b) => (p.x - clamp(p.x, b.min.x, b.max.x)) ** 2 + (p.y - clamp(p.y, b.min.y, b.max.y)) ** 2 + (p.z - clamp(p.z, b.min.z, b.max.z)) ** 2 < R * R);
      let free = 0;
      for (let k = 1; k <= 12; k++) {
        q.lerpVectors(eyeL, dieP, k / 12);
        if (hit(q)) break;
        free = k / 12;
      }
      if (free < 1) dieP.copy(q.lerpVectors(eyeL, dieP, free));
    }
    dieV.copy(fwdV).multiplyScalar(ph.speed);
    dieV.y += ph.up * ph.speed;
    dieV.addScaledVector(moveVel, 0.6); // herda um pouco do movimento de quem arremessa
    places[dieRoom].dirToLocal(dieV);
    if (face === 3 && fireAimOn) {
      // MIRA DE FOGO: o dado vai até o ponto da frase realçada
      const v = arcTo(dieP, toL(dieRoom, fireAimPt, tmpV), ph.speed, ph.g);
      if (v) dieV.copy(v);
    }
    dieW.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
    toW(dieRoom, dieP, worldDie.position);
    worldModel.scale.setScalar(0.42);
    worldDie.visible = true;
    dieState = 'flying';
    restTimer = 0;
    sfx.play('throw');
  };

  // Posicionar: em vez de arremessar, o jogador coloca o dado com cuidado no ponto
  // que a mira aponta (alcance curto). Serve pra apertar placa e acender o braseiro
  // com precisão — mas o dado "posicionado" não pega segredos: pra eles
  // ainda é preciso arremessar (ricochete).
  const PLACE_RANGE = 3.2;
  const aimPoint = (): { p: THREE.Vector3; n: THREE.Vector3; room: number; obj: THREE.Object3D } | null => {
    camera.updateMatrixWorld();
    ray.setFromCamera(ndc0, camera);
    ray.far = PLACE_RANGE;
    const hit = ray.intersectObjects(nearSurfaces(), false)[0];
    if (!hit || !hit.face) return null;
    // só dá pra posicionar dentro do salão (não no corredor, que é só passagem)
    if (connectorAt(hit.point)) return null;
    const ri = roomAt(hit.point);
    const lp = toL(ri, hit.point, wtmp);
    if (lp.z < rooms[ri].doorZ - 0.1 || lp.z > rooms[ri].entranceZ - 0.15) return null; // (a própria porta conta: há portas que são lousas)
    if (inExitCorridor(rooms[ri], lp, 0.1)) return null;
    const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    if (n.dot(ray.ray.direction) > 0) n.negate();
    return { p: hit.point, n, room: ri, obj: hit.object };
  };
  const placeDie = () => {
    if (dieState !== 'hand' || busy()) return;
    const a = aimPoint();
    if (!a) {
      caption(T('Longe demais', 'Too far', 'Demasiado lejos'), '', '#cfc6e8');
      return;
    }
    thrownFace = face;
    dieThrown = false;
    updateMats();
    dieRoom = a.room;
    animTo.copy(a.p).addScaledVector(a.n, R + 0.02);
    // encaixe: perto de um braseiro/altar, o dado vai exatamente pro centro, em cima dele
    const ap = toL(a.room, a.p, wtmp);
    let best = 0.6; // tolerância vertical (m)
    for (const s of rooms[a.room].sockets ?? []) {
      const dh = Math.hypot(ap.x - s.x, ap.z - s.z);
      const dy = Math.abs(ap.y - s.y);
      if (dh <= s.r && dy < best) {
        best = dy;
        toW(a.room, animTo.set(s.x, s.y + R + 0.02, s.z));
      }
    }
    // a mira caiu no braseiro (o cilindro invisível do modelo 3D, em qualquer altura): o dado vai para cima da cesta
    const sk = a.obj.userData.socket as Socket | undefined;
    if (sk && sk.r > 0) toW(a.room, animTo.set(sk.x, sk.y + R + 0.02, sk.z));
    handWorld(animFrom);
    animT = 0;
    dieV.set(0, 0, 0);
    dieW.set(0, 0, 0);
    worldDie.position.copy(animFrom);
    worldModel.scale.setScalar(0.3);
    worldDie.quaternion.setFromAxisAngle(tmpAxis.set(0, 1, 0), Math.random() * Math.PI * 2);
    worldDie.visible = true;
    dieState = 'placing';
    sfx.play('throw', 0.4);
  };

  const place = () => {
    if (!hasDie || tool !== 'die') return;
    if (dieState === 'hand') placeDie();
    else recall();
  };

  const action = () => {
    if (interact()) return; // algo ao alcance (a porta, o giz no chão)? usa isso em vez de arremessar
    if (!hasDie || tool !== 'die') return;
    if (dieState === 'hand') throwDie();
    else recall();
  };

  const selectFace = (n: number) => {
    const f = FACES[n - 1];
    if (!f) return;
    if (!f.unlocked) {
      caption(`${n} · ?`, T('Selada.', 'Sealed.', 'Sellada.'), '#8f86a8');
      sfx.play('locked');
      return;
    }
    if (tool !== 'die') setTool('die');
    applyFace(n);
    sfx.play('face', n);
    caption(`${n} · ${tx(f.name)}`, f.desc, f.color);
  };
  const cycleFace = (dir: number) => {
    if (tool !== 'die') {
      setTool('die');
      return;
    }
    let n = face;
    for (let i = 0; i < 6; i++) {
      n = ((n - 1 + dir + 6) % 6) + 1;
      if (FACES[n - 1].unlocked) break;
    }
    selectFace(n);
  };

  // ── tamanho / proporção ─────────────────────────────────────────────────
  const soapBase = new THREE.Vector3(-0.4, -0.15, -1);
  let fovBase = 66;
  let handX = 0.44;
  let dieBaseY = -0.2;
  let dieScaleBase = 0.17;
  let dieLow = 0; // (0 a 1: o dado da mão baixando com o olhar para baixo, DESIGN.md §139.1)
  // vindos das CONFIGURAÇÕES (story/config.ts)
  let pixelSize: 'fino' | 'medio' | 'grosso' = 'medio';
  let fovH = 95;
  let sensMouse = 1;
  let sensTouch = 1;
  let invY = 1;
  let fpsCap = 0;
  let calmFx = false; // reduzir tremores e clarões
  let lastDraw = 0;
  let devNoHud = false; // (testes: capturas sem o dado da mão)
  let shadowsOn = true;
  let diaryWas = false;
  // A RESOLUÇÃO DINÂMICA DO CELULAR (DESIGN.md §144, pedido do Pedro): quando os quadros ficam lentos (abaixo de ~25 por segundo por 3 s),
  // o pixel do jogo fica um ponto de tela maior (no Pixel 7 deitado, de ~206 para ~137 linhas: o mesmo pixel art, mais graúdo); com folga
  // (acima de ~48 por segundo) por um tempo, volta. Se voltar e pesar de novo logo, espera o dobro antes de tentar outra vez. Só no celular
  // (toque), nunca no teste de desempenho; o caderno, a gema e as pausas não contam
  let dynStep = 0;
  let dynEma = 16;
  let dynT = 0;
  let dynWait = 8;
  let dynUpAt = -1e9;
  let dynPrev = 0;
  const DYN = COARSE && !new URLSearchParams(location.search).has('bench');
  const dynTick = (now: number, counting: boolean) => {
    const gap = dynPrev ? now - dynPrev : 16;
    dynPrev = now;
    if (!DYN || !counting) {
      dynT = 0;
      return;
    }
    dynEma += (Math.min(gap, 200) - dynEma) * 0.05;
    dynT += gap / 1000;
    if (dynStep < 1 && dynEma > 40 && dynT > 3) {
      dynStep++;
      dynT = 0;
      if (now - dynUpAt < 20000) dynWait = Math.min(120, dynWait * 2);
      resize();
    } else if (dynStep > 0 && dynEma < 21 && dynT > dynWait) {
      dynStep--;
      dynT = 0;
      dynUpAt = now;
      dynEma = 24;
      resize();
    }
  };
  const resize = () => {
    // Linhas na vertical: no celular ~200 (pixel bem visível); no PC e telas grandes, um meio-termo (~240 a 290): com 200 linhas num monitor
    // grande cada pixel virava um bloco de 5 a 7 e ficava difícil de entender; com 360 o pixel art sumia demais (pedidos do Pedro).
    const big = window.innerHeight >= 600;
    const pixelLines = big ? (pixelSize === 'fino' ? 360 : pixelSize === 'grosso' ? 200 : 280) : pixelSize === 'fino' ? 270 : pixelSize === 'grosso' ? 150 : 200;
    const scale = Math.max(2, Math.round(window.innerHeight / pixelLines)) + dynStep; // (+ a resolução dinâmica do celular, §144)
    pixScale = scale;
    const w = Math.max(64, Math.ceil(window.innerWidth / scale));
    const h = Math.max(64, Math.ceil(window.innerHeight / scale));
    renderer.setSize(w, h, false);
    rt.setSize(w, h);
    rtHud.setSize(w, h);
    rtSnap.setSize(w, h);
    if (rt.depthTexture) {
      rt.depthTexture.image.width = w;
      rt.depthTexture.image.height = h;
      rt.depthTexture.dispose();
    }
    postMat.uniforms.uRes.value.set(w, h);
    fxView.value = h;
    const aspect = w / h;
    const vFromH = (hDeg: number, a = aspect) => (2 * Math.atan(Math.tan((hDeg * Math.PI) / 360) / a) * 180) / Math.PI;
    // telas mais largas que 16:9 (ultrawide 21:9, 32:9) veem MAIS dos lados com a mesma altura de visão (o campo de visão escolhido vale para
    // 16:9). Antes o campo horizontal ficava fixo e, num monitor 3440×1440, a imagem parecia um "zoom": tudo grande e os pixels gordos.
    // (o horizontal não passa de ~125°, para não distorcer nas bordas)
    const aRef = Math.min(aspect, 16 / 9);
    fovBase = aspect >= 1 ? Math.min(66 * (fovH / 95), vFromH(fovH, aRef), vFromH(125)) : Math.min(100, Math.max(66, vFromH(82 * (fovH / 95))));
    camera.fov = fovBase;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    dieCam.aspect = aspect;
    dieCam.updateProjectionMatrix();
    const halfW = Math.tan((45 * Math.PI) / 360) * aspect;
    dieScaleBase = Math.min(0.235, halfW * 0.56);
    dieBaseY = aspect < 1 ? -0.1 : -0.14;
    handX = Math.min(halfW * 0.4, 0.47);
    hudHalfW = halfW;
    soapBase.set(-handX, dieBaseY + 0.02, -1);
  };
  resize();
  window.addEventListener('resize', resize);
  const applyConfig = () => {
    const c = configStore.get();
    sfx.setVolumes(c.volMaster / 10, c.volMusic / 10, c.volSfx / 10);
    postMat.uniforms.uBright.value = 1 + c.brightness * 0.07;
    postMat.uniforms.uBloom.value = c.quality === 'baixa' ? 0 : 1;
    postMat.uniforms.uGlowK.value = c.reduceFlash ? 0.08 : 0.16;
    if ((BUDGET[c.quality] ?? BUDGET.alta) !== budget || (SHADOWS[c.shadows] ?? SHADOWS.altas) !== shadowCfg) buildLightPools(c.quality, c.shadows);
    postMat.uniforms.uAO.value = COARSE && c.quality !== 'alta' ? 0 : shadowCfg.ao; // (no celular, a oclusão de ambiente só na qualidade alta, §144)
    // a luz principal da sala (a fresta, a chama do nicho): com sombra nas sombras médias e altas, num mapa do tamanho escolhido
    shadowsOn = shadowCfg.room > 0;
    rooms.forEach((r) => {
      const l = r.shadowLight;
      if (!l) return;
      if (l.castShadow !== shadowsOn) l.castShadow = shadowsOn;
      l.shadow.autoUpdate = false; // (o motor decide quando refazer: DESIGN.md §106)
      if (shadowsOn && l.shadow.mapSize.x !== shadowCfg.room) {
        l.shadow.mapSize.set(shadowCfg.room, shadowCfg.room);
        l.shadow.map?.dispose();
        l.shadow.map = null;
        l.shadow.needsUpdate = true;
      }
      l.shadow.radius = shadowCfg.radius;
    });
    pixelSize = c.pixel;
    fovH = c.fov;
    sensMouse = c.mouseSens / 5;
    sensTouch = c.touchSens / 5;
    invY = c.invertY ? -1 : 1;
    fpsCap = c.fpsCap;
    calmFx = c.reduceFlash;
    dbg.bob = !c.reduceMotion;
    dbg.flicker = !c.reduceMotion; // (reduzir movimento: a luz das chamas também para de oscilar)
    resize();
  };
  const unsubConfig = configStore.subscribe(applyConfig);

  // ── A ENTRADA (engine/input.ts) ──
  let stickX = 0;
  let stickY = 0;
  const { keys, onKeyDown, onKeyUp, onWheel, locked, onLockError, onLockChange, requestLock, onDown, onMove, onUp, onContext } = createInput(cx);

  // ── O MOVIMENTO DO JOGADOR (engine/movement.ts) ──
  const { lcl, MAX_SPEED, STRIDE, move, vertical } = createMovement(cx);

  // PULAR A ABERTURA (DESIGN.md §92, pedido do Pedro): de qualquer ponto dela (acordar, a porta trancada, o Escrivão no poço, o dado caído, o dado
  // explicando) até o dado estar na mão. Desmonta a cena que estiver rodando e deixa o jogador de pé no Poço com o dado de Fogo na mão, como se
  // tivesse visto tudo: as marcas da abertura, os símbolos que ela mostra (vão para o caderno quando ele for achado) e o salvamento.
  let introGen = 0;
  // (DESIGN.md §135) a cena de uma sala que se pula do mesmo jeito (a cena do giz na Biblioteca): a sala registra o que deixar no fim
  let roomSkip: { room: number; f: () => void } | null = null;
  const roomSkippable = () => mode === 'play' && !!roomSkip && roomSkip.room === curRoom;
  const INTRO_GLYPHS = ['voce', 'viver', 'perg', 'eu', 'dar', 'dado', 'ler', 'cair', 'ajudar', 'condenado', 'boato', 'acender', 'brasa'];
  // (até o dado estar na mão, e também enquanto ele explica, no centro da tela, logo depois de ser pego: a explicação é parte da abertura)
  const introSkippable = () => mode === 'play' && curRoom === 0 && !LAB && !VITRINE && !complete && !progress.has('fogo') && (!hasDie || dieCineTarget > 0.5);
  const skipIntro = () => {
    if (passageSkippable()) return skipPassage();
    if (roomSkippable()) {
      const f = roomSkip!.f;
      roomSkip = null;
      talkGen++;
      dialogue.clear();
      chatter.clear();
      camTween = null;
      f();
      return;
    }
    if (!introSkippable()) return;
    introGen++;
    talkGen++;
    // a cena de acordar
    intro = null;
    introDrop = 0;
    introRoll = 0;
    fadeMat.opacity = 0;
    fadeQuad.visible = false;
    // a cena do poço (o Escrivão lá fora, a câmera de cinema, o dado caindo)
    scribeDrop = null;
    dropWatch = null;
    cineCam = null;
    fovCine = 0;
    autoWalk = null;
    camTween = null;
    pinned = false;
    holds = 0;
    pickup = null;
    if (topScribe) topScribe.setAlpha(0);
    if (scribeDie) scribeDie.visible = false;
    outdoor.intensity = 0;
    if (outsideAtmo) outsideAtmo = false;
    endWorldRosto();
    ui.setBars(false);
    dieCineTarget = 0;
    dieCine = 0;
    talkGlow = 0;
    talkUntil = 0;
    dialogue.clear();
    chatter.clear();
    // o que a abertura deixaria
    progress.set('intro');
    progress.set('caiu');
    progress.set('dado');
    hasDie = true;
    for (const g of INTRO_GLYPHS) diary.markSeen(g, rooms[0].name);
    selectFace(3);
    spawnIn(0);
    blendAtmosphere(0, true);
    opts.onInventory?.({ die: hasDie, chalk: hasChalk });
    sfx.play('catch');
    saveGame();
    // a única instrução do Poço, para quem pulou sem nunca ter visto: o dado pede uma vez para acender o braseiro (com o desenho)
    saySay(['acender', 'brasa'], { pic: 'braseiro', delay: 0.9 });
  };

  // reinicia só a sala atual (o giz fica)
  const reset = () => {
    if (busy()) return;
    rooms[curRoom].reset();
    spawnIn(curRoom);
  };

  const restart = () => {
    gems = 0;
    complete = false;
    passage = null;
    passRoll = 0;
    opts.onChapterCard?.(null);
    chalk.clear();
    announced.clear();
    rooms.forEach((r) => r.reset());
    spawnIn(0);
    blendAtmosphere(0, true);
    announced.add(0);
    diary.visitRoom(rooms[0].name);
    caption(roomTitle(rooms[0].name), rooms[0].subtitle, '#ffd36b', 'room');
  };

  let chatFn: (key: string) => void = () => {};
  buildWorld();
  scene.updateMatrixWorld(true); // (todas as salas com a posição certa uma vez; depois só as ativas: `updateWorld`)
  scene.matrixWorldAutoUpdate = false;
  if (new URLSearchParams(location.search).get('demo') !== 'mapa') setWorld(PLANTA_ON ? realWorld() : layoutWorld(rooms.map((r) => r.name)));
  scene.fog = new THREE.Fog(rooms[0].fog.color, rooms[0].fog.near, rooms[0].fog.far);
  ambient.color.setHex(rooms[0].ambient.color);
  ambient.intensity = rooms[0].ambient.intensity;
  {
    // pré-visualizações (?demo) não mexem no progresso salvo; ?intro=0 pula a cena de acordar (testes)
    const q = new URLSearchParams(location.search);
    // (?intro=poco: pula o acordar, mas sem o dado: para testar a cena do poço, que começa ao tentar abrir a porta)
    if (q.has('demo') || q.has('lab') || q.has('vitrine') || q.get('intro') === '0' || q.get('intro') === 'poco' || BENCH) saves.noSave(); // (testes e pré-visualizações não gravam no espaço)
    if (BENCH) {
      // o teste de desempenho: nada vai para o aparelho (nem marcos, nem caderno, nem perguntas), e todo aparelho mede o mesmo jogo, do zero
      progress.noSave();
      diary.noSave();
      quiz.noSave();
      progress.reset();
      for (const f of ['intro', 'dado'] as const) progress.set(f);
    } else if (q.has('demo')) {
      progress.noSave();
      for (const f of ['fogo', 'dois', 'tres', 'escrivao', 'intro', 'dado', 'giz', 'peso'] as const) progress.set(f);
    } else if (q.has('lab') || q.has('vitrine')) {
      progress.noSave();
      for (const f of ['intro', 'dado', 'giz', 'peso'] as const) progress.set(f); // (a sala de teste usa o Peso)
    } else if (q.get('intro') === '0') {
      progress.noSave();
      for (const f of ['intro', 'dado', 'giz'] as const) progress.set(f);
    } else if (q.get('intro') === 'poco') {
      progress.noSave();
      progress.set('intro');
    }
    hasDie = progress.has('dado');
    hasChalk = CHALK_OK && progress.has('giz');
  }
  // ── ESPAÇOS DE JOGO E SALVAMENTO (INTERFACE.md §2, story/save.ts) ──
  // Salva sozinho ao entrar numa sala, ao resolver um puzzle (a porta abre, a gema) e ao fechar o diário; também ao pausar e ao sair da página.
  // O resumo (meta) guarda a sala, a posição, o tempo, as gemas e uma miniatura; o resto (marcos, diário, perguntas) cada loja grava sozinha.
  const bonusSet = new Set<number>(saves.meta()?.bonus ?? []);
  let playTime = saves.meta()?.time ?? 0;
  let saveIn = Infinity; // segundos até salvar (agendado)
  let thumbWant = false;
  let afterSave: (() => void) | null = null;
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 192;
  thumbCanvas.height = 108;
  const canSave = () => mode === 'play' && saves.saving() && progress.has('intro') && intro === null && !LAB && !VITRINE && !BENCH;
  const writeSave = (thumb?: string) => {
    if (!canSave()) return;
    rooms.forEach((r, i) => r.bonus?.() && bonusSet.add(i));
    const r = rooms[curRoom];
    const lp = toL(curRoom, pos, new THREE.Vector3());
    const m: SlotMeta = {
      room: curRoom,
      roomName: r.name,
      // (tudo LOCAL à sala, inclusive o ângulo: assim o salvo continua valendo se a sala mudar de lugar ou de giro na planta)
      x: +lp.x.toFixed(2),
      z: +lp.z.toFixed(2),
      feet: +(feetY - places[curRoom].pos.y).toFixed(2),
      yaw: +(yaw - places[curRoom].yaw).toFixed(3),
      solvedHere: r.isSolved?.() ?? true,
      bonus: [...bonusSet].sort((a, b) => a - b),
      gems: (diaryStore.get().gems ?? []).length,
      time: Math.round(playTime),
      chapter: 1,
      at: Date.now(),
      thumb: thumb ?? saves.meta()?.thumb,
    };
    saves.writeMeta(m);
  };
  // pede um salvamento com miniatura (a imagem é copiada logo depois do próximo quadro).
  // O ENGASGO AO ENTRAR NUMA SALA (DESIGN.md §104): copiar a imagem para a miniatura faz a placa de vídeo parar e entregar o quadro, e isso
  // custava de 5 a 10 quadros de uma vez, toda vez que o jogador cruzava uma porta. Agora o salvamento AUTOMÁTICO (`quiet`: entrar numa
  // sala, resolver um puzzle, fechar o caderno) grava na hora sem foto nova, e a foto fica para um momento PARADO (o jogador sem andar nem
  // virar por 0,6 s), quando um quadro a mais não se vê. Pausar e voltar à tela inicial tiram a foto na hora (a imagem já está parada).
  let thumbPending = false;
  let stillT = 0;
  let thumbAge = 0;
  const saveGame = (then?: () => void, quiet = false) => {
    saveIn = Infinity;
    if (!canSave()) {
      then?.();
      return;
    }
    if (quiet && !then) {
      writeSave();
      thumbPending = true;
      thumbAge = 0;
      stillT = 0;
      return;
    }
    thumbWant = true;
    thumbPending = false;
    if (then) afterSave = then;
  };
  const captureThumb = () => {
    thumbWant = false;
    let url: string | undefined;
    try {
      const g = thumbCanvas.getContext('2d')!;
      g.imageSmoothingEnabled = false;
      // corta o meio da imagem em 16:9
      const cw = canvas.width;
      const ch = canvas.height;
      const sh = Math.min(ch, (cw * 9) / 16);
      const sw = (sh * 16) / 9;
      g.drawImage(canvas, (cw - sw) / 2, (ch - sh) / 2, sw, sh, 0, 0, 192, 108);
      url = thumbCanvas.toDataURL('image/jpeg', 0.7);
    } catch {
      url = undefined;
    }
    writeSave(url);
    const f = afterSave;
    afterSave = null;
    f?.();
  };
  const onHide = () => {
    if (document.visibilityState === 'hidden') writeSave();
  };
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', onHide);

  // ── TELA INICIAL (engine/title.ts) ──
  let mode: 'title' | 'play' | 'load' = 'play';
  let titleIdle = 0;
  let titleGone = false; // o dado saiu do quadro (transição)
  let titleCreditsOn = false;
  let titleMood: 'new' | 'quit' | null = null;
  let titleTr: { k: 'new' | 'go' | 'out'; t: number; done?: () => void; snapped?: boolean } | null = null;
  let disT = -1; // transição em pontilhado em curso (0..1)
  let disDir = 1; // 1 = a imagem nova aparece; -1 = some para o preto
  let snapWant: 'frame' | 'black' | null = null;
  let titleY = EYE;
  let tAct: TitleAct | null = null;
  let tActIn = 3.5; // segundos até a próxima
  let veil = 0;
  let veilGo = false;
  let veilQuad = false; // o véu está segurando o plano preto (a cena de acordar também usa esse plano: ela o toma para si)
  const { titleFocus, TT, titleShadow, titleCam, titleActTick, titlePose, titleDieHome, enterTitle, veilTick, titleReveal, titleInput, onTitleMove, onTitleDown, onTitleKey, titleTick, disTick } = createTitle(cx);
  // ── O CARREGAMENTO (engine/boot.ts) ──
  let loadT = 0; // há quanto tempo a tela de carregamento está aberta
  let drawn = 0; // quadros desenhados (o 1º desenho de cada coisa compila os programas: é o que demora)
  let goT = -1;
  let readySent = false;
  let booting = !!(opts.title && opts.boot);
  let warmState: 'no' | 'going' | 'done' = 'no';
  let warmT0 = 0;
  let vramRoom = -1;
  const { begin, bootTick, bootGo, loadGo, finishGo, texQueue, VRAM, vramStats, readyTick, loadBackTick, loadTarget } = createBoot(cx);
  applyConfig();
  if (opts.title) enterTitle();
  else begin(!!opts.load);
  // ── interação (E no PC, AGIR / toque no celular): a porta trancada, o giz no chão... ──
  let promptLabel: string | null = null;
  let nearest: Interactable | null = null;
  const scanInteract = () => {
    let best: Interactable | null = null;
    let bd = Infinity;
    if (!busy()) {
      camera.getWorldDirection(lookDir);
      activeRooms.forEach((i) => {
        for (const it of rooms[i].interactables ?? []) {
          if (!it.enabled()) continue;
          toW(i, it.pos, toIns).sub(camera.position);
          const d = Math.hypot(toIns.x, toIns.z);
          if (d > it.r || lookDir.dot(toIns.normalize()) < 0.3) continue;
          if (d < bd) {
            bd = d;
            best = it;
          }
        }
      });
    }
    nearest = best;
    const label: string | null = best ? tx((best as Interactable).label) : null;
    if (label !== promptLabel) {
      promptLabel = label;
      opts.onPrompt?.(label);
    }
  };
  // ── MIRA DE FOGO: com a face de Fogo na mão, a mira sobre uma frase acendível ao alcance a realça (a sala desenha o contorno) e vira o ícone
  // de acender; o arremesso feito assim vai até o ponto da mira (o arco é calculado: sem isso o dado cairia ~0,5 m abaixo, na frase de baixo) ──
  const fireAimPt = new THREE.Vector3(); // (mundo)
  let fireAimOn = false;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const aimO = new THREE.Vector3();
  const aimDL = new THREE.Vector3();
  const scanFireAim = () => {
    let on = false;
    if (hasDie && tool === 'die' && dieState === 'hand' && face === 3 && !busy() && !lookLocked()) {
      const r = rooms[curRoom];
      if (r.fireAim) {
        camera.getWorldDirection(lookDir);
        const p = r.fireAim(toL(curRoom, camera.position, aimO), places[curRoom].dirToLocal(lookDir, aimDL));
        if (p) {
          toW(curRoom, p, fireAimPt);
          on = true;
        }
      }
    }
    if (on !== fireAimOn) {
      fireAimOn = on;
      opts.onFireAim?.(on);
    }
  };
  // a velocidade de lançamento (rapidez `speed`, gravidade `g`) para o dado sair de `a` e passar por `b` (arco baixo); null = não alcança
  const arcTo = (a: THREE.Vector3, b: THREE.Vector3, speed: number, g: number): THREE.Vector3 | null => {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const dy = b.y - a.y;
    const X = Math.hypot(dx, dz);
    if (X < 0.05) return null;
    const v2 = speed * speed;
    const disc = v2 * v2 - g * (g * X * X + 2 * dy * v2);
    if (disc < 0) return null;
    const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
    const h = speed * Math.cos(th);
    return new THREE.Vector3((dx / X) * h, speed * Math.sin(th), (dz / X) * h);
  };

  const interact = (): boolean => {
    if (!nearest || busy()) return false;
    const it = nearest;
    sfx.play('uiblip', 1);
    it.use();
    return true;
  };

  // ── o dado fala (raro, curto, nunca atrapalha): balão pequeno com 2–4 símbolos ──
  const CHAT: Record<string, string[][]> = {
    burn: [['eu', 'ter', 'medo'], ['eu', 'sentir', 'fogo']],
    idle: [['eu', 'esperar'], ['voce', 'esperar', 'perg'], ['eu', 'querer', 'pousar'], ['voce', 'ajudar', 'eu', 'perg']],
    plate: [['eu', 'pousar', 'conf']],
    door: [['voce', 'poder', 'conf'], ['eu', 'ver', 'voce']],
    cold: [['eu', 'sentir', 'frio']],
    room: [['eu', 'ver', 'voce'], ['eu', 'ficar', 'voce']],
  };
  let chatCool = 0; // segundos até ele poder falar de novo
  let idleT = 0;
  let chatN = 0;
  chatFn = (key: string) => {
    if (!hasDie || chatCool > 0 || busy() || dieState === 'returning' || performance.now() < talkUntil) return;
    const lines = CHAT[key];
    if (!lines) return;
    chatter.say(lines[chatN++ % lines.length]);
    chatCool = 45 + Math.random() * 45;
    handTalk = 1;
    handPop = Math.max(handPop, 0.5);
    sfx.play('uiblip', 0.6);
  };
  const chatTick = (dt: number, moving: boolean) => {
    chatCool = Math.max(0, chatCool - dt);
    handTalk = Math.max(0, handTalk - dt * 0.9);
    if (moving || busy() || dieState !== 'hand') idleT = 0;
    else if ((idleT += dt) > 75) {
      idleT = 0;
      chatFn('idle');
    }
  };

  // ── AS PERGUNTAS DO DADO (engine/quiz.ts) ──
  let quizT = 0;
  let quizDef: QuizDef | null = null;
  let quizRoom = ''; // a sala onde a pergunta acontece (a que volta não volta nela)
  let quizBeat = false;
  const { quizWhere, quizCalm, quizTick } = createQuiz(cx);
  const onSkip = (e: Event) => {
    if ((e as KeyboardEvent).repeat) return; // (segurar a tecla não é um aperto novo)
    if (burn) skipScene = true;
    gemFx.skip();
  };
  window.addEventListener('pointerdown', onSkip, { passive: true });
  window.addEventListener('keydown', onSkip);

  // ── loop ────────────────────────────────────────────────────────────────
  let raf = 0;
  let last = performance.now();
  let t = 0;
  let bob = 0;
  let bobAmp = 0;
  let lastStepIdx = 0;
  let lastStepY = 0; // altura dos pés no passo anterior (degrau)

  // ── o SOM DO LUGAR (DESIGN.md §60): vento perto das aberturas, gotas, o tamanho da sala, e se é um momento calmo ──
  const roomSize: number[] = [];
  const sizeOf = (i: number, x: number, z: number, f: number) => {
    const sz = rooms[i].ambience?.size;
    if (typeof sz === 'function') return sz(x, z, f);
    if (sz !== undefined) return sz;
    if (roomSize[i] === undefined) {
      // sem `ambience.size`: pelo volume da caixa da sala (200 m³ ou menos = abafado; 5000 m³ = salão enorme)
      const b = new THREE.Box3().setFromObject(rooms[i].group);
      const v = b.isEmpty() ? 300 : Math.max(1, (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z));
      roomSize[i] = Math.max(0, Math.min(1, (Math.log10(v) - 2.3) / 1.4));
    }
    return roomSize[i];
  };
  const ambientSound = (paused: boolean) => {
    const i = curRoom;
    const r = rooms[i];
    if (!r) return;
    const pl = places[i];
    toL(i, pos, lcl);
    const lx = lcl.x;
    const lz = lcl.z;
    const lf = feetY - pl.pos.y;
    const a = r.ambience;
    const wind = a?.wind ? Math.max(0, Math.min(1, a.wind(lx, lz, lf))) : 0;
    let drip = 0;
    let dripPan = 0;
    for (const d of a?.drips ?? []) {
      const dist = Math.hypot(d.x - lx, d.y - (lf + EYE), d.z - lz);
      const k = Math.max(0, 1 - dist / 9) ** 2;
      if (k > drip) {
        drip = k;
        const [dx, dz] = pl.xz(d.x, d.z);
        dripPan = panOf(dx, dz);
      }
    }
    const calm = mode === 'play' && !paused && !busy() && !cineCam && darkK === 0 && !dialogueStore.get() && !chatterStore.get();
    // (o QUARTO vem do capítulo da sala, `Room.chapter`; `?quarto=2` põe o do capítulo 2 em qualquer sala, para ouvir; docs/cap2/som.md)
    sfx.ambient({ wind, size: Math.max(0, Math.min(1, sizeOf(i, lx, lz, lf))), drip, dripPan, calm, paused, dark: darkK, quiet: !!a?.quiet, chapter: QUARTO || r.chapter || 1 });
  };
  // (o resolvido: ver solvedWas lá em cima) uma sala que acabou de ficar resolvida, perto de um som dela, toca a recompensa; as outras
  // mudanças (carregar um jogo salvo, `skip`) não fazem som nenhum
  // A COR QUE ANDA COM O CAPÍTULO (DESIGN.md §100; ideia do Pedro: cada capítulo com a sua cor, mudando aos poucos conforme o jogador avança
  // dentro dele). O capítulo 1 é o do FOGO: começa FRIO (o Poço, pedra cinza e luz de fora) e vai esquentando sala a sala até o âmbar do
  // Tribunal. É um banho leve (uns 7%), que a paleta transforma em outra escolha de cores; muda devagar ao trocar de sala.
  const GRADE_A = new THREE.Vector3(0.95, 0.99, 1.07); // a primeira sala do capítulo
  const GRADE_B = new THREE.Vector3(1.08, 1.0, 0.9); // a última
  const gradeT = new THREE.Vector3(1, 1, 1);
  // (os outros capítulos: o banho anda de A a B dentro de cada um, e a PALETA troca quando o jogador entra numa sala de outro capítulo,
  // DIRECAO_DE_ARTE.md §4.1. O capítulo 2 começa frio e úmido, verde-cinza, e esquenta pouco: a pedra continua molhada até o fim)
  const GRADES: Record<number, [THREE.Vector3, THREE.Vector3]> = { 1: [GRADE_A, GRADE_B], 2: [new THREE.Vector3(0.97, 1.01, 1.0), new THREE.Vector3(1.04, 1.0, 0.95)] };
  let lutCh = 1;
  const chRooms = new Map<number, number[]>(); // as salas de cada capítulo, em ordem
  let chRoomsN = -1;
  const updateGrade = (dt: number) => {
    const ch = rooms[curRoom]?.chapter ?? 1;
    if (ch !== lutCh) {
      lutCh = ch;
      postMat.uniforms.tLut.value = lutFor(ch);
    }
    if (chRoomsN !== rooms.length) {
      chRoomsN = rooms.length;
      chRooms.clear();
      rooms.forEach((r, i) => {
        const c = r.chapter ?? 1;
        if (!chRooms.has(c)) chRooms.set(c, []);
        chRooms.get(c)!.push(i);
      });
    }
    const inCh = chRooms.get(ch) ?? [];
    const k = inCh.indexOf(curRoom);
    const f = inCh.length > 1 ? Math.max(0, k) / (inCh.length - 1) : 0;
    const [ga, gb] = GRADES[ch] ?? GRADES[1];
    gradeT.lerpVectors(ga, gb, f);
    (postMat.uniforms.uGrade.value as THREE.Vector3).lerp(gradeT, Math.min(1, Math.max(dt, 0.001) * 0.6));
  };
  // o AR QUENTE (DESIGN.md §100): os braseiros acesos mais perto, na frente da câmera, viram colunas de ar que treme no pós-processo
  const hotV = new THREE.Vector3();
  const hotList: { u: number; v: number; r: number; d: number }[] = [];
  const updateHot = (t: number) => {
    hotList.length = 0;
    const p11 = 1 / Math.tan((camera.fov * Math.PI) / 360);
    if (mode === 'play' || mode === 'title')
      activeRooms.forEach((i) => {
        for (const e of rooms[i].emitters) {
          if (!e.hot || e.intensity < 0.5) continue;
          toW(i, e.hot, hotV).applyMatrix4(camera.matrixWorldInverse);
          const d = -hotV.z;
          if (d < 0.6 || d > 13) continue;
          hotV.applyMatrix4(camera.projectionMatrix);
          if (Math.abs(hotV.x) > 1.2 || hotV.y > 1.1 || hotV.y < -1.6) continue;
          hotList.push({ u: hotV.x * 0.5 + 0.5, v: hotV.y * 0.5 + 0.5, r: (e.hotR * p11 * 0.5) / d, d });
        }
      });
    hotList.sort((a, b) => a.d - b.d);
    const arr = postMat.uniforms.uHot.value as THREE.Vector4[];
    for (let k = 0; k < 4; k++) {
      const h = hotList[k];
      if (h) arr[k].set(h.u, h.v, h.r, h.d);
      else arr[k].set(0, 0, 0, 0);
    }
    postMat.uniforms.uTime.value = t % 1000;
  };
  // a sala resolvida ESTREMECE: fios de pó caem do teto em volta do jogador (DESIGN.md §100). Procura o teto com alguns raios para cima; onde
  // não há teto (pátio, claustro), nada cai
  const dustRay = new THREE.Raycaster();
  const ceilingDust = (ri: number) => {
    const up = new THREE.Vector3(0, 1, 0);
    rooms[ri].group.updateMatrixWorld(true);
    // (só as malhas sólidas: chamas, poeira e feixes não são teto)
    const solid: THREE.Object3D[] = [];
    rooms[ri].group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.visible && !(Array.isArray(m.material) ? m.material[0] : m.material)?.transparent) solid.push(m);
    });
    for (let k = 0; k < 9; k++) {
      const a = yaw + Math.PI + (Math.random() - 0.5) * 2.6; // mais na frente do jogador que atrás
      const d = 1.2 + Math.random() * 5.5;
      const o = new THREE.Vector3(pos.x - Math.sin(a + Math.PI) * d, pos.y, pos.z - Math.cos(a + Math.PI) * d);
      dustRay.set(o, up);
      dustRay.far = 16;
      const hit = dustRay.intersectObjects(solid, false)[0];
      if (!hit || hit.distance < 0.6) continue;
      fallQ.push({ t: 0.15 + Math.random() * 1.3, at: hit.point.clone().addScaledVector(up, -0.04), n: 13 + Math.floor(Math.random() * 12), spread: 0.2, floor: feetY });
    }
  };
  const solvedTick = () => {
    const ms = performance.now();
    let rang = -1;
    for (let i = 0; i < rooms.length; i++) {
      const s = rooms[i].isSolved?.();
      const was = solvedWas[i];
      solvedWas[i] = s;
      if (s === true && was === false && mode === 'play' && ms <= (solveWatch[i] ?? 0) && !solvedRang.has(i)) {
        solvedRang.add(i);
        rang = i;
      }
    }
    if (rang >= 0) {
      sfx.play('solved');
      ceilingDust(rang);
    }
    for (const i of heldPiece) if (i !== rang) sfx.play('piece');
    heldPiece = [];
  };
  let lastRev = 0;
  let emittedDie: DieState | null = null;
  let aimTick = 0;
  let aimCache: ReturnType<typeof aimPoint> = null;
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
        localStorage.setItem('mdd-erro', JSON.stringify({ where, msg, stack: e instanceof Error ? (e.stack ?? '').slice(0, 1200) : '', room: rooms[curRoom]?.name ?? '', at: new Date().toISOString(), ua: navigator.userAgent }));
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
    const cine = gemFx.active() || book.isOut() || burn !== null || altar !== null || passage !== null;
    if (cine) {
      const gap = cinePrev ? now - cinePrev : 0;
      cinePrev = now;
      cineStats.frames++;
      cineStats.worstFrame = Math.max(cineStats.worstFrame, ms);
      cineStats.worstGap = Math.max(cineStats.worstGap, gap);
      if (ms > 200 || gap > 250) {
        cineStats.slow++;
        if (import.meta.env.DEV) console.warn(`[quadro lento numa cena] ${Math.round(ms)} ms de trabalho, ${Math.round(gap)} ms desde o anterior (gema ${gemFx.active()}, caderno ${book.opened().toFixed(2)}, queimar ${burn !== null}, altar ${altar !== null})`, PROBE?.[PROBE.length - 1] ?? '');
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
    burnWall = burn ? burnWall || now : 0;
    if (burn && now - burnWall > 8000) {
      out('dado queimando'); // i18n-ok (só no console)
      try {
        endBurn();
      } catch {
        burn = null;
      }
    }
    tweenWall = camTween ? tweenWall || now : 0;
    if (camTween && now - tweenWall > 8000) {
      out('giro de câmera'); // i18n-ok (só no console)
      camTween = null;
    }
  };
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const f0 = performance.now();
    try {
      frame(now);
    } catch (e) {
      loopError(e, tx(T('quadro', 'frame', 'fotograma')));
    }
    guardScenes(now, performance.now() - f0);
    dynTick(now, mode === 'play' && ui.menu() === null && !book.isOut() && !gemFx.active() && !document.hidden);
  };
  let benchCam: { yaw: number; pitch: number } | null = null;
  let rsFrames = 0;
  let rsRoom = -1;
  const rsBody = new THREE.Vector3();
  const rsDie = new THREE.Vector3();
  // SÓ DESENHAR A SALA VIZINHA QUANDO DÁ PARA VÊ-LA (DESIGN.md §106). O motor desenha a sala do jogador e as duas vizinhas; atrás das paredes, a
  // vizinha não aparece, mas cada peça dela ainda custava uma ordem de desenho (no Claustro, a vizinha tinha o dobro de peças do próprio
  // Claustro). Agora a vizinha só vai para o desenho se a passagem até ela (porta, corredor, entrada) está no campo de visão e mais perto que
  // o fim da névoa. As salas que se veem de um caminho especial (a Biblioteca, da passarela) ficam sempre.
  const cullFrustum = new THREE.Frustum();
  const cullM = new THREE.Matrix4();
  let cullOn = true; // (testes: __mdd.cull(false) desliga, para comparar)
  const cullNeighbors = () => {
    camera.updateMatrixWorld();
    cullM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    cullFrustum.setFromProjectionMatrix(cullM);
    const far = ((scene.fog as THREE.Fog | null)?.far ?? 60) + 2;
    const seeing = new Set<number>();
    for (const c of connectors) if (c.from === curRoom) for (const k of c.see) seeing.add(k);
    activeRooms.forEach((i) => {
      if (!cullOn || i === curRoom || seeing.has(i) || mode !== 'play') {
        setCulled(i, false);
        return;
      }
      let linked = false;
      let vis = false;
      for (const pt of portals) {
        if (!((pt.a === curRoom && pt.b === i) || (pt.b === curRoom && pt.a === i))) continue;
        linked = true;
        if (pt.box.containsPoint(camera.position) || (cullFrustum.intersectsBox(pt.box) && pt.box.distanceToPoint(camera.position) < far)) vis = true;
      }
      setCulled(i, linked ? !vis : false);
    });
  };
  let stillYaw = 0;
  let stillPitch = 0;
  const PROBE = import.meta.env.DEV ? ((globalThis as Record<string, unknown>).__probe = (globalThis as Record<string, unknown>).__probe ?? []) as Record<string, number | string>[] : null;
  let pf: Record<string, number | string> = {};
  const frame = (now: number) => {
    if (fpsCap > 0 && now - lastDraw < 1000 / fpsCap - 2) return; // limitar quadros (configurações)
    const p0 = performance.now();
    if (PROBE) pf = { room: curRoom };
    lastDraw = now;
    // pausa e tela de carregamento: o mundo pára (fogo, tempo), só a imagem continua; na tela de carregamento o dado do canto vive (rdt)
    const paused = ui.menu() === 'pause' || mode === 'load';
    const rdt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    // (DESIGN.md §144) o caderno e a cena da gema andam no RELÓGIO (até 1/4 s por quadro): com o tempo cortado em 50 ms, a 3 quadros por segundo
    // a cena da gema durava sete vezes mais, com o jogador travado, e parecia o jogo congelado
    const wallDt = paused ? 0 : Math.max(0, Math.min(0.25, (now - last) / 1000));
    const dt = paused ? 0 : rdt * (import.meta.env.DEV ? (((globalThis as Record<string, unknown>).__timeScale as number | undefined) ?? 1) : 1); // (testes: câmera lenta)
    last = now;
    t += dt;
    disTick(Math.max(0, Math.min(0.05, (now - last + 16) / 1000)));
    veilTick(rdt);
    readyTick(rdt);
    if (mode === 'title') {
      titleTick(dt);
      titleCam();
      if (booting) bootTick(rdt);
    } else if (mode === 'load') {
      loadT += rdt;
      if (goT >= 0) {
        goT += rdt;
        if (goT >= 0.5) {
          goT = -1;
          finishGo(false);
        }
      }
      if (mode === 'load') loadBackTick(rdt);
    } else if (!paused) {
      playTime += dt;
      players.tick(dt); // (o tempo jogando de verdade, para a tela de administrador, §108)
      saveIn -= dt;
      if (saveIn <= 0) saveGame(undefined, true);
      const dOpen = ui.diaryOpen();
      if (diaryWas && !dOpen) saveIn = Math.min(saveIn, 0.6); // fechou o diário: salva
      diaryWas = dOpen;
    }

    if (ui.diaryOpen() && locked()) document.exitPointerLock(); // o diário precisa do mouse livre
    const moving = move(dt);
    vertical(dt);
    const ri = roomAt(pos, feetY);
    if (ri !== curRoom && mode === 'play') {
      curRoom = ri;
      saveIn = Math.min(saveIn, 0.25); // entrou numa sala: salva
      const pa = performance.now();
      diary.visitRoom(rooms[ri].name);
      stats.room(rooms[ri].name); // (até onde as pessoas chegam; uma vez por sala neste aparelho)
      players.room(rooms[ri].name);
      if (PROBE) pf.visit = performance.now() - pa;
      const pb = performance.now();
      applyActive();
      if (PROBE) pf.active = performance.now() - pb;
      // saiu da sala do dado: o dado volta pra mão (a porta atrás fecha)
      if (dieState !== 'hand' && dieRoom !== curRoom) resetDie();
      if (/Mirante/.test(rooms[ri].name)) chatFn('cold');
      else if (!announced.has(ri) && Math.random() < 0.3) chatFn('room');
      if (!announced.has(ri)) {
        announced.add(ri);
        // (a sala da passagem entre capítulos: a tira do nome espera a descida acabar, para não cobrir «a Casa pende»; §30, revisão do narrador)
        if (CAP2 && rooms[ri].passage && !progress.has('passagem1')) lateAnnounce = ri;
        else {
          sfx.play('room');
          caption(roomTitle(rooms[ri].name), rooms[ri].subtitle, '#ffd36b', 'room');
        }
      }
    }
    blendAtmosphere(dt);
    // o escuro: espera a conversa e o balão do dado; cai em 0,15 s, fica, volta em 0,6 s
    if (darkQ && !dialogueStore.get() && !chatterStore.get()) {
      darkHold = Math.max(darkHold, darkQ.secs);
      darkCb = darkQ.onDark ?? null;
      darkQ = null;
      sfx.play('dark');
    }
    if (darkHold > 0) {
      darkK = Math.min(1, darkK + dt / 0.15);
      if (darkK >= 1) {
        if (darkCb) {
          const f = darkCb;
          darkCb = null;
          f();
        }
        darkHold -= dt;
      }
    } else darkK = Math.max(0, darkK - dt / 0.6);
    // (DESIGN.md §138) com o GIZ na mão, a luz da face baixa a um quarto: de perto (menos de 1 m) ela vence as tochas e tingia de laranja a pedra
    // clara que se esfrega e se lê com o giz (a tábua do ensino da s10, a lisa); o dado foi para a outra mão, a cor da face não é a ferramenta
    accentK += ((tool === 'chalk' ? 0.25 : 1) - accentK) * Math.min(1, dt * 6);
    {
      // (DESIGN.md §139.1) a distância do que está na mira (a mesma conta do fantasma do posicionar, até 3,2 m; sem mira, longe)
      const dA = aimCache ? aimCache.p.distanceTo(camera.position) : 9;
      const want = Math.max(0.35, Math.min(1, (dA / 1.3) ** 2));
      accentNear += (want - accentNear) * Math.min(1, dt * 5);
    }
    accentLight.intensity = 6 * accentK * accentNear * lightScale(); // a luz que o dado da mão carrega também apaga (numa sala baixa ela acendia o teto)
    shapeLight();
    landKick = Math.max(0, landKick - dt * 4);
    // o tremor do chão (ctx.shake): uns milímetros de câmera e um quase nada de giro, que somem no fim; "reduzir movimento" não treme
    shakeT = Math.max(0, shakeT - dt);
    const shakeA = shakeT > 0 && dbg.bob ? shakeK * Math.min(1, shakeT / 0.12) : 0;
    const shX = shakeA * 0.012 * (Math.sin(t * 67) + 0.6 * Math.sin(t * 41 + 1.7));
    const shY = shakeA * 0.01 * (Math.sin(t * 59 + 0.4) + 0.5 * Math.sin(t * 97));
    const shR = shakeA * 0.004 * Math.sin(t * 47 + 2.1);
    const speedFrac = Math.min(1, Math.hypot(moveVel.x, moveVel.z) / MAX_SPEED);
    // sensação de velocidade: o campo de visão abre um pouquinho correndo
    const fovTarget = fovCine > 0 ? fovCine : fovBase + (dbg.bob ? 2.5 : 0) * Math.min(1.3, speedFrac); // (reduzir movimento: sem o campo de visão abrindo)
    if (Math.abs(camera.fov - fovTarget) > 0.01) {
      camera.fov += (fovTarget - camera.fov) * Math.min(1, dt * (fovCine > 0 ? 2.2 : 8));
      camera.updateProjectionMatrix();
    }
    bobAmp += (speedFrac - bobAmp) * Math.min(1, dt * 8);
    // 1 passo (meio ciclo do balanço) a cada STRIDE metros: sincroniza balanço e som
    const walkSpeed = Math.hypot(moveVel.x, moveVel.z);
    bob += dt * Math.PI * (walkSpeed / STRIDE);
    const stepIdx = Math.floor(bob / Math.PI);
    if (speedFrac <= 0.12) lastStepY = feetY;
    if (stepIdx !== lastStepIdx) {
      lastStepIdx = stepIdx;
      if (speedFrac > 0.12 && vy === 0) {
        const sr = roomAt(pos, feetY);
        toL(sr, pos, lcl);
        let kind: StepKind = connectorAt(pos, feetY + 0.1) ? 'stone' : (rooms[sr].surfaceAt?.(lcl.x, lcl.z) ?? 'stone');
        // o passo subiu ou desceu (escada, rampa): o degrau, com o peso do corpo
        if (kind === 'stone' && Math.abs(feetY - lastStepY) > 0.12) kind = 'stair';
        lastStepY = feetY;
        sfx.step(kind);
      }
    }
    const bobY = dbg.bob ? Math.sin(bob) * 0.026 * bobAmp - landKick * 0.18 : 0;
    pos.y = mode === 'title' ? titleY : feetY + EYE; // tela inicial: a câmera fica na altura que titleCam escolheu (baixa, no chão)
    updateIntro(dt);
    updateScribeDrop(dt, t);
    if (camTween) {
      const c = camTween;
      c.t += dt;
      const u = introEase(clamp(c.t / c.dur, 0, 1));
      yaw = c.y0 + (c.y1 - c.y0) * u;
      pitch = c.p0 + (c.p1 - c.p0) * u;
      if (c.t >= c.dur) camTween = null;
    }
    if (benchCam) {
      // o teste de desempenho segura a câmera: parada na entrada da sala, girando devagar (nenhuma cena nem toque a tira de lá)
      yaw = benchCam.yaw;
      pitch = benchCam.pitch;
    }
    camera.position.set(pos.x + shX * Math.cos(yaw), pos.y + bobY - introDrop + shY, pos.z - shX * Math.sin(yaw));
    camera.rotation.set(pitch + shR, yaw, introRoll + passRoll + shR * 0.6);
    if (cineCam && !benchCam) {
      // câmera de cinema (cena da abertura): solta do jogador
      camera.position.copy(cineCam.pos);
      camera.lookAt(cineCam.look);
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
    wakeHopV -= 22 * dt;
    wakeHop = Math.max(0, wakeHop + wakeHopV * dt);
    if (wakeHop === 0 && wakeHopV < 0) wakeHopV = 0;
    worldModel.position.y = wakeHop * 0.4;
    if (altar) altarTick(dt); // (a cena do altar move o dado ela mesma; na volta, o recolher de sempre)
    if (dieState === 'flying') {
      const n = Math.max(1, Math.ceil(dt / (1 / 120)));
      if (dropWatch && scribeDrop) {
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
      if (thrownFace === 3 && dieThrown && !dropWatch) {
        // AJUDA DE MIRA: um arremesso de Fogo que passa a ~0,5 m (0,75 m no celular) de uma frase acendível se curva até ela
        const near = rooms[dieRoom].fireNear?.(dieP, coarse ? 0.75 : 0.5);
        if (near) {
          tmpV.copy(near).sub(dieP);
          const dist = tmpV.length();
          if (dist > 0.02 && tmpV.dot(dieV) > 0) {
            tmpV.multiplyScalar(Math.max(5, dieV.length()) / dist);
            dieV.lerp(tmpV, 1 - Math.exp(-dt * 14));
          }
        }
      }
      for (let i = 0; i < n && dieState === 'flying'; i++) stepDie(dt / n);
      toW(dieRoom, dieP, worldDie.position);
      const w = dieW.length();
      if (w > 1e-4) {
        tmpQ.setFromAxisAngle(tmpAxis.copy(dieW).normalize(), w * dt);
        worldDie.quaternion.premultiply(tmpQ);
      }
      if (landQ && dropWatch) {
        // nos últimos metros da queda o giro se acomoda: o dado chega ao chão já com a face certa para cima
        const ceil = rooms[0].shaft!.y - 2.5;
        if (dieP.y < ceil + 3.5) {
          const k = 1 - clamp(dieP.y / (ceil + 3.5), 0, 1);
          worldDie.quaternion.slerp(landQ, 1 - Math.exp(-dt * (3 + 10 * k)));
          dieW.multiplyScalar(Math.exp(-dt * 6));
        }
      }
    } else if (dieState === 'placing' && !altar) {
      animT += dt / 0.36;
      const u = Math.min(1, animT);
      const e = u * u * (3 - 2 * u);
      handWorld(animFrom);
      worldDie.position.lerpVectors(animFrom, animTo, e);
      worldDie.position.y += Math.sin(Math.PI * u) * 0.28;
      worldModel.scale.setScalar(0.3 + 0.12 * e);
      if (u >= 1) {
        toL(dieRoom, animTo, dieP);
        dieV.set(0, 0, 0);
        dieW.set(0, 0, 0);
        worldModel.scale.setScalar(0.42);
        restTimer = 0;
        dieState = 'flying';
        sfx.play('put');
      }
    } else if (dieState === 'returning') {
      animT += dt / 0.4;
      const u = Math.min(1, animT);
      const e = u * u; // acelera em direção à mão
      handWorld(animTo);
      worldDie.position.lerpVectors(animFrom, animTo, e);
      worldDie.position.y += Math.sin(Math.PI * u) * 0.25;
      worldModel.scale.setScalar(0.42 - 0.17 * e);
      tmpQ.setFromAxisAngle(tmpAxis.set(0.6, 1, 0.3).normalize(), dt * 14);
      worldDie.quaternion.premultiply(tmpQ);
      if (u >= 1) {
        dieState = 'hand';
        worldDie.visible = false;
        worldModel.scale.setScalar(0.42);
        handPop = 1;
        sfx.play('catch');
        if (!hasDie) {
          hasDie = true;
          talkGlow = 0;
          chatCool = 70; // acabou de ganhar o dado: um tempo calado
          progress.set('dado');
          opts.onInventory?.({ die: hasDie, chalk: hasChalk });
          const f = pickup;
          pickup = null;
          f?.();
        }
      }
    } else if (dieState === 'rest') {
      worldDie.quaternion.slerp(restQ, 1 - Math.exp(-dt * 12));
      toW(dieRoom, dieP, worldDie.position);
      if (hasDie && !rooms[dieRoom].holdsDie()) {
        restReturn += dt;
        if (restReturn > 1.8) recall();
      }
    }

    if (dropWatch && !camTween && (dieState === 'flying' || dieState === 'rest')) {
      // a câmera ACOMPANHA o dado despencando (cinema): do buraco até o chão
      toW(0, dieP, wtmp);
      const wx = wtmp.x - pos.x;
      const wy = wtmp.y - pos.y;
      const wz = wtmp.z - pos.z;
      const ty = Math.atan2(-wx, -wz);
      const tp = clamp(Math.atan2(wy, Math.hypot(wx, wz)), -1.0, 1.5);
      yaw += Math.atan2(Math.sin(ty - yaw), Math.cos(ty - yaw)) * Math.min(1, dt * 5);
      pitch += (tp - pitch) * Math.min(1, dt * 5);
    }
    if (dropWatch && dieState === 'rest') {
      dropWatch.t += dt;
      if (dropWatch.t > 0.8) {
        const f = dropWatch.cb;
        dropWatch = null;
        progress.set('caiu');
        f();
      }
    }
    if (worldDie.visible && rooms[dieRoom]) {
      const fy = rooms[dieRoom].dieFloor(dieP.x, dieP.z);
      const hgt = Math.max(0, dieP.y - R - fy);
      dieShadow.visible = hgt < 3;
      toW(dieRoom, dieShadow.position.set(dieP.x, fy + 0.015, dieP.z));
      dieShadow.scale.setScalar(0.62 + hgt * 0.25);
      dieShadowMat.opacity = Math.max(0, 1 - hgt / 3);
    } else dieShadow.visible = false;
    updateBurn(dt, t);
    if (mode === 'play' && !BENCH) {
      chatTick(dt, moving);
      quizTick(dt);
    }
    if (dieState !== emittedDie) {
      emittedDie = dieState;
      opts.onDie?.(dieState === 'returning' || dieState === 'placing' ? 'flying' : dieState);
    }

    // ── salas ──
    // (um erro na lógica de uma sala não pode parar o desenho: o quadro segue, e o erro fica guardado)
    const qr = PROBE ? performance.now() : 0;
    activeRooms.forEach((i) => {
      try {
        rooms[i].update(dt, t);
      } catch (e) {
        loopError(e, rooms[i].name);
      }
    });
    activeRooms.forEach((i) => dripUpd[i]?.forEach((f) => f(t)));
    if (PROBE) pf.rooms = performance.now() - qr;
    const q0 = PROBE ? performance.now() : 0;
    solvedTick();
    readInscriptions(dt);
    const q1 = PROBE ? performance.now() : 0;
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
    const lastRoom = rooms[rooms.length - 1];
    if (!complete && ((curRoom === rooms.length - 1 && lastRoom.exitReached?.()) || rooms[curRoom]?.demoEnd?.())) {
      complete = true;
      gems = (diaryStore.get().gems ?? []).filter((g) => GEMS.some((x) => x.id === g && x.chapter === 1)).length;
      progress.set('cap1'); // fim do capítulo 1: a tela inicial passa a mostrar o último lugar salvo
      saveIn = 0.5;
      // (com o capítulo 2 no jogo, a passagem já foi dada na entrada dele: aqui é só o fim da demonstração)
      if (CAP2) opts.onComplete?.({ gem: gems > 0 });
      else startPassage();
    }
    // COM O CAPÍTULO 2 NO JOGO (?cap2=1): a passagem começa quando o jogador entra no Poço de Carga (a sala com `passage`; uma vez só: o marco
    // `passagem1`)
    if (CAP2 && !passage && !complete && rooms[curRoom]?.passage && !progress.has('passagem1') && mode === 'play' && !busy()) {
      progress.set('cap1');
      progress.set('passagem1');
      saveIn = 0.5;
      startPassage('desce');
    }
    if (passage) passageTick(dt);

    // ── giz ──
    eraseArmed = Math.max(0, eraseArmed - dt);
    if (brush.active && tool === 'chalk') paintAt(brush.ndc, brush.erase);
    const rv = chalk.revision;
    sfx.scratch(brush.active && tool === 'chalk' && rv !== lastRev ? 1 : 0, brush.erase);
    lastRev = rv;
    sfx.roll(dieState === 'flying' ? dieRoll : 0);
    ambientSound(paused);
    sfx.tick(dt);

    // fantasma de onde o dado seria posicionado
    aimTick -= dt;
    if (aimTick <= 0) {
      aimTick = 0.05;
      aimCache = dieState === 'hand' && tool === 'die' && !busy() ? aimPoint() : null;
    }
    const aim = dieState === 'hand' && tool === 'die' ? aimCache : null;
    // some quando o ponto está colado na câmera (o fantasma tamparia a tela toda)
    ghost.visible = !!aim && aim.p.distanceTo(camera.position) > 1.1 && !devNoHud && darkK < 0.3; // (no escuro, a marca some: não cobre a cal)
    if (aim) {
      ghost.position.copy(aim.p).addScaledVector(aim.n, R + 0.02);
      ghost.rotation.y = t * 0.8;
      ghostMat.color.copy(accentLight.color);
    }

    // ── mãos (dado e giz trocam de lugar com um deslize suave) ──
    const hdt = mode === 'load' ? rdt : dt; // (na tela de carregamento o mundo pára, mas o dado do canto vive)
    const swapK = Math.min(1, hdt * 9);
    dieU += ((tool === 'die' ? 0 : 1) - dieU) * swapK;
    soapU += ((tool === 'chalk' ? 0 : 1) - soapU) * swapK;
    const ease = (u: number) => u * u * (3 - 2 * u);
    handPop = Math.max(0, handPop - hdt * 4);
    if (sketchOn) {
      // o dado para de girar com a face do desenho de pé para quem olha, e volta a girar quando o desenho some
      sketchOn.age += hdt;
      if (import.meta.env.DEV && typeof (globalThis as Record<string, unknown>).__skAge === 'number') sketchOn.age = (globalThis as Record<string, unknown>).__skAge as number; // teste: congela a linha do tempo
      sketchOn.blend.set(sketchP());
      if (!sketchOn.spoke && sketchOn.age >= SK_IN1) {
        // o dado FALA: o glifo da palavra e o desenho dela, juntos (fala sincera: as gemas ficam firmes e quentes)
        sketchOn.spoke = true;
        if (performance.now() >= talkUntil) {
          // (se o dado está no meio de uma fala da história, o desenho aparece na face mas ele não fala por cima)
          chatter.say([sketchOn.word], sketchOn.kind);
          sfx.play('uiblip', 0.6);
        }
      }
      let dsp = (SKETCH_SPIN - spin) % (Math.PI * 2);
      if (dsp > Math.PI) dsp -= Math.PI * 2;
      if (dsp < -Math.PI) dsp += Math.PI * 2;
      spin += dsp * Math.min(1, hdt * 5);
      spinTo = null;
      if (sketchOn.age >= SK_LIFE) endSketch();
    } else if (dieCine > 0.3) {
      // na cena, o dado para de girar com uma face de frente para o jogador (o rosto aparece)
      let dsp = (Math.PI - spin) % (Math.PI * 2);
      if (dsp > Math.PI) dsp -= Math.PI * 2;
      if (dsp < -Math.PI) dsp += Math.PI * 2;
      spin += dsp * Math.min(1, hdt * 3);
      spinTo = null;
    } else if (!(import.meta.env.DEV && (globalThis as Record<string, unknown>).__spinFreeze !== undefined)) {
      // na mão: fica um bom tempo com UMA face (o rosto) reta para o jogador e, de vez em quando, vira devagar um quarto de volta
      if (spinTo === null) spinTo = spinSnap(spin);
      spinHold -= hdt;
      if (spinHold <= 0) {
        spinHold = 11 + Math.random() * 6;
        spinTo = spinSnap(spinTo) + Math.PI / 2;
      }
      spin += (spinTo - spin) * (1 - Math.exp(-hdt * 1.6));
    }
    else spin = (globalThis as Record<string, unknown>).__spinFreeze as number;
    handDim += ((dieState === 'hand' ? 0 : 1) - handDim) * Math.min(1, hdt * 8);
    lookedT += hdt;
    dieCine += (dieCineTarget - dieCine) * Math.min(1, hdt * 2.6);
    const cn = dieCine * dieCine * (3 - 2 * dieCine);
    tiltNow.copy(idQ).slerp(tilt, 1 - cn);
    const lo =
      mode === 'title' && !booting
        ? life.update({ dt: hdt, t, idle: titleIdle > 1, target: lifeTarget(), busy: false, sleepAfter: 30, face: Math.max(...rostoP), lively: true, glare: true })
        : mode === 'load' || booting
        ? life.update({ dt: hdt, t, idle: false, target: lifeTarget(), busy: false, face: 1, lively: true })
        : life.update({ dt: hdt, t, idle: !moving && !busy() && dieState === 'hand', target: lifeTarget(), busy: busy(), face: Math.max(...rostoP), talking: talkingNow() });
    lifeGlow = lo.glow * (quizShake > 0.05 && !calmFx ? (Math.sin(t * 26) > 0 ? 1.9 : 0.55) : 1); // tremendo: as gemas piscam
    updateMats();
    computeTarget(face, spin);
    curQ.slerp(targetQ, 1 - Math.exp(-hdt * 9));
    wobble.setFromEuler(wobbleEuler.set(Math.sin(t * 1.1) * 0.012 * (1 - cn), 0, Math.sin(t * 0.8) * 0.012 * (1 - cn)));
    lifeQ.copy(lo.quat).slerp(idQ, cn);
    dieHolder.quaternion.copy(lifeQ).multiply(curQ).multiply(wobble);
    if (cn > 0.01 && (cineDroop > 0.01 || cineWig > 0.01)) dieHolder.quaternion.premultiply(tmpQ.setFromEuler(wobbleEuler.set(0.42 * cineDroop * cn, 0, Math.sin(t * 15) * 0.2 * cineWig * cn)));
    const du = ease(dieU);
    dieGroup.scale.setScalar(dieScaleBase * (1 + handPop * 0.3) * (1 - 0.38 * du) * lo.scale * (1 + 0.75 * cn));
    {
      // (DESIGN.md §139.1) olhando para baixo mais de 20°, o dado da mão baixa, no máximo um terço da altura dele (a 45° ou mais): no celular ele
      // cobria o que se olha embaixo (o canto do 8 da s6, o prato visto do parapeito). Só no jogo: nas cenas, no título e no carregamento, não
      const pd = -pitch;
      const want = mode === 'play' && !lookLocked() ? Math.max(0, Math.min(1, (pd - 0.349) / (0.785 - 0.349))) : 0;
      dieLow += (want * want * (3 - 2 * want) - dieLow) * Math.min(1, hdt * 6);
    }
    dieGroup.position.set(
      ((handX + (-handX - handX) * du) + lo.dx + Math.sin(t * 71) * 0.011 * quizShake * (calmFx ? 0.25 : 1)) * (1 - cn), // na cena: exatamente no centro da tela
      (dieBaseY - (dieLow * dieGroup.scale.y) / 3 + Math.sin(t * 1.6) * 0.012 + (moving ? Math.sin(bob + 1) * 0.012 : 0) + Math.sin(Math.PI * du) * 0.05 + lo.dy + Math.sin(t * 93) * 0.008 * quizShake * (calmFx ? 0.25 : 1)) * (1 - cn) + (cineHop * 0.11 - cineDroop * 0.05) * cn,
      -1,
    );
    if (mode === 'title' || titleTr) titlePose(hdt, lo);
    updateRostos(hdt);
    publishDieScreen();
    dieCam.position.set(0, 0, 0);

    soapKick = Math.max(0, soapKick - dt * 3.5);
    const su = ease(soapU);
    const drawing = brush.active && tool === 'chalk' && !brush.erase;
    const erasing = brush.active && tool === 'chalk' && brush.erase;
    const kk = Math.max(Math.sin(soapKick * Math.PI), drawing ? 0.55 + 0.25 * Math.sin(t * 17) : erasing ? 0.5 + 0.3 * Math.sin(t * 22) : 0);
    soapGroup.scale.setScalar(dieScaleBase * 1.18 * (1 - 0.34 * su));
    // x: de +handX (principal) para -handX (auxiliar); o golpe puxa um pouco pro centro
    const toCenter = -1 + 2 * su;
    soapGroup.position.set(
      handX + (-handX - handX) * su + toCenter * kk * 0.15,
      soapBase.y + Math.sin(t * 1.4 + 1.3) * 0.012 + kk * 0.07 + (moving ? Math.sin(bob) * 0.012 : 0) + Math.sin(Math.PI * su) * 0.05,
      soapBase.z,
    );
    const sgn = 2 * su - 1; // espelha a inclinação conforme a mão
    {
      const arr = chalkDust.geometry.attributes.position.array as Float32Array;
      const active = drawing ? 1 : 0.25;
      for (let i = 0; i < dustN; i++) {
        const ph = (t * (0.7 + active) + i * 0.1) % 1;
        arr[i * 3] = Math.sin(i * 12.9 + t) * 0.12 * ph;
        arr[i * 3 + 1] = -ph * 0.55 * active;
        arr[i * 3 + 2] = 0.78 + Math.cos(i * 7.7) * 0.08;
      }
      chalkDust.geometry.attributes.position.needsUpdate = true;
      chalkDust.visible = drawing || su < 0.5;
    }
    soapHolder.rotation.set(
      SOAP_ROT.x + kk * 0.5,
      sgn * SOAP_ROT.y + Math.sin(t * 0.9) * 0.05 + sgn * kk * 0.3,
      sgn * SOAP_ROT.z + Math.sin(t * 1.1) * 0.03,
    );

    // ── o diário: sobe da bolsa, abre a capa e vira as páginas ──
    {
      dieGroup.visible = ((hasDie && dieState === 'hand' && mode === 'play') || (mode === 'title' && !titleGone && !booting) || titleTr?.k === 'new') && !devNoHud; // (na tela de carregamento o dado é o 2D, pintado no fundo) // sem dado/giz nas mãos até achá-los; arremessado ou posicionado, o dado NÃO fica na mão
      soapGroup.visible = hasChalk && mode === 'play';
      // (a cena da gema nunca pode prender o jogo: um erro nela a encerra com a gema guardada, e o caderno, se foi aberto por cima dela, fecha)
      try {
        if (gemFx.active() && ui.diaryOpen()) ui.setDiary(false);
        gemFx.update(dt > 0 ? wallDt : 0);
      } catch (e) {
        loopError(e, tx(T('cena da gema', 'gem scene', 'escena de la gema')));
        gemFx.abort();
      }
      const hide = book.update(dt > 0 ? wallDt : 0, t);
      if (hide > 0) {
        dieGroup.position.y -= hide * 0.95; // dado e giz saem da frente enquanto o livro está na mão
        soapGroup.position.y -= hide * 0.95;
      }
    }

    body.position.set(pos.x, feetY, pos.z);
    body.rotation.y = yaw;
    // A SOMBRA DA LUZ PRINCIPAL DA SALA (a fresta, o furo do teto; DESIGN.md §106) era refeita TODO quadro: a sala inteira desenhada de
    // novo para o mapa, mesmo com tudo parado (e era aí, girando a câmera parado, que o quadro escapava). Agora: quando o jogador ou o dado
    // se mexem (a cada 2 quadros: a sombra dele acompanha a 30 por segundo), ao chegar na sala, e, de garantia, 10 vezes por segundo (o que se
    // mexe na sala: pilares que sobem, pesos que caem, portas)
    let roomShadow = false;
    const rsl = shadowsOn ? rooms[curRoom]?.shadowLight : undefined;
    if (rsl) {
      rsFrames++;
      const moved = rsBody.distanceToSquared(body.position) > 0.0004 || rsDie.distanceToSquared(worldDie.position) > 0.0004;
      if (rsRoom !== curRoom || rsl.shadow.needsUpdate || (moved && rsFrames >= 2) || rsFrames >= 6) {
        rsl.shadow.needsUpdate = true;
        roomShadow = true;
        rsRoom = curRoom;
        rsFrames = 0;
        rsBody.copy(body.position);
        rsDie.copy(worldDie.position);
      }
    }
    renderer.shadowMap.needsUpdate = roomShadow || shadowsDirty;
    if (PROBE) pf.rs = roomShadow ? 1 : 0;
    fxEye.copy(camera.position);
    updateHot(t);
    updateGrade(dt);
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
    const bookCovers = book.opened() >= 0.99 && mode === 'play';
    const worldEvery = gemFx.active() && COARSE ? 2 : 1;
    bookSkip = worldEvery > 1 ? (bookSkip + 1) % worldEvery : 0;
    const sizeNow = canvas.width * 65536 + canvas.height;
    if ((bookSkip === 0 && !bookCovers) || sizeNow !== drawnSize) {
    drawnSize = sizeNow;
    renderer.info.reset();
    const pr = performance.now();
    if (PROBE) pf.logic = pr - p0;
    const progs0 = renderer.info.programs?.length ?? 0;
    const tex0 = renderer.info.memory.textures;
    renderer.setRenderTarget(rt);
    renderer.setClearColor(fogColor, 1);
    renderer.clear();
    renderer.render(scene, camera);
    if (PROBE) {
      pf.render = performance.now() - pr;
      pf.newProgs = (renderer.info.programs?.length ?? 0) - progs0;
      pf.newTex = renderer.info.memory.textures - tex0;
    }
    // dado e giz do HUD: alvo à parte (fundo transparente), colados por cima no pós-processo
    renderer.setRenderTarget(rtHud);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(dieScene, dieInWorld ? camera : dieCam);
    renderer.setRenderTarget(null);
    {
      const ty = Math.tan((camera.fov * Math.PI) / 360);
      postMat.uniforms.uTan.value.set(ty * camera.aspect, ty);
    }
    renderer.render(postScene, postCam);
    drawn++;
    if (gemFx.active() || book.isOut()) cineStats.worldDraws++;
    }
    const bookOut = book.isOut() || gemFx.active();
    if (bookOut !== bookShown) {
      bookShown = bookOut;
      bookCanvas.style.display = bookOut ? 'block' : 'none';
    }
    {
      // (pedido do Pedro, §144) com o caderno na mão, o mundo atrás fica ESCURECIDO e um pouco borrado: quando o caderno termina de abrir, o
      // mundo para de ser desenhado e o que se vê atrás é o último quadro, parado (o filtro é da página, não custa nada à cena)
      const dim = book.isOut() && mode === 'play';
      if (dim !== worldDim) {
        worldDim = dim;
        canvas.style.transition = 'filter 0.45s ease-out';
        canvas.style.filter = dim ? 'brightness(0.5) saturate(0.75) blur(1.5px)' : '';
      }
    }
    if (bookOut) {
      bookRenderer.render(bookScene, dieCam);
      cineStats.bookDraws++;
    }
    {
      const c = mode !== 'play' || lookLocked(); // (tela inicial e de carregamento contam como cena: a mira só aparece com o jogo de fato começado)
      if (c !== cineWas) {
        cineWas = c;
        opts.onCine?.(c);
      }
      const sk = introSkippable() || passageSkippable() || roomSkippable();
      if (sk !== skipWas) {
        skipWas = sk;
        opts.onIntroSkip?.(sk, passage || roomSkippable() ? 'passage' : 'intro');
      }
    }
    // a foto da miniatura espera o jogador parar (ou, no máximo, 30 s)
    if (thumbPending && !thumbWant && mode === 'play') {
      const turning = Math.abs(yaw - stillYaw) + Math.abs(pitch - stillPitch) > 0.002;
      stillT = moveVel.lengthSq() < 0.0025 && !turning && !cineCam && !ui.diaryOpen() && !book.isOut() && !gemFx.active() ? stillT + rdt : 0; // (nem no meio da cena da gema, §144)
      thumbAge += rdt;
      if (stillT >= 0.6 || thumbAge > 30) {
        thumbWant = true;
        thumbPending = false;
      }
    }
    stillYaw = yaw;
    stillPitch = pitch;
    if (thumbWant) {
      const pt = performance.now();
      captureThumb(); // (logo depois de desenhar: a imagem ainda está no canvas)
      if (PROBE) pf.thumb = performance.now() - pt;
    }
    if (PROBE) {
      pf.total = performance.now() - p0;
      PROBE.push(pf);
      if (PROBE.length > 4000) PROBE.splice(0, 1000);
    }
    if (snapWant) {
      // guarda a imagem (ou o preto) para a transição em pontilhado
      const u = postMat.uniforms.uDis.value;
      postMat.uniforms.uDis.value = -1;
      renderer.setRenderTarget(rtSnap);
      if (snapWant === 'black') {
        renderer.setClearColor(0x0b0912, 1);
        renderer.clear();
      } else renderer.render(postScene, postCam);
      renderer.setRenderTarget(null);
      postMat.uniforms.uDis.value = u;
      snapWant = null;
    }
  };
  raf = requestAnimationFrame(loop);

  // ── Os ganchos de teste (engine/debug.ts) ──
  if (import.meta.env.DEV)
    installDebugHooks(cx);

  return {
    playUi: (name, v = 1) => sfx.play(name, v),
    action,
    place,
    rotate: () => cycleFace(1),
    swapTool,
    setAudio: (m) => sfx.setMode(m),
    setChalkMode: (m) => {
      chalkMode = m;
      brush.active = false;
    },
    clearChalk,
    reset,
    skipIntro,
    restart,
    begin,
    // tela inicial: para onde o olho do dado vai (coordenadas da janela), e o humor (pulinho em "Novo jogo", abatido em "Sair")
    titleLook: (x: number, y: number) => titleInput(x, y),
    titleMood: (m: 'new' | 'quit' | null) => {
      if (m === titleMood) return;
      titleMood = m;
      if (m === 'new') life.react('perk');
      else if (m === 'quit') life.react('sad');
    },
    titleCredits: (on: boolean) => {
      titleCreditsOn = on;
    },
    // as transições: jogo novo (sobe pelo feixe até o branco), continuar (pulinho e pontilhado para o lugar salvo), outro espaço (pontilhado para o preto)
    titleNew: (done: () => void) => {
      if (titleTr) return;
      requestLock(); // (ainda dentro do clique: sem gesto do jogador o navegador recusa prender o mouse)
      titleTr = { k: 'new', t: 0, done };
      sfx.play('room', 0.6);
      sfx.leaveTitle('new'); // um arpejo sobe com a câmera até o branco, e o som some antes de a página recarregar
    },
    titleGo: (done?: () => void, reload = false) => {
      if (titleTr) return;
      requestLock(); // (ainda dentro do clique)
      life.react('joy');
      titleTr = { k: reload ? 'out' : 'go', t: 0, done };
      sfx.play('throw', 0.4);
      sfx.leaveTitle(reload ? 'out' : 'go'); // a música do menu some; a do jogo entra depois do pontilhado
    },
    // ao abrir a página logo depois de escolher outro espaço: aparece em pontilhado a partir do preto
    titleReveal,
    bootGo,
    loadGo: () => {
      if (mode === 'load') loadGo();
    },
    fadeInFromBlack: () => {
      snapWant = 'black';
      disT = 0;
      disDir = 1;
    },
    toTitle: () => {
      sfx.fadeAll(0.25); // (sem corte seco ao recarregar)
      saveGame(() => location.replace(location.pathname + location.search));
    },
    saveNow: () => saveGame(),
    lock: requestLock,
    benchRooms: () => rooms.map((r) => r.name),
    benchView: (v) => {
      if (!BENCH) return;
      if (!v) {
        benchCam = null;
        return;
      }
      const y0 = rooms[v.room].startYaw + places[v.room].yaw;
      if (v.room !== curRoom || !benchCam) {
        spawnIn(v.room);
        // uns passos para dentro: a entrada às vezes ainda é o corredor, e ali se vê menos da sala do que o jogador vê ao entrar
        pos.x -= Math.sin(y0) * 2.5;
        pos.z -= Math.cos(y0) * 2.5;
        applyActive();
      }
      moveVel.set(0, 0, 0);
      benchCam = { yaw: y0 + v.yaw, pitch: v.pitch };
    },
    benchRes: () => ({ w: rt.width, h: rt.height }),
    benchReady: () => warmState === 'done' && (texQueue.length === 0 || performance.now() - warmT0 > 25000),
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      unsubProgress();
      unsubDiaryFaces();
      window.removeEventListener('pointerdown', onSkip);
      window.removeEventListener('keydown', onSkip);
      book.dispose();
      unsubConfig();
      window.removeEventListener('pointermove', onTitleMove);
      window.removeEventListener('pointerdown', onTitleDown);
      window.removeEventListener('keydown', onTitleKey);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('pointerlockerror', onLockError);
      document.removeEventListener('pointerlockchange', onLockChange);
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      document.removeEventListener('visibilitychange', onVis);
      if (locked()) document.exitPointerLock();
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onContext);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      renderer.dispose();
      rt.dispose();
      window.removeEventListener('resize', sizeBook);
      bookRenderer.dispose();
      bookCanvas.remove();
      rtHud.dispose();
    },
  };
}
