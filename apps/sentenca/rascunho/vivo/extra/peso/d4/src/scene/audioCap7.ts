// OS SONS DO CAPÍTULO 7, O VEREDITO (sonoplasta; docs/cap7/som.md): as misturas, no motor de som (audio.ts), só com gravações que o jogo já tinha.
//  · `lugar7` = o que se passa nas três salas: ctx.sfx('lugar4', 'c7...', onde, volume). Quem as chama: rooms/c7som.ts, c7descidaCena.ts e paredeCena.ts.
// A regra do capítulo: a pedra vai-se embora e o som dela também. O que fica é giz, uma voz que lê, e o fundo da Casa. Nenhum som diz se uma palavra serve ou não serve.
import { C4_AT, type Mesa } from './audioCap4';

const lado = (pan: number, k: number) => Math.max(-1, Math.min(1, pan)) * k;
let manga = 0;
// a manga dela na pedra: a mesma gravação do Sofá (cap. 5), uma tomada depois da outra
const passa = (M: Mesa, v: number, t: number, p: number, lp = 2800, r0 = 1) => {
  const r = r0 * (manga++ % 2 ? 1.02 : 1.12);
  M.t('c4_pano', 0.27 * v, r, t, 0.2, p, lp, C4_AT.manga[0], (C4_AT.manga[1] - 0.02) / r);
};
// o giz que toca na pedra, macio (o do Sofá)
const toque = (M: Mesa, v: number, t: number, p: number, k: number, verb = 0.25, lp = 2700) =>
  M.s('chalk1', [0.24, 0.19, 0.27][k % 3] * v, [0.84, 0.9, 0.72][k % 3], t, verb, p, lp, 0.3, [0.085, 0.085, 0.12][k % 3]);
// pó que cai: grãos cada vez mais raros e mais finos, em `dur` s. Nunca um sopro nem um chiado
const po = (M: Mesa, v: number, t: number, dur: number, p: number, n = 7) => {
  for (let i = 0; i < n; i++) M.s(i % 2 ? 'step_rubble_r' : 'step_rubble_l', 0.085 * v * (1 - (0.7 * i) / n), 1.9 + 0.09 * ((i * 5) % 7), t + dur * Math.pow(i / n, 1.15), 0.3, p + 0.06 * ((i % 3) - 1), 3000);
};

// A VOZ QUE LIA (c5_murmurio, a do Sofá: não trocar): `n` pedaços de 0,45 s, um por símbolo. Cada linha começa no começo de uma frase da gravação, e nunca duas vezes seguidas na mesma
let frase = 0;
const FRASES = [0, 6, 12, 3, 9, 15];
function le(M: Mesa, n: number, v: number, p: number) {
  const k0 = FRASES[frase++ % FRASES.length];
  for (let k = 0; k < n; k++) {
    const off = ((k0 + k) % 18) * 0.45;
    const f = v * (k === n - 1 ? 0.8 : 1);
    M.t('c5_murmurio', 0.12 * f, 1, k * 0.45, 0.55, p, 0, off, 0.5);
    M.m('c5_murmurio', 0.2 * f, 1, p, { delay: k * 0.45, off, dur: 0.5, hp: 330, lp: 3400, sala: 0.5 }); // (o meio da voz, para se ouvir da cadeira à parede, e num celular)
  }
}

