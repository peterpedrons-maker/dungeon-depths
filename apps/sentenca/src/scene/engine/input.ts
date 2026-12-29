// A ENTRADA: teclado, roda do mouse, toque e mouse (olhar, o bastão do celular, o giz com o dedo) e a captura do mouse no PC
// (pointer lock: pedidos, recusas e o aviso). Saiu do scene.ts (DESIGN.md §145); o estado do motor chega pelo contexto (cx).
import * as THREE from 'three';
import { Chalk } from '../chalk';
import { createDiaryBook } from '../../book/book3d';
import { ui } from '../../story/ui';
import { config } from '../../story/config';
import type { ChalkMode, SceneOptions, Tool } from './api';
import { ecoAoRecolher } from './eco';
import { trocaAoRecolher } from './troca';
import { dialogue } from '../../story/dialogue';
import { pad, padGame, padRoute, synthHold, type Btn } from '../../input/gamepad';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface InputCtx {
  readonly action: (tiro?: boolean) => void;
  readonly book: ReturnType<typeof createDiaryBook>;
  readonly brush: { active: boolean; erase: boolean; id: number; ndc: THREE.Vector2; mouse: boolean; };
  readonly burn: null | { t: number; dur: number };
  readonly busy: () => boolean;
  readonly canvas: HTMLCanvasElement;
  readonly chalk: Chalk;
  readonly chalkMode: ChalkMode;
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly clearChalk: () => void;
  readonly complete: boolean;
  readonly cycleFace: (dir: number) => void;
  readonly dieCineTarget: number;
  readonly hasDie: boolean;
  readonly interact: () => boolean;
  readonly intro: null | { ph: number; t: number };
  readonly invY: number;
  readonly lookLocked: () => boolean;
  readonly mode: 'title' | 'play' | 'load';
  readonly opts: SceneOptions;
  readonly hudQuiet: () => boolean;
  readonly painel: import('./painel').PainelApi; // (§184, ?painel=1) a lousa-painel: o toque escolhe a casa, o olhar fica parado
  pitch: number;
  readonly place: () => void;
  readonly quizPh: 'idle' | 'shake' | 'rise' | 'glyph' | 'say' | 'ask' | 'react';
  readonly recall: () => void;
  readonly reset: () => void;
  readonly selectFace: (n: number) => void;
  readonly sensMouse: number;
  readonly skippable: () => boolean; // (§222) a abertura, a passagem ou a cena da sala podem ser puladas agora (segurar o Espaço / o A)
  readonly sensTouch: number;
  stickX: number;
  stickY: number;
  readonly swapTool: () => void;
  readonly tool: Tool;
  yaw: number;
}

