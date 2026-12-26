// O RECUO do final «Repetir» (Pedro, 26/12: «seria legal passar por cenários que a gente já criou»): ele é puxado de costas pelo caminho que fez, do capítulo 6 ao 1. São SALAS DO JOGO,
// montadas inteiras no palco, com as portas delas: entra-se pela porta de saída, a laje cai à frente dos olhos, e sai-se pela entrada. Cada sala é um plano; o corte é no escuro do vão.
import * as THREE from 'three';
import type { Ar, Palco, Plano, Quadro } from '../engine/finais';
import { CORRIDOR, Emitter, type Opening } from '../kit';
import { buildConnector } from '../connector';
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
import { configStore } from '../../story/config';
import { RECUO } from './recuoTempos';
import { acelera, Cena, entre, limita, V } from './base';

interface Parada {
  faz: RoomBuilder;
  meio: [number, number, number?][]; // por onde se passa, da porta para a entrada (x, z e a altura do chão; locais da sala). Traçado com raios contra as malhas, com 0,4 m de folga
  luz?: number; // (a luz de todo lado, vezes a da sala)
  vela: number; // a cor da luz que vem da volta do corredor, atrás da porta
  grade?: number; // (a Lousa) a quantos metros do fim a grade da sala lhe cai à frente dos olhos: já passou por baixo dela
}
// da mais funda para a mais antiga, cada vez mais depressa
export const PARADAS: Parada[] = [
  { faz: buildC6PapelEmPe, vela: 0xdfe4ee, meio: [[3, -14], [3, -11.5], [4.5, -10.5], [5.5, -11, 0.5]] },
  { faz: buildC5FrioNosPes, vela: 0xb7a2ff, meio: [[-1.5, -3.5], [-4.5, -6.5], [-6.5, -8.5, 0.3], [-6.5, -12, 2.7]] },
  { faz: buildC4Nave, vela: 0x7fe0c0, meio: [[1.6, -21.6], [3.5, -19], [3.5, -13], [3.5, -5.8]] },
  { faz: buildC3Visita, vela: 0xffb45a, meio: [[-4, -8.6], [-1.5, -6.5], [-1, -1.5]] },
  { faz: buildC2Arquivo, vela: 0xffb45a, meio: [[-4.8, -8], [-2.4, -5.2]] },
  { faz: buildLousa, vela: 0xff9a48, grade: 3.2, meio: [[-2, -6], [-0.8, -4], [-0.8, -2]] },
];
// NO APARELHO FRACO, quatro salas em vez de seis: menos um terço de memória, e menos duas montagens a meio da cena. O recuo dura o mesmo, os cortes caem em trocas de acorde da música
// (que tem seis), e cada sala continua a durar menos do que a anterior
const FRACO = [{ sala: 0, tempos: 2 }, { sala: 1, tempos: 2 }, { sala: 3, tempos: 1 }, { sala: 5, tempos: 1 }];
export const fraco = () => {
  const n = navigator as Navigator & { deviceMemory?: number };
  return configStore.get().quality === 'baixa' || (matchMedia('(pointer: coarse)').matches && (n.deviceMemory ?? 8) <= 4);
};
interface Trecho {
  p: Parada;
  dur: number;
}
let trechos: Trecho[] | null = null; // (decide-se uma vez: os planos e a montagem têm de contar o mesmo)
export const recuo = (): Trecho[] => {
  if (trechos) return trechos;
  let k = 0;
  return (trechos = (fraco() ? FRACO : PARADAS.map((_, i) => ({ sala: i, tempos: 1 }))).map(({ sala, tempos }) => ({ p: PARADAS[sala], dur: RECUO.slice(k, (k += tempos)).reduce((a, b) => a + b, 0) })));
};
const OLHOS = 1.6;
const PUXA = 3.6; // m: olha-se para o ponto do caminho que já ficou esta distância à frente

interface Sala {
  c: Cena;
  ar: Ar;
  anda(q: Quadro): void;
}

