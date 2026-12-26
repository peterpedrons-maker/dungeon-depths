// OS SONS DO LUGAR NO CAPÍTULO 7 (sonoplasta; docs/cap7/som.md). As misturas: ../audioCap7.ts. O capítulo não tem música nenhuma até a resposta dele.
//  · s1: na ida, a Casa lembra-se de si: cada trecho tem o AR do capítulo dele (o mesmo quarto, os mesmos números) e cada um soa menos que o de antes. Na volta, a pedra vai-se: as paredes
//    deixam de devolver o som, o passo passa de laje a giz (quando o degrau debaixo dele já se desfez), e o que cresce, com o branco, é o FUNDO DA CASA, o ar grave que esteve no jogo inteiro (`windTone`), porque já não há mais nada à frente dele;
//  · s2: branco, escuro (nada, só os passos), e uma sala enorme que devolve tudo tarde;
//  · s3: quase nada.
import * as THREE from 'three';
import type { Ambience, Ctx } from '../types';
import { chapterRoom, type ChapterRoom } from '../ambience';
import { glyphSeq } from '../fundo';
import { C7_LINHAS } from '../../story/c7textos';
import { brancoEm } from './c7escrita';

const ss = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;
type Quarto = Partial<ChapterRoom>;
const CAMPOS = ['windTone', 'air', 'trickle', 'trickleNear', 'dripBase', 'dripFar', 'bigDrips', 'verbLP', 'sizeK', 'nearK', 'caverna'] as const;

interface Descida {
  ida: { z0: number; z1: number };
  volta: { z0: number; z1: number };
  luz: { p: number[] };
}
// o fundo da Casa, à distância `d` (m) da luz: `antes` = quanto havia, antes de tudo começar a ficar branco. A s1 e a s2 usam a mesma conta (a do véu, `brancoEm`)
const BRANCO_CHEIO = 2.2;
const fundoEm = (d: number, antes: number) => lerp(antes, BRANCO_CHEIO, brancoEm(d));
const TRECHOS = 6;
const FATIAS = 24;

export function arDaDescida(ctx: Ctx, S: Descida, onde: (x: number, z: number) => string): Ambience {
  const LI = S.ida.z0 - S.ida.z1;
  const LW = S.volta.z1 - S.volta.z0;
  // a ida, em fatias: de um capítulo ao seguinte, misturados; e tudo o que é água, gota e caverna cada vez mais baixo
  const ida: Quarto[] = Array.from({ length: FATIAS + 1 }, (_, i) => {
    const u = (i / FATIAS) * TRECHOS - 0.5;
    const a = Math.max(0, Math.min(TRECHOS - 1, Math.floor(u)));
    const b = Math.min(TRECHOS - 1, a + 1);
    const k = Math.max(0, Math.min(1, u - a));
    const [A, B] = [chapterRoom(a + 1), chapterRoom(b + 1)];
    const cor = 1 - 0.5 * (i / FATIAS);
    const q: Quarto = { iron: null, dripEvery: [1.1, 3], dripRate: [0.85, 1.05] };
    for (const c of CAMPOS) q[c] = lerp(A[c] ?? 0, B[c] ?? 0, k) * (c === 'windTone' || c === 'verbLP' || c === 'sizeK' || c === 'nearK' ? 1 : cor);
    return q;
  });
  const PATAMAR: Quarto = { ...ida[0], windTone: 0.8, sizeK: 1 };
  // a volta: sem paredes não há volta do som. As contas são as de c7descidaArte.ts (`inicio`): os degraus que ele pisa soltam-se entre os 12 e os 18 m; e, dos 37 aos 21 m da luz, o branco
  const LZ = S.luz.p[1];
  const volta: Quarto[] = Array.from({ length: FATIAS + 1 }, (_, i) => {
    const u = i / FATIAS;
    const m = u * LW;
    const some = ss(m, 1, 16);
    return { windTone: fundoEm(LZ - (S.volta.z0 + m), lerp(0.25, 0.8, u)), sizeK: lerp(0.8, 0.1, some), nearK: lerp(1, 0.12, some), verbLP: lerp(4200, 2200, u), caverna: 0, giz: ss(m, 11, 19) };
  });
  const naVolta = (z: number) => Math.max(0, Math.min(1, (z - S.volta.z0) / LW));
  return {
    size: (x, z) => (onde(x, z) === 'patamar' ? 0.6 : 0.36),
    get quarto() {
      const p = ctx.player.pos;
      const q = onde(p.x, p.z);
      if (q === 'patamar') return PATAMAR;
      if (q === 'ida') return ida[Math.round(Math.max(0, Math.min(1, (S.ida.z0 - p.z) / LI)) * FATIAS)];
      return q === 'meia' ? volta[0] : volta[Math.round(naVolta(p.z) * FATIAS)];
    },
    quiet: true,
    fontes: [{ som: 'sopro', x: S.luz.p[0], y: 2, z: S.luz.p[1], r: 13, v: 0.4 }],
    raros: [{ som: 'c7poco', cada: [15, 32], x: S.luz.p[0], y: 6, z: S.luz.p[1], r: 24 }],
  };
}

