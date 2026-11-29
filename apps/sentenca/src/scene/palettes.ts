// AS PALETAS POR CAPÍTULO (DIRECAO_DE_ARTE.md §4.1 e §9): a LUT muda por capítulo, nunca por sala. Dentro do capítulo variam a luz e a névoa.
// A do capítulo 1 (~66 cores) mora no motor (scene.ts, `PALETTE`); aqui ficam as dos capítulos seguintes. Uma sala diz o seu capítulo em
// `Room.chapter` (sem isso, 1) e o motor troca a tabela quando o jogador entra nela (docs/cap2/arte.md).
//
// REGRAS QUE ATRAVESSAM TODAS (§9 e §10.1): a paleta encolhe e escurece conforme se desce; ficam SEMPRE, iguais às do capítulo 1:
//   · o laranja do fogo (é a chama que o jogador carrega) e a pedra acesa por ele;
//   · o dourado da escrita acesa (a voz da Casa e do Juiz);
//   · o roxo, o ouro do debrum e o vermelho dela (nos capítulos fundos ela vira, sem fazer nada, a coisa de mais cor do quadro);
//   · o marfim das frases apagadas e o verde-limão da cal (a gramática dos puzzles não muda de cara).

// CAPÍTULO 2 · PESO (47 cores): "ainda perto da borda; construída, mais pesada e mais baixa". Pedra molhada verde-cinza, ferro azulado,
// ferrugem. Sai o que era do capítulo 1 e não tem motivo aqui: o roxo-acinzentado da cripta, o marrom-arenito, o ciano e o azul do céu aberto
// (o céu vira o azul do ferro), metade dos tons de madeira.
export const PALETTE_CAP2 = [
  // os pretos e a PEDRA ÚMIDA, do fundo ao claro (o verde-cinza manda: é a cor do capítulo)
  '#000000', '#090c0c', '#121817', '#1b2321', '#26302d', '#323d39', '#424e49', '#56635d', '#6e7b74', '#909c94',
  // o FERRO AZULADO (correntes, ferragens, contrapesos; a luz fria que desce dos furos estreitos)
  '#1a2230', '#2a3446', '#3e4c62', '#5c6c86', '#8698b4',
  // o claro da pedra molhada que pega luz (o brilho da água) e o branco
  '#bcc6c0', '#ffffff',
  // a pedra ACESA pela chama: OLIVA, não marrom (a tocha numa parede verde-cinza passa por aqui sem saltar do verde ao laranja, e o capítulo
  // continua verde mesmo perto do fogo; os dois tons de pedra morna impedem que a parede acesa caia no dourado da escrita ou na ferrugem);
  // a madeira velha e a FERRUGEM (marrom e apagada, do escuro ao claro: nunca nos vermelhos do fogo). O marrom escuro é a MADEIRA
  // DAS PORTAS na sombra (sem ele a porta caía no vermelho dela, '#4a1020', e lia como pintada de sangue)
  '#382818', '#2c281c', '#4a4430', '#6c4a32', '#6e5a44', '#7e7656', '#9c8264', '#ad9f78', '#985a32',
  // o FOGO (nunca sai) e o alto da luz dele
  '#5a1a10', '#a8321a', '#ff5a1f', '#ffb02e', '#fff3a8', '#d89a5c', '#f0c890',
  // o DOURADO da escrita acesa (nunca sai)
  '#6a4a1a', '#a87a28', '#d4ac4e', '#f0d880',
  // o MARFIM das frases apagadas (nunca sai)
  '#d6cbb0',
  // ELA: o roxo e o vermelho (nunca saem)
  '#4a3a7a', '#7a5ab0', '#b18cff', '#4a1020', '#a02840', '#ff4d6d',
  // o LIMO e a CAL (o verde-limão só aparece no escuro da Casa)
  '#2c4a34', '#7fffb0',
];

export const PALETTES: Record<number, string[]> = { 2: PALETTE_CAP2 };
