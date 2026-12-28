// AS PERGUNTAS DO DADO (DESIGN.md §42): o fluxo da pergunta (o dado treme, sobe, mostra o glifo, pergunta e reage).
// Saiu do scene.ts (DESIGN.md §145); o estado compartilhado chega pelo contexto (cx).
import * as THREE from 'three';
import { dieSketchBlend } from '../dietex';
import { Sfx } from '../audio';
import { CORRIDOR } from '../kit';
import { Place } from '../place';
import { createDiaryBook } from '../../book/book3d';
import { ui } from '../../story/ui';
import { progress } from '../../story/progress';
import { chatter, chatterStore } from '../../story/chatter';
import { quiz, quizStore, type QuizDef } from '../../story/quiz';
import type { SketchKind } from '../sketch';
import { DieLife } from '../dielife';
import type { DieState, Room } from '../types';
import { lineMs } from '../../story/writing';
import type { Tool } from './api';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
export interface QuizCtx {
  readonly foraDaMetade: string[];
  readonly autoWalk: null | { x: number; z: number; speed: number };
  readonly book: ReturnType<typeof createDiaryBook>;
  readonly busy: () => boolean;
  camTween: null | { y0: number; p0: number; y1: number; p1: number; t: number; dur: number };
  cineDroop: number;
  cineHop: number;
  cineHopV: number;
  cineWig: number;
  readonly curRoom: number;
  dieCineTarget: number;
  readonly dieState: DieState;
  readonly feetY: number;
  handPop: number;
  handTalk: number;
  readonly hasDie: boolean;
  readonly cardLeft: () => number; // (§273: quanto falta para o cartão do capítulo sumir)
  holds: number;
  readonly inExitCorridor: (r: Room, p: THREE.Vector3, d0?: number, d1?: number, w?: number) => boolean;
  readonly lcl: THREE.Vector3;
  readonly life: DieLife;
  readonly locked: () => boolean;
  readonly pinned: boolean;
  pitch: number;
  readonly places: Place[];
  readonly pos: THREE.Vector3;
  quizBeat: boolean;
  quizDef: QuizDef | null;
  quizPh: 'idle' | 'shake' | 'rise' | 'glyph' | 'say' | 'ask' | 'react';
  quizRoom: string;
  quizShake: number;
  quizT: number;
  readonly rooms: Room[];
  readonly sfx: Sfx;
  readonly sketchOn: {
    i: number;
    age: number;
    word: string;
    kind: SketchKind;
    spoke: boolean;
    map: THREE.Texture | null;
    em: THREE.Texture | null;
    blend: ReturnType<typeof dieSketchBlend>;
  } | null;
  talkUntil: number;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly tool: Tool;
  readonly vy: number;
  walkK: number;
  yaw: number;
}

