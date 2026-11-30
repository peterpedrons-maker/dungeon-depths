// Motor do jogo: renderização pixel art (alvo de baixa resolução + paleta fixa +
// contorno + dithering), mãos no HUD (dado e pedra-sabão), física do dado, movimento
// do jogador, giz livre e a passagem de uma sala para a outra.

import * as THREE from 'three';
import { makePuffs } from './puffs';
import { fxEye, fxView } from './fx';
import { aimNoteStore, lookingStore, readingStore, shortNote } from '../story/reading';
import { makeInscription, type Inscription } from './inscription';
import { ROOM_AUTOS } from '../story/autos';
import { drip } from './arch';
import { puddleTexture } from './textures';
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
  dieRostoCanvas,
  dieGlowTexture,
  flameFrames,
  soapSideTexture,
  soapTipTexture,
  soapWrapTexture,
} from './textures';
import { Chalk } from './chalk';
import { Sfx, type AudioMode, type StepKind } from './audio';
import { CORRIDOR, DW, dbg, lightEnv } from './kit';
import { Place, QUARTER } from './place';
import { buildConnector, CHALK_SPOTS, corridorEnd, route, type Connector, type XZ } from './connector';
import { CAP2, PLAN_ORIGIN, PLANTA_ON, PONTES, planPlace } from './plan';
import { createDiaryBook } from '../book/book3d';
import { diary, diaryStore } from '../story/diary';
import { LEX } from '../story/lexicon';
import { dialogue, dialogueStore } from '../story/dialogue';
import { ui } from '../story/ui';
import { MAX_STAGE, progress, progressStore, type Flag } from '../story/progress';
import { chatter, chatterStore } from '../story/chatter';
import { QUIZ, quiz, quizStore, type QuizDef } from '../story/quiz';
import { saves, slotKey, type SlotMeta } from '../story/save';
import { layoutWorld, setWorld, shortRoom, type MapLink, type MapRoom, type World } from '../story/worldmap';
import { buildVestibulo } from './rooms/vestibulo';
import { buildFireRoom } from './rooms/fire';
import { buildRespiro5 } from './rooms/respiro5';
import { buildRespiro4 } from './rooms/respiro4';
import { buildRespiro3 } from './rooms/respiro3';
import { buildBiblioteca } from './rooms/biblioteca';
import { buildTribunal } from './rooms/tribunal';
import { buildC2Placa } from './rooms/c2placa';
import { buildC2Pratos } from './rooms/c2pratos';
import { buildC2Contrapeso } from './rooms/c2contrapeso';
import { buildC2Maquinas } from './rooms/c2maquinas';
import { buildC2LousaPedra } from './rooms/c2lousapedra';
import { buildC2Gangorras } from './rooms/c2gangorras';
import { buildC2BalancaAcesa } from './rooms/c2balancaacesa';
import { buildC2Levadicas } from './rooms/c2levadicas';
import { buildC2Elevador } from './rooms/c2elevador';
import { buildC2Arquivo } from './rooms/c2arquivo';
import { buildC2Mirante } from './rooms/c2mirante';
import { buildC2Lacuna } from './rooms/c2lacuna';
import { buildC2LousaGiz } from './rooms/c2lousagiz';
import { buildC2Movel } from './rooms/c2movel';
import { buildC2Cestos } from './rooms/c2cestos';
import { buildC2Descida } from './rooms/c2descida';
import { buildLab } from './rooms/lab';
import { buildVitrine } from './rooms/vitrine';
import { buildCap2Estilo } from './rooms/cap2estilo';
import { PALETTES } from './palettes';
import type { SketchKind } from './sketch';
import { DieLife, type LifeTarget } from './dielife';
import { layout as bookLayout, MAP_AREA, mapPreview } from '../book/pages';
import { config, configStore } from '../story/config';
import { FIRE_CASA_ESCREVE, FIRE_CONFIRMA, FIRE_PANO } from './rooms/chapter1';
import { FIRE_PONTE_FRASES } from './rooms/chapter1c';
import { FIRE_ESCURO, FIRE_FOGO_CORRE, FIRE_LEI, FIRE_MEMORIA, FIRE_SOMBRA, FIRE_VENTO } from './rooms/chapter1b';
import { buildLousa } from './rooms/lousa';
import { buildFio } from './rooms/fio';
import { buildChamaCurta } from './rooms/chamaCurta';
import { buildRespiro1 } from './rooms/respiro1';
import { buildPonte } from './rooms/ponte';
import { buildRespiro2 } from './rooms/respiro2';
import { buildBalanca } from './rooms/balanca';
import type { AltarPhase, Ctx, DieState, Interactable, Rect, Room, RoomBuilder, Socket } from './types';
import type { Emitter } from './kit';
import { LINGER_MS, lineMs } from '../story/writing';
import { type ScribePose } from './scribe';
import { makeScribeRig, preloadScribeRig } from './scribeRig';
import { makeGemScene } from './gemscene';
import { GEMS } from '../story/gems';
import { loading } from '../story/loading';
import { makeLoadArt } from '../ui/loadart';
import { stats } from '../story/stats';
import { players } from '../story/players';
import { cardMs } from '../story/chapters';

const FOG = '#0b0912';
// O Vestíbulo (3 salas) abre o jogo; depois vêm a Entrada, a Lacuna e as salas antigas.
// ?lab=1: sala de teste isolada (só a sala nova, com todas as ferramentas e nada salvo no aparelho)
const LAB = new URLSearchParams(location.search).has('lab');
// ?vitrine=1: a vitrine dos objetos em modelo 3D (rooms/vitrine.ts), também isolada e sem salvar
const VITRINE = new URLSearchParams(location.search).has('vitrine');
// O TESTE DE DESEMPENHO (?bench=1, ui/Bench.tsx, DESIGN.md §102): a câmera passeia sozinha por salas pesadas; nada é gravado no aparelho
const BENCH = new URLSearchParams(location.search).has('bench');
// (som) `?quarto=N`: o ambiente do capítulo N em qualquer sala, para ouvir antes de as salas existirem (docs/cap2/som.md)
const QUARTO = Number(new URLSearchParams(location.search).get('quarto')) || 0;
// (?vitrine=cap2: a SALA-QUADRO DE ESTILO do capítulo 2, rooms/cap2estilo.ts; fora do jogo, só para ver o visual: docs/cap2/arte.md)
const BUILDERS: RoomBuilder[] = VITRINE ? [new URLSearchParams(location.search).get('vitrine') === 'cap2' ? buildCap2Estilo : buildVitrine] : LAB ? [buildLab] : MAIN_BUILDERS();
// o mundo montado pela PLANTA NOVA do capítulo 1 (DESIGN.md §73; plan.ts), o padrão: cada sala no seu lugar e com o seu giro, ligadas por
// corredores com curvas. ?planta=0: a fila antiga (para comparar).
function MAIN_BUILDERS(): RoomBuilder[] {
  // Capítulo 1 (só Fogo), curva da sessão de projeto de puzzles (PUZZLES_PROPOSTAS.md §2): da sala 3 em diante só sobe. Níveis: 1, 1, 2, 3, 3, 4, 5, 5, 6, 6 ... 10.
  // Faltam (propostas ainda sem detalhe): A Sombra, O Escuro, A Lei Pequena, O Fogo que Corre, Os Que Dizem o Mesmo, A Memória da Casa.
  return [
    (c) => buildVestibulo(c, 1), // O Poço
    (c) => buildVestibulo(c, 2), // O Vestíbulo: o número é exato
    buildLousa, // NÍVEL 2. A LOUSA: acender em grade é escrever; os números são as faces do dado (porta = QUATRO)
    buildFio, // NÍVEL 3. O FIO DE FOGO: o fogo corre por canaletas; «ACENDER DOIS» = duas ignições
    buildRespiro1, // RESPIRO R1 (sem trava): o Corredor dos Nichos e o Pátio da Cisterna; segredos opcionais (folhas dela, o reflexo)
    (c) => buildFireRoom(c, FIRE_CASA_ESCREVE), // NÍVEL 3. A CASA ESCREVE: a lousa da Casa é o mapa do salão (+ constelação C1)
    buildChamaCurta, // NÍVEL 4. TEMPO + PAVIO: as chamas se apagam; um labirinto no chão é um pavio que acende o mínimo do fundo sozinho
    (c) => buildFireRoom(c, FIRE_CONFIRMA), // NÍVEL 5. Duas partes: as marcas numa lousa (QUATRO CONFIRMADO × TRÊS BOATO); depois 3 frases confirmadas -> pilares -> 2, 4, 1, 3
    buildRespiro2, // RESPIRO R2 (sem trava): Os Banhos Secos; piscinas vazias, a fonte seca, o estandarte; puzzle opcional (exatamente DOIS)
    (c) => buildFireRoom(c, FIRE_PANO), // NÍVEL 5. O PANO: o fogo queima o boato tecido e mostra a pedra (+ constelação C2)
    buildBiblioteca, // A BIBLIOTECA (térreo, área livre): o Átrio de 9 mesas (C-Bib), as alas, o Museu dos Nomes, a Sala de Aula, o escritório do Escrivão
    buildBalanca, // NÍVEL 6. A BALANÇA (rotunda): o dado queima cordas e os pesos caem nos pratos; GRANDE, PEQUENO e IGUAL pelo peso
    buildPonte, // NÍVEL 6. A PONTE DE MADEIRA: o fosso com rampa em espiral; o fogo queima a ponte e corta o próprio caminho (+ constelação C3)
    (c) => buildFireRoom(c, FIRE_PONTE_FRASES), // NÍVEL 6. A PONTE DE FRASES: o fosso; cada frase acesa ergue uma laje; as falsas cedem; ACENDER VERDADE
    buildRespiro3, // RESPIRO R3 A GALERIA DOS CONDENADOS: marcas de giz, o Escrivão sentado, duas folhas dela; puzzle opcional da lei (2, 3, 1)
    (c) => buildFireRoom(c, FIRE_SOMBRA), // NÍVEL 7. A SOMBRA: a luz escreve na moldura da frase; a frase tem de ser verdade (o número de acesos)
    (c) => buildFireRoom(c, FIRE_ESCURO), // NÍVEL 7. O ESCURO: errar de propósito; no escuro de 4 s, a cal no teto dá a ordem
    (c) => buildFireRoom(c, FIRE_LEI), // NÍVEL 8. A LEI PEQUENA: a sala sobe; «UM BOATO IGUAL VERDADE», dois boatos que dizem o mesmo
    buildRespiro4, // RESPIRO R4 A ESCADARIA: o poço com três lances; janelas para salas já feitas; a porta dos seis pontos (fechada)
    (c) => buildFireRoom(c, FIRE_FOGO_CORRE), // NÍVEL 8. O FOGO QUE CORRE: 5,5 s de chama, uma vez; canaletas com tempo; os quatro cantos num instante (+ C5)
    (c) => buildFireRoom(c, FIRE_VENTO), // NÍVEL 9. O CLAUSTRO DO VENTO: o vento leva as fagulhas de um fogaréu; queimar UM estandarte (o boato sai da conta) e acender na ordem (+ C6)
    buildRespiro5, // RESPIRO R5 A ANTECÂMARA FRIA (sem puzzle): o soquete frio traz o escuro e a cal na moldura; a porta abre (ensina a sala seguinte)
    (c) => buildFireRoom(c, FIRE_MEMORIA), // NÍVEL 9. A MEMÓRIA DA CASA: hub + três anexos; a confirmada escondida no quadro vazio (soquete frio → escuro)
    buildTribunal, // NÍVEL 10. O TRIBUNAL DOS RUMORES: o fim do capítulo 1
    // ── CAPÍTULO 2 · PESO (em construção, só com ?cap2=1: DESIGN.md §123) ──
    ...(CAP2 ? [buildC2Descida] : []), // O POÇO DE CARGA (sem puzzle): a descida do capítulo 1 para o 2, o cenário da passagem (DESIGN.md §123.1)
    ...(CAP2 ? [buildC2Placa] : []), // NÍVEL 2. A PLACA: o Peso segura; as correntes cruzam (só o Peso)
    ...(CAP2 ? [buildC2Pratos] : []), // NÍVEL 3. OS QUATRO PRATOS: a balança; o dado pesa junto com o que está no prato (só o Peso)
    ...(CAP2 ? [buildC2Contrapeso] : []), // NÍVEL 4. O CONTRAPESO: a corrente na roda; o IGUAL segura o píer e o elevador leva quem recolhe de dentro (só o Peso)
    ...(CAP2 ? [buildC2Maquinas] : []), // RESPIRO 1 do capítulo 2 (sem trava). A CASA DAS MÁQUINAS: a grande descida (7,6 m), o relevo do E, a folha p20, a constelação C7 (DESIGN.md §129)
    ...(CAP2 ? [buildC2LousaPedra] : []), // NÍVEL 4. A LOUSA DE PEDRA (Fogo + Peso): o fogo derruba as pedras nas placas, o dado de Peso é o último ponto (DESIGN.md §130)
    ...(CAP2 ? [buildC2Gangorras] : []), // NÍVEL 5. AS GANGORRAS (Fogo + Peso): o chão do Fio com calhas que viram; o peso decide para onde o fogo corre (DESIGN.md §131)
    ...(CAP2 ? [buildC2BalancaAcesa] : []), // NÍVEL 5. A BALANÇA ACESA (Fogo + Peso): o que se acende cai no prato; a balança, os boatos e a lei (DESIGN.md §132)
    ...(CAP2 ? [buildC2Levadicas] : []), // NÍVEL 6. AS PONTES LEVADIÇAS (Fogo + Peso): três pontes em contrapeso que sobem 6 m; uma corda certa e a volta à entrada (DESIGN.md §133)
    ...(CAP2 ? [buildC2Elevador] : []), // NÍVEL 6. A VOLTA À BIBLIOTECA (Fogo + Peso): o poço do elevador ao lado da Biblioteca; queimar o PEQUENO e subir de dentro (DESIGN.md §134)
    ...(CAP2 ? [buildC2Arquivo] : []), // NÍVEL 6. O ARQUIVO ALTO (Fogo + Peso + giz): a torção da Balança Acesa; entra-se pela porta alta da Biblioteca (DESIGN.md §136)
    ...(CAP2 ? [buildC2Mirante] : []), // RESPIRO 2 do capítulo 2 (sem trava). O MIRANTE DOS PESOS: a galeria sobre o salão de pesos, o mural da PENA, a folha p24, a constelação C8 (DESIGN.md §137)
    ...(CAP2 ? [buildC2Lacuna] : []), // NÍVEL 7. A LACUNA (Fogo + Peso + giz): o giz escreve o NOME nas casas da ordem, o fogo a acende e queima a corda; o nome não é o peso (DESIGN.md §139)
    ...(CAP2 ? [buildC2LousaGiz] : []), // NÍVEL 7. A LOUSA DE GIZ (Fogo + Peso + giz): pedras, o dado e o giz escrevem JULGAR; o centro começa afundado e só sobe pelo IGUAL da roda (DESIGN.md §140)
    ...(CAP2 ? [buildC2Movel] : []), // NÍVEL 8. O MÓBILE (Fogo + Peso + giz): uma balança pendurada noutra (P = Q, P + Q = R); o fogo põe e tira peso, «COLOCAR ▢ PEQUENO»: o número antes da coisa é quantidade (DESIGN.md §141)
    ...(CAP2 ? [buildC2Cestos] : []), // NÍVEL 8. A BALANÇA QUE FALA (Fogo + Peso + giz): cestos fechados; só as frases dizem quanto pesam, juntando uma na outra; um cesto vazio e a 2ª ignição que não pesa; o dado fecha «PENA IGUAL CRIME»; o Escrivão escreve do alto; a gema da borda (DESIGN.md §142)
    // Reserva (fora do jogo por ora): vestibulo.ts v3 (Os Quatro) e FIRE_ORDEM (A Ordem), que as novas 3 e 5 substituem; room1.ts (A Entrada, cena do
    // Escrivão que dá o giz), vestibulo.ts v4 (A Lacuna), room2.ts (O Selo), room3.ts (O Salão das Brasas), room4.ts (O Mirante); FIRE_SEGREDO
    // (A Confirmação, Mastermind) em fireRooms.ts; lab.ts (A Placa que Julga). Usam Peso e giz, que só chegam nos capítulos 2 e 3.
  ];
}

// Ordem dos materiais do BoxGeometry: +x, -x, +y, -y, +z, -z (opostas somam 7).
const DIE_FACES = [3, 4, 1, 6, 2, 5];
// Rotação que leva a normal de cada face para +z (de frente pra câmera).
const FACE_EULER: Record<number, [number, number, number]> = {
  1: [Math.PI / 2, 0, 0],
  2: [0, 0, 0],
  3: [0, -Math.PI / 2, 0],
  4: [0, Math.PI / 2, 0],
  5: [0, Math.PI, 0],
  6: [-Math.PI / 2, 0, 0],
};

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
  onCaption?: (title: string, sub: string, color: string, kind?: 'room') => void; // ('room': o nome da sala, na letra dela)
  onComplete?: (info: { gem: boolean }) => void;
  onChapterCard?: (c: { n: number; kind: 'close' | 'open' } | null) => void; // o cartão de capítulo da passagem (DESIGN.md §122)
  onDie?: (state: 'hand' | 'flying' | 'rest') => void;
  onTool?: (tool: Tool) => void;
  onLook?: (s: 'locked' | 'free' | 'denied') => void; // mouse capturado, solto ou negado (PC)
  onPrompt?: (label: string | null) => void; // algo ao alcance para interagir ("Tentar abrir")
  onFireAim?: (on: boolean) => void; // a mira (face de Fogo) está sobre algo que o Fogo acende: a mira vira o ícone de acender
  onInventory?: (inv: { die: boolean; chalk: boolean }) => void; // o que o jogador já tem nas mãos
  title?: boolean; // começa na TELA INICIAL (a câmera olha o poço de baixo; o jogo só começa com begin())
  load?: boolean; // começa na TELA DE CARREGAMENTO (veio da tela inicial: jogo novo ou outro espaço); o jogo só começa com loadGo()
  onReady?: () => void; // a cena já desenhou e os modelos chegaram: a tela inicial pode aparecer (DESIGN.md §80)
  boot?: boolean; // (com `title`) a TELA DE CARREGAMENTO DA ABERTURA (DESIGN.md §105): a mesma do Novo jogo, por cima de tudo, até o jogo inteiro chegar
  onBooted?: () => void; // a tela de carregamento da abertura terminou (o dado saiu pulando): vêm o idioma, a editora e a tela inicial
  onPause?: () => void;
  onCine?: (on: boolean) => void; // cena em curso: a interface esconde a mira // o mouse foi solto no meio do jogo (Esc no PC): abrir a pausa
  onIntroSkip?: (on: boolean, kind?: 'intro' | 'passage') => void; // a abertura (ou a passagem entre capítulos) está em curso e pode ser pulada (DESIGN.md §92, §122)
}

export interface SceneApi {
  playUi(name: 'uiblip' | 'uiopen' | 'uiclose' | 'uinew' | 'write', v?: number): void; // sons da interface (conversa e diário)
  action(): void; // arremessa ou recolhe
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
  titleNew(done: () => void): void;
  titleGo(done?: () => void, reload?: boolean): void;
  fadeInFromBlack(): void;
  titleReveal(): void; // a tela inicial aparece: o preto se abre sobre o cenário (depois da tela da editora)
  loadGo(): void; // fim da tela de carregamento: o jogo começa (ou a cena de acordar, num jogo novo)
  bootGo(): void; // fim da tela de carregamento da abertura: o dado sai pulando, a parede escurece e o resto da abertura segue (onBooted)
  begin(): void; // sai da tela inicial: continua do último ponto salvo do espaço ativo (ou acorda, num jogo novo)
  toTitle(): void; // salva e volta à tela inicial
  saveNow(): void; // salva agora (pausa, sair)
  lock(): void; // (PC) captura o mouse de novo (precisa de um clique ou tecla)
  // (teste de desempenho, ?bench=1) os nomes das salas; pôr a câmera na entrada da sala i, girada `yaw` (radianos, a partir do olhar de
  // entrada) e inclinada `pitch`; null solta a câmera. E a resolução interna (linhas desenhadas)
  benchRooms(): string[];
  benchView(v: { room: number; yaw: number; pitch: number } | null): void;
  benchRes(): { w: number; h: number };
  benchReady(): boolean; // a placa de vídeo já preparou os materiais de todas as salas (o teste espera, para não medir a preparação)
  dispose(): void;
}

