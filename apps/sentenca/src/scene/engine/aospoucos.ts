// O MUNDO AOS POUCOS (DESIGN.md §317, pedido do Pedro de 27/12: «Pode melhorar o tempo de carregamento»). Antes, ao abrir a página, o motor montava as 61 salas da
// metade de uma vez, com a tela parada, antes de mostrar qualquer coisa. Agora, quando o jogo abre pela tela inicial (ou pela de carregamento), ele monta primeiro só o
// lugar que a tela inicial mostra; as outras salas entram uma por vez, por trás:
//   1. na tela de carregamento (a da abertura, ou a de entrar no jogo): uma por quadro, com a frase enchendo e o dado vivo;
//   2. na escolha do idioma e na tela inicial: devagar, e só quando ninguém está a mexer;
//   3. na abertura da editora: nenhuma (o giz riscando não pode engasgar).
// O jogo só começa com o mundo inteiro montado e a placa de vídeo pronta: DENTRO do jogo nada mudou. As salas que ainda não chegaram são os mesmos fantasmas das duas
// metades (engine/world.ts); a altura do chão de uma sala montada antes da anterior vem do mapa gravado (`mapa_metades.json`), que é o mesmo número.
// Os testes, os links `?ir=` e o `?titulo=0` continuam montando tudo de uma vez.
import * as THREE from 'three';
import type { Room } from '../types';
import { setWorld, type World } from '../../story/worldmap';
import { reports } from '../../story/relatorios';
import { metadeDe, mundo, SALAS } from './constants';
import MAPA_METADES from '../mapa_metades.json';

export interface AosPoucosCtx {
  readonly rooms: Room[];
  readonly scene: THREE.Scene<THREE.Object3DEventMap>;
  readonly montaSala: (i: number) => void;
  readonly ehFantasma: (r: Room | undefined) => boolean;
  readonly emEspera: (i: number) => void;
  readonly ligaTudo: () => void;
  readonly applyActive: () => void;
  readonly realWorld: () => World;
}

// as salas com uma LUZ DE VERDADE só delas (em cima: a lua do Vestíbulo, a chama do nicho da Lousa, a da Galeria; embaixo: O Juiz): entram logo na primeira leva. O número de
// luzes da cena faz parte dos programas da placa de vídeo: uma luz a mais no meio remontaria todos (§144)
const COM_LUZ = [1, 2, 14, 110];

export function createAosPoucos(cx: AosPoucosCtx) {
  let fila: number[] = [];
  let total = 0;
  let falta: 'nada' | 'salas' | 'liga' = 'nada';
  let aoChegar: ((i: number) => void) | null = null; // (engine/boot.ts: os materiais da sala vão sendo preparados)
  let aoFim: (() => void) | null = null;

  // a primeira leva: a sala `k`, as vizinhas da fila, as que um corredor liga a ela, e as que têm luz de verdade. O resto fica na fila, das mais perto para as mais longe
  const primeiras = (k: number): Set<number> => {
    const daqui = SALAS.map((_, i) => i).filter((i) => metadeDe(i) === mundo.metade);
    const s = new Set<number>([k - 1, k, k + 1]);
    const nome = `Sala ${k + 1}`; // i18n-ok (a chave da sala no mapa gravado)
    const idx = (n: string) => Number(n.replace(/\D+/g, '')) - 1;
    for (const m of MAPA_METADES as unknown as { paths: { a: string; b: string }[] }[])
      for (const p of m.paths) {
        if (p.a === nome) s.add(idx(p.b));
        if (p.b === nome) s.add(idx(p.a));
      }
    COM_LUZ.forEach((i) => s.add(i)); // (as da outra metade caem logo abaixo)
    const ja = new Set([...s].filter((i) => daqui.includes(i)));
    fila = daqui.filter((i) => !ja.has(i)).sort((a, b) => Math.abs(a - k) - Math.abs(b - k));
    total = fila.length;
    falta = total ? 'salas' : 'nada';
    return ja;
  };
  const luzes = (g: THREE.Object3D) => {
    let n = 0;
    g.traverse((o) => (o as THREE.Light).isLight && n++);
    return n;
  };
  // um passo: monta UMA sala, ou (no fim) liga os corredores. true = ainda falta
  const passo = (): boolean => {
    if (falta === 'nada') return false;
    if (falta === 'salas') {
      const i = fila.shift();
      if (i === undefined) {
        falta = 'liga';
        return true;
      }
      if (!cx.ehFantasma(cx.rooms[i])) return true;
      try {
        const t0 = performance.now();
        cx.montaSala(i);
        cx.emEspera(i);
        if (import.meta.env.DEV && luzes(cx.rooms[i].group)) console.warn(`[mundo aos poucos] a sala ${i} tem uma luz de verdade: ponha-a em COM_LUZ (engine/aospoucos.ts)`); // i18n-ok
        if (import.meta.env.DEV && performance.now() - t0 > 700) console.info(`[mundo aos poucos] a sala ${i} levou ${Math.round(performance.now() - t0)} ms`); // i18n-ok
        aoChegar?.(i);
      } catch (e) {
        console.error('[mundo aos poucos] a sala não montou:', i, e); // i18n-ok
        reports.error(e, `mundo aos poucos: sala ${i}`); // i18n-ok (vai para os relatórios do ?admin)
      }
      return true;
    }
    falta = 'nada';
    cx.ligaTudo();
    cx.scene.updateMatrixWorld(true);
    setWorld(cx.realWorld());
    cx.applyActive();
    aoFim?.();
    return false;
  };
  return {
    primeiras,
    passo,
    faltam: () => falta !== 'nada',
    vazia: (i: number) => cx.ehFantasma(cx.rooms[i]),
    // 0..1: quanto do mundo já está montado (para a barra)
    quanto: () => (falta === 'nada' || !total ? 1 : 1 - fila.length / total),
    // tudo o que falta, de uma vez (os testes, ou alguém que não pode esperar)
    agora: () => {
      while (passo());
    },
    // (o jogo vai para a outra metade: o que faltava desta já não interessa)
    esquece: () => {
      fila = [];
      falta = 'nada';
    },
    ouve: (o: { aoChegar: (i: number) => void; aoFim: () => void }) => {
      aoChegar = o.aoChegar;
      aoFim = o.aoFim;
    },
  };
}
export type AosPoucos = ReturnType<typeof createAosPoucos>;