export function createQuiz(cx: QuizCtx) {
  // ── AS PERGUNTAS DO DADO (DESIGN.md §42): num momento calmo (corredor entre salas, chegada a uma área livre) o dado treme na mão,
  // vem grande ao centro da tela, mostra um glifo e pergunta «VOCÊ SABER ?». O painel (ui/QuizPanel) mostra as 5 opções; o dado reage. ──
  let quizCool = 5; // segundos até poder perguntar de novo
  let quizCalmT = 0; // há quanto tempo o jogador está calmo (a pergunta devida, fora dos lugares marcados)
  let quizDur = 0;
  const quizWhere = (): { room: string; at: 'after' | 'arrive' } | null => {
    const r = cx.rooms[cx.curRoom];
    cx.toL(cx.curRoom, cx.pos, cx.lcl);
    const lx = cx.lcl.x;
    const lz = cx.lcl.z;
    const room = r.name.replace(/^Sala \d+ · /, '');
    if (cx.inExitCorridor(r, cx.lcl, 0.6, CORRIDOR - 0.4, 0) && Math.abs(cx.feetY - cx.places[cx.curRoom].pos.y - (r.exitDy ?? 0)) < 0.5) return { room, at: 'after' }; // (no chão do corredor: há salas com galeria por cima dele)
    if (r.calm?.(lx, lz)) return { room, at: 'arrive' };
    return null;
  };
  const quizCalm = () => cx.hasDie && cx.cardLeft() <= 0 && progress.has('caderno') && cx.dieState === 'hand' && cx.tool === 'die' && !cx.busy() && !cx.pinned && !cx.autoWalk && !cx.sketchOn && cx.vy === 0 && chatterStore.get() === null && performance.now() > cx.talkUntil + 400;
  const quizTick = (dt: number) => {
    // o corpo do dado na cena: pulo de alegria, cabeça baixa
    cx.cineHopV -= 30 * dt;
    cx.cineHop += cx.cineHopV * dt;
    if (cx.cineHop < 0) {
      cx.cineHop = 0;
      cx.cineHopV = cx.cineHopV < -2.5 ? -cx.cineHopV * 0.42 : 0;
    }
    cx.cineWig = Math.max(0, cx.cineWig - dt * 0.8);
    cx.quizShake = Math.max(0, cx.quizShake - dt * 3);
    cx.quizT += dt;
    switch (cx.quizPh) {
      case 'idle': {
        cx.cineDroop = Math.max(0, cx.cineDroop - dt * 2);
        cx.walkK = 1;
        quizCool -= dt;
        quizCalmT = quizCalm() ? quizCalmT + dt : 0;
        if (quizCool > 0) return;
        quizCool = 0.3;
        if (!quizCalm()) return;
        if (cx.rooms[cx.curRoom]?.semPergunta?.()) return; // (§273: o altar em cena; a pergunta devida fica para depois)
        // TODA PERGUNTA CHEGA (Pedro, 30/11): fora do corredor e da chegada, numa sala já resolvida (ou área livre) com o jogador calmo há 1,5 s, o
        // dado faz a pergunta que ficou devendo (o corredor foi atravessado com o dado ainda comemorando, ou depressa); nunca dentro de um
        // puzzle por resolver
        const rHere = cx.rooms[cx.curRoom];
        const solvedHere = rHere.isSolved?.() ?? true; // (sem trava = área livre)
        const w = quizWhere() ?? (solvedHere && quizCalmT > 1.5 ? { room: rHere.name.replace(/^Sala \d+ · /, ''), at: 'free' as const } : null);
        // (uma pergunta perdida: a sala dela vem ANTES desta na ordem do jogo, ou é esta mesma e já está resolvida)
        const passed = (name: string) => {
          const k = cx.rooms.findIndex((r) => r.name.replace(/^Sala \d+ · /, '') === name);
          if (k < 0) return cx.foraDaMetade.includes(name); // (28/12) a sala dela é da OUTRA metade do mundo e ficou resolvida lá: a dívida vem com ele
          return (k < cx.curRoom || (k === cx.curRoom && solvedHere));
        };
        const d = w && quiz.due(w.room, w.at, passed);
        if (!d) return;
        cx.quizDef = d;
        cx.quizRoom = w.room;
        cx.quizPh = 'shake';
        cx.quizT = 0;
        cx.quizBeat = false;
        cx.life.react('shake');
        cx.life.mood('pergunta'); // (a cara: dieexpr.ts)
        cx.sfx.play('rest', 0.5);
        return;
      }
      case 'shake': // ~1 s: o dado treme na mão, as gemas piscam; quem anda é parado devagar
        cx.quizShake = 1;
        cx.walkK = Math.max(0, 1 - cx.quizT / 0.7);
        if (ui.blocked() || cx.book.isOut() || cx.dieState !== 'hand') {
          cx.quizPh = 'idle'; // outra coisa tomou a tela: fica para depois
          quizCool = 4;
          return;
        }
        if (!cx.quizBeat && cx.quizT > 0.5) {
          cx.quizBeat = true;
          cx.life.react('shake');
          cx.sfx.play('put', 0.45);
        }
        if (cx.quizT < 1) return;
        cx.holds++;
        cx.dieCineTarget = 1;
        ui.setBars(true);
        cx.life.react('perk');
        cx.handPop = 1;
        cx.sfx.play('catch');
        cx.camTween = { y0: cx.yaw, p0: cx.pitch, y1: cx.yaw, p1: -0.04, t: 0, dur: 1.0 };
        if (cx.locked()) document.exitPointerLock(); // as opções precisam do mouse livre (as teclas 1 a 5 também servem)
        cx.quizPh = 'rise';
        cx.quizT = 0;
        return;
      case 'rise':
        if (cx.quizT < 1.05) return;
        quiz.start(cx.quizDef!, cx.quizRoom); // o painel escreve o glifo, grande, traço a traço
        cx.sfx.play('write', 1);
        cx.quizPh = 'glyph';
        cx.quizT = 0;
        return;
      case 'glyph': {
        if (cx.quizT < 1.45) return;
        const line = ['voce', 'saber', 'perg'];
        chatter.say(line, undefined, true); // «VOCÊ SABER ?» fica à vista enquanto as opções estão na tela
        cx.handTalk = 1;
        cx.sfx.play('uiblip', 0.6);
        quizDur = lineMs(line) / 1000 + 0.3;
        cx.talkUntil = performance.now() + quizDur * 1000 + 600;
        cx.quizPh = 'say';
        cx.quizT = 0;
        return;
      }
      case 'say':
        if (cx.quizT < quizDur) return;
        quiz.ask();
        cx.quizPh = 'ask';
        cx.quizT = 0;
        return;
      case 'ask': {
        const q = quizStore.get();
        if (!q) {
          quizDur = 0; // (alguém encerrou a pergunta por fora)
        } else if (q.phase !== 'done') return;
        else if (q.result === 'ok') {
          // certo: um pulo de alegria e só a marca CONFIRMADO
          chatter.say(['conf']);
          cx.cineHopV = 3.6;
          cx.cineWig = 1;
          cx.life.react('joy');
          cx.life.mood('acertou');
          cx.sfx.play('piece');
          cx.handTalk = 1;
          quizDur = 2.6;
        } else if (q.result === 'bad') {
          // errado: abatido, sem glifo, sem punição
          chatter.clear();
          cx.cineDroop = 1;
          cx.life.react('sad');
          cx.life.mood('errou');
          cx.sfx.play('burnout', 0.5);
          quizDur = 2.2;
        } else {
          // "não sei": «EU ESPERAR», e não insiste
          const line = ['eu', 'esperar'];
          chatter.say(line);
          cx.life.mood('nao_sei');
          cx.handTalk = 1;
          cx.sfx.play('uiblip', 0.6);
          quizDur = lineMs(line) / 1000 + 1.5;
        }
        cx.talkUntil = performance.now() + quizDur * 1000 + 800;
        cx.quizPh = 'react';
        cx.quizT = 0;
        return;
      }
      case 'react':
        if (cx.quizT < quizDur) return;
        quiz.end();
        cx.dieCineTarget = 0;
        ui.setBars(false);
        cx.holds = Math.max(0, cx.holds - 1);
        cx.quizPh = 'idle';
        quizCool = 20;
        cx.handPop = 0.6;
        return;
    }
  };
  return { quizWhere, quizCalm, quizTick };
}
