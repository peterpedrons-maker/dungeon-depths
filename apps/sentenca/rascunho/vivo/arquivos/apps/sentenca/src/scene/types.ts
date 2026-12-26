import type * as THREE from 'three';
import type { Line } from '../story/dialogue';
import type { Text, Tx } from '../i18n';
import type { Emitter, Opening } from './kit';
import type { Inscription } from './inscription';
import type { Flag } from '../story/progress';
import type { CorridorDress, XZ } from './connector';

// tipo de piso sob os pés (muda o som dos passos). Degrau não é piso: o motor percebe sozinho quando o passo subiu ou desceu.
export type Surface = 'stone' | 'rug' | 'plate' | 'water' | 'rubble' | 'wet' | 'raso'; // ('wet' = pedra molhada, o chão úmido do capítulo 2; 'raso' = um palmo de água parada, s15 do cap. 5)

// SOM DO LUGAR (DESIGN.md §60), opcional; coordenadas locais da sala. Sem isto, a sala soa como pedra fechada, com o "ar" de fundo.
export interface Ambience {
  // 0 = cubículo abafado .. 1 = salão enorme (reverberação); um número ou, em salas com partes muito diferentes (corredor + pátio), uma
  // função do ponto. Sem isto, o motor estima pelo volume da sala.
  size?: number | ((x: number, z: number, feetY: number) => number);
  // quanto venta neste ponto (0..1): cresce perto das aberturas (céu, boca de poço, janelas). Use `windNear` (ambience.ts) para montar.
  wind?(x: number, z: number, feetY: number): number;
  drips?: { x: number; y: number; z: number }[]; // onde pinga (umidade); ouvem-se até ~9 m
  // o que ESTA sala muda no quarto do capítulo (ambience.ts, ChapterRoom: a cauda da reverberação, o eco do poço, as gotas...), só os campos
  // que quiser; o salão de 28 m da Balança Grande (rooms/c2salaoSom.ts)
  quarto?: Partial<import('./ambience').ChapterRoom>;
  // (docs/cap5/som.md) uma cena que se acompanha de ouvido: enquanto for verdade, nada solto soa (a Casa não respira, nenhum `raros`)
  silencio?(): boolean;
  // (docs/cap5/som.md) uma sala em que o silêncio é a cena: a música do capítulo sai ao entrar e só volta depois da saída (o tema do Escrivão é à parte).
  // Um capítulo inteiro sem música: `SEM_MUSICA` (ambience.ts); nele, `false` aqui é a exceção
  semMusica?: boolean;
  // área livre / respiro: menos música (frases de uma volta só e silêncios mais longos), para o lugar falar sozinho (DESIGN.md §79)
  quiet?: boolean;
  // (docs/cap4/som.md) O QUE SOA O TEMPO TODO num ponto da sala: 'queda' (a cachoeira), 'canal' (água correndo), 'rio' (um rio do outro lado da
  // pedra, só o grave) e 'brilho' (os cristais). `v` = o volume em cima dele (1 = o do tipo), que cai até `r` metros; `lp` = abafado por alguma
  // coisa no meio (Hz). Vários do mesmo tipo: vale o mais forte. Um laço por tipo, dividido por todas as salas
  // ('bica': um fio de água caindo numa vasilha; `tom` = a altura dela, 1 = a gravação). `ate` = não é um ponto, é uma linha dali até aqui (um rego): vale o
  // lugar dela mais perto do jogador. 'sopro' (docs/cap5/som.md): o ar que sobe de um vão enorme, grave; o `lp` dele o motor faz da distância)
  fontes?: { som: 'queda' | 'canal' | 'rio' | 'brilho' | 'bica' | 'sopro'; x: number; y: number; z: number; ate?: [number, number, number]; r: number; v?: number; lp?: number; tom?: number }[];
  // e O QUE SOA DE VEZ EM QUANDO, só num momento calmo (sem conversa, cena nem escuro): a chave de `lugar4` (audioCap4.ts), de quanto em quanto tempo
  // (s), de onde (sem `x`/`z`: de um lado qualquer) e até onde se ouve
  // (`quando` = a sala diz se é hora: calado durante um altar, por exemplo)
  raros?: { som: string; cada: [number, number]; x?: number; y?: number; z?: number; r?: number; v?: number; quando?: () => boolean }[];
}

export type DieState = 'hand' | 'flying' | 'rest' | 'returning' | 'placing';

// as fases da cena do altar (`Ctx.altar`): o dado começa a ir ('in'); a pedra fecha ('shut'); a luz lá dentro ('glow', a face nova); a pedra
// abre ('open'); o dado sai ('out'); ele já está na mão ('done')
export type AltarPhase = 'in' | 'shut' | 'glow' | 'open' | 'out' | 'done';

// retângulo no plano XZ: x0, z0, x1, z1 (+ altura do topo: só bloqueia quem está abaixo dela; + altura do pé: só bloqueia quem está acima
// dela, como o parapeito de uma galeria alta, que não pode barrar quem passa embaixo)
export type Rect = [number, number, number, number, number?, number?];

export interface Box {
  min: THREE.Vector3;
  max: THREE.Vector3;
}

export interface ChalkDot {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  s: number; // id da superfície riscada
}

// Ponto de encaixe do dado ao posicionar (braseiro, altar...): se a mira cair perto dele,
// o dado vai pro centro, em cima da superfície. (x, y, z) locais da sala; y = topo do suporte.
export interface Socket {
  x: number;
  y: number;
  z: number;
  r: number; // alcance horizontal da mira
  autoAim?: boolean; // (§184, ?painel=1) false = a auto-mira não gruda aqui (segredo, gema, o que ainda não se descobriu)
  face?: 2 | 3; // (§184) a face que este encaixe espera: 3 = Fogo (braseiro, soquete, cuba; o padrão), 2 = Peso (prato, bacia, cesto)
}

