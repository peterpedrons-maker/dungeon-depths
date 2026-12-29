// ESPAÇOS DE JOGO E SALVAMENTO (INTERFACE.md §2, story/save.ts): o resumo do salvo (sala, posição, tempo, gemas, miniatura), quando salvar e a
// foto da miniatura no momento parado (DESIGN.md §104). Saiu do scene.ts (DESIGN.md §146); o agendamento (saveIn, thumbPending...) continua no
// createScene e chega pelo contexto (cx).
import * as THREE from 'three';
import { saves, type SlotMeta } from '../../story/save';
import { progress } from '../../story/progress';
import { LAB, VITRINE, BENCH } from './constants';
import { DURO } from '../plan';
import { diaryStore } from '../../story/diary';
import type { Place } from '../place';
import type { Room } from '../types';

// o que o trecho usa do createScene (getters e setters lá no scene.ts)
import { mundo } from './constants';
export interface SaveCtx {
  readonly foraDaMetade: string[];
  readonly trocando: () => boolean;
  readonly viajando: () => boolean;
  readonly canvas: HTMLCanvasElement;
  readonly curRoom: number;
  readonly face: number;
  readonly feetY: number;
  readonly intro: null | { ph: number; t: number };
  readonly mode: 'title' | 'play' | 'load';
  readonly places: Place[];
  readonly playTime: number;
  readonly pos: THREE.Vector3;
  readonly rooms: Room[];
  saveIn: number;
  stillT: number;
  thumbAge: number;
  thumbPending: boolean;
  thumbWant: boolean;
  readonly toL: (i: number, v: THREE.Vector3, out?: THREE.Vector3) => THREE.Vector3;
  readonly yaw: number;
}

export function createSave(cx: SaveCtx) {
  // (§234: as duas metades do mundo; `foraDaMetade` = os nomes das salas resolvidas na metade que não está montada)
  // as constantes do createScene declaradas antes desta fábrica, lidas uma vez (no caminho quente, sem passar pelo getter a cada uso)
  const { canvas, places, pos, rooms, toL } = cx;
  // ── ESPAÇOS DE JOGO E SALVAMENTO (INTERFACE.md §2, story/save.ts) ──
  // Salva sozinho ao entrar numa sala, ao resolver um puzzle (a porta abre, a gema) e ao fechar o diário; também ao pausar e ao sair da página.
  // O resumo (meta) guarda a sala, a posição, o tempo, as gemas e uma miniatura; o resto (marcos, diário, perguntas) cada loja grava sozinha.
  const bonusSet = new Set<number>(saves.meta()?.bonus ?? []);
  let afterSave: (() => void) | null = null;
  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 192;
  thumbCanvas.height = 108;
  // (28/12) no meio da VIAGEM entre as metades nada se grava: a metade nova com a sala velha era um salvo quebrado. Vale o de antes de descer; o marco
  // da chegada e o salvamento dela vêm quando a cabine abre (viagem.ts)
  const canSave = () => cx.mode === 'play' && !cx.trocando() && !cx.viajando() && saves.saving() && progress.has('intro') && cx.intro === null && !LAB && !VITRINE && !BENCH;
  // (DESIGN.md §182) as salas adiante da atual já resolvidas e visitadas (o jogador voltou por uma sala de antes): o carregar resolve também
  const doneAhead = () => {
    const seen = new Set(diaryStore.get().rooms ?? []);
    return rooms.filter((r, i) => i > cx.curRoom && seen.has(r.name) && r.isSolved?.() === true).map((r) => r.name.replace(/^Sala \d+ · /, ''));
  };
  const writeSave = (thumb?: string) => {
    if (!canSave()) return;
    rooms.forEach((r, i) => r.bonus?.() && bonusSet.add(i));
    const r = rooms[cx.curRoom];
    const lp = toL(cx.curRoom, pos, new THREE.Vector3());
    const m: SlotMeta = {
      room: cx.curRoom,
      roomName: r.name,
      // (tudo LOCAL à sala, inclusive o ângulo: assim o salvo continua valendo se a sala mudar de lugar ou de giro na planta)
      x: +lp.x.toFixed(2),
      z: +lp.z.toFixed(2),
      feet: +(cx.feetY - places[cx.curRoom].pos.y).toFixed(2),
      yaw: +(cx.yaw - places[cx.curRoom].yaw).toFixed(3),
      solvedHere: r.isSolved?.() ?? true,
      bonus: [...bonusSet].sort((a, b) => a - b),
      gems: (diaryStore.get().gems ?? []).length,
      time: Math.round(cx.playTime),
      chapter: r.chapter === 7 || progress.has('cap7abre') ? 7 : r.chapter === 6 || progress.has('cap6abre') ? 6 : progress.has('cap5') || r.chapter === 5 ? 5 : progress.has('passagem3') ? 4 : progress.has('passagem2') ? 3 : progress.has('passagem1') ? 2 : 1, // (o capítulo até onde ele chegou, para a tela de espaços; o 3 e o 4 desde §280)
      duro: DURO, // (DESIGN.md §182: o salvo sabe com que versão do fim do capítulo 1 foi feito)
      done: doneAhead(),
      metade: mundo.metade, // (§234)
      fora: cx.foraDaMetade,
      face: cx.face, // (DESIGN.md §185: a face na mão volta para a mão ao carregar)
      at: Date.now(),
      thumb: thumb ?? saves.meta()?.thumb,
    };
    saves.writeMeta(m);
  };
  // pede um salvamento com miniatura (a imagem é copiada logo depois do próximo quadro).
  // O ENGASGO AO ENTRAR NUMA SALA (DESIGN.md §104): copiar a imagem para a miniatura faz a placa de vídeo parar e entregar o quadro, e isso
  // custava de 5 a 10 quadros de uma vez, toda vez que o jogador cruzava uma porta. Agora o salvamento AUTOMÁTICO (`quiet`: entrar numa
  // sala, resolver um puzzle, fechar o caderno) grava na hora sem foto nova, e a foto fica para um momento PARADO (o jogador sem andar nem
  // virar por 0,6 s), quando um quadro a mais não se vê. Pausar e voltar à tela inicial tiram a foto na hora (a imagem já está parada).
  const saveGame = (then?: () => void, quiet = false) => {
    cx.saveIn = Infinity;
    if (!canSave()) {
      then?.();
      return;
    }
    if (quiet && !then) {
      writeSave();
      cx.thumbPending = true;
      cx.thumbAge = 0;
      cx.stillT = 0;
      return;
    }
    cx.thumbWant = true;
    cx.thumbPending = false;
    if (then) afterSave = then;
  };
  const captureThumb = () => {
    cx.thumbWant = false;
    let url: string | undefined;
    try {
      const g = thumbCanvas.getContext('2d')!;
      g.imageSmoothingEnabled = false;
      // corta o meio da imagem em 16:9
      const cw = canvas.width;
      const ch = canvas.height;
      const sh = Math.min(ch, (cw * 9) / 16);
      const sw = (sh * 16) / 9;
      g.drawImage(canvas, (cw - sw) / 2, (ch - sh) / 2, sw, sh, 0, 0, 192, 108);
      url = thumbCanvas.toDataURL('image/png'); // (em PNG: o JPEG borrava a beirada dos pixels)
    } catch {
      url = undefined;
    }
    writeSave(url);
    const f = afterSave;
    afterSave = null;
    f?.();
  };
  const onHide = () => {
    if (document.visibilityState === 'hidden') writeSave();
  };
  document.addEventListener('visibilitychange', onHide);
  window.addEventListener('pagehide', onHide);
  return { writeSave, saveGame, captureThumb, onHide };
}
