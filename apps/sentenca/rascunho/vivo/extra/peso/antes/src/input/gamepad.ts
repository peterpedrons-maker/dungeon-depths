// O CONTROLE (DESIGN.md §222; pedido do Pedro, 15/12: suporte completo a controle, Xbox/PlayStation pelo Gamepad API do navegador).
// Este módulo lê o controle a cada quadro (o seu próprio requestAnimationFrame), decide QUEM recebe os botões agora (o contexto) e guarda qual
// foi o último aparelho usado (`deviceStore`: o teclado/mouse ou o controle), para a interface mostrar as teclas ou os botões.
//
// OS CONTEXTOS (cada tela registra o seu com `padRoute`; o de prioridade mais alta que estiver ativo recebe tudo):
//   teclado virtual do caderno (70) > menus (50) > caderno (40) > pergunta do dado (30) > jogo (10, inclui a lousa-painel) > o resto (0).
// Quase tudo o que existe já tinha teclado; o controle REUSA esse caminho: um botão vira a tecla da ação (um KeyboardEvent sintético, com a
// tecla que o jogador escolheu nas configurações), e as telas que já ouviam o teclado passam a ouvir o controle sem código novo (a fala que
// passa com Espaço, o segurar para pular, a pausa no Esc, o «qualquer tecla» das aberturas). O que só o controle tem (os analógicos, o
// gatilho segurado do giz, o foco da lousa-painel, o cursor do caderno, as perguntas) fica com cada contexto.
// Os eventos sintéticos têm `isTrusted = false`: não trocam o aparelho de volta para o teclado.
import { createStore } from '../story/store';
import { configStore } from '../story/config';

export type Btn = 'a' | 'b' | 'x' | 'y' | 'lb' | 'rb' | 'lt' | 'rt' | 'view' | 'menu' | 'l3' | 'r3' | 'up' | 'down' | 'left' | 'right';
// a ordem do "standard mapping" do Gamepad API (o Xbox e o PlayStation no Chrome, no Edge e no Firefox; A = o botão de baixo, ✕ no PlayStation)
const STD: Btn[] = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'view', 'menu', 'l3', 'r3', 'up', 'down', 'left', 'right'];
export const NAV: Btn[] = ['up', 'down', 'left', 'right'];

// o último aparelho usado: 'pad' mostra os botões do controle; 'kbm' (teclado, mouse ou toque) mostra as teclas
export const deviceStore = createStore<'kbm' | 'pad'>('kbm');
export const padNow = () => deviceStore.get() === 'pad';
// um controle já apareceu neste aparelho (a seção «Controle» das configurações aparece também no celular)
export const padSeenStore = createStore(false);

export interface PadHandler {
  id: string;
  prio: number;
  active: () => boolean;
  // um botão desceu (`down`) ou subiu; `rep` = a repetição do direcional segurado (só os quatro do direcional, e o analógico esquerdo nos
  // contextos que navegam: `stickNav`). Devolve nada.
  button?: (b: Btn, down: boolean, rep: boolean) => void;
  // a cada quadro, enquanto este contexto manda (os analógicos)
  frame?: (dt: number) => void;
  // o analógico esquerdo também vira o direcional (menus, pergunta, teclado virtual, a lousa-painel)
  stickNav?: boolean | (() => boolean);
}
const handlers: PadHandler[] = [];
export const padRoute = {
  add(h: PadHandler) {
    handlers.push(h);
    handlers.sort((a, b) => b.prio - a.prio);
    return () => {
      const i = handlers.indexOf(h);
      if (i >= 0) handlers.splice(i, 1);
    };
  },
};
// (DESIGN.md §222) os menus (Menus.tsx, `useMenuKeys`) contam quantos estão abertos: com um aberto, o controle navega neles
let menuOpen = 0;
export const menuNav = {
  open: () => {
    menuOpen++;
    return () => {
      menuOpen = Math.max(0, menuOpen - 1);
    };
  },
  any: () => menuOpen > 0,
};

// o que o jogo lê direto do controle (o correr ligado pelo analógico esquerdo apertado; engine/input.ts liga, engine/movement.ts lê)
export const padGame = { run: false };

// ── o estado lido neste quadro ──
const held = new Set<Btn>();
const axes = { lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0 };
let curIdx = -1;
let current: PadHandler | null = null;
const owner = new Map<Btn, PadHandler | null>(); // quem recebeu o aperto (recebe também o soltar, mesmo se o contexto mudou no meio)

