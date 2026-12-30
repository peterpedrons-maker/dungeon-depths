// Motor do jogo: renderização pixel art (alvo de baixa resolução + paleta fixa +
// contorno + dithering), mãos no HUD (dado e pedra-sabão), física do dado, movimento
// do jogador, giz livre e a passagem de uma sala para a outra.
// Os subsistemas grandes moram em engine/ (DESIGN.md §145): cada um é uma fábrica que recebe `cx`, o contexto com getters e setters das
// variáveis daqui; o createScene continua sendo o dono do estado e do laço.

import './luz'; // (primeiro: ajusta os pedaços de shader antes de qualquer material, §268)
import { sombraDoQueSeCorta } from './corteSombra';
import { conquistas } from '../story/conquistas';
import { aguaCena, sentinelaDaAgua } from './agua';
import * as THREE from 'three';
import { makePuffs } from './puffs';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { T, tx, type Text } from '../i18n';
import { roomTitle } from '../story/roomnames';
import { flameFrames, soapSideTexture, soapTipTexture, soapWrapTexture } from './textures';
import { dieSketchBlend } from './dietex';
import { Chalk } from './chalk';
import { Sfx } from './audio';
import { Place } from './place';
import { CAP2, IR, JUIZ, PLANTA_ON } from './plan';
import { DEMO } from '../demo';
import { irFlags, irStart } from './engine/ir';
import { createDiaryBook } from '../book/book3d';
import { diary } from '../story/diary';
import { dialogue } from '../story/dialogue';
import { ui } from '../story/ui';
import { prologo } from '../story/prologo';
import { MAX_STAGE, progress, type Flag } from '../story/progress';
import { chatter } from '../story/chatter';
import { quiz, type QuizDef } from '../story/quiz';
import { configStore } from '../story/config';
import { saves } from '../story/save';
import { createMetades } from './engine/metades';
import { createAosPoucos } from './engine/aospoucos';
import { convsFromMarcos } from '../story/conversas';
import { createFinais } from './engine/finais';
import { createViagem } from './engine/viagem';
import { layoutWorld, setWorld } from '../story/worldmap';
import type { SketchKind } from './sketch';
import type { LifeTarget } from './dielife';
import type { AltarPhase, Ctx, DieState, Interactable, Room } from './types';
import { LINGER_MS, lineMs } from '../story/writing';
import { type ScribePose } from './scribe';
import { makeScribeRig, preloadScribeRig } from './scribeRig';
import { makeGemScene } from './gemscene';

import { BENCH, FOG, LAB, VITRINE, METADES, metadeDe, mundo, SALAS } from './engine/constants';
import type { PalMix, PassageState, Slot, TitleAct } from './engine/kinds';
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
import { initEco } from './engine/eco';
import { initTroca } from './engine/troca';
import { entaoEmpurra, entaoMira, initEntao } from './engine/entao';
import { initNao } from './engine/nao';
import { createWorld } from './engine/world';
import { createReading } from './engine/reading';
import { BUDGET, SHADOWS, createLights } from './engine/lights';
import { criaTelaViva } from '../ui/loadviva';
import { soAsAcordadas } from './engine/acordadas';
import { createSombras } from './engine/sombras';
import { createInput } from './engine/input';
import { createMovement } from './engine/movement';
import { createPainel, PAINEL } from './engine/painel';
import { createAmbience } from './engine/ambience';
import { createFrame } from './engine/frame';
import { createDieHud } from './engine/diehud';
import { createDie, createDieThrow } from './engine/die';
import { createQuality } from './engine/quality';
import { createSave } from './engine/save';

const TOCAR_LOUSA = T('Tocar a lousa', 'Touch the board', 'Tocar la pizarra');

