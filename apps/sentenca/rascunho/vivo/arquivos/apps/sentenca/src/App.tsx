import { ConquistaAviso } from './ui/Conquistas';
import { Quebrou } from './ui/Quebrou';
import { vigiaOutraJanela } from './story/duasabas';
import { bootGuard } from './story/bootguard';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createScene, type ChalkMode, type SceneApi, type StickState, type Tool } from './scene/scene';
import type { PainelDica } from './scene/types';
import { startMapDemo } from './book/mapdemo';
import { LAB_WORDS } from './scene/rooms/lab';
import { diary, diaryStore } from './story/diary';
import { progressStore } from './story/progress';
import { dieFaceStore } from './story/dieface';
import { FACES } from './faces';
import { dialogue, dialogueStore } from './story/dialogue';
import { chatterStore } from './story/chatter';
import { useStore } from './story/store';
import { Fps } from './ui/Fps';
import { prologo, prologoStore } from './story/prologo';
import { conto, contoStore } from './story/conto';
import { finalStore } from './story/final';
import { ui, uiStore } from './story/ui';
import { PixelIcon } from './ui/PixelIcon';
import { BoatoBubble } from './ui/BoatoBubble';
import { DialogueBox } from './ui/DialogueBox';
import { QuizPanel } from './ui/QuizPanel';
import { EscolhaPanel } from './ui/EscolhaPanel';
import { escolha, escolhaStore } from './story/escolha';
import { quiz, quizStore } from './story/quiz';
import { WordGlyph } from './ui/Glyph';
import { useUiScale } from './ui/scale';
import { Credits, DemoEnd, LanguagePick, PauseMenu, SaveIndicator, TitleScreen, useHudKey, type TitleApi } from './ui/Menus';
import { Splash } from './ui/Splash';
import { AutosaveNotice } from './ui/AutosaveNotice';
import { LoadingScreen } from './ui/LoadingScreen';
import { SKIP_PASSAGE, SkipIntro } from './ui/SkipIntro';
import { FaceChip } from './ui/FaceChip';
import { ChapterCard } from './ui/ChapterCard';
import { AimNote, ReadingStrip } from './ui/NoteTags';
import { Plate } from './ui/Plate';
import { KeyHint, PadGlyph, usePad } from './ui/PadGlyph';
import { MouseGlyph } from './ui/MouseGlyph';
import { poeCursor } from './ui/cursor';
import { mao, maoStore } from './story/mao';
import { preparoStore } from './story/preparo';
import { PadKeyboard } from './ui/PadKeyboard';
import type { PadIcon } from './ui/padicons';
import { Bench } from './ui/Bench';
import { saves } from './story/save';
import { config, configStore, keyName } from './story/config';
import type { IconName } from './ui/PixelIcon';
import { T, tx, useLang, type Tx } from './i18n';
import { DEMO } from './demo';
import { PLAYTEST } from './instalado';
import { R as RELATO } from './ui/Relato';
// (DESIGN.md §221) o sistema da interface: os tokens e as duas superfícies (pedra e papel); vem DEPOIS do CSS dos componentes, para valer sobre eles
import './ui/hud.css';

// (?vitrine=conto&h=1|2|3|4: as histórias do Contador direto na tela, sem jogar até a praça; mudo, fora da demo)
const CONTO = import.meta.env.MODE !== 'demo' && new URLSearchParams(location.search).get('vitrine') === 'conto';
if (CONTO) {
  const h = Number(new URLSearchParams(location.search).get('h'));
  contoStore.set({ prova: true, n: h === 2 || h === 3 || h === 4 ? h : 1, done: () => {} });
}
declare const __ATE__: number; // (o playtest vai só até este capítulo, sem os filmes e os finais de depois: demo.ts)
const NADA = async () => ({ default: () => null }) as never;
const pegaFilme: () => Promise<typeof import('./ui/conto/FilmeScreen')> = __ATE__ >= 4 ? () => import('./ui/conto/FilmeScreen') : NADA;
const pegaFinal: () => Promise<typeof import('./ui/final/FinalScreen')> = __ATE__ >= 7 ? () => import('./ui/final/FinalScreen') : NADA;
const FilmeScreen = lazy(pegaFilme); // (as histórias do Contador, cap. 4)
const FinalScreen = lazy(pegaFinal); // (depois do último plano de um final: o cartão, os créditos, o último glifo; docs/cap7/textos.md §5.6)
const PrologoScreen = lazy(() => import('./ui/conto/PrologoScreen')); // (o prólogo em mural, antes da abertura: DESIGN.md §233)

// o ícone de cada aviso de ação (pelo verbo do texto)
// (o aviso já chega no idioma escolhido: os verbos dos três idiomas)
const actionIcon = (label: string | null): IconName =>
  !label ? 'agir' : /^(Pegar|Take|Tomar)/i.test(label) ? 'pegar' : /(abrir|open)/i.test(label) ? 'abrir' : /^(Ler|Olhar|Read|Look|Leer|Mirar)/i.test(label) ? 'ler' : 'agir';

