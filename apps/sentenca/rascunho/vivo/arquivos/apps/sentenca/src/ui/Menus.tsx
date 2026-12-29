import { fsEnabled, setWantFull, standalone } from '../fullscreen';
import { abreLoja, PLAYTEST, poeResolucao, resolucoes, sairDoJogo, STEAM, temLoja } from '../instalado';
import { R as RELATO, RelatoTela } from './Relato';
import { inviteDue, installable, installWay, markShown, onInstallChange, runPrompt, snooze } from '../install';
import { SaveBadge } from './SaveDie';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { falhaStore } from '../story/guarda';
import { SLOTS, occupied, readFlags, readMeta, saveStore, saves, type SlotMeta } from '../story/save';
import { chapter } from '../story/chapters';
import { facesDe } from '../story/progress';
import { chipImage } from './facechip';
import { ACTION_LABEL, DEFAULT_KEYS, FPS_LIMITES, PRESETS, config, configStore, keyName, presetDe, type Action, type Config } from '../story/config';
import { useStore } from '../story/store';
import { T, tx, useLang, LANGS, type Lang, type Tx } from '../i18n';
import { roomTitle } from '../story/roomnames';
import { PixelIcon, type IconName } from './PixelIcon';
import { LOGO, LOGO_CORES, LOGO_MEDIO } from './logo';
import { kitPx, uiScaleStore } from './scale';
import { useSlab, type SlabKind } from './uikit';
import { menuNav, padRoute, padSeenStore, synthKey, type Btn } from '../input/gamepad';
import { PadGlyph } from './PadGlyph';
import type { PadIcon } from './padicons';
import type React from 'react';
import { ConquistasLista } from './Conquistas';
import { DEMO } from '../demo';
import './menus.css';

// AS TELAS DE MENU (INTERFACE.md §3): tela inicial, espaços de jogo, pausa, configurações e créditos.
// Visual: o KIT DA INTERFACE (DESIGN.md §155, ui/uikit.ts). Pedra é o mundo: as tábuas, a estela da tela inicial e as teclas são pedra
// pintada pixel a pixel, lascada e gasta; papel é o jogador: os espaços de jogo são folhas do caderno. As opções são PALAVRAS TALHADAS em
// marfim, com um sulco embaixo: a escolhida acende como uma frase do jogo, o fogo correndo pelo sulco a partir de uma brasa que pula de
// opção em opção. A fonte em pixel do diário em todo texto, ícones desenhados à mão. Navega com mouse, toque ou teclado (setas, Enter, Esc).

export type UiSound = (name: 'uiblip' | 'uiopen' | 'uiclose' | 'uinew' | 'write' | 'uiflip', v?: number) => void;

// junta um ref de objeto (a navegação) e o ref de pintura do kit
function useMerged<T>(...refs: (React.RefObject<T | null> | ((el: T | null) => void) | undefined)[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback((el: T | null) => refs.forEach((r) => (typeof r === 'function' ? r(el) : r ? (r.current = el) : null)), refs);
}

// ── a BRASA que marca a opção: um carvão aceso que pula para o começo do sulco da opção escolhida (só nas listas de palavras talhadas) ──
function moveEmber(root: HTMLElement, el: HTMLElement) {
  const g = el.querySelector<HTMLElement>('.groove');
  if (!el.classList.contains('rune') || !g) return;
  let em = root.querySelector<HTMLElement>(':scope > .mnu-ember');
  if (!em) {
    em = document.createElement('i');
    em.className = 'mnu-ember';
    em.setAttribute('aria-hidden', 'true');
    root.appendChild(em);
  }
  const kp = kitPx();
  const rr = root.getBoundingClientRect();
  const gr = g.getBoundingClientRect();
  const x = Math.round((gr.left - rr.left - 4 * kp) / kp) * kp;
  const y = Math.round((gr.top - rr.top - kp) / kp) * kp;
  em.style.transform = `translate(${x}px, ${y}px)`;
  em.classList.add('on');
}

// ── navegação pelo teclado: setas andam entre os itens da tela de cima; Esc volta ──
// (DESIGN.md §222) e pelo CONTROLE: o direcional ou o analógico esquerdo viram as setas, A aperta a opção escolhida (o mesmo foco do teclado e do
// mouse por cima: a brasa e o sulco aceso), B e Menu voltam (o Esc), LB/RB trocam a aba das configurações. A tela aberta por último manda.
let menuSeq = 0;
export function useMenuKeys(active: boolean, root: React.RefObject<HTMLElement | null>, onBack: (() => void) | null, snd: UiSound) {
  const back = useRef(onBack);
  back.current = onBack;
  const on = useRef(active);
  on.current = active;
  useEffect(() => {
    const offNav = menuNav.open();
    const offPad = padRoute.add({
      id: 'menu',
      prio: 50 + ++menuSeq * 1e-6,
      active: () => on.current,
      stickNav: true,
      button: (b: Btn, down: boolean) => {
        if (!down) return;
        const el = document.activeElement as HTMLElement | null;
        const inside = !!el && !!root.current?.contains(el);
        if (b === 'up' || b === 'down' || b === 'left' || b === 'right') synthKey(b === 'up' ? 'ArrowUp' : b === 'down' ? 'ArrowDown' : b === 'left' ? 'ArrowLeft' : 'ArrowRight', 'keydown', inside ? el : document.body);
        else if (b === 'a') {
          if (inside && ((el instanceof HTMLButtonElement && !el.disabled) || el instanceof HTMLTextAreaElement)) el.click();
          else if (!inside) root.current?.querySelector<HTMLElement>('[data-nav]:not(:disabled)')?.focus();
        } else if (b === 'b' || b === 'menu') synthKey('Escape', 'keydown', document.body);
        else if (b === 'lb' || b === 'rb') {
          // as abas das configurações (sem dar a volta)
          const tabs = [...(root.current?.querySelectorAll<HTMLButtonElement>('.tabs [role=tab]') ?? [])];
          const i = tabs.findIndex((t) => t.classList.contains('on'));
          const next = tabs[i + (b === 'rb' ? 1 : -1)];
          if (i >= 0 && next) {
            next.click();
            next.focus();
          }
        }
      },
    });
    return () => {
      offNav();
      offPad();
    };
  }, [root]);
  useEffect(() => {
    if (!active) return;
    const opened = performance.now();
    const kd = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'Escape') {
        if (performance.now() - opened < 250) return; // (o Esc que soltou o mouse e abriu a pausa não a fecha de novo)
        e.preventDefault();
        if (back.current) {
          snd('uiclose');
          back.current();
        }
        return;
      }
      const dir = k === 'ArrowDown' || k === 'ArrowRight' ? 1 : k === 'ArrowUp' || k === 'ArrowLeft' ? -1 : 0;
      if (!dir || !root.current) return;
      const el = document.activeElement as HTMLElement | null;
      if (el instanceof HTMLTextAreaElement) return; // (escrevendo: as setas são do texto)
      // dentro de um ajuste (setas laterais mudam o valor): deixa o ajuste cuidar
      if (el?.dataset.adjust && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
      const items = [...root.current.querySelectorAll<HTMLElement>('[data-nav]:not(:disabled)')];
      if (!items.length) return;
      e.preventDefault();
      const i = el ? items.indexOf(el) : -1;
      // (numa GRADE, como a das conquistas, para cima e para baixo andam uma linha; no fim dela segue-se para as teclas)
      const grade = (k === 'ArrowDown' || k === 'ArrowUp') && el?.closest<HTMLElement>('[data-grid]');
      let salto = 1;
      if (grade) {
        const casas = items.filter((x) => grade.contains(x));
        const cols = getComputedStyle(grade).gridTemplateColumns.split(' ').length;
        const at = casas.indexOf(el!);
        salto = dir > 0 ? (at + cols < casas.length ? cols : casas.length - at) : at >= cols ? cols : at + 1;
      }
      const next = items[(i + dir * salto + items.length) % items.length] ?? items[0];
      next.focus();
      snd('uiblip', 0.4);
    };
    window.addEventListener('keydown', kd);
    // a brasa vai para a opção que ganha o foco (teclado, mouse por cima ou toque)
    const r0 = root.current;
    const fi = (e: FocusEvent) => r0 && e.target instanceof HTMLElement && moveEmber(r0, e.target);
    r0?.addEventListener('focusin', fi);
    // o 1º item já vem escolhido (teclado e controle)
    const first = root.current?.querySelector<HTMLElement>('[data-nav]:not(:disabled)');
    if (first && !root.current?.contains(document.activeElement)) first.focus({ preventScroll: true });
    else if (r0 && document.activeElement instanceof HTMLElement && r0.contains(document.activeElement)) moveEmber(r0, document.activeElement);
    return () => {
      window.removeEventListener('keydown', kd);
      r0?.removeEventListener('focusin', fi);
    };
  }, [active, root, snd]);
}

// ── a tábua grande rola só no meio (menus.css): quando ainda há opções embaixo, a borda de baixo esmaece em degraus e três pontinhos de
// ouro piscam acima do Voltar; já rolada, a borda de cima também esmaece. No celular a barra de rolagem só aparece enquanto se rola, e sem
// isso nada dizia que Brilho, Campo de visão etc. estavam lá embaixo ──
export function useScrollCue(board: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = board.current?.querySelector<HTMLElement>(':scope > .opts-wrap > .opts, :scope > .slots, :scope > .credits-t');
    if (!el) return;
    const upd = () => {
      const below = el.scrollTop + el.clientHeight < el.scrollHeight - 8; // (a entrada das folhas mexe uns 4 px: não é lista escondida)
      el.classList.toggle('more', below);
      el.classList.toggle('above', el.scrollTop > 2);
      board.current?.classList.toggle('more-below', below); // os três pontinhos acima do Voltar
    };
    upd();
    el.addEventListener('scroll', upd, { passive: true });
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    for (const k of el.children) ro.observe(k); // (a pedra pintada chega depois e muda a altura do que está dentro)
    const mo = new MutationObserver(upd); // (trocar de aba troca o conteúdo)
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      el.removeEventListener('scroll', upd);
      ro.disconnect();
      mo.disconnect();
    };
  }, [board]);
}

