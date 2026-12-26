// AS GEMAS (DESIGN.md §69, decidido com o Pedro): são 21 no jogo todo, a soma das faces de um dado (1+2+3+4+5+6). Cada uma vai para um FURO
// do dado aberto em cruz talhado no fundo do caderno (a parte dura de dentro da capa de trás). Elas enchem o dado EM ORDEM, não por sala: a 1ª
// fecha a face 1; a 2ª e a 3ª, a face 2; da 4ª à 6ª, a face 3; e assim até a 21ª. Por capítulo: 3, 3, 3, 4, 4, 4.
// Com as 21, depois de qualquer um dos três finais, vem o epílogo (HISTORIA.md).

export const GEM_TOTAL = 21;
export const GEMS_PER_CHAPTER = [3, 3, 3, 4, 4, 4] as const;

// as gemas que já existem no jogo (o id é o que fica salvo no caderno)
export const GEMS: { id: string; chapter: number; room: string; where: string }[] = [
  { id: 'cisterna', chapter: 1, room: 'Os Nichos e a Cisterna', where: 'o reflexo na água da Cisterna (sala 5)' },
  { id: 'papel', chapter: 1, room: 'A Biblioteca', where: 'atrás do terceiro livro de boato queimado, na Ala do Papel (sala 11)' },
  { id: 'c6', chapter: 1, room: 'O Claustro do Vento', where: 'a constelação C6 (sala 21)' },
  { id: 'c7', chapter: 2, room: 'A Casa das Máquinas', where: 'a constelação C7 (cap. 2, s4): o IGUAL das vigas, o braseiro que sobe' },
  // (a C8 foi refeita em 05/12, DESIGN.md §156: o mesmo id, a mesma sala, o mesmo nicho; quem já pegou a gema da versão antiga continua com ela)
  { id: 'c8', chapter: 2, room: 'O Mirante dos Pesos', where: 'a constelação C8 (cap. 2, s11): a lona que queima, a capa polida do parapeito que o giz mostra, as placas que travam; CONTAR, o braseiro que sobe' },
  { id: 'esc', chapter: 2, room: 'A Balança que Fala', where: 'a borda alta do Escrivão (cap. 2, s15): a laje em contrapeso sobe com quem pisa nela e põe o dado no cesto' },
  { id: 'c9', chapter: 3, room: 'Pela Metade', where: 'a constelação da fenda C9 (cap. 3, s9): do meio da laje do vão, as luzes das paredes escrevem VER (norte) e DE NOVO (sul); a giz nas duas casas do nicho da margem oeste, o nicho abre' },
  // (DESIGN.md §223) as outras duas do capítulo 3: o ábaco do Contador e a gema da volta, na Biblioteca (só depois do Eco)
  { id: 'abaco', chapter: 3, room: 'Fique à Vontade', where: 'o ábaco do Contador (cap. 3, s10): ele conta a partir do ábaco e só fica contente CONTANDO; 555 no ábaco e um passo, e ele conta até o número dele, 1000' },
  { id: 'volta', chapter: 3, room: 'A Biblioteca', where: 'a mesa de luz da Ala das Pedras (cap. 1, a volta pelo atalho; só depois do Eco): a cruz de MAIS furada, as covas de MENOS no chão; o eco do Peso numa ponta da cruz, o dado de Fogo na outra' },
  // (DESIGN.md §252) a 1ª do capítulo 4: o nicho da metade que caiu, em «O Pátio Partido» (só com ?cap4=1)
  { id: 'patio', chapter: 4, room: 'O Pátio Partido', where: 'o nicho da metade que caiu (cap. 4, s7): a laje que trancava o portão tem um nome de cada lado (DOIS no pátio, CINCO por dentro); o lintel trocado diz PEDRA DOIS IGUAL PEDRA CINCO' },
  // (DESIGN.md §254) a 2ª do capítulo 4 (a «gema 3» da planta): a tampa do canto escondido, em «Os Que Ficaram» (só com ?cap4=1)
  { id: 'cidade', chapter: 4, room: 'Os Que Ficaram', where: 'a tampa do canto escondido atrás de H3 (cap. 4, s10): o nome da criança que falta são os pontos comuns aos dois mais velhos; escrito na parede da família, um deles vai ao canto; na tampa, o nome dele ao lado do da criança' },
  // (docs/cap4/puzzles.md §14) a 3ª do capítulo 4 (a «gema 1» da planta): a constelação C10, em «Verde» (só com ?cap4=1)
  { id: 'c10', chapter: 4, room: 'Verde', where: 'o nicho da parede sul (cap. 4, s14), a constelação C10: no chão do fundo, o céu de cristal; a que vaga (o cristal maior) passa pelas quatro fixas e volta aonde começou, e o caminho dela escreve TEMPO na moldura' },
  // (docs/cap4/puzzles.md §18) a 4ª do capítulo 4 (a «gema 2» da planta), o segredo de volta: o Museu dos Nomes, na Biblioteca (só com ?cap4=1, depois da Troca)
  { id: 'museu', chapter: 4, room: 'A Biblioteca', where: 'o nicho da parede do fundo do Museu dos Nomes (cap. 1, a volta pelo elevador da cidade; só depois da Troca): a conta em cima dele, sete nomes, zero coisa, um igual; cada coisa no nome logo mais pesado que ela, a porta no plinto do Átrio' },
  // (docs/cap5/puzzles.md §3) a 1ª do capítulo 5 (a «gema 1» da planta): o sétimo cacho, em «Frio nos Pés» (só com ?cap5=1)
  { id: 'contrapeso', chapter: 5, room: 'Frio nos Pés', where: 'o nicho ao lado do prato da PENA (cap. 5, s3): um sétimo cacho no escuro do teto pesa o que o dado pesava; o pino dele está num vão do pé do patamar, atrás, e uma placa faz as vezes da corrente; com as sete embaixo e a balança nivelada sem o dado, o nicho abre' },
  // (docs/cap5/puzzles.md §13) a 2ª do capítulo 5 (a «gema 2» da planta): o desvio da calha, em «O Abismo» (só com ?cap5=1)
  { id: 'desvio', chapter: 5, room: 'O Abismo', where: 'o nicho da parede do oeste, por cima da beirada (cap. 5, s13): três palavras no fundo da calha que só se leem escorregando, DADO, ACIMA, ABAIXO; a tranca pede quantas vezes o dado foi para cada lado na descida da s12, contado de seis em seis' },
  // (docs/cap5/puzzles.md §15) a 3ª do capítulo 5 (a «gema 3» da planta): a constelação C11, em «Quase Sem Som» (só com ?cap5=1)
  { id: 'c11', chapter: 5, room: 'Quase Sem Som', where: 'o nicho da parede sul (cap. 5, s15), a constelação C11: cinco estrelas que só o reflexo do chão tem, por cima dos nove anéis; o rastro do ENTÃO liga as quatro pontas em volta da do meio e escreve VER' },
  // (docs/cap5/puzzles.md §17) a 4ª do capítulo 5 (a «gema 4» da planta), o segredo de volta: «O Fogo que Corre», do capítulo 1 (só com ?cap5=1, depois do Deslizar)
  { id: 'seguir', chapter: 5, room: 'O Fogo que Corre', where: 'o nicho ao lado da entrada (cap. 1, a volta; só depois do Deslizar): a frase que o SEGUIR do alto da entrada começava, ACENDER UM ENTÃO ACENDER TODOS TEMPO; os nove braseiros ao mesmo tempo com um só da mão, o do meio da frente, e o dado empurrado canaleta acima até os três altos' },
  // (docs/cap6/puzzles.md §7) a 1ª do capítulo 6 (a «gema 1» da planta): a exceção, em «Corrente de Ar» (só com ?cap6=1)
  { id: 'visita', chapter: 6, room: 'Corrente de Ar', where: 'o canto atrás da lâmina baixa (cap. 6, s6): ela diz TODOS IR CONFIRMADO, e atrás dela mora um que não vai; entra-se pelo lado, com a comprida riscada, e no avesso a frase tem dois lugares para o giz: TODOS MENOS UM IR' },
  // (docs/cap6/puzzles.md §10) a 2ª do capítulo 6 (a «gema 2» da planta): a constelação C12, em «Vista Cansada» (só com ?cap6=1)
  { id: 'c12', chapter: 6, room: 'Vista Cansada', where: 'o nicho da parede sul (cap. 6, s9), a constelação C12: na parede do leste, em cal, três linhas brancas partidas, que só se veem no escuro; os pontos são o que não está escrito, e na lousa do nicho cada ponto é um furo sem tampão' },
  // (docs/cap6/puzzles.md §13) a 3ª do capítulo 6 (a «gema 3» da planta), de sala: em «Papel de Seda» (só com ?cap6=1)
  { id: 'seda', chapter: 6, room: 'Papel de Seda', where: 'o nicho da parede sul (cap. 6, s12): TODOS VER IGUAL; com os dois fogos acesos, a mesma frase lida dos dois lados da fila (o cinco nas duas pontas, feito de um e quatro e de dois e três, e SALA no meio), e as outras duas folhas riscadas' },
  // (docs/cap6/gema4.md) a 4ª do capítulo 6 (a «gema 4» da planta), o segredo de volta: «O Arquivo Alto», do capítulo 2 (só com ?cap6=1, depois do Atravessar)
  { id: 'arquivo', chapter: 6, room: 'O Arquivo Alto', where: 'o nicho das costas da estela da lei (cap. 2, a volta; só depois do Atravessar): quatro descansos da balança, cada um com cinza nova, todos com os pratos iguais e duas verdades de pé; três com o dado do NÃO cravado numa tábua, e o último é a resposta velha' },
];

// quantas faces estão completas com n gemas
export function facesDone(n: number) {
  let f = 0;
  let need = 0;
  while (f < 6 && n >= need + f + 1) {
    need += f + 1;
    f++;
  }
  return f;
}
