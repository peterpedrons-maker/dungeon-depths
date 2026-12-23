// A CONSTELAÇÃO C7 (capítulo 2, s4 A Casa das Máquinas; a gema 1 do capítulo; docs/cap2/puzzles.md §3.2; `tools/verify_c2_constelacoes.mjs`).
// SÓ A REGRA. A sala (o cenógrafo, `rooms/c2maquinas.ts`) faz os nove postes com as tochas, as vigas com a canaleta, as rodas, as correntes e os
// cestos, e entrega o GANCHO `c7` (abaixo, `C7Hook`: os nomes são os dele). Este módulo decide: as duas correntes na roda (`makeRoda`, a regra da
// s3), quais tochas contam, o fogo das vigas, a leitura da Casa, o braseiro que sobe das rachaduras frias (`makeRiser`) e o nicho da gema
// (`makeGemNiche`).
//
// A REGRA (a de sempre das constelações, PUZZLES_PROPOSTAS.md §3, e a do capítulo 2, §3c): nove postes de tocha em grade 3×3 no salão de baixo;
// duas VIGAS com canaleta correm logo atrás da fileira 0-1-2 e da 6-7-8. Uma tocha só CONTA na ALTURA DAS VIGAS (a chama lambe a canaleta). Os
// postes 0 e 8 estão AFUNDADOS (a tocha conta enquanto a chama lambe a canaleta: até 0,3 m abaixo da altura), cada um numa corrente com cesto (o tamanho é o peso: PEQUENO 1, GRANDE 2; o dado de Peso 2):
//   - o 0: poste com um GRANDE × cesto com um GRANDE → IGUAL: o dado de Peso no cesto (4 > 2) sobe o poste; recolhido, ele FICA (a catraca; a
//     cartela IGUAL da roda acende);
//   - o 8: poste com um GRANDE × cesto com um PEQUENO → PENDE: o dado no cesto (3 > 2) sobe o poste; recolhido, ele DESCE (a cartela não acende).
//   - o dado de Peso parado no alto de um poste que anda pesa do lado dele: só o afunda (a Casa pesa onde o dado descansa).
// Contando exatamente as tochas 0, 2, 6 e 8 (e nenhuma isca), as duas vigas pegam fogo de ponta a ponta (as duas barras do IGUAL) e, com as duas
// cheias, a Casa lê: o braseiro sobe; acendê-lo (Fogo) abre o nicho da gema. Uma tocha AFUNDADA acesa não é ponto: nem conta nem atrapalha. As
// tochas se apagam em 40 s (a chama encolhe nos últimos 6: o relógio que se vê).
// Solução: dado no cesto do 0, recolher (fica em cima); acender 0, 2 e 6; acender a do 8 LÁ EMBAIXO; o dado (Peso) no cesto do 8: o poste sobe com a
// chama, as vigas correm; o braseiro sobe; recolher (o 8 desce, o braseiro fica) e acendê-lo com o Fogo. Um dado só: com ele no cesto do 8, não há
// Fogo; por isso a tocha do 8 se acende antes de subir.
import type { Kit } from './kit';
import type { Box, Ctx, Interactable, Rect } from './types';
import { makeGemNiche, makeRiser, makeTorch, type Torch } from './firegrid';
import { makeRoda, type Roda } from './pesoRoda';
import { T } from '../i18n';
import * as THREE from 'three';

