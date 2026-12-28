// O CONTEXTO DAS SALAS (makeCtx): o objeto `Ctx` (types.ts) que cada sala recebe para falar com o motor (som, legendas, o dado, o
// caderno, o altar, a passagem) e o RESOLVIDO (DESIGN.md §79). Saiu do scene.ts (DESIGN.md §145); o estado do motor chega pelo contexto (cx).
import * as THREE from 'three';
import { conquistas } from '../../story/conquistas';
import type { Opening } from '../kit';
import { makePuffs } from '../puffs';
import type { Text } from '../../i18n';
import { Chalk } from '../chalk';
import { Sfx } from '../audio';
import { Place } from '../place';
import { diary } from '../../story/diary';
import { GEMS } from '../../story/gems';
import { dialogue } from '../../story/dialogue';
import { ui } from '../../story/ui';
import { progress, type Flag } from '../../story/progress';
import { chatter } from '../../story/chatter';
import { escolha } from '../../story/escolha';
import { conto } from '../../story/conto';
import { DieLife } from '../dielife';
import { configStore } from '../../story/config';
import type { Ctx, DieState, Room } from '../types';
import { makeGemScene } from '../gemscene';
import type { SceneOptions } from './api';
import { RECUSA_COR, RECUSA_SUB, RECUSA_TITULO } from '../../story/recusa';
import { rumble } from '../../input/gamepad';
import { ecoEm, ecoLimpar } from './eco';
import { trocaEm, trocaLimpar } from './troca';
import { entaoAconteceu, entaoEm, entaoLimpar } from './entao';
import { naoEm, naoEspera, naoLimpar } from './nao';
import type { Corpo } from '../corpo';

// (L3, DESIGN.md §159) o ESTADO DO COMEÇO de cada sala que declara `estado()` (gravado por world.ts logo depois de montá-la) e a conta das
// recusas (testes: `__mdd.recusas()`); `difere` = a última recusa NÃO levou a sala ao estado do começo (o recomeçar esqueceu alguma coisa)
export const ESTADO0: (string | undefined)[] = [];
export const RECUSAS = { n: 0, sala: -1, difere: false, antes: '', depois: '' };
const estadoDe = (r: Room) => (r.estado ? JSON.stringify(r.estado()) : undefined);
export const marcaEstado0 = (i: number, r: Room) => {
  ESTADO0[i] = estadoDe(r);
};