// o texto de uma peça com o SULCO embaixo (o fogo corre nele quando a peça é a escolhida)
const Grooved = ({ children }: { children: ReactNode }) => (
  <span className="gt">
    {children}
    <i className="groove" aria-hidden="true" />
  </span>
);

// TECLA de pedra (botão). `k` = o nome da pedra (a semente das lascas: a mesma tecla é sempre a mesma pedra)
export function Plaque({ children, onClick, disabled, tone, small, snd, onFocus, k }: { children: ReactNode; onClick: () => void; disabled?: boolean; tone?: 'gold' | 'danger' | 'plain'; small?: boolean; snd: UiSound; onFocus?: (el: HTMLElement) => void; k?: string }) {
  const paint = useSlab<HTMLButtonElement>('key', k ?? (typeof children === 'string' ? children : 'tecla'));
  return (
    <button
      ref={paint}
      data-nav
      onFocus={(e) => onFocus?.(e.currentTarget)}
      className={`plq${tone ? ` plq-${tone}` : ''}${small ? ' plq-s' : ''}`}
      disabled={disabled}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.focus({ preventScroll: true });
      }}
      onClick={() => {
        snd('uiblip', 0.8);
        onClick();
      }}
    >
      <Grooved>{children}</Grooved>
    </button>
  );
}

// PALAVRA TALHADA (as opções da estela da tela inicial, da pausa e do idioma): sem caixa, a palavra em marfim no sulco da pedra
function Rune({ children, onClick, disabled, tone, snd, onFocus }: { children: ReactNode; onClick: () => void; disabled?: boolean; tone?: 'gold'; snd: UiSound; onFocus?: (el: HTMLElement) => void }) {
  return (
    <button
      data-nav
      className={`rune${tone ? ` rune-${tone}` : ''}`}
      disabled={disabled}
      onFocus={(e) => onFocus?.(e.currentTarget)}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.focus({ preventScroll: true });
      }}
      onClick={() => {
        snd('uiblip', 0.8);
        onClick();
      }}
    >
      <Grooved>{children}</Grooved>
    </button>
  );
}

// o TÍTULO de uma tábua: o ícone, o nome em ouro velho e o fio talhado com a brasa no meio
export function Heading({ icon, children, name }: { icon?: IconName; children?: ReactNode; name: string }) {
  const rule = useSlab<HTMLElement>('rule', name);
  useStore(uiScaleStore);
  const kp = kitPx();
  return (
    <h2 className="kit-h">
      <span className="kit-h-t">
        {icon && <PixelIcon name={icon} size={24 * kp} />}
        {children}
      </span>
      <i ref={rule} className="kit-rule" aria-hidden="true" />
    </h2>
  );
}

// a TÁBUA de pedra pintada (a mesma pedra sempre: `name` é a semente)
export function useBoard<T extends HTMLElement>(kind: SlabKind, name: string, nav?: React.RefObject<T | null>) {
  const paint = useSlab<T>(kind, name);
  return useMerged<T>(nav, paint);
}

// ── o LOGO «SENTENÇA» em pixel, em pedra talhada (DESIGN.md §326; a grade vem de tools/build_logo.py) ──
// Pixel sempre inteiro na tela do aparelho (nunca encolher com borrão): o grande na tela inicial, o médio nos créditos.
export function Logo({ big }: { big?: boolean }) {
  const k = useStore(uiScaleStore);
  const [vw, setVw] = useState(() => [window.innerWidth, window.innerHeight]);
  const ref = useRef<HTMLCanvasElement>(null);
  const rows = big ? LOGO : LOGO_MEDIO;
  const W = rows[0].length + (rows[0].length % 2); // (par, para o meio da tela cair num pixel inteiro)
  const Hh = rows.length;
  useEffect(() => {
    if (!big) return;
    const f = () => setVw([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, [big]);
  useEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    g.clearRect(0, 0, W, Hh);
    rows.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c === '.') return;
        g.fillStyle = LOGO_CORES[c];
        g.fillRect(x, y, 1, 1);
      }),
    );
  }, [rows, W, Hh]);
  // grande: ~64% da largura (80% no celular em pé), sem passar de 28% da altura
  // (no celular deitado ele divide a largura com a estela, §322)
  const deitado = vw[1] <= 520 && vw[0] / vw[1] >= 4 / 3;
  const dpr = window.devicePixelRatio || 1;
  const cabe = Math.min((vw[0] * (deitado ? 0.52 : vw[0] < vw[1] ? 0.8 : 0.64)) / W, (vw[1] * 0.28) / Hh);
  const p = big ? Math.max(1, Math.floor(cabe * dpr)) / dpr : Math.max(1, Math.round(2 * k));
  return (
    <div className="logo" aria-label="Sentença" role="img"> {/* i18n-ok (o nome do jogo) */}
      <canvas ref={ref} width={W} height={Hh} style={{ width: W * p, height: Hh * p }} aria-hidden="true" />
    </div>
  );
}

// ── o dadinho girando: "salvou" (INTERFACE.md §2) ──
// (pedido do Pedro, DESIGN.md §115) o aviso de que o jogo salvou: o dado 2D da tela de carregamento dando pulinhos sobre o sulco que a luz enche
// (ui/SaveDie.tsx) com «Salvando o jogo» ao lado, no canto de cima à direita (no celular, embaixo do botão da pausa), por ~2,4 s a cada
// salvamento (sala nova, puzzle resolvido, caderno fechado, pausa).
export function SaveIndicator({ hidden }: { hidden: boolean }) {
  const n = useStore(saveStore);
  const falha = useStore(falhaStore); // (não deu para guardar: o aviso fica até dar certo, no lugar do dado)
  const big = useStore(uiScaleStore) >= 1.6; // (PC de tela grande: o dado em pixels dobrados)
  const [on, setOn] = useState(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setOn(n);
    const t = window.setTimeout(() => setOn(0), 2400);
    return () => window.clearTimeout(t);
  }, [n]);
  if (hidden) return null;
  if (falha)
    return (
      <div className="saving falha" role="alert">
        <b>{tx(M.semSalvar)}</b>
        <span>{tx(STEAM ? M.semDisco : M.semEspaco)}</span>
      </div>
    );
  if (!on) return null;
  return (
    <div key={on} className="saving" role="status" aria-label={tx(T('Jogo salvo', 'Game saved', 'Juego guardado'))}>
      {/* (Pedro, 20/12: no celular o aviso cobria muito da tela) numa tela baixa de toque, o dado do salvamento em pouco mais da metade */}
      <SaveBadge scale={big ? 2 : typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches && window.innerHeight < 560 ? 0.55 : 1} />
    </div>
  );
}