// (DESIGN.md §184, ?painel=1) A LOUSA-PAINEL: um objeto da sala com `userData.painel` (makeWallBoard põe na laje da lousa). Pontos LOCAIS da sala.
export interface PainelAlvo {
  p: THREE.Vector3; // o ponto da superfície em que o dado é posicionado (o mesmo que a mira do posicionar acharia mirando a casa)
  n: THREE.Vector3; // a normal da superfície, para fora
  obj?: THREE.Object3D; // a superfície (o encaixe de `userData.socket`, como no posicionar)
  ve?: THREE.Vector3; // (com `naTela`) onde o alvo se VÊ, quando não é onde o dado vai (cap. 5, s15: a imagem da casa no espelho do chão)
}
export interface Painel {
  center(out: THREE.Vector3): THREE.Vector3; // o meio do que se enquadra
  normal: THREE.Vector3; // de onde se olha (a câmera fica do lado de `normal`, olhando para `-normal`)
  span: number; // meia altura (e meia largura) a enquadrar, m
  largura?: number; // (§223, o ábaco) a meia largura, quando ela não é a `span` (uma peça larga e baixa: enquadra-se pela que pedir mais)
  pick: number; // m: o toque vale para a casa mais perto, até esta distância
  alvos(): PainelAlvo[];
  ativo(dedo?: boolean): boolean; // false = não se entra agora (a lousa adormecida, escondida); `dedo` = pergunta-o um toque na própria lousa, e não a mira
  // (DESIGN.md §199, a porta-puzzle de «Ninguém em Casa») um painel de LIGAR PONTOS: o toque é da sala (o dado não vai até a casa); `i` = o
  // índice do alvo tocado em `alvos()`. E o aviso para entrar nele (sem ele, «Tocar a lousa»)
  // (§17 do cap. 4: a porta que mistura blocos que giram e palavras que se trocam) devolver `false` = este alvo é do dado: ele vai até lá, como sem `toque`
  toque?(i: number): void | boolean;
  // (§223, o ábaco) a sala escolhe o alvo do clique/toque pelo ponto do plano (LOCAL da sala; -1 = nada), em vez de «o alvo mais perto até `pick`»
  escolhe?(local: THREE.Vector3): number;
  // (§223) o direcional do controle: a sala diz o alvo vizinho de `i` naquela direção (dx, dy na tela: -1/0/1; -1 = fica), em vez de «o mais perto na tela»
  nav?(i: number, dx: number, dy: number): number;
  maoFora?: boolean; // (§223) o dado da mão sai de vez da tela no painel (o ábaco ocupa a largura toda; no canto, o dado tapava as contas de baixo)
  naTela?: boolean; // (§243) o toque escolhe a casa mais perto NA TELA (as casas fora de um plano: as palavras nos espelhos dos degraus), não no plano do painel
  rotulo?: Text;
  giz?: boolean; // (cap. 7, s3) painel de ESCREVER: entrar nele põe o giz na mão, e ele fica nela (os outros trocam para o dado)
  aberto?(on: boolean): void; // (cap. 7, s3) entrou-se no painel, saiu-se dele
  grava?(): void; // (cap. 7, s3) «Gravar»: o que está escrito vale. O painel fecha-se e a sala responde (o texto do botão é `dica.grava`)
  // (DESIGN.md §203) a dica pequena de dentro do painel (sem ela, «Clique numa casa» / «Toque numa casa»): a porta de «Ninguém em Casa» se toca nos cravos
  dica?: PainelDica;
}
export interface PainelDica {
  pc: Text;
  toque: Text;
  grava?: Text; // o botão que dá por escrito o que se escreveu (só num painel com `grava`)
}

// (docs/cap4/puzzles.md §M.1) A TROCA (a face 4, EM VEZ DE; engine/troca.ts): uma CASA é um lugar da sala que troca o que tem com outra casa da
// mesma espécie e do mesmo colar. A sala declara as casas (`Room.casas`) e é a dona do estado (o que há em cada uma, o peso, a luz); o motor valida
// o toque (a regra é a de `trocaRegra.js`), chama `Room.trocar` e anima. Pontos LOCAIS da sala.
export type EspecieCasa = 'coisa' | 'palavra' | 'fogo';
export interface Casa {
  id: string;
  especie: EspecieCasa;
  colar?: string; // 'coisa': o encaixe ('quadrado', 'redondo', 'argola'...): só troca com casa do mesmo colar
  familia?: string; // [depois] 'palavra': a família da moldura (src/story/lexicon.json)
  palavra?: { insc: Inscription; i: number }; // [depois] 'palavra': a palavra de uma inscrição (a casa é a palavra; a frase continua inteira)
  ponto: THREE.Vector3; // o meio do alvo: onde fica o ✕ e para onde a auto-mira puxa
  raio?: number; // o alvo em esfera (os ganchos: 0,45 m)
  caixa?: [number, number, number, number, number, number]; // ou em caixa: x0, y0, z0, x1, y1, z1 (as pedras, os buracos do chão: a pedra + 0,1 m)
  conteudo(): string | null; // o que há agora (um id da sala; null = vazia). Só informação: quem troca é a sala
  sob?(pes: THREE.Vector3): boolean; // o jogador (os pés, local) está em cima ou dentro: não troca
  nunca?: boolean; // tem forma de casa e nunca troca (as palavras de frase com CONFIRMADO): quica
  ativa?(): boolean; // false = agora não é casa (uma frase escondida); sem isto, true
  corpo?(): THREE.Object3D[]; // o que é desta casa (o encaixe, a coisa nela): a auto-mira não conta como obstáculo entre o olho e o alvo
}

// (docs/REGRAS_FACES.md §4) O ATRAVESSAR (a face 6, NÃO; engine/nao.ts): uma coisa RISCÁVEL é o que foi dito (uma frase talhada, uma coisa com nome, o efeito
// de uma face). A sala as declara (`Room.riscaveis`) e faz o que «não é» quer dizer nela; o motor crava o dado, conta o eco e a espera. Locais da sala.
export interface Riscavel {
  id: string;
  caixa: Box; // o que o dado toca (a frase, ou a coisa inteira)
  confirmado?: boolean; // termina em CONFIRMADO: o dado quica (o corpo dela tem de ser sólido)
  solido?: Box[]; // o que tem de estar livre para ela voltar a ser (sem isto, volta na hora: uma frase na parede, um peso)
  ocupado?(): boolean; // uma coisa da sala está dentro do `solido` (o jogador, o motor vê)
  quicou?(): void; // (confirmada) o dado do NÃO bateu nela agora e quicou
  ativo?(): boolean; // existe agora (o peso numa placa vazia não existe)
  alvo?: THREE.Vector3; // onde a mira gruda (só as pequenas: uma lâmina inteira não precisa)
  corpo?(): THREE.Object3D[]; // o desenho dela (não esconde a si mesma da mira)
  junto?(): THREE.Object3D[]; // o que está em volta dela e não disputa a mira (a pedra na prateleira, a mísula): a auto-mira gruda por cima disso
  riscar(on: boolean, onde?: THREE.Vector3): void; // true = deixou de ser (`onde` = por onde o dado ou o eco entrou, na sala); false = voltou
  espera?(on: boolean): void; // (o desenho) ninguém mais a risca, mas há alguém dentro: ela ainda não voltou
  fina?: boolean; // (docs/cap6/som.md) uma folha de pedra fina, e não uma lâmina: o som dela é mais leve
  pedaco?: boolean; // (docs/cap6/som.md) é só um pedaço do que está dito (o NÃO de dentro da palavra): o som dela é outro, menor
  semPontos?: boolean; // a sala desenha o que sobra dela; o motor não põe o contorno de pontos
}

