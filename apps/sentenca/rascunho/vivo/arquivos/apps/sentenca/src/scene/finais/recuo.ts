// O RECUO do final «Repetir» (Pedro, 26/12: «seria legal passar por cenários que a gente já criou»): ele é puxado de costas pelo caminho que fez, do capítulo 6 ao 1. São SALAS DO JOGO,
// montadas inteiras no palco, com as portas delas: entra-se pela porta de saída, a laje cai à frente dos olhos, e sai-se pela entrada. Cada sala é um plano; o corte é no escuro do vão.
import * as THREE from 'three';
import type { Ar, Palco, Plano, Quadro } from '../engine/finais';
import type { Opening } from '../kit';
import type { RoomBuilder } from '../types';
import { vesteMateria } from '../materia';
import { poePe } from '../pe';
import { poeVelas } from '../velas';
import { applyShadowFlags } from '../engine/shadowflags';
import { buildLousa } from '../rooms/lousa';
import { buildC2Arquivo } from '../rooms/c2arquivo';
import { buildC3Visita } from '../rooms/c3visita';
import { buildC4Nave } from '../rooms/c4nave';
import { buildC5FrioNosPes } from '../rooms/c5frionospes';
import { buildC6PapelEmPe } from '../rooms/c6papelempe';
import { RECUO } from './recuoTempos';
import { acelera, Cena, entre, limita, V } from './base';

interface Parada {
  faz: RoomBuilder;
  meio: [number, number, number?][]; // por onde se passa, da porta para a entrada (x, z e a altura do chão; locais da sala). Traçado com raios contra as malhas, com 0,4 m de folga
  luz?: number; // (a luz de todo lado, vezes a da sala)
}
// da mais funda para a mais antiga, cada vez mais depressa
export const PARADAS: Parada[] = [
  { faz: buildC6PapelEmPe, meio: [[3, -14], [3, -11.5], [4.5, -10.5], [5.5, -11, 0.5]] },
  { faz: buildC5FrioNosPes, meio: [[-1.5, -3.5], [-4.5, -6.5], [-6.5, -8.5, 0.3], [-6.5, -12, 2.7]] },
  { faz: buildC4Nave, meio: [[1.6, -21.6], [3.5, -19], [3.5, -13], [3.5, -5.8]] },
  { faz: buildC3Visita, meio: [[-2.5, -5], [-1, -1.5]] },
  { faz: buildC2Arquivo, meio: [[-4.8, -8], [-2.4, -5.2]] },
  { faz: buildLousa, meio: [[-2, -6], [-0.8, -4], [-0.8, -2]] },
];
const OLHOS = 1.6;
const PUXA = 3.6; // m: olha-se para o ponto do caminho que já ficou esta distância à frente

interface Sala {
  c: Cena;
  ar: Ar;
  anda(q: Quadro): void;
}

export function* fazRecuo(palco: Palco, salas: (Sala | undefined)[]) {
  for (const [i, p] of PARADAS.entries()) {
    const c = new Cena(palco, palco.cenas);
    const r = palco.monta((ctx) => {
      const s = p.faz(ctx);
      const nome = s.name.replace(/^Sala \d+ · /, '');
      const de = s.entry ?? { x: 0, z: s.entranceZ, dx: 0, dz: -1 };
      const ate = s.exit ?? { x: 0, z: s.doorZ, dx: 0, dz: -1 };
      vesteMateria(s.group);
      if (!s.group.userData.ownShadows) applyShadowFlags(s.group);
      poePe(s.group, nome, s.theme ?? 'crypt');
      poeVelas(s.group, nome, s.emitters, [de, ate]);
      return s;
    });
    palco.grupo.remove(r.group);
    c.g.add(r.group);
    yield;
    const en: Opening = r.entry ?? { x: 0, z: r.entranceZ, dx: 0, dz: -1 };
    const ex: Opening = r.exit ?? { x: 0, z: r.doorZ, dx: 0, dz: -1 };
    const y0 = r.exitDy ?? 0;
    const y1 = r.entranceY ?? 0;
    const em = (o: Opening, d: number, y: number) => V(o.x + o.dx * d, y + OLHOS, o.z + o.dz * d);
    const pts = [em(ex, 0.9, y0), em(ex, -1.6, y0), ...p.meio.map(([x, z, y]) => V(x, (y ?? 0) + OLHOS, z)), em(en, 1.6, y1), em(en, 0.1, y1)];
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    curva.arcLengthDivisions = 120;
    const L = curva.getLength();
    const abre = r.group.userData.porta as ((v: number) => void) | undefined;
    const porta = em(ex, 0.1, y0 + 0.05);
    const pos = V();
    const olha = V();
    let bateu = false;
    if (import.meta.env.DEV) ((window as unknown as { __recuo?: unknown[] }).__recuo ??= [])[i] = { r, en, ex, y0, y1, pts, curva, THREE }; // (só na oficina: para traçar e provar o caminho)
    salas[i] = {
      c,
      ar: { cor: new THREE.Color(r.fog.color).getHex(), perto: r.fog.near, longe: r.fog.far, luz: r.ambient.color, forca: r.ambient.intensity * (p.luz ?? 1), paleta: r.chapter ?? 1 },
      anda(q) {
        if (q.t === 0) bateu = false;
        // o primeiro puxão parte do nada; nos outros já se vem embalado
        const u = i === 0 ? 0.25 * q.u + 0.75 * acelera(q.u) : 0.85 * q.u + 0.15 * acelera(q.u);
        const s = u * L;
        curva.getPointAt(limita(u, 0, 1), pos);
        if (s < PUXA) olha.copy(porta);
        else curva.getPointAt(limita((s - PUXA) / L, 0, 1), olha).lerp(porta, limita(1.6 - s / 6, 0, 0.8));
        // a laje: cai assim que ele passa por baixo, e bate
        const cai = limita((s - 1.5) / Math.max(1.6, 0.2 * L), 0, 1);
        abre?.(1 - acelera(cai));
        if (cai >= 1 && !bateu) {
          bateu = true;
          q.som('laje', 0.75 + 0.05 * i);
        }
        c.cam(q, pos, olha, entre(66, 80, i / (PARADAS.length - 1)) + 5 * q.u);
      },
    };
    yield i;
  }
}
export const planosDoRecuo = (salas: (Sala | undefined)[]): Plano[] =>
  PARADAS.map((_, i) => ({
    nome: i ? `paratras${i + 1}` : 'paratras',
    dur: RECUO[i],
    palco: true,
    entra(q) {
      const s = salas[i]!;
      s.c.mostra();
      q.ar(s.ar);
      if (!i) q.som('paratras');
    },
    quadro: (q) => salas[i]!.anda(q),
  }));
