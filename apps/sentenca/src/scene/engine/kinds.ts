// Tipos internos do motor, compartilhados entre o scene.ts e os módulos de engine/ (DESIGN.md §145).
import type * as THREE from 'three';
import type { Emitter } from '../kit';

// uma luz do conjunto fixo (as poças de luz das tochas: updateLights)
export interface Slot {
  light: THREE.PointLight;
  em: Emitter | null;
  room: number;
  w: number;
  leaving: boolean;
}
// uma caixa de colisão do dado
export interface BoxT {
  min: THREE.Vector3;
  max: THREE.Vector3;
}
// as fases da passagem entre capítulos (startPassage). ('sai' e 'segue': o fecho de um capítulo que continua andando para a descida do próximo,
// o 2→3 com o capítulo 3 no jogo, DESIGN.md §191)
export type PassPhase = 'pende' | 'chega' | 'desce1' | 'olha' | 'desce2' | 'abre' | 'sai' | 'segue';
// a passagem em curso (engine/passage.ts). `cont`: a sala da descida que vem depois do fecho (a sala com `passage`), ou -1 (a tela de fim)
export interface PassageState {
  t: number;
  fired: Set<string>;
  end: number;
  mode: 'fim' | 'desce';
  ph: PassPhase;
  t0: number;
  room: number;
  i: number;
  iMeio: number;
  cont: number;
}
// A COR NO CAMINHO (DESIGN.md §191): a paleta de um capítulo passando para a do outro aos poucos, em pontilhado (k = 0 só `de`, 1 só `para`)
export interface PalMix {
  de: number;
  para: number;
  k: number;
}
// um gesto do dado na tela inicial
export type TitleAct = { k: 'rock' | 'turn' | 'up' | 'hop'; t: number; dir: number; n: number; hit: number };