// dois pedidos de escuro antes de ele chegar (a queda e a recusa no mesmo quadro): um só escuro, e nele faz-se o que CADA UM tinha a fazer. O segundo
// apagava o primeiro, e a sala à espera dele ficava presa (28/12)
export type Escuro = { secs: number; onDark?: () => void };
export const juntaEscuro = (a: Escuro | null, b: Escuro): Escuro => {
  const [f, g] = [a?.onDark, b.onDark];
  return { secs: Math.max(a?.secs ?? 0, b.secs), onDark: f && g ? () => (f(), g()) : (f ?? g) };
};

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface RoomCtxCtx {
  readonly corpo: Corpo;
  readonly brush: { active: boolean; erase: boolean };
  readonly tool: 'die' | 'chalk';
  readonly busy: () => boolean;
  readonly camera: THREE.PerspectiveCamera;
  camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number };
  readonly caption: (title: Text, sub: Text, color: string, kind?: 'room' | 'recusa') => void | undefined;
  readonly chalk: Chalk;
  readonly chatFn: (key: string) => void;
  complete: boolean; // (a tela de fim está na frente)
  readonly clamp: (v: number, a: number, b: number) => number;
  readonly curRoom: number;
  readonly darkK: number;
  darkQ: { secs: number; onDark?: () => void } | null;
  dieCineTarget: number;
  readonly dieP: THREE.Vector3;
  readonly dieRoom: number;
  readonly dieState: DieState;
  readonly dieThrown: boolean;
  readonly dieV: THREE.Vector3;
  readonly endWorldRosto: () => void;
  readonly exitOf: (r: Room) => Opening;
  readonly fallQ: { t: number; at: THREE.Vector3; n: number; spread: number; floor: number }[];
  readonly FAR: THREE.Vector3;
  fovCine: number;
  readonly feetY: number;
  readonly face: number;
  forcedLook: { p: THREE.Vector3; until: number } | null;
  readonly gemFx: ReturnType<typeof makeGemScene>;
  hasChalk: boolean;
  hasDie: boolean;
  readonly heldPiece: number[];
  holds: number;
  readonly introGen: number;
  readonly life: DieLife;
  readonly onMilestone: (f: Flag) => void;
  readonly opts: SceneOptions;
  readonly panOf: (wx: number, wz: number) => number;
  pickup: (() => void) | null;
  pinned: boolean;
  pitch: number;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  readonly puffs: ReturnType<typeof makePuffs>;
  readonly R: number;
  readonly recall: () => void;
  readonly resetDie: () => void;
  readonly rooms: Room[];
  readonly finais: { comeca(id: import('../../story/c7textos').FimId): void; prepara(id: import('../../story/c7textos').FimId): void };
  roomSkip: { room: number; f: () => void } | null;
  saveIn: number;
  readonly saySay: (glyphs: string[], o?: { pic?: string; delay?: number; joy?: boolean; }) => void;
  readonly sfx: Sfx;
  shakeHold: number;
  shakeK: number;
  shakeT: number;
  soapKick: number;
  readonly spawnIn: (i: number) => void;
  readonly empresta: (room: number, segue: Parameters<Ctx['emprestaDado']>[0], chega?: () => void) => boolean;
  chatCool: number;
  readonly showCard: (n: number, kind: 'close' | 'open') => void;
  readonly viagemCabine: (de: number) => boolean;
  readonly faceQ: (n: number) => THREE.Quaternion;
  readonly startAltar: (room: number, o: Parameters<Ctx["altar"]>[0]) => boolean;
  readonly startBurn: (first: boolean) => void;
  readonly startScribeDrop: (done: () => void) => void;
  talkGlow: number;
  quietUntil: number;
  readonly talkSeq: (lines: { glyphs: string[]; pic?: string; joy?: boolean; }[], o?: { delay?: number; gap?: number; }) => number;
  readonly thrownFace: number;
  readonly toW: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  yaw: number;
}

