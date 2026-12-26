// (DESIGN.md §222) O TECLADO DO CONTROLE: o caderno pede um texto (a anotação de um símbolo, as folhas em branco) e o jogador está com o
// controle. O caderno (book/book3d.ts) abre aqui o que escrever; o teclado na tela (ui/PadKeyboard.tsx) escreve pelo mesmo campo de texto.
import { createStore } from '../story/store';

export interface PadText {
  kind: 'note' | 'free';
  type: (s: string) => void; // escreve no ponto do cursor
  back: () => void; // apaga a letra antes do cursor
  done: () => void; // termina (como o Enter da anotação ou o Esc)
}
export const padTextStore = createStore<PadText | null>(null);