// os textos das telas, nos três idiomas (src/i18n.ts)
const M = {
  cancel: T('Cancelar', 'Cancel', 'Cancelar'),
  semSalvar: T('Não deu para salvar o jogo', "The game couldn't be saved", 'No se pudo guardar la partida'),
  semEspaco: T('Libere espaço no navegador ou no aparelho. O jogo continua tentando.', 'Free up space in your browser or device. The game will keep trying.', 'Libera espacio en el navegador o el dispositivo. El juego seguirá intentándolo.'),
  semDisco: T('Libere espaço no disco. O jogo continua tentando.', 'Free up disk space. The game will keep trying.', 'Libera espacio en el disco. El juego seguirá intentándolo.'),
  back: T('Voltar', 'Back', 'Volver'),
  start: T('O começo', 'The beginning', 'El comienzo'),
  newPick: T('Novo jogo: escolha um espaço', 'New game: choose a slot', 'Nueva partida: elige una ranura'),
  load: T('Carregar jogo', 'Load game', 'Cargar partida'),
  loadBt: T('Carregar', 'Load', 'Cargar'), // (o botão do espaço)
  empty: T('Vazio', 'Empty', 'Vacío'),
  slot: T('Espaço', 'Slot', 'Ranura'),
  chapter: T('Capítulo', 'Chapter', 'Capítulo'),
  erase: T('Apagar', 'Delete', 'Borrar'),
  useThis: T('Usar este espaço', 'Use this slot', 'Usar esta ranura'),
  startHere: T('Começar aqui', 'Start here', 'Empezar aquí'),
  askLoad: T('Carregar este jogo?', 'Load this game?', '¿Cargar esta partida?'),
  askNew: T('Apagar este jogo e começar outro?', 'Delete this game and start a new one?', '¿Borrar esta partida y empezar otra?'),
  eraseStart: T('Apagar e começar', 'Delete and start', 'Borrar y empezar'),
  askErase: T('Apagar este jogo?', 'Delete this game?', '¿Borrar esta partida?'),
  sure: T('Tem certeza? Não dá para desfazer.', 'Are you sure? This cannot be undone.', '¿Seguro? No se puede deshacer.'),
  sureSub: T('O progresso, o caderno e o mapa deste espaço serão apagados.', 'The progress, notebook and map in this slot will be deleted.', 'Se borrarán el progreso, el cuaderno y el mapa de esta ranura.'),
  yesErase: T('Sim, apagar', 'Yes, delete', 'Sí, borrar'),
  less: T('Menos', 'Less', 'Menos'),
  more: T('Mais', 'More', 'Más'),
  yes: T('Sim', 'Yes', 'Sí'),
  no: T('Não', 'No', 'No'),
  tAudio: T('Áudio', 'Audio', 'Audio'),
  tImage: T('Gráficos', 'Graphics', 'Gráficos'),
  tControls: T('Controles', 'Controls', 'Controles'),
  tAccess: T('Acessibilidade', 'Accessibility', 'Accesibilidad'),
  tLang: T('Idioma', 'Language', 'Idioma'),
  settings: T('Configurações', 'Settings', 'Ajustes'),
  volMaster: T('Volume geral', 'Master volume', 'Volumen general'),
  music: T('Música', 'Music', 'Música'),
  sfx: T('Efeitos sonoros', 'Sound effects', 'Efectos de sonido'),
  screenMode: T('Modo de tela', 'Display mode', 'Modo de pantalla'),
  window: T('Janela', 'Window', 'Ventana'),
  full: T('Tela cheia', 'Fullscreen', 'Pantalla completa'),
  resolution: T('Resolução', 'Resolution', 'Resolución'),
  apply: T('Aplicar', 'Apply', 'Aplicar'),
  quality: T('Qualidade gráfica', 'Graphics quality', 'Calidad gráfica'),
  low: T('Baixa', 'Low', 'Baja'),
  mid: T('Média', 'Medium', 'Media'),
  high: T('Alta', 'High', 'Alta'),
  shadows: T('Sombras', 'Shadows', 'Sombras'),
  off: T('Desligadas', 'Off', 'Desactivadas'),
  sLow: T('Baixas', 'Low', 'Bajas'),
  sMid: T('Médias', 'Medium', 'Medias'),
  sHigh: T('Altas', 'High', 'Altas'),
  pixel: T('Tamanho do pixel', 'Pixel size', 'Tamaño del píxel'),
  fine: T('Pequeno', 'Small', 'Pequeño'),
  pMid: T('Médio', 'Medium', 'Medio'),
  coarse: T('Grande', 'Large', 'Grande'),
  bright: T('Brilho', 'Brightness', 'Brillo'),
  fov: T('Campo de visão (FOV)', 'Field of view (FOV)', 'Campo de visión (FOV)'),
  fps: T('Limite de FPS', 'FPS limit', 'Límite de FPS'),
  noLimit: T('O do monitor', 'Match display', 'El del monitor'),
  showFps: T('Mostrar FPS', 'Show FPS', 'Mostrar FPS'),
  custom: T('Personalizada', 'Custom', 'Personalizada'),
  customC: T('Outra', 'Custom', 'Otra'), // (no celular não cabe)
  lights: T('Luzes', 'Lights', 'Luces'),
  lLow: T('Poucas', 'Low', 'Pocas'),
  lHigh: T('Muitas', 'High', 'Muchas'),
  ao: T('Oclusão de ambiente', 'Ambient occlusion', 'Oclusión ambiental'),
  bloom: T('Brilho em volta das luzes (bloom)', 'Bloom', 'Resplandor (bloom)'),
  relief: T('Relevo das texturas', 'Texture depth', 'Relieve de las texturas'),
  on: T('Ligado', 'On', 'Activado'),
  offM: T('Desligado', 'Off', 'Desactivado'),
  // (o começo da aba dos controles)
  mouseH: T('Mouse', 'Mouse', 'Ratón'),
  mouse: T('Sensibilidade do mouse', 'Mouse sensitivity', 'Sensibilidad del ratón'),
  touch: T('Sensibilidade do toque', 'Touch sensitivity', 'Sensibilidad táctil'),
  invert: T('Inverter eixo Y', 'Invert Y-axis', 'Invertir eje Y'),
  vibration: T('Vibração', 'Vibration', 'Vibración'),
  keys: T('Teclado', 'Keyboard', 'Teclado'),
  // (DESIGN.md §222) o controle
  pad: T('Controle', 'Controller', 'Mando'),
  padSens: T('Sensibilidade do analógico', 'Stick sensitivity', 'Sensibilidad del stick'),
  padInvert: T('Inverter eixo Y do analógico', 'Invert stick Y-axis', 'Invertir eje Y del stick'),
  padVibration: T('Vibração do controle', 'Controller vibration', 'Vibración del mando'),
  padNote: T('Botões do controle (A = ✕ no PlayStation):', 'Controller buttons (A = ✕ on PlayStation):', 'Botones del mando (A = ✕ en PlayStation):'),
  pmWalk: T('Andar (apertar: correr)', 'Move (press: run)', 'Moverse (pulsar: correr)'),
  pmLook: T('Olhar', 'Look', 'Mirar'),
  pmAct: T('Interagir / avançar a fala', 'Interact / next line', 'Interactuar / avanzar el diálogo'),
  pmThrow: T('Arremessar ou recolher o dado (giz: desenhar)', 'Throw or recall the die (chalk: draw)', 'Arrojar o recoger el dado (tiza: dibujar)'),
  pmPlace: T('Posicionar o dado (giz: apagar)', 'Place the die (chalk: erase)', 'Colocar el dado (tiza: borrar)'),
  pmTurn: T('Trocar a face do dado', 'Change the die face', 'Cambiar la cara del dado'),
  pmSwap: T('Alternar entre dado e giz', 'Switch between die and chalk', 'Alternar entre dado y tiza'),
  pmBook: T('Abrir o caderno', 'Open the notebook', 'Abrir el cuaderno'),
  pmPause: T('Pausa', 'Pause', 'Pausa'),
  pmBack: T('Voltar / sair da lousa', 'Back / leave the board', 'Volver / salir de la pizarra'),
  pmMenus: T('Navegar em menus, caderno e lousas', 'Navigate menus, notebook and boards', 'Navegar por menús, cuaderno y pizarras'),
  pressKey: T('Aperte uma tecla', 'Press a key', 'Pulsa una tecla'),
  resetKeys: T('Restaurar teclas padrão', 'Restore default keys', 'Restaurar teclas predeterminadas'),
  uiSize: T('Tamanho da interface', 'Interface size', 'Tamaño de la interfaz'),
  textSpeed: T('Velocidade do texto', 'Text speed', 'Velocidad del texto'),
  slow: T('Lenta', 'Slow', 'Lenta'),
  normal: T('Normal', 'Normal', 'Normal'),
  fast: T('Rápida', 'Fast', 'Rápida'),
  flash: T('Reduzir tremor de tela e clarões', 'Reduce screen shake and flashes', 'Reducir temblor de pantalla y destellos'),
  motion: T('Reduzir movimento da câmera', 'Reduce camera motion', 'Reducir movimiento de la cámara'),
  contrast: T('Alto contraste nos símbolos', 'High-contrast symbols', 'Alto contraste en los símbolos'),
  cross: T('Mira sempre visível', 'Always show crosshair', 'Mira siempre visible'),
  glyphNotes: T('Mostrar anotações sob os símbolos', 'Show notes under symbols', 'Mostrar apuntes bajo los símbolos'),
  langNote: T('Muda os textos do jogo. Os símbolos das paredes são os mesmos em todos os idiomas.', 'Changes the game text. The symbols on the walls are the same in every language.', 'Cambia los textos del juego. Los símbolos de las paredes son los mismos en todos los idiomas.'),
  conquistas: T('Conquistas', 'Achievements', 'Logros'),
  achNotice: T('Notificações de conquistas', 'Achievement notifications', 'Notificaciones de logros'),
  credits: T('Créditos', 'Credits', 'Créditos'),
  desejos: T('Lista de desejos', 'Wishlist', 'Lista de deseados'), // (só na demo da Steam: leva à página do jogo completo)
  desejosMais: T('Adicionar à lista de desejos', 'Add to your wishlist', 'Añadir a la lista de deseados'),
  quit: T('Sair do jogo', 'Quit game', 'Salir del juego'),
  cont: T('Continuar', 'Continue', 'Continuar'),
  newGame: T('Novo jogo', 'New game', 'Nueva partida'),
  pause: T('Jogo pausado', 'Paused', 'Juego en pausa'),
  notebook: T('Caderno', 'Notebook', 'Cuaderno'),
  resetRoom: T('Reiniciar a sala', 'Restart room', 'Reiniciar la sala'),
  toTitle: T('Voltar ao menu principal', 'Main menu', 'Volver al menú principal'),
  askTitle: T('Voltar ao menu principal?', 'Return to the main menu?', '¿Volver al menú principal?'),
  saved: T('Seu progresso será salvo.', 'Your progress will be saved.', 'Tu progreso se guardará.'),
  // (§226) instalar o jogo, no celular (o nome SENTENÇA não se traduz)
  instTitle: T('Instalar o jogo', 'Install the game', 'Instalar el juego'),
  instWhy: T(
    'Instalado, SENTENÇA abre em tela cheia de verdade, deitado, sem a barra do navegador, e carrega mais rápido.',
    'Installed, SENTENÇA opens truly fullscreen, in landscape, without the browser bar, and loads faster.',
    'Instalado, SENTENÇA se abre en pantalla completa de verdad, en horizontal, sin la barra del navegador, y carga más rápido.',
  ),
  instIos1: T('Toque em Compartilhar, na barra do navegador.', 'Tap Share, in the browser bar.', 'Toca Compartir, en la barra del navegador.'),
  instIos2: T('Depois, em «Adicionar à Tela de Início».', 'Then tap «Add to Home Screen».', 'Luego, en «Añadir a pantalla de inicio».'),
  instMenu1: T('Abra o menu do navegador (os três pontinhos).', 'Open the browser menu (the three dots).', 'Abre el menú del navegador (los tres puntitos).'),
  instMenu2: T('Toque em «Instalar app» ou «Adicionar à tela inicial».', 'Tap «Install app» or «Add to Home screen».', 'Toca «Instalar aplicación» o «Añadir a pantalla de inicio».'),
  instGo: T('Instalar', 'Install', 'Instalar'),
  instOk: T('Entendi', 'Got it', 'Entendido'),
  instLater: T('Agora não', 'Not now', 'Ahora no'),
  instShow: T('Ver como', 'Show me', 'Ver cómo'),
  // créditos
  cCria: T('Criação', 'Creation', 'Creación'),
  cCriaTxt: T('ideia original, criação e direção; história, mundo, língua e glifos, puzzles', 'original idea, creation and direction; story, world, language and glyphs, puzzles', 'idea original, creación y dirección; historia, mundo, lengua y glifos, puzles'),
  cInst: T('Instrumentos', 'Instruments', 'Instrumentos'),
  cInstSrc: T('Amostras reais do soundfont FluidR3_GM (CC BY 3.0)', 'Real samples from the FluidR3_GM soundfont (CC BY 3.0)', 'Muestras reales del soundfont FluidR3_GM (CC BY 3.0)'),
  cInstList: T('violoncelo, contrabaixo, cordas, coro, vozes, harpa, celesta, glockenspiel, flauta, garrafa soprada, cravo, tímpano e sinos tubulares', 'cello, double bass, strings, choir, voices, harp, celesta, glockenspiel, flute, blown bottle, harpsichord, timpani and tubular bells', 'violonchelo, contrabajo, cuerdas, coro, voces, arpa, celesta, glockenspiel, flauta, botella soplada, clavecín, timbales y campanas tubulares'),
  cSfx: T('Efeitos sonoros', 'Sound effects', 'Efectos de sonido'),
  cSteps: T('passos', 'footsteps', 'pasos'),
  cBall: T('bola rolando', 'rolling ball', 'bola rodando'),
  cDrops: T('gotas', 'drops', 'gotas'),
  cFire: T('fogo', 'fire', 'fuego'),
  cWind: T('vento', 'wind', 'viento'),
  cDrum: T('tambor ao longe', 'distant drum', 'tambor a lo lejos'),
  cRec: T('gravações de giz, borracha, porta de pedra, arrastos, pedras, estalos e vapor', 'recordings of chalk, eraser, stone door, scrapes, stones, cracks and steam', 'grabaciones de tiza, borrador, puerta de piedra, arrastres, piedras, chasquidos y vapor'),
  cModels: T('Modelos 3D', '3D models', 'Modelos 3D'),
  cBrazier: T('braseiro: Stone Column Brazier (Sketchfab, CC BY 4.0), adaptado para o pixel', 'brazier: Stone Column Brazier (Sketchfab, CC BY 4.0), adapted to pixel art', 'brasero: Stone Column Brazier (Sketchfab, CC BY 4.0), adaptado al píxel'),
  cTorch: T('tocha de parede: Medieval Wall Torch (Sketchfab, CC BY 4.0), adaptada para o pixel', 'wall torch: Medieval Wall Torch (Sketchfab, CC BY 4.0), adapted to pixel art', 'antorcha de pared: Medieval Wall Torch (Sketchfab, CC BY 4.0), adaptada al píxel'),
  cScribe: T('animações do Escrivão: esqueleto e movimentos', 'the Scribe\'s animations: rig and motions', 'animaciones del Escribano: esqueleto y movimientos'),
  cShelf: T('Biblioteca: estantes (CC0)', 'Library: shelves (CC0)', 'Biblioteca: estanterías (CC0)'),
  cCandle: T('Biblioteca: velas (CC0)', 'Library: candles (CC0)', 'Biblioteca: velas (CC0)'),
  cBooks: T('Biblioteca: livros (CC0)', 'Library: books (CC0)', 'Biblioteca: libros (CC0)'),
  cCandel: T('Biblioteca: candelabro, do jogo Radya: Visions From The Past', 'Library: candelabrum, from the game Radya: Visions From The Past', 'Biblioteca: candelabro, del juego Radya: Visions From The Past'),
  cFont: T('Letra', 'Lettering', 'Letra'),
  cFontTxt: T('a letra do caderno, desenhada pixel a pixel para o jogo', 'the notebook\'s lettering, drawn pixel by pixel for the game', 'la letra del cuaderno, dibujada píxel a píxel para el juego'),
};