// a zona morta radial e a curva (empurrar pouco = devagar)
const dead = (x: number, y: number, dz = 0.16): [number, number] => {
  const l = Math.hypot(x, y);
  if (l < dz) return [0, 0];
  const k = Math.min(1, (l - dz) / (1 - dz - 0.04)) / l;
  return [x * k, y * k];
};
export const pad = {
  held: (b: Btn) => held.has(b),
  // o analógico esquerdo (andar) e o direito (olhar), já com a zona morta; -1..1, y para baixo
  left: () => dead(axes.lx, axes.ly),
  right: () => dead(axes.rx, axes.ry, 0.14),
  trig: (b: 'lt' | 'rt') => axes[b],
  connected: () => curIdx >= 0,
  context: () => current?.id ?? null,
};

// ── os eventos sintéticos (o caminho do teclado) ──
// (o alvo é o elemento em foco, ou o body, como numa tecla de verdade; NUNCA o window: com o window como alvo, os ouvintes de captura e os
// normais dele rodam na ordem em que foram registrados, e o J que abre o caderno também o fechava na mesma hora)
export function synthKey(key: string, type: 'keydown' | 'keyup' = 'keydown', target?: EventTarget | null) {
  const t = target ?? (document.activeElement && document.activeElement !== document.body ? document.activeElement : document.body);
  t.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true, composed: true }));
}
// aperta e solta uma tecla quando o botão desce e sobe (o segurar fica igual ao do teclado: o pular a introdução, o correr)
export function synthHold(key: string, down: boolean, target?: EventTarget | null) {
  synthKey(key, down ? 'keydown' : 'keyup', target);
}
export function synthPointer(type: 'pointerdown' | 'pointermove' | 'pointerup', x: number, y: number, target?: EventTarget) {
  const el = target ?? document.elementFromPoint(x, y) ?? document.body;
  el.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 77, pointerType: 'mouse', button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true, composed: true, isPrimary: true }));
}

// ── a VIBRAÇÃO (§222): leve, só nos momentos já marcados (o dado batendo, a porta que abre, a recusa da Casa), só com o controle em uso e
// com a opção ligada; o navegador que não sabe vibrar o controle simplesmente não vibra ──
type Rumble = 'die' | 'door' | 'recusa';
const RUMBLE: Record<Rumble, { ms: number; strong: number; weak: number }> = {
  die: { ms: 55, strong: 0.05, weak: 0.32 },
  door: { ms: 380, strong: 0.38, weak: 0.22 },
  recusa: { ms: 520, strong: 0.75, weak: 0.5 },
};
let lastRumble = 0;
export function rumble(kind: Rumble, k = 1) {
  if (!padNow() || !configStore.get().padVibration || curIdx < 0) return;
  const now = performance.now();
  if (kind === 'die' && now - lastRumble < 90) return; // (os quiques seguidos não viram um zumbido)
  lastRumble = now;
  try {
    const gp = navigator.getGamepads?.()[curIdx] as (Gamepad & { vibrationActuator?: { playEffect?: (t: string, p: object) => Promise<unknown> } }) | null;
    const r = RUMBLE[kind];
    const s = Math.max(0, Math.min(1, k));
    gp?.vibrationActuator?.playEffect?.('dual-rumble', { startDelay: 0, duration: r.ms, strongMagnitude: r.strong * s, weakMagnitude: r.weak * s })?.catch?.(() => {});
  } catch {
    /* sem vibração neste navegador */
  }
}

