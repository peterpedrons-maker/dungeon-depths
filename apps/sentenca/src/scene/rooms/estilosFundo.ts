// AS SALAS-QUADRO DE ESTILO DOS CAPÍTULOS FUNDOS (fora do jogo; só com a chave na URL): ?vitrine=cap5, cap6, cap7, juiz e casafrase (com &fase=2,
// o momento avançado). docs/cap5/arte.md, docs/cap6/arte.md, docs/cap7/arte.md, docs/casa_frase.md.
import type { RoomBuilder } from '../types';
import { buildCap5Estilo } from './cap5estilo';
import { buildCap6Estilo } from './cap6estilo';
import { buildCap7Estilo } from './cap7estilo';
import { buildCasaFrase } from './casafrase';
import { buildJuiz } from './juiz';

export const ESTILOS_FUNDO: Record<string, RoomBuilder> = {
  casafrase: buildCasaFrase,
  cap5: buildCap5Estilo,
  cap6: buildCap6Estilo,
  cap7: buildCap7Estilo,
  juiz: buildJuiz, // (o Juiz como personagem: a cátedra, o sopro, a boca; quadro de teste, docs/cap7/arte.md)
};
