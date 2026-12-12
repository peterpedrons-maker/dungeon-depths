// A PASSAGEM ENTRE CAPÍTULOS (DESIGN.md §122): a Casa pende, os cartões de capítulo, a descida do Poço de Carga.
// Saiu do scene.ts (DESIGN.md §145); o estado compartilhado chega pelo contexto (cx).
import { GEMS } from '../../story/gems';
import * as THREE from 'three';
import { T, type Text } from '../../i18n';
import { roomTitle } from '../../story/roomnames';
import { FACES } from '../../faces';
import { Sfx } from '../audio';
import { dbg } from '../kit';
import { Place } from '../place';
import { dialogue } from '../../story/dialogue';
import { ui } from '../../story/ui';
import { DieLife } from '../dielife';
import type { DieState, Room } from '../types';
import { cardMs } from '../../story/chapters';
import type { PassPhase } from './kinds';
import type { SceneOptions } from './api';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface PassageCtx {
  readonly applyFace: (n: number) => void;
  autoWalk: null | { x: number; z: number; speed: number };
  camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number };
  readonly caption: (title: Text, sub: Text, color: string, kind?: 'room' | 'recusa') => void | undefined;
  complete: boolean;
  curRoom: number;
  readonly dieState: DieState;
  readonly EYE: number;
  readonly face: number;
  readonly fallQ: { t: number; at: THREE.Vector3; n: number; spread: number; floor: number }[];
  feetY: number;
  fovCine: number;
  readonly gems: number;
  readonly hasDie: boolean;
  holds: number;
  lateAnnounce: number;
  readonly life: DieLife;
  readonly lookAtWorld: (gp: THREE.Vector3, dur: number) => void;
  readonly opts: SceneOptions;
  passage: null | { t: number; fired: Set<string>; end: number; mode: 'fim' | 'desce'; ph: PassPhase; t0: number; room: number; i: number; iMeio: number };
  passRoll: number;
  pitch: number;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  readonly recall: () => void;
  readonly rooms: Room[];
  saveIn: number;
  readonly sfx: Sfx;
  shakeHold: number;
  shakeK: number;
  shakeT: number;
  readonly tmpV: THREE.Vector3;
  vy: number;
  yaw: number;
}