// ── tábua de confirmação: uma pedra pequena; o "sim" que apaga acende em brasa, não em ouro ──
function Confirm({ text, sub, yes, tone = 'danger', no = tx(M.cancel), onYes, onNo, snd }: { text: string; sub?: string; yes: string; tone?: 'danger' | 'gold'; no?: string; onYes: () => void; onNo: () => void; snd: UiSound }) {
  useLang();
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'confirmar', ref);
  useMenuKeys(true, ref, onNo, snd);
  return (
    <div className="mnu-veil top">
      <div ref={board} className="board board-s board-q-b">
        <p className="board-q">{text}</p>
        {sub && <p className="board-sub">{sub}</p>}
        <div className="row-btns">
          <Plaque onClick={onNo} snd={snd} k="nao">
            {no}
          </Plaque>
          <Plaque onClick={onYes} tone={tone} snd={snd} k="sim">
            {yes}
          </Plaque>
        </div>
      </div>
    </div>
  );
}

// ── INSTALAR O JOGO (DESIGN.md §226): a tábua de pedra que convida a instalar, no celular. Com o evento do navegador (Android/Chrome), o
// «Instalar» abre a janela dele; sem ele, os dois passos do menu do navegador; no iPhone/iPad, os do Compartilhar do Safari. `auto` = veio
// sozinha na tela inicial: «Agora não» e «Entendi» calam o convite por uns dias (das Configurações, só fecha) ──
export function InstallInvite({ auto, onClose, snd }: { auto: boolean; onClose: () => void; snd: UiSound }) {
  useLang();
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'instalar', ref);
  const [, bump] = useState(0);
  const kp = kitPx();
  useStore(uiScaleStore);
  useEffect(() => onInstallChange(() => bump((n) => n + 1)), []);
  const way = installWay();
  const later = () => {
    if (auto) snooze();
    onClose();
  };
  useMenuKeys(true, ref, later, snd);
  useEffect(() => {
    if (!installable()) onClose(); // (instalou com a tábua aberta)
  });
  const ok = () => {
    if (way === 'prompt') void runPrompt().finally(onClose);
    else {
      if (auto) snooze();
      onClose();
    }
  };
  const steps = way === 'ios' ? [M.instIos1, M.instIos2] : way === 'menu' ? [M.instMenu1, M.instMenu2] : [];
  return (
    <div className="mnu-veil top inst-veil">
      <div ref={board} className="board board-s board-q-b inst-b" role="dialog" aria-label={tx(M.instTitle)}>
        <Heading name="instalar" icon="instalar">
          {tx(M.instTitle)}
        </Heading>
        <p className="board-sub">{tx(M.instWhy)}</p>
        {steps.length > 0 && (
          <ol className="inst-steps">
            {steps.map((t, i) => (
              <li key={i}>
                <span className="inst-n">{i + 1}</span>
                <span className="inst-t">{tx(t)}</span>
                {way === 'ios' && i === 0 && (
                  <span className="inst-ico">
                    <PixelIcon name="partilhar" size={24 * kp} />
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
        <div className="row-btns">
          <Plaque onClick={later} snd={snd} k="inst-nao">
            {tx(M.instLater)}
          </Plaque>
          <Plaque onClick={ok} tone="gold" snd={snd} k="inst-sim">
            {tx(way === 'prompt' ? M.instGo : M.instOk)}
          </Plaque>
        </div>
      </div>
    </div>
  );
}

// ── espaços de jogo ──
const roomLabel = (m: SlotMeta | null) => (m ? roomTitle(m.roomName).replace(/^[^·]*·\s*/, '') : tx(M.start));

// cada espaço é uma FOLHA do caderno (DESIGN.md §332): a foto grande de onde ele parou, colada com fita, o número numa plaquinha de pedra e as
// gemas noutra; embaixo, o NOME do capítulo como título, a sala e as SEIS FACES do dado, que se acendem conforme se ganham (as que faltam são
// só o buraco: nada conta o que vem). Sem hora nem data (pedido do Pedro, 29/12). A folha inteira é o botão; o último usado, na tinta vermelha
// qual jogo é, na pergunta de confirmar: «Espaço 1: A Medida»
const onde = (slot: number) => `${tx(M.slot)} ${slot}: ${tx(chapter(readMeta(slot)?.chapter ?? 1).title)}`;

function SlotLeaf({ s, purpose, onAsk, onNew, snd }: { s: number; purpose: 'load' | 'new'; onAsk: (a: { slot: number; step: 'new' | 'load' | 'erase1' }) => void; onNew: (slot: number) => void; snd: UiSound }) {
  const leaf = useSlab<HTMLDivElement>('paper', `espaco${s}`);
  const occ = occupied(s);
  const m = readMeta(s);
  const last = s === saves.active() && occ;
  const cap = m?.chapter ?? 1;
  const pode = purpose === 'new' || occ;
  const agir = () => (purpose === 'load' ? onAsk({ slot: s, step: 'load' }) : occ ? onAsk({ slot: s, step: 'new' }) : onNew(s));
  return (
    <div className={`slot-col${occ ? '' : ' empty'}${last ? ' last' : ''}`}>
      <div ref={leaf} className="slot" onClick={pode ? agir : undefined} style={pode ? { cursor: 'var(--cur-mao, pointer)' } : undefined}>
        <div className="slot-thumb">
          {m?.thumb ? <div className="slot-foto"><img src={m.thumb} alt="" /></div> : !occ && <span>{tx(purpose === 'new' ? M.newGame : M.empty)}</span>}
          <i className="slot-n">{s}</i>
          {!!m?.gems && (
            <i className="slot-g">
              <PixelIcon name="gema" size={16} /> {m.gems}
            </i>
          )}
        </div>
        {occ && (
          <>
            <small>
              {tx(M.chapter)} {cap}
            </small>
            <b>{tx(chapter(cap).title)}</b>
            <small className="slot-sala">{roomLabel(m)}</small>
            <div className="slot-faces">
              {facesDe(readFlags(s)).map(({ n, tem }) => (tem ? <img key={n} src={chipImage(n, true)} alt="" /> : <i key={n} />))}
            </div>
          </>
        )}
      </div>
      <div className="slot-btns">
        {purpose === 'load' ? (
          <>
            <Plaque small tone="gold" disabled={!occ} onClick={agir} snd={snd} k={`carregar${s}`}>
              {tx(M.loadBt)}
            </Plaque>
            <Plaque small tone="plain" disabled={!occ} onClick={() => onAsk({ slot: s, step: 'erase1' })} snd={snd} k={`del${s}`}>
              {tx(M.erase)}
            </Plaque>
          </>
        ) : (
          <Plaque small tone="gold" onClick={agir} snd={snd} k={`usar${s}`}>
            {occ ? tx(M.useThis) : tx(M.startHere)}
          </Plaque>
        )}
      </div>
    </div>
  );
}

function Slots({ purpose, onBack, onPlay, onNew, snd }: { purpose: 'load' | 'new'; onBack: () => void; onPlay: (slot: number) => void; onNew: (slot: number) => void; snd: UiSound }) {
  useLang();
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'espacos', ref);
  const [, force] = useState(0);
  const [ask, setAsk] = useState<{ slot: number; step: 'new' | 'load' | 'erase1' | 'erase2' } | null>(null);
  useMenuKeys(!ask, ref, onBack, snd);
  useScrollCue(ref);
  useEffect(() => snd('uiflip'), [snd]); // as folhas saem do caderno
  const slots = Array.from({ length: SLOTS }, (_, i) => i + 1);
  return (
    <div className="mnu-veil">
      <div ref={board} className="board board-w">
        <Heading name="espacos">{purpose === 'new' ? tx(M.newPick) : tx(M.load)}</Heading>
        <div className="slots">
          {slots.map((s) => (
            <SlotLeaf key={s} s={s} purpose={purpose} onAsk={setAsk} onNew={onNew} snd={snd} />
          ))}
        </div>
        <div className="row-btns">
          <Plaque onClick={onBack} snd={snd} k="voltar">
            {tx(M.back)}
          </Plaque>
        </div>
      </div>
      {ask?.step === 'new' && <Confirm text={tx(M.askNew)} sub={onde(ask.slot)} yes={tx(M.eraseStart)} onYes={() => onNew(ask.slot)} onNo={() => setAsk(null)} snd={snd} />}
      {ask?.step === 'load' && <Confirm text={tx(M.askLoad)} sub={onde(ask.slot)} yes={tx(M.loadBt)} tone="gold" onYes={() => onPlay(ask.slot)} onNo={() => setAsk(null)} snd={snd} />}
      {ask?.step === 'erase1' && <Confirm text={tx(M.askErase)} sub={onde(ask.slot)} yes={tx(M.erase)} onYes={() => setAsk({ slot: ask.slot, step: 'erase2' })} onNo={() => setAsk(null)} snd={snd} />}
      {ask?.step === 'erase2' && (
        <Confirm
          text={tx(M.sure)}
          sub={tx(M.sureSub)}
          yes={tx(M.yesErase)}
          onYes={() => {
            const wasActive = ask.slot === saves.active();
            saves.erase(ask.slot);
            setAsk(null);
            force((n) => n + 1);
            if (wasActive) location.replace(location.pathname + location.search); // o jogo na memória era este: recomeça a tela inicial limpa
          }}
          onNo={() => setAsk(null)}
          snd={snd}
        />
      )}
    </div>
  );
}

// ── configurações ──
// AJUSTE: um sulco na pedra com o fogo correndo até o PESO (o peso de pedra dos pratos do capítulo 2), que se arrasta com o dedo ou o mouse;
// nas pontas, duas teclas pequenas (menos e mais)
function Adjust({ label, value, min, max, step = 1, fmt, onChange, snd }: { label: string; value: number; min: number; max: number; step?: number; fmt?: (v: number) => string; onChange: (v: number) => void; snd: UiSound }) {
  const set = (v: number) => {
    const c = Math.min(max, Math.max(min, Math.round(v / step) * step));
    if (c !== value) {
      onChange(c);
      snd('uiblip', 0.5);
    }
  };
  const n = Math.round((max - min) / step);
  const k = Math.round((value - min) / step);
  const dragging = useRef(false);
  const fromX = (el: HTMLElement, clientX: number) => {
    const r = el.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    set(min + Math.round(t * n) * step);
  };
  const lessK = useSlab<HTMLButtonElement>('key', 'menos');
  const moreK = useSlab<HTMLButtonElement>('key', 'mais');
  return (
    <div className="opt">
      <span className="opt-l">{label}</span>
      <div
        className="adj"
        data-nav
        data-adjust="1"
        tabIndex={0}
        role="slider"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            set(value - step);
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            set(value + step);
          }
        }}
      >
        <button ref={lessK} tabIndex={-1} className="adj-b l" aria-label={tx(M.less)} onClick={() => set(value - step)} />
        <span
          className="adj-track"
          style={{ '--t': n ? k / n : 0, '--n': Math.min(n, 20) } as React.CSSProperties}
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            fromX(e.currentTarget, e.clientX);
          }}
          onPointerMove={(e) => dragging.current && fromX(e.currentTarget, e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
        >
          <i className="adj-fire" />
          <i className="adj-w" />
        </span>
        <button ref={moreK} tabIndex={-1} className="adj-b r" aria-label={tx(M.more)} onClick={() => set(value + step)} />
        <span className="adj-v">{fmt ? fmt(value) : value}</span>
      </div>
    </div>
  );
}
// uma escolha do sulco: a escolhida é a tecla de pedra que sobe, com o sulco aceso
function Chip({ on, off, label, onPick }: { on: boolean; off?: boolean; label: string; onPick: () => void }) {
  const paint = useSlab<HTMLButtonElement>('key', `chip-${label}`);
  return (
    <button ref={paint} data-nav disabled={off} className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={onPick}>
      <Grooved>{label}</Grooved>
    </button>
  );
}
export function Choice<T extends string | number | boolean>({ label, value, options, onChange, snd }: { label: string; value: T; options: { v: T; label: string; off?: boolean }[]; onChange: (v: T) => void; snd: UiSound }) {
  return (
    <div className="opt">
      <span className="opt-l">{label}</span>
      <div className="choice">
        {options.map((o) => (
          <Chip
            key={String(o.v)}
            on={o.v === value}
            off={o.off}
            label={o.label}
            onPick={() => {
              snd('uiblip', 0.6);
              onChange(o.v);
            }}
          />
        ))}
      </div>
    </div>
  );
}
// (29/12, só no jogo instalado) A RESOLUÇÃO: as setas escolhem, «Aplicar» muda de verdade (a tela não pula a cada seta). A lista é a do monitor, e muda com o
// modo de tela: na janela, os tamanhos que cabem; na tela cheia, as do mesmo formato do monitor
function Resolucao({ cheia, snd }: { cheia: boolean; snd: UiSound }) {
  const [r, setR] = useState(resolucoes);
  const [k, setK] = useState(-1); // a escolhida e ainda não aplicada (-1: a de agora)
  useEffect(() => {
    const le = () => (setR(resolucoes()), setK(-1));
    const t = window.setTimeout(le, 350); // (a troca de modo leva um instante)
    window.addEventListener('resize', le);
    return () => (window.clearTimeout(t), window.removeEventListener('resize', le));
  }, [cheia]);
  const lessK = useSlab<HTMLButtonElement>('key', 'menos');
  const moreK = useSlab<HTMLButtonElement>('key', 'mais');
  if (!r || !r.lista.length) return null;
  const [l, a] = k < 0 ? r.atual : r.lista[k];
  const area = (v: [number, number]) => v[0] * v[1];
  const agora = r.lista.findIndex((v) => v[0] === r.atual[0] && v[1] === r.atual[1]);
  const anda = (d: 1 | -1) => {
    // (janela arrastada pela borda: não está na lista; a seta vai para a primeira maior ou menor que ela)
    const de = k >= 0 ? k : agora;
    const perto = d > 0 ? r.lista.findIndex((v) => area(v) > area(r.atual)) : r.lista.filter((v) => area(v) < area(r.atual)).length - 1;
    const n = de >= 0 ? de + d : perto;
    if (n < 0 || n >= r.lista.length) return;
    setK(n === agora ? -1 : n);
    snd('uiblip', 0.5);
  };
  return (
    <div className="opt">
      <span className="opt-l">{tx(M.resolution)}</span>
      <div className="reso">
        {k >= 0 && (
          <Plaque small onClick={() => poeResolucao(l, a)} snd={snd} k="aplicar-res">
            {tx(M.apply)}
          </Plaque>
        )}
        <div
          className="adj"
          data-nav
          data-adjust="1"
          tabIndex={0}
          role="spinbutton"
          aria-label={tx(M.resolution)}
          aria-valuetext={`${l} × ${a}`}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
            e.preventDefault();
            anda(e.key === 'ArrowLeft' ? -1 : 1);
          }}
        >
          <button ref={lessK} tabIndex={-1} className="adj-b l" aria-label={tx(M.less)} onClick={() => anda(-1)} />
          <span className="reso-v">{`${l} × ${a}`}</span>
          <button ref={moreK} tabIndex={-1} className="adj-b r" aria-label={tx(M.more)} onClick={() => anda(1)} />
        </div>
      </div>
    </div>
  );
}
// UM NÚMERO DE UMA LISTA (o limite de FPS): as setas andam por ela
function Lista({ label, value, lista, fmt, onChange, snd }: { label: string; value: number; lista: number[]; fmt: (v: number) => string; onChange: (v: number) => void; snd: UiSound }) {
  const lessK = useSlab<HTMLButtonElement>('key', 'menos');
  const moreK = useSlab<HTMLButtonElement>('key', 'mais');
  const k = lista.indexOf(value);
  const anda = (d: 1 | -1) => {
    const n = k < 0 ? lista.length - 1 : k + d;
    if (n < 0 || n >= lista.length) return;
    snd('uiblip', 0.5);
    onChange(lista[n]);
  };
  return (
    <div className="opt">
      <span className="opt-l">{label}</span>
      <div
        className="adj"
        data-nav
        data-adjust="1"
        tabIndex={0}
        role="spinbutton"
        aria-label={label}
        aria-valuetext={fmt(value)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          anda(e.key === 'ArrowLeft' ? -1 : 1);
        }}
      >
        <button ref={lessK} tabIndex={-1} className="adj-b l" aria-label={tx(M.less)} onClick={() => anda(-1)} />
        <span className="reso-v">{fmt(value)}</span>
        <button ref={moreK} tabIndex={-1} className="adj-b r" aria-label={tx(M.more)} onClick={() => anda(1)} />
      </div>
    </div>
  );
}
const onOff = () => [
  { v: true, label: tx(M.on) },
  { v: false, label: tx(M.offM) },
];
const yesNo = () => [
  { v: true, label: tx(M.yes) },
  { v: false, label: tx(M.no) },
];

