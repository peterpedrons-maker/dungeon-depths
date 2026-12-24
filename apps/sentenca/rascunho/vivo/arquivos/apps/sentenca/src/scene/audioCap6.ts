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
// (s3) 'somePedaco' e 'voltaPedaco' = só o NÃO de dentro da palavra: a frase continua dita
export type NaoSom = 'crava' | 'some' | 'volta' | 'espera' | 'conf' | 'eco' | 'somePedaco' | 'voltaPedaco';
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
    // UM PEDAÇO: a mesma laje, uma lasca dela: o dobro da altura e metade do tempo. A que some não é cortada no silêncio: ela solta, e o pó escorre (1,2 s, com o desenho), porque o resto
    // da palavra ficou. A que volta encaixa: um toque só
    case 'somePedaco':
      parte(M, 'c6_nao', 'some', 0.46 * v, 2.1, 0.2, 0.2, p);
      M.s('step_rubble_l', 0.15 * v, 1.9, 0.46, 0.3, p, 3600);
      M.s('step_rubble_r', 0.11 * v, 2.2, 0.78, 0.35, p, 3200);
      M.s('step_rubble_l', 0.055 * v, 2.4, 1.12, 0.4, p, 2800);
      return;
    case 'voltaPedaco':
      parte(M, 'c6_nao', 'volta', 0.44 * v, 2.1, 0, 0.3, p);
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

// (s3) A LOUSA: uma peça corre no trilho (3,5 m/s: 0,23 s por parada) e para no batente. O trilho é o mesmo para as quatro; o toque é da matéria dela
const TRILHO = 0.8 / 3.5;
function peca(M: Mesa, qual: string, paradas: number, v: number, p: number) {
  const d = TRILHO * paradas;
  const r = { mesa: 0.8, chave: 1.25, giz: 1.45, sino: 0.95 }[qual] ?? 1;
  M.t('c5_polida', 0.13 * v, r, 0, 0.15, p, 1500, 0.4, d);
  switch (qual) {
    case 'mesa': // madeira grossa
      M.s('locked', 0.19 * v, 0.66, d, 0.22, p, 1900);
      M.s('conta', 0.11 * v, 0.55, d, 0.2, p, 2000);
      return;
    case 'chave': // ferro pequeno: um toque, e o aro que responde
      M.s('latch', 0.3 * v, 0.95, d, 0.22, p, 4200);
      M.s('maq_tecla', 0.16 * v, 1.25, d + 0.06, 0.22, p, 4600);
      return;
    case 'giz': // leve e seco, e só encosta (nada risca)
      M.s('chalk1', 0.34 * v, 0.7, d, 0.2, p, 2400, 0.3, 0.12);
      M.s('put2', 0.1 * v, 1.25, d, 0.18, p, 1800);
      return;
    case 'sino': // metal grosso e surdo, preso: não badala
      M.s('c5_bola', 0.18 * v, 0.62, d, 0.2, p, 900, 0, 0.26);
      M.s('put2', 0.13 * v, 0.6, d, 0.2, p, 900);
      return;
  }
}

export function cap6(M: Mesa, key: string, v: number, pan: number) {
  const p = lado(pan, 0.65);
  if (key.startsWith('peca_')) {
    const [, qual, n] = key.split('_');
    return peca(M, qual, +n, v, p);
  }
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
    // ── s3: o dado largado numa das três salas, onde ele fica: assenta na pedra e não sai mais (o mesmo toque nas três)
    case 'dadoFica':
      parte(M, 'c6_nao', 'nua', 0.34 * v, 0.72, 0.03, 0.5, p, 900);
      return;
    // os relevos mudando (0,5 a 0,7 s): SEM, o livro vai aos braços dela; FORA, a pessoa entra na casa. Pedra pequena que corre e encosta
    case 'livro':
    case 'pessoa':
      M.t('c5_polida', 0.1 * v, key === 'livro' ? 1.5 : 1.15, 0.12, 0.3, p, 1500, 0.4, 0.55);
      parte(M, 'c6_pedra', 'pousa', 0.24 * v, key === 'livro' ? 1.9 : 1.5, 0.64, 0.35, p, 2600);
      return;
    // ── s4: o dado bateu na tábua dela: por cima do CONFIRMADO de sempre, só a cauda dele na câmara lisa. `tabuaCala` = e o lugar já se cala, antes do pensamento
    case 'tabuaCala':
      M.abre(5);
    // (segue)
    case 'tabua': // eslint-disable-line no-fallthrough
      M.s('c6_nao', 0.4 * v, 0.98, 0.03, 1, p * 0.4, 2200, AT.conf[0], AT.conf[1], true);
      return;
    case 'cala': // (quem só olha: um segundo antes do pensamento)
      M.abre(6);
      return;
    // ── s5: a laje do corredor do cais se recolhe na parede, lá no alto (1,3 s): o caminho de casa, aberto para sempre
    case 'elevAbre':
      M.abre(2);
      M.t('roll', 0.34 * v, 0.7, 0, 0.7, p, 480, 0.4, 1.25);
      M.s('c4_pedra', 0.3 * v, 0.64, 1.2, 0.8, p, 1000);
      return;
    // ── s6: dois ecos se acham no lugar de uma lâmina. O ar que se prende, dois panos que se encostam, o ar que se solta; e por baixo, duas vozes de boca aberta, cada uma
    // na sua nota, quase nada. É igual em todos os encontros
    case 'acham':
      M.abre(2.4);
      M.t('juiz_gente', 0.13 * v, 1.24, 0, 0.35, p - 0.12, 2100, 0.34, 0.42);
      M.t('c5_gente', 0.24 * v, 1.05, 0.44, 0.3, p + 0.08, 2400, 3.5, 0.5);
      M.t('c5_gente', 0.15 * v, 0.88, 0.62, 0.3, p - 0.1, 2000, 3.5, 0.55);
      M.t('juiz_gente', 0.13 * v, 1.1, 0.86, 0.5, p + 0.06, 1700, 1.05, 1.4);
      M.n('voice_oohs', 57, 0.55, 0.085 * v, { fadeIn: 0.35, hold: 0.7, fadeOut: 1.5, verb: 0.7, pan: p - 0.25 });
      M.n('voice_oohs', 64, 0.95, 0.055 * v, { fadeIn: 0.35, hold: 0.5, fadeOut: 1.6, verb: 0.7, pan: p + 0.25 });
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
      P('grande', 0.88, 1, 0, 0.45);
      return;
  }
}

