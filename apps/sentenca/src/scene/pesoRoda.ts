// A CORRENTE NA RODA (docs/cap2/puzzles.md §1.2 e §1.5; DESIGN.md §128): duas peças penduradas na MESMA corrente, uma de cada lado de uma roda
// com catraca (a laje ou a gaiola de um lado, o cesto ou outra laje do outro). Serve às salas 3 (O Contrapeso), 8, 9, 15 e à C7. A regra é uma só
// e não muda no capítulo:
//  - o lado mais PESADO desce, e o outro sobe o mesmo tanto (a corrente não estica);
//  - IGUAL, a peça FICA ONDE ESTÁ: a catraca da roda segura, no fim do curso ou no meio dele (é a diferença para a balança, que volta ao meio);
//  - a Casa NÃO PESA GENTE: conta só a massa de cada lado (PEQUENO = 1, GRANDE = 2) e o dado de PESO (2) parado na peça, com a face 2 e em
//    repouso (com outra face, «Leve demais»);
//  - o dado parado numa peça (qualquer face) anda com ela. O jogador em cima também: isso é da sala, que lê a altura da peça no `groundY` (o motor
//    cola o jogador no chão que sobe, e no que desce devagar: o `vertical` de scene.ts);
//  - ~1 m/s, com arranque curto; a catraca freia seco. O som: a corrente correndo e a peça arrancando (`chainRun`, `liftStart`), o freio
//    (`liftStop`) e o peso que bate no batente do fim do curso (`weightDown`).
// A roda não desenha nada: a sala põe as peças nas alturas `ya` e `yb` e gira as rodas com `turn`.
import { T } from '../i18n';
import type { Ctx } from './types';

export interface RodaLado {
  mass: number; // o que este lado pesa sozinho (as pedras presas; o dado não entra aqui)
  top: number; // a altura da peça quando está EM CIMA (local da sala)
  on(): boolean; // o dado (qualquer face) está parado nesta peça
}
export interface Roda {
  readonly k: number; // 0 = o lado A em cima (B embaixo) .. 1 = A embaixo (B em cima)
  readonly ya: number; // a altura da peça A agora
  readonly yb: number;
  readonly moving: boolean;
  readonly equal: boolean; // os dois lados pesam o mesmo agora
  readonly held: boolean; // IGUAL: a catraca segura (os dois lados iguais e a roda parada, depois de ter andado)
  readonly turn: number; // quanto a corrente já correu (m): para girar as rodas
  mass(side: 'a' | 'b'): number;
  update(dt: number): void;
  set(k: number): void; // (salvamento e reinício: sem som, sem andar)
  reset(): void;
}

export function makeRoda(ctx: Ctx, o: { a: RodaLado; b: RodaLado; travel: number; k0: number; speed?: number; accel?: number }): Roda {
  const speed = (o.speed ?? 1.0) / o.travel; // (em k por segundo)
  const accel = (o.accel ?? 3.0) / o.travel;
  const brake = 8.0 / o.travel; // (a catraca: freia seco)
  let k = o.k0;
  let v = 0;
  let moved = false;
  let wasMoving = false;
  const told = { a: false, b: false }; // («Leve demais»: uma vez por pouso)
  const heavy = (l: RodaLado) => l.on() && ctx.die.state === 'rest' && ctx.die.face === 2;
  const massOf = (l: RodaLado) => l.mass + (heavy(l) ? 2 : 0);
  const ya = () => o.a.top - k * o.travel;
  const yb = () => o.b.top - (1 - k) * o.travel;
  const self: Roda = {
    get k() {
      return k;
    },
    get ya() {
      return ya();
    },
    get yb() {
      return yb();
    },
    get moving() {
      return Math.abs(v) > 1e-4;
    },
    get equal() {
      return massOf(o.a) === massOf(o.b);
    },
    get held() {
      return moved && Math.abs(v) < 1e-4 && massOf(o.a) === massOf(o.b);
    },
    get turn() {
      return k * o.travel;
    },
    mass: (s) => massOf(s === 'a' ? o.a : o.b),
    update(dt) {
      for (const s of ['a', 'b'] as const) {
        const l = o[s];
        const here = l.on() && ctx.die.state === 'rest';
        if (here && ctx.die.face !== 2 && !told[s]) {
          told[s] = true;
          ctx.caption(T('Leve demais', 'Too light', 'Demasiado ligero'), T('Só o dado pesado pesa na corrente.', 'Only the heavy die weighs on the chain.', 'Solo el dado pesado pesa en la cadena.'), '#d9a066');
        }
        if (!here) told[s] = false;
      }
      const ma = massOf(o.a);
      const mb = massOf(o.b);
      // para onde a corrente quer ir: o lado mais pesado desce; IGUAL, nada (a catraca)
      let dir = ma > mb ? 1 : mb > ma ? -1 : 0;
      if ((dir > 0 && k >= 1) || (dir < 0 && k <= 0)) dir = 0;
      if (dir === 0) v = v > 0 ? Math.max(0, v - brake * dt) : Math.min(0, v + brake * dt);
      else {
        const tv = dir * speed;
        v = v < tv ? Math.min(tv, v + accel * dt) : Math.max(tv, v - accel * dt);
      }
      const y0a = ya();
      const y0b = yb();
      k += v * dt;
      let hit = false;
      if (k >= 1 || k <= 0) {
        k = Math.min(1, Math.max(0, k));
        if (Math.abs(v) > 1e-4) hit = true;
        v = 0;
      }
      // o dado parado numa peça anda com ela (como no prato da balança)
      if (ctx.die.state === 'rest') {
        if (o.a.on()) ctx.die.pos.y += ya() - y0a;
        else if (o.b.on()) ctx.die.pos.y += yb() - y0b;
      }
      const moving = Math.abs(v) > 1e-4;
      if (moving) moved = true;
      if (moving && !wasMoving) {
        ctx.sfx('chainRun');
        ctx.sfx('liftStart');
      }
      if (!moving && wasMoving) {
        ctx.sfx('liftStop');
        if (hit) ctx.sfx('weightDown');
      }
      wasMoving = moving;
    },
    set(nk) {
      k = Math.min(1, Math.max(0, nk));
      v = 0;
      wasMoving = false;
    },
    reset() {
      k = o.k0;
      v = 0;
      moved = false;
      wasMoving = false;
      told.a = told.b = false;
    },
  };
  return self;
}