// O GANCHO que a sala entrega (os nomes do `c7` de rooms/c2maquinas.ts). Coordenadas LOCAIS da sala.
export interface C7Hook {
  cell(i: number): [number, number]; // (x, z) da célula i: 0-2 a fileira de uma viga, 6-8 a da outra; 0 e 8 os afundados, em cantos opostos
  torches: Torch[]; // as nove tochas dos postes, na ordem das células (as do 0 e do 8 sobem com o poste: `pos` acompanha)
  setPost(i: 0 | 8, up: number): void; // 0 = afundado (o começo) .. 1 = em cima; o cesto vai ao contrário, as caixas andam (o dado NÃO: a roda leva)
  inBasket(i: 0 | 8): boolean; // o dado (qualquer face) parado no cesto do 0 ou do 8
  postTop(i: 0 | 8): number; // a altura do alto do capitel do poste agora
  setBeamFire(r: 0 | 1, k: number): void; // o fogo da canaleta da viga r (0 = a do 0-2, 1 = a do 6-8), k de 0 a 1
  igual?: Record<0 | 8, { panels: { fire?: number }[] }>; // a cartela IGUAL de cada roda (acende quando a catraca segura, como na s3)
  riserAt: [number, number]; // (x, z) das rachaduras frias, no chão do salão
  nicheAt: [number, number, number, number, number]; // (x, y, z, nx, nz) do nicho da gema
  // O CESTO, para a MIRA (recomendado): o retângulo de fora, a altura da borda acima do fundo, o fundo agora e o ponto onde o dado assenta (o meio
  // da metade da frente, fora da faixa das pedras). Com ele, o módulo põe em volta do cesto uma caixa de mira invisível com soquete, como o cilindro
  // do braseiro: mirar o cesto (a borda, as grades ou a boca) põe o dado no fundo. Sem ela, com o fundo a 0,9 m e a borda a 1,4, nenhum raio do olho
  // (1,6) passa por cima da borda e cai no fundo de onde o jogador consegue ficar: a mira bate na grade e o dado cai do lado de fora.
  basket?(i: 0 | 8): { x0: number; x1: number; z0: number; z1: number; rim: number; floor(): number; drop: [number, number] };
}
export interface C7Opts {
  floorY: number; // o chão do salão de baixo
  sink: number; // o curso dos postes afundados (o mesmo do gancho)
  // as ISCAS: tochas de parede, fora da grade (a regra das constelações: sempre tochas a mais). Prontas (Torch) ou onde pô-las (x, y, z, nx, nz)
  decoys?: (Torch | [number, number, number, number, number])[];
  postHalf?: number; // a meia largura do alto do poste, para o dado parado nele (0,31: a do `dieFloor` da sala)
  postPad?: number; // onde o dado assenta acima do `postTop` (0,08: o copo da tocha)
  // quanto abaixo da altura a chama ainda LAMBE a canaleta (0,3 m): IGUAL segura o poste 0 em qualquer ponto do curso, e quem recolhe o dado com o
  // poste quase em cima não pode errar por centímetros que não se veem; mais baixo que isso, a folga entre a chama e a canaleta se vê
  lick?: number;
  gem?: string; // 'c7'
}
export interface C7 {
  torches: Torch[]; // 0..8 = os postes; depois, as iscas
  rodas: [Roda, Roda]; // [a do 0, a do 8]
  counts(i: number): boolean; // a tocha do poste i está acesa NA ALTURA
  beamK(r: 0 | 1): number;
  readonly raised: boolean; // a Casa leu (o braseiro subiu)
  bonus(): boolean; // a gema foi pega
  onPost(i: 0 | 8): boolean; // o dado parado no alto do poste i
  holdsDie(): boolean; // o dado num cesto ou no alto de um poste que anda: não volta sozinho (a sala usa ESTE no `holdsDie`)
  boxes: Box[]; // o braseiro que sobe (andam com ele): entram em `Room.boxes`
  rects(): Rect[]; // o braseiro em pé
  interactables: Interactable[]; // o nicho
  update(dt: number, t: number): void; // a cada quadro (antes do `c7.update` da sala)
  reset(): void;
}

const IGUAL = [0, 2, 6, 8];
const BEAMS: [number, number][] = [
  [0, 2],
  [6, 8],
];
export const C7_MASS = { post: 2, basket0: 2, basket8: 1 }; // (o 0 IGUAL; o 8 PENDE)