// (docs/REGRAS_FACES.md §3) O DESLIZAR (a face 5, ENTÃO; engine/entao.ts): uma PARADA é um lugar do chão polido em que o dado para. A sala declara
// as paradas (`Room.paradas`) e é a dona do estado; o motor desliza o dado, desenha o rastro e leva o acontecimento de uma à outra (a regra é a de
// `entaoRegra.js`). Pontos LOCAIS da sala.
//  'estado' (o braseiro, a laje, a alavanca, a frase): acontece quando `ativa()` passa de false a true; disparada, liga. Ligada, segura o pulso.
//  'instante' (a placa, o sino, o eco mudo): acontece toda vez que a sala diz (`ctx.entao.aconteceu(id)`) ou que `ativa()` liga (o peso na placa);
//     disparada, dá o baque e acontece. Com `ativa()` true (a placa com peso), segura o pulso.
//  'marco' (o anel talhado): só passa adiante
export interface Parada {
  id: string;
  tipo: 'estado' | 'instante' | 'marco';
  ponto: THREE.Vector3; // o chão onde o dado para
  raio?: number; // de quão perto o dado arremessado ou posto se encaixa nela (m; padrão 0,45)
  ativa?(): boolean; // está ligada agora
  disparar?(): void; // o pulso chegou: a peça faz o verbo dela
  corpo?(): THREE.Object3D[]; // o que é desta parada: não é obstáculo entre o olho e ela
}