export function createRoomCtx(cx: RoomCtxCtx) {
  // O RESOLVIDO (DESIGN.md §79): a 1ª vez que uma sala de puzzle fica resolvida (Room.isSolved passa de falso a verdadeiro logo depois de
  // um som da própria sala: a peça final, a porta), toca a recompensa, uma vez por sala. O 'piece' espera o fim do quadro: se ele foi o
  // passo que resolveu, quem toca é o resolvido.
  const solvedWas: (boolean | undefined)[] = [];
  const solvedRang = new Set<number>();
  const solveWatch: number[] = []; // até quando (ms) a sala está sendo vigiada
  const recusando = new Set<number>(); // (L3) as salas com uma recusa esperando o escuro

  // o RELANCE do dado (§190): o ponto do mundo que causou a reação; sem um ponto melhor, o que está à frente do jogador (o que ele acendeu
  // com o dado na mão, a parede da recusa)
  const aFrente = () => cx.camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(3).add(cx.camera.position);
  const relance = (p: THREE.Vector3) => cx.life.relance(p);
  const makeCtx = (idx: number): Ctx => {
    const pl = cx.places[idx]; // (criado antes de a sala ser montada; buildWorld o põe no lugar depois)
    const lp = new THREE.Vector3();
    const gp = new THREE.Vector3();
    const gn = new THREE.Vector3();
    const aimO = new THREE.Vector3();
    const aimD = new THREE.Vector3();
    const ctx: Ctx = {
      caption: (a, b, c) => cx.caption(a, b, c),
      chain: (lv) => cx.sfx.chainHold(lv), // (a corrente das rodas andando, §180)
      agua: (k, at) => cx.sfx.aguaHold(k, at ? (pl.toWorld(at, gp), cx.panOf(gp.x, gp.z)) : 0), // (a água correndo na cisterna, §215)
      sfx: (n, key, at, vol) => {
        if (n === 'spread') {
          cx.sfx.play('ignite', 0.45);
          return;
        }
        // (os sons de AMBIENTE de uma sala, gotas, a ronda, o vento, a fala do eco, não contam como «a sala acabou de soar»: senão carregar um jogo logo depois
        // de uma gota tocaria o resolvido; §212)
        if (n !== 'gota' && n !== 'memoria' && n !== 'vento' && n !== 'ecoFala' && n !== 'escrivao' && n !== 'lugar4') solveWatch[idx] = performance.now() + 1200; // (a porta do Vestíbulo só conta como aberta ~0,3 s depois do som)
        if (n === 'piece') cx.heldPiece.push(idx);
        else cx.sfx.play(n, vol ?? 1, key, at ? (pl.toWorld(at, gp), cx.panOf(gp.x, gp.z)) : 0);
        // acender com o dado: ele queima. 1,5 s na 1ª vez de cada braseiro; depois só um instante (0,3 s)
        if (n === 'ignite') {
          // as fagulhas de quando o fogo pega (no dado, que está encostado no que acendeu)
          if (cx.dieRoom === idx && (cx.dieState === 'flying' || cx.dieState === 'rest')) cx.puffs.sparks(cx.toW(idx, cx.dieP, new THREE.Vector3()), 16);
          const first = key ? progress.firstBurn(`${idx}:${key}`) : true;
          cx.startBurn(first);
          cx.life.react('flinch');
          relance(cx.dieRoom === idx && cx.dieState !== 'hand' ? cx.toW(idx, cx.dieP, new THREE.Vector3()) : aFrente());
          if (progress.has('fogo')) cx.life.mood('acendeu'); // (a cara, dieexpr.ts; a 1ª de todas não tem medo, §27)
          if (first && progress.has('fogo')) cx.chatFn('burn'); // a 1ª de todas não tem medo: o dado comemora (sala 1)
        } else if (n === 'plate') {
          cx.life.react('thump');
          if (cx.dieRoom === idx && cx.dieState !== 'hand') relance(cx.toW(idx, cx.dieP, new THREE.Vector3()));
          cx.life.mood('placa');
          cx.chatFn('plate');
        } else if (n === 'door' || n === 'rise' || (n === 'cap5' && key === 'vao')) {
          // (`vao`, s8 do cap. 5: a pedra da porta correu de lado; o som é outro, mas é a porta que abre: docs/cap5/som.md)
          rumble('door'); // (§222: a porta que abre, no controle)
          // a porta que abre solta o pó da verga (DESIGN.md §100)
          if (n !== 'rise' && cx.rooms[idx]) {
            const e = cx.exitOf(cx.rooms[idx]);
            const dy = cx.rooms[idx].exitDy ?? 0;
            const at = cx.toW(idx, new THREE.Vector3(e.x, dy + 2.3, e.z));
            cx.fallQ.push({ t: 0.25, at, n: 22, spread: 0.55, floor: at.y - 2.3 }, { t: 0.9, at: at.clone(), n: 12, spread: 0.55, floor: at.y - 2.3 });
            relance(at.clone().setY(at.y - 1.1)); // (os olhos vão à porta que abriu)
          }
          // (o pilar que sobe soava como a porta; ganhou som próprio, mas o dado reage igual)
          cx.life.react('perk');
          cx.life.mood('porta');
          cx.chatFn('door');
          cx.saveIn = Math.min(cx.saveIn, 1.4); // puzzle resolvido: salva quando a porta terminar de abrir
        } else if ((n === 'cap5' && (key === 'tampa' || key === 'laje16')) || (n === 'cap6' && (key === 'portao' || key === 'elevAbre'))) {
          if (key !== 'tampa') cx.saveIn = Math.min(cx.saveIn, 1.4); // (s16: a porta que desce não é a da saída: o pó e o olhar vão a ela, e o jogo salva)
          // (a tampa do atalho tem som próprio, mas é uma passagem que se abre: o controle treme e o dado reage como numa porta; docs/cap5/som.md)
          rumble('door');
          cx.life.react('perk');
          if (at) relance(pl.toWorld(at, new THREE.Vector3()));
          cx.life.mood('porta');
          cx.chatFn('door');
        } else if (n === 'lugar4' && (key === 'c5porta' || key === 'c5lajeFecha' || key === 'c6lajeFunda')) {
          cx.saveIn = Math.min(cx.saveIn, 3); // (s6 do cap. 5: a porta aberta por fora. Não é a Casa que aceita: o dado e o controle ficam quietos, mas o jogo salva, como em toda porta)
        } else if (n === 'error') {
          cx.life.react('shake');
          relance(aFrente());
          cx.life.mood('erro');
          if (configStore.get().vibration && window.matchMedia('(pointer: coarse)').matches) navigator.vibrate?.(70); // (celular: vibra no erro)
        }
        else if (n === 'piece' || n === 'gem' || n === 'secret') {
          cx.life.react('joy');
          cx.life.mood('achado');
          cx.saveIn = Math.min(cx.saveIn, 1.2);
        }
        else if (n === 'burnout') {
          cx.life.react('sad');
          cx.life.mood('apagou');
        }
      },
      player: {
        get pos() {
          return pl.toLocal(cx.pos, lp);
        },
        get corpo() {
          return cx.corpo.malha;
        },
      },
      feetY: () => cx.feetY - pl.pos.y,
      glyphLight: (i, n, at) => {
        pl.toWorld(at, gp);
        cx.sfx.glyph(i, n, cx.panOf(gp.x, gp.z));
      },
      // pegou uma gema (`at` = onde ela estava, local da sala): a cena da gema leva ela ao fundo do caderno (DESIGN.md §69)
      gem: (id, at, cap) => {
        cx.life.react('joy');
        relance(pl.toWorld(at, new THREE.Vector3()));
        cx.life.mood('achado');
        if (diary.hasGem(id)) return;
        const ndc = pl.toWorld(at, new THREE.Vector3()).project(cx.camera);
        const first = progress.set('gema');
        cx.gemFx.start(id, new THREE.Vector2(Math.max(-1.2, Math.min(1.2, ndc.x)), Math.max(-1.2, Math.min(1.2, ndc.y))), first, progress.has('caderno'), () => {
          if (cap) cx.caption(cap[0], cap[1], cap[2]);
          cx.saveIn = Math.min(cx.saveIn, 0.5);
        });
      },
      altar: (o) => cx.startAltar(idx, o),
      emprestaDado: (segue, chega) => cx.empresta(idx, segue, chega),
      calaDado: (secs) => {
        if (cx.chatCool < secs - 5) chatter.clear();
        cx.chatCool = Math.max(cx.chatCool, secs);
      },
      faceQ: (n) => cx.faceQ(n),
      conto: (n, done) => {
        cx.holds++;
        conto.play(
          n,
          () => {
            cx.holds = Math.max(0, cx.holds - 1);
            done();
          },
          { ev: (e, k) => cx.sfx.conto(n, e, k), cena: (c) => cx.sfx.prologoCena(c), fx: (k) => cx.sfx.proFx(k), destrava: () => cx.sfx.unlock() },
        );
      },
      fimVem: (id) => cx.finais.prepara(id),
      fim: (id) => cx.finais.comeca(id),
      cartao: (n, qual = 'close') => cx.showCard(n, qual),
      fimPorAgora: (n) => {
        if (cx.complete) return;
        cx.complete = true;
        cx.holds++;
        cx.saveIn = Math.min(cx.saveIn, 0.5);
        if (document.pointerLockElement) document.exitPointerLock();
        cx.opts.onComplete?.({
          gem: GEMS.filter((g) => g.chapter === n).every((g) => diary.hasGem(g.id)),
          cap: n,
          segue: () => {
            cx.complete = false;
            cx.holds = Math.max(0, cx.holds - 1);
          },
        });
      },
      viaja: () => cx.viagemCabine(idx),
      escolhe: (opcoes, entao) => {
        if (document.pointerLockElement) document.exitPointerLock();
        escolha.abre(opcoes, entao);
      },
      say: (lines, o) => dialogue.say(lines, o),
      seen: (id) => diary.markSeen(id, cx.rooms[idx]?.name),
      milestone: (f) => {
        const fresh = progress.set(f);
        if (fresh) cx.onMilestone(f);
        return fresh;
      },
      flag: (f) => progress.has(f),
      stage: () => progress.stage(),
      paused: () => cx.busy(),
      have: () => ({ die: cx.hasDie, chalk: cx.hasChalk }),
      mao: () => cx.face,
      giveDie: (onDone) => {
        if (cx.hasDie || cx.dieState !== 'rest') {
          onDone?.();
          return;
        }
        cx.pickup = onDone ?? (() => {});
        cx.endWorldRosto(); // (o rosto do dado caído volta a ser a face de sempre: na mão, quem faz o rosto é o dado do HUD)
        cx.recall(); // o dado caído voa até a mão
      },
      giveChalk: () => {
        if (cx.hasChalk) return;
        cx.hasChalk = true;
        progress.set('giz');
        cx.soapKick = 1;
        cx.sfx.play('catch');
        cx.opts.onInventory?.({ die: cx.hasDie, chalk: cx.hasChalk });
      },
      dieGlow: (v) => {
        cx.talkGlow = v;
      },
      dropDie: (onLanded) => {
        const sh = cx.rooms[0].shaft;
        if (!sh) {
          onLanded();
          return;
        }
        cx.startScribeDrop(onLanded);
      },
      pin: (on) => {
        cx.pinned = on;
      },
      introGen: () => cx.introGen,
      // o jogador volta ao começo desta sala (a sala NÃO recomeça; o dado volta para a mão): quem cai no fosso da Ponte de Frases
      toEntrance: () => {
        if (cx.curRoom === idx) cx.spawnIn(idx);
      },
      here: () => cx.curRoom === idx,
      zoom: (fov) => {
        cx.fovCine = fov;
      },
      cutscene: (f) => {
        cx.roomSkip = f ? { room: idx, f } : null; // (DESIGN.md §135: a cena da sala que se pula como a abertura)
      },
      dieCenter: (on) => {
        cx.dieCineTarget = on ? 1 : 0;
        ui.setBars(on);
        if (on) {
          cx.life.react('perk');
          cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: cx.yaw, p1: -0.04, t: 0, dur: 1.4 }; // os olhos sobem do chão: o dado fala de frente
        }
      },
      dieSay: (glyphs, o) => cx.saySay(glyphs, o),
      dieLook: (p, secs = 3) => {
        cx.forcedLook = { p: pl.toWorld(p, new THREE.Vector3()), until: performance.now() + secs * 1000 };
      },
      dieReact: (k) => cx.life.react(k),
      aim: () => {
        cx.camera.getWorldDirection(aimD);
        return { o: pl.toLocal(cx.camera.position, aimO), d: pl.dirToLocal(aimD) };
      },
      dieTalk: (lines, o) => {
        const ms = cx.talkSeq(lines, o);
        if (o?.quiet) cx.quietUntil = Math.max(cx.quietUntil, performance.now() + (o.delay ?? 0) * 1000 + ms); // (§152) o HUD quieto até a fala acabar
        return ms;
      },
      freeze: (on) => {
        cx.holds = Math.max(0, cx.holds + (on ? 1 : -1));
      },
      blackout: (secs, onDark) => {
        // (enigmista, DESIGN.md §133.2) o escuro pedido por uma sala em que o jogador NÃO está: até hoje, sempre uma queda falsa (a sala vizinha
        // lendo o jogador nas coordenadas dela). O motor não o ignora (o `onDark` de muitas salas repõe o puzzle e solta o `falling`: sem ele, a
        // sala ficaria presa), só avisa no desenvolvimento; as quedas perguntam `ctx.here()` antes
        if (import.meta.env.DEV && cx.curRoom !== idx) console.warn(`[escuro] ${cx.rooms[idx]?.name} pediu o escuro com o jogador em ${cx.rooms[cx.curRoom]?.name}`); // i18n-ok
        cx.darkQ = juntaEscuro(cx.darkQ, { secs, onDark });
      },
      // (L3, DESIGN.md §159) A CASA RECUSOU: o escuro, e no escuro a sala inteira volta ao começo, o dado volta para a mão e a mensagem aparece
      recusa: (o = {}) => {
        if (recusando.has(idx)) return;
        const r = cx.rooms[idx];
        const volta = () => {
          recusando.delete(idx);
          o.onDark?.();
          ecoLimpar(idx); // (§192: o eco é parte do que o jogador montou: vai junto, antes de a sala recomeçar)
          trocaLimpar(idx); // (docs/cap4/puzzles.md §M.5: e a marca da Troca, com a conta das trocas)
          entaoLimpar(idx); // (docs/REGRAS_FACES.md §3.3: e os dois rastros)
          naoLimpar(idx); // (docs/REGRAS_FACES.md §4.6: e as duas riscadas)
          const antes = import.meta.env.DEV ? ESTADO0[idx] : undefined;
          if (r.recomecar) r.recomecar();
          else r.reset();
          RECUSAS.n++;
          RECUSAS.sala = idx;
          progress.recusou(r.name.replace(/^Sala \d+ · /, '')); // i18n-ok (a chave da sala)
          conquistas.recusa();
          if (antes !== undefined) {
            const depois = estadoDe(r) ?? '';
            RECUSAS.difere = depois !== antes;
            RECUSAS.antes = antes;
            RECUSAS.depois = depois;
            if (RECUSAS.difere) console.warn(`[recusa] ${r.name}: o recomeçar não voltou ao estado do começo`, { antes, depois }); // i18n-ok
          }
          if (cx.curRoom !== idx) return;
          if (o.entrada) cx.spawnIn(idx); // (o começo da sala; o spawnIn já devolve o dado para a mão)
          else if (cx.dieRoom === idx && cx.dieState !== 'hand') cx.resetDie();
        };
        // fora da sala (o jogador saiu no meio do erro): ela recomeça sem escuro
        if (cx.curRoom !== idx) {
          volta();
          return;
        }
        recusando.add(idx);
        ctx.sfx('error');
        rumble('recusa'); // (§222: o controle treme com a recusa da Casa, se a vibração estiver ligada)
        cx.life.mood('recusa'); // (a cara do susto, mais longa: atravessa o escuro, dieexpr.ts)
        cx.darkQ = juntaEscuro(cx.darkQ, {
          secs: o.secs ?? 2.5,
          onDark: () => {
            volta();
            cx.caption(RECUSA_TITULO, RECUSA_SUB, RECUSA_COR, 'recusa'); // (nenhum aviso a esconde: App.tsx)
          },
        });
      },
      dark: () => cx.darkK,
      musica: (on) => cx.sfx.silence(on ? 0 : Infinity), // (§210)
      musicaDoAltar: (ev, i, n) => cx.sfx.musicaDoAltar(ev, i, n), // (docs/cap6/som.md §17)
      temaEscrivao: (modo) => void (ctx.here() && cx.sfx.escrivao(modo)), // (docs/som_escrivao.md)
      shake: (k, secs = 0.3, hold = 0) => {
        cx.shakeK = k;
        cx.shakeT = secs;
        cx.shakeHold = Math.max(0, Math.min(1, hold));
      },
      lookAt: (p, dur = 0.9) => {
        cx.camera.updateMatrixWorld();
        pl.toWorld(p, gp);
        const wx = gp.x - cx.pos.x;
        const wy = gp.y - cx.pos.y;
        const wz = gp.z - cx.pos.z;
        const y1 = Math.atan2(-wx, -wz);
        const dy = Math.atan2(Math.sin(y1 - cx.yaw), Math.cos(y1 - cx.yaw)); // caminho mais curto
        cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: cx.yaw + dy, p1: cx.clamp(Math.atan2(wy, Math.hypot(wx, wz)), -1.0, 1.0), t: 0, dur };
      },
      die: {
        get state() {
          return cx.dieRoom === idx ? cx.dieState : 'hand';
        },
        get face() {
          return cx.thrownFace;
        },
        get thrown() {
          return cx.dieThrown;
        },
        get pos() {
          return cx.dieRoom === idx ? cx.dieP : cx.FAR;
        },
        get vel() {
          return cx.dieV;
        },
        get R() {
          return cx.R;
        },
      },
      // (DESIGN.md §192) o eco, visto desta sala (engine/eco.ts)
      eco: {
        get here() {
          return ecoEm(idx).here;
        },
        get face() {
          return ecoEm(idx).face;
        },
        get pos() {
          return ecoEm(idx).pos;
        },
        clear: () => ecoLimpar(idx),
      },
      // (docs/cap4/puzzles.md §M.5) a Troca, vista desta sala (engine/troca.ts)
      troca: {
        get marca() {
          return trocaEm(idx).marca;
        },
        get n() {
          return trocaEm(idx).n;
        },
        ultima: () => trocaEm(idx).ultima,
        limpar: () => trocaLimpar(idx),
      },
      // (docs/REGRAS_FACES.md §3) o Deslizar, visto desta sala (engine/entao.ts)
      entao: {
        get rastro() {
          return entaoEm(idx).rastro;
        },
        get rastroEco() {
          return entaoEm(idx).rastroEco;
        },
        get disparos() {
          return entaoEm(idx).disparos;
        },
        get luzes() {
          return entaoEm(idx).luzes;
        },
        aconteceu: (id) => entaoAconteceu(idx, id),
        limpar: () => entaoLimpar(idx),
      },
      // (docs/REGRAS_FACES.md §4) o Atravessar, visto desta sala (engine/nao.ts)
      nao: {
        get dado() {
          return naoEm(idx).dado;
        },
        get eco() {
          return naoEm(idx).eco;
        },
        riscada: (id) => naoEm(idx).riscada(id),
        naoE: (id) => naoEm(idx).naoE(id),
        espera: (id) => naoEspera(idx, id),
        limpar: () => naoLimpar(idx),
      },
      chalk: {
        dotsOn: (o) =>
          cx.chalk.dotsOn(o.id).map((d) => {
            pl.toLocal(gp.set(d.x, d.y, d.z));
            pl.dirToLocal(gn.set(d.nx, d.ny, d.nz));
            return { ...d, x: gp.x, y: gp.y, z: gp.z, nx: gn.x, ny: gn.y, nz: gn.z };
          }),
        clear: (o) => cx.chalk.clearOn(o.id),
        get revision() {
          return cx.chalk.revision;
        },
        get naMao() {
          return cx.tool === 'chalk';
        },
        get riscando() {
          return cx.brush.active && cx.tool === 'chalk';
        },
        larga: () => {
          cx.brush.active = false;
          cx.chalk.beginStroke();
        },
        tinta: (cor) => void (cx.chalk.mesh.material as THREE.MeshBasicMaterial).color.set(cor ?? 0xf0ecdc),
        poe: (o, pts, n) => {
          const [nx, ny, nz] = pl.dirToWorld(gn.copy(n)).toArray();
          cx.chalk.poe(pts.map((p) => ({ x: pl.toWorld(gp.copy(p)).x, y: gp.y, z: gp.z, nx, ny, nz, s: o.id })));
        },
      },
    };
    return ctx;
  };
  return { solvedWas, solvedRang, solveWatch, makeCtx };

}
