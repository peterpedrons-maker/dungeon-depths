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
  { nr: 1, d: 5.5, f: oPoJunta, ato: 0, sons: [[0, 'c5g1'], [0, 'c5ar'], [0.25, 'c5po'], [2.35, 'c5respira'], [2.45, 'c5treme'], [4.45, 'c5calca']] }, // 1 o pó junta-se numa pessoa; tem frio
  { nr: 2, d: 5.5, f: segueAEscrita, ato: 0, sons: [[0, 'c5g2'], [0.95, 'c5pe'], [1.75, 'c5linha'], [3.57, 'c5pe']] }, // 2 segue a escrita da parede
  { nr: 3, d: 5.5, f: ninguem, ato: 0, sons: [[0, 'c5g3'], [0, 'c5rola'], [0.42, 'c5banco'], [1.02, 'c5banco'], [1.58, 'c5banco'], [1.95, 'c5chega'], [3.7, 'c5baixa'], [4.02, 'c5toc'], [4.38, 'c5toc']] }, // 3 ninguém: o banco ainda balança
  { nr: 4, d: 6.5, f: vesteOManto, ato: 1, sons: [[0, 'c5g4'], [0, 'c5puxap'], [0.62, 'c5ergue'], [1.42, 'c5veste'], [2.95, 'c5apanha'], [3.92, 'c5prende'], [4.72, 'c5agarra']] }, // 4 veste o manto; a mão escreve sozinha
  { nr: 5, d: 4.5, f: aPalavraSobe, ato: 1, sons: [[0, 'c5g5'], [0.3, 'c5sobe'], [3.15, 'c5fio'], [3.72, 'c5capuz']] }, // 5 a palavra sobe e sai pelo buraquinho
  { nr: 6, d: 7.5, f: aManta, ato: 1, leg: [0, 0.6, 3.2], sons: [[0, 'c5g6'], [0, 'c5passam'], [3.55, 'c5para'], [4.95, 'c5aconchega'], [5.35, 'c5segue']] }, // 6 os três passam; ela deixa-lhe a manta
  { nr: 7, d: 5.0, f: aLuzVazia, ato: 1, leg: [1, 2.2, 3.9], sons: [[0, 'c5g7'], [0.2, 'c5luz'], [1.1, 'c5luz'], [2.2, 'c5vazia'], [3.25, 'c5fio'], [4.0, 'c5bota'], [4.45, 'c5bota2']] }, // 7 a luz vazia; uma bota
  { nr: 8, d: 5.0, f: tocaLhe, ato: 2, sons: [[0, 'c5g8'], [0.42, 'c5botas'], [2.95, 'c5braco'], [3.6, 'c5toque'], [3.95, 'c5cala']] }, // 8 toca-lhe no ombro
  { nr: 9, d: 5.5, f: oMantoPassa, ato: 2, sons: [[0, 'c5g9'], [0.3, 'c5vira'], [1.15, 'c5braco'], [1.75, 'c5passag'], [2.25, 'c5escorre9'], [3.72, 'c5assentap'], [4.4, 'c5risca9']] }, // 9 o manto passa
  { nr: 10, d: 5.5, f: livre, ato: 2, sons: [[0, 'c5g10'], [0.25, 'c5mao'], [0.62, 'c5mao'], [0.85, 'c5ri'], [1.62, 'c5pousa'], [1.95, 'c5frio'], [2.35, 'c5pontos']] }, // 10 livre; de pontinhos
  { nr: 11, d: 6.0, f: sobraPano, ato: 3, leg: [2, 0.8, 5.2], sons: [[0, 'c5g11'], [0.02, 'c5tamancos'], [1.68, 'c5pulo'], [2.08, 'c5cai'], [2.42, 'c5barra'], [2.66, 'c5barra'], [2.7, 'c5solta'], [3.05, 'c5passag'], [3.21, 'c5trouxa'], [3.22, 'c5escorre11'], [3.7, 'c5emcima'], [4.1, 'c5arrasta'], [4.98, 'c5sobeb'], [5.12, 'c5risca11']] }, // 11 sobra pano
  { nr: 12, d: 4.5, f: faltaPano, ato: 3, sons: [[0, 'c5g12'], [0, 'c5pesado'], [0.55, 'c5toque'], [0.8, 'c5cala'], [1.12, 'c5passag'], [1.18, 'c5escorre12'], [1.58, 'c5assentap'], [1.86, 'c5desce'], [2.1, 'c5risca12']] }, // 12 falta pano; três no banco
  { nr: 13, d: 6.0, f: aParedeInteira, ato: 4, sons: [[0, 'c5g13'], [1.15, 'c5recua']] }, // 13 a parede inteira
  { nr: 14, d: 7.5, f: aSombra, ato: 5, sons: [[0, 'c5g14'], [0, 'c5sombra'], [6.3, 'c5fica']] }, // 14 a sombra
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
