// OS SONS DOS OBJETOS DAS TRÊS SALAS DO CAPÍTULO 1 (docs/som_escrivao.md, «Os objetos do capítulo 1»; os objetos: docs/props_salas.md). Prontos para ligar, sem
// ninguém chamar ainda: só entram junto com os objetos (um banco que range sem banco é um defeito). Cada um é um `raro` da sala (`Room.ambience.raros`): toca em
// momento calmo, de longe em longe, some com a distância e cala por 6 s depois de um gesto do jogador (`A_TOA`, audioCap4.ts).
import type { Ambience, Ctx } from './types';
import * as THREE from 'three';

type Raros = NonNullable<Ambience['raros']>;

// Sala 2, «Na Fila» (vestibulo.ts, variante 2): o banco comprido e a corda da fila, à esquerda da entrada. `X0` = a parede da fila (a da esquerda)
export const rarosFila = (X0: number): Raros => [
  { som: 'bancoRange', cada: [50, 120], x: X0 + 0.3, y: 0.45, z: -3, r: 10 },
  { som: 'cordaRange', cada: [70, 160], x: -2.62, y: 0.9, z: -2.15, r: 10 },
];
// Sala 7, «Atrás das Grades» (chamaCurta.ts): a corrente da tarimba caída, na parede da direita. `X1` = essa parede
export const rarosGrades = (X1: number): Raros => [{ som: 'correnteRange', cada: [70, 160], x: X1 - 0.4, y: 0.9, z: -16, r: 13 }];
// e os trapos atados nas barras, uma vez, quando o portão começa a subir (junto do ferro dele; a descida é muda)
export const somTrapos = (ctx: Ctx, gateZ: number) => ctx.sfx('lugar4', 'trapos', new THREE.Vector3(0, 1.4, gateZ), 0.9);
// Sala 9, «Os Banhos Secos» (respiro2.ts): a gota no lava-pés, atrás da fonte, e a tina a secar no canto do fundo. `chao` = a altura do salão (HALL)
export const rarosBanhos = (chao: number): Raros => [
  { som: 'gotaSeca', cada: [40, 95], x: 0, y: chao + 0.2, z: -23.5, r: 13 },
  { som: 'tina', cada: [70, 160], x: -8.25, y: chao + 0.5, z: -23.38, r: 13 },
];
