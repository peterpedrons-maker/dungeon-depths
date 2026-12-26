// «TAMANHO ÚNICO», a 5ª história do Contador, inteira (docs/cap6/historia5.md): os catorze planos, com a legenda. AINDA NÃO ESTÁ LIGADA AO JOGO (nem aqui em contosvivos.ts, nem em
// story/conto.ts, nem ao sino): só depois de o Pedro a ver com som. Para a ligar: `CONTOS[5] = FILME5`.
import { HISTORIA5 } from '../../story/c6contador';
import type { Filme, PlanoConto } from './contosvivos';
import { pano4, vesteOManto } from './tamanho';
import { oMantoPassa, pano9 } from './tamanho2';
import { aSombra, pano14 } from './tamanho3';
import { aPalavraSobe, ESC2, ninguem, oPoJunta, segueAEscrita } from './tamanho4';
import { aLuzVazia, aManta, pano6, tocaLhe } from './tamanho5';
import { aParedeInteira, faltaPano, livre, pano13, sobraPano, TROCA11, TROCA12 } from './tamanho6';
import { bancoComPano, bancoRiscado, riscaBanco } from './tamanho7';
import { HORA } from './vivo';

const LISTA5: PlanoConto[] = [
  { nr: 1, d: 5.5, f: oPoJunta, ato: 0 }, // 1 o pó junta-se numa pessoa; tem frio
  { nr: 2, d: 5.5, f: segueAEscrita, ato: 0 }, // 2 segue a escrita da parede
  { nr: 3, d: 5.5, f: ninguem, ato: 0 }, // 3 ninguém: o banco ainda balança
  { nr: 4, d: 6.5, f: vesteOManto, ato: 1 }, // 4 veste o manto; a mão escreve sozinha
  { nr: 5, d: 4.5, f: aPalavraSobe, ato: 1 }, // 5 a palavra sobe e sai pelo buraquinho
  { nr: 6, d: 7.5, f: aManta, ato: 1, leg: [0, 0.6, 3.2] }, // 6 os três passam; ela deixa-lhe a manta
  { nr: 7, d: 5.0, f: aLuzVazia, ato: 1, leg: [1, 2.2, 3.9] }, // 7 a luz vazia; uma bota
  { nr: 8, d: 5.0, f: tocaLhe, ato: 2 }, // 8 toca-lhe no ombro
  { nr: 9, d: 5.5, f: oMantoPassa, ato: 2 }, // 9 o manto passa
  { nr: 10, d: 5.5, f: livre, ato: 2 }, // 10 livre; de pontinhos
  { nr: 11, d: 6.0, f: sobraPano, ato: 3, leg: [2, 0.8, 5.2] }, // 11 sobra pano
  { nr: 12, d: 4.5, f: faltaPano, ato: 3 }, // 12 falta pano; três no banco
  { nr: 13, d: 6.0, f: aParedeInteira, ato: 4 }, // 13 a parede inteira
  { nr: 14, d: 7.5, f: aSombra, ato: 5 }, // 14 a sombra
];
// O PANO FEITO ANTES DA HORA: cada manto é uma conta que não pode cair toda no primeiro quadro do plano. Cada quadro do filme adianta um pouco (4 ms) os que ainda aí vêm, por ordem
const PANOS: [number, { adianta: (ms: number) => boolean }][] = [[3, pano4], [5, pano6], [6, ESC2.pano], [8, pano9], [10, TROCA11.pano], [11, TROCA12.pano], [12, pano13], [13, pano14]];
export const adianta5 = (k: number, ms = 4): boolean => {
  const fim = performance.now() + ms;
  for (const [n, p] of PANOS) if (n > k && !p.adianta(Math.max(0, fim - performance.now()))) return false;
  return true;
};
let soma = 0;
const planos = LISTA5.map((p, k) => {
  const ini = soma;
  soma += p.d;
  return { ...p, f: (t: number, passo: number) => { HORA.t = ini + t; const c = p.f(t, passo); adianta5(k); return c; } };
});
export const FILME5: Filme = { linhas: HISTORIA5, planos, dur: soma, fim: bancoComPano, abre: bancoRiscado, giz: riscaBanco };
