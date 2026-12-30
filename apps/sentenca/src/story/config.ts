// CONFIGURAÇÕES (INTERFACE.md §3.3): valem para o APARELHO, fora dos espaços de jogo. Lidas pelo motor e pela interface.
import { guarda } from './guarda';
import { createStore } from './store';
import { bootGuard } from './bootguard';
import { guessLang, T, type Lang, type Tx } from '../lang';

const KEY = 'mdd-config-v1';

export type Quality = 'baixa' | 'media' | 'alta';
export type ShadowLevel = 'desligadas' | 'baixas' | 'medias' | 'altas';
export type PixelSize = 'fino' | 'medio' | 'grosso';
export type TextSpeed = 'lenta' | 'normal' | 'rapida';
export type Action = 'frente' | 'tras' | 'esquerda' | 'direita' | 'correr' | 'agir' | 'posicionar' | 'diario' | 'reiniciar';

// as teclas de cada ação (o motor lê as teclas pelo nome padrão; a configuração traduz)
export const DEFAULT_KEYS: Record<Action, string> = {
  frente: 'w',
  tras: 's',
  esquerda: 'a',
  direita: 'd',
  correr: 'shift',
  agir: 'e',
  posicionar: 'g',
  diario: 'j',
  reiniciar: 'r',
};
export const ACTION_LABEL: Record<Action, Tx> = {
  frente: T('Andar para frente', 'Move forward', 'Avanzar'),
  tras: T('Andar para trás', 'Move back', 'Retroceder'),
  esquerda: T('Andar para a esquerda', 'Move left', 'Moverse a la izquierda'),
  direita: T('Andar para a direita', 'Move right', 'Moverse a la derecha'),
  correr: T('Correr', 'Run', 'Correr'),
  agir: T('Interagir / recolher o dado', 'Interact / recall the die', 'Interactuar / recoger el dado'),
  posicionar: T('Posicionar o dado', 'Place the die', 'Colocar el dado'),
  diario: T('Abrir o caderno', 'Open the notebook', 'Abrir el cuaderno'),
  reiniciar: T('Reiniciar a sala', 'Restart room', 'Reiniciar la sala'),
};

export interface Config {
  // áudio (0 a 10)
  volMaster: number;
  volMusic: number;
  volSfx: number;
  // imagem
  quality: Quality; // as LUZES (quantas são de verdade) e os enfeites do ar; o botão «Qualidade gráfica» é a soma de tudo (`presetDe`)
  shadows: ShadowLevel; // sombras de verdade nas chamas (DESIGN.md §66): quantas, de que tamanho, com borda suave ou dura
  pixel: PixelSize;
  brightness: number; // -5 a 5
  fov: number; // campo de visão horizontal, em graus
  fpsCap: number; // 0 = o do monitor; senão um de `FPS_LIMITES`
  // (Pedro, 29/12: «mais opções») cada efeito por si
  bloom: boolean; // o clarão em volta das luzes
  relevo: boolean; // a fundura das pedras (§266)
  ao: boolean; // a sombra dos cantos (oclusão de ambiente)
  showFps: boolean;
  fullscreen: boolean; // (DESIGN.md §168) o jogador quer tela cheia: o jogo a pede de novo a cada gesto se ela cair (padrão no PC)
  // controles
  mouseSens: number; // 1 a 10
  touchSens: number;
  invertY: boolean;
  vibration: boolean;
  // (DESIGN.md §222) o CONTROLE: a sensibilidade do analógico direito (1 a 10), inverter o eixo Y dele e a vibração leve
  padSens: number;
  padInvertY: boolean;
  padVibration: boolean;
  keys: Record<Action, string>;
  // acessibilidade
  uiSize: number; // 80 a 160 (%)
  textSpeed: TextSpeed;
  reduceFlash: boolean; // reduzir tremores e clarões
  reduceMotion: boolean; // reduzir o movimento da câmera
  highContrast: boolean; // glifos com mais contraste
  crosshair: boolean; // mira sempre visível
  glyphNotes: boolean; // as anotações do jogador embaixo dos símbolos (conversas, balões e a tira de leitura das paredes; DESIGN.md §101)
  achNotice: boolean; // (Pedro, 28/12) avisar no canto da tela quando se ganha uma conquista
  // idioma (src/i18n.ts): português, inglês ou espanhol; `langChosen` = o jogador já escolheu (senão, a 1ª tela pergunta)
  lang: Lang;
  langChosen: boolean;
  // (DESIGN.md §144) o perfil do celular já foi aplicado neste aparelho (1): depois disso, o que o jogador escolher em Imagem fica
  imageAuto?: number;
}