// O que o motor oferece a cada sala.
export interface Ctx {
  caption(title: Text, sub: Text, color: string): void; // (os três idiomas: src/i18n.ts)
  // `key` identifica o braseiro em 'ignite': a cena do dado queimando só toca inteira na 1ª vez de cada um
  // 'spread' = o fogo que CORRE (canaleta, friso) acende algo sozinho: só o som, sem a cena do dado queimando
  // 'rise' = pilar subindo do chão (2,2 s)
  // 'altarCrack' / 'altarPush' = a pedra do altar do Tribunal racha / é empurrada (DESIGN.md §77)
  // `at` (opcional, local da sala) = de onde vem o som: ele sai do lado dele (os sinos de «Domingo», a ponte, a laje; §200)
  // `vol` (opcional, 1 = o de sempre) = o volume: a sala o dá pela distância nos sons pequenos de ambiente (as gotas, a ronda de «Cinzas»; §212)
  sfx(name: 'ignite' | 'spread' | 'plate' | 'gem' | 'door' | 'doorClose' | 'piece' | 'error' | 'burnout' | 'rise' | 'altarCrack' | 'altarPush' | 'secret' | 'bridgeRise' | 'bridgeLock' | 'bridgeHold' | 'bridgeBreak' | 'plateDown' | 'plateUp' | 'chainRun' | 'weightDown' | 'weightUp' | 'liftStart' | 'liftStop' | 'heavyDrag' | 'scaleSettle' | 'houseSettle' | 'plateRise' | 'gateSill' | 'panMove' | 'panStop' | 'stoneFall' | 'ropeSnap' | 'latchShut' | 'latchOpen' | 'troughTip' | 'troughStop' | 'stoneSlide' | 'sino' | 'drawbridge' | 'slab' | 'giz' | 'altarGlow' | 'casaRisco' | 'memoria' | 'gota' | 'ecoFala' | 'vento' | 'escrivao' | 'maquina' | 'cisterna' | 'tribunal' | 'cap4' | 'lugar4' | 'cap5'
    | 'cap6', key?: string, at?: THREE.Vector3, vol?: number): void;
  // (DESIGN.md §180) a corrente de uma RODA correndo (pesoRoda.ts): chamar a cada quadro em que ela anda, com a velocidade (0..1); parar de chamar
  // ao parar. Várias rodas no mesmo quadro: vale a mais depressa (é um laço só)
  chain?(level: number): void;
  // (§215) a água correndo neste quadro (chamar a cada quadro em que ela anda): por uma comporta ou pelo ralo; `at` = de onde (o lado)
  agua?(kind: 'comporta' | 'ralo', at?: THREE.Vector3): void;
  // a luz que escreve uma frase acesa passou pelo símbolo i de n (`at` = onde ele está, local da sala): a nota que acompanha a onda (§60)
  glyphLight?(i: number, n: number, at: THREE.Vector3): void;
  // pegou a gema `id` (story/gems.ts) que estava em `at` (local da sala): toca a cena da gema e ela vai para o fundo do caderno; `cap` = a
  // legenda que aparece depois da cena
  gem(id: string, at: THREE.Vector3, cap?: [Text, Text, string]): void;
  // O ALTAR (DESIGN.md §77): a cena em que o dado sai da mão, entra devagar num nicho da parede e volta com uma face nova. `at` = o fundo do
  // nicho e `n` = para fora da parede (locais da sala). A sala anima a pedra conforme as fases (`onPhase`); o motor cuida do dado, da câmera,
  // do som e do marco `flag` (que libera a face `face`, na fase 'glow'). Devolve false se o dado não está na mão.
  // `igual` (o último altar, cap. 6, s15; docs/cap6/textos.md §17.7): a mesma cena, o mesmo tempo, e nada: o dado entra e volta com a face que tinha na mão, sem luz,
  // sinos, brilho nem festa; nenhum marco (quem o grava é a sala, no fim)
  altar(o: { at: THREE.Vector3; n: THREE.Vector3; flag: Flag; face: number; igual?: boolean; onPhase(p: AltarPhase): void }): boolean;
  player: { readonly pos: THREE.Vector3; readonly corpo?: THREE.Mesh }; // olhos do jogador; o corpo dele, que ninguém vê (corpo.ts: só para a sombra)
  feetY(): number;
  say(lines: Line[], opts?: { block?: boolean; onEnd?: () => void }): void; // janela de conversa
  seen(id: string): void; // o jogador viu este símbolo (vai pro diário como "avistado")
  milestone(f: Flag): boolean; // marco da história (true se for novo): o mundo muda com eles
  flag(f: Flag): boolean; // este marco já aconteceu?
  stage(): number; // quantos marcos já aconteceram
  have(): { die: boolean; chalk: boolean }; // o que o jogador já tem nas mãos
  mao(): number; // a face que o dado da mão mostra agora (cap. 5, s12: ele sai emprestado com ela)
  giveDie(onDone?: () => void): void; // o dado caído voa até a mão do jogador
  giveChalk(): void; // o jogador pega o giz
  dieGlow(v: number): void; // o dado caído brilha (0..1) quando "fala"
  // o dado da mão FALA em glifos (balão sobre ele); `pic` = desenho que acompanha, `delay` em s, `joy` = comemora (pulo e balanço)
  // o dado cai do poço (1ª sala): o som, a câmera olha pro buraco, ele despenca e para no chão; `onLanded` é chamado ~0,8 s depois de parar
  dropDie(onLanded: () => void): void;
  dieCenter(on: boolean): void; // cena: o dado da mão vem pro centro da tela, maior, de frente, com faixas de cinema
  dieSay(glyphs: string[], o?: { pic?: string; delay?: number; joy?: boolean }): void;
  dieLook(p: THREE.Vector3, secs?: number): void; // o dado da mão se inclina para um ponto (local da sala) por alguns segundos: ele MOSTRA uma coisa
  dieReact(kind: 'joy' | 'shake' | 'sad' | 'perk' | 'recua'): void; // o corpo do dado reage (sem som)
  aim(): { o: THREE.Vector3; d: THREE.Vector3 }; // o raio da mira (origem e direção, locais da sala): para o jogador APONTAR uma coisa
  // (cap. 4, C4.6) O DADO EMPRESTADO: ele sai da mão em arco e fica onde `segue` disser a cada quadro (`p` e `q` locais da sala; `s` = a
  // escala do modelo, a do chão é 0,42), sem recolher, sem face para girar. `chega` = pousou. `null` = volta para a mão, do jeito de sempre. Sair da
  // sala, morrer ou recarregar também o devolve: nunca se perde. Devolve false se o dado não está na mão
  emprestaDado(segue: ((o: { p: THREE.Vector3; q: THREE.Quaternion; s: number }) => void) | null, chega?: () => void): boolean;
  calaDado(secs: number): void; // o dado não puxa conversa por `secs` segundos (e o balão que estiver na tela some)
  faceQ(n: number): THREE.Quaternion; // o giro que vira a face `n` para +z
  conto?(n: 1 | 2 | 3 | 4 | 5, done: () => void): void; // a história `n` do Contador, em filme a giz por cima do jogo (story/conto.ts); `done` = acabou ou foi pulada
  cartao(n: number, qual?: 'open' | 'close'): void; // o cartão de FECHO do capítulo `n` por cima do jogo (sem travar): a saída da última sala, quando não há passagem
  fimVem?(id: import('../story/c7textos').FimId): void; // (a mesma parede, ainda a ler) já se sabe qual é: o motor monta a cena por trás, em fatias, sem nada à vista (engine/preparo.ts)
  fim?(id: import('../story/c7textos').FimId): void; // (cap. 7, s3) a parede leu um final: a cena, os créditos e a volta à tela inicial (engine/finais.ts)
  fimPorAgora?(n: number): void; // (§280) o capítulo `n` é o último que existe: a tela «continua», com «Continuar explorando» (o jogo segue de onde parou)
  viaja?(): boolean; // (§271) entra na cabine desta sala (`cabines[0]`): a viagem para a outra metade. false = agora não dá
  // A ESCOLHA na pedra (story/escolha.ts): duas teclas grandes; solta o mouse. O jogo para até ele escolher
  escolhe(opcoes: Tx[], entao: (i: number) => void): void;
  // uma conversa do dado em várias frases, uma depois da outra (cada uma só começa quando a anterior terminou de ser ESCRITA e foi lida); devolve a duração total (ms)
  // `quiet`: é uma fala de ROTEIRO sem trava (o jogador segue no controle): o HUD fica quieto até ela acabar (sem mira, fantasma nem aviso;
  // DESIGN.md §152). Com `freeze`/`pin` não precisa (a trava já limpa a tela); nos balões comuns, nunca
  dieTalk(lines: { glyphs: string[]; pic?: string; joy?: boolean }[], o?: { delay?: number; gap?: number; quiet?: boolean }): number;
  paused(): boolean; // cena, conversa ou diário em andamento: cronômetros de puzzle devem esperar
  // a cena fica TRAVADA esperando o jogador agir: ele não anda nem olha em volta, mas pode interagir (E/AGIR) com o que está na frente
  pin(on: boolean): void;
  introGen(): number;
  // o jogador está NESTA sala agora (no chão dela ou no corredor da porta dela). As salas vizinhas também rodam o `update`, com o jogador nas
  // coordenadas delas: toda queda (o escuro e a volta à entrada) pergunta isto antes (DESIGN.md §133.2; o Contrapeso e a Gaiola já apagaram a
  // luz com o jogador na sala do lado)
  here(): boolean;
  toEntrance(): void; // o jogador volta ao começo desta sala (a sala não recomeça; o dado volta para a mão) // muda quando o jogador pula a abertura: o que a sala agendou antes (falas, cenas) não deve mais acontecer
  freeze(on: boolean): void; // segura o jogador parado durante uma cena (chame com false pra soltar)
  // (DESIGN.md §135) uma CENA DA SALA que se pode pular como a abertura (a plaquinha «Segure para pular»): `skip` deixa o estado final da cena;
  // null = a cena acabou (a plaquinha some). Pular também limpa a conversa em curso
  zoom?(fov: number): void; // o campo de visão da cena (graus); 0 devolve o do jogador
  cutscene?(skip: (() => void) | null): void;
  // O ESCURO (PUZZLES_PROPOSTAS §4, Ficha 1): a Casa apaga tudo por `secs` segundos (ambiente e luzes a ~8%; cai em 0,15 s, volta em 0,6 s).
  // Se há uma conversa ou o balão do dado na tela, ele espera. `onDark` é chamado quando já está escuro (a porta da R5 abre nele).
  blackout(secs: number, onDark?: () => void): void;
  // A CASA RECUSOU (a lei L3, DESIGN.md §159; docs/DIFICULDADE.md §6): o jogador pediu o julgamento num gesto claro e errou. O motor faz o som
  // do erro e o ESCURO (`secs`, padrão 2,5 s); no escuro chama `onDark` (se houver), depois o `recomecar()` da SALA INTEIRA (sem ele, o
  // `reset()`), devolve o dado para a mão, leva o jogador ao começo da sala se `entrada` (salas em que voltar fecharia uma passagem atrás dele
  // ou tiraria o chão de baixo dele) e mostra a mensagem do reset (story/recusa.ts), que nunca diz por quê. Uma recusa de cada vez: pedir de
  // novo antes do escuro não faz nada. Só com o jogador na sala (`here`); fora dela, a sala recomeça sem escuro.
  recusa(o?: { secs?: number; entrada?: boolean; onDark?: () => void }): void;
  dark(): number; // 0 = luz normal, 1 = escuro total (para a CAL: só aparece no escuro)
  lookAt(p: THREE.Vector3, dur?: number): void; // vira a câmera suavemente para um ponto (local da sala)
  // o chão TREME sob o jogador (a câmera sacode de leve; nada com "reduzir movimento"): `k` = força (1 = um tremor de pedra), por `secs`
  // segundos (chamar de novo substitui). `hold` (0..1) PRENDE o passo enquanto treme (a Ponte de Frases segura quem está nela)
  shake(k: number, secs?: number, hold?: number): void;
  // (DESIGN.md §210) A MÚSICA CALA (false) na hora, a frase em curso some em ~0,2 s e o silêncio fica até `musica(true)`, que a deixa voltar no
  // tempo dela (um silêncio curto e a próxima frase). A sala do Juiz: o tremor antes da revelação
  musica?(on: boolean): void;
  // A MÚSICA DO ÚLTIMO ALTAR DO CAPÍTULO 6 (docs/cap6/som.md §17): 'fileira', i, n = a fileira i (de 0) de n sai da parede, no quadro em que sai; 'abre' = a fresta alarga, uma vez. O resto é dela
  musicaDoAltar?(ev: 'fileira' | 'abre', i?: number, n?: number): void;
  // O TEMA DO ESCRIVÃO (docs/som_escrivao.md): chamar a CADA QUADRO em que ele está à vista do jogador; parar de chamar desfaz o tema (e a música do
  // capítulo volta). 'longe' = atrás de uma janela, no alto; 'sala' = no mesmo lugar, à distância; 'perto' = frente a frente; 'fundo' = ele está ali,
  // mas quem fala é a Casa; 'mudo' = o quarto sem som da s12; 'calado' = música nenhuma, nem o tema (a cena da nota). Fora da sala do jogador não faz nada
  temaEscrivao?(modo: 'longe' | 'sala' | 'perto' | 'fundo' | 'mudo' | 'calado'): void;
  die: {
    readonly state: DieState;
    readonly face: number; // face do dado que está lá fora
    readonly thrown: boolean; // false = foi posicionado
    readonly pos: THREE.Vector3;
    readonly vel: THREE.Vector3; // velocidade (m/s), enquanto voa
    readonly R: number;
  };
  // (DESIGN.md §192) O ECO (engine/eco.ts): a cópia do dado que ficou onde ele foi recolhido com a face DE NOVO na mão. Para a sala, é um dado
  // PARADO em `pos` (local) com a face `face` (2 pesa, 3 mantém o fogo; 1 não faz nada). `here` = o eco (um só no mundo) está nesta sala. `clear`:
  // a sala recomeçou e o eco vai junto (a recusa já o leva; o `reset()` da sala chama)
  eco: {
    readonly here: boolean;
    readonly face: number;
    readonly pos: THREE.Vector3;
    clear(): void;
  };
  // (docs/cap4/puzzles.md §M.5) A TROCA, vista desta sala (engine/troca.ts): a casa marcada (o ✕; null = nenhuma), quantas trocas desde que a
  // sala começou, a última (as duas casas e quando, em s do relógio dos efeitos) e `limpar()`: a sala recomeçou (a marca some e a conta zera; o
  // `reset()` e o `recomecar()` chamam, como o `ctx.eco.clear()`; a recusa já limpa)
  troca: {
    readonly marca: string | null;
    readonly n: number;
    ultima(): { a: string; b: string; t: number } | null;
    limpar(): void;
  };
  // (docs/REGRAS_FACES.md §3) O DESLIZAR, visto desta sala (engine/entao.ts): as paradas do rastro que o dado segura e as do que o eco segura (null =
  // não há); quantas vezes o pulso disparou alguma coisa desde que a sala começou; `aconteceu(id)`: uma peça de instante aconteceu por outra causa (o
  // pé na placa, a mão no sino); `limpar()`: a sala recomeçou (a recusa já limpa)
  entao: {
    readonly rastro: readonly string[] | null;
    readonly rastroEco: readonly string[] | null;
    readonly disparos: number;
    readonly luzes: number; // quantos pulsos correm agora nos rastros desta sala (0 = a cadeia acabou)
    aconteceu(id: string): void;
    limpar(): void;
  };
  // (docs/REGRAS_FACES.md §4) O ATRAVESSAR, visto desta sala (engine/nao.ts): o que o dado risca e o que o eco segura riscado (null = nada); `riscada(id)`:
  // o dado ou o eco está nela agora; `naoE(id)`: ela não é (riscada, ou esperando para voltar porque há algo dentro); `limpar()`: a sala recomeçou
  nao: {
    readonly dado: string | null;
    readonly eco: string | null;
    riscada(id: string): boolean;
    naoE(id: string): boolean;
    espera(id: string): void; // (um jogo carregado) ela já não é, porque há uma coisa da sala dentro dela
    limpar(): void;
  };
  chalk: {
    dotsOn(surface: THREE.Object3D): ChalkDot[];
    clear(surface: THREE.Object3D): number; // (DESIGN.md §139) a Casa apaga o giz desta superfície (devolve quantos pontinhos saíram)
    readonly revision: number; // muda sempre que o desenho muda
    // (cap. 7, s3) o giz está na mão de escrever; está a riscar agora; `larga()`: o risco para aqui (a mão dela no giz); `poe`: um traço pronto (pontos LOCAIS) numa superfície
    readonly naMao: boolean;
    readonly riscando: boolean;
    larga(): void;
    poe(surface: THREE.Object3D, pts: THREE.Vector3[], n: THREE.Vector3): void;
    tinta(cor: number | null): void; // a cor do giz dele enquanto está nesta sala (null: a de sempre)
  };
}