// os textos da interface do jogo, nos três idiomas (src/i18n.ts)
const A = {
  notebook: T('Caderno', 'Notebook', 'Cuaderno'),
  // (DESIGN.md §183) o aviso do atalho quando o caderno é achado, no PC: «Aperte [J] para abrir o seu caderno» (a tecla de verdade, de pedra, no meio)
  bookKeyA: T('Aperte', 'Press', 'Pulsa'),
  bookKeyB: T('para abrir o seu caderno', 'to open your notebook', 'para abrir tu cuaderno'),
  pause: T('Pausa', 'Pause', 'Pausa'),
  // (DESIGN.md §184, ?painel=1) a lousa-painel
  painelSair: T('E · sair', 'E · leave', 'E · salir'), // (13/12, Pedro: o Esc tirava o jogo da tela cheia; a dica ensina o E)
  painelClique: T('Clique numa casa', 'Click a cell', 'Haz clic en una casilla'),
  painelToque: T('Toque numa casa', 'Tap a cell', 'Toca una casilla'),
  painelVoltar: T('Voltar', 'Back', 'Volver'),
  noted: T('Anotado no caderno.', 'Noted in the notebook.', 'Anotado en el cuaderno.'),
  // (as teclas são as que o jogador escolheu: {W} as de andar, {R} correr, {G} posicionar, {E} agir, {J} o caderno)
  hintPc1: T('{W} anda · {R} corre · mouse olha', '{W} moves · {R} runs · mouse looks', '{W} mueve · {R} corre · ratón mira'),
  maoArremessa: T('Arremesse o dado', 'Throw the die', 'Arroja el dado'),
  maoRecolhe: T('Outra vez, e ele volta', 'Again, and it comes back', 'Otra vez, y vuelve'),
  maoPosiciona: T('Ponha o dado onde a mira aponta', 'Set the die down where you aim', 'Deja el dado donde apunta la mira'),
  preparo: T('Preparando os gráficos...', 'Preparing the graphics...', 'Preparando los gráficos...'),
  hintPc2: T('1-6 trocam a face · {E} interage · {J} caderno', '1-6 change the face · {E} interacts · {J} notebook', '1-6 cambian la cara · {E} interactúa · {J} cuaderno'),
  hintT1: T('esquerda: andar · direita: olhar', 'left: walk · right: look', 'izquierda: andar · derecha: mirar'),
  hintT2: T('botões: arremessar, posicionar, girar', 'buttons: throw, place, turn', 'botones: arrojar, colocar, girar'),
  hintPc2One: T('{E} interage · {J} caderno', '{E} interacts · {J} notebook', '{E} interactúa · {J} cuaderno'),
  hintT2One: T('botões: arremessar, posicionar', 'buttons: throw, place', 'botones: arrojar, colocar'),
  act: T('INTERAGIR', 'INTERACT', 'INTERACTUAR'),
  turnDie: T('Girar o dado', 'Turn the die', 'Girar el dado'),
  turn: T('GIRAR', 'TURN', 'GIRAR'),
  placeDie: T('Posicionar o dado onde a mira aponta', 'Place the die where the crosshair points', 'Colocar el dado donde apunta la mira'),
  place: T('POSICIONAR', 'PLACE', 'COLOCAR'),
  recallDie: T('Recolher o dado', 'Recall the die', 'Recoger el dado'),
  throwDie: T('Arremessar o dado', 'Throw the die', 'Arrojar el dado'),
  recall: T('RECOLHER', 'RECALL', 'RECOGER'),
  throw: T('ARREMESSAR', 'THROW', 'ARROJAR'),
  takeChalk: T('Pegar o giz', 'Take the chalk', 'Tomar la tiza'),
  takeDie: T('Pegar o dado', 'Take the die', 'Tomar el dado'),
  chalk: T('GIZ', 'CHALK', 'TIZA'),
  die: T('DADO', 'DIE', 'DADO'),
  draw: T('Desenhar', 'Draw', 'Dibujar'),
  erase: T('Apagar', 'Erase', 'Borrar'),
  eraseAll: T('Apagar tudo', 'Erase everything', 'Borrar todo'),
  clear: T('LIMPAR', 'CLEAR', 'LIMPIAR'),
  look: T('OLHAR', 'LOOK', 'MIRAR'),
  clickPlay: T('Clique para jogar', 'Click to play', 'Haz clic para jugar'),
  clickHelp: T('{W} anda · {R} corre · mouse olha · Esc solta o mouse', '{W} moves · {R} runs · mouse looks · Esc frees the mouse', '{W} mueve · {R} corre · ratón mira · Esc suelta el ratón'),
  demoEnd: T('Fim da demo', 'End of the demo', 'Fin de la demo'),
  demoThanks: T('Obrigado por jogar a demo de SENTENÇA', 'Thank you for playing the SENTENÇA demo', 'Gracias por jugar la demo de SENTENÇA'), // (a VERSÃO DEMO, DESIGN.md §224; o nome do jogo não se traduz)
  contTitle: T('Continua no capítulo cinco', 'To be continued in chapter five', 'Continúa en el capítulo cinco'), // (o último capítulo que existe; DESIGN.md §280)
  contTitle6: T('Continua no capítulo seis', 'To be continued in chapter six', 'Continúa en el capítulo seis'), // (o mesmo, no alto do elevador de pedra: docs/cap5/puzzles.md §16)
  contTitle7: T('Continua no capítulo sete', 'To be continued in chapter seven', 'Continúa en el capítulo siete'), // (o mesmo, atrás da porta da luz: docs/cap6/textos.md §17.9)
  contKeep: T('Continuar explorando', 'Keep exploring', 'Seguir explorando'),
  gemFound: T('Você achou todas as gemas escondidas.', 'You found every hidden gem.', 'Encontraste todas las gemas escondidas.'), // (só quando achou todas as do capítulo; narrador, DESIGN.md §161)
  gemsLeft: T('Ainda havia gemas escondidas pelo caminho.', 'There were still gems hidden along the way.', 'Aún quedaban gemas escondidas por el camino.'),
  credits: T('Créditos', 'Credits', 'Créditos'),
  toTitle: T('Voltar ao menu principal', 'Main menu', 'Volver al menú principal'),
  // (DESIGN.md §219) o TUTORIAL GUIADO do Eco, na Vertigem, até o 1º eco (um passo de cada vez; o motor escolhe o passo pelo estado do dado)
  tutA: T('Ponha o dado de Peso numa placa', 'Place the Weight die on a plate', 'Pon el dado de Peso en una placa'),
  tutB: T('Gire o dado até o Eco', 'Turn the die to Echo', 'Gira el dado hasta el Eco'),
  tutC: T('Recolha o dado', 'Recall the die', 'Recoge el dado'),
  tutBWheel: T('ou a roda do mouse', 'or the mouse wheel', 'o la rueda del ratón'),
  tutATouch: T('botão POSICIONAR', 'PLACE button', 'botón COLOCAR'),
  tutBTouch: T('botão GIRAR', 'TURN button', 'botón GIRAR'),
  tutCTouch: T('botão RECOLHER', 'RECALL button', 'botón RECOGER'),
  // (§219) o recolher com o DE NOVO na mão e o dado parado numa sala que ecoa: ele deixa o eco (em qualquer sala, sempre)
  recallEco: T('Recolher (deixa o eco)', 'Recall (leaves the echo)', 'Recoger (deja el eco)'),
  recallEcoDie: T('Recolher o dado (deixa o eco)', 'Recall the die (leaves the echo)', 'Recoger el dado (deja el eco)'),
  recallEcoLine: T('DEIXA O ECO', 'LEAVES AN ECHO', 'DEJA EL ECO'),
  rotate: T('Gire o celular para o modo horizontal', 'Turn your phone to landscape', 'Gira el móvil a horizontal'),
  // (DESIGN.md §222) com o CONTROLE: as dicas com os botões no lugar das teclas
  padWalk: T('andar', 'walk', 'andar'),
  padThrow: T('arremessar', 'throw', 'arrojar'),
  padPlace: T('posicionar', 'place', 'colocar'),
  padFace: T('girar a face', 'turn the face', 'girar la cara'),
  padAct: T('interagir', 'interact', 'interactuar'),
  padBook: T('caderno', 'notebook', 'cuaderno'),
  painelPadPick: T('escolher', 'choose', 'elegir'),
  painelPadTap: T('tocar', 'touch', 'tocar'),
  painelPadOut: T('sair', 'leave', 'salir'),
};

// uma dica com as teclas do jogador no lugar (as de andar juntas, «WASD», quando são letras)
const teclas = (t: Tx) => {
  const k = configStore.get().keys;
  const andar = [k.frente, k.esquerda, k.tras, k.direita].map(keyName);
  const V: Record<string, string> = { W: andar.join(andar.every((x) => x.length === 1) ? '' : ' '), R: keyName(k.correr), G: keyName(k.posicionar), E: keyName(k.agir), J: keyName(k.diario) };
  return tx(t).replace(/\{(\w)\}/g, (_, x: string) => V[x] ?? x);
};

// (§222) uma linha de dica com os botões do controle: [botão] palavra · [botão] palavra
function PadLine({ items }: { items: [PadIcon[], string][] }) {
  return (
    <span className="padline">
      {items.map(([bs, w], i) => (
        <span key={i} className="padline-i">
          {i > 0 && <span className="padline-sep">·</span>}
          {bs.map((b) => (
            <PadGlyph key={b} b={b} />
          ))}
          <span>{w}</span>
        </span>
      ))}
    </span>
  );
}

