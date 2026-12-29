// A PLANTA DO MUNDO (DESIGN.md §73): onde fica cada sala e de que parede saem a porta e a entrada dela. Os números estão em `planta.json`,
// gravado pela ferramenta `tools/planta/planta_cap1.py`, e o capítulo 2 em `planta_cap2.json`, por `planta_cap2.py` (não edite os JSON à mão). As salas perguntam aqui onde pôr a porta (`planDoors`); o
// motor, onde pôr a sala (`planPlace`).
import PLANTA from './planta.json';
import PLANTA2 from './planta_cap2.json';
import PLANTA3 from './planta_cap3.json'; // (§192: a do capítulo 3, por `planta_cap3.py`, só com ?cap3=1)
import PLANTA4 from './planta_cap4.json'; // (§240: a do capítulo 4, por `planta_cap4.py`, só com ?cap4=1)
import PLANTA5 from './planta_cap5.json'; // (a do capítulo 5, por `planta_cap5.py`, só com ?cap5=1)
import PLANTA6 from './planta_cap6.json'; // (a do capítulo 6, por `planta_cap6.py`, só com ?cap6=1)
import PLANTA7 from './planta_cap7.json'; // (a do capítulo 7, por `planta_cap7.py`, só com ?cap7=1)
import type { DoorSide, EntrySide } from './kit';
import { DEMO } from '../demo';
declare const __ATE__: number; // (o playtest: só até este capítulo; ../demo.ts)

const Q = new URLSearchParams(location.search);
// o mundo pela planta nova (o padrão desde o passo 3 do §73); ?planta=0 volta à fila antiga (para comparar)
// O CAPÍTULO 2 (DESIGN.md §123): as salas dele vêm depois do Tribunal. PUBLICADO desde 08/12 (DESIGN.md §182): é o padrão, sem chave na URL
// (antes só com ?cap2=1, que continua valendo e não muda nada). Só para teste, ?cap2=0 volta ao jogo antigo: o fim no capítulo 1, sem o duro.
// (A VERSÃO DEMO, DESIGN.md §224: `npm run build:demo`; só o capítulo 1, na versão dura, e nenhuma chave da URL abre outra coisa)
export const CAP2 = DEMO || __ATE__ < 2 ? false : Q.get('cap2') !== '0';
// (DESIGN.md §159) AS LEIS L2 E L3 da régua nova (docs/DIFICULDADE.md): nenhuma dica de mecânica, e o erro reseta a sala (`ctx.recusa`); com
// elas, o fim do capítulo 1 duro (o Claustro, a Memória e o Tribunal, §163). O PADRÃO desde 08/12 (§182), junto com o capítulo 2; com ?cap2=0
// (o jogo antigo, só para teste) desliga, menos se vier também ?duro=1.
export const DURO = DEMO ? true : CAP2 || Q.has('duro');
// O CAPÍTULO 3 (DESIGN.md §191; a planta em docs/cap3/planta.md): PUBLICADO desde 15/12 (pedido do Pedro): é o padrão, sem chave na URL (antes só
// com ?cap3=1, que continua valendo e não muda nada). A porta da Balança Grande leva à descida «Até a Rocha» e às salas do capítulo. Só para teste,
// ?cap3=0 volta ao jogo de antes: o capítulo 2 acabando na tela de fim da demonstração.
export const CAP3 = DEMO || __ATE__ < 3 ? false : CAP2 && Q.get('cap3') !== '0';
// O CAPÍTULO 4 (DESIGN.md §240; a planta aprovada em docs/cap4/planta.md): PUBLICADO desde 23/12 (pedido do Pedro; DESIGN.md §280): é o padrão, sem
// chave na URL (antes só com ?cap4=1, que continua valendo e não muda nada). A METADE B do mundo (§234, engine/constants.ts) tem as 17 salas dele, e
// a viagem do fim do capítulo 3 chega na s1. Só para teste, ?cap4=0 volta ao jogo de antes: o capítulo 3 acabando na tela de fim.
export const CAP4 = DEMO || __ATE__ < 4 ? false : CAP3 && Q.get('cap4') !== '0';
// OS CAPÍTULOS 5, 6 E 7: PUBLICADOS desde 26/12 (pedido do Pedro: «vai fazendo tudo até ficar pronto»; DESIGN.md §308): são o padrão, sem chave na URL
// (`?cap5=1`, `?cap6=1` e `?cap7=1` continuam valendo e não mudam nada). Só para teste, `?cap5=0`, `?cap6=0` e `?cap7=0` voltam ao jogo que acaba no
// capítulo anterior, com a tela «Continua no capítulo...» dele.
// O 5 (docs/cap5/planta.md): as salas entram na metade B, depois da s17 do capítulo 4; entra-se pelo portão do cais, em «Os Que Ficaram»
export const CAP5 = DEMO || __ATE__ < 5 ? false : CAP4 && Q.get('cap5') !== '0';
// O 6 (docs/cap6/planta.md): entra-se pelo portão PEQUENO, no fundo do abismo (rooms/c5abismo.ts)
export const CAP6 = DEMO || __ATE__ < 6 ? false : CAP5 && Q.get('cap6') !== '0';
// O 7 (docs/cap7/planta.md): entra-se pela porta da luz, na última sala do 6
export const CAP7 = DEMO || __ATE__ < 7 ? false : CAP6 && Q.get('cap7') !== '0';
// (o LINK DE TESTE do capítulo 3, engine/ir.ts: ?cap3=1&ir=rocha começa na Balança Grande resolvida, diante da porta; ?cap3=1&ir=<a sala> começa
// numa sala. Um jogo de teste que não grava nada no aparelho)
// (DESIGN.md §210) A SALA DO JUIZ (?ir=juiz, rooms/juizsala.ts): o corredor que se desfaz, o branco, o escuro e a revelação do Juiz, numa sala só,
// FORA da planta (o capítulo 7 ainda não tem mapa: CLAUDE.md, «o mapa vem antes»). Um jogo de teste: nada gravado, nenhum furo, gema ou salvo
export const JUIZ = DEMO ? false : Q.get('ir') === 'juizprova'; // (era ?ir=juiz: o nome ficou para a sala de verdade, a s2 do capítulo 7)
export const IR = DEMO ? null : CAP3 && !JUIZ ? (Q.get('ir') ?? '').trim().toLowerCase() || null : null;
export const PLANTA_ON = DEMO ? true : !Q.has('lab') && !Q.has('vitrine') && !JUIZ && Q.get('planta') !== '0';