const COARSE_DEV = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

// O QUE CADA QUALIDADE LIGA (DESIGN.md §341). No celular, como sempre foi: a média sem oclusão e com uma chama só a fazer sombra
type Preset = Pick<Config, 'quality' | 'shadows' | 'bloom' | 'relevo' | 'ao'>;
export const PRESETS: Record<Quality, Preset> = {
  baixa: { quality: 'baixa', shadows: 'baixas', bloom: false, relevo: false, ao: false },
  media: { quality: 'media', shadows: COARSE_DEV ? 'baixas' : 'medias', bloom: true, relevo: true, ao: !COARSE_DEV },
  alta: { quality: 'alta', shadows: 'altas', bloom: true, relevo: true, ao: true },
};
export const presetDe = (c: Config): Quality | 'propria' =>
  (Object.keys(PRESETS) as Quality[]).find((q) => (Object.keys(PRESETS[q]) as (keyof Preset)[]).every((k) => PRESETS[q][k] === c[k])) ?? 'propria';
export const FPS_LIMITES = [30, 60, 75, 100, 120, 144, 165, 240, 0];

export const DEFAULT_CONFIG: Config = {
  volMaster: 8,
  volMusic: 6,
  volSfx: 8,
  // O PERFIL DO CELULAR (DESIGN.md §144): no celular (toque) a qualidade começa em "média" (menos luzes de verdade, sem oclusão de ambiente) e as
  // sombras em "baixas" (uma chama com sombra, sem a sombra da luz principal da sala); no PC, tudo alto como sempre
  quality: COARSE_DEV ? 'media' : 'alta',
  shadows: COARSE_DEV ? 'baixas' : 'altas',
  pixel: 'medio',
  brightness: 0,
  fov: 95,
  fpsCap: 0,
  bloom: true,
  relevo: true,
  ao: !COARSE_DEV,
  showFps: false,
  fullscreen: true, // (Pedro, 15/12: também no celular; o 1º toque pede a tela cheia e, no Android, trava deitado)
  mouseSens: 5,
  touchSens: 5,
  invertY: false,
  vibration: true,
  padSens: 5,
  padInvertY: false,
  padVibration: true,
  keys: { ...DEFAULT_KEYS },
  uiSize: 100,
  textSpeed: 'normal',
  reduceFlash: false,
  reduceMotion: false,
  highContrast: false,
  crosshair: true,
  glyphNotes: false,
  achNotice: true,
  lang: guessLang(),
  langChosen: false,
  imageAuto: 1,
};