export function createInput(cx: InputCtx) {
  // ── entrada ─────────────────────────────────────────────────────────────
  // PC: WASD anda, o primeiro clique captura o mouse (olhar livre; Esc solta).
  //   Dado: botão esquerdo arremessa/recolhe, direito (ou G) posiciona, 1–6 / roda trocam a face.
  //   Giz (Tab/Q troca): segurar o esquerdo desenha, segurar o direito apaga, X apaga tudo.
  //   R reinicia a sala.
  // Celular (horizontal): lado esquerdo = analógico; lado direito = olhar (ou desenhar/apagar,
  // conforme o modo do giz). Os botões na tela fazem o resto.
  const START_KEYS = new Set<string>();
  const keys = START_KEYS;
  const onKeyDown = (e: KeyboardEvent) => {
    if (ui.blocked() || cx.book.isOut() || cx.quizPh !== 'idle') return;
    // (cap. 7, s3) Enter: «Gravar», na lousa de escrever
    if (e.key === 'Enter' && cx.painel.painelAny()) {
      if (!e.repeat && cx.painel.grava()) requestLock();
      return;
    }
    const k = config.translate(e.key.toLowerCase()); // teclas remapeadas nas configurações → a tecla padrão da ação
    if (!k) return;
    keys.add(k);
    if (e.repeat) return;
    if (olharSolto()) requestLock(); // (§340: o Esc que fecha um menu não dá ao navegador o direito de prender o mouse; a primeira tecla de jogo dá)
    if (cx.painel.painelAny()) {
      // (§184) na lousa-painel: as faces trocam; E sai; o resto (arremessar, posicionar, o giz) espera
      if (/^[1-6]$/.test(k)) cx.hasDie && cx.selectFace(Number(k));
      else if (k === 'e') {
        cx.painel.exit();
        requestLock(); // (13/12, Pedro) prende o mouse de novo AINDA dentro da tecla (gesto do jogador): sem isso a mira ficava solta até um clique
      }
      else if (k === 'r') cx.reset();
      return;
    }
    if (/^[1-6]$/.test(k)) cx.hasDie && cx.selectFace(Number(k));
    else if (k === ' ' || k === 'f') {
      e.preventDefault();
      cx.action(true);
    } else if (k === 'e') {
      if (!cx.interact() && cx.hasDie) {
        // (docs/cap4/puzzles.md §M.3, regra 6) com o dado NA MÃO e uma marca da Troca pendente, recolher desfaz a marca (o «cancelar» de longe)
        if (trocaAoRecolher()) return;
        ecoAoRecolher(); // (§192: com o DE NOVO na mão, fica o eco)
        cx.recall();
      }
    }
    else if (k === 'r') cx.reset();
    else if (k === 'g') cx.place();
    else if (k === 'tab' || k === 'q') {
      e.preventDefault();
      cx.swapTool();
    } else if (k === 'x') cx.clearChalk();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const k = config.translate(e.key.toLowerCase());
    if (k) keys.delete(k);
    keys.delete(e.key.toLowerCase());
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  // (28/12) a janela perdeu o teclado (alt-tab, outra aba): a tecla solta lá fora nunca chega aqui, e ele andava sozinho na volta
  const onBlur = () => keys.clear();
  window.addEventListener('blur', onBlur);
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (cx.busy()) return;
    if (cx.hasDie) cx.cycleFace(e.deltaY > 0 ? 1 : -1);
  };
  cx.canvas.addEventListener('wheel', onWheel, { passive: false });

  let lookId = -1;
  let stickId = -1;
  let lastX = 0;
  let lastY = 0;
  let downT = 0;
  let downX = 0;
  let downY = 0;
  let moved = false;
  let stickOx = 0;
  let stickOy = 0;
  const STICK_R = 46;
  const LOOK_EDGE = 0.78; // com o giz no celular: x ≥ 78% da tela = olhar
  const emitStick = (active: boolean) => cx.opts.onStick?.({ active, ox: stickOx, oy: stickOy, x: cx.stickX, y: cx.stickY });

  // PC: o mouse fica PRESO no jogo (pointer lock) e o olhar segue o mouse sem clicar. Uma recusa do navegador NÃO desliga isso para sempre:
  // antes, a 1ª tentativa sem clique (o fim da transição de "Novo jogo", que pede a captura sem gesto do jogador) falhava e o jogo passava ao
  // modo "segurar e arrastar" com o cursor à vista até recarregar. Agora o próximo clique tenta de novo; só depois de 3 recusas seguidas a
  // um CLIQUE do jogador é que o jogo desiste (navegador que não deixa prender o mouse) e fica no arrastar.
  let lockFailed = !cx.canvas.requestPointerLock;
  let lockClick = false;
  const locked = () => document.pointerLockElement === cx.canvas;
  let everLocked = false;
  let clickRefusals = 0;
  let lastLockByClick = false;
  let lockReq = 0; // nº do pedido de captura (a MESMA recusa chega duas vezes: pela promessa e pelo evento; conta uma vez só)
  let lockErr = -1;
  const askLock = (byClick: boolean) => {
    lastLockByClick = byClick;
    lockReq++;
    try {
      Promise.resolve(cx.canvas.requestPointerLock()).catch(onLockError);
    } catch {
      onLockError();
    }
  };
  const onLockError = () => {
    if (lockErr === lockReq) return;
    lockErr = lockReq;
    if (lastLockByClick && !everLocked && ++clickRefusals >= 3) {
      lockFailed = true;
      cx.opts.onLook?.('denied');
      return;
    }
    // (depois de soltar com Esc o navegador recusa capturar de novo por ~1 s; e sem um clique ele também recusa: o próximo clique tenta outra vez)
    cx.opts.onLook?.('free');
  };
  const onLockChange = () => {
    if (locked()) {
      everLocked = true;
      clickRefusals = 0;
    }
    cx.opts.onLook?.(locked() ? 'locked' : 'free');
    // o mouse foi solto no meio do jogo (Esc, trocar de janela): PAUSA. Mas não quando foi o PRÓPRIO jogo que soltou o mouse: a pergunta do dado
    // solta o mouse para as opções (ainda na subida do dado, antes de a pergunta estar "ativa") e as cenas do dado ao centro também não pausam
    const ownRelease = cx.painel.painelAny() || cx.quizPh !== 'idle' || cx.dieCineTarget > 0.5 || cx.intro !== null || cx.burn !== null;
    if (!locked() && cx.mode === 'play' && !ui.diaryOpen() && !cx.book.isOut() && !ui.blocked() && !cx.complete && !ownRelease) cx.opts.onPause?.();
  };
  // (§340) de volta ao jogo com o mouse ainda solto (o navegador só deixa prender de novo depois de uma tecla ou de um clique): ele já olha em volta, sem cursor
  const olharSolto = () => everLocked && !locked() && !lockFailed && cx.mode === 'play' && ui.menu() === null && !ui.blocked() && !cx.book.isOut() && cx.quizPh === 'idle' && !cx.painel.painelAny() && !cx.complete;
  const requestLock = () => {
    if (locked() || lockFailed || window.matchMedia('(pointer: coarse)').matches) return;
    askLock(false);
  };
  document.addEventListener('pointerlockerror', onLockError);
  document.addEventListener('pointerlockchange', onLockChange);

  const setBrushNdc = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && locked()) {
      cx.brush.ndc.set(0, 0);
      return;
    }
    const r = cx.canvas.getBoundingClientRect();
    cx.brush.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
  };

  const capture = (id: number) => {
    try {
      cx.canvas.setPointerCapture(id);
    } catch {
      /* ponteiro já não está ativo: segue sem captura */
    }
  };
  // (26/12, Pedro: «no celular, clicar na lousa para ativar ela não funciona») TOCAR NA LOUSA abre-a, com o dado ou com o giz na mão. Com o giz, o mesmo dedo também risca: o toque
  // curto e parado abre; quem arrasta, ou segura, risca, desde o ponto em que encostou
  let naLousa: { id: number; x: number; y: number; t: number; c: NonNullable<ReturnType<typeof cx.painel.candidate>>; risca: PointerEvent | null } | null = null;
  const dedoNdc = new THREE.Vector2();
  const riscaDaqui = (e: PointerEvent) => {
    cx.brush.active = true;
    cx.brush.erase = false;
    cx.brush.id = e.pointerId;
    cx.brush.mouse = false;
    setBrushNdc(e);
    cx.chalk.beginStroke();
  };
  const comecaRisco = () => {
    if (!naLousa?.risca) return;
    if (!cx.brush.active && cx.tool === 'chalk' && !cx.busy() && !cx.painel.painelAny()) riscaDaqui(naLousa.risca);
    naLousa = null;
  };
  const onDown = (e: PointerEvent) => {
    if (cx.painel.painelAny()) {
      // (§184) na lousa-painel o mouse fica solto: o clique (botão esquerdo) ou o toque escolhe a casa; o botão direito sai
      if (e.pointerType === 'mouse' && e.button === 2) {
        cx.painel.exit();
        requestLock(); // (ainda dentro do clique)
      }
      else if (e.pointerType !== 'mouse' || e.button === 0) cx.painel.tap(e.clientX, e.clientY);
      return;
    }
    if (cx.busy()) return;
    const mouse = e.pointerType === 'mouse';
    // PC: o primeiro clique captura o mouse
    if (mouse && e.button === 0 && !locked() && !lockFailed) {
      lockClick = true;
      askLock(true);
    }
    if (mouse && e.button === 2) {
      if (cx.tool === 'chalk') {
        cx.brush.active = true;
        cx.brush.erase = true;
        cx.brush.id = e.pointerId;
        cx.brush.mouse = true;
        setBrushNdc(e);
        capture(e.pointerId);
      } else cx.place(); // botão direito: posicionar
      return;
    }
    const rect = cx.canvas.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    if (!mouse && !naLousa && !cx.brush.active && !cx.lookLocked() && !cx.hudQuiet()) {
      dedoNdc.set(rx * 2 - 1, 1 - ((e.clientY - rect.top) / rect.height) * 2);
      const c = cx.painel.candidate(dedoNdc);
      if (c) {
        const risca = cx.tool === 'chalk' && cx.chalkMode === 'draw' && rx < LOOK_EDGE && !(rx < 0.42 && stickId === -1);
        const eu = (naLousa = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), c, risca: risca ? e : null });
        if (risca) {
          window.setTimeout(() => naLousa === eu && comecaRisco(), 260);
          capture(e.pointerId);
          return;
        }
      }
    }
    if (!mouse && rx < 0.42 && stickId === -1) {
      stickId = e.pointerId;
      stickOx = e.clientX;
      stickOy = e.clientY;
      cx.stickX = 0;
      cx.stickY = 0;
      emitStick(true);
    } else if (cx.tool === 'chalk' && !mouse && rx >= LOOK_EDGE && lookId === -1) {
      // celular com o giz: a faixa da direita gira a câmera (o meio da tela desenha)
      lookId = e.pointerId;
      lastX = downX = e.clientX;
      lastY = downY = e.clientY;
      downT = performance.now();
      moved = false;
    } else if (cx.tool === 'chalk' && !cx.brush.active) {
      // giz: arrastar desenha (ou apaga) onde o dedo/mouse está
      cx.brush.active = true;
      cx.brush.erase = !mouse && cx.chalkMode === 'erase';
      cx.brush.id = e.pointerId;
      cx.brush.mouse = mouse;
      setBrushNdc(e);
      cx.chalk.beginStroke();
    } else if (lookId === -1) {
      lookId = e.pointerId;
      lastX = downX = e.clientX;
      lastY = downY = e.clientY;
      downT = performance.now();
      moved = false;
    } else {
      return;
    }
    capture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (cx.painel.painelAny()) {
      cx.painel.hover(e.clientX, e.clientY); // (§184: a mãozinha do cursor sobre uma casa; o olhar fica parado)
      return;
    }
    if (naLousa?.id === e.pointerId && Math.hypot(e.clientX - naLousa.x, e.clientY - naLousa.y) > 7) {
      if (naLousa.risca) return comecaRisco(); // (o ponto onde encostou; o movimento seguinte leva o traço)
      naLousa = null;
    }
    if (cx.lookLocked() && e.pointerId !== cx.brush.id) {
      // cena (abertura, o dado falando, o caderno achado): o olhar não se mexe
    } else if (e.pointerType === 'mouse' && (locked() || (lookId === -1 && olharSolto()))) {
      cx.yaw -= e.movementX * 0.0022 * cx.sensMouse;
      cx.pitch = cx.clamp(cx.pitch - e.movementY * 0.0022 * cx.sensMouse * cx.invY, -1.2, 1.5);
    } else if (e.pointerId === lookId) {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (Math.hypot(dx, dy) > 8) moved = true;
      cx.yaw -= (e.clientX - lastX) * 0.0075 * cx.sensTouch;
      cx.pitch = cx.clamp(cx.pitch - (e.clientY - lastY) * 0.0075 * cx.sensTouch * cx.invY, -0.8, 1.3);
      lastX = e.clientX;
      lastY = e.clientY;
    }
    if (e.pointerId === cx.brush.id && cx.brush.active) setBrushNdc(e);
    if (e.pointerId === stickId) {
      let dx = (e.clientX - stickOx) / STICK_R;
      let dy = (e.clientY - stickOy) / STICK_R;
      const len = Math.hypot(dx, dy);
      if (len > 1) {
        dx /= len;
        dy /= len;
      }
      cx.stickX = dx;
      cx.stickY = dy;
      emitStick(true);
    }
  };
  const onUp = (e: PointerEvent) => {
    const l = naLousa?.id === e.pointerId ? naLousa : null;
    if (l) naLousa = null;
    if (e.pointerId === cx.brush.id && cx.brush.active) {
      const mouseBtn = e.pointerType === 'mouse' && e.type === 'pointerup';
      if (!mouseBtn || (cx.brush.erase ? e.button === 2 : e.button === 0)) {
        cx.brush.active = false;
        cx.chalk.beginStroke();
      }
    }
    if (e.pointerId === lookId) {
      lookId = -1;
      if (lockClick) lockClick = false; // esse clique só capturou o mouse
      else if (e.pointerType === 'mouse' && e.type === 'pointerup' && !moved && performance.now() - downT < 350) cx.action(true);
    }
    if (lockClick && e.pointerType === 'mouse' && e.button === 0) lockClick = false;
    if (e.pointerId === stickId) {
      stickId = -1;
      cx.stickX = 0;
      cx.stickY = 0;
      emitStick(false);
    }
    if (l && e.type === 'pointerup' && performance.now() - l.t < 400 && !cx.busy() && !cx.painel.painelAny() && l.c.p.ativo(true)) cx.painel.enter(l.c);
  };
  const onContext = (e: Event) => e.preventDefault();
  cx.canvas.addEventListener('contextmenu', onContext);
  cx.canvas.addEventListener('pointerdown', onDown);
  cx.canvas.addEventListener('pointermove', onMove);
  cx.canvas.addEventListener('pointerup', onUp);
  cx.canvas.addEventListener('pointercancel', onUp);

  // ── O CONTROLE NO JOGO (DESIGN.md §222) ─────────────────────────────────
  // Os analógicos (andar em engine/movement.ts; olhar aqui) e o giz segurado são do controle; o resto vira a TECLA da ação (a que o jogador
  // escolheu), pelo mesmo caminho do teclado (input/gamepad.ts): A = agir (E: usar o que está à frente ou recolher o dado), RT = o clique/Espaço
  // (arremessar ou recolher; passa a fala; segurado pula a abertura), LT = posicionar (G), LB/RB e o direcional ←/→ = girar a face (a roda),
  // X = dado/giz (Tab), ↓ com o giz = apagar tudo (X), Y ou View = o caderno (J), Menu = a pausa (Esc), apertar o analógico esquerdo = correr.
  // Com o giz na mão: RT segurado desenha e LT segurado apaga, na mira (como o mouse preso); o olhar fica mais lento enquanto risca.
  // Na lousa-painel: o direcional (ou o analógico esquerdo) escolhe a casa, A (ou RT) toca, B sai.
  const keyOf = (a: 'agir' | 'posicionar' | 'diario') => config.get().keys[a];
  const padHeld = new Map<Btn, string>(); // a tecla que cada botão segura (solta a mesma, mesmo que a escolha mude no meio)
  const hold = (b: Btn, key: string) => {
    padHeld.set(b, key);
    synthHold(key, true, document.body);
  };
  let padBrush = false;
  const PAD_BRUSH = -77;
  const brushPad = (erase: boolean, down: boolean) => {
    if (down) {
      if (cx.busy() || cx.brush.active) return;
      cx.brush.active = true;
      cx.brush.erase = erase;
      cx.brush.id = PAD_BRUSH;
      cx.brush.mouse = true;
      cx.brush.ndc.set(0, 0); // (a mira: como o mouse preso)
      cx.chalk.beginStroke();
      padBrush = true;
    } else if (padBrush && cx.brush.id === PAD_BRUSH && cx.brush.erase === erase) {
      cx.brush.active = false;
      cx.chalk.beginStroke();
      padBrush = false;
    }
  };
  const turn = (dir: number) => {
    if (cx.busy()) return;
    if (cx.hasDie) cx.cycleFace(dir);
  };
  const padButton = (b: Btn, down: boolean, rep: boolean) => {
    if (cx.painel.painelAny()) {
      if (!down) return;
      if (b === 'up' || b === 'down' || b === 'left' || b === 'right') cx.painel.padNav(b === 'left' ? -1 : b === 'right' ? 1 : 0, b === 'up' ? -1 : b === 'down' ? 1 : 0);
      else if (rep) return;
      else if (b === 'a' || b === 'rt') cx.painel.padPick();
      else if (b === 'b' || b === 'menu') cx.painel.exit();
      else if (b === 'x') cx.painel.grava();
      else if (b === 'lb') turn(-1);
      else if (b === 'rb') turn(1);
      return;
    }
    if (!down) {
      const k = padHeld.get(b);
      if (k !== undefined) {
        padHeld.delete(b);
        synthHold(k, false, document.body);
      }
      if (b === 'rt') brushPad(false, false);
      if (b === 'lt') brushPad(true, false);
      return;
    }
    if (rep) return;
    switch (b) {
      case 'a':
        // (o A passa a fala e, segurado, pula a abertura, como o Espaço; fora disso é o «agir» de sempre)
        hold(b, cx.skippable() || dialogue.blocking ? ' ' : keyOf('agir'));
        break;
      case 'rt':
        if (cx.tool === 'chalk' && !ui.blocked()) brushPad(false, true);
        else hold(b, ' ');
        break;
      case 'lt':
        if (cx.tool === 'chalk' && !ui.blocked()) brushPad(true, true);
        else hold(b, keyOf('posicionar'));
        break;
      case 'lb':
      case 'left':
        turn(-1);
        break;
      case 'rb':
      case 'right':
        turn(1);
        break;
      case 'x':
        hold(b, 'tab');
        break;
      case 'down':
        if (cx.tool === 'chalk') hold(b, 'x');
        break;
      case 'y':
      case 'view':
        hold(b, keyOf('diario'));
        break;
      case 'menu':
        hold(b, 'Escape');
        break;
      case 'l3':
        padGame.run = !padGame.run;
        break;
    }
  };
  const padFrame = (dt: number) => {
    if (cx.mode !== 'play') return;
    const [lx, ly] = pad.left();
    if (Math.hypot(lx, ly) < 0.2) padGame.run = false; // (o correr dura enquanto o analógico está empurrado)
    if (cx.painel.painelAny() || cx.lookLocked()) return;
    const [rx, ry] = pad.right();
    if (!rx && !ry) return;
    const c = config.get();
    // a curva: pouco = devagar e preciso (a velocidade cresce com o quadrado do quanto se empurra); a sensibilidade 5 dá ~2,4 rad/s de lado
    const m = Math.hypot(rx, ry);
    const rate = (0.7 + c.padSens * 0.34) * (padBrush ? 0.4 : 1); // (riscando com o giz, mais devagar)
    cx.yaw -= rx * m * rate * dt;
    cx.pitch = cx.clamp(cx.pitch - ry * m * rate * 0.72 * dt * (c.padInvertY ? -1 : 1), -1.2, 1.5);
  };
  const padOff = padRoute.add({ id: 'game', prio: 10, active: () => cx.mode === 'play', button: padButton, frame: padFrame, stickNav: () => cx.painel.painelAny() });
  const padDispose = () => {
    padOff();
    padGame.run = false;
  };
  return { keys, onKeyDown, onKeyUp, onWheel, locked, onLockError, onLockChange, requestLock, onDown, onMove, onUp, onContext, padDispose };

}