export function createScene(canvas: HTMLCanvasElement, opts: SceneOptions = {}): SceneApi {
  // ── o contexto dos módulos de engine/ (DESIGN.md §145): getters (e setters) das variáveis daqui que eles usam (lidos na hora do uso) ──
  const cx = {
    get accentK() { return accentK; }, set accentK(v) { accentK = v; }, get accentLight() { return accentLight; },
    get accentNear() { return accentNear; }, set accentNear(v) { accentNear = v; }, get action() { return action; },
    get activeRooms() { return activeRooms; }, get aimPoint() { return aimPoint; }, get altar() { return altar; },
    get altarTick() { return altarTick; }, get empresta() { return empresta; }, get emprestimo() { return emprestimo; }, get emprestimoTick() { return emprestimoTick; }, get ambient() { return ambient; }, get ambientSound() { return ambientSound; },
    get animFrom() { return animFrom; }, get animT() { return animT; }, set animT(v) { animT = v; }, get animTo() { return animTo; },
    get realWorld() { return realWorld; }, get mapaCru() { return mapaCru; }, get montaSala() { return montaSala; }, get desmontaSala() { return desmontaSala; }, get ligaTudo() { return ligaTudo; }, get ehFantasma() { return ehFantasma; },
    get finais() { return finais; }, get chaoViagem() { return viagem.chao; }, get viagemTick() { return viagem.tick; }, get viagemParte() { return viagem.parte; }, get viagemCabine() { return viagem.parteDaCabine; }, get showCard() { return showCard; }, get cardLeft() { return cardLeft; }, get viagemEstado() { return viagem.estado; }, get viagemFechada() { return viagem.fechada; }, get luzesViagem() { return () => finais.luzes() ?? viagem.luzes(); },
    get telaViva() { return telaViva; }, get sombras() { return sombras; }, get acordadas() { return acordadas; }, get memNaChegada() { return memNaChegada; }, get filaDaPlaca() { return filaDaPlaca; }, get aosPoucos() { return aosPoucos; }, get tapado() { return tapado; }, get remonta() { return remonta; }, get segura() { return segura; }, get remontando() { return remontando; }, get restoDoMundo() { return restoDoMundo; }, get lugarDoMundo() { return lugarDoMundo; }, get emEspera() { return emEspera; }, get trocaAgora() { return metades.agora; }, get viajando() { return viagem.ativa; }, get trocando() { return metades.trocando; }, get trocaPasso() { return metades.passo; }, get viajarTeste() { return viajarTeste; }, get foraDaMetade() { return foraDaMetade; },
    get announced() { return announced; }, get applyActive() { return applyActive; }, get applyFace() { return applyFace; },
    get arcTo() { return arcTo; }, get autoWalk() { return autoWalk; }, set autoWalk(v) { autoWalk = v; }, get begin() { return begin; },
    get benchCam() { return benchCam; }, get blendAtmosphere() { return blendAtmosphere; }, get bob() { return bob; }, set bob(v) { bob = v; },
    get bobAmp() { return bobAmp; }, set bobAmp(v) { bobAmp = v; }, get body() { return body; }, get corpo() { return corpo; }, get book() { return book; },
    get bookCanvas() { return bookCanvas; }, get bookRenderer() { return bookRenderer; }, get bookScene() { return bookScene; },
    get bookShown() { return bookShown; }, set bookShown(v) { bookShown = v; }, get bookSkip() { return bookSkip; },
    set bookSkip(v) { bookSkip = v; }, get booting() { return booting; }, set booting(v) { booting = v; }, get bootTick() { return bootTick; },
    get bounds() { return bounds; }, get brush() { return brush; }, get budget() { return budget; }, set budget(v) { budget = v; },
    get buildLightPools() { return buildLightPools; }, get burn() { return burn; }, set burn(v) { burn = v; }, get burnHeat() { return burnHeat; },
    get busy() { return busy; }, get calmFx() { return calmFx; }, set calmFx(v) { calmFx = v; }, get CAM_FAR() { return CAM_FAR; },
    get CAM_NEAR() { return CAM_NEAR; }, get camera() { return camera; }, get camTween() { return camTween; }, set camTween(v) { camTween = v; },
    get canvas() { return canvas; }, get caption() { return caption; }, get captureThumb() { return captureThumb; },
    get ceilingDust() { return ceilingDust; }, get chalk() { return chalk; }, get CHALK_OK() { return CHALK_OK; },
    get chalkDust() { return chalkDust; }, get chalkMode() { return chalkMode; }, get chatCool() { return chatCool; },
    set chatCool(v) { chatCool = v; }, get chatFn() { return chatFn; }, get chatTick() { return chatTick; }, get cineCam() { return cineCam; },
    set cineCam(v) { cineCam = v; }, get cineDroop() { return cineDroop; }, set cineDroop(v) { cineDroop = v; }, get cineHop() { return cineHop; },
    set cineHop(v) { cineHop = v; }, get cineHopV() { return cineHopV; }, set cineHopV(v) { cineHopV = v; }, get cineStats() { return cineStats; },
    get cineWas() { return cineWas; }, set cineWas(v) { cineWas = v; }, get cineWig() { return cineWig; }, set cineWig(v) { cineWig = v; },
    get clamp() { return clamp; }, get clearChalk() { return clearChalk; }, get COARSE() { return COARSE; }, get coarse() { return coarse; },
    get complete() { return complete; }, set complete(v) { complete = v; }, get computeTarget() { return computeTarget; },
    get connectorAt() { return connectorAt; }, get connectors() { return connectors; }, get culledRooms() { return culledRooms; },
    get cullOn() { return cullOn; }, set cullOn(v) { cullOn = v; }, get curQ() { return curQ; }, get curRoom() { return curRoom; },
    set curRoom(v) { curRoom = v; }, get cycleFace() { return cycleFace; }, get darkCb() { return darkCb; }, set darkCb(v) { darkCb = v; },
    get darkHold() { return darkHold; }, set darkHold(v) { darkHold = v; }, get darkK() { return darkK; }, set darkK(v) { darkK = v; },
    get darkQ() { return darkQ; }, set darkQ(v) { darkQ = v; }, get devNoHud() { return devNoHud; }, set devNoHud(v) { devNoHud = v; },
    get diaryWas() { return diaryWas; }, set diaryWas(v) { diaryWas = v; }, get DIE_IN_HAND() { return DIE_IN_HAND; },
    get dieBaseY() { return dieBaseY; }, set dieBaseY(v) { dieBaseY = v; }, get dieCam() { return dieCam; }, get dieCine() { return dieCine; },
    set dieCine(v) { dieCine = v; }, get dieCineTarget() { return dieCineTarget; }, set dieCineTarget(v) { dieCineTarget = v; },
    get dieCssX() { return dieCssX; }, set dieCssX(v) { dieCssX = v; }, get dieCssY() { return dieCssY; }, set dieCssY(v) { dieCssY = v; },
    get dieGroup() { return dieGroup; }, get dieHolder() { return dieHolder; }, get dieInWorld() { return dieInWorld; },
    set dieInWorld(v) { dieInWorld = v; }, get dieLow() { return dieLow; }, set dieLow(v) { dieLow = v; }, get dieMats() { return dieMats; },
    get dieNdc() { return dieNdc; }, get dieOnScreen() { return dieOnScreen; }, get dieP() { return dieP; }, get dieRoll() { return dieRoll; },
    set dieRoll(v) { dieRoll = v; }, get dieRoom() { return dieRoom; }, set dieRoom(v) { dieRoom = v; }, get dieScaleBase() { return dieScaleBase; },
    set dieScaleBase(v) { dieScaleBase = v; }, get dieScene() { return dieScene; }, get dieShadow() { return dieShadow; },
    get dieShadowMat() { return dieShadowMat; }, get dieState() { return dieState; }, set dieState(v) { dieState = v; },
    get dieThrown() { return dieThrown; }, set dieThrown(v) { dieThrown = v; }, get dieU() { return dieU; }, set dieU(v) { dieU = v; },
    get dieV() { return dieV; }, get dieW() { return dieW; }, get disDir() { return disDir; }, set disDir(v) { disDir = v; },
    get disT() { return disT; }, set disT(v) { disT = v; }, get disTick() { return disTick; }, get drawn() { return drawn; },
    set drawn(v) { drawn = v; }, get drawnSize() { return drawnSize; }, set drawnSize(v) { drawnSize = v; }, get dripUpd() { return dripUpd; },
    get dropWatch() { return dropWatch; }, set dropWatch(v) { dropWatch = v; }, get dustN() { return dustN; }, get dynEma() { return dynEma; },
    set dynEma(v) { dynEma = v; }, get dynStep() { return dynStep; }, set dynStep(v) { dynStep = v; }, get dynTick() { return dynTick; },
    get endBurn() { return endBurn; }, get endSketch() { return endSketch; }, get endWorldRosto() { return endWorldRosto; },
    get entryOf() { return entryOf; }, get eraseArmed() { return eraseArmed; }, set eraseArmed(v) { eraseArmed = v; },
    get exitOf() { return exitOf; }, get EYE() { return EYE; }, get eyesShut() { return eyesShut; }, set eyesShut(v) { eyesShut = v; },
    get face() { return face; }, set face(v) { face = v; }, get FACE_N() { return FACE_N; }, get FACE_N_LOCAL() { return FACE_N_LOCAL; },
    get FACE_UP() { return FACE_UP; }, get faceQ() { return faceQ; }, get faceFlash() { return faceFlash; }, get flashFace() { return flashFace; }, get fadeMat() { return fadeMat; }, get fadeQuad() { return fadeQuad; },
    get fallQ() { return fallQ; }, get FAR() { return FAR; }, get feetY() { return feetY; }, set feetY(v) { feetY = v; }, get fill() { return fill; },
    get finishGo() { return finishGo; }, get painel() { return painel; }, get placeDieAt() { return placeDieAt; },
    get onPainel() { return opts.onPainel; }, get blocked() { return blockedUi; }, get fireAimOn() { return fireAimOn; }, get fireAimPt() { return fireAimPt; },
    get fogColor() { return fogColor; }, get forcedLook() { return forcedLook; }, set forcedLook(v) { forcedLook = v; },
    get fovBase() { return fovBase; }, set fovBase(v) { fovBase = v; }, get fovCine() { return fovCine; }, set fovCine(v) { fovCine = v; },
    get fpsCap() { return fpsCap; }, set fpsCap(v) { fpsCap = v; }, get FRONT() { return FRONT; }, get fwdV() { return fwdV; },
    get gemFx() { return gemFx; }, get gems() { return gems; }, set gems(v) { gems = v; }, get ghost() { return ghost; },
    get ghostMat() { return ghostMat; }, get gN() { return gN; }, get goT() { return goT; }, set goT(v) { goT = v; },
    get handDim() { return handDim; }, set handDim(v) { handDim = v; }, get handPop() { return handPop; }, set handPop(v) { handPop = v; },
    get handTalk() { return handTalk; }, set handTalk(v) { handTalk = v; }, get handWorld() { return handWorld; }, get handX() { return handX; },
    set handX(v) { handX = v; }, get hasChalk() { return hasChalk; }, set hasChalk(v) { hasChalk = v; }, get hasDie() { return hasDie; },
    set hasDie(v) { hasDie = v; }, get heldPiece() { return heldPiece; }, set heldPiece(v) { heldPiece = v; }, get holds() { return holds; },
    set holds(v) { holds = v; }, get hudHalfW() { return hudHalfW; }, set hudHalfW(v) { hudHalfW = v; }, get idQ() { return idQ; },
    get inExitCorridor() { return inExitCorridor; }, get inscGlow() { return inscGlow; }, set inscGlow(v) { inscGlow = v; },
    get interact() { return interact; }, get intro() { return intro; }, get introDrop() { return introDrop; }, get introEase() { return introEase; },
    get introGen() { return introGen; }, get introRoll() { return introRoll; }, get introSkippable() { return introSkippable; },
    get invY() { return invY; }, set invY(v) { invY = v; }, get key() { return key; }, get keys() { return keys; },
    get landKick() { return landKick; }, set landKick(v) { landKick = v; }, get landQ() { return landQ; }, set landQ(v) { landQ = v; },
    get last() { return last; }, set last(v) { last = v; },
    get lastStepIdx() { return lastStepIdx; }, set lastStepIdx(v) { lastStepIdx = v; }, get lastStepY() { return lastStepY; },
    set lastStepY(v) { lastStepY = v; }, get lateAnnounce() { return lateAnnounce; }, set lateAnnounce(v) { lateAnnounce = v; },
    get lcl() { return lcl; }, get life() { return life; }, get lifeGlow() { return lifeGlow; }, set lifeGlow(v) { lifeGlow = v; },
    get lifeQ() { return lifeQ; }, get lifeTarget() { return lifeTarget; }, get lightScale() { return lightScale; },
    get loadBackTick() { return loadBackTick; }, get loadT() { return loadT; }, set loadT(v) { loadT = v; }, get loadTarget() { return loadTarget; },
    get locked() { return locked; }, get lookAtWorld() { return lookAtWorld; }, get lookDir() { return lookDir; },
    get lookedPos() { return lookedPos; }, get lookedT() { return lookedT; }, set lookedT(v) { lookedT = v; },
    get lookLocked() { return lookLocked; }, get hudQuiet() { return hudQuiet; }, get quietUntil() { return quietUntil; }, set quietUntil(v) { quietUntil = v; },
    get lutFor() { return lutFor; }, get makeCtx() { return makeCtx; },
    get MAX_SPEED() { return MAX_SPEED; }, get mode() { return mode; }, set mode(v) { mode = v; }, get move() { return move; },
    get moveVel() { return moveVel; }, get ndc0() { return ndc0; }, get nearSurfaces() { return nearSurfaces; }, get nrmW() { return nrmW; },
    get nW() { return nW; }, get onMilestone() { return onMilestone; }, get opts() { return opts; }, get outdoor() { return outdoor; },
    get outsideAtmo() { return outsideAtmo; }, set outsideAtmo(v) { outsideAtmo = v; }, get paintAt() { return paintAt; },
    get panOf() { return panOf; }, get passage() { return passage; }, set passage(v) { passage = v; }, get palMix() { return palMix; }, set palMix(v) { palMix = v; },
    get passageSkippable() { return passageSkippable; }, get passageTick() { return passageTick; }, get passRoll() { return passRoll; },
    set passRoll(v) { passRoll = v; }, get PHYS() { return PHYS; }, get pickup() { return pickup; }, set pickup(v) { pickup = v; },
    get pinned() { return pinned; }, set pinned(v) { pinned = v; }, get pitch() { return pitch; }, set pitch(v) { pitch = v; },
    get pixScale() { return pixScale; }, set pixScale(v) { pixScale = v; }, get place() { return place; }, get places() { return places; },
    get playTime() { return playTime; }, set playTime(v) { playTime = v; }, get portals() { return portals; }, get pos() { return pos; },
    get postCam() { return postCam; }, get postMat() { return postMat; }, get postScene() { return postScene; },
    get promptLabel() { return promptLabel; }, set promptLabel(v) { promptLabel = v; }, get publishDieScreen() { return publishDieScreen; },
    get puffs() { return puffs; }, get puffWarm() { return puffWarm; }, get quizBeat() { return quizBeat; }, set quizBeat(v) { quizBeat = v; },
    get quizCalm() { return quizCalm; }, get quizDef() { return quizDef; }, set quizDef(v) { quizDef = v; }, get quizPh() { return quizPh; },
    set quizPh(v) { quizPh = v; }, get quizRoom() { return quizRoom; }, set quizRoom(v) { quizRoom = v; }, get quizShake() { return quizShake; },
    set quizShake(v) { quizShake = v; }, get quizT() { return quizT; }, set quizT(v) { quizT = v; }, get quizTick() { return quizTick; },
    get quizWhere() { return quizWhere; }, get R() { return R; }, get raf() { return raf; }, set raf(v) { raf = v; }, get ray() { return ray; },
    get readInscriptions() { return readInscriptions; }, get readySent() { return readySent; }, set readySent(v) { readySent = v; },
    get readyTick() { return readyTick; }, get recall() { return recall; }, get renderer() { return renderer; },
    get requestLock() { return requestLock; }, get reset() { return reset; }, get resetDie() { return resetDie; }, get restQ() { return restQ; },
    get restReturn() { return restReturn; }, set restReturn(v) { restReturn = v; }, get restTimer() { return restTimer; },
    set restTimer(v) { restTimer = v; }, get rightV() { return rightV; }, get RIM_OUT() { return RIM_OUT; }, get roomAt() { return roomAt; },
    get rooms() { return rooms; }, get roomSkip() { return roomSkip; }, set roomSkip(v) { roomSkip = v; },
    get roomSkippable() { return roomSkippable; }, get rostoP() { return rostoP; }, get rt() { return rt; }, get rtHud() { return rtHud; },
    get rtSnap() { return rtSnap; }, get saveGame() { return saveGame; }, get saveIn() { return saveIn; }, set saveIn(v) { saveIn = v; },
    get saySay() { return saySay; }, get scanFireAim() { return scanFireAim; }, get scanInteract() { return scanInteract; },
    get scene() { return scene; }, get SCRIBE_AT() { return SCRIBE_AT; }, get SCRIBE_FROM() { return SCRIBE_FROM; },
    get scribeDie() { return scribeDie; }, set scribeDie(v) { scribeDie = v; }, get scribeDrop() { return scribeDrop; },
    set scribeDrop(v) { scribeDrop = v; }, get scribeHand() { return scribeHand; }, get scribeLook() { return scribeLook; },
    get selectFace() { return selectFace; }, get skippable() { return skippable; }, get sensMouse() { return sensMouse; }, set sensMouse(v) { sensMouse = v; },
    get sensTouch() { return sensTouch; }, set sensTouch(v) { sensTouch = v; }, get setCulled() { return setCulled; },
    get setTool() { return setTool; }, get sfx() { return sfx; }, get shadowCfg() { return shadowCfg; }, set shadowCfg(v) { shadowCfg = v; },
    get shadowsDirty() { return shadowsDirty; }, set shadowsDirty(v) { shadowsDirty = v; }, get shadowsOn() { return shadowsOn; },
    set shadowsOn(v) { shadowsOn = v; }, get shaftWorld() { return shaftWorld; }, get shakeHold() { return shakeHold; },
    set shakeHold(v) { shakeHold = v; }, get shakeK() { return shakeK; }, set shakeK(v) { shakeK = v; }, get shakeT() { return shakeT; },
    set shakeT(v) { shakeT = v; }, get shapeLight() { return shapeLight; }, get showSketch() { return showSketch; }, get SK_IN1() { return SK_IN1; },
    get SK_LIFE() { return SK_LIFE; }, get SKETCH_MAX() { return SKETCH_MAX; }, get SKETCH_SPIN() { return SKETCH_SPIN; },
    get SKETCH_WORDS() { return SKETCH_WORDS; }, get sketchCount() { return sketchCount; }, get sketchOn() { return sketchOn; },
    set sketchOn(v) { sketchOn = v; }, get sketchP() { return sketchP; }, get skipWas() { return skipWas; }, set skipWas(v) { skipWas = v; },
    get slots() { return slots; }, set slots(v) { slots = v; }, get snapWant() { return snapWant; }, set snapWant(v) { snapWant = v; },
    get SOAP_ROT() { return SOAP_ROT; }, get soapBase() { return soapBase; }, get soapGroup() { return soapGroup; },
    get soapHolder() { return soapHolder; }, get soapKick() { return soapKick; }, set soapKick(v) { soapKick = v; }, get soapU() { return soapU; },
    set soapU(v) { soapU = v; }, get solvedRang() { return solvedRang; }, get solvedTick() { return solvedTick; },
    get solvedWas() { return solvedWas; }, get solveWatch() { return solveWatch; }, get spawnIn() { return spawnIn; }, get spin() { return spin; },
    set spin(v) { spin = v; }, get spinHold() { return spinHold; }, set spinHold(v) { spinHold = v; }, get spinSnap() { return spinSnap; },
    get spinTo() { return spinTo; }, set spinTo(v) { spinTo = v; }, get sPos() { return sPos; }, get sslots() { return sslots; },
    set sslots(v) { sslots = v; }, get stageK() { return stageK; }, get startAltar() { return startAltar; }, get startBurn() { return startBurn; },
    get startIntro() { return startIntro; }, get startPassage() { return startPassage; }, get startScribeDrop() { return startScribeDrop; },
    get stepDie() { return stepDie; }, get stickX() { return stickX; }, set stickX(v) { stickX = v; }, get stickY() { return stickY; },
    set stickY(v) { stickY = v; }, get stillT() { return stillT; }, set stillT(v) { stillT = v; }, get STRIDE() { return STRIDE; },
    get swapTool() { return swapTool; }, get t() { return t; }, set t(v) { t = v; }, get tAct() { return tAct; }, set tAct(v) { tAct = v; },
    get tActIn() { return tActIn; }, set tActIn(v) { tActIn = v; }, get talkGen() { return talkGen; }, get talkGlow() { return talkGlow; },
    set talkGlow(v) { talkGlow = v; }, get talkingNow() { return talkingNow; }, get talkSeq() { return talkSeq; },
    get talkUntil() { return talkUntil; }, set talkUntil(v) { talkUntil = v; }, get targetQ() { return targetQ; }, get TB() { return TB; },
    get texQueue() { return texQueue; }, get thrownFace() { return thrownFace; }, set thrownFace(v) { thrownFace = v; },
    get thumbAge() { return thumbAge; }, set thumbAge(v) { thumbAge = v; }, get thumbPending() { return thumbPending; },
    set thumbPending(v) { thumbPending = v; }, get thumbWant() { return thumbWant; }, set thumbWant(v) { thumbWant = v; },
    get tilt() { return tilt; }, get tiltNow() { return tiltNow; }, get titleActTick() { return titleActTick; }, get titleCam() { return titleCam; },
    get titleCreditsOn() { return titleCreditsOn; }, get titleDieHome() { return titleDieHome; }, get titleFocus() { return titleFocus; },
    get titleGone() { return titleGone; }, set titleGone(v) { titleGone = v; }, get titleIdle() { return titleIdle; },
    set titleIdle(v) { titleIdle = v; }, get titlePose() { return titlePose; }, get titleRim() { return titleRim; },
    get titleShadow() { return titleShadow; }, get titleTarget() { return titleTarget; }, set titleTarget(v) { titleTarget = v; },
    get titleTick() { return titleTick; }, get titleTr() { return titleTr; }, set titleTr(v) { titleTr = v; }, get titleY() { return titleY; },
    set titleY(v) { titleY = v; }, get tmpAxis() { return tmpAxis; }, get tmpC() { return tmpC; }, get tmpN() { return tmpN; },
    get tmpQ() { return tmpQ; }, get tmpV() { return tmpV; }, get toIns() { return toIns; }, get toL() { return toL; }, get tool() { return tool; },
    set tool(v) { tool = v; }, get topScribe() { return topScribe; }, set topScribe(v) { topScribe = v; }, get toW() { return toW; },
    get TT() { return TT; }, get updateBurn() { return updateBurn; }, get updateGrade() { return updateGrade; },
    get updateHot() { return updateHot; }, get updateIntro() { return updateIntro; }, get updateLights() { return updateLights; },
    get updateMats() { return updateMats; }, get updateRostos() { return updateRostos; }, get updateScribeDrop() { return updateScribeDrop; },
    get updateWorld() { return updateWorld; }, get veil() { return veil; }, set veil(v) { veil = v; }, get veilGo() { return veilGo; },
    set veilGo(v) { veilGo = v; }, get veilQuad() { return veilQuad; }, set veilQuad(v) { veilQuad = v; }, get veilTick() { return veilTick; },
    get vertical() { return vertical; }, get eyeOff() { return eyeOff; }, get VRAM() { return VRAM; }, get vramRoom() { return vramRoom; }, set vramRoom(v) { vramRoom = v; },
    get vramStats() { return vramStats; }, get vy() { return vy; }, set vy(v) { vy = v; }, get wakeHop() { return wakeHop; },
    set wakeHop(v) { wakeHop = v; }, get wakeHopV() { return wakeHopV; }, set wakeHopV(v) { wakeHopV = v; }, get walkK() { return walkK; },
    set walkK(v) { walkK = v; }, get warmState() { return warmState; }, set warmState(v) { warmState = v; }, get warmT0() { return warmT0; },
    set warmT0(v) { warmT0 = v; }, get wellWorld() { return wellWorld; }, get wobble() { return wobble; }, get wobbleEuler() { return wobbleEuler; },
    get worldDie() { return worldDie; }, get worldDim() { return worldDim; }, set worldDim(v) { worldDim = v; },
    get worldModel() { return worldModel; }, get wtmp() { return wtmp; }, get Y_AXIS() { return Y_AXIS; }, get yaw() { return yaw; },
    set yaw(v) { yaw = v; },
  };
  // ── (fim do contexto) ──
  // som: só liga depois do primeiro toque/tecla (regra dos navegadores)
  const sfx = new Sfx();
  sfx.tudoJa = saves.meta()?.metade === 1 || new URLSearchParams(location.search).has('ir'); // (o salvo da metade de baixo: as gravações de lá também seguram a barra)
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
  // (§341) as peças paradas das salas vão para o mapa de sombra em blocos (tem de ser o primeiro a embrulhar o passe: os outros, por fora, devolvem as camadas antes dele)
  const sombras = createSombras({
    renderer,
    get scene() { return scene; },
    vivas: () => {
      const l: THREE.Object3D[] = [];
      activeRooms.forEach((i) => !culledRooms.has(i) && rooms[i].group.visible && l.push(rooms[i].group));
      for (const c of connectors) if (activeRooms.has(c.from) || activeRooms.has(c.to)) l.push(c.group);
      return l;
    },
  });
  const acordadas = soAsAcordadas({ renderer, get scene() { return scene; }, dorme: (g) => dorme(g), tudo: () => sombras.estado.pula > 0 });
  sombraDoQueSeCorta(renderer); // (o que uma sala corta do desenho continua a fazer sombra)

  // sala (com textura de profundidade, usada pro contorno) e dado/pedra do HUD
  const rt = new THREE.WebGLRenderTarget(64, 64, {
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
    type: THREE.HalfFloatType,
    depthTexture: Object.assign(new THREE.DepthTexture(64, 64), { type: THREE.UnsignedIntType }),
  });
  aguaCena.rt = rt; // (a água lê o que há embaixo e em volta dela nesta imagem, §268)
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
  // (§341) a tela de carregamento anda numa linha separada (no celular, o motor pinta-a como sempre)
  const coresDe1 = lutFor(1).image as { data: Uint8Array<ArrayBuffer>; width: number };
  const telaViva = window.matchMedia('(pointer: coarse)').matches ? null : criaTelaViva(canvas, coresDe1.data, coresDe1.width);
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
  scene.add(ambReal, hemi, sideKey, sentinelaDaAgua());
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
  // Na tela inicial o dado da mão é desenhado com a CÂMERA DO MUNDO, no ponto do chão da sala em que ele caiu (perspectiva e profundidade da
  // sala), mas continua na camada dele (luz própria, nítido, sem o bloom da sala). No jogo, com a câmera do HUD.
  let dieInWorld = false;
  let face = 1; // face escolhida (virada pra cima no HUD)
  let thrownFace = 3; // face do dado que está lá fora
  let dieThrown = true; // false = foi posicionado (não pega a gema)
  let handDim = 0; // 0 = dado na mão, 1 = dado lá fora
  let burnHeat = 0; // 0..1: o dado esquentando na cena de queimar
  let talkGlow = 0; // o dado caído brilha quando fala
  let handTalk = 0; // o dado da mão pulsa quando fala
  let eyesShut = false; // (tela inicial: o piscar lento antes do jogo novo)
  let lifeGlow = 1; // multiplicador do brilho das gemas vindo da "vida"
  let lookedT = 99; // há quanto tempo
  let titleTarget: LifeTarget | null = null; // tela inicial: para onde o olho do dado vai (o mouse, a opção marcada, o dedo)
  // fala do dado (balão): da mão ou, antes de pegá-lo, do dado caído no chão.
  // As falas da HISTÓRIA têm prioridade: enquanto uma está sendo escrita ou lida (`talkUntil`), a tradução por desenho e os comentários soltos esperam
  // (antes os dois disputavam o mesmo balão e um apagava o outro no meio da escrita).
  let talkUntil = 0;
  let forcedLook: { p: THREE.Vector3; until: number } | null = null;
  let talkGen = 0; // (pular a abertura cancela as falas do dado que ainda iam aparecer)
  let dieCssX = -1;
  let dieCssY = -1;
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
  let spin = Math.PI; // começa com uma face lateral bem de frente
  let spinTo: number | null = null; // o próximo quarto de volta (o dado vira em PASSOS, não sem parar)
  let spinHold = 9;
  // ── O DADO: AS MALHAS E O HUD (engine/diehud.ts) ──
  const {
    dieMats, dieScene, key, fill, dieCam, dieGroup, dieHolder, TB, dieOnScreen, titleRim, worldDie, worldModel, dieShadowMat, dieShadow, body, corpo,
    ghostMat, ghost, tilt, targetQ, curQ, wobble, wobbleEuler, Y_AXIS, faceQ, tiltNow, idQ, lifeQ, computeTarget, rostoP, life, dieNdc, lookedPos,
    lifeTarget, talkingNow, saySay, publishDieScreen, SKETCH_WORDS, SKETCH_MAX, SKETCH_SPIN, sketchCount, SK_IN1, SK_LIFE, endSketch, sketchP,
    showSketch, updateMats, applyFace, FACE_UP, FRONT, FACE_N_LOCAL, FACE_N, nW, updateRostos, unsubProgress, unsubDiaryFaces, spinSnap, flash: faceFlash, flashFace,
  } = createDieHud(cx);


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
    else {
      chalk.add(hit.point, nrm, hit.object.id);
      conquistas.fez('giz');
    }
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
    4: { speed: 10, up: 0.1, g: 14, e: 0.35, fr: 3 }, // Troca (docs/cap4/puzzles.md §M.3, `fisica4` dos blocos SALA): leve e direto, alcança um gancho a 3 m de altura a ~5 m
    5: { speed: 8, up: 0.1, g: 22, e: 0.12, fr: 6 }, // Deslizar (docs/REGRAS_FACES.md §3.6): cai e fica, leve; quem desliza é o empurrão (engine/entao.ts)
    6: { speed: 15, up: 0.03, g: 6, e: 0.35, fr: 4 }, // Atravessar (docs/REGRAS_FACES.md §4.4): voa reto e cai pouco (engine/nao.ts)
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

  const caption = (title: Text, sub: Text, color: string, kind?: 'room' | 'recusa') => opts.onCaption?.(tx(title), tx(sub), color, kind); // (os três idiomas: src/i18n.ts)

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
  // com o capítulo 2 (`CAP2`, o padrão desde §182: o giz da cena da s9 continua na mão ao voltar ao jogo salvo, e o Arquivo Alto o pede, §136)
  const CHALK_OK = LAB || CAP2;
  let hasChalk = CHALK_OK && progress.has('giz');

  let camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number } = null;
  let intro: null | { ph: number; t: number } = null;
  let burn: null | { t: number; dur: number } = null;
  let dropWatch: { t: number; cb: () => void } | null = null; // esperando o dado que caiu do poço parar no chão
  // ── abertura (DESIGN.md §32–33, refeita na §187: tudo do ponto de vista do jogador, lá de baixo): o barulho no poço, o jogador desconfia,
  // ANDA até o poço e olha para cima; o Escrivão surge debruçando na borda, em contraluz, e fala; estende o braço com o dado e abre a mão; o
  // dado cai, com a câmera de antes descendo por baixo dele (a única vez que a câmera sai do jogador), e o olhar o vê chegar ao chão; olhando
  // de novo, ele ainda está lá, se afasta e some; a câmera volta para a frente e a cena fica travada até pegar o dado ──
  let pinned = false; // cena travada esperando uma ação: não anda nem olha, mas interage
  let autoWalk: null | { x: number; z: number; speed: number; pitch?: number } = null; // o personagem anda sozinho (cena) até um ponto fixo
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
  const {
    mapaCru, bounds, dripUpd, connectors, portals, connectorAt, buildWorld, realWorld, exitOf, entryOf, inExitCorridor, roomAt, activeRooms, updateWorld, dorme,
    culledRooms, setCulled, applyActive, emEspera, nearSurfaces, montaSala, desmontaSala, ligaTudo, ehFantasma,
  } = createWorld(cx);
  // ── AS DUAS METADES DO MUNDO: a troca em passos (engine/metades.ts; DESIGN.md §234) ──
  const metades = createMetades(cx);
  // (§317) as salas que entram uma por vez, por trás da tela inicial (engine/aospoucos.ts)
  const aosPoucos = createAosPoucos(cx);
  // (só para os testes, enquanto a 1ª passagem entre as metades não existe: tools/verify_metades.mjs) troca de metade no preto e põe o jogador
  // na sala `sala` (pelo nome; sem nome, a 1ª sala da metade). A viagem de verdade (a cabine, a névoa, o tranco) é do engine/viagem.ts
  const viajarTeste = (para: number, sala?: string) => {
    const fora = foraDaMetade; // (o que estava resolvido LÁ, guardado quando o jogador saiu de lá)
    const daqui = metades.feitasAqui();
    holds++;
    veil = 1;
    veilGo = false;
    veilQuad = true;
    resetDie();
    return metades.comeca(para, {
      fora,
      aoFim: () => {
        let k = sala ? metades.indiceDe(sala) : -1;
        if (k < 0 || ehFantasma(rooms[k])) k = rooms.findIndex((r) => !ehFantasma(r));
        spawnIn(k);
        announced.add(k);
        diary.visitRoom(rooms[k].name);
        blendAtmosphere(0, true);
        foraDaMetade = daqui; // (o que ficou resolvido na metade de trás: vai para o salvamento)
        memNaChegada = { geo: renderer.info.memory.geometries, tex: renderer.info.memory.textures }; // (testes: a placa logo depois da troca)
        holds = Math.max(0, holds - 1);
        veilGo = true;
        saveIn = 0.25;
      },
    });
  };
  let foraDaMetade: string[] = saves.meta()?.fora ?? [];
  let memNaChegada: { geo: number; tex: number } | null = null;

  // ── O MOTOR DE LUZ (engine/lights.ts) ──
  let budget = BUDGET.alta;
  let shadowCfg = SHADOWS.altas;
  let slots: Slot[] = [];
  let sslots: (Slot & { fresh: boolean; lastBody: THREE.Vector3; lastDie: THREE.Vector3; pose?: number })[] = [];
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
    emprestimo = null; // (o dado emprestado volta junto: nunca se perde)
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
  let arDaCena: import('./engine/finais').Ar | null = null; // (os finais) o ar do plano à vista, no lugar do da sala
  const blendAtmosphere = (dt: number, snap = false) => {
    if (arDaCena) {
      const f = scene.fog as THREE.Fog;
      f.color.setHex(arDaCena.cor);
      f.near = arDaCena.perto;
      f.far = arDaCena.longe;
      ambient.color.setHex(arDaCena.luz);
      ambient.intensity = arDaCena.forca;
      fogColor = '#' + f.color.getHexString();
      postMat.uniforms.uEdgeFog.value.set(f.near + 1, f.far * 0.85, 1);
      return;
    }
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
    // (§268: o mundo esquenta com o que o jogador resolve, mas isso é dos capítulos 1 e 2; nos fundos, o azul do vazio e o frio da rocha são a cor do
    // lugar, e o calor os lavava até o marrom)
    const calor = sf * ((r.chapter ?? 1) >= 3 ? 0.05 : 0.3);
    fogC.set(r.fog.color).lerp(WARM_FOG, calor);
    const f = scene.fog as THREE.Fog;
    f.color.lerp(fogC, k);
    f.near += (r.fog.near - f.near) * k;
    f.far += (r.fog.far + 3.5 * sf - f.far) * k;
    ambC.setHex(r.ambient.color).lerp(WARM_AMB, calor);
    ambient.color.lerp(ambC, k);
    ambient.intensity += (r.ambient.intensity * (1 + 0.22 * sf) - ambient.intensity) * k;
    fogColor = '#' + f.color.getHexString();
  };

  // ── A LEITURA (engine/reading.ts) ──
  const { lookDir, toIns, readInscriptions } = createReading(cx);
  let animT = 0;
  // ── O DADO: A FÍSICA (engine/die.ts) ──
  const { puffWarm, stepDie, handWorld, animFrom, animTo, recall, lookAtWorld } = createDie(cx);
  initEco(cx); // (§192) O ECO (engine/eco.ts): nasce quando o jogador recolhe o dado parado com a face DE NOVO na mão
  initTroca(cx); // (docs/cap4/puzzles.md §M) A TROCA (engine/troca.ts): o dado da face EM VEZ DE toca as casas das salas feitas para ela

  initNao(cx); // (docs/REGRAS_FACES.md §4) O ATRAVESSAR (engine/nao.ts): o dado da face NÃO se crava no que foi dito, e aquilo não é
  initEntao(cx); // (docs/REGRAS_FACES.md §3) O DESLIZAR (engine/entao.ts): o dado da face ENTÃO corre de parada em parada e deixa o rastro

  // ── O ALTAR (DESIGN.md §77): o dado sai da mão, para na boca de um nicho da parede, vira para o jogador a face ainda selada e entra DEVAGAR;
  // a pedra fecha, a luz acende lá dentro (o marco que libera a face nova), a pedra abre e ele sai com a face nova virada para o jogador e volta
  // para a mão. Uma vez só no jogo, sem pular. A SALA anima a pedra pelas fases (`onPhase`); o motor cuida do dado, da câmera e do som. ──
  const AL = { fly: 0.9, turn: 1.8, inEnd: 4.4, shut: 4.6, shutHit: 5.2, glow: 6.1, open: 8.6, out: 9.2, outEnd: 10.0, back: 11.2 };
  // ── O DADO EMPRESTADO (cap. 4, C4.6): em arco até a palma do Escrivão, e fica com ela até a sala o soltar ──
  let emprestimo: null | { room: number; segue: NonNullable<Parameters<Ctx['emprestaDado']>[0]>; chega?: () => void; u: number; o: { p: THREE.Vector3; q: THREE.Quaternion; s: number } } = null;
  const empDe = new THREE.Vector3();
  const empQ = new THREE.Quaternion();
  const devolveDado = () => {
    if (!emprestimo) return;
    emprestimo = null;
    dieState = 'rest'; // (o recolher de sempre, de onde ele está)
    recall();
  };
  const empresta = (room: number, segue: Parameters<Ctx['emprestaDado']>[0], chega?: () => void) => {
    if (!segue) {
      devolveDado();
      return true;
    }
    if (emprestimo) {
      emprestimo.segue = segue; // (já emprestado: só muda quem o segura)
      return true;
    }
    if (altar || dieState !== 'hand' || !hasDie) return false;
    if (tool !== 'die') setTool('die');
    endSketch();
    dieRoom = room;
    dieThrown = false;
    updateMats();
    handWorld(empDe);
    worldDie.position.copy(empDe);
    worldDie.quaternion.setFromAxisAngle(tmpAxis.set(0, 1, 0), yaw);
    worldModel.scale.setScalar(0.3);
    worldDie.visible = true;
    dieV.set(0, 0, 0);
    dieW.set(0, 0, 0);
    dieState = 'placing';
    sfx.play('throw', 0.35);
    emprestimo = { room, segue, chega, u: 0, o: { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: 0.42 } };
    return true;
  };
  const emprestimoTick = (dt: number) => {
    const e = emprestimo!;
    if (curRoom !== e.room) {
      devolveDado(); // (o jogador saiu da sala sem o dado: ele vai atrás)
      return;
    }
    e.segue(e.o);
    toW(e.room, e.o.p, tmpV);
    empQ.setFromAxisAngle(tmpAxis.set(0, 1, 0), places[e.room].yaw).multiply(e.o.q);
    if (e.u < 1) {
      e.u = Math.min(1, e.u + dt / 0.75);
      const k = e.u * e.u * (3 - 2 * e.u);
      handWorld(empDe);
      worldDie.position.lerpVectors(empDe, tmpV, k);
      worldDie.position.y += Math.sin(Math.PI * e.u) * 0.28;
      worldModel.scale.setScalar(0.3 + (e.o.s - 0.3) * k);
      worldDie.quaternion.slerp(empQ, 1 - Math.exp(-dt * 5));
      if (e.u >= 1) {
        sfx.play('put', 0.5);
        e.chega?.();
      }
    } else {
      worldDie.position.copy(tmpV);
      worldModel.scale.setScalar(e.o.s);
      worldDie.quaternion.slerp(empQ, 1 - Math.exp(-dt * 14));
    }
    toL(e.room, worldDie.position, dieP);
  };

  let altar: null | {
    t: number;
    room: number;
    at: THREE.Vector3; // o fundo do nicho (local)
    mouth: THREE.Vector3; // a boca do nicho, um palmo para fora (local)
    q: THREE.Quaternion; // a face `face` virada para fora da parede (para o jogador)
    flag: Flag;
    face: number;
    igual: boolean; // (o último altar, cap. 6: nada muda no dado)
    on: (p: AltarPhase) => void;
    fired: Set<string>;
  } = null;
  const altarFrom = new THREE.Vector3();
  const startAltar = (room: number, o: Parameters<Ctx['altar']>[0]) => {
    if (altar || dieState !== 'hand' || !hasDie || busy()) return false;
    const nW = places[room].dirToWorld(o.n.clone().setY(0)).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), nW).multiply(faceQ(o.igual ? face : o.face));
    altar = { t: 0, room, at: o.at.clone(), mouth: o.at.clone().addScaledVector(o.n, 0.75), q, flag: o.flag, face: o.igual ? face : o.face, igual: !!o.igual, on: o.onPhase, fired: new Set() };
    if (tool !== 'die') setTool('die');
    endSketch();
    dieRoom = room;
    thrownFace = o.igual ? face : o.face; // (a face que brilha mais no dado lá fora: a que vai mudar)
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
    talkGlow = t > AL.open && !a.igual ? Math.max(0, 1 - (t - AL.open) / 3.2) : 0;
    once('slide', AL.turn, () => sfx.play('altarSlide'));
    once('shut', AL.shut, () => a.on('shut'));
    once('shutHit', AL.shutHit, () => sfx.play('altarShut'));
    once('glow', AL.glow, () => {
      if (a.igual) return a.on('glow'); // (nada: nem luz, nem sinos)
      progress.set(a.flag); // a face nova (story/progress.ts): o dado lá dentro já volta com ela
      sfx.play('altarGlow', 1, `f${a.face}`); // (a face: o altar da Troca troca a ordem dos sinos, §217)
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
      if (a.igual) {
        saveIn = Math.min(saveIn, 1.5);
        return a.on('done');
      }
      selectFace(a.face); // a face nova na mão, com o glifo dela acendendo no dado (DESIGN.md §147)
      life.react('joy');
      life.mood('achado');
      saveIn = Math.min(saveIn, 1.5);
      a.on('done');
    }
  };

  // ── A PASSAGEM ENTRE CAPÍTULOS (engine/passage.ts) ──
  let passage: PassageState | null = null;
  let palMix: PalMix | null = null; // (§191) a cor no caminho, enquanto a passagem manda nela
  let passRoll = 0;
  let lateAnnounce = -1; // (a sala cuja tira do nome ficou para depois da passagem)
  const { startPassage, passageTick, passageSkippable, skipPassage, dropCard, showCard, cardLeft } = createPassage(cx);
  // ── A VIAGEM entre as metades do mundo (engine/viagem.ts; DESIGN.md §239): a cabine, a descida, a troca, a chegada ──
  const viagem = createViagem(cx, {
    comeca: metades.comeca,
    trocando: metades.trocando,
    indiceDe: metades.indiceDe,
    feitasAqui: metades.feitasAqui,
    fora: () => foraDaMetade,
    setFora: (f) => {
      foraDaMetade = f;
    },
    cartao: (n) => showCard(n, 'open'),
    visita: (n) => diary.visitRoom(n),
    quente: () => warmState === 'done',
    sombras: () => cx.shadowCfg.n,
  });
  // ── OS FINAIS (engine/finais.ts; docs/cap7/textos.md §5): a parede lisa pede, a cena corre plano a plano ──
  const finais = createFinais({
    rooms, places, scene, camera, sfx, fadeMat, fadeQuad,
    get curRoom() { return curRoom; },
    get cineCam() { return cineCam; }, set cineCam(v) { cineCam = v; },
    get fovCine() { return fovCine; }, set fovCine(v) { fovCine = v; },
    get holds() { return holds; }, set holds(v) { holds = v; },
    get saveIn() { return saveIn; }, set saveIn(v) { saveIn = v; },
    get roomSkip() { return roomSkip; }, set roomSkip(v) { roomSkip = v; },
    say: (g, o) => saySay(g, o),
    makeCtx: (i) => makeCtx(i),
    saveGame: (f) => saveGame(f),
    get ar() { return arDaCena; }, set ar(v) { arDaCena = v; },
    get palMix() { return palMix; }, set palMix(v) { palMix = v; },
    get semMao() { return devNoHud; }, set semMao(v) { devNoHud = v; },
    poeAr: () => (blendAtmosphere(0, true), shapeLight(), void (postMat.uniforms.uContato.value = arDaCena?.contato ?? 1), void (postMat.uniforms.uTraco.value = arDaCena?.traco ?? 1), void (postMat.uniforms.uVaza.value = arDaCena?.vaza ?? 1)),
    rt,
    lutFor,
    renderer,
    get mode() { return mode; },
    quente: () => warmState === 'done',
    sombras: () => cx.shadowCfg.n || SHADOWS.baixas.n,
    comSombra: () => void (cx.shadowCfg.n || buildLightPools(configStore.get().quality, 'baixas')), // (as duas sombras na parede, no «Cumprir», SÃO o plano)
  });
  // nas CENAS o jogador não olha em volta (a câmera é da cena) e a mira some: abertura, o dado falando no centro, cenas travadas, o caderno achado
  const lookLocked = () => pinned || holds > 0 || intro !== null || camTween !== null || dieCine > 0.5 || ui.bookCall() || gemFx.active() || altar !== null || passage !== null;
  let cineWas: boolean | null = null; // (null: avisa a interface já no 1º quadro)
  let skipWas: boolean | null = null;
  const busy = () => complete || ui.blocked() || book.isOut() || holds > 0 || intro !== null || burn !== null || gemFx.active() || altar !== null; // fim de jogo, conversa ou diário (inclusive o livro subindo/descendo): o jogador fica parado
  // O HUD QUIETO (DESIGN.md §152, pedido do Pedro): a condição ÚNICA que limpa a tela nos momentos de roteiro. Com ela, somem a mira (`onCine`),
  // o fantasma de onde o dado seria posicionado, o realce da mira de Fogo, a anotação e a tira de leitura e o aviso de ação. Vale para: as cenas
  // que travam o olhar (`lookLocked`: abertura, cena travada, `freeze`/`pin`, o dado no centro, o caderno achado, a gema, o altar, a passagem), a
  // conversa que segura o jogador (`block: true`), a pergunta do dado (desde o tremor), o caderno na mão e o passeio guiado, as faixas de cinema,
  // a cena de sala que se pula (`ctx.cutscene`) e a fala de roteiro sem trava (`dieTalk` com `quiet`, até ela acabar: a do Peso no Tribunal, §149).
  // NÃO vale para os balões comuns do dado, em que o jogador segue no controle. O aviso de ação continua na cena travada que espera uma ação
  // (`pin`: «Pegar o dado», «Pegar o caderno»). Só leituras de estado: nada alocado por quadro.
  let quietUntil = 0; // (relógio, ms) a fala de roteiro sem trava acaba aqui
  const hudQuiet = () =>
    mode !== 'play' || complete || lookLocked() || (PAINEL && painel.painelAny()) || ui.blocked() || ui.bars() || book.isOut() || quizPh !== 'idle' || roomSkip !== null || (quietUntil > 0 && performance.now() < quietUntil);

  // ── marcos da história ──
  const onMilestone = (f: Flag) => {
    // (por enquanto os marcos só mudam a luz e a cal; faces novas chegam bem depois)
    // (§209) o alçapão do atalho aberto: o mapa do caderno ganha a ligação
    // (§284) a tampa do atalho da s1 do capítulo 5: salva como uma porta que abriu
    if (f === 'atalho5' || f === 'escada3pe' || f === 'escada3alto') saveIn = Math.min(saveIn, 1.4); // (docs/cap6/puzzles.md §19: e os dois portões da escada de serviço do poço)
    if (f === 'juiz7' || f === 'parede7') diary.hearParts(convsFromMarcos((m) => m === f)); // (cap. 7: o que ele leu fica nas Conversas)
    if ((f === 'alcapao' || f === 'escada3') && PLANTA_ON && (DEMO || new URLSearchParams(location.search).get('demo') !== 'mapa')) setWorld(realWorld());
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
  // ── O DADO: ARREMESSAR, POSICIONAR E ESCOLHER A FACE (engine/die.ts) ──
  const { aimPoint, place, placeDieAt, action, selectFace, cycleFace } = createDieThrow(cx);
  // ── AUTO-MIRA E LOUSAS-PAINEL (engine/painel.ts; DESIGN.md §184): só com ?painel=1 ──
  const blockedUi = () => ui.blocked() || book.isOut();
  const painel = createPainel(cx);
  let fovBase = 66;
  let handX = 0.44;
  let dieBaseY = -0.2;
  let dieScaleBase = 0.17;
  let dieLow = 0; // (0 a 1: o dado da mão baixando com o olhar para baixo, DESIGN.md §139.1)
  // vindos das CONFIGURAÇÕES (story/config.ts; aplicados em engine/quality.ts)
  let sensMouse = 1;
  let sensTouch = 1;
  let invY = 1;
  let fpsCap = 0;
  let calmFx = false; // reduzir tremores e clarões
  let devNoHud = false; // (testes: capturas sem o dado da mão)
  let shadowsOn = true;
  let diaryWas = false;
  // (a resolução dinâmica do celular, §144: o degrau e a média dos quadros; a conta mora em engine/quality.ts)
  let dynStep = 0;
  let dynEma = 16;
  // ── TAMANHO, CONFIGURAÇÕES E RESOLUÇÃO DINÂMICA (engine/quality.ts) ──
  const { soapBase, dynTick, resize, applyConfig, unsubConfig } = createQuality(cx);

  // ── A ENTRADA (engine/input.ts) ──
  let stickX = 0;
  let stickY = 0;
  const { keys, onKeyDown, onKeyUp, onWheel, locked, onLockError, onLockChange, requestLock, onDown, onMove, onUp, onContext, padDispose } = createInput(cx);

  // ── O MOVIMENTO DO JOGADOR (engine/movement.ts) ──
  const { lcl, MAX_SPEED, STRIDE, move, vertical, eyeOff } = createMovement(cx);

  // PULAR A ABERTURA (DESIGN.md §92, pedido do Pedro): de qualquer ponto dela (acordar, a porta trancada, o Escrivão no poço, o dado caído, o dado
  // explicando) até o dado estar na mão. Desmonta a cena que estiver rodando e deixa o jogador de pé no Poço com o dado de Fogo na mão, como se
  // tivesse visto tudo: as marcas da abertura, os símbolos que ela mostra (vão para o caderno quando ele for achado) e o salvamento.
  let introGen = 0;
  // (DESIGN.md §135) a cena de uma sala que se pula do mesmo jeito (a cena do giz na Biblioteca): a sala registra o que deixar no fim
  let roomSkip: { room: number; f: () => void } | null = null;
  const roomSkippable = () => mode === 'play' && !!roomSkip && roomSkip.room === curRoom;
  const INTRO_GLYPHS = ['voce', 'viver', 'perg', 'eu', 'dar', 'dado', 'ler', 'cair', 'ajudar', 'condenado', 'boato', 'acender', 'brasa'];
  // (29/12, Pedro: «ele já acorda com o dado na mão») nunca por baixo do filme do prólogo: o Espaço que avança o filme pulava a abertura escondido, e ele acordava já com o dado
  // (até o dado estar na mão, e também enquanto ele explica, no centro da tela, logo depois de ser pego: a explicação é parte da abertura)
  const introSkippable = () => mode === 'play' && !prologo.tocando() && curRoom === 0 && !LAB && !VITRINE && !complete && !progress.has('fogo') && (!hasDie || dieCineTarget > 0.5);
  // (§222) segurar o A do controle pula como o Espaço: a abertura, a passagem ou a cena da sala
  const skippable = () => introSkippable() || passageSkippable() || roomSkippable();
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
    quietUntil = 0;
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
    if (busy() || pinned) return; // (28/12: `pinned`, a cena que espera «Pegar o dado»: recomeçar ali deixava o dado fora do alcance, com o jogador preso)
    rooms[curRoom].reset();
    spawnIn(curRoom);
  };

  const restart = () => {
    gems = 0;
    complete = false;
    passage = null;
    passRoll = 0;
    palMix = null;
    dropCard(); // (o cartão que ainda estava sumindo não volta)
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
  // O MUNDO NASCE NA METADE DO JOGO SALVO (docs/cap6/peso.md, «Abrir o jogo salvo na metade de baixo»). O espaço ativo já se conhece aqui (escolher outro, ou um jogo novo,
  // recarrega a página), e o fundo da tela inicial é o último lugar salvo: com um salvo da metade de baixo, a de cima não chega a ser montada. Sem a tela inicial nem o
  // carregar de um espaço (os testes, os links `?ir=`) fica como era: a de cima primeiro
  {
    const m = (opts.title || opts.load) && !DEMO && !IR && !JUIZ && !BENCH ? saves.meta() : null;
    mundo.metade = m?.metade === 1 && METADES[1].length > 0 && progress.has('intro') && progress.has('cap1') ? 1 : 0;
  }
  // (o teste de desempenho, ui/Bench.tsx: a 2ª parte mede a metade de baixo)
  if (BENCH && METADES[1].length && /2$/.test(new URLSearchParams(location.search).get('bench') ?? '')) mundo.metade = 1;
  let lugarDoMundo = 0;
  let mundoTodo = false;
  // (§317) pela tela inicial, ou pela de carregamento: primeiro só o lugar que se vê; o resto entra aos poucos. Os testes e os links montam tudo aqui
  const AOS_POUCOS = (opts.title || opts.load) && !IR && !JUIZ && !BENCH && !LAB && !VITRINE && PLANTA_ON && new URLSearchParams(location.search).get('mundo') !== 'tudo';
  if (AOS_POUCOS) {
    const m = saves.meta();
    // (o mesmo lugar que a tela inicial mostra, engine/title.ts; ou, entrando direto no jogo, o do salvo)
    const k = progress.has(opts.title ? 'cap1' : 'intro') && m && (m.metade ?? 0) === mundo.metade && Number.isFinite(m.room) && metadeDe(m.room) === mundo.metade && m.room >= 0 && m.room < SALAS.length ? m.room : METADES[0].length * mundo.metade;
    buildWorld(aosPoucos.primeiras(k));
    lugarDoMundo = k;
    // (um salvo de quando as salas tinham outros números: a tela inicial e o carregar procuram a sala pelo NOME, e a certa pode não estar na primeira leva: monta-se tudo já, como antes)
    const nu = (n: unknown) => String(n ?? '').replace(/^Sala \d+ · /, '');
    if (m?.roomName && k === m.room && nu(rooms[k]?.name) !== nu(m.roomName)) mundoTodo = true;
  } else buildWorld();
  scene.updateMatrixWorld(true); // (todas as salas com a posição certa uma vez; depois só as ativas: `updateWorld`)
  scene.matrixWorldAutoUpdate = false;
  if (DEMO || new URLSearchParams(location.search).get('demo') !== 'mapa') setWorld(PLANTA_ON ? realWorld() : layoutWorld(rooms.map((r) => r.name)));
  scene.fog = new THREE.Fog(rooms[0].fog.color, rooms[0].fog.near, rooms[0].fog.far);
  ambient.color.setHex(rooms[0].ambient.color);
  ambient.intensity = rooms[0].ambient.intensity;
  {
    // pré-visualizações (?demo) não mexem no progresso salvo; ?intro=0 pula a cena de acordar (testes)
    const q = new URLSearchParams(location.search);
    if (DEMO) for (const k of ['demo', 'lab', 'vitrine']) q.delete(k); // (a VERSÃO DEMO, DESIGN.md §224: as pré-visualizações não valem)
    // (?intro=poco: pula o acordar, mas sem o dado: para testar a cena do poço, que começa ao tentar abrir a porta)
    if (q.has('demo') || q.has('lab') || q.has('vitrine') || q.get('intro') === '0' || q.get('intro') === 'poco' || BENCH || IR || JUIZ) saves.noSave(); // (testes e pré-visualizações não gravam no espaço)
    if (JUIZ) {
      // (§210) A SALA DO JUIZ (?ir=juiz): um jogo de teste que não grava NADA no aparelho; só o dado na mão (sem o giz: a outra mão vazia)
      progress.noSave();
      diary.noSave();
      quiz.noSave();
      progress.reset();
      for (const f of ['intro', 'dado'] as const) progress.set(f);
    } else if (IR) {
      // (§191) O LINK DE TESTE do capítulo 3 (?cap3=1&ir=...): um jogo de teste que não grava NADA no aparelho (nem o espaço, nem os marcos, nem o
      // caderno, nem as perguntas): o salvamento de verdade do jogador fica como estava. Os marcos dos capítulos 1 e 2 (com Fogo, Peso e Eco na mão)
      progress.noSave();
      diary.noSave();
      quiz.noSave();
      progress.reset();
      for (const f of irFlags(IR)) progress.set(f);
    } else if (BENCH) {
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
    if (saves.saving()) conquistas.liga(); // (os links de teste não ganham conquistas)
    hasDie = progress.has('dado');
    hasChalk = CHALK_OK && progress.has('giz');
  }
  let playTime = saves.meta()?.time ?? 0;
  let saveIn = Infinity; // segundos até salvar (agendado)
  let thumbWant = false;
  // (a foto da miniatura espera um momento parado: DESIGN.md §104, em engine/save.ts)
  let thumbPending = false;
  let stillT = 0;
  let thumbAge = 0;
  // ── ESPAÇOS DE JOGO E SALVAMENTO (engine/save.ts) ──
  const { writeSave, saveGame, captureThumb, onHide } = createSave(cx);

  // ── TELA INICIAL (engine/title.ts) ──
  let mode: 'title' | 'play' | 'load' = 'play';
  let titleIdle = 0;
  let titleGone = false; // o dado saiu do quadro (transição)
  let titleCreditsOn = false;
  let titleMood: 'new' | 'quit' | null = null;
  let titleTr: { k: 'new' | 'go' | 'out'; t: number; done?: () => void; snapped?: boolean; aqui?: boolean } | null = null;
  let disT = -1; // transição em pontilhado em curso (0..1)
  let disDir = 1; // 1 = a imagem nova aparece; -1 = some para o preto
  let snapWant: 'frame' | 'black' | null = null;
  let titleY = EYE;
  let tAct: TitleAct | null = null;
  let tActIn = 3.5; // segundos até a próxima
  let veil = 0;
  let veilGo = false;
  let veilQuad = false; // o véu está segurando o plano preto (a cena de acordar também usa esse plano: ela o toma para si)
  const {
    titleFocus, TT, titleShadow, titleCam, titleActTick, titlePose, titleDieHome, enterTitle, veilTick, titleReveal, titleInput, onTitleMove,
    onTitleDown, onTitleKey, titleTick, disTick,
  } = createTitle(cx);
  // ── O CARREGAMENTO (engine/boot.ts) ──
  let loadT = 0; // há quanto tempo a tela de carregamento está aberta
  let drawn = 0; // quadros desenhados (o 1º desenho de cada coisa compila os programas: é o que demora)
  let goT = -1;
  let readySent = false;
  let booting = !!(opts.title && opts.boot);
  let warmState: 'no' | 'going' | 'done' = 'no';
  let warmT0 = 0;
  let vramRoom = -1;
  const { begin, bootTick, bootGo, loadGo, finishGo, texQueue, vramZera, tapado, remonta, segura, remontando, emRitmo, resto: restoDoMundo, VRAM, vramStats, readyTick, loadBackTick, loadTarget } = createBoot(cx);
  // (§234, a troca de metade) a fila das texturas é da metade montada: esvazia ao sair, e a placa esquenta de novo ao chegar (o `readyTick`
  // vê o `warmState` em 'no' e refaz a lista: as salas perto do jogador primeiro)
  const filaDaPlaca = (esquenta: boolean) => {
    texQueue.length = 0;
    vramZera();
    if (esquenta) warmState = 'no';
  };
  applyConfig();
  if (opts.title) enterTitle();
  else begin(!!opts.load);
  if (IR) irStart(cx); // (§191) o link de teste do capítulo 3: o lugar pedido, depois do começo de sempre
  // ── interação (E no PC, AGIR / toque no celular): a porta trancada, o giz no chão... ──
  let promptLabel: string | null = null;
  let nearest: Interactable | null = null;
  // (§184) o «Tocar a lousa» da lousa-painel: um aviso de ação como os das salas, que entra no painel
  const painelIt: Interactable & { go: ReturnType<typeof painel.candidate> } = {
    pos: new THREE.Vector3(),
    r: 0,
    // (§199: o painel pode ter o aviso dele, «Tocar a porta»)
    get label() {
      return painelIt.go?.p.rotulo ?? TOCAR_LOUSA;
    },
    enabled: () => true,
    use() {
      if (painelIt.go) painel.enter(painelIt.go);
    },
    go: null,
  };
  // (docs/REGRAS_FACES.md §3.4) «Empurrar»: o dado de ENTÃO parado numa parada, o ENTÃO na mão e a mira noutra
  const empurraIt: Interactable = { pos: new THREE.Vector3(), r: 0, label: T('Empurrar', 'Push', 'Empujar'), enabled: () => true, use: () => void entaoEmpurra() };
  const scanInteract = () => {
    let best: Interactable | null = null;
    let depois: Interactable | null = null; // (o que só vale se não houver mais nada: «Gravar», na parede lisa)
    let bd = Infinity;
    if (!busy()) {
      camera.getWorldDirection(lookDir);
      activeRooms.forEach((i) => {
        for (const it of rooms[i].interactables ?? []) {
          if (!it.enabled()) continue;
          toW(i, it.pos, toIns).sub(camera.position);
          const d = Math.hypot(toIns.x, toIns.z);
          if (d > it.r || lookDir.dot(toIns.normalize()) < 0.3) continue;
          if (it.depois) {
            if (tool === 'die' && dieState !== 'hand') continue; // (com o dado lá fora, a tecla de agir recolhe-o)
            depois = it;
            continue;
          }
          if (d < bd) {
            bd = d;
            best = it;
          }
        }
      });
    }
    // (§184, ?painel=1) a lousa sob a mira, ao alcance: «Tocar a lousa» (a porta, o giz no chão e o resto têm a vez)
    if (PAINEL && !best && !busy() && !hudQuiet()) {
      const c = painel.candidate();
      if (c) {
        painelIt.go = c;
        best = painelIt;
      }
    }
    if (!best && !hudQuiet()) best = depois;
    if (!best && !busy() && !hudQuiet() && tool === 'die' && entaoMira() !== null) best = empurraIt;
    nearest = best;
    // (§152) no momento de roteiro o aviso some; na cena travada que espera uma ação (`pin`) ele fica: é a ação que ela espera. O que a tecla faz
    // não muda (só o que se vê)
    const label: string | null = best && (pinned || !hudQuiet()) ? tx((best as Interactable).label) : null;
    if (label !== promptLabel) {
      promptLabel = label;
      opts.onPrompt?.(label, !!best?.depois);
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
    if (hasDie && tool === 'die' && dieState === 'hand' && face === 3 && !busy() && !hudQuiet()) {
      const r = rooms[curRoom];
      if (r.fireAim) {
        camera.getWorldDirection(lookDir);
        let p = r.fireAim(toL(curRoom, camera.position, aimO), places[curRoom].dirToLocal(lookDir, aimDL));
        // (§184, ?painel=1) a mira exata de hoje ganha (corda, frase, tábua): nada gruda; sem ela, a mira grudada num alvo de perto
        if (PAINEL && p) painel.suppress();
        else if (PAINEL && painel.aimMagnet()) {
          painel.aimDir(lookDir);
          p = r.fireAim(toL(curRoom, camera.position, aimO), places[curRoom].dirToLocal(lookDir, aimDL));
        }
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
  const arcTo = (a: THREE.Vector3, b: THREE.Vector3, speed: number, g: number, alto = false): THREE.Vector3 | null => {
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const dy = b.y - a.y;
    const X = Math.hypot(dx, dz);
    if (X < 0.05) return null;
    const v2 = speed * speed;
    const disc = v2 * v2 - g * (g * X * X + 2 * dy * v2);
    if (disc < 0) return null;
    const th = Math.atan((v2 + (alto ? 1 : -1) * Math.sqrt(disc)) / (g * X)); // (`alto`: o arco por cima, com a mesma força)
    const h = speed * Math.cos(th);
    return new THREE.Vector3((dx / X) * h, speed * Math.sin(th), (dz / X) * h);
  };

  const interact = (tiro = false): boolean => {
    if (!nearest || busy()) return false;
    if (tiro && nearest.depois) return false; // (o clique, o Espaço e o botão de arremessar só atiram: «Gravar» é a tecla de agir, ou o aviso no toque)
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
    if ((rooms[curRoom]?.chapter ?? 1) >= 6) return; // (docs/cap6/textos.md §2.3 e docs/cap7/textos.md §6: no capítulo «O Silêncio» o dado não puxa conversa)
    const lines = CHAT[key];
    if (!lines) return;
    chatter.say(lines[chatN++ % lines.length]);
    life.chat(key); // (a cara da conversa, dieexpr.ts: a da fala ou a da tabela CONVERSA)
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
  // ── O SOM E A COR DO LUGAR (engine/ambience.ts) ──
  const { ambientSound, updateGrade, updateHot, ceilingDust, solvedTick } = createAmbience(cx);
  let benchCam: { yaw: number; pitch: number } | null = null;
  let cullOn = true; // (testes: __mdd.cull(false) desliga, para comparar)
  // ── O LAÇO (engine/frame.ts) ──
  const { cineStats, loop } = createFrame(cx);
  if (mundoTodo) aosPoucos.agora();
  raf = requestAnimationFrame(loop);

  // ── Os ganchos de teste (engine/debug.ts) ──
  if (import.meta.env.DEV)
    installDebugHooks(cx);

  return {
    playUi: (name, v = 1, key) => sfx.play(name, v, key),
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
      if (m === 'new') {
        life.react('perk');
        life.mood('menu_novo');
      } else if (m === 'quit') {
        life.react('sad');
        life.mood('menu_sair');
      }
    },
    titleCredits: (on: boolean) => {
      titleCreditsOn = on;
    },
    // as transições: jogo novo (sobe pelo feixe até o branco), continuar (pulinho e pontilhado para o lugar salvo), outro espaço (pontilhado para o preto)
    titleNew: (done: () => void, aqui = false) => {
      if (titleTr) return;
      requestLock(); // (ainda dentro do clique: sem gesto do jogador o navegador recusa prender o mouse)
      titleTr = { k: 'new', t: 0, done, aqui };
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
    emRitmo,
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
    painelGrava: () => void (painel.grava() && !coarse && requestLock()),
    painelSair: () => painel.exit(),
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
    benchReady: () => warmState === 'done' && !remontando() && (texQueue.length === 0 || performance.now() - warmT0 > 25000),
    dispose() {
      painel.dispose();
      padDispose(); // (§222: o controle deixa de mandar no jogo)
      disposed = true;
      cancelAnimationFrame(raf);
      unsubProgress();
      unsubDiaryFaces();
      faceFlash.stop();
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
      telaViva?.fim();
      rtHud.dispose();
    },
  };
}
