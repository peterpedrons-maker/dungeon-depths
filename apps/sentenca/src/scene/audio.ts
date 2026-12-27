// Som do jogo com GRAVAÇÕES REAIS (nada sintetizado): efeitos de pacotes livres (CC0) e
// instrumentos reais (violoncelo, contrabaixo, cordas, coros, harpa, celesta, flauta, tímpano, sinos, garrafa soprada...)
// do soundfont FluidR3_GM. A música é composta em tempo real, tocando essas notas gravadas: uma para a tela inicial ("O Poço")
// e uma para o jogo, que toca em FRASES com silêncios entre elas (DESIGN.md §79). Créditos em public/audio/CREDITS.txt.
// O navegador só libera áudio depois de um toque/tecla: unlock() cria tudo nesse momento.
import { chapterRoom, type ChapterRoom } from './ambience';
import { A_TOA, A_TOA_ESPERA, C4_AT, C4_FILES, cap4, lugar4, type Mesa } from './audioCap4';
import { barra5, cap5, CORRE5, deslizar, longe5, lugar5, PARA5, type EntaoSom } from './audioCap5';
import { cap6, lugar6, nao, nua, portaDeBaixo, portaNoMuro, type NaoSom } from './audioCap6';
import { lugar7 } from './audioCap7';
import { AR_FIM7, FUNDO7, sonsFim7 } from './audioFim7';
import { creditos7, creditosSecretos, fecho7, trecho7, veredito7, type Fim7 } from './music7';
import { phrase2, type Note2 } from './music2';
import { phrase3, PROG3 } from './music3';
import { phrase4, PROG4 } from './music4';
import { phrase5 } from './music5';
import { fileira6, volta6 } from './music6';
import { proPhrase, type ProSecao } from './musicPrologo';
import { CONTO_INST, deixaConto, instDoConto } from './musicConto';
import { GIZ5, MAOS5, TROCA5 } from './gizConto5';
import { ESC_MODO, ESC_TRECHO, trechoEscrivao, type ModoEscrivao } from './musicEscrivao';

export type SfxName =
  | 'throw'
  | 'catch'
  | 'recall'
  | 'put'
  | 'rest'
  | 'face'
  | 'locked'
  | 'swap'
  | 'sweep'
  | 'ignite'
  | 'plate'
  | 'gem'
  | 'door'
  | 'doorClose'
  | 'piece' // um passo certo do puzzle (não o fim)
  | 'solved' // o puzzle da sala RESOLVIDO (uma vez por sala; o motor decide quando, DESIGN.md §79)
  | 'bookOpen' // o caderno sai da bolsa e abre (couro e o livro de verdade)
  | 'bookClose' // o caderno fecha e volta para a bolsa
  | 'bookTap' // um toque dentro do caderno (escolher uma linha do índice, uma caneta, um carimbo): o papel
  | 'bookLatch' // o fecho de metal do caderno (soltar e prender)
  | 'secret' // um SEGREDO achado: o nicho escondido que se abre (com uma folha dela ou uma gema), menor e mais misterioso que o resolvido
  | 'error'
  | 'burnout'
  | 'land'
  | 'room'
  | 'fanfare'
  | 'uiblip'
  | 'uiflip'
  | 'uiopen'
  | 'uiclose'
  | 'uinew'
  | 'write'
  | 'shaftRumble'
  | 'shaftFall'
  | 'rise' // pilar subindo do chão
  | 'dark' // a Casa apaga tudo (o escuro): a chama sugada e um grave abafado
  // a cena da gema (DESIGN.md §69): ela vem e brilha; estala e vira pó; encaixa no furo do caderno; uma face do dado se completa
  | 'gemShine'
  | 'gemBreak'
  | 'gemSet'
  | 'gemFace'
  | 'gemRola'
  // o altar do Tribunal (DESIGN.md §77): a pedra racha; a pedra é empurrada e desce; o dado desliza para dentro; a pedra fecha; a luz lá dentro;
  // a pedra abre de novo
  | 'altarCrack'
  | 'altarPush'
  | 'altarSlide'
  | 'altarShut'
  | 'altarGlow'
  | 'altarOpen'
  // A PONTE DE FRASES (sala 14, DESIGN.md §94), só pedra, ferro e mecanismo: a laje subindo (o arrasto, sem baque: ~1,5 s, o tempo da laje);
  // a laje chegando em cima e TRAVANDO na ponte (a pedra assenta e o grampo fecha); a Casa PESANDO a ponte (os grampos mordem o pé, a pedra
  // range e trepida, ~0,8 s); a ponte CEDENDO (os grampos estalam, as lajes batem lá no fundo do fosso, o entulho assenta, ~1,7 s)
  | 'bridgeRise'
  | 'bridgeLock'
  | 'bridgeHold'
  | 'bridgeBreak'
  // O CAPÍTULO 2, O PESO (docs/cap2/som.md), só pedra, ferro e corrente. Ainda sem sala que os chame. A placa de pressão afundando com peso
  // (o mecanismo responde embaixo) e voltando; o contrapeso descendo (a corrente corre e o peso bate no fundo) e subindo (a catraca e a trava);
  // a corrente correndo na roldana (um puxão curto; para o contínuo, `chain(nível)`); o elevador de pedra partindo e chegando (o contínuo é
  // `lift(nível)`); a balança assentando (o travessão range, as correntes dos pratos tilintam, o fiel encosta); a pedra pesada arrastando
  // (`v` = por quantos segundos, até 2,6)
  | 'plateDown'
  | 'plateUp'
  | 'weightDown'
  | 'weightUp'
  | 'chainRun'
  | 'liftStart'
  | 'liftStop'
  | 'scaleSettle'
  | 'heavyDrag'
  | 'houseSettle'
  // a placa de pressão SUBINDO DO CHÃO (a da porta da Balança Grande, que estava escondida: ~1,2 s): a trava de baixo solta, a laje pesada sobe
  // raspando no trilho de ferro e assenta rente ao chão (não é a placa que volta depois do peso: essa é o `plateUp`)
  | 'plateRise'
  // OS SONS QUE FALTAVAM NO CAPÍTULO 2 (DESIGN.md §180; docs/cap2/som.md §8): a sapata da grade batendo na soleira de ferro (s1); o prato grande
  // andando e batendo no fim do curso (s2; `key` 'nivel' = parou nivelado, mais leve); a pedra pendurada caindo na pedra (em cadeia, as tomadas se
  // alternam e cada uma é um pouco menor); a corda que queima e arrebenta; a lingueta da lousa velha da C8 travando e soltando; a calha da gangorra
  // começando a virar e batendo no batente; um pequeno descendo a calha do funil (s14)
  | 'gateSill'
  | 'panMove'
  | 'panStop'
  | 'stoneFall'
  | 'ropeSnap'
  | 'latchShut'
  | 'latchOpen'
  | 'troughTip'
  | 'troughStop'
  | 'stoneSlide'
  // OS SINOS DE «DOMINGO» (cap. 3, s4; DESIGN.md §195 e §200): `key` = 'b' + o número do sino (o jogador o tocou), 'e' + o número (a sala o
  // devolveu: a mesma nota voltando de longe, fria e com mais sala), 'h' + o número (a sala tentou devolver um sino PRESO: ele só estremece, um
  // baque surdo de bronze abafado, que cala o que ele ainda soava), 'r' (o quinto, o rachado, batido: um som quebrado) ou 's' (o rachado
  // respondendo baixinho, quando outro sino toca e o jogador está perto dele). Ver `bell`
  | 'sino'
  // O CAPÍTULO 3, A MAQUINARIA (DESIGN.md §200), das gravações que o jogo já tem: a PONTE LEVADIÇA (`key` 'desce' = solta e começa a deitar, a
  // corrente correndo; 'deita' = o tabuleiro de madeira bate na borda de pedra; 'sobe' = a corrente puxa de volta; 'ergue' = ela encosta de pé) e a
  // LAJE de pedra que sobe numa guia (`key` 'meia' = meio curso, ~0,75 s; 'sobe' = o curso inteiro, ~1,1 s; 'para' = encosta no batente)
  | 'drawbridge'
  | 'slab'
  // O GIZ DO ESCRIVÃO na Varanda (cap. 3, s5; §200): `key` = 'l' + k (o risco k dele, lá longe, do outro lado da fenda: baixo, abafado e com a
  // cauda longa) ou 'p' + k (o MESMO risco voltando na parede de cá, 1,7 s depois: mais perto, mais seco, mais claro; é ele que faz virar a
  // cabeça para o pilar). O mesmo trecho da mesma gravação nos dois (o risco k é sempre o mesmo); o 5º de cada grupo, o que corta, é mais longo
  | 'giz'
  // AS SALAS 12 E 13 DO CAPÍTULO 3 (sonoplasta, DESIGN.md §212 e §213). `v` = o volume (a sala o dá pela distância), `pan` = de que lado:
  //  · 'casaRisco' a CASA anota (Cinzas): a ponta riscando a pedra da porta (casa_risco.mp3), sempre o mesmo, o que quer que ela anote;
  //  · 'memoria' a RONDA dela (Cinzas), tudo como lembrança (abafado em cima e embaixo, mais lento, quase só a cauda longa: um pouco «fora» da
  //    sala): `key` 'passo' (os pés alternam sozinhos), 'brasa' (a chama de pontos sobe numa cesta), 'escreve' (o lápis no caderno), 'atira' (o
  //    arremesso do fogo) e 'lampiao' (o lampião pegando fogo);
  //  · 'gota' uma gota que cai numa poça: `key` 'poca' (do teto da caverna, 8 m) ou 'fundo' (16 m, do alto da fenda: a gota grande e a cauda dela);
  //  · 'ecoFala' o eco de No Fundo: `key` 'ponto' (o giz seco de um ponto da resposta), 'anel' (o anel do ZERO, um traço só), 'po' (a resposta se
  //    desfaz e o pó cai) e 'nao' (não é palavra: ele abaixa a cabeça; o toque do Eco, descendo e se apagando). Igual para qualquer resposta;
  //  · 'vento' o ar passando numa fresta (`key` 'fresta': a fresta do sul de No Fundo), uma rajada grave e abafada, do lado dela
  // A SALA 14, «Sempre Embaixo da Luz» (sonoplasta, DESIGN.md §214); 'gota' e 'vento' também levam `key` 'furo' (o furo do poço, 24 m acima):
  //  · 'voz' a fala do Escrivão chegando NUM POÇO (a caixa de fala a toca no lugar dos risquinhos de giz, quando a linha tem `voz`): `key` 'longe' (a
  //    fala, de cima e de longe) ou 'volta' (a volta dela no poço: os mesmos riscos, mais baixos e mais escuros);
  //  · 'escrivao' ele lá em cima, na ponte: `key` 'passo' (a bota no tabuleiro, os pés alternando sempre na mesma ordem), 'olha' (ele se inclina
  //    sobre o vão: a alça do lampião range) e 'grao' (um grão da borda partida cai os 18 m e bate no chão)
  | 'casaRisco'
  | 'memoria'
  | 'gota'
  | 'ecoFala'
  | 'vento'
  | 'voz'
  | 'escrivao'
  // A SALA 15, «Sozinha» (sonoplasta, DESIGN.md §216): a MÁQUINA DE ESPELHOS, `key` = 'tecla' (MAIS ou MENOS), 'abrir' (a tecla ABRIR: a mesma
  // pedra, um pouco mais grave; igual aceito ou recusado), 'giro' (o eixo anda um dente, 45°), 'afunda' e 'sobe' (um pilar com o Peso),
  // 'tampaFecha' e 'tampaAbre' (a tampa do furo), 'b' + k (a luz chega ao espelho k da rota, depois do ABRIR aceito; 0 = o receptor) e 'disco'
  | 'maquina'
  // A SALA 16, «Encharcada» (sonoplasta, DESIGN.md §215): a CISTERNA, `key` = 'comportaSobe' e 'comportaDesce' (a laje cintada de ferro), 'ralo' e
  // 'raloFecha' (a tampa de ferro do ralo, puxada pela corrente; e caindo de volta quando a bacia seca), 'afoga' (a água chega na cesta e afoga o
  // fogo do DADO: o do eco não se molha e não soa), 'boia' (o braço de uma boia começa a andar) e 'pocinho' (o segredo: o dado do Contável cai no
  // pocinho e LANÇAR acende). A água correndo é um laço (`aguaHold`), não um efeito
  | 'cisterna'
  // A SALA 17, «Todos Contra Mim» (sonoplasta, DESIGN.md §217): O TRIBUNAL DOS ECOS, `key` = 'g' + i + ':' + cs (a cadeira i começa a girar no disco
  // e gira por cs centésimos: pedra sobre pedra), 'v' + i + ':' + cs (no aceite, a cadeira i se vira para o jogador: o mesmo giro, mais lento e
  // grave), 'a' + i (a cadeira i para: o baque surdo), 'chama' (uma testemunha ergue a chama de pontos: o MESMO som para quem viu e para quem
  // repetiu, a cascata do boato é o mesmo som de testemunha em testemunha) e 'aceite' (a Casa aceitou: o peso da sala inteira por baixo das sete, e
  // o coro de bocas fechadas quando elas chegam). A porta oeste é o `door` com `key` 'rocha'; o altar da Troca, o `altarGlow` com `key` 'f4'
  | 'tribunal'
  // O CAPÍTULO 4, A TROCA (sonoplasta, docs/cap4/som.md): as misturas moram em audioCap4.ts. 'cap4' = as peças e as máquinas; 'lugar4' = o lugar e
  // a cena do Escrivão. O gesto da Troca é o método `troca`; o sino da praça, `sino` 'c' + quantas badaladas
  | 'cap4'
  | 'lugar4'
  | 'cap5' // (o capítulo 5, docs/cap5/som.md: audioCap5.ts)
  | 'cap6'; // (o capítulo 6, docs/cap6/som.md: audioCap6.ts)
// OS SONS QUE FALTAVAM NO CAPÍTULO 3 (sonoplasta, DESIGN.md §230): as salas 6 a 11, o alçapão do atalho e a lanterna de «No Fundo». Nenhum nome
// novo: são CHAVES novas (`key`) nos nomes que as salas já chamavam. Nenhuma diz o que falta fazer nem se está certo: cada uma soa o que se VÊ.
//  · 'burnout' 'lamparina' (s6): a lamparina de uma testemunha apagada com a mão, um sopro pequeno e o pavio chiando;
//  · 'ecoFala' 'armAbre' e 'armFecha' (s8): a portinha do armário de um vizinho; 'bate' (s10): o Contador bate um ponto na cabeça (um passo
//    contado); 'diz' + n (s10): ele DIZ o algarismo n, ponto a ponto (0 = o anel);
//  · 'sino' 'a1'/'a2' (s10): o sino da praça chama para a história 1 ou 2 do Contador (badaladas inteiras; o volume diz se é de perto);
//  · 'sino' 'p' (s8): o sino da porta da casa, puxado pelo visitante (o bronze de «Domingo» num sino pequeno, duas batidas do balanço);
//  · 'maquina' 'linha' e 'linhaVolta' (s8): a linha de giz na porta estica e encolhe; 'portaCasa' (s8): a folha de madeira abre; 'linguaSai',
//    'linguaVolta' e 'linguaPara' (s9): a barra de ferro na boca do pilar; 'conta' + i (s10): uma conta do ábaco, na vareta i;
//  · 'liftStart' 'laje' (s9) e 'cabine' (s11); 'liftStop' 'lajeAlto', 'lajeBaixo' e 'lajePeso' (s9: a laje no alto do pórtico, no fim das
//    correntes, ou encostada num peso parado: um baque surdo, sem ferro), 'cabine' e 'cabineEco' (s11: a gaiola no fim do curso, ou pendurada);
//  · 'weightDown' e 'weightUp' 'cesto' (s11): as pedras entrando no cesto do contrapeso e saindo dele;
//  · 'latchOpen' e 'latchShut' 'grade' (s11): uma grade de ferro subindo e descendo na guia;
//  · 'latchOpen' 'alcapao' (a torre da s10): o ferrolho corre e a tampa de ferro sobe; 'gateSill' 'alcapao' (a sala de cima): ela bate em pé;
//  · 'vento' 'lanterna' (s13): a lanterna de gaiola balança no pino quando o ar da fresta passa

// 0 = tudo ligado, 1 = só efeitos, 2 = mudo
export type AudioMode = 0 | 1 | 2;

// o que soa sob os pés: o piso (Room.surfaceAt) ou, se o passo subiu/desceu, o degrau
export type StepKind = 'stone' | 'rug' | 'plate' | 'water' | 'rubble' | 'stair' | 'wet' | 'raso'; // ('wet' = pedra molhada, capítulo 2)

// qual música: a da tela inicial (e dos créditos) ou a do jogo
export type MusicScene = 'title' | 'game';

// O PRÓLOGO EM MURAL (DESIGN.md §238; a tela: ui/conto/PrologoScreen.tsx; o combinado com o motor: story/prologo.ts). Os EVENTOS que a tela
// dispara, na ordem em que acontecem: 'prepara' (o motor vai mostrar o prólogo: o mundo cala e a música do jogo espera), 'achado' (a tela
// começou), 'faisca' n (a tentativa n do isqueiro, 0..2), 'pega' n (o braseiro n pegou de vez: 0 = o da esquerda, 1 = o da direita),
// 'quadro' n (o ATO n do filme começou, 0..6: §261, §262), 'vento' (o vento do fim), 'apaga' n (o fogo n apagou), 'escuro' (o preto), 'pular'
// (o jogador pulou: tudo desce rápido) e 'fim' (o prólogo acabou: o poço volta e a música do jogo conta os 22 s dela daqui)
export type ProEvento = 'prepara' | 'achado' | 'faisca' | 'pega' | 'quadro' | 'vento' | 'apaga' | 'escuro' | 'pular' | 'fim';
// a ponta do giz no quadro de agora (contoart.ts `pen`): f = o quadro; on = riscando um traço; x, y = onde (fração da tela); n = quantos traços
// já começaram; dots = quantos pontos (as estrelas); leg = quantos glifos da legenda já começaram e legX = onde o último; wipe = a dissolução
export interface ProGiz {
  f: number;
  on: boolean;
  x: number;
  y: number;
  n: number;
  dots: number;
  leg: number;
  legX: number;
  wipe: boolean;
}
// o estado do mural a cada quadro: o fogo dos dois braseiros (0..1, com o susto acima de 1), o vento (0..1) e o giz (só durante o conto)
export interface ProCena {
  fogo: [number, number];
  vento: number;
  giz: ProGiz | null;
}

// como está o lugar onde o jogador está (o motor calcula a partir de Room.ambience; DESIGN.md §60)
export interface AmbientState {
  wind: number; // 0..1 vento aqui (cresce perto das aberturas)
  size: number; // 0 = cubículo abafado .. 1 = salão enorme (reverberação e o "ar" da sala)
  drip: number; // 0..1 gotas por perto (0 = nenhuma)
  dripPan: number; // -1..1 de que lado pinga
  calm: boolean; // sem conversa, sem cena, sem escuro: a Casa pode "respirar"
  paused: boolean; // menu de pausa: o ambiente baixa
  dark?: number; // 0..1 o escuro da Casa: a música também recua
  fala?: boolean; // o dado (ou alguém, em glifos) está falando: o tema do Escrivão abre espaço (docs/som_escrivao.md)
  deslizar?: boolean; // (a gema 4) uma sala de um capítulo velho em que o Deslizar serve
  semMusica?: boolean; // (docs/cap5/som.md) aqui o silêncio é a cena: a música sai, e não começa
  quiet?: boolean; // área livre / respiro: menos música (frases curtas, silêncios longos; §79)
  chapter?: number; // o capítulo da sala (padrão 1): escolhe o QUARTO, a camada de ambiente (ambience.ts, CHAPTER_ROOM)
  quarto?: Partial<ChapterRoom>; // o que ESTA sala muda no quarto do capítulo (Room.ambience.quarto; o salão de 28 m da Balança Grande)
  // (docs/cap4/som.md) as águas e o cristal por perto (Room.ambience.fontes, já com a distância): o volume, o lado (-1..1) e o brilho (Hz)
  fontes?: Partial<Record<FonteSom, { v: number; pan: number; lp: number; tom?: number }>>;
}
// o que pode soar o tempo todo num ponto da sala: a cachoeira, a água do canal, o rio do outro lado da pedra (só o grave), o brilho dos cristais e uma
// bica (um fio de água caindo numa vasilha: a do barril da s15, a fonte da s17); e (docs/cap5/som.md) o sopro: o ar que sobe de um abismo
export type FonteSom = 'queda' | 'canal' | 'rio' | 'brilho' | 'bica' | 'sopro';
const FONTES: FonteSom[] = ['queda', 'canal', 'rio', 'brilho', 'bica', 'sopro'];
// o volume de cada um com o jogador em cima dele (medido contra a música do capítulo e o passo; docs/cap4/som.md)
const FONTE_VOL: Record<FonteSom, number> = { queda: 0.36, canal: 0.2, rio: 0.2, brilho: 0.18, bica: 0.36, sopro: 0.23 };

// (a lembrança, `memory`: o atraso, o trecho, o passa-alta e o passa-baixa, e quanto vai para o eco dos efeitos)
type MemOpts = { delay?: number; off?: number; dur?: number; hp?: number; lp?: number; echo?: number; sala?: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
// a curva suave de a a b (0 antes, 1 depois)
const sstep = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

// Muda quando qualquer arquivo de áudio é trocado: força o navegador/PWA a baixar de novo
const AUDIO_VERSION = 39;
// quanto duravam as notas antes de o silêncio do fim sair dos arquivos (tools/build_audio.py, `aparar`): o envelope da música conta com isto
const NOTA_DUR: Record<string, number> = { celesta: 3.128875, pizzicato_strings: 3.128875, timpani: 3.128875, tubular_bells: 3.128875, orchestral_harp: 3.128875, marimba: 1.4 };

const SFX_FILES = [
  'step_stone_l', 'step_stone_r', 'step_stair_l', 'step_stair_r', 'step_rubble_l', 'step_rubble_r', 'step_rug', 'step_plate', 'step_water',
  'land', 'throw1', 'throw2', 'recall', 'catch', 'put1', 'put2',
  'bounce1', 'bounce2', 'bounce3', 'bounce4', 'roll', 'locked', 'swap1', 'swap2', 'sweep', 'chalk1', 'chalk2',
  'erase', 'ignite', 'ignite_small', 'ignite_cloth', 'plate1', 'plate2', 'gem1', 'gem2', 'bell', 'gong', 'door_open', 'door_shut', 'rise',
  'doorclose1', 'error', 'burnout', 'fire', 'crackle', 'wind', 'gust', 'drip', 'boom', 'creak', 'settle',
  'book_open', 'book_close', 'book_flip1', 'book_flip2', 'book_flip3', 'latch',
  'bridge_lock', 'bridge_hold', 'bridge_break',
  // o capítulo 2 (docs/cap2/som.md): o quarto úmido, o passo em pedra molhada e os efeitos do Peso
  'c2_air', 'c2_trickle', 'drip2', 'c2_chain_far', 'c2_iron', 'step_wet_l', 'step_wet_r',
  'plate_down', 'plate_up', 'weight_down', 'weight_up', 'chain_run', 'lift_run', 'lift_start', 'lift_stop', 'scale_settle', 'heavy_drag',
  // a assinatura de cada face na troca (DESIGN.md §147)
  'face_fire', 'face_weight', 'face_echo',
  // o fim do capítulo 2 (DESIGN.md §162): a placa da porta subindo do chão
  'plate_rise',
  // os sons que faltavam no capítulo 2 (DESIGN.md §180)
  'gate_sill', 'pan_move', 'pan_stop', 'stone_fall', 'rope_snap', 'latch_shut', 'latch_open',
  // os sinos de «Domingo» (DESIGN.md §200): o sino de bronze (Lá 3; os outros três são ele mais depressa), o preso e o quinto, rachado
  'sino', 'sino_preso', 'sino_rachado',
  // o risco da Casa na porta de «Cinzas» (DESIGN.md §212)
  'casa_risco',
  // a bota do Escrivão no tabuleiro da ponte, ouvida do fundo do poço (DESIGN.md §214)
  'esc_passo',
  // a máquina de espelhos de «Sozinha» (DESIGN.md §216): o eixo, a tecla, a tampa do furo
  'maq_giro', 'maq_tecla', 'maq_tampa',
  // a cisterna de «Encharcada» (DESIGN.md §215): a água correndo (laço) e o fogo do dado se afogando
  'agua_corre', 'afoga',
  // o tribunal de «Todos Contra Mim» (DESIGN.md §217): a cadeira de pedra girando (e parando) e a chama de pontos erguendo
  'trib_cadeira', 'trib_chama',
  // os sons que faltavam no capítulo 3 (DESIGN.md §230): a porta de madeira da casa e a portinha de um armário (s8), a língua de ferro (s9), uma
  // conta do ábaco (s10) e o alçapão do atalho (o ferrolho e a tampa subindo; a tampa batendo em pé)
  'porta_casa', 'armario', 'ferro_lingua', 'conta', 'alcapao',
  // o prólogo em mural (DESIGN.md §238): o isqueiro (três tentativas) e o giz riscando a parede (laço)
  'pro_risca', 'pro_giz',
  // a viagem entre as metades (DESIGN.md §239): a grade da cabine, o tranco, a parada, a chegada, a máquina lá em cima (laço) e a caverna do fundo (laço)
  'vg_grade', 'vg_tranco', 'vg_para', 'vg_chega', 'vg_maquina', 'vg_caverna',
  'museu', // (o Museu dos Nomes, docs/cap4/som.md)
];
// (§239) onde começa a 2ª parte do vg_grade.mp3 (a grade SUBINDO, no fundo) e os pontos do caminho (0..1) em que a gaiola range de leve
const VG_ABRE = 2.3;
const VG_CREAK = [0.1, 0.27, 0.44, 0.58, 0.76, 0.9];
// (§238) as três tentativas do isqueiro no pro_risca.mp3 (início, duração)
const PRO_RISCA: [number, number][] = [[0, 0.4], [0.5, 0.45], [1.1, 0.62]];
// (§238) o volume da faixa da música do prólogo (rala como a da tela inicial; medido na faixa de demonstração)
const PRO_GAIN = 1.25;
// (docs/cap7/som.md) o volume da música dos finais, e o do fundo da Casa no secreto
const FIM7_GAIN = 2.1;
const FUNDO7_VOL = 3;
// (§238) os instrumentos da música do prólogo (uma seção só entra com todos eles prontos)
const PRO_INST = ['contrabass', 'voice_oohs', 'orchestral_harp', 'celesta', 'flute', 'string_ensemble_1', 'tubular_bells', 'timpani', 'cello', 'blown_bottle'];
// (docs/cap4/som.md, «Os filmes do Contador») o volume da faixa da música deles; as três partes do conto_caco.mp3 (início, duração); e, dos sons compridos
// de dentro do filme, quais deixas os deixam continuar (qualquer outra os solta: um plano pulado não arrasta o som do anterior)
const CONTO_GAIN = 1.36;
const CACO: [number, number][] = [[0, 0.5], [0.6, 1.3], [2.0, 0.8]];
// (as partes do baldes_quarto.mp3 e do baldes_agua.mp3, da 3ª história: os mesmos tempos de tools/build_audio.py)
const QUARTO = { dorme: [0, 2.6], treme: [2.7, 1.2], porta: [4.0, 0.5], palha: [4.6, 1.2] } as const;
const JUIZ = { puxa: [0, 0.95], solta: [1.05, 1.7], livro: [2.85, 0.55], ela: [3.5, 1.1], ele: [4.7, 1.35], folha: [6.15, 1.15] } as const; // (juiz_gente.mp3, a 4ª)
const BALDE = { entra: [0, 0.78], sai: [0.85, 0.82], pedra: [1.75, 0.62], balanca: [2.45, 0.95], vira: [3.45, 2.9] } as const;
// (e as deixas em que os sons compridos não somem: AFASTAM-SE, abafando, nesta constante de tempo)
const CONTO_LONGE: Record<string, number> = { c1sombra: 0.6, c2longe: 0.8, c2seca: 0.2, q5: 0.4 }; // (`q5`: a 3ª e a 4ª têm o ato 5)
const CONTO_VIVE: Record<string, string[]> = { c1rua: ['c1tijolo'], c1murmurio: ['balao'], c1arrasta: ['c1corda', 'c1arrasta', 'c1martelos'], c1corda: ['c1arrasta'], c1criancas: ['q4'], vento: ['c1criancas'], c1riso: ['q1'], c2canal: ['c2pes', 'c2comporta'], c2dentro: ['c2boca'], c2passaros: ['q4', 'c2cabecas'], c2volta: ['q4', 'c2festa'], c2festa: ['c2colher'], c2abre: [], c1porta: [], c1rola: [], c1martelos: [], c1traco: ['q3'], c3dorme: ['c3clarao'], c3sobem: ['q2'], c3vento: ['c3encosta', 'c3tira', 'c3deixa', 'c3palmas'], c3corre: ['c3trinca'], c3volta: [], c3praca: ['c3fala', 'c3cheio', 'c3passam', 'c3baixa'], c4rua: [], c4rola: ['c4quina'], c4vento: ['c4folha', 'c4fio', 'c4atras'], c4vem: [] };
// (§230) os arquivos de duas partes: onde começa a 2ª (s) — a portinha fechando, a língua parando, a tampa do alçapão batendo em pé
const ARM_CLOSE = 0.9;
const LINGUA_STOP = 1.2;
const ALCAPAO_BANG = 1.9;
// o sino da porta de «Ninguém em Casa» (§230): a boca de 26 cm pede Mi 5 (o menor de «Domingo», de 42 cm, é Sol 4); a mesma gravação, três vezes
// mais depressa (mais agudo E mais curto, como o sino pequeno)
const SINETA_RATE = 3;
// a altura de cada sino de «Domingo» (DESIGN.md §200): o 1 é o maior (Lá 3, a gravação como está), o 2 Dó, o 3 Mi, o 4 Sol. Terças empilhadas
// (Lá menor com sétima, o tom da música do capítulo): nenhum par fica a menos de uma terça, e o tamanho de cada sino na viga pede quase isso
// (as bocas de 0,72, 0,60, 0,50 e 0,42 m dão 0, 3,2, 6,3 e 9,3 semitons). Mais depressa = mais agudo E mais curto, como o sino menor
const BELL_RATE = [0, 1, Math.pow(2, 3 / 12), Math.pow(2, 7 / 12), Math.pow(2, 10 / 12)];
// as gotas grandes do drip2.mp3 (início em s; ~0,66 s cada) e os dois rangidos de ferro do c2_iron.mp3 (início, duração)
const DRIPS2 = [0, 0.7, 1.4, 2.1];
const IRONS: [number, number][] = [[0, 1.5], [2.6, 1.0]];
// as gotas do arquivo drip.mp3 (início em s; cada uma dura ~0,55 s)
const DRIPS = [0, 0.6, 1.2, 1.8, 2.4, 3.0];
// o baque da cadeira parando, no trib_cadeira.mp3 (o giro vai de 0 a 2,45 s)
const TRIB_SEAT = 2.6;
// a ordem é a de carregar: primeiro o que a tela inicial usa (ela pode ser a 1ª coisa que se ouve), depois o resto do jogo
// (DESIGN.md §225, §242) os que só a música de um capítulo usa (o número é o capítulo): decodificados só quando ela vai tocar
const CH_INST: Record<string, number> = { bassoon: 2, french_horn: 2, pizzicato_strings: 2, clarinet: 3, marimba: 3, english_horn: 4, vibraphone: 4 };
// (a gema 4) o que o Deslizar precisa numa sala dos capítulos 1 a 3
const VOLTA_FILES = ['c5_dado', 'c5_apaga', 'c5_chega', 'c5_desliza', 'c5_calha', 'c5_relogio', 'c4_brilho', 'c4_pedra'];
// o capítulo cuja música toca numa sala (do 5 em diante, a do 5 até os outros terem a deles; ela só usa instrumentos de todos os capítulos)
const musicCh = (ch: number) => Math.min(5, Math.max(1, ch));
const INSTRUMENTS = ['orchestral_harp', 'celesta', 'voice_oohs', 'contrabass', 'cello', 'string_ensemble_1', 'choir_aahs', 'tubular_bells', 'glockenspiel', 'flute', 'timpani', 'blown_bottle', 'bassoon', 'french_horn', 'pizzicato_strings', 'clarinet', 'marimba', 'english_horn', 'vibraphone', 'harpsichord']; // (de `bassoon` a `vibraphone`: as músicas dos capítulos 2, 3 e 4, music2/3/4.ts; o cravo: só o tema do Escrivão)


// ── a música do JOGO: Lá menor → Fá → Ré menor → Mi; cada acorde dura 16 s ──
interface Chord {
  root: number; // baixo (violoncelo)
  pad: number[]; // acorde das cordas/coro
  scale: number[]; // notas da harpa / celesta / flauta
}
const PROG: Chord[] = [
  { root: 45, pad: [57, 60, 64], scale: [57, 60, 62, 64, 67, 69, 72, 74, 76] },
  { root: 41, pad: [53, 57, 60], scale: [57, 60, 62, 65, 67, 69, 72, 74, 77] },
  { root: 38, pad: [50, 53, 57], scale: [57, 59, 62, 65, 67, 69, 71, 74, 77] },
  { root: 40, pad: [52, 56, 59], scale: [56, 59, 62, 64, 68, 71, 74, 76, 80] },
];
const CHORD_LEN = 16;

// ── a música da TELA INICIAL, "O Poço" (DESIGN.md §79): o dado no fundo do poço, a luz pálida lá em cima. Ré, grave e aberto; cada acorde
// dura 12 s, oito acordes por volta (96 s). O contrabaixo segura o chão, o coro (oohs) respira, a harpa cai devagar como gotas de luz, a
// celesta brilha de longe, um sino lá em cima e, de vez em quando, o sopro de uma garrafa: o ar passando pela boca do poço. O Lá maior
// (com o dó sustenido) é a luz. Ao fim de cada metade, o tema: lá, ré, mi, FÁ... e, na segunda, sobe até o lá (olhar para cima).
interface TChord {
  bass: number;
  pad: number[];
  arp: number[]; // notas da harpa (de cima para baixo) e da celesta
  light?: boolean; // o acorde da luz: entra um fio de cordas por cima
  sus?: number; // acorde suspenso: na metade, esta nota do pad vira a de baixo (a resolução)
}
const TPROG: TChord[] = [
  { bass: 38, pad: [50, 57, 64], arp: [62, 64, 65, 69, 72, 74, 76, 81] }, // Ré aberto (ré, lá, mi)
  { bass: 34, pad: [50, 53, 57], arp: [58, 62, 65, 69, 70, 74, 77, 81] }, // Si bemol com a sétima
  { bass: 36, pad: [52, 55, 60], arp: [60, 64, 67, 69, 72, 74, 76, 79] }, // Dó
  { bass: 33, pad: [52, 57, 61], arp: [57, 61, 64, 69, 73, 76, 81], light: true }, // Lá maior: a luz
  { bass: 38, pad: [50, 53, 57, 64], arp: [62, 65, 69, 72, 74, 76, 77, 81] }, // Ré menor com a nona
  { bass: 31, pad: [50, 55, 58], arp: [55, 58, 62, 65, 67, 70, 74, 77] }, // Sol menor
  { bass: 34, pad: [53, 58, 62], arp: [58, 62, 65, 70, 74, 77, 81] }, // Si bemol
  { bass: 33, pad: [52, 57, 62], arp: [57, 62, 64, 69, 74, 76, 81], light: true, sus: 61 }, // Lá suspenso que vira Lá maior
];
const T_LEN = 12;
// (a peça é rala: um pouco mais de volume na faixa para ela ficar perto da música do jogo. Era 1,35; com o coro sem invadir o acorde
// seguinte, a peça perdeu ~1,2 dB, e 1,55 devolve parte disso (o compressor da mesa achata: medido, −26,7 LUFS contra −22,7 da música do
// jogo, ~4 dB abaixo; antes da revisão, −25,7). DESIGN.md §79)
const TITLE_GAIN = 1.55;
// o volume do TEMA DO ESCRIVÃO (docs/som_escrivao.md: medido contra a música do jogo; o Pedro aprovou o tema DISCRETO)
const ESC_GAIN = 1;
// o tema (nota, tempo em s, nota longa?) na harpa, com a celesta uma oitava acima nas notas longas
const MOTIF_A: [number, number, boolean?][] = [[69, 0], [74, 0.9], [76, 1.6], [77, 2.3, true], [76, 4.0], [74, 4.8, true]];
const MOTIF_B: [number, number, boolean?][] = [[69, 0], [74, 0.9], [76, 1.6], [77, 2.3], [79, 3.0], [81, 3.7, true], [77, 5.6], [76, 6.4, true]];

interface Inst {
  notes: number[];
  bufs: Map<number, AudioBuffer>;
}
// as duas músicas têm cada uma a sua "faixa" (seco, reverberação e eco), com volume próprio: uma some enquanto a outra entra
type LaneName = 'game' | 'title' | 'pro' | 'esc' | 'nota' | 'volta' | 'fim'; // ('volta' = a do último altar do cap. 6, music6.ts) ('pro' = o prólogo em mural, §238; 'esc' = o tema do Escrivão; 'nota' = a nota do cartão do cap. 6, docs/cap6/som.md)
interface Lane {
  dry: GainNode;
  verb: GainNode;
  echo: GainNode;
}
interface NoteHandle {
  s: AudioBufferSourceNode;
  g: GainNode;
  t: number;
}
// o estado da música do jogo: tocando uma frase, sumindo (o fim da frase), ou em silêncio (o ambiente na frente)
type GameMusic = 'play' | 'fade' | 'rest';

// segura o valor de agora (para uma rampa nova sair dele, sem pulo)
const holdParam = (p: AudioParam, now: number) => {
  if (typeof p.cancelAndHoldAtTime === 'function') p.cancelAndHoldAtTime(now);
  else {
    const v = p.value;
    p.cancelScheduledValues(now);
    p.setValueAtTime(v, now);
  }
};

// Um laço que só existe enquanto toca (o quarto do capítulo 2 e os mecanismos): a fonte nasce quando o volume pedido passa de zero e, depois de
// ~4 s calada, para e sai do grafo (no celular nada fica tocando em silêncio; no capítulo 1 nenhum deles existe). Volume, altura e filtro
// mudam por rampa; o arquivo já foi decodificado no carregamento (nada é decodificado durante o jogo).
class LazyLoop {
  private s: AudioBufferSourceNode | null = null;
  private quietSince = 0;
  readonly g: GainNode;
  readonly lp: BiquadFilterNode;
  readonly pan: StereoPannerNode | null;
  private readonly ac: BaseAudioContext;
  private readonly buf: AudioBuffer;
  // `out` = o canal dos efeitos; `verb` = quanto vai para a reverberação do mundo (a sala curta ou longa, conforme o tamanho)
  constructor(ac: BaseAudioContext, buf: AudioBuffer, out: AudioNode, o: { lp?: number; pan?: boolean; verb?: [AudioNode, number] } = {}) {
    this.ac = ac;
    this.buf = buf;
    this.lp = ac.createBiquadFilter();
    this.lp.type = 'lowpass';
    this.lp.frequency.value = o.lp ?? 18000;
    this.lp.Q.value = 0.5;
    this.g = ac.createGain();
    this.g.gain.value = 0;
    this.pan = o.pan && ac.createStereoPanner ? ac.createStereoPanner() : null;
    let n: AudioNode = this.lp;
    if (this.pan) n = n.connect(this.pan);
    n.connect(this.g).connect(out);
    if (o.verb) {
      const v = ac.createGain();
      v.gain.value = o.verb[1];
      this.g.connect(v).connect(o.verb[0]);
    }
  }
  get playing() {
    return !!this.s;
  }
  // v = volume; tc = constante de tempo da rampa (s); rate = velocidade da gravação (a corrente mais depressa)
  set(v: number, now: number, tc = 0.3, rate = 0) {
    if (v > 0.0005) {
      this.quietSince = 0;
      if (!this.s) {
        const s = this.ac.createBufferSource();
        s.buffer = this.buf;
        s.loop = true;
        if (rate > 0) s.playbackRate.value = rate;
        s.connect(this.lp);
        s.start(now, Math.random() * this.buf.duration);
        this.s = s;
      }
    } else if (this.s) {
      if (!this.quietSince) this.quietSince = now;
      else if (now - this.quietSince > 4) {
        this.s.stop();
        this.s.disconnect();
        this.s = null;
      }
    }
    this.g.gain.setTargetAtTime(v, now, tc);
    if (rate > 0 && this.s) this.s.playbackRate.setTargetAtTime(rate, now, 0.12);
  }
  // (§238) some em ~0,1 s e a fonte para em `at` (o prólogo acabou: ninguém mais vai chamar `set`)
  kill(now: number, at: number) {
    this.g.gain.setTargetAtTime(0, now, 0.04);
    if (this.s) {
      this.s.stop(Math.max(now + 0.15, at));
      this.s = null;
    }
  }
}

export class Sfx {
  // O contexto de áudio nasce LOGO AO ABRIR A PÁGINA (`prepare`), ainda suspenso: assim as gravações baixam e decodificam enquanto a tela da
  // editora, a tela inicial e a tela de carregamento estão à vista (DESIGN.md §80). Som só sai depois do 1º toque/tecla (`unlock`): até lá,
  // `ac` responde null e nada é agendado (senão tudo tocaria junto quando o som fosse liberado). Nos testes, `init` recebe um contexto
  // offline (`real` = false), que já começa ligado.
  private ctx: BaseAudioContext | null = null;
  private real = true; // false = contexto offline (testes: gravar a faixa de demonstração)
  private on = false; // o som pode sair (o 1º gesto; no contexto offline, já)
  private get ac(): BaseAudioContext | null {
    return this.on ? this.ctx : null;
  }
  private master!: GainNode;
  private bus!: GainNode;
  private musicBus!: GainNode;
  private verbRet!: GainNode; // o que volta da reverberação longa
  private musicVerb!: GainNode; // a reverberação da música (segue o volume de música, como o som seco)
  private mDuck!: GainNode; // a música abre espaço (o "resolvido", a porta)
  private mDuckV!: GainNode;
  private mDelay!: DelayNode;
  private escRecuo: GainNode[] = []; // (seco, reverberação e eco) o quanto a música do jogo recua com o Escrivão à vista: 1 = toda, 0 = só o tema dele
  private lanes!: Record<LaneName, Lane>;
  private verbSend!: GainNode;
  private echoSend!: GainNode; // o eco dos EFEITOS (celesta e harpa das falas, da escrita...)
  // reverberação dos sons do MUNDO (passos, portas, fogo, gotas): mistura uma sala curta e a longa conforme o tamanho da sala
  private space!: GainNode;
  private shortRet!: GainNode;
  private longSend!: GainNode;
  private mode: AudioMode = 0;
  private buf = new Map<string, AudioBuffer>();
  private inst: Record<string, Inst> = {};
  // A MEMÓRIA DO CELULAR (DESIGN.md §225): os três instrumentos que só a música do capítulo 2 usa (music2.ts) ficam guardados COMPRIMIDOS (os
  // bytes do mp3, ~0,6 MB) e só são decodificados quando a música do capítulo 2 vai tocar; fora dele, saem da memória (decodificados eram
  // ~16 MB de som cru). No contexto offline (as faixas de demonstração) tudo é decodificado no começo, como antes
  private rawInst = new Map<string, Map<number, ArrayBuffer>>();
  private ch2Want = 0; // (§242) o capítulo cujos instrumentos estão decodificados (0 = nenhum; 2, 3 ou 4)
  private ch2Gen = 0;
  // laços contínuos
  private rollSrc: AudioBufferSourceNode | null = null;
  private rollG: GainNode | null = null;
  private fireG: GainNode | null = null;
  private fireLP: BiquadFilterNode | null = null;
  private firePanN: StereoPannerNode | null = null;
  private fireTarget = 0;
  private fireLevel = 0;
  private firePan = 0;
  private nextCrackle = 0;
  // ambiente: o vento (perto das aberturas), o "ar" da sala (o mesmo vento, bem grave e baixo), gotas, rajadas e a Casa respirando
  private windG: GainNode | null = null;
  private windLP: BiquadFilterNode | null = null;
  private toneG: GainNode | null = null;
  private amb: AmbientState = { wind: 0, size: 0.4, drip: 0, dripPan: 0, calm: false, paused: false };
  private windLevel = 0;
  private sizeLevel = 0.4;
  private windMod = 1; // o vento nunca fica igual: sobe e desce devagar (o laço não se percebe)
  private windModTo = 1;
  private windModAt = 0;
  private ambBoost = 1; // no silêncio da música, o ambiente sobe (~2,5 dB)
  private darkLevel = 0;
  private darkApplied = 0;
  private duckHold = 0; // até quando a música está aberta para um efeito, e quanto
  private duckDepth = 1;
  private fadedAll = false;
  private nextGust = 0;
  private nextDrip = 0;
  private nextBreath = 0;
  private breathKind = 0;
  // o QUARTO do capítulo (ambience.ts, CHAPTER_ROOM; docs/cap2/som.md): os laços dele só existem enquanto tocam (no capítulo 1, nenhum)
  private spaceLP: BiquadFilterNode | null = null; // o brilho da reverberação do mundo
  private qAir: LazyLoop | null = null; // o ar da catacumba funda
  private qTrickle: LazyLoop | null = null; // a água escorrendo
  private qChain: LazyLoop | null = null; // a corrente correndo (`chain`)
  private qLift: LazyLoop | null = null; // o elevador andando (`lift`)
  private chainTarget = 0;
  private chainPan = 0;
  private liftTarget = 0;
  private nextIron = 0;
  private ironKind = 0;
  private qSize = 1; // (o sizeK, o nearK e o windTone do quarto, chegando devagar)
  private qNear = 1;
  private qTone = 1;
  private chainN = 0; // (o próximo trecho do puxão de corrente: em rodízio, sem sorteio)
  // (§180) a corrente das RODAS andando (`chainHold`, chamado a cada quadro por roda que anda): o maior nível pedido no quadro, e quando foi
  private chainHeld = 0;
  private chainHeldAt = -9;
  // (§180) a pedra caindo em cadeia (as que caem juntas viram uma cascata curta) e a placa afundando (várias no mesmo quadro: um som só)
  private stoneAt = -9;
  private stoneN = 0;
  private plateDownAt = -9;
  private paramAt = 0;
  // o ECO DO POÇO (salas muito altas: o salão de 28 m da Balança Grande): a reflexão do chão no teto e de volta, e a de parede a parede, que se
  // repetem um pouco. Só processamento dos sons do mundo (os mesmos que vão para a reverberação); fica em zero onde o quarto não pede
  private shaftIn: GainNode | null = null;
  private shaftD: DelayNode | null = null;
  private quartoKey: Partial<ChapterRoom> | undefined = undefined; // (o quarto da sala, montado só quando a sala muda: nada é criado a cada quadro)
  private quartoCh = 1;
  private quartoQ: ChapterRoom = chapterRoom(1);
  // os últimos passos do jogador (quando, qual gravação, como tocou): o 1º ECO os devolve (`echoSteps`, o fecho do capítulo 2)
  private stepHist: { t: number; b: AudioBuffer; rate: number; cut: number; vol: number; side: 'l' | 'r' }[] = [];
  private foot = 0; // pé esquerdo / direito (alternam sempre na mesma ordem)
  private duckUntil = 0; // até quando o ambiente fica mais baixo (uma porta, um erro)
  private corte = [0, 0]; // (cap. 7) de quando a quando o ar do lugar se CALA de vez, em seco
  private lastStep = 0;
  // giz
  private scratchNext = 0;
  private scratchNode: GainNode | null = null;
  private lastBounce = 0;
  // o resolvido e a porta (o violoncelo da porta dá lugar ao do resolvido)
  private flipN = 0; // (a próxima tomada da virada de página)
  private faceV: { s: AudioBufferSourceNode; g: GainNode }[] = []; // o que a última troca de face ainda está tocando (uma troca nova corta)
  // a Ponte de Frases: várias lajes de uma vez não viram um estrondo (um arrasto só; as travas em cascata curta)
  private bridgeRiseAt = -9;
  private bridgeLockAt = -9;
  private bridgeLockN = 0;
  private solvedAt = -99;
  // música do jogo
  private musicScene: MusicScene = 'game';
  private wantScene: { s: MusicScene; wait?: number } | null = null;
  private gm = { st: 'rest' as GameMusic, until: 6, left: 0, phraseEnd: 0, fadeAt: 0, faded: false, started: false };
  // a frase do capítulo 2 (music2.ts) é uma LISTA de notas pronta: agendada aos poucos a partir de `l2At`; `phraseCh` é o capítulo da frase
  // que está tocando (ao cruzar para uma sala de outro capítulo, ela sai e a próxima já é a do capítulo novo)
  private l2: Note2[] | null = null;
  private l2i = 0;
  private l2At = 0;
  private l2Len = 0;
  private phraseCh = 1;
  private mt: { chords?: number; rest?: number } = {}; // (testes) frases e silêncios mais curtos
  private chordAt = 0;
  private chordIdx = 0;
  private nextHarp = 0;
  private nextCelesta = 0;
  private nextFlute = 0;
  private nextTimpani = 0;
  // (§238) o PRÓLOGO EM MURAL: se está tocando, em que fase e quadro; o mundo calado (`worldK`); a saída própria dele (volume dos efeitos →
  // `proOut`, a porta que fecha no preto e ao pular); as notas da seção que toca (uma seção nova solta as da anterior); os laços (os dois
  // braseiros, o vento, o giz) e o que o giz fez no quadro anterior
  private proOn = false;
  private proFase: ProEvento | '' = '';
  private proQ = -1;
  private proPegou = false;
  private worldK = 1;
  private proBus: GainNode | null = null;
  private proOut: GainNode | null = null;
  private proVerb: GainNode | null = null;
  private proNotes: NoteHandle[] = [];
  private proFire: (LazyLoop | null)[] = [];
  private proWind: LazyLoop | null = null;
  private proGiz: LazyLoop | null = null;
  private proGizRate = 1;
  private proGizLast: ProGiz | null = null;
  private proGizAt = 0;
  private proPend: ProSecao | null = null;
  private proParamAt = 0;
  private proGizParAt = 0;
  private proCrk = [0, 0];
  // (as histórias do Contador) qual está tocando (0 = nenhuma); o trecho de agora (cada um tem a saída dele, que se fecha quando o próximo entra), a batida
  // dele, quantas vezes cada deixa já veio neste ato, a deixa que espera os instrumentos, e os sons compridos que ainda soam
  private contoN: 0 | 1 | 2 | 3 | 4 | 5 = 0;
  private contoTrecho: { out: Lane; notas: NoteHandle[]; fecho?: boolean }[] = [];
  private contoT0 = 0;
  private contoPulso = 0;
  private contoVez = new Map<string, number>();
  private contoPend: string | null = null;
  private contoV: { nome: string; g: GainNode; s: AudioBufferSourceNode; t: number; f?: BiquadFilterNode }[] = [];
  private contoFecho = false; // (o último acorde do filme já tocou: daí em diante ninguém o solta, só o «pular»)
  private contoGizAt = 0; // (quando o giz da parede riscou pela última vez: parou = o desenho está crescendo)
  // música da tela inicial
  private titleOn = false;
  private tAt = 0;
  private tIdx = 0;
  private nextTHarp = 0;
  private nextTCel = 0;
  private nextTBell = 0;
  private nextTBottle = 0;
  private tMotifFrom = 0;
  private tMotifUntil = 0;
  played = 0; // só pra testes
  steps = 0;
  log: string[] = []; // (testes, só em desenvolvimento) as últimas gravações que tocaram
  logN = 0; // quantas já tocaram (testes)
  private dbg(n: string) {
    if (!import.meta.env.DEV) return;
    this.logN++;
    this.log.push(n);
    if (this.log.length > 60) this.log.shift();
  }
  // (testes) o ambiente como o motor de som o vê agora
  debug() {
    // (docs/cap4/som.md) as gravações do capítulo 4: quantas decodificadas agora, e o volume de cada laço que toca
    const c4 = { n: C4_FILES.filter((n) => this.buf.has(n)).length, ...Object.fromEntries(Object.entries(this.c4L ?? {}).filter(([, q]) => q?.playing).map(([k, q]) => [k, +q!.g.gain.value.toFixed(3)])) };
    return { c4, chapter: this.amb.chapter ?? 1, semMusica: !!this.amb.semMusica, quarto: !!this.amb.quarto, shaft: this.shaftIn ? +this.shaftIn.gain.value.toFixed(2) : null, verbLP: this.spaceLP ? Math.round(this.spaceLP.frequency.value) : null, air: !!this.qAir?.playing, trickle: !!this.qTrickle?.playing, chain: +this.chainTarget.toFixed(2), chainHeld: this.ac && this.ac.currentTime - this.chainHeldAt < 0.15 ? +this.chainHeld.toFixed(2) : 0, lift: +this.liftTarget.toFixed(2), nextIron: this.ac ? +(this.nextIron - this.ac.currentTime).toFixed(1) : null, wind: +this.windLevel.toFixed(2), size: +this.sizeLevel.toFixed(2), fire: +this.fireLevel.toFixed(2), firePan: +this.firePan.toFixed(2), drip: +this.amb.drip.toFixed(2), calm: this.amb.calm, boost: +this.ambBoost.toFixed(2), nextBreath: this.ac ? +(this.nextBreath - this.ac.currentTime).toFixed(1) : null, nextGust: this.ac ? +(this.nextGust - this.ac.currentTime).toFixed(1) : null, viagem: this.vgInfo() };
  }
  // (testes, §239) a viagem como o som a vê: a fase, a altura, quanto tomou do ambiente e o volume de cada laço
  private vgInfo() {
    const vg = this.vg;
    if (!vg) return null;
    const lv: Record<string, number> = {};
    for (const [n, L] of Object.entries(this.vgL ?? {})) lv[n] = L?.playing ? +L.g.gain.value.toFixed(3) : 0;
    return { fase: vg.fase, k: +vg.k.toFixed(2), vel: +this.vgVel.toFixed(2), amb: +this.vgAmb.toFixed(2), creak: vg.creak, lacos: lv };
  }
  // (testes) o estado da música: qual toca, em que fase, quanto falta
  music() {
    const now = this.ac ? this.ac.currentTime : 0;
    const lv = (n: LaneName) => (this.lanes ? +this.lanes[n].dry.gain.value.toFixed(2) : null);
    return {
      scene: this.musicScene,
      title: this.titleOn,
      titleChords: this.tIdx, // quantos acordes da peça do menu já foram agendados
      gameChords: this.chordIdx,
      phraseCh: this.phraseCh, // o capítulo da frase (2 = «O Contrapeso», music2.ts)
      list2: this.l2 ? `${this.l2i}/${this.l2.length}` : null, // quantas notas da frase do capítulo 2 já foram agendadas
      ch2Inst: [...this.rawInst.keys()].filter((n) => this.inst[n]).length, // (§225) quantos dos instrumentos de capítulo (2, 3, 4) estão decodificados agora
      chInst: this.ch2Want, // (§242) de que capítulo são
      st: this.gm.st,
      chordsLeft: this.gm.left,
      untilIn: +(this.gm.until - now).toFixed(1),
      phraseEndIn: +(this.gm.phraseEnd - now).toFixed(1),
      game: lv('game'),
      titleLane: lv('title'),
      duck: this.mDuck ? +this.mDuck.gain.value.toFixed(2) : null,
      bus: this.musicBus ? +this.musicBus.gain.value.toFixed(3) : null, // o canal da música (volume, modo e o escuro da Casa)
      verbBus: this.musicVerb ? +this.musicVerb.gain.value.toFixed(3) : null,
      dark: +this.darkApplied.toFixed(2),
      boost: +this.ambBoost.toFixed(2),
      quiet: !!this.amb.quiet,
      solvedAgo: +(now - this.solvedAt).toFixed(1),
      esc: { on: this.escOn, modo: this.escModo, trecho: this.escI, nota: this.escK, vol: lv('esc'), recuo: this.escRecuo[0] ? +this.escRecuo[0].gain.value.toFixed(3) : null }, // (o tema do Escrivão)
      pro: this.proOn ? { fase: this.proFase, q: this.proQ, notes: this.proNotes.length + this.contoTrecho.reduce((a, q) => a + q.notas.length, 0), lane: lv('pro'), world: this.worldK, conto: this.contoN } : null, // (§238) o prólogo
    };
  }
  // (testes) encurta as frases (`chords` acordes antes do fim) e os silêncios (`rest` s); `end` termina a frase já
  musicTest(o: { chords?: number; rest?: number; end?: boolean; restNow?: number }) {
    this.mt = { chords: o.chords ?? this.mt.chords, rest: o.rest ?? this.mt.rest };
    if (o.end && this.gm.st === 'play') {
      this.gm.left = 0;
      if (this.l2 && this.ac) {
        // (a do capítulo 2: pula para o fim da lista e some já)
        this.l2i = this.l2.length;
        this.l2Len = this.ac.currentTime - this.l2At + 4;
      }
    }
    if (o.restNow !== undefined && this.ac) {
      this.gm.st = 'rest';
      this.gm.until = this.ac.currentTime + o.restNow;
      this.laneTo('game', 0, 1);
    }
  }
  // (DESIGN.md §210, a sala do Juiz) A MÚSICA CALA NA HORA: o tremor diante do Juiz corta a frase em curso (~0,2 s) e o silêncio dura `secs`
  // (Infinity = até chamar de novo com 0); com 0, um silêncio que não tinha fim acaba em ~4 s e a próxima frase entra no tempo dela, devagar
  silence(secs: number) {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    const g = this.gm;
    if (secs > 0) {
      g.st = 'rest';
      g.until = now + secs;
      this.l2 = null;
      this.laneTo('game', 0, 0.07);
    } else if (g.st === 'rest' && g.until > now + 4) g.until = now + 4;
  }
  private loaded = 0;
  // quantos ARQUIVOS já estão prontos (para a barra da tela de carregamento); os instrumentos só se sabem depois de ler o índice
  private filesDone = 0;
  private filesTotal = SFX_FILES.length + 110;
  // (DESIGN.md §317) O QUE A BARRA ESPERA: os efeitos e os instrumentos de sempre (a tela inicial, o prólogo, o capítulo 1). As gravações dos capítulos 4 a 7 e os
  // instrumentos de um capítulo só vêm logo a seguir, por trás do jogo; quem abre um salvo da metade de baixo (`tudoJa`) espera por elas também, como antes
  tudoJa = false;
  private chegouTudo = false;
  private loadP: Promise<void> | null = null;
  get state() {
    return this.ac ? this.ac.state : 'sem-contexto';
  }
  get ready() {
    return this.loaded;
  }
  // 0..1: quanto das gravações já está pronto (1 também quando não há áudio no aparelho, para ninguém esperar à toa)
  get progress() {
    if (!this.ctx) return this.noAudio ? 1 : 0;
    return Math.min(1, this.filesDone / this.filesTotal);
  }
  private noAudio = false;

  private vol = { master: 0.8, music: 0.6, sfx: 0.8 };
  setMode(m: AudioMode) {
    this.mode = m;
    this.applyMode();
  }
  // volumes da aba Áudio (0 a 1): geral, música, efeitos
  setVolumes(master: number, music: number, sfx: number) {
    this.vol = { master, music, sfx };
    this.mode = master <= 0 ? 2 : music <= 0 ? 1 : 0;
    this.applyMode();
  }

  // o volume da música: o botão de música (1 = o padrão) e o escuro da Casa (a música recua com a luz)
  private musicK() {
    return (this.mode === 0 ? this.vol.music / 0.6 : 0) * (1 - 0.6 * this.darkApplied);
  }
  private applyMusic(tc: number) {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    const k = this.musicK();
    // (o seco da música sempre foi 0,2 do canal; a reverberação ia inteira: as proporções continuam, mas agora a reverberação também segue o
    // volume de música e some com ela)
    this.musicBus.gain.setTargetAtTime(0.2 * k, t, tc);
    this.musicVerb.gain.setTargetAtTime(k, t, tc);
  }
  private applyMode() {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    this.master.gain.setTargetAtTime(this.mode === 2 ? 0 : this.vol.master / 0.8, t, 0.05);
    this.applyMusic(0.4);
    this.bus.gain.setTargetAtTime(0.85 * (this.vol.sfx / 0.8) * this.worldK, t, 0.05);
    this.space.gain.setTargetAtTime(this.worldK, t, 0.05); // (§238: o mundo calado durante o prólogo, inclusive a cauda da reverberação)
    this.proBus?.gain.setTargetAtTime(0.85 * (this.vol.sfx / 0.8), t, 0.05);
  }

  // cria o contexto de áudio (suspenso) e começa a baixar e decodificar as gravações: não precisa de gesto
  prepare() {
    if (!this.ctx && !this.noAudio) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      let ac: AudioContext | null = null;
      try {
        ac = AC ? new AC() : null;
      } catch {
        ac = null;
      }
      if (!ac) {
        this.noAudio = true;
        return;
      }
      void this.init(ac, true);
    }
  }

  // o 1º toque/tecla do jogador: o som pode sair (o navegador só deixa depois de um gesto)
  unlock() {
    this.prepare();
    const ac = this.ctx;
    if (!ac) return;
    if (!this.on) this.start();
    if (this.real && ac.state !== 'running') void (ac as AudioContext).resume();
  }
  get unlocked() {
    return this.on;
  }

  // monta a mesa de som num contexto (o de verdade, ou um OfflineAudioContext nos testes) e carrega tudo; a promessa resolve quando acabou.
  // O de verdade fica mudo até o 1º gesto (`unlock` → `start`); o offline liga já
  init(ac: BaseAudioContext, real = true) {
    this.ctx = ac;
    this.real = real;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    this.master = ac.createGain();
    this.master.connect(comp).connect(ac.destination);
    this.bus = ac.createGain();
    this.bus.gain.value = 0.85;
    this.bus.connect(this.master);

    // reverb de sala (só processamento: o som continua sendo o das gravações)
    const len = Math.floor(ac.sampleRate * 3.2);
    const ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
    }
    const conv = ac.createConvolver();
    conv.buffer = ir;
    this.verbSend = ac.createGain();
    this.verbSend.gain.value = 1;
    const verbRet = (this.verbRet = ac.createGain());
    verbRet.gain.value = 0.55;
    this.verbSend.connect(conv).connect(verbRet).connect(this.master);
    // eco dos efeitos (celesta e harpa): sai pelo canal dos efeitos (antes saía pelo da música e sumia com ela)
    const fd = ac.createDelay(1.5);
    fd.delayTime.value = 0.52;
    const ffb = ac.createGain();
    ffb.gain.value = 0.34;
    this.echoSend = ac.createGain();
    this.echoSend.connect(fd);
    fd.connect(ffb).connect(fd);
    const fOut = ac.createGain();
    fOut.gain.value = 0.24; // (o mesmo nível de antes, quando passava pelo canal da música a 0,2)
    fd.connect(fOut).connect(this.bus);
    fd.connect(this.verbSend);

    // MÚSICA: o canal seco e o da reverberação, cada um com o "abrir espaço"; o eco próprio; e as duas faixas (jogo, tela inicial)
    this.musicBus = ac.createGain();
    this.musicBus.gain.value = 0;
    this.mDuck = ac.createGain();
    this.musicBus.connect(this.mDuck).connect(this.master);
    this.musicVerb = ac.createGain();
    this.musicVerb.gain.value = 0;
    this.mDuckV = ac.createGain();
    this.musicVerb.connect(this.mDuckV).connect(this.verbSend);
    this.mDelay = ac.createDelay(1.5);
    this.mDelay.delayTime.value = 0.52;
    const mfb = ac.createGain();
    mfb.gain.value = 0.34;
    this.mDelay.connect(mfb).connect(this.mDelay);
    this.mDelay.connect(this.musicBus);
    this.mDelay.connect(this.musicVerb);
    const lane = (): Lane => {
      const dry = ac.createGain();
      const verb = ac.createGain();
      const echo = ac.createGain();
      for (const g of [dry, verb, echo]) g.gain.value = 0;
      dry.connect(this.musicBus);
      verb.connect(this.musicVerb);
      echo.connect(this.mDelay);
      return { dry, verb, echo };
    };
    this.lanes = { game: lane(), title: lane(), pro: lane(), esc: lane(), nota: lane(), volta: lane(), fim: lane() };
    // (docs/som_escrivao.md) entre a faixa do jogo e a mesa, um volume só do tema do Escrivão: a música recua e volta por aqui, e as frases dela seguem o
    // relógio delas por baixo, sem saber (o `laneTo` do jogo e este não se atropelam)
    const { game } = this.lanes;
    this.escRecuo = ([[game.dry, this.musicBus], [game.verb, this.musicVerb], [game.echo, this.mDelay]] as [GainNode, AudioNode][]).map(([de, para]) => {
      const g = ac.createGain();
      de.disconnect();
      de.connect(g).connect(para);
      return g;
    });
    // (§238) a saída dos efeitos do prólogo: o volume dos efeitos (`proBus`, como o canal do mundo) e a porta dele (`proOut`)
    this.proBus = ac.createGain();
    this.proBus.gain.value = 0.85;
    this.proBus.connect(this.master);
    this.proOut = ac.createGain();
    this.proOut.connect(this.proBus);
    this.proVerb = ac.createGain(); // (a reverberação dos efeitos do prólogo passa pela mesma porta)
    this.proVerb.connect(this.verbSend);

    // a sala curta (~0,9 s, só processamento como a longa): corredores e câmaras pequenas abafam; salões altos vão para a longa
    const sl = Math.floor(ac.sampleRate * 0.9);
    const irS = ac.createBuffer(2, sl, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = irS.getChannelData(c);
      for (let i = 0; i < sl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / sl, 3.2);
    }
    const convS = ac.createConvolver();
    convS.buffer = irS;
    this.space = ac.createGain();
    this.shortRet = ac.createGain();
    this.longSend = ac.createGain();
    // (o brilho do eco: no capítulo 1 aberto; na pedra molhada e de teto baixo do capítulo 2, abafado; ambience.ts verbLP)
    this.spaceLP = ac.createBiquadFilter();
    this.spaceLP.type = 'lowpass';
    this.spaceLP.frequency.value = 18000;
    this.spaceLP.Q.value = 0.5;
    this.space.connect(this.spaceLP);
    this.spaceLP.connect(convS).connect(this.shortRet).connect(this.master);
    this.spaceLP.connect(this.longSend).connect(this.verbSend);
    // o eco do poço: duas reflexões (chão-teto-chão e parede-parede), a primeira se repetindo baixo, abafadas (pedra molhada não devolve o
    // agudo), e a cauda longa por cima delas. Nasce em zero (nenhuma sala do capítulo 1 a usa)
    this.shaftIn = ac.createGain();
    this.shaftIn.gain.value = 0;
    this.shaftD = ac.createDelay(0.5);
    this.shaftD.delayTime.value = 0.165;
    const sd2 = ac.createDelay(0.5);
    sd2.delayTime.value = 0.118;
    const sLP = ac.createBiquadFilter();
    sLP.type = 'lowpass';
    sLP.frequency.value = 1500;
    sLP.Q.value = 0.4;
    const sFb = ac.createGain();
    sFb.gain.value = 0.3;
    const s2g = ac.createGain();
    s2g.gain.value = 0.6;
    const sOut = ac.createGain();
    sOut.gain.value = 0.55;
    this.spaceLP.connect(this.shaftIn);
    this.shaftIn.connect(this.shaftD).connect(sLP);
    this.shaftIn.connect(sd2).connect(s2g).connect(sLP);
    sLP.connect(sFb).connect(this.shaftD);
    sLP.connect(sOut).connect(this.master);
    sOut.connect(this.longSend);
    this.loadP = this.loadAll();
    if (!real) this.start();
    return this.loadP;
  }

  // o som liga: a sala, o relógio do ambiente e da música, o volume e a música pedida antes de o som ligar (a tela inicial, ou o jogo)
  private start() {
    const ac = this.ctx!;
    this.on = true;
    this.setSpace(this.sizeLevel);
    const t0 = ac.currentTime;
    this.nextBreath = t0 + rand(70, 120);
    this.nextGust = t0 + rand(6, 14);
    this.nextIron = t0 + rand(15, 35);
    this.gm = { st: 'rest', until: t0 + 6, left: 0, phraseEnd: 0, fadeAt: 0, faded: false, started: false };
    this.l2 = null;
    this.applyMode();
    const w = this.wantScene;
    this.wantScene = null;
    if (w) this.scene(w.s, { wait: w.wait });
    // (§238) o som ligou no meio do prólogo (o 1º gesto veio depois de ele começar): a música do jogo continua esperando, e a do prólogo entra
    // na seção de agora
    if (this.proOn) this.proLate();
  }

  suspend(on: boolean) {
    if (!this.ac || !this.real) return;
    const ac = this.ac as AudioContext;
    if (on) void ac.suspend();
    else void ac.resume();
  }

  // ── carregamento das gravações ──────────────────────────────────────────
  private async decode(url: string): Promise<AudioBuffer | null> {
    try {
      const r = await fetch(url);
      if (!r.ok) return null;
      return await this.ctx!.decodeAudioData(await r.arrayBuffer());
    } catch {
      return null;
    }
  }

  private async loadAll() {
    const base = `${import.meta.env.BASE_URL}audio/`;
    // efeitos primeiro (são pequenos), depois os instrumentos da música
    const tudoJa = this.tudoJa || !this.real; // (o teste que grava o som num arquivo precisa de todas)
    const manP: Promise<Record<string, number[]>> = fetch(`${base}inst/manifest.json?v=${AUDIO_VERSION}`)
      .then((r) => r.json())
      .catch(() => ({}));
    const depois = INSTRUMENTS.filter((n) => this.real && n in CH_INST && !tudoJa);
    const antes = INSTRUMENTS.filter((n) => !depois.includes(n));
    // (os do capítulo 4 em diante: só os bytes; decodificam quando o jogador chega à metade de baixo do mundo, `c4Tick`)
    const c4 = () =>
      Promise.all(
        C4_FILES.map(async (n) => {
          try {
            const q = await fetch(`${base}sfx/${n}.mp3?v=${AUDIO_VERSION}`);
            if (q.ok) this.c4Raw.set(n, await q.arrayBuffer());
          } catch {
            /* sem esta gravação */
          }
          if (tudoJa) this.filesDone++;
        }),
      );
    const insts = manP.then(async (man) => {
      this.filesTotal = SFX_FILES.length + (tudoJa ? C4_FILES.length : 0) + antes.reduce((a, n) => a + (man[n]?.length ?? 0), 0);
      await Promise.all(antes.map((n) => this.instrumento(base, n, man[n] ?? [], true)));
    });
    await Promise.all([
      ...SFX_FILES.map(async (n) => {
        const b = await this.decode(`${base}sfx/${n}.mp3?v=${AUDIO_VERSION}`);
        if (b) this.buf.set(n, b);
        this.loaded++;
        this.filesDone++;
      }),
      ...(tudoJa ? [c4()] : []),
    ]);
    if (!this.real) await this.c4Decode();
    // (o toque do Eco de trás para frente, para o eco do dado nascendo: invertido aqui, uma vez, sem decodificar nada de novo)
    const fe = this.buf.get('face_echo');
    if (fe) {
      const r = this.ctx!.createBuffer(fe.numberOfChannels, fe.length, fe.sampleRate);
      for (let c = 0; c < fe.numberOfChannels; c++) r.getChannelData(c).set(fe.getChannelData(c).slice().reverse());
      this.buf.set('face_echo_rev', r);
    }
    this.startLoops();
    await insts.catch(() => undefined); // (sem instrumentos: só os efeitos tocam)
    this.filesDone = this.filesTotal; // (o que falhou não vai chegar: a barra não fica esperando)
    if (!tudoJa) {
      const man = await manP;
      await Promise.all(depois.map((n) => this.instrumento(base, n, man[n] ?? [], false)));
      await c4();
    }
    this.chegouTudo = true;
  }
  // um instrumento inteiro. Os de um capítulo só (`CH_INST`) ficam em bytes e decodificam quando a música deles pede (`ch2Decode`)
  private async instrumento(base: string, name: string, notes: number[], conta: boolean) {
    const url = (m: number) => `${base}inst/${name}/${m}.mp3?v=${AUDIO_VERSION}`;
    if (this.real && name in CH_INST) {
      const raw = new Map<number, ArrayBuffer>();
      await Promise.all(
        notes.map(async (m) => {
          try {
            const r = await fetch(url(m));
            if (r.ok) raw.set(m, await r.arrayBuffer());
          } catch {
            /* sem esta nota */
          }
          if (conta) this.filesDone++;
        }),
      );
      this.rawInst.set(name, raw);
      this.loaded++;
      if (this.ch2Want === CH_INST[name]) void this.ch2Decode(name, this.ch2Gen); // (a música do capítulo já pediu antes de os bytes chegarem)
      return;
    }
    const inst: Inst = { notes, bufs: new Map() };
    await Promise.all(
      notes.map(async (m) => {
        const b = await this.decode(url(m));
        if (b) inst.bufs.set(m, b);
        if (conta) this.filesDone++;
      }),
    );
    this.inst[name] = inst; // (só entra quando todas as notas chegaram: a música não começa com um instrumento pela metade)
    this.loaded++;
  }

  // AS GRAVAÇÕES DO CAPÍTULO 4 (docs/cap4/som.md): decodificadas quando o jogador está numa sala do 4 em diante, ou na cabine que leva a elas (a
  // viagem dura ~11 s: chegam prontas), e soltas quando ele volta para cima. Nunca no quadro de um som: `sample` sem a gravação não toca nada
  private c4Raw = new Map<string, ArrayBuffer>();
  private c4On: '' | 'volta' | 'tudo' = '';
  private c4Gen = 0;
  private c4L: Record<FonteSom | 'cav' | 'desliza' | 'luz' | 'bola0' | 'bola1' | 'bola2' | 'trilho' | 'polida' | 'assento' | 'calha' | 'calhaL' | 'ressoa' | 'corpo' | 'rego' | 'ar' | 'orbe' | 'elev', LazyLoop | null> | null = null;
  private bicaTom = 1; // (a altura da última bica: saindo de perto, ela some sem mudar de altura)
  private c4Tick() {
    // ('volta': numa sala de um capítulo velho em que o Deslizar voltou a servir, a gema 4: só as poucas gravações de que ela precisa)
    const want = !!this.vg || this.contoN > 0 || (this.amb.chapter ?? 1) >= 4 ? 'tudo' : this.amb.deslizar ? 'volta' : '';
    if (want === this.c4On || !this.real || (want && this.c4Raw.size < C4_FILES.length && !this.chegouTudo)) return;
    if (want === 'tudo' || (want && !this.c4On)) void this.c4Decode(want);
    else {
      // (soltar; e, se é a volta que segue, as dela vêm no quadro seguinte)
      this.c4On = '';
      this.c4Gen++;
      const now = this.ctx!.currentTime;
      if (this.c4L) for (const L of Object.values(this.c4L)) L?.kill(now, now + 0.6);
      this.c4L = null;
      for (const n of [...C4_FILES, 'c4_vai_rev']) this.buf.delete(n);
    }
  }
  private async c4Decode(que: 'volta' | 'tudo' = 'tudo') {
    this.c4On = que;
    if (this.c4L) for (const L of Object.values(this.c4L)) L?.kill(this.ctx!.currentTime, this.ctx!.currentTime + 0.3); // (da volta para o capítulo 5 inteiro)
    this.c4L = null;
    const gen = ++this.c4Gen;
    const got = new Map<string, AudioBuffer>();
    await Promise.all(
      [...this.c4Raw].filter(([n]) => que === 'tudo' || VOLTA_FILES.includes(n)).map(async ([n, bytes]) => {
        try {
          got.set(n, await this.ctx!.decodeAudioData(bytes.slice(0)));
        } catch {
          /* sem esta gravação */
        }
      }),
    );
    if (gen !== this.c4Gen) return;
    for (const [n, b] of got) this.buf.set(n, b);
    // (a pedra correndo, de trás para a frente: a que volta, na Troca)
    const t = got.get('c4_troca');
    if (t) {
      const len = Math.floor(C4_AT.vai[1] * t.sampleRate);
      const rv = this.ctx!.createBuffer(1, len, t.sampleRate);
      rv.getChannelData(0).set(t.getChannelData(0).slice(0, len).reverse());
      this.buf.set('c4_vai_rev', rv);
    }
    const mk = (name: string, o: ConstructorParameters<typeof LazyLoop>[3]) => {
      const b = this.buf.get(name);
      return b ? new LazyLoop(this.ctx!, b, this.bus, o) : null;
    };
    this.c4L = {
      queda: mk('c4_queda', { lp: 3000, pan: true, verb: [this.space, 0.3] }),
      canal: mk('agua_corre', { lp: 2400, pan: true, verb: [this.space, 0.35] }),
      rio: mk('c2_air', { lp: 400, pan: true }),
      brilho: mk('c4_brilho', { lp: 4000, pan: true, verb: [this.verbSend, 0.5] }),
      bica: mk('c2_trickle', { lp: 2600, pan: true, verb: [this.space, 0.3] }),
      // (o vento de sempre a pouco mais de meia velocidade: mais grave, e o laço dele passa de 16 para 29 s; a reverberação o abre para os dois lados)
      sopro: mk('wind', { lp: 400, pan: true, verb: [this.space, 0.6] }),
      cav: mk('vg_caverna', { lp: 1400, verb: [this.space, 0.15] }),
      // (o Deslizar, docs/cap5/som.md)
      desliza: mk('c5_desliza', { pan: true, verb: [this.space, 0.2] }),
      luz: mk('c4_brilho', { lp: 5200, pan: true, verb: [this.space, 0.35] }),
      // (as três bolas de ferro da s5, cada uma na altura dela: o mesmo arquivo)
      bola0: mk('c5_rola', { lp: 5000, pan: true, verb: [this.space, 0.25] }),
      bola1: mk('c5_rola', { lp: 3600, pan: true, verb: [this.space, 0.25] }),
      bola2: mk('c5_rola', { lp: 2600, pan: true, verb: [this.space, 0.25] }),
      // (a lamparina no trilho, s7; a pedra no chão polido, s8)
      trilho: mk('c5_trilho', { lp: 4200, pan: true, verb: [this.space, 0.3] }),
      polida: mk('c5_polida', { lp: 2400, pan: true, verb: [this.space, 0.25] }),
      assento: mk('c5_assento', { lp: 2400, pan: true, verb: [this.space, 0.12] }), // (s10: a túnica no banco)
      // (s12: o dado na calha, aqui perto; o mesmo, lá no fundo do abismo; e a rocha do abismo respondendo, por baixo)
      calha: mk('c5_calha', { lp: 4200, pan: true, verb: [this.space, 0.3] }),
      calhaL: mk('c5_calha', { lp: 1600, pan: true, verb: [this.verbSend, 0.8] }),
      ressoa: mk('c5_polida', { lp: 300, verb: [this.verbSend, 0.9] }),
      // (s13: o corpo do jogador no fundo da calha, a água que ele empurra, e o ar no ouvido. As gravações já estavam aqui: o pano na pedra, a água correndo, o vento)
      corpo: mk('c5_assento', { lp: 1700, pan: true, verb: [this.space, 0.15] }),
      rego: mk('agua_corre', { lp: 2600, pan: true, verb: [this.space, 0.25] }),
      ar: mk('wind', { lp: 1200, pan: true }),
      // (s16: a luz que corre pelas placas, o mesmo fio de vidro do rastro; e o elevador de pedra nos ferros dele)
      orbe: mk('c4_brilho', { lp: 4200, pan: true, verb: [this.space, 0.4] }),
      elev: mk('lift_run', { lp: 1100, pan: true, verb: [this.space, 0.4] }),
    };
  }
  // (do `ambientTick`, ~10 vezes por segundo) as águas e o cristal por perto, e o ar da caverna em volta das ruínas
  private c4Fontes(now: number, amb: number, on: boolean) {
    const L = this.c4L;
    if (!L) return;
    const calmo = now < this.duckUntil ? 0.6 : 1;
    for (const k of FONTES) {
      const q = L[k];
      if (!q) continue;
      const f = this.f7 ? undefined : this.amb.fontes?.[k];
      // (a bica passeia devagar em volta da altura dela: quem fica dez minutos ao lado não ouve o laço voltar)
      const tom = k === 'canal' ? 0.8 : k === 'bica' ? (this.bicaTom = f?.tom ?? this.bicaTom) * (1 + 0.025 * Math.sin(now * 0.19) + 0.015 * Math.sin(now * 0.53)) : k === 'sopro' ? 0.55 + 0.02 * Math.sin(now * 0.23) : 1;
      // (o sopro enche e esvazia devagar, e abre mais espaço que as águas: por cima dele se ouvem um sino e o dado lá embaixo)
      const onda = k === 'sopro' ? (1 + 0.16 * Math.sin(now * 0.41) + 0.1 * Math.sin(now * 0.97)) * (calmo < 1 ? 0.7 : 1) : 1;
      q.set(on && f ? f.v * FONTE_VOL[k] * amb * calmo * onda : 0, now, 0.7, tom);
      if (!f || !q.playing) continue;
      q.lp.frequency.setTargetAtTime(k === 'sopro' ? 200 + 900 * f.v * onda : f.lp, now, 0.6); // (e perto da borda ele clareia)
      q.pan?.pan.setTargetAtTime(f.pan * 0.6, now, 0.3);
    }
    L.cav?.set(on ? (this.quartoQ.caverna ?? 0) * (0.6 + 0.4 * this.sizeLevel) * amb * calmo : 0, now, 1.2);
  }

  // (§225, §242) os instrumentos de um capítulo (`want`: 2, 3 ou 4; 0 = nenhum): decodificados quando a música dele vai tocar, soltos quando
  // não (os de um capítulo só, nunca os de dois juntos)
  private ch2Inst(want: number) {
    if (want === this.ch2Want) return;
    this.ch2Want = want;
    const gen = ++this.ch2Gen;
    for (const name of this.rawInst.keys()) {
      if (CH_INST[name] === want) void this.ch2Decode(name, gen);
      else if (!this.f7 && (!this.contoN || !instDoConto(this.contoN).includes(name))) delete this.inst[name]; // (as notas que ainda soam seguram o som delas até o fim; o filme do Contador segura os dele)
    }
  }
  private async ch2Decode(name: string, gen: number) {
    const raw = this.rawInst.get(name);
    if (!raw || this.inst[name]) return;
    const inst: Inst = { notes: [...raw.keys()].sort((a, b) => a - b), bufs: new Map() };
    await Promise.all(
      [...raw].map(async ([m, bytes]) => {
        try {
          inst.bufs.set(m, await this.ctx!.decodeAudioData(bytes.slice(0))); // (uma cópia: decodificar consome o buffer, e o original fica para a próxima vez)
        } catch {
          /* sem esta nota */
        }
      }),
    );
    if (gen === this.ch2Gen && this.ch2Want === CH_INST[name]) this.inst[name] = inst; // (só entra inteiro, e só se ainda for querido)
  }
  private ch2Ready(ch: number) {
    for (const name of this.rawInst.keys()) if (CH_INST[name] === ch && !this.inst[name]) return false;
    return true;
  }

  // tamanho da sala (0..1): quanto vai para a sala curta e quanto para a longa
  private setSpace(size: number) {
    if (!this.ac || !this.space) return;
    const t = this.ac.currentTime;
    // (o quarto do capítulo: teto baixo = menos cauda longa e mais reflexão de perto; no capítulo 1, qSize = qNear = 1, como sempre foi)
    const s = size * this.qSize;
    this.shortRet.gain.setTargetAtTime((0.42 * (1 - s) + 0.08) * this.qNear, t, 0.5);
    this.longSend.gain.setTargetAtTime(0.15 + 0.95 * s, t, 0.5);
  }

  private startLoops() {
    const ac = this.ctx!;
    // um laço que toca sempre (o volume muda, a fonte não se recria); `pre` = filtros/pan entre a fonte e o volume
    const loop = (name: string, rate = 1, pre: AudioNode[] = []) => {
      const b = this.buf.get(name);
      if (!b) return null;
      const s = ac.createBufferSource();
      s.buffer = b;
      s.loop = true;
      s.playbackRate.value = rate;
      const g = ac.createGain();
      g.gain.value = 0;
      let n: AudioNode = s;
      for (const p of pre) n = n.connect(p);
      n.connect(g).connect(this.bus);
      s.start(0, Math.random() * b.duration);
      return { s, g };
    };
    const r = loop('roll');
    if (r) {
      this.rollSrc = r.s;
      this.rollG = r.g;
    }
    // o fogo por perto: abafa quando está longe e vem do lado em que está
    this.fireLP = ac.createBiquadFilter();
    this.fireLP.type = 'lowpass';
    this.fireLP.frequency.value = 2000;
    const pre: AudioNode[] = [this.fireLP];
    if (ac.createStereoPanner) {
      this.firePanN = ac.createStereoPanner();
      pre.push(this.firePanN);
    }
    const f = loop('fire', 1, pre);
    if (f) this.fireG = f.g;
    // o vento (perto das aberturas fica mais claro e mais forte)
    this.windLP = ac.createBiquadFilter();
    this.windLP.type = 'lowpass';
    this.windLP.frequency.value = 600;
    const w = loop('wind', 1, [this.windLP]);
    if (w) this.windG = w.g;
    // o ar da sala: o mesmo vento, mais lento e só o grave, quase no limite do audível (lá fora, do outro lado da pedra)
    const toneLP = ac.createBiquadFilter();
    toneLP.type = 'lowpass';
    toneLP.frequency.value = 170;
    toneLP.Q.value = 0.4;
    const tn = loop('wind', 0.62, [toneLP]);
    if (tn) this.toneG = tn.g;
    // o QUARTO do capítulo 2 e os mecanismos do Peso: laços que só tocam quando pedidos (ver LazyLoop). O ar funda é só grave e seco; a água
    // escorrendo, as correntes e o elevador são coisas no mundo e vão para a reverberação da sala
    const lazy = (name: string, o: ConstructorParameters<typeof LazyLoop>[3] = {}) => {
      const b = this.buf.get(name);
      return b ? new LazyLoop(ac, b, this.bus, o) : null;
    };
    this.qAir = lazy('c2_air', { lp: 340 });
    this.qTrickle = lazy('c2_trickle', { lp: 1800, pan: true, verb: [this.space, 0.35] });
    this.qChain = lazy('chain_run', { lp: 6000, pan: true, verb: [this.space, 0.4] });
    this.qLift = lazy('lift_run', { lp: 2600, verb: [this.space, 0.4] });
    // (§215) a água correndo pela comporta e pelo ralo: o mesmo laço, o do ralo mais grave e abafado
    this.qAgua = lazy('agua_corre', { lp: 4200, pan: true, verb: [this.space, 0.4] });
    this.qTrilha = lazy('fire', { lp: 3600, pan: true, verb: [this.space, 0.25] });
    this.qRalo = lazy('agua_corre', { lp: 1400, pan: true, verb: [this.space, 0.45] });
  }

  // ── tocar gravações ─────────────────────────────────────────────────────
  // `verb` vai para a reverberação do MUNDO (curta ou longa conforme a sala; `far` = sempre a longa, para o que soa lá longe, como o poço
  // da abertura); `lp` = abafar (Hz); `off`/`dur` = tocar só um trecho; `pro` = um som do prólogo em mural (sai pela saída dele, §238, e a
  // reverberação é a longa: o mundo está calado)
  private sample(name: string, vol = 1, rate = 1, delay = 0, verb = 0, pan = 0, lp = 0, off = 0, dur = 0, far = false, pro = false): { s: AudioBufferSourceNode; g: GainNode; f?: BiquadFilterNode } | null {
    const ac = this.ac;
    const b = this.buf.get(name);
    if (!ac || !b) return null;
    this.dbg(name);
    const s = ac.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = rate;
    const g = ac.createGain();
    const t = ac.currentTime + delay;
    let node: AudioNode = s;
    let f: BiquadFilterNode | undefined;
    if (lp > 0) {
      f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lp;
      f.Q.value = 0.5;
      node = node.connect(f);
    }
    node.connect(g);
    node = g;
    if (dur > 0) {
      // trecho: entra e sai suave (sem estalo)
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.012, dur * 0.2));
      g.gain.setValueAtTime(vol, t + dur * 0.6);
      g.gain.linearRampToValueAtTime(0, t + dur);
    } else g.gain.value = vol;
    if (pan !== 0 && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p);
      node = p;
    }
    node.connect(pro && this.proOut ? this.proOut : this.bus);
    if (verb > 0) {
      const v = ac.createGain();
      v.gain.value = verb;
      node.connect(v).connect(pro && this.proVerb ? this.proVerb : far && this.worldK > 0 ? this.verbSend : this.space); // (o mundo calado: nem o que soa lá longe)
    }
    if (dur > 0) s.start(t, off, dur * rate + 0.02);
    else s.start(t);
    return { s, g, f };
  }
  // (§230) um TRECHO INTEIRO de um arquivo de várias partes: como `sample` com `off`/`dur`, mas o som fica cheio até o fim e só some nos últimos
  // 60 ms (o `dur` de `sample` some nos últimos 40 %: bom para um golpe que morre, ruim para um arrasto ou uma dobradiça que vão até o fim)
  private trecho(name: string, vol: number, rate: number, delay: number, verb: number, pan: number, lp: number, off: number, dur: number) {
    const r = this.sample(name, vol, rate, delay, verb, pan, lp, off, dur);
    if (!r || !this.ac) return r;
    const t = this.ac.currentTime + delay;
    r.g.gain.cancelScheduledValues(0);
    r.g.gain.setValueAtTime(0, t);
    r.g.gain.linearRampToValueAtTime(vol, t + 0.008);
    r.g.gain.setValueAtTime(vol, t + Math.max(0.01, dur - 0.06));
    r.g.gain.linearRampToValueAtTime(0, t + dur);
    return r;
  }

  // uma nota de instrumento real: usa a gravação mais próxima e ajusta a altura (rate). `lane` = a faixa da música (jogo ou tela inicial);
  // `toMusic: false` = é um EFEITO (canal dos efeitos)
  private note(instName: string, midi: number, t: number, vol: number, opts: { fadeIn?: number; hold?: number; fadeOut?: number; verb?: number; echo?: number; pan?: number; toMusic?: boolean; lane?: LaneName; out?: Lane } = {}): NoteHandle | null {
    const ac = this.ac;
    const inst = this.inst[instName];
    if (!ac || !inst || inst.bufs.size === 0) return null;
    let best = inst.notes[0];
    for (const n of inst.notes) if (inst.bufs.has(n) && Math.abs(n - midi) < Math.abs(best - midi)) best = n;
    const b = inst.bufs.get(best);
    if (!b) return null;
    const s = ac.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = Math.pow(2, (midi - best) / 12);
    const g = ac.createGain();
    let fi = opts.fadeIn ?? 0.01;
    let fo = opts.fadeOut ?? 0.3;
    const dura = Math.max(b.duration, NOTA_DUR[instName] ?? 0) / s.playbackRate.value; // (o silêncio do fim saiu do arquivo; o envelope é o de antes)
    let hold = opts.hold ?? dura - fi - fo;
    // (as notas longas gravadas, coro, cordas, baixo, acabam ainda soando, sem cauda: se o envelope pedido passa do fim da gravação, a nota é
    // cortada no meio do som. Encolhe o envelope para ele chegar a zero antes; acontecia no coro da música do menu, entrada e saída de 1,6 s
    // numa nota de ~3 s, DESIGN.md §79)
    const len = dura - 0.04;
    if (fi + Math.max(0, hold) + fo > len) {
      hold = Math.max(0, len - fi - fo);
      if (fi + fo > len) {
        const k = len / (fi + fo);
        fi *= k;
        fo *= k;
      }
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + fi);
    g.gain.setValueAtTime(vol, t + fi + Math.max(0, hold));
    g.gain.linearRampToValueAtTime(0.0001, t + fi + Math.max(0, hold) + fo);
    let node: AudioNode = g;
    s.connect(g);
    if (opts.pan && ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = opts.pan;
      g.connect(p);
      node = p;
    }
    const L = opts.toMusic === false ? null : (opts.out ?? this.lanes[opts.lane ?? 'game']);
    node.connect(L ? L.dry : this.bus);
    if (opts.verb) {
      const v = ac.createGain();
      v.gain.value = opts.verb;
      node.connect(v).connect(L ? L.verb : this.verbSend);
    }
    if (opts.echo) {
      const e = ac.createGain();
      e.gain.value = opts.echo;
      node.connect(e).connect(L ? L.echo : this.echoSend);
    }
    s.start(t);
    s.stop(t + fi + Math.max(0, hold) + fo + 0.05);
    return { s, g, t };
  }

  // nota de instrumento como EFEITO (sai pelo canal dos efeitos, mesmo com a música desligada)
  private fxNote(inst: string, midi: number, vol: number, delay = 0, verb = 0.5, echo = 0) {
    if (!this.ac) return null;
    return this.note(inst, midi, this.ac.currentTime + delay, vol, { fadeIn: 0.005, fadeOut: 0.5, verb, echo, toMusic: false });
  }

  // ── a TROCA DE FACE (DESIGN.md §147): a assinatura da face, junto com o glifo que acende no dado da mão (faceflash.ts). Curta (< 0,8 s),
  // baixa e com um pouco de variação de altura e força a cada vez (ouvida muitas vezes num puzzle, não pode cansar nem soar mecânica):
  //  · Fogo: o sopro da chama pegando e três estalos enquanto o fogo corre pelo sulco do glifo (já no arquivo, nos tempos do efeito);
  //  · Peso: o baque surdo do peso assentando, no instante do baque do brilho (0,12 s) e do dado afundando na mão;
  //  · Eco: um toque seco e macio, e o mesmo toque 0,40 s depois, mais fraco, abafado e com mais sala (o segundo brilho do glifo);
  //  · 'base' (as outras faces e a palavra ainda não vista): nada além do dado girando na mão.
  // Chamado pelo dado (diehud.ts, flashFace) só quando o efeito acende de fato (o dado na mão, no jogo); a selada fica com o som dela.
  faceMark(kind: 'fire' | 'weight' | 'echo' | 'base') {
    if (!this.ac || this.mode === 2) return;
    const f = rand(0.85, 1);
    if (kind === 'fire') this.faceKeep(this.sample('face_fire', 0.36 * f, rand(0.95, 1.05), 0, 0.2));
    else if (kind === 'weight') this.faceKeep(this.sample('face_weight', 0.42 * f, rand(0.94, 1.03), 0.1, 0.25));
    else if (kind === 'echo') {
      const r = rand(0.96, 1.04);
      this.faceKeep(this.sample('face_echo', 0.3 * f, r, 0, 0.3));
      this.faceKeep(this.sample('face_echo', 0.12 * f, r * 0.98, 0.4, 0.9, 0, 1500));
    }
  }
  private faceKeep(v: { s: AudioBufferSourceNode; g: GainNode } | null) {
    if (v) this.faceV.push(v);
  }
  // corta (em 40 ms, sem estalo) o que a troca anterior ainda toca, inclusive o eco que ainda não começou
  private faceCut() {
    const ac = this.ac;
    if (!ac || this.faceV.length === 0) return;
    const now = ac.currentTime;
    for (const { s, g } of this.faceV) {
      try {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(g.gain.value, now);
        g.gain.linearRampToValueAtTime(0, now + 0.04);
        s.stop(now + 0.05);
      } catch {
        /* (já tinha acabado) */
      }
    }
    this.faceV.length = 0;
  }

  // a música abre espaço: cai até `depth` (0..1) depressa, fica `hold` s e volta em ~`release` s
  private duckMusic(depth: number, hold: number, release: number) {
    if (!this.ac || !this.mDuck) return;
    const now = this.ac.currentTime;
    if (now < this.duckHold && depth >= this.duckDepth) return; // (já está mais aberta para outro efeito: não sobe no meio dele)
    this.duckHold = now + hold;
    this.duckDepth = depth;
    for (const p of [this.mDuck.gain, this.mDuckV.gain]) {
      holdParam(p, now);
      p.setTargetAtTime(depth, now, 0.04);
      p.setTargetAtTime(1, now + hold, release / 3);
    }
  }
  // o volume de uma faixa de música (0..1), chegando lá com a constante de tempo `tc` (s), a partir de `at`
  private laneTo(name: LaneName, v: number, tc: number, at = 0) {
    const ac = this.ac;
    if (!ac || !this.lanes) return;
    const now = ac.currentTime;
    for (const p of [this.lanes[name].dry.gain, this.lanes[name].verb.gain, this.lanes[name].echo.gain]) {
      holdParam(p, now);
      p.setTargetAtTime(v, Math.max(now, at), Math.max(0.01, tc));
    }
  }
  private echoTime(s: number) {
    if (this.ac && this.mDelay) this.mDelay.delayTime.setTargetAtTime(s, this.ac.currentTime, 0.2);
  }

  // ── qual música toca ────────────────────────────────────────────────────
  // 'title' = a tela inicial (e os créditos); 'game' = o jogo, que começa em silêncio por `wait` s e entra devagar
  scene(s: MusicScene, o: { wait?: number } = {}) {
    if (!this.ac) {
      this.wantScene = { s, wait: o.wait };
      return;
    }
    const now = this.ac.currentTime;
    this.musicScene = s;
    if (s === 'title') this.fim7Larga(0.7);
    if (this.fadedAll) {
      // (tudo tinha sumido para a página recarregar, e ela não recarregou: o som volta)
      this.fadedAll = false;
      this.applyMode();
    }
    if (s === 'title') {
      this.gm.st = 'rest';
      this.gm.until = Infinity;
      this.laneTo('game', 0, 1.5, now + (o.wait ?? 0));
      if (!this.titleOn) this.startTitle(now + (o.wait ?? 0)); // (já tocando: segue, sem recomeçar por cima das notas agendadas)
    } else {
      if (this.titleOn) {
        this.titleOn = false;
        this.laneTo('title', 0, 0.8);
      }
      if (this.gm.st !== 'play') {
        this.gm.st = 'rest';
        this.gm.until = now + (o.wait ?? 6);
      }
      if (this.proOn) this.proHold(); // (§238: durante o prólogo a música do jogo não entra; ela conta a espera dela a partir do fim dele)
    }
  }
  // sair da tela inicial: 'new' = jogo novo (a câmera sobe pelo feixe até o branco e a página recarrega: um arpejo sobe para a luz e tudo
  // some até ~3,1 s); 'go' = continuar aqui (a música do menu some e a do jogo entra depois); 'out' = outro espaço (some e recarrega)
  leaveTitle(kind: 'new' | 'go' | 'out') {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    this.titleOn = false;
    if (kind === 'new') {
      if (this.mode === 0) {
        // o Lá maior subindo, da harpa à celesta, com o coro crescendo por baixo; o sino na entrada do branco
        const up = [57, 61, 64, 69, 73, 76, 81, 85, 88];
        up.forEach((m, i) => this.note(m > 84 ? 'celesta' : 'orchestral_harp', m, now + 0.85 + i * 0.22, 0.28 - i * 0.012, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.8, echo: 0.25, pan: -0.4 + i * 0.1, lane: 'title' }));
        [57, 64, 73].forEach((m, i) => this.note('voice_oohs', m, now + 0.6 + i * 0.15, 0.22, { fadeIn: 1.6, hold: 0.4, fadeOut: 0.6, verb: 0.9, pan: (i - 1) * 0.4, lane: 'title' }));
        this.note('tubular_bells', 81, now + 2.75, 0.2, { fadeIn: 0.004, fadeOut: 0.4, verb: 1, lane: 'title' });
      }
      this.fadeAll(0.4, 2.75);
    } else if (kind === 'go') {
      this.laneTo('title', 0, 0.7);
    } else {
      this.laneTo('title', 0, 0.4);
      this.fadeAll(0.35, 0.95);
    }
  }
  // tudo some (antes de a página recarregar: sem corte seco)
  fadeAll(dur = 0.3, delay = 0) {
    if (!this.ac) return;
    const now = this.ac.currentTime;
    this.fadedAll = true;
    holdParam(this.master.gain, now);
    this.master.gain.setTargetAtTime(0, now + delay, dur / 3);
  }

  // ── efeitos ─────────────────────────────────────────────────────────────
  // `key` (opcional) diz O QUE acendeu: tocha ('tocha'), pano/estandarte ('pano', 'dm0'...): muda a gravação do 'ignite'
  // `pan` (-1..1) = de que lado vem (só os sons que o usam: os sinos, a ponte, a laje; o motor calcula de `ctx.sfx(..., at)`)
  play(name: SfxName, v = 1, key?: string, pan = 0) {
    if (!this.ac || this.mode === 2) return;
    this.played++;
    const now = this.ac.currentTime;
    // (os sons à toa calam por uns segundos depois de qualquer coisa que o jogador fez, ou que a sala respondeu)
    if (name === 'lugar4' && key && A_TOA.has(key)) {
      if (now - this.gestoEm < A_TOA_ESPERA || this.qChain?.playing || this.qLift?.playing) return; // (nem com uma corrente ou o elevador andando)
    } else if (name !== 'gota' && name !== 'memoria' && name !== 'vento' && name !== 'ecoFala' && name !== 'escrivao' && name !== 'lugar4') this.gestoEm = now;
    if (name === 'door' || name === 'doorClose' || name === 'rise' || name === 'error' || name === 'dark' || name === 'gem' || name === 'gemBreak' || name === 'piece' || name === 'bridgeHold' || name === 'bridgeBreak' || name === 'weightDown' || name === 'weightUp' || name === 'liftStart' || name === 'liftStop' || name === 'heavyDrag' || name === 'houseSettle' || name === 'panStop' || name === 'stoneFall') this.duckUntil = Math.max(this.duckUntil, now + 1.6);
    switch (name) {
      case 'throw':
        this.sample(pick(['throw1', 'throw2']), 0.9 * Math.min(1, 0.4 + v), rand(0.93, 1.07));
        break;
      case 'recall':
        this.sample('recall', 0.85 * v, rand(0.95, 1.05));
        break;
      case 'catch':
        this.sample('catch', 0.9, rand(0.95, 1.05));
        this.fxNote('celesta', 88, 0.22, 0.04, 0.6, 0.2);
        break;
      case 'put':
        this.sample(pick(['put1', 'put2']), 0.9, rand(0.92, 1.05));
        break;
      case 'rest':
        if (now - this.fundo.em < 0.25) break; // (parou lá embaixo: daqui não se ouve)
        this.sample(pick(['bounce1', 'bounce2', 'bounce3']), 0.7 * Math.min(1, v), rand(0.75, 0.9));
        break;
      // trocar a face: o próprio dado girando na mão e assentando (um toque um pouco mais agudo a cada face). Era o glockenspiel: o Pedro não
      // quer som "mágico" no que é de clicar (DESIGN.md §86)
      // (a assinatura da face, fogo, peso ou eco, vem logo depois, de faceMark(), no mesmo instante do brilho do glifo; uma troca nova corta
      // o que a anterior ainda tocava, para trocas rápidas não empilharem)
      case 'face':
        {
          this.faceCut();
          const k = Math.max(0, Math.min(5, Math.round(v) - 1));
          this.faceKeep(this.sample('put2', 0.3, (0.9 + k * 0.05) * rand(0.98, 1.02), 0, 0.12, 0, 3800));
          this.faceKeep(this.sample('bounce1', 0.06, rand(1.25, 1.35), 0.03, 0.1, 0, 3000));
        }
        break;
      case 'locked':
        this.faceCut();
        this.sample('locked', 0.7, rand(0.75, 0.85));
        break;
      // INTERFACE (DESIGN.md §86, pedido do Pedro): som de COISA, não de "mágica". Era uma nota de celesta em todo clique. Os menus são de pedra
      // talhada: apertar é um toque curto de pedra (a pedrinha batendo e o corpo do toque); passar por uma opção, mexer num ajuste ou o dado
      // falando é só o tique, bem baixo. `v` = força (1 = apertar; ~0,5 = passar por cima)
      case 'uiblip':
        if (v >= 0.75) {
          this.sample('bounce4', 0.2, 0.75, 0, 0.12, 0, 2800);
          this.sample('put1', 0.2, 1.3, 0, 0.12, 0, 3200);
        } else this.sample('bounce4', 0.16 * v, 0.95, 0, 0.08, 0, 3400);
        break;
      // o menu de pausa (uma tábua de pedra) abre: um arrasto curto de pedra e o assentar
      case 'uiopen':
        this.sample('rise', 0.22 * v, 1.55, 0, 0.15, 0, 2600, 0.45, 0.32);
        this.sample('put2', 0.2 * v, 0.8, 0.12, 0.12, 0, 2400);
        break;
      // e fecha: a pedra assentando
      case 'uiclose':
        this.sample('put1', 0.24 * v, 0.72, 0, 0.12, 0, 2000);
        break;
      // virar a página do caderno: papel de verdade (três tomadas, em rodízio)
      case 'uiflip':
        this.flipN = (this.flipN + 1) % 3;
        this.sample(`book_flip${this.flipN + 1}`, 0.5, rand(0.96, 1.04), 0, 0.1);
        break;
      // o caderno sai da bolsa e abre; fecha e volta para a bolsa
      case 'bookOpen':
        this.sample('catch', 0.4, 1.05, 0, 0.08);
        this.sample('book_open', 0.6, 1, 0.22, 0.1);
        break;
      case 'bookClose':
        this.sample('book_close', 0.6, 1, 0, 0.1);
        this.sample('catch', 0.32, 0.95, 0.2, 0.08);
        break;
      // um toque no papel do caderno (o começo de uma virada de página, curto e baixo)
      case 'bookTap':
        this.sample('book_flip2', 0.14, 1.2, 0, 0.08, 0, 6000, 0, 0.08);
        break;
      // o fecho de metal do caderno
      case 'bookLatch':
        this.sample('latch', 0.4, 1, 0, 0.1);
        break;
      // "anotado no caderno" (um símbolo novo): um risco de lápis no papel. Era o glockenspiel
      case 'uinew':
        this.sample('erase', 0.3, 1.15, 0, 0.1, 0, 5000, 0.1, 0.35);
        this.sample('book_flip3', 0.1, 1.3, 0.05, 0.08, 0, 5000, 0, 0.1);
        break;
      case 'swap':
        this.sample(pick(['swap1', 'swap2']), 0.7, rand(0.95, 1.05));
        break;
      case 'sweep':
        this.sample('sweep', 0.8, 1);
        break;
      case 'ignite':
        // a chama pegando ("fff") com o corpo grave; a tocha é menor; o pano pega com uma lufada e estala
        if (key && /^(pano|dm\d)|-lona$/.test(key)) this.sample('ignite_cloth', 0.95 * v, 1, 0, 0.3); // (a lona da C8 também é pano, §180)
        else if (key && /tocha|torch/.test(key)) this.sample('ignite_small', 0.85 * v, 1.04, 0, 0.25);
        else {
          this.sample('ignite', 0.95 * v, 1, 0, 0.3);
          if (v > 0.6) this.fxNote('timpani', 36, 0.3, 0.03, 0.6);
        }
        this.sample('crackle', 0.35 * v, 1, 0.25, 0.2, 0, 0, rand(0, 4.5), 0.5); // as primeiras faíscas
        break;
      case 'plate':
        // (§180) a pedra pendurada que cai NA placa (a Lousa de Pedra: `key` 'pedra'): o baque é o da pedra, não o da placa do capítulo 1. A sala
        // continua chamando 'plate' porque o dado reage a ele (roomctx: o susto e a fala da placa)
        if (key && key.startsWith('pedra')) {
          this.stoneFall(v);
          break;
        }
        this.sample('plate1', 1, 0.85);
        this.sample('plate2', 0.7, 0.9, 0.03);
        this.fxNote('timpani', 36, 0.3, 0, 0.5);
        break;
      case 'gem':
        this.sample('gem1', 0.7, 1.1, 0, 0.5);
        this.sample('gem2', 0.5, 1, 0.05, 0.5);
        [84, 88, 91, 96].forEach((m, i) => this.fxNote('celesta', m, 0.4, 0.08 + i * 0.12, 0.7, 0.3));
        break;
      // a cena da gema, só com gravações e instrumentos reais: o sino de vidro e a celesta sobem quando ela vem; o vidro estala (em tom alto)
      // e o ar leva o pó; ao encaixar, um toque de latão e a harpa; a face completa ganha os sinos
      case 'gemShine':
        [84, 88, 91, 96].forEach((m, i) => this.fxNote('celesta', m, 0.2, i * 0.1, 0.7, 0.3));
        this.sample('gem1', 0.35, 1.2, 0.25, 0.6);
        break;
      case 'gemBreak':
        this.sample('gem2', 0.75, 1.35, 0, 0.5);
        this.sample('gem1', 0.4, 1.6, 0.02, 0.6);
        this.fxNote('glockenspiel', 100, 0.22, 0.01, 0.6, 0.2);
        this.fxNote('glockenspiel', 103, 0.16, 0.06, 0.6, 0.2);
        this.sample('sweep', 0.28, 1.7, 0.08, 0.5);
        break;
      case 'gemSet':
        this.sample('put1', 0.55, 1.35, 0, 0.3);
        [64, 69, 76].forEach((m, i) => this.fxNote('orchestral_harp', m, 0.4, 0.02 + i * 0.07, 0.6, 0.2));
        this.fxNote('celesta', 88, 0.3, 0.2, 0.7, 0.3);
        break;
      case 'gemFace':
        [72, 76, 79].forEach((m, i) => this.fxNote('tubular_bells', m, 0.3, 0.35 + i * 0.22, 0.9));
        break;
      // o aceno da 21ª gema (§313): o dado do fundo do caderno cai de volta no lugar, e assenta
      case 'gemRola':
        this.sample('bounce1', 0.5, 0.8, 0, 0.35);
        this.sample('bounce4', 0.22, 0.95, 0.24, 0.3);
        this.sample('bounce4', 0.1, 1.1, 0.42, 0.3);
        break;
      // O ALTAR (§77), só com as gravações que o jogo já tem: pedra (o pilar, a laje da porta, o baque), o dado (pousar, rolar) e os
      // instrumentos reais. Racha: um estalo grave e pedrinhas. Empurrar: a pedra arrasta para dentro e desce. O dado desliza devagar.
      // Fecha: a laje bate. A luz: o coro baixinho, o violoncelo e os sinos. Abre: a laje sobe arrastando.
      case 'altarCrack':
        this.sample('boom', 0.5, 1.25, 0, 0.5);
        this.sample('rise', 0.55, 1.5, 0.05, 0.4, 0, 0, 1.6, 0.7);
        this.fxNote('cello', 31, 0.3, 0.05, 0.8);
        break;
      case 'altarPush':
        this.sample('rise', 0.75, 1.2, 0, 0.4, 0, 0, 0, 1.3);
        this.sample('door_shut', 0.35, 1.3, 1.05, 0.3);
        break;
      case 'altarSlide':
        this.sample('roll', 0.3, 0.55, 0, 0.3, 0, 1800, 0, 2.4);
        this.sample('put2', 0.45, 0.8, 0, 0.3);
        break;
      case 'altarShut':
        this.sample('door_shut', 0.9, 1.05, 0, 0.4);
        this.sample('boom', 0.35, 0.9, 0.02, 0.6, 0, 500);
        break;
      case 'altarGlow': {
        // (15/12, a s17) os três altares RIMAM: o mesmo coro, o mesmo violoncelo, os mesmos três sinos e a mesma celesta (o Peso, o Eco e a Troca:
        // o jogador reconhece o ritual). No da TROCA (`key` 'f4', a face 4), as notas trocam de lugar: o 1º e o 2º sino (Mi antes do Lá) e as duas
        // do meio da celesta; as mesmas notas, na outra ordem. Nos outros altares, como sempre foi
        // No do ATRAVESSAR ('f6', fim do capítulo 5), as mesmas notas descem: o capítulo inteiro foi para baixo
        const troca = key === 'f4';
        const desce = key === 'f6';
        this.duckMusic(0.4, 3, 2.5);
        this.fxNote('choir_aahs', 57, 0.22, 0, 0.9);
        this.fxNote('choir_aahs', 64, 0.16, 0.25, 0.9);
        this.fxNote('cello', 33, 0.4, 0, 0.9);
        (troca ? [76, 69, 81] : desce ? [81, 76, 69] : [69, 76, 81]).forEach((m, i) => this.fxNote('tubular_bells', m, 0.26, 0.5 + i * 0.3, 0.9));
        (troca ? [84, 91, 88, 96] : desce ? [96, 91, 88, 84] : [84, 88, 91, 96]).forEach((m, i) => this.fxNote('celesta', m, 0.18, 1.2 + i * 0.1, 0.8, 0.3));
        break;
      }
      case 'altarOpen':
        this.sample('door_open', 0.85, 1.15, 0, 0.35);
        break;
      // A PONTE DE FRASES (sala 14, §94). A laje SUBINDO: o arrasto do pilar cortado em 1,5 s, sem o baque do fim (a laje sobe 2,5 m a 1,7 m/s
      // e chega antes do baque do 'rise'; quem marca a chegada é a trava) e sem o violoncelo do pilar (subir não quer dizer que a Casa aceitou:
      // a laje da mentira também sobe). Várias de uma vez: um arrasto só
      case 'bridgeRise':
        if (now - this.bridgeRiseAt < 0.3) break;
        this.bridgeRiseAt = now;
        this.duckMusic(0.7, 1.2, 1.2);
        this.sample('rise', 0.9, 1, 0, 0.4, 0, 0, 0, 1.5);
        break;
      // a laje chega em cima e TRAVA na ponte: a pedra assenta e o grampo de ferro fecha. Várias juntas viram uma cascata curta (até três,
      // cada uma mais baixa), não um estrondo
      case 'bridgeLock': {
        const k = now - this.bridgeLockAt < 0.3 ? this.bridgeLockN + 1 : 0;
        if (k > 2) break;
        if (k === 0) this.bridgeLockAt = now;
        this.bridgeLockN = k;
        this.sample('bridge_lock', 0.85 * (1 - 0.25 * k), 1 - 0.04 * k, 0.09 * k, 0.4);
        break;
      }
      // a Casa PESA a ponte (o tremor de 0,7 s que prende o pé): os grampos mordem, a pedra range nas juntas e trepida no ritmo da imagem. A
      // música abre espaço (e o ambiente baixa, lá em cima). Serve se a ponte cede ou se aguenta: a tensão alivia no fim
      case 'bridgeHold':
        this.duckMusic(0.55, 0.8, 1.2);
        this.sample('bridge_hold', 0.9, 1, 0, 0.45);
        break;
      // a ponte CEDE: os grampos estalam, as lajes raspam e batem lá no fundo (aos ~0,44 s, já no escuro), mais duas batem, o entulho e um
      // grampo solto assentam. O arquivo é mono: o fundo assentando dos dois lados dá a largura do fosso
      case 'bridgeBreak':
        this.duckMusic(0.3, 1.6, 2.0);
        this.sample('bridge_break', 1.3, 1, 0, 0.5); // (o clímax da sala: mais alto que o tremor, perto do pilar subindo)
        this.sample('settle', 0.28, 0.8, 0.62, 0.5, -0.45, 2600);
        this.sample('step_rubble_r', 0.16, 0.8, 0.52, 0.4, 0.5, 3000);
        break;
      // O CAPÍTULO 2, O PESO (docs/cap2/som.md). Só pedra, ferro e corrente; o peso de verdade vem do grave das gravações, mais lentas
      // a placa de pressão afunda (a laje assenta e a trava responde embaixo) e volta (a trava solta, a laje sobe e encosta)
      case 'plateDown':
        // (§180) uma barra de pedra que cai em cima de duas placas afunda as duas no mesmo quadro: um som só (dois iguais juntos dobravam o volume)
        if (now - this.plateDownAt < 0.05) break;
        this.plateDownAt = now;
        this.sample('plate_down', 0.75 * v, 1, 0, 0.35); // (na régua da placa do capítulo 1)
        break;
      case 'plateUp':
        this.sample('plate_up', 0.55 * v, 1, 0, 0.3); // (voltar é mais leve que afundar)
        break;
      // a placa que estava escondida SOBE DO CHÃO (1,2 s, o tempo da laje na sala): o mecanismo solta embaixo, a pedra sobe raspando no trilho
      // e assenta rente ao chão aos 1,2 s, com a lingueta. É a saída do capítulo: a música abre um pouco de espaço, o ambiente baixa
      case 'plateRise':
        this.duckUntil = Math.max(this.duckUntil, now + 1.6);
        this.duckMusic(0.7, 1.3, 1.2);
        this.sample('plate_rise', 0.72 * v, 1, 0, 0.4);
        break;
      // o PESO BATE (o contrapeso no fundo do poço, a grade no chão, o braseiro na areia, o cesto no prato: toda sala o toca no instante do
      // pouso): pedra e ferro, com o grave do poço. (Até o §180 o arquivo tinha antes 2,2 s da corrente correndo, e o baque chegava atrasado;
      // a corrente é o `chainRun`, que as salas tocam quando a peça arranca.) E o contrapeso sobe (a catraca, a trava lá em cima)
      case 'weightDown':
        if (key === 'cesto') {
          // (§230) as pedras GRANDE entrando no cesto do contrapeso de «Pendurada»: pedra em cima de pedra (a 2ª tomada da pedra que cai, duas
          // vezes, a 2ª menor) dentro da gaiola de ferro, que estremece. O mesmo som para uma, duas ou três (o número é o da tecla, e se vê)
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.duckMusic(0.7, 0.9, 1.2);
          this.sample('stone_fall', 1.5 * v, 1.08, 0, 0.35, p, 3200, 1.0, 0.55);
          this.sample('stone_fall', 0.9 * v, 1.2, 0.13, 0.35, p, 3000, 1.0, 0.5);
          this.sample('gate_sill', 0.2 * v, 1.05, 0.02, 0.35, p, 4000);
          break;
        }
        this.duckMusic(0.6, 1.4, 1.6);
        this.sample('weight_down', 1.0 * v, 1, 0, 0.45);
        this.sample('boom', 0.26 * v, 0.9, 0, 0.6, 0, 380);
        break;
      case 'weightUp':
        if (key === 'cesto') {
          // (§230) o cesto fica vazio: as pedras escorregam para fora (a pedra assentando, três quedas em cascata, e o entulho) e a gaiola
          // estremece, mais leve
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.duckMusic(0.75, 0.9, 1.2);
          this.sample('settle', 0.8 * v, 1.1, 0, 0.35, p, 3600);
          this.sample('step_rubble_l', 0.22 * v, 0.9, 0.08, 0.3, p, 3200);
          this.sample('gate_sill', 0.14 * v, 1.2, 0.05, 0.35, p, 4000);
          break;
        }
        this.duckMusic(0.7, 2.4, 1.4);
        this.sample('weight_up', 0.9 * v, 1, 0, 0.4);
        break;
      // um puxão curto da corrente na roldana (~1,2 s; o contínuo é `chain`): um trecho do laço, em rodízio
      case 'chainRun':
        this.chainN = (this.chainN + 1) % 4;
        this.sample('chain_run', 1.0 * v, 1, 0, 0.4, 0, 0, this.chainN * 1.4, 1.2);
        break;
      // o elevador parte (o freio de ferro solta, o tranco, a corrente estica) e chega (a corrente freia, a plataforma assenta aos 0,82 s com
      // o grave do poço, a lingueta cai e a corrente frouxa chacoalha); no meio, `lift(nível)`
      case 'liftStart':
        if (key === 'laje' || key === 'cabine') {
          // (§230) o que está PENDURADO arranca: a laje de «Pela Metade» nas correntes do pórtico (mais grave: pedra), a cabine de «Pendurada»
          // (mais clara, e as barras da gaiola estremecem). O mesmo tranco do elevador, do lado da peça; o contínuo é a corrente (`ctx.chain`)
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.duckMusic(0.7, 1.4, 1.4);
          this.sample('lift_start', (key === 'laje' ? 0.6 : 0.66) * v, key === 'laje' ? 0.94 : 1.06, 0, 0.45, p);
          if (key === 'cabine') this.sample('gate_sill', 0.12 * v, 1.2, 0.1, 0.4, p, 4500);
          break;
        }
        this.duckMusic(0.6, 2.0, 1.6);
        this.sample('lift_start', 0.8 * v, 1, 0, 0.45); // (abaixo da porta: a chegada é que pesa)
        break;
      case 'liftStop':
        if (key && (key.startsWith('laje') || key.startsWith('cabine'))) {
          this.pendurado(key, v, pan);
          break;
        }
        this.duckMusic(0.55, 2.2, 1.8);
        this.sample('lift_stop', 1.15 * v, 1, 0, 0.5);
        this.sample('boom', 0.26 * v, 0.85, 0.82, 0.6, 0, 350);
        break;
      // a balança assenta: o travessão range no pino (duas vezes, cada uma menor), as correntes dos pratos tilintam e o fiel encosta
      case 'scaleSettle':
        this.sample('scale_settle', 0.85 * v, 1, 0, 0.4);
        break;
      // a pedra pesada arrastando, inteira (2,6 s); um trecho mais curto: `drag(s)`
      case 'heavyDrag':
        this.sample('heavy_drag', 0.95 * v, 1, 0, 0.4);
        break;
      // ── OS SONS QUE FALTAVAM NO CAPÍTULO 2 (DESIGN.md §180) ──
      // a sapata de ferro da grade bate na soleira de ferro do chão (a s1, o par das soleiras cruzadas): ferro em ferro, curto, por cima do baque
      // da grade (`weightDown`), e a chapa afunda no caixilho (a soleira foi pisada)
      case 'gateSill':
        if (key === 'alcapao') {
          // (§230; §209) a tampa de ferro do alçapão do atalho BATE EM PÉ na dobradiça (a 2ª parte do arquivo): a chapa grossa no batente, as
          // ferragens, o pó; e o poço do contrapeso, por cima dela, responde (o grave surdo, longe)
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.duckUntil = Math.max(this.duckUntil, now + 1.4);
          this.trecho('alcapao', 1.0 * v, 1, 0, 0.55, p, 0, ALCAPAO_BANG, 0.94);
          this.sample('boom', 0.2 * v, 0.9, 0, 0.7, p, 320, 0, 0, true);
          break;
        }
        this.sample('gate_sill', 0.75 * v, 1, 0, 0.35);
        break;
      // o prato grande da balança de ponte (a s2) começa a andar: o travessão geme no pino, a coluna corre na guia, as correntes; some sozinho
      case 'panMove':
        this.sample('pan_move', 0.58 * v, 1, 0, 0.4);
        break;
      // e bate no fim do curso (a chapa de ferro do prato com todo o peso no batente); parado NIVELADO (`key` 'nivel'), mais leve e abafado: o
      // braço encontra o meio, não o batente
      case 'panStop':
        if (key === 'nivel') {
          this.sample('pan_stop', 0.6 * v, 1.08, 0, 0.35, 0, 1600);
          this.sample('scale_settle', 0.7 * v, 0.8, 0.05, 0.4, 0, 2400);
        } else {
          this.duckMusic(0.6, 1.2, 1.4);
          this.sample('pan_stop', 1.0 * v, 1, 0, 0.45);
        }
        break;
      // a pedra pendurada cai na pedra (o chão, a pilha, a peça da roda): ver `stoneFall`
      case 'stoneFall':
        this.stoneFall(v);
        break;
      // a corda que o fogo comeu arrebenta (no instante em que a peça começa a cair): o estalo das fibras, a corda cedendo, a ponta chicoteando
      case 'ropeSnap':
        this.sample('rope_snap', 1.1 * v, 1, 0, 0.3);
        break;
      // a lingueta da lousa velha (a C8, s11) salta na fenda e trava a placa embaixo; e solta (logo depois a placa sobe, com o `plateUp` dela)
      case 'latchShut':
        // (§200) 'salto' = a lingueta das lajes de Sem Resposta (cap. 3), tocada junto com a trava: a língua de ferro é pequena e SALTA da caixa
        // por cima da borda: o estalo seco do trinco, mais agudo, e a ponta raspando a borda, do lado da laje
        if (key === 'salto') {
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.sample('latch', 0.24 * v, 1.35, 0.01, 0.2, p, 7000);
          this.sample('latch_open', 0.1 * v, 1.5, 0.03, 0.15, p, 6000, 0, 0.12);
        } else if (key === 'grade') {
          // (§230) uma GRADE de ferro de «Pendurada» desce na guia (o ferro raspando, curto) e a sapata bate na soleira
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.sample('pan_move', 0.22 * v, 1.7, 0, 0.3, p, 3200, 0.1, 0.28);
          this.sample('gate_sill', 0.42 * v, 1.05, 0.2, 0.35, p);
        } else this.sample('latch_shut', 0.75 * v, 1, 0, 0.35);
        break;
      case 'latchOpen':
        if (key === 'grade') {
          // (§230) a lingueta solta e a grade sobe na guia (~0,5 s) até o batente de cima
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.sample('latch_open', 0.4 * v, 1.05, 0, 0.3, p, 5000);
          this.sample('pan_move', 0.26 * v, 1.6, 0.12, 0.3, p, 3400, 0.1, 0.42);
          this.sample('latch', 0.1 * v, 0.8, 0.5, 0.25, p, 4000);
        } else if (key === 'alcapao') {
          // (§230; §209) O ALÇAPÃO DO ATALHO, aberto por baixo: o ferrolho enferrujado corre (0 a 0,35 s) e a tampa de ferro sobe na dobradiça
          // (0,45 a 1,55 s, depressa e cada vez mais devagar: os tempos da tampa em c2elevador.ts). A batida em pé é o `gateSill` 'alcapao'
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.duckMusic(0.6, 2.2, 1.6);
          this.duckUntil = Math.max(this.duckUntil, now + 2.6);
          this.trecho('alcapao', 0.9 * v, 1, 0, 0.45, p, 0, 0, 1.72);
        } else this.sample('latch_open', 0.6 * v, 1, 0, 0.3);
        break;
      // a calha de pedra da gangorra (s6, s16) começa a virar (0,5 s: a pedra raspa no eixo) e bate no batente (pedra em pedra, seco e curto)
      case 'troughTip':
        this.sample('heavy_drag', 0.65 * v, 1.25, 0, 0.35, 0, 2600, 0.4, 0.5);
        break;
      case 'troughStop':
        this.sample('stone_fall', 1.6 * v, 1.12, 0, 0.35, 0, 3000, 1.0, 0.55);
        break;
      // um pequeno sai do funil e desce a calha de pedra (0,4 s; quem marca a queda na pilha é o `stoneFall`)
      case 'stoneSlide':
        this.sample('heavy_drag', 0.5 * v, 1.5, 0, 0.35, 0, 3200, 0.6, 0.42);
        break;
      case 'sino':
        this.bell(key ?? 'b1', v, pan);
        break;
      case 'giz': {
        const k = Math.max(0, Number(key?.slice(1)) || 0);
        const dur = k % 5 === 4 ? 0.55 : 0.4;
        const file = k % 2 ? 'chalk2' : 'chalk1';
        const off = ((k * 0.071) % 0.06) + (dur < 0.5 ? 0.1 : 0.02);
        const p = Math.max(-1, Math.min(1, pan));
        if (key?.startsWith('p')) this.sample(file, 0.3 * v, 0.92, 0, 0.12, p * 0.8, 6500, off, dur);
        else this.sample(file, 0.1 * v, 0.92, 0, 0.9, p * 0.6, 2300, off, dur, true);
        break;
      }
      // AS SALAS 12 E 13 DO CAPÍTULO 3 (§212, §213; ver a lista no tipo SfxName)
      case 'casaRisco': {
        // a Casa riscando a pedra da porta: seco e perto do lado da porta, com a sala da caverna; o ambiente abre um instante para ele
        const p = Math.max(-1, Math.min(1, pan)) * 0.6;
        this.duckUntil = Math.max(this.duckUntil, now + 0.9);
        this.sample('casa_risco', 0.62 * v, 1, 0, 0.4, p, 7000);
        break;
      }
      case 'memoria':
        this.memoria(key ?? '', v, pan);
        break;
      case 'gota': {
        const p = Math.max(-1, Math.min(1, pan)) * 0.7;
        if (key === 'furo') {
          // (§214) 24 m de queda, do furo do poço: a gota grande estala na poça rasa (o corpo da gota pequena por baixo) e o poço devolve (o eco do
          // poço da sala, `quarto.shaft`, e a cauda longa). Em rodízio (sem sorteio): quatro gotas, cada uma com a sua altura
          this.gotaK = (this.gotaK + 1) % 4;
          const k = this.gotaK;
          const r = [0.92, 0.87, 0.95, 0.89][k];
          this.sample('drip2', 0.42 * v, r, 0, 0.8, p, 4200, DRIPS2[k], 0.62);
          this.sample('drip', 0.12 * v, r * 0.86, 0.004, 0.6, p, 2600, DRIPS[(k * 2 + 1) % DRIPS.length], 0.5);
          this.sample('drip2', 0.13 * v, r * 0.9, 0.02, 1.2, p * 0.4, 1400, DRIPS2[(k + 2) % 4], 0.62, true);
        } else if (key === 'fundo') {
          // 16 m de queda: a gota grande batendo na poça, e a cauda da fenda (longa, abafada) por cima
          this.sample('drip2', 0.44 * v, rand(0.86, 0.96), 0, 0.55, p, 3800, pick(DRIPS2), 0.62);
          this.sample('drip2', 0.16 * v, rand(0.8, 0.86), 0.02, 1.1, p * 0.5, 1500, pick(DRIPS2), 0.62, true);
        } else this.sample('drip', 0.3 * v, rand(0.92, 1.04), 0, 0.5, p, 5200, pick(DRIPS), 0.55);
        break;
      }
      case 'ecoFala':
        this.ecoFala(key ?? '', v, pan);
        break;
      case 'vento': {
        const p = Math.max(-1, Math.min(1, pan)) * 0.75;
        if (key === 'furo') {
          // (§214) o vento lá no alto, passando na boca do furo (36 m acima do chão): a rajada longe, grave e abafada, quase toda sala, de cima (sem
          // lado); e o tubo de 12 m soa baixinho com ela, a garrafa soprada da música «O Poço» (o ar na boca do poço), sempre a MESMA nota (um tubo
          // tem uma altura só: Mi, a quinta do Lá do capítulo), crescendo depois da rajada e sumindo devagar
          this.sample('gust', 0.12 * v, 0.62, 0, 1.0, p * 0.25, 850, 0, 0, true);
          this.note('blown_bottle', 52, now + 0.8, 0.035 * v, { fadeIn: 1.3, hold: 0.7, fadeOut: 1.9, verb: 0.9, toMusic: false });
        } else if (key === 'lanterna') {
          // (§230) a LANTERNA de gaiola de «No Fundo», no braço de ferro junto da porta: o ar da fresta chega nela um instante depois da rajada, a
          // gaiola balança no pino (o ferro range, vai e volta, cada vez menos: a dobradiça de qubodup perto da altura dela, o 1º rangido do
          // arquivo; não é o da alça do lampião do Escrivão, que usa o 2º) e a chama deita atrás do vidro (um trecho do fogo aceso, abafado)
          this.sample('c2_iron', 0.07 * v, 2.7, 0.7, 0.5, p, 3000, 0.25, 0.26);
          this.sample('c2_iron', 0.045 * v, 2.9, 1.15, 0.5, p, 2600, 0.3, 0.2);
          this.sample('fire', 0.6 * v, 1.25, 0.6, 0.15, p, 2200, 3.1, 0.9);
        } else {
          // a fresta: o ar passando apertado, uma rajada mais grave e abafada que as de céu aberto, do lado dela, quase toda na cauda longa
          this.sample('gust', 0.2 * v, rand(0.68, 0.8), 0, 0.9, p, 1300, 0, 0, true);
        }
        break;
      }
      case 'voz':
        this.vozPoco(key ?? 'longe');
        break;
      case 'maquina':
        if (!this.meio3(key ?? '', v, pan)) this.maquina(key ?? '', v, pan); // (§230: as chaves das salas 8 a 10; o resto é a máquina da s15)
        break;
      case 'cisterna':
        this.cisterna(key ?? '', v, pan);
        break;
      case 'tribunal':
        this.tribunal(key ?? '', v, pan);
        break;
      case 'cap4':
        if (key === 'oleo') this.oleoEm = now;
        cap4(this.mesa(), key ?? '', v, pan);
        break;
      case 'cap5':
        if (key === 'dadoFundo') {
          this.fundo = { em: now, k: v, pan }; // (a cada passo do voo: só diz onde ele está)
          break;
        }
        if (key && CORRE5[key]) {
          this.corrida(key, v, pan);
          break;
        }
        if (key?.startsWith('rola')) {
          this.rola(+key[4], key[5], v, pan);
          break;
        }
        if (key && PARA5.test(key)) {
          for (const c of Object.values(this.corridaV)) c.em = -9;
          this.entaoTick(now);
        }
        cap5(this.mesa(), key ?? '', v, pan);
        break;
      case 'cap6':
        if (key === 'cartao') this.notaDoCartao();
        else cap6(this.mesa(), key ?? '', v, pan);
        break;
      case 'lugar4':
        if (key && CORRE5[key]) {
          this.corrida(key, v, pan); // (s10 do cap. 5: ele desliza no assento)
          break;
        }
        (key?.startsWith('c7') ? lugar7 : key?.startsWith('c6') ? lugar6 : key?.startsWith('c5') ? lugar5 : lugar4)(this.mesa(), key ?? '', v, pan);
        break;
      case 'escrivao': {
        const p = Math.max(-1, Math.min(1, pan)) * 0.7;
        if (key === 'passo') {
          // a bota dele no tabuleiro, 18 m acima: abafada pela pedra e pela distância, quase só o baque, e o poço devolvendo. Os pés alternam
          // sempre na mesma ordem (o esquerdo primeiro, como os do jogador); a gravação é OUTRA (esc_passo: bota em concreto, não o sapato em pedra
          // do jogador e da ronda de «Cinzas»: HISTORIA.md E2)
          if (now - this.escAt > 2.5) this.escFoot = 0;
          this.escAt = now;
          this.sample('esc_passo', 0.14 * v, 0.88, 0, 1.15, p, 820, this.escFoot ? 0.5 : 0, 0.3);
          this.escFoot ^= 1;
        } else if (key === 'olha') {
          // ele se inclina sobre o vão: a alça do lampião balança e range, um fio de ferro (a dobradiça de qubodup, perto da altura dela). Quase nada
          this.sample('c2_iron', 0.05 * v, 2.3, 0, 1.2, p, 2400, 2.7, 0.32);
        } else if (key === 'grao') {
          // um grão da borda partida cai os 18 m e bate no chão, perto dos pedaços que já caíram: um tique de pedra e um quique menor
          this.sample('bounce2', 0.07 * v, 1.7, 0, 0.9, p, 5000);
          this.sample('bounce4', 0.035 * v, 2.1, 0.16, 0.9, p * 0.8, 4500);
        }
        break;
      }
      // A PONTE LEVADIÇA (a Vertigem, cap. 3): a trava solta e a corrente corre na roldana enquanto o tabuleiro deita (~1,3 s), a madeira rangendo
      // no eixo; deitada, o tabuleiro bate na borda de pedra do outro lado (a madeira grossa, o grave e um pouco de pedrisco que cai na fenda).
      // De volta: a corrente puxa (~1,1 s) e a ponte encosta de pé no batente de madeira
      case 'drawbridge': {
        const p = Math.max(-1, Math.min(1, pan)) * 0.7;
        if (key === 'desce' || key === 'sobe') {
          const up = key === 'sobe';
          if (!up) this.sample('latch_open', 0.42 * v, 0.8, 0, 0.3, p, 3500);
          this.sample('chain_run', 0.75 * v, up ? 0.95 : 0.85, up ? 0 : 0.06, 0.4, p, 5000, 2.8, up ? 1.05 : 1.2);
          this.sample('creak', 0.2 * v, up ? 0.75 : 0.65, 0.1, 0.35, p, 2200, 0.35, 1.0);
        } else if (key === 'deita') {
          this.duckUntil = Math.max(this.duckUntil, now + 1.2);
          this.sample('doorclose1', 0.95 * v, 0.68, 0, 0.45, p, 2600);
          this.sample('plate1', 0.45 * v, 0.62, 0.005, 0.4, p, 1800);
          this.sample('boom', 0.22 * v, 0.95, 0, 0.6, p, 360);
          this.sample('step_rubble_r', 0.1 * v, 0.8, 0.12, 0.6, p, 2600, 0, 0, true); // (o pedrisco caindo na fenda, lá longe)
        } else if (key === 'ergue') {
          this.sample('locked', 0.5 * v, 0.62, 0, 0.35, p, 2400);
          this.sample('doorclose1', 0.35 * v, 0.95, 0.01, 0.3, p, 1800);
        }
        break;
      }
      // A LAJE DE PEDRA numa guia (a porta de duas metades da Vertigem, a porta de pedra de Temos Visita): o arrasto da porta de pedra no tempo do
      // curso, sem o baque do fim (`door_open` subindo, `door_shut` descendo); quem para a pedra é o 'para', um toque surdo de pedra no batente
      case 'slab': {
        const p = Math.max(-1, Math.min(1, pan)) * 0.7;
        if (key === 'para') {
          this.sample('plate2', 0.5 * v, 0.72, 0, 0.35, p, 2200);
          this.sample('bounce4', 0.3 * v, 0.5, 0.005, 0.35, p, 900);
        } else if (key === 'desce') this.sample('door_shut', 0.85 * v, 0.95, 0, 0.35, p, 0, 0.2, 1.0);
        else {
          this.duckUntil = Math.max(this.duckUntil, now + 1.2);
          this.sample('door_open', 0.9 * v, 1, 0, 0.35, p, 0, 0.1, key === 'meia' ? 0.75 : 1.1);
        }
        break;
      }
      // A CASA SE ACOMODA, lá em cima (o corredor de carga, DESIGN.md §126.1): ninguém arrasta nada; é a pedra da Casa assentando, como no fim
      // do capítulo, só que menor e abafada pelo chão do Vestíbulo. Um estrondo grave e surdo, a pedra rangendo devagar, o pedrisco caindo
      case 'houseSettle':
        this.duckMusic(0.55, 2.4, 1.8);
        this.sample('boom', 0.7 * v, 0.62, 0, 0.75, 0, 220, 0, 0, true);
        this.sample('settle', 0.5 * v, 0.6, 0.25, 0.7, 0, 1400);
        this.sample('step_rubble_l', 0.2 * v, 1.15, 1.0, 0.5, -0.3, 3000);
        this.sample('step_rubble_r', 0.16 * v, 1.35, 1.25, 0.5, 0.3, 3000);
        break;
      // porta de pedra: a laje sobe arrastando e trava lá em cima (com pó caindo); a Casa aceita (violoncelo grave). Logo depois do
      // "resolvido", quem fala pela Casa é ele: a porta fica só com a pedra
      case 'door':
        this.duckMusic(0.65, 1.2, 1.6);
        if (key === 'rocha') {
          // (§217) a porta oeste de «Todos Contra Mim», a saída do capítulo 3: a mesma porta (a laje e o violoncelo), do lado dela (`v` = pela
          // distância), e a BOCA DE ROCHA em volta: os grãos que a laje solta da rocha baixa e torta, escorrendo, e a rocha assentando quando ela trava
          const p = Math.max(-1, Math.min(1, pan)) * 0.6;
          this.duckUntil = Math.max(this.duckUntil, now + 2.0);
          this.sample('door_open', v, 0.95, 0, 0.4, p);
          this.fxNote('cello', 36, 0.42, 0.1, 0.8);
          this.sample('step_rubble_l', 0.12 * v, 1.25, 0.35, 0.45, p * 0.8, 3600);
          this.sample('step_rubble_r', 0.09 * v, 1.45, 0.75, 0.45, p, 3600);
          this.sample('settle', 0.2 * v, 0.9, 1.45, 0.55, p, 2400);
          break;
        }
        if (key === 'corrente') {
          portaDeBaixo(this.mesa(), v, pan); // (cap. 6, s11: a corrente corre pelo teto, e a mesma porta abre, 22 m abaixo; docs/cap6/som.md)
          break;
        }
        if (key === 'muro') {
          portaNoMuro(this.mesa(), v, pan); // (cap. 6, s15; docs/cap6/som.md)
          break;
        }
        this.sample('door_open', 1, 0.95, 0, 0.35);
        this.fxNote('cello', 36, 0.42, 0.1, 0.8); // (a porta, aprovada pelo Pedro: a pedra e o violoncelo grave, sempre)
        break;
      // a laje desce raspando e bate no chão
      case 'doorClose':
        this.sample('door_shut', 0.9, 0.95, 0, 0.35);
        break;
      // pilar subindo do chão (2,2 s): arrasto grave, pedrinhas soltando e o baque no fim
      case 'rise':
        this.duckMusic(0.65, 1.8, 1.6);
        this.sample('rise', 1, 1, 0, 0.4);
        this.fxNote('cello', 33, 0.35, 0.2, 0.8);
        break;
      // o escuro: a chama sugada e, por baixo, um grave abafado e distante
      case 'dark':
        this.sample('burnout', 0.75, 0.9, 0, 0.3);
        this.sample('boom', 0.55, 0.85, 0.05, 0.6, 0, 400, 0, 0, true);
        break;
      // um passo CERTO, não o fim (DESIGN.md §79). Só pedra e mecanismo (pedido do Pedro: nada de harpa, celesta ou sino, "nada de mágico"):
      // uma lingueta de pedra caindo no lugar. O estalo da placa, o chocalho curto da trava e uma pedrinha que bate
      case 'piece':
        this.duckMusic(0.6, 0.5, 1.0);
        this.sample('plate2', 0.66, 0.9, 0, 0.3, 0, 3000);
        this.sample('locked', 0.54, 1.0, 0.02, 0.3);
        this.sample('bounce2', 0.25, 0.7, 0.08, 0.3, 0, 2000);
        // um FIO de descoberta, bem baixo (pedido do Pedro: "um pouco, bem pouco mesmo"): uma nota de harpa grave, quase escondida na pedra
        this.note('orchestral_harp', 57, now + 0.06, 0.042, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.5, toMusic: false });
        break;
      case 'solved':
        this.solved();
        break;
      // um SEGREDO achado (DESIGN.md §79): o nicho escondido se abre. Só pedra: uma laje pequena correndo de lado (o arrasto do pilar, mais
      // agudo e curto), poeira e pedrisco escorrendo, a pedra assentando e um toque oco quando ela para. Mais baixo e mais perto que o resolvido
      case 'secret':
        this.duckMusic(0.5, 1.2, 1.4);
        this.sample('rise', 0.42, 1.3, 0, 0.35, 0, 2600, 0.2, 1.0);
        this.sample('step_rubble_l', 0.13, 1.5, 0.3, 0.3, -0.2, 3500);
        this.sample('step_rubble_r', 0.1, 1.7, 0.55, 0.3, 0.2, 3500);
        this.sample('settle', 0.18, 1.2, 0.85, 0.35, 0, 3000);
        this.sample('bounce4', 0.22, 0.55, 0.95, 0.35, 0, 900);
        // o fio de descoberta, bem baixo: as cordas entram devagar num Lá maior aberto e uma nota de harpa
        [57, 64, 73].forEach((m, i) => this.note('string_ensemble_1', m, now + 0.35 + i * 0.12, 0.03, { fadeIn: 0.5, hold: 0.4, fadeOut: 1.1, verb: 0.7, pan: (i - 1) * 0.3, toMusic: false }));
        this.note('orchestral_harp', 69, now + 0.5, 0.036, { fadeIn: 0.004, fadeOut: 1.0, verb: 0.6, echo: 0.15, toMusic: false });
        break;
      // a Casa recusa: o "toc" seco de madeira e, por baixo, um baque de pedra abafado (curto: repete-se quando o braseiro está frio)
      case 'error':
        this.sample('error', 0.72, 0.8);
        this.sample('bounce4', 0.32, 0.55, 0.004, 0.2, 0, 650);
        break;
      case 'burnout':
        // (§200) o braseiro de vigília do cap. 3: sem o dado, a chama encolhe em ~1,6 s (a gravação mais lenta, mais baixa e abafada, do lado dele)
        if (key === 'vigilia') this.sample('burnout', 0.3 * v, 0.82, 0, 0.3, Math.max(-1, Math.min(1, pan)) * 0.6, 2400);
        else if (key === 'lamparina') {
          // (§230) a LAMPARINA de uma testemunha de «Do Lado de Lá», apagada com a mão: a chama pequena some num sopro curto (o fim da chama
          // sugada, mais agudo: a chama é miúda) e o pavio chia um instante (o chiado da brasa). Bem menor que um braseiro, do lado dela
          const p = Math.max(-1, Math.min(1, pan)) * 0.5;
          this.sample('burnout', 0.36 * v, 1.5, 0, 0.15, p, 4500, 0.32, 0.3);
          this.sample('burnout', 0.95 * v, 1.3, 0.13, 0.2, p, 6000, 0.68, 0.5);
        } else this.sample('burnout', 0.6 * v, 1, 0, 0.2);
        break;
      // a escrita (letras e símbolos aparecendo): um pedaço curto e suave de uma gravação de giz, a cada vez em outro ponto, volume e altura
      case 'write':
        if (key?.startsWith('letra')) {
          this.letra(Number(key.slice(5)) || 0, v);
          break;
        }
        if (key === 'borra') {
          // (cap. 4) a manga passa na palavra que escapou: o pano no papel, por cima da tinta fresca (0,62 s: Escapa.tsx, ESCAPA_MS.manga)
          this.trecho('c4_pano', 0.17 * v, C4_AT.manga[1] / 0.64, 0, 0.12, 0, 3000, C4_AT.manga[0], 0.64);
          break;
        }
        this.scribble(0.12 * v * (0.6 + 0.7 * Math.random()));
        break;
      // o barulho de algo se mexendo lá em cima, no poço (só gravações, mais graves e com muito eco): um estrondo surdo, duas batidas e o arrastar
      case 'shaftRumble':
        this.fxNote('timpani', 38, 0.5, 0, 0.95);
        this.sample('doorclose1', 0.5, 0.5, 0.05, 1, 0, 0, 0, 0, true);
        this.sample('bounce3', 0.5, 0.5, 0.5, 1, 0, 0, 0, 0, true);
        this.sample('bounce1', 0.4, 0.58, 0.85, 1, 0, 0, 0, 0, true);
        this.sample('sweep', 0.35, 0.55, 0.1, 0.9, 0, 0, 0, 0, true);
        break;
      // o dado despenca pelo poço: um assobio de ar que cai e a pancada grave no chão
      case 'shaftFall':
        this.sample('sweep', 0.5, 0.8, 0, 0.6, 0, 0, 0, 0, true);
        this.sample('land', 1, 0.6, 0.5, 0.8, 0, 0, 0, 0, true);
        this.fxNote('timpani', 43, 0.35, 0.5, 0.9);
        break;
      case 'land':
        this.sample('land', 0.8 * Math.min(1, v + 0.25), rand(0.85, 1));
        break;
      case 'room':
        this.sample('gong', 0.6, 0.85, 0, 0.7);
        this.fxNote('cello', 45, 0.45, 0.15, 0.8);
        break;
      // O FIM DO CAPÍTULO: a Casa inteira se mexe. Só pedra (pedido do Pedro): um estrondo grave e longo lá no fundo, um arrasto enorme e
      // lento, uma laje correndo ao longe, a pedra assentando, pedrisco caindo e, por fim, uma laje que bate longe
      case 'fanfare':
        this.duckMusic(0.25, 5, 3);
        this.sample('boom', 0.88, 0.7, 0, 0.7, 0, 260, 0, 0, true);
        this.sample('rise', 0.95, 0.75, 0.2, 0.6);
        this.sample('door_open', 0.72, 0.7, 1.4, 0.7, 0, 1800, 0, 0, true);
        this.sample('settle', 0.64, 0.7, 2.6, 0.6, 0, 2200);
        this.sample('step_rubble_l', 0.26, 1.2, 2.8, 0.5, -0.3, 3500);
        this.sample('step_rubble_r', 0.21, 1.4, 3.05, 0.5, 0.3, 3500);
        this.sample('door_shut', 0.56, 0.6, 3.3, 0.8, 0, 1500, 0, 0, true);
        // o fio de descoberta, bem baixo: o violoncelo grave (o mesmo da porta) e as cordas abrindo num Lá maior, por baixo do arrasto
        this.note('cello', 45, now + 0.4, 0.085, { fadeIn: 0.6, hold: 2.0, fadeOut: 2.0, verb: 0.8, toMusic: false });
        [57, 61, 64].forEach((m, i) => this.note('string_ensemble_1', m, now + 1.2 + i * 0.25, 0.033, { fadeIn: 1.0, hold: 1.4, fadeOut: 2.0, verb: 0.8, pan: (i - 1) * 0.3, toMusic: false }));
        break;
    }
  }

  // O RESOLVIDO (DESIGN.md §79): o mecanismo da Casa destravando, ~2,2 s. Só pedra e peso (pedido do Pedro: as versões com coro, harpa,
  // celesta, sino e gongo soavam sintéticas e "mágicas demais" para o jogo; o que ele aprovou foram a porta e o erro, de pedra e madeira).
  // Três linguetas caindo uma depois da outra (o estalo da placa, cada vez mais grave), o ferrolho correndo (a trava), um baque pesado com o
  // grave surdo lá no fundo, a pedra arrastando e assentando, e pedrisco caindo. A música abre espaço e depois sai, para ele respirar.
  private solved() {
    const ac = this.ac!;
    const now = ac.currentTime;
    this.dbg('solved');
    this.solvedAt = now;
    this.duckUntil = Math.max(this.duckUntil, now + 3.2);
    this.duckMusic(0.18, 2.6, 2.4);
    this.musicBreak(now);
    // as linguetas
    [0, 0.16, 0.3].forEach((at, i) => this.sample('plate2', 0.52 + i * 0.06, 0.95 - i * 0.05, at, 0.3, (i - 1) * 0.15, 3200));
    // o ferrolho e o baque
    this.sample('locked', 0.6, 0.8, 0.42, 0.35);
    this.sample('plate1', 0.9, 0.65, 0.5, 0.4, 0, 2200);
    this.sample('boom', 0.6, 0.85, 0.5, 0.5, 0, 300);
    // a pedra arrastando, assentando, e o pedrisco
    this.sample('rise', 0.68, 1.1, 0.55, 0.4, 0, 0, 0.3, 1.0);
    this.sample('settle', 0.52, 0.85, 1.2, 0.4, 0, 2400);
    this.sample('step_rubble_l', 0.22, 1.2, 1.35, 0.35, -0.25, 4000);
    this.sample('step_rubble_r', 0.18, 1.4, 1.55, 0.35, 0.25, 4000);
    // um FIO de descoberta, bem baixo (pedido do Pedro: "um pouco, bem pouco mesmo"): depois do baque, o violoncelo grave (o mesmo da porta,
    // que ele aprovou) e as cordas abrindo devagar num Lá maior, por baixo da pedra; e uma nota de harpa no fim. Nada de celesta, sino ou coro
    const n = (inst: string, m: number, at: number, vol: number, o: { fadeIn?: number; hold?: number; fadeOut?: number; verb?: number; echo?: number; pan?: number }) => this.note(inst, m, now + at, vol, { toMusic: false, ...o });
    n('cello', 45, 0.55, 0.072, { fadeIn: 0.25, hold: 0.9, fadeOut: 1.4, verb: 0.75 });
    [57, 61, 64].forEach((m, i) => n('string_ensemble_1', m, 0.7 + i * 0.1, 0.033, { fadeIn: 0.45, hold: 0.7, fadeOut: 1.3, verb: 0.75, pan: (i - 1) * 0.3 }));
    n('orchestral_harp', 69, 1.15, 0.036, { fadeIn: 0.004, fadeOut: 1.0, verb: 0.6, echo: 0.15 });
  }

  // A PEDRA CAINDO NA PEDRA (§180): o arquivo tem duas tomadas (a A, o baque cheio, em 0; a B, pedra em cima de pedra, mais seca, em 1,0 s). As
  // que caem quase juntas (uma cadeia, o X da Lousa de Pedra) viram uma cascata: a 1ª é a A com o grave do chão; cada seguinte alterna a
  // tomada, um pouco mais alta e menor (até seis). O estalo seco no ataque de cada uma deixa ouvir duas pedras a 70 ms uma da outra como duas
  private stoneFall(v: number) {
    const now = this.ac!.currentTime;
    const k = now - this.stoneAt < 0.35 ? this.stoneN + 1 : 0;
    if (k > 5) return;
    this.stoneAt = now;
    this.stoneN = k;
    this.duckUntil = Math.max(this.duckUntil, now + 1.2);
    if (k === 0) {
      this.duckMusic(0.65, 1.0, 1.2);
      this.sample('stone_fall', 1.6 * v, 1, 0, 0.45, 0, 0, 0, 0.9);
      this.sample('boom', 0.2 * v, 0.95, 0, 0.6, 0, 420);
    } else {
      const b = k % 2 === 1;
      this.sample('stone_fall', 1.6 * v * Math.pow(0.84, k) * (b ? 1.25 : 1), 1 + 0.035 * k, 0, 0.45, 0, 0, b ? 1.0 : 0, b ? 0.55 : 0.9); // (a B é mais curta: um pouco mais de volume)
    }
  }

  // OS SINOS DE «DOMINGO» (DESIGN.md §200). Um arquivo de sino de bronze (Lá 3), tocado na altura de cada um (BELL_RATE). Cada sino tem UMA voz:
  // a batida nova toma o lugar da que ele ainda soava (um sino não soa duas vezes por cima de si), e o preso a cala.
  //  · 'b' o JOGADOR tocou: o golpe do badalo e o bronze inteiro, perto, quente (com o zumbido grave), do lado do sino; a música abre espaço;
  //  · 'e' a SALA devolveu: a MESMA nota (a mesma gravação, a mesma altura), mas de longe: sem o golpe (a gravação entra 30 ms depois, devagar),
  //    sem o grave (o zumbido é o que dá o calor: sem ele, é frio), abafada em cima, quase só sala (a cauda longa e o eco de 0,52 s que repete) e
  //    mais no meio. O ouvido separa as duas pelo ataque e pela distância, não pela nota;
  //  · 'h' o sino PRESO estremece: o badalo bate num bronze que não pode vibrar (sino_preso, na altura dele) e cala o que ele soava;
  //  · 'r' o quinto, o RACHADO, batido (o dado nele); 's' ele respondendo baixinho, por simpatia, quando outro sino toca e o jogador está perto
  private bellV: ({ s: AudioBufferSourceNode; g: GainNode } | null)[] = [null, null, null, null, null];
  private crackedAt = -9;
  private bell(key: string, v: number, pan: number) {
    const ac = this.ac!;
    const now = ac.currentTime;
    const kind = key.charAt(0);
    const p = Math.max(-1, Math.min(1, pan));
    if (kind === 'p') {
      // (§230) O SINO DA PORTA de «Ninguém em Casa» (era a nota «devolvida» do sino 4, de longe e sem golpe): o MESMO bronze num sino de 26 cm
      // (Mi 5: SINETA_RATE), com o golpe do badalo, perto e do lado dele. O visitante puxa a corda: o sino balança e o badalo bate nas duas
      // voltas do balanço (a 2ª mais fraca e abafada). Baixo (`v` = pela distância): ele toca a cada 16 s enquanto o jogador pensa na porta ao
      // lado, e ninguém atende; não abre espaço na música nem no ambiente
      this.sample('sino', 0.34 * v, SINETA_RATE, 0.3, 0.55, p * 0.6, 6000);
      this.sample('sino', 0.14 * v, SINETA_RATE, 1.12, 0.6, p * 0.6, 4500);
      return;
    }
    if (kind === 'c') {
      // (cap. 4, s10; docs/cap4/som.md) O SINO DA PRAÇA da cidade dos ecos, grande e sem badalo: o mesmo bronze quase uma oitava abaixo (boca de 1,2 m).
      // 'c1' = a placa da parede: UMA badalada SECA (a marreta do mecanismo num bronze que ninguém deixa cantar: o golpe, meio segundo de corpo e a mão
      // da pedra o cala; a praça devolve o resto). 'c' + n (2 a 12) = as muitas do CONTADOR, de longe: o bronze inteiro, uma a cada 2,6 s, cada vez
      // um pouco mais baixa: chama, não assusta
      const n = Math.max(1, Math.min(12, Number(key.slice(1)) || 1));
      this.duckMusic(0.5, n === 1 ? 1.4 : n * 2.6, 2.4);
      if (n === 1) {
        this.duckUntil = Math.max(this.duckUntil, now + 1.6);
        this.sample('gate_sill', 0.3 * v, 0.7, 0, 0.35, p * 0.6, 2200);
        this.sample('sino', 0.75 * v, 0.56, 0.02, 0.45, p * 0.6, 3400, 0, 1.5);
        this.sample('sino', 0.16 * v, 0.56, 0.06, 1.1, p * 0.3, 1200, 0.05, 2.4, true);
      } else for (let i = 0; i < n; i++) this.sample('sino', 0.42 * v * (1 - 0.03 * i), 0.56, i * 2.6, 1.0, p * 0.4, 1700, 0, 0, true);
      return;
    }
    if (kind === 'a') {
      // (docs/cap4/som.md) 'a' + n = o mesmo sino CHAMANDO para a história n do Contador (c4historia.ts): n badaladas INTEIRAS, com a cauda das 'c' + n.
      // `v` diz também de onde: 0,55 = de outra sala (só o corpo do bronze e a caverna em volta); 0,9 = já dentro da cidade (o golpe do badalo aparece, e
      // vem mais dele que da caverna). A 2ª badalada, um pouco mais baixa
      const n = Math.max(1, Math.min(12, Number(key.slice(1)) || 1));
      const k = Math.max(0, Math.min(1, (v - 0.5) / 0.4)); // (0 = longe, 1 = na cidade)
      this.duckMusic(0.5, n * 2.6, 2.4);
      // (três ou mais, na beira do abismo, docs/cap5/som.md: o vento e as águas ficam baixos até a última, e nenhuma rajada passa por cima)
      this.duckUntil = Math.max(this.duckUntil, now + (n > 2 ? n * 2.6 + 0.8 : 1.6));
      if (n > 2) this.nextGust = Math.max(this.nextGust, now + n * 2.6 + 3);
      for (let i = 0; i < n; i++) this.sample('sino', 0.62 * v * (1 - 0.08 * i), 0.56, i * 2.6, 1.05 - 0.4 * k, p * (0.4 + 0.2 * k), 1500 + 1900 * k, 0, 0, true);
      return;
    }
    if (kind === 'r' || kind === 's') {
      const soft = kind === 's';
      if (soft && now - this.crackedAt < 1.2) return;
      this.crackedAt = now;
      if (soft) this.sample('sino_rachado', 0.07 * v, 1, 0.12, 0.5, p * 0.6, 1600, 0.06, 0.9);
      else this.sample('sino_rachado', 0.8 * v, 1, 0, 0.35, p * 0.7);
      return;
    }
    const n = Math.max(1, Math.min(4, Number(key.slice(1)) || 1));
    const rate = BELL_RATE[n];
    const b = this.buf.get(kind === 'h' ? 'sino_preso' : 'sino');
    if (!b) return;
    this.dbg(`sino_${key}`);
    const old = this.bellV[n];
    if (old) {
      holdParam(old.g.gain, now);
      old.g.gain.setTargetAtTime(0, now, kind === 'h' ? 0.04 : 0.025);
      try {
        old.s.stop(now + 0.3);
      } catch {
        /* (já tinha acabado) */
      }
      this.bellV[n] = null;
    }
    const s = ac.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = rate;
    const g = ac.createGain();
    let node: AudioNode = s;
    const cold = kind === 'e';
    if (cold) {
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 330 * rate;
      hp.Q.value = 0.5;
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2400;
      lp.Q.value = 0.5;
      node = node.connect(hp).connect(lp);
    }
    node.connect(g);
    const vol = (kind === 'h' ? 0.48 : cold ? 0.36 : 1.15) * v; // (o toque fica por cima do baque da placa, que soa junto; a devolvida, ~5 dB abaixo)
    if (cold) {
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.07);
    } else g.gain.value = vol;
    let out: AudioNode = g;
    if (ac.createStereoPanner) {
      const pn = ac.createStereoPanner();
      pn.pan.value = p * (cold ? 0.3 : 0.6);
      g.connect(pn);
      out = pn;
    }
    out.connect(this.bus);
    const send = (to: AudioNode, k: number) => {
      const w = ac.createGain();
      w.gain.value = k;
      out.connect(w).connect(to);
    };
    if (cold) {
      send(this.verbSend, 1.1); // (a cauda longa, sempre: lá do alto da torre)
      send(this.echoSend, 0.55);
      send(this.space, 0.15);
    } else send(this.space, kind === 'h' ? 0.25 : 0.5);
    if (kind === 'b') {
      this.duckMusic(0.55, 1.2, 1.8);
      this.duckUntil = Math.max(this.duckUntil, now + 1.4);
    }
    s.start(now, cold ? 0.03 : 0);
    if (kind !== 'h') this.bellV[n] = { s, g };
    s.onended = () => {
      if (this.bellV[n]?.s === s) this.bellV[n] = null;
    };
  }

  // O ECO DO DADO (engine/eco.ts, DESIGN.md §192 e §200). NASCE juntando-se (0,45 s): a assinatura do Eco (`faceMark('echo')`) e, por baixo, o
  // mesmo toque de trás para frente e mais lento, que cresce até o eco ficar inteiro (a gravação invertida uma vez só, no carregamento).
  // SE DESFAZ em pontos (0,7 s): o toque dele, mais grave, abafado e quase só sala: o último eco do eco
  echoBorn() {
    if (!this.ac || this.mode === 2) return;
    this.sample('face_echo_rev', 0.13, 0.76, 0, 0.5, 0, 2600);
  }
  echoGone() {
    if (!this.ac || this.mode === 2) return;
    this.sample('face_echo', 0.08, 0.62, 0, 1, 0, 1200, 0, 0, true);
  }
  // A TROCA (engine/troca.ts; docs/cap4/som.md): O GESTO DO CAPÍTULO. A mesma pedra em DUAS ALTURAS, uma quarta uma da outra (ALTO e BAIXO), do começo
  // ao fim:
  //  · a MARCA: os dois riscos de giz do ✕ e a pedra ALTA, sozinha: metade de um som, à espera da outra;
  //  · a TROCA: a pedra corre de um lugar ao outro duas vezes AO MESMO TEMPO, uma de um lado para o outro e a outra ao contrário (de trás para a
  //    frente): elas se cruzam no meio; e assentam uma logo depois da outra, a BAIXA e a ALTA: o par fechado. Por baixo, um fio de harpa (as duas
  //    notas), bem baixo. `pa` e `pb` = de que lado está cada casa. O peso de cada coisa que chega é da sala (`som`, audioCap4.ts `pousa`);
  //  · DESFAZER: a borracha no ✕ e a pedra BAIXA, abafada: não aconteceu nada;
  //  · o QUIQUE: o dado bate e volta, e a pedra não anda (um baque morto). Sempre igual: não diz por quê
  //  · `fundo` (s15 do cap. 5): deste lado nada mudou, só no reflexo: a mesma Troca, apagada, como se viesse de debaixo da água
  troca(ev: 'marca' | 'desfaz' | 'troca' | 'quica', pa = 0, pb = 0, fundo = false) {
    const ac = this.ac;
    if (!ac || this.mode === 2) return;
    const ALTO = 1.2;
    const BAIXO = 0.9;
    const poe = (vol: number, r: number, delay: number, pan: number, lp: number) => this.sample('c4_troca', vol, r, delay, 0.22, pan, lp, C4_AT.poe[0], C4_AT.poe[1] / r);
    const lado = (x: number) => Math.max(-1, Math.min(1, x)) * 0.7;
    if (ev === 'marca') {
      this.sample('chalk1', 0.42, 1.05, 0, 0.12, lado(pa), 6000, 0.24, 0.1);
      this.sample('chalk2', 0.46, 0.95, 0.12, 0.12, lado(pa), 6000, 0.04, 0.12);
      poe(0.45, ALTO, 0.1, lado(pa), 4200);
    } else if (ev === 'desfaz') {
      this.sample('erase', 0.3, 1.3, 0, 0.12, 0, 4000, 0.12, 0.26);
      poe(0.24, BAIXO * 0.9, 0.06, 0, 1300);
    } else if (ev === 'troca') {
      this.duckMusic(0.65, 0.7, 1.2);
      this.duckUntil = Math.max(this.duckUntil, ac.currentTime + 0.9);
      let a = lado(pa);
      let b = lado(pb);
      if (Math.abs(a - b) < 0.5) {
        // (as duas do mesmo lado, ou uma atrás da outra: abre um pouco, para o cruzamento se ouvir)
        const m = (a + b) / 2;
        const d = a <= b ? 0.35 : -0.35;
        a = Math.max(-0.7, Math.min(0.7, m - d));
        b = Math.max(-0.7, Math.min(0.7, m + d));
      }
      if (fundo) {
        this.sample('c4_troca', 0.5, 0.74, 0.06, 0.7, (a + b) / 2, 560, C4_AT.vai[0], C4_AT.vai[1] / 0.74, true);
        this.sample('c4_troca', 0.6, BAIXO * 0.74, 0.5, 0.9, b, 620, C4_AT.poe[0], C4_AT.poe[1] / 0.67, true);
        this.sample('c4_troca', 0.52, ALTO * 0.74, 0.64, 0.9, a, 700, C4_AT.poe[0], C4_AT.poe[1] / 0.89, true);
        return;
      }
      this.corre('c4_troca', 0.95, a, b);
      this.corre('c4_vai_rev', 0.85, b, a);
      poe(0.78, BAIXO, 0.38, b, 4200);
      poe(0.68, ALTO, 0.5, a, 4800);
      this.note('orchestral_harp', 52, ac.currentTime + 0.38, 0.05, { fadeIn: 0.004, fadeOut: 0.8, verb: 0.5, pan: b * 0.5, toMusic: false });
      this.note('orchestral_harp', 57, ac.currentTime + 0.5, 0.05, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.5, pan: a * 0.5, toMusic: false });
    } else {
      this.sample('bounce2', 0.42, 1.1, 0, 0.12, lado(pa), 3400);
      poe(0.3, 0.7, 0.005, lado(pa), 700);
    }
  }
  // «UM ZERO · O Silêncio» (docs/cap6/som.md): a última música até o altar da s15 é UMA nota, o Lá mais grave, que nasce do nada, fica e acaba (7 s, e a sala). As gravações têm 3 s:
  // três arcadas da mesma nota, baixo, violoncelo, baixo, cada uma entrando enquanto a outra sai. É MÚSICA: vai pelo volume dela, e cala se ela está desligada
  private notaDoCartao() {
    if (!this.ac || this.mode !== 0) return;
    this.laneTo('nota', 1, 0.01);
    const t = this.ac.currentTime + 0.3;
    this.note('contrabass', 33, t, 0.46, { fadeIn: 1.5, hold: 0.2, fadeOut: 1.35, verb: 0.7, lane: 'nota' });
    this.note('cello', 33, t + 1.7, 0.38, { fadeIn: 1.35, hold: 0.55, fadeOut: 1.7, verb: 0.8, lane: 'nota' });
    this.note('contrabass', 33, t + 3.65, 0.34, { fadeIn: 1.4, hold: 0, fadeOut: 1.7, verb: 1, lane: 'nota' });
  }
  // O ATRAVESSAR (engine/nao.ts; docs/cap6/som.md): o gesto da face (as misturas: audioCap6.ts). `corpo` = a coisa tem corpo, não é só um sentido
  nao(ev: NaoSom, pan = 0, v = 1, corpo = true) {
    if (!this.ac || this.mode === 2) return;
    this.gestoEm = this.ac.currentTime;
    if (ev === 'conf') this.lastBounce = this.gestoEm; // (o som dele é este: o quique de sempre não toca por cima)
    nao(this.mesa(), ev, pan, v, corpo);
  }
  // o dado da face NÃO está no ar (a cada passo do voo): o que ele bater agora é pedra nua
  private naoVoaEm = -9;
  naoVoa() {
    if (this.ac) this.naoVoaEm = this.ac.currentTime;
  }
  // O DESLIZAR (engine/entao.ts; docs/cap5/som.md): os eventos do gesto e da cadeia (as misturas: audioCap5.ts). `r` = 0 o rastro do dado, 1 o do eco
  entao(ev: EntaoSom, pan = 0, r = 0) {
    if (!this.ac || this.mode === 2) return;
    this.gestoEm = this.ac.currentTime;
    deslizar(this.mesa(), ev, pan, r);
  }
  // e os dois LAÇOS dele, chamados a cada quadro enquanto a coisa anda (0 = parou; sem chamada por 0,25 s, calam: o jogo pausado, a sala trocada):
  // o dado correndo no polido, e a luz correndo no rastro (um fio de vidro, quase nada)
  private entaoV = { corre: 0, correPan: 0, correEm: -9, luz: 0, luzPan: 0, luzEm: -9 };
  entaoCorre(k: number, pan = 0) {
    if (!this.ac) return;
    Object.assign(this.entaoV, { corre: k, correPan: pan, correEm: this.ac.currentTime });
    this.entaoTick(this.ac.currentTime); // (para no mesmo quadro em que o dado para)
  }
  // (a gema 4) o dado na calha de pedra, a cada quadro: descendo ou subindo
  entaoCalha(sobe: boolean, pan = 0) {
    this.corrida(sobe ? 'sobe17' : 'desce17', 1, pan);
  }
  entaoLuz(k: number, pan = 0) {
    if (!this.ac) return;
    Object.assign(this.entaoV, { luz: k, luzPan: pan, luzEm: this.ac.currentTime });
  }
  // A BOLA DE FERRO correndo na calha (s5, docs/cap5/som.md), chamada a cada quadro enquanto ela rola: `tam` 0 a 2; `piso` 'c' = chapa, 'g' = grade estreita,
  // 'l' = grade larga (as barras batem embaixo dela, no ritmo do vão, a 2,1 m/s). Sem chamada por 0,1 s, cala: ela caiu da ponta
  private bolaV = [0, 1, 2].map(() => ({ em: -9, v: 0, pan: 0, barra: 0 }));
  private rola(tam: number, piso: string, v: number, pan: number) {
    const b = this.bolaV[tam];
    if (!b || !this.ac) return;
    const now = this.ac.currentTime;
    if (now - b.em > 0.1) b.barra = now + 0.05;
    Object.assign(b, { em: now, v: v * (piso === 'c' ? 1 : 0.55), pan });
    if (piso === 'c') return;
    for (; b.barra < now + 0.05; b.barra += piso === 'g' ? 0.114 : 0.186) barra5(this.mesa(), tam, v, pan, Math.max(0, b.barra - now));
  }
  // A LAMPARINA NO TRILHO (s7) e A PEDRA NO CHÃO POLIDO (s8, docs/cap5/som.md), chamadas a cada quadro enquanto correm (`CORRE5`, audioCap5.ts): um laço de cada,
  // e se duas coisas o pedem ao mesmo tempo (a lamparina grande e a pequena) vale a mais forte. Sem chamada por 0,15 s, calam;
  // e na hora, se ela bateu ou chegou (`cap5`, PARA5)
  private corridaV = { trilho: { em: -9, v: 0, pan: 0, r: 1, lp: 4000 }, polida: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 }, assento: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 }, calha: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 }, calhaL: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 }, ressoa: { em: -9, v: 0, pan: 0, r: 1, lp: 300 }, corpo: { em: -9, v: 0, pan: 0, r: 1, lp: 1700 }, rego: { em: -9, v: 0, pan: 0, r: 1, lp: 2600 }, ar: { em: -9, v: 0, pan: 0, r: 1, lp: 1200 }, orbe: { em: -9, v: 0, pan: 0, r: 1, lp: 4200 }, elev: { em: -9, v: 0, pan: 0, r: 1, lp: 1100 } };
  private corrida(key: string, v: number, pan: number) {
    if (!this.ac) return;
    const now = this.ac.currentTime;
    const [qual, vol, r0, lp] = CORRE5[key];
    // (s13: quem escorrega sobe um pouco de altura com a velocidade; 1 = a da calha solta)
    const r = qual === 'corpo' || qual === 'rego' || qual === 'ar' ? r0 * (0.84 + 0.16 * Math.min(1.5, v)) : r0;
    const c = this.corridaV[qual];
    if (now - c.em < 0.05 && c.r !== r && c.v > vol * v) return;
    // (v < 1 = mais longe: também mais abafada)
    Object.assign(c, { em: now, v: vol * v, pan, r, lp: lp * Math.max(0.3, Math.min(1, v)) });
    this.entaoTick(now);
  }
  private entaoTick(now: number) {
    const L = this.c4L;
    if (!L) return;
    for (const k of ['trilho', 'polida', 'assento', 'calha', 'calhaL', 'ressoa', 'corpo', 'rego', 'ar', 'orbe', 'elev'] as const) {
      const q = L[k];
      const c = this.corridaV[k];
      const on = this.mode !== 2 && !this.amb.paused && now - c.em < 0.15;
      if (!q || (!on && !q.playing)) continue;
      q.set(on ? c.v : 0, now, k === 'ressoa' ? 0.6 : k === 'corpo' || k === 'rego' || k === 'ar' || k === 'orbe' || k === 'elev' ? 0.12 : on ? 0.035 : 0.02, c.r);
      if (!on) continue;
      q.lp.frequency.setTargetAtTime(c.lp, now, 0.1);
      q.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, c.pan)) * 0.75, now, 0.06);
    }
    this.bolaV.forEach((b, i) => {
      const q = L[`bola${i}` as 'bola0'];
      const on = this.mode !== 2 && !this.amb.paused && now - b.em < 0.1;
      if (!q || (!on && !q.playing)) return;
      q.set(on ? [0.1, 0.15, 0.2][i] * b.v : 0, now, on ? 0.04 : 0.03, [1.55, 1.15, 0.85][i]);
      if (on) q.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, b.pan)) * 0.7, now, 0.08);
    });
    const e = this.entaoV;
    const on = this.mode !== 2 && !this.amb.paused;
    const c = on && now - e.correEm < 0.25 ? e.corre : 0;
    L.desliza?.set(0.32 * c, now, c > 0 ? 0.05 : 0.035, c > 0 ? 0.94 + 0.08 * c : 0);
    if (L.desliza?.playing) L.desliza.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, e.correPan)) * 0.7, now, 0.08);
    const l = on && now - e.luzEm < 0.25 ? e.luz : 0;
    L.luz?.set(0.11 * l, now, l > 0 ? 0.12 : 0.16, 1.5);
    if (L.luz?.playing) L.luz.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, e.luzPan)) * 0.7, now, 0.12);
  }
  // (a Troca) a pedra correndo de um lado (`de`) para o outro (`ate`) em 0,46 s
  private corre(name: string, vol: number, de: number, ate: number) {
    const ac = this.ac;
    const b = this.buf.get(name);
    if (!ac || !b) return;
    this.dbg(name);
    const t = ac.currentTime;
    const [off, dur] = C4_AT.vai;
    const s = ac.createBufferSource();
    s.buffer = b;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.02);
    g.gain.setValueAtTime(vol, t + dur - 0.04);
    g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(g);
    let out: AudioNode = g;
    if (ac.createStereoPanner) {
      const pn = ac.createStereoPanner();
      pn.pan.setValueAtTime(de, t);
      pn.pan.linearRampToValueAtTime(ate, t + dur);
      g.connect(pn);
      out = pn;
    }
    out.connect(this.bus);
    const w = ac.createGain();
    w.gain.value = 0.35;
    out.connect(w).connect(this.space);
    s.start(t, off, dur);
  }

  // A MÃO ESCREVENDO LETRAS (cap. 4, a palavra que escapa; ROTEIRO_CENAS 8.1): o giz ARRASTA em curva em vez de bater pontos. Um trecho do giz correndo sem
  // parar na parede (o laço do prólogo), 0,17 s por letra, a mão acelerando no meio da curva e freando no fim. A letra i é sempre o mesmo trecho
  private letra(i: number, v: number) {
    const ac = this.ac;
    const b = this.buf.get('pro_giz');
    if (!ac || !b) return;
    this.dbg(`letra${i}`);
    const t = ac.currentTime;
    const dur = 0.18 + 0.015 * (i % 3);
    const s = ac.createBufferSource();
    s.buffer = b;
    s.playbackRate.setValueAtTime(0.72, t);
    s.playbackRate.linearRampToValueAtTime(1.02 + 0.05 * (i % 2), t + dur * 0.5);
    s.playbackRate.linearRampToValueAtTime(0.74, t + dur);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4200;
    lp.Q.value = 0.5;
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.11 * v, t + 0.03);
    g.gain.setValueAtTime(0.11 * v, t + dur * 0.7);
    g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(lp).connect(g).connect(this.bus);
    s.start(t, 0.15 + ((i * 0.47) % 2.9), dur + 0.05);
  }

  // a mesa do capítulo 4 (audioCap4.ts): o que as misturas de lá podem usar daqui
  private mesaV: Mesa | null = null;
  private mesa(): Mesa {
    const M = (this.mesaV ??= {
      now: 0,
      s: (n, vol, rate, delay, verb, pan, lp, off, dur, far) => this.sample(n, vol, rate, delay, verb, pan, lp, off, dur, far),
      t: (n, vol, rate, delay, verb, pan, lp, off, dur) => this.trecho(n, vol, rate, delay, verb, pan, lp, off, dur),
      m: (n, vol, rate, pan, o) => this.memory(n, vol, rate, pan, o),
      n: (inst, midi, delay, vol, o) => void this.note(inst, midi, this.ac!.currentTime + delay, vol, { ...o, toMusic: false }),
      musica: (d, h, rel) => this.duckMusic(d, h, rel),
      abre: (secs) => void (this.duckUntil = Math.max(this.duckUntil, this.ac!.currentTime + secs)),
      corta: (secs, delay = 0) => {
        const t = this.ac!.currentTime + delay;
        this.corte = [t, t + secs];
        this.paramAt = 0;
      },
    });
    M.now = this.ac!.currentTime;
    return M;
  }

  // A LEMBRANÇA (sonoplasta, §212): uma gravação tocada como MEMÓRIA. Sem o grave e sem o agudo (passa-alta e passa-baixa: como de longe, através
  // de alguma coisa), baixa no seco e quase toda na cauda longa (`verbSend`), e com um pouco do eco dos efeitos se `echo`: soa na sala, mas um
  // pouco «fora» dela. `off`/`dur` = só um trecho (entra e sai suave)
  private memory(name: string, vol: number, rate: number, pan: number, o: MemOpts = {}) {
    const ac = this.ac;
    const b = this.buf.get(name);
    if (!ac || !b) return;
    this.dbg(`mem_${name}`);
    const t = ac.currentTime + (o.delay ?? 0);
    const s = ac.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = rate;
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = o.hp ?? 260;
    hp.Q.value = 0.5;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = o.lp ?? 1900;
    lp.Q.value = 0.5;
    const g = ac.createGain();
    if (o.dur) {
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(0.04, o.dur * 0.2));
      g.gain.setValueAtTime(vol, t + o.dur * 0.55);
      g.gain.linearRampToValueAtTime(0, t + o.dur);
    } else g.gain.value = vol;
    s.connect(hp).connect(lp).connect(g);
    let out: AudioNode = g;
    if (pan !== 0 && ac.createStereoPanner) {
      const pn = ac.createStereoPanner();
      pn.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(pn);
      out = pn;
    }
    const send = (to: AudioNode, k: number) => {
      const w = ac.createGain();
      w.gain.value = k;
      out.connect(w).connect(to);
    };
    if (o.sala !== undefined) {
      // (`sala`: não é lembrança, está AQUI; o seco inteiro e a reverberação da sala. Os panos dos objetos, sem o grave: audioCap4.ts, `pano`)
      send(this.bus, 1);
      send(this.space, o.sala);
    } else {
      send(this.bus, 0.55);
      send(this.verbSend, 0.9);
    }
    if (o.echo) send(this.echoSend, o.echo);
    if (o.dur) s.start(t, o.off ?? 0, o.dur * rate + 0.02);
    else s.start(t, o.off ?? 0);
  }

  // A VOZ DO ESCRIVÃO NUM POÇO («Sempre Embaixo da Luz», §214). A fala dele é, como em toda parte, o giz da caixa de fala (os risquinhos de
  // `scribble`); aqui ela chega de longe e de cima, como o giz dele lá longe na Varanda (`giz` 'l'): abafada, baixa e quase toda na sala, que no
  // poço é o eco do poço (`quarto.shaft`) e a cauda longa. 'longe' = a fala; 'volta' = a volta dela no poço (a 2ª linha): OS MESMOS riscos, na
  // mesma ordem (o risco k é sempre o mesmo trecho da mesma gravação), mais baixos, mais escuros e com mais sala. A caixa chama a cada 0,15 s;
  // aqui sai um risco a cada ~0,3 s (de longe o giz não se ouve em pedacinhos). A música e o ambiente abrem um pouco enquanto ela fala
  private vozK = 0;
  private vozKind = '';
  private vozAt = -9;
  private vozPoco(key: string) {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    if (key === 'lago') return this.vozLago(now);
    if (key === 'ar') return this.vozAr(now);
    if (now - this.vozAt < 0.27) return;
    if (key !== this.vozKind || now - this.vozAt > 1.6) this.vozK = 0; // (uma linha nova: do 1º risco)
    this.vozKind = key;
    this.vozAt = now;
    const k = this.vozK++;
    const file = k % 2 ? 'chalk2' : 'chalk1';
    const dur = 0.24 + 0.03 * (k % 3);
    const off = 0.05 + ((k * 0.173) % 0.26);
    if (k === 0) this.duckMusic(0.6, 4, 2);
    if (key === 'volta') this.sample(file, 0.035, 0.9, 0, 1.1, 0, 1000, off, dur);
    else {
      this.duckUntil = Math.max(this.duckUntil, now + 0.6);
      this.sample(file, 0.1, 0.9, 0, 1.2, 0, 1700, off, dur);
    }
  }
  // e A PERGUNTA DELE, do outro lado do lago («Água Parada», docs/cap5/som.md): a 10 m, por cima da água, o giz só BATE (nunca risca) e a sala inteira devolve. A
  // última marca vem depois de uma pausa (0,6 s) e fica sozinha: um toque mais cheio e dois pontos, o sinal que o jogador acabou de ler na folha
  private lagoV = { em: -9, ini: 0, n: 0, so: false };
  private vozLago(now: number) {
    const q = this.lagoV;
    const pausa = now - q.em;
    q.em = now;
    if (pausa > 0.55) Object.assign(q, { ini: now, n: 0, so: pausa < 3 });
    if (q.so && q.n > 2) return;
    if (now - q.ini < (q.so ? [0, 0.44, 0.74][q.n] : q.n * 0.29) - 0.02) return;
    const cheio = q.so && q.n === 0;
    if (!q.so && q.n === 0) this.duckMusic(0.5, 6, 3);
    this.duckUntil = Math.max(this.duckUntil, now + 0.6);
    this.sample('chalk1', cheio ? 0.28 : [0.24, 0.18, 0.21][q.n % 3], cheio ? 0.7 : [0.84, 0.88, 0.8][q.n % 3], 0, 1, 0, 2300, 0.3, cheio ? 0.13 : 0.085, true);
    q.n++;
  }
  // e A PERGUNTA DELE A UM PASSO, no ar («Passo Curto», docs/cap6/som.md): o giz do Sofá (`c5gizPonto`), sem parede embaixo: um pouco menos de corpo, e uma mão que não para, nem antes
  // da última marca. Não abre espaço (`duckUntil`): o tema dele entra logo depois
  private arV = { em: -9, n: 0 };
  private vozAr(now: number) {
    const q = this.arV;
    if (now - q.em < 0.12) return;
    if (now - q.em > 1.2) q.n = 0;
    q.em = now;
    const k = q.n++ % 3;
    this.sample('chalk1', [0.2, 0.16, 0.22][k], [0.88, 0.94, 0.8][k], 0, 0.3, 0, 2700, 0.3, [0.075, 0.075, 0.1][k]);
  }
  // A MÁQUINA DE ESPELHOS DE «SOZINHA» (§216). Só ferro, pedra e engrenagem; nada diz o que a Casa vai decidir: a tecla é a mesma pedra para as
  // três (o ABRIR só um pouco mais grave, aceito ou recusado), o giro é o mesmo quantos pilares girem, o pilar afunda igual com o dado e com o eco.
  // Depois do ABRIR aceito, a luz anda: em cada espelho uma nota de harpa, bem baixa (com um fio de cordas), subindo o arpejo de Lá menor; no
  // disco, o bronze esquenta e soa (o sino de bronze de «Domingo», grave, sem o golpe, crescendo) e o Lá maior fecha (o violoncelo e a harpa: a
  // mesma luz do «resolvido», bem pouco; nada de celesta nem coro)
  private maquina(key: string, v: number, pan: number) {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    switch (key) {
      case 'tecla':
      case 'abrir':
        this.sample('maq_tecla', 0.55 * v, key === 'abrir' ? 0.86 : 1, 0, 0.25, p, 6000);
        break;
      case 'giro':
        this.duckUntil = Math.max(this.duckUntil, now + 0.8);
        this.sample('maq_giro', 0.62 * v, 1, 0, 0.35, p * 0.5);
        break;
      case 'afunda':
        // o pilar desce 0,9 m (a placa do Peso, a de sempre) e a coroa desengata do eixo
        if (now - this.plateDownAt < 0.05) break;
        this.plateDownAt = now;
        this.sample('plate_down', 0.7 * v, 1.05, 0, 0.35, p);
        this.sample('latch', 0.16 * v, 0.72, 0.03, 0.3, p, 3500);
        break;
      case 'sobe':
        this.sample('plate_up', 0.55 * v, 1, 0, 0.3, p);
        this.sample('latch', 0.14 * v, 0.85, 0.36, 0.3, p, 3500); // (lá em cima a coroa engata de novo)
        break;
      case 'tampaFecha':
        this.sample('maq_tampa', 0.5 * v, 1.25, 0, 0.35, p * 0.5, 4500, 0.38, 0.62);
        break;
      case 'tampaAbre':
        this.sample('maq_tampa', 0.5 * v, 1, 0, 0.35, p * 0.5, 4500);
        break;
      case 'disco': {
        this.duckMusic(0.5, 3, 2.5);
        const r = this.sample('sino', 0.24 * v, 0.5, 0, 0.8, p, 1600, 0.3, 3.6);
        if (r) {
          // (sem o golpe: o bronze cresce devagar e some)
          r.g.gain.cancelScheduledValues(now);
          r.g.gain.setValueAtTime(0, now);
          r.g.gain.linearRampToValueAtTime(0.24 * v, now + 0.7);
          r.g.gain.linearRampToValueAtTime(0, now + 3.6);
        }
        this.note('cello', 45, now + 0.1, 0.08 * v, { fadeIn: 0.5, hold: 0.8, fadeOut: 1.6, verb: 0.8, toMusic: false });
        this.note('orchestral_harp', 73, now + 0.45, 0.05 * v, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.7, echo: 0.15, pan: p, toMusic: false });
        break;
      }
      default:
        if (key.startsWith('b')) {
          const k = Math.max(0, Number(key.slice(1)) || 0);
          const m = [57, 60, 64, 69, 72, 76, 81][Math.min(6, k)];
          this.note('orchestral_harp', m, now, 0.065 * v, { fadeIn: 0.004, fadeOut: 1.1, verb: 0.7, echo: 0.12, pan: p, toMusic: false });
          this.note('string_ensemble_1', m, now + 0.03, 0.025 * v, { fadeIn: 0.25, hold: 0.15, fadeOut: 1.0, verb: 0.8, pan: p, toMusic: false });
        }
    }
  }
  // A CISTERNA DE «ENCHARCADA» (§215). Nada diz o nível nem o resultado: a água correndo é o mesmo laço para qualquer nível (não sobe de tom
  // enchendo), a boia range quando começa a andar (não a cada marca), e o fogo do eco debaixo da água não tem som próprio (não chia, não afoga)
  private cisterna(key: string, v: number, pan: number) {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    switch (key) {
      case 'comportaSobe':
        // a laje de pedra sobe na guia (a porta de pedra, o curso de meia laje) e a cinta de ferro bate na argola
        this.duckUntil = Math.max(this.duckUntil, now + 1.0);
        this.sample('door_open', 0.75 * v, 1.05, 0, 0.35, p, 0, 0.1, 0.8);
        this.sample('latch_open', 0.22 * v, 0.8, 0.05, 0.3, p, 4000);
        break;
      case 'comportaDesce':
        this.sample('door_shut', 0.7 * v, 1.05, 0, 0.35, p, 0, 0.2, 0.8);
        this.sample('latch_shut', 0.25 * v, 0.85, 0.55, 0.3, p, 4000);
        break;
      case 'ralo':
        // a corrente corre no parapeito e arranca a tampa de ferro do fundo (o ferro descolando da pedra molhada)
        this.sample('chain_run', 0.45 * v, 1.0, 0, 0.35, p, 5000, 0.2, 0.7);
        this.sample('latch_open', 0.3 * v, 0.7, 0.35, 0.35, p, 3000);
        break;
      case 'raloFecha':
        // C secou: a boia da tampa desce e a tampa cai de volta no assento (ferro na pedra, molhado)
        this.sample('gate_sill', 0.45 * v, 1.1, 0, 0.35, p, 3500);
        break;
      case 'afoga':
        this.sample('afoga', 0.6 * v, 1, 0, 0.35, p);
        break;
      case 'boia':
        // o braço da boia range na haste (a dobradiça de qubodup, perto da altura dela, curta e baixa)
        this.sample('c2_iron', 0.05 * v, 1.9, 0, 0.3, p, 2600, 0.3, 0.35);
        break;
      case 'pocinho': {
        // o dado do Contável cai no pocinho (a gota grande, bem mais grave: um corpo pequeno entrando em água funda) e bate no fundo, abafado
        // pela água; LANÇAR acende com uma nota de harpa e um fio de cordas, como a escrita que acende, só que de longe (é um eco de antes)
        this.sample('drip2', 0.4 * v, 0.62, 0, 0.6, p, 2600, DRIPS2[1], 0.62);
        this.sample('bounce2', 0.12 * v, 0.7, 0.09, 0.5, p, 700);
        this.note('orchestral_harp', 64, now + 0.25, 0.04 * v, { fadeIn: 0.004, fadeOut: 1.4, verb: 0.9, echo: 0.2, pan: p, toMusic: false });
        this.note('string_ensemble_1', 69, now + 0.3, 0.018 * v, { fadeIn: 0.5, hold: 0.3, fadeOut: 1.4, verb: 0.9, pan: p, toMusic: false });
        break;
      }
    }
  }
  // O TRIBUNAL DE «TODOS CONTRA MIM» (§217). Nada diz se uma testemunha VIU ou REPETIU, nem se a sala está certa antes de a Casa julgar: a chama
  // erguida é o mesmo sopro para as duas causas (e a cascata do boato é esse mesmo sopro passando de uma testemunha à outra, cada uma do lugar dela,
  // de longe, quase só sala); a cadeira gira igual para onde quer que vá. O giro é cortado no tempo dele (a sala diz quanto), uma voz por cadeira
  // (um giro novo, a placa solta no meio, toma o lugar do que ela ainda soava); o baque de parar é a 2ª parte do mesmo arquivo (TRIB_SEAT).
  // O ACEITE: as sete se viram para o jogador ao mesmo tempo (os sete giros, mais lentos e graves, cada um do lado da sua cadeira, e cada uma
  // assentando quando chega), e por baixo o peso da sala (o grave surdo lá no fundo, a rocha assentando) e o contrabaixo num Lá bem grave, a oitava
  // de baixo do violoncelo do «resolvido» que toca junto; quando as cadeiras chegam, o coro de bocas fechadas na quinta vazia (15/12): o mais forte do
  // capítulo, só com pedra, uma nota e as sete «vozes» mudas
  private tribV: ({ s: AudioBufferSourceNode; g: GainNode } | null)[] = [];
  private tribChamaAt = -9;
  private tribunal(key: string, v: number, pan: number) {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    const corta = (i: number, t: number) => {
      const o = this.tribV[i];
      if (!o) return;
      holdParam(o.g.gain, now);
      o.g.gain.linearRampToValueAtTime(0, now + t);
      try {
        o.s.stop(now + t + 0.02);
      } catch {
        /* (já tinha acabado) */
      }
      this.tribV[i] = null;
    };
    const kind = key.charAt(0);
    if (key === 'chama') {
      if (now - this.tribChamaAt < 0.07) return; // (várias no mesmo instante: um sopro só)
      this.tribChamaAt = now;
      this.sample('trib_chama', 0.24 * v, 1, 0, 0.6, p, 3600, 0, 0, true);
    } else if (key === 'aceite') {
      this.duckMusic(0.3, 3.5, 2.5);
      this.duckUntil = Math.max(this.duckUntil, now + 3.5);
      this.sample('boom', 0.42 * v, 0.6, 0.1, 0.8, 0, 240, 0, 0, true);
      this.sample('settle', 0.26 * v, 0.62, 0.9, 0.6, 0, 1300);
      this.note('contrabass', 33, now + 0.3, 0.1 * v, { fadeIn: 0.9, hold: 0.6, fadeOut: 1.8, verb: 0.8, toMusic: false });
      // (15/12) quando as cadeiras chegam (~1,8 s), as sete «olham»: um coro de bocas fechadas, Lá e Mi soltos (a quinta vazia, sem a terça: nem
      // festa nem ameaça), quase só sala, de um lado e do outro, crescendo devagar e indo embora com a cauda. Só depois do julgamento (nunca é dica)
      this.note('voice_oohs', 57, now + 1.5, 0.034 * v, { fadeIn: 1.1, hold: 0.5, fadeOut: 2.4, verb: 0.95, pan: -0.35, toMusic: false });
      this.note('voice_oohs', 64, now + 1.75, 0.026 * v, { fadeIn: 1.1, hold: 0.4, fadeOut: 2.4, verb: 0.95, pan: 0.35, toMusic: false });
    } else if (kind === 'g' || kind === 'v') {
      const [i, cs] = key.slice(1).split(':').map(Number);
      if (!(i >= 0)) return;
      const lento = kind === 'v';
      const dur = Math.max(0.3, Math.min(lento ? 2.6 : 2.3, (cs || 60) / 100));
      corta(i, 0.06);
      // (15/12) no aceite as SETE giram juntas (e o «resolvido» toca por cima): cada uma bem mais baixa, para as sete somarem como uma pedra grande
      // e não estourarem (medido: a 0,4 as sete davam −12,6 dB RMS, a porta inteira, e com o resolvido passavam de 0 dBFS)
      const vol = (lento ? 0.17 : 0.5) * v;
      const r = this.sample('trib_cadeira', vol, lento ? 0.86 : 1, 0, 0.4, p, lento ? 1700 : 2600);
      if (!r) return;
      holdParam(r.g.gain, now);
      r.g.gain.setValueAtTime(vol, now + Math.max(0.1, dur - 0.18));
      r.g.gain.linearRampToValueAtTime(0, now + dur + 0.05);
      r.s.stop(now + dur + 0.08);
      this.tribV[i] = r;
      r.s.onended = () => {
        if (this.tribV[i]?.s === r.s) this.tribV[i] = null;
      };
    } else if (kind === 'a') {
      const i = Number(key.slice(1)) || 0;
      corta(i, 0.05);
      this.sample('trib_cadeira', 0.6 * v, 1, 0, 0.4, p, 0, TRIB_SEAT, 0.5);
    }
  }
  // A ÁGUA CORRENDO (§215): a sala chama a cada quadro em que a água anda (`ctx.agua`): 'comporta' (de uma bacia para a outra) ou 'ralo' (a bacia
  // esvaziando pelo fundo: o mesmo laço, mais grave e abafado). Parou de chamar, o laço some em ~0,5 s
  private aguaAt = { comporta: -9, ralo: -9 };
  private aguaPan = { comporta: 0, ralo: 0 };
  private qAgua: LazyLoop | null = null;
  private qRalo: LazyLoop | null = null;
  aguaHold(kind: 'comporta' | 'ralo', pan = 0) {
    if (!this.ac) return;
    this.aguaAt[kind] = this.ac.currentTime;
    this.aguaPan[kind] = Math.max(-1, Math.min(1, pan)) * 0.6;
  }
  private aguaTick(now: number) {
    const off = this.mode === 2 || this.amb.paused || this.loaded === 0;
    for (const [k, q, vol, rate] of [['comporta', this.qAgua, 0.32, 1], ['ralo', this.qRalo, 0.3, 0.72]] as const) {
      if (!q) continue;
      const on = !off && now - this.aguaAt[k] < 0.25;
      q.set(on ? vol : 0, now, on ? 0.25 : 0.18, rate);
      if (q.playing) q.pan?.pan.setTargetAtTime(this.aguaPan[k], now, 0.2);
    }
  }
  // O FOGO CORRENDO NUMA CANALETA (trilha.ts, §256; docs/cap4/som.md): a frente mais perto do jogador, a cada quadro (engine/ambience.ts). O mesmo laço de
  // fogo dos braseiros, mais depressa e sem o grave, só enquanto a frente anda e só de perto: soa o que se vê, nunca que chegou
  private trilhaV = 0;
  private trilhaPan = 0;
  private trilhaEm = -9;
  private qTrilha: LazyLoop | null = null;
  private oleoEm = -9; // (o Entulho tem o clarão dele, já com o fogo correndo: os dois não se somam)
  private gestoEm = -99;
  trilha(v: number, pan: number) {
    if (!this.ac) return;
    this.trilhaEm = this.ac.currentTime;
    this.trilhaV = v;
    this.trilhaPan = pan;
  }
  private trilhaTick(now: number) {
    const q = this.qTrilha;
    if (!q) return;
    const on = this.mode !== 2 && !this.amb.paused && now - this.trilhaEm < 0.25 && now - this.oleoEm > 2.4;
    q.set(on ? 0.8 * this.trilhaV : 0, now, on ? 0.12 : 0.22, 1.35);
    if (q.playing) q.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, this.trilhaPan)) * 0.6, now, 0.12);
  }
  private gotaK = 0; // (o rodízio das gotas do furo)
  private escFoot = 0; // (o pé do Escrivão na ponte, e quando foi o último passo)
  private escAt = -9;

  // A RONDA DE «CINZAS» (§212): o que a condenada antiga fez, ouvido como lembrança (`memory`): os passos de pedra (os pés alternam sempre na mesma
  // ordem, como os do jogador), a chama de pontos subindo numa cesta, o lápis no caderno, o arremesso do fogo e o lampião pegando. Mais lentos e
  // mais baixos que os de verdade. `v` = o volume (a sala o dá pela distância), `pan` = de que lado
  private memFoot = 0;
  private memoria(key: string, v: number, pan: number) {
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    const m = (name: string, vol: number, rate: number, o: MemOpts = {}) => this.memory(name, vol * v, rate, p, o);
    switch (key) {
      case 'passo':
        this.memFoot ^= 1;
        m(this.memFoot ? 'step_stone_l' : 'step_stone_r', 0.34, 0.86, { hp: 300, lp: 1700 });
        break;
      case 'brasa':
        m('ignite_small', 0.42, 0.82, { lp: 2200, echo: 0.18 });
        m('crackle', 0.12, 0.9, { delay: 0.3, off: 1.5, dur: 1.4, lp: 2400 });
        break;
      case 'escreve':
        m('erase', 0.22, 1.05, { off: 0.08, dur: 0.75, hp: 700, lp: 3400 });
        break;
      case 'atira':
        m('throw1', 0.36, 0.82, { lp: 2600 });
        break;
      case 'lampiao':
        m('ignite', 0.4, 0.8, { lp: 2000, echo: 0.22 });
        m('crackle', 0.15, 0.85, { delay: 0.5, off: 0.4, dur: 2.2, lp: 2200 });
        break;
    }
  }

  // O ECO DE «NO FUNDO» (§213), o mesmo para qualquer resposta (não dá dica: o que diz é o que se vê): o giz SECO de cada ponto que ele põe (o
  // mesmo pedaço da mesma gravação, sempre), o anel do ZERO num traço só, o pó da resposta escorrendo da casa quando ela se desfaz (fino, ~1,4 s,
  // e uns grãos no peitoril) e, quando não é palavra, a cabeça que abaixa: o toque do Eco (o da troca de face) descendo e se apagando, abafado
  private ecoFala(key: string, v: number, pan: number) {
    if (v < 0.02) return; // (§230: longe demais para se ouvir; a sala dá o volume pela distância: nada é criado para tocar em silêncio)
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    switch (key) {
      case 'ponto':
        this.sample('chalk1', 0.34 * v, 0.9, 0, 0.16, p, 5200, 0.3, 0.085);
        break;
      case 'anel':
        this.sample('chalk2', 0.3 * v, 0.92, 0, 0.16, p, 5200, 0.02, 0.36);
        break;
      case 'po':
        this.memory('erase', 0.12 * v, 0.72, p, { off: 0.05, dur: 1.4, hp: 900, lp: 4200 });
        this.sample('step_rubble_l', 0.05 * v, 2.1, 0.7, 0.3, p, 5000);
        break;
      case 'nao':
        this.memory('face_echo', 0.32 * v, 0.7, p, { hp: 180, lp: 1500 });
        this.memory('face_echo', 0.17 * v, 0.6, p, { delay: 0.42, hp: 150, lp: 1000 });
        break;
      // (§230) O QUE OS ECOS FAZEM nas salas 8 e 10 (som de ambiente: não conta como «a sala acabou de soar»).
      // Um VIZINHO de «Ninguém em Casa» abre a portinha do armário dele (a dobradiça pequena range) e fecha (madeira em madeira). Eles fazem isso
      // o dia inteiro, de 4 em 4 s: baixo, do lado do armário, e a sala o dá pela distância
      case 'armAbre':
        this.trecho('armario', 0.3 * v, 1, 0, 0.3, p, 4200, 0, 0.76);
        break;
      case 'armFecha':
        this.sample('armario', 0.4 * v, 1, 0, 0.3, p, 3200, ARM_CLOSE, 0.3);
        break;
      // O CONTADOR de «Fique à Vontade» é giz velho: a cada passo contado ele bate UM ponto na cabeça (o giz seco dos ecos, mais grave e mais
      // baixo: toca a cada passo do jogador e não pode cansar)
      case 'bate':
        this.sample('chalk1', 0.22 * v, 0.84, 0.1, 0.2, p, 4200, 0.3, 0.085);
        break;
      default:
        // e, parado na parede, ele DIZ um algarismo: os pontos dele batidos um por um, no ritmo em que se desenham (o 1º aos 0,12 s, um a cada
        // 0,15 s: contador.ts, PIP_S); o ZERO é o anel, num traço só. O que se ouve é o que se vê na cabeça dele
        if (key.startsWith('diz')) {
          const n = Math.max(0, Math.min(5, Number(key.slice(3)) || 0));
          if (n === 0) this.sample('chalk2', 0.2 * v, 0.86, 0.12, 0.2, p, 4200, 0.02, 0.4);
          for (let k = 0; k < n; k++) this.sample('chalk1', 0.24 * v, 0.84, 0.12 + k * 0.15, 0.2, p, 4200, 0.3, 0.085);
        }
    }
  }
  // (§230) O QUE ESTÁ PENDURADO PARA (a laje de «Pela Metade», a cabine de «Pendurada»). As salas chamavam o `liftStop` do elevador de pedra, que
  // freia a corrente por 0,8 s ANTES do baque: aqui a peça já parou quando a sala avisa, e o som começa no golpe. Cada parada soa o que se vê:
  //  · 'lajeAlto' a laje encosta no alto do pórtico: ferro em ferro, e as correntes esticadas tilintam;
  //  · 'lajeBaixo' ela cai até o fim das correntes: o tranco (o ferro com todo o peso, o grave do vão, as correntes chacoalhando);
  //  · 'lajePeso' ela encosta num PESO PARADO (o eco do Peso, ou o dado de Peso em cima da língua): um baque surdo, sem ferro nenhum (o baque do
  //    Peso na troca de face, mais grave, e pedra em pedra, abafada). Igual a qualquer altura: não diz se é a altura certa;
  //  · 'cabine' a gaiola chega ao alto ou ao fundo e assenta (o `lift_stop` do baque em diante), as barras estremecem;
  //  · 'cabineEco' ela para no MEIO, pendurada (do outro lado da roda o cesto encostou no eco): o mesmo baque surdo, a corrente dá o tranco, a
  //    gaiola balança e range no gancho e a lanterna dela tilinta
  private pendurado(key: string, v: number, pan: number) {
    const now = this.ac!.currentTime;
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    switch (key) {
      case 'lajeAlto':
        this.duckMusic(0.7, 1.0, 1.4);
        this.sample('gate_sill', 0.7 * v, 0.88, 0, 0.45, p);
        this.sample('scale_settle', 0.22 * v, 0.9, 0.05, 0.4, p, 4500, 0.62, 0.7);
        break;
      case 'lajeBaixo':
        this.duckMusic(0.6, 1.2, 1.6);
        this.sample('pan_stop', 1.0 * v, 0.9, 0, 0.5, p);
        this.sample('boom', 0.22 * v, 0.9, 0, 0.7, p, 340, 0, 0, true);
        this.sample('chain_run', 0.3 * v, 1.1, 0.12, 0.45, p, 5000, 4.2, 0.7);
        break;
      case 'lajePeso':
        this.sample('face_weight', 0.5 * v, 0.78, 0, 0.25, p, 900);
        this.sample('stone_fall', 0.9 * v, 0.9, 0, 0.3, p, 800, 1.0, 0.5);
        break;
      case 'cabine':
        this.duckMusic(0.6, 1.4, 1.6);
        this.trecho('lift_stop', 0.9 * v, 1, 0, 0.5, p, 0, 0.8, 1.45);
        this.sample('boom', 0.2 * v, 0.85, 0.02, 0.6, p, 350);
        this.sample('gate_sill', 0.16 * v, 1.15, 0.03, 0.4, p, 4500);
        break;
      case 'cabineEco':
        this.duckUntil = Math.max(this.duckUntil, now + 1.2);
        this.sample('face_weight', 0.36 * v, 0.78, 0, 0.45, p, 800);
        this.sample('chain_run', 0.34 * v, 1.15, 0.03, 0.45, p, 5000, 4.2, 0.5);
        this.sample('c2_iron', 0.09 * v, 1.5, 0.12, 0.45, p, 2400, 0.3, 0.6);
        this.sample('latch', 0.05 * v, 1.1, 0.16, 0.3, p, 5000);
        break;
    }
  }
  // (§230) AS SALAS DO MEIO DO CAPÍTULO 3, as chaves de `maquina` que não são da máquina de espelhos (devolve se a chave era daqui):
  //  · 'linha' (s8, «Ninguém em Casa»): a linha de giz estica até o cravo tocado: um traço de giz na madeira (quatro trechos das duas gravações,
  //    em rodízio, sem sorteio) e o toque no cravo de ferro; 'linhaVolta': ela encolhe (a borracha, curta). Igual para qualquer cravo: era o
  //    `piece`, o som de «um passo certo», e aqui ninguém sabe o que é certo antes de a linha chegar à saída;
  //  · 'portaCasa' (s8): a folha de madeira da casa abre para dentro (1,6 s), a única porta de madeira do jogo;
  //  · 'linguaSai' / 'linguaVolta' / 'linguaPara' (s9, «Pela Metade»): a barra de ferro corre na boca do pilar (1 s para fora; de volta, a mesma
  //    gravação mais depressa, 0,8 s) e para; uma voz só (parar, ou correr de novo, corta o que ela ainda soava);
  //  · 'conta' + i (s10, «Fique à Vontade»): uma conta do ábaco corre na vareta i e bate nas vizinhas (cada vareta um nada mais aguda que a de
  //    baixo, sempre igual). Era o `piece`
  private linhaK = 0;
  private linguaV: { s: AudioBufferSourceNode; g: GainNode } | null = null;
  private meio3(key: string, v: number, pan: number): boolean {
    const ac = this.ac;
    if (!ac) return false;
    const now = ac.currentTime;
    const p = Math.max(-1, Math.min(1, pan)) * 0.6;
    const calaLingua = () => {
      const o = this.linguaV;
      if (!o) return;
      holdParam(o.g.gain, now);
      o.g.gain.linearRampToValueAtTime(0, now + 0.05);
      try {
        o.s.stop(now + 0.07);
      } catch {
        /* (já tinha acabado) */
      }
      this.linguaV = null;
    };
    switch (key) {
      case 'linha': {
        const k = this.linhaK++ % 4;
        this.sample(k % 2 ? 'chalk2' : 'chalk1', 0.5 * v, k === 2 ? 0.9 : 0.95, 0, 0.1, p, 6000, [0.24, 0.04, 0.27, 0.2][k], 0.26); // (os trechos cheios das duas gravações, no mesmo volume)
        this.sample('latch', 0.08 * v, 1.25, 0.2, 0.1, p, 5000);
        return true;
      }
      case 'linhaVolta':
        this.sample('erase', 0.6 * v, 1.1, 0, 0.1, p, 5000, 0.12, 0.3);
        return true;
      case 'portaCasa':
        this.duckUntil = Math.max(this.duckUntil, now + 1.6);
        this.sample('porta_casa', 0.62 * v, 1, 0, 0.3, p);
        return true;
      case 'linguaSai':
      case 'linguaVolta': {
        const r = key === 'linguaVolta' ? 1.25 : 1;
        calaLingua();
        this.linguaV = this.trecho('ferro_lingua', 0.6 * v, r, 0, 0.35, p, 0, 0, 1.06 / r);
        return true;
      }
      case 'linguaPara':
        calaLingua();
        this.sample('ferro_lingua', 0.55 * v, 1, 0, 0.35, p, 0, LINGUA_STOP, 0.4);
        return true;
      default:
        if (key.startsWith('conta')) {
          const i = Math.max(0, Math.min(5, Number(key.slice(5)) || 0));
          this.sample('conta', 0.5 * v, 1 + 0.035 * i, 0, 0.15, p);
          return true;
        }
    }
    return false;
  }

  // A CORRENTE DAS RODAS andando (§180; pesoRoda.ts, a cada quadro em que a roda anda; 0..1 = a velocidade dela): o laço da corrente correndo,
  // que entra devagar (a partida já tem o puxão e o tranco) e sai sozinho quando ninguém mais pede (~0,15 s). Várias rodas: vale a mais depressa
  chainHold(level: number) {
    if (!this.ac) return;
    const now = this.ac.currentTime;
    this.chainHeld = now !== this.chainHeldAt ? level : Math.max(this.chainHeld, level); // (no mesmo quadro, o tempo do áudio é o mesmo)
    this.chainHeldAt = now;
  }

  // passo: SEMPRE a mesma gravação para cada tipo de piso (decisão do Pedro: nada de sorteio). Pedra, degrau e entulho têm duas tomadas,
  // pé esquerdo e pé direito, que se alternam sempre na mesma ordem. Pedra = sapato de couro em pedra (sem o "toque-toque" de bota);
  // degrau = o mesmo sapato com o peso do corpo; entulho = pedrinhas soltas sob o sapato. A reverberação segue o tamanho da sala.
  step(surface: StepKind) {
    const ac = this.ac;
    if (!ac || this.mode === 2) return;
    this.steps++;
    const now = ac.currentTime;
    if (now - this.lastStep > 1.2) this.foot = 0; // parou e voltou a andar: começa sempre com o mesmo pé
    this.lastStep = now;
    const side = this.foot === 0 ? 'l' : 'r';
    this.foot ^= 1;
    const b = this.buf.get(`step_${surface}_${side}`) ?? this.buf.get(`step_${surface}`) ?? this.buf.get(`step_stone_${side}`);
    if (!b) return;
    this.dbg(`step_${surface}_${side}`);
    // (wet = pedra molhada, capítulo 2: o passo de pedra com a película de água; um pouco mais claro e com um pouco mais de eco)
    const giz = this.quartoQ.giz ?? 0; // (cap. 7: a laje desfaz-se debaixo dos pés, e o que se pisa é a escrita)
    if (giz > 0.02) this.passoDeGiz(giz, side);
    const vol = (1 - 0.92 * giz) * { stone: 0.36, stair: 0.42, rubble: 0.4, rug: 0.4, plate: 0.5, water: 0.42, wet: 0.38, raso: 0.3 }[surface];
    const rate = { stone: 0.94, stair: 0.9, rubble: 0.95, rug: 0.86, plate: 0.84, water: 0.9, wet: 0.93, raso: 1 }[surface];
    const cut = { stone: 2600, stair: 2300, rubble: 3600, rug: 700, plate: 950, water: 2400, wet: 4200, raso: 2600 }[surface];
    const verb = { stone: 0.16, stair: 0.18, rubble: 0.14, rug: 0.03, plate: 0.14, water: 0.12, wet: 0.18, raso: 0.3 }[surface];
    this.stepHist.push({ t: now, b, rate, cut, vol, side });
    if (this.stepHist.length > 8) this.stepHist.shift();
    const s = ac.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = rate;
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = cut;
    lp.Q.value = 0.5;
    const g = ac.createGain();
    g.gain.value = vol;
    s.connect(lp).connect(g);
    // um pé um pouco à esquerda, o outro um pouco à direita (bem pouco: só dá corpo)
    let out: AudioNode = g;
    if (ac.createStereoPanner) {
      const p = ac.createStereoPanner();
      p.pan.value = side === 'l' ? -0.12 : 0.12;
      g.connect(p);
      out = p;
    }
    out.connect(this.bus);
    const v = ac.createGain();
    // no silêncio da música os passos ganham um pouco mais de sala (o eco da pedra fica na frente)
    v.gain.value = verb * (0.6 + 0.8 * this.sizeLevel) * (1 + (this.ambBoost - 1) * 0.8) * (this.quartoQ.passos ?? 1);
    out.connect(v).connect(this.space);
    s.start(now);
  }

  // o passo na escrita: o giz encosta e o pó cede. Dois pés, sempre na mesma ordem, como em todo piso
  private passoDeGiz(k: number, side: 'l' | 'r') {
    const l = side === 'l';
    const p = l ? -0.12 : 0.12;
    const sala = 0.16 * (0.6 + 0.8 * this.sizeLevel);
    this.sample('chalk1', 0.27 * k, l ? 0.6 : 0.65, 0, sala, p, 2300, 0.3, 0.12);
    this.sample(l ? 'step_rubble_l' : 'step_rubble_r', 0.22 * k, l ? 1.7 : 1.78, 0.015, sala, p, 2600);
    this.sample('c5_gente', 0.24 * k, 0.9, 0.02, sala, p, 1500, l ? 0 : 0.22, 0.2);
  }

  // O 1º ECO (o fecho do capítulo 2, DESIGN.md §162; o molde 2→3 de docs/cap2/cena_entre_capitulos.md §9: «os passos voltam atrasados»). Muito
  // depois de o jogador parar, os ÚLTIMOS PASSOS DELE voltam do salão: as mesmas gravações, no mesmo pé e no mesmo ritmo (um pouco mais
  // espaçado), cada um mais longe que o anterior (mais baixo, mais abafado, mais sala), como se voltassem andando para dentro do salão; e o
  // último ainda se repete 0,40 s depois, como a assinatura do Eco na troca de face (`faceMark`). Não é a reverberação da sala: é a sequência
  // dele, devolvida inteira e tarde. Nunca um passo que ele não deu (nada de «outra pessoa» andando: HISTORIA.md E2, força 0).
  // `delay` = daqui a quanto (s); `n` = quantos passos (até 6); `pan` = de que lado vem o salão; `vol` = o volume (1 = o de sempre)
  echoSteps(o: { delay?: number; n?: number; pan?: number; vol?: number } = {}) {
    const ac = this.ac;
    if (!ac || this.mode === 2) return;
    const now = ac.currentTime;
    const n = Math.max(2, Math.min(6, o.n ?? 3)); // (três: o tempo de voltarem antes de a música do cartão crescer)
    // a última caminhada (sem parada de mais de 1,2 s entre um passo e outro), dos últimos 30 s
    const all = this.stepHist.filter((s) => now - s.t < 30);
    let k = all.length - 1;
    while (k > 0 && all[k].t - all[k - 1].t < 1.2 && all.length - k < n) k--;
    let h = all.slice(Math.max(0, k));
    if (h.length < 2) {
      // (sem caminhada lembrada: um jogo carregado no vão da porta) os passos de pedra, no ritmo de quem anda
      const L = this.buf.get('step_stone_l');
      const R = this.buf.get('step_stone_r');
      if (!L || !R) return;
      h = [0, 1, 2, 3, 4, 5].slice(0, n).map((i) => ({ t: i * 0.52, b: i % 2 ? R : L, rate: 0.94, cut: 2600, vol: 0.36, side: i % 2 ? ('r' as const) : ('l' as const) }));
    }
    this.dbg('echoSteps');
    const t0 = now + (o.delay ?? 0);
    const V = 0.55 * (o.vol ?? 1);
    const pan = Math.max(-1, Math.min(1, o.pan ?? 0));
    const m = h.length;
    const one = (s: (typeof h)[number], at: number, gain: number, lp: number, far: number) => {
      const src = ac.createBufferSource();
      src.buffer = s.b;
      src.playbackRate.value = s.rate * 0.98;
      const f = ac.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = Math.min(s.cut, lp);
      f.Q.value = 0.5;
      const g = ac.createGain();
      g.gain.value = gain;
      src.connect(f).connect(g);
      let out: AudioNode = g;
      if (ac.createStereoPanner) {
        const p = ac.createStereoPanner();
        p.pan.value = Math.max(-1, Math.min(1, pan + (s.side === 'l' ? -0.06 : 0.06)));
        g.connect(p);
        out = p;
      }
      out.connect(this.bus);
      const v = ac.createGain();
      v.gain.value = far;
      out.connect(v).connect(this.verbSend); // (a cauda longa, sempre: vem lá do fundo do salão)
      const w = ac.createGain();
      w.gain.value = 0.25;
      out.connect(w).connect(this.space); // (e a sala onde está: no salão alto, o eco do poço)
      src.start(at);
    };
    let last = t0;
    h.forEach((s, i) => {
      const d = m > 1 ? i / (m - 1) : 0; // 0 = o primeiro, mais perto .. 1 = o último, lá no fundo
      last = t0 + (s.t - h[0].t) * 1.1;
      one(s, last, s.vol * V * (1 - 0.35 * d), 1500 - 550 * d, 0.18 + 0.27 * d);
    });
    const z = h[m - 1];
    one(z, last + 0.4, z.vol * V * 0.4, 760, 0.55);
  }

  // um "risquinho": pedaço curto de uma gravação de giz (início e fim suaves), em ponto aleatório
  scribble(vol: number) {
    const ac = this.ac;
    if (!ac || this.mode === 2) return;
    const b = this.buf.get(pick(['chalk1', 'chalk2']));
    if (!b) return;
    const dur = rand(0.06, 0.13);
    const off = rand(0.02, Math.max(0.03, b.duration - dur - 0.05));
    const t = ac.currentTime;
    const s = ac.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = rand(0.92, 1.15);
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.018);
    g.gain.linearRampToValueAtTime(0, t + dur);
    s.connect(g).connect(this.bus);
    s.start(t, off, dur + 0.03);
  }

  // O DADO QUE CAIU NUM ABISMO (docs/cap5/som.md): a sala o diz a cada passo do voo (`cap5` 'dadoFundo': `v` = quanto dele chega aqui em cima, 0 = nada, na
  // água; `pan` = o lado), e as batidas, o rolar e o parar dele soam de lá, não da mão do jogador
  private fundo = { em: -9, k: 0, pan: 0 };

  // batida do dado (impact em m/s)
  bounce(impact: number) {
    const ac = this.ac;
    if (!ac || this.mode === 2 || impact < 1.4) return;
    const now = ac.currentTime;
    if (now - this.lastBounce < 0.07) return;
    this.lastBounce = now;
    if (now - this.fundo.em < 0.1) return longe5(this.mesa(), impact, this.fundo.k, this.fundo.pan);
    const k = Math.min(1, impact / 9);
    if (now - this.naoVoaEm < 0.1) return nua(this.mesa(), k);
    this.sample(pick(['bounce1', 'bounce2', 'bounce3', 'bounce4']), 0.2 + 0.8 * k, rand(0.85, 1.15) * (1.1 - 0.25 * k), 0, 0.15);
  }

  // dado rolando (0..1): gravação de uma bola rolando, mais rápida quando o dado corre
  roll(level: number) {
    if (!this.ac || !this.rollG || !this.rollSrc) return;
    const t = this.ac.currentTime;
    if (t - this.fundo.em < 0.25) level = 0;
    this.rollG.gain.setTargetAtTime(this.mode === 2 ? 0 : level * 0.55, t, 0.06);
    this.rollSrc.playbackRate.setTargetAtTime(0.7 + level * 0.7, t, 0.1);
  }

  // giz riscando / borracha (0..1): gravações de giz na pedra e de borracha, repetidas enquanto você arrasta
  scratch(level: number, erase: boolean) {
    const ac = this.ac;
    if (!ac || this.mode === 2) return;
    const now = ac.currentTime;
    if (level > 0.5) {
      if (now >= this.scratchNext) {
        const name = erase ? 'erase' : pick(['chalk1', 'chalk2']);
        const b = this.buf.get(name);
        if (!b) return;
        const s = ac.createBufferSource();
        s.buffer = b;
        s.playbackRate.value = rand(0.92, 1.1);
        const g = ac.createGain();
        g.gain.value = erase ? 0.7 : 0.85;
        s.connect(g).connect(this.bus);
        s.start();
        this.scratchNode?.gain.setTargetAtTime(0.0001, now, 0.04);
        this.scratchNode = g;
        this.scratchNext = now + (erase ? 0.5 : 0.3);
      }
    } else if (this.scratchNode) {
      this.scratchNode.gain.setTargetAtTime(0.0001, now, 0.05); // parou de arrastar: a gravação some rápido
      this.scratchNode = null;
      this.scratchNext = 0;
    }
  }

  // fogo por perto (0..1) e de que lado ele está (-1 esquerda .. 1 direita): o laço da chama + estalos soltos, nunca iguais
  fire(level: number, pan = 0) {
    this.fireTarget = Math.min(1, level);
    this.firePan = Math.max(-1, Math.min(1, pan));
  }

  // A CORRENTE CORRENDO NA ROLDANA enquanto algo se move (0 = parada .. 1 = correndo depressa) e de que lado (-1..1): um contrapeso, uma
  // grade, os pratos de uma balança. Mais depressa = mais alto e um pouco mais agudo. Chamar a cada quadro enquanto se move; 0 ao parar
  chain(level: number, pan = 0) {
    this.chainTarget = Math.max(0, Math.min(1, level));
    this.chainPan = Math.max(-1, Math.min(1, pan));
    if (this.ac) this.mechTick(this.ac.currentTime);
  }
  // O ELEVADOR DE PEDRA andando (0 = parado .. 1 = na velocidade dele): o ferro e a plataforma roncando e a corrente por cima. A partida e a
  // chegada são os efeitos 'liftStart' e 'liftStop'
  lift(level: number) {
    this.liftTarget = Math.max(0, Math.min(1, level));
    if (this.ac) this.mechTick(this.ac.currentTime);
  }
  // PEDRA PESADA ARRASTANDO por `secs` s (até 2,6; o fim some sem baque: quem para a pedra é a sala, com o baque que quiser)
  drag(secs = 2.6, vol = 1) {
    if (!this.ac || this.mode === 2) return;
    const d = Math.max(0.3, Math.min(2.6, secs));
    this.duckUntil = Math.max(this.duckUntil, this.ac.currentTime + d);
    this.sample('heavy_drag', 0.95 * vol, 1, 0, 0.4, 0, 0, 0, d);
  }
  // (os mecanismos não "abrem espaço" para nada: são o que o jogador precisa ouvir; só a pausa e o mudo os calam)
  private mechTick(now: number) {
    const off = this.mode === 2 || this.amb.paused || this.loaded === 0;
    const held = now - this.chainHeldAt < 0.15 ? this.chainHeld : 0;
    const c = off ? 0 : Math.max(this.chainTarget, 0.62 * held);
    this.qChain?.set(0.85 * Math.pow(c, 0.7), now, held > this.chainTarget ? 0.35 : 0.06, 0.7 + 0.45 * c);
    if (this.qChain?.playing) this.qChain.pan?.pan.setTargetAtTime(this.chainPan, now, 0.1);
    const l = off ? 0 : this.liftTarget;
    this.qLift?.set(0.62 * Math.pow(l, 0.6), now, 0.12, 0.78 + 0.25 * l);
  }

  // o lugar onde o jogador está (chamar todo quadro; ver AmbientState)
  ambient(a: AmbientState) {
    this.amb = a;
  }

  // a luz que ESCREVE uma frase acesa passa pelo símbolo i de n (da esquerda para a direita): uma nota de celesta que sobe, com a harpa
  // por baixo, do lado em que está a frase; no último símbolo, a harpa assenta num acorde (a Casa leu)
  glyph(i: number, n: number, pan = 0) {
    if (!this.ac || this.mode === 2) return;
    this.dbg(`glyph${i + 1}/${n}`);
    const SCALE = [69, 72, 74, 76, 79, 81, 84, 86, 88]; // lá menor pentatônica, como as faces do dado
    const k = n <= 1 ? 0 : i / (n - 1);
    const m = SCALE[Math.min(SCALE.length - 1, Math.round(k * Math.min(SCALE.length - 1, n + 1)))];
    const p = Math.max(-0.8, Math.min(0.8, pan));
    this.note('celesta', m, this.ac.currentTime, 0.13, { fadeIn: 0.005, fadeOut: 0.7, verb: 0.55, echo: 0.18, pan: p, toMusic: false });
    this.note('orchestral_harp', m - 12, this.ac.currentTime + 0.01, 0.12, { fadeIn: 0.004, fadeOut: 0.8, verb: 0.5, pan: p, toMusic: false });
    if (i === n - 1) [57, 64, 69].forEach((mm, j) => this.note('orchestral_harp', mm, this.ac!.currentTime + 0.16 + j * 0.07, 0.16, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.7, echo: 0.2, pan: p * 0.5, toMusic: false }));
  }

  // ── O PRÓLOGO EM MURAL (DESIGN.md §238) ─────────────────────────────────
  // A tela do prólogo (ui/conto/PrologoScreen.tsx) chama `prologo(evento, n)` nos momentos certos e `prologoCena` a cada quadro. Durante ele o
  // mundo fica calado (o poço, o vento, as gotas: o canal do mundo e a reverberação dele) e a música do jogo espera; a música do prólogo
  // (musicPrologo.ts) toca na faixa dela ('pro', no canal da música: segue o volume de música e o modo «só efeitos»), e os efeitos dele saem por
  // uma saída própria (`proOut`, no volume dos efeitos). Os eventos são guardados mesmo com o som ainda preso: se o 1º gesto vier no meio do
  // prólogo, a música entra na seção de agora (`proLate`).
  // (Pedro, 20/12: «a música ficou muito boa»; os efeitos mais baixos, sobretudo o giz, para não atrapalhar a música: o giz a ~38%, o fogo,
  // o isqueiro e o vento a ~70%)
  // ── AS HISTÓRIAS DO CONTADOR (story/conto.ts; docs/cap4/som.md, «Os filmes do Contador») ──
  // As portas são as do prólogo (o mundo calado, a faixa 'pro', a saída `proOut`, o giz e o fogo da parede em `prologoCena`); a música é de cada uma
  // (musicConto.ts), chamada por DEIXAS: o ato ('quadro') e os sons de dentro dos planos, que entram por `proFx`. Nada aqui tem relógio próprio
  // OS FINAIS (engine/finais.ts): `k` = 'comeca', o nome do plano ou um som de dentro dele, 'creditos'. (O sonoplasta veste)
  // `rolo` (v = quantos segundos eles vão durar), `glifo`, `palavra0`.., `fim`: ui/final/FinalScreen.tsx; `pula`: quem segurou para pular
  private f7: null | { id: Fim7; ar: AmbientState & { fogo?: number }; fila: { at: number; i: number; L: Note2[] }[]; soa: NoteHandle[]; corta: GainNode[]; dia: number; ant: number; vez: Record<string, number> } = null;
  private fundo7: null | { s: AudioBufferSourceNode; f: BiquadFilterNode[]; g: GainNode } = null;
  final(id: Fim7, k: string, v: number) {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    this.dbg(`fim7:${id}.${k}`);
    if (k === 'comeca' || !this.f7) {
      this.fim7Larga(0.1);
      this.f7 = { id, ar: { ...this.amb }, fila: [], soa: [], corta: [], dia: Infinity, ant: now, vez: {} };
      this.laneTo('game', 0, 0.4);
      this.laneTo('fim', 1, 0.02);
      if (id === 'lancar' && k !== 'pula') this.fundo7Liga(now);
    }
    this.fim7Inst(true); // (o que ainda não tinha chegado)
    const f = this.f7;
    const n = (f.vez[k] = (f.vez[k] ?? -1) + 1); // (o secreto: 'cai', 'trinca', 'parede' e 'ar.lugar' vêm várias vezes)
    const cred = k === 'creditos';
    const ar = cred ? (id === 'lancar' ? AR_FIM7.nao.fora : AR_FIM7.denovo.bate) : k === 'fim' ? AR_FIM7.denovo.bate : AR_FIM7[id][k];
    if (ar) f.ar = { ...f.ar, fogo: 0, fontes: undefined, dark: 0, semMusica: true, quiet: true, chapter: 7, ...ar };
    // a música
    if (this.mode === 0) {
      const T = k === 'pula' && id !== 'lancar' ? { notas: [], corta: 0.5 } : k === 'glifo' && id !== 'lancar' ? { notas: fecho7(id, -1), corta: 0.7 } : k.startsWith('palavra') && id !== 'lancar' ? { notas: fecho7(id, +k.slice(7)) }
        : k === 'veredito' && id !== 'lancar' ? { notas: veredito7(id, v), corta: 0.9 } // (o cartão; os créditos seguem-se sem cortar nada: são a mesma peça)
        : k === 'rolo' ? (id === 'lancar' ? { notas: creditosSecretos(v) } : { notas: creditos7(id, v) }) : k === 'folha' || k === 'ar' ? null : trecho7(id, k, n); // (no secreto, essas duas já vêm com 'fora' e com 'mao.lanca')
      if (T?.corta) this.fim7Corta(T.corta, now);
      if (T?.notas.length) f.fila.push({ at: now + 0.02, i: 0, L: T.notas });
      this.fim7Tick(now);
    }
    if (this.mode === 2) return;
    // o secreto: o fundo da Casa
    if (id === 'lancar') {
      if (k === 'mao.lanca') this.fundo7Vai(FUNDO7.racha, 0.9, 1.25);
      else if (k === 'cai') this.fundo7Vai(FUNDO7.batidas[Math.min(4, this.fundoN++)], 0.2, 1);
      else if (k === 'para' || k === 'cala' || k === 'parede' || k === 'pula') this.fundo7Vai(0, 0.03, 0);
      if (k === 'cala') this.contoSeca(1); // (silêncio verdadeiro: nem a cauda)
      if (cred) f.dia = now + 1.5;
    }
    if (k === 'corta') {
      // (o dado ainda rola. Mas já não se ouve: nem ele, nem a sala)
      for (const g of f.corta) (holdParam(g.gain, now), g.gain.linearRampToValueAtTime(0, now + 0.012));
      f.corta = [];
      this.contoSeca(1.5);
    }
    if (k === 'fim') f.dia = Infinity;
    sonsFim7(this.mesa(), id, k, v, (g) => void (g && f.corta.push(g)), n);
  }
  private fundoN = 0;
  // o que soa some em `dur` s; o que ainda não soou já não soa
  private fim7Corta(dur: number, now: number) {
    const f = this.f7!;
    f.fila = [];
    for (const h of f.soa) {
      if (h.t > now + 0.01) h.s.stop(h.t);
      else {
        holdParam(h.g.gain, now);
        h.g.gain.linearRampToValueAtTime(0, now + dur);
      }
    }
    f.soa = [];
  }
  private fim7Tick(now: number) {
    const f = this.f7;
    if (!f) return;
    const dt = now - f.ant;
    f.ant = now;
    f.soa = f.soa.filter((h) => h.t > now - 6);
    for (const q of f.fila) {
      if (dt > 1.5) q.at += dt; // (o jogo esteve fora da vista: a cena parou, e a música com ela)
      while (q.i < q.L.length && q.at + q.L[q.i].t < now + 0.6) {
        const n = q.L[q.i++];
        const h = this.note(n.inst, n.midi, Math.max(now, q.at + n.t), n.vol * FIM7_GAIN, { ...n.o, lane: 'fim' });
        if (h) f.soa.push(h);
      }
    }
    f.fila = f.fila.filter((q) => q.i < q.L.length);
    // (os créditos do secreto: o dia lá fora, de vez em quando um pássaro)
    if (now > f.dia) {
      this.sample('conto_passaros', rand(0.05, 0.12), rand(0.88, 1.06), 0, 0.3, rand(-0.6, 0.6), 5000);
      f.dia = now + rand(7, 15);
    }
  }
  // (a tela inicial voltou: o que soa acaba, e o ar volta a ser o da sala)
  private fim7Larga(tc: number) {
    if (this.fundo7) this.fundo7Vai(0, 0.05, 0);
    if (!this.f7) return;
    this.fim7Corta(tc * 3, this.ac!.currentTime);
    this.laneTo('fim', 0, tc);
    this.f7 = null;
    this.fim7Inst(false);
  }
  // os instrumentos dos capítulos: todos (os bytes já estão aqui)
  private f7Pede = new Set<string>();
  private fim7Inst(on: boolean) {
    if (!this.real) return;
    for (const [nome, raw] of this.rawInst) {
      if (!on) {
        if (CH_INST[nome] !== this.ch2Want) delete this.inst[nome];
      } else if (!this.inst[nome] && raw.size && !this.f7Pede.has(nome)) {
        this.f7Pede.add(nome);
        const inst: Inst = { notes: [...raw.keys()].sort((a, b) => a - b), bufs: new Map() };
        void Promise.all([...raw].map(async ([m, bytes]) => {
          const b = await this.ctx!.decodeAudioData(bytes.slice(0)).catch(() => null);
          if (b) inst.bufs.set(m, b);
        })).then(
          () => void (this.f7Pede.delete(nome), this.f7 && (this.inst[nome] = inst)),
          () => void this.f7Pede.delete(nome),
        );
      }
    }
  }
  // O FUNDO DA CASA, que se ouve enfim: o mesmo laço de vento grave de sempre (`toneG`), a passar por quatro filtros muito estreitos, que lhe acham uma nota
  private fundo7Liga(now: number) {
    const b = this.buf.get('wind');
    if (!b || this.fundo7) return;
    const ac = this.ctx!;
    const s = ac.createBufferSource();
    s.buffer = b;
    s.loop = true;
    s.playbackRate.value = 0.62;
    const g = ac.createGain();
    g.gain.value = 0;
    const f = [1, 2, 3, 4].map((n) => {
      const q = ac.createBiquadFilter();
      q.type = 'bandpass';
      q.Q.value = 22 + 6 * n;
      q.frequency.value = FUNDO7.casa * n;
      const v = ac.createGain();
      v.gain.value = [0.8, 0.85, 0.75, 0.6][n - 1];
      s.connect(q).connect(v).connect(g);
      return q;
    });
    g.connect(this.bus);
    s.start(0, 3);
    this.fundo7 = { s, f, g };
    this.fundoN = 0;
    g.gain.setTargetAtTime(FUNDO7_VOL * 0.55, now, 9);
  }
  private fundo7Vai(hz: number, tc: number, vol: number) {
    const q = this.fundo7;
    if (!q || !this.ac) return;
    const now = this.ac.currentTime;
    if (hz) q.f.forEach((f, i) => (holdParam(f.frequency, now), f.frequency.setTargetAtTime(hz * (i + 1), now, tc)));
    holdParam(q.g.gain, now);
    q.g.gain.setTargetAtTime(FUNDO7_VOL * vol, now, tc);
    if (!hz) {
      q.s.stop(now + 1);
      this.fundo7 = null;
    }
  }
  conto(n: 1 | 2 | 3 | 4 | 5, ev: ProEvento, k = 0) {
    if (ev === 'prepara' || ev === 'achado') {
      if (this.contoN !== n) {
        this.contoN = n;
        this.contoVez.clear();
        this.contoTrecho = [];
        this.contoV = [];
        this.contoPulso = 0;
        this.contoPend = null;
        this.contoGizAt = 0;
        this.contoFecho = false;
        this.contoInst(true);
      }
      this.prologo(ev, k);
      if (this.ac) this.laneTo('pro', CONTO_GAIN, 0.05);
      return;
    }
    if (!this.contoN || !this.proOn) return;
    if (ev === 'quadro') {
      this.dbg(`conto:q${k}`);
      this.proFase = 'quadro';
      this.proQ = k;
      this.contoVez.clear();
      this.contoDeixa(`q${k}`);
      return;
    }
    this.prologo(ev, k);
    if (ev === 'pular') this.contoSolta(0.5, 0, true);
    if (ev === 'fim') {
      this.contoSolta(0.6); // (o último acorde não: ele acaba de soar sozinho, já com a cidade de volta)
      if (this.contoN === 5 && this.ac) {
        // (a 5ª acaba numa nota só, que leva uns 8 s a apagar-se: a Casa, a rajada e a gota, vencidas durante o filme, esperam por ela)
        const t = this.ac.currentTime + 7;
        this.nextBreath = Math.max(this.nextBreath, t + 12);
        this.nextGust = Math.max(this.nextGust, t + 4);
        this.nextDrip = Math.max(this.nextDrip, t);
      }
      this.contoN = 0;
      this.contoInst(false);
    }
  }
  // os instrumentos dos capítulos (pizzicato, clarinete, trompa, corne-inglês): os bytes já estão aqui; decodificam no véu e na parede (~5 s antes da 1ª nota)
  private contoInst(on: boolean) {
    if (!this.real) return;
    for (const nome of instDoConto(on ? this.contoN : 4)) {
      const raw = this.rawInst.get(nome);
      if (!raw) continue;
      if (!on) {
        if (CH_INST[nome] !== this.ch2Want) delete this.inst[nome];
      } else if (!this.inst[nome]) {
        const inst: Inst = { notes: [...raw.keys()].sort((a, b) => a - b), bufs: new Map() };
        void Promise.all(
          [...raw].map(async ([m, bytes]) => {
            try {
              inst.bufs.set(m, await this.ctx!.decodeAudioData(bytes.slice(0)));
            } catch {
              /* sem esta nota */
            }
          }),
        ).then(() => {
          if (this.contoN) this.inst[nome] = inst;
        });
      }
    }
  }
  // solta o trecho que toca a partir de `at`: a saída dele se fecha em `rel` s e o que ele ainda ia tocar não toca
  // (o último acorde só se solta com `tudo`, o jogador que pulou)
  private contoSolta(rel: number, at = 0, tudo = false) {
    const ac = this.ac;
    const fica = tudo ? [] : this.contoTrecho.filter((q) => q.fecho);
    if (ac) {
      const t = Math.max(ac.currentTime, at);
      for (const q of this.contoTrecho) {
        if (fica.includes(q)) continue;
        for (const g of [q.out.dry, q.out.verb, q.out.echo]) {
          g.gain.setValueAtTime(1, t);
          g.gain.setTargetAtTime(0, t, Math.max(0.01, rel / 3));
        }
        for (const h of q.notas) if (h.t >= t - 0.005) h.s.stop(h.t);
      }
    }
    this.contoTrecho = fica;
    this.contoPend = null;
  }
  // TUDO CALA: a cauda da reverberação também (o mundo já está calado; só o filme soa nela), e ela volta a valer `secs` depois
  private contoSeca(secs: number) {
    const now = this.ac!.currentTime;
    const p = this.verbRet.gain;
    holdParam(p, now);
    p.setTargetAtTime(0, now, 0.09);
    p.setTargetAtTime(0.55, now + secs, 0.12);
  }
  // tira um som do filme: o que ainda não começou não começa; o que soa some
  // (`longe` = afastando-se: abafa enquanto some)
  private contoTira(q: { g: GainNode; s: AudioBufferSourceNode; t: number; f?: BiquadFilterNode }, now: number, tc: number, longe = false) {
    if (q.t > now + 0.005) q.s.stop(q.t);
    else {
      if (longe) q.f?.frequency.setTargetAtTime(500, now, tc * 1.5);
      holdParam(q.g.gain, now);
      q.g.gain.setTargetAtTime(0, now, tc);
    }
  }
  // uma deixa chegou: os sons compridos do plano anterior saem, e o trecho dela (se tiver) entra, na batida quando ele pede
  private contoDeixa(nome: string, denovo = false) {
    const ac = this.ac;
    const vez = (this.contoVez.get(nome) ?? 0) + (denovo ? 0 : 1);
    this.contoVez.set(nome, vez);
    if (!ac || !this.contoN || this.mode === 2) return;
    const now = ac.currentTime;
    if (!denovo) {
      const cala = nome === 'c1cala';
      const longe = CONTO_LONGE[nome] ?? 0;
      this.contoV = this.contoV.filter((q) => {
        const vive = q.nome.startsWith('c5g') && nome.startsWith('c5g') ? [] : CONTO_VIVE[q.nome]; // (o giz da história 5: o de um plano acaba quando o do seguinte começa)
        if (!cala && !longe && (!vive || vive.includes(nome))) return true;
        this.contoTira(q, now, cala ? 0.03 : longe || 0.12, longe > 0);
        return false;
      });
      if (cala) this.contoSeca(0.7);
      if (nome === 'c3clarao') this.contoSeca(1.1); // (a janela branca: nem o eco)
    }
    const d = deixaConto(this.contoN, this.proQ, nome, Math.max(1, vez));
    if (!d) return;
    if (!instDoConto(this.contoN).every((i) => this.inst[i])) {
      if (!d.soma) this.contoPend = nome; // (os instrumentos ainda chegando: entra assim que estiverem prontos, `prologoCena`)
      return;
    }
    this.contoPend = null;
    let t0 = now + 0.03;
    if (d.espera && this.contoPulso) t0 = Math.max(t0, this.contoT0 + Math.ceil((t0 - this.contoT0) / this.contoPulso - (d.folga ?? 0.08)) * this.contoPulso);
    if (!d.soma) {
      this.contoSolta(d.solta ?? 0.5, t0);
      this.contoPulso = d.pulso ?? 0;
      this.contoT0 = t0;
    }
    if (!d.notas.length) return;
    const saida = (para: GainNode) => {
      const g = ac.createGain();
      g.connect(para);
      return g;
    };
    const L = this.lanes.pro;
    const q = { out: { dry: saida(L.dry), verb: saida(L.verb), echo: saida(L.echo) }, notas: [] as NoteHandle[], fecho: d.fecho };
    if (d.fecho) this.contoFecho = true;
    for (const x of d.notas) {
      const h = this.note(x.inst, x.midi, t0 + x.t, x.vol, { ...x.o, out: q.out });
      if (h) q.notas.push(h);
    }
    this.contoTrecho.push(q);
  }
  // OS SONS DE DENTRO DOS FILMES (contosvivos.ts, `sons`): os `c1` são da 1ª história, os `c2` da 2ª, os `c3` da 3ª; os outros nomes (jarro, balao, vento) são os do prólogo (`proFx`).
  // Baixos, como lá: a música manda
  private contoFx(nome: string): boolean {
    this.contoDeixa(nome);
    if (!/^c[1-5]/.test(nome)) return false; // (`c1…` a `c5…`)
    const s = (n: string, vol: number, rate = 1, delay = 0, verb = 0.2, pan = 0, lp = 0, dur = 0, off = 0) => {
      const h = this.sample(n, vol, rate, delay, verb, pan, lp, off, dur, false, true);
      if (h) this.contoV.push({ nome, ...h, t: this.ac!.currentTime + delay });
      return h;
    };
    const r = rand(0.96, 1.04);
    const quarto = (k: keyof typeof QUARTO, vol: number, rate = 1, delay = 0, verb = 0.2, pan = 0, lp = 0) => s('baldes_quarto', vol, rate, delay, verb, pan, lp, QUARTO[k][1] / rate, QUARTO[k][0]);
    const balde = (k: keyof typeof BALDE, vol: number, rate = 1, delay = 0, verb = 0.2, pan = 0, lp = 0, dur = 0) => s('baldes_agua', vol, rate, delay, verb, pan, lp, dur || BALDE[k][1] / rate, BALDE[k][0]);
    const juiz = (k: keyof typeof JUIZ, vol: number, rate = 1, delay = 0, verb = 0.2, pan = 0, lp = 0) => s('juiz_gente', vol, rate, delay, verb, pan, lp, JUIZ[k][1] / rate, JUIZ[k][0]);
    if (/^c5g\d/.test(nome)) {
      this.gizConto5(+nome.slice(3), s);
      return true;
    }
    const caco = (k: number, vol: number, rate: number, verb: number, pan = 0) => s('conto_caco', vol, rate, 0, verb, pan, 0, CACO[k][1] / rate, CACO[k][0]);
    // (um som comprido que chega aos poucos)
    const surge = (h: { g: GainNode } | null, secs: number) => {
      if (!h) return;
      const t = this.ac!.currentTime;
      const v = h.g.gain.value;
      h.g.gain.setValueAtTime(0, t);
      h.g.gain.linearRampToValueAtTime(v, t + secs);
    };
    switch (nome) {
      case 'c1rua': s('conto_rua', 0.075, 1, 0, 0.12); break; // (morre sozinha desde 8,2 s)
      case 'c1tijolo': s('bounce3', 0.17, 1.15 * r, 0, 0.2, 0.1, 3600); s('put2', 0.13, 0.9, 0.03, 0.15, 0.1, 3200); break;
      case 'c1rola': s('roll', 0.17, 1.2, 0, 0.15, 0.25, 4600, 1.0); [0.05, 0.2, 0.42, 0.72].forEach((t, i) => s('bounce4', 0.1 - i * 0.018, 1.2 - i * 0.06, t, 0.15, 0.35 - i * 0.1, 4600, 0.15)); break;
      case 'c1quina': s('bounce4', 0.035, 1.7, 0.02, 0.3, 0, 3000, 0.1); break;
      case 'c1para': s('bounce3', 0.26, 0.9, 0, 0.3, 0, 5000); s('put2', 0.12, 0.8, 0.02, 0.2, 0, 3200); s('bounce4', 0.07, 1.3, 0.11, 0.2, 0, 4000, 0.12); break;
      case 'c1encaixa': caco(0, 0.42, 1.05, 0.2); break;
      case 'c1riso': s('conto_riso', 0.13, 1, 0, 0.3, -0.1, 2600); break;
      case 'c1porta': s('porta_casa', 0.21, 0.68, 0, 0.55, 0.1, 2400); s('door_open', 0.13, 0.8, 0.1, 0.5, 0, 1500); s('boom', 0.08, 1.1, 0.02, 0.6, 0, 300); break;
      case 'c1murmurio': s('conto_murmurio', 0.17, 1, 0, 0.15); break;
      case 'c1cacoGrande': caco(1, 0.36, 1, 0.35); s('boom', 0.09, 1.2, 0, 0.3, 0, 400); break;
      case 'c1dadoMiudo': s('bounce4', 0.3, 2.0, 0, 0.25, 0.15, 6500, 0.12); s('bounce4', 0.17, 2.2, 0.13, 0.25, 0.17, 6500, 0.1); s('bounce4', 0.09, 2.3, 0.21, 0.25, 0.18, 6500, 0.07); break;
      case 'c1traco': for (let i = 0; i < 12; i++) s(i % 2 ? 'chalk1' : 'chalk2', 0.14, rand(0.95, 1.12), i * 0.11, 0.2, -0.25 + i * 0.045, 6500, 0.05, 0.08 + 0.03 * (i % 4)); break; // (pontilhado: ponto a ponto)
      case 'c1corda': s('rope_snap', 0.17, 0.62, 0, 0.25, -0.2, 2600); s('creak', 0.12, 0.72, 0.02, 0.25, 0.1, 1800, 1.0, 0.35); break;
      case 'c1arrasta': s('heavy_drag', 0.19, 0.92, 0, 0.25, 0, 1600, 1.35, 0.3); s('step_rubble_l', 0.09, 0.8, 0.05, 0.2, -0.45, 3000); s('step_rubble_r', 0.09, 0.76, 0.7, 0.2, 0.35, 3000); break;
      // o cinzel na batida da música: duas a cada compasso, e a resposta; cada vez mais longe
      case 'c1martelos': {
        const p = this.contoPulso || 0.65;
        const t = Math.max(0, this.contoPulso ? this.contoT0 - this.ac!.currentTime : 0);
        for (let i = 0; i < 10; i++) {
          const k = i / 9;
          for (const [at, v] of i % 2 ? [[0, 1]] : [[0, 0.7], [0.5, 0.45]]) s('conto_cinzel', 0.42 * v * (1 - 0.78 * k), i % 2 ? 1 : 0.94, t + (i + at) * p, 0.25 + 0.75 * k, (i % 2 ? 0.45 : -0.4) * (1 - 0.6 * k), 5200 - 3700 * k, 0.42, i % 2 ? 0.5 : 0);
        }
        break;
      }
      case 'c1batida': s('bounce1', 0.34, 0.62, 0, 0.7, 0, 1500); s('boom', 0.2, 1.3, 0, 0.5, 0, 600); s('step_rubble_r', 0.1, 1.1, 0.12, 0.5, 0.2, 3000); break;
      case 'c1pedraCai': s('stone_fall', 0.36, 0.95, 0, 0.6, 0.1, 3400); s('step_rubble_l', 0.16, 0.85, 0.2, 0.5, -0.3, 3400); break;
      case 'c1luz': s('gem1', 0.05, 1.2, 0, 0.9, 0.1); s('gust', 0.06, 1.3, 0, 0.4, 0, 2600, 1.8); break;
      case 'c1criancas': if (this.proQ === 4) s('conto_criancas', 0.13, 1, 0, 0.3, -0.25, 2600); else s('conto_criancas', 0.15, 1.04, 0, 0.8, 0.1, 3200, 3.6, 2.6); break;
      case 'c1caco': caco(2, 0.25, 1, 0.3, -0.05); break;
      // (c1sombra: só o último acorde, `contoDeixa`; as crianças se afastam)
      // ── a 2ª história («Noite em Claro») ──
      case 'c2abre': surge(s('agua_corre', 0.05, 1.3, 0, 0.35, 0.15, 2600, 0, 0.5), 1.4); break;
      case 'c2canal': surge(s('agua_corre', 0.11, 1.25, 0, 0.2, -0.15, 4200, 0, 2), 0.4); surge(s('c2_trickle', 0.07, 1.2, 0, 0.2, 0.3, 4200), 0.6); break;
      case 'c2comporta': s('put2', 0.17, 0.72, 0, 0.3, 0.1, 2200); s('bounce3', 0.09, 0.8, 0.05, 0.25, 0.1, 1800); break;
      case 'c2pes': for (let i = 0; i < 4; i++) s('drip2', 0.13 - i * 0.015, 0.85 + (i % 2) * 0.12, i * 0.27, 0.25, 0.2 + (i % 2) * 0.12, 4200, 0.45, DRIPS2[i]); break;
      case 'c2passos': [0, 0.38, 0.8, 1.26, 1.78].forEach((t, i) => { s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.1, 0.86 + i * 0.02, t, 0.25, -0.5 + i * 0.2, 2800); if (i < 4) s(i % 2 ? 'step_stone_r' : 'step_stone_l', 0.07, 0.9, t + 0.13, 0.3, 0.4 - i * 0.2, 2200); }); break;
      case 'c2pilar': s('put2', 0.19, 0.66, 0, 0.3, 0.1, 2600); s('bounce3', 0.12, 0.7, 0.02, 0.3, 0.1, 1800); s('put1', 0.1, 0.8, 0.16, 0.25, 0.1, 2600); break;
      case 'c2eu': case 'c2ele': s('put1', 0.13, nome === 'c2eu' ? 1.35 : 1.5, 0, 0.15, nome === 'c2eu' ? 0 : 0.3, 4800); break;
      case 'c2eles': s('put1', 0.12, 1.45, 0, 0.15, -0.4, 4800); s('put1', 0.12, 1.6, 0.2, 0.15, 0.1, 4800); break;
      case 'c2racha': s('settle', 0.17, 1.4, 0, 0.35, 0, 3200); s('erase', 0.07, 0.8, 0.25, 0.5, 0, 2800, 0.8); break;
      case 'c2sobem': for (let i = 0; i < 12; i++) for (const k of [0, 1]) s((i + k) % 2 ? 'step_rubble_l' : 'step_stone_r', 0.05, 0.78 + ((i * 7 + k * 3) % 5) * 0.03, i * 0.325 + k * 0.07, 0.6, -0.45 + i * 0.05 + k * 0.3, 1500); break;
      case 'c2pano': s('swap1', 0.13, 0.95, 0.05, 0.12, -0.05, 3600); break;
      case 'c2no': s('swap2', 0.15, 1.1, 0, 0.12, 0.05, 3800); break;
      case 'c2tabua': s('put2', 0.16, 0.6, 0.05, 0.4, 0.1, 1900); s('bounce3', 0.09, 0.62, 0.4, 0.4, 0.15, 1500); break;
      case 'c2puxam': [0, 1].forEach((i) => { s('step_rubble_l', 0.12, 0.78, i, 0.3, -0.4, 2600); s('step_stone_r', 0.1, 0.8, i + 0.05, 0.3, -0.1, 2200); s('rope_snap', 0.1, 0.55, i + 0.5, 0.3, 0.15, 1700); s('step_rubble_r', 0.09, 0.74, i + 0.53, 0.3, -0.3, 2400); }); break;
      case 'c2trava': s('bounce1', 0.3, 0.6, 0, 0.45, 0.25, 1900); s('c4_pedra', 0.14, 0.75, 0.04, 0.4, 0.25, 1700); break;
      case 'c2quina': s('bounce4', 0.03, 0.9, 0.02, 0.6, 0, 1600, 0.12); break;
      case 'c2cai': s('boom', 0.42, 0.75, 0, 0.55, 0, 700); s('bounce1', 0.3, 0.42, 0, 0.5, 0, 1300); s('stone_fall', 0.14, 0.75, 0.15, 0.6, 0.3, 1500); break;
      case 'c2dentro': s('conto_casa', 0.34, 1, 0, 0.35, 0, 1300); break;
      case 'c2espera': surge(s('conto_casa', 0.13, 0.86, 0, 0.8, 0.1, 340), 0.5); s('crackle', 0.03, 1.1, 0.6, 0.2, -0.4, 3200, 0.4, 1); s('crackle', 0.025, 1.2, 2.7, 0.2, 0.4, 3200, 0.35, 2.6); break;
      case 'c2assenta': s('boom', 0.34, 0.85, 0, 0.5, 0, 700); s('bounce1', 0.28, 0.5, 0, 0.45, 0, 1500); s('bounce2', 0.1, 0.55, 0.42, 0.45, 0, 1300); break;
      case 'c2passaros': s('conto_passaros', 0.1, 1, 0, 0.35, 0.2, 6000); break;
      case 'c2desce': [0, 0.34, 0.62, 0.98].forEach((t, i) => s(i % 2 ? 'put1' : 'put2', 0.13 - i * 0.015, 0.8 + i * 0.06, t, 0.6, 0.12 - (i % 2) * 0.2, 1900)); break;
      case 'c2encaixa': s('put2', 0.2, 0.72, 0, 0.25, 0, 2600); s('bounce3', 0.13, 0.78, 0.03, 0.25, 0, 2200); break;
      case 'c2volta': surge(s('agua_corre', 0.12, 1.2, 0, 0.25, 0, 4200, 0, 3), 0.35); s('step_wet_l', 0.1, 0.8, 0.02, 0.3, 0.1, 3000); break;
      case 'c2festa': s('conto_festa', 0.08, 1, 0, 0.15); break; // (morre sozinha desde 7,6 s)
      // a colher cobre a Casa: a festa não para; ele é que está longe
      case 'c2colher':
        for (const q of this.contoV) if (q.nome === 'c2festa') {
          const now = this.ac!.currentTime;
          holdParam(q.g.gain, now);
          q.g.gain.setTargetAtTime(0.034, now, 0.7);
        }
        break;
      // ── a 3ª história («Balde de Água Fria», docs/cap5/som.md) ── nenhum fogo, nada raspado; o balão sem dono (plano 2) não tem som
      case 'c3dorme': quarto('dorme', 0.1, 1, 0, 0.12, -0.15); break; // (o baque o corta: ele segura o ar)
      case 'c3baque': s('boom', 0.34, 0.6, 0, 0.8, 0.3, 240); s('bounce1', 0.16, 0.38, 0, 0.8, 0.3, 420); quarto('treme', 0.15, 1, 0.02, 0.2, -0.1); break;
      case 'c3senta': s('swap1', 0.08, 0.85, 0, 0.12, -0.05, 2600); break;
      case 'c3porta': {
        const k = Math.min(3, this.contoVez.get(nome) ?? 1) - 1; // (cada uma mais perto)
        quarto('porta', [0.1, 0.15, 0.21][k], [1.06, 1, 0.93][k], 0, [0.6, 0.4, 0.25][k], [0.5, 0, -0.45][k], [1800, 2800, 4200][k]);
        break;
      }
      case 'c3mergulha': { const k = this.contoVez.get(nome) ?? 1; balde('entra', k > 3 ? 0.21 : 0.13, k > 3 ? 0.92 : 1 + 0.05 * (k % 2), 0, 0.2, k > 3 ? -0.05 : 0.35 - k * 0.2); break; }
      case 'c3ergue': balde('sai', 0.09, 1.05 * r, 0, 0.2, 0.3 - 0.2 * ((this.contoVez.get(nome) ?? 1) % 3)); break;
      case 'c3poe': balde('pedra', 0.15, 1.08 * r, 0, 0.25, 0.3 - 0.2 * ((this.contoVez.get(nome) ?? 1) % 3), 2600); break;
      case 'c3puxa': balde('sai', 0.15, 0.9, 0, 0.2, -0.1); s('put1', 0.07, 0.7, 0.02, 0.15, -0.2, 1800); s('put1', 0.07, 0.75, 0.33, 0.15, -0.2, 1800); break;
      case 'c3remendo': balde('pedra', 0.27, 0.92, 0, 0.25, -0.15); balde('sai', 0.09, 0.8, 0.12, 0.2, -0.1, 3000); break;
      // de mão em mão: a palma na madeira, a água que balança, e os pés de todos virando juntos
      case 'c3passa': {
        const k = this.contoVez.get(nome) ?? 1;
        const p = -0.3 + 0.08 * k;
        s('put1', 0.15, k % 2 ? 0.78 : 0.86, 0, 0.18, p, 2400);
        balde('balanca', 0.07, k % 2 ? 1.25 : 1.4, 0.03, 0.15, p, 3000, 0.45);
        s(k % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.05, 0.82, 0.05, 0.2, -p, 1800);
        break;
      }
      case 'c3sobem': s('baldes_sobem', 0.17, 1, 0, 0.3, -0.05); break;
      // os braços param: um pouco de água pela borda, e só ela
      case 'c3param': [0.1, 0.34, 0.62, 1.02].forEach((t, i) => s('drip2', 0.19 - i * 0.02, [1.05, 1.25, 0.9, 1.12][i], t, 0.35, -0.2 + i * 0.12, 4600, 0.5, DRIPS2[1 - (i % 2)])); break;
      case 'c3passaro': for (let i = 0; i < 5; i++) s('c4_pano', 0.14 - i * 0.012, 1.9 + (i % 2) * 0.2, i * 0.088, 0.4, 0.05 + i * 0.05, 3600, 0.075, 0.08); s('conto_passaros', 0.05, 1.1, 0.75, 0.5, 0.3, 6000, 0.4, 1.0); break;
      case 'c3chao': balde('pedra', [0.17, 0.14, 0.15, 0.12][Math.min(4, this.contoVez.get(nome) ?? 1) - 1], [0.95, 1.06, 0.9, 1.1][Math.min(4, this.contoVez.get(nome) ?? 1) - 1], 0, 0.3, [-0.35, 0.1, -0.1, 0.35][Math.min(4, this.contoVez.get(nome) ?? 1) - 1], 2800); break;
      case 'c3vento': surge(s('gust', 0.08, 0.62, 0, 0.35, -0.25, 1500), 0.8); surge(s('gust', 0.07, 0.7, 2.7, 0.35, 0.25, 1700), 0.05); quarto('palha', 0.045, 1, 0.4, 0.25, 0.25, 5000); quarto('palha', 0.05, 0.9, 3.0, 0.25, 0.25, 5000); break;
      case 'c3encosta': s('land', 0.09, 1.25, 0, 0.25, -0.1, 2200, 0.25); break;
      case 'c3tira': s('swap2', 0.045, 1.3, 0, 0.15, -0.1, 3000); break;
      case 'c3deixa': s('land', 0.1, 1.05, 0, 0.3, -0.1, 1900, 0.35); break;
      case 'c3larga': balde('pedra', 0.21, 0.95, 0, 0.3, 0.3); balde('balanca', 0.06, 0.95, 0.12, 0.25, 0.3, 2600); break;
      case 'c3ri': s('baldes_riso', 0.1, 1, 0, 0.35, -0.1, 3800); break;
      case 'c3corre': s('c2_trickle', 0.055, 1.25, 0, 0.25, 0.1, 4200, 3.4); break;
      // lá embaixo: os pingos na poça, cada vez mais fundo; e, quando a luz some, um só
      case 'c3gruta': [0, 0.27, 0.62].forEach((t, i) => s('drip2', 0.13 - i * 0.01, 0.92 - i * 0.11, t, 0.8, 0.12 - i * 0.12, 3200 - i * 500, 0.6, DRIPS2[i % 2])); break;
      case 'c3some': s('drip2', 0.14, 0.56, 0.12, 1, 0, 1700, 1.1, DRIPS2[1]); break;
      // a volta: o mesmo compasso, devagar, cansado; os baldes cheios não derramam
      case 'c3volta':
        for (let i = 0; i < 9; i++) for (const k of [0, 1]) s((i + k) % 2 ? 'step_rubble_l' : 'step_stone_r', 0.055 - k * 0.015, 0.74 + ((i * 5 + k * 3) % 4) * 0.03, 0.2 + i * 0.625 + k * 0.09, 0.25, (k ? 0.4 : -0.3) - i * 0.03, 1700);
        for (let i = 0; i < 4; i++) balde('balanca', 0.035, 0.85 + (i % 2) * 0.1, 0.5 + i * 1.25, 0.2, 0.3 - i * 0.2, 2000);
        break;
      case 'c3praca': s('baldes_praca', 0.07, 1, 0, 0.15, 0); break;
      // o balão ganha som: o mesmo toque dos balões do prólogo
      case 'c3fala': s('put2', 0.17, 1.0, 0, 0.2, -0.1, 4600); s('put1', 0.1, 1.3, 0.02, 0.15, -0.1, 5200); break;
      case 'c3cheio': balde('balanca', 0.12, 0.9, 0.15, 0.2, 0); break;
      case 'c3passam': for (let i = 0; i < 4; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.06, 0.95, i * 0.42, 0.2, 0.5 - i * 0.3, 2400); break;
      case 'c3baixa': balde('balanca', 0.08, 0.8, 0.1, 0.2, 0, 2400); break;
      case 'c3ajoelha': s('swap1', 0.07, 0.8, 0, 0.15, -0.15, 2400); s('land', 0.06, 0.85, 0.12, 0.2, -0.15, 1500, 0.3); break;
      case 'c3despeja': balde('vira', 0.16, 1, 0, 0.25, 0); break;
      // ── a 4ª história («Perguntar Não Ofende», docs/cap6/som.md) ── os planos 5, 6 e 8 são silêncio: a respiração, um dado posto na pedra, vento. O dado vai pela laje aos toques
      // a rua, e o pé dela, no contratempo da frase, até ela se inclinar para a barriga dele
      case 'c4rua':
        s('conto_rua', 0.05, 1, 0, 0.12);
        [0.334, 1.003, 1.671, 2.34, 3.008].forEach((t, i) => s('step_stone_l', i < 4 ? 0.13 + 0.012 * i : 0.07, 1.12, t, 0.12, 0.35, 2600));
        break;
      case 'c4escapa': s('swap1', 0.06, 1.1, 0.05, 0.12, -0.15, 2600); s('swap2', 0.11, 0.9, 0.7, 0.12, -0.15, 2400); s('put2', 0.09, 0.7, 0.71, 0.12, -0.15, 1200); break;
      case 'c4rola': s('roll', 0.18, 1.15, 0, 0.15, 0.25, 4600, 0.85); [0, 0.185, 0.405, 0.78].forEach((t, i) => s('bounce4', 0.11 - i * 0.018, 1.2 - i * 0.06, t, 0.15, 0.35 - i * 0.1, 4600, 0.15)); break;
      case 'c4quina': break;
      case 'c4cai': s('bounce3', 0.34, 0.9, 0, 0.3, 0, 5000); s('put2', 0.16, 0.8, 0.01, 0.2, 0, 3200); s('put1', 0.12, 1.5, 0.005, 0.2, -0.1, 5200); break; // (o dado e o ponto, num toque só)
      case 'c4livro': juiz('livro', 0.42, 1, 0, 0.2, 0.05); break;
      case 'c4ri': juiz('ela', 0.13, 1, 0, 0.25, 0.25); juiz('ele', 0.12, 1, 0.32, 0.25, -0.2); break;
      case 'c4leem': s('book_open', 0.2, 1, 0, 0.15, 0.05, 5000); s('book_flip2', 0.17, 1, 0.5, 0.15, 0.1, 5000); for (let i = 0; i < 4; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.07 - i * 0.012, 1, 0.25 + i * 0.33, 0.25, 0.15 + i * 0.12, 2400); break;
      // a cidade chega, pelos dois lados, fila por fila
      case 'c4chegam':
        for (let i = 0; i < 22; i++) s(['step_stone_l', 'step_rubble_r', 'step_stone_r', 'step_rubble_l'][i % 4], 0.03 + 0.003 * Math.min(i, 14), 0.78 + ((i * 7) % 5) * 0.045, i * 0.2 + ((i * 3) % 4) * 0.035, 0.4, (i % 2 ? 1 : -1) * (0.8 - i * 0.025), 1500 + i * 40);
        break;
      case 'c4glifo': { const k = this.contoVez.get(nome) ?? 1; s('put1', 0.11 + 0.012 * k, 1.35 - 0.06 * k, 0, 0.25, -0.35 + 0.2 * k, 4200); break; }
      // todos puxam o ar, e o seguram
      case 'c4puxa': juiz('puxa', 0.13, 1, 0, 0.12); break;
      // UM DADO POSTO NA PEDRA: o som mais miúdo do filme, sozinho
      case 'c4posto': s('bounce3', 0.2, 0.86, 0, 0.12, 0, 3600, 0.16); s('put2', 0.08, 0.9, 0.012, 0.1, 0, 2600); break;
      case 'c4parte': s('put1', 0.13, 1.4, 0, 0.25, -0.7, 4600); s('put1', 0.13, 1.5, 0.1, 0.25, 0.7, 4600); break;
      case 'c4viram': [0, 0.42, 0.92, 1.2, 1.52].forEach((t, i) => s(i % 2 ? 'swap2' : 'swap1', 0.08 - i * 0.006, 0.9 + (i % 3) * 0.1, t, 0.2, [-0.6, 0.6, -0.4, 0.1, 0.5][i], 2800)); break;
      case 'c4vento': surge(s('gust', 0.11, 0.62, 0, 0.35, -0.25, 1500), 0.9); surge(s('gust', 0.1, 0.72, 2.5, 0.35, 0.25, 1700), 0.05); break;
      case 'c4folha': [0, 0.885, 1.77, 2.66].forEach((t, i) => s('juiz_gente', 0.11 - i * 0.01, 1 + 0.06 * (i % 3), t, 0.3, -0.7 + i * 0.45, 3800, 0.36, JUIZ.folha[0] + 0.4 * (i % 3))); break; // (os saltos dela)
      case 'c4fio': [0, 0.13, 0.3, 0.44, 0.7, 1.0].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.075 - i * 0.008, 1.7 + (i % 3) * 0.15, t, 0.75, 0.2, 2400)); break;
      case 'c4atras': s('step_stone_r', 0.08, 0.85, 0, 0.25, -0.35, 2200); break;
      // o toque que não é de giz: é pedra, grande, longe da mão de todos
      case 'c4voce': s('boom', 0.26, 0.62, 0, 0.7, 0, 300); s('bounce1', 0.26, 0.42, 0, 0.6, 0, 900); s('step_rubble_l', 0.06, 1.5, 0.2, 0.4, -0.1, 2600); break;
      case 'c4junta': s('put1', 0.13, 1.5, 0.42, 0.25, 0, 4600); break;
      // uma fila dá um passo atrás; a segunda; e a cidade se abre ao meio
      case 'c4recuam':
        for (let f = 0; f < 4; f++) for (let i = 0; i < 6; i++) s(i % 2 ? 'step_stone_l' : 'step_rubble_r', 0.085 - 0.017 * f, 0.8 + ((i * 5 + f) % 4) * 0.05, 0.24 + f * 0.5 + (i > 2 ? 0.47 : 0) + (i % 3) * 0.1, 0.3 + 0.08 * f, (i % 2 ? 1 : -1) * (0.15 + 0.1 * i), 2200 - 250 * f);
        break;
      case 'c4vem': for (let i = 0; i < 7; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.055 + 0.012 * i, 1.02, 0.796 + i * 0.383, 0.25, i % 2 ? 0.06 : -0.06, 2200 + 150 * i); break;
      case 'c4pousa': s('step_stair_l', 0.3, 0.8, 0, 0.3, -0.06, 1900); s('step_stair_r', 0.2, 0.84, 0.05, 0.3, 0.06, 1900); break;
      // o dado, empurrado: três toques, cada um mais adiante
      case 'c4toca': { const k = Math.min(3, this.contoVez.get(nome) ?? 1); s('put2', 0.13 + 0.02 * k, 0.95 - 0.06 * k, 0, 0.18, -0.25 + 0.2 * k, 3000); s('bounce4', 0.08, 0.95, 0.09, 0.18, -0.2 + 0.2 * k, 3200, 0.13); break; }
      // o cinzel, uma vez (a deixa vem 0,2 s antes); e o pó no ombro dele
      case 'c4degrau': s('conto_cinzel', 0.5, 0.92, 0.2, 0.45, -0.1, 4600, 0.42); [0.75, 0.95, 1.25].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.05 - i * 0.012, 1.8, t, 0.3, 0, 3200)); break;
      case 'c4po': [0, 0.14, 0.3, 0.48, 0.7, 0.98].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.1 - i * 0.013, 1.6 + (i % 3) * 0.2, 1.05 + t, 0.35, (i % 2 ? 1 : -1) * 0.08 * i, 3400)); break;
      case 'c4manta': s('c4_pano', 0.22, 0.85, 0, 0.25, 0, 2200, 0.5); s('land', 0.12, 0.9, 0.05, 0.25, 0, 1300, 0.35); break;
      case 'c4alivio': juiz('solta', 0.15, 1, 0, 0.2); break;
      case 'c4vao': for (let i = 0; i < 14; i++) s(i % 2 ? 'step_rubble_l' : 'step_stone_r', 0.055 - i * 0.002, 0.8 + ((i * 5) % 4) * 0.04, i * 0.21 + (i % 3) * 0.04, 0.4, (i % 2 ? 1 : -1) * (0.2 + i * 0.045), 1800 - i * 50); break;
      case 'c4dobra': s('swap1', 0.12, 0.9, 0, 0.15, -0.1, 3200); s('swap2', 0.1, 0.95, 1.13, 0.15, 0.05, 3200); break;
      // vai embora depressa
      case 'c4foge': for (let i = 0; i < 9; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.1 * Math.pow(0.82, i), 1.08, i * 0.27, 0.25 + i * 0.05, 0.1 + i * 0.07, 2600 - i * 180); break;
      // ── a 5ª história («Tamanho Único», docs/cap6/som.md) ── o giz (`c5g` + plano) é uma partitura (gizConto5.ts); o resto são pés, pano e madeira, baixos. Nenhuma marca, nem quem é a sombra
      case 'c5ar': surge(s('c2_air', 0.1, 0.8, 0, 0.3, 0, 700), 1.5); break; // (o ar da Casa, 18 s: os três planos sem música)
      case 'c5po': for (let i = 0; i < 15; i++) s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.03 + 0.03 * Math.sin((i / 14) * Math.PI), 1.6 + ((i * 7) % 5) * 0.12, i * 0.135 + (i % 3) * 0.03, 0.5, (i % 2 ? 1 : -1) * (0.3 - i * 0.02), 2600); break;
      case 'c5respira': juiz('puxa', 0.1, 1.08, 0, 0.25, 0, 2600); break;
      case 'c5treme': juiz('solta', 0.09, 1.12, 0.25, 0.25, 0, 2400); s('swap2', 0.05, 0.95, 0, 0.15, 0, 2200); break;
      case 'c5calca': s('step_rug', 0.1, 0.9, 0, 0.3, 0, 1500); break;
      case 'c5pe': s((this.contoVez.get(nome) ?? 1) % 2 ? 'step_rug' : 'step_stone_l', (this.contoVez.get(nome) ?? 1) % 2 ? 0.15 : 0.07, 0.95, 0, 0.3, -0.05, 1500); break;
      case 'c5linha': s('erase', 0.022, 0.6, 0.2, 0.2, 0.15, 1100, 1.1, 0.05); s('erase', 0.02, 0.56, 2.1, 0.2, 0.15, 1000, 1.1, 0.05); break;
      // o banco que ainda balança: três batidas, a mesma madeira, cada vez menos; e o giz que rola até ele
      case 'c5banco': { const k = Math.min(3, this.contoVez.get(nome) ?? 1) - 1; const p = [0.18, 0.02, 0.12][k]; s('c4_tabua', [0.34, 0.27, 0.17][k], [0.92, 1.0, 0.95][k], 0, 0.4, p, 2600, 0.3); s('put2', [0.26, 0.2, 0.13][k], [0.62, 0.68, 0.65][k], 0, 0.4, p, 1500); break; }
      case 'c5rola': for (let i = 0; i < 10; i++) s('chalk1', 0.07 * (1 - i * 0.055), 0.95 + (i % 2) * 0.08, 0.05 + i * 0.13 + i * i * 0.0062, 0.35, -0.3 + i * 0.045, 2600, 0.05, 0.3); break;
      case 'c5chega': s('chalk1', 0.15, 0.8, 0, 0.35, 0.1, 2600, 0.08, 0.3); s('put2', 0.05, 1.2, 0, 0.35, 0.1, 1800); break;
      case 'c5baixa': s('swap1', 0.05, 0.85, 0, 0.15, 0, 2200); break;
      case 'c5toc': s('land', 0.12, 1.25, 0, 0.2, 0.05, 1300, 0.2); s('swap2', 0.05, 1.1, 0, 0.15, 0.05, 1900, 0.2); break;
      // o manto: um pano pesado
      case 'c5puxap': s('c4_pano', 0.12, 0.8, 0, 0.2, 0.05, 2000, 0.6); break;
      case 'c5ergue': s('c4_pano', 0.16, 0.92, 0, 0.2, 0, 2400, 0.55, 0.9); s('swap2', 0.09, 0.8, 0.3, 0.2, -0.05, 2200); break;
      case 'c5veste': s('land', 0.2, 0.75, 0, 0.25, 0, 900, 0.4); s('c4_pano', 0.18, 0.72, 0, 0.25, 0, 1900, 0.8); juiz('solta', 0.14, 1, 0.42, 0.2, 0, 2800); break;
      case 'c5apanha': s('chalk1', 0.1, 0.9, 0, 0.2, 0.05, 2700, 0.07, 0.3); s('swap1', 0.06, 0.9, 0.45, 0.15, 0, 2200); break;
      case 'c5agarra': s('swap2', 0.12, 1.05, 0, 0.12, 0, 2400); juiz('puxa', 0.09, 0.9, 0.05, 0.15, 0, 2200); [0.35, 0.78, 1.22].forEach((t, i) => s(i % 2 ? 'step_rug' : 'land', 0.1, 0.85, t, 0.2, -0.05, 1100, 0.25)); break;
      case 'c5fio': [0, 0.11, 0.25, 0.42, 0.66, 0.9].forEach((t, i) => s(i % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.05 - i * 0.005, 1.8 + (i % 3) * 0.12, t, 0.7, -0.2, 2300)); break;
      case 'c5capuz': s('swap1', 0.08, 0.75, 0, 0.18, 0, 2000); break;
      // os que passam: cada pé no instante em que pousa (contado no desenho). Depois, só os dela
      case 'c5passam': [[1.17, -0.05, 0], [1.03, -0.45, 1], [1.63, -0.4, 2], [1.58, -0.5, 1], [2.4, 0.05, 1], [2.56, 0.4, 0], [2.9, 0.2, 2], [3.11, -0.3, 1], [3.76, 0.5, 1], [3.94, 0.75, 0], [4.17, 0.6, 2]].forEach(([t, p, k]) => s(['step_stone_l', 'step_stone_r', 'step_stair_l'][k], t < 3.2 ? 0.1 : 0.065, [0.86, 1.02, 0.94][k], t, 0.3, p, 1900)); break;
      case 'c5para': s('step_stone_l', 0.08, 1.02, 0, 0.25, -0.3, 1800); break;
      case 'c5aconchega': s('swap1', 0.13, 0.85, 0, 0.15, -0.2, 2200); s('c4_pano', 0.07, 0.95, 0.05, 0.15, -0.2, 1900, 0.4); break;
      case 'c5segue': [[0.94, -0.05], [1.77, 0.45]].forEach(([t, p], i) => s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.13 - i * 0.03, 1.0, t, 0.35, p, 1900)); break;
      // botas: couro e peso
      case 'c5bota': case 'c5bota2': { const k = nome === 'c5bota' ? 1 : 0.6; s('step_stair_l', 0.42 * k, 0.72, 0, 0.6, -0.35, 1800); s('land', 0.24 * k, 0.7, 0, 0.5, -0.35, 700, 0.35); break; }
      case 'c5botas': [0, 0.48, 0.96, 1.44].forEach((t, i) => { s(i % 2 ? 'step_stair_r' : 'step_stair_l', 0.27, 0.74 + (i % 2) * 0.03, t, 0.3, -0.6 + i * 0.13, 1900); s('land', 0.14, 0.72, t, 0.25, -0.6 + i * 0.13, 700, 0.3); }); break;
      case 'c5braco': s('swap1', 0.06, 0.8, 0, 0.15, -0.1, 2000); break;
      // o dedo no ombro: mole, no pano. O segundo cala tudo
      case 'c5toque': case 'c5cala': s('land', 0.2, 1.15, 0, 0.12, 0.05, 1100, 0.2); s('swap2', 0.08, 1.05, 0, 0.1, 0.05, 1800, 0.18); break;
      case 'c5vira': s('swap1', 0.1, 0.7, 0, 0.2, 0.05, 1900); break;
      case 'c5passag': s('chalk1', 0.09, 0.95, 0, 0.15, 0, 2700, 0.06, 0.3); s('catch', 0.04, 0.8, 0.02, 0.12, 0, 1500); break;
      case 'c5escorre9': s('c4_pano', 0.15, 0.62, 0, 0.25, 0.05, 1700, 1.1); s('c4_pano', 0.13, 0.8, 1.12, 0.25, -0.1, 1900, 0.5, 0.9); break;
      case 'c5escorre11': s('c4_pano', 0.15, 0.85, 0, 0.25, 0, 1900, 0.5); break;
      case 'c5escorre12': s('c4_pano', 0.15, 0.9, 0, 0.25, 0, 1900, 0.42); break;
      case 'c5assentap': s('land', 0.16, 0.75, 0, 0.25, -0.1, 900, 0.35); s('swap2', 0.09, 0.8, 0.02, 0.2, -0.1, 1900); break;
      // livre: ri, salta, e tem frio
      case 'c5mao': s('swap2', 0.035, 1.3, 0, 0.15, 0.05, 2200, 0.15); break;
      case 'c5ri': [0, 0.13, 0.25].forEach((t, i) => s('juiz_gente', 0.13 - i * 0.025, 1.35 + i * 0.05, t, 0.25, 0, 2800, 0.1, JUIZ.solta[0] + 0.06)); break;
      case 'c5pousa': s('step_rug', 0.2, 0.85, 0, 0.3, 0, 1600); s('land', 0.1, 0.95, 0, 0.3, 0, 900, 0.25); break;
      case 'c5frio': juiz('puxa', 0.1, 1.15, 0, 0.3, 0, 2400); break;
      // tamancos: madeira pequena, 190 em 190 ms
      case 'c5tamancos': for (let i = 0; i < 7; i++) { s('c4_tabua', 0.13 + 0.012 * i, i % 2 ? 1.75 : 1.6, i * 0.19, 0.25, -0.65 + i * 0.09, 3200, 0.12); s('put1', 0.1, i % 2 ? 1.0 : 0.92, i * 0.19, 0.2, -0.65 + i * 0.09, 2600); } break;
      case 'c5pulo': s('swap1', 0.05, 1.2, 0, 0.12, -0.1, 2400); break;
      case 'c5cai': case 'c5desce': s('c4_tabua', 0.24, 1.55, 0, 0.25, nome === 'c5cai' ? -0.1 : 0.15, 3000, 0.14); s('c4_tabua', 0.2, 1.7, 0.025, 0.25, 0, 3000, 0.12); s('put1', 0.12, 0.85, 0, 0.2, 0, 2200); break;
      case 'c5barra': s('c4_pano', 0.12, 1.1, 0, 0.12, -0.05, 2300, 0.2, 0.9); s('swap2', 0.07, 1.1, 0, 0.12, -0.05, 2200, 0.2); break;
      case 'c5trouxa': s('land', 0.17, 0.95, 0, 0.25, -0.3, 1100, 0.35); break;
      case 'c5emcima': s('land', 0.22, 0.7, 0, 0.25, -0.05, 900, 0.42); s('c4_pano', 0.16, 0.7, 0, 0.25, -0.05, 1800, 0.7); break;
      case 'c5arrasta': s('c5_assento', 0.09, 0.8, 0, 0.2, 0.05, 1300, 0.6, 0.3); [0.14, 0.33, 0.5].forEach((t, i) => s('c4_tabua', 0.09, i % 2 ? 1.75 : 1.6, t, 0.2, 0, 2600, 0.1)); s('step_stair_l', 0.1, 0.74, 0.35, 0.4, 0.5, 1500); break;
      case 'c5sobeb': s('c4_tabua', 0.24, 1.1, 0, 0.25, 0.1, 2600, 0.25); s('put1', 0.12, 0.8, 0, 0.2, 0.1, 2000); break;
      case 'c5pesado': [0.185, 0.45].forEach((t, i) => { s(i ? 'step_stone_r' : 'step_stone_l', 0.24 - 0.05 * i, 0.68, t, 0.25, -0.4, 1500); s('land', 0.2 - 0.05 * i, 0.62, t, 0.25, -0.4, 600, 0.35); }); break;
      // a sombra: três passos de qualquer pessoa, atrás de nós, abafados; e o braço dela não se ouve
      case 'c5sombra': [1.65, 2.6, 3.56].forEach((t, i) => s(i % 2 ? 'step_stone_r' : 'step_stone_l', 0.12 + 0.03 * i, 0.92, t, 0.5 - 0.1 * i, -0.25, 1100 + 150 * i)); break;
      // O GIZ CALA-SE: a sala também
      case 'c5fica': this.contoSeca(2.6); break;
      case 'c3vazio': s('put2', 0.16, 0.62, 0, 0.3, -0.2, 2000); s('bounce3', 0.07, 0.7, 0.01, 0.3, -0.2, 1500); break;
    }
    return true;
  }
  // a partitura do giz da 5ª história (gizConto5.ts): cada traço do plano `nr`, no instante dele. Um toque quando a ponta encosta; e, se o traço é comprido, o giz a correr, com as curvas da mão
  private gizConto5(nr: number, s: (n: string, vol: number, rate: number, delay: number, verb: number, pan: number, lp: number, dur: number, off: number) => { s: AudioBufferSourceNode; g: GainNode } | null) {
    const P = GIZ5[nr];
    if (!P || !this.ac) return;
    const now = this.ac.currentTime;
    P.tr.forEach(([a, b], i) => {
      const u = Math.min(1, a / P.dur);
      const [v, br, sala, lado] = P.de.map((x, k) => x + (P.ate[k] - x) * u);
      const M = MAOS5[TROCA5[nr] && a >= TROCA5[nr][0] ? TROCA5[nr][1] : P.mao];
      const t = a / 1000;
      const L = (b - a) / 1000;
      const [tv, tr, td, tl] = M.toque;
      const g = [1, 0.8, 1.12, 0.88, 1.04][i % 5]; // (a mão não bate sempre igual; sem sorteio)
      s('chalk1', tv * g * v, tr * [1, 1.06, 0.95][i % 3], t, sala, lado, tl * br, td, 0.3);
      if (L < 0.12) return;
      const [cv, cr, cl, curva] = M.corre;
      // (o laço de giz tem 3,6 s: um traço mais comprido que a gravação que sobra começa noutro ponto dela)
      const h = s('pro_giz', cv * v, cr, t, sala, lado, cl * br, L * 1.12 + 0.06, [0.7, 0.15, 0.95, 0.4][i % 4]);
      if (!h) return;
      const G = h.g.gain;
      const R = h.s.playbackRate;
      const t0 = now + t;
      const n = Math.max(1, Math.round(L / curva));
      G.cancelScheduledValues(0);
      G.setValueAtTime(0, t0);
      R.setValueAtTime(cr * 0.86, t0);
      for (let k = 0; k < n; k++) {
        const c = t0 + (L * k) / n;
        const d = L / n;
        G.linearRampToValueAtTime(cv * v * g, c + d * 0.35);
        G.linearRampToValueAtTime(cv * v * (k < n - 1 ? 0.45 : 0.7) * g, c + d * 0.92);
        R.linearRampToValueAtTime(cr * (k % 2 ? 1.16 : 1.24), c + d * 0.4);
        R.linearRampToValueAtTime(cr * 0.88, c + d);
        if (k) s('chalk1', tv * 0.5 * g * v, tr, t + (L * k) / n, sala, lado, tl * br, td, 0.3);
      }
      G.linearRampToValueAtTime(0, t0 + L + 0.045);
    });
  }
  // o filme acabou (a tela volta para a parede): o que ainda soar se desfaz, e o fogo dos braseiros volta devagar. O ÚLTIMO ACORDE fica (o Pedro, 23/12: a
  // música «abaixa de uma forma meio estranha» no fim; era um corte): ressoa até sumir na cidade. Se ele não veio (o último plano pulado), toca aqui
  private contoVolta() {
    this.proFase = 'vento'; // (não é mais um quadro: o som que ligar tarde não chama a música de volta)
    if (!this.contoFecho) this.contoDeixa('fecho');
    this.contoSolta(1.2);
    const now = this.ac!.currentTime;
    for (const q of this.contoV) this.contoTira(q, now, 0.6, true);
    this.contoV = [];
    this.proGate(1, 0.6);
  }
  prologo(ev: ProEvento, n = 0) {
    this.dbg(`pro:${ev}${ev === 'quadro' || ev === 'faisca' || ev === 'pega' || ev === 'apaga' ? n : ''}`);
    const ac = this.ac;
    if (ev === 'prepara' || ev === 'achado') {
      if (!this.proOn) {
        this.proOn = true;
        this.proPegou = false;
        this.proQ = -1;
        this.proFase = 'prepara';
      }
      if (ev === 'achado') this.proFase = 'achado';
      this.proHold();
      this.worldTo(0, 0.12);
      this.proGate(1, 0.02);
      if (ac) {
        this.echoTime(0.62);
        this.laneTo('pro', PRO_GAIN, 0.05);
      }
      return;
    }
    if (!this.proOn) return;
    if (ev === 'fim') {
      this.proOn = false;
      this.proFase = '';
      this.proPend = null;
      if (ac) {
        const now = ac.currentTime;
        this.proGate(0, this.contoN ? 0.5 : 0.12);
        if (!this.contoN) this.laneTo('pro', 0, 0.3); // (o filme do Contador: o último acorde ainda soa; quem pulou já a fechou)
        this.proCut(0.4);
        for (const L of [...this.proFire, this.proWind, this.proGiz]) L?.kill(now, now + 0.6);
        this.proFire = [];
        this.proWind = null;
        this.proGiz = null;
        this.proGizLast = null;
      }
      // o poço volta (o vento, as gotas, o ar) em ~1,5 s; a música do jogo entra 22 s depois daqui, como entrava depois de a pessoa acordar
      this.worldTo(1, this.contoN ? 1.1 : 0.5);
      if (this.gm.st === 'rest' && this.gm.until === Infinity) this.gm.until = (ac ? ac.currentTime : 0) + 22;
      return;
    }
    if (ev === 'quadro') this.proQ = n;
    if (ev === 'pega' && n === 0) this.proPegou = true;
    if (ev !== 'faisca' && ev !== 'pega' && ev !== 'apaga') this.proFase = ev;
    if (!ac || this.mode === 2) return;
    const fxPan = (k: number) => (k ? 0.72 : -0.72); // (os braseiros, nos cantos de baixo da parede)
    switch (ev) {
      // o isqueiro: a pederneira raspando e as faíscas (a 2ª e a 3ª com um sopro de chama que morre)
      case 'faisca': {
        const [o, d] = PRO_RISCA[Math.max(0, Math.min(2, n))];
        this.sample('pro_risca', [0.36, 0.4, 0.45][Math.max(0, Math.min(2, n))], 1, 0, 0.25, fxPan(0), 0, o, d, false, true);
        break;
      }
      // pegou de vez: o «fff» com o corpo grave (o 1º com um susto: a mesma lufada, mais lenta e abafada, por baixo) e as primeiras faíscas;
      // a música pega junto (o grave; o 2º braseiro traz a quinta)
      case 'pega':
        if (n === 0) {
          this.sample('ignite', 0.63, 0.97, 0, 0.35, fxPan(0), 0, 0, 0, false, true);
          this.sample('ignite', 0.35, 0.7, 0, 0.3, fxPan(0) * 0.7, 900, 0, 0, false, true);
          this.sample('crackle', 0.21, 1, 0.2, 0.2, fxPan(0), 0, rand(0, 4.5), 0.5, false, true);
          this.proSec('pega0', 0.3);
        } else {
          this.sample('ignite', 0.42, 1.08, 0, 0.3, fxPan(1), 0, 0, 0, false, true);
          this.sample('crackle', 0.154, 1.05, 0.2, 0.2, fxPan(1), 0, rand(0, 4.5), 0.45, false, true);
          this.proSec('pega1', 0, true);
        }
        break;
      // um quadro começou: a frase dele (a anterior solta o que ainda tinha). Se o jogador pulou a chegada, os dois fogos pegam aqui
      case 'quadro':
        if (n === 0 && !this.proPegou) {
          this.proPegou = true;
          this.sample('ignite', 0.49, 1, 0, 0.3, fxPan(0), 0, 0, 0, false, true);
          this.sample('ignite', 0.35, 1.06, 0.12, 0.3, fxPan(1), 0, 0, 0, false, true);
        }
        this.proSec(`q${Math.max(0, Math.min(7, n))}` as ProSecao, 0.8);
        break;
      // o vento: a rajada leve (a chama deita e volta) e a forte, que fica (o laço do vento segue o desenho em `prologoCena`)
      case 'vento':
        this.sample('gust', 0.21, 1.25, 0, 0.2, -0.3, 2400, 0, 0, false, true);
        this.sample('gust', 0.294, 1, 2.0, 0.25, 0.25, 6500, 0, 0, false, true);
        this.proSec('vento', 1.2);
        break;
      // o fogo apagou: a chama sugada e o chiado da brasa, e uma brasa que ainda estala
      case 'apaga':
        this.sample('burnout', 0.504, 1, 0, 0.3, fxPan(n), 0, 0, 0, false, true);
        this.sample('crackle', 0.07, 0.85, 0.55, 0.15, fxPan(n), 2500, rand(0, 4.5), 0.12, false, true);
        break;
      // o preto: tudo cala (o que ainda soava some em ~1 s); no preto, silêncio
      case 'escuro':
        this.proGate(0, 0.2);
        this.laneTo('pro', 0, 0.25);
        this.proCut(0.6);
        break;
      // pulou: desce rápido e limpo (o véu da tela leva 1,1 s)
      case 'pular':
        this.proGate(0, 0.22);
        this.laneTo('pro', 0, 0.25);
        this.proCut(0.5);
        break;
    }
  }

  // (DESIGN.md §261) OS SONS DE DENTRO DO FILME, pelo nome (ui/conto/prologovivo.ts, `sons`). Baixos: a música manda (o Pedro, 20/12); só o golpe
  // da estrela passa por cima dela
  proFx(nome: string) {
    if (!this.proOn || !this.ac || this.mode === 2) return;
    if (this.contoN && this.contoFx(nome)) return;
    const s = (n: string, vol: number, rate = 1, delay = 0, verb = 0.2, pan = 0, lp = 0, dur = 0, off = 0) => {
      const h = this.sample(n, vol, rate, delay, verb, pan, lp, off, dur, false, true);
      if (h && this.contoN) this.contoV.push({ nome, ...h, t: this.ac!.currentTime + delay });
    };
    const r = rand(0.95, 1.06);
    switch (nome) {
      case 'sino': s('sino', 0.13, 1, 0, 0.6, -0.4, 3200); break;
      case 'sinoSolto': [0, 0.42, 0.95, 1.7].forEach((t, i) => s('sino', 0.19 - i * 0.035, 1 + i * 0.004, t, 0.7, -0.35, 4200)); break;
      case 'passos': for (let i = 0; i < 6; i++) s(i % 2 ? 'step_stone_l' : 'step_stone_r', 0.07, rand(0.95, 1.1), i * 0.36, 0.2, -0.3 + i * 0.1, 3000); break;
      case 'tigela': s('bounce4', 0.05, 2.1 * r, 0, 0.15, rand(-0.4, 0.4), 5200); break;
      case 'arrasta': s('step_rubble_l', 0.13, 0.9, 0, 0.15, -0.45); s('step_rubble_r', 0.13, 0.85, 0.5, 0.15, 0.45); s('step_rubble_l', 0.09, 0.95, 1.0, 0.15, -0.45); break;
      case 'balao': s('put1', 0.15, 1.5 * r, 0, 0.12, 0, 5200); s('chalk1', 0.05, 1.1 * r, 0.05, 0.1, 0, 7000, 0.12, 0.1); break;
      case 'balaoG': s('put2', 0.24, 1.0, 0, 0.25, 0, 5200); s('put1', 0.14, 1.3, 0.02, 0.15, 0, 6000); break;
      case 'sacode': for (let i = 0; i < 8; i++) s(i % 2 ? 'bounce3' : 'bounce4', 0.07 + i * 0.012, 1.25 + (i % 3) * 0.1, i * 0.165, 0.12, i % 2 ? 0.08 : -0.08, 5200, 0.12); break;
      case 'sacode1': for (let i = 0; i < 3; i++) s(i % 2 ? 'bounce3' : 'bounce4', 0.13 - i * 0.03, 1.25, i * 0.17, 0.12, 0, 5200, 0.12); break;
      case 'joga': s('throw1', 0.34, 0.95, 0, 0.25); break;
      case 'gira': s('throw2', 0.16, 0.55, 0, 0.5, 0, 2600); s('gust', 0.07, 1.5, 0, 0.4, 0, 1800, 2.4); break;
      case 'bate1': s('bounce1', 0.55, 0.85, 0, 0.35, -0.1); s('boom', 0.14, 1.5, 0, 0.3, 0, 500); break;
      case 'bate2': s('bounce2', 0.36, 0.92, 0, 0.3, -0.05); break;
      case 'bate3': s('bounce3', 0.26, 0.95, 0, 0.3); break;
      case 'bate4': s('bounce4', 0.18, 1, 0, 0.3); s('roll', 0.14, 1.1, 0.04, 0.2, 0, 4200, 0.5); break;
      case 'um': s('gem1', 0.07, 0.8, 0, 0.8); break;
      case 'brilho': s('gem2', 0.05, 1.4, 0, 0.9, -0.5); break;
      case 'cometa': s('gust', 0.42, 0.8, 0, 0.3, -0.3, 5200, 2.6); s('throw2', 0.18, 0.45, 0, 0.5, 0.2, 1800); break;
      case 'jarro': s('bounce2', 0.26, 1.7, 0, 0.3, 0.1); s('step_rubble_r', 0.28, 1.4, 0.03, 0.25, 0.15); s('bounce4', 0.12, 2.0, 0.16, 0.2, 0.25); break;
      case 'cai': s('gust', 0.42, 1.35, 0, 0.3, -0.3, 0, 1.4); s('throw1', 0.2, 0.55, 0.1, 0.4, 0, 2400); break;
      case 'golpe':
        s('boom', 0.95, 0.85, 0, 0.6); s('boom', 0.6, 0.55, 0.03, 0.7, 0, 420); s('gong', 0.3, 0.6, 0, 0.8, 0, 2200); s('bounce1', 0.7, 0.4, 0, 0.5);
        s('stone_fall', 0.6, 0.8, 0.12, 0.5, -0.3); s('stone_fall', 0.42, 1.05, 0.5, 0.5, 0.35); s('gust', 0.3, 0.7, 0.1, 0.4, 0, 3200, 2.6);
        break;
      case 'racha': s('settle', 0.46, 1.1, 0, 0.4, -0.2); s('casa_risco', 0.24, 0.8, 0.05, 0.4, 0.2, 3800); break;
      case 'racha2': s('settle', 0.38, 0.8, 0, 0.45, 0.25); s('stone_fall', 0.3, 0.9, 0.2, 0.4, -0.2, 3600); break;
      case 'frio': s('gem1', 0.055, 0.55, 0, 0.95, 0.1); s('gem2', 0.035, 0.7, 0.5, 0.95, -0.2); break;
      case 'onda': s('gust', 0.55, 0.72, 0, 0.35, 0.1, 4200, 3); s('step_rubble_l', 0.18, 0.7, 0.5, 0.3, -0.4); s('stone_fall', 0.2, 0.75, 0.9, 0.5, 0.2, 1500); break;
      case 'ondaPassa': s('gust', 0.6, 0.95, 0, 0.3, 0, 7000, 1.8); s('step_rubble_l', 0.2, 1.1, 0.05, 0.2, -0.5); s('step_rubble_r', 0.2, 1.0, 0.18, 0.2, 0.5); s('boom', 0.22, 0.9, 0, 0.3, 0, 300); break;
      case 'corda': s('rope_snap', 0.75, 1.1, 0, 0.3); s('throw1', 0.16, 1.5, 0.02, 0.2); break;
      case 'tombo': s('step_rubble_l', 0.3, 0.6, 0, 0.25, -0.45); s('bounce1', 0.22, 0.55, 0, 0.2, -0.45, 900); s('step_rubble_r', 0.3, 0.62, 0.05, 0.25, 0.45); s('bounce1', 0.22, 0.6, 0.05, 0.2, 0.45, 900); break;
      case 'foge': for (let i = 0; i < 9; i++) s('bounce4', 0.13 - i * 0.012, 0.9 + (i % 2) * 0.12, i * 0.105 + (i % 2) * 0.03, 0.2, 0.1 + i * 0.09, 3400, 0.14); break;
      case 'corre': for (let i = 0; i < 12; i++) s(i % 2 ? 'step_wet_l' : 'step_wet_r', 0.1, rand(1, 1.2), i * 0.21, 0.25, i % 2 ? 0.55 - i * 0.03 : -0.5 + i * 0.03, 4200); break;
      // (a chuva é a água que corre das salas, mais aguda e em camadas; o trovão, a pancada de sempre, grave e longe)
      case 'trovao': s('boom', 0.5, 0.42, 0, 0.9, -0.3, 260); s('boom', 0.34, 0.34, 0.55, 0.95, 0.35, 200); break;
      case 'chuva': s('agua_corre', 0.13, 1.7, 0, 0.3, -0.5, 7000, 4.6); s('agua_corre', 0.12, 1.45, 0.5, 0.3, 0.5, 6000, 4.2, 1); for (let i = 0; i < 9; i++) s('drip2', 0.12, rand(1.1, 1.5), 0.1 + i * 0.36, 0.4, rand(-0.8, 0.8), 5200, 0.5, DRIPS2[i % DRIPS2.length]); break;
      case 'chuvaPerto': s('agua_corre', 0.09, 1.55, 0, 0.35, -0.6, 3600, 10); s('agua_corre', 0.09, 1.3, 0, 0.35, 0.6, 3000, 10, 1); break;
      case 'pingo': s('drip2', 0.34, rand(0.95, 1.3), 0, 0.35, rand(-0.35, 0.35), 5200, 0.55, DRIPS2[Math.floor(rand(0, DRIPS2.length - 0.01))]); break;
      case 'lava': s('agua_corre', 0.2, 1.2, 0, 0.45, -0.25, 3800, 3.4, 0.5); s('agua_corre', 0.16, 0.95, 0.3, 0.45, 0.3, 3000, 3.2, 3); break;
      case 'chuvaFim': s('agua_corre', 0.1, 1.6, 0, 0.35, 0.2, 5200, 3.6); break;
      case 'some': s('erase', 0.13, 0.75 * r, 0, 0.45, rand(-0.3, 0.3), 3600, 0.7); break;
      case 'desaba': s('stone_fall', 0.24, 0.85 * r, 0, 0.5, rand(-0.6, 0.6), 2600); break;
      case 'badalo': s('sino_preso', 0.22, 0.9, 0, 0.5, -0.3); s('bounce1', 0.2, 1.5, 0.28, 0.4, -0.3); break;
      case 'apagaVela': s('burnout', 0.3, 1.1, 0, 0.3, 0.15); break;
      case 'vaiEmbora': s('throw1', 0.22, 0.6, 0, 0.5, 0, 3200); s('gust', 0.3, 1.1, 0, 0.5, 0.2, 3000, 2); break;
      case 'cochicho': for (let i = 0; i < 12; i++) s('erase', rand(0.025, 0.05), rand(1.6, 2.3), i * 0.17 + rand(0, 0.08), 0.35, rand(-0.7, 0.7), 5200, rand(0.07, 0.16), rand(0, 0.4)); break;
      case 'pegaDado': s('catch', 0.24, 0.9, 0, 0.2, 0.1); break;
      case 'coracao': s('boom', 0.2, 1.7, 0, 0.15, 0, 170, 0.3); s('boom', 0.14, 1.6, 0.26, 0.15, 0, 150, 0.3); break;
      case 'poe': s('bounce3', 0.26, 0.75, 0, 0.35); s('put2', 0.12, 0.8, 0.02, 0.2, 0, 3200); break;
      case 'vento': s('gust', 0.24, 0.85, 0, 0.4, -0.2, 2600, 3); break;
      case 'abre': s('boom', 0.5, 0.75, 0, 0.5, 0, 900); s('heavy_drag', 0.3, 0.8, 0, 0.35, 0, 2600, 0.9); s('stone_fall', 0.42, 0.85, 0.1, 0.5); break;
      case 'queda': s('gust', 0.5, 0.62, 0, 0.5, 0, 2400, 4.5); s('stone_fall', 0.2, 0.7, 0.4, 0.8, 0.2, 1800); break;
    }
  }

  // o mural a cada quadro: o fogo dos dois braseiros (o laço da chama e os estalos de cada um, do lado dele), o vento e o giz
  // ── A VIAGEM ENTRE AS METADES DO MUNDO (DESIGN.md §239, «Os sons da viagem»; engine/viagem.ts) ─────────────
  // O motor chama `viagem(evento)` nos momentos da sequência: 'parte' (ele entra no corredor da boca do poço), 'grade' (a grade da cabine: a 1ª
  // vez DESCE e fecha; a 2ª, no fundo, SOBE), 'tranco' (a cabine pega o peso), 'desce' (a descida começa), 'para' (o aparelho lento: a cabine para
  // no meio do poço), 'segue' (volta a descer) e 'chega' (o fundo). E `viagemCena(k, vel)` a cada quadro: k = quanto a cabine já desceu (0 = o chão
  // de cima .. 1 = o fundo) e vel = a velocidade dela (0..1, 1 = a maior da descida). O SOM ACOMPANHA A ALTURA: em cima o quarto seco da Casa (o
  // ambiente de sempre da sala de onde saiu); no meio a ÁGUA (ouvida antes de vista: primeiro abafada, atrás da rocha, depois aberta: a água
  // escorrendo, um filete correndo e as gotas com o eco do poço; e, por baixo, o rio grande lá no fundo); embaixo a CAVERNA (o vento grave e a cauda
  // longa e fria de um lugar enorme: o templo antigo). Por cima disso, a MÁQUINA lá em cima (o tambor, a engrenagem, a roldana, a corrente),
  // cada vez mais longe e abafada, no passo da cabine; o ar do poço passando (mais forte quanto mais depressa); as sapatas da cabine raspando na
  // guia e a gaiola rangendo de leve, sempre nos mesmos pontos do caminho. A MÚSICA cala na partida e volta depois da chegada (o motor a chama).
  // Tudo pelo canal dos efeitos (o volume de efeitos das Configurações); só o ambiente do mundo (o vento, o ar, as gotas da sala) dá lugar ao da
  // viagem enquanto ela dura e volta na chegada.
  private vg: null | {
    fase: 'corredor' | 'fecha' | 'desce' | 'parada' | 'fundo' | 'sai';
    k: number;
    vel: number;
    at: number; // (a última `viagemCena`)
    grades: number;
    creak: number; // (o próximo rangido da gaiola, em VG_CREAK)
    nextDrip: number;
    dripN: number;
    nextForce: number;
    forceN: number;
    sai: number; // (quando a grade subiu no fundo: o ambiente da chegada assume daqui)
  } = null;
  private vgL: Record<'maq' | 'guia' | 'ar' | 'agua' | 'filete' | 'rio' | 'cav', LazyLoop | null> | null = null;
  private vgAmb = 0; // 0..1: quanto a viagem tomou o lugar do ambiente do mundo
  private vgVel = 0;
  private vgParAt = 0;
  viagem(ev: string) {
    this.dbg(`viagem:${ev}`);
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    if (ev === 'parte') {
      this.vgEnd();
      this.vg = { fase: 'corredor', k: 0, vel: 0, at: now, grades: 0, creak: 0, nextDrip: 0, dripN: 0, nextForce: 0, forceN: 0, sai: 0 };
      this.vgVel = 0;
      this.vgLoops();
      // a música cala (some em ~3 s) e espera: quem a chama de volta é o motor, depois da chegada
      if (this.gm.st === 'play' || this.gm.st === 'fade') this.laneTo('game', 0, 1.0);
      this.gm.st = 'rest';
      this.gm.until = Infinity;
      this.l2 = null;
      // lá na frente, a cabine pendurada range uma vez no gancho (longe, na boca do poço)
      if (this.mode !== 2) this.sample('c2_iron', 0.07, 1.15, 0.9, 0.7, 0, 1600, IRONS[1][0], IRONS[1][1], true);
      return;
    }
    const vg = this.vg;
    if (!vg) return;
    const on = this.mode !== 2;
    switch (ev) {
      case 'grade':
        vg.grades++;
        this.duckUntil = Math.max(this.duckUntil, now + 1.8);
        if (vg.grades === 1) {
          // a grade DESCE: a trava solta, ela corre pesada na guia e BATE na soleira (~1,1 s, quando a arte fecha)
          vg.fase = 'fecha';
          if (on) this.trecho('vg_grade', 0.66, 1, 0, 0.35, 0, 0, 0, 2.15);
        } else {
          // no fundo, ela SOBE (a corrente puxa) e encosta no batente de cima; daqui o ambiente da chegada assume
          vg.fase = 'sai';
          vg.sai = now;
          if (on) this.trecho('vg_grade', 0.62, 1, 0, 0.5, 0, 0, VG_ABRE, 1.75);
        }
        break;
      case 'tranco':
        // a cabine pega o peso: o freio lá em cima, a folga, a corrente esticando, o ferro gemendo; e o poço inteiro responde, grave
        if (on) {
          this.sample('vg_tranco', 0.85, 1, 0, 0.4);
          this.sample('boom', 0.14, 0.9, 0.1, 0.6, 0, 300, 0, 0, true);
        }
        break;
      case 'desce':
        vg.fase = 'desce';
        break;
      case 'para':
        // o aparelho lento: o freio morde, o tranco forte, as correntes balançando; a máquina fica forçando até 'segue'
        vg.fase = 'parada';
        vg.nextForce = now + 1.1;
        vg.forceN = 0;
        this.duckUntil = Math.max(this.duckUntil, now + 1.6);
        if (on) {
          this.sample('vg_para', 0.95, 1, 0, 0.45);
          this.sample('boom', 0.2, 0.85, 0.05, 0.7, 0, 320, 0, 0, true);
        }
        break;
      case 'segue':
        // solta de novo: o mesmo tranco, mais leve
        vg.fase = 'desce';
        if (on) this.sample('vg_tranco', 0.55, 1.06, 0, 0.45);
        break;
      case 'chega':
        // o fundo: a cabine assenta nos batentes e balança curto; o eco grande da caverna devolve o baque
        vg.fase = 'fundo';
        this.duckUntil = Math.max(this.duckUntil, now + 1.4);
        if (on) {
          this.sample('vg_chega', 0.8, 1, 0, 0.55);
          this.sample('boom', 0.16, 0.95, 0.04, 0.9, 0, 360, 0, 0, true);
        }
        break;
    }
  }
  // (a cada quadro, durante a viagem) a altura da cabine (0..1) e a velocidade dela (0..1)
  viagemCena(k: number, vel: number) {
    const vg = this.vg;
    if (!vg || !this.ac) return;
    vg.k = Math.max(0, Math.min(1, k));
    vg.vel = Math.max(0, Math.min(1, vel));
    vg.at = this.ac.currentTime;
  }
  // os laços da viagem: nascem na partida (as gravações já decodificadas) e morrem no fim (`vgEnd`); a máquina e a guia vão para a sala do mundo
  // (o eco do poço), a água e o rio também; a caverna já é o lugar, e vai pouco
  private vgLoops() {
    const ac = this.ctx;
    if (!ac || !this.space) return;
    const mk = (name: string, o: ConstructorParameters<typeof LazyLoop>[3]) => {
      const b = this.buf.get(name);
      return b ? new LazyLoop(ac, b, this.bus, o) : null;
    };
    this.vgL = {
      maq: mk('vg_maquina', { lp: 2600, verb: [this.space, 0.5] }),
      guia: mk('lift_run', { lp: 1300, verb: [this.space, 0.3] }),
      ar: mk('wind', { lp: 500, verb: [this.space, 0.2] }),
      agua: mk('c2_trickle', { lp: 500, pan: true, verb: [this.space, 0.45] }),
      filete: mk('agua_corre', { lp: 2800, pan: true, verb: [this.space, 0.45] }),
      rio: mk('c2_air', { lp: 340 }),
      cav: mk('vg_caverna', { lp: 600, verb: [this.space, 0.15] }),
    };
    this.vgL.agua?.pan?.pan.setValueAtTime(-0.4, 0);
    this.vgL.filete?.pan?.pan.setValueAtTime(0.35, 0);
  }
  private vgEnd() {
    const ac = this.ac;
    if (ac && this.vgL) for (const L of Object.values(this.vgL)) L?.kill(ac.currentTime, ac.currentTime + 0.6);
    this.vgL = null;
    this.vg = null;
    this.vgAmb = 0;
  }
  // a sala do mundo durante a viagem (o tamanho, o eco do poço e o brilho da cauda), pela altura; null = a da sala, como sempre
  private vgSpace(): null | { size: number; shaft: number; shaftT: number; lp: number } {
    const vg = this.vg;
    if (!vg || vg.fase === 'corredor' || vg.fase === 'sai') return null;
    const k = vg.k;
    return {
      size: 0.3 + 0.25 * sstep(0, 0.5, k) + 0.45 * sstep(0.55, 1, k), // (a cabine fechada no poço estreito .. a caverna enorme)
      shaft: 0.3 * sstep(0.04, 0.3, k) * (1 - 0.6 * sstep(0.7, 1, k)), // (o eco das paredes do poço, curto e abafado)
      shaftT: 0.07 + 0.05 * k,
      lp: 7500 - 3700 * sstep(0.15, 0.5, k), // (a rocha molhada abafa o agudo do eco, e a caverna continua escura)
    };
  }
  // (do `ambientTick`) a viagem andando: os laços seguem a altura e a velocidade, os rangidos e as gotas, a máquina forçando na parada, e o fim
  private vgTick(dt: number, now: number) {
    const vg = this.vg;
    if (!vg) return;
    // (a viagem foi cortada sem chegar: um jogo carregado no meio, por exemplo. Na pausa o relógio do motor para, e o do som não)
    if (vg.fase !== 'sai' && !this.amb.paused && now - vg.at > 3) {
      this.vgEnd();
      return;
    }
    const k = vg.k;
    this.vgVel += (vg.vel - this.vgVel) * Math.min(1, dt * 5);
    const v = this.vgVel;
    const sai = vg.fase === 'sai' ? sstep(vg.sai + 0.8, vg.sai + 5, now) : 0; // (0 .. 1: o ambiente da chegada assumindo)
    // quanto o ambiente do mundo dá lugar: nada no corredor, um pouco com a grade fechando, tudo dali para baixo (a 1/5 da descida)
    const want = vg.fase === 'corredor' ? 0 : vg.fase === 'fecha' ? 0.3 : vg.fase === 'sai' ? 1 - sai : Math.max(0.3, sstep(0, 0.2, k));
    this.vgAmb += (want - this.vgAmb) * Math.min(1, dt * 1.5);
    if (vg.fase === 'sai' && now - vg.sai > 9) {
      this.vgEnd();
      return;
    }
    const L = this.vgL;
    const on = this.mode !== 2 && this.loaded > 0;
    const P = this.amb.paused ? 0.45 : 1;
    // a MÁQUINA FORÇANDO na parada: a cada ~1,2 s o tambor tenta (o laço mais lento e mais alto um instante) e o ferro geme lá em cima
    if (vg.fase === 'parada' && now >= vg.nextForce) {
      vg.forceN++;
      if (on && L?.maq?.playing) {
        const r = L.maq;
        r.set(0.42 * (1 - 0.45 * k) * P, now, 0.15, 0.66);
        r.set(0.3 * (1 - 0.45 * k) * P, now + 0.55, 0.3, 0.55);
      }
      if (on) this.sample('c2_iron', 0.11, vg.forceN % 2 ? 0.92 : 0.82, 0.05, 0.6, vg.forceN % 2 ? 0.2 : -0.2, 1500, IRONS[vg.forceN % 2][0], IRONS[vg.forceN % 2][1], true);
      vg.nextForce = now + 1.25;
    }
    // a gaiola range de leve, sempre nos mesmos pontos do caminho (os dois rangidos de ferro em rodízio, menores e mais perto que os de longe)
    if ((vg.fase === 'desce' || vg.fase === 'parada') && vg.creak < VG_CREAK.length && k >= VG_CREAK[vg.creak]) {
      const i = vg.creak++;
      if (on) this.sample('c2_iron', 0.075, i % 2 ? 1.4 : 1.25, 0, 0.35, i % 2 ? 0.25 : -0.25, 2600, IRONS[i % 2][0], IRONS[i % 2][1]);
    }
    // as gotas: da rocha molhada do meio para baixo, espaçadas, com o eco do poço (mais para o fundo, gotas grandes e a cauda longa)
    const wet = sstep(0.15, 0.4, k) * (1 - 0.5 * sstep(0.85, 1, k)) * (vg.fase === 'sai' ? 1 - sai : 1);
    if (now >= vg.nextDrip) {
      if (on && wet > 0.05 && vg.fase !== 'corredor' && vg.fase !== 'fecha') {
        const big = k > 0.5 && vg.dripN % 3 === 2;
        vg.dripN++;
        if (big) this.sample('drip2', 0.2 * wet * P, rand(0.82, 0.98), 0, 0.85, rand(-0.7, 0.7), 0, pick(DRIPS2), 0.66, k > 0.65);
        else this.sample('drip', 0.24 * wet * P, rand(0.88, 1.08), 0, 0.75, rand(-0.7, 0.7), 0, pick(DRIPS), 0.55, k > 0.65);
      }
      vg.nextDrip = now + rand(0.45, 1.5) / Math.max(0.35, wet);
    }
    // (os volumes e filtros dos laços mudam ~20 vezes por segundo)
    if (!L || now < this.vgParAt) return;
    this.vgParAt = now + 0.05;
    const g = (x: number) => (on ? x * P : 0);
    const down = vg.fase === 'desce';
    const out = 1 - sai; // (na chegada, o poço some)
    // a máquina: só anda com a cabine; cada vez mais longe (mais baixa e abafada); na parada, quem manda é o «forçando» lá de cima
    if (L.maq && vg.fase !== 'parada') {
      L.maq.set(g(down ? 0.3 * (0.3 + 0.7 * v) * (1 - 0.45 * k) : 0), now, down ? 0.12 : 0.25, 0.7 + 0.32 * v);
      L.maq.lp.frequency.setTargetAtTime(2600 - 1700 * k, now, 0.3);
    } else if (L.maq) L.maq.lp.frequency.setTargetAtTime(1900 - 1200 * k, now, 0.3);
    // as sapatas da cabine raspando na guia (o elevador de pedra, abafado): só andando
    L.guia?.set(g(down ? 0.15 * Math.pow(v, 0.8) : 0), now, 0.12, 0.7 + 0.3 * v);
    // o ar do poço: um fio parado, que cresce e clareia com a velocidade
    if (L.ar) {
      L.ar.set(g((vg.fase === 'corredor' ? 0.03 : 0.04 + 0.2 * Math.pow(v, 1.2)) * out), now, 0.25, 0.8 + 0.15 * v);
      L.ar.lp.frequency.setTargetAtTime(350 + 1500 * v, now, 0.3);
    }
    // a ÁGUA: ouvida antes de vista (atrás da rocha, só o grave) e depois aberta, de um lado; o filete correndo na parede, do outro, no meio do caminho
    const w = sstep(0.1, 0.4, k) * (1 - sstep(0.72, 0.95, k)) * out;
    if (L.agua) {
      L.agua.set(g(0.3 * w), now, 0.4);
      L.agua.lp.frequency.setTargetAtTime(450 + 4200 * sstep(0.25, 0.5, k), now, 0.4);
    }
    L.filete?.set(g(0.2 * sstep(0.3, 0.48, k) * (1 - sstep(0.6, 0.8, k)) * out), now, 0.4);
    // o rio grande lá no fundo (só o grave) e a CAVERNA: entram de baixo; a caverna fica mais um pouco na chegada
    L.rio?.set(g(0.14 * sstep(0.4, 1, k) * out), now, 0.8);
    if (L.cav) {
      const c = sstep(0.55, 1, k) * (vg.fase === 'sai' ? 1 - sstep(vg.sai + 2, vg.sai + 8, now) : 1);
      L.cav.set(g(0.34 * c), now, 0.6);
      L.cav.lp.frequency.setTargetAtTime(500 + 3000 * c, now, 0.6);
    }
  }
  prologoCena(c: ProCena) {
    const ac = this.ac;
    if (!this.proOn || !ac || this.mode === 2 || this.proFase === 'escuro' || this.proFase === 'pular') return;
    const now = ac.currentTime;
    this.proLoops();
    if (this.proPend && PRO_INST.every((n) => this.inst[n])) this.proSec(this.proPend, 0.3, true);
    if (this.contoN) {
      if (this.contoPend && CONTO_INST.every((n) => this.inst[n])) this.contoDeixa(this.contoPend, true);
      if (this.proFase === 'quadro' && c.fogo[0] > 0) this.contoVolta();
      // o giz da parede parou: o desenho está crescendo, e o dia chega
      if (c.giz?.on) this.contoGizAt = now;
      else if (this.contoGizAt && this.proQ < 0 && now - this.contoGizAt > 0.2) {
        this.contoGizAt = 0;
        this.contoDeixa('abre');
        if (this.contoN === 2) this.contoFx('c2abre'); // (o que ele riscou é água, e ela corre)
      }
    }
    // (os volumes e filtros do fogo e do vento mudam ~20 vezes por segundo, não a cada quadro: menos trabalho para o celular)
    const par = now >= this.proParamAt;
    if (par) this.proParamAt = now + 0.05;
    for (let k = 0; k < 2; k++) {
      const lv = Math.max(0, c.fogo[k] ?? 0);
      const L = this.proFire[k];
      // (baixo: o crepitar fica atrás do giz e da música; no susto do «pega», acima de 1, ruge um instante)
      if (L && par) {
        L.set((this.contoN ? 0.16 : 0.27) * Math.pow(Math.min(1.4, lv), 1.3), now, this.contoN ? 0.5 : 0.05); // (no conto, mais baixo, e vem e vai devagar)
        L.lp.frequency.setTargetAtTime(900 + 3200 * Math.min(1, lv), now, 0.08);
      }
      if (lv > 0.15 && now >= this.proCrk[k]) {
        const crk = this.buf.get('crackle');
        const l1 = Math.min(1, lv);
        if (crk) {
          const dur = rand(0.05, 0.16);
          this.sample('crackle', 0.07 * l1 * rand(0.5, 1), rand(0.9, 1.2), 0, 0.12, k ? 0.72 : -0.72, 2000 + 5000 * l1, rand(0, crk.duration - dur - 0.02), dur, false, true);
        }
        this.proCrk[k] = now + rand(0.25, 0.9) / Math.max(0.3, l1);
      }
    }
    if (this.proWind && par) {
      const v = Math.max(0, Math.min(1, c.vento));
      this.proWind.set(0.28 * Math.pow(v, 1.2), now, 0.12);
      this.proWind.lp.frequency.setTargetAtTime(450 + 4200 * v * v, now, 0.15);
    }
    if (this.contoN === 5) {
      // (a 5ª história abre sem música nenhuma: quatro toques secos, um por risco do banco, no giz macio dela)
      const on = !!c.giz?.on;
      if (on && !this.gizLigado5) {
        this.sample('chalk1', 0.3, 0.8, 0, 0.3, 0, 2900, 0.3, 0.11, false, true);
        this.sample('pro_giz', 0.26, 0.72, 0.01, 0.3, 0, 1700, 0.7, 0.2, false, true);
      }
      this.gizLigado5 = on;
      return;
    }
    this.proGizTick(c.giz, now);
  }
  private gizLigado5 = false;

  // o GIZ: um laço de giz na pedra que liga enquanto a ponta anda (e cala no levantar), do lado em que ela está, um pouco mais agudo nos traços
  // de pé (a mão empurra o giz de outro jeito); cada traço novo é o giz encostando (um grão curto), cada ponto (as estrelas) uma batida; cada
  // glifo da legenda, um toque menor; a dissolução, o giz esfregado (a borracha, bem baixo). Um pulo (o quadro terminou de uma vez) não vira
  // rajada de toques
  private proGizTick(g: ProGiz | null, now: number) {
    const L = this.proGiz;
    const last = this.proGizLast;
    this.proGizLast = g;
    if (!g) {
      if (last) L?.set(0, now, 0.03);
      return;
    }
    const same = !!last && last.f === g.f;
    // (o laço do giz muda quando a ponta para ou volta a andar, e no máximo ~20 vezes por segundo enquanto anda: o lado e a altura)
    if (L && (g.on !== !!last?.on || now >= this.proGizParAt)) {
      this.proGizParAt = now + 0.05;
      if (g.on) {
        const dx = same && last ? g.x - last.x : 0;
        const dy = same && last ? (g.y - last.y) * 0.56 : 0; // (a tela é mais larga que alta)
        const m = Math.abs(dx) + Math.abs(dy);
        if (m > 1e-4) this.proGizRate += (0.9 + 0.2 * (Math.abs(dy) / m) - this.proGizRate) * 0.25;
        L.set(0.13, now, 0.015, this.proGizRate);
        L.pan?.pan.setTargetAtTime(Math.max(-0.8, Math.min(0.8, (g.x - 0.5) * 1.3)), now, 0.05);
      } else L.set(0, now, 0.025);
    }
    if (!same || !last) return;
    const pan = Math.max(-0.8, Math.min(0.8, (g.x - 0.5) * 1.3));
    const grain = (vol: number, dur: number, p: number, rate: number) => {
      const name = Math.random() < 0.5 ? 'chalk1' : 'chalk2';
      const b = this.buf.get(name);
      if (b) this.sample(name, vol, rate, 0, 0.12, p, 7000, rand(0.05, Math.max(0.06, b.duration - dur - 0.05)), dur, false, true);
    };
    const dd = g.dots - last.dots;
    const dn = g.n - last.n;
    if (dd > 0 && dd <= 3) {
      // a estrela: o giz bate na pedra
      grain(0.14, 0.045, pan, rand(0.95, 1.1));
      this.sample('bounce4', 0.035, 1.8, 0, 0.1, pan, 4000, 0, 0, false, true);
      this.proGizAt = now;
    } else if (dn > 0 && dn <= 3 && g.on && now - this.proGizAt > 0.09) {
      grain(0.07, 0.07, pan, rand(0.95, 1.08));
      this.proGizAt = now;
    }
    const dl = g.leg - last.leg;
    if (dl > 0 && dl <= 3) grain(0.06, 0.06, Math.max(-0.7, Math.min(0.7, (g.legX - 0.5) * 1.2)), rand(1.05, 1.2));
    if (g.wipe && !last.wipe) this.sample('erase', 0.06, 0.8, 0, 0.2, 0, 2600, 0, 0.75, false, true);
  }

  // os laços do prólogo: nascem quando ele começa (com as gravações já decodificadas) e morrem no fim (`kill`)
  private proLoops() {
    const ac = this.ctx;
    if (!ac || !this.proOut || !this.proVerb) return;
    const mk = (name: string, o: ConstructorParameters<typeof LazyLoop>[3]) => {
      const b = this.buf.get(name);
      return b ? new LazyLoop(ac, b, this.proOut!, o) : null;
    };
    if (this.proFire.length < 2) {
      const a = mk('fire', { lp: 3000, pan: true, verb: [this.proVerb, 0.15] });
      const b = mk('fire', { lp: 3000, pan: true, verb: [this.proVerb, 0.15] });
      if (a && b) {
        a.pan?.pan.setValueAtTime(-0.72, 0);
        b.pan?.pan.setValueAtTime(0.72, 0);
        this.proFire = [a, b];
      }
    }
    if (!this.proWind) this.proWind = mk('wind', { lp: 600, verb: [this.proVerb, 0.2] });
    if (!this.proGiz) this.proGiz = mk('pro_giz', { lp: 9000, pan: true, verb: [this.proVerb, 0.12] });
  }

  // uma seção da música do prólogo (musicPrologo.ts): as notas que a anterior ainda tinha somem em `release` s (as que não começaram nem começam);
  // `keep` = não solta a anterior (o 2º braseiro soma a quinta ao grave do 1º)
  private proSec(sec: ProSecao, release: number, keep = false) {
    const ac = this.ac;
    if (!ac) return;
    if (!keep) this.proCut(release);
    // (os instrumentos ainda chegando: a seção espera e entra assim que eles estiverem prontos, `prologoCena`)
    this.proPend = PRO_INST.every((n) => this.inst[n]) ? null : sec;
    if (this.proPend) return;
    const now = ac.currentTime;
    this.proNotes = this.proNotes.filter((h) => h.t > now - 12);
    const t0 = now + 0.03;
    for (const x of proPhrase(sec)) {
      const h = this.note(x.inst, x.midi, t0 + x.t, x.vol, { ...x.o, lane: 'pro' });
      if (h) this.proNotes.push(h);
    }
  }
  // solta as notas da música do prólogo: as que já soam somem em `release` s, as agendadas não tocam
  private proCut(release: number) {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    for (const h of this.proNotes) {
      try {
        if (h.t > now + 0.005) {
          h.g.gain.cancelScheduledValues(0);
          h.g.gain.setValueAtTime(0, 0);
          h.s.stop(h.t);
        } else {
          holdParam(h.g.gain, now);
          h.g.gain.setTargetAtTime(0.0001, now, Math.max(0.02, release / 3));
        }
      } catch {
        /* (já tinha acabado) */
      }
    }
    this.proNotes = [];
  }
  // a porta dos efeitos do prólogo (e da reverberação deles)
  private proGate(v: number, tc: number) {
    const ac = this.ac;
    if (!ac || !this.proOut || !this.proVerb) return;
    for (const p of [this.proOut.gain, this.proVerb.gain]) {
      holdParam(p, ac.currentTime);
      p.setTargetAtTime(v, ac.currentTime, tc);
    }
  }
  // o mundo (o canal dos efeitos do jogo e a reverberação dele): 0 = calado (o prólogo), 1 = como sempre
  private worldTo(k: number, tc: number) {
    this.worldK = k;
    const ac = this.ac;
    if (!ac || !this.space) return;
    const t = ac.currentTime;
    for (const [p, v] of [[this.bus.gain, 0.85 * (this.vol.sfx / 0.8) * k], [this.space.gain, k]] as [AudioParam, number][]) {
      holdParam(p, t);
      p.setTargetAtTime(v, t, tc);
    }
  }
  // durante o prólogo a música do jogo não entra (ela espera o fim dele)
  private proHold() {
    if (this.gm.st === 'play' || this.gm.st === 'fade') this.laneTo('game', 0, 0.4);
    this.gm.st = 'rest';
    this.gm.until = Infinity;
    this.l2 = null;
  }
  // (o som ligou no meio do prólogo) o mundo calado, a faixa aberta e a seção de agora, do começo
  private proLate() {
    this.proHold();
    this.worldTo(0, 0.05);
    this.proGate(this.proFase === 'escuro' || this.proFase === 'pular' ? 0 : 1, 0.02);
    if (this.proFase === 'escuro' || this.proFase === 'pular') return;
    this.echoTime(0.62);
    this.laneTo('pro', this.contoN ? CONTO_GAIN : PRO_GAIN, 0.3);
    if (this.contoN) {
      this.contoInst(true);
      if (this.proFase === 'quadro') this.contoDeixa(`q${this.proQ}`, true);
      return;
    }
    if (this.proFase === 'quadro' && this.proQ >= 0) this.proSec(`q${Math.min(7, this.proQ)}` as ProSecao, 0.3);
  }

  // ── ambiente: vento, o ar da sala, rajadas, gotas, estalos do fogo e a Casa respirando ──
  private ambientTick(dt: number, now: number) {
    const a = this.f7 ? this.f7.ar : this.amb; // (num final, a cena manda no ar)
    const on = this.mode !== 2 && this.loaded > 0;
    // o ambiente abre espaço para o que importa: pausa, porta, erro, o escuro (baixa por ~1,6 s)
    const mudo = now > this.corte[0] - 0.1 && now < this.corte[1];
    const duck = mudo ? 0 : (a.paused ? 0.45 : 1) * (now < this.duckUntil ? 0.5 : 1);
    // no SILÊNCIO da música (§79) o ambiente sobe ~2,5 dB, devagar: os passos, o vento, as gotas e o fogo ficam na frente
    const resting = this.mode === 0 && this.musicScene === 'game' && (this.gm.st === 'rest' || (this.gm.st === 'fade' && this.gm.faded));
    this.ambBoost += ((resting ? 1.33 : 1) - this.ambBoost) * Math.min(1, dt * 0.25);
    const boost = this.ambBoost;
    // vento: segue o lugar devagar (não "pula" ao virar uma esquina); perto da abertura, mais forte e mais claro
    this.windLevel += (a.wind - this.windLevel) * Math.min(1, dt * 0.9);
    const w = this.windLevel;
    // (§239) durante a viagem, o poço manda na sala (o tamanho, o eco, o brilho) e o ambiente do mundo dá lugar ao dela (`vw`: 1 = todo, 0 = nada)
    this.vgTick(dt, now);
    const vs = this.vgSpace();
    const vw = 1 - this.vgAmb;
    this.sizeLevel += ((vs ? vs.size : a.size) - this.sizeLevel) * Math.min(1, dt * 0.8);
    // o vento respira: um passeio lento entre 70% e 115% (volume e brilho), para o laço de 16 s nunca soar igual
    if (now >= this.windModAt) {
      this.windModTo = rand(0.7, 1.15);
      this.windModAt = now + rand(2.5, 6);
    }
    this.windMod += (this.windModTo - this.windMod) * Math.min(1, dt * 0.45);
    this.darkLevel += ((a.dark ?? 0) - this.darkLevel) * Math.min(1, dt * 6);
    // o QUARTO do capítulo (ambience.ts): de uma sala a outra de outro capítulo, a reverberação e o "ar" mudam devagar (~1,5 s)
    // (e o que a sala muda nele, `quarto`: o salão de 28 m tem a cauda longa, o eco do poço e as gotas lá do alto)
    if (a.quarto !== this.quartoKey || (a.chapter ?? 1) !== this.quartoCh) {
      this.quartoKey = a.quarto;
      this.quartoCh = a.chapter ?? 1;
      this.quartoQ = a.quarto ? { ...chapterRoom(a.chapter), ...a.quarto } : chapterRoom(a.chapter);
    }
    const Q = this.quartoQ;
    const qk = Math.min(1, dt * 0.7);
    this.qSize += (Q.sizeK - this.qSize) * qk;
    this.qNear += (Q.nearK - this.qNear) * qk;
    this.qTone += (Q.windTone - this.qTone) * qk;
    // (os volumes e filtros mudam só ~10 vezes por segundo: menos trabalho para o celular; as rampas suaves cobrem o resto)
    if (now >= this.paramAt) {
      this.paramAt = now + 0.1;
      const wm = this.windMod;
      if (this.windG) this.windG.gain.setTargetAtTime(on ? 0.38 * Math.pow(w, 1.3) * duck * boost * wm * vw : 0, now, 0.25);
      if (this.windLP) this.windLP.frequency.setTargetAtTime((350 + 4200 * w * w) * (0.8 + 0.3 * wm), now, 0.3);
      // o ar da sala: sempre um fio, um pouco mais presente nas salas grandes e onde venta
      if (this.toneG) this.toneG.gain.setTargetAtTime(on ? (0.06 + 0.05 * this.sizeLevel + 0.08 * w) * duck * (1 + (boost - 1) * 0.7) * (0.85 + 0.15 * wm) * this.qTone * vw : 0, mudo ? Math.max(now, this.corte[0]) : now, mudo ? 0.02 : 0.4);
      this.setSpace(this.sizeLevel);
      // o quarto do capítulo 2: o ar funda (um rio do outro lado da pedra, só o grave; mais presente nas salas grandes) e a água escorrendo
      // (um fio em toda a sala; perto de onde pinga, sobe, abre o agudo e vem do lado da gota). Nem um nem outro abaixa muito no "abrir
      // espaço": são o chão do som, graves ou baixos, e não cobrem porta, erro nem dado
      const amb = (1 + (boost - 1) * 0.7) * (a.paused ? 0.45 : 1) * vw;
      this.spaceLP?.frequency.setTargetAtTime(vs ? vs.lp : Q.verbLP, now, 0.8);
      this.shaftIn?.gain.setTargetAtTime(on ? (vs ? vs.shaft : (Q.shaft ?? 0)) : 0, now, 0.8);
      if (vs && this.shaftD) this.shaftD.delayTime.setTargetAtTime(vs.shaftT, now, 0.5);
      else if (Q.shaft && this.shaftD) this.shaftD.delayTime.setTargetAtTime(Q.shaftT ?? 0.165, now, 0.5);
      this.qAir?.set(on ? Q.air * (0.75 + 0.45 * this.sizeLevel) * amb * (now < this.duckUntil ? 0.8 : 1) : 0, now, 1.2);
      const near = Q.trickleNear * a.drip;
      this.qTrickle?.set(on ? (Q.trickle + near) * amb * (now < this.duckUntil ? 0.6 : 1) : 0, now, 0.8);
      if (this.qTrickle?.playing) {
        this.qTrickle.lp.frequency.setTargetAtTime(900 + 3800 * a.drip * a.drip, now, 0.5);
        this.qTrickle.pan?.pan.setTargetAtTime(a.dripPan * 0.6 * a.drip, now, 0.5);
      }
      this.mechTick(now);
      this.aguaTick(now);
      this.trilhaTick(now);
      this.entaoTick(now);
      this.c4Fontes(now, amb, on && !mudo);
      const fl = this.fireLevel;
      if (this.fireG) this.fireG.gain.setTargetAtTime(this.mode === 2 ? 0 : fl * 0.95 * duck * Math.sqrt(boost), now, 0.1);
      if (this.fireLP) this.fireLP.frequency.setTargetAtTime(900 + 6000 * fl * fl, now, 0.15);
      if (this.firePanN) this.firePanN.pan.setTargetAtTime(this.firePan * (1 - 0.5 * fl), now, 0.2); // bem perto, o fogo "abraça" (menos lateral)
      // o escuro: a música recua junto com a luz (e volta com ela)
      const dk = this.darkLevel < 0.002 ? 0 : this.darkLevel;
      if (this.musicBus && Math.abs(dk - this.darkApplied) > 0.01) {
        this.darkApplied = dk;
        this.applyMusic(0.12);
      }
    }
    if (!on || a.paused) return;
    // rajadas: só onde venta de verdade, de tempos em tempos, de um lado ou do outro
    if (now >= this.nextGust) {
      if (w > 0.22 && vw > 0.7) {
        this.sample('gust', 0.32 * Math.pow(w, 1.2) * boost, rand(0.85, 1.1), 0, 0, rand(-0.6, 0.6), 600 + 4500 * w * w);
        this.nextGust = now + rand(9, 22) / (w + 0.3);
      } else this.nextGust = now + rand(3, 6); // aqui não venta: olha de novo daqui a pouco (ao chegar num lugar aberto, a rajada não demora)
    }
    // gotas: espaçadas, com eco de pedra, do lado em que pingam; às vezes duas seguidas, às vezes uma lá longe (abafada, na sala longa)
    // No capítulo 2 a pedra toda é úmida (`dripBase`): pinga em qualquer canto, mais vezes lá longe, às vezes uma gota GRANDE em água funda
    // (drip2), e as gotas são um pouco mais baixas (mais pesadas)
    if (now >= this.nextDrip) {
      const here = a.drip >= Q.dripBase; // (uma gota de verdade, de um ponto da sala, ou só a umidade de fundo, de qualquer lado)
      const dl = Math.max(a.drip, Q.dripBase);
      if (dl > 0.02 && vw > 0.5) {
        const far = Math.random() < (here ? Q.dripFar : Q.dripFar + 0.25);
        const big = Math.random() < Q.bigDrips;
        const name = big ? 'drip2' : 'drip';
        const at = () => (big ? pick(DRIPS2) : pick(DRIPS));
        const len = big ? 0.66 : 0.55;
        const pan = here ? a.dripPan : rand(-0.8, 0.8);
        const [r0, r1] = Q.dripRate;
        if (far) this.sample(name, 0.13 * dl * boost, rand(r0 - 0.08, r1 - 0.17), 0, 0.9, rand(-0.8, 0.8), 2200, at(), len, true);
        else {
          this.sample(name, 0.3 * dl * boost * (big ? 0.8 : 1), rand(r0, r1), 0, 0.7, pan, 0, at(), len);
          if (Math.random() < 0.2) this.sample('drip', 0.13 * dl * boost, rand(r0 + 0.12, r1 + 0.08), rand(0.22, 0.5), 0.7, pan, 0, pick(DRIPS), 0.55);
        }
      }
      this.nextDrip = now + rand(Q.dripEvery[0], Q.dripEvery[1]);
    }
    // o FERRO e as CORRENTES lá longe (capítulo 2): de vez em quando, num momento calmo, uma grade velha range ou uma corrente corre numa
    // roldana em outra sala. Sempre longe (a sala longa, abafado), de um lado, e nunca o mesmo duas vezes seguidas
    if (now >= this.nextIron) {
      if (!Q.iron) this.nextIron = now + rand(12, 30);
      else if (a.calm && vw > 0.5 && !this.qChain?.playing && !this.qLift?.playing) {
        this.ironKind = (this.ironKind + 1 + (Math.random() < 0.35 ? 1 : 0)) % 3;
        const pan = rand(-0.8, 0.8);
        if (this.ironKind === 0) this.sample('c2_chain_far', 0.16 * boost, rand(0.85, 1.0), 0, 1, pan, 1500, 0, 0, true);
        else {
          const [o, d] = pick(IRONS);
          this.sample('c2_iron', 0.15 * boost, rand(0.85, 1.0), 0, 1, pan, 1400, o, d, true);
          if (this.ironKind === 2) this.sample('c2_chain_far', 0.09 * boost, 0.8, d + rand(0.8, 2), 1, -pan * 0.5, 1100, 0, 0, true);
        }
        this.nextIron = now + rand(Q.iron[0], Q.iron[1]) * (resting ? 0.8 : 1);
      } else this.nextIron = now + rand(6, 15);
    }
    // estalos do fogo (pedacinhos de gravações de fogo, ao acaso): mais e mais altos perto; longe, abafados
    const fl = this.fireLevel;
    if (now >= this.nextCrackle) {
      if (fl > 0.06) {
        const crk = this.buf.get('crackle');
        const dur = rand(0.06, 0.22);
        if (crk) this.sample('crackle', 0.32 * fl * rand(0.5, 1) * Math.sqrt(boost), rand(0.85, 1.2), 0, 0.12, this.firePan + rand(-0.15, 0.15), 1500 + 8000 * fl, rand(0, crk.duration - dur - 0.02), dur);
      }
      this.nextCrackle = now + rand(0.12, 0.7) / Math.max(0.25, fl);
    }
    // a Casa respira: um grave distante, pedra rangendo, pedrinhas caindo lá longe, um arrasto surdo. Raro (1 a 2,5 min; no silêncio da
    // música, 40 s a 1,5 min), só num momento calmo, e nunca duas vezes o mesmo seguido
    if (now >= this.nextBreath) {
      if ((a.chapter ?? 1) >= 6) this.nextBreath = now + 30; // (O Silêncio, docs/cap6/som.md: aqui a Casa não respira)
      else if (a.calm) {
        this.breathKind = (this.breathKind + 1 + Math.floor(Math.random() * 4)) % 5;
        const pan = rand(-0.7, 0.7);
        if (this.breathKind === 0) {
          // um grave que vem de longe: o tambor de tronco abafado e, por baixo, o violoncelo que cresce e some (um suspiro)
          this.sample('boom', 0.3, rand(0.85, 1.0), 0, 0.9, pan, 380, 0, 0, true);
          this.note('cello', pick([33, 36]), now + 0.1, 0.1, { fadeIn: 1.4, hold: 0.6, fadeOut: 1.6, verb: 0.9, pan: pan * 0.5, toMusic: false });
        } else if (this.breathKind === 1) this.sample('creak', 0.13, rand(0.8, 1.0), 0, 0.8, pan, 900, 0, 0, true);
        else if (this.breathKind === 2) {
          this.sample('boom', 0.2, 0.8, 0, 0.9, pan, 300, 0, 0, true);
          this.sample('creak', 0.09, 0.75, 1.1, 0.9, -pan, 700, 0, 0, true);
        } else if (this.breathKind === 3) {
          // pedrinhas e pó caindo em outra sala (a Casa assentando)
          this.sample('settle', 0.14, rand(0.8, 0.95), 0, 1, pan, 1800, 0, 0, true);
        } else {
          // um bloco arrastado lá longe, devagar, quase só o grave
          this.sample('rise', 0.16, 0.5, 0, 1, pan, 380, 0.2, 2.4, true);
        }
        this.nextBreath = now + (resting ? rand(40, 90) : rand(70, 150));
      } else this.nextBreath = now + rand(8, 20); // não era calmo: tenta de novo daqui a pouco
    }
  }

  // chamar todo quadro
  tick(dt: number) {
    const ac = this.ac;
    if (!ac) return;
    const now = ac.currentTime;
    this.fireLevel += ((this.f7 ? (this.f7.ar.fogo ?? 0) : this.fireTarget) - this.fireLevel) * Math.min(1, dt * 3);
    this.c4Tick();
    this.ambientTick(dt, now);
    if (this.mode !== 0) return;
    this.titleMusic(now);
    this.gameMusic(now);
    this.voltaTick(now);
    this.fim7Tick(now);
    this.escTick(now);
  }

  // ── O TEMA DO ESCRIVÃO (musicEscrivao.ts; docs/som_escrivao.md) ─────────
  // A sala chama `escrivao(modo)` a CADA QUADRO em que ele está à vista (ctx.temaEscrivao). A música do jogo recua em ~1,5 s e o tema entra; uns 0,7 s
  // depois da última chamada ele se desfaz (~1 s, a sala segura a cauda) e a música volta, mais devagar. Com o dado (ou ele) falando, ou um som que a
  // sala precisa que se ouça (porta, erro: `duckUntil`), o tema fica mais baixo; e os sons do jogo que já abrem espaço na música abrem nele também
  private escEm = -9; // a última chamada
  private escModo: ModoEscrivao = 'sala';
  private escOn = false;
  private escFim = -99; // quando ele sumiu
  private escI = 0; // o trecho, e quando começou
  private escIni = 0;
  private escNotas: Note2[] = [];
  private escK = 0;
  private escCh = 1;
  private escV = 0; // o volume pedido
  private escSoa: NoteHandle[] = []; // (as notas agendadas: as que ainda não soaram são tiradas quando ele some)
  escrivao(modo: ModoEscrivao) {
    if (!this.ac || this.f7) return; // (num final, a pergunta dela é dita pela música dele: music7.ts)
    this.escEm = this.ac.currentTime;
    this.escModo = modo;
  }
  private escRecua(k: number, tc: number, at = 0) {
    const now = this.ac!.currentTime;
    for (const g of this.escRecuo) {
      holdParam(g.gain, now);
      g.gain.setTargetAtTime(k, Math.max(now, at), tc);
    }
  }
  private escVol(v: number, tc: number) {
    if (Math.abs(v - this.escV) < 0.005) return;
    this.escV = v;
    this.laneTo('esc', v, tc);
  }
  private escTick(now: number) {
    if (this.amb.paused && this.escOn) this.escEm = now; // (com o menu aberto a sala não anda: ele não sumiu)
    const vista = now - this.escEm < 0.7 && this.musicScene === 'game' && !this.proOn;
    if (!vista) {
      if (!this.escOn) return;
      this.escOn = false;
      this.escFim = now;
      this.escVol(0, 0.45);
      this.escRecua(1, 1.2, now + 0.4);
      for (const q of this.escSoa) if (q.t > now + 0.05) q.s.stop(q.t); // (o que ia soar já não soa)
      this.escSoa = [];
      return;
    }
    if (!this.inst.harpsichord || !this.inst.contrabass) return;
    if (!this.escOn) {
      this.escOn = true;
      // (ele sumiu e voltou logo, ou o jogador saiu de vista e voltou: o tema segue do chão, sem dizer a pergunta outra vez)
      this.escI = now - this.escFim < 25 ? 3 : 0;
      this.escIni = now + 0.15;
      this.escCh = musicCh(this.amb.chapter ?? 1);
      this.escNotas = trechoEscrivao(this.escI, this.escModo, this.escCh);
      this.escK = 0;
      this.escRecua(0, 0.5);
    }
    const M = ESC_MODO[this.escModo];
    const abre = now < this.duckUntil ? 0.5 : this.amb.fala ? 0.55 : 1;
    const silencio = this.amb.chapter === 7 ? 0.48 : 1; // (na descida não há música nem quase som: o mesmo tema, mais longe ainda)
    this.escVol(ESC_GAIN * M.v * silencio * abre * (this.amb.paused ? 0.6 : 1), abre < 1 ? 0.12 : 0.6);
    if (this.escIni + ESC_TRECHO < now - 1) this.escIni = now + 0.2 - ESC_TRECHO; // (a música esteve desligada: segue daqui)
    // (as notas são agendadas só 0,6 s à frente: quando ele some, quase nada fica por tocar)
    for (;;) {
      while (this.escK < this.escNotas.length && this.escIni + this.escNotas[this.escK].t < now + 0.6) {
        const q = this.escNotas[this.escK++];
        const t = this.escIni + q.t;
        if (t < now - 0.3) continue;
        const h = this.note(q.inst, q.midi, Math.max(now, t), q.vol, { ...q.o, verb: (q.o.verb ?? 0) * M.verb, lane: 'esc' });
        if (h) this.escSoa.push(h);
      }
      if (now + 0.6 < this.escIni + ESC_TRECHO) break;
      this.escIni += ESC_TRECHO;
      this.escI++;
      this.escNotas = trechoEscrivao(this.escI, this.escModo, this.escCh);
      this.escK = 0;
      this.escSoa = this.escSoa.filter((h) => h.t > now - 5);
    }
  }

  // ── a música do jogo, em FRASES (DESIGN.md §79) ─────────────────────────
  // Uma frase = uma ou duas voltas da progressão (64 ou 128 s) e a coda (o Lá menor, que resolve e some): 1min20 a 2min30. Depois, um
  // silêncio de 45 s a 2 min (nas áreas livres, mais longo) em que o ambiente fica na frente; e a música volta devagar. Um puzzle resolvido
  // encerra a frase na hora (o resolvido respira) e o silêncio que vem é mais curto.
  private gameMusic(now: number) {
    // (§225, §242) os instrumentos de um capítulo ficam decodificados só enquanto a música dele pode tocar (a da sala, ou a frase que toca)
    if (this.real) this.ch2Inst(this.musicScene === 'game' ? musicCh(this.l2 ? this.phraseCh : (this.amb.chapter ?? 1)) : 0);
    if (this.musicScene !== 'game' || !this.inst.cello || this.inst.cello.bufs.size === 0) return;
    const g = this.gm;
    if (this.amb.semMusica || (this.amb.chapter ?? 1) >= 6) {
      // (o capítulo 6 só tem a música do último altar, que tem a sua faixa: sem isto, uma sala dele com `semMusica: false` tocaria a do 5, por cima dela)
      // (uma sala em que o silêncio é a cena: a frase sai por baixo em uns 4 s, e a próxima só vem um tempo depois de o jogador sair dali)
      if (g.st !== 'rest') this.laneTo('game', 0, 1.3, now);
      g.st = 'rest';
      // (docs/cap6/som.md: no capítulo sem música, nada fica guardado da frase que ele cortou: quem volta para o abismo ou para a cidade ouve a de lá uns 14 s depois)
      g.until = (this.amb.chapter ?? 1) >= 6 ? now + 14 : Math.max(g.until, now + 14);
      this.l2 = null;
      return;
    }
    if (g.st === 'rest') {
      if (now < g.until) return;
      if (this.real && !this.ch2Ready(musicCh(this.amb.chapter ?? 1))) return; // (a frase espera os instrumentos dela: menos de 1 s)
      this.startPhrase(now);
    }
    if (g.st === 'fade') {
      if (!g.faded && now >= g.fadeAt) {
        g.faded = true;
        this.laneTo('game', 0, 3.2);
      }
      if (now >= g.until) {
        g.st = 'rest';
        g.until = now + (this.mt.rest ?? rand(45, 120)) * (this.amb.quiet ? 1.5 : 1);
      }
      return;
    }
    // (o jogador cruzou para uma sala de outro capítulo no meio da frase: ela sai por baixo, e depois de um silêncio curto a próxima já é a
    // do capítulo novo)
    const chap = this.amb.chapter ?? 1;
    if (musicCh(chap) !== musicCh(this.phraseCh)) {
      this.laneTo('game', 0, 1.6, now);
      g.st = 'rest';
      g.until = now + 6 + rand(4, 10);
      this.l2 = null;
      this.phraseCh = chap;
      return;
    }
    if (this.l2) {
      this.listMusic(now);
      return;
    }
    // ── tocando: acordes de baixo + cordas + coro, harpa, celesta, flauta e tímpano ──
    if (this.chordAt < now - 0.5) {
      // (a música esteve desligada no meio da frase: ela segue daqui, sem tocar de uma vez os acordes que ficaram para trás)
      const d = now + 0.2 - this.chordAt;
      this.chordAt += d;
      g.phraseEnd += d;
      this.nextHarp = Math.max(this.nextHarp, now + 2);
      this.nextCelesta = Math.max(this.nextCelesta, now + 4);
      this.nextFlute = Math.max(this.nextFlute, now + 10);
      this.nextTimpani = Math.max(this.nextTimpani, now + 20);
    }
    while (this.chordAt < now + 2) {
      if (g.left <= 0) {
        // fim da frase: a coda (o Lá menor) e a música some no meio dela
        this.scheduleCoda(this.chordAt);
        g.st = 'fade';
        g.fadeAt = this.chordAt + 4;
        g.faded = false;
        g.until = this.chordAt + CHORD_LEN;
        return;
      }
      this.scheduleChord(PROG[this.chordIdx % PROG.length], this.chordAt, this.chordIdx);
      this.chordAt += CHORD_LEN;
      this.chordIdx++;
      g.left--;
    }
    const ch = PROG[(this.chordIdx - 1 + PROG.length) % PROG.length];
    const end = g.phraseEnd - 1.5; // (os enfeites param antes da coda)
    while (this.nextHarp < now + 0.5) {
      if (this.nextHarp < end) this.harpPhrase(ch, Math.max(now, this.nextHarp));
      this.nextHarp += rand(5, 9);
    }
    while (this.nextCelesta < now + 0.5) {
      const m = pick(ch.scale) + 24;
      if (this.nextCelesta < end) this.note('celesta', m, Math.max(now, this.nextCelesta), 0.3, { fadeIn: 0.005, fadeOut: 0.6, verb: 0.8, echo: 0.55, pan: rand(-0.5, 0.5) });
      this.nextCelesta += rand(7, 14);
    }
    while (this.nextFlute < now + 0.5) {
      if (this.nextFlute < end - 6) this.flutePhrase(ch, Math.max(now, this.nextFlute));
      this.nextFlute += rand(24, 40);
    }
    while (this.nextTimpani < now + 0.5) {
      if (this.nextTimpani < end) this.note('timpani', pick([33, 36, 38]), Math.max(now, this.nextTimpani), 0.28, { fadeIn: 0.005, fadeOut: 0.8, verb: 0.9 });
      this.nextTimpani += rand(40, 70);
    }
  }

  // a frase do capítulo 2 tocando: agenda as notas da lista 2 s à frente; no fim da lista (a coda já está nela), a música some e descansa
  private listMusic(now: number) {
    const g = this.gm;
    const list = this.l2!;
    if (this.l2i < list.length && this.l2At + list[this.l2i].t < now - 0.5) {
      // (a música esteve desligada no meio da frase: ela segue daqui, sem tocar de uma vez as notas que ficaram para trás)
      this.l2At += now + 0.2 - (this.l2At + list[this.l2i].t);
    }
    while (this.l2i < list.length && this.l2At + list[this.l2i].t < now + 2) {
      const n = list[this.l2i++];
      this.note(n.inst, n.midi, this.l2At + n.t, n.vol, n.o);
    }
    if (this.l2i >= list.length) {
      g.st = 'fade';
      g.fadeAt = this.l2At + this.l2Len - 4;
      g.faded = false;
      g.until = this.l2At + this.l2Len;
      this.l2 = null;
    }
  }

  private startPhrase(now: number) {
    const g = this.gm;
    const first = !g.started;
    g.started = true;
    // a 1ª frase do jogo tem duas voltas; depois, uma ou duas; nas áreas livres, uma
    const cycles = this.amb.quiet ? 1 : first ? 2 : 1 + Math.floor(Math.random() * 2);
    this.phraseCh = this.amb.chapter ?? 1;
    const mc = musicCh(this.phraseCh);
    if (mc === 5) {
      // o capítulo 5, «Degrau por Degrau» (music5.ts): uma descida só, inteira, de ~2min20, com o fim dela
      const p = phrase5();
      this.l2 = p.notes;
      this.l2i = 0;
      this.l2At = now + 0.2;
      this.l2Len = p.len;
      g.st = 'play';
      g.phraseEnd = this.l2At + p.len - 22;
      this.echoTime(0.8);
      this.laneTo('game', 1, 1.2); // (o tema é a primeira coisa que se ouve)
      return;
    }
    if (mc >= 2) {
      // o capítulo 2, «O Contrapeso» (music2.ts, DESIGN.md §116): voltas de 80 s; o 3, «De Novo» (music3.ts, §242): ~101 s; o 4, «Água na
      // Pedra» (music4.ts, §242): 108 s. Uma volta ou duas (a 1ª frase e as áreas livres, uma); a coda (~14 s) vem na lista
      const per = mc === 2 ? 4 : mc === 3 ? PROG3.length : PROG4.length;
      const n = this.mt.chords ? Math.max(1, Math.round(this.mt.chords / per)) : Math.min(cycles, first ? 1 : 2);
      const p = mc === 2 ? phrase2(n) : mc === 3 ? phrase3(n) : phrase4(n);
      this.l2 = p.notes;
      this.l2i = 0;
      this.l2At = now + 0.2;
      this.l2Len = p.len;
      g.st = 'play';
      g.phraseEnd = this.l2At + p.len - 14;
      this.echoTime(mc === 2 ? 0.6 : mc === 3 ? 0.7 : 0.9); // (o eco da música: no 3, uma casa da marimba; no 4, a caverna)
      this.laneTo('game', 1, 3.5);
      return;
    }
    this.chordIdx = 0;
    this.chordAt = now + 0.2;
    g.left = this.mt.chords ?? cycles * PROG.length;
    g.st = 'play';
    g.phraseEnd = this.chordAt + g.left * CHORD_LEN;
    this.nextHarp = now + rand(5, 8);
    this.nextCelesta = now + rand(9, 13);
    this.nextFlute = now + rand(20, 30);
    this.nextTimpani = now + rand(35, 55);
    this.echoTime(0.52);
    // volta devagar: ~10 s até o volume cheio
    this.laneTo('game', 1, 3.5);
  }

  // ── A MÚSICA DO ÚLTIMO ALTAR DO CAPÍTULO 6 (music6.ts; docs/cap6/som.md §17) ──
  // A sala dá as deixas: `fileira` (a fileira i de n saiu da parede: a nota dela toca NESTE instante) e `abre` (a fresta alarga: a peça segue sozinha até o fim dela). Tem a sua
  // faixa: a regra do capítulo (`semMusica`) continua a calar a música de sempre. Acaba uma vez só, no fim escrito, ou se desfaz se o jogador sai do capítulo ou volta à tela inicial
  private voltaV = { on: false, chao: -9, at: 0, i: 0, notas: null as Note2[] | null, soa: [] as NoteHandle[] };
  musicaDoAltar(ev: 'fileira' | 'abre', i = 0, n = 20) {
    const V = this.voltaV;
    if (!this.ac || this.mode !== 0 || this.musicScene !== 'game') return;
    const now = this.ac.currentTime;
    if (!V.on || (ev === 'fileira' && i === 0)) {
      Object.assign(V, { on: true, chao: -9, notas: null, i: 0 });
      this.echoTime(0.8); // (duas fileiras)
      this.laneTo('volta', 1, 0.01);
    }
    if (ev === 'abre') {
      if (V.notas) return;
      Object.assign(V, { notas: volta6().notes, i: 0, at: now + 0.03 });
      return this.voltaTick(now);
    }
    const f = fileira6(i, n, now - V.chao);
    if (f.arco) V.chao = now;
    for (const q of f.notes) this.voltaNota(q, now + 0.01 + q.t);
  }
  private voltaNota(q: Note2, t: number) {
    const h = this.note(q.inst, q.midi, t, q.vol, { ...q.o, lane: 'volta' });
    if (h) this.voltaV.soa.push(h);
  }
  private voltaTick(now: number) {
    const V = this.voltaV;
    if (!V.on) return;
    if ((this.amb.chapter ?? 1) !== 6 || this.musicScene !== 'game') {
      V.on = false;
      V.notas = null;
      this.laneTo('volta', 0, 1.3);
      for (const h of V.soa) if (h.t > now + 0.3) h.s.stop(h.t); // (o que ia soar já não soa)
      V.soa = [];
      return;
    }
    V.soa = V.soa.filter((h) => h.t > now - 0.1);
    const L = V.notas;
    if (!L) return;
    if (V.i < L.length && V.at + L[V.i].t < now - 0.5) V.at = now + 0.2 - L[V.i].t; // (a música esteve desligada: segue daqui)
    while (V.i < L.length && V.at + L[V.i].t < now + 1) this.voltaNota(L[V.i], V.at + L[V.i++].t);
    if (V.i >= L.length) V.on = false; // (o fim está escrito: as últimas notas se apagam sozinhas)
  }

  // o fim de uma frase da música do jogo, ou a saída por um puzzle resolvido
  private musicBreak(now: number) {
    if (this.musicScene !== 'game') return;
    const g = this.gm;
    const rest = this.mt.rest ?? rand(35, 60);
    if (g.st === 'play' || g.st === 'fade') {
      // a música já abriu espaço para o resolvido; em vez de voltar, ela vai embora por baixo dele
      this.laneTo('game', 0, 1.3, now + 0.4);
      g.st = 'rest';
      g.until = now + 4 + rest;
      this.l2 = null;
    } else g.until = Math.max(g.until, now + 0.6 * rest);
  }

  private scheduleChord(c: Chord, t: number, idx: number) {
    // baixo: violoncelo, nota longa renovada a cada ~2,7 s (a gravação dura ~3 s)
    for (let k = 0; t + k * 2.7 < t + CHORD_LEN; k++) {
      this.note('cello', c.root, t + k * 2.7, 0.85, { fadeIn: 0.5, fadeOut: 0.7, verb: 0.5 });
      if (k % 2 === 0) this.note('cello', c.root + 7, t + k * 2.7 + 0.2, 0.4, { fadeIn: 0.7, fadeOut: 0.8, verb: 0.5 });
    }
    // colchão: cordas num acorde, coro no seguinte (entradas escalonadas, bem suaves)
    const pad = idx % 2 === 0 ? 'string_ensemble_1' : 'choir_aahs';
    c.pad.forEach((m, i) => {
      for (let k = 0; t + i * 0.7 + k * 2.6 < t + CHORD_LEN + 1.5; k++) {
        this.note(pad, m, t + i * 0.7 + k * 2.6, 0.5, { fadeIn: 1.1, fadeOut: 1.3, verb: 0.8, pan: (i - 1) * 0.35 });
      }
    });
  }

  // a coda: o Lá menor, cada vez mais fino (o baixo e as cordas diminuindo), e uma última frase da harpa que desce
  private scheduleCoda(t: number) {
    const c = PROG[0];
    for (let k = 0; k < 5; k++) this.note('cello', c.root, t + k * 2.7, 0.85 * (1 - k * 0.16), { fadeIn: 0.5, fadeOut: 0.9, verb: 0.55 });
    this.note('cello', c.root + 7, t + 0.2, 0.35, { fadeIn: 0.7, fadeOut: 1.0, verb: 0.55 });
    c.pad.forEach((m, i) => {
      for (let k = 0; k < 3; k++) this.note('string_ensemble_1', m, t + i * 0.7 + k * 2.6, 0.5 * (1 - k * 0.25), { fadeIn: 1.1, fadeOut: 1.5, verb: 0.85, pan: (i - 1) * 0.35 });
    });
    [76, 72, 69, 64, 57].forEach((m, i) => this.note('orchestral_harp', m, t + 1.4 + i * 1.05, 0.42, { fadeIn: 0.004, fadeOut: 1.0, verb: 0.75, echo: 0.35, pan: 0.3 - i * 0.12 }));
    this.note('celesta', 93, t + 7.4, 0.18, { fadeIn: 0.005, fadeOut: 0.8, verb: 0.9, echo: 0.5 });
  }

  private harpPhrase(c: Chord, t: number) {
    const n = 4 + Math.floor(Math.random() * 3);
    let idx = Math.floor(Math.random() * 4);
    const up = Math.random() < 0.6;
    const pan = rand(-0.5, 0.5);
    for (let i = 0; i < n; i++) {
      idx = Math.max(0, Math.min(c.scale.length - 1, idx + (up ? 1 : -1) * (Math.random() < 0.7 ? 1 : 2)));
      this.note('orchestral_harp', c.scale[idx], t + i * rand(0.7, 1.2), 0.5, { fadeIn: 0.004, fadeOut: 0.8, verb: 0.7, echo: 0.3, pan });
    }
  }

  private flutePhrase(c: Chord, t: number) {
    const n = 3 + Math.floor(Math.random() * 2);
    let at = t;
    let idx = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      idx = Math.max(0, Math.min(c.scale.length - 1, idx + pick([-2, -1, 1, 2])));
      this.note('flute', c.scale[idx] + 12, at, 0.38, { fadeIn: 0.25, fadeOut: 0.9, verb: 0.9, echo: 0.3 });
      at += rand(1.6, 2.6);
    }
  }

  // ── a música da tela inicial, "O Poço" ──────────────────────────────────
  private startTitle(t: number) {
    this.titleOn = true;
    this.tIdx = 0;
    this.tAt = t + 0.3;
    this.nextTHarp = t + 7;
    this.nextTCel = t + 10;
    this.nextTBell = t + rand(26, 34);
    this.nextTBottle = t + rand(16, 22);
    this.tMotifFrom = 0;
    this.tMotifUntil = 0;
    this.echoTime(0.78); // o eco do poço: mais longo que o das salas
    this.laneTo('title', TITLE_GAIN, 1.2, t);
  }

  private titleMusic(now: number) {
    if (!this.titleOn) return;
    const pad = this.inst.voice_oohs ? 'voice_oohs' : 'choir_aahs';
    if (!this.inst[pad] || !this.inst.orchestral_harp) return;
    if (this.tAt < now) {
      // (os instrumentos chegaram depois da hora marcada: a peça começa agora, sem empilhar o que ficou para trás)
      const d = now + 0.3 - this.tAt;
      this.tAt += d;
      this.nextTHarp += d;
      this.nextTCel += d;
      this.nextTBell += d;
      this.nextTBottle += d;
    }
    // (agenda 4 s à frente: o tema fica conhecido antes de a harpa decidir se cai por cima dele)
    while (this.tAt < now + 4) {
      this.scheduleTChord(TPROG[this.tIdx % TPROG.length], this.tAt, this.tIdx, pad);
      this.tAt += T_LEN;
      this.tIdx++;
    }
    // a harpa cai devagar, de cima para baixo, como gotas de luz no poço (nunca por cima do tema)
    while (this.nextTHarp < now + 0.5) {
      const at = Math.max(now, this.nextTHarp);
      if (at + 6 > this.tMotifFrom && at < this.tMotifUntil) {
        this.nextTHarp = this.tMotifUntil + rand(1, 3);
        continue;
      }
      this.tHarpDrops(at);
      this.nextTHarp += rand(9, 15);
    }
    // a celesta, lá no alto: uma nota, às vezes uma quinta acima logo depois (o eco a faz soar ~3 s: a nota tem de caber também no acorde
    // seguinte, se ele chegar nesse meio-tempo; a quinta, só se também couber)
    while (this.nextTCel < now + 0.5) {
      const at = Math.max(now, this.nextTCel);
      const arp = this.tSafe(at, 3);
      const m = Math.min(93, pick(arp) + 12);
      this.note('celesta', m, at, 0.2, { fadeIn: 0.005, fadeOut: 0.8, verb: 0.85, echo: 0.5, pan: rand(-0.6, 0.6), lane: 'title' });
      if (Math.random() < 0.4 && m + 7 <= 96 && arp.some((x) => (x - (m + 7)) % 12 === 0)) this.note('celesta', m + 7, at + 0.42, 0.14, { fadeIn: 0.005, fadeOut: 0.8, verb: 0.85, echo: 0.5, pan: rand(-0.6, 0.6), lane: 'title' });
      this.nextTCel += rand(11, 19);
    }
    // um sino lá em cima, longe
    while (this.nextTBell < now + 0.5) {
      // (lá ou ré, o que couber no acorde de agora e no dos próximos 4 s: o ré do sino não cai em cima do dó sustenido da luz)
      const at = Math.max(now, this.nextTBell);
      const a = this.tNotes(at).pcs;
      const b = this.tNotes(at + 4).pcs;
      const m = pick([57, 62, 69].filter((x) => a.has(x % 12) && b.has(x % 12)));
      if (m) this.note('tubular_bells', m, at, 0.17, { fadeIn: 0.005, fadeOut: 1.2, verb: 1, echo: 0.3, pan: rand(-0.3, 0.3), lane: 'title' });
      this.nextTBell += rand(45, 80);
    }
    // o sopro na boca do poço: uma garrafa soprada, uma nota longa do acorde, quase vento
    while (this.nextTBottle < now + 0.5) {
      const at = Math.max(now, this.nextTBottle);
      if (this.inst.blown_bottle) {
        // (os dois sopros duram ~5,5 s: a nota tem de ser do acorde de agora e do que estiver soando no fim deles)
        const pcs = this.tNotes(at + 5.5).pcs;
        const m = pick(this.tNotes(at).pad.map((p) => p + 12).filter((p) => p >= 62 && p <= 76 && pcs.has(p % 12)));
        if (m) {
          const pan = rand(-0.5, 0.5);
          this.note('blown_bottle', m, at, 0.13, { fadeIn: 1.8, hold: 0.3, fadeOut: 0.9, verb: 0.95, echo: 0.2, pan, lane: 'title' });
          this.note('blown_bottle', m, at + 2.6, 0.11, { fadeIn: 0.4, hold: 0.6, fadeOut: 1.6, verb: 0.95, echo: 0.2, pan, lane: 'title' });
        }
      }
      this.nextTBottle += rand(28, 50);
    }
  }

  private scheduleTChord(c: TChord, t: number, idx: number, pad: string) {
    const bassInst = this.inst.contrabass ? 'contrabass' : 'cello';
    // (revisão, §79) cada acorde se cala até ~0,7 s depois do fim dele: antes, o coro do acorde que saía ainda estava no auge 2 s dentro do
    // seguinte e raspava meio tom nele (o dó natural do Dó por cima do dó sustenido da luz; fá e mi; lá e si bemol). A reverberação cobre a
    // passagem, e o coro "respira" entre um acorde e outro.
    const end = t + T_LEN + 0.7;
    const upTo = (at: number, fi: number, fo: number) => ({ fadeIn: fi, hold: 0, fadeOut: Math.max(0.5, Math.min(fo, end - at - fi)) });
    // o chão: o contrabaixo, nota longa renovada; o violoncelo uma oitava acima, de vez em quando
    for (let k = 0; t + k * 2.6 < t + T_LEN; k++) {
      const at = t + k * 2.6;
      const last = at + 2.6 >= t + T_LEN;
      // (a última nota do baixo some no fim do acorde, sem ficar meio tom embaixo do baixo novo: si bemol e lá)
      this.note(bassInst, c.bass, at, 0.72, last ? { fadeIn: 0.9, hold: Math.max(0, end - 0.2 - at - 1.7), fadeOut: 0.8, verb: 0.6 } : { fadeIn: 0.9, fadeOut: 1.1, verb: 0.6 });
      if (k % 2 === 1) this.note('cello', c.bass + 12, at + 0.3, 0.2, { fadeIn: 1.0, fadeOut: 1.0, verb: 0.7 });
    }
    // o coro respira o acorde (entradas escalonadas, bem lentas); no suspenso, a nota de cima resolve na metade
    c.pad.forEach((m0, i) => {
      for (let k = 0; t + i * 0.9 + k * 2.7 < t + T_LEN - 1.4; k++) {
        const at = t + i * 0.9 + k * 2.7;
        const m = c.sus !== undefined && i === c.pad.length - 1 && at > t + T_LEN / 2 ? c.sus : m0;
        this.note(pad, m, at, 0.4, { ...upTo(at, 1.6, 1.6), verb: 0.9, pan: (i - (c.pad.length - 1) / 2) * 0.4, lane: 'title' });
      }
    });
    // a luz: um fio de cordas, uma oitava acima do coro
    if (c.light) {
      const top = c.pad[c.pad.length - 1] + 12;
      for (let k = 0; k < 4; k++) {
        const at = t + 1.5 + k * 2.6;
        this.note('string_ensemble_1', k >= 2 && c.sus !== undefined ? c.sus + 12 : top, at, 0.16, { fadeIn: 1.4, hold: Math.max(0, Math.min(0.3, end - at - 2.8)), fadeOut: Math.max(0.5, Math.min(1.4, end - at - 1.4)), verb: 0.95, pan: 0.2, lane: 'title' });
      }
    }
    // o tema, no começo de cada metade (a segunda versão só nas voltas ímpares, para não cansar)
    const k8 = idx % TPROG.length;
    const loop = Math.floor(idx / TPROG.length);
    if (k8 === 0 || (k8 === 4 && loop % 2 === 1)) this.motif(k8 === 0 ? MOTIF_A : MOTIF_B, t + 3);
  }

  private motif(m: [number, number, boolean?][], t: number) {
    const pan = rand(-0.25, 0.25);
    for (const [n, at, long] of m) {
      this.note('orchestral_harp', n, t + at, 0.4, { fadeIn: 0.004, fadeOut: 1.0, verb: 0.8, echo: 0.35, pan, lane: 'title' });
      if (long) this.note('celesta', n + 12, t + at + 0.02, 0.12, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.85, echo: 0.4, pan: -pan, lane: 'title' });
    }
    this.tMotifFrom = t;
    this.tMotifUntil = t + m[m.length - 1][1] + 2.5;
  }

  // as notas da peça do menu no instante `x` (também nos acordes que ainda não foram agendados: a ordem é fixa). No acorde suspenso, da
  // metade em diante a quarta já resolveu (o ré vira dó sustenido também na harpa, na celesta e na garrafa)
  private tNotes(x: number): { arp: number[]; pad: number[]; pcs: Set<number> } {
    const j = this.tIdx + Math.floor((x - this.tAt) / T_LEN);
    const c = TPROG[((j % TPROG.length) + TPROG.length) % TPROG.length];
    const start = this.tAt + (j - this.tIdx) * T_LEN;
    const top = c.pad[c.pad.length - 1] % 12;
    const down = c.sus !== undefined && x >= start + T_LEN / 2 ? top - (c.sus % 12) : 0;
    const fix = (m: number) => (down && m % 12 === top ? m - down : m);
    const arp = c.arp.map(fix);
    const pad = c.pad.map(fix);
    return { arp, pad, pcs: new Set([c.bass, ...pad, ...arp].map((m) => m % 12)) };
  }
  // as notas de `arp` que cabem nos dois instantes, `at` e `at + ring` (uma nota que ainda soa quando o acorde muda não pode raspar no
  // seguinte); se nenhuma cabe, já usa as do seguinte (antecipa)
  private tSafe(at: number, ring: number): number[] {
    const a = this.tNotes(at);
    const b = this.tNotes(at + ring);
    const both = a.arp.filter((m) => b.pcs.has(m % 12));
    return both.length ? both : b.arp;
  }

  // (revisão, §79) cada gota escolhe a nota do acorde que soa quando ela cai: antes, as cinco gotas saíam do acorde em que a frase começou e,
  // perto da troca, caíam por cima do acorde seguinte (um dó natural da harpa dentro do Lá maior da luz)
  private tHarpDrops(t: number) {
    const n = 3 + Math.floor(Math.random() * 3);
    const a0 = this.tNotes(t).arp;
    let m = a0[a0.length - 1 - Math.floor(Math.random() * 2)];
    let at = t;
    let pan = rand(-0.5, 0.5);
    for (let i = 0; i < n; i++) {
      const arp = this.tSafe(at, 1.6);
      const below = arp.filter((x) => x <= m);
      if (!below.length) break;
      const note = below[below.length - 1];
      this.note('orchestral_harp', note, at, 0.36 - i * 0.03, { fadeIn: 0.004, fadeOut: 0.9, verb: 0.85, echo: 0.45, pan, lane: 'title' });
      // a próxima: um ou dois degraus abaixo (se o acorde mudar até lá, a mais alta dele que fica abaixo desta)
      const k = below.length - 1 - (Math.random() < 0.65 ? 1 : 2);
      if (k < 0) break;
      m = below[k];
      at += rand(0.9, 1.5);
      pan = Math.max(-0.7, Math.min(0.7, pan + rand(-0.25, 0.25)));
    }
  }
}