// a cada quadro da s1. `G` = quanto da volta já se desfez (m); `coisas` = os oito nichos (a palavra, e a que distância do começo da volta cada um está)
export function somDaDescida(ctx: Ctx, S: Descida & { volta: { x: number[] } }, onde: (x: number, z: number) => string, piso: (x: number, z: number) => number, coisas: { id: string; u: number; x: number; y: number; z: number }[]) {
  const LT = (S.ida.z0 - S.ida.z1) / TRECHOS;
  const V = new THREE.Vector3();
  const cx = (S.volta.x[0] + S.volta.x[1]) / 2;
  const ESPACO = [1.1, 1.5, 0.9, 1.7, 1.3, 1.0, 1.8];
  let trecho = 0;
  let g0 = -1;
  let bloco = 0;
  let sai = 1.6; // (a que `G` se solta o próximo)
  return (G: number) => {
    if (G > 97) return void (g0 = 99); // (um jogo carregado, ou já feito: nada soa)
    if (g0 < 0) g0 = G;
    if (!ctx.here()) return;
    const p = ctx.player.pos;
    if (onde(p.x, p.z) === 'ida') {
      const k = Math.floor((S.ida.z0 - p.z) / LT) + 1;
      if (k > trecho) {
        // (à frente, de um lado e do outro)
        trecho = k;
        ctx.sfx('lugar4', `c7lembra_${k}`, V.set(p.x + (k % 2 ? 2 : -2), p.y, p.z - 4), 1);
      }
    }
    for (const c of coisas) if (g0 < c.u - 2.3 && G >= c.u - 2.3) // (a mesma distância do desenho: c7descidaArte.ts, `coisas`)
      ctx.sfx('lugar4', `c7coisa_${c.id}`, V.set(c.x, c.y + 1.2, c.z), 1);
    // os blocos: a frente do que se solta está a 24 - G metros do começo (c7descidaArte.ts, `inicio`): começa 20 m à frente dele, cruza-o a meio e acaba atrás. Um a cada metro e pouco, nunca a
    // compasso, de um lado e do outro
    while (sai < G && sai < 27) {
      const u = Math.max(0.5, 24 - sai);
      const z = S.volta.z0 + u;
      ctx.sfx('lugar4', `c7bloco_${Math.round(9 * Math.min(1, Math.abs(z - p.z) / 20))}`, V.set(cx + (bloco % 2 ? 2.2 : -2.2), piso(cx, z) + 1.4, z), 1);
      sai += ESPACO[bloco++ % ESPACO.length];
    }
    g0 = G;
  };
}