// TELA INICIAL ao abrir a página (INTERFACE.md §3.1); não aparece logo depois de escolher um espaço (a página recarrega já no jogo)
// nem nas pré-visualizações e testes (?demo, ?lab, ?intro=0, ?titulo=0)
const Q = new URLSearchParams(location.search);
// (Pedro, 16/12, um jogador da demo: «na hora de entrar ele volta para o menu inicial») o modo seguro NÃO segura mais a entrada direta no
// jogo: recarregar para entrar (Novo jogo, outro espaço, a volta depois de a placa de vídeo cair) em menos de 20 s contava como abertura que
// falhou e mandava para a tela inicial, de novo e de novo. O modo seguro agora só baixa a qualidade nesta vez (story/bootguard.ts)
const PLAY_NOW = saves.consumePlay();
// as transições que atravessam o recarregar: jogo novo (o branco do feixe vira o preto) e outro espaço (aparece em pontilhado do preto)
const take = (k: string) => {
  try {
    const v = sessionStorage.getItem(k);
    sessionStorage.removeItem(k);
    return v === '1';
  } catch {
    return false;
  }
};
const FROM_WHITE = take('mdd-white');
const mark = (k: string) => {
  try {
    sessionStorage.setItem(k, '1');
  } catch {
    /* ok */
  }
};
// O TESTE DE DESEMPENHO (?bench=1, ui/Bench.tsx, DESIGN.md §102): sem tela inicial, sem interface do jogo, nada gravado
poeCursor();
const BENCH = !DEMO && Q.has('bench');
// (?cap3=1&ir=...: o link de teste do capítulo 3 entra direto no lugar, sem a tela inicial; DESIGN.md §191, engine/ir.ts)
// (?ir=juizprova: a sala de prova do Juiz, DESIGN.md §210, também entra direto)
// (a VERSÃO DEMO, DESIGN.md §224: nenhuma dessas chaves de teste vale)
const SHOW_TITLE = !PLAY_NOW && !BENCH && (DEMO || (!Q.has('demo') && !Q.has('lab'))) && Q.get('intro') !== '0' && Q.get('titulo') !== '0' && (DEMO || (!(Q.get('cap3') !== '0' && Q.has('ir')) && Q.get('ir') !== 'juiz'));
// O IDIOMA (src/i18n.ts): ?lang=pt|en|es escolhe direto (testes, links); senão, na 1ª vez que o jogo abre, uma tela pergunta (antes da abertura)
{
  const l = Q.get('lang');
  if (l === 'pt' || l === 'en' || l === 'es') {
    config.set('lang', l);
    config.set('langChosen', true);
  }
}
const ASK_LANG = SHOW_TITLE && !configStore.get().langChosen;
// A TELA DE CARREGAMENTO DA ABERTURA (pedido do Pedro, DESIGN.md §105): a mesma do Novo jogo, logo que o jogo abre, até tudo chegar; depois
// vêm o idioma (na 1ª vez), a editora e a tela inicial. ?boot=0 pula (testes)
const BOOT = SHOW_TITLE && Q.get('boot') !== '0';
// A ABERTURA DA EDITORA (Pedra-Sabão): ao abrir o jogo, uma vez por sessão do navegador (voltar à tela inicial no meio do jogo não repete).
// ?splash=0 pula, ?splash=1 força (testes)
const SPLASH = (() => {
  if (!SHOW_TITLE || Q.get('splash') === '0') return false;
  if (Q.get('splash') === '1') return true;
  try {
    if (sessionStorage.getItem('mdd-splash') === '1') return false;
    sessionStorage.setItem('mdd-splash', '1');
  } catch {
    /* ok */
  }
  return true;
})();

const STICK_R = 46;

interface Caption {
  id: number;
  title: string;
  sub: string;
  color: string;
  kind?: 'room' | 'recusa'; // 'room': o nome da sala, na letra DELA (HISTORIA.md, parte D); 'recusa': a mensagem do reset (L3, DESIGN.md §159), que nenhum aviso esconde
}

