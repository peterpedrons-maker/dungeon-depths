// A PLANTA DO MUNDO (DESIGN.md §73): onde fica cada sala e de que parede saem a porta e a entrada dela. Os números estão em `planta.json`,
// gravado pela ferramenta `tools/planta/planta_cap1.py`, e o capítulo 2 em `planta_cap2.json`, por `planta_cap2.py` (não edite os JSON à mão). As salas perguntam aqui onde pôr a porta (`planDoors`); o
// motor, onde pôr a sala (`planPlace`).
import PLANTA from './planta.json';
import PLANTA2 from './planta_cap2.json';
import type { DoorSide, EntrySide } from './kit';

const Q = new URLSearchParams(location.search);
// o mundo pela planta nova (o padrão desde o passo 3 do §73); ?planta=0 volta à fila antiga (para comparar)
// O CAPÍTULO 2 em construção (DESIGN.md §123): ?cap2=1 põe as salas dele depois do Tribunal. Sem isso o jogo publicado termina no capítulo 1.
export const CAP2 = Q.has('cap2');
// (DESIGN.md §159) AS LEIS L2 E L3 da régua nova (docs/DIFICULDADE.md): nenhuma dica de mecânica, e o erro reseta a sala (`ctx.recusa`). No
// capítulo 2 sempre (ele só existe com ?cap2=1); no capítulo 1, que está publicado, só com ?duro=1 (ou junto com ?cap2=1), até o Pedro ver o
// vídeo e isto virar o padrão. Sem a chave, o capítulo 1 fica exatamente como era.
export const DURO = CAP2 || Q.has('duro');
export const PLANTA_ON = !Q.has('lab') && !Q.has('vitrine') && Q.get('planta') !== '0';

interface Entry {
  n: string;
  d: string;
  x: number;
  z: number;
  andar: string;
  saida: (string | number)[];
  entrada: (string | number)[];
}
// (o capítulo 2 só com ?cap2=1: a planta dele foi aprovada pelo Pedro, DESIGN.md §125, mas as salas ainda estão em construção)
const SALAS = [...(PLANTA as { salas: Entry[] }).salas, ...(CAP2 ? (PLANTA2 as { salas: Entry[] }).salas : [])];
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
