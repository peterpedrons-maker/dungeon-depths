// Ajudas para montar o SOM DO LUGAR das salas (Room.ambience; DESIGN.md §60). Só descreve o lugar: quem toca é o motor de som (audio.ts).

// Uma abertura por onde o vento entra: céu, boca de poço, janela de grade. Coordenadas locais da sala.
export interface Opening {
  x: number;
  z: number;
  hx?: number; // meia-largura (x) de uma abertura retangular, como um pátio a céu aberto; 0 = um ponto
  hz?: number; // meia-largura (z)
  y?: number; // altura dela (boca do poço lá em cima, janela): a distância vertical até os olhos também conta
  r: number; // até onde, além da borda, ainda se ouve o vento dela (m)
  k: number; // força do vento dentro dela / logo embaixo (0..1)
}

const EYE = 1.6;
const smooth = (u: number) => {
  const v = Math.max(0, Math.min(1, u));
  return v * v * (3 - 2 * v);
};

// o vento num ponto: o maior entre o vento de fundo da sala e o de cada abertura (que cai suave com a distância)
export function windNear(openings: Opening[], base = 0) {
  return (x: number, z: number, feetY: number) => {
    let w = base;
    for (const o of openings) {
      const dx = Math.max(0, Math.abs(x - o.x) - (o.hx ?? 0));
      const dz = Math.max(0, Math.abs(z - o.z) - (o.hz ?? 0));
      const dy = o.y === undefined ? 0 : Math.abs(o.y - (feetY + EYE)) * 0.6;
      const d = Math.hypot(dx, dz, dy);
      w = Math.max(w, o.k * smooth(1 - d / o.r));
    }
    return w;
  };
}

// O QUARTO DE CADA CAPÍTULO (docs/cap2/som.md): a camada de ambiente que muda com o lugar no dado. O motor de som (audio.ts) lê isto pelo
// capítulo da sala (`Room.chapter`, padrão 1) e vai de um quarto ao outro devagar, ao passar de uma sala para a outra. Só níveis e tempos:
// as gravações estão em public/audio/sfx (créditos em CREDITS.txt).
export interface ChapterRoom {
  windTone: number; // quanto do "ar" de sempre (o vento grave, do outro lado da pedra) fica: 1 = todo
  air: number; // o ar da catacumba funda (`c2_air`: um rio ouvido através da pedra, só o grave): nível de fundo, 0 = nenhum
  trickle: number; // a água escorrendo pela pedra (`c2_trickle`) em toda a sala, bem baixo; 0 = nenhuma
  trickleNear: number; // e quanto ela sobe perto de onde pinga (`Ambience.drips`)
  dripBase: number; // gotas em qualquer lugar da sala, mesmo sem ponto de gota (a pedra úmida): 0..1, 0 = só onde a sala diz
  dripEvery: [number, number]; // de quanto em quanto tempo (s) pode pingar
  dripFar: number; // a chance de a gota ser uma lá longe (abafada, na sala longa)
  bigDrips: number; // a chance de ser uma gota GRANDE (`drip2`: em água funda)
  dripRate: [number, number]; // a altura das gotas (rate da gravação): mais baixo = gota mais pesada
  iron: [number, number] | null; // de quanto em quanto tempo (s) range um ferro ou corre uma corrente em OUTRA sala; null = nunca
  verbLP: number; // o brilho da reverberação (Hz): pedra molhada e teto baixo abafam o agudo do eco
  sizeK: number; // a cauda longa da reverberação (o tamanho da sala multiplicado): teto baixo = menos cauda
  nearK: number; // as reflexões de perto (a sala curta): teto baixo e pilares grossos = mais
  shaft?: number; // o ECO DO POÇO (salas muito altas): quanto dos sons do mundo volta do teto, abafado e repetido baixo; 0/ausente = nada
  shaftT?: number; // e em quanto tempo (s): ida e volta até o teto (28 m ≈ 0,165 s)
  passos?: number; // (cap. 6, s13) quanto da sala volta nos passos do jogador: 1/ausente = o de sempre; só os passos, nada mais
  giz?: number; // (cap. 7) quanto o passo já é de giz e não de laje: 0/ausente = pedra, 1 = só a escrita
  caverna?: number; // (cap. 4) o ar de uma caverna enorme em volta da sala (`vg_caverna`, o mesmo do fundo do poço da cabine): nível, 0/ausente = nada
}
// (uma sala muda o quarto do capítulo dela com `Room.ambience.quarto`, só nos campos que quiser; o motor monta a mistura quando a sala muda)

