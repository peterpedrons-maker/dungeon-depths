// O CONTADOR CONTA (cap. 4, s10 «Os Que Ficaram»; docs/cap4/historias_contador.md; ROTEIRO.md «A CHEGADA DEPOIS DO SINO»). Só cena, nada trava o
// caminho: quem não volta à praça não perde nada que o puzzle peça.
//  · O SINO (`sinoChama`): toca de longe, tantas badaladas quanto o número da história, na sala onde o jogador acabou de fazer o que o chama (a porta
//    da s11; a face nova na s17) e outra vez ao entrar na cidade. A 3ª (cap. 5) é chamada da beira do abismo, sem pensamento (rooms/c5beira.ts);
//    a 4ª (cap. 6), do alto do elevador da cidade, também sem (rooms/c6retrato.ts); a 5ª, da s6 (c6corrente.ts) ou do elevador, para quem só viu a 4ª depois.
//  · A PRAÇA: os ecos já estão REUNIDOS em meia roda diante do Contador (os da praça e os das janelas desceram; os das três casas ficam: a gema deles não
//    pode depender disto). A cidade continua com trinta e cinco. Ao chegar perto, as faixas de cinema e um olhar para eles; então «Ouvir».
//  · O FILME (`ctx.conto`). Depois, eles vão embora um a um, os lugares deles voltam a ter gente, e ele volta a contar a cidade.
//    Na 4ª (docs/cap6/historia4.md §4) ele ainda está com o dedo no ponto do desenho, e o tira; e os da roda dão um passo atrás antes de ir.
//    Na 5ª (docs/cap6/historia5.md §4) ele está com a mão aberta ao lado do banco riscado no muro, e fecha-a; os que saem por ali dão a volta ao desenho,
//    como a um banco de verdade.
import * as THREE from 'three';
import type { Ctx, Interactable } from '../types';
import { conto, type ContoN } from '../../story/conto';
import { C4_OUVIR } from '../../story/c4cena';
import { CONTADOR_PENSA } from '../../story/c4contador';
import { ui } from '../../story/ui';
import { ecoWalker, makeEco, type Eco, type EcoPose } from '../ecos';

// o sino, ouvido da sala onde ele chama. Uma vez por visita (e de novo num jogo recarregado antes da história: é o lembrete)
let pensouSino = false;
let chamou5 = false;
let sinoFora = -1e9; // (ms) quando ele chamou de longe para a 4ª: as quatro badaladas levam 10 s, e a da cidade espera por elas
const anota = (n: ContoN, onde: string) => {
  if (import.meta.env.DEV) ((globalThis as unknown as Record<string, unknown[]>).__sinos ??= []).push(`a${n} ${onde}`); // (testes)
};
export function sinoChama(ctx: Ctx, n: ContoN, de: THREE.Vector3, espera = 4, fora = false) {
  const perto = () => fora || ctx.here(); // (`fora`: o jogador já saiu da sala, pelo corredor)
  let t = 0;
  let tocou = false;
  let pensa = -1;
  return (dt: number) => {
    if (pensa > 0 && perto() && !ctx.paused() && (pensa -= dt) <= 0) ctx.say([{ who: 'thought', text: CONTADOR_PENSA.sino }], { block: false });
    if (tocou || (n === 5 && chamou5) || !perto() || ctx.paused() || conto.pendente() !== n) return;
    if ((t += dt) < espera) return;
    tocou = true;
    if (n === 5) chamou5 = true; // (duas salas a podem chamar: a s5 e a s6 do cap. 6)
    ctx.sfx('sino', `a${n}`, de, 0.55);
    anota(n, 'fora');
    if (n >= 4) return void (sinoFora = performance.now()); // (o caderno já sabe o que é: nenhum pensamento, roteiro §5)
    if (!pensouSino) {
      pensouSino = true;
      pensa = 2.6;
    }
  };
}