// (§222) o que cada botão do controle faz (a lista das configurações)
const PAD_MAP: [PadIcon[], typeof M.pmWalk][] = [
  [['ls'], M.pmWalk],
  [['rs'], M.pmLook],
  [['a'], M.pmAct],
  [['rt'], M.pmThrow],
  [['lt'], M.pmPlace],
  [['lb', 'rb'], M.pmTurn],
  [['x'], M.pmSwap],
  [['y', 'view'], M.pmBook],
  [['menu'], M.pmPause],
  [['b'], M.pmBack],
  [['dpad', 'a'], M.pmMenus],
];

type Tab = 'audio' | 'imagem' | 'controles' | 'acess' | 'idioma';
const TABS: [Tab, typeof M.tAudio, 'audio' | 'imagem' | 'controles' | 'acess' | 'idioma'][] = [
  ['audio', M.tAudio, 'audio'],
  ['imagem', M.tImage, 'imagem'],
  ['controles', M.tControls, 'controles'],
  ['acess', M.tAccess, 'acess'],
  ['idioma', M.tLang, 'idioma'],
];

// a ABA: uma tecla de pedra com o ícone; a escolhida fica acesa e afundada na laje
function TabKey({ on, label, icon, onPick }: { on: boolean; label: string; icon: IconName; onPick: () => void }) {
  const paint = useSlab<HTMLButtonElement>('key', `aba-${icon}`);
  return (
    <button ref={paint} data-nav role="tab" aria-selected={on} aria-label={label} title={label} className={`tab${on ? ' on' : ''}`} onClick={onPick}>
      <PixelIcon name={icon} size={24} />
      <Grooved>{label}</Grooved>
    </button>
  );
}
function KeyCap({ wait, label, onPick }: { wait: boolean; label: string; onPick: () => void }) {
  const paint = useSlab<HTMLButtonElement>('key', 'tecla-remap');
  return (
    <button ref={paint} data-nav className={`keycap${wait ? ' wait' : ''}`} onClick={onPick}>
      {label}
    </button>
  );
}