// Algo com que o jogador interage (E no PC, o botão AGIR ou um toque no celular): a porta trancada, o giz no chão...
export interface Interactable {
  pos: THREE.Vector3; // local da sala
  r: number; // de quão perto (m)
  label: Text; // o que aparece na tela ("Tentar abrir"), nos três idiomas
  enabled(): boolean;
  use(): void;
  depois?: boolean; // só quando não há outra ação à mão, nem lousa sob a mira
}

// Uma sala: tudo que o motor precisa saber pra montar, colidir e jogar.
export interface Room {
  name: string;
  subtitle: Text; // (os três idiomas)
  quieta?: boolean; // entra-se sem o som de sala nova (a cena dela pede silêncio)
  hint?: string;
  // o CAPÍTULO da sala (padrão 1): escolhe a paleta (a LUT, palettes.ts) e o banho de cor do pós-processo (DIRECAO_DE_ARTE.md §4.1)
  chapter?: number;
  theme?: string; // a pedra da sala (textures.ts THEMES): o corredor de ligação que sai dela usa a mesma (DESIGN.md §73)
  group: THREE.Group;
  surfaces: THREE.Object3D[]; // onde dá pra riscar com o giz
  emitters: Emitter[]; // luzes da sala (o motor empresta luzes reais às mais relevantes)
  inscriptions?: Inscription[]; // escrita nas paredes: olhar manda os símbolos ao diário
  interactables?: Interactable[];
  dieLie?: THREE.Vector3; // onde o dado está caído, no chão, antes de o jogador pegá-lo (só a 1ª sala)
  shaft?: THREE.Vector3; // poço de luz no teto (local): a câmera olha pra ele na cena de acordar
  wellTop?: THREE.Vector3; // a boca do poço lá em cima, do lado de fora (local, no nível do chão do pátio): cena da abertura
  // a sala seguinte começa mais baixa (ou mais alta) que esta: a porta de saída fica em y = exitDy (padrão 0)
  exitDy?: number;
  caixa?: [number, number, number, number, number, number]; // (cap. 7) a caixa da sala dita por ela (x0, y0, z0, x1, y1, z1): para a que é funda ou comprida demais para a conta das malhas (world.ts, `footprint`)
  // a LUZ PRINCIPAL da sala, que projeta sombra de verdade (DIRECAO_DE_ARTE.md §4.2): o motor só atualiza o mapa de sombra quando o jogador está nela
  shadowLight?: THREE.SpotLight;
  // a ENTRADA desta sala fica em y = entranceY (padrão 0): salas em que se entra por cima (o fosso) ou por um patamar alto
  entranceY?: number;
  // área livre: o jogador CHEGOU a um ponto calmo dela (o dado pode fazer uma pergunta aqui)
  calm?(x: number, z: number): boolean;
  doorZ: number; // z (local) da parede do fundo, onde fica a porta
  entranceZ: number; // z (local) da parede da frente, onde a sala se liga à anterior
  // ONDE FICAM a porta e a entrada (DESIGN.md §73, passo 3): o meio do vão, na parede, e a direção (porta: para fora; entrada: para dentro).
  // Sem isto: a porta no meio do fundo (0, doorZ, para -z) e a entrada no meio da frente (0, entranceZ, para -z). `buildDoor`/`buildEntrance`
  // devolvem os dois prontos (`door.exit`, `entrance.entry`).
  exit?: Opening;
  entry?: Opening;
  // a forma da sala no MAPA do caderno (retângulos do chão, nas coordenadas dela), para salas que não são um retângulo (corredor que vira,
  // alas, câmaras); sem isto, a caixa da sala
  mapRects?: Rect[];
  // os furos redondos de luz no teto desta sala (x, z da sala; DESIGN.md §73, passo 4): o mapa do caderno marca cada um
  skyHoles?: [number, number][];
  start: THREE.Vector3; // pés do jogador (ponto de reinício da sala)
  startYaw: number;
  fog: { color: string; near: number; far: number };
  // (DESIGN.md §154) a NÉVOA DO AR desta sala, no pós-processo, só dentro da caixa dela (o Claustro do Vento): `box` = x0, y0, z0, x1, y1, z1
  // (coordenadas da sala); `dens` = por metro: constante, a do alto (no topo das paredes, y = H), escala da altura (m), a rente ao chão, escala
  // dela (m); `lo`/`hi` = a cor embaixo e perto da abertura (já em linear); `k()` = a força agora (as ondas engrossam a névoa)
  haze?: { box: [number, number, number, number, number, number]; dens: [number, number, number, number, number]; H: number; lo: THREE.Color; hi: THREE.Color; k(): number };
  ambient: { color: number; intensity: number };
  boxes: Box[]; // sólidos para o dado
  sockets?: Socket[]; // pontos de encaixe ao posicionar o dado
  // (DESIGN.md §192) esta sala ECOA: recolher o dado parado com a face DE NOVO na mão deixa o eco (engine/eco.ts). As salas do capítulo 3 em diante
  eco?: boolean;
  // (docs/cap4/puzzles.md §M.1) esta sala foi feita para a TROCA (a face 4; engine/troca.ts): `casas()` = as casas dela (a lista pode ser fixa; o
  // conteúdo, não); `trocar(a, b)` = a sala troca o que há nas duas casas JÁ, no mesmo quadro (o peso, a luz, o nome vão com a coisa) e devolve o
  // que vai aparecer em cada uma, para a animação; `segurada(id)` [depois] = o que mais segura uma casa. Sem `troca`, o dado da face 4 é um dado
  // comum (as salas dos capítulos 1 a 3)
  troca?: boolean;
  casas?(): Casa[];
  // (docs/cap4/som.md) `som` = o peso do que chegou em cada casa, a e b (audioCap4.ts, `pousa`: 'pedra', 'gancho', 'madeira'...); null = nada (um lugar
  // vazio, uma palavra: o som do gesto já basta)
  trocar?(a: string, b: string): { a?: THREE.Object3D[]; b?: THREE.Object3D[]; som?: [string | null, string | null]; fundo?: boolean } | void; // (`fundo`: nada mudou deste lado, só no reflexo da s15 do cap. 5: a Troca soa apagada, lá embaixo)
  segurada?(id: string): boolean;
  // (docs/REGRAS_FACES.md §3) esta sala foi feita para o DESLIZAR (a face 5; engine/entao.ts): `paradas()` = as peças e os marcos (a lista é fixa; o
  // estado, não); `polido` = o chão que escorrega: retângulos x0, z0, x1, z1, y (o y do chão). Sem `entao`, o dado da face 5 é um dado comum
  entao?: boolean;
  paradas?(): Parada[];
  // (docs/REGRAS_FACES.md §3.2; capítulo 6, s10) OS RASTROS DA CASA: listas de paradas ligadas desde sempre. Não se recolhem nem se refazem; numa sala com `nao`,
  // cada trecho (deles, e dos do jogador) é uma coisa riscável: engine/entao.ts
  rastrosDaCasa?(): string[][];
  polido?: [number, number, number, number, number][];
  // (a gema 4 do cap. 5, em «O Fogo que Corre») as CALHAS: paradas em alturas diferentes ligadas por um sulco; o dado empurrado vai por ele, para baixo ou
  // para cima. Devolve o caminho (locais da sala) e os metros, ou null se nada liga as duas (vale então a regra do polido)
  calha?(a: string, b: string): { pts: THREE.Vector3[]; m: number } | null;
  pressaDaLuz?(): number; // (só com o jogador na sala) quantas vezes mais depressa o tempo da cadeia corre agora (1 = o passo do dado)
  // (docs/REGRAS_FACES.md §4) esta sala foi feita para o ATRAVESSAR (a face 6; engine/nao.ts): `riscaveis()` = o que nela foi dito (a lista pode ser
  // fixa). Sem `nao`, o dado da face 6 é um dado comum
  nao?: boolean;
  riscaveis?(): Riscavel[];
  // (DESIGN.md §219) a sala do TUTORIAL GUIADO do Eco (a Vertigem): até o 1º eco do jogador (o marco `ecoTut`), o motor mostra o passo de agora
  // (pôr o dado de Peso numa placa, girar até o DE NOVO, recolher), lendo o estado real do dado e o `holdsDie()` da sala
  ecoTut?: boolean;
  // (DESIGN.md §184, só com ?painel=1) AUTO-MIRA: false = desligada na sala inteira; ou os parâmetros dela aqui (raio em m, ângulo em graus).
  // Alvos: os `sockets` com r > 0 e sem `autoAim: false`, os objetos com `userData.alvos` (casas de lousa, placas) e estes `alvos()` (locais)
  // `chega` = o arremesso com a mira grudada CHEGA ao alvo: se a força de sempre da face não dá (alto ou longe demais), o dado sai com a que falta (a s15,
  // a s16 e a s17: a mira grudava numa roda a 4,5 m de altura e o dado caía no meio do caminho). Só onde o alcance não faz parte do puzzle; se faz parte
  // para uns alvos e não para outros, uma função diz quais (o ponto LOCAL do alvo, a face na mão)
  autoAim?: false | { raio?: number; ang?: number; chega?: boolean | ((p: THREE.Vector3, face: number) => boolean) };
  alvos?(): THREE.Vector3[];
  painel?: false; // (§184) false = nenhuma lousa da sala vira painel
  // (cap. 6, s15) OLHAR DE PERTO, sem sair do lugar: o campo de visão vertical (graus) que a sala pede agora; 0 = o de sempre. `base` = o do jogador, `linhas` = a
  // altura da imagem em pontos (~195 no celular, ~270 no PC). Só o campo: a mira, a auto-mira e o alcance são os mesmos. Uma cena (`ctx.zoom`) manda mais
  campo?(base: number, linhas: number, dt: number): number;
  // MIRA DE FOGO (frases acendíveis): com a face de Fogo na mão, o motor pergunta a cada quadro se a mira (raio em coordenadas da sala) está
  // sobre algo que o Fogo acende. A sala realça o alvo e devolve o ponto (local) aonde o arremesso deve ir; null = nada.
  fireAim?(o: THREE.Vector3, d: THREE.Vector3): THREE.Vector3 | null;
  // AJUDA DE MIRA: o ponto (local) do alvo de Fogo mais perto de `p`, se estiver a menos de `r` metros (o dado em voo se curva até ele)
  fireNear?(p: THREE.Vector3, r: number): THREE.Vector3 | null;
  rects(feetY: number): Rect[]; // obstáculos para o jogador
  clampPlayer?(pos: THREE.Vector3): void; // limites curvos (coordenadas da sala); retas são obstáculos em rects()
  // (cap. 5, s13) a sala LEVA o jogador: pedida a cada quadro com o que a mão quer (`f` para a frente, `s` para a direita, de quem olha) para onde olha
  // (`giro`, local) e onde está (os pés, local). null = ele anda como sempre. `giro` = o quanto a vista gira neste quadro (rad)
  leva?(dt: number, quer: { f: number; s: number; giro: number }, x: number, z: number, pes: number): { x: number; y: number; z: number; giro: number } | null;
  clampDie(p: THREE.Vector3, v: THREE.Vector3, e: number, R: number): void;
  groundY(x: number, z: number, feetY?: number): number; // chão onde o jogador pisa (`feetY` = pés agora, local: salas com andares sobrepostos escolhem o piso)
  surfaceAt?(x: number, z: number): Surface; // piso nesse ponto (pedra por padrão)
  // (DESIGN.md §237, «A água: a sala de teste») UM PASSO acabou de soar aqui (local da sala; `kind` = o piso que o motor tocou: 'water', 'wet'...).
  // A sala mostra o que o pé fez (na água: o respingo e o anel, agua.ts); o som já é do motor (sfx.step)
  onStep?(kind: string, x: number, z: number): void;
  ambience?: Ambience; // vento, gotas e o tamanho do som da sala (§60)
  dieFloor(x: number, z: number): number; // chão "inclinado" (rampa) para o dado
  update(dt: number, t: number): void;
  antesDoQuadro?(r: THREE.WebGLRenderer): void; // logo antes de o mundo ser desenhado, com quem joga nesta sala (os recortes da sombra nas salas brancas do cap. 6)
  holdsDie(): boolean; // true = não recolhe o dado sozinho (ex.: placa apertada)
  onDieRest?(): void;
  exitReached?(): boolean; // só a última sala: fim da demonstração
  // (DESIGN.md §135) o fim da demonstração numa sala que não é a última (a Biblioteca: depois da cena do giz, quem segue o Escrivão no escuro)
  demoEnd?(): boolean;
  // LIGAÇÕES FORA DA FILA (DESIGN.md §135): uma passagem desta sala para uma sala que não é a vizinha na lista (a s9 e a Biblioteca, nos dois
  // andares). `id` junta as duas pontas; `at` = onde a geometria da sala acaba (local; dx, dz = para fora dela); `y` = o chão ali (local); a
  // ponta com `own` é a dona do corredor de ligação. O motor faz o corredor, a passagem para desenhar uma sala da outra e o caminho no mapa
  // (§136.1) `dress`: a ponta dona veste o corredor de ligação, como `dressCorridor` (o Arquivo Alto: o corredor da porta alta)
  // (DESIGN.md §209) `vertical`: a ligação é um ALÇAPÃO (uma sala em cima da outra, o atalho da s10 do capítulo 3 ao poço do contrapeso da s9 do
  // capítulo 2): sem corredor; o motor faz só a passagem (a caixa entre os dois `y`, para desenhar uma sala da outra) e o ponto no mapa, e o
  // mapa só o mostra quando `aberta()` diz que sim (a ponta dona decide)
  // `quando` (a ponta dona): uma sala só se desenha vista da outra quando isto diz que sim (como em `views`)
  // `se` (a ponta dona): no mapa do caderno, a ligação só aparece com este marco (a volta da s15 à s1, no cap. 6)
  links?: { id: string; at: Opening; y: number; se?: Flag; own?: boolean; vertical?: boolean; aberta?: () => boolean; quando?: () => boolean; dress?: (pts: XZ[], y: number, toRoom: (v: THREE.Vector3) => THREE.Vector3) => CorridorDress | undefined }[];
  // (DESIGN.md §209) a faixa de altura (local, dos pés) em que esta sala vale para o motor saber onde está o jogador (`roomAt`): duas salas uma
  // em cima da outra, ligadas por um alçapão, dividem a coluna dele no plano do piso (abaixo, a de baixo; acima, a de cima)
  faixaY?: { min?: number; max?: number };
  minha?(x: number, z: number, pes: number): boolean; // (docs/cap6/puzzles.md §19) um lugar que é desta sala mesmo fora da `caixa` dela, e vem antes de todas: a escada de serviço do poço
  fora?(x: number, z: number, pes: number): boolean; // (docs/cap7) um lugar que cabe na `caixa` da sala e não é dela: a sala do Juiz, por baixo do patamar da descida
  // (DESIGN.md §209) a velocidade do passo do jogador neste ponto (local; `feet` = os pés, local), 1 = a de sempre: os degraus de mão (uma subida
  // íngreme de verdade, como uma rampa) sobem devagar
  ritmo?(x: number, z: number, feet: number): number;
  // (DESIGN.md §136.1) UMA SALA VISTA DE OUTRA por uma abertura que não é passagem (a grade no chão do Arquivo Alto, por onde se vê a Balança do
  // capítulo 1 lá embaixo): `room` = o nome da outra (sem «Sala N ·»), `box` = a caixa da abertura (local: x0, y0, z0, x1, y1, z1). O motor
  // desenha a outra sala só quando essa caixa está à vista, como as vizinhas (e `quando` diz que sim: a porta aberta, o jogador na varanda)
  views?: { room: string; box: [number, number, number, number, number, number]; quando?: () => boolean }[];
  // (cap. 5, a varanda 5→6) a sala seguinte só se vê desta, e esta dela, quando isto diz que sim (uma galeria que dobra duas vezes entre as duas portas)
  vistaSeguinte?: () => boolean;
  // (docs/cap6/peso.md) a saída desta sala não é uma porta comum: `boca` = a boca dela é mais larga que uma porta (só a entrada da seguinte corta a vista); `varanda` = o
  // caminho até a seguinte é aberto dos lados, e quem está nele vê as vizinhas sem ser por porta nenhuma: ali nada se corta (engine/corteporta.ts)
  saidaLarga?: 'boca' | 'varanda';
  // antes do capítulo 4: as vizinhas (pelo nome) de que, estando nesta sala, só se desenha o que a porta deixa ver (do 4 em diante são todas)
  cortaVizinhas?: string[];
  // (DESIGN.md §136) a entrada desta sala NÃO vem da porta da sala anterior na lista: vem por uma das `links` (o Arquivo Alto, que se entra pela
  // porta alta da Biblioteca, depois da s9). O motor não faz o corredor da fila entre as duas, nem a passagem, nem o caminho no mapa
  linkedEntry?: boolean;
  passage?: PassageRig; // (a sala de passagem entre capítulos: o Poço de Carga; a descida «Até a Rocha», do 2 para o 3)
  // (DESIGN.md §191) A COR NO CAMINHO: uma sala que liga dois capítulos diz, pelo ponto (local, pés em `feet`), quanto da paleta de um já passou
  // para a do outro (k = 0 só `de`, 1 só `para`); o motor mistura as duas em pontilhado. Sem isto, a paleta é a de `chapter`
  paleta?(x: number, z: number, feet: number): { de: number; para: number; k: number };
  // (cap. 6, s13) a sala sem quinas: a pedra dela, desenhada com alfa 0, não recebe a sombra de contato nem o contorno do pós-processo; quem está nela, sim
  lisa?: boolean;
  // (DESIGN.md §210) O VÉU: a imagem do mundo vai para uma cor chapada, [r, g, b, quanto] (0..1, na cor da tela), com o dado e a mão por cima,
  // inteiros (a luz que toma a tela no corredor da sala do Juiz). Sem isto, ou com `quanto` 0, nada
  veu?(): [number, number, number, number] | null;
  // (DESIGN.md §210) A MÃO DESCE PARA O CANTO (0..1, a sala suaviza): o dado da mão sai da frente do que se tem de ver inteiro, como na lousa-painel
  // (o Juiz na revelação)
  semMira?: boolean; // (cap. 7) o cubo claro que mostra onde o dado vai pousar não aparece: não há onde o usar, e na pedra lisa lia-se como uma mancha
  gizFora?(): boolean; // (cap. 7, s3) o giz sai da mão dele: está noutra
  maoNoCanto?(): number;
  // (DESIGN.md §191) depois de montar o mundo, o motor diz se há uma sala depois desta na lista (a descida do capítulo 3 tampa a boca do túnel
  // enquanto a sala seguinte não existe)
  seguinte?(tem: boolean): void;
  // (DESIGN.md §161) A SALA DO FIM DE UM CAPÍTULO SEM A SALA SEGUINTE (a Balança Grande, o fim do capítulo 2): na passagem de fecho (`'fim'`), o
  // olhar volta para `olhar` (local) e, no tremor da Casa, `pende()` (as balanças oscilam e voltam ao IGUAL)
  fecho?: { olhar: THREE.Vector3; pende?(): void };
  // (§239) a sala de onde sai a VIAGEM entre as metades do mundo (engine/viagem.ts): a boca do poço fica a `boca` m da porta de saída (no fim
  // do corredor; sem ela, no fim do corredor do motor), com o chão de cima a `y` do chão da sala
  viagem?: { boca?: number; y?: number };
  // (§271) AS CABINES da divisa que PARAM nesta sala (o elevador da cidade à Biblioteca): o meio do poço e o lado da porta (locais; `y` = o chão),
  // para onde vai (`alvo`: a chave da sala da outra metade, que tem a cabine de volta), se sobe, e quando já existe (`pronta`). `parada(on)`: a
  // sala esconde o que tem no lugar da cabine enquanto a de verdade (engine/viagem.ts) está ali
  cabines?: { x: number; z: number; y: number; dx: number; dz: number; alvo: string; sobe: boolean; pronta(): boolean; parada?(on: boolean): void; marco?: Flag }[]; // (`marco`: chegar por esta viagem o marca)
  // O CORREDOR VESTIDO (DESIGN.md §126.1): a sala veste o corredor de ligação que sai da porta dela (`pts` e `y` do MUNDO; `toRoom` leva um
  // ponto do mundo para as coordenadas da sala: as luzes e as caixas do dado do corredor ficam com ela). Sem isto, o corredor genérico.
  dressCorridor?(pts: XZ[], y: number, toRoom: (v: THREE.Vector3) => THREE.Vector3): CorridorDress | undefined;
  reset(): void;
  // (L3, DESIGN.md §159) A SALA VOLTA AO COMEÇO depois de uma recusa (`ctx.recusa`): tudo o que o jogador montou (cordas refeitas, cestos e
  // pedras pendurados, braseiros apagados e o óleo cheio, placas em cima, gangorras, pontes e lajes, frases apagadas, o giz que ele ESCREVEU).
  // NÃO volta: segredos abertos, constelações, gemas e folhas, o que o giz LEU (a lisa esfregada) e o que só se lê (o pano queimado). Diferente
  // de `reset()`, que é recomeçar do zero (o novo jogo, a tecla R), segredos inclusive. Sem isto, o motor chama `reset()`.
  recomecar?(): void;
  // (L3, testes) o ESTADO DO PUZZLE da sala, um objeto simples (números, textos, listas): o motor guarda o do começo, logo depois de montar a
  // sala (`estadoInicial`), e no desenvolvimento confere que o `recomecar()` leva de volta a ele (avisa no console se não; `__mdd.estado`)
  estado?(): unknown;
  // salvamento: deixar a sala como resolvida (ao carregar um jogo salvo, as salas de trás voltam abertas) e saber se ela está resolvida
  skip?(): void;
  // (§273) agora o dado NÃO pergunta nada nesta sala (o altar em cena: da pedra rachada até a face nova e a conversa dela)
  semPergunta?(): boolean;
  isSolved?(): boolean;
  bonus?(): boolean; // achou o segredo da sala?
  dispose(): void;
}

