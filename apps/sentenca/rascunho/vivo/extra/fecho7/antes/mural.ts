// O MURAL A GIZ POR BAIXO DOS CRÉDITOS (docs/cap7/textos.md §5.6, quadro do ponto 3): um desenho mudo por final, no traço das histórias do Contador, que se faz devagar enquanto os nomes sobem.
// `k` (0..1) = o quanto os créditos já subiram. Forma simples: a pedra e mais nada; os quatro desenhos são do cenógrafo dos filmes.
import type { FimId } from '../../story/c7textos';

export interface MuralFinal {
  quadro(t: number, k: number): void;
  solta(): void;
}
export function criaMural(tela: HTMLCanvasElement, id: FimId): MuralFinal {
  void tela;
  void id;
  return { quadro() {}, solta() {} };
}