export function* fazRecuo(palco: Palco, salas: (Sala | undefined)[]) {
  const todos = recuo();
  for (const [i, { p }] of todos.entries()) {
    const c = new Cena(palco, palco.cenas);
    // (em fatias: uma sala inteira de uma vez parava a cena que está a correr)
    const r = palco.monta((ctx) => {
      const s = p.faz(ctx);
      s.skip?.(); // (já resolvida, como ele a deixou: a porta aberta, a porta-lousa recolhida, a grade em cima)
      return s;
    });
    palco.grupo.remove(r.group);
    c.g.add(r.group);
    yield;
    const nome = r.name.replace(/^Sala \d+ · /, '');
    vesteMateria(r.group);
    if (!r.group.userData.ownShadows) applyShadowFlags(r.group);
    yield;
    poePe(r.group, nome, r.theme ?? 'crypt');
    yield;
    const en: Opening = r.entry ?? { x: 0, z: r.entranceZ, dx: 0, dz: -1 };
    const ex: Opening = r.exit ?? { x: 0, z: r.doorZ, dx: 0, dz: -1 };
    const era = r.emitters.length;
    poeVelas(r.group, nome, r.emitters, [en, ex]);
    palco.acende(r.emitters.slice(era), r.group);
    yield;
    const y0 = r.exitDy ?? 0;
    const y1 = r.entranceY ?? 0;
    // o corredor por onde ele vem: segue mais um pouco e dobra; a luz está depois da volta, e só se vê a pedra que ela apanha
    const [px, pz] = [-ex.dz, ex.dx];
    const no = (d: number, l = 0): [number, number] => [ex.x + ex.dx * d + px * l, ex.z + ex.dz * d + pz * l];
    const cor = buildConnector(40 + i, 41 + i, [no(CORRIDOR), no(CORRIDOR + 2.4), no(CORRIDOR + 2.4, 3.4)], y0, r.theme ?? 'crypt');
    applyShadowFlags(cor.group);
    c.g.add(cor.group);
    const vela = new Emitter(V(no(CORRIDOR + 2.1, 1.5)[0], y0 + 1.9, no(CORRIDOR + 2.1, 1.5)[1]), p.vela, 16);
    palco.acende([vela], c.g);
    yield;
    const em = (o: Opening, d: number, y: number) => V(o.x + o.dx * d, y + OLHOS, o.z + o.dz * d);
    const pts = [em(ex, 0.9, y0), em(ex, -1.6, y0), ...p.meio.map(([x, z, y]) => V(x, (y ?? 0) + OLHOS, z)), em(en, 1.6, y1), em(en, 0.1, y1)];
    const curva = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    curva.arcLengthDivisions = 120;
    const L = curva.getLength();
    const abre = r.group.userData.porta as ((v: number) => void) | undefined;
    const grade = r.group.userData.grade as ((v: number) => void) | undefined;
    const pos = V();
    const olha = V();
    let bateu = false;
    let fechou = false;
    if (import.meta.env.DEV) ((window as unknown as { __recuo?: unknown[] }).__recuo ??= [])[i] = { L, r, en, ex, y0, y1, pts, curva, THREE }; // (só na oficina: para traçar e provar o caminho)
    salas[i] = {
      c,
      ar: { cor: new THREE.Color(r.fog.color).getHex(), perto: r.fog.near, longe: r.fog.far, luz: r.ambient.color, forca: r.ambient.intensity * (p.luz ?? 1), paleta: r.chapter ?? 1 },
      anda(q) {
        if (q.t === 0) bateu = fechou = false;
        // o primeiro puxão parte do nada; nos outros já se vem embalado
        const u = i === 0 ? 0.25 * q.u + 0.75 * acelera(q.u) : 0.85 * q.u + 0.15 * acelera(q.u);
        const s = u * L;
        curva.getPointAt(limita(u, 0, 1), pos);
        // sempre de costas: primeiro o fundo do corredor, depois a porta que se fecha, depois o caminho que fica para trás
        const porta = em(ex, entre(3.4, 0.1, limita(s / PUXA, 0, 1)), y0 + 0.05);
        if (s < PUXA) olha.copy(porta);
        else curva.getPointAt(limita((s - PUXA) / L, 0, 1), olha).lerp(porta, limita(1.6 - s / 6, 0, 0.8));
        // a laje: cai assim que ele passa por baixo, e bate
        const cai = limita((s - 1.5) / Math.max(1.6, 0.2 * L), 0, 1);
        abre?.(1 - acelera(cai));
        if (cai >= 1 && !bateu) {
          bateu = true;
          q.som('laje', 0.75 + 0.05 * i);
        }
        if (p.grade) {
          const g = limita((s - (L - p.grade)) / 1.7, 0, 1);
          grade?.(1 - acelera(g));
          if (g >= 1 && !fechou) (fechou = true), q.som('laje', 0.7);
        }
        c.cam(q, pos, olha, entre(66, 80, i / (todos.length - 1)) + 5 * q.u);
      },
    };
    yield i;
  }
}
export const planosDoRecuo = (salas: (Sala | undefined)[]): Plano[] =>
  recuo().map(({ dur }, i) => ({
    nome: i ? `paratras${i + 1}` : 'paratras',
    dur,
    palco: true,
    entra(q) {
      const s = salas[i]!;
      s.c.mostra();
      q.ar(s.ar);
      if (!i) q.som('paratras');
    },
    quadro: (q) => salas[i]!.anda(q),
  }));