function Settings({ onBack, snd }: { onBack: () => void; snd: UiSound }) {
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'configuracoes', ref);
  const laje = useSlab<HTMLDivElement>('recess', 'laje');
  const c = useStore(configStore);
  const [tab, setTab] = useState<Tab>('audio');
  const [wait, setWait] = useState<Action | null>(null); // remapeando: esperando a tecla
  const [invite, setInvite] = useState(false); // (§226) a tábua do instalar, aberta daqui
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  useMenuKeys(!wait && !invite, ref, onBack, snd);
  useScrollCue(ref);
  const padSeen = useStore(padSeenStore);
  // (§222) esperando a tecla de uma ação: um botão do controle só cancela (os botões não se remapeiam)
  useEffect(() => {
    if (!wait) return;
    return padRoute.add({ id: 'menu-tecla', prio: 59, active: () => true, button: (_b, down) => down && setWait(null) });
  }, [wait]);
  // remapear: a próxima tecla apertada vira a da ação (Esc cancela)
  useEffect(() => {
    if (!wait) return;
    const kd = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      const k = e.key.toLowerCase();
      if (k !== 'escape' && !/^[1-6]$/.test(k)) {
        config.setKey(wait, k);
        snd('write', 0.6);
      }
      setWait(null);
    };
    window.addEventListener('keydown', kd, true);
    return () => window.removeEventListener('keydown', kd, true);
  }, [wait, snd]);
  const set = <K extends keyof Config>(k: K) => (v: Config[K]) => config.set(k, v);
  // (DESIGN.md §168) a escolha fica gravada: «Tela cheia» é forçada (volta no próximo gesto se cair); «Janela» sai e não volta
  const screenMode = (fullOn: boolean) => {
    setWantFull(fullOn);
  };
  return (
    <div className="mnu-veil">
      <div ref={board} className="board board-w settings">
        <Heading name="configuracoes" icon="config">
          {tx(M.settings)}
        </Heading>
        <div className="tabs" role="tablist">
          {TABS.map(([t, label, ico]) => (
            <TabKey
              key={t}
              on={tab === t}
              label={tx(label)}
              icon={ico}
              onPick={() => {
                snd('uiblip', 0.6);
                setTab(t);
              }}
            />
          ))}
        </div>
        <div ref={laje} className="opts-wrap">
          <div className="opts">
            {tab === 'audio' && (
              <>
                <Adjust label={tx(M.volMaster)} value={c.volMaster} min={0} max={10} onChange={set('volMaster')} snd={snd} />
                <Adjust label={tx(M.music)} value={c.volMusic} min={0} max={10} onChange={set('volMusic')} snd={snd} />
                <Adjust label={tx(M.sfx)} value={c.volSfx} min={0} max={10} onChange={set('volSfx')} snd={snd} />
              </>
            )}
            {tab === 'imagem' && (
              <>
                {/* (§226) no celular, no navegador: ver de novo o convite para instalar */}
                {installable() && (
                  <div className="opt">
                    <span className="opt-l">{tx(M.instTitle)}</span>
                    <Plaque small onClick={() => setInvite(true)} snd={snd} k="inst-ver">
                      {tx(M.instShow)}
                    </Plaque>
                  </div>
                )}
                {fsEnabled() && !standalone() && (
                  <Choice
                    label={tx(M.screenMode)}
                    value={c.fullscreen}
                    options={[
                      { v: false, label: tx(M.window) },
                      { v: true, label: tx(M.full) },
                    ]}
                    onChange={screenMode}
                    snd={snd}
                  />
                )}
                {STEAM && <Resolucao cheia={c.fullscreen} snd={snd} />}
                <Choice
                  label={tx(M.quality)}
                  value={presetDe(c)}
                  options={[
                    { v: 'baixa', label: tx(M.low) },
                    { v: 'media', label: tx(M.mid) },
                    { v: 'alta', label: tx(M.high) },
                    ...(presetDe(c) === 'propria' ? [{ v: 'propria' as const, label: tx(coarse ? M.customC : M.custom) }] : []),
                  ]}
                  onChange={(q) => q !== 'propria' && configStore.set((s) => ({ ...s, ...PRESETS[q] }))}
                  snd={snd}
                />
                <Choice
                  label={tx(M.shadows)}
                  value={c.shadows}
                  options={[
                    { v: 'desligadas', label: tx(M.off) },
                    { v: 'baixas', label: tx(M.sLow) },
                    { v: 'medias', label: tx(M.sMid) },
                    { v: 'altas', label: tx(M.sHigh) },
                  ]}
                  onChange={set('shadows')}
                  snd={snd}
                />
                <Choice
                  label={tx(M.lights)}
                  value={c.quality}
                  options={[
                    { v: 'baixa', label: tx(M.lLow) },
                    { v: 'media', label: tx(M.sMid) },
                    { v: 'alta', label: tx(M.lHigh) },
                  ]}
                  onChange={set('quality')}
                  snd={snd}
                />
                <Choice label={tx(M.ao)} value={c.ao} options={onOff()} onChange={set('ao')} snd={snd} />
                <Choice label={tx(M.bloom)} value={c.bloom} options={onOff()} onChange={set('bloom')} snd={snd} />
                <Choice label={tx(M.relief)} value={c.relevo} options={onOff()} onChange={set('relevo')} snd={snd} />
                <Choice
                  label={tx(M.pixel)}
                  value={c.pixel}
                  options={[
                    { v: 'fino', label: tx(M.fine) },
                    { v: 'medio', label: tx(M.pMid) },
                    { v: 'grosso', label: tx(M.coarse) },
                  ]}
                  onChange={set('pixel')}
                  snd={snd}
                />
                <Adjust label={tx(M.bright)} value={c.brightness} min={-5} max={5} fmt={(v) => (v > 0 ? `+${v}` : String(v))} onChange={set('brightness')} snd={snd} />
                <Adjust label={tx(M.fov)} value={c.fov} min={75} max={115} step={5} fmt={(v) => `${v}°`} onChange={set('fov')} snd={snd} />
                <Lista label={tx(M.fps)} value={c.fpsCap} lista={FPS_LIMITES} fmt={(v) => (v ? `${v} FPS` : tx(M.noLimit))} onChange={set('fpsCap')} snd={snd} />
                <Choice label={tx(M.showFps)} value={c.showFps} options={yesNo()} onChange={set('showFps')} snd={snd} />
              </>
            )}
            {tab === 'controles' && (
              <>
                {!coarse && <p className="opt-h">{tx(M.mouseH)}</p>}
                {!coarse && <Adjust label={tx(M.mouse)} value={c.mouseSens} min={1} max={10} onChange={set('mouseSens')} snd={snd} />}
                {(coarse || navigator.maxTouchPoints > 0) && <Adjust label={tx(M.touch)} value={c.touchSens} min={1} max={10} onChange={set('touchSens')} snd={snd} />}
                <Choice label={tx(M.invert)} value={c.invertY} options={yesNo()} onChange={set('invertY')} snd={snd} />
                {coarse && <Choice label={tx(M.vibration)} value={c.vibration} options={yesNo()} onChange={set('vibration')} snd={snd} />}
                {!coarse && (
                  <>
                    <p className="opt-h">{tx(M.keys)}</p>
                    {(Object.keys(DEFAULT_KEYS) as Action[]).map((a) => (
                      <div key={a} className="opt">
                        <span className="opt-l">{tx(ACTION_LABEL[a])}</span>
                        <KeyCap
                          wait={wait === a}
                          label={wait === a ? tx(M.pressKey) : keyName(c.keys[a])}
                          onPick={() => {
                            snd('uiblip', 0.6);
                            setWait(a);
                          }}
                        />
                      </div>
                    ))}
                    <div className="row-btns left">
                      <Plaque small onClick={() => config.resetKeys()} snd={snd} k="teclas-padrao">
                        {tx(M.resetKeys)}
                      </Plaque>
                    </div>
                  </>
                )}
                {/* (DESIGN.md §222) o CONTROLE: no PC sempre; no celular, quando um controle já apareceu */}
                {(!coarse || padSeen) && (
                  <>
                    <p className="opt-h">{tx(M.pad)}</p>
                    <Adjust label={tx(M.padSens)} value={c.padSens} min={1} max={10} onChange={set('padSens')} snd={snd} />
                    <Choice label={tx(M.padInvert)} value={c.padInvertY} options={yesNo()} onChange={set('padInvertY')} snd={snd} />
                    <Choice label={tx(M.padVibration)} value={c.padVibration} options={yesNo()} onChange={set('padVibration')} snd={snd} />
                    <p className="opt-note">{tx(M.padNote)}</p>
                    {PAD_MAP.map(([icons, label]) => (
                      <div key={label.pt} className="opt padmap">
                        <span className="opt-l">{tx(label)}</span>
                        <span className="padmap-b">
                          {icons.map((b) => (
                            <PadGlyph key={b} b={b} />
                          ))}
                        </span>
                      </div>
                    ))}
                  </>
                )}
              </>
            )}
            {tab === 'acess' && (
              <>
                <Adjust label={tx(M.uiSize)} value={c.uiSize} min={80} max={160} step={10} fmt={(v) => `${v}%`} onChange={set('uiSize')} snd={snd} />
                <Choice
                  label={tx(M.textSpeed)}
                  value={c.textSpeed}
                  options={[
                    { v: 'lenta', label: tx(M.slow) },
                    { v: 'normal', label: tx(M.normal) },
                    { v: 'rapida', label: tx(M.fast) },
                  ]}
                  onChange={set('textSpeed')}
                  snd={snd}
                />
                <Choice label={tx(M.flash)} value={c.reduceFlash} options={yesNo()} onChange={set('reduceFlash')} snd={snd} />
                <Choice label={tx(M.motion)} value={c.reduceMotion} options={yesNo()} onChange={set('reduceMotion')} snd={snd} />
                <Choice label={tx(M.contrast)} value={c.highContrast} options={yesNo()} onChange={set('highContrast')} snd={snd} />
                <Choice label={tx(M.cross)} value={c.crosshair} options={yesNo()} onChange={set('crosshair')} snd={snd} />
                {/* (DESIGN.md §101) as palavras do PRÓPRIO jogador embaixo dos símbolos; o jogo continua sem traduzir */}
                <Choice label={tx(M.glyphNotes)} value={c.glyphNotes} options={yesNo()} onChange={set('glyphNotes')} snd={snd} />
                {!DEMO && <Choice label={tx(M.achNotice)} value={c.achNotice} options={yesNo()} onChange={set('achNotice')} snd={snd} />}
              </>
            )}
            {tab === 'idioma' && (
              <>
                <Choice<Lang>
                  label={tx(M.tLang)}
                  value={c.lang}
                  options={LANGS}
                  onChange={(v) => {
                    config.set('lang', v);
                    config.set('langChosen', true);
                  }}
                  snd={snd}
                />
                <p className="opt-note">{tx(M.langNote)}</p>
              </>
            )}
          </div>
        </div>
        <div className="row-btns">
          <Plaque onClick={onBack} snd={snd} k="voltar">
            {tx(M.back)}
          </Plaque>
        </div>
      </div>
      {invite && <InstallInvite auto={false} onClose={() => setInvite(false)} snd={snd} />}
    </div>
  );
}

