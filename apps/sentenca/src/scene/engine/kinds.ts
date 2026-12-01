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
// as fases da passagem entre capítulos (startPassage)
export type PassPhase = 'pende' | 'chega' | 'desce1' | 'olha' | 'desce2' | 'abre';
// um gesto do dado na tela inicial
export type TitleAct = { k: 'rock' | 'turn' | 'up' | 'hop'; t: number; dir: number; n: number; hit: number };