// ── o laço ──
const REP0 = 0.36; // s até o direcional segurado começar a repetir
const REPN = 0.11;
const repT: Record<string, number> = {};
const stickDir: Record<string, boolean> = {};
let last = 0;
let raf = 0;
const setDevice = (d: 'kbm' | 'pad') => {
  if (deviceStore.get() === d) return;
  deviceStore.set(d);
  document.documentElement.dataset.pad = d === 'pad' ? '1' : '0';
};
const send = (h: PadHandler | null, b: Btn, down: boolean, rep = false) => {
  if (!h?.button) return;
  try {
    h.button(b, down, rep);
  } catch (e) {
    console.error('[controle]', e);
  }
};
const press = (b: Btn) => {
  owner.set(b, current);
  send(current, b, true);
};
const release = (b: Btn) => {
  const h = owner.get(b) ?? null;
  owner.delete(b);
  send(h, b, false);
};
const pick = (): Gamepad | null => {
  const list = navigator.getGamepads?.() ?? [];
  if (curIdx >= 0 && list[curIdx]?.connected) {
    // um outro controle em uso toma o lugar
    for (const g of list) if (g && g.connected && g.index !== curIdx && g.buttons.some((x) => x.pressed)) curIdx = g.index;
    return list[curIdx] ?? null;
  }
  curIdx = -1;
  for (const g of list) if (g && g.connected) {
    curIdx = g.index;
    padSeenStore.set(true);
    return g;
  }
  return null;
};
const tick = (now: number) => {
  raf = requestAnimationFrame(tick);
  const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.016);
  last = now;
  let gp: Gamepad | null = null;
  try {
    gp = pick();
  } catch {
    gp = null;
  }
  // o contexto agora
  current = null;
  for (const h of handlers) {
    let on = false;
    try {
      on = h.active();
    } catch {
      on = false;
    }
    if (on) {
      current = h;
      break;
    }
  }
  if (!gp) {
    if (held.size) for (const b of [...held]) release(b);
    held.clear();
    axes.lx = axes.ly = axes.rx = axes.ry = axes.lt = axes.rt = 0;
    return;
  }
  const now2: Btn[] = [];
  gp.buttons.forEach((bt, i) => {
    const b = STD[i];
    if (!b) return;
    const v = bt.value ?? (bt.pressed ? 1 : 0);
    const on = b === 'lt' || b === 'rt' ? v > (held.has(b) ? 0.25 : 0.4) : bt.pressed || v > 0.5;
    if (b === 'lt') axes.lt = v;
    if (b === 'rt') axes.rt = v;
    if (on) now2.push(b);
  });
  const ax = gp.axes;
  axes.lx = ax[0] ?? 0;
  axes.ly = ax[1] ?? 0;
  axes.rx = ax[2] ?? 0;
  axes.ry = ax[3] ?? 0;
  const moved = Math.hypot(axes.lx, axes.ly) > 0.5 || Math.hypot(axes.rx, axes.ry) > 0.5;
  if (now2.length || moved) setDevice('pad');
  // os botões que mudaram
  const set = new Set(now2);
  for (const b of [...held]) if (!set.has(b)) {
    held.delete(b);
    release(b);
  }
  for (const b of now2) if (!held.has(b)) {
    held.add(b);
    repT[b] = REP0;
    press(b);
  }
  // o direcional segurado repete (andar numa lista longa)
  for (const b of NAV) {
    if (!held.has(b)) continue;
    if ((repT[b] = (repT[b] ?? REP0) - dt) <= 0) {
      repT[b] = REPN;
      if (owner.get(b) === current) send(current, b, true, true);
    }
  }
  // o analógico esquerdo como direcional (nos contextos que navegam): passa de 0,55 numa direção = aperta; volta abaixo de 0,35 = solta
  const sn = current?.stickNav;
  const navOn = typeof sn === 'function' ? sn() : !!sn;
  const dirs: [Btn, number][] = [
    ['up', -axes.ly],
    ['down', axes.ly],
    ['left', -axes.lx],
    ['right', axes.lx],
  ];
  for (const [b, v] of dirs) {
    const was = !!stickDir[b];
    const dom = Math.abs(b === 'up' || b === 'down' ? axes.ly : axes.lx) >= Math.abs(b === 'up' || b === 'down' ? axes.lx : axes.ly);
    const on = navOn && (was ? v > 0.35 : v > 0.55 && dom);
    const key = `s${b}`; // (a repetição do analógico tem o seu próprio relógio)
    if (on && !was) {
      stickDir[b] = true;
      repT[key] = REP0;
      if (!held.has(b)) send(current, b, true, false);
    } else if (!on && was) {
      stickDir[b] = false;
    } else if (on && was && !held.has(b)) {
      if ((repT[key] = (repT[key] ?? REP0) - dt) <= 0) {
        repT[key] = REPN;
        send(current, b, true, true);
      }
    }
  }
  if (current?.frame) {
    try {
      current.frame(dt);
    } catch (e) {
      console.error('[controle]', e);
    }
  }
};

// o teclado, o mouse ou o toque de verdade (isTrusted) trazem as teclas de volta
const toKbm = (e: Event) => {
  if (!e.isTrusted) return;
  if (e instanceof MouseEvent && e.type === 'mousemove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 3) return;
  setDevice('kbm');
};
let started = false;
export function startGamepad() {
  if (started || typeof window === 'undefined') return;
  started = true;
  document.documentElement.dataset.pad = '0';
  window.addEventListener('keydown', toKbm, true);
  window.addEventListener('mousedown', toKbm, true);
  window.addEventListener('mousemove', toKbm, { capture: true, passive: true });
  window.addEventListener('touchstart', toKbm, { capture: true, passive: true });
  window.addEventListener('wheel', toKbm, { capture: true, passive: true });
  window.addEventListener('gamepadconnected', () => padSeenStore.set(true));
  // o RESTO (nenhuma tela registrada: a abertura da editora, o aviso de salvamento, a tela de carregamento, que passam com qualquer tecla):
  // A, B e Menu viram o Enter
  const held0 = new Set<Btn>();
  padRoute.add({
    id: 'resto',
    prio: 0,
    active: () => true,
    button: (b, down, rep) => {
      if (rep || (b !== 'a' && b !== 'b' && b !== 'menu')) return;
      if (down) held0.add(b);
      else if (!held0.delete(b)) return;
      synthHold('Enter', down);
    },
  });
  if (typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function') raf = requestAnimationFrame(tick);
}
export function stopGamepad() {
  cancelAnimationFrame(raf);
}
