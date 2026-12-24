// OS SONS DO CAPÍTULO 6, O ATRAVESSAR (sonoplasta; docs/cap6/som.md): as misturas, no motor de som (audio.ts), das gravações do capítulo (c6_*.mp3;
// tools/build_audio.py, 32ª leva; créditos em public/audio/CREDITS.txt) com as que o jogo já tinha.
//  · `nao` = o gesto da face (engine/nao.ts chama `sfx.nao`): UMA laje só, tocada de três jeitos. De trás para a frente e cortada, a coisa deixa de ser;
//    para a frente e inteira, ela volta; começada e presa, ela espera. E `nua`, o quique na rocha (audio.ts, `bounce`);
//  · `cap6` = o que as salas fazem: ctx.sfx('cap6', chave, onde); `lugar6` = o lugar (`lugar4` com chave c6...).
// O capítulo se chama O Silêncio: os sons são secos, curtos, e deixam a sala mais calada do que estava. Nenhum diz se foi a coisa certa.
import type { Mesa } from './audioCap4';

// onde começa cada parte dos arquivos (início, duração): os mesmos tempos de tools/build_audio.py
const AT = {
  crava: [0, 0.32], some: [0.45, 0.48], volta: [1.05, 0.62], espera: [1.8, 0.52], conf: [2.4, 0.26], nua: [2.75, 0.26], // c6_nao
  calha: [0, 0.92], corre: [0.95, 0.9], pousa: [1.95, 0.44], cai: [2.45, 0.57], cunha: [3.1, 0.52], grande: [3.9, 1.17], // c6_pedra
} as const satisfies Record<string, readonly [number, number]>;
const lado = (pan: number, k: number) => Math.max(-1, Math.min(1, pan)) * k;
// uma parte inteira, em outra altura (mais aguda = mais curta), ou só os primeiros `dur` segundos dela
const parte = (M: Mesa, arq: 'c6_nao' | 'c6_pedra', q: keyof typeof AT, vol: number, r: number, delay: number, verb: number, p: number, lp = 0, dur = 9) =>
  M.t(arq, vol, r, delay, verb, p, lp, AT[q][0], Math.min(dur, AT[q][1] / r));

// 'crava' = o dado entrou e ficou; 'some' = a coisa deixou de ser; 'volta' = voltou a ser; 'espera' = quer voltar e não pode; 'conf' = o dado bateu no
// CONFIRMADO; 'eco' = o eco ficou segurando a riscada. `v` = pela distância; `corpo` = a coisa tem corpo (uma lâmina, uma prateleira), ou é só o que
// uma frase ou um peso queria dizer
export type NaoSom = 'crava' | 'some' | 'volta' | 'espera' | 'conf' | 'eco';
export function nao(M: Mesa, ev: NaoSom, pan: number, v: number, corpo: boolean) {
  const p = lado(pan, 0.7);
  const k = corpo ? 1 : 0.45;
  switch (ev) {
    case 'crava': // (quase sem sala: o som entra na coisa e não sai; e tudo em volta se cala um instante)
      M.abre(1.6);
      parte(M, 'c6_nao', 'crava', 0.8 * v, 1, 0, 0.05, p);
      return;
    case 'some': // (cresce enquanto o baque ainda morre, e é cortada: sem reverberação nenhuma)
      parte(M, 'c6_nao', 'some', 0.74 * k * v, 1, 0.09, 0, p);
      return;
    case 'volta':
      parte(M, 'c6_nao', 'volta', 0.82 * k * v, 1, 0, 0.45, p);
      return;
    case 'espera':
      parte(M, 'c6_nao', 'espera', 0.75 * v, 1, 0, 0.12, p);
      return;
    case 'conf': // (e a sala devolve: aquilo é duro)
      parte(M, 'c6_nao', 'conf', 0.72 * v, 1, 0, 0.5, p);
      return;
    case 'eco': // (depois do som do eco que nasce: o mesmo cravar, pálido e fino, de quem lembra dele)
      M.m('c6_nao', 0.42 * v, 1.22, p, { delay: 0.16, off: AT.crava[0], dur: AT.crava[1] / 1.22, hp: 260, lp: 1900, sala: 0.35 });
      return;
  }
}
// o dado da face NÃO batendo no que ninguém disse (a rocha, o chão, a lâmina lisa): a pedra nua, oca e chata, com um fio do quique de sempre. `k` = a força
let nuas = 0;
export function nua(M: Mesa, k: number) {
  const r = [1, 0.93][nuas++ % 2] * (1.08 - 0.16 * k);
  parte(M, 'c6_nao', 'nua', 0.22 + 0.55 * k, r, 0, 0.22, 0);
  M.s(['bounce1', 'bounce3'][nuas % 2], 0.08 + 0.26 * k, 0.9, 0, 0.15, 0, 2600);
}