interface Entry {
  n: string;
  d: string;
  x: number;
  z: number;
  andar: string;
  saida: (string | number)[];
  entrada: (string | number)[];
  y?: number; // (§192, a planta do capítulo 3) a altura do chão da sala; sem ela, a da porta da sala anterior na fila
}
// (a planta do capítulo 2 foi aprovada pelo Pedro, DESIGN.md §125; fora só com ?cap2=0, o jogo antigo para teste)
// (na demo, §224, as plantas dos capítulos 2 e 3 nem entram no pacote: a condição por extenso, que o Vite troca por `false` neste arquivo)
const SALAS = [...(PLANTA as { salas: Entry[] }).salas, ...(import.meta.env.MODE !== 'demo' && CAP2 ? (PLANTA2 as { salas: Entry[] }).salas : []), ...(import.meta.env.MODE !== 'demo' && CAP3 ? (PLANTA3 as { salas: Entry[] }).salas : []), ...(import.meta.env.MODE !== 'demo' && CAP4 ? (PLANTA4 as { salas: Entry[] }).salas : []), ...(import.meta.env.MODE !== 'demo' && CAP5 ? (PLANTA5 as { salas: Entry[] }).salas : []), ...(import.meta.env.MODE !== 'demo' && CAP6 ? (PLANTA6 as { salas: Entry[] }).salas : []), ...(import.meta.env.MODE !== 'demo' && CAP7 ? (PLANTA7 as { salas: Entry[] }).salas : [])];
// (a folha «Autos» do caderno, docs/cap5/textos.md §7.5) as salas na ordem do caminho, um grupo por capítulo
export const CAMINHO: string[][] = import.meta.env.MODE === 'demo' ? [] : [PLANTA, PLANTA2, PLANTA3, PLANTA4, PLANTA5, ...(CAP6 ? [PLANTA6] : []), ...(CAP7 ? [PLANTA7] : [])].map((p) => (p as { salas: { n: string }[] }).salas.map((s) => s.n));
// PONTES: caminhos especiais entre duas salas, que passam por dentro de uma terceira (a Escadaria sai na passarela alta da Biblioteca e uma
// ponte leva às salas do claustro). `via` = pontos do caminho depois da porta (plano); `aberto` = trechos [i, i+1] que são de outra sala (a
// passarela: sem paredes, com parapeito); `ver` = as salas que ficam desenhadas enquanto o jogador está no caminho; `largura` do trecho aberto.
export interface Ponte {
  de: string;
  via: [number, number][];
  aberto: [number, number][];
  ver: string[];
  largura: number;
  y?: number; // (a altura do trecho aberto, local da sala que ele atravessa: a passarela)
}
const PONTES_ALL = ((PLANTA as unknown as { pontes?: Ponte[] }).pontes ?? []) as Ponte[];
export const PONTES: Ponte[] = PLANTA_ON ? PONTES_ALL : [];
// a ponte que atravessa a sala `name` (para ela abrir os vãos e baixar a passarela)
export const ponteThrough = (name: string) => PONTES.find((p) => p.ver.includes(name));

// a sala `name` na planta (sem o "Sala N · " do começo), ou nada (fora da planta: em fila)
export function planPlace(name: string): Entry | undefined {
  return PLANTA_ON ? SALAS.find((e) => e.n === name) : undefined;
}

// de que parede sai a porta da sala (e em que ponto dela: o z local, na parede do lado; o x local, no fundo) e por onde se entra
export function planDoors(name: string): { exit: { side: DoorSide; at: number }; entry: { side: EntrySide; at: number } } {
  const e = planPlace(name);
  return {
    exit: { side: ((e?.saida[0] as DoorSide) ?? 'B'), at: Number(e?.saida[1] ?? 0) },
    entry: { side: ((e?.entrada[0] as EntrySide) ?? 'F'), at: Number(e?.entrada[1] ?? 0) },
  };
}

export const PLAN_ORIGIN = SALAS.find((e) => e.n === 'O Poço');

// a sala é do capítulo 5? (o mapa do caderno: ele tem uma aba só dele, «K», porque fica na mesma altura do fundo da cidade)
export const noAbismo = (name: string) => planPlace(name)?.andar === 'K';
// (e o 6, a dele, «L»)
export const nasLaminas = (name: string) => planPlace(name)?.andar === 'L';
// (e o 7, a dele, «M», com moldura própria: a sala do Juiz passa para fora do resto do mundo)
export const noCentro = (name: string) => planPlace(name)?.andar === 'M';