export function createPassage(cx: PassageCtx) {
  // ── A PASSAGEM ENTRE CAPÍTULOS (DESIGN.md §122; docs/cap2/cena_entre_capitulos.md, opção B, aprovada pelo Pedro). Duas formas:
  //  - 'fim' (sem o capítulo 2 no jogo): o gatilho no fim do corredor do Tribunal, a Casa pende e o cartão de fecho; a tela «Fim da
  //    demonstração» aparece por cima do cartão;
  //  - 'desce' (com o capítulo 2, o padrão desde §182): no Poço de Carga (`Room.passage`). O jogador anda até a beira do patamar e olha para baixo; a Casa
  //    pende (as correntes deitam juntas e voltam, o pó cai); o cartão de fecho «UM · O Ato» com a linha 1 a giz; ele desce sozinho (no 1º
  //    degrau o dado afunda na mão); no meio da escada para e olha para cima, para o fogo das salas que acendeu: «Acendi tudo o que encontrei.»;
  //    ao virar para baixo, a paleta passa para a do capítulo 2; no pé da escada, o cartão de abertura «DOIS · A Medida»; o controle volta.
  // Uma vez só (o marco `passagem1`); o dado volta para a mão já na face do Peso; o dado não fala, só reage com o corpo.
  // O FECHO DO CAPÍTULO 2 (DESIGN.md §161; o molde de cena_entre_capitulos.md §9, 2→3): enquanto o capítulo 3 não existe, a forma 'fim' com `n = 2`,
  // na porta da Balança Grande: o olhar volta para a balança (`Room.fecho`), a Casa pende e os pratos oscilam e voltam ao IGUAL, o cartão de fecho
  // «DOIS · A Medida» com a linha 2 a giz e, por cima dele, a tela de fim da demonstração; o dado volta para a mão na face nova (o Eco). ──
  const PS = { quake: 1.5, tilt: 2.3, back: 3.4, still: 7, card: 9 };
  let fimN = 1; // (a forma 'fim') o capítulo que fecha
  const startPassage = (mode: 'fim' | 'desce' = 'fim', n = 1) => {
    fimN = n;
    cx.passage = { t: 0, fired: new Set(), end: 0, mode, ph: mode === 'desce' ? 'chega' : 'pende', t0: 0, room: cx.curRoom, i: 0, iMeio: 0 };
    cx.holds++;
    ui.setBars(true);
    cx.autoWalk = null;
    if (cx.hasDie && cx.dieState !== 'hand') cx.recall(); // (deixou o dado na placa da porta: ele volta para a mão)
    const fecho = mode === 'fim' ? cx.rooms[cx.curRoom]?.fecho : undefined;
    if (fecho) cx.lookAtWorld(cx.places[cx.curRoom].toWorld(fecho.olhar.clone()), 1.2);
    if (mode === 'desce') {
      const rig = cx.rooms[cx.curRoom].passage!;
      // o meio da escada: o ponto do caminho mais perto dele
      let best = 0;
      rig.caminho.forEach((q, k) => {
        if (Math.hypot(q.x - rig.meio.x, q.z - rig.meio.z) + Math.abs(q.feet - rig.meio.feet) < Math.hypot(rig.caminho[best].x - rig.meio.x, rig.caminho[best].z - rig.meio.z) + Math.abs(rig.caminho[best].feet - rig.meio.feet)) best = k;
      });
      cx.passage.iMeio = best;
      const w = cx.places[cx.curRoom].toWorld(new THREE.Vector3(rig.patamar.x, 0, rig.patamar.z));
      cx.autoWalk = { x: w.x, z: w.z, speed: 1.3 };
    }
  };
  const ease = (u: number) => u * u * (3 - 2 * u);
  // a Casa pende, a partir de `t0` (o mesmo nas duas formas)
  const quakeTick = (p: NonNullable<typeof cx.passage>, t: number, t0: number) => {
    const once = (k: string, at: number, f: () => void) => {
      if (t >= at && !p.fired.has(k)) {
        p.fired.add(k);
        f();
      }
    };
    once('quake', t0, () => {
      cx.sfx.play('fanfare');
      cx.sfx.scene('title', { wait: 6 }); // «O Poço» entra no cartão de fecho (DESIGN.md §79: o fim do capítulo fica com a música da tela inicial)
      cx.shakeK = 1;
      cx.shakeT = 2.2;
      cx.shakeHold = 1;
      cx.life.react('flinch'); // o dado recua, fecha os olhos e treme
      cx.life.react('shake');
      cx.life.mood('tremor');
      const rig = p.mode === 'desce' ? cx.rooms[p.room].passage : undefined;
      const fecho = p.mode === 'fim' ? cx.rooms[p.room].fecho : undefined;
      fecho?.pende?.();
      if (rig) {
        // as correntes deitam juntas para o mesmo lado e voltam devagar, como pêndulos. Agora com corpo (DESIGN.md §124, chains.ts): batem na pedra e
        // umas nas outras; o tranco é menor que antes (1,4 e 0,5 rad/s as jogava a 1,3 rad, por cima das galerias e para dentro das paredes)
        rig.push(0.6, 0.22);
        rig.dust().forEach((at, k) => cx.fallQ.push({ t: 0.1 + (k % 6) * 0.25, at, n: 14, spread: 0.45, floor: at.y - 6 }));
      } else {
        const fwd = cx.tmpV.set(-Math.sin(cx.yaw), 0, -Math.cos(cx.yaw));
        for (let k = 0; k < 4; k++) {
          const at = cx.pos.clone().addScaledVector(fwd, 1.2 + k * 1.4).add(new THREE.Vector3((k % 2 ? 1 : -1) * 0.7, 1.1, 0));
          cx.fallQ.push({ t: 0.1 + k * 0.35, at, n: 16 + k * 3, spread: 0.5, floor: cx.feetY });
        }
      }
    });
    const TILT = 0.052; // ~3°
    const u = t - t0;
    if (!dbg.bob) cx.passRoll = 0; // ("reduzir movimento": sem inclinar)
    else if (u < 0) cx.passRoll = 0;
    else if (u < PS.tilt - PS.quake) cx.passRoll = TILT * ease(u / (PS.tilt - PS.quake));
    else if (u < PS.tilt - PS.quake + 0.5) cx.passRoll = TILT;
    else if (u < PS.back + 1.2 - PS.quake) cx.passRoll = TILT * (1 - ease((u - (PS.tilt - PS.quake) - 0.5) / (PS.back + 1.2 - PS.tilt - 0.5)));
    else cx.passRoll = 0;
    // quando passa, o dado abre os olhos e olha para o jogador
    once('still', t0 + (PS.still - PS.quake), () => cx.life.react('perk'));
    // o cartão de fecho: UM · O Ato e a linha 1 a giz (no fim do capítulo 2: DOIS · A Medida e a linha 2)
    const n = p.mode === 'fim' ? fimN : 1;
    once('card', t0 + (PS.card - PS.quake), () => {
      cx.opts.onChapterCard?.({ n, kind: 'close' });
      p.end = t0 + (PS.card - PS.quake) + cardMs(n, 'close') / 1000;
    });
  };
  const releasePassage = () => {
    if (cx.lateAnnounce >= 0) {
      const r = cx.rooms[cx.lateAnnounce];
      cx.lateAnnounce = -1;
      setTimeout(() => cx.caption(roomTitle(r.name), r.subtitle, '#ffd36b', 'room'), 900);
    }
    cx.passage = null;
    cx.passRoll = 0;
    cx.autoWalk = null;
    cx.fovCine = 0;
    cx.opts.onChapterCard?.(null);
    cx.holds = Math.max(0, cx.holds - 1);
    ui.setBars(false);
    cx.complete = false;
    cx.saveIn = Math.min(cx.saveIn, 1);
  };
  const walkTo = (room: number, q: { x: number; z: number }, speed = 1.25) => {
    const w = cx.places[room].toWorld(new THREE.Vector3(q.x, 0, q.z));
    cx.autoWalk = { x: w.x, z: w.z, speed };
  };
  const passageTick = (dt: number) => {
    const p = cx.passage!;
    p.t += dt;
    const t = p.t;
    const once = (k: string, at: number, f: () => void) => {
      if (t >= at && !p.fired.has(k)) {
        p.fired.add(k);
        f();
      }
    };
    // a face do Peso na mão (sem legenda: a cena é muda); no fecho do capítulo 2, a do Eco (a face do capítulo que vem)
    once('face', 0.6, () => {
      const f = p.mode === 'fim' && fimN === 2 ? 1 : 2;
      if (cx.hasDie && FACES[f - 1]?.unlocked && cx.face !== f) cx.applyFace(f);
    });
    if (p.mode === 'fim') {
      quakeTick(p, t, PS.quake);
      // (o fecho do capítulo 2) o 1º ECO: passado o tremor, na quietude antes do cartão, os últimos passos dele voltam do salão (DESIGN.md §162)
      if (fimN === 2) once('eco', PS.quake + 6.2, () => cx.sfx.echoSteps()); // (6,2 s: depois do último baque do tremor, a laje longe)
      // sem capítulo 2 no jogo, a passagem para no cartão de fecho e a tela de fim aparece por cima dele
      if (p.end && t >= p.end) {
        cx.passage = null;
        cx.passRoll = 0;
        cx.opts.onComplete?.({ gem: cx.gems >= GEMS.filter((x) => x.chapter === fimN).length, cap: fimN }); // (gem: todas as do capítulo; DESIGN.md §161)
      }
      return;
    }
    const rig = cx.rooms[p.room].passage!;
    const P = cx.places[p.room];
    const wpt = (q: { x: number; z: number; feet: number }, dy = 1.6) => P.toWorld(new THREE.Vector3(q.x, q.feet + dy, q.z));
    switch (p.ph) {
      case 'chega':
        // anda até a beira do patamar e olha para baixo
        if (!cx.autoWalk) {
          cx.lookAtWorld(P.toWorld(rig.patamar.olhar.clone()), 1.3);
          p.ph = 'pende';
          p.t0 = t + 1.2;
        }
        break;
      case 'pende':
        quakeTick(p, t, p.t0);
        if (p.end && t >= p.end) {
          // o cartão sai: ele desce sozinho; no 1º degrau, a mão afunda com o dado (o Peso)
          cx.opts.onChapterCard?.(null);
          p.ph = 'desce1';
          p.i = 1;
          walkTo(p.room, rig.caminho[p.i]);
          p.fired.add('desce');
          window.setTimeout(() => cx.life.react('thump'), 700);
        }
        break;
      case 'desce1':
      case 'desce2':
        if (!cx.autoWalk) {
          const last = p.ph === 'desce1' ? p.iMeio : rig.caminho.length - 1;
          if (p.i < last) {
            p.i++;
            walkTo(p.room, rig.caminho[p.i]);
          } else if (p.ph === 'desce1') {
            // O QUE FICOU: no meio da escada ele para e o olhar sobe devagar, para o fogo lá em cima
            p.ph = 'olha';
            p.t0 = t;
            cx.lookAtWorld(P.toWorld(rig.meio.olhar.clone()), 2.4);
          } else {
            // o pé da escada: a porta da sala seguinte; o cartão de abertura
            cx.lookAtWorld(P.toWorld(rig.fim.olhar.clone()), 1.0);
            p.ph = 'abre';
            p.t0 = t + 1.2;
          }
        }
        break;
      case 'olha': {
        const u = t - p.t0;
        if (u > 1.4) cx.fovCine = 50; // um zoom leve, já lá em cima (§33)
        once('pensa', p.t0 + 3.0, () => dialogue.say([{ who: 'thought', text: T('Acendi tudo o que encontrei.', 'I lit everything I found.', 'Encendí todo lo que encontré.') }], { block: false }));
        if (u > 8.2) {
          // o olhar volta para baixo; ao virar, a paleta passa para a do capítulo 2. O quente fica lá em cima
          cx.fovCine = 0;
          rig.chapter(2);
          p.ph = 'desce2';
          const nx = rig.caminho[Math.min(p.i + 1, rig.caminho.length - 1)];
          cx.lookAtWorld(wpt(nx, 1.2), 1.2);
          window.setTimeout(() => {
            if (cx.passage === p) {
              p.i = Math.min(p.i + 1, rig.caminho.length - 1);
              walkTo(p.room, rig.caminho[p.i]);
            }
          }, 1100);
        }
        break;
      }
      case 'abre':
        once('abre', p.t0, () => {
          cx.opts.onChapterCard?.({ n: 2, kind: 'open' });
          p.end = p.t0 + cardMs(2, 'open') / 1000;
        });
        if (p.end && t >= p.end && p.fired.has('abre')) {
          rig.chapter(null);
          cx.sfx.scene('game', { wait: 12 }); // «O Poço» já se foi na coda; «O Contrapeso» vem depois de um silêncio (§116)
          releasePassage();
        }
        break;
    }
  };
  // pular (segurando, como a abertura, DESIGN.md §92)
  const passageSkippable = () => cx.passage !== null && (cx.passage.mode === 'desce' || cx.passage.t < (cx.passage.end || 1e9) - 0.5);
  const skipPassage = () => {
    const p = cx.passage;
    if (!p) return;
    cx.passRoll = 0;
    cx.shakeT = 0;
    if (p.mode === 'fim') {
      if (!p.fired.has('quake')) {
        p.fired.add('quake');
        cx.sfx.scene('title', { wait: 0.5 });
      }
      p.fired.add('still');
      if (!p.fired.has('card')) {
        p.fired.add('card');
        cx.opts.onChapterCard?.({ n: fimN, kind: 'close' });
      }
      p.end = p.t; // a tela de fim no próximo quadro, por cima do cartão
      return;
    }
    // a descida pulada: de pé no fim da escada, na face do Peso, já no capítulo 2
    const rig = cx.rooms[p.room].passage!;
    if (cx.hasDie && cx.dieState !== 'hand') cx.recall();
    if (cx.hasDie && FACES[1]?.unlocked) cx.applyFace(2);
    const fw = cx.places[p.room].toWorld(new THREE.Vector3(rig.fim.x, 0, rig.fim.z));
    cx.pos.x = fw.x;
    cx.pos.z = fw.z;
    cx.feetY = cx.places[p.room].pos.y + rig.fim.feet;
    cx.pos.y = cx.feetY + cx.EYE;
    cx.vy = 0;
    const lw = cx.places[p.room].toWorld(rig.fim.olhar.clone());
    cx.yaw = Math.atan2(-(lw.x - cx.pos.x), -(lw.z - cx.pos.z));
    cx.pitch = 0;
    cx.camTween = null;
    rig.chapter(null);
    cx.sfx.scene('game', { wait: 8 });
    releasePassage();
  };
  return { startPassage, passageTick, passageSkippable, skipPassage };

}