// a lista inteira: um nome por linha, e ao lado (ou por baixo, na que sobe) o que é dele
const LISTA: { titulo: Tx; nota?: string; itens: [string, Tx | string][]; resto?: Tx }[] = [
  { titulo: M.cCria, itens: [['Cinco Riscos', M.cCriaTxt]] },
  { titulo: M.cInst, itens: [['Frank Wen', M.cInstSrc]], resto: M.cInstList },
  {
    titulo: M.cSfx, nota: 'CC0, via OpenGameArt.org',
    itens: [['Kenney', 'RPG Sound Pack'], ['Vehicle', 'Fantasy Accessory SFX Library'], ['rubberduck', '100 CC0 SFX'], ['Fantozzi', M.cSteps], ['qubodup', M.cBall], ['Independent.nu', M.cDrops], ['LEGIT Audio', M.cFire], ['Tsorthan Grove', M.cWind], ['NenadSimic', M.cDrum]],
    resto: M.cRec,
  },
  { titulo: M.cModels, itens: [['Amarveer', M.cBrazier], ['Kigha', M.cTorch], ['Mixamo (Adobe)', M.cScribe], ['Paul Wortmann', M.cShelf], ['AnyRPG', M.cCandle], ['Quaternius', M.cBooks], ['Marco Antonio Meireles Carvalho', M.cCandel]] },
  { titulo: M.cFont, itens: [], resto: M.cFontTxt },
];
export function CreditosLista() {
  return (
    <>
      {LISTA.map((g, k) => (
        <section key={k} className="cred-g">
          <h3>{tx(g.titulo)}</h3>
          {g.nota && <p className="cred-n">{g.nota}</p>}
          {g.itens.length > 0 && (
            <dl>
              {g.itens.map(([nome, que]) => (
                <div key={nome}>
                  <dt>{nome}</dt>
                  <dd>{typeof que === 'string' ? que : tx(que)}</dd>
                </div>
              ))}
            </dl>
          )}
          {g.resto && <p className="cred-n">{tx(g.resto)}</p>}
        </section>
      ))}
    </>
  );
}

// ── créditos (os sons CC0 e o soundfont CC BY pedem crédito) ──
export function Credits({ onBack, snd, roll }: { onBack: () => void; snd: UiSound; roll?: boolean }) {
  useLang();
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'creditos', ref);
  useMenuKeys(true, ref, onBack, snd);
  useScrollCue(ref);
  // (na tábua só há um botão: para cima e para baixo rolam a lista, no teclado e no controle)
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
      const el = ref.current?.querySelector<HTMLElement>('.credits-t');
      if (d && el) el.scrollBy({ top: d * el.clientHeight * 0.4 });
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, []);
  if (roll)
    // na tela inicial: os nomes sobem devagar enquanto a câmera gira em volta do dado (INTERFACE.md §3.1)
    return (
      <div ref={ref} className="credits-roll">
        <div className="roll-win">
          <div className="roll-txt">
            <Logo />
            <CreditosLista />
          </div>
        </div>
        <Plaque onClick={onBack} snd={snd} k="voltar">
          {tx(M.back)}
        </Plaque>
      </div>
    );
  return (
    <div className="mnu-veil top">
      <div ref={board} className="board board-w credits-b">
        <Heading name="creditos">{tx(M.credits)}</Heading>
        <div className="credits-t">
          <CreditosLista />
        </div>
        <div className="row-btns">
          <Plaque onClick={onBack} snd={snd} k="voltar">
            {tx(M.back)}
          </Plaque>
        </div>
      </div>
    </div>
  );
}

// o espaço de onde "Continuar" segue: o último usado; se ele estiver vazio, o salvo mais recente
const continueSlot = (): number | null => {
  if (occupied(saves.active())) return saves.active();
  let best: number | null = null;
  let at = -1;
  for (let s = 1; s <= SLOTS; s++) {
    const m = readMeta(s);
    if (occupied(s) && (m?.at ?? 0) > at) {
      at = m?.at ?? 0;
      best = s;
    }
  }
  return best;
};

type Sub = 'main' | 'relato' | 'load' | 'new' | 'settings' | 'conquistas' | 'credits' | 'askTitle';

