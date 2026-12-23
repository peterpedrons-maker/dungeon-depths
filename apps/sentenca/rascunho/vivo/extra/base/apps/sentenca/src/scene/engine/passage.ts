// A PASSAGEM ENTRE CAPÍTULOS (DESIGN.md §122): a Casa pende, os cartões de capítulo, a descida do Poço de Carga. Desde §191 (pedido do Pedro,
// 13/12) sem tela preta: os cartões aparecem POR CIMA DA IMAGEM e a própria caminhada é a transição (a cor muda aos poucos descendo).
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
import { CARD_OUT, cardMs } from '../../story/chapters';
import { progress } from '../../story/progress';
import type { PalMix, PassageState } from './kinds';
import type { Opening } from '../kit';
import type { SceneOptions } from './api';
import { METADES } from './constants';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface PassageCtx {
  readonly applyFace: (n: number) => void;
  readonly viagemParte: (de: number, para: number) => boolean; // (§239)
  autoWalk: null | { x: number; z: number; speed: number; pitch?: number };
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
  passage: PassageState | null;
  palMix: PalMix | null;
  readonly entryOf: (r: Room) => Opening;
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
  // ── A PASSAGEM ENTRE CAPÍTULOS (DESIGN.md §122; docs/cap2/cena_entre_capitulos.md, opção B, aprovada pelo Pedro). SEM TELA PRETA desde §191:
  // os cartões são títulos por cima da imagem (ui/ChapterCard.tsx) e o jogo não para de andar por baixo deles. Duas formas:
  //  - 'desce' (o 1→2, no Poço de Carga, `Room.passage`): ele anda até a beira do patamar e olha para baixo; a Casa pende (as correntes deitam
  //    juntas e voltam, o pó cai); quando passa, ele OLHA PARA TRÁS, para a entrada por onde veio do Tribunal, e o fecho «UM · O Ato» com a linha 1
  //    a giz aparece por cima da imagem; ele vira e desce sozinho (no 1º degrau o dado afunda na mão); a cor vai do quente do capítulo 1 para o
  //    verde do 2 aos poucos, em pontilhado, conforme desce; no meio da escada ele para e olha para cima, para o fogo das salas que acendeu
  //    («Acendi tudo o que encontrei.»); ao virar para baixo, «DOIS · A Medida» aparece grande por cima da imagem, fica ~3 s e some devagar
  //    enquanto ele desce o resto; no pé da escada o controle volta, sem corte.
  //  - 'fim' (o fecho de um capítulo, `Room.fecho`; a Balança Grande, o fim do 2): o olhar volta para a balança, a Casa pende (os pratos oscilam e
  //    voltam ao IGUAL), o fecho «DOIS · A Medida» com a linha 2 por cima da imagem. Depois, (a) sem a sala seguinte (o jogo publicado), a tela «Fim
  //    da demonstração» por cima da imagem e do cartão; (b) com a descida do capítulo 3 depois (?cap3=1, `cont`), ele vira para a porta, atravessa o
  //    corredor e desce sozinho a escada «Até a Rocha» (a cor esfria, os passos voltam atrasados) e, perto do pé dela, «TRÊS · As Testemunhas»
  //    aparece por cima da imagem; no pé da escada o controle volta (uma vez só: o marco `passagem2`).
  // O 1→2 vale uma vez só (o marco `passagem1`); o dado volta para a mão na face do capítulo que vem (o Peso; no fecho do 2, o Eco); ele não
  // fala, só reage com o corpo.
  const PS = { quake: 1.5, tilt: 2.3, back: 3.4, still: 7, card: 9 };
  let fimN = 1; // (a forma 'fim') o capítulo que fecha
  // O CARTÃO NA TELA (§191): o relógio é o do jogo (num aparelho lento o jogo anda mais devagar que a página: o cartão não pode sumir antes
  // da hora). O motor manda ele sumir (`out`) e depois o tira; segue contando mesmo depois que a passagem acabou (o título do capítulo novo some
  // com o jogador já andando)
  let card: null | { c: { n: number; kind: 'close' | 'open'; stay: boolean }; left: number; out: boolean; gone: number } = null;
  const showCard = (n: number, kind: 'close' | 'open', stay = false) => {
    card = { c: { n, kind, stay }, left: (cardMs(n, kind) - CARD_OUT) / 1000, out: false, gone: CARD_OUT / 1000 };
    cx.opts.onChapterCard?.({ n, kind, stay });
  };
  const cardTick = (dt: number) => {
    if (!card || card.c.stay) return;
    if (!card.out) {
      card.left -= dt;
      if (card.left <= 0) {
        card.out = true;
        cx.opts.onChapterCard?.({ ...card.c, out: true });
      }
      return;
    }
    card.gone -= dt;
    if (card.gone <= 0) {
      card = null;
      cx.opts.onChapterCard?.(null);
    }
  };
  // quanto falta (s de jogo) para o cartão sumir de todo
  const cardLeft = () => (!card || card.c.stay ? 0 : (card.out ? 0 : card.left) + card.gone);
  const dropCard = () => {
    card = null;
    cx.opts.onChapterCard?.(null);
  };
  const startPassage = (mode: 'fim' | 'desce' = 'fim', n = 1) => {
    fimN = n;
    // (o fecho de um capítulo com a descida do próximo logo depois: a sala seguinte é uma passagem que abre o capítulo n + 1)
    const nx = cx.rooms[cx.curRoom + 1];
    const cont = mode === 'fim' && nx?.passage && (nx.passage.abre ?? 2) === n + 1 ? cx.curRoom + 1 : -1;
    cx.passage = { t: 0, fired: new Set(), end: 0, mode, ph: mode === 'desce' ? 'chega' : 'pende', t0: 0, room: cx.curRoom, i: 0, iMeio: 0, cont };
    cx.holds++;
    ui.setBars(true);
    cx.autoWalk = null;
    if (cx.hasDie && cx.dieState !== 'hand') cx.recall(); // (deixou o dado na placa da porta: ele volta para a mão)
    const fecho = mode === 'fim' ? cx.rooms[cx.curRoom]?.fecho : undefined;
    if (fecho) cx.lookAtWorld(cx.places[cx.curRoom].toWorld(fecho.olhar.clone()), 1.2);
    const rigRoom = mode === 'desce' ? cx.curRoom : cont;
    if (rigRoom >= 0) {
      const rig = cx.rooms[rigRoom].passage!;
      // o ponto do caminho mais perto do `meio` (no 1→2, onde ele olha para cima; no 2→3, onde o título do capítulo novo aparece)
      const dist = (q: { x: number; z: number; feet: number }) => Math.hypot(q.x - rig.meio.x, q.z - rig.meio.z) + Math.abs(q.feet - rig.meio.feet);
      let best = 0;
      rig.caminho.forEach((q, k) => {
        if (dist(q) < dist(rig.caminho[best])) best = k;
      });
      cx.passage.iMeio = best;
    }
    if (mode === 'desce') {
      const rig = cx.rooms[cx.curRoom].passage!;
      const w = cx.places[cx.curRoom].toWorld(new THREE.Vector3(rig.patamar.x, 0, rig.patamar.z));
      cx.autoWalk = { x: w.x, z: w.z, speed: 1.3 };
    }
  };
  const ease = (u: number) => u * u * (3 - 2 * u);
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  // a Casa pende, a partir de `t0` (o mesmo nas duas formas)
  const quakeTick = (p: PassageState, t: number, t0: number) => {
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
    // (o 1→2) O OLHAR PARA TRÁS: passado o tremor, ele se vira para a entrada por onde veio (o corredor do Tribunal, o capítulo que resolveu); o
    // fecho aparece por cima disso. (No fecho do 2, o olhar para trás já é o da balança, desde o começo)
    if (p.mode === 'desce')
      once('volta', t0 + 5.9, () => {
        const r = cx.rooms[p.room];
        const en = cx.entryOf(r);
        const y = (r.entranceY ?? 0) + 1.45;
        cx.lookAtWorld(cx.places[p.room].toWorld(new THREE.Vector3(en.x - en.dx * 3.5, y, en.z - en.dz * 3.5)), 1.8);
      });
    // o cartão de fecho: UM · O Ato e a linha 1 a giz (no fim do capítulo 2: DOIS · A Medida e a linha 2), por cima da imagem; sem nada depois
    // (a tela de fim vem por cima dele), ele fica
    const n = p.mode === 'fim' ? fimN : 1;
    once('card', t0 + (PS.card - PS.quake), () => {
      const stay = p.mode === 'fim' && p.cont < 0;
      showCard(n, 'close', stay);
      p.end = t0 + (PS.card - PS.quake) + (cardMs(n, 'close') - (stay ? CARD_OUT : 0)) / 1000;
    });
  };
  const releasePassage = () => {
    // (o título que ainda está na tela some sozinho, com o jogador já andando; o nome da sala espera ele sair)
    if (cx.lateAnnounce >= 0) {
      const r = cx.rooms[cx.lateAnnounce];
      cx.lateAnnounce = -1;
      announceIn = Math.max(0.9, cardLeft() + 0.5);
      announceRoom = r;
    }
    cx.passage = null;
    cx.passRoll = 0;
    cx.autoWalk = null;
    cx.fovCine = 0;
    cx.palMix = null;
    cx.holds = Math.max(0, cx.holds - 1);
    ui.setBars(false);
    cx.complete = false;
    cx.saveIn = Math.min(cx.saveIn, 1);
  };
  const walkTo = (room: number, q: { x: number; z: number }, speed = 1.25, pitch?: number) => {
    const w = cx.places[room].toWorld(new THREE.Vector3(q.x, 0, q.z));
    cx.autoWalk = { x: w.x, z: w.z, speed, pitch };
  };
  // os pés agora, nas coordenadas da sala `room`
  const feetIn = (room: number) => cx.feetY - cx.places[room].pos.y;
  // o nome da sala que esperou a passagem (s de jogo até ele entrar)
  let announceIn = -1;
  let announceRoom: Room | null = null;
  // (chamado a cada quadro, com ou sem passagem: o cartão e o nome da sala seguem o relógio do jogo)
  const passageTick = (dt: number) => {
    cardTick(dt);
    if (announceIn >= 0 && (announceIn -= dt) < 0 && announceRoom) {
      cx.caption(roomTitle(announceRoom.name), announceRoom.subtitle, '#ffd36b', 'room');
      announceRoom = null;
    }
    const p = cx.passage;
    if (!p) return;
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
      const f = p.mode !== 'fim' ? 2 : fimN === 2 ? 1 : fimN === 3 ? 4 : 2; // (§217: no fecho do capítulo 3, a da Troca)
      if (cx.hasDie && FACES[f - 1]?.unlocked && cx.face !== f) cx.applyFace(f);
    });
    if (p.mode === 'fim') {
      if (p.ph === 'pende') {
        quakeTick(p, t, PS.quake);
        // (o fecho do capítulo 2) o 1º ECO: passado o tremor, na quietude antes do cartão, os últimos passos dele voltam do salão (DESIGN.md §162)
        if (fimN === 2) once('eco', PS.quake + 6.2, () => cx.sfx.echoSteps()); // (6,2 s: depois do último baque do tremor, a laje longe)
        if (!p.end) return;
        if (p.cont < 0) {
          // (§239) o fecho do capítulo 3 com a metade de baixo montável: no fim do cartão, a VIAGEM (a cabine no fim do corredor da porta)
          if (fimN === 3 && METADES[1].length > 0 && t >= p.end - 0.4) {
            const de = p.room;
            dropCard();
            releasePassage();
            progress.set('cap3');
            cx.viagemParte(de, 1);
            return;
          }
          // sem a sala seguinte, a passagem para no cartão de fecho e a tela de fim aparece por cima dele (e da imagem)
          if (t >= p.end) {
            cx.passage = null;
            cx.passRoll = 0;
            cx.opts.onComplete?.({ gem: cx.gems >= GEMS.filter((x) => x.chapter === fimN).length, cap: fimN }); // (gem: todas as do capítulo; DESIGN.md §161)
          }
          return;
        }
        // (com a descida do capítulo seguinte) enquanto o cartão some, ele vira para a porta
        if (t >= p.end - 1.2) {
          const rig = cx.rooms[p.cont].passage!;
          cx.lookAtWorld(cx.places[p.cont].toWorld(new THREE.Vector3(rig.caminho[0].x, rig.caminho[0].feet + 1.5, rig.caminho[0].z)), 1.3);
          p.ph = 'sai';
          p.t0 = t + 1.3;
        }
        return;
      }
      const rig = cx.rooms[p.cont].passage!;
      if (p.ph === 'sai') {
        if (t >= p.t0) {
          if (card?.c.kind === 'close') dropCard(); // (o fecho já sumiu)
          p.ph = 'segue';
          p.i = 0;
          walkTo(p.cont, rig.caminho[0]);
        }
        return;
      }
      if (p.ph === 'segue') {
        // os passos voltam atrasados: na metade da escada, os últimos passos dele voltam de lá de baixo (o Eco, a face que chega; §162)
        if (feetIn(p.cont) < (rig.patamar.feet + rig.fim.feet) / 2) once('eco2', 0, () => cx.sfx.echoSteps({ n: 4 }));
        if (!cx.autoWalk) {
          // perto do pé da escada, o capítulo novo por cima da imagem
          if (p.i >= p.iMeio) once('abre', 0, () => showCard(rig.abre ?? fimN + 1, 'open'));
          if (p.i < rig.caminho.length - 1) {
            p.i++;
            const q = rig.caminho[p.i];
            const prev = rig.caminho[p.i - 1];
            // (na escada, o olhar desce um pouco com ela: o frio lá embaixo)
            walkTo(p.cont, q, 1.2, q.feet < prev.feet - 0.4 ? -0.22 : undefined);
          } else {
            // o pé da escada: a boca do túnel para a sala seguinte
            cx.lookAtWorld(cx.places[p.cont].toWorld(rig.fim.olhar.clone()), 1.0);
            p.ph = 'abre';
            p.t0 = t + 1.1;
          }
        }
        return;
      }
      if (p.ph === 'abre' && t >= p.t0) {
        progress.set('passagem2');
        cx.sfx.scene('game', { wait: 12 });
        releasePassage();
      }
      return;
    }
    const rig = cx.rooms[p.room].passage!;
    const P = cx.places[p.room];
    const wpt = (q: { x: number; z: number; feet: number }, dy = 1.6) => P.toWorld(new THREE.Vector3(q.x, q.feet + dy, q.z));
    // A COR NO CAMINHO (§191): do quente do capítulo 1 para o verde do 2 aos poucos, pela altura dos pés: até o meio da escada um terço (o quente
    // ainda manda enquanto ele olha o fogo lá em cima), depois o resto até o pé
    if (p.ph === 'desce1' || p.ph === 'olha' || p.ph === 'desce2') {
      const f = feetIn(p.room);
      const k =
        p.ph === 'desce2'
          ? 0.32 + 0.68 * clamp01((rig.meio.feet - f) / Math.max(0.5, rig.meio.feet - rig.fim.feet))
          : 0.32 * clamp01((rig.patamar.feet - f) / Math.max(0.5, rig.patamar.feet - rig.meio.feet));
      cx.palMix = { de: 1, para: 2, k: cx.palMix ? Math.max(cx.palMix.k, k) : k };
    }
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
        // enquanto o fecho some, ele se vira para a escada; e desce sozinho (no 1º degrau, a mão afunda com o dado: o Peso)
        if (p.end)
          once('vira', p.end - 1.4, () => {
            // (para o primeiro ponto do caminho que já está longe: os de perto ficam no patamar e não dão o rumo)
            const here = P.toLocal(cx.pos.clone());
            const q = rig.caminho.find((c, k) => k > 0 && Math.hypot(c.x - here.x, c.z - here.z) > 1.5) ?? rig.caminho[1];
            cx.lookAtWorld(wpt(q, 1.3), 1.2);
          });
        if (p.end && t >= p.end - 0.2) {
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
            // (o resto da escada, depois do fogo: o olhar desce com ela, para o fundo e a água; o título do capítulo novo fica por cima disso)
            walkTo(p.room, rig.caminho[p.i], 1.25, p.ph === 'desce2' ? -0.26 : undefined);
          } else if (p.ph === 'desce1') {
            // O QUE FICOU: no meio da escada ele para e o olhar sobe devagar, para o fogo lá em cima
            p.ph = 'olha';
            p.t0 = t;
            cx.lookAtWorld(P.toWorld(rig.meio.olhar.clone()), 2.4);
          } else {
            // o pé da escada, de frente para a porta da sala seguinte: o controle volta (sem cartão: o capítulo já foi nomeado no meio da escada)
            cx.lookAtWorld(P.toWorld(rig.fim.olhar.clone()), 1.0);
            p.ph = 'abre';
            p.t0 = t + 1.0;
          }
        }
        break;
      case 'olha': {
        const u = t - p.t0;
        if (u > 1.4) cx.fovCine = 50; // um zoom leve, já lá em cima (§33)
        once('pensa', p.t0 + 3.0, () => dialogue.say([{ who: 'thought', text: T('Acendi tudo o que encontrei.', 'I lit everything I found.', 'Encendí todo lo que encontré.') }], { block: false }));
        if (u > 8.2) {
          // o olhar volta para baixo; o quente fica lá em cima. O capítulo 2 já manda no som; a cor termina de passar descendo
          cx.fovCine = 0;
          rig.chapter(2);
          p.ph = 'desce2';
          p.t0 = t;
          const nx = rig.caminho[Math.min(p.i + 1, rig.caminho.length - 1)];
          cx.lookAtWorld(wpt(nx, 0.6), 1.2);
          window.setTimeout(() => {
            if (cx.passage === p) {
              p.i = Math.min(p.i + 1, rig.caminho.length - 1);
              walkTo(p.room, rig.caminho[p.i], 1.25, -0.26);
            }
          }, 1100);
        }
        break;
      }
      case 'abre':
        if (t >= p.t0) {
          rig.chapter(null);
          cx.sfx.scene('game', { wait: 12 }); // «O Poço» já se foi na coda; «O Contrapeso» vem depois de um silêncio (§116)
          releasePassage();
        }
        break;
    }
    // (o 1→2) NO MEIO DA ESCADA, o capítulo novo por cima da imagem: logo que ele vira para baixo e volta a descer
    if (cx.passage === p && p.ph === 'desce2') once('abreCartao', p.t0 + 1.6, () => showCard(2, 'open'));
  };
  // pular (segurando, como a abertura, DESIGN.md §92)
  const passageSkippable = () => cx.passage !== null && (cx.passage.mode === 'desce' || cx.passage.cont >= 0 || cx.passage.t < (cx.passage.end || 1e9) - 0.5);
  // de pé no pé da escada da descida `room`, na face `face`, já no capítulo novo
  const landAt = (room: number, face: number) => {
    const rig = cx.rooms[room].passage!;
    if (cx.hasDie && cx.dieState !== 'hand') cx.recall();
    if (cx.hasDie && FACES[face - 1]?.unlocked) cx.applyFace(face);
    const fw = cx.places[room].toWorld(new THREE.Vector3(rig.fim.x, 0, rig.fim.z));
    cx.pos.x = fw.x;
    cx.pos.z = fw.z;
    cx.feetY = cx.places[room].pos.y + rig.fim.feet;
    cx.pos.y = cx.feetY + cx.EYE;
    cx.vy = 0;
    const lw = cx.places[room].toWorld(rig.fim.olhar.clone());
    cx.yaw = Math.atan2(-(lw.x - cx.pos.x), -(lw.z - cx.pos.z));
    cx.pitch = 0;
    cx.camTween = null;
    rig.chapter(null);
  };
  const skipPassage = () => {
    const p = cx.passage;
    if (!p) return;
    cx.passRoll = 0;
    cx.shakeT = 0;
    if (p.mode === 'fim' && p.cont < 0) {
      if (!p.fired.has('quake')) {
        p.fired.add('quake');
        cx.sfx.scene('title', { wait: 0.5 });
      }
      p.fired.add('still');
      if (!p.fired.has('card')) {
        p.fired.add('card');
        showCard(fimN, 'close', true);
      }
      p.end = p.t; // a tela de fim no próximo quadro, por cima do cartão
      return;
    }
    // a descida pulada: de pé no pé da escada, na face do capítulo novo (o Peso; no 2→3, o Eco), já nele
    dropCard();
    if (p.mode === 'fim') {
      if (!p.fired.has('quake')) cx.rooms[p.room].fecho?.pende?.(); // (a balança volta ao IGUAL sozinha)
      landAt(p.cont, 1);
      progress.set('passagem2');
    } else landAt(p.room, 2);
    cx.sfx.scene('game', { wait: 8 });
    releasePassage();
  };
  return { startPassage, passageTick, passageSkippable, skipPassage, dropCard, showCard, cardLeft };
}