export function makeC7(kit: Kit, ctx: Ctx, hook: C7Hook, o: C7Opts): C7 {
  const R = ctx.die.R;
  const PH = o.postHalf ?? 0.31;
  const PAD = o.postPad ?? 0.08;
  const torches: Torch[] = [...hook.torches, ...(o.decoys ?? []).map((d) => (Array.isArray(d) ? makeTorch(kit, ctx, ...d) : d))];
  if (import.meta.env.DEV && (hook.torches.length !== 9 || torches.length < 9 + 3)) console.warn('C7: são 9 tochas de poste e pelo menos 3 iscas fora da grade'); // i18n-ok

  const onPost = (i: 0 | 8) => {
    const st = ctx.die.state;
    if (st !== 'rest' && st !== 'placing') return false;
    const p = ctx.die.pos;
    const [x, z] = hook.cell(i);
    return Math.abs(p.x - x) < PH && Math.abs(p.z - z) < PH && Math.abs(p.y - R - (hook.postTop(i) + PAD)) < 0.2;
  };
  // as duas correntes: o lado A é o poste, o B o cesto; k = 1 é o poste embaixo (o começo)
  const rodas = ([0, 8] as const).map((i) =>
    makeRoda(ctx, {
      a: { mass: C7_MASS.post, top: 0, on: () => onPost(i) },
      b: { mass: i === 0 ? C7_MASS.basket0 : C7_MASS.basket8, top: 0, on: () => hook.inBasket(i) },
      travel: o.sink,
      k0: 1,
    }),
  ) as [Roda, Roda];
  const roda = (i: 0 | 8) => rodas[i === 0 ? 0 : 1];
  const up = (i: 0 | 8) => 1 - roda(i).k;
  const LICK = o.lick ?? 0.3;
  const atHeight = (i: number) => (i !== 0 && i !== 8) || (1 - up(i)) * o.sink <= LICK + 1e-3;
  const counts = (i: number) => torches[i].lit && atHeight(i);

  const riser = makeRiser(kit, ctx, hook.riserAt[0], hook.riserAt[1], 1, o.floorY);
  let bonus = false;
  const niche = makeGemNiche(kit, ctx, ...hook.nicheAt, () => (bonus = true), o.gem ?? 'c7');
  const beamK = [0, 0];
  let raised = false;
  const fire = (p: { fire?: number } | undefined, on: boolean, dt: number) => {
    if (p) p.fire = (p.fire ?? 0) + ((on ? 1 : 0) - (p.fire ?? 0)) * Math.min(1, dt * 6);
  };
  // a caixa de mira de cada cesto (invisível, só do posicionar; anda com o cesto; o soquete leva o dado ao fundo da metade da frente)
  const catchers = hook.basket
    ? ([0, 8] as const).map((i) => {
        const b = hook.basket!(i);
        const m = new THREE.Mesh(new THREE.BoxGeometry(b.x1 - b.x0 + 0.12, b.rim + 0.1, b.z1 - b.z0 + 0.12), new THREE.MeshBasicMaterial());
        m.visible = false;
        m.userData.aimOnly = true;
        m.userData.noCollide = true; // (a mira em volta do cesto, que tem as caixas dele)
        const sock = { x: b.drop[0], y: b.floor(), z: b.drop[1], r: 1 };
        m.userData.socket = sock;
        m.position.set((b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2);
        kit.group.add(m);
        kit.surfaces.push(m);
        return { m, b, sock };
      })
    : [];
  const place = () => {
    hook.setPost(0, up(0));
    hook.setPost(8, up(8));
    for (const c of catchers) {
      const f = c.b.floor();
      c.sock.y = f;
      c.m.position.y = f + (c.b.rim + 0.1) / 2 - 0.04; // (6 cm para fora da borda e das grades, por todos os lados: a mira bate nela antes)
    }
  };
  place();

  if (import.meta.env.DEV) {
    (globalThis as Record<string, unknown>).__c7 = () => ({
      lit: torches.map((tc) => tc.lit),
      counts: [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => counts(i)),
      up0: +up(0).toFixed(2),
      up8: +up(8).toFixed(2),
      held: [rodas[0].held, rodas[1].held],
      basket: [hook.inBasket(0), hook.inBasket(8)],
      onPost: [onPost(0), onPost(8)],
      beams: beamK.map((k) => +k.toFixed(2)),
      raised,
      riser: +riser.k.toFixed(2),
      brazier: riser.brazier.lit,
      bonus,
    });
    // (testes) acender a tocha i como se o dado de Fogo passasse por ela (sem placa de vídeo o navegador anda a poucos quadros por segundo e o
    // dado pula a chama de um quadro para o outro)
    (globalThis as Record<string, unknown>).__c7light = (i: number) => torches[i]?.light(true, true);
  }

  return {
    torches,
    rodas,
    counts,
    beamK: (r) => beamK[r],
    get raised() {
      return raised;
    },
    bonus: () => bonus,
    onPost,
    // (qualquer face, como na s3: o dado de Fogo no cesto mostra «Leve demais» e fica até ser recolhido)
    holdsDie: () => hook.inBasket(0) || hook.inBasket(8) || onPost(0) || onPost(8),
    boxes: riser.boxes,
    rects: () => {
      const r = riser.rect();
      return r ? [r] : [];
    },
    interactables: [niche.interactable],
    update(dt, t) {
      rodas[0].update(dt);
      rodas[1].update(dt);
      place();
      if (hook.igual) {
        fire(hook.igual[0].panels[0], rodas[0].held, dt);
        fire(hook.igual[8].panels[0], rodas[1].held, dt);
      }
      for (const tc of torches) {
        if (tc.touched()) {
          tc.light(true, true);
          ctx.sfx('ignite', 'tocha');
        }
        tc.update(dt, t, ctx.paused());
      }
      // as vigas: o fogo corre pela canaleta quando as tochas das DUAS pontas contam (e recua quando uma delas sai da altura ou se apaga)
      BEAMS.forEach(([a, b], r) => {
        const on = counts(a) && counts(b);
        beamK[r] = on ? Math.min(1, beamK[r] + dt / 1.2) : Math.max(0, beamK[r] - dt / 0.6);
        hook.setBeamFire(r as 0 | 1, beamK[r]);
      });
      // a Casa lê: exatamente as quatro dos cantos contando, as duas vigas cheias e nenhuma isca acesa
      if (!raised) {
        const pts = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => counts(i));
        const decoy = torches.slice(9).some((tc) => tc.lit);
        if (!decoy && pts.length === IGUAL.length && IGUAL.every((c) => pts.includes(c)) && beamK.every((k) => k >= 1)) {
          raised = true;
          riser.raise();
          ctx.caption(T('O chão se abriu', 'The floor opened', 'El suelo se abrió'), T('As tochas escreveram alguma coisa.', 'The torches wrote something.', 'Las antorchas escribieron algo.'), '#7ad8ff');
        }
      }
      riser.update(dt, t);
      if (riser.k >= 1 && !riser.brazier.lit && riser.brazier.touched()) {
        riser.brazier.light(true, true);
        ctx.sfx('ignite', 'risen');
        niche.open();
      }
      niche.update(dt, t);
    },
    reset() {
      torches.forEach((tc) => tc.light(false, true));
      rodas.forEach((r) => r.reset());
      place();
      beamK[0] = beamK[1] = 0;
      hook.setBeamFire(0, 0);
      hook.setBeamFire(1, 0);
      raised = false;
      riser.reset();
      niche.reset();
    },
  };
}