export const CHAPTER_ROOM: Record<number, ChapterRoom> = {
  // 1 · Fogo: a borda, catacumba seca, com luz de fora; é o som de sempre (DESIGN.md §60)
  1: { windTone: 1, air: 0, trickle: 0, trickleNear: 0, dripBase: 0, dripEvery: [1.8, 6.5], dripFar: 0.22, bigDrips: 0, dripRate: [0.88, 1.12], iron: null, verbLP: 18000, sizeK: 1, nearK: 1 },
  // 2 · Peso: mais fundo, mais baixo e mais pesado; pedra escura e úmida, ferro e correntes (HISTORIA.md F2, DIRECAO_DE_ARTE.md §9)
  2: { windTone: 0.45, air: 0.11, trickle: 0.022, trickleNear: 0.11, dripBase: 0.32, dripEvery: [1.4, 5.0], dripFar: 0.4, bigDrips: 0.35, dripRate: [0.78, 1.02], iron: [28, 70], verbLP: 3200, sizeK: 0.82, nearK: 1.3 },
  // 3 · Eco: a FENDA (DESIGN.md §200). A obra velha pendurada num vão de rocha viva: seca e fria, o ar que sobe do fundo (o vento grave de sempre,
  // um pouco mais), o rio lá embaixo quase sumido, gota rara (e quase sempre longe, caindo no vão), a maquinaria de outra sala às vezes, e a pedra
  // que DEVOLVE: a reverberação clara (não a abafada da pedra molhada) e um pouco mais longa. (Até aqui o cap. 3 herdava o quarto úmido do 2:
  // o rio, a água escorrendo e as gotas em toda parte, e o eco abafado em 3,2 kHz, que apagava os sinos de «Domingo»)
  3: { windTone: 1.25, air: 0.045, trickle: 0, trickleNear: 0.06, dripBase: 0.08, dripEvery: [2.5, 8.0], dripFar: 0.6, bigDrips: 0.1, dripRate: [0.85, 1.05], iron: [45, 110], verbLP: 7500, sizeK: 1.05, nearK: 1 },
  // 4 · Troca: AS RUÍNAS embaixo de tudo (docs/cap4/som.md). O templo de antes, engolido por uma caverna: o ar parado e enorme dela em volta, quase sem o
  // vento de fora; nenhuma máquina longe (aqui ninguém trabalha mais); gota rara, grande e quase sempre em outro canto; a pedra seca do templo
  // devolve claro, com a cauda comprida. As águas e os cristais são de cada sala (`Ambience.fontes`)
  4: { windTone: 0.6, air: 0.03, trickle: 0, trickleNear: 0.06, dripBase: 0.06, dripEvery: [3.0, 9.0], dripFar: 0.65, bigDrips: 0.3, dripRate: [0.8, 1.0], iron: null, verbLP: 5600, sizeK: 1.1, nearK: 0.9, caverna: 0.05 },
  // 5 · Deslizar: O ABISMO POLIDO (docs/cap5/som.md). Pedra lisa e molhada em volta de um buraco de 36 m: a água da cidade entrou junto e escorre por toda
  // parte, um fio; pinga mais que nas ruínas, gota pequena e perto, ou grande e longe, lá embaixo; o liso devolve claro e de perto; por trás de tudo, o
  // vazio (o ar da caverna, um pouco mais que no 4) e nenhuma máquina. O sulco e a queda do abismo são de cada sala (`Ambience.fontes`)
  5: { windTone: 0.75, air: 0.02, trickle: 0.014, trickleNear: 0.08, dripBase: 0.16, dripEvery: [2.4, 7.5], dripFar: 0.5, bigDrips: 0.35, dripRate: [0.85, 1.1], iron: null, verbLP: 6800, sizeK: 1.1, nearK: 1.15, caverna: 0.065 },
  // 6 · Atravessar: O SILÊNCIO (docs/cap6/som.md). Rocha em folhas, seca: nada pinga, nada corre, nenhuma máquina, nem a caverna em volta; do vento de sempre, um fio. A
  // folha devolve de perto, curto e sem brilho. O pouco que soa é de cada sala (a trinca e a fresta da s1), e a Casa não respira aqui (audio.ts)
  6: { windTone: 0.2, air: 0, trickle: 0, trickleNear: 0, dripBase: 0, dripEvery: [9, 20], dripFar: 0, bigDrips: 0, dripRate: [0.9, 1], iron: null, verbLP: 4200, sizeK: 0.8, nearK: 1, caverna: 0.004 },
  // 7 · O Veredito (docs/cap7/som.md): seco como o 6; fica o fundo da Casa, o ar grave de sempre. O que muda de sala para sala: rooms/c7som.ts
  7: { windTone: 0.5, air: 0, trickle: 0, trickleNear: 0, dripBase: 0, dripEvery: [9, 20], dripFar: 0, bigDrips: 0, dripRate: [0.9, 1], iron: null, verbLP: 4200, sizeK: 0.8, nearK: 1, caverna: 0 },
};
// (docs/cap6/som.md; decisão do Pedro, 24/12) OS CAPÍTULOS SEM MÚSICA: toda sala deles e os corredores que dão nelas, sem a sala precisar dizer nada (engine/ambience.ts). A sala que
// for exceção (o último altar, a s15) diz `ambience: { get semMusica() { return !altarAceso; } }`: quando der `false`, a música pode voltar
export const SEM_MUSICA = new Set([6, 7]);
// AJUDA (docs/cap4/som.md): o quarto de um lugar MUDO, só com o fogo e os passos: nada pinga, nada corre, nem a caverna se ouve
export const QUARTO_MUDO: Partial<ChapterRoom> = { air: 0, trickle: 0, trickleNear: 0, dripBase: 0, caverna: 0, windTone: 0.35 };
export const chapterRoom = (ch = 1): ChapterRoom => CHAPTER_ROOM[ch] ?? CHAPTER_ROOM[Math.max(...Object.keys(CHAPTER_ROOM).map(Number).filter((k) => k <= ch))] ?? CHAPTER_ROOM[1];