export default function App() {
  useLang(); // (o idioma mudou: a interface se redesenha)
  const uiK = useUiScale();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SceneApi | null>(null);
  const [stickOn, setStickOn] = useState(false);
  const stickRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const [caption, setCaption] = useState<Caption | null>(null);
  const [complete, setComplete] = useState<{ gem: boolean; cap?: number; segue?: () => void } | null>(null);
  const [hint, setHint] = useState(true);
  const [dieOut, setDieOut] = useState(false);
  // o que o jogador já tem nas mãos (começa sem nada) e o que está ao alcance pra interagir
  const [inv, setInv] = useState({ die: false, chalk: false });
  const [prompt, setPrompt] = useState<string | null>(null);
  const [separado, setSeparado] = useState(false); // («Gravar»: no toque não fica no botão de agir nem no de arremessar, que se apertam sem olhar)
  const [painel, setPainel] = useState(false); // (§184, ?painel=1) a lousa-painel aberta
  const [painelDica, setPainelDica] = useState<PainelDica | null>(null); // (§203) a dica própria do painel aberto (a porta de «Ninguém em Casa»)
  const [fireAim, setFireAim] = useState(false); // a mira está sobre uma frase que o Fogo acende
  const [tool, setTool] = useState<Tool>('die');
  const [chalkMode, setChalkMode] = useState<ChalkMode>('draw');
  const [credits, setCredits] = useState(false); // créditos no fim da demonstração
  // PC: o mouse precisa ser capturado (clique) pra olhar livremente
  const [look, setLook] = useState<'locked' | 'free' | 'denied'>('free');
  const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;
  const captionTimer = useRef(0);
  const completeRef = useRef(false);
  // o HUD QUIETO (DESIGN.md §152): momento de roteiro (cena, conversa que segura, pergunta do dado, caderno na mão, a fala do Peso...). A mira, a
  // anotação, a tira de leitura e os botões do dado somem; o motor some com o fantasma e o aviso de ação (`hudQuiet` em scene.ts, a condição
  // única). Começa escondida: a cena avisa no 1º quadro se o jogo já começou
  const [cine, setCine] = useState(true);
  const [introSkip, setIntroSkip] = useState(false); // a abertura está em curso e dá para pular (DESIGN.md §92)
  const [skipKind, setSkipKind] = useState<'intro' | 'passage'>('intro');
  const [chCard, setChCard] = useState<{ n: number; kind: 'close' | 'open'; stay?: boolean; out?: boolean } | null>(null); // o cartão de capítulo (DESIGN.md §122)
  const [sceneReady, setSceneReady] = useState(false); // a cena já desenhou e os modelos chegaram (a tela inicial pode aparecer)
  const [splashOn, setSplashOn] = useState(SPLASH);
  // o aviso de salvamento automático: junto com a abertura da editora (uma vez por sessão), logo depois dela; ?aviso=0 pula, ?aviso=1 força
  const [noticeOn, setNoticeOn] = useState(Q.get('aviso') === '1' || (SPLASH && Q.get('aviso') !== '0'));
  const [langAsk, setLangAsk] = useState(ASK_LANG);
  const [booting, setBooting] = useState(BOOT);
  const [titleShown, setTitleShown] = useState(false);
  const openPauseRef = useRef<() => void>(() => {});
  const dry = useStore(diaryStore);
  const talking = useStore(dialogueStore) !== null;
  const filme = useStore(contoStore); // (uma história do Contador está tocando: story/conto.ts)
  const prologoOn = useStore(prologoStore) !== null || filme !== null; // (o prólogo em mural está tocando: §233)
  const final = useStore(finalStore);
  const dieTalking = useStore(chatterStore) !== null; // o balão do dado
  const uis = useStore(uiStore);
  const prog = useStore(progressStore);
  const dface = useStore(dieFaceStore); // (§219) o recolher que deixa o eco e o passo do tutorial guiado do Eco
  const passoMao = useStore(maoStore);
  const preparando = useStore(preparoStore); // (§339)
  const quizOn = useStore(quizStore) !== null;
  const escolhaOn = useStore(escolhaStore) !== null;
  const onPad = usePad(); // (§222) o controle é o último aparelho usado: as dicas mostram os botões dele
  // o diário só existe depois que o jogador acha o caderno (no Poço, desde §183; antes, na sala 2); a demonstração e a sala de teste já começam com ele
  // (pedido do Pedro) com uma face só (o capítulo 1 é só o Fogo) não há para onde girar: o botão GIRAR e a dica de trocar a face só aparecem
  // quando outra face chega (o Peso, no altar do Tribunal). `prog` refaz a tela quando um marco muda as faces (story/progress.ts)
  const oneFace = FACES.filter((f) => f.unlocked).length < 2;
  const hasBook = !!prog.flags.caderno || (!DEMO && /[?&](demo|lab)=/.test(location.search));
  // REGRA: nada se sobrepõe na tela. Enquanto alguém fala (caixa de conversa, balão do dado) ou há cena (faixas), avisos, legendas, dicas e botões esperam ou somem.
  const speaking = talking || dieTalking || uis.bars;
  const diaryOpen = uis.diaryOpen;
  const [toast, setToast] = useState<{ id: string; n: number } | null>(null);
  const [toastQ, setToastQ] = useState<{ id: string; n: number }[]>([]); // avisos de "avistado" esperando o fim da conversa
  const toastTimer = useRef(0);

  // as teclas de pedra do HUD (o kit da interface, DESIGN.md §155): pintadas uma vez, no tamanho delas
  const pauseKey = useHudKey('pausa');
  const diaryKey = useHudKey('diario');
  const sound = useCallback((name: 'uiblip' | 'uiopen' | 'uiclose' | 'uinew' | 'write' | 'uiflip' | 'voz', v?: number, key?: string) => sceneRef.current?.playUi(name, v, key), []);
  const hasBookRef = useRef(hasBook);
  hasBookRef.current = hasBook;
  const toggleDiary = useCallback(() => {
    if (dialogue.blocking || quiz.active() || escolha.active() || !hasBookRef.current) return;
    if (!ui.diaryOpen() && ui.bookCall()) {
      // 1ª abertura do caderno: modo guiado (vira até BRASEIRO e pede uma anotação)
      ui.setBookCall(false);
      ui.setGuided(true);
    }
    if (ui.diaryOpen() && ui.guided() && !ui.uiGuidedOk()) return; // no modo guiado, só fecha depois de escrever alguma coisa
    ui.setDiary(!ui.diaryOpen()); // o livro (src/book) cuida da animação e dos sons
  }, []);

  // PAUSA (INTERFACE.md §3.2): Esc, o mouse solto no meio do jogo ou o botão do celular. O jogo salva ao pausar.
  const pausable = () => ui.menu() === null && !ui.diaryOpen() && !uiStore.get().bookOut && !dialogue.blocking && !quiz.active() && !escolha.active() && !completeRef.current;
  const openPause = useCallback(() => {
    if (!pausable()) return;
    ui.setMenu('pause');
    sceneRef.current?.saveNow();
    sound('uiopen', 0.7);
    if (document.pointerLockElement) document.exitPointerLock();
  }, [sound]);
  // (§340) o caderno e a lousa-painel soltam o mouse; ao fecharem (com o Esc também), ele volta para o jogo sozinho
  const prendeMouse = () => window.setTimeout(() => ui.menu() === null && !ui.diaryOpen() && !quiz.active() && !escolha.active() && !completeRef.current && sceneRef.current?.lock(), 0);
  useEffect(() => {
    if (uis.bookOut) return () => void prendeMouse();
  }, [uis.bookOut]);
  const resume = () => {
    ui.setMenu(null);
    sceneRef.current?.lock(); // (no PC, captura o mouse de novo: estamos dentro do clique)
  };
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.repeat) return;
      if (ui.menu() === null) openPause(); // (com o menu aberto, o próprio menu cuida do Esc)
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [openPause]);

  // J (ou a tecla escolhida) abre o diário (Esc e J fecham, dentro do próprio diário)
  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k !== configStore.get().keys.diario || e.repeat || ui.diaryOpen() || ui.menu() !== null) return;
      if ((e.target as HTMLElement | null)?.tagName === 'TEXTAREA') return;
      toggleDiary();
    };
    window.addEventListener('keydown', kd);
    return () => window.removeEventListener('keydown', kd);
  }, [toggleDiary]);

  // a dica de controles some 9 s depois de aparecer (só conta o tempo em que ela está visível)
  const hintShown = inv.die && hint && (!passoMao || (coarse && !onPad)) && !speaking && !toast && !caption && !uis.bookOut && uis.menu === null;
  useEffect(() => {
    if (!hintShown) return;
    const t = window.setTimeout(() => setHint(false), 9000);
    return () => window.clearTimeout(t);
  }, [hintShown]);

  // FOLHA DELA ACHADA (DESIGN.md §78): o personagem pensa uma frase curta, e o botão do caderno pulsa até ele ler (o caderno abre nela)
  const lastPage = useRef<string | null | undefined>(dry.newPage);
  useEffect(() => {
    const np = dry.newPage ?? null;
    if (np === lastPage.current) return;
    lastPage.current = np;
    if (!np || np === 'nota' || np === 'p46') return; // (a NOTA, cap. 5: quem pensa é a cena da s6, depois que ele vai embora. A p46, cap. 6: a sala é muda, e ele também)
    const n = (dry.pages ?? []).length;
    const known = dry.herKnown ?? !!(dry.notes?.brasa ?? '').trim();
    const lines = !known ? [T('Uma folha arrancada. A mesma letra do caderno.', 'A torn-out page. The same handwriting as the notebook.', 'Una hoja arrancada. La misma letra del cuaderno.')] : n <= 1 ? [T('Uma folha arrancada. A letra dela.', 'A torn-out page. Her handwriting.', 'Una hoja arrancada. La letra de ella.')] : [[T('Outra folha dela.', 'Another page of hers.', 'Otra hoja de ella.'), T('Mais uma folha dela.', 'One more page of hers.', 'Una hoja más de ella.'), T('A letra dela de novo.', 'Her handwriting again.', 'La letra de ella otra vez.')][n % 3]];
    window.setTimeout(() => dialogue.say(lines.map((text) => ({ who: 'thought' as const, text })), { block: false }), 450);
  }, [dry.newPage, dry.pages, dry.herKnown, dry.notes]);

  // símbolo novo: aviso rápido no topo
  // (os avisos entram numa fila e só aparecem DEPOIS da conversa; no máximo os 3 mais recentes)
  useEffect(() => {
    if (!dry.last || !hasBookRef.current) return; // sem o caderno, o jogo guarda os símbolos em silêncio
    const l = dry.last;
    setToastQ((q) => (q.some((x) => x.n === l.n) ? q : [...q, l].slice(-3)));
  }, [dry.last]);
  useEffect(() => {
    if (speaking || uis.bookOut || uis.bookCall || toast || !toastQ.length) return;
    const [next, ...rest] = toastQ;
    setToastQ(rest);
    setToast(next);
    sound('uinew');
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, [speaking, uis.bookOut, uis.bookCall, toast, toastQ, sound]);

  // ?demo=1: pré-visualização do diário e da conversa (não grava nada no aparelho)
  useEffect(() => {
    if (import.meta.env.MODE === 'demo') return; // (não na demo, §224; por extenso, para o Vite cortar a sala de teste do pacote)
    const q = new URLSearchParams(location.search);
    if (q.has('lab')) diary.lab(LAB_WORDS); // sala de teste: as palavras da sala já estão no diário
    if (!q.has('demo')) return;
    diary.demo();
    if (q.get('demo') === 'mapa') {
      const m = startMapDemo();
      diary.demoMap(m.rooms, m.here, m.strokes, m.stamps);
    }
    // Falas de EXEMPLO: a história de verdade será escrita depois.
    const t = window.setTimeout(
      () =>
        dialogue.say([
          { who: 'thought', text: T('Fala sem voz.', 'Speech without a voice.', 'Habla sin voz.') },
          { who: 'escrivao', glyphs: ['voce', 'poder', 'ajudar', 'eu', 'perg'] },
          { who: 'thought', text: T('Uma pergunta, acho.', 'A question, I think.', 'Una pregunta, creo.') },
        ]),
      1400,
    );
    return () => window.clearTimeout(t);
  }, []);

  // (DESIGN.md §144) a placa de vídeo do aparelho não deixou criar o desenho (no celular, depois de ela cair, o navegador às vezes bloqueia o
  // 3D da página até ser fechado): antes, a tela ficava parada sem explicação; agora diz o que fazer
  const [gfxFail, setGfxFail] = useState(false);
  useEffect(() => {
    let made: ReturnType<typeof createScene>;
    try {
    made = createScene(canvasRef.current!, {
      // o analógico mexe direto no DOM (sem re-renderizar o React a cada toque)
      onStick: (st: StickState) => {
        setStickOn((on) => (on === st.active ? on : st.active));
        if (stickRef.current) {
          stickRef.current.style.left = `${st.ox - STICK_R}px`;
          stickRef.current.style.top = `${st.oy - STICK_R}px`;
        }
        if (thumbRef.current) thumbRef.current.style.transform = `translate(${st.x * STICK_R}px, ${st.y * STICK_R}px)`;
      },
      onCaption: (title, sub, color, kind) => {
        setCaption({ id: performance.now(), title, sub, color, kind });
        window.clearTimeout(captionTimer.current);
        captionTimer.current = window.setTimeout(() => setCaption(null), kind === 'recusa' ? 4600 : 3800); // (a recusa: o escuro inteiro e um instante de luz)
      },
      onComplete: (c) => {
        completeRef.current = true;
        setComplete(c);
      },
      title: SHOW_TITLE,
      load: PLAY_NOW,
      onReady: () => setSceneReady(true),
      boot: BOOT,
      onBooted: () => setBooting(false),
      onCine: setCine,
      onIntroSkip: (on, kind) => {
        setIntroSkip(on);
        if (kind) setSkipKind(kind);
      },
      onChapterCard: setChCard,
      onPause: () => openPauseRef.current(),
      onDie: (st) => setDieOut(st !== 'hand'),
      onTool: setTool,
      onLook: setLook,
      onPrompt: (l, s) => (setPrompt(l), setSeparado(!!s)),
      onPainel: (on, dica) => {
        setPainel(on);
        setPainelDica(on ? (dica ?? null) : null);
        if (!on) prendeMouse();
      },
      onFireAim: setFireAim,
      onInventory: (i) => {
        setInv(i);
        // ganhou o dado: mostra de novo as dicas de controle
        if (i.die) {
          mao.comeca();
          setHint(true);
        }
      },
    });
    } catch (e) {
      console.error('[sentença] sem desenho 3D:', e);
      setGfxFail(true);
      return;
    }
    const scene = made;
    sceneRef.current = scene;
    return () => {
      scene.dispose();
    };
  }, []);

  openPauseRef.current = openPause;

  const resetRoom = () => {
    setCaption(null);
    ui.setMenu(null);
    sceneRef.current?.reset();
    sceneRef.current?.lock();
  };
  const pickMode = (m: ChalkMode) => {
    setChalkMode(m);
    sceneRef.current?.setChalkMode(m);
  };

  const inMenu = uis.menu !== null;
  // (28/12) duas janelas no mesmo espaço (story/duasabas.ts), e as telas que chegam à parte (os filmes, os créditos) buscadas com calma, já no jogo: na hora
  // delas a rede pode ter caído, ou o jogo publicado pode já ser outro
  useEffect(vigiaOutraJanela, []);
  useEffect(() => {
    if (inMenu || DEMO) return;
    const t = window.setTimeout(() => void Promise.allSettled([pegaFilme(), pegaFinal()]), 20000);
    return () => window.clearTimeout(t);
  }, [inMenu]);
  // (pedido do Pedro, 20/12) o «Clique para jogar» só quando o jogador está mesmo jogando com o mouse solto: nunca em carregamento, abertura,
  // prólogo, cena, cartão de capítulo ou transição; e só depois de o mouse ficar solto por um instante (as trocas de tela soltam e prendem o
  // mouse sozinhas, e o aviso piscava antes e depois de cada carregamento)
  const clickWant =
    !coarse && !onPad && look === 'free' && !painel && !complete && !inMenu && !diaryOpen && !uis.bookOut && !uis.bookCall && !speaking &&
    !cine && !prologoOn && !booting && !splashOn && !langAsk && !chCard && !introSkip;
  const [clickAsk, setClickAsk] = useState(false);
  useEffect(() => {
    if (!clickWant) {
      setClickAsk(false);
      return;
    }
    const t = window.setTimeout(() => setClickAsk(true), 2600);
    return () => window.clearTimeout(t);
  }, [clickWant]);
  // (§340) O CURSOR só existe onde há o que apontar: menus, caderno aberto, lousa-painel, perguntas, cartão de fim. Jogando, em cena, nos filmes ou com o controle, nunca
  const cursor =
    !onPad &&
    (BENCH || look === 'denied' || inMenu || booting || splashOn || noticeOn || langAsk || gfxFail || painel || quizOn || escolhaOn || !!complete || (diaryOpen && !uis.bookCall)) && !prologoOn && !final;
  useEffect(() => {
    document.documentElement.dataset.mouse = cursor ? 'on' : 'off';
  }, [cursor]);
  // (§340) a aula dos botões do mouse (story/mao.ts): só com o dado na mão e nada por cima
  const aulaMao = passoMao && (!coarse || onPad) && inv.die && tool === 'die' && !inMenu && !cine && !uis.bars && !uis.bookOut && !uis.bookCall && !speaking && !diaryOpen && !complete && !painel && !caption && !introSkip ? passoMao : null;
  // (§219) recolher agora deixa o eco: o dado parado lá fora numa sala que ecoa e o DE NOVO na mão
  const ecoRecall = dieOut && dface.ecoRest && dface.face === 1;
  // (§219) o passo do tutorial guiado do Eco: nunca por cima de cena, conversa, caderno, menu, legenda da sala ou da lousa-painel
  const ecoTut = !oneFace && inv.die && tool === 'die' && !inMenu && !cine && !uis.bars && !uis.bookOut && !uis.bookCall && !speaking && !diaryOpen && !complete && !painel && !caption ? dface.tut : null;
  const titleNow = uis.menu === 'title' && sceneReady && !splashOn && !noticeOn && !langAsk && !booting;
  useEffect(() => {
    if (titleNow && !titleShown) {
      setTitleShown(true);
      sceneRef.current?.titleReveal();
    }
  }, [titleNow, titleShown]);
  // (§317) quanto do resto do mundo se monta por trás: nada com a editora em cena, à vontade na escolha do idioma, devagar na tela inicial
  const ritmo = splashOn && !langAsk && !booting ? 'para' : langAsk && !booting ? 'livre' : 'devagar';
  useEffect(() => sceneRef.current?.emRitmo(ritmo), [ritmo, sceneReady]);
  const cfg = useStore(configStore);
  const [whiteIn, setWhiteIn] = useState(FROM_WHITE);
  const titleApi = useMemo<TitleApi>(
    () => ({
      look: (x, y) => sceneRef.current?.titleLook(x, y),
      mood: (m) => sceneRef.current?.titleMood(m),
      credits: (on) => sceneRef.current?.titleCredits(on),
      newGame: (slot) => {
        // (§317) um jogo novo num espaço vazio começa aqui mesmo; por cima de outro jogo (ou noutro espaço), a página recarrega, como sempre
        if (saves.virgem(slot) && diary.emBranco()) return void sceneRef.current?.titleNew(() => setWhiteIn(true), true);
        sceneRef.current?.titleNew(() => {
          mark('mdd-white');
          bootGuard.ok(); // (a tela inicial funcionou: o recarregar escolhido pelo jogador não conta como abertura que falhou)
          saves.newGame(slot);
        });
      },
      play: (slot) => {
        if (slot === saves.active()) sceneRef.current?.titleGo();
        else
          sceneRef.current?.titleGo(() => {
            bootGuard.ok();
            saves.play(slot);
          }, true);
      },
    }),
    [],
  );

  if (BENCH)
    return (
      <div className="stage bench">
        <canvas ref={canvasRef} />
        <div className="vignette" />
        <Bench api={sceneRef} ready={sceneReady} />
      </div>
    );
  return (
    <div className={`stage${uis.bookOut ? ' book-out' : ''}`}>
      <canvas ref={canvasRef} />
      {gfxFail && (
        <div className="gfx-fail" style={{ position: 'absolute', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8vh 10vw', background: '#0b0912', color: '#d8c8a8', textAlign: 'center', fontSize: 'calc(16px * var(--ui, 1))', lineHeight: 1.5 }}>
          {tx(T('A placa de vídeo do aparelho parou. Feche o jogo por completo e abra de novo; ele continua do último salvamento.', "The device's graphics stopped. Close the game completely and open it again; it picks up from the last save.", 'La gráfica del dispositivo se detuvo. Cierra el juego por completo y ábrelo de nuevo; sigue desde el último guardado.'))}
        </div>
      )}
      <div className="vignette" />
      {prologoOn && (
        <Quebrou key={filme ? `h${filme.n}` : 'prologo'} onde="filme" fim={() => (filme ? conto.end() : prologo.end())}>
          <Suspense fallback={null}>{filme ? <FilmeScreen /> : <PrologoScreen />}</Suspense>
        </Quebrou>
      )}
      {final && (
        <Quebrou onde="final" fim={() => sceneRef.current?.toTitle()}>
          <Suspense fallback={null}>
            <FinalScreen id={final.id} fim={() => sceneRef.current?.toTitle()} />
          </Suspense>
        </Quebrou>
      )}
      <div className={`bars${uis.bars ? ' on' : ''}`} aria-hidden="true">
        <i />
        <i />
      </div>
      {/* (a mira some com o caderno na mão: ela ficava no meio do livro aberto, na dobra; DESIGN.md §150; e em todo momento de roteiro, `cine`, §152) */}
      {!inMenu && !cine && !uis.bars && !uis.bookCall && !uis.bookOut &&
        (fireAim && !speaking ? (
          <div className="crosshair fire on" aria-hidden="true">
            <PixelIcon name="fogo" size={32} />
          </div>
        ) : (
          <div className={`crosshair${prompt && !speaking ? ' on' : ''}`} />
        ))}
      {/* (DESIGN.md §101) a anotação da palavra sob a mira e, com a opção ligada, a tira de leitura da escrita olhada */}
      {!inMenu && !cine && !uis.bars && !uis.bookOut && !speaking && <AimNote />}
      {!inMenu && !cine && !uis.bars && !uis.bookOut && !speaking && <ReadingStrip />}
      {/* o caderno acabou de ser achado: a tela escurece e só o botão do diário fica aceso, pulsando */}
      <div className={`book-call${uis.bookCall && !uis.bookOut ? ' on' : ''}`} aria-hidden="true" />
      {/* (DESIGN.md §183) no PC (sem cursor na tela cheia) o atalho, grande, no meio da tela, junto com o ícone pulsando; some ao abrir o caderno.
          No toque não aparece: lá o jogador toca no ícone */}
      {(!coarse || onPad) && hasBook && uis.bookCall && !uis.bookOut && !inMenu && (
        <Plate name="aviso-caderno" className="book-keyhint" role="status">
          <span>{tx(A.bookKeyA)}</span>
          <KeyHint k={keyName(cfg.keys.diario)} pad="y" />
          <span>{tx(A.bookKeyB)}</span>
        </Plate>
      )}

      {preparando && (
        <Plate name="preparo" className="hint prepara" role="status">
          {tx(A.preparo)}
        </Plate>
      )}
      {aulaMao && (
        <Plate key={aulaMao} name="aula-mao" className="eco-tut" role="status">
          <span className="eco-tut-line">
            {onPad ? <PadGlyph b={aulaMao === 'posiciona' ? 'lt' : 'rt'} /> : <MouseGlyph lado={aulaMao === 'posiciona' ? 'dir' : 'esq'} />}
            <span>{tx(aulaMao === 'arremessa' ? A.maoArremessa : aulaMao === 'recolhe' ? A.maoRecolhe : A.maoPosiciona)}</span>
          </span>
        </Plate>
      )}
      {/* (DESIGN.md §219) O TUTORIAL GUIADO DO ECO: um passo de cada vez, grande, no alto (a mira fica livre); a tecla no PC, o botão no celular */}
      {ecoTut && (
        <Plate key={ecoTut} name="tutorial" className="eco-tut" role="status">
          <span className="eco-tut-line">
            <span>{tx(ecoTut === 'a' ? A.tutA : ecoTut === 'b' ? A.tutB : A.tutC)}</span>
            <KeyHint className="hint-pc" k={ecoTut === 'a' ? keyName(cfg.keys.posicionar) : ecoTut === 'b' ? '1' : keyName(cfg.keys.agir)} pad={ecoTut === 'a' ? 'lt' : ecoTut === 'b' ? ['lb', 'rb'] : 'a'} />
          </span>
          {ecoTut === 'b' && !onPad && <small className="hint-pc">{tx(A.tutBWheel)}</small>}
          <small className="hint-touch">{tx(ecoTut === 'a' ? A.tutATouch : ecoTut === 'b' ? A.tutBTouch : A.tutCTouch)}</small>
        </Plate>
      )}
      {introSkip && !prologoOn && !inMenu && !uis.bookOut && <SkipIntro coarse={coarse} label={skipKind === 'passage' ? SKIP_PASSAGE : undefined} onSkip={() => sceneRef.current?.skipIntro()} />}
      {/* NADA FIXO NO PC (INTERFACE.md §4). No celular, só a pausa; o diário ganha um botão depois do caderno. No PC o botão do diário só aparece
          no momento em que o caderno é achado (a tela escurece e ele pulsa) */}
      {!inMenu && !complete && (
        <div className="hudbtns">
          {hasBook && (coarse || uis.bookCall || !!dry.newPage || !!dry.newFace) && !uis.bookOut && (
            <button ref={diaryKey} className={`diary-btn${uis.bookCall || (uis.guided && uis.guidedNote) || dry.newPage || dry.newFace ? ' call' : ''}`} onClick={toggleDiary} aria-label={tx(A.notebook)} title={`${tx(A.notebook)} (J)`}>
              <PixelIcon name="diario" size={32} />
              {dry.unread > 0 && !uis.bookCall && <span className="badge">{dry.unread > 9 ? '9+' : dry.unread}</span>}
              {/* (no PC, que não tem botão fixo: a folha nova ou a face nova (§149) faz o botão aparecer pulsando, com a tecla do caderno embaixo) */}
              {(dry.newPage || dry.newFace) && !uis.bookCall && <KeyHint className="hint-pc book-key" k={keyName(cfg.keys.diario)} pad="y" />}
            </button>
          )}
          {coarse && !uis.bookOut && (
            <button ref={pauseKey} className="pause-btn" onClick={openPause} aria-label={tx(A.pause)}>
              <PixelIcon name="pausa" size={32} />
            </button>
          )}
        </div>
      )}

      <div ref={stickRef} className="stick" style={{ display: stickOn ? 'block' : 'none' }}>
        <div ref={thumbRef} className="thumb" />
      </div>

      {caption && ((!speaking && !toast) || caption.kind === 'recusa') && !uis.bookOut && !inMenu && (
        <Plate key={caption.id} name={caption.kind === 'room' ? 'nome-sala' : 'legenda'} paper={caption.kind === 'room'} className={`caption${caption.kind === 'room' ? ' hers' : ''}`} style={{ '--accent': caption.color } as CSSProperties}>
          <b>{caption.title}</b>
          {caption.sub && <span>{caption.sub}</span>}
        </Plate>
      )}

      {/* (Pedro, 28/12) CONQUISTA ganha: jogando, num momento calmo, ou na tela inicial (a de um final). Na versão com a Steam, quem avisa é ela */}
      <Fps />
      {!DEMO && (
        <ConquistaAviso
          calmo={
            !speaking && !toast && !uis.bookOut && !uis.bookCall && !final && !prologoOn && !chCard && !complete && !painel && !splashOn && !noticeOn && !booting && !langAsk && !introSkip &&
            (uis.menu === null ? !cine && !(caption && caption.kind === 'recusa') : uis.menu === 'title' && titleShown)
          }
          onSound={() => sound('uinew', 0.8)}
        />
      )}
      {toast && !speaking && !uis.bookOut && (
        <Plate key={toast.n} name="anotado" className="toast">
          <WordGlyph id={toast.id} size={Math.round(30 * uiK)} />
          <span>{tx(A.noted)}</span>
        </Plate>
      )}

      {/* AVISO DE AÇÃO (INTERFACE.md §4): a TECLA (de pedra, com a letra na fonte do jogo) + o ÍCONE da ação + o texto curto */}
      {prompt && !speaking && !inMenu && (
        <Plate name="aviso-acao" className="prompt" toca={coarse ? () => sceneRef.current?.action() : undefined}>
          <KeyHint className="hint-pc" k={keyName(cfg.keys.agir)} pad="a" />
          <PixelIcon name={actionIcon(prompt)} size={32} />
          <span>{prompt}</span>
        </Plate>
      )}
      {/* (DESIGN.md §218) a PLAQUINHA DA FACE no PC: a face escolhida (e a do dado lá fora), no canto de baixo, perto da mão. Com uma face só não
          há o que mostrar; some nas cenas, nos menus, com o caderno ou o giz na mão e enquanto a caixa de conversa está aberta */}
      {!oneFace && !complete && !inMenu && inv.die && tool === 'die' && !cine && !uis.bars && !uis.bookOut && !talking && <FaceChip where="pc" call={ecoTut === 'b'} />}
      {/* (§219) no PC não há botão de recolher: com o DE NOVO na mão e o dado parado numa sala que ecoa, a plaquinha diz o que o recolher faz agora */}
      {ecoRecall && !oneFace && !complete && !inMenu && tool === 'die' && !cine && !uis.bars && !uis.bookOut && !speaking && !prompt && (
        <Plate name="recolher-eco" className="eco-recall hint-pc" hidden>
          <KeyHint k={keyName(cfg.keys.agir)} pad="a" />
          <span>{tx(A.recallEco)}</span>
        </Plate>
      )}
      <BoatoBubble onSound={sound} />
      {/* (DESIGN.md §184, ?painel=1) a LOUSA-PAINEL: no PC, a dica pequena embaixo (clique numa casa · Esc sai); no celular, Voltar e Girar */}
      {painel && !inMenu && !complete && !uis.bookOut && (
        <Plate name="painel-dica" className="painel-hud">
          {onPad ? (
            <PadLine items={[[['dpad'], tx(A.painelPadPick)], [['a'], tx(A.painelPadTap)], ...(painelDica?.grava ? [[['x'], tx(painelDica.grava).toLowerCase()] as [PadIcon[], string]] : []), [['b'], tx(A.painelPadOut)]]} />
          ) : (
            <span className="hint-pc">
              {tx(painelDica?.pc ?? A.painelClique)} ·{' '}
              {painelDica?.grava && (
                <>
                  <button className="painel-grava" onClick={() => sceneRef.current?.painelGrava()}>
                    Enter · {tx(painelDica.grava).toLowerCase()}
                  </button>{' '}
                  ·{' '}
                </>
              )}
              {tx(A.painelSair)}
            </span>
          )}
          <span className="hint-touch">{tx(painelDica?.toque ?? A.painelToque)}</span>
        </Plate>
      )}
      {painel && !inMenu && !complete && !uis.bookOut && (
        <div className="touchbtns">
          {!oneFace && tool === 'die' && <FaceChip where="touch" />}
          {!oneFace && tool === 'die' && (
            <button
              className="btn-rotate"
              onPointerDown={(e) => {
                e.preventDefault();
                sceneRef.current?.rotate();
              }}
              aria-label={tx(A.turnDie)}
            >
              <span className="ico"><PixelIcon name="girar" size={48} grid={24} /></span>
              <span>{tx(A.turn)}</span>
            </button>
          )}
          {painelDica?.grava && (
            <button
              className="btn-grava"
              onPointerDown={(e) => {
                e.preventDefault();
                sceneRef.current?.painelGrava();
              }}
              aria-label={tx(painelDica.grava)}
            >
              <span className="ico"><PixelIcon name="confirmar" size={48} grid={24} /></span>
              <span>{tx(painelDica.grava)}</span>
            </button>
          )}
          <button
            className="main"
            onPointerDown={(e) => {
              e.preventDefault();
              sceneRef.current?.painelSair();
            }}
            aria-label={tx(A.painelVoltar)}
          >
            <span className="ico"><PixelIcon name="voltar" size={48} grid={24} /></span>
            <span>{tx(A.painelVoltar)}</span>
          </button>
        </div>
      )}

      {hintShown && (
        <Plate name="dica-controles" className="hint">
          {onPad ? (
            <span className="hint-pc">
              <PadLine items={[[['ls'], tx(A.padWalk)], [['rt'], tx(A.padThrow)], [['lt'], tx(A.padPlace)]]} />
              <br />
              <PadLine items={[...(oneFace ? [] : [[['lb', 'rb'], tx(A.padFace)] as [PadIcon[], string]]), [['a'], tx(A.padAct)], [['y'], tx(A.padBook)]]} />
            </span>
          ) : (
            <span className="hint-pc">
              {teclas(A.hintPc1)}
              <br />
              {teclas(oneFace ? A.hintPc2One : A.hintPc2)}
            </span>
          )}
          <span className="hint-touch">
            {tx(A.hintT1)}
            <br />
            {tx(oneFace ? A.hintT2One : A.hintT2)}
          </span>
        </Plate>
      )}

      {/* (26/12: com o GIZ na mão também há o que fazer (abrir a lousa, gravar), e o celular não tinha onde apertar) */}
      {!complete && !inMenu && !painel && (!inv.die || tool === 'chalk') && prompt && !speaking && (
        <div className="touchbtns">
          <button className={separado ? 'btn-grava fora' : 'btn-throw main'} onPointerDown={(e) => { e.preventDefault(); sceneRef.current?.action(); }} aria-label={prompt}>
            <span className="ico"><PixelIcon name={separado ? 'confirmar' : actionIcon(prompt)} size={separado ? 48 : 32} grid={separado ? 24 : undefined} /></span>
            <span>{separado ? prompt : tx(A.act)}</span>
          </button>
        </div>
      )}

      {!complete && !inMenu && inv.die && tool === 'die' && !uis.bars && !uis.bookOut && !cine && ( // (com o caderno na mão ou numa cena, os botões do dado somem: nada deles funciona ali e eles tapavam a página)
        <div className="touchbtns">
          {!oneFace && <FaceChip where="touch" call={ecoTut === 'b'} />}
          {!oneFace && (<button
            className="btn-rotate"
            onPointerDown={(e) => {
              e.preventDefault();
              sceneRef.current?.rotate();
            }}
            aria-label={tx(A.turnDie)}
          >
            <span className="ico"><PixelIcon name="girar" size={48} grid={24} /></span>
            <span>{tx(A.turn)}</span>
          </button>)}
          {!dieOut && (
            <button
              className="btn-place"
              onPointerDown={(e) => {
                e.preventDefault();
                sceneRef.current?.place();
              }}
              aria-label={tx(A.placeDie)}
            >
              <span className="ico"><PixelIcon name="posicionar" size={48} grid={24} /></span>
              <span>{tx(A.place)}</span>
            </button>
          )}
          <button
            className="btn-throw main"
            onPointerDown={(e) => {
              e.preventDefault();
              sceneRef.current?.action(true);
            }}
            aria-label={dieOut ? tx(ecoRecall ? A.recallEcoDie : A.recallDie) : tx(A.throwDie)}
          >
            <span className="ico">{prompt && !separado ? <PixelIcon name={actionIcon(prompt)} size={32} /> : <PixelIcon name={dieOut ? 'recolher' : 'arremessar'} size={48} grid={24} />}</span>
            {/* (§219) com o DE NOVO na mão e o dado parado numa sala que ecoa: «RECOLHER» e, embaixo, «DEIXA O ECO» */}
            <span className={!prompt && ecoRecall ? 'two' : undefined}>{prompt && !separado ? tx(A.act) : dieOut ? tx(A.recall) : tx(A.throw)}{!prompt && ecoRecall && (<><br />{tx(A.recallEcoLine)}</>)}</span>
          </button>
        </div>
      )}

      {!complete && !inMenu && !painel && inv.die && inv.chalk && (
        <div className={`soapbtns${tool === 'chalk' ? ' chalk' : ''}`} style={uis.bars ? { display: 'none' } : undefined}>
          <button
            className="soap-swap"
            aria-label={tool === 'die' ? tx(A.takeChalk) : tx(A.takeDie)}
            onPointerDown={(e) => {
              e.preventDefault();
              sceneRef.current?.swapTool();
            }}
          >
            <span className="ico"><PixelIcon name={tool === 'die' ? 'giz' : 'dado'} size={16} /></span>
            <span>{tool === 'die' ? tx(A.chalk) : tx(A.die)}</span>
          </button>
          {tool === 'chalk' && (
            <>
              {(
                [
                  ['draw', 'desenhar', tx(A.draw)],
                  ['erase', 'apagar', tx(A.erase)],
                ] as [ChalkMode, 'desenhar' | 'apagar', string][]
              ).map(([m, ico, label]) => (
                <button
                  key={m}
                  className={`soap-mode${chalkMode === m ? ' on' : ''}`}
                  aria-label={label}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    pickMode(m);
                  }}
                >
                  <span className="ico"><PixelIcon name={ico} size={16} /></span>
                  <span>{label.toUpperCase()}</span>
                </button>
              ))}
              <button
                className="soap-clear"
                aria-label={tx(A.eraseAll)}
                onPointerDown={(e) => {
                  e.preventDefault();
                  sceneRef.current?.clearChalk();
                }}
              >
                <span className="ico"><PixelIcon name="limpar" size={16} /></span>
                <span>{tx(A.clear)}</span>
              </button>
            </>
          )}
        </div>
      )}

      {/* (Pedro, 26/12: com «Gravar» a cena começa com o giz na mão, e a faixa de olhar ficava por cima dela; some em todo momento de roteiro, como a mira) */}
      {!painel && tool === 'chalk' && !complete && !inMenu && !cine && !uis.bars && !uis.bookOut && !speaking && (
        <div className="lookzone" aria-hidden="true">
          {!(prompt && separado) && ( // (o olho ficava por baixo do botão «Gravar»; a faixa continua a olhar)
            <>
              <span><PixelIcon name="olhar" size={32} /></span>
              <span>{tx(A.look)}</span>
            </>
          )}
        </div>
      )}

      {/* (DESIGN.md §183: com o caderno chamando, o aviso da tecla J fica sozinho no meio da tela) */}
      {clickAsk && (
        <Plate name="clicar" className="clicktoplay" hidden>
          <b>{tx(A.clickPlay)}</b>
          <span>{teclas(A.clickHelp)}</span>
        </Plate>
      )}

      {/* (§222) o teclado do controle, para anotar no caderno sem teclado */}
      <PadKeyboard />
      <DialogueBox onSound={sound} />
      <QuizPanel onSound={sound} />
      <EscolhaPanel onSound={sound} />

      {uis.menu === 'title' && titleShown && <TitleScreen api={titleApi} snd={sound} calm={!noticeOn} />}
      {uis.menu === 'loading' && <LoadingScreen onGo={() => sceneRef.current?.loadGo()} />}
      {booting && <LoadingScreen auto onGo={() => sceneRef.current?.bootGo()} />}
      {whiteIn && <div className="white-in" onAnimationEnd={() => setWhiteIn(false)} />}
      {splashOn && !langAsk && !booting && <Splash ready={sceneReady} onDone={() => setSplashOn(false)} />}
      {noticeOn && sceneReady && !splashOn && !langAsk && !booting && uis.menu === 'title' && <AutosaveNotice onDone={() => setNoticeOn(false)} />}
      {langAsk && !booting && (
        <LanguagePick
          snd={sound}
          onPick={(l) => {
            config.set('lang', l);
            config.set('langChosen', true);
            setLangAsk(false);
          }}
        />
      )}
      {uis.menu === 'pause' && (
        <PauseMenu
          hasBook={hasBook}
          onResume={resume}
          onDiary={() => {
            ui.setMenu(null);
            toggleDiary();
          }}
          onResetRoom={resetRoom}
          onTitle={() => sceneRef.current?.toTitle()}
          snd={sound}
        />
      )}
      <SaveIndicator hidden={uis.menu === 'title' || uis.menu === 'loading' || !!complete} />

      {chCard && <ChapterCard key={`${chCard.n}${chCard.kind}`} n={chCard.n} kind={chCard.kind} out={chCard.out} stay={chCard.stay} onSound={sound} />}
      {complete && (
        <div className={chCard ? 'done over-card' : 'done'}>
          {/* a tábua de pedra do kit (DESIGN.md §155) */}
          <DemoEnd
            title={tx(PLAYTEST && !complete.segue ? RELATO.fim : DEMO ? A.demoThanks : complete.segue ? (complete.cap === 6 ? A.contTitle7 : complete.cap === 5 ? A.contTitle6 : A.contTitle) : A.demoEnd)}
            text={tx(PLAYTEST && !complete.segue ? RELATO.fimTexto : complete.gem ? A.gemFound : A.gemsLeft)}
            credits={tx(A.credits)}
            toTitle={tx(A.toTitle)}
            onCredits={() => setCredits(true)}
            onTitle={() => sceneRef.current?.toTitle()}
            keep={
              complete.segue && {
                label: tx(A.contKeep),
                go: () => {
                  const segue = complete.segue;
                  completeRef.current = false;
                  setComplete(null);
                  segue?.();
                  sceneRef.current?.lock(); // (no PC, captura o mouse de novo: estamos dentro do clique)
                },
              }
            }
            active={!credits}
            snd={sound}
          />
        </div>
      )}
      {credits && <Credits onBack={() => setCredits(false)} snd={sound} />}

      <div className="rotate">
        <div className="phone" />
        <p>{tx(A.rotate)}</p>
      </div>
    </div>
  );
}
