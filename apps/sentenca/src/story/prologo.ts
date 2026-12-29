// O PRÓLOGO (docs/PROLOGO_MURAL.md; DESIGN.md §233, §261): o filme a giz, mudo, com balões de glifos, que toca ANTES da abertura na 1ª vez
// que um jogo começa (os planos: ui/conto/prologovivo.ts; a tela: ui/conto/PrologoScreen.tsx). Aqui só o combinado entre o motor e a tela: o
// motor pede (`prologo.play`), fica no preto e parado, e segue para a cena de acordar quando a tela avisa que acabou (ou foi pulado).
//  · Toca uma vez por jogo salvo (o marco `prologo`); pulado ou visto, os quatro trechos vão para a seção «Conversas» do caderno.
//  · Nos testes (`?titulo=0`, a entrada sem tela inicial que os verificadores e as capturas usam) não toca, a não ser com `?prologo=1`;
//    `?prologo=0` desliga sempre.
import type { ProCena, ProEvento } from '../scene/audio';
import { diary } from './diary';
import { progress } from './progress';
import { createStore } from './store';

// (§238) o SOM do prólogo: o motor entrega junto com o pedido (`play`) as duas portas do motor de som (audio.ts `prologo` e `prologoCena`); a
// tela as chama pelos eventos (`som`) e a cada quadro (`cena`). Sem motor (a vitrine), nada soa
export interface ProSom {
  ev: (e: ProEvento, n?: number) => void;
  cena: (c: ProCena) => void;
  fx: (nome: string) => void; // (§261) os sons de dentro do filme (o dado, a estrela, os balões)
  // libera o som (o 1º gesto): a tela do prólogo pega as teclas e os toques antes do jogo, então ela mesma avisa
  destrava: () => void;
}
export const prologoStore = createStore<{ done: () => void; som?: ProSom } | null>(null);
export const PROLOGO_PARTS = ['pro-1', 'pro-2', 'pro-3', 'pro-4'];

const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const querido = () => {
  if (Q.get('prologo') === '0') return false;
  if (Q.get('prologo') === '1') return true;
  return Q.get('titulo') !== '0' && !Q.has('ir') && !Q.has('vitrine') && !Q.has('lab') && !Q.has('demo');
};

export const prologo = {
  // true = o prólogo vai tocar e chama `done` no fim; false = não é o caso (já visto neste jogo, teste, desligado): o motor segue direto
  play(done: () => void, som?: ProSom): boolean {
    if (progress.has('prologo') || !querido()) return false;
    prologoStore.set({ done, som });
    som?.ev('prepara');
    return true;
  },
  tocando: () => prologoStore.get() !== null,
  // o som do prólogo (null = sem motor de som)
  som(): ProSom | null {
    return prologoStore.get()?.som ?? null;
  },
  // a tela acabou (ou o jogador pulou): os quatro trechos entram no caderno e o motor segue
  end() {
    const p = prologoStore.get();
    if (!p) return;
    prologoStore.set(null);
    progress.set('prologo');
    diary.hearParts(PROLOGO_PARTS);
    p.som?.ev('fim'); // (o poço volta e a música do jogo conta a espera dela a partir daqui)
    p.done();
  },
};
