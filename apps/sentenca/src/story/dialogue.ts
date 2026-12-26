import { createStore } from './store';
import type { Text } from '../i18n';

// Quem fala. O mundo (dado, escrivão, ecos) fala em GLIFOS; os pensamentos do jogador vêm em português.
export type Speaker = 'thought' | 'boato' | 'escrivao' | 'eco';

export interface Line {
  who: Speaker;
  glyphs?: string[]; // ids de palavras (lexicon)
  text?: Text; // pensamentos: nos três idiomas (src/i18n.ts)
  // (o som, DESIGN.md §214) a fala chegando de longe num poço: o giz da escrita soa abafado e com o eco do poço ('longe'), é a volta dela ('volta'), ou vem do outro lado de um lago ('lago')
  voz?: 'longe' | 'volta' | 'lago' | 'ar';
  // (cap. 4, C4.6) a palavra que ESCAPA: letras que a mão dele escreve depois do último glifo e a manga apaga (ui/Escapa.tsx). `limpa` = a manga começou
  escapa?: { palavra: Text; limpa?: () => void };
  // (cap. 5, a nota; docs/cap5/textos.md §7.2, passo 7) um respiro antes do último glifo; todos ficam um pouco, os outros se apagam e o ÚLTIMO fica
  // sozinho; a fala passa sem toque (um toque passa antes)
  resta?: boolean;
  notas?: boolean; // (os finais) o que o jogador anotou aparece embaixo dos glifos, mesmo com a opção desligada
}

export interface Conversation {
  id: number;
  lines: Line[];
  i: number;
  block: boolean; // true = o jogador fica parado até terminar
  onEnd?: () => void;
}

// A palavra que escreve o nome de cada falante.
export const SPEAKER_WORD: Record<Exclude<Speaker, 'thought'>, string> = {
  boato: 'boatodado',
  escrivao: 'escrivao',
  eco: 'eco',
};

export const dialogueStore = createStore<Conversation | null>(null);
let seq = 0;

export const dialogue = {
  say(lines: Line[], o: { block?: boolean; onEnd?: () => void } = {}) {
    if (!lines.length) return;
    dialogueStore.set({ id: ++seq, lines, i: 0, block: o.block ?? true, onEnd: o.onEnd });
  },
  next() {
    const c = dialogueStore.get();
    if (!c) return;
    if (c.i + 1 >= c.lines.length) {
      dialogueStore.set(null);
      c.onEnd?.();
    } else dialogueStore.set({ ...c, i: c.i + 1 });
  },
  // apaga a conversa sem chamar o `onEnd` (pular a abertura)
  clear() {
    dialogueStore.set(null);
  },
  get blocking() {
    const c = dialogueStore.get();
    return !!c && c.block;
  },
};