// ── TELA INICIAL ──
// O que a tela inicial pede ao motor (o dado caído, o olho, as transições; scene.ts)
export interface TitleApi {
  look(x: number, y: number): void;
  mood(m: 'new' | 'quit' | null): void;
  credits(on: boolean): void;
  newGame(slot: number): void; // o dado pisca, a câmera sobe pelo feixe até o branco
  play(slot: number): void; // o dado pula para fora e a imagem se desfaz em pontilhado
}
export function TitleScreen({ api, snd, calm = true }: { api: TitleApi; snd: UiSound; calm?: boolean }) {
  useLang();
  const ref = useRef<HTMLDivElement>(null);
  const [sub, setSub] = useState<Sub>('main');
  const [leaving, setLeaving] = useState(false);
  const [invite, setInvite] = useState(false);
  const cont = continueSlot();
  useMenuKeys(sub === 'main' && !leaving && !invite, ref, null, snd);
  // (DESIGN.md §226) o convite para instalar: no celular, no navegador, um instante depois de a tela inicial assentar (só com ela parada no
  // menu principal, sem outra tábua aberta), uma vez por visita e não de novo nos dias do «Agora não»
  const canInvite = calm && sub === 'main' && !leaving && !invite;
  useEffect(() => {
    if (!canInvite || !inviteDue()) return;
    const t = window.setTimeout(() => {
      if (!inviteDue()) return;
      markShown();
      setInvite(true);
    }, 2200);
    return () => window.clearTimeout(t);
  }, [canInvite]);
  useEffect(() => api.credits(sub === 'credits'), [sub, api]);
  const go = (slot: number) => {
    setLeaving(true);
    setSub('main');
    api.play(slot);
  };
  const fresh = (slot: number) => {
    setLeaving(true);
    setSub('main');
    api.newGame(slot);
  };
  // a opção marcada pelo teclado: o olho do dado vai até ela
  const focusLook = (mood: 'new' | 'quit' | null) => (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    api.look(r.left + r.width / 2, r.top + r.height / 2);
    api.mood(mood);
  };
  const anySaved = Array.from({ length: SLOTS }, (_, i) => occupied(i + 1)).some(Boolean);
  // a ESTELA: uma laje de pedra em pé no poço, com as opções talhadas nela; pega a luz que desce do alto
  const stele = useSlab<HTMLDivElement>('stele', 'estela');
  return (
    <div className={`title-scr${leaving ? ' leaving' : ''}${sub === 'credits' ? ' rolling' : ''}`}>
      {/* o título grande, centralizado no alto (não em cima dos botões) */}
      <div className="title-logo" style={sub !== 'main' ? { visibility: 'hidden' } : undefined}>
        <Logo big />
      </div>
      <div className="title-col" style={sub !== 'main' ? { visibility: 'hidden' } : undefined} onMouseLeave={() => api.mood(null)}>
        <div ref={useMerged(ref, stele)} className="title-stele">
          <div className="title-list">
            {cont !== null && (
              <Rune tone="gold" onClick={() => go(cont)} snd={snd} onFocus={focusLook(null)}>
                {tx(M.cont)}
              </Rune>
            )}
            <Rune onClick={() => setSub('new')} snd={snd} onFocus={focusLook('new')}>
              {tx(M.newGame)}
            </Rune>
            <Rune disabled={!anySaved} onClick={() => setSub('load')} snd={snd} onFocus={focusLook(null)}>
              {tx(M.load)}
            </Rune>
            <Rune onClick={() => setSub('settings')} snd={snd} onFocus={focusLook(null)}>
              {tx(M.settings)}
            </Rune>
            {!DEMO && (
              <Rune onClick={() => setSub('conquistas')} snd={snd} onFocus={focusLook(null)}>
                {tx(M.conquistas)}
              </Rune>
            )}
            {PLAYTEST && (
              <Rune onClick={() => setSub('relato')} snd={snd} onFocus={focusLook(null)}>
                {tx(RELATO.abre)}
              </Rune>
            )}
            {DEMO && temLoja() && (
              <Rune onClick={abreLoja} snd={snd} onFocus={focusLook(null)}>
                {tx(M.desejos)}
              </Rune>
            )}
            <Rune onClick={() => setSub('credits')} snd={snd} onFocus={focusLook(null)}>
              {tx(M.credits)}
            </Rune>
            {/* Sair: só no jogo instalado (na web, fecha-se a aba); com o cursor nele, o dado fica abatido (api.mood('quit')) */}
            {STEAM && (
              <Rune onClick={sairDoJogo} snd={snd} onFocus={focusLook('quit')}>
                {tx(M.quit)}
              </Rune>
            )}
          </div>
        </div>
      </div>
      {(sub === 'load' || sub === 'new') && <Slots purpose={sub} onBack={() => setSub('main')} onPlay={go} onNew={fresh} snd={snd} />}
      {sub === 'settings' && <Settings onBack={() => setSub('main')} snd={snd} />}
      {sub === 'conquistas' && <ConquistasLista onBack={() => setSub('main')} snd={snd} />}
      {sub === 'credits' && <Credits roll onBack={() => setSub('main')} snd={snd} />}
      {PLAYTEST && sub === 'relato' && <RelatoTela naTelaInicial onBack={() => setSub('main')} snd={snd} />}
      {invite && sub === 'main' && !leaving && <InstallInvite auto onClose={() => setInvite(false)} snd={snd} />}
    </div>
  );
}

// ── O IDIOMA, na 1ª vez que o jogo abre (pedido do Pedro: escolher logo no começo; depois, nas Configurações → Idioma). O idioma do aparelho
// vem primeiro. O título fica nos três idiomas, cada um na sua língua ──
export function LanguagePick({ onPick, snd }: { onPick: (l: Lang) => void; snd: UiSound }) {
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'idioma', ref);
  useMenuKeys(true, ref, null, snd);
  const first = configStore.get().lang;
  const list = [...LANGS].sort((a, b) => (a.v === first ? -1 : b.v === first ? 1 : 0));
  return (
    <div className="mnu-veil lang-pick">
      <div ref={board} className="board board-s">
        <Heading name="idioma" icon="idioma" />
        <p className="board-sub lang-q">
          {/* i18n-ok: a pergunta, escrita nas três línguas ao mesmo tempo */}
          Escolha o idioma
          <br />
          Choose your language
          <br />
          Elige el idioma
        </p>
        <div className="title-list">
          {list.map((o) => (
            <Rune key={o.v} tone={o.v === first ? 'gold' : undefined} onClick={() => onPick(o.v)} snd={snd}>
              {o.label}
            </Rune>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── O FIM DA DEMONSTRAÇÃO (DESIGN.md §155): a mesma tábua de pedra do kit, com o título, a frase das gemas e duas teclas. `active` = esta tela
// é a de cima (com os créditos abertos por cima, as setas e o Esc são deles) ──
// (§280) `keep` = o jogo pode seguir depois dela (o fim do último capítulo que existe): a primeira tecla, e o Esc
export function DemoEnd({ title, text, credits, toTitle, onCredits, onTitle, keep, active, snd }: { title: string; text: string; credits: string; toTitle: string; onCredits: () => void; onTitle: () => void; keep?: { label: string; go: () => void }; active: boolean; snd: UiSound }) {
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'fim-demo', ref);
  const [conta, setConta] = useState(false); // (o playtest que acaba num capítulo: DESIGN.md §337)
  useMenuKeys(active && !conta, ref, keep?.go ?? null, snd);
  if (PLAYTEST && conta) return <RelatoTela sobre="ideia" naTelaInicial={false} onBack={() => setConta(false)} snd={snd} />;
  return (
    <div ref={board} className="board board-s board-q-b done-b">
      <Heading name="fim-demo">{title}</Heading>
      <p className="board-sub">{text}</p>
      {PLAYTEST && !keep && (
        <div className="row-btns">
          <Plaque onClick={() => setConta(true)} snd={snd} k="fim-conta">
            {tx(RELATO.fimConta)}
          </Plaque>
        </div>
      )}
      {DEMO && temLoja() && (
        <div className="row-btns">
          <Plaque onClick={abreLoja} snd={snd} k="fim-desejos">
            {tx(M.desejosMais)}
          </Plaque>
        </div>
      )}
      {keep && (
        <div className="row-btns">
          <Plaque onClick={keep.go} snd={snd} k="fim-segue">
            {keep.label}
          </Plaque>
        </div>
      )}
      <div className="row-btns">
        <Plaque onClick={onCredits} snd={snd} k="fim-creditos">
          {credits}
        </Plaque>
        <Plaque onClick={onTitle} snd={snd} k="fim-inicio">
          {toTitle}
        </Plaque>
      </div>
    </div>
  );
}

// ── a tecla de pedra do HUD (o botão da pausa no celular e o do caderno): uma tecla do kit, quadrada, com o ícone ──
export function useHudKey(name: string) {
  return useSlab<HTMLButtonElement>('key', `hud-${name}`);
}

// ── PAUSA ──
export function PauseMenu({ onResume, onDiary, onResetRoom, onTitle, hasBook, snd }: { onResume: () => void; onDiary: () => void; onResetRoom: () => void; onTitle: () => void; hasBook: boolean; snd: UiSound }) {
  useLang();
  const ref = useRef<HTMLDivElement>(null);
  const board = useBoard('board', 'pausa', ref);
  const [sub, setSub] = useState<Sub>('main');
  useMenuKeys(sub === 'main', ref, onResume, snd);
  return (
    <div className="mnu-veil pause">
      <div ref={board} className="board board-s" style={sub !== 'main' ? { visibility: 'hidden' } : undefined}>
        <Heading name="pausa" icon="pausa">
          {tx(M.pause)}
        </Heading>
        <div className="title-list">
          <Rune tone="gold" onClick={onResume} snd={snd}>
            {tx(M.cont)}
          </Rune>
          {hasBook && (
            <Rune onClick={onDiary} snd={snd}>
              {tx(M.notebook)}
            </Rune>
          )}
          <Rune onClick={() => setSub('settings')} snd={snd}>
            {tx(M.settings)}
          </Rune>
          {!DEMO && (
            <Rune onClick={() => setSub('conquistas')} snd={snd}>
              {tx(M.conquistas)}
            </Rune>
          )}
          <Rune onClick={onResetRoom} snd={snd}>
            {tx(M.resetRoom)}
          </Rune>
          {PLAYTEST && (
            <Rune onClick={() => setSub('relato')} snd={snd}>
              {tx(RELATO.abre)}
            </Rune>
          )}
          <Rune onClick={() => setSub('askTitle')} snd={snd}>
            {tx(M.toTitle)}
          </Rune>
        </div>
      </div>
      {sub === 'settings' && <Settings onBack={() => setSub('main')} snd={snd} />}
      {sub === 'conquistas' && <ConquistasLista onBack={() => setSub('main')} snd={snd} />}
      {PLAYTEST && sub === 'relato' && <RelatoTela naTelaInicial={false} onBack={() => setSub('main')} snd={snd} />}
      {sub === 'askTitle' && <Confirm text={tx(M.askTitle)} sub={tx(M.saved)} yes={tx(M.back)} onYes={onTitle} onNo={() => setSub('main')} snd={snd} />}
    </div>
  );
}
