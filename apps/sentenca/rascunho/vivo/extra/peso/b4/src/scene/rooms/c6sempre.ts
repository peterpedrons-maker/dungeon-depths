// O ACHADO DE SEMPRE (cap. 6, no corredor da s8 para a s9; docs/cap6/puzzles.md §10.0): um friso igual nas duas paredes, com a palavra por cima.
// Cinco quadros inteiros. Em todos, a mesma pessoa bate o mesmo pilão, sem mudar em nada; atrás dela, a mesma árvore, rasa e apagada, passa de nua a brotos, a cheia, a perder as
// folhas, e a nua outra vez. O ano dá a volta inteira, e aquilo não muda: SEMPRE. (A 1ª figura, alguém a andar ao pé de uma pedra que se gasta, lia-se CRESCER, ATRÁS ou MAIS.)
// Não mostra o NÃO nem NUNCA (quem os junta é o jogador), nem luz, nem fogo. A arte (o relevo e a luz dele) é c6sempreArte.ts; o que não muda são os quadros, a ordem e a palavra.
import * as THREE from 'three';
import type { Kit } from '../kit';
import type { Box } from '../types';
import { frisoDeSempre } from './c6sempreArte';

export type Fase = 'nua' | 'brotos' | 'cheia' | 'cai';
export interface Sempre {
  palavra: string;
  paredes: number[]; // os dois x (a do oeste e a do leste)
  z: number[]; // de onde a onde, no sentido de quem vai para a s9
  chao: number;
  base: number; // do chão ao pé dos quadros
  alto: number;
  quadro: number; // a largura de cada um
  arvore: Fase[]; // como está a árvore, quadro a quadro
  letra: [number, number]; // a altura do meio dela, e o tamanho
}
// a laje sai mais que as folhas de pedra com que a arte da s8 veste o corredor (até 3 cm e pouco): com menos, a palavra some atrás delas, de frente
const LAJE = 0.065;
const SAI = 0.12;
export function achadoSempre(kit: Kit, S: Sempre, seed: number): Box[] {
  const [z0, z1] = S.z;
  const topo = S.letra[0] + S.letra[1] * 0.75; // (do chão ao alto da laje)
  frisoDeSempre(kit, S, { laje: LAJE, sai: SAI, topo: topo - S.base }, seed);
  return S.paredes.map((x, w) => {
    const oeste = w === 0;
    kit.inscribe({ words: [S.palavra], x: oeste ? x + LAJE + 0.012 : x - LAJE - 0.012, y: S.chao + S.letra[0], z: (z0 + z1) / 2, nx: oeste ? 1 : -1, nz: 0, size: S.letra[1], age: 0.06, seed: seed + w });
    return { min: new THREE.Vector3(oeste ? x : x - SAI, S.chao + S.base - 0.08, z0), max: new THREE.Vector3(oeste ? x + SAI : x, S.chao + topo, z1) };
  });
}