export function createScene(canvas: HTMLCanvasElement, opts: SceneOptions = {}): SceneApi {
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

  // Paleta fixa (estilo pixel art de verdade): cada pixel vira a cor mais
  // próxima desta lista, com um dithering ordenado bem leve só pra suavizar.
  const PALETTE = [
    '#000000', '#0b0912', '#1c1b26', '#2c2a3e', '#403e56', '#55536e', '#6e6c8a', '#8e8ca8', '#b8b4cc', '#e4e0f0',
    '#1d1816', '#3a2a28', '#5a4540', '#7a5e54', '#9c7d6c', '#c2a48e',
    '#2a180e', '#3a2214', '#4a2c1c', '#7a3420', '#8c4228', '#a05030', '#5a3a20', '#6a4028', '#7a5030', '#8c5a38', '#a06a3c', '#b07a4c', '#c88a4c', '#d8a070', '#e8b878', '#f0c890', '#ffe0b0',
    '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8',
    '#123a4a', '#1f7a90', '#2ab8d6', '#6ff0ff', '#d8ffff',
    '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
    '#4a1020', '#a02840', '#ff4d6d',
    '#1a3a30', '#3a7a62', '#7fffb0',
    '#4a3a7a', '#7a5ab0', '#b18cff',
    '#1c2438', '#2c3a58', '#3e4e76', '#5a6e98', '#8098c0', '#aabcdc',
    '#5e7068', '#7f958c', '#a9bdb2', '#e9f0e6',
    '#ffffff',
  ];
  // Tabela 3D (cor → cor mais próxima da paleta): troca o laço de ~60 comparações por pixel
  // por uma única leitura de textura.
  // (UMA POR CAPÍTULO, DIRECAO_DE_ARTE.md §4.1: a do capítulo 1 é esta; as outras vêm de palettes.ts e são montadas uma vez, quando a primeira
  // sala daquele capítulo aparece; `Room.chapter`)
  const buildLut = (pal: string[]) => {
    const palVec = pal.map((h) => {
      const n = parseInt(h.slice(1), 16);
      return new THREE.Vector3(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
    });
    const LUT = 48;
    const lutData = new Uint8Array(LUT * LUT * LUT * 4);
    for (let bz = 0; bz < LUT; bz++) {
      for (let gy = 0; gy < LUT; gy++) {
        for (let rx = 0; rx < LUT; rx++) {
          const cr = (rx + 0.5) / LUT;
          const cg = (gy + 0.5) / LUT;
          const cb = (bz + 0.5) / LUT;
          let best = 0;
          let bd = 1e9;
          for (let i = 0; i < palVec.length; i++) {
            const p = palVec[i];
            const d = (cr - p.x) ** 2 * 0.6 + (cg - p.y) ** 2 + (cb - p.z) ** 2 * 0.45;
            if (d < bd) {
              bd = d;
              best = i;
            }
          }
          const o = ((bz * LUT + gy) * LUT + rx) * 4;
          lutData[o] = Math.round(palVec[best].x * 255);
          lutData[o + 1] = Math.round(palVec[best].y * 255);
          lutData[o + 2] = Math.round(palVec[best].z * 255);
          lutData[o + 3] = 255;
        }
      }
    }
    const tex = new THREE.Data3DTexture(lutData, LUT, LUT, LUT);
    tex.format = THREE.RGBAFormat;
    tex.type = THREE.UnsignedByteType;
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.unpackAlignment = 1;
    tex.needsUpdate = true;
    return tex;
  };
  const lutTex = buildLut(PALETTE);
  const lutCache = new Map<number, THREE.Data3DTexture>([[1, lutTex]]);
  const lutFor = (ch: number) => {
    let t = lutCache.get(ch);
    if (!t) {
      t = PALETTES[ch] ? buildLut(PALETTES[ch]) : lutTex;
      lutCache.set(ch, t);
    }
    return t;
  };

  // ── pós-processo: contorno + paleta + dithering ─────────────────────────
  const postScene = new THREE.Scene();
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMat = new THREE.ShaderMaterial({
    uniforms: {
      tRoom: { value: rt.texture },
      tDepth: { value: rt.depthTexture },
      tHud: { value: rtHud.texture },
      uRes: { value: new THREE.Vector2(64, 64) },
      uNear: { value: CAM_NEAR },
      uFar: { value: CAM_FAR },
      uEdgeFog: { value: new THREE.Vector3(0, 1, 0) }, // (near, far, força): o contorno some junto com a névoa (só lá fora, na neblina, DESIGN.md §99)
      tLut: { value: lutTex },
      uBloom: { value: 1 },
      uBright: { value: 1 },
      uGlowK: { value: 0.16 },
      uBlur: { value: 0 },
      uFocus: { value: 1 },
      tSnap: { value: rtSnap.texture },
      uDis: { value: -1 },
      uAO: { value: 1 },
      uTan: { value: new THREE.Vector2(1, 1) },
      tBack: { value: null as THREE.Texture | null },
      uBack: { value: 0 },
      uShoulder: { value: 1 }, // o ombro das luzes fortes (DESIGN.md §99): 0 = o corte seco de antes
      // o AR QUENTE em cima dos braseiros (DESIGN.md §100): até 4 colunas, cada uma (u, v do pé; meia largura em v; distância em m)
      uHot: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
      // A COR QUE ANDA COM O CAPÍTULO (DESIGN.md §100): um banho de cor muito leve na imagem do mundo, que muda com a sala em que o jogador está
      uGrade: { value: new THREE.Vector3(1, 1, 1) },
      uTime: { value: 0 },
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      uniform sampler2D tRoom; uniform sampler2D tDepth; uniform sampler2D tHud;
      uniform sampler2D tBack; uniform float uBack;
      uniform vec2 uRes; uniform float uNear; uniform float uFar;
      uniform vec3 uEdgeFog;
      uniform highp sampler3D tLut;
      uniform float uBloom;
      uniform float uBright;
      uniform float uGlowK;
      uniform float uBlur; // profundidade de campo da tela inicial: o chão em volta do dado nítido, o resto da sala desfocado
      uniform float uFocus; // a distância (m) em que está o dado (o plano em foco)
      uniform sampler2D tSnap;
      uniform float uDis; // transição em pontilhado: < 0 desligada; 0..1 = quanto da imagem nova já apareceu
      uniform float uAO; // força da oclusão de ambiente (0 = desligada)
      uniform vec2 uTan; // tangente da metade do campo de visão (x, y): para voltar da tela à posição no espaço da câmera
      uniform float uShoulder;
      uniform vec4 uHot[4];
      uniform float uTime;
      uniform vec3 uGrade;
      varying vec2 vUv;
      // O OMBRO DA LUZ (DESIGN.md §99): perto de uma chama a pedra recebe muito mais luz que 1. Cortar cada canal seco no 1 (o de antes)
      // chapava a parede num creme sem desenho, com um anel vermelho duro em volta. Aqui cada canal entra numa curva macia a partir de 0,7
      // (1 → 0,88; 1,5 → 0,94; 3 → 0,98): o vermelho enche primeiro, depois o verde, e a cor passa de laranja a amarelo e a branco aos poucos,
      // como numa foto de fogo, e a pedra continua desenhada onde a luz é forte. Abaixo de 0,7 (quase tudo) nada muda.
      vec3 shoulder(vec3 c){
        const float K = 0.7;
        vec3 x = max(c - K, 0.0);
        return min(c, vec3(K)) + (1.0 - K) * x / (x + 0.2);
      }
      float bayer2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
      float bayer4(vec2 a){ return bayer2(0.5 * a) * 0.25 + bayer2(a); }
      // inverso da distância: varia de forma LINEAR na tela dentro de uma superfície
      // plana, então a derivada segunda só "acende" nas bordas de objetos.
      float invZ(vec2 uv){
        if (texture2D(tHud, uv).a > 0.5) return 2.5;
        float d = texture2D(tDepth, uv).r;
        float z = uNear * uFar / (uFar - d * (uFar - uNear));
        return 1.0 / z;
      }
      float linZ(vec2 uv){
        float d = texture2D(tDepth, uv).r;
        return uNear * uFar / (uFar - d * (uFar - uNear));
      }
      vec3 viewP(vec2 uv){ float z = linZ(uv); return vec3((uv * 2.0 - 1.0) * uTan * z, -z); }
      // OCLUSÃO DE AMBIENTE (DESIGN.md §66): a luz que vem "de todo lado" chega menos nos cantos, embaixo dos objetos, entre as pedras e onde
      // um objeto encosta no outro. Oito amostras num disco de ~0,5 m em volta do ponto (girado pelo pontilhado: o ruído vira dither da paleta).
      float ambientOccK(vec2 uv, vec2 o, float k);
      float ambientOcc(vec2 uv, vec2 o){ return ambientOccK(uv, o, uAO); }
      float ambientOccK(vec2 uv, vec2 o, float k){
        uv = (floor(uv * uRes) + 0.5) / uRes;
        float d0 = texture2D(tDepth, uv).r;
        if (d0 > 0.99995) return 1.0;
        vec3 P = viewP(uv);
        vec3 pr = viewP(uv + vec2(o.x, 0.0)) - P;
        vec3 pl = P - viewP(uv - vec2(o.x, 0.0));
        vec3 pu = viewP(uv + vec2(0.0, o.y)) - P;
        vec3 pd = P - viewP(uv - vec2(0.0, o.y));
        vec3 N = normalize(cross(abs(pr.z) < abs(pl.z) ? pr : pl, abs(pu.z) < abs(pd.z) ? pu : pd));
        const float R = 0.6;
        float rs = min(R / (-P.z * uTan.y * 2.0), 0.15);
        vec2 rv = vec2(rs * uRes.y / uRes.x, rs);
        float rot = bayer4(floor(uv * uRes)) * 6.2832;
        float occ = 0.0;
        for (int k = 0; k < 8; k++) {
          float a = rot + float(k) * 2.39996;
          vec2 su = uv + vec2(cos(a), sin(a)) * rv * sqrt((float(k) + 0.5) / 8.0);
          su = (floor(su * uRes) + 0.5) / uRes; // no centro do pixel (a profundidade é de pixel inteiro: senão o chão "entorta")
          if (su.x < 0.0 || su.y < 0.0 || su.x > 1.0 || su.y > 1.0) continue;
          vec3 v = viewP(su) - P;
          float vv = dot(v, v);
          occ += max(0.0, dot(v, N) * inversesqrt(vv + 1e-4) - 0.1) / (1.0 + 2.0 * vv / (R * R));
        }
        return clamp(1.0 - k * occ * 0.55, 0.0, 1.0);
      }
      void main(){
        vec2 o = 1.0 / uRes;
        vec4 hud = texture2D(tHud, vUv);
        if (uBack > 0.5) {
          // a TELA DE CARREGAMENTO: o fundo pintado (sRGB, volta ao linear) no lugar do mundo; o dado do HUD por cima; a mesma paleta e pontilhado
          vec3 cb = hud.a > 0.5 ? hud.rgb : pow(texture2D(tBack, vUv).rgb, vec3(2.2));
          cb = pow(clamp(cb * uBright, 0.0, 1.0), vec3(1.0 / 2.2));
          cb += (bayer4(floor(vUv * uRes)) - 0.47) * 0.035;
          gl_FragColor = vec4(texture(tLut, clamp(cb, 0.0, 1.0)).rgb, 1.0);
          return;
        }
        // O AR QUENTE: em cima de cada braseiro aceso, as linhas da imagem escorregam um pixel para os lados, em ondas que sobem (só o que
        // está ATRÁS da coluna de ar treme; o que está na frente dela, não)
        vec2 ruv = vUv;
        for (int i = 0; i < 4; i++) {
          vec4 hs = uHot[i];
          if (hs.z <= 0.0) continue;
          vec2 hd = vec2((vUv.x - hs.x) / (hs.z * 1.6 * uRes.y / uRes.x), (vUv.y - hs.y) / (hs.z * 4.6));
          if (hd.y > 0.0 && hd.y < 1.0 && abs(hd.x) < 1.0 && hud.a < 0.5) {
            float hw = (1.0 - hd.x * hd.x) * sin(hd.y * 3.14159) * step(hs.w - 0.5, linZ(vUv));
            ruv.x += sin(floor(vUv.y * uRes.y) * 1.7 - uTime * 7.0 + float(i) * 2.0) * hw * 1.2 / uRes.x;
          }
        }
        vec3 room = texture2D(tRoom, ruv).rgb;
        if (uAO < -150.0) { vec3 P = viewP(vUv); vec3 N = normalize(cross(viewP(vUv + vec2(o.x, 0.0)) - P, viewP(vUv + vec2(0.0, o.y)) - P)); gl_FragColor = vec4(N * 0.5 + 0.5, 1.0); return; }
        if (uAO < -50.0) { gl_FragColor = vec4(vec3(fract(linZ(vUv))), 1.0); return; }
        if (uAO < 0.0) { gl_FragColor = vec4(vec3(ambientOccK(vUv, o, -uAO)), 1.0); return; }
        if (uAO > 0.0 && hud.a < 0.5 && uBlur < 0.01) {
          // o que já está bem iluminado pela chama perto quase não escurece (a oclusão é da luz ambiente)
          float lum = dot(room, vec3(0.299, 0.587, 0.114));
          room *= mix(ambientOcc(vUv, o), 1.0, smoothstep(0.45, 1.6, lum));
        }
        float coc = 0.0; // círculo de confusão: 0 no plano do dado, 1 longe dele
        if (uBlur > 0.01) {
          float dz = texture2D(tDepth, vUv).r;
          float zl = uNear * uFar / (uFar - dz * (uFar - uNear));
          coc = clamp(abs(zl - uFocus) / max(zl, 0.05) * 1.5 - 0.22, 0.0, 1.0);
        }
        if (uBlur > 0.01 && hud.a < 0.5 && coc > 0.02) {
          vec3 acc = room;
          for (int k = 0; k < 14; k++) {
            float a = float(k) * 2.39996;
            float r = (0.6 + float(k) * 0.16) * uBlur * coc;
            acc += texture2D(tRoom, vUv + vec2(cos(a), sin(a)) * o * r).rgb;
          }
          room = acc / 15.0;
        }
        vec3 c = hud.a > 0.5 ? hud.rgb : room;
        float ic = invZ(vUv);
        float lx = invZ(vUv - vec2(o.x, 0.0)) + invZ(vUv + vec2(o.x, 0.0)) - 2.0 * ic;
        float ly = invZ(vUv - vec2(0.0, o.y)) + invZ(vUv + vec2(0.0, o.y)) - 2.0 * ic;
        float edge = step(0.1 * ic + 0.025, max(lx, ly)) * (hud.a > 0.5 ? 1.0 : 1.0 - min(1.0, uBlur * 0.5 * coc));
        if (uEdgeFog.z > 0.0 && hud.a < 0.5) {
          // na neblina, quem está longe não tem contorno: some inteiro, e o contorno volta conforme ele chega (o lado de perto da borda manda)
          float zc = min(linZ(vUv), min(min(linZ(vUv - vec2(o.x, 0.0)), linZ(vUv + vec2(o.x, 0.0))), min(linZ(vUv - vec2(0.0, o.y)), linZ(vUv + vec2(0.0, o.y)))));
          edge *= 1.0 - uEdgeFog.z * smoothstep(uEdgeFog.x, uEdgeFog.y, zc);
        }
        // brilho (bloom barato): luz forte "vaza" pros pixels vizinhos
        if (hud.a < 0.5 && uBloom > 0.5) {
          vec3 glow = vec3(0.0);
          for (int k = 0; k < 8; k++) {
            float a = float(k) * 0.7853982;
            vec3 sm = texture2D(tRoom, vUv + vec2(cos(a), sin(a)) * o * 2.5).rgb;
            glow += max(sm - 0.7, 0.0);
          }
          c += glow * uGlowK;
        }
        c *= uBright;
        if (hud.a < 0.5) c *= uGrade;
        if (uShoulder > 0.5 && hud.a < 0.5) c = shoulder(c);
        c = clamp(c, 0.0, 1.0);
        c = pow(c, vec3(1.0 / 2.2));
        float l = dot(c, vec3(0.299, 0.587, 0.114));
        c = mix(vec3(l), c, 1.0);
        c *= mix(1.0, 0.32, edge);
        c += (bayer4(floor(vUv * uRes)) - 0.47) * 0.035;
        gl_FragColor = vec4(texture(tLut, clamp(c, 0.0, 1.0)).rgb, 1.0);
        if (uDis >= 0.0 && bayer4(floor(vUv * uRes)) >= uDis * 1.0) gl_FragColor = texture2D(tSnap, vUv);
      }`,
    depthTest: false,
    depthWrite: false,
  });
  const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat);
  postQuad.frustumCulled = false;
  postScene.add(postQuad);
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
  // ── o ROSTO do dado caído (abertura): cai com o rosto para o jogador, de olhos fechados; acorda antes de falar ──
  let worldRosto: { i: number; b: ReturnType<typeof dieRostoBlend>; map: THREE.Texture | null; em: THREE.Texture | null } | null = null;
  const wakeFace = (i: number, q: THREE.Quaternion) => {
    endWorldRosto();
    const n = DIE_FACES[i];
    const f = FACES[n - 1];
    // quantos quartos de volta para o rosto ficar de pé (mesma conta do dado da mão, com a orientação em que ele vai parar)
    const nw = FACE_N_LOCAL[i].clone().applyQuaternion(q);
    const up = FACE_UP[i].clone().applyQuaternion(q);
    up.applyAxisAngle(Y_AXIS, -Math.atan2(nw.x, nw.z));
    const k = Math.round(Math.atan2(up.x, up.y) / (Math.PI / 2));
    const turn = (4 - (((k % 4) + 4) % 4)) % 4;
    const b = dieRostoBlend(n, f.color, !f.unlocked, turn);
    const m = dieMats[i];
    worldRosto = { i, b, map: m.map, em: m.emissiveMap };
    m.map = b.map;
    m.emissiveMap = b.glow;
    m.needsUpdate = true;
    b.set(1);
    b.setLook({ ex: 0, ey: 1, by: 1, closed: true });
  };
  const endWorldRosto = () => {
    if (!worldRosto) return;
    const m = dieMats[worldRosto.i];
    m.map = worldRosto.map;
    m.emissiveMap = worldRosto.em;
    m.needsUpdate = true;
    worldRosto.b.dispose();
    worldRosto = null;
  };
  let wakeHop = 0;
  let wakeHopV = 0;
  const startScribeDrop = (done: () => void) => {
    const sh = shaftWorld();
    if (!topScribe) {
      topScribe = makeScribeRig({ fog: false, wind: 0.7 }); // (lá fora venta: a roupa mexe mesmo com ele parado, DESIGN.md §114)
      // sem a névoa da sala e com o manto um pouco aceso: de baixo, a silhueta (capuz, vazio do rosto, braço) se lê contra o céu
      topScribe.group.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshLambertMaterial | undefined;
        if (!m) return;
        m.fog = false; // lá em cima ele se lê nítido contra a névoa (as cores dele já vêm do modelo)
        m.needsUpdate = true;
      });
      topScribe.group.scale.setScalar(1.0); // ~2,2 m com o capuz pontudo
      scene.add(topScribe.group);
      scribeDie = worldModel.clone();
      topScribe.hand.add(scribeDie);
      scribeDie.position.set(0, 0, 0);
      scribeDie.scale.setScalar(DIE_IN_HAND); // na mão dele, do tamanho de um dado grande de verdade (no mundo ele tem 42 cm)
    }
    topScribe.setAlpha(0); // ainda não chegou
    scribeDie!.visible = false; // o dado está guardado dentro do manto
    sfx.play('shaftRumble');
    ui.setBars(true);
    // um tranco curto da cabeça na direção do barulho (desconfiado), e fica parado um instante
    const wx = sh.x - pos.x;
    const wz = sh.z - pos.z;
    const y1 = Math.atan2(-wx, -wz);
    const dy = Math.atan2(Math.sin(y1 - yaw), Math.cos(y1 - yaw));
    camTween = { y0: yaw, p0: pitch, y1: yaw + Math.sign(dy || 1) * 0.32, p1: pitch + 0.12, t: 0, dur: 0.25 };
    scribeDrop = { ph: 0, t: 0, done, thrown: false, pose: {}, yaw: Math.PI, arrived: false };
  };
  const lookPitch = (wx: number, wy: number, wz: number) => Math.atan2(wy - pos.y, Math.hypot(wx - pos.x, wz - pos.z));
  const lookYaw = (wx: number, wz: number) => {
    const y1 = Math.atan2(-(wx - pos.x), -(wz - pos.z));
    return yaw + Math.atan2(Math.sin(y1 - yaw), Math.cos(y1 - yaw));
  };
  const setCine = (p: THREE.Vector3, l: THREE.Vector3) => {
    if (!cineCam) cineCam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
    cineCam.pos.copy(p);
    cineCam.look.copy(l);
  };
  const releaseDie = () => {
    const S = scribeDrop!;
    S.thrown = true;
    scribeDie!.visible = false;
    scribeDie!.getWorldPosition(scribeHand);
    dieRoom = 0;
    toL(0, scribeHand, dieP);
    {
      // garante que ele cai por DENTRO da coluna do poço (senão bateria na borda)
      const sl = rooms[0].shaft!;
      const ox = dieP.x - sl.x;
      const oz = dieP.z - sl.z;
      const od = Math.hypot(ox, oz);
      if (od > 0.9) {
        // (só por segurança) nunca fora da boca do poço; normalmente ele já sai da mão por cima do furo e cai guiado para o meio
        dieP.x = sl.x + (ox / od) * 0.9;
        dieP.z = sl.z + (oz / od) * 0.9;
      }
    }
    dieV.set(0, -0.3, 0);
    dieW.set(4, 2.5, -3.5);
    toW(0, dieP, worldDie.position);
    worldModel.scale.setScalar(DIE_IN_HAND); // sai da mão no tamanho da mão; cresce enquanto cai (parece só a perspectiva: ele vem na direção da câmera)
    worldDie.visible = true;
    thrownFace = 3;
    // onde ele vai parar: a face do Fogo para cima, de frente para o jogador (o giro da queda vai se acomodando nessa posição)
    landQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)).multiply(faceQ(thrownFace));
    // ...e com uma face LATERAL virada exatamente para o jogador: nela, o ROSTO, de olhos fechados (ele cai "desmaiado" e só acorda depois)
    {
      const sl0 = rooms[0].shaft!;
      const [landX, landZ] = places[0].xz(sl0.x + 0.05, sl0.z + 0.3);
      const aP = Math.atan2(pos.x - landX, pos.z - landZ);
      let best = -1;
      let bestA = 0;
      FACE_N_LOCAL.forEach((n, i) => {
        const nw = n.clone().applyQuaternion(landQ!);
        if (Math.abs(nw.y) > 0.5) return;
        const a = Math.atan2(nw.x, nw.z);
        const d = Math.abs(Math.atan2(Math.sin(aP - a), Math.cos(aP - a)));
        if (best < 0 || d < bestA) {
          best = i;
          bestA = d;
        }
      });
      if (best >= 0) {
        const nw = FACE_N_LOCAL[best].clone().applyQuaternion(landQ);
        landQ.premultiply(new THREE.Quaternion().setFromAxisAngle(Y_AXIS, aP - Math.atan2(nw.x, nw.z)));
        wakeFace(best, landQ);
      }
    }
    dieThrown = true;
    dieState = 'flying';
    restTimer = 0;
    sfx.play('shaftFall');
    dropWatch = { t: 0, cb: () => scribeDrop && ((scribeDrop.ph = 9), (scribeDrop.t = 0)) };
  };
  const updateScribeDrop = (dt: number, t: number) => {
    const S = scribeDrop;
    if (!S) return;
    const W = wellWorld();
    const sh = shaftWorld();
    const go = (ph: number) => {
      S.ph = ph;
      S.t = 0;
    };
    // ── o que acontece a cada quadro, mesmo durante conversas e movimentos de câmera ──
    if (topScribe && S.ph >= 4) {
      const P = S.pose;
      if (S.ph === 4 && !S.arrived) {
        // ele chega andando à boca do poço
        const to = tmpV.copy(SCRIBE_AT).add(W);
        const d = Math.hypot(to.x - sPos.x, to.z - sPos.z);
        const sp = Math.min(0.85, d * 2.5 + 0.15);
        if (d < 0.03) {
          S.arrived = true;
          P.walk = 0;
        } else {
          sPos.x += ((to.x - sPos.x) / d) * Math.min(d, sp * dt);
          sPos.z += ((to.z - sPos.z) / d) * Math.min(d, sp * dt);
          S.yaw = Math.atan2(to.x - sPos.x, to.z - sPos.z);
          P.walk = sp;
        }
      }
      if (S.arrived) S.yaw += Math.atan2(Math.sin(Math.PI - S.yaw), Math.cos(Math.PI - S.yaw)) * Math.min(1, dt * 3); // vira de frente para o furo
      topScribe.group.position.copy(sPos);
      topScribe.group.rotation.set(0, S.yaw, 0);
      topScribe.animate(dt, t, S.arrived ? { ...P, press: SCRIBE_AT.z - RIM_OUT - 0.01 } : P);
    }
    const outside = S.ph === 4 || S.ph === 6 || S.ph === 7;
    if (outside !== outsideAtmo) {
      outsideAtmo = outside;
      blendAtmosphere(0, true); // corte: o ar muda na hora
    }
    // NA NEBLINA (DESIGN.md §99): nos planos de fora, o pano dele entra na névoa (ele sai dela primeiro como sombra); os olhos acesos e o halo
    // não (são a primeira coisa que aparece). Visto de baixo, pelo poço, ele continua sem névoa, nítido contra a luz
    if (topScribe)
      topScribe.group.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.Material | undefined;
        if (!m || !(m instanceof THREE.MeshLambertMaterial) || m.fog === outside) return;
        m.fog = outside;
        m.needsUpdate = true;
      });
    outdoor.intensity = outside ? 1.25 : 0; // (na neblina a luz é difusa: o sol não atravessa, DESIGN.md §99)
    if (S.ph === 4 || S.ph === 6 || S.ph === 7) {
      outdoor.position.set(W.x - 4, W.y + 9, W.z - 3);
      outdoor.target.position.copy(W);
    }
    if (S.ph === 4) {
      // plano geral, de fora: câmera baixa, empurrando devagar
      const k = Math.min(1, S.t / 7);
      setCine(tmpV.set(3.5 - 0.6 * k, 1.0 + 0.15 * k, 0.3 + 0.3 * k).add(W), new THREE.Vector3(-0.7 + 0.6 * k, 1.0, 1.7 - 0.3 * k).add(W)); // de lado: ele vem na direção da câmera
    } else if (S.ph === 6) {
      // de lado, mais perto: ele se endireita, leva a mão às costas e tira o dado de dentro do manto
      const up = clamp((S.t - 1.2) / 1.2, 0, 1); // a câmera sobe junto com o braço erguido
      setCine(tmpV.set(2.6, 1.2 + 0.4 * up, 3.2).add(W), new THREE.Vector3(0, 0.95 + 1.1 * up, 1.6).add(W));
    } else if (S.ph === 7 && topScribe) {
      // close na mão com o dado, sobre o poço
      topScribe.hand.getWorldPosition(scribeHand);
      // por cima do ombro direito dele, olhando para baixo: a manga, a luva com o dado na palma e a boca escura do poço embaixo
      scribeLook.copy(scribeHand).setY(scribeHand.y - 0.12);
      setCine(tmpV.set(0.8, 1.15, 0.85).add(scribeHand), scribeLook);
    } else if (S.ph === 8) {
      // a câmera desce POR BAIXO do dado: o dado em cima, contra a luz, e lá no alto a silhueta do Escrivão debruçado
      const dw = worldDie.position;
      const cx = clamp(dw.x + 0.28, sh.x - 0.6, sh.x + 0.6);
      const cz = clamp(dw.z - 0.22, sh.z - 0.6, sh.z + 0.6);
      setCine(tmpV.set(cx, dw.y - 1.6, cz), dw);
    }

    if (ui.blocked() || camTween) return; // as fases esperam a conversa e o movimento de câmera em curso
    S.t += dt;
    switch (S.ph) {
      case 0: // parado, escutando
        if (S.t > 0.7) {
          camTween = { y0: yaw, p0: pitch, y1: lookYaw(sh.x, sh.z), p1: 0.02, t: 0, dur: 1.7 }; // vira devagar, desconfiado, para o poço
          go(1);
        }
        break;
      case 1:
        dialogue.say([{ who: 'thought', text: T('…Tem alguém aí?', '…Is anyone there?', '…¿Hay alguien ahí?') }], { block: true, onEnd: () => go(2) });
        S.ph = 1.5;
        break;
      case 2:
        // anda até um ponto FIXO quase embaixo do furo: quem está mais perto da porta anda mais, quem está mais longe anda menos
        autoWalk = { x: sh.x + 0.1, z: sh.z - 0.45, speed: 1.6 };
        go(3);
        break;
      case 3:
        if (!autoWalk) {
          // chegou: ergue os olhos devagar até a boca do poço (a luz, a trave, a corda). O zoom só vem DEPOIS, com o olhar já lá em cima
          // (pedido do Pedro: começando junto, ele "dava zoom" ainda olhando para o chão)
          camTween = { y0: yaw, p0: pitch, y1: lookYaw(W.x, W.z), p1: lookPitch(W.x, W.y + 1.6, W.z + 0.05), t: 0, dur: 2.2 };
          go(3.5);
        }
        break;
      case 3.5:
        // (as fases só correm depois do movimento de câmera: aqui ele já está olhando para a luz) um zoom leve na boca do poço
        fovCine = 44;
        if (S.t > 1.5) {
          // CORTE: lá fora. O Escrivão vem andando por trás da mureta
          sPos.copy(SCRIBE_FROM).add(W);
          S.yaw = Math.atan2(SCRIBE_AT.x - SCRIBE_FROM.x, SCRIBE_AT.z - SCRIBE_FROM.z);
          S.arrived = false;
          S.leanT = 0;
          S.pose = { walk: 0.8, lean: 0, headPitch: 0.1 };
          topScribe!.setAlpha(1);
          fovCine = 46;
          go(4);
        }
        break;
      case 4:
        if (S.arrived) {
          // na borda: apoia a mão esquerda, se debruça e olha para baixo, para dentro do poço
          S.pose = { walk: 0, lean: 1.3, rest: 1, headPitch: -0.1 }; // debruçado por cima da mureta: a cabeça fica sobre a boca do poço, o rosto aponta para BAIXO // o rosto aponta para BAIXO, para dentro do poço // debruçado por cima da mureta (o corpo fica do lado de fora dela)
          S.leanT = (S.leanT ?? 0) + dt;
          // (o corte espera ele se debruçar: 1,3 s depois de chegar. Ele vem de mais longe, de dentro da neblina, DESIGN.md §99)
          if (S.t > 6.2 && S.leanT > 1.3) {
            // CORTE: de baixo, o olhar do jogador: o capuz aparece na boca do poço, contra o céu
            cineCam = null;
            fovCine = 10;
            topScribe!.head.getWorldPosition(tmpV);
            yaw = lookYaw(tmpV.x, tmpV.z);
            pitch = lookPitch(tmpV.x, tmpV.y, tmpV.z);
            go(5);
          }
        }
        break;
      case 5:
        if (S.t > 0.9) {
          dialogue.say(
            [
              { who: 'escrivao', glyphs: ['voce', 'viver', 'perg'] },
              { who: 'escrivao', glyphs: ['eu', 'dar', 'dado'] },
              { who: 'escrivao', glyphs: ['voce', 'ler'] },
            ],
            { block: true, onEnd: () => go(6) },
          );
          S.ph = 5.5;
        }
        break;
      case 6:
        // de lado: endireita-se um pouco, a mão direita vai às costas, para dentro do manto… e volta com o dado
        fovCine = 40;
        // depois ERGUE o dado bem alto, na palma virada para cima, acima da cabeça e sobre a boca do poço (nada atravessa a mureta)
        S.pose = { lean: S.t < 1.25 ? 0.45 : 0.8, rest: 0.6, back: S.t < 1.25 ? 1 : 0, raise: S.t < 1.25 ? 0 : 1, headPitch: S.t < 1.25 ? 0.1 : -0.2, headYaw: S.t < 1.25 ? -0.35 : 0 };
        if (S.t > 1.05) scribeDie!.visible = true;
        if (S.t > 2.7) go(7);
        break;
      case 7:
        // close na mão: ele estende o braço sobre o poço, segura um instante… e abre os dedos
        fovCine = 38;
        S.pose = { lean: 0.9, rest: 1, raise: 1, open: S.t > 1.9 ? 1 : 0, headPitch: -0.2 };
        if (!S.thrown && S.t > 1.98) {
          releaseDie();
          go(8);
        }
        break;
      case 8:
        // caindo: quando ele chega perto do teto da sala, corta para o olhar do jogador, que o vê bater no chão
        fovCine = 56;
        S.pose = { lean: 0.9, rest: 1, raise: 0.4, open: 1, headPitch: 0.6 };
        if (worldDie.position.y < sh.y + 1.4) {
          cineCam = null;
          const dw = worldDie.position;
          yaw = lookYaw(dw.x, dw.z);
          pitch = lookPitch(dw.x, dw.y, dw.z);
          fovCine = 0;
          topScribe?.setAlpha(0); // enquanto ninguém olha para cima, ele vai embora
          go(8.5);
        }
        break;
      case 9:
        // o dado parou no chão: o olhar volta lá para cima… e ele não está mais lá
        camTween = { y0: yaw, p0: pitch, y1: lookYaw(W.x, W.z), p1: lookPitch(W.x, W.y + 1.6, W.z + 0.05), t: 0, dur: 1.6 };
        go(9.5);
        break;
      case 9.5:
        fovCine = 44; // (o mesmo zoom leve, só com o olhar já lá em cima)
        if (S.t > 1.3) {
          dialogue.say([{ who: 'thought', text: T('Sumiu.', 'Gone.', 'Se fue.') }], { block: true, onEnd: () => go(10) });
          S.ph = 9.8;
        }
        break;
      case 10: {
        // de volta para a frente, com o olhar um pouco baixo: o dado caído aparece no meio da tela, um pouco mais perto (zoom leve: dá
        // para ver o rosto dormindo e o acordar; era 20°, mais de 3 vezes, e o Pedro achou demais)
        fovCine = 42;
        const dw = worldDie.position;
        camTween = { y0: yaw, p0: pitch, y1: lookYaw(dw.x, dw.z), p1: lookPitch(dw.x, dw.y + 0.05, dw.z), t: 0, dur: 1.6 };
        go(11);
        break;
      }
      case 11:
        // ainda na cena (faixas): o dado caído ACORDA (abre os olhos, se assusta, olha em volta, olha para o jogador) e só então fala;
        // quando ele termina, a cena acaba e aparece o "Pegar o dado"
        if (worldRosto) {
          const r = worldRosto.b;
          if (S.t > 0.5 && S.t - dt <= 0.5) r.setLook({ ex: 0, ey: 1, by: 0, closed: false }); // abre os olhos, devagar
          if (S.t > 0.8 && S.t - dt <= 0.8) r.setLook({ ex: 0, ey: 1, by: 1, closed: true }); // pisca
          if (S.t > 0.95 && S.t - dt <= 0.95) {
            r.setLook({ ex: 0, ey: -1, by: -3, closed: false }); // ACORDA: sobrancelhas lá em cima
            wakeHopV = 2.6;
            talkGlow = 0.6;
            sfx.play('put', 0.5);
          }
          if (S.t > 1.5 && S.t - dt <= 1.5) r.setLook({ ex: -4, ey: 0, by: -1, closed: false }); // olha para um lado
          if (S.t > 1.95 && S.t - dt <= 1.95) r.setLook({ ex: 4, ey: 0, by: -1, closed: false }); // e para o outro
          if (S.t > 2.4 && S.t - dt <= 2.4) r.setLook({ ex: 0, ey: 0, by: -2, closed: false }); // e para o jogador
        }
        if (S.t > (worldRosto ? 2.8 : 0.3)) {
          const ms = talkSeq([{ glyphs: ['eu', 'cair'] }, { glyphs: ['voce', 'ajudar', 'eu', 'perg'] }], { delay: 0 });
          go(11.5);
          S.t = -ms / 1000;
        }
        break;
      case 11.5:
        if (S.t > 0.1) {
          fovCine = 0;
          ui.setBars(false);
          scribeDrop = null;
          progress.set('caiu');
          S.done();
        }
        break;
    }
  };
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

  // O RESOLVIDO (DESIGN.md §79): a 1ª vez que uma sala de puzzle fica resolvida (Room.isSolved passa de falso a verdadeiro logo depois de
  // um som da própria sala: a peça final, a porta), toca a recompensa, uma vez por sala. O 'piece' espera o fim do quadro: se ele foi o
  // passo que resolveu, quem toca é o resolvido.
  const solvedWas: (boolean | undefined)[] = [];
  const solvedRang = new Set<number>();
  const solveWatch: number[] = []; // até quando (ms) a sala está sendo vigiada
  let heldPiece: number[] = [];

  const makeCtx = (idx: number): Ctx => {
    const pl = places[idx]; // (criado antes de a sala ser montada; buildWorld o põe no lugar depois)
    const lp = new THREE.Vector3();
    const gp = new THREE.Vector3();
    const gn = new THREE.Vector3();
    const aimO = new THREE.Vector3();
    const aimD = new THREE.Vector3();
    return {
      caption: (a, b, c) => caption(a, b, c),
      sfx: (n, key) => {
        if (n === 'spread') {
          sfx.play('ignite', 0.45);
          return;
        }
        solveWatch[idx] = performance.now() + 1200; // (a porta do Vestíbulo só conta como aberta ~0,3 s depois do som)
        if (n === 'piece') heldPiece.push(idx);
        else sfx.play(n, 1, key);
        // acender com o dado: ele queima. 1,5 s na 1ª vez de cada braseiro; depois só um instante (0,3 s)
        if (n === 'ignite') {
          // as fagulhas de quando o fogo pega (no dado, que está encostado no que acendeu)
          if (dieRoom === idx && (dieState === 'flying' || dieState === 'rest')) puffs.sparks(toW(idx, dieP, new THREE.Vector3()), 16);
          const first = key ? progress.firstBurn(`${idx}:${key}`) : true;
          startBurn(first);
          life.react('flinch');
          if (first && progress.has('fogo')) chatFn('burn'); // a 1ª de todas não tem medo: o dado comemora (sala 1)
        } else if (n === 'plate') {
          life.react('thump');
          chatFn('plate');
        } else if (n === 'door' || n === 'rise') {
          // a porta que abre solta o pó da verga (DESIGN.md §100)
          if (n === 'door' && rooms[idx]) {
            const e = exitOf(rooms[idx]);
            const dy = rooms[idx].exitDy ?? 0;
            const at = toW(idx, new THREE.Vector3(e.x, dy + 2.3, e.z));
            fallQ.push({ t: 0.25, at, n: 22, spread: 0.55, floor: at.y - 2.3 }, { t: 0.9, at: at.clone(), n: 12, spread: 0.55, floor: at.y - 2.3 });
          }
          // (o pilar que sobe soava como a porta; ganhou som próprio, mas o dado reage igual)
          life.react('perk');
          chatFn('door');
          saveIn = Math.min(saveIn, 1.4); // puzzle resolvido: salva quando a porta terminar de abrir
        } else if (n === 'error') {
          life.react('shake');
          if (configStore.get().vibration && window.matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(70); // (celular: vibra no erro)
        }
        else if (n === 'piece' || n === 'gem' || n === 'secret') {
          life.react('joy');
          saveIn = Math.min(saveIn, 1.2);
        }
        else if (n === 'burnout') life.react('sad');
      },
      player: {
        get pos() {
          return pl.toLocal(pos, lp);
        },
      },
      feetY: () => feetY - pl.pos.y,
      glyphLight: (i, n, at) => {
        pl.toWorld(at, gp);
        sfx.glyph(i, n, panOf(gp.x, gp.z));
      },
      // pegou uma gema (`at` = onde ela estava, local da sala): a cena da gema leva ela ao fundo do caderno (DESIGN.md §69)
      gem: (id, at, cap) => {
        life.react('joy');
        if (diary.hasGem(id)) return;
        const ndc = pl.toWorld(at, new THREE.Vector3()).project(camera);
        const first = progress.set('gema');
        gemFx.start(id, new THREE.Vector2(Math.max(-1.2, Math.min(1.2, ndc.x)), Math.max(-1.2, Math.min(1.2, ndc.y))), first, progress.has('caderno'), () => {
          if (cap) caption(cap[0], cap[1], cap[2]);
          saveIn = Math.min(saveIn, 0.5);
        });
      },
      altar: (o) => startAltar(idx, o),
      say: (lines, o) => dialogue.say(lines, o),
      seen: (id) => diary.markSeen(id, rooms[idx]?.name),
      milestone: (f) => {
        const fresh = progress.set(f);
        if (fresh) onMilestone(f);
        return fresh;
      },
      flag: (f) => progress.has(f),
      stage: () => progress.stage(),
      paused: () => busy(),
      have: () => ({ die: hasDie, chalk: hasChalk }),
      giveDie: (onDone) => {
        if (hasDie || dieState !== 'rest') {
          onDone?.();
          return;
        }
        pickup = onDone ?? (() => {});
        endWorldRosto(); // (o rosto do dado caído volta a ser a face de sempre: na mão, quem faz o rosto é o dado do HUD)
        recall(); // o dado caído voa até a mão
      },
      giveChalk: () => {
        if (hasChalk) return;
        hasChalk = true;
        progress.set('giz');
        soapKick = 1;
        sfx.play('catch');
        opts.onInventory?.({ die: hasDie, chalk: hasChalk });
      },
      dieGlow: (v) => {
        talkGlow = v;
      },
      dropDie: (onLanded) => {
        const sh = rooms[0].shaft;
        if (!sh) {
          onLanded();
          return;
        }
        startScribeDrop(onLanded);
      },
      pin: (on) => {
        pinned = on;
      },
      introGen: () => introGen,
      // o jogador volta ao começo desta sala (a sala NÃO recomeça; o dado volta para a mão): quem cai no fosso da Ponte de Frases
      toEntrance: () => {
        if (curRoom === idx) spawnIn(idx);
      },
      here: () => curRoom === idx,
      cutscene: (f) => {
        roomSkip = f ? { room: idx, f } : null; // (DESIGN.md §135: a cena da sala que se pula como a abertura)
      },
      dieCenter: (on) => {
        dieCineTarget = on ? 1 : 0;
        ui.setBars(on);
        if (on) {
          life.react('perk');
          camTween = { y0: yaw, p0: pitch, y1: yaw, p1: -0.04, t: 0, dur: 1.4 }; // os olhos sobem do chão: o dado fala de frente
        }
      },
      dieSay: (glyphs, o) => saySay(glyphs, o),
      dieLook: (p, secs = 3) => {
        forcedLook = { p: pl.toWorld(p, new THREE.Vector3()), until: performance.now() + secs * 1000 };
      },
      dieReact: (k) => life.react(k),
      aim: () => {
        camera.getWorldDirection(aimD);
        return { o: pl.toLocal(camera.position, aimO), d: pl.dirToLocal(aimD) };
      },
      dieTalk: (lines, o) => talkSeq(lines, o),
      freeze: (on) => {
        holds = Math.max(0, holds + (on ? 1 : -1));
      },
      blackout: (secs, onDark) => {
        // (enigmista, DESIGN.md §133.2) o escuro pedido por uma sala em que o jogador NÃO está: até hoje, sempre uma queda falsa (a sala vizinha
        // lendo o jogador nas coordenadas dela). O motor não o ignora (o `onDark` de muitas salas repõe o puzzle e solta o `falling`: sem ele, a
        // sala ficaria presa), só avisa no desenvolvimento; as quedas perguntam `ctx.here()` antes
        if (import.meta.env.DEV && curRoom !== idx) console.warn(`[escuro] ${rooms[idx]?.name} pediu o escuro com o jogador em ${rooms[curRoom]?.name}`); // i18n-ok
        darkQ = { secs, onDark };
      },
      dark: () => darkK,
      shake: (k, secs = 0.3, hold = 0) => {
        shakeK = k;
        shakeT = secs;
        shakeHold = Math.max(0, Math.min(1, hold));
      },
      lookAt: (p, dur = 0.9) => {
        camera.updateMatrixWorld();
        pl.toWorld(p, gp);
        const wx = gp.x - pos.x;
        const wy = gp.y - pos.y;
        const wz = gp.z - pos.z;
        const y1 = Math.atan2(-wx, -wz);
        const dy = Math.atan2(Math.sin(y1 - yaw), Math.cos(y1 - yaw)); // caminho mais curto
        camTween = { y0: yaw, p0: pitch, y1: yaw + dy, p1: clamp(Math.atan2(wy, Math.hypot(wx, wz)), -1.0, 1.0), t: 0, dur };
      },
      die: {
        get state() {
          return dieRoom === idx ? dieState : 'hand';
        },
        get face() {
          return thrownFace;
        },
        get thrown() {
          return dieThrown;
        },
        get pos() {
          return dieRoom === idx ? dieP : FAR;
        },
        get vel() {
          return dieV;
        },
        get R() {
          return R;
        },
      },
      chalk: {
        dotsOn: (o) =>
          chalk.dotsOn(o.id).map((d) => {
            pl.toLocal(gp.set(d.x, d.y, d.z));
            pl.dirToLocal(gn.set(d.nx, d.ny, d.nz));
            return { ...d, x: gp.x, y: gp.y, z: gp.z, nx: gn.x, ny: gn.y, nz: gn.z };
          }),
        clear: (o) => chalk.clearOn(o.id),
        get revision() {
          return chalk.revision;
        },
      },
    };
  };

  // a caixa de cada sala nas coordenadas DELA (para saber em que sala está um ponto: `roomAt`; e o mapa do caderno)
  const bounds: THREE.Box3[] = [];
  // AS GOTAS QUE SE VEEM (DESIGN.md §100): onde a sala diz que pinga (`ambience.drips`, que até aqui era só som), o motor acha o teto em cima
  // do ponto e põe a gota que cresce, cai e abre um anel numa pocinha. (Sem teto em cima, nada: é céu aberto.)
  const dripUpd: ((t: number) => void)[][] = [];
  let puddleMat: THREE.MeshBasicMaterial | null = null;
  const makeDrips = (room: Room) => {
    const out: ((t: number) => void)[] = [];
    const list = room.ambience?.drips;
    if (!list?.length) return out;
    room.group.updateMatrixWorld(true);
    const solid: THREE.Object3D[] = [];
    room.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !(Array.isArray(m.material) ? m.material[0] : m.material)?.transparent) solid.push(m);
    });
    const ray = new THREE.Raycaster();
    list.forEach((d, k) => {
      const fy = room.groundY(d.x, d.z, d.y);
      ray.set(new THREE.Vector3(d.x, fy + 0.5, d.z), new THREE.Vector3(0, 1, 0));
      ray.far = 16;
      const hit = ray.intersectObjects(solid, false)[0];
      if (!hit || hit.distance < 1.2) return;
      puddleMat ??= new THREE.MeshBasicMaterial({ map: puddleTexture(), transparent: true, opacity: 0.55, depthWrite: false, fog: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      const pud = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), puddleMat);
      pud.rotation.x = -Math.PI / 2;
      pud.rotation.z = k * 1.3;
      pud.position.set(d.x, fy + 0.012, d.z);
      pud.userData.noPlan = true;
      room.group.add(pud);
      out.push(drip(room.group, d.x, hit.point.y - 0.03, d.z, 2.3 + ((k * 0.7 + d.x * 0.13) % 1) * 1.6, fy));
    });
    return out;
  };
  const connectors: Connector[] = [];
  // AS PASSAGENS ENTRE SALAS VIZINHAS (DESIGN.md §106): a porta de saída de uma sala, o corredor e a entrada da seguinte, numa caixa. A sala
  // vizinha só se vê por ela; se a caixa está fora do campo de visão (ou além da névoa), a sala vizinha não é desenhada naquele quadro
  const portals: { a: number; b: number; box: THREE.Box3 }[] = [];
  // o corredor de ligação em que está um ponto (`y` = a altura dele: pés, ou o ponto da mira)
  const connectorAt = (p: THREE.Vector3, y = p.y): Connector | null => {
    for (const c of connectors) {
      if (y < c.y - 0.6 || y > c.y + 2.9) continue;
      for (const f of c.floors) if (p.x >= f[0] - 0.05 && p.x <= f[2] + 0.05 && p.z >= f[1] - 0.05 && p.z <= f[3] + 0.05) return c;
    }
    return null;
  };
  const buildWorld = () => {
    rooms.forEach((r) => {
      scene.remove(r.group);
      r.dispose();
    });
    rooms.length = 0;
    places.length = 0;
    bounds.length = 0;
    connectors.forEach((c) => {
      scene.remove(c.group);
      c.dispose();
    });
    connectors.length = 0;
    portals.length = 0;
    const bare = (n: string) => n.replace(/^Sala \d+ · /, '');
    const p0 = PLANTA_ON ? PLAN_ORIGIN : undefined;
    BUILDERS.forEach((build, i) => {
      const pl = new Place();
      places.push(pl);
      if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__salaMontando = i; // (testes: de que sala é cada tocha movida)
      const room = build(makeCtx(i));
      room.name = `Sala ${i + 1} · ${room.name.replace(/^Sala \d+ · /, '')}`; // numeração automática // i18n-ok (o nome da sala é o identificador dela; a tela traduz com roomTitle)
      dripUpd[i] = makeDrips(room);
      bounds.push(footprint(room)); // (a sala ainda está na origem, sem giro)
      // em fila: o corredor da porta de uma desemboca na entrada da próxima; salas que descem (fosso, banhos): a seguinte começa no nível
      // da porta de saída (também na planta: o andar de cada sala sai da anterior)
      if (i > 0) {
        const pv = places[i - 1];
        pl.set(0, 0, pv.pos.y + (rooms[i - 1].exitDy ?? 0) - (room.entranceY ?? 0), pv.pos.z + rooms[i - 1].doorZ - CORRIDOR - room.entranceZ);
      }
      const e = planPlace(bare(room.name));
      if (e && p0) pl.set(QUARTER[e.d] ?? 0, e.x - p0.x, pl.pos.y, e.z - p0.z); // (o Poço fica na origem: a abertura e a tela inicial contam com isso)
      else if (p0 && i > 0) {
        // FORA DA PLANTA (as salas do capítulo 2, até a planta dele existir: DESIGN.md §123): a sala segue reta a porta da anterior, com o mesmo
        // giro, a um corredor de distância (a porta da anterior, a direção dela, e a entrada desta no meio da parede da frente)
        const pv = places[i - 1];
        const ex = exitOf(rooms[i - 1]);
        const dW = pv.dirToWorld(new THREE.Vector3(ex.dx, 0, ex.dz));
        const q = (Math.round(Math.atan2(-dW.x, -dW.z) / (Math.PI / 2)) + 4) % 4; // (o giro em que o -z da sala nova aponta para fora da porta)
        const doorW = pv.toWorld(new THREE.Vector3(ex.x, 0, ex.z));
        const en = entryOf(room);
        const tmpP = new Place().set(q, 0, 0, 0);
        const enW = tmpP.toWorld(new THREE.Vector3(en.x, 0, en.z));
        pl.set(q, doorW.x + dW.x * CORRIDOR - enW.x, pl.pos.y, doorW.z + dW.z * CORRIDOR - enW.z);
      }
      pl.apply(room.group);
      if (!room.group.userData.ownShadows) applyShadowFlags(room.group);
      scene.add(room.group);
      rooms.push(room);
      lutFor(room.chapter ?? 1); // (a paleta do capítulo já fica pronta no carregamento: nada de engasgo ao cruzar de um capítulo para o outro)
    });
    // OS TÍTULOS DOS AUTOS (HISTORIA.md, parte D; story/autos.ts): uma palavra a giz no alto da entrada de cada sala de puzzle, pelo lado de
    // dentro, em cima do arco. Vai para o caderno quando o jogador a lê, como toda escrita. Numa sala baixa demais (o teto logo acima do arco),
    // a palavra desce até onde couber; se não couber nada, a sala fica sem. O Poço não tem entrada: o dele fica no teto, ao lado do furo.
    {
      const rc = new THREE.Raycaster();
      const up = new THREE.Vector3(0, 1, 0);
      const ceilAt = (room: Room, lx: number, ly: number, lz: number) => {
        room.group.updateMatrixWorld(true);
        rc.set(room.group.localToWorld(new THREE.Vector3(lx, ly, lz)), up);
        rc.far = 30;
        const meshes: THREE.Object3D[] = [];
        room.group.traverse((o) => {
          if ((o as THREE.Mesh).isMesh && !(o as THREE.Mesh & { isSprite?: boolean }).isSprite && o.visible) meshes.push(o);
        });
        const hit = rc.intersectObjects(meshes, false)[0]; // (só malhas: sprites e pontos não são teto)
        return hit ? ly + hit.distance : Infinity;
      };
      const AUTOS_SIDE: Record<string, number> = { 'A Lousa': 1.5 }; // metros para o lado, ao longo da parede da entrada
      rooms.forEach((room, i) => {
        const word = ROOM_AUTOS[bare(room.name)];
        if (!word || !room.inscriptions) return;
        if (i === 0 || !(room.entry || room.entranceZ !== undefined)) {
          // no teto, ao lado do primeiro furo, virado para baixo (lido de pé, olhando para cima)
          const hole = room.skyHoles?.[0];
          if (!hole) return;
          const [hx, hz] = [hole[0], hole[1] - 1.9];
          const cy = ceilAt(room, hx, 1.6, hz);
          if (!Number.isFinite(cy)) return;
          const g = new THREE.Group();
          g.position.set(hx, cy - 0.015, hz);
          g.rotation.set(Math.PI / 2, 0, 0);
          room.group.add(g);
          const ins = makeInscription(g, { words: [word], x: 0, y: 0, z: 0, nx: 0, nz: 1, size: 0.34, age: 0.2, seed: 901, chalk: true }, []);
          ins.center.set(hx, cy, hz);
          ins.chalk = ins.autos = true;
          room.inscriptions.push(ins);
          return;
        }
        const e0 = entryOf(room);
        // (a Lousa tem o nicho alto do 4º braseiro bem em cima do arco: o título vai para o lado, para não ficar atrás dele)
        const side = AUTOS_SIDE[bare(room.name)] ?? 0;
        const en = { ...e0, x: e0.x + e0.dz * side, z: e0.z - e0.dx * side };
        const y0 = room.entranceY ?? 0;
        const cy = ceilAt(room, en.x + en.dx * 0.6, y0 + 2.2, en.z + en.dz * 0.6);
        // (o arco da entrada acaba em ~2,95 m; a palavra fica logo acima, do tamanho que couber até o teto, no máximo 0,5 m)
        const size = Math.min(0.5, cy - 0.06 - (y0 + 3.0));
        if (size < 0.22) return; // (sem lugar em cima do arco)
        const y = y0 + 3.0 + size / 2;
        const ins = makeInscription(room.group, { words: [word], x: en.x + en.dx * 0.025, y, z: en.z + en.dz * 0.025, nx: en.dx, nz: en.dz, size, age: 0.2, seed: 900 + i, chalk: true }, []);
        ins.chalk = ins.autos = true;
        room.inscriptions.push(ins);
      });
    }
    // os corredores de ligação: da ponta do corredor da porta de cada sala até a entrada da seguinte (em fila, as duas coincidem e não há nada)
    for (let i = 0; i + 1 < rooms.length; i++) {
      const a = rooms[i];
      const b = rooms[i + 1];
      if (b.linkedEntry) continue; // (a entrada dela vem por uma ligação fora da fila, §136: o corredor é o da ligação, mais abaixo)
      const pa = places[i];
      const pb = places[i + 1];
      const ex = exitOf(a);
      const en = entryOf(b);
      const door = pa.xz(ex.x, ex.z);
      const da = pa.dirToWorld(new THREE.Vector3(ex.dx, 0, ex.dz));
      const end = corridorEnd(door, [Math.round(da.x), Math.round(da.z)]);
      const ent = pb.xz(en.x, en.z);
      const db = pb.dirToWorld(new THREE.Vector3(en.dx, 0, en.dz));
      {
        // a caixa da passagem: a porta de saída de A, a entrada de B (e o corredor, se houver), da altura do chão até o alto de uma porta
        const y0 = pa.pos.y + (a.exitDy ?? 0);
        const yb = pb.pos.y + (b.entranceY ?? 0);
        const box = new THREE.Box3(
          new THREE.Vector3(Math.min(door[0], ent[0]) - 1.6, Math.min(y0, yb) - 0.5, Math.min(door[1], ent[1]) - 1.6),
          new THREE.Vector3(Math.max(door[0], ent[0]) + 1.6, Math.max(y0, yb) + 4.2, Math.max(door[1], ent[1]) + 1.6),
        );
        portals.push({ a: i, b: i + 1, box });
      }
      // uma PONTE (plan.ts): o caminho passa pelos pontos dela (pela passarela da Biblioteca) antes de seguir até a entrada
      const pn = PONTES.find((p) => p.de === bare(a.name));
      if (pn && p0) {
        const via: XZ[] = pn.via.map(([x, z]) => [x - p0.x, z - p0.z]);
        const pts: XZ[] = [end];
        for (const v of via) if (Math.hypot(v[0] - pts[pts.length - 1][0], v[1] - pts[pts.length - 1][1]) > 0.05) pts.push(v);
        const last = pts[pts.length - 1];
        const prev = pts[pts.length - 2];
        const dl: XZ = [Math.sign(last[0] - prev[0]), Math.sign(last[1] - prev[1])];
        const tail = route(last, dl, ent, [Math.round(db.x), Math.round(db.z)], 0);
        pts.push(...tail.slice(1));
        // os trechos abertos: entre os pontos `aberto` da ponte
        const open = pts.slice(0, -1).map((p, k) => pn.aberto.some(([u, w]) => Math.hypot(p[0] - via[u][0], p[1] - via[u][1]) < 0.05 && Math.hypot(pts[k + 1][0] - via[w][0], pts[k + 1][1] - via[w][1]) < 0.05));
        const see = pn.ver.map((nm) => rooms.findIndex((r) => bare(r.name) === nm)).filter((k) => k >= 0);
        const c = buildConnector(i, i + 1, pts, pa.pos.y + (a.exitDy ?? 0), a.theme ?? 'crypt', { open, openW: pn.largura, see });
        applyShadowFlags(c.group);
        scene.add(c.group);
        connectors.push(c);
        portals[portals.length - 1].box.union(new THREE.Box3().setFromObject(c.group));
        continue;
      }
      if (Math.hypot(end[0] - ent[0], end[1] - ent[1]) < 0.05) continue;
      const pts: XZ[] = route(end, [Math.round(da.x), Math.round(da.z)], ent, [Math.round(db.x), Math.round(db.z)]);
      // (a sala da porta pode vestir o corredor dela: o corredor de carga do Poço de Carga, DESIGN.md §126.1)
      const dress = a.dressCorridor?.(pts, pa.pos.y + (a.exitDy ?? 0), (v) => pa.toLocal(v.clone()));
      const c = buildConnector(i, i + 1, pts, pa.pos.y + (a.exitDy ?? 0), a.theme ?? 'crypt', { dress });
      applyShadowFlags(c.group);
      scene.add(c.group);
      connectors.push(c);
      portals[portals.length - 1].box.union(new THREE.Box3().setFromObject(c.group));
    }
    // AS LIGAÇÕES FORA DA FILA (DESIGN.md §135; `Room.links`): a s9 e a Biblioteca se ligam nos dois andares (do patamar à porta nova do térreo, do
    // alto ao vão da passarela de cima). A ponta `own` é a dona do corredor; o corredor sai reto de onde a geometria de cada sala acaba (com até
    // 10 cm de desvio de lado, que a planta arredonda) e vira uma passagem (o motor desenha uma sala vista da outra e junta as paredes das duas)
    rooms.forEach((a, i) => {
      for (const la of a.links ?? []) {
        if (!la.own) continue;
        const j = rooms.findIndex((r, k) => k !== i && (r.links ?? []).some((l) => l.id === la.id));
        if (j < 0) continue;
        const lb = rooms[j].links!.find((l) => l.id === la.id)!;
        const s = places[i].xz(la.at.x, la.at.z);
        const e = places[j].xz(lb.at.x, lb.at.z);
        const da = places[i].dirToWorld(new THREE.Vector3(la.at.dx, 0, la.at.dz));
        const db = places[j].dirToWorld(new THREE.Vector3(-lb.at.dx, 0, -lb.at.dz));
        const dA: XZ = [Math.round(da.x), Math.round(da.z)];
        if (dA[0] !== 0 && Math.abs(e[1] - s[1]) < 0.1) e[1] = s[1];
        if (dA[1] !== 0 && Math.abs(e[0] - s[0]) < 0.1) e[0] = s[0];
        const pts = route(s, dA, e, [Math.round(db.x), Math.round(db.z)], 0);
        const y = places[i].pos.y + la.y;
        const c = buildConnector(i, j, pts, y, a.theme ?? 'crypt', { dress: la.dress?.(pts, y, (v) => places[i].toLocal(v.clone())) });
        applyShadowFlags(c.group);
        scene.add(c.group);
        connectors.push(c);
        const box = new THREE.Box3().setFromObject(c.group).expandByScalar(1.2);
        box.expandByPoint(new THREE.Vector3(s[0], y + 3, s[1])).expandByPoint(new THREE.Vector3(e[0], y + 3, e[1]));
        portals.push({ a: i, b: j, box });
      }
    });
    // AS SALAS VISTAS POR UMA ABERTURA (DESIGN.md §136.1; `Room.views`): só a passagem para o desenho (a grade do Arquivo Alto e a Balança lá
    // embaixo), sem corredor e sem caminho no mapa
    rooms.forEach((a, i) => {
      for (const v of a.views ?? []) {
        const j = rooms.findIndex((r, k) => k !== i && bare(r.name) === v.room);
        if (j < 0) continue;
        const [x0, y0, z0, x1, y1, z1] = v.box;
        const box = new THREE.Box3();
        for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) {
          const [wx, wz] = places[i].xz(x, z);
          box.expandByPoint(new THREE.Vector3(wx, places[i].pos.y + y0, wz)).expandByPoint(new THREE.Vector3(wx, places[i].pos.y + y1, wz));
        }
        portals.push({ a: i, b: j, box });
      }
    });
  };
  // O MAPA DO CADERNO SAI DO 3D (DESIGN.md §73): cada sala é a caixa dela, no lugar dela; cada corredor, o caminho dele (da porta até a
  // entrada da próxima). Deitado nas duas páginas: o norte do mundo (-z) fica para a direita e o oeste (-x) em cima. QUATRO andares (a planta
  // do capítulo 2, DESIGN.md §125): o 2º andar (de +5 m para cima), o térreo (com o claustro, 2,5 m acima; o corte desce a -3,5 m para A Placa,
  // a -3,9, sair dele), o subsolo (até -11 m) e o subsolo fundo; o fosso, a escadaria e o Poço de Carga aparecem em mais de um. Só aparecem as
  // abas que têm sala. Os índices ficam os de antes (T 0, S 1; os novos depois: F 2, 2º 3), porque os riscos do jogador guardam o índice.
  function realWorld(): World {
    const KEYS = ['T', 'S', 'F', '2'];
    const HIGH = [3, 0, 1, 2]; // (a ordem das abas, de cima para baixo no prédio)
    const flOf = (y: number) => (y >= 5 ? 3 : y >= -3.5 ? 0 : y >= -11 ? 1 : 2);
    const rects = rooms.map((_, i) => {
      const b = bounds[i];
      const [ax, az] = places[i].xz(b.min.x, b.min.z);
      const [bx, bz] = places[i].xz(b.max.x, b.max.z);
      return [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)];
    });
    const paths: { a: number; b: number; pts: XZ[]; y: number }[] = [];
    for (let i = 0; i + 1 < rooms.length; i++) {
      if (rooms[i + 1].linkedEntry) continue; // (§136: o caminho até ela é o da ligação, que entra abaixo)
      const ex = exitOf(rooms[i]);
      const en = entryOf(rooms[i + 1]);
      const door = places[i].xz(ex.x, ex.z);
      const ent = places[i + 1].xz(en.x, en.z);
      const c = connectors.find((x) => x.from === i);
      paths.push({ a: i, b: i + 1, pts: c ? [door, ...c.pts] : [door, ent], y: places[i].pos.y + (rooms[i].exitDy ?? 0) });
    }
    for (const c of connectors) if (Math.abs(c.to - c.from) !== 1) paths.push({ a: c.from, b: c.to, pts: c.pts, y: c.y }); // (as ligações fora da fila, §135)
    let u0 = Infinity;
    let u1 = -Infinity;
    let v0 = Infinity;
    let v1 = -Infinity;
    for (const [x0, z0, x1, z1] of rects) {
      u0 = Math.min(u0, -z1);
      u1 = Math.max(u1, -z0);
      v0 = Math.min(v0, x0);
      v1 = Math.max(v1, x1);
    }
    const s = Math.min((MAP_AREA.w - 8) / (u1 - u0), (MAP_AREA.h - 6) / (v1 - v0));
    const U = (z: number) => (-z - u0) * s;
    const V = (x: number) => (x - v0) * s;
    const mrooms: MapRoom[] = rooms.map((r, i) => {
      const [x0, z0, x1, z1] = rects[i];
      const y = places[i].pos.y;
      const fl = [...new Set([y, y + (r.entranceY ?? 0), y + (r.exitDy ?? 0)].map(flOf))].sort();
      // a forma de verdade (salas que não são um retângulo): cada retângulo da sala, no mundo e no mapa
      const parts = r.mapRects?.map((q) => {
        const [ax, az] = places[i].xz(q[0], q[1]);
        const [bx, bz] = places[i].xz(q[2], q[3]);
        return { x: U(Math.max(az, bz)), y: V(Math.min(ax, bx)), w: Math.abs(bz - az) * s, h: Math.abs(bx - ax) * s };
      });
      // os furos de luz do teto (DESIGN.md §73, passo 4): o mapa marca cada um, e os de um grupo de salas formam uma face do dado
      const holes = r.skyHoles?.map(([hx, hz]) => {
        const [wx, wz] = places[i].xz(hx, hz);
        return { x: U(wz), y: V(wx) };
      });
      return { key: shortRoom(r.name), floor: fl[0], floors: fl.length > 1 ? fl : undefined, x: U(z1), y: V(x0), w: (z1 - z0) * s, h: (x1 - x0) * s, parts, holes };
    });
    const links: MapLink[] = paths.map((p) => ({ a: shortRoom(rooms[p.a].name), b: shortRoom(rooms[p.b].name), path: [], floor: flOf(p.y), pts: p.pts.map(([x, z]) => [U(z), V(x)] as [number, number]) }));
    const used = new Set(mrooms.flatMap((r) => r.floors ?? [r.floor]));
    used.add(0);
    const tabs = HIGH.filter((f) => used.has(f));
    // o poço de cada furo: nas abas que têm sala e ficam ACIMA do andar mais alto da sala do furo (ele sobe livre até o céu: a planta confere)
    const shafts = mrooms.flatMap((r) => {
      const top = Math.min(...(r.floors ?? [r.floor]).map((f) => HIGH.indexOf(f)));
      const above = tabs.filter((f) => HIGH.indexOf(f) < top);
      return above.length ? (r.holes ?? []).map((h) => ({ key: r.key, x: h.x, y: h.y, floors: above })) : [];
    });
    return { floors: KEYS.slice(0, Math.max(...tabs) + 1), tabs, shafts, cols: 0, rows: 0, rooms: mrooms, links, px: { pw: Math.ceil((u1 - u0) * s), ph: Math.ceil((v1 - v0) * s) } };
  }
  // a porta e a entrada de uma sala (nas coordenadas dela): as que ela declarou, ou as de sempre (meio do fundo, meio da frente)
  function exitOf(r: Room) {
    return r.exit ?? { x: 0, z: r.doorZ, dx: 0, dz: -1 };
  }
  function entryOf(r: Room) {
    return r.entry ?? { x: 0, z: r.entranceZ, dx: 0, dz: -1 };
  }
  // o corredor que a própria sala faz atrás da porta (nas coordenadas dela), de `d0` a `d1` metros da parede, com `w` de folga de cada lado
  function inExitCorridor(r: Room, p: THREE.Vector3, d0 = 0, d1 = CORRIDOR, w = 0.1) {
    const e = exitOf(r);
    const along = (p.x - e.x) * e.dx + (p.z - e.z) * e.dz; // para fora
    const side = Math.abs((p.x - e.x) * e.dz - (p.z - e.z) * e.dx);
    return along >= d0 && along <= d1 && side <= DW + w;
  }
  // a planta de uma sala (nas coordenadas dela): a caixa do que é dela, sem o pátio lá fora do Poço, os céus e os corredores da porta e da entrada
  function footprint(r: Room) {
    const box = new THREE.Box3();
    const b = new THREE.Box3();
    r.group.updateMatrixWorld(true);
    r.group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || !m.geometry || m.userData.corridor || m.userData.noPlan) return;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      b.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld);
      const c = b.getCenter(wtmp);
      const sx = b.max.x - b.min.x;
      const sz = b.max.z - b.min.z;
      if (c.y > 14 || c.y < -12 || sx > 60 || sz > 80) return;
      if (c.z < r.doorZ - 0.6 || c.z > r.entranceZ + 0.6) return;
      box.union(b);
    });
    if (box.isEmpty()) box.set(new THREE.Vector3(-3, 0, r.doorZ), new THREE.Vector3(3, 4, r.entranceZ));
    return box;
  }

  // SOMBRAS EM TODA SALA (DESIGN.md §64): tudo que é sólido recebe sombra; projeta o que tem volume (caixas, colunas, pedestais, objetos);
  // não projetam os planos (paredes antigas, chão, decalques, escritas), o que é transparente ou "aceso" (MeshBasic) e o que pediu `noShadow`
  function applyShadowFlags(g: THREE.Object3D) {
    const FLAT = new Set(['PlaneGeometry', 'ShapeGeometry', 'CircleGeometry', 'RingGeometry']);
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
      if (!mat || mat.transparent || (mat as THREE.MeshBasicMaterial).isMeshBasicMaterial || (mat as THREE.ShaderMaterial).isShaderMaterial) return;
      m.receiveShadow = true;
      if (!FLAT.has(m.geometry.type) && !m.userData.noShadow) m.castShadow = true;
    });
  }
  // em que sala está um ponto do mundo (o corredor da porta pertence à sala da porta). Pela caixa da sala nas coordenadas dela: entre a
  // entrada e o fim do corredor da porta, e dentro da largura e da altura dela (`feet` = a altura dos pés; há salas umas por cima das outras,
  // DESIGN.md §73). Duas salas no mesmo ponto: fica a do jogador. Fora de todas: a mais perto.
  const rA = new THREE.Vector3();
  // (duas salas no mesmo ponto: fica a do jogador e, depois dela, uma VIZINHA dela, que é para onde ele pode ter andado. As salas do capítulo 2,
  // fora da planta, passam por baixo de salas do capítulo 1 que não são vizinhas: a Galeria, a Sombra; DESIGN.md §123.1)
  const near = (i: number) => (i === curRoom ? 2 : Math.abs(i - curRoom) === 1 ? 1 : 0);
  const roomAt = (p: THREE.Vector3, feet = p.y) => {
    const cn = connectorAt(p, feet + 0.1);
    if (cn) return cn.from; // (o corredor de ligação é a saída da sala da porta)
    let hit = -1;
    let loose = -1;
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      toL(i, p, rA);
      const b = bounds[i];
      const fy = feet - places[i].pos.y;
      if (fy < b.min.y - 2 || fy > b.max.y + 1) continue;
      // o corredor da porta (em qualquer parede) é da sala
      if (inExitCorridor(r, rA)) {
        if (hit < 0 || near(i) > near(hit)) hit = i;
        continue;
      }
      // a sala: entre a frente e o fundo (com o corredor, se a porta é no fundo); dos lados, a caixa dela
      const zLo = exitOf(r).dz === -1 ? r.doorZ - CORRIDOR : r.doorZ - 0.3;
      if (rA.z > r.entranceZ || rA.z <= zLo) continue;
      if (loose < 0 || near(i) > near(loose)) loose = i;
      if (rA.x < b.min.x - 1 || rA.x > b.max.x + 1) continue;
      if (hit < 0 || near(i) > near(hit)) hit = i;
    }
    if (hit >= 0) return hit;
    if (loose >= 0) return loose;
    let best = 0;
    let bd = Infinity;
    for (let i = 0; i < rooms.length; i++) {
      toL(i, p, rA);
      const b = bounds[i];
      const d = Math.hypot(Math.max(b.min.x - rA.x, 0, rA.x - b.max.x), Math.max(b.min.z - rA.z, 0, rA.z - b.max.z), Math.max(b.min.y - rA.y, 0, rA.y - b.max.y));
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    return best;
  };
  // Só as salas vizinhas são desenhadas/atualizadas. As LUZES continuam acesas (se o número de
  // luzes mudasse, o three recompilaria o shader e daria um tranco); só as malhas vão pra
  // uma camada que a câmera não enxerga.
  let surfCache: THREE.Object3D[] = [];
  const activeRooms = new Set<number>();
  // AS POSIÇÕES DAS PEÇAS (DESIGN.md §106): o Three.js recalculava, todo quadro, a posição de cada peça das 24 salas (~8 mil objetos, quase
  // 2 ms por quadro num PC, o triplo num celular), mesmo das salas longe. Agora a cena calcula tudo uma vez ao montar o mundo e, depois, a
  // cada quadro, só a parte geral e as salas ativas; as outras ficam paradas (nada nelas se mexe; quando uma volta a ficar ativa, o que
  // mudou se recalcula sozinho)
  const idleGroups = new Set<THREE.Object3D>();
  const updateWorld = () => {
    for (const ch of scene.children) if (!idleGroups.has(ch)) ch.updateMatrixWorld();
  };
  const setLayer = (g: THREE.Object3D, layer: number) =>
    g.traverse((o) => {
      if ((o as THREE.Mesh).isMesh || (o as THREE.Sprite).isSprite || (o as THREE.Points).isPoints) o.layers.set(layer);
    });
  // as salas vizinhas CORTADAS (a passagem fora da vista, §106): iam para `visible = false`, e com elas as luzes de verdade da sala (a lua do
  // Vestíbulo, a chama do nicho da Lousa); o número de luzes mudava e o three remontava TODOS os materiais na hora, no meio do jogo
  // (DESIGN.md §144). Agora só as malhas vão para uma camada que a câmera não vê (2); a sala e as luzes dela ficam
  const culledRooms = new Set<number>();
  const setCulled = (i: number, hide: boolean) => {
    const g = rooms[i].group;
    if (!g.visible) g.visible = true;
    if (hide === culledRooms.has(i)) return;
    if (hide) culledRooms.add(i);
    else culledRooms.delete(i);
    setLayer(g, hide ? 2 : 0);
  };
  const applyActive = () => {
    activeRooms.clear();
    surfCache = [];
    for (let i = Math.max(0, curRoom - 1); i <= Math.min(rooms.length - 1, curRoom + 1); i++) {
      // (DESIGN.md §138) a vizinha da lista SEM passagem não conta: entre uma sala de entrada ligada (`linkedEntry`, o Arquivo Alto) e a anterior
      // (a s9) não há corredor da fila; ativa, a s9 era desenhada o tempo todo do Arquivo e as lamparinas dela tomavam luzes reais da sala (e
      // a iluminavam através da parede). Se elas se ligam por outro caminho, as `portals` abaixo as põem de volta
      if ((i === curRoom - 1 && rooms[curRoom].linkedEntry) || (i === curRoom + 1 && rooms[i].linkedEntry)) continue;
      activeRooms.add(i);
    }
    // (DESIGN.md §135) e as ligadas por uma passagem fora da fila (a s9 e a Biblioteca); as da fila já entraram acima
    for (const pt of portals) if (pt.a === curRoom || pt.b === curRoom) activeRooms.add(pt.a === curRoom ? pt.b : pt.a);
    // (e as salas que se veem de um caminho especial: a Biblioteca, da passarela)
    for (const c of connectors) if (c.from === curRoom) for (const k of c.see) activeRooms.add(k);
    activeRooms.forEach((i) => surfCache.push(...rooms[i].surfaces));
    rooms.forEach((r, i) => setLayer(r.group, activeRooms.has(i) ? 0 : 1));
    culledRooms.clear(); // (as ativas voltaram para a camada 0: o corte abaixo recomeça do zero)
    connectors.forEach((c) => setLayer(c.group, activeRooms.has(c.from) || activeRooms.has(c.to) ? 0 : 1));
    // (as salas que não estão sendo desenhadas nem rodando não recalculam a posição das peças a cada quadro: ver `updateWorld`)
    idleGroups.clear();
    rooms.forEach((r, i) => !activeRooms.has(i) && idleGroups.add(r.group));
    connectors.forEach((c) => !(activeRooms.has(c.from) || activeRooms.has(c.to)) && idleGroups.add(c.group));
  };
  const nearSurfaces = () => surfCache;

  // ── O MOTOR DE LUZ (DESIGN.md §64): luzes reais emprestadas às chamas mais relevantes (perto e fortes). Toda chama perto do jogador acende
  // o próprio pedaço da sala; as mais perto ganham SOMBRA de verdade (mapa pequeno, filtro duro, combina com o pixel); as longe ficam com um
  // brilho barato na parede (o kit apaga esse brilho quando a luz de verdade chega: `Emitter.lit`). Quantas luzes e sombras: a qualidade escolhe.
  // O número de luzes só muda quando a qualidade muda (assim os shaders não recompilam ao trocar de sala).
  interface Slot {
    light: THREE.PointLight;
    em: Emitter | null;
    room: number;
    w: number;
    leaving: boolean;
  }
  const BUDGET: Record<string, { pool: number }> = {
    alta: { pool: 12 },
    media: { pool: 10 },
    baixa: { pool: 6 },
  };
  // AS SOMBRAS (Configurações → Imagem → Sombras; DESIGN.md §66): quantas chamas fazem sombra, o tamanho do mapa (nitidez), a borda (suave =
  // PCF, que o pontilhado do pós-processo transforma numa penumbra de pixel; dura = o filtro básico) e o mapa da luz principal da sala
  // (a fresta da lua, a chama do nicho). `perFrame`: quantos mapas podem ser refeitos por quadro quando o jogador se mexe.
  // `ao`: a força da oclusão de ambiente no pós-processo (os cantos e o pé dos objetos mais escuros; barata, porque a imagem é pequena)
  const SHADOWS: Record<string, { n: number; size: number; pcf: boolean; radius: number; room: number; perFrame: number; ao: number }> = {
    altas: { n: 4, size: 512, pcf: true, radius: 2.5, room: 1024, perFrame: 2, ao: 1 },
    medias: { n: 2, size: 256, pcf: true, radius: 1.6, room: 512, perFrame: 1, ao: 0.85 },
    baixas: { n: 1, size: 256, pcf: false, radius: 1, room: 0, perFrame: 1, ao: 0.7 },
    desligadas: { n: 0, size: 256, pcf: false, radius: 1, room: 0, perFrame: 0, ao: 0 },
  };
  let budget = BUDGET.alta;
  let shadowCfg = SHADOWS.altas;
  let POOL = budget.pool;
  let SHADOW_POOL = shadowCfg.n;
  let slots: Slot[] = [];
  let sslots: (Slot & { fresh: boolean; lastBody: THREE.Vector3; lastDie: THREE.Vector3 })[] = [];
  const buildLightPools = (q: string, sh: string) => {
    budget = BUDGET[q] ?? BUDGET.alta;
    shadowCfg = SHADOWS[sh] ?? SHADOWS.altas;
    POOL = budget.pool;
    SHADOW_POOL = shadowCfg.n;
    const type = shadowCfg.pcf ? THREE.PCFShadowMap : THREE.BasicShadowMap;
    if (renderer.shadowMap.type !== type) {
      renderer.shadowMap.type = type;
      scene.traverse((o) => {
        const m = (o as THREE.Mesh).material;
        if (m) for (const x of Array.isArray(m) ? m : [m]) x.needsUpdate = true;
      });
    }
    for (const sl of [...slots, ...sslots]) {
      scene.remove(sl.light);
      sl.light.dispose();
    }
    slots = Array.from({ length: POOL }, () => {
      const light = new THREE.PointLight(0xffffff, 0, 0, 2);
      scene.add(light);
      return { light, em: null, room: 0, w: 0, leaving: false };
    });
    sslots = Array.from({ length: SHADOW_POOL }, () => {
      const light = new THREE.PointLight(0xffffff, 0, 0, 2);
      light.castShadow = true;
      light.shadow.mapSize.set(shadowCfg.size, shadowCfg.size);
      light.shadow.radius = shadowCfg.radius;
      light.shadow.camera.near = 0.08;
      light.shadow.camera.far = 12;
      // (mapa maior: menos desvio, e a sombra encosta no objeto em vez de "descolar" do pé dele)
      light.shadow.bias = shadowCfg.size >= 512 ? -0.003 : -0.006;
      light.shadow.normalBias = shadowCfg.size >= 512 ? 0.012 : 0.02;
      light.shadow.autoUpdate = false;
      scene.add(light);
      return { light, em: null, room: 0, w: 0, leaving: false, fresh: false, lastBody: new THREE.Vector3(), lastDie: new THREE.Vector3() };
    });
  };
  buildLightPools(configStore.get().quality, configStore.get().shadows);
  let shadowTurn = 0;
  let shadowsDirty = false;
  let lightTick = 0;
  const wp = new THREE.Vector3();
  const updateLights = (dt: number) => {
    lightTick -= dt;
    if (lightTick <= 0) {
      lightTick = 0.1;
      const cand: { e: Emitter; room: number; score: number }[] = [];
      activeRooms.forEach((i) => {
        for (const e of rooms[i].emitters) {
          if (e.intensity < 0.5) continue;
          toW(i, e.pos, wp);
          cand.push({ e, room: i, score: e.intensity / (1 + wp.distanceToSquared(camera.position)) });
        }
      });
      cand.sort((p, q) => q.score - p.score);
      // as chamas marcadas mais fortes vão para as luzes com sombra; as outras (e todas, sem sombras) para o pool comum
      const shadowTop = SHADOW_POOL > 0 ? cand.filter((c) => c.e.shadow).slice(0, SHADOW_POOL) : [];
      sslots.forEach((sl) => {
        if (sl.em && !shadowTop.some((c) => c.e === sl.em)) sl.leaving = true;
      });
      for (const c of shadowTop) {
        const had = sslots.find((sl) => sl.em === c.e);
        if (had) {
          had.leaving = false;
          continue;
        }
        const free = sslots.find((sl) => !sl.em);
        if (free) {
          free.em = c.e;
          free.room = c.room;
          free.w = 0;
          free.leaving = false;
          free.fresh = true;
        }
      }
      const top = cand.filter((c) => !shadowTop.includes(c)).slice(0, POOL);
      slots.forEach((sl) => {
        if (sl.em && !top.some((c) => c.e === sl.em)) sl.leaving = true; // saiu do top: apaga aos poucos
      });
      for (const c of top) {
        if (slots.some((sl) => sl.em === c.e)) continue;
        const free = slots.find((sl) => !sl.em);
        if (free) {
          free.em = c.e;
          free.room = c.room;
          free.w = 0;
          free.leaving = false;
        }
      }
    }
    let fireNear = 0;
    let panSum = 0;
    let kSum = 0;
    // o fogo que se ouve: só as luzes de FOGO (laranja: braseiros, tochas, panos, canaletas) crepitam; céu, porta e a luz mágica das frases não
    const hearFire = (sl: Slot) => {
      const c = sl.em!.color;
      if (((c >> 16) & 255) < 0xf0 || ((c >> 8) & 255) > 0xa8) return;
      const k = sl.w * Math.min(1, sl.em!.intensity / (40 * (1 + 0.12 * sl.light.position.distanceToSquared(camera.position))));
      fireNear = Math.max(fireNear, k);
      // o lado do som: a média dos fogos, pesada pelo quanto cada um se ouve (dois iguais, um de cada lado, soam no meio)
      panSum += k * k * panOf(sl.light.position.x, sl.light.position.z);
      kSum += k * k;
    };
    lightEnv.scale = lightScale();
    // quanto cada chama já tem de luz de verdade (o kit esconde o brilho falso dela na mesma medida)
    activeRooms.forEach((i) => {
      for (const e of rooms[i].emitters) e.lit = 0;
    });
    for (const sl of slots) {
      if (!sl.em) {
        sl.light.intensity = 0;
        continue;
      }
      sl.w += (sl.leaving ? -1 : 1) * dt * 7;
      if (sl.leaving && sl.w <= 0) {
        sl.em = null;
        sl.w = 0;
        sl.light.intensity = 0;
        continue;
      }
      sl.w = Math.min(1, sl.w);
      toW(sl.room, wp.copy(sl.em.pos).add(sl.em.jit), sl.light.position);
      sl.light.color.setHex(sl.em.color);
      sl.light.distance = sl.em.range;
      sl.light.intensity = sl.em.intensity * sl.w * lightScale();
      sl.em.lit = Math.max(sl.em.lit, sl.w);
      hearFire(sl);
    }
    // as luzes com sombra: só se movem (o tremor da chama) quando o mapa delas é refeito, para a sombra nunca "descolar" da luz.
    // Rodízio: `perFrame` mapas por quadro (os recém-chegados na hora)
    const turn0 = shadowTurn;
    shadowTurn = SHADOW_POOL ? (shadowTurn + shadowCfg.perFrame) % SHADOW_POOL : 0;
    shadowsDirty = false;
    sslots.forEach((sl, k) => {
      if (!sl.em) {
        sl.light.intensity = 0;
        return;
      }
      sl.w += (sl.leaving ? -1 : 1) * dt * 5;
      if (sl.leaving && sl.w <= 0) {
        sl.em = null;
        sl.w = 0;
        sl.light.intensity = 0;
        return;
      }
      sl.w = Math.min(1, sl.w);
      // o mapa da sombra só é refeito quando precisa: luz recém-chegada, ou o jogador/o dado se mexeram perto dela (parado, custo zero)
      toW(sl.room, sl.em.pos, sl.light.position);
      const near = sl.light.position.distanceToSquared(body.position) < 100 || sl.light.position.distanceToSquared(worldDie.position) < 100;
      const moved = near && (sl.lastBody.distanceToSquared(body.position) > 0.0025 || sl.lastDie.distanceToSquared(worldDie.position) > 0.0025);
      if (sl.fresh || (moved && (k - turn0 + SHADOW_POOL) % SHADOW_POOL < shadowCfg.perFrame)) {
        sl.light.shadow.needsUpdate = true;
        sl.fresh = false;
        sl.lastBody.copy(body.position);
        sl.lastDie.copy(worldDie.position);
        shadowsDirty = true;
      }
      sl.light.color.setHex(sl.em.color);
      sl.light.distance = sl.em.range;
      sl.light.intensity = sl.em.intensity * sl.w * lightScale();
      sl.em.lit = Math.max(sl.em.lit, sl.w);
      hearFire(sl);
    });
    sfx.fire(fireNear * lightScale(), kSum > 0 ? panSum / kSum : 0); // (no escuro da Casa o fogo também cala)
  };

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

  // Olhar para uma inscrição por um instante manda os símbolos dela para o diário (como "avistados").
  const lookDir = new THREE.Vector3();
  const toIns = new THREE.Vector3();
  const autosAt = new THREE.Vector3();
  // AS ANOTAÇÕES JUNTO DOS SÍMBOLOS (DESIGN.md §101; story/reading.ts):
  //  · a escrita que o jogador está LENDO agora (olhando de frente, a menos de 6 m): abrir o caderno nesse instante faz a cópia dela;
  //  · a palavra sob a MIRA (raio do centro da tela, a menos de 5 m, parada ~0,3 s): a anotação só dela, numa etiqueta;
  //  · com a opção ligada, a escrita olhada por ~0,8 s sobe numa tira de papel com as anotações (se alguma palavra dela tiver anotação).
  // Nada disto vale para escrita escondida (`hidden`), nem durante conversa, cena ou caderno.
  const noteRay = new THREE.Raycaster();
  const noteCenter = new THREE.Vector2(0, 0);
  let noteTick = 0;
  let aimId: string | null = null;
  let aimHold = 0;
  let lookKey = '';
  let lookHold = 0;
  // as palavras de uma escrita como o jogador as VÊ: a lacuna vira '' (um ▢ vazio na cópia e na tira, nunca preenchido com o que está aceso).
  // Com alguma palavra escondida (a que o pano da sala 10 cobre; uma escrita que ainda está aparecendo), a escrita não vale: ele não está
  // lendo a pedra (o pano tem a sua própria escrita, a bordada)
  const seenWords = (ins: Inscription): string[] | null => {
    if (!ins.panels.length) return ins.words.length ? [...ins.words] : null;
    if (ins.panels.some((p) => p.id && !p.mesh.visible)) return null;
    const w = ins.panels.map((p) => p.id ?? '');
    return w.some(Boolean) ? w : null;
  };
  // o que TAPA a vista (paredes, colunas, panos; não as chamas, a poeira, os feixes nem as próprias escritas), por sala, refeito a cada 2 s
  const occCache = new Map<number, { t: number; list: THREE.Mesh[] }>();
  const panelSet = new Set<THREE.Object3D>();
  const occluders = (ri: number, now: number) => {
    const c = occCache.get(ri);
    if (c && now - c.t < 2) return c.list;
    panelSet.clear();
    for (const i of activeRooms) for (const ins of rooms[i].inscriptions ?? []) for (const p of ins.panels) panelSet.add(p.mesh);
    const list: THREE.Mesh[] = [];
    rooms[ri].group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh || panelSet.has(m)) return;
      const mt = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material | undefined;
      // (o opaco tapa; o recorte com alphaTest que escreve profundidade, como o pano, também; decalques e brilhos colados na parede, não)
      if (mt && (!mt.transparent || (mt.alphaTest > 0 && mt.depthWrite))) list.push(m);
    });
    occCache.set(ri, { t: now, list });
    return list;
  };
  const occRay = new THREE.Raycaster();
  const occStart = new THREE.Vector3();
  // algo sólido entre a câmera e o ponto `at` (mundo), a `d` metros? (o raio para 25 cm antes: o que está colado na parede não conta)
  const blocked = (ri: number, at: THREE.Vector3, d: number, now: number) => {
    occStart.copy(at).sub(camera.position).divideScalar(d);
    occRay.set(camera.position, occStart);
    occRay.far = Math.max(0.05, d - 0.25);
    const list = occluders(ri, now).filter((m) => m.visible);
    return occRay.intersectObjects(list, false).length > 0;
  };
  const readNotes = (dt: number, canRead: boolean) => {
    if (!canRead || mode !== 'play') {
      if (aimNoteStore.get()) aimNoteStore.set(null);
      if (lookingStore.get()) lookingStore.set(null);
      aimId = null;
      lookKey = '';
      return;
    }
    noteTick -= dt;
    if (noteTick > 0) return;
    const step = 0.1;
    noteTick = step;
    // a escrita lida: a mais de frente, dentro do cone do olhar, à vista (nada sólido no meio) e sem palavra escondida
    const now = performance.now() / 1000;
    const cands: { ins: Inscription; room: number; dot: number; d: number; words: string[] }[] = [];
    for (const i of activeRooms)
      for (const ins of rooms[i].inscriptions ?? []) {
        if (ins.hidden || !ins.words.length) continue;
        toW(i, ins.center, toIns).sub(camera.position);
        const d = toIns.length();
        if (d > 6) continue;
        toIns.divideScalar(d);
        const dot = lookDir.dot(toIns);
        if (dot <= 0.93 || toIns.dot(nrmW(i, ins.normal)) >= -0.2) continue;
        const words = seenWords(ins);
        if (words) cands.push({ ins, room: i, dot, d, words });
      }
    cands.sort((a, b) => b.dot - a.dot);
    const best = cands.find((c) => !blocked(c.room, toW(c.room, c.ins.center, toIns), c.d, now)) ?? null;
    if (best)
      readingStore.set({ lines: [best.words], from: 'parede', room: rooms[best.room].name, t: performance.now(), chalk: !!best.ins.chalk || undefined });
    // a tira (opção): a mesma escrita por ~0,8 s, e só se alguma palavra tem anotação
    const key = best ? `${best.room}:${best.ins.center.x.toFixed(2)}:${best.ins.center.y.toFixed(2)}:${best.ins.center.z.toFixed(2)}` : '';
    // (os tempos contam no RELÓGIO, não em passos: num aparelho lento os passos de 0,1 s demoram mais)
    if (key !== lookKey) {
      lookKey = key;
      lookHold = now;
      if (lookingStore.get()) lookingStore.set(null);
    } else if (best) {
      const want = configStore.get().glyphNotes && now - lookHold >= 0.8 && best.words.some((w) => w && shortNote(w));
      const cur = lookingStore.get();
      if (want && cur?.key !== key) lookingStore.set({ words: best.words, key, chalk: !!best.ins.chalk || undefined });
      else if (!want && cur) lookingStore.set(null);
    }
    // a palavra sob a mira
    noteRay.setFromCamera(noteCenter, camera);
    noteRay.far = 5;
    // (o raio testa as palavras E o que tapa a vista: só vale a palavra que é o PRIMEIRO acerto; uma palavra atrás de uma coluna não aparece)
    const targets: THREE.Object3D[] = [];
    const byMesh = new Map<THREE.Object3D, string>();
    for (const i of activeRooms) {
      for (const ins of rooms[i].inscriptions ?? []) {
        if (ins.hidden) continue;
        for (const p of ins.panels)
          if (p.id && p.mesh.visible) {
            targets.push(p.mesh);
            byMesh.set(p.mesh, p.id);
          }
      }
      if (targets.length) for (const m of occluders(i, now)) if (m.visible) targets.push(m);
    }
    const hits = byMesh.size ? noteRay.intersectObjects(targets, false) : [];
    const ph = hits.find((h) => byMesh.has(h.object));
    // (uma palavra rente à superfície dela empata com a pedra: só tapa o que está 5 cm ou mais na frente)
    const hit = ph && !hits.some((h) => !byMesh.has(h.object) && h.distance < ph.distance - 0.05) ? ph : undefined;
    const id = hit ? (byMesh.get(hit.object) ?? null) : null;
    if (id !== aimId) {
      aimId = id;
      aimHold = now;
      if (aimNoteStore.get()) aimNoteStore.set(null);
    } else if (id) {
      const text = shortNote(id, 18);
      if (now - aimHold >= 0.3 && text && aimNoteStore.get()?.text !== text) aimNoteStore.set({ id, text });
    }
  };
  const readInscriptions = (dt: number) => {
    inscGlow += (0.24 + Math.min(0.5, stageK * 0.085) + (configStore.get().highContrast ? 0.35 : 0) - inscGlow) * Math.min(1, dt * 0.8); // (alto contraste: a cal brilha mais)
    camera.getWorldDirection(lookDir);
    const canRead = !ui.blocked() && !book.isOut() && !intro;
    // a inscrição que o jogador encara: o dado olha para lá também
    if (canRead && hasDie) {
      for (const i of activeRooms) {
        for (const ins of rooms[i].inscriptions ?? []) {
          if (ins.hidden) continue;
          toW(i, ins.center, toIns).sub(camera.position);
          const d = toIns.length();
          if (d > 6) continue;
          toIns.divideScalar(d);
          if (lookDir.dot(toIns) > 0.955 && toIns.dot(nrmW(i, ins.normal)) < -0.2) {
            toW(i, ins.center, lookedPos);
            lookedT = 0;
          }
        }
      }
    }
    // olhar uma palavra que tem desenho: o dado da mão mostra o rabisco na face de cima
    if (canRead && hasDie && !sketchOn) {
      for (const i of activeRooms) {
        for (const ins of rooms[i].inscriptions ?? []) {
          if (ins.hidden) continue;
          for (const p of ins.panels) {
            if (!p.id || !SKETCH_WORDS[p.id] || (sketchCount[p.id] ?? 0) >= SKETCH_MAX) continue;
            p.mesh.getWorldPosition(toIns).sub(camera.position);
            const d = toIns.length();
            toIns.divideScalar(d);
            const pg = p as unknown as { gaze?: number; shown?: boolean };
            if (pg.shown) continue; // cada palavra da parede só mostra o desenho uma vez por visita
            const looking = d < 4.6 && lookDir.dot(toIns) > 0.965 && toIns.dot(nrmW(i, ins.normal)) < -0.2;
            pg.gaze = Math.max(0, (pg.gaze ?? 0) + (looking ? dt : -dt));
            if (pg.gaze > 0.5) {
              pg.gaze = 0;
              pg.shown = true;
              showSketch(p.id);
            }
          }
        }
      }
    }
    readNotes(dt, canRead);
    activeRooms.forEach((i) => {
      for (const ins of rooms[i].inscriptions ?? []) {
        ins.setGlow(inscGlow);
        if (ins.read || ins.hidden || !canRead) continue;
        toW(i, ins.center, toIns).sub(camera.position);
        const d = toIns.length();
        if (d > 5.2) continue;
        toIns.divideScalar(d);
        // olhando de frente (ângulo estreito) e do lado de onde se lê
        if (lookDir.dot(toIns) < 0.88 || toIns.dot(nrmW(i, ins.normal)) > -0.2) {
          ins.seeT = Math.max(0, ins.seeT - dt);
          continue;
        }
        // (os títulos dos autos só contam À VISTA: o da Lousa fica atrás do braseiro do nicho, e ler através dele apontava a armadilha da
        // sala; parecer do enigmista, DESIGN.md §111)
        if (ins.autos && blocked(i, toW(i, ins.center, autosAt), d, performance.now() / 1000)) {
          ins.seeT = Math.max(0, ins.seeT - dt);
          continue;
        }
        ins.seeT += dt;
        if (ins.seeT > 0.6) {
          // só as palavras À VISTA vão para o diário: a que o pano cobre só conta quando o pano queima (DESIGN.md §101)
          const vis = ins.panels.length ? ins.panels.filter((p) => p.id && p.mesh.visible).map((p) => p.id!) : ins.words;
          const all = !ins.panels.length || ins.panels.every((p) => !p.id || p.mesh.visible);
          const iv = ins as Inscription & { seenKey?: string };
          const key = vis.join(' ');
          if (iv.seenKey !== key) {
            iv.seenKey = key;
            vis.forEach((id) => {
              diary.markSeen(id, rooms[i].name);
              quiz.wordRead(id); // uma pergunta do dado que ficou sem resposta pode voltar
            });
          }
          if (all) ins.read = true;
          else ins.seeT = 0; // (olha de novo depois: quando o pano queimar, a palavra de baixo entra)
          if (ins.read && ins.autos) diary.markAutos(rooms[i].name);
        }
      }
    });
  };

  // ── movimento e colisão do dado ─────────────────────────────────────────
  interface BoxT {
    min: THREE.Vector3;
    max: THREE.Vector3;
  }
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

  // ── A PASSAGEM ENTRE CAPÍTULOS (DESIGN.md §122; docs/cap2/cena_entre_capitulos.md, opção B, aprovada pelo Pedro). Duas formas:
  //  - 'fim' (sem o capítulo 2 no jogo): o gatilho no fim do corredor do Tribunal, a Casa pende e o cartão de fecho; a tela «Fim da
  //    demonstração» aparece por cima do cartão;
  //  - 'desce' (com o capítulo 2, ?cap2=1): no Poço de Carga (`Room.passage`). O jogador anda até a beira do patamar e olha para baixo; a Casa
  //    pende (as correntes deitam juntas e voltam, o pó cai); o cartão de fecho «UM · O Ato» com a linha 1 a giz; ele desce sozinho (no 1º
  //    degrau o dado afunda na mão); no meio da escada para e olha para cima, para o fogo das salas que acendeu: «Acendi tudo o que encontrei.»;
  //    ao virar para baixo, a paleta passa para a do capítulo 2; no pé da escada, o cartão de abertura «DOIS · A Medida»; o controle volta.
  // Uma vez só (o marco `passagem1`); o dado volta para a mão já na face do Peso; o dado não fala, só reage com o corpo. ──
  const PS = { quake: 1.5, tilt: 2.3, back: 3.4, still: 7, card: 9 };
  type PassPhase = 'pende' | 'chega' | 'desce1' | 'olha' | 'desce2' | 'abre';
  let passage: null | { t: number; fired: Set<string>; end: number; mode: 'fim' | 'desce'; ph: PassPhase; t0: number; room: number; i: number; iMeio: number } = null;
  let passRoll = 0;
  const startPassage = (mode: 'fim' | 'desce' = 'fim') => {
    passage = { t: 0, fired: new Set(), end: 0, mode, ph: mode === 'desce' ? 'chega' : 'pende', t0: 0, room: curRoom, i: 0, iMeio: 0 };
    holds++;
    ui.setBars(true);
    autoWalk = null;
    if (hasDie && dieState !== 'hand') recall(); // (deixou o dado na placa da porta: ele volta para a mão)
    if (mode === 'desce') {
      const rig = rooms[curRoom].passage!;
      // o meio da escada: o ponto do caminho mais perto dele
      let best = 0;
      rig.caminho.forEach((q, k) => {
        if (Math.hypot(q.x - rig.meio.x, q.z - rig.meio.z) + Math.abs(q.feet - rig.meio.feet) < Math.hypot(rig.caminho[best].x - rig.meio.x, rig.caminho[best].z - rig.meio.z) + Math.abs(rig.caminho[best].feet - rig.meio.feet)) best = k;
      });
      passage.iMeio = best;
      const w = places[curRoom].toWorld(new THREE.Vector3(rig.patamar.x, 0, rig.patamar.z));
      autoWalk = { x: w.x, z: w.z, speed: 1.3 };
    }
  };
  const ease = (u: number) => u * u * (3 - 2 * u);
  // a Casa pende, a partir de `t0` (o mesmo nas duas formas)
  const quakeTick = (p: NonNullable<typeof passage>, t: number, t0: number) => {
    const once = (k: string, at: number, f: () => void) => {
      if (t >= at && !p.fired.has(k)) {
        p.fired.add(k);
        f();
      }
    };
    once('quake', t0, () => {
      sfx.play('fanfare');
      sfx.scene('title', { wait: 6 }); // «O Poço» entra no cartão de fecho (DESIGN.md §79: o fim do capítulo fica com a música da tela inicial)
      shakeK = 1;
      shakeT = 2.2;
      shakeHold = 1;
      life.react('flinch'); // o dado recua, fecha os olhos e treme
      life.react('shake');
      const rig = p.mode === 'desce' ? rooms[p.room].passage : undefined;
      if (rig) {
        // as correntes deitam juntas para o mesmo lado e voltam devagar, como pêndulos. Agora com corpo (DESIGN.md §124, chains.ts): batem na pedra e
        // umas nas outras; o tranco é menor que antes (1,4 e 0,5 rad/s as jogava a 1,3 rad, por cima das galerias e para dentro das paredes)
        rig.push(0.6, 0.22);
        rig.dust().forEach((at, k) => fallQ.push({ t: 0.1 + (k % 6) * 0.25, at, n: 14, spread: 0.45, floor: at.y - 6 }));
      } else {
        const fwd = tmpV.set(-Math.sin(yaw), 0, -Math.cos(yaw));
        for (let k = 0; k < 4; k++) {
          const at = pos.clone().addScaledVector(fwd, 1.2 + k * 1.4).add(new THREE.Vector3((k % 2 ? 1 : -1) * 0.7, 1.1, 0));
          fallQ.push({ t: 0.1 + k * 0.35, at, n: 16 + k * 3, spread: 0.5, floor: feetY });
        }
      }
    });
    const TILT = 0.052; // ~3°
    const u = t - t0;
    if (!dbg.bob) passRoll = 0; // ("reduzir movimento": sem inclinar)
    else if (u < 0) passRoll = 0;
    else if (u < PS.tilt - PS.quake) passRoll = TILT * ease(u / (PS.tilt - PS.quake));
    else if (u < PS.tilt - PS.quake + 0.5) passRoll = TILT;
    else if (u < PS.back + 1.2 - PS.quake) passRoll = TILT * (1 - ease((u - (PS.tilt - PS.quake) - 0.5) / (PS.back + 1.2 - PS.tilt - 0.5)));
    else passRoll = 0;
    // quando passa, o dado abre os olhos e olha para o jogador
    once('still', t0 + (PS.still - PS.quake), () => life.react('perk'));
    // o cartão de fecho: UM · O Ato e a linha 1 a giz
    once('card', t0 + (PS.card - PS.quake), () => {
      opts.onChapterCard?.({ n: 1, kind: 'close' });
      p.end = t0 + (PS.card - PS.quake) + cardMs(1, 'close') / 1000;
    });
  };
  let lateAnnounce = -1; // (a sala cuja tira do nome ficou para depois da passagem)
  const releasePassage = () => {
    if (lateAnnounce >= 0) {
      const r = rooms[lateAnnounce];
      lateAnnounce = -1;
      setTimeout(() => caption(roomTitle(r.name), r.subtitle, '#ffd36b', 'room'), 900);
    }
    passage = null;
    passRoll = 0;
    autoWalk = null;
    fovCine = 0;
    opts.onChapterCard?.(null);
    holds = Math.max(0, holds - 1);
    ui.setBars(false);
    complete = false;
    saveIn = Math.min(saveIn, 1);
  };
  const walkTo = (room: number, q: { x: number; z: number }, speed = 1.25) => {
    const w = places[room].toWorld(new THREE.Vector3(q.x, 0, q.z));
    autoWalk = { x: w.x, z: w.z, speed };
  };
  const passageTick = (dt: number) => {
    const p = passage!;
    p.t += dt;
    const t = p.t;
    const once = (k: string, at: number, f: () => void) => {
      if (t >= at && !p.fired.has(k)) {
        p.fired.add(k);
        f();
      }
    };
    // a face do Peso na mão (sem legenda: a cena é muda)
    once('face', 0.6, () => {
      if (hasDie && FACES[1]?.unlocked && face !== 2) applyFace(2);
    });
    if (p.mode === 'fim') {
      quakeTick(p, t, PS.quake);
      // sem capítulo 2 no jogo, a passagem para no cartão de fecho e a tela de fim aparece por cima dele
      if (p.end && t >= p.end) {
        passage = null;
        passRoll = 0;
        opts.onComplete?.({ gem: gems > 0 });
      }
      return;
    }
    const rig = rooms[p.room].passage!;
    const P = places[p.room];
    const wpt = (q: { x: number; z: number; feet: number }, dy = 1.6) => P.toWorld(new THREE.Vector3(q.x, q.feet + dy, q.z));
    switch (p.ph) {
      case 'chega':
        // anda até a beira do patamar e olha para baixo
        if (!autoWalk) {
          lookAtWorld(P.toWorld(rig.patamar.olhar.clone()), 1.3);
          p.ph = 'pende';
          p.t0 = t + 1.2;
        }
        break;
      case 'pende':
        quakeTick(p, t, p.t0);
        if (p.end && t >= p.end) {
          // o cartão sai: ele desce sozinho; no 1º degrau, a mão afunda com o dado (o Peso)
          opts.onChapterCard?.(null);
          p.ph = 'desce1';
          p.i = 1;
          walkTo(p.room, rig.caminho[p.i]);
          p.fired.add('desce');
          window.setTimeout(() => life.react('thump'), 700);
        }
        break;
      case 'desce1':
      case 'desce2':
        if (!autoWalk) {
          const last = p.ph === 'desce1' ? p.iMeio : rig.caminho.length - 1;
          if (p.i < last) {
            p.i++;
            walkTo(p.room, rig.caminho[p.i]);
          } else if (p.ph === 'desce1') {
            // O QUE FICOU: no meio da escada ele para e o olhar sobe devagar, para o fogo lá em cima
            p.ph = 'olha';
            p.t0 = t;
            lookAtWorld(P.toWorld(rig.meio.olhar.clone()), 2.4);
          } else {
            // o pé da escada: a porta da sala seguinte; o cartão de abertura
            lookAtWorld(P.toWorld(rig.fim.olhar.clone()), 1.0);
            p.ph = 'abre';
            p.t0 = t + 1.2;
          }
        }
        break;
      case 'olha': {
        const u = t - p.t0;
        if (u > 1.4) fovCine = 50; // um zoom leve, já lá em cima (§33)
        once('pensa', p.t0 + 3.0, () => dialogue.say([{ who: 'thought', text: T('Acendi tudo o que encontrei.', 'I lit everything I found.', 'Encendí todo lo que encontré.') }], { block: false }));
        if (u > 8.2) {
          // o olhar volta para baixo; ao virar, a paleta passa para a do capítulo 2. O quente fica lá em cima
          fovCine = 0;
          rig.chapter(2);
          p.ph = 'desce2';
          const nx = rig.caminho[Math.min(p.i + 1, rig.caminho.length - 1)];
          lookAtWorld(wpt(nx, 1.2), 1.2);
          window.setTimeout(() => {
            if (passage === p) {
              p.i = Math.min(p.i + 1, rig.caminho.length - 1);
              walkTo(p.room, rig.caminho[p.i]);
            }
          }, 1100);
        }
        break;
      }
      case 'abre':
        once('abre', p.t0, () => {
          opts.onChapterCard?.({ n: 2, kind: 'open' });
          p.end = p.t0 + cardMs(2, 'open') / 1000;
        });
        if (p.end && t >= p.end && p.fired.has('abre')) {
          rig.chapter(null);
          sfx.scene('game', { wait: 12 }); // «O Poço» já se foi na coda; «O Contrapeso» vem depois de um silêncio (§116)
          releasePassage();
        }
        break;
    }
  };
  // pular (segurando, como a abertura, DESIGN.md §92)
  const passageSkippable = () => passage !== null && (passage.mode === 'desce' || passage.t < (passage.end || 1e9) - 0.5);
  const skipPassage = () => {
    const p = passage;
    if (!p) return;
    passRoll = 0;
    shakeT = 0;
    if (p.mode === 'fim') {
      if (!p.fired.has('quake')) {
        p.fired.add('quake');
        sfx.scene('title', { wait: 0.5 });
      }
      p.fired.add('still');
      if (!p.fired.has('card')) {
        p.fired.add('card');
        opts.onChapterCard?.({ n: 1, kind: 'close' });
      }
      p.end = p.t; // a tela de fim no próximo quadro, por cima do cartão
      return;
    }
    // a descida pulada: de pé no fim da escada, na face do Peso, já no capítulo 2
    const rig = rooms[p.room].passage!;
    if (hasDie && dieState !== 'hand') recall();
    if (hasDie && FACES[1]?.unlocked) applyFace(2);
    const fw = places[p.room].toWorld(new THREE.Vector3(rig.fim.x, 0, rig.fim.z));
    pos.x = fw.x;
    pos.z = fw.z;
    feetY = places[p.room].pos.y + rig.fim.feet;
    pos.y = feetY + EYE;
    vy = 0;
    const lw = places[p.room].toWorld(rig.fim.olhar.clone());
    yaw = Math.atan2(-(lw.x - pos.x), -(lw.z - pos.z));
    pitch = 0;
    camTween = null;
    rig.chapter(null);
    sfx.scene('game', { wait: 8 });
    releasePassage();
  };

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
    if (ui.blocked() || book.isOut() || quizPh !== 'idle') return;
    const k = config.translate(e.key.toLowerCase()); // teclas remapeadas nas configurações → a tecla padrão da ação
    if (!k) return;
    keys.add(k);
    if (e.repeat) return;
    if (/^[1-6]$/.test(k)) hasDie && selectFace(Number(k));
    else if (k === ' ' || k === 'f') {
      e.preventDefault();
      action();
    } else if (k === 'e') {
      if (!interact() && hasDie) recall();
    }
    else if (k === 'r') reset();
    else if (k === 'g') place();
    else if (k === 'tab' || k === 'q') {
      e.preventDefault();
      swapTool();
    } else if (k === 'x') clearChalk();
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const k = config.translate(e.key.toLowerCase());
    if (k) keys.delete(k);
    keys.delete(e.key.toLowerCase());
  };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    if (busy()) return;
    if (hasDie) cycleFace(e.deltaY > 0 ? 1 : -1);
  };
  canvas.addEventListener('wheel', onWheel, { passive: false });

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
  let stickX = 0;
  let stickY = 0;
  const STICK_R = 46;
  const LOOK_EDGE = 0.78; // com o giz no celular: x ≥ 78% da tela = olhar
  const emitStick = (active: boolean) => opts.onStick?.({ active, ox: stickOx, oy: stickOy, x: stickX, y: stickY });

  // PC: o mouse fica PRESO no jogo (pointer lock) e o olhar segue o mouse sem clicar. Uma recusa do navegador NÃO desliga isso para sempre:
  // antes, a 1ª tentativa sem clique (o fim da transição de "Novo jogo", que pede a captura sem gesto do jogador) falhava e o jogo passava ao
  // modo "segurar e arrastar" com o cursor à vista até recarregar. Agora o próximo clique tenta de novo; só depois de 3 recusas seguidas a
  // um CLIQUE do jogador é que o jogo desiste (navegador que não deixa prender o mouse) e fica no arrastar.
  let lockFailed = !canvas.requestPointerLock;
  let lockClick = false;
  const locked = () => document.pointerLockElement === canvas;
  let everLocked = false;
  let clickRefusals = 0;
  let lastLockByClick = false;
  let lockReq = 0; // nº do pedido de captura (a MESMA recusa chega duas vezes: pela promessa e pelo evento; conta uma vez só)
  let lockErr = -1;
  const askLock = (byClick: boolean) => {
    lastLockByClick = byClick;
    lockReq++;
    try {
      Promise.resolve(canvas.requestPointerLock()).catch(onLockError);
    } catch {
      onLockError();
    }
  };
  const onLockError = () => {
    if (lockErr === lockReq) return;
    lockErr = lockReq;
    if (lastLockByClick && !everLocked && ++clickRefusals >= 3) {
      lockFailed = true;
      opts.onLook?.('denied');
      return;
    }
    // (depois de soltar com Esc o navegador recusa capturar de novo por ~1 s; e sem um clique ele também recusa: o próximo clique tenta outra vez)
    opts.onLook?.('free');
  };
  const onLockChange = () => {
    if (locked()) {
      everLocked = true;
      clickRefusals = 0;
    }
    opts.onLook?.(locked() ? 'locked' : 'free');
    // o mouse foi solto no meio do jogo (Esc, trocar de janela): PAUSA. Mas não quando foi o PRÓPRIO jogo que soltou o mouse: a pergunta do dado
    // solta o mouse para as opções (ainda na subida do dado, antes de a pergunta estar "ativa") e as cenas do dado ao centro também não pausam
    const ownRelease = quizPh !== 'idle' || dieCineTarget > 0.5 || intro !== null || burn !== null;
    if (!locked() && mode === 'play' && !ui.diaryOpen() && !book.isOut() && !ui.blocked() && !complete && !ownRelease) opts.onPause?.();
  };
  const requestLock = () => {
    if (locked() || lockFailed || window.matchMedia('(pointer: coarse)').matches) return;
    askLock(false);
  };
  document.addEventListener('pointerlockerror', onLockError);
  document.addEventListener('pointerlockchange', onLockChange);

  const setBrushNdc = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && locked()) {
      brush.ndc.set(0, 0);
      return;
    }
    const r = canvas.getBoundingClientRect();
    brush.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
  };

  const capture = (id: number) => {
    try {
      canvas.setPointerCapture(id);
    } catch {
      /* ponteiro já não está ativo: segue sem captura */
    }
  };
  const onDown = (e: PointerEvent) => {
    if (busy()) return;
    const mouse = e.pointerType === 'mouse';
    // PC: o primeiro clique captura o mouse
    if (mouse && e.button === 0 && !locked() && !lockFailed) {
      lockClick = true;
      askLock(true);
    }
    if (mouse && e.button === 2) {
      if (tool === 'chalk') {
        brush.active = true;
        brush.erase = true;
        brush.id = e.pointerId;
        brush.mouse = true;
        setBrushNdc(e);
        capture(e.pointerId);
      } else place(); // botão direito: posicionar
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    if (!mouse && rx < 0.42 && stickId === -1) {
      stickId = e.pointerId;
      stickOx = e.clientX;
      stickOy = e.clientY;
      stickX = 0;
      stickY = 0;
      emitStick(true);
    } else if (tool === 'chalk' && !mouse && rx >= LOOK_EDGE && lookId === -1) {
      // celular com o giz: a faixa da direita gira a câmera (o meio da tela desenha)
      lookId = e.pointerId;
      lastX = downX = e.clientX;
      lastY = downY = e.clientY;
      downT = performance.now();
      moved = false;
    } else if (tool === 'chalk' && !brush.active) {
      // giz: arrastar desenha (ou apaga) onde o dedo/mouse está
      brush.active = true;
      brush.erase = !mouse && chalkMode === 'erase';
      brush.id = e.pointerId;
      brush.mouse = mouse;
      setBrushNdc(e);
      chalk.beginStroke();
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
    if (lookLocked() && e.pointerId !== brush.id) {
      // cena (abertura, o dado falando, o caderno achado): o olhar não se mexe
    } else if (e.pointerType === 'mouse' && locked()) {
      yaw -= e.movementX * 0.0022 * sensMouse;
      pitch = clamp(pitch - e.movementY * 0.0022 * sensMouse * invY, -1.2, 1.5);
    } else if (e.pointerId === lookId) {
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      if (Math.hypot(dx, dy) > 8) moved = true;
      yaw -= (e.clientX - lastX) * 0.0075 * sensTouch;
      pitch = clamp(pitch - (e.clientY - lastY) * 0.0075 * sensTouch * invY, -0.8, 1.3);
      lastX = e.clientX;
      lastY = e.clientY;
    }
    if (e.pointerId === brush.id && brush.active) setBrushNdc(e);
    if (e.pointerId === stickId) {
      let dx = (e.clientX - stickOx) / STICK_R;
      let dy = (e.clientY - stickOy) / STICK_R;
      const len = Math.hypot(dx, dy);
      if (len > 1) {
        dx /= len;
        dy /= len;
      }
      stickX = dx;
      stickY = dy;
      emitStick(true);
    }
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === brush.id && brush.active) {
      const mouseBtn = e.pointerType === 'mouse' && e.type === 'pointerup';
      if (!mouseBtn || (brush.erase ? e.button === 2 : e.button === 0)) {
        brush.active = false;
        chalk.beginStroke();
      }
    }
    if (e.pointerId === lookId) {
      lookId = -1;
      if (lockClick) lockClick = false; // esse clique só capturou o mouse
      else if (e.pointerType === 'mouse' && e.type === 'pointerup' && !moved && performance.now() - downT < 350) action();
    }
    if (lockClick && e.pointerType === 'mouse' && e.button === 0) lockClick = false;
    if (e.pointerId === stickId) {
      stickId = -1;
      stickX = 0;
      stickY = 0;
      emitStick(false);
    }
  };
  const onContext = (e: Event) => e.preventDefault();
  canvas.addEventListener('contextmenu', onContext);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);

  // Colisão do jogador: círculo (raio PR) contra retângulos no plano XZ.
  const PR = 0.3;
  const pushOut = (r: Rect) => {
    if (r[4] !== undefined && feetY >= r[4] - 0.3) return; // por cima do obstáculo: não bloqueia
    if (r[5] !== undefined && feetY < r[5] - 0.5) return; // por baixo (o parapeito de uma galeria alta): não bloqueia
    const cx = clamp(pos.x, r[0], r[2]);
    const cz = clamp(pos.z, r[1], r[3]);
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= PR * PR) return;
    let nx: number;
    let nz: number;
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2);
      nx = dx / d;
      nz = dz / d;
      pos.x = cx + nx * PR;
      pos.z = cz + nz * PR;
    } else {
      // centro dentro do retângulo: sai pelo lado mais próximo
      const l = pos.x - r[0];
      const rr = r[2] - pos.x;
      const f = pos.z - r[1];
      const b = r[3] - pos.z;
      const m = Math.min(l, rr, f, b);
      nx = m === l ? -1 : m === rr ? 1 : 0;
      nz = m === f ? -1 : m === b ? 1 : 0;
      if (nx !== 0) pos.x = nx < 0 ? r[0] - PR : r[2] + PR;
      else pos.z = nz < 0 ? r[1] - PR : r[3] + PR;
    }
    const vn = moveVel.x * nx + moveVel.z * nz;
    if (vn < 0) {
      moveVel.x -= nx * vn;
      moveVel.z -= nz * vn;
    }
  };

  const lcl = new THREE.Vector3();
  // obstáculos das salas vizinhas, em coordenadas do mundo
  const worldRects = (): Rect[] => {
    const out: Rect[] = [];
    for (let i = Math.max(0, curRoom - 1); i <= Math.min(rooms.length - 1, curRoom + 1); i++) {
      const pl = places[i];
      // (uma sala por cima ou por baixo da outra: acima do teto dela, ou bem abaixo do chão, as paredes dela não contam)
      const b = bounds[i];
      if (feetY > pl.pos.y + b.max.y - 0.2 || feetY + 1.8 < pl.pos.y + b.min.y) continue;
      for (const r of rooms[i].rects(feetY - pl.pos.y)) out.push(pl.rectToWorld(r));
    }
    // (DESIGN.md §135: o corredor de uma ligação fora da fila conta também na sala de chegada, a Biblioteca)
    for (const c of connectors) if (c.from === curRoom || c.from === curRoom - 1 || c.to === curRoom) out.push(...c.rects);
    return out;
  };

  const MAX_SPEED = 4.2; // m/s (antes 2,7)
  const STRIDE = 1.7; // metros por passo
  const SPRINT = 1.35; // Shift (PC)
  const move = (dt: number) => {
    if (autoWalk) {
      // cena: o personagem anda sozinho até um ponto fixo, a passo constante, virando o rosto para onde vai
      const dx = autoWalk.x - pos.x;
      const dz = autoWalk.z - pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.04) {
        autoWalk = null;
        moveVel.set(0, 0, 0);
        return false;
      }
      const sp = Math.min(autoWalk.speed, d * 3 + 0.25); // freia no fim
      moveVel.set((dx / d) * sp, 0, (dz / d) * sp);
      const step = Math.min(d, sp * dt);
      pos.x += (dx / d) * step;
      pos.z += (dz / d) * step;
      if (d > 0.35) {
        const ty = Math.atan2(-dx, -dz);
        yaw += Math.atan2(Math.sin(ty - yaw), Math.cos(ty - yaw)) * Math.min(1, dt * 4);
        pitch += (-0.06 - pitch) * Math.min(1, dt * 3);
      }
      return true;
    }
    if (busy() || pinned) {
      moveVel.set(0, 0, 0);
      return false;
    }
    const kf = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const ks = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    // analógico: zona morta pequena e resposta suave (empurrar pouco = andar devagar)
    const sl = Math.hypot(stickX, stickY);
    const sk = sl < 0.12 ? 0 : Math.min(1, (sl - 0.12) / 0.78) ** 1.2 / sl;
    let fwd = kf - stickY * sk;
    let str = ks + stickX * sk;
    const len = Math.hypot(fwd, str);
    if (len > 1) {
      fwd /= len;
      str /= len;
    }
    const run = (keys.has('shift') ? SPRINT : 1) * walkK * (shakeT > 0 ? 1 - shakeHold : 1); // (o chão tremendo pode prender o passo: ctx.shake)
    // A inércia é calculada NO REFERENCIAL DA CÂMERA (f = pra frente, s = pra direita). Antes era no
    // mundo: ao girar andando, a velocidade demorava a acompanhar e o personagem "escorregava".
    const cyw = Math.cos(yaw);
    const syw = Math.sin(yaw);
    let vf = -syw * moveVel.x - cyw * moveVel.z;
    let vs = cyw * moveVel.x - syw * moveVel.z;
    const k = 1 - Math.exp(-dt * (len > 0.02 ? 15 : 20)); // arranca e freia rápido
    vf += (fwd * MAX_SPEED * run - vf) * k;
    vs += (str * MAX_SPEED * run - vs) * k;
    moveVel.x = -syw * vf + cyw * vs;
    moveVel.z = -cyw * vf - syw * vs;
    const sp = Math.hypot(moveVel.x, moveVel.z);
    if (sp < 0.02) {
      moveVel.set(0, 0, 0);
      return false;
    }
    // passos curtos pra nunca atravessar parede
    const steps = Math.max(1, Math.ceil((sp * dt) / 0.1));
    for (let i = 0; i < steps; i++) {
      pos.x += (moveVel.x * dt) / steps;
      pos.z += (moveVel.z * dt) / steps;
      for (let pass = 0; pass < 2; pass++) {
        for (const r of worldRects()) pushOut(r);
        if (dieState === 'rest') {
          const dx = pos.x - dieP.x;
          const dz = pos.z - dieP.z;
          const d = Math.hypot(dx, dz);
          if (d < PR + R && Math.abs(dieP.y - feetY) < 1.2) {
            const nx = d > 1e-6 ? dx / d : 1;
            const nz = d > 1e-6 ? dz / d : 0;
            pos.x = dieP.x + nx * (PR + R);
            pos.z = dieP.z + nz * (PR + R);
          }
        }
      }
      const cr = rooms[curRoom];
      if (cr.clampPlayer) {
        toL(curRoom, pos, lcl);
        cr.clampPlayer(lcl);
        toW(curRoom, lcl, pos);
      }
    }
    return sp > 0.35;
  };

  // gravidade: subir rampa gruda no chão; ladeira abaixo acompanha; beirada = queda
  const vertical = (dt: number) => {
    const cn = connectorAt(pos, feetY + 0.1);
    const ri = roomAt(pos, feetY);
    toL(ri, pos, lcl);
    const py = places[ri].pos.y;
    const gy = cn ? cn.y : rooms[ri].groundY(lcl.x, lcl.z, feetY - py) + py;
    const diff = gy - feetY;
    if (diff >= 0 || (diff > -0.3 && vy === 0)) {
      feetY = gy;
      vy = 0;
    } else {
      vy -= 22 * dt;
      feetY += vy * dt;
      if (feetY <= gy) {
        landKick = Math.min(1, -vy / 9);
        sfx.play('land', landKick);
        feetY = gy;
        vy = 0;
      }
    }
  };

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

  // ── TELA INICIAL (INTERFACE.md §3.1): o dado caído no entulho do Poço, no instante em que caiu ──
  // O dado é o do HUD (tem o rosto e a vida de dielife.ts), deitado de lado um pouco à direita do centro, com o entulho em volta; atrás, a sala 1
  // desfocada (uBlur), o feixe do poço com a poeira. A câmera respira. O olho segue o mouse, a opção marcada ou o dedo; cochila em 30 s.
  // Depois do capítulo 1, o fundo é o último lugar salvo.
  let mode: 'title' | 'play' | 'load' = 'play';
  let titleT = 0;
  let titleIdle = 0;
  let titleGone = false; // o dado saiu do quadro (transição)
  let titleOrbit = 0; // créditos: a câmera gira em volta do dado
  let titleCreditsOn = false;
  let titleMood: 'new' | 'quit' | null = null;
  let titleTr: { k: 'new' | 'go' | 'out'; t: number; done?: () => void; snapped?: boolean } | null = null;
  let disT = -1; // transição em pontilhado em curso (0..1)
  let disDir = 1; // 1 = a imagem nova aparece; -1 = some para o preto
  let disDone: (() => void) | null = null;
  let snapWant: 'frame' | 'black' | null = null;
  const titlePlace = (): { room: number; x: number; z: number; yaw: number } | null => {
    const m = saves.meta();
    if (!progress.has('cap1') || !m || m.room < 0 || m.room >= rooms.length) return null;
    return { room: m.room, x: m.x, z: m.z, yaw: m.yaw };
  };
  const titleBase = new THREE.Vector3();
  // onde o dado está caído NO CHÃO DA SALA (o dado é o do HUD, desenhado por cima exatamente nesse ponto, no tamanho certo para a distância)
  const titleFocus = new THREE.Vector3();
  let titleY = EYE;
  // enquadramento do jogo novo, relativo ao ponto do dado (dieLie da sala 1): a câmera baixa, de quem acordou no chão, olhando o feixe do poço
  // nx/ny: onde o dado fica na tela (fração da meia-tela; a câmera é apontada para ele cair ali, à direita do menu e abaixo do logo)
  // (a câmera fica quase no chão, à esquerda do dado: atrás dele, o cone de luz do poço; no celular, um pouco mais longe para o dado não ficar enorme)
  const TT = { cx: -1.0, cy: 0.18, cz: 0.9, nx: 0.3, nxNarrow: 0.38, ny: -0.5, far: 1.25, turn: -0.5 };
  // a sombra do dado no chão da sala (só na tela inicial)
  const titleShadow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshBasicMaterial({ map: blobShadowTexture(), transparent: true, depthWrite: false, opacity: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }));
  titleShadow.rotation.x = -Math.PI / 2;
  titleShadow.visible = false;
  scene.add(titleShadow);
  const titleCam = () => {
    const place = titlePlace();
    const breath = Math.sin(titleT * 0.9) * 0.015; // a câmera "respira" 1 a 2 cm
    if (place) {
      // depois do capítulo 1: baixo, no lugar salvo, olhando para onde o jogador olhava; o dado no chão, um pouco à frente e à direita
      curRoom = place.room;
      const pr = place.room;
      const gy0 = rooms[pr].groundY(place.x, place.z, 0);
      feetY = places[pr].pos.y + gy0;
      toW(pr, titleBase.set(place.x, gy0 + 0.62, place.z));
      const fx = place.x - Math.sin(place.yaw) * 1.25 + Math.cos(place.yaw) * 0.35;
      const fz = place.z - Math.cos(place.yaw) * 1.25 - Math.sin(place.yaw) * 0.35;
      toW(pr, titleFocus.set(fx, rooms[pr].groundY(fx, fz, 0), fz));
    } else {
      const lie = rooms[0].dieLie;
      if (!lie) return;
      curRoom = 0;
      feetY = places[0].pos.y;
      // o ponto em que o dado cai na abertura, no meio do entulho de verdade embaixo do poço
      toW(0, lie, titleFocus);
      const k = camera.aspect < 1.5 || window.innerHeight < 500 ? TT.far : 1;
      titleBase.set(titleFocus.x + TT.cx * k, titleFocus.y + TT.cy, titleFocus.z + TT.cz * k);
    }
    titleDieYaw = Math.atan2(titleBase.x - titleFocus.x, titleBase.z - titleFocus.z); // o rosto do dado para a câmera
    // créditos: a câmera gira devagar em volta do dado
    if (titleOrbit !== 0) {
      const px = titleFocus.x;
      const pz = titleFocus.z;
      const dx = titleBase.x - px;
      const dz = titleBase.z - pz;
      const ca = Math.cos(titleOrbit);
      const sa = Math.sin(titleOrbit);
      titleBase.x = px + dx * ca - dz * sa;
      titleBase.z = pz + dx * sa + dz * ca;      titleBase.y += 0.3 * Math.min(1, Math.abs(Math.sin(titleOrbit / 2)) * 4); // sobe um pouco para não roçar o entulho
    }
    pos.copy(titleBase);
    pos.y += breath;
    // aponta a câmera para o dado e desvia o olhar o bastante para ele cair no lugar dele na composição
    const tf = Math.tan((camera.fov * Math.PI) / 360);
    const nx = camera.aspect < 1.5 ? TT.nxNarrow : TT.nx;
    const fx = titleFocus.x - pos.x;
    const fy = titleFocus.y + 0.26 - pos.y;
    const fz = titleFocus.z - pos.z;
    yaw = Math.atan2(-fx, -fz) + Math.atan(nx * tf * camera.aspect) + Math.sin(titleT * 0.11) * 0.015;
    pitch = Math.atan2(fy, Math.hypot(fx, fz)) - Math.atan(TT.ny * tf) + Math.sin(titleT * 0.08) * 0.01;
    // jogo novo: a câmera sobe pelo feixe de luz até o branco
    if (titleTr?.k === 'new' && titleTr.t > 0.9) {
      const u = clamp((titleTr.t - 0.9) / 2.2, 0, 1);
      const e = u * u * (3 - 2 * u);
      const sh = rooms[0].shaft;
      if (sh) {
        const c = toW(0, sh.clone());
        const a = clamp(e * 1.8, 0, 1);
        pos.x += (c.x - pos.x) * a;
        pos.z += (c.z - pos.z) * a;
        pos.y += e * e * (rooms[0].wellTop ? rooms[0].wellTop.y - 4 : 12);
        pitch += (1.5 - pitch) * clamp(e * 1.6, 0, 1);
      }
      fadeMat.color.setHex(0xffffff);
      fadeQuad.visible = true;
      fadeMat.opacity = clamp((u - 0.45) / 0.5, 0, 1);
    }
    titleY = pos.y;
  };
  // o dado da tela inicial: deitado de lado NO CHÃO DA SALA, no meio do entulho de verdade. É o dado da mão (com o rosto e a vida de dielife.ts),
  // desenhado com a câmera do mundo no ponto do chão em que ele caiu; as luzes dele (chave, preenchimento, contraluz do poço) andam junto com a
  // câmera, para ele ser iluminado como antes. A orientação é presa ao giro da câmera SEM os créditos: nos créditos a câmera gira em volta dele.
  const titleV = new THREE.Vector3();
  const titleQ = new THREE.Quaternion();
  const titleUp = new THREE.Vector3(0, 1, 0);
  let titleDieYaw = 0;
  const DIE_W = 0.42; // o lado do dado de verdade (worldModel)
  const lightHome = new Map<THREE.DirectionalLight, THREE.Vector3>();
  // O DADO SOZINHO NA TELA INICIAL (pedido do Pedro, DESIGN.md §80): de tempos em tempos, sem ninguém mexer no mouse, ele faz alguma coisa:
  // TENTA ROLAR (força, balança de lado sobre a quina, cai de volta com um baque, duas ou três vezes, e desiste com um suspiro), OLHA EM VOLTA
  // (vira o corpo um pouco para um lado, olha, volta), OLHA O FEIXE de luz lá em cima (inclina para trás; a íris se fecha) ou dá um PULINHO.
  // Sempre volta a ficar reto no chão, de rosto para a câmera.
  type TitleAct = { k: 'rock' | 'turn' | 'up' | 'hop'; t: number; dir: number; n: number; hit: number };
  let tAct: TitleAct | null = null;
  let tActIn = 3.5; // segundos até a próxima
  let tRock = 0; // ângulos aplicados agora (rad)
  let tTurn = 0;
  let tUp = 0;
  const sm = (u: number) => {
    const v = clamp(u, 0, 1);
    return v * v * (3 - 2 * v);
  };
  const titleActTick = (dt: number) => {
    if (titleTr) tAct = null;
    if (!tAct) {
      const calmNow = !titleTr && !titleCreditsOn && titleOrbit === 0 && !veilGo && veil <= 0 && titleIdle > 1.2 && titleIdle < 29;
      if (calmNow) tActIn -= dt;
      if (tActIn <= 0) {
        const r = Math.random();
        const k = r < 0.36 ? 'rock' : r < 0.66 ? 'turn' : r < 0.86 ? 'up' : 'hop';
        tAct = { k, t: 0, dir: Math.random() < 0.5 ? -1 : 1, n: 2 + (Math.random() < 0.5 ? 1 : 0), hit: 0 };
        tActIn = 5 + Math.random() * 5;
        if (k === 'rock') life.effort(0.55 * tAct.n + 0.2);
        else if (k === 'turn') life.glance(tAct.dir * 0.95, 0.1 + Math.random() * 0.2, 1.7);
        else if (k === 'up') life.glance(0.15, 1, 1.9);
        else life.hop(3.4);
      }
    }
    let rock = 0;
    let turn = 0;
    let up = 0;
    if (tAct) {
      const A = tAct;
      A.t += dt;
      if (A.k === 'rock') {
        // cada empurrão: sobe em 0,26 s, cai em 0,2 s (acelerando) e bate; o próximo vem um pouco mais forte
        const P = 0.55;
        const i = Math.floor(A.t / P);
        const u = A.t - i * P;
        if (i < A.n) {
          const amp = 0.09 + i * 0.05;
          rock = u < 0.26 ? amp * (1 - (1 - u / 0.26) ** 2) : u < 0.46 ? amp * (1 - ((u - 0.26) / 0.2) ** 2) : 0;
          if (u >= 0.46 && A.hit <= i) {
            A.hit = i + 1;
            life.react('thump');
            sfx.play('rest', 0.18 + i * 0.06);
          }
        } else if (A.t > A.n * P + 0.25) {
          life.sighNow(); // desiste: um leve suspiro
          tAct = null;
        }
        rock *= A.dir;
      } else if (A.k === 'turn') {
        turn = A.dir * 0.32 * (sm(A.t / 0.5) - sm((A.t - 1.7) / 0.6));
        if (A.t > 2.4) tAct = null;
      } else if (A.k === 'up') {
        up = 0.13 * (sm(A.t / 0.6) - sm((A.t - 1.8) / 0.6));
        if (A.t > 2.5) tAct = null;
      } else if (A.t > 1.2) tAct = null;
    }
    // (com a transição ou mexendo no mouse, volta para o lugar)
    const k = Math.min(1, dt * 14);
    tRock += (rock - tRock) * (tAct?.k === 'rock' ? 1 : k);
    tTurn += (turn - tTurn) * k;
    tUp += (up - tUp) * k;
  };
  const actC = new THREE.Vector3();
  const tmpP = new THREE.Vector3();
  const axF = new THREE.Vector3();
  const axR = new THREE.Vector3();
  const qAct = new THREE.Quaternion();
  const titlePose = (dt: number, lo: { dx: number; dy: number; scale: number }) => {
    dieInWorld = true;
    const x0 = titleFocus.x;
    const z0 = titleFocus.z;
    let y = titleFocus.y + DIE_W * 0.5 + Math.max(0, lo.dy - life.sighDy) * DIE_W * 3.4; // reto no chão, apoiado numa face (só sai do chão nos pulinhos; o suspiro é só o tamanho)
    let side = 0;
    // pulinho para fora do quadro (continuar): rola para a direita da câmera
    if (titleTr?.k === 'go' || titleTr?.k === 'out' || titleGone) {
      const u = clamp((titleTr?.t ?? 1) / 0.5, 0, 1);
      side = u * u * 2.2;
      y += Math.sin(Math.PI * Math.min(1, u * 1.3)) * 0.35;
    }
    dieGroup.position.set(x0 + Math.cos(titleDieYaw) * side, y, z0 - Math.sin(titleDieYaw) * side);
    dieGroup.scale.setScalar(DIE_W * lo.scale);
    dieGroup.quaternion.copy(titleQ.setFromAxisAngle(titleUp, titleDieYaw + TT.turn + tTurn)); // um pouco virado no chão: aparece a lateral e ele lê como cubo
    // tentando rolar (gira sobre a quina de baixo, do lado da câmera) e olhando para cima (inclina para trás sobre a quina de trás)
    if (Math.abs(tRock) > 1e-4 || tUp > 1e-4) {
      const h = DIE_W * 0.5 * lo.scale;
      axF.set(-Math.sin(titleDieYaw), 0, -Math.cos(titleDieYaw)); // para longe da câmera
      axR.set(Math.cos(titleDieYaw), 0, -Math.sin(titleDieYaw)); // direita da câmera
      actC.copy(dieGroup.position);
      if (Math.abs(tRock) > 1e-4) {
        const sgn = Math.sign(tRock);
        qAct.setFromAxisAngle(axF, tRock);
        tmpP.copy(actC).addScaledVector(axR, sgn * h).addScaledVector(titleUp, -h);
        actC.sub(tmpP).applyQuaternion(qAct).add(tmpP);
        dieGroup.quaternion.premultiply(qAct);
      }
      if (tUp > 1e-4) {
        qAct.setFromAxisAngle(axR, -tUp);
        tmpP.copy(actC).addScaledVector(axF, h).addScaledVector(titleUp, -h);
        actC.sub(tmpP).applyQuaternion(qAct).add(tmpP);
        dieGroup.quaternion.premultiply(qAct);
      }
      dieGroup.position.copy(actC);
    }
    // RETO no chão (pedido do Pedro): sem a inclinação da mão nem a "respiração" de girar; só o rosto e os olhos vivem
    dieHolder.quaternion.copy(curQ);
    // as luzes do dado: a mesma direção de antes, só que relativa à câmera do mundo
    camera.updateMatrixWorld();
    for (const L of [key, fill, titleRim]) {
      if (!lightHome.has(L)) lightHome.set(L, L.position.clone());
      L.position.copy(lightHome.get(L)!).applyQuaternion(camera.quaternion).add(dieGroup.position);
      L.target.position.copy(dieGroup.position);
      L.target.updateMatrixWorld();
    }
    // foco: no dado (o que está longe dele fica desfocado)
    titleV.copy(dieGroup.position).applyMatrix4(camera.matrixWorldInverse);
    postMat.uniforms.uFocus.value = Math.max(0.05, -titleV.z);
    titleShadow.visible = mode === 'title' && !titleGone;
    titleShadow.position.set(titleFocus.x + 0.02, titleFocus.y + 0.012, titleFocus.z + 0.03);
    void dt;
  };
  // de volta ao HUD (o jogo começou)
  const titleDieHome = () => {
    dieInWorld = false;
    dieGroup.quaternion.identity();
    for (const [L, p] of lightHome) {
      L.position.copy(p);
      L.target.position.set(0, 0, 0);
      L.target.updateMatrixWorld();
    }
  };
  const enterTitle = () => {
    mode = 'title';
    ui.setMenu('title');
    sfx.scene('title'); // a música da tela inicial, "O Poço" (DESIGN.md §79)
    const place = titlePlace();
    if (place) {
      for (let i = 0; i < place.room; i++) rooms[i].skip?.();
      spawnIn(place.room);
    } else spawnIn(0);
    dieCineTarget = 1; // o rosto de frente, sem a inclinação da mão
    blendAtmosphere(0, true);
    titleCam();
    // começa no PRETO: a imagem só aparece quando a cena já desenhou e os modelos chegaram (titleReveal, depois da tela da editora).
    // Antes, o menu subia sobre a tela preta e o cenário surgia segundos depois (os programas de sombreamento compilam no 1º desenho).
    veil = 1;
    veilGo = false;
    veilQuad = false;
  };
  // O VÉU PRETO da tela inicial e da tela de carregamento. Na tela inicial ele escurece a imagem inteira (o brilho do pós-processo: o dado
  // some junto com o cenário); na de carregamento, só o MUNDO (o plano colado na câmera), e o dado do canto aparece sobre o preto.
  let veil = 0;
  let veilGo = false;
  let veilQuad = false; // o véu está segurando o plano preto (a cena de acordar também usa esse plano: ela o toma para si)
  const veilE = () => veil * veil * (3 - 2 * veil);
  const veilTick = (dt: number) => {
    if (veilGo && veil > 0) veil = Math.max(0, veil - dt / 1.1);
    if (veilGo && veil <= 0) veilGo = false;
    if (veilQuad) {
      fadeMat.color.setHex(0x000000);
      fadeQuad.visible = veil > 0;
      fadeMat.opacity = veilE();
      if (veil <= 0) veilQuad = false;
    }
  };
  const titleReveal = () => {
    if (mode !== 'title' || veilGo) return;
    veilGo = true;
    titleIdle = 0;
    life.settle(); // o dado já está no lugar dele (nada de girar até a posição no 1º quadro)
    curQ.copy(targetQ);
  };
  // a vida do olho: mouse, toque e teclado acordam e dizem para onde olhar
  const titleInput = (cx: number, cy: number) => {
    titleIdle = 0;
    dieOnScreen(dieNdc);
    const nx = (cx / window.innerWidth) * 2 - 1;
    const ny = -((cy / window.innerHeight) * 2 - 1);
    // (antes do 1º quadro o dado ainda não tem lugar na tela: usa o lugar dele de sempre)
    const ok = Number.isFinite(dieNdc.x + dieNdc.y) && Math.abs(dieNdc.x) < 1.5 && Math.abs(dieNdc.y) < 1.5;
    const ox = ok ? dieNdc.x : 0.3;
    const oy = ok ? dieNdc.y : -0.4;
    titleTarget = { dx: (nx - ox) * 1.4, dy: (ny - oy) * 1.4 };
  };
  let touchLookT = 0;
  const onTitleMove = (e: PointerEvent) => {
    if (mode !== 'title' || e.pointerType === 'touch') return;
    titleInput(e.clientX, e.clientY);
  };
  const onTitleDown = (e: PointerEvent) => {
    if (mode !== 'title') return;
    titleInput(e.clientX, e.clientY);
    if (e.pointerType === 'touch') touchLookT = 2.5; // no celular, olha para onde o dedo tocou e depois volta a vaguear
  };
  const onTitleKey = () => {
    if (mode === 'title') titleIdle = 0;
  };
  window.addEventListener('pointermove', onTitleMove);
  window.addEventListener('pointerdown', onTitleDown);
  window.addEventListener('keydown', onTitleKey);
  const titleTick = (dt: number) => {
    titleT += dt;
    titleIdle += dt;
    titleActTick(dt);
    if (touchLookT > 0) {
      touchLookT -= dt;
      if (touchLookT <= 0) titleTarget = null;
    }
    if (titleCreditsOn) titleOrbit += dt * 0.12;
    else if (titleOrbit !== 0) {
      // volta para o lugar pelo caminho mais curto
      const a = ((titleOrbit % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      titleOrbit = Math.abs(a) < 0.002 ? 0 : a * (1 - Math.min(1, dt * 1.5));
    }
    // a luz do poço "respira"
    postMat.uniforms.uBright.value = (1 + configStore.get().brightness * 0.07) * (1 + Math.sin(titleT * 0.7) * 0.03) * (1 - veilE());
    postMat.uniforms.uBlur.value = titleTr?.k === 'new' ? Math.max(0, TB.blur - titleTr.t * 1.6) : TB.blur;
    titleRim.intensity = 1.6;
    if (titleTr) {
      titleTr.t += dt;
      if (titleTr.k === 'new') {
        eyesShut = titleTr.t > 0.15 && titleTr.t < 0.95; // pisca devagar
        if (titleTr.t > 3.2 && titleTr.done) {
          const d = titleTr.done;
          titleTr.done = undefined;
          d();
        }
      } else if (titleTr.t > 0.5 && !titleTr.snapped) {
        titleTr.snapped = true;
        titleGone = true;
        if (titleTr.k === 'go') {
          // continuar no mesmo espaço: o quadro se desfaz em pontilhado para o PRETO e vem a tela de carregamento (o lugar salvo é preparado
          // por baixo do véu; o jogo começa com loadGo)
          snapWant = 'black';
          disT = 0;
          disDir = -1;
          const done = titleTr.done;
          disDone = () => {
            titleTr = null;
            titleGone = false;
            begin(true);
            postMat.uniforms.uDis.value = -1;
            done?.();
          };
        } else {
          // outro espaço: some em pontilhado para o preto e recarrega
          snapWant = 'black';
          disT = 0;
          disDir = -1;
          disDone = titleTr.done ?? null;
        }
      }
    }
  };
  const disTick = (dt: number) => {
    if (disT < 0) return;
    disT = Math.min(1, disT + dt / 0.9);
    postMat.uniforms.uDis.value = disDir > 0 ? disT : 1 - disT;
    if (disT >= 1) {
      postMat.uniforms.uDis.value = -1;
      disT = -1;
      if (disDir < 0) postMat.uniforms.uDis.value = 0; // fica no preto até recarregar
      const d = disDone;
      disDone = null;
      d?.();
    }
  };
  // sai da tela inicial: continua de onde o espaço ativo parou (ou acorda, num jogo novo).
  // `load`: passa antes pela TELA DE CARREGAMENTO (DESIGN.md §80): o lugar é preparado por baixo do véu preto, o mundo fica parado e o jogo
  // só começa com loadGo() (o clique ou toque do fim do carregamento, que também libera o som e prende o mouse)
  let begun = false;
  let goPending: { cap: (() => void) | null; intro: boolean } | null = null;
  let loadT = 0; // há quanto tempo a tela de carregamento está aberta
  let drawn = 0; // quadros desenhados (o 1º desenho de cada coisa compila os programas: é o que demora)
  const begin = (load = false) => {
    if (begun) return;
    begun = true;
    // a música do jogo começa em silêncio e entra devagar: vindo da tela inicial, logo depois que a do menu some; num jogo novo, só depois
    // de o jogador acordar (o poço, o vento e as gotas primeiro). (Com o som ainda preso, ela espera o 1º gesto: o clique do fim do carregamento)
    sfx.scene('game', { wait: !progress.has('intro') ? 22 : mode === 'title' ? 2.5 : 5 });
    mode = load ? 'load' : 'play';
    ui.setMenu(load ? 'loading' : null);
    dieCineTarget = 0;
    dieCine = 0;
    titleShadow.visible = false;
    titleDieHome();
    titleRim.intensity = 0;
    postMat.uniforms.uBlur.value = 0;
    postMat.uniforms.uBright.value = 1 + configStore.get().brightness * 0.07;
    fadeMat.color.setHex(0x000000);
    eyesShut = false;
    hasDie = progress.has('dado');
    hasChalk = CHALK_OK && progress.has('giz');
    const m = saves.meta();
    if (m) {
      // a lista de salas pode ter mudado (uma sala nova no meio): procura a sala salva pelo NOME
      const bare = (n: string) => n.replace(/^Sala \d+ · /, '');
      if (rooms[m.room] && bare(rooms[m.room].name) !== bare(m.roomName)) {
        const k = rooms.findIndex((r) => bare(r.name) === bare(m.roomName));
        if (k >= 0) m.room = k;
      }
    }
    if (m && progress.has('intro') && m.room >= 0 && m.room < rooms.length && saves.saving()) {
      for (let i = 0; i < m.room; i++) rooms[i].skip?.();
      if (m.solvedHere) rooms[m.room].skip?.();
      spawnIn(m.room);
      const r = rooms[m.room];
      const gy = r.groundY(m.x, m.z, m.feet);
      // a posição salva só vale se ainda há chão ali (senão, o começo da sala)
      if (Number.isFinite(gy) && Math.abs(gy - m.feet) < 1.2) {
        toW(m.room, pos.set(m.x, gy, m.z));
        feetY = pos.y;
        pos.y = feetY + EYE;
        yaw = m.yaw + places[m.room].yaw;
      }
      for (let i = 0; i <= m.room; i++) announced.add(i);
      diary.visitRoom(r.name);
      goPending = { cap: () => caption(roomTitle(r.name), r.subtitle, '#ffd36b', 'room'), intro: false };
    } else {
      spawnIn(0);
      announced.add(0);
      diary.visitRoom(rooms[0].name);
      goPending = { cap: null, intro: !progress.has('intro') };
    }
    blendAtmosphere(0, true);
    opts.onInventory?.({ die: hasDie, chalk: hasChalk });
    if (load) {
      // o véu preto cobre o mundo; o dado fica no canto, de rosto para o jogador (loadPose)
      veil = 1;
      veilGo = false;
      veilQuad = true;
      loadT = 0;
      drawn = 0;
      barShown = 0;
      loadArt.reset();
      loading.set(0, false, sfx.unlocked); // (o "pronto" da tela da abertura não vale para esta)
      dieCineTarget = 1;
      dieCine = 1;
      life.settle();
    } else loadGo();
  };
  // a abertura: a tela de carregamento por cima da tela inicial (que segue no preto, se preparando); no fim o dado sai pulando como no Novo jogo
  const bootTick = (rdt: number) => {
    bootT += rdt;
    if (goT >= 0) {
      goT += rdt;
      if (goT >= 0.5) {
        goT = -1;
        booting = false;
        postMat.uniforms.uBack.value = 0; // (a tela inicial está no preto: o véu dela só se abre depois da editora)
        opts.onBooted?.();
        return;
      }
    }
    postMat.uniforms.uBright.value = 1 + configStore.get().brightness * 0.07; // (a tela inicial apaga o brilho enquanto está no preto)
    loadBackTick(rdt);
  };
  const bootGo = () => {
    if (!booting || goT >= 0) return;
    goT = 0;
    life.hop(3.6);
  };
  // o clique de começar: o dado sai pulando para a direita e a parede escurece (0,5 s); depois, o jogo (finishGo)
  let goT = -1;
  const loadGo = () => {
    if (!goPending) return;
    if (mode === 'load') {
      if (goT >= 0) return;
      goT = 0;
      requestLock(); // (ainda dentro do clique: sem gesto o navegador recusa prender o mouse)
      life.hop(3.6);
      return;
    }
    finishGo(true);
  };
  const finishGo = (lock: boolean) => {
    const g = goPending;
    if (!g) return;
    goPending = null;
    postMat.uniforms.uBack.value = 0;
    titleRim.intensity = 0;
    titleRim.color.setHex(0xc8d6ff);
    titleRim.position.set(-0.4, 1.2, -1.6);
    titleRim.target.position.set(0, 0, 0);
    titleRim.target.updateMatrixWorld();
    if (mode === 'load') {
      mode = 'play';
      ui.setMenu(null);
      dieCineTarget = 0;
      dieCine = 0;
      titleDieHome();
    }
    stats.event(g.intro ? 'novo-jogo' : 'continuou'); // (as estatísticas do Pedro, DESIGN.md §107)
    if (g.intro) players.newGame(); // (os jogadores no Supabase, §108)
    if (g.intro) {
      veil = 0;
      veilGo = false;
      veilQuad = false;
      startIntro(); // a cena de acordar começa no preto e abre sozinha (toma o plano preto para si)
    } else if (veil > 0) {
      veilGo = true;
      window.setTimeout(() => g.cap?.(), 700);
    } else g.cap?.();
    if (lock) requestLock();
  };
  // pronto? (a tela inicial espera o cenário; a de carregamento espera também o som). O tempo máximo evita esperar para sempre por um
  // arquivo que não vem
  let readyT = 0;
  let readySent = false;
  // A TELA DE CARREGAMENTO DA ABERTURA (pedido do Pedro, DESIGN.md §105): ao abrir o jogo, antes do idioma, da editora e da tela inicial, a
  // MESMA tela do Novo jogo (a parede, a frase que a luz enche, o dado 2D) espera tudo chegar: modelos, fonte, sons e a placa de vídeo com os
  // materiais de todas as salas. Por baixo, a tela inicial já se prepara no preto. Antes, a escolha do idioma subia vazia (a fonte ainda vindo)
  let booting = !!(opts.title && opts.boot);
  let bootT = 0;
  let barShown = 0; // a barra como o jogador a vê (anda macio até o valor de verdade)
  // PREPARAR A PLACA DE VÍDEO (DESIGN.md §104): na primeira vez que uma sala aparecia, a placa de vídeo montava os materiais dela (os
  // "shaders") e recebia as texturas, e o quadro engasgava (a Biblioteca, quase 1 s num aparelho lento). Agora, assim que os modelos chegam:
  //  · os MATERIAIS de todas as salas são montados de uma vez (em paralelo quando o navegador deixa: compileAsync), montados para a imagem do
  //    pós-processo, onde a sala é desenhada; a tela de carregamento espera isso terminar;
  //  · as TEXTURAS (~100 MB no capítulo 1) sobem aos poucos, das salas mais perto do jogador para as mais longe: ~10 ms por quadro nas
  //    telas de carregamento e inicial (nada a jogar ali), ~2 ms durante o jogo. Uma sala que aparece antes de a fila chegar nela sobe as
  //    dela na hora, como antes.
  let warmState: 'no' | 'going' | 'done' = 'no';
  let warmT0 = 0;
  const texQueue: THREE.Texture[] = [];
  const texOf = (o: THREE.Object3D, out: Set<THREE.Texture>) => {
    const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
    if (!m) return;
    for (const mt of Array.isArray(m) ? m : [m]) {
      for (const v of Object.values(mt as unknown as Record<string, unknown>)) if ((v as THREE.Texture)?.isTexture) out.add(v as THREE.Texture);
      const u = (mt as THREE.ShaderMaterial).uniforms;
      if (u) for (const k in u) if ((u[k]?.value as THREE.Texture)?.isTexture) out.add(u[k].value as THREE.Texture);
    }
  };
  // A MEMÓRIA DA PLACA NO CELULAR (DESIGN.md §144). A fila acima punha na placa as texturas de TODAS as salas: ~1700 texturas, ~140 MB no
  // capítulo 1 e ~225 MB com o capítulo 2, para sempre, mais o contexto do caderno. No celular, é essa conta que derruba a placa de vídeo
  // quando um segundo contexto entra (a gema, o caderno). Agora, no celular (toque), só sobem as texturas das salas PERTO do jogador (a
  // caixa da sala a menos de 15 m da caixa da sala atual, ou a anterior e a seguinte na lista), e as das salas LONGE (mais de 35 m e fora
  // da vizinhança da lista) saem da placa quando ele muda de sala. Uma textura usada por qualquer sala perto, ou por nada de sala (o HUD, o
  // corredor), fica. Se uma sala longe aparecer, o motor sobe as dela na hora, como antes do §104. `?vram=tudo` volta ao de antes.
  const VRAM = COARSE && new URLSearchParams(location.search).get('vram') !== 'tudo' ? { keep: 15, drop: 35 } : null;
  const roomBoxes: THREE.Box3[] = [];
  const texOwners = new Map<THREE.Texture, number[]>();
  let vramRoom = -1;
  const vramStats = { dropped: 0, kept: 0, queued: 0 };
  const boxGap = (a: THREE.Box3, b: THREE.Box3) => {
    if (a.isEmpty() || b.isEmpty()) return Infinity;
    const dx = Math.max(0, a.min.x - b.max.x, b.min.x - a.max.x);
    const dy = Math.max(0, a.min.y - b.max.y, b.min.y - a.max.y);
    const dz = Math.max(0, a.min.z - b.max.z, b.min.z - a.max.z);
    return Math.hypot(dx, dy, dz);
  };
  const vramIndex = () => {
    if (roomBoxes.length) return;
    rooms.forEach((r, i) => {
      roomBoxes[i] = new THREE.Box3().setFromObject(r.group);
      const set = new Set<THREE.Texture>();
      r.group.traverse((o) => texOf(o, set));
      set.forEach((tx) => {
        const own = texOwners.get(tx);
        if (own) own.push(i);
        else texOwners.set(tx, [i]);
      });
    });
    // o que não é de sala nenhuma (corredores, HUD, efeitos soltos na cena) conta como sempre perto (-1)
    const roomGroups = new Set<THREE.Object3D>(rooms.map((r) => r.group));
    const loose = new Set<THREE.Texture>();
    scene.children.forEach((c) => !roomGroups.has(c) && c.traverse((o) => texOf(o, loose)));
    loose.forEach((tx) => {
      const own = texOwners.get(tx);
      if (own) own.push(-1);
    });
  };
  // perto (`r` = keep) ou não-longe (`r` = drop) da sala atual
  const vramNear = (cur: number, r: number) => {
    const n = rooms.map((_, i) => Math.abs(i - cur) <= 1 || boxGap(roomBoxes[i], roomBoxes[cur]) < r);
    return Object.assign(n, { [-1]: true }) as boolean[];
  };
  const onCard = (tx: THREE.Texture) => (renderer.properties.get(tx) as { __webglInit?: boolean }).__webglInit === true;
  const vramMove = () => {
    vramRoom = curRoom;
    vramIndex();
    const near = vramNear(curRoom, VRAM!.keep);
    const notFar = vramNear(curRoom, VRAM!.drop);
    const want: THREE.Texture[] = [];
    texOwners.forEach((own, tx) => {
      if (own.some((i) => near[i])) {
        if (!onCard(tx)) want.push(tx);
      } else if (!own.some((i) => notFar[i]) && onCard(tx)) {
        tx.dispose(); // (sai da placa; a imagem fica na memória e sobe de novo se a sala voltar a ficar perto)
        vramStats.dropped++;
      }
    });
    // a fila passa a ser só a das salas perto, as da sala atual por último (pop tira do fim)
    want.sort((a, b) => Math.min(...texOwners.get(b)!.map((i) => Math.abs(i - curRoom))) - Math.min(...texOwners.get(a)!.map((i) => Math.abs(i - curRoom))));
    texQueue.length = 0;
    texQueue.push(...want);
    vramStats.queued += want.length;
  };
  // deixa visível, só durante `fn`, tudo o que está escondido embaixo de `root`. As LUZES ficam como estavam (uma luz a mais muda a conta dos
  // materiais, e o material montado com ela não serviria): a luz de uma sala escondida que ficaria acesa com a sala é apagada nesse meio-tempo
  const showAll = <R,>(root: THREE.Object3D, fn: () => R): R => {
    const lit = new Set<THREE.Object3D>();
    root.traverseVisible((o) => (o as THREE.Light).isLight && lit.add(o));
    const hidden: THREE.Object3D[] = [];
    const dark: THREE.Object3D[] = [];
    root.traverse((o) => {
      if ((o as THREE.Light).isLight) {
        if (o.visible && !lit.has(o)) {
          dark.push(o);
          o.visible = false;
        }
      } else if (!o.visible) {
        hidden.push(o);
        o.visible = true;
      }
    });
    try {
      return fn();
    } finally {
      for (const o of hidden) o.visible = false;
      for (const o of dark) o.visible = true;
    }
  };
  // UM QUADRO DE TUDO, na tela de carregamento (DESIGN.md §144, pedido do Pedro: pagar ali toda "primeira vez"). Montar os materiais não basta:
  // a primeira vez que algo é DESENHADO ainda sobe as malhas para a placa, e as sombras montam os materiais delas (a sombra de cada chama).
  // Então o mundo inteiro (todas as salas, o escondido também, sem cortar o que está fora da câmera) é desenhado uma vez na imagem do
  // pós-processo, com as sombras, e o dado e o giz do HUD também. O quadro seguinte desenha por cima; o jogador nunca vê este
  const fullWarm = () => {
    const t0 = performance.now();
    const culled: THREE.Object3D[] = [];
    const prevRt = renderer.getRenderTarget();
    try {
      showAll(scene, () => {
        scene.traverse((o) => {
          if (o.frustumCulled) {
            culled.push(o);
            o.frustumCulled = false;
          }
        });
        renderer.shadowMap.needsUpdate = true;
        // (e todas as luzes com sombra refazem o mapa: as chamas do pool e a luz principal de cada sala montam os materiais da sombra)
        scene.traverse((o) => {
          const l = o as THREE.PointLight;
          if (l.isLight && l.castShadow && l.shadow) l.shadow.needsUpdate = true;
        });
        renderer.setRenderTarget(rt);
        // (as salas longe e as vizinhas cortadas ficam nas camadas 1 e 2, que a câmera não vê: neste quadro ela vê)
        const mask = camera.layers.mask;
        camera.layers.enable(1);
        camera.layers.enable(2);
        try {
          renderer.render(scene, camera);
        } finally {
          camera.layers.mask = mask;
        }
      });
      showAll(dieScene, () => {
        renderer.setRenderTarget(rtHud);
        renderer.render(dieScene, dieCam);
      });
    } catch (e) {
      if (import.meta.env.DEV) console.warn('[placa de vídeo] o quadro de tudo falhou (cada coisa se prepara na primeira vez):', e);
    } finally {
      for (const o of culled) o.frustumCulled = true;
      renderer.setRenderTarget(prevRt);
      shadowsDirty = true;
    }
    if (import.meta.env.DEV) console.info(`[placa de vídeo] um quadro de tudo em ${Math.round(performance.now() - t0)} ms (${renderer.info.memory.geometries} malhas na placa)`);
  };
  const warmUp = () => {
    warmState = 'going';
    warmT0 = performance.now();
    try {
      scene.updateMatrixWorld(true);
      // a fila das texturas: a sala do jogador e as vizinhas primeiro
      const seen = new Set<THREE.Texture>();
      const order = rooms.map((_, i) => i).sort((a, b) => Math.abs(a - curRoom) - Math.abs(b - curRoom));
      const queue: THREE.Texture[] = [];
      const take = (g: THREE.Object3D) => {
        const set = new Set<THREE.Texture>();
        g.traverse((o) => texOf(o, set));
        set.forEach((tx) => {
          if (seen.has(tx) || (tx as THREE.Texture & { isRenderTargetTexture?: boolean }).isRenderTargetTexture || (tx as THREE.DepthTexture).isDepthTexture) return;
          seen.add(tx);
          queue.push(tx);
        });
      };
      order.forEach((i) => take(rooms[i].group));
      take(scene);
      let warmList = queue;
      if (VRAM) {
        // (celular, §144: só as texturas das salas perto, e as que não são de sala nenhuma)
        vramIndex();
        vramRoom = curRoom;
        const near = vramNear(curRoom, VRAM.keep);
        warmList = queue.filter((tx) => {
          const own = texOwners.get(tx);
          return !own || own.some((i) => near[i]);
        });
        vramStats.kept = warmList.length;
      }
      texQueue.push(...warmList.reverse()); // (pop tira do fim: o fim é o mais perto)
      // os materiais: montados para a imagem do pós-processo (a sala é desenhada nela, não direto na tela; senão a placa de vídeo monta
      // tudo de novo na primeira vez de cada sala)
      const prevRt = renderer.getRenderTarget();
      renderer.setRenderTarget(rt);
      // (DESIGN.md §144) com TUDO visível durante a chamada: o three só monta o que está visível, e o que nasce escondido (a gema no nicho, o
      // pilar que sobe, a cal, a chama do dado queimando, os efeitos) montava o material na primeira vez que aparecia, no meio do jogo
      let job: Promise<unknown>;
      try {
        job = showAll(scene, () => renderer.compileAsync(scene, camera));
      } finally {
        renderer.setRenderTarget(prevRt);
      }
      // O CADERNO TAMBÉM (DESIGN.md §144): o contexto gráfico do caderno só montava os materiais e recebia as texturas na primeira vez que
      // aparecia, e numa partida continuada essa primeira vez era a cena da gema (9 materiais e 8 texturas no meio dela). Agora tudo dele (o
      // livro, as folhas que viram, a placa do fundo, a gema, o halo e o pó) é montado aqui, com tudo visível só durante a chamada
      const bookJob = (() => {
        try {
          const j = showAll(bookScene, () => bookRenderer.compileAsync(bookScene, dieCam));
          const bt = new Set<THREE.Texture>();
          bookScene.traverse((o) => texOf(o, bt));
          bt.forEach((tx) => bookRenderer.initTexture(tx));
          // e desenha o caderno uma vez, escondido (o canvas dele está fora da tela), para subir as malhas: a primeira vez que ele aparece
          // (a tecla J, a gema) já não monta nada
          return j
            .catch(() => undefined)
            .then(() => {
              showAll(bookScene, () => bookRenderer.render(bookScene, dieCam));
              bookRenderer.clear();
            })
            .catch(() => undefined);
        } catch {
          return Promise.resolve(); // (se falhar, o caderno se prepara na primeira vez, como antes)
        }
      })();
      Promise.all([job.catch(() => undefined), bookJob])
        .catch(() => undefined)
        .finally(() => {
          fullWarm();
          // (no celular, o quadro de tudo subiu as texturas de todas as salas: as das salas longe saem da placa no 1º quadro de jogo)
          if (VRAM) vramRoom = -1;
          warmState = 'done';
          if (import.meta.env.DEV) console.info(`[placa de vídeo] materiais de todas as salas prontos em ${Math.round(performance.now() - warmT0)} ms; ${texQueue.length} texturas na fila`);
        });
    } catch {
      warmState = 'done'; // (se falhar, o jogo segue como antes: cada sala se prepara na primeira vez)
    }
  };
  const warmTex = () => {
    if (VRAM && warmState === 'done' && vramRoom !== curRoom && mode === 'play') vramMove();
    if (!texQueue.length) return;
    // (§144: nada sobe para a placa no meio da cena da gema nem com o caderno na mão)
    if (gemFx.active() || book.isOut()) return;
    const budget = mode === 'load' ? 12 : mode === 'title' ? 6 : 2; // (na tela inicial o dado ainda se mexe: menos de uma vez)
    const t0 = performance.now();
    do {
      const tx = texQueue.pop()!;
      try {
        renderer.initTexture(tx);
      } catch {
        /* uma textura que não sobe agora sobe quando aparecer */
      }
    } while (texQueue.length && performance.now() - t0 < budget);
    if (import.meta.env.DEV && !texQueue.length) console.info(`[placa de vídeo] texturas de todas as salas na placa em ${Math.round(performance.now() - warmT0)} ms`);
  };
  const readyTick = (dt: number) => {
    readyT += dt;
    const models = loading.models();
    const fonts = loading.fonts();
    if (warmState === 'no' && models >= 1 && drawn >= 2) warmUp();
    else if (warmState !== 'no') warmTex();
    if (!readySent && ((drawn >= 4 && models >= 1 && fonts) || readyT > 10)) {
      readySent = true;
      opts.onReady?.();
    }
    if (mode === 'load' || booting) {
      const a = sfx.progress;
      const p = 0.2 * Math.min(1, drawn / 6) + 0.3 * models + 0.5 * a;
      barShown = Math.min(p, barShown + dt / 1.4); // (no mínimo ~1,4 s de barra: dá tempo de ver o fogo correr)
      const ready = (barShown >= 0.999 && drawn >= 6 && fonts && loadArt.allDone() && warmState === 'done') || (booting ? bootT : loadT) > 15; // (pronto: a frase inteira acesa e a placa de vídeo preparada)
      loading.set(ready ? 1 : barShown, ready, sfx.unlocked);
    }
  };
  // o fundo da tela de carregamento (ui/loadart.ts): a parede, os desenhos a giz, a frase talhada que a luz enche (a barra)
  const loadArt = makeLoadArt();
  const backTex = new THREE.CanvasTexture(loadArt.canvas);
  backTex.magFilter = THREE.NearestFilter;
  backTex.minFilter = THREE.NearestFilter;
  backTex.generateMipmaps = false;
  backTex.colorSpace = THREE.NoColorSpace;
  postMat.uniforms.tBack.value = backTex;
  const loadBackTick = (dt: number) => {
    loadArt.resize(rt.width, rt.height);
    const goK = goT >= 0 ? Math.min(1, goT / 0.45) : 0;
    const ev = loadArt.paint(dt, barShown, goK, life.out);
    backTex.needsUpdate = true;
    postMat.uniforms.uBack.value = 1;
    // a cada símbolo em que a luz chega, a nota dele (celesta e harpa, a mesma das frases do jogo) e o dado espia o desenho que apareceu; com a
    // frase inteira acesa, ele se anima
    if (ev.glyph >= 0) {
      if (sfx.unlocked) sfx.glyph(ev.glyph, ev.n, -0.3 + (0.6 * ev.glyph) / Math.max(1, ev.n - 1));
      loadAtBar = true;
      loadLookT = 1.1;
    }
    if (ev.done) life.react('perk');
  };
  // para onde o dado do canto olha: quase sempre para o jogador; de vez em quando, para a ponta da luz que corre na frase (a barra)
  let loadLookT = 1.5;
  let loadAtBar = false;
  const loadTarget = (): LifeTarget | null => {
    loadLookT -= 1 / 60;
    const ready = loadStoreReady();
    if (loadLookT <= 0) {
      // carregando: quase sempre de olho na luz, de vez em quando no jogador; pronto: no jogador, espiando a frase às vezes
      loadAtBar = ready ? !loadAtBar && Math.random() < 0.3 : !loadAtBar || Math.random() < 0.5;
      loadLookT = loadAtBar ? (ready ? 0.8 : 1.6 + Math.random() * 1.6) : 1.2 + Math.random() * 1.8;
    }
    if (!loadAtBar) return { dx: 0, dy: 0, player: true };
    const dd = loadArt.dieAt();
    // logo depois de a luz chegar num símbolo, o desenho que ele iluminou; senão, a ponta da luz (ou, tudo aceso, um desenho qualquer)
    const tg = (loadLookT > 0.4 || barShown >= 0.999 ? loadArt.focusAt() : null) ?? loadArt.headAt();
    return { dx: (tg.x - dd.x) * 2, dy: -(tg.y - dd.y) * 2 };
  };
  const loadStoreReady = () => barShown >= 0.999;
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

  // ── AS PERGUNTAS DO DADO (DESIGN.md §42): num momento calmo (corredor entre salas, chegada a uma área livre) o dado treme na mão,
  // vem grande ao centro da tela, mostra um glifo e pergunta «VOCÊ SABER ?». O painel (ui/QuizPanel) mostra as 5 opções; o dado reage. ──
  let quizT = 0;
  let quizDef: QuizDef | null = null;
  let quizCool = 5; // segundos até poder perguntar de novo
  let quizCalmT = 0; // há quanto tempo o jogador está calmo (a pergunta devida, fora dos lugares marcados)
  let quizRoom = ''; // a sala onde a pergunta acontece (a que volta não volta nela)
  let quizDur = 0;
  let quizBeat = false;
  const quizWhere = (): { room: string; at: 'after' | 'arrive' } | null => {
    const r = rooms[curRoom];
    toL(curRoom, pos, lcl);
    const lx = lcl.x;
    const lz = lcl.z;
    const room = r.name.replace(/^Sala \d+ · /, '');
    if (inExitCorridor(r, lcl, 0.6, CORRIDOR - 0.4, 0) && Math.abs(feetY - places[curRoom].pos.y - (r.exitDy ?? 0)) < 0.5) return { room, at: 'after' }; // (no chão do corredor: há salas com galeria por cima dele)
    if (r.calm?.(lx, lz)) return { room, at: 'arrive' };
    return null;
  };
  const quizCalm = () => hasDie && progress.has('caderno') && dieState === 'hand' && tool === 'die' && !busy() && !pinned && !autoWalk && !sketchOn && vy === 0 && chatterStore.get() === null && performance.now() > talkUntil + 400;
  const quizTick = (dt: number) => {
    // o corpo do dado na cena: pulo de alegria, cabeça baixa
    cineHopV -= 30 * dt;
    cineHop += cineHopV * dt;
    if (cineHop < 0) {
      cineHop = 0;
      cineHopV = cineHopV < -2.5 ? -cineHopV * 0.42 : 0;
    }
    cineWig = Math.max(0, cineWig - dt * 0.8);
    quizShake = Math.max(0, quizShake - dt * 3);
    quizT += dt;
    switch (quizPh) {
      case 'idle': {
        cineDroop = Math.max(0, cineDroop - dt * 2);
        walkK = 1;
        quizCool -= dt;
        quizCalmT = quizCalm() ? quizCalmT + dt : 0;
        if (quizCool > 0) return;
        quizCool = 0.3;
        if (!quizCalm()) return;
        // TODA PERGUNTA CHEGA (Pedro, 30/11): fora do corredor e da chegada, numa sala já resolvida (ou área livre) com o jogador calmo há 1,5 s, o
        // dado faz a pergunta que ficou devendo (o corredor foi atravessado com o dado ainda comemorando, ou depressa); nunca dentro de um
        // puzzle por resolver
        const rHere = rooms[curRoom];
        const solvedHere = rHere.isSolved?.() ?? true; // (sem trava = área livre)
        const w = quizWhere() ?? (solvedHere && quizCalmT > 1.5 ? { room: rHere.name.replace(/^Sala \d+ · /, ''), at: 'free' as const } : null);
        // (uma pergunta perdida: a sala dela vem ANTES desta na ordem do jogo, ou é esta mesma e já está resolvida)
        const passed = (name: string) => {
          const k = rooms.findIndex((r) => r.name.replace(/^Sala \d+ · /, '') === name);
          return k >= 0 && (k < curRoom || (k === curRoom && solvedHere));
        };
        const d = w && quiz.due(w.room, w.at, passed);
        if (!d) return;
        quizDef = d;
        quizRoom = w.room;
        quizPh = 'shake';
        quizT = 0;
        quizBeat = false;
        life.react('shake');
        sfx.play('rest', 0.5);
        return;
      }
      case 'shake': // ~1 s: o dado treme na mão, as gemas piscam; quem anda é parado devagar
        quizShake = 1;
        walkK = Math.max(0, 1 - quizT / 0.7);
        if (ui.blocked() || book.isOut() || dieState !== 'hand') {
          quizPh = 'idle'; // outra coisa tomou a tela: fica para depois
          quizCool = 4;
          return;
        }
        if (!quizBeat && quizT > 0.5) {
          quizBeat = true;
          life.react('shake');
          sfx.play('put', 0.45);
        }
        if (quizT < 1) return;
        holds++;
        dieCineTarget = 1;
        ui.setBars(true);
        life.react('perk');
        handPop = 1;
        sfx.play('catch');
        camTween = { y0: yaw, p0: pitch, y1: yaw, p1: -0.04, t: 0, dur: 1.0 };
        if (locked()) document.exitPointerLock(); // as opções precisam do mouse livre (as teclas 1 a 5 também servem)
        quizPh = 'rise';
        quizT = 0;
        return;
      case 'rise':
        if (quizT < 1.05) return;
        quiz.start(quizDef!, quizRoom); // o painel escreve o glifo, grande, traço a traço
        sfx.play('write', 1);
        quizPh = 'glyph';
        quizT = 0;
        return;
      case 'glyph': {
        if (quizT < 1.45) return;
        const line = ['voce', 'saber', 'perg'];
        chatter.say(line, undefined, true); // «VOCÊ SABER ?» fica à vista enquanto as opções estão na tela
        handTalk = 1;
        sfx.play('uiblip', 0.6);
        quizDur = lineMs(line) / 1000 + 0.3;
        talkUntil = performance.now() + quizDur * 1000 + 600;
        quizPh = 'say';
        quizT = 0;
        return;
      }
      case 'say':
        if (quizT < quizDur) return;
        quiz.ask();
        quizPh = 'ask';
        quizT = 0;
        return;
      case 'ask': {
        const q = quizStore.get();
        if (!q) {
          quizDur = 0; // (alguém encerrou a pergunta por fora)
        } else if (q.phase !== 'done') return;
        else if (q.result === 'ok') {
          // certo: um pulo de alegria e só a marca CONFIRMADO
          chatter.say(['conf']);
          cineHopV = 3.6;
          cineWig = 1;
          life.react('joy');
          sfx.play('piece');
          handTalk = 1;
          quizDur = 2.6;
        } else if (q.result === 'bad') {
          // errado: abatido, sem glifo, sem punição
          chatter.clear();
          cineDroop = 1;
          life.react('sad');
          sfx.play('burnout', 0.5);
          quizDur = 2.2;
        } else {
          // "não sei": «EU ESPERAR», e não insiste
          const line = ['eu', 'esperar'];
          chatter.say(line);
          handTalk = 1;
          sfx.play('uiblip', 0.6);
          quizDur = lineMs(line) / 1000 + 1.5;
        }
        talkUntil = performance.now() + quizDur * 1000 + 800;
        quizPh = 'react';
        quizT = 0;
        return;
      }
      case 'react':
        if (quizT < quizDur) return;
        quiz.end();
        dieCineTarget = 0;
        ui.setBars(false);
        holds = Math.max(0, holds - 1);
        quizPh = 'idle';
        quizCool = 20;
        handPop = 0.6;
        return;
    }
  };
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

  // Só em desenvolvimento: gancho pra testes automatizados (não vai pro build).
  if (import.meta.env.DEV) {
    (window as unknown as Record<string, unknown>).__mdd = {
      yaw: () => yaw,
      quiz: () => ({ ph: quizPh, where: quizWhere(), calm: quizCalm(), why: { hasDie, caderno: progress.has('caderno'), dieState, tool, busy: busy(), pinned, autoWalk, sketchOn: !!sketchOn, vy, chatter: chatterStore.get() !== null, talk: performance.now() > talkUntil + 400 }, ...quiz.debug() }),
      dieShadow: () => ({ vis: dieShadow.visible, p: dieShadow.position.toArray().map((v) => +v.toFixed(2)), s: dieShadow.scale.x, o: dieShadowMat.opacity, die: worldDie.position.toArray().map((v) => +v.toFixed(2)) }),
      pick: () => {
        const rc = new THREE.Raycaster();
        rc.setFromCamera(new THREE.Vector2(0, 0), camera);
        return rc.intersectObjects(rooms[curRoom].group.children, true).slice(0, 4).map((h) => {
          const m = h.object as THREE.Mesh;
          const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshLambertMaterial;
          const lp = toL(curRoom, h.point.clone());
          const pa = m.geometry?.attributes.position as THREE.BufferAttribute | undefined;
          const tri = h.face && pa ? [h.face.a, h.face.b, h.face.c].map((k) => toL(curRoom, new THREE.Vector3().fromBufferAttribute(pa, k).applyMatrix4(m.matrixWorld)).toArray().map((v) => +v.toFixed(2))) : null;
          return { type: m.type, geo: m.geometry?.type, color: mat?.color?.getHexString?.(), op: mat?.opacity, tr: mat?.transparent, p: lp.toArray().map((v) => +v.toFixed(2)), d: +h.distance.toFixed(2), tri };
        });
      },
      quizAnswer: (i: number) => quiz.answer(i),
      quizRead: (w: string) => quiz.wordRead(w), // (testes) como se o jogador lesse uma inscrição nova com a palavra
      passage: () => {
        // (testes) a passagem entre capítulos sem jogar o Tribunal
        if (!complete) {
          complete = true;
          startPassage('fim');
        }
      },
      passageState: () => (passage ? { t: passage.t, end: passage.end, roll: passRoll, ph: passage.ph, i: passage.i } : null),
      // (testes) dispara a pergunta `id` agora, sem esperar o corredor nem a calma
      quizGo: (id: string) => {
        const d = QUIZ.find((q) => q.id === id);
        if (!d || quizPh !== 'idle') return false;
        quizDef = d;
        quizRoom = quizWhere()?.room ?? '';
        quizPh = 'shake';
        quizT = 0;
        quizBeat = false;
        return true;
      },
      feet: () => +(feetY - places[curRoom].pos.y).toFixed(2),
      surface: () => {
        const sr = roomAt(pos, feetY);
        toL(sr, pos, lcl);
        return rooms[sr].surfaceAt?.(lcl.x, lcl.z) ?? 'stone';
      },
      sfx: (n: string, v = 1) => sfx.play(n as never, v),
      say: (lines: Parameters<typeof dialogue.say>[0], block = true) => dialogue.say(lines, { block }),
      seen: (id: string) => diary.markSeen(id, rooms[curRoom]?.name),
      visit: (name: string) => diary.visitRoom(name),
      autosRead: (name: string) => diary.markAutos(name),
      bookClick: (id: string) => book.click(id),
      // (testes) o tutorial do caderno: abre como na 1ª vez; o estado dele; um risco no mapa
      bookTutorial: () => {
        progress.set('caderno');
        ui.setBookCall(false);
        ui.setGuided(true);
        ui.setDiary(true);
      },
      bookTut: () => book.tut(),
      bookStroke: () => diary.addStroke({ f: 0, c: 0, p: [80, 120, 110, 140, 140, 120] }),
      bookLayout: () => bookLayout(diaryStore.get()),
      strokes: () => diaryStore.get().strokes.length,
      stamps: () => diaryStore.get().stamps.length,
      inv: () => ({ die: hasDie, chalk: hasChalk, prompt: promptLabel }),
      interact: () => interact(),
      interactables: () => rooms[curRoom].interactables?.map((it) => ({ l: it.label, on: it.enabled(), p: it.pos.toArray().map((v) => +v.toFixed(2)), cam: (toL(curRoom, camera.position, lcl), [+lcl.x.toFixed(2), +lcl.z.toFixed(2)]) })),
      chat: (k: string) => { chatCool = 0; chatFn(k); },
      // (para o desenho do mapa, DESIGN.md §73: a planta de cada sala no chão, em coordenadas da sala, sem o corredor da porta e sem o que fica lá fora)
      // (testes) o que de uma sala entra na planta de OUTRA (um nicho cavado na parede que fura a sala vizinha deixa ver o segredo pelo outro lado)
      intrusions: (pad = 0.2) => {
        const out: { i: number; j: number; type: string; min: number[]; max: number[] }[] = [];
        const bb = new THREE.Box3();
        rooms.forEach((r, i) => {
          r.group.updateMatrixWorld(true);
          r.group.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh || m.userData.noPlan) return;
            bb.setFromObject(m);
            if (bb.isEmpty() || bb.getSize(new THREE.Vector3()).length() > 30) return;
            bounds.forEach((B, j) => {
              if (j === i) return;
              // (a planta de cada sala é local a ela: os cantos da caixa do objeto, levados para o chão da sala j)
              const lb = new THREE.Box3();
              for (let c = 0; c < 8; c++) lb.expandByPoint(toL(j, new THREE.Vector3(c & 1 ? bb.max.x : bb.min.x, c & 2 ? bb.max.y : bb.min.y, c & 4 ? bb.max.z : bb.min.z)));
              if (!B.clone().expandByScalar(-pad).intersectsBox(lb)) return;
              out.push({ i, j, type: m.geometry.type, min: lb.min.toArray().map((v) => +v.toFixed(2)), max: lb.max.toArray().map((v) => +v.toFixed(2)) });
            });
          });
        });
        return out;
      },
      footprints: () =>
        rooms.map((r, i) => {
          const box = bounds[i]; // (a mesma planta que o motor usa: sem o pátio de fora, os céus e os corredores das portas)
          const ex = exitOf(r);
          const en = entryOf(r);
          return { i, n: r.name, x0: +box.min.x.toFixed(1), x1: +box.max.x.toFixed(1), z0: +box.min.z.toFixed(1), z1: +box.max.z.toFixed(1), y0: +box.min.y.toFixed(1), y1: +box.max.y.toFixed(1), door: r.doorZ, ent: r.entranceZ, entY: r.entranceY ?? 0, exitDy: r.exitDy ?? 0, offY: +places[i].pos.y.toFixed(1), q: places[i].q, exit: [ex.x, ex.z, ex.dx, ex.dz].map((v) => +v.toFixed(3)), entry: [en.x, en.z, en.dx, en.dz].map((v) => +v.toFixed(3)) };
        }),
      rooms: () => rooms.map((r, i) => ({ n: r.name, z: +places[i].pos.z.toFixed(1), x: +places[i].pos.x.toFixed(2), y: +places[i].pos.y.toFixed(2), q: places[i].q, door: r.doorZ, dy: r.exitDy ?? 0, sx: r.start.x, sz: r.start.z, sy: r.startYaw, ent: r.entranceZ })),
      // (testes) os furos de luz de cada sala, no mundo (DESIGN.md §73, passo 4)
      skyHoles: () => rooms.flatMap((r, i) => (r.skyHoles ?? []).map(([hx, hz]) => { const [x, z] = places[i].xz(hx, hz); return { n: r.name, x: +x.toFixed(2), z: +z.toFixed(2) }; })),
      flags: () => ({ ...progressStore.get().flags, stage: progress.stage() }),
      cine: () => ({ intro: intro ? intro.ph : null, burn: burn ? +burn.t.toFixed(2) : null, holds }),
      // (testes) a cena da gema: uma gema `id` 1,2 m à frente dos olhos; `first` = a cena inteira
      gem: (id: string, first = true) => {
        if (first) progressStore.set((st) => ({ ...st, flags: { ...st.flags, gema: undefined } }));
        progress.set('caderno');
        const at = toL(curRoom, new THREE.Vector3(-Math.sin(yaw) * 1.2, -0.25, -Math.cos(yaw) * 1.2).add(pos));
        makeCtx(curRoom).gem(id, at);
      },
      gemState: () => ({ active: gemFx.active(), gems: [...(diaryStore.get().gems ?? [])], book: book.opened() }),
      // (testes, §144) o pior quadro e o pior intervalo nas cenas desde a última leitura, e quantas vezes cada contexto desenhou
      cineStats: (reset = false) => {
        const r = { ...cineStats, worstFrame: Math.round(cineStats.worstFrame), worstGap: Math.round(cineStats.worstGap), aborted: [...cineStats.aborted] };
        if (reset) Object.assign(cineStats, { worstFrame: 0, worstGap: 0, slow: 0, frames: 0, worldDraws: 0, bookDraws: 0, aborted: [] });
        return r;
      },
      // (testes, DESIGN.md §144) abrir/guardar o caderno como a tecla J, e a memória dos DOIS contextos gráficos (o do jogo e o do caderno)
      diary: (on: boolean) => ui.setDiary(on),
      gfx: () => {
        const one = (r: THREE.WebGLRenderer) => ({ geo: r.info.memory.geometries, tex: r.info.memory.textures, progs: r.info.programs?.length ?? 0, w: r.domElement.width, h: r.domElement.height });
        return { game: one(renderer), book: one(bookRenderer), bookCanvas: bookCanvas.style.display, texQueue: texQueue.length, vram: VRAM ? { ...vramStats, room: vramRoom } : null, dyn: { step: dynStep, ema: Math.round(dynEma), lines: renderer.domElement.height } };
      },
      altarState: () => (altar ? { t: +altar.t.toFixed(2), die: dieState, holds } : null), // (testes) a cena do altar (DESIGN.md §77)
      // (testes) uma folha dela achada agora (o aviso: pensamento, botão pulsando, o caderno abre nela; §78), um marco, e "já sabe que é dela"
      addPage: (id: string) => diary.addPage(id),
      setFlag: (f: Flag) => progress.set(f),
      knowHer: () => diary.knowHer(),
      newPage: () => diaryStore.get().newPage ?? null,
      inscriptions: () => rooms.map((r) => (r.inscriptions ?? []).map((i) => ({ w: i.words.join('+'), read: i.read }))),
      progressReset: () => progress.reset(),
      sketch: (w = 'brasa') => showSketch(w, true),
      dieSay: (g: string[], pic?: string) => saySay(g, { pic }),
      opening: () => ({ ph: scribeDrop ? scribeDrop.ph : null, cine: !!cineCam, headW: topScribe && rooms[0].wellTop ? (topScribe.head.getWorldPosition(tmpV), [+(tmpV.x - wellWorld().x).toFixed(2), +(tmpV.y - wellWorld().y).toFixed(2), +(tmpV.z - wellWorld().z).toFixed(2)]) : null, hand: topScribe && rooms[0].wellTop ? (topScribe.hand.getWorldPosition(scribeHand), [+(scribeHand.x - wellWorld().x).toFixed(2), +(scribeHand.y - wellWorld().y).toFixed(2), +(scribeHand.z - wellWorld().z).toFixed(2)]) : null, pinned, walk: !!autoWalk, fov: +camera.fov.toFixed(1), pos: [+pos.x.toFixed(2), +pos.z.toFixed(2)], pitch: +pitch.toFixed(2), die: dieState, dieY: +dieP.y.toFixed(2), dieXZ: [+dieP.x.toFixed(2), +dieP.z.toFixed(2)], sh: rooms[0].shaft ? [rooms[0].shaft.x, rooms[0].shaft.z] : null, off0: [places[0].pos.x, places[0].pos.z] }),
      lifeDbg: () => ({ talking: talkingNow(), look: { ...life.out.look }, rostoP: rostoP.map((v) => +v.toFixed(2)), dots: FACE_N.map((n) => +nW.copy(n).applyQuaternion(dieHolder.quaternion).dot(FRONT).toFixed(2)), out: [life.out.dx, life.out.dy, life.out.scale, life.out.glow, life.out.quat.toArray()], tgt: lifeTarget(), glow: lifeGlow, pos: dieGroup.position.toArray(), scale: dieGroup.scale.x, q: dieHolder.quaternion.toArray(), vis: dieGroup.visible, css: [dieCssX, dieCssY] }),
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
      freezeSpin: (v: number | null) => { (globalThis as Record<string, unknown>).__spinFreeze = v === null ? undefined : v; },
      life: (k: string) => { if (k === 'sleep') life.sleepNow(); else if (k === 'sigh') life.sighNow(); else life.react(k as never); },
      // (testes) a tela inicial: dispara uma ação do dado ('rock', 'turn', 'up', 'hop') e lê o estado da abertura
      titleAct: (k: 'rock' | 'turn' | 'up' | 'hop') => {
        titleIdle = 2;
        tAct = null;
        tActIn = 0;
        const r0 = Math.random;
        const pickR = { rock: 0.1, turn: 0.5, up: 0.7, hop: 0.95 }[k];
        let first = true;
        Math.random = () => (first ? ((first = false), pickR) : r0());
        titleActTick(0.001);
        Math.random = r0;
      },
      // (testes) o rosto desenhado com um olhar qualquer (folha de expressões)
      rosto: (look: Record<string, number | boolean>) => dieRostoCanvas(3, FACES[2].color, false, 0, { ex: 0, ey: 0, by: 0, closed: false, ...look }).face.toDataURL(),
      lifeLook: () => ({ ...life.out.look }),
      boot: () => ({ mode, veil: +veil.toFixed(2), drawn, ready: readySent, models: loading.models(), audio: +sfx.progress.toFixed(2), live: sfx.unlocked }),
      glyphFire: (ri: number) => (rooms[ri]?.inscriptions ?? []).map((ins) => ins.panels.filter((p) => p.id).map((p) => `${p.id}:${(p.fire ?? 0).toFixed(2)}`).join(' ')),
      sketchAge: (v: number | null) => { (globalThis as Record<string, unknown>).__skAge = v === null ? undefined : v; },
      sfxStep: (s: StepKind) => sfx.step(s),
      sfxPlay: (n: Parameters<Sfx['play']>[0], v = 1, key?: string) => sfx.play(n, v, key), // (testes)
      sfxBounce: (i: number) => sfx.bounce(i),
      sfxMode: (m: 0 | 1 | 2) => sfx.setMode(m),
      audio: () => ({ state: sfx.state, played: sfx.played, steps: sfx.steps, loaded: sfx.ready, log: sfx.log.slice(-60), logN: sfx.logN, amb: sfx.debug(), music: sfx.music() }),
      // (testes) a música: o estado (cena, fase, quanto falta) e encurtar frases/silêncios (`{ chords, rest, end, restNow }`)
      music: () => sfx.music(),
      musicTest: (o: Parameters<Sfx['musicTest']>[0]) => sfx.musicTest(o),
      // (testes) quais salas já tocaram o resolvido
      solvedRang: () => [...solvedRang],
      // (testes) grava uma faixa de demonstração com o motor de som num OfflineAudioContext (devolve um WAV em base64; ver audioRender.ts)
      renderAudio: (secs: number, ops: unknown[], dry = false) => import('./audioRender').then((m) => m.renderAudio(secs, ops as never, 48000, dry)),
      state: () => ({
        room: curRoom,
        dieState,
        face,
        tool,
        complete,
        x: pos.x,
        y: feetY,
        z: pos.z,
        die: [dieP.x, dieP.y, dieP.z].map((v) => +v.toFixed(2)),
        marks: chalk.count,
        vx: moveVel.x,
        vz: moveVel.z,
        gems,
      }),
      // (testes) vira o olhar (yaw, pitch do mundo) sem mexer na posição
      look: (y: number, p: number) => {
        yaw = y;
        pitch = p;
      },
      place: (x: number, z: number, y: number, p: number) => {
        pos.set(x, feetY + EYE, z);
        yaw = y;
        pitch = p;
      },
      face: (n: number) => selectFace(n),
      act: () => action(),
      put: () => place(),
      reset: () => reset(),
      goto: (i: number) => spawnIn(i),
      // (testes) põe o jogador num ponto LOCAL da sala i (x, z da sala; o ângulo também é o da sala)
      // (testes, gravações) vira o olhar sem mexer o corpo (ângulos da sala), e a posição do jogador na sala
      lookIn: (i: number, y: number, p: number) => {
        yaw = y + places[i].yaw;
        pitch = p;
      },
      where: (i: number) => {
        const l = toL(i, pos.clone());
        return { x: +l.x.toFixed(2), z: +l.z.toFixed(2), yaw: +(yaw - places[i].yaw).toFixed(3), pitch: +pitch.toFixed(3) };
      },
      placeIn: (i: number, x: number, z: number, y: number, p: number, feet?: number) => {
        toW(i, pos.set(x, 0, z));
        feetY = places[i].pos.y + (feet ?? rooms[i].groundY(x, z, feetY - places[i].pos.y));
        vy = 0;
        pos.y = feetY + EYE;
        yaw = y + places[i].yaw;
        pitch = p;
      },
      // (testes) o mapa do caderno com todas as salas visitadas, como imagem (data URL)
      mapImage: (floor = 0, scale = 4) => {
        const d = { ...diaryStore.get(), rooms: rooms.map((r) => r.name), here: rooms[curRoom].name };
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
        for (let i = Math.max(0, curRoom - 1); i <= Math.min(rooms.length - 1, curRoom + 1); i++) {
          const pl = places[i];
          rooms[i].rects(feetY - pl.pos.y).forEach((q, k) => {
            const w = pl.rectToWorld(q);
            if (near(w)) out.push({ sala: i, k, local: fmt(q), mundo: fmt(w) });
          });
        }
        for (const c of connectors) if (c.from === curRoom || c.from === curRoom - 1) c.rects.forEach((q, k) => near(q) && out.push({ corredor: c.from, k, mundo: fmt(q) }));
        return out;
      },
      // (testes) cada ligação em coordenadas do MUNDO: a porta (e para onde ela sai), o caminho do corredor de ligação e a entrada da próxima
      paths: () =>
        rooms.slice(0, -1).map((r, i) => {
          const ex = exitOf(r);
          const en = entryOf(rooms[i + 1]);
          const dw = toW(i, new THREE.Vector3(ex.x, r.exitDy ?? 0, ex.z));
          const dd = places[i].dirToWorld(new THREE.Vector3(ex.dx, 0, ex.dz));
          const ew = toW(i + 1, new THREE.Vector3(en.x, rooms[i + 1].entranceY ?? 0, en.z));
          const ed = places[i + 1].dirToWorld(new THREE.Vector3(en.dx, 0, en.dz));
          const c = connectors.find((q) => q.from === i);
          const r2 = (v: number) => +v.toFixed(2);
          return { i, door: [r2(dw.x), r2(dw.y), r2(dw.z)], out: [Math.round(dd.x), Math.round(dd.z)], pts: c ? c.pts.map(([x, z]) => [r2(x), r2(z)]) : [], ent: [r2(ew.x), r2(ew.y), r2(ew.z)], in: [Math.round(ed.x), Math.round(ed.z)], local: [ex.x, ex.z, ex.dx, ex.dz, r.exitDy ?? 0] };
        }),
      connectors: () => connectors.map((c) => ({ from: c.from, to: c.to, y: c.y, pts: c.pts.map(([x, z]) => [+x.toFixed(2), +z.toFixed(2)]) })),
      skipRoom: (i: number) => rooms[i].skip?.(),
      // (testes) as caixas do dado da sala i perto de um ponto (local)
      boxesNear: (i: number, x: number, y: number, z: number, r = 0.5) =>
        rooms[i].boxes.filter((b) => x > b.min.x - r && x < b.max.x + r && y > b.min.y - r && y < b.max.y + r && z > b.min.z - r && z < b.max.z + r).map((b) => [...b.min.toArray(), ...b.max.toArray()].map((v) => +v.toFixed(2))),
      // (testes) a conferência de colisão da sala i (DESIGN.md §124, src/scene/colcheck.ts; tools/verify_colisao.mjs roda em todas)
      colisao: async (i: number, o?: { G?: number; trace?: [number, number] }) => {
        // (as paredes dos corredores de ligação desta sala, na coordenada dela: o jogador não sai pela passagem)
        const pl = places[i];
        const extra: Rect[] = [];
        for (const c of connectors)
          if (c.from === i || c.from === i - 1)
            for (const r of c.rects) {
              const a = pl.toLocal(new THREE.Vector3(r[0], 0, r[1]));
              const b = pl.toLocal(new THREE.Vector3(r[2], 0, r[3]));
              extra.push([Math.min(a.x, b.x), Math.min(a.z, b.z), Math.max(a.x, b.x), Math.max(a.z, b.z), r[4] === undefined ? undefined : r[4] - pl.pos.y, r[5] === undefined ? undefined : r[5] - pl.pos.y]);
            }
        return (await import('./colcheck')).collisionCheck(rooms[i], bounds[i], { ...o, extra });
      },
      save: () => saveGame(),
      darkLevel: () => darkK,
      blackout: (s: number) => (darkQ = { secs: s }),
      titleTune: (o: Partial<typeof TT> & { blur?: number }) => { if (o.blur !== undefined) TB.blur = o.blur; Object.assign(TT, o); },
      titleDbg: () => ({ focus: titleFocus.toArray(), cam: camera.position.toArray(), fov: camera.fov, die: dieGroup.position.toArray(), s: dieGroup.scale.x, vis: dieGroup.visible, focusZ: postMat.uniforms.uFocus.value, mode }),
      // (testes) a câmera de frente para o desenho a giz número k dos corredores
      chalkSpot: (k: number) => {
        const q = CHALK_SPOTS[k];
        if (!q) return null;
        feetY = q.y;
        pos.set(q.x + q.nx * 1.4, feetY + EYE, q.z + q.nz * 1.4);
        yaw = Math.atan2(q.nx, q.nz);
        pitch = -0.02;
        return { n: CHALK_SPOTS.length, kind: q.kind };
      },
      // (testes) onde está o título dos autos da sala i (centro e normal, nas coordenadas da sala)
      autos: (i: number) => {
        const ins = rooms[i]?.inscriptions?.find((x) => x.autos);
        return ins ? [ins.center.x, ins.center.y, ins.center.z, ins.normal.x, ins.normal.z] : null;
      },
      autosHide: (i: number, v = false) => rooms[i]?.inscriptions?.filter((x) => x.autos).forEach((x) => x.panels.forEach((p) => (p.mesh.visible = v))),
      autosDbg: (i: number) => {
        const ins = rooms[i]?.inscriptions?.find((x) => x.autos);
        if (!ins) return null;
        const m = ins.panels[0]?.mesh;
        const w = m ? m.getWorldPosition(new THREE.Vector3()) : null;
        return { w: w?.toArray(), vis: m?.visible, layers: m?.layers.mask, op: ins.panels[0]?.mat.opacity, parent: m?.parent?.type, cam: camera.position.toArray(), n: ins.panels.length };
      },
      noHud: (v = true) => {
        devNoHud = v;
      },
      // (TRAILER, tools/trailer/) os soquetes da sala i (coordenadas locais) e um ponto local da sala i no mundo
      sockets: (i: number) => (rooms[i].sockets ?? []).map((k) => [k.x, k.y, k.z]),
      w: (i: number, x: number, y: number, z: number) => {
        const v = toW(i, new THREE.Vector3(x, 0, z));
        return [v.x, places[i].pos.y + y, v.z];
      },
      prompt: (l: string | null) => opts.onPrompt?.(l), // (testes: mostra um aviso de ação)
      meta: () => saves.meta(),
      solved: () => rooms.map((r) => r.isSolved?.() ?? null),
      tool: (tl: Tool) => setTool(tl),
      swap: () => swapTool(),
      // coordenadas de tela (NDC) de um ponto do mundo
      ndc: (x: number, y: number, z: number) => {
        camera.updateMatrixWorld();
        const v = new THREE.Vector3(x, y, z).project(camera);
        return [v.x, v.y];
      },
      stroke: (pts: [number, number][], erase = false) => {
        chalk.beginStroke();
        for (const [x, y] of pts) paintAt(new THREE.Vector2(x, y), erase);
        chalk.beginStroke();
      },
      dbg,
      exp: (k: string) => {
        if (k === 'pal1') {
        }
        if (k === 'noao') scene.traverse((o) => { if (o.renderOrder === 2 || o.renderOrder === 3) o.visible = false; });
        if (k === 'nobloom') postMat.uniforms.uBloom.value = 0;
        if (k === 'aoview') postMat.uniforms.uAO.value = -Math.abs(postMat.uniforms.uAO.value || 1); // (testes: a oclusão sozinha, em cinza)
        if (k.startsWith('ao=')) postMat.uniforms.uAO.value = Number(k.slice(3));
        if (k === 'noadd') scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m) && m.blending === THREE.AdditiveBlending) o.visible = false; });
        if (k === 'noshadow') renderer.shadowMap.enabled = false;
        if (k === 'notrans') scene.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.Material | undefined; if (m && !Array.isArray(m) && m.transparent) o.visible = false; });
        if (k === 'nokey') rooms.forEach((r) => { if (r.shadowLight) r.shadowLight.intensity = 0; });
        if (k === 'nolights') scene.traverse((o) => { if ((o as THREE.Light).isLight && !(o as THREE.AmbientLight).isAmbientLight) o.visible = false; });
        if (k === 'half') { renderer.setSize(200, 90, false); rt.setSize(200, 90); rtHud.setSize(200, 90); postMat.uniforms.uRes.value.set(200, 90); }
      },
      perf: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, lights: scene.children.length }),
      three: () => ({ scene, camera, renderer, rooms, postMat }), // (testes: medir luz e objetos de perto)
      puffs: () => puffs.count(), // (testes) quantos grãos de poeira/fagulha estão vivos
      note: (id: string, text: string) => diary.setNote(id, text), // (testes) escreve uma anotação no caderno
      cull: (on: boolean) => (cullOn = on), // (testes) liga/desliga o corte das salas vizinhas (DESIGN.md §106)
      drawn: () => rooms.map((_, i) => (activeRooms.has(i) ? `${i}:${culledRooms.has(i) ? '-' : 'v'}` : '')).filter(Boolean).join(' '),
      // (testes) os programas de desenho já montados pela placa de vídeo, e se a preparação de todas as salas terminou (DESIGN.md §104)
      progs: () => ({ warm: warmState, list: (renderer.info.programs ?? []).map((pg) => [pg.name, (pg as unknown as { cacheKey: string }).cacheKey]) }),
      // (testes) quanta memória de vídeo as texturas de cada sala ocupam (MB, com mipmaps)
      texMem: () => {
        const seen = new Set<THREE.Texture>();
        const per = rooms.map((r) => {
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
      thumbState: () => ({ thumbPending, stillT: +stillT.toFixed(2), thumbAge: +thumbAge.toFixed(1), v: +moveVel.length().toFixed(3) }),
      cfg: (k: string, v: unknown) => configStore.set((c) => ({ ...c, [k]: v })), // (testes) muda uma configuração
      reading: () => ({ r: readingStore.get(), look: lookingStore.get(), aim: aimNoteStore.get(), copy: diaryStore.get().copy ?? null }),
      ceilingDust: () => ceilingDust(curRoom),
      shadows: () => sslots.map((sl) => ({ on: !!sl.em, i: +sl.light.intensity.toFixed(1), p: sl.light.position.toArray().map((v) => +v.toFixed(2)), cast: sl.light.castShadow })),
      // (testes) as luzes comuns emprestadas agora: de que sala, a força e a nota (força / (1 + distância²)) com que ganharam a vaga
      lights: () => slots.filter((sl) => sl.em).map((sl) => ({ sala: sl.room, i: +sl.em!.intensity.toFixed(1), nota: +(sl.em!.intensity / (1 + sl.light.position.distanceToSquared(camera.position))).toFixed(2) })),
      chalkCount: () => chalk.count,
      // coloca o dado direto num ponto (para testes de puzzle)
      drop: (x: number, y: number, z: number) => {
        dieRoom = curRoom;
        thrownFace = face;
        dieThrown = true;
        dieP.set(x, y, z);
        dieV.set(0, 0, 0);
        dieW.set(0, 0, 0);
        worldDie.position.copy(dieP);
        worldModel.scale.setScalar(0.42);
        worldDie.visible = true;
        dieState = 'flying';
        restTimer = 0;
      },
    };
  }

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
