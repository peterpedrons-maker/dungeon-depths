// O DIA E A NOITE: dois números que mandam em toda a luz.
// - `dusk` (0..1): o quanto a tarde já caiu (0 = tarde clara, 1 = poente). O padrão é 0,35 (o fim de tarde do mockup); ?dusk= muda.
// - `night` (0..1): a Noite das Constelações. Não vira de uma vez: anda devagar até o pedido (`quer`), uns 5 s.
// Quem usa: a luz (sol, hemisfério, névoa), o céu (gradiente, estrelas), a água (o brilho some), o fogo (apaga), o emissivo das verdades.
// Cada material que deve brilhar mais de noite se registra em `brilhos` com o emissivo de dia e o de noite.
import * as THREE from 'three';
import { smooth } from './util';

export class Ciclo {
  dusk: number;
  night: number;
  quer: number;
  private brilhos: { m: THREE.MeshLambertMaterial; dia: number; noite: number }[] = [];
  constructor({ dusk = 0.35, noite = false } = {}) {
    this.dusk = dusk;
    this.quer = noite ? 1 : 0;
    this.night = this.quer;
  }
  alternar() {
    this.quer = this.quer ? 0 : 1;
  }
  // um material que acende com a noite (o emissivo vai de `dia` a `noite`, a partir da metade da virada)
  brilho(m: THREE.MeshLambertMaterial, dia: number, noite: number) {
    this.brilhos.push({ m, dia, noite });
    m.emissiveIntensity = dia;
  }
  // o poente acompanha um pouco a noite (o céu esquenta antes de esfriar)
  get duskEfetivo() {
    return Math.min(1, this.dusk + 0.4 * this.night);
  }
  atualizar(dt: number) {
    this.night += (this.quer - this.night) * (1 - Math.exp(-dt * 0.6));
    if (Math.abs(this.quer - this.night) < 1e-4) this.night = this.quer;
    const k = smooth(this.night, 0.4, 1);
    for (const b of this.brilhos) b.m.emissiveIntensity = b.dia + (b.noite - b.dia) * k;
  }
}
