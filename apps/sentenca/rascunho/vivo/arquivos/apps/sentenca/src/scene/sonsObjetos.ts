// OS SONS DOS OBJETOS DOS CAPÍTULOS 2, 3 E 4 (docs/props_salas.md, «Os sons dos objetos das levas 2, 3 e 4»). O mesmo jeito dos do capítulo 1
// (`sonsCap1.ts`): `raros` da sala, só em momento calmo, sumindo com a distância, calados por 6 s depois de um gesto do jogador ou de um som da sala
// (`A_TOA`, audioCap4.ts, onde estão as misturas). Coordenadas da SALA. Se um objeto mudar de lugar, mudar o ponto aqui.
// A sala 47 («Sem Resposta») não tem nenhum, de propósito: um estalo no escuro soaria como batida de testemunha.
import type { Ambience } from './types';

type Raros = NonNullable<Ambience['raros']>;

// 28 · «O Moinho» (c2contrapeso.ts): os sacos lavados no varal, na parede do fundo
export const RAROS_MOINHO: Raros = [{ som: 'varal', cada: [60, 140], x: 0.5, y: 1.5, z: -8.8, r: 9 }];
// 29 · «Onde Dormi» (c2maquinas.ts; o salão de baixo fica em −7,6): a cortina do catre; a gota na tina da graxa, na face do patamar
export const RAROS_MAQUINAS: Raros = [
  { som: 'cortina', cada: [60, 140], x: 16.4, y: -6.4, z: -17, r: 10 },
  { som: 'graxa', cada: [70, 160], x: 0, y: -7.2, z: -3.5, r: 8 },
];
// 37 · «O Caracol» (c2lacuna.ts): a lona grande e a madeira do andaime, no alto da parede do fundo (o alcance é maior: estão a 5 e 7 m do chão)
export const RAROS_CARACOL: Raros = [
  { som: 'lonaObra', cada: [60, 140], x: -3.3, y: 7.4, z: -16.9, r: 14 },
  { som: 'andaime', cada: [80, 180], x: -1.3, y: 5.4, z: -17.5, r: 13 },
];
// 45 · «Vertigem» (c3vertigem.ts): a lona do abrigo, no vento da fenda; a carroça de mão
export const RAROS_VERTIGEM: Raros = [
  { som: 'lonaAbrigo', cada: [50, 120], x: -11.4, y: 1.5, z: -11, r: 10 },
  { som: 'carroca', cada: [80, 180], x: -7.9, y: 0.7, z: -3.9, r: 9 },
];
// 46 · «Temos Visita» (c3visita.ts): as capas na régua de pregos; a gota no pote da mesa das visitas
export const RAROS_VISITA: Raros = [
  { som: 'capas', cada: [70, 160], x: -6, y: 1.4, z: 1.9, r: 8 },
  { som: 'gotaPote', cada: [50, 120], x: 1.7, y: 1, z: -6.5, r: 8 },
];
// 56 · «Cinzas» (c3cinzas.ts): um fio de cinza escorre do monte; o avental de couro na armação das ferramentas
export const RAROS_CINZAS: Raros = [
  { som: 'cinza', cada: [60, 140], x: 4.45, y: 0.5, z: -12.15, r: 9 },
  { som: 'avental', cada: [80, 180], x: -8.1, y: 1.2, z: -6.2, r: 8 },
];
// 61 · «Todos Contra Mim» (c3todoscontramim.ts): as capas de quem não voltou, atrás da barra. Só ali: do lado de dentro, um som a mais seria testemunha
export const RAROS_TRIBUNAL: Raros = [{ som: 'capas', cada: [70, 160], x: 4.5, y: 1.4, z: 1.9, r: 7, v: 0.85 }];
// 70 · «Arco do Triunfo» (c4pedramaisvelha.ts): a gota no pote grande, ao pé do patamar
export const RAROS_ARCO: Raros = [{ som: 'poteGrande', cada: [50, 120], x: 10.85, y: 0.5, z: -5.65, r: 9 }];