function load(): Config {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const j = JSON.parse(raw);
      // antes, a Qualidade decidia também as sombras (média: 2 chamas; baixa: nenhuma): quem já tinha escolhido continua com o mesmo
      if (!j.shadows && j.quality === 'baixa') j.shadows = 'desligadas';
      if (!j.shadows && j.quality === 'media') j.shadows = 'medias';
      // (§144) o perfil do celular, uma vez por aparelho: quem estava com o que o jogo escolhia antes (qualidade alta, sombras médias) passa para o
      // perfil do celular; quem tinha mudado alguma das duas fica com a sua escolha
      if (COARSE_DEV && j.imageAuto !== 1) {
        if ((j.quality ?? 'alta') === 'alta' && (j.shadows ?? 'medias') === 'medias') {
          j.quality = 'media';
          j.shadows = 'baixas';
        }
        j.imageAuto = 1;
        try {
          localStorage.setItem(KEY, JSON.stringify({ ...j }));
        } catch {
          /* ok */
        }
      }
      // (29/12) os efeitos que a Qualidade e as Sombras decidiam passaram a ter botão: quem já tinha escolhido continua com a mesma imagem
      const q = j.quality ?? DEFAULT_CONFIG.quality;
      j.bloom ??= q !== 'baixa';
      j.relevo ??= q !== 'baixa';
      j.ao ??= (j.shadows ?? DEFAULT_CONFIG.shadows) !== 'desligadas' && (!COARSE_DEV || q === 'alta');
      return { ...DEFAULT_CONFIG, ...j, keys: { ...DEFAULT_KEYS, ...(j.keys ?? {}) } };
    }
    // o botão de som antigo (♫/♪/∅) vira os volumes
    const a = Number(localStorage.getItem('mdd-audio'));
    if (a === 1) return { ...DEFAULT_CONFIG, volMusic: 0 };
    if (a === 2) return { ...DEFAULT_CONFIG, volMaster: 0 };
  } catch {
    /* sem armazenamento: o padrão */
  }
  return { ...DEFAULT_CONFIG, keys: { ...DEFAULT_KEYS } };
}

// (story/bootguard.ts) a abertura anterior não terminou: esta vez em qualidade baixa e sem sombras, sem gravar nada
const firstConfig = (c: Config): Config => (bootGuard.safe ? { ...c, ...PRESETS.baixa, shadows: 'desligadas' } : c);
export const configStore = createStore<Config>(firstConfig(load()));
// (o teste de desempenho, ?bench=1, troca a qualidade sozinho: nada disso fica gravado no aparelho)
const BENCH = typeof location !== 'undefined' && new URLSearchParams(location.search).has('bench');
configStore.subscribe(() => {
  if (BENCH || bootGuard.safe) return; // (o modo seguro não grava a qualidade baixa por cima da do jogador)
  guarda(KEY, JSON.stringify(configStore.get()));
});

export const config = {
  get: () => configStore.get(),
  set<K extends keyof Config>(k: K, v: Config[K]) {
    configStore.set((s) => ({ ...s, [k]: v }));
  },
  setKey(a: Action, key: string) {
    configStore.set((s) => {
      const keys = { ...s.keys };
      // a tecla que já era de outra ação troca de lugar com a antiga desta
      for (const other of Object.keys(keys) as Action[]) if (other !== a && keys[other] === key) keys[other] = s.keys[a];
      keys[a] = key;
      return { ...s, keys };
    });
  },
  resetKeys() {
    configStore.set((s) => ({ ...s, keys: { ...DEFAULT_KEYS } }));
  },
  // a tecla apertada → a tecla PADRÃO da ação dela (o que o motor entende); teclas padrão que foram trocadas por outra ficam mudas
  translate(k: string): string | null {
    const keys = configStore.get().keys;
    for (const a of Object.keys(keys) as Action[]) if (keys[a] === k) return DEFAULT_KEYS[a];
    if ((Object.values(DEFAULT_KEYS) as string[]).includes(k)) return null;
    return k;
  },
};

// o nome de uma tecla para mostrar na tela
const KEY_NAMES: Record<string, Tx> = {
  ' ': T('Espaço', 'Space', 'Espacio'),
  shift: T('Shift', 'Shift', 'Mayús'),
  control: T('Ctrl', 'Ctrl', 'Ctrl'),
  alt: T('Alt', 'Alt', 'Alt'),
  tab: T('Tab', 'Tab', 'Tab'),
  enter: T('Enter', 'Enter', 'Intro'),
  arrowup: T('Seta p/ cima', 'Up arrow', 'Flecha arriba'),
  arrowdown: T('Seta p/ baixo', 'Down arrow', 'Flecha abajo'),
  arrowleft: T('Seta esq.', 'Left arrow', 'Flecha izq.'),
  arrowright: T('Seta dir.', 'Right arrow', 'Flecha der.'),
  backspace: T('Apagar', 'Backspace', 'Retroceso'),
};
export const keyName = (k: string) => (KEY_NAMES[k] ? KEY_NAMES[k][configStore.get().lang] : k.toUpperCase());