let blocos = 0;
export function lugar7(M: Mesa, key: string, v: number, pan: number) {
  const p = lado(pan, 0.7);
  const [que, arg = ''] = key.split('_');
  switch (que) {
    // ══ S1, «SEM CORRIMÃO» ══
    // a coluna de luz: o ar na boca do poço, 145 m acima. É a garrafa soprada da música «O Poço», e sempre a mesma nota dela
    case 'c7poco':
      M.n('blown_bottle', 50, 0, 0.05 * v, { fadeIn: 1.4, hold: 0.6, fadeOut: 1.9, verb: 1, pan: p });
      M.s('gust', 0.05 * v, 0.6, 0.2, 1, p, 700, 0, 0, true);
      return;
    // O Contador: a mão de cinco riscos passa pela cabeça, e os pontos somem. Pano na pedra, e o giz que cai
    case 'c7apaga':
      passa(M, 1.15 * v, 0, p, 2600, 0.92);
      M.m('erase', 0.1 * v, 0.7, p, { delay: 0.05, off: 0.05, dur: 0.8, hp: 300, lp: 2400, sala: 0.3 });
      if (arg === '0') po(M, 0.8 * v, 0.35, 0.8, p, 5);
      return;
    // A CASA LEMBRA-SE DE SI: em cada trecho da ida, uma vez, a mecânica que era daquele capítulo, de muito longe, como numa lembrança. No sexto, nada
    case 'c7lembra': {
      const L = (n: string, vol: number, r: number, o: object = {}) => M.m(n, vol * v, r, p, { hp: 160, lp: 1500, echo: 0.6, sala: 0.5, ...o });
      if (arg === '1') L('ignite_small', 0.24, 0.8);
      else if (arg === '2') L('weight_down', 0.3, 0.8), M.s('c2_chain_far', 0.18 * v, 0.9, 0.5, 0.8, p, 1500, 0, 1.6);
      else if (arg === '3') L('face_echo', 0.19, 0.8), L('face_echo', 0.1, 0.72, { delay: 0.45, lp: 1100 });
      else if (arg === '4') L('c4_troca', 0.21, 0.85, { off: 0, dur: 0.46 }), L('c4_troca', 0.21, 0.85, { delay: 0.5, off: 0.55, dur: 0.46 });
      else if (arg === '5') L('c5_polida', 0.24, 0.75, { off: 0.4, dur: 1.5, lp: 1100 });
      return;
    }
    // A PEDRA SOLTA-SE: um bloco de cada vez. No começo da volta ainda é pedra que larga a parede; no fim já é só o símbolo que acende, um toque de giz. `arg` = 0 a 9, quanto já se desfez
    case 'c7bloco': {
      const u = +arg / 9;
      const k = blocos++ % 4;
      const pedra = 1 - u;
      if (pedra > 0.1) {
        M.s(k % 2 ? 'step_stair_r' : 'step_stair_l', 0.2 * pedra * v, [0.62, 0.7, 0.56, 0.66][k], 0, 0.35 + 0.2 * u, p, 900);
        M.s(k % 2 ? 'step_rubble_l' : 'step_rubble_r', 0.09 * pedra * v, 1.2 + 0.9 * u, 0.07, 0.35, p, 2600);
      }
      toque(M, (0.25 + 0.95 * u) * v, 0.18, p, k, 0.2, 2300);
      return;
    }
    // AS OITO COISAS: cada uma soa ao que é, uma última vez e já de longe; desfaz-se em pó; e a palavra dela fica, em três toques de giz (1,5 s, com o desenho)
    case 'c7coisa': {
      const s = (n: string, vol: number, r: number, lp: number, off = 0, dur = 0, verb = 0.4) => M.s(n, vol * v, r, 0, verb, p, lp, off, dur);
      if (arg === 'porta') s('creak', 0.2, 0.85, 1500);
      else if (arg === 'mesa') s('locked', 0.26, 0.62, 1500);
      else if (arg === 'livro') s('book_flip2', 0.3, 0.8, 2800);
      else if (arg === 'sino') s('sino', 0.13, 0.9, 1700, 0, 1.8, 0.7);
      else if (arg === 'placa') s('plate1', 0.3, 0.75, 1300);
      else if (arg === 'pedra') s('c4_pedra', 0.3, 0.85, 1500);
      else if (arg === 'prender') s('c5_correntes', 0.26, 0.86, 2200, 1.8, 0.9);
      else if (arg === 'lei') s('c4_pedra', 0.34, 0.6, 1000), M.s('put1', 0.2 * v, 0.55, 0.12, 0.4, p, 900);
      po(M, 1.1 * v, 0.35, 0.95, p, 6);
      for (let i = 0; i < 3; i++) toque(M, 0.75 * v, 0.95 + 0.17 * i, p, i);
      return;
    }

    // ══ S2, «CADEIRA CATIVA» ══ as sete linhas. O giz que corre quando cada uma entra e quando segue; a voz, enquanto ela para diante da cadeira
    case 'c7linha': {
      const q = M.t('pro_giz', 0.26 * v, 0.62, 0, 0.7, p, 1350, [0.7, 2.45, 0.8][+arg % 3], 1.15);
      if (q) {
        // (chega de longe: cresce e fica)
        const G = q.g.gain;
        G.cancelScheduledValues(0);
        G.setValueAtTime(0, M.now);
        G.linearRampToValueAtTime(0.26 * v, M.now + 0.6);
        G.linearRampToValueAtTime(0, M.now + 1.15);
      }
      return;
    }
    case 'c7le':
      M.abre(+arg * 0.45 + 0.4);
      le(M, +arg, v, p);
      return;
    case 'c7segue': // (parte a acelerar)
      M.t('pro_giz', 0.17 * v, 0.66, 0, 0.7, p, 1300, 2.6, 0.7);
      return;
    case 'c7entra': // e entra na parede: a pedra lisa bebe-a, e larga um pó
      M.s('put1', 0.17 * v, 0.6, 0, 0.8, p, 700);
      po(M, 0.9 * v, 0.02, 0.6, p, 4);
      return;
    case 'c7abre': // a parede afasta-se da altura da linha, para cima e para baixo, em 2,4 s: pedra polida, muito grande, sem arrasto; e assenta
      M.abre(2.8);
      M.t('c5_relogio', 0.5 * v, 0.84, 0, 0.8, p, 1200, 1.6, 2.3);
      M.t('roll', 0.22 * v, 0.55, 0.05, 0.8, p, 330, 0.4, 2.2);
      M.s('boom', 0.2 * v, 0.7, 2.25, 1, p, 280);
      po(M, 1.2 * v, 0, 2, p, 8);
      return;
    case 'c7luz': // a luz volta à concha (2,6 s): só o ar que enche uma sala enorme
      M.s('gust', 0.09 * v, 0.55, 0, 1, 0, 520, 0, 0, true);
      return;

    // ══ S3, «DE CARA PARA A PAREDE» ══
    case 'c7traco': // na lousa-painel: de um ponto a outro, o giz corre um palmo
      toque(M, 0.9 * v, 0, p, 0, 0.12);
      M.t('pro_giz', 0.2 * v, 0.72, 0.03, 0.14, p, 1700, 0.8, 0.26);
      return;
    case 'c7desbota': // sempre igual, 2,5 s, de cima para baixo: o giz solta-se e cai no chão. Não é um erro, e não soa a erro
      M.m('erase', 0.075 * v, 0.6, p, { off: 0.05, dur: 1.5, hp: 250, lp: 1700, sala: 0.2 });
      M.m('erase', 0.05 * v, 0.56, p, { delay: 1.05, off: 0.1, dur: 1.4, hp: 250, lp: 1500, sala: 0.2 });
      po(M, 1.3 * v, 0.25, 2.3, p, 13);
      return;
    case 'c7marcaCai': // só a marca se solta: menos
      M.m('erase', 0.05 * v, 0.62, p, { off: 0.05, dur: 1, hp: 250, lp: 1700, sala: 0.2 });
      po(M, 0.9 * v, 0.2, 1.9, p, 6);
      return;
    // A MANGA DELA. É a única vez no jogo que ela tem pressa: o pano desce depressa; a mão fecha-se no giz dele, e tudo se cala; apaga com o lado da mão, os pontos e depois o risco; os
    // dedos abrem-se um a um; a mão sobe. (Os tempos são os da cena: rooms/paredeCena.ts, `maoProvisoria`)
    case 'c7manga': // (da segunda vez em diante, já vem a caminho no primeiro ponto)
      M.t('c4_pano', 0.26 * v, 1.3, 0, 0.25, p, 2600, C4_AT.tunica[0], 0.62);
      return;
    case 'c7mao': {
      const [fecha, apaga, abre] = arg === '1' ? [1, 3.6, 5.05] : [0.3, 1.1, 2.4];
      M.abre(abre + 1);
      if (arg === '1') M.t('c4_pano', 0.34 * v, 1.25, 0.25, 0.25, p, 2800, C4_AT.tunica[0], 0.68);
      M.s('catch', 0.4 * v, 0.66, fecha - 0.05, 0.12, p, 1500);
      M.s('chalk1', 0.2 * v, 0.62, fecha - 0.03, 0.12, p, 1900, 0.3, 0.09);
      passa(M, 1.1 * v, apaga, p);
      passa(M, 0.9 * v, apaga + 0.66, p);
      po(M, 0.8 * v, apaga + 0.4, 1, p, 5);
      for (let i = 0; i < 4; i++) M.s('catch', (0.07 - 0.01 * i) * v, 0.9 + 0.05 * i, abre + 0.13 * i, 0.12, p, 1500);
      M.t('c4_pano', 0.15 * v, 0.95, abre + 0.5, 0.3, p, 1900, C4_AT.tunica[0], 0.8);
      return;
    }
  }
}