export function cap6(M: Mesa, key: string, v: number, pan: number) {
  const p = lado(pan, 0.65);
  const P = (q: keyof typeof AT, vol: number, r: number, delay = 0, verb = 0.28, lp = 0, dur = 9) => parte(M, 'c6_pedra', q, vol * v, r, delay, verb, p, lp, dur);
  switch (key) {
    // ── O PORTÃO «PEQUENO» do abismo (2,6 s): a grade de pedra sai da água. Por baixo, o violoncelo de toda porta, mais fundo e mais baixo
    case 'portao':
      M.musica(0.55, 2.4, 2);
      M.abre(3);
      M.s('c6_portao', 0.85 * v, 1, 0, 0.45, p);
      M.n('cello', 33, 0.3, 0.3 * v, { fadeIn: 0.5, hold: 1.6, fadeOut: 1.6, verb: 0.8, pan: p * 0.4 });
      return;
    // ── s1: o contrapeso da placa, no canto: desce de uma vez (a placa subiu) e fica balançando no elo; ou sobe
    case 'contraDesce':
      M.s('chain_run', 0.26 * v, 0.72, 0.03, 0.3, p, 2200, 2.8, 0.36);
      M.s('scale_settle', 0.3 * v, 0.72, 0.36, 0.4, p, 2400, 0.62, 0.9);
      return;
    case 'contraSobe':
      M.s('chain_run', 0.4 * v, 0.84, 0, 0.3, p, 2200, 2.8, 0.34);
      return;
    // ── s2: a calha pende para o outro lado (0,6 s)
    case 'calha':
      P('calha', 0.55, 1);
      return;
    // as pedras: `s` a pequena, `b` a grande (a mesma gravação uma quinta abaixo, com o arrasto grave por baixo); depois, onde ela foi parar
    case 's_corre':
      P('corre', 0.42, 1.22);
      return;
    case 'b_corre':
      P('corre', 0.6, 0.8, 0, 0.35, 0, 0.84);
      M.t('heavy_drag', 0.42 * v, 0.9, 0, 0.3, p, 420, 0.3, 0.84);
      return;
    case 's_calha': // (da prateleira para dentro da calha)
      P('pousa', 0.7, 1.15);
      return;
    case 's_Q1':
    case 's_topo': // (ela para em cima da folha fina: a folha inteira soa, oca)
      P('pousa', 0.6, 1);
      return;
    case 's_vao':
      P('cunha', 0.52, 1, 0, 0.16);
      return;
    case 's_p2':
      P('cai', 0.7, 1);
      return;
    case 'b_calha':
    case 'b_Q1':
    case 'b_topo':
      P('grande', 0.55, 1.2, 0, 0.35, 1500, 0.7);
      P('pousa', 0.4, 0.68, 0, 0.3);
      return;
    case 'b_p2':
    case 'b_vao':
      M.abre(1.5);
      P('grande', 1, 1, 0, 0.45);
      return;
  }
}

// O LUGAR (`lugar4`, chaves c6...): baixo, e nunca resposta a nada
let ecos = 0;
export function lugar6(M: Mesa, key: string, v: number, pan: number) {
  if (key === 'c6eco') {
    // UM ECO PASSA: cinco passos leves, de um lado para o outro, atrás da pedra; no terceiro ele ATRAVESSA uma folha (o passo clareia) e no quinto já entrou em outra.
    // Duas idas em rodízio. Não é a bota de ninguém: é o passo de pedra do jogador, sem corpo
    const s = ecos++ % 2 ? -1 : 1;
    const lp = [480, 560, 1500, 1250, 460];
    const g = [0.5, 0.75, 1, 0.9, 0.45];
    for (let i = 0; i < 5; i++)
      M.m(i % 2 ? 'step_stair_r' : 'step_stair_l', 0.21 * v * g[i], 0.86, lado(pan * 0.3 + s * (-0.7 + 0.35 * i), 0.8), { delay: i * 0.66 + (i === 2 ? 0.05 : 0), hp: 170, lp: lp[i], echo: 0.5 });
  }
}