const ENTRA = 1.6; // (s) o olhar pela roda antes de o jogador ficar livre
const PERTO = 13; // (m) a cena de chegada
const SOME = 1.5; // (s) cada um se solta e apaga
const OUVINTES = 10;

export function contadorConta(o: { ctx: Ctx; pai: THREE.Object3D; p: THREE.Vector3; sino: THREE.Vector3; longe: ((v: number) => void)[]; dedo?: (no: boolean) => void; mao?: (aberta: boolean) => void }) {
  const { ctx, p: P } = o;
  // ── a meia roda: duas filas, com uma passagem no meio para o jogador; cada um olha para ele, de um jeito ──
  const poses: EcoPose[] = [
    { lean: 0.05, head: 0.05, armR: [0.1, 0.1, 0.2], armL: [0.1, 0.1, 0.2] },
    { lean: 0.02, head: -0.12, armR: [0.9, 0.05, 1.5], armL: [0.9, 0.05, 1.5] }, // (as mãos juntas)
    { crouch: 1, lean: 0.25, head: -0.25, armR: [0.7, 0.1, 0.5], armL: [0.7, 0.1, 0.5] },
    { lean: 0.1, head: 0.12, armR: [0.1, 0.1, 0.2], armL: [1.1, 0.1, 1.2] },
  ];
  const quem: { fig: Eco; v: number; sai: number; base: EcoPose; x: number; z: number }[] = [];
  for (let i = 0; i < OUVINTES; i++) {
    const fila = i < 4 ? 0 : 1;
    const k = fila ? i - 4 : i;
    const lado = k % 2 ? 1 : -1;
    const passo = Math.floor(k / 2);
    const ang = lado * (fila ? 0.34 + passo * 0.36 : 0.52 + passo * 0.46);
    const r = (fila ? 4.5 : 3.0) + (((i * 37) % 10) / 10 - 0.5) * 0.35;
    const x = P.x - Math.cos(ang) * r;
    const z = P.z + Math.sin(ang) * r;
    const base = poses[fila ? [0, 1, 3, 0, 1, 3][k] : [2, 2, 0, 3][k]];
    const fig = makeEco({ x, z, yaw: Math.atan2(P.x - x, P.z - z), keys: [[0, base], [0.5, { ...base, head: (base.head ?? 0) - 0.08, headYaw: 0.12 * lado }]], period: 7 + (i % 4), delay: i * 1.7, n: 200, seed: 12300 + i * 13, gain: 1.4, limbs: 2 });
    fig.points.visible = false;
    fig.points.userData.noCollide = true;
    fig.points.userData.noPlan = true;
    o.pai.add(fig.points);
    quem.push({ fig, v: 1, sai: -1, base, x, z });
  }

  type Fase = 'nada' | 'reunidos' | 'olha' | 'livre' | 'filme' | 'dispersa';
  let f: Fase = 'nada';
  let t = 0;
  let n: ContoN | null = null;
  let badalou = false;
  let preso = false;
  const reune = () => {
    n = conto.pendente();
    f = 'reunidos';
    badalou = false;
    for (const q of quem) {
      q.v = 0;
      q.sai = -1;
      q.fig.points.visible = true;
      q.fig.some(0);
    }
    for (const s of o.longe) s(1);
  };
  const solta = () => {
    if (!preso) return;
    preso = false;
    ui.setBars(false);
    ctx.freeze(false);
  };
  const dispersa = () => {
    f = 'dispersa';
    t = 0;
    quem.forEach((q, i) => (q.sai = 1.2 + i * 0.75 + ((i * 7) % 5) * 0.12));
    if (n === 4) recua();
    if (n === 5) contorna();
  };
  // ── o fecho da 4ª: ele tira o dedo, e cada um dá UM passo atrás, no seu tempo (os agachados só recuam o corpo), antes de ir embora ──
  const passos: { q: (typeof quem)[number]; em: number; deu: boolean }[] = [];
  const recua = () => {
    o.dedo?.(false);
    quem.forEach((q, i) => {
      q.sai += 2.2;
      passos.push({ q, em: 0.5 + ((i * 7) % 10) * 0.055, deu: false });
    });
  };
  const andaPassos = () => {
    for (const s of passos) {
      const u = (t - s.em) / 0.7;
      if (u < 0) continue;
      const { base: b, x, z, fig } = s.q;
      if (!s.deu) {
        s.deu = true;
        const L = 60; // (s) o laço do gesto: longo, para o passo ser um só
        const fica: EcoPose = { ...b, lean: (b.lean ?? 0) - (b.crouch ? 0.22 : 0.05) };
        fig.gesto(b.crouch ? [[0, b], [0.6 / L, fica], [0.9, fica]] : [[0, b], [0.3 / L, { ...fica, legL: [-0.42, 0.3], bob: -0.02 }], [0.5 / L, { ...fica, legR: [0.22, 0.12], bob: -0.01 }], [0.8 / L, fica], [0.9, fica]], L, true);
      }
      const r = 1 + (THREE.MathUtils.smoothstep(u, 0, 1) * (b.crouch ? 0.1 : 0.38)) / Math.hypot(x - P.x, z - P.z);
      fig.points.position.set(P.x + (x - P.x) * r, fig.points.position.y, P.z + (z - P.z) * r);
    }
  };
  // ── o fecho da 5ª: ele fecha a mão; três da roda vão-se embora rente ao muro, para a direita, e desviam-se do banco riscado, um de cada vez ──
  const BANCO = -2.75; // (o meio do desenho, ao longo do muro, a partir dele: c4osqueficaram.ts)
  const voltas: { q: (typeof quem)[number]; em: number; rota: THREE.Vector2[]; L: number; anda: ReturnType<typeof ecoWalker> }[] = [];
  const contorna = () => {
    o.mao?.(false);
    quem.forEach((q) => (q.sai += 2.4));
    voltas.length = 0;
    // (cada ponto: ao longo do muro, e a distância dele)
    const passa: [number, number][] = [[BANCO + 1.3, 0.8], [BANCO + 0.72, 0.66], [BANCO + 0.5, 1.02], [BANCO + 0.2, 1.24], [BANCO - 0.2, 1.24], [BANCO - 0.5, 1.02], [BANCO - 0.72, 0.66], [BANCO - 1.7, 0.62], [BANCO - 2.6, 0.7]];
    [3, 5, 7].forEach((i, k) => {
      const q = quem[i];
      const rota = [new THREE.Vector2(q.x, q.z), ...passa.map(([a, d]) => new THREE.Vector2(P.x - d, P.z + a))];
      const L = rota.reduce((s, p, j) => (j ? s + p.distanceTo(rota[j - 1]) : 0), 0);
      const em = 2.3 + k * 2.3;
      voltas.push({ q, em, rota, L, anda: ecoWalker({ step: 0.34 }) });
      q.sai = em + L / ANDA - SOME; // (apaga-se nos últimos passos, já do outro lado)
    });
  };
  const ANDA = 0.85; // m/s
  const daVolta = (dt: number) => {
    for (const s of voltas) {
      if (t < s.em || s.q.v >= 1) continue;
      let d = Math.min(s.L - 0.01, (t - s.em) * ANDA);
      let j = 1;
      while (j < s.rota.length - 1 && d > s.rota[j].distanceTo(s.rota[j - 1])) d -= s.rota[j].distanceTo(s.rota[j - 1]), j++;
      const [a, b] = [s.rota[j - 1], s.rota[j]];
      const p = s.q.fig.points;
      p.position.x = a.x + ((b.x - a.x) * d) / a.distanceTo(b);
      p.position.z = a.y + ((b.y - a.y) * d) / a.distanceTo(b);
      let g = Math.atan2(b.x - a.x, b.y - a.y) - p.rotation.y; // (vira-se aos poucos, para onde vai)
      g = Math.atan2(Math.sin(g), Math.cos(g));
      p.rotation.y += g * Math.min(1, dt * 7);
      s.anda.update(p.position.x, p.position.z, p.rotation.y, dt);
      s.q.fig.gesto([[0, s.anda.pose({ lean: 0.07, head: 0.12 })]], 1, true);
    }
  };
  const v = new THREE.Vector3();

  const interactables: Interactable[] = [
    {
      pos: new THREE.Vector3(P.x - 1.0, 1.4, P.z),
      r: 3.6,
      label: C4_OUVIR,
      enabled: () => (f === 'livre' || f === 'reunidos') && n !== null,
      use: () => {
        if (n === null || !ctx.conto) return;
        f = 'filme';
        ctx.calaDado(240);
        if (n === 4) o.dedo?.(true);
        if (n === 5) o.mao?.(true);
        ctx.conto(n, dispersa);
      },
    },
  ];

  const cena = {
    interactables,
    // (ele não conta a cidade enquanto tem uma história para contar)
    calado: () => f !== 'nada',
    estado: () => ({ f, n, t: +t.toFixed(2), some: quem.map((q) => +q.v.toFixed(2)), raio: quem.map((q) => +Math.hypot(q.fig.points.position.x - P.x, q.fig.points.position.z - P.z).toFixed(2)) }),
    update(dt: number, tempo: number) {
      const aqui = ctx.here();
      if (!aqui) conto.saiuDaCidade();
      const d = Math.hypot(ctx.player.pos.x - P.x, ctx.player.pos.z - P.z);
      // a roda se forma sem ninguém ver: com o jogador fora da sala, ou longe da praça
      if (f === 'nada' && conto.pendente() !== null && (!aqui || d > 22)) reune();
      if (f === 'nada') return;
      if (aqui && d < 24) for (const q of quem) if (q.fig.points.visible) q.fig.update(tempo);
      if (f === 'reunidos') {
        if (!aqui) return void (badalou = false);
        if (!badalou && !ctx.paused() && (t += dt) > 1.2 && (n! < 4 || performance.now() - sinoFora > 14000)) {
          badalou = true;
          t = 0;
          ctx.sfx('sino', `a${n}`, o.sino, 0.9);
          anota(n!, 'praca');
        }
        const a = ctx.aim();
        v.copy(P).sub(a.o).normalize();
        if (d < PERTO && ctx.feetY() < 1 && !ctx.paused() && ctx.dark() === 0 && v.dot(a.d) > 0.55) {
          f = 'olha';
          t = 0;
          preso = true;
          ctx.freeze(true);
          ui.setBars(true);
          ctx.lookAt(new THREE.Vector3(P.x - 1.5, 1.35, P.z), 1.2);
        }
      } else if (f === 'olha') {
        t += dt;
        if (t >= ENTRA && preso) {
          solta();
          f = 'livre';
          if (n === 1 || n === 2) ctx.say([{ who: 'thought', text: CONTADOR_PENSA.reunidos }], { block: false }); // (na 3ª ele já sabe por que estão ali: docs/cap5/textos.md §5; na 4ª, também: docs/cap6/historia4.md §5)
        }
      } else if (f === 'dispersa') {
        t += dt;
        andaPassos();
        daVolta(dt);
        let resta = 0;
        quem.forEach((q, i) => {
          if (q.v >= 1) return;
          resta++;
          if (t < q.sai) return;
          q.v = Math.min(1, (t - q.sai) / SOME);
          q.fig.some(q.v);
          if (q.v >= 1) q.fig.points.visible = false;
          o.longe[i]?.(1 + q.v); // (e o lugar dele volta a ter gente)
        });
        if (!resta) {
          f = 'nada';
          for (const s of o.longe) s(0);
        }
      }
    },
  };
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__historia = cena;
  return cena;
}
