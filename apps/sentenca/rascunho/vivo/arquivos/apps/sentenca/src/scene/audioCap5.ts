// OS SONS DO CAPÍTULO 5, O DESLIZAR (sonoplasta; docs/cap5/som.md): as misturas, no motor de som (audio.ts), das gravações do capítulo (c5_*.mp3;
// tools/build_audio.py, 22ª leva; créditos em public/audio/CREDITS.txt) com as que o jogo já tinha.
//  · `deslizar` = o gesto e a cadeia (engine/entao.ts chama `sfx.entao`); os dois laços (o dado correndo, a luz correndo) moram em audio.ts, `entaoTick`;
//  · `cap5` = o que as salas fazem: ctx.sfx('cap5', chave, onde).
// Pedra lisa e molhada: nada aqui raspa. E o som diz QUANDO e DE QUE LADO uma peça aconteceu, nunca se era a hora dela.
import type { Mesa } from './audioCap4';

// onde começa cada parte dos arquivos (início, duração): os mesmos tempos de tools/build_audio.py
const AT = {
  pousa: [0, 0.4], para: [0.5, 0.36], nao: [1.0, 0.36], // c5_dado
  peca: [0, 0.4], marco: [0.5, 0.26], // c5_chega
} as const satisfies Record<string, readonly [number, number]>;

// 'pousa' = o dado assenta numa peça (o começo do rastro); 'sai' = o empurrão pega; 'para' = ele chega; 'nao' = o empurrão não sai; 'apaga' = o rastro
// some. A cadeia: 'parte' = uma peça aconteceu e a luz sai dela; 'passa' = a luz passa por um marco; 'chega' = a luz chega a uma peça e ela acontece
export type EntaoSom = 'pousa' | 'sai' | 'para' | 'nao' | 'parte' | 'passa' | 'chega' | 'apaga';

const recentes: number[] = []; // (quando a luz chegou, nas últimas chegadas)
const lado = (pan: number, k: number) => Math.max(-1, Math.min(1, pan)) * k;

// `r` = que rastro: 0 = o do dado, 1 = o que o eco segura. Cada um tem a nota dele (Lá e Mi, uma quarta abaixo), sempre a mesma: dois que correm juntos se
// separam pelo ouvido, e a altura não sobe nem desce com a ordem (não diz se vai bem)
export function deslizar(M: Mesa, ev: EntaoSom, pan: number, r: number) {
  const p = lado(pan, 0.7);
  switch (ev) {
    case 'pousa':
      M.t('c5_dado', 0.62, 1, 0, 0.25, p, 0, ...AT.pousa);
      return;
    case 'sai': // (só o toque que o solta: quem conta o resto é o laço)
      M.t('c5_dado', 0.4, 1.2, 0, 0.15, p, 0, AT.para[0], 0.2);
      return;
    case 'para':
      M.t('c5_dado', 0.85, 1, 0, 0.25, p, 0, ...AT.para);
      return;
    case 'nao':
      M.t('c5_dado', 0.6, 1, 0, 0.1, p, 0, ...AT.nao);
      return;
    case 'apaga':
      M.s('c5_apaga', 0.2, 1, 0, 0.35, p);
      return;
    case 'parte':
      M.n('orchestral_harp', r ? 64 : 69, 0, 0.1, { fadeIn: 0.004, fadeOut: 0.5, verb: 0.3, pan: p });
      return;
    case 'passa':
      M.t('c5_chega', 0.14, r ? 0.84 : 1, 0, 0.3, lado(pan, 0.85), 0, ...AT.marco);
      return;
    case 'chega': {
      const q = lado(pan, 0.85);
      // (um laço de peças bate sem parar: depois de meia dúzia de chegadas em 12 s, elas vão para o fundo)
      while (recentes.length && (M.now - recentes[0] > 12 || recentes[0] > M.now)) recentes.shift();
      const g = 1 - 0.45 * Math.max(0, Math.min(1, (recentes.length - 6) / 8));
      recentes.push(M.now);
      M.t('c5_chega', 0.5 * g, r ? 0.749 : 1, 0, 0.2, q, 0, ...AT.peca);
      M.n('celesta', r ? 76 : 81, 0, 0.15 * g, { fadeIn: 0.003, fadeOut: 0.32, verb: 0.2, pan: q });
      M.n('orchestral_harp', r ? 64 : 69, 0, 0.13 * g, { fadeIn: 0.003, fadeOut: 0.3, verb: 0.15, pan: q });
      return;
    }
  }
}

export function cap5(M: Mesa, key: string, v: number, pan: number) {
  const p = lado(pan, 0.6);
  switch (key) {
    // a alavanca de ferro desce (0,35 s) e trava
    case 'alavanca':
      M.s('c5_alavanca', 0.65 * v, 1, 0, 0.3, p);
      return;
    // (s1) a luz acende um braseiro: a chama pegando, curta (a seguinte pode vir 0,8 s depois), do lado dele
    case 'brasa':
      M.s('ignite_small', 0.42 * v, 0.95, 0.02, 0.25, lado(pan, 0.8), 0, 0, 0.75);
      return;
    // (s2) a luz acende uma palavra na laje: a brasa correndo no talho, quase nada, e a mesma para todas (a hora dela é o `chega`)
    case 'palavra':
      M.s('ignite_small', 0.2 * v, 1.45, 0.03, 0.3, lado(pan, 0.8), 5000, 0, 0.45);
      return;
    // (s1) o portão de ferro sobe os 2,5 m dele na corrente (1,8 s, com a porta do leste) e encosta em cima. Só elo e lingueta: nada raspa na guia
    case 'portao':
      M.abre(2);
      M.s('latch_open', 0.4 * v, 0.9, 0, 0.35, p, 4200);
      M.t('chain_run', 0.42 * v, 0.9, 0.08, 0.4, p, 4200, 2.8, 1.7);
      M.s('gate_sill', 0.3 * v, 1.1, 1.78, 0.4, p, 3200);
      return;
    // (s2) a pedra pendurada sobe na corrente (1,6 s) e para; a porta vem depois (a sala a toca quando ela começa a abrir)
    case 'pedra':
      M.musica(0.65, 2.2, 1.6);
      M.abre(2.2);
      M.s('c5_pedra', 0.72 * v, 1, 0, 0.4, p);
      return;
  }
}
