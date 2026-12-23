// AS DUAS METADES DO MUNDO: A TROCA (DESIGN.md §234; a regra é do Pedro, CLAUDE.md «O MUNDO EM DUAS METADES»). O motor monta só a metade em que o
// jogador está (os capítulos 1 a 3, ou os 4 a 7); as salas da outra ficam como fantasmas (engine/world.ts). Aqui mora a TROCA, feita em PASSOS,
// um pouco por quadro, para a viagem (engine/viagem.ts, quando existir a 1ª passagem) nunca virar uma tela parada:
//   1. SOLTA: desmonta as salas da metade de trás (várias por quadro: é barato);
//   2. MONTA: monta as da frente, uma por quadro, na ordem dos índices (cada sala pode se encostar na anterior da fila);
//   3. LIGA: refaz os corredores e as passagens, acerta as posições das peças e o mapa do caderno;
//   4. FIM: avisa quem pediu (que põe o jogador na sala de chegada).
// O que estava RESOLVIDO na metade de trás fica guardado por NOME de sala (`fora`, no resumo do espaço de jogo): ao montar de novo aquela
// metade, cada sala cujo nome está na lista é pulada (`skip`), como o carregar já faz com as salas de antes da atual.
// O MAPA do caderno mostra, por enquanto, só a metade montada (como somar as duas é assunto da planta do capítulo 4).
import type * as THREE from 'three';
import { METADES, metadeDe, mundo, SALAS } from './constants';
import { setWorld, type World } from '../../story/worldmap';
import { reports } from '../../story/relatorios';
import type { Room } from '../types';

export interface MetadesCtx {
  readonly rooms: Room[];
  readonly scene: THREE.Scene;
  readonly curRoom: number;
  readonly montaSala: (i: number) => void;
  readonly desmontaSala: (i: number) => void;
  readonly ligaTudo: () => void;
  readonly ehFantasma: (r: Room | undefined) => boolean;
  readonly realWorld: () => World;
  // a fila que sobe texturas para a placa em segundo plano (engine/boot.ts): `fila(false)` a esvazia (as texturas da metade que vai sair
  // não sobem mais); `fila(true)` pede para esquentar de novo a placa (os materiais e as texturas da metade que entrou)
  readonly filaDaPlaca: (esquenta: boolean) => void;
}

const bare = (n: string) => n.replace(/^Sala \d+ · /, '');

export function createMetades(cx: MetadesCtx) {
  // o nome de cada sala que já foi montada nesta sessão (os fantasmas não têm nome): para achar a sala de chegada pelo nome
  const nomes: string[] = [];
  const lembra = () =>
    cx.rooms.forEach((r, i) => {
      if (!cx.ehFantasma(r)) nomes[i] = bare(r.name);
    });
  let troca: { para: number; fase: 'solta' | 'monta' | 'liga' | 'fim'; i: number; fila: number[]; fora: Set<string>; aoFim?: () => void } | null = null;

  // as salas RESOLVIDAS da metade montada, pelo nome: as de antes da atual (como o carregar as trata) e as que dizem que estão resolvidas
  const feitasAqui = (): string[] => {
    const out: string[] = [];
    cx.rooms.forEach((r, i) => {
      if (cx.ehFantasma(r)) return;
      if (i < cx.curRoom || r.isSolved?.() === true) out.push(bare(r.name));
    });
    return out;
  };
  const trocando = () => troca !== null;
  // pede a troca para a metade `para`; `fora` = os nomes das salas já resolvidas lá. Devolve false se não há o que trocar
  const comeca = (para: number, o: { fora?: string[]; aoFim?: () => void } = {}): boolean => {
    if (troca || para === mundo.metade || !METADES[para]?.length) return false;
    lembra();
    cx.filaDaPlaca(false);
    troca = { para, fase: 'solta', i: 0, fila: [], fora: new Set(o.fora ?? []), aoFim: o.aoFim };
    return true;
  };
  // um passo da troca (chamado todo quadro): trabalha até `ms` milissegundos no que é barato, ou monta UMA sala. true = ainda falta
  const passo = (ms = 5): boolean => {
    const T = troca;
    if (!T) return false;
    const t0 = performance.now();
    if (T.fase === 'solta') {
      while (T.i < SALAS.length) {
        const i = T.i++;
        if (metadeDe(i) !== T.para) cx.desmontaSala(i);
        if (performance.now() - t0 > ms) return true;
      }
      mundo.metade = T.para;
      T.fila = SALAS.map((_, i) => i).filter((i) => metadeDe(i) === T.para);
      T.fase = 'monta';
      return true;
    }
    if (T.fase === 'monta') {
      const i = T.fila.shift();
      if (i === undefined) {
        T.fase = 'liga';
        return true;
      }
      cx.montaSala(i);
      const r = cx.rooms[i];
      nomes[i] = bare(r.name);
      if (T.fora.has(nomes[i])) {
        try {
          r.skip?.();
        } catch (e) {
          console.error('[metades] a sala não pulou:', r.name, e); // i18n-ok
          reports.error(e, `metades: pular ${r.name}`); // i18n-ok (vai para os relatórios do ?admin)
        }
      }
      return true;
    }
    if (T.fase === 'liga') {
      cx.ligaTudo();
      cx.scene.updateMatrixWorld(true);
      setWorld(cx.realWorld());
      cx.filaDaPlaca(true);
      T.fase = 'fim';
      return true;
    }
    troca = null;
    T.aoFim?.();
    return false;
  };
  // a troca inteira de uma vez (na tela de carregamento, quando o jogo salvo é da outra metade)
  const agora = (para: number, fora?: string[]) => {
    if (!comeca(para, { fora })) return false;
    while (passo(Infinity));
    return true;
  };
  // o índice de uma sala pelo nome (só das que já foram montadas alguma vez); -1 = não sei
  const indiceDe = (nome: string) => {
    lembra();
    return nomes.indexOf(bare(nome));
  };
  return { comeca, passo, agora, trocando, feitasAqui, indiceDe };
}