// A PASSAGEM ENTRE CAPÍTULOS (DESIGN.md §122): o que uma sala de passagem (o Poço de Carga) dá à cena. Pontos LOCAIS da sala (pés em `feet`).
export interface PassagePoint {
  x: number;
  z: number;
  feet: number;
}
export interface PassageRig {
  // o capítulo que esta descida ABRE (padrão 2, o Poço de Carga). A do 3 («Até a Rocha», DESIGN.md §191) não tem cena própria na entrada: ela é o
  // caminho do fecho do capítulo 2, que continua andando por ela; o `meio` dela é onde o título do capítulo novo aparece, perto do pé da escada
  abre?: number;
  patamar: PassagePoint & { olhar: THREE.Vector3 }; // onde o jogador para, na beira, e para onde olha (para baixo)
  caminho: PassagePoint[]; // a descida, do patamar ao pé da escada
  meio: PassagePoint & { olhar: THREE.Vector3 }; // de onde se olha para cima, e para onde
  fim: PassagePoint & { olhar: THREE.Vector3 }; // o pé da escada, e para onde se olha (a porta da sala seguinte)
  push(vx: number, vz: number): void; // a Casa pende: as correntes balançam
  dust(): THREE.Vector3[]; // o pó solto (pontos do MUNDO), para o tremor derrubar
  chapter(n: number | null): void; // força a paleta (null = pela altura)
}

export type RoomBuilder = (ctx: Ctx) => Room;
