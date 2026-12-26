// O FRISO DA GALERIA (DESIGN.md §135; a cena do giz, docs/cap2/textos.md §2): na parede do 2º andar da Biblioteca, na altura dos olhos, uma
// palavra talhada por sala, na ordem do caminho; na cena do giz, a Casa acende as das salas por onde o jogador passou, uma depois da outra,
// até chegar no Escrivão. Os respiros não entram: são as pausas («cada sala é uma palavra, cada porta uma pausa», autos.ts).
//
// HOJE cada sala dá o TÍTULO DOS AUTOS dela (`ROOM_AUTOS`): é uma palavra por sala, já do léxico e já escrita no jogo, e a fileira delas é a
// frase que ele atravessou («A Casa inteira é uma frase.»). [narrador] Se o friso tiver de ser a FRASE DA PORTA de cada sala (textos.md §2), basta
// trocar `words` de cada entrada aqui: a cena mede o comprimento de cada uma e reparte o friso sozinha.
import { AUTOS_CAP3, AUTOS_CAP4, AUTOS_CAP5, AUTOS_CAP6, AUTOS_CAP7, ROOM_AUTOS } from './autos';

export interface FrisoEntry {
  room: string; // o nome da sala em português (a chave de roomnames.ts), sem o «Sala N · »
  words: string[]; // ids do léxico
}

// (só os capítulos 1 e 2: os autos dos capítulos 3 e 4 ficam nas salas deles, fora da galeria; DESIGN.md §220)
export const FRISO: FrisoEntry[] = Object.entries(ROOM_AUTOS)
  .filter(([room]) => !(room in AUTOS_CAP3) && !(room in AUTOS_CAP4) && !(room in AUTOS_CAP5) && !(room in AUTOS_CAP6) && !(room in AUTOS_CAP7))
  .map(([room, w]) => ({ room, words: [w] }));