// ══ S2 ══ `fase` = c7juizArte.ts
const NADA: Quarto = { windTone: 0, sizeK: 0.1, nearK: 0.12, verbLP: 2200, caverna: 0 };
export function arDoJuiz(ctx: Ctx, fase: () => string): Ambience {
  // (na garganta: segue de onde a s1 vinha, dos 29 aos 21 m)
  const BRANCO: Quarto[] = Array.from({ length: 9 }, (_, i) => ({ ...NADA, windTone: fundoEm(21 + i, 0.8), giz: 1 }));
  const GARG: Quarto = { ...NADA, windTone: 0.85, giz: 1 };
  const ESCURO: Quarto = { ...NADA, giz: 0.55 };
  const CONCHA: Quarto = { windTone: 0.85, sizeK: 1.35, nearK: 0.5, verbLP: 5200, caverna: 0.02, shaft: 0.32, shaftT: 0.27 }; // (46 m de altura: o som sobe e volta tarde)
  return {
    size: () => (fase() === 'concha' ? 1 : 0.2),
    get quarto() {
      const f = fase();
      const z = ctx.player.pos.z;
      if (f !== 'concha') return f === 'escuro' ? ESCURO : BRANCO[Math.max(0, Math.min(8, Math.round(z - 21)))];
      return z > 11 ? GARG : CONCHA; // (na garganta ainda se pisa a frase)
    },
    quiet: true,
    fontes: [{ som: 'sopro', x: 0, y: 3, z: 0, r: 15, v: 0.3 }],
  };
}
const SIMBOLOS = C7_LINHAS.map((l) => glyphSeq(l).filter(Boolean).length);
// a cada quadro da cena: `u` = o tempo da linha i (s); `T` = quando assentam na pedra clara, e (de cada uma) quando está toda acesa e quando se solta: c7juizArte.ts, `marcos7`; `parede` = já
// entra na parede. Cada som, uma vez
export function somDasLinhas(ctx: Ctx, T: { passo: number; vem: number; toda: number[]; parte: number[] }) {
  const deu = new Set<string>();
  const uma = (k: string, som: string, p: THREE.Vector3, v = 1) => {
    if (deu.has(k)) return;
    deu.add(k);
    if (ctx.here()) ctx.sfx('lugar4', som, p, v);
  };
  const FRENTE = new THREE.Vector3(0, 2.1, -7.4);
  const BOCA = new THREE.Vector3(0, 3.2, 10);
  const PEDRA = new THREE.Vector3(0, 12.5, -12); // (a pedra clara do espaldar, onde cada uma assenta e é lida)
  const CADEIRA = new THREE.Vector3(0, 2, -9);
  let sopros = 0;
  let ex0 = 1;
  return {
    linha(i: number, u: number, parede: boolean, saida: THREE.Vector3) {
      const entra = Math.max(0.25, i ? T.toda[i - 1] - T.passo + 0.15 : 0); // (nunca por cima da leitura da anterior)
      if (u > entra && u < entra + 1) uma(`v${i}`, `c7linha_${i}`, BOCA);
      if (u >= T.vem && u < T.vem + 1) uma(`l${i}`, `c7le_${SIMBOLOS[i]}`, PEDRA);
      if (u >= T.parte[i] && u < T.parte[i] + 1) uma(`s${i}`, 'c7segue', PEDRA);
      if (parede) uma(`p${i}`, 'c7entra', saida);
    },
    abre: (p: THREE.Vector3) => uma('abre', 'c7abre', p),
    luz: () => uma('luz', 'c7luz', FRENTE),
    corta: () => uma('corta', 'c7corta', FRENTE),
    // a cadeira, a cada quadro depois de tudo: ouve-se quando o pó dela começa a subir (juiz.ts, `exhaleAt`, a cada 9 s), três vezes, cada uma mais longe; depois só se vê
    respira(ex: number) {
      if (ex > 0 && ex0 <= 0 && sopros < 3 && ctx.here()) ctx.sfx('lugar4', 'c7cadeira', CADEIRA, [1, 0.65, 0.4][sopros++]);
      ex0 = ex;
    },
  };
}

// ══ S3 ══ uma sala pequena e lisa: o passo, o giz, e quase mais nada. O fundo da Casa fica, muito baixo
export const arDaParede: Ambience = { size: 0.42, quiet: true, quarto: { windTone: 0.3, caverna: 0, sizeK: 0.8, nearK: 1.1, verbLP: 4200 } };