let secos = 0;
const andam = [0, 0];
// O LUGAR (`lugar4`, chaves c6...): baixo, e nunca resposta a nada
export function lugar6(M: Mesa, key: string, v: number, pan: number) {
  if (key === 'c6ouvido') {
    // (s3, «Meus ouvidos zumbem.») dentro de um dos cubículos, de longe em longe, quase no limite: um fio de vidro que cresce, fica um instante e some (4 s). Nunca é um laço
    const q = M.s('c4_brilho', 0.05 * v, 1.5, 0, 0, 0, 5200, 0.5, 4.4);
    if (q) {
      const G = q.g.gain;
      G.cancelScheduledValues(0);
      G.setValueAtTime(0, M.now);
      G.linearRampToValueAtTime(0.05 * v, M.now + 2);
      G.linearRampToValueAtTime(0, M.now + 4.2);
    }
    return;
  }
  const p = lado(pan, 0.7);
  switch (key) {
    // ── (s5) O ELEVADOR DA CIDADE (rooms/c6som.ts; o que corre são os laços `c6ferro`, `c6laje` e `c6contra`, audioCap5.ts). A corrente estica, a laje acorda
    case 'c6sai':
      M.abre(2);
      M.s('lift_start', 0.29 * v, 0.76, 0, 0.45, p, 3200);
      M.s('boom', 0.14 * v, 0.7, 0.1, 0.5, p, 260);
      return;
    case 'c6para': // assenta, e a corrente ainda balança
      M.abre(1.6);
      M.t('lift_stop', 0.47 * v, 0.78, 0, 0.5, p, 3000, 0.78, 1.6);
      M.s('boom', 0.16 * v, 0.74, 0.02, 0.6, p, 280);
      M.t('c5_correntes', 0.11 * v, 0.86, 0.5, 0.5, p, 2200, 1.8, 0.9);
      return;
    case 'c6cruza': // o contrapeso passa pela laje: as duas correntes estremecem
      M.t('c5_correntes', 0.24 * v, 0.74, 0, 0.5, p, 2400, 1.8, 0.9);
      return;
    // a cidade, de perto do alto: pés de areia de uns ecos, cada um no seu rumo, e nenhuma voz
    case 'c6gente':
      for (const [i, t] of [0, 0.62, 0.5, 1.2, 1.12, 1.84, 1.78, 2.5].entries()) M.t('c5_gente', (0.17 - 0.012 * i) * v, 0.94, t, 0.8, lado(p + (i % 2 ? 0.35 : -0.2), 1), 1700, 0.44 * (i % 2 ? 3 : 1) + 0.22 * ((i >> 1) % 2), 0.2);
      return;
    // ── (s5) o lugar de coisas paradas: uma folha de rocha, muito seca, estala uma vez; ou uns grãos escorrem dela. Um depois do outro, sem sorteio
    case 'c6seco':
      if (secos++ % 2) for (const [i, t] of [0, 0.16, 0.42].entries()) M.s(i % 2 ? 'step_rubble_r' : 'step_rubble_l', (0.05 - 0.013 * i) * v, 2 + 0.2 * i, t, 0.12, p, 3000);
      else {
        M.s('conta', 0.075 * v, 0.62, 0, 0.12, p, 2200);
        M.s('conta', 0.03 * v, 0.74, 0.09, 0.12, p, 2000);
      }
      return;
    // ── (s6) o eco do canto, que não vai: ele se ajeita. Um pano, quase nada
    case 'c6canto':
      M.t('c5_gente', 0.085 * v, 0.84, 0, 0.3, p, 1500, 3.5, 0.6);
      return;
    // (s6) do corredor, antes de entrar: alguém anda lá dentro, um passo por chamada. Quem passa da porta já os acha parados
    case 'c6andaA':
    case 'c6andaB': {
      const b = +(key === 'c6andaB');
      M.m((andam[b] ^= 1) ? 'step_stair_r' : 'step_stair_l', (b ? 0.26 : 0.34) * v, b ? 0.95 : 0.84, p, { hp: 170, lp: b ? 620 : 760, echo: 0.55 });
      return;
    }
  }
  if (!key.startsWith('c6passo')) return;
  // UM PASSO DE UM ECO (rooms/c6som.ts o chama quando o pé dele toca o chão): `L` = nada entre ele e quem ouve; `M` = atrás de uma folha. O pé, 0 ou 1. É o passo de pedra
  // do jogador, sem corpo: não é a bota de ninguém
  const atras = key[7] === 'M';
  M.m(key.endsWith('1') ? 'step_stair_r' : 'step_stair_l', (atras ? 0.34 : 0.2) * v, 0.86, lado(pan, 0.8), { hp: 170, lp: atras ? 520 : 1500, echo: 0.4 });
}
