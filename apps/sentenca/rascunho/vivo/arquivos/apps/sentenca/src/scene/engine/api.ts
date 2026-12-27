// A interface pública do motor: as opções que o React passa ao createScene e o que ele devolve (scene.ts reexporta).
import type { AudioMode } from '../audio';
import type { PainelDica } from '../types';

export interface StickState {
  active: boolean;
  ox: number; // onde o dedo encostou (coordenadas da tela)
  oy: number;
  x: number; // -1..1
  y: number;
}

export type Tool = 'die' | 'chalk';
export type ChalkMode = 'draw' | 'erase';

export interface SceneOptions {
  onStick?: (s: StickState) => void;
  onCaption?: (title: string, sub: string, color: string, kind?: 'room' | 'recusa') => void; // ('room': o nome da sala, na letra dela)
  onComplete?: (info: { gem: boolean; cap: number; segue?: () => void }) => void; // gem: achou TODAS as gemas do capítulo que fechou (cap)
  // o cartão de capítulo da passagem (DESIGN.md §122), por cima da imagem desde §191; `stay`: fica (a tela de fim vem por cima dele); `out`: o
  // motor mandou sumir (devagar)
  onChapterCard?: (c: { n: number; kind: 'close' | 'open'; stay?: boolean; out?: boolean } | null) => void;
  onDie?: (state: 'hand' | 'flying' | 'rest') => void;
  onTool?: (tool: Tool) => void;
  onLook?: (s: 'locked' | 'free' | 'denied') => void; // mouse capturado, solto ou negado (PC)
  onPrompt?: (label: string | null, separado?: boolean) => void; // algo ao alcance para interagir ("Tentar abrir")
  onFireAim?: (on: boolean) => void; // a mira (face de Fogo) está sobre algo que o Fogo acende: a mira vira o ícone de acender
  onInventory?: (inv: { die: boolean; chalk: boolean }) => void; // o que o jogador já tem nas mãos
  title?: boolean; // começa na TELA INICIAL (a câmera olha o poço de baixo; o jogo só começa com begin())
  load?: boolean; // começa na TELA DE CARREGAMENTO (veio da tela inicial: jogo novo ou outro espaço); o jogo só começa com loadGo()
  onReady?: () => void; // a cena já desenhou e os modelos chegaram: a tela inicial pode aparecer (DESIGN.md §80)
  boot?: boolean; // (com `title`) a TELA DE CARREGAMENTO DA ABERTURA (DESIGN.md §105): a mesma do Novo jogo, por cima de tudo, até o jogo inteiro chegar
  onBooted?: () => void; // a tela de carregamento da abertura terminou (o dado saiu pulando): vêm o idioma, a editora e a tela inicial
  onPause?: () => void;
  onCine?: (on: boolean) => void; // momento de roteiro (o HUD quieto, `hudQuiet`, DESIGN.md §152): a interface esconde a mira // o mouse foi solto no meio do jogo (Esc no PC): abrir a pausa
  onPainel?: (on: boolean, dica?: PainelDica) => void; // (DESIGN.md §184, ?painel=1) a lousa-painel abriu (a câmera de frente para ela) ou fechou; `dica` = a dica própria do painel (§203)
  onIntroSkip?: (on: boolean, kind?: 'intro' | 'passage') => void; // a abertura (ou a passagem entre capítulos) está em curso e pode ser pulada (DESIGN.md §92, §122)
}

export interface SceneApi {
  playUi(name: 'uiblip' | 'uiopen' | 'uiclose' | 'uinew' | 'write' | 'uiflip' | 'voz', v?: number, key?: string): void; // sons da interface (conversa e diário; 'voz' = a fala de longe num poço, §214)
  action(tiro?: boolean): void; // arremessa ou recolhe
  place(): void; // posiciona o dado com cuidado onde a mira aponta
  rotate(): void; // próxima face
  swapTool(): void; // troca entre dado e giz na mão principal
  setAudio(m: AudioMode): void; // 0 tudo · 1 só efeitos · 2 mudo
  setChalkMode(m: ChalkMode): void; // (celular) desenhar ou apagar com o dedo
  clearChalk(): void; // apaga tudo (pede confirmação: aperte de novo)
  reset(): void; // reinicia a sala atual
  skipIntro(): void; // pula a abertura inteira: de pé no Poço, com o dado de Fogo na mão (DESIGN.md §92)
  restart(): void; // volta pra primeira sala
  titleLook(x: number, y: number): void;
  titleMood(m: 'new' | 'quit' | null): void;
  titleCredits(on: boolean): void;
  titleNew(done: () => void, aqui?: boolean): void; // (`aqui`: o jogo novo começa sem recarregar a página, §317)
  titleGo(done?: () => void, reload?: boolean): void;
  fadeInFromBlack(): void;
  emRitmo(r: 'para' | 'devagar' | 'livre'): void; // (§317) quanto o mundo pode se montar por trás: a editora em cena, a tela inicial, a escolha do idioma
  titleReveal(): void; // a tela inicial aparece: o preto se abre sobre o cenário (depois da tela da editora)
  loadGo(): void; // fim da tela de carregamento: o jogo começa (ou a cena de acordar, num jogo novo)
  bootGo(): void; // fim da tela de carregamento da abertura: o dado sai pulando, a parede escurece e o resto da abertura segue (onBooted)
  begin(): void; // sai da tela inicial: continua do último ponto salvo do espaço ativo (ou acorda, num jogo novo)
  toTitle(): void; // salva e volta à tela inicial
  saveNow(): void; // salva agora (pausa, sair)
  lock(): void;
  painelGrava(): void; // (cap. 7, s3) o botão «Gravar» da lousa de escrever
  painelSair(): void; // (§184, ?painel=1) sai da lousa-painel (o botão de voltar no celular) // (PC) captura o mouse de novo (precisa de um clique ou tecla)
  // (teste de desempenho, ?bench=1) os nomes das salas; pôr a câmera na entrada da sala i, girada `yaw` (radianos, a partir do olhar de
  // entrada) e inclinada `pitch`; null solta a câmera. E a resolução interna (linhas desenhadas)
  benchRooms(): string[];
  benchView(v: { room: number; yaw: number; pitch: number } | null): void;
  benchRes(): { w: number; h: number };
  benchReady(): boolean; // a placa de vídeo já preparou os materiais de todas as salas (o teste espera, para não medir a preparação)
  dispose(): void;
}
