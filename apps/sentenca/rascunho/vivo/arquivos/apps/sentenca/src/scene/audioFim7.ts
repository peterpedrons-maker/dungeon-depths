// OS SONS DOS QUATRO FINAIS (sonoplasta; docs/cap7/som.md): o que se passa nos planos de scene/finais/*.ts, por DEIXA (`q.som('nome')`), e o AR de cada lugar. A música: music7.ts.
// Só gravações que o jogo já tinha, e uma nova: a respiração dele (c7_respira.mp3), que só o final secreto ouve.
// Três regras: em REPETIR o Juiz não faz som nenhum, e o dado que rola é cortado antes de parar; no SECRETO não há música até ao branco, e o fundo da Casa (que esteve no jogo inteiro)
// ouve-se enfim, muda de altura quando ela racha, desce a cada batida, e acaba quando ela pára.
import { C4_AT, type Mesa } from './audioCap4';
import type { AmbientState } from './audio';
import type { Fim7 } from './music7';

export const RESPIRA = { puxa: [0, 1.05], solta: [1.15, 1.35] } as const; // (c7_respira.mp3)

const toque = (M: Mesa, v: number, t: number, p: number, k: number, verb = 0.25, lp = 2600) => M.s('chalk1', [0.24, 0.19, 0.27][k % 3] * v, [0.84, 0.9, 0.72][k % 3], t, verb, p, lp, 0.3, [0.085, 0.085, 0.12][k % 3]);
const po = (M: Mesa, v: number, t: number, dur: number, p = 0, n = 7) => {
  for (let i = 0; i < n; i++) M.s(i % 2 ? 'step_rubble_r' : 'step_rubble_l', 0.085 * v * (1 - (0.7 * i) / n), 1.9 + 0.09 * ((i * 5) % 7), t + dur * Math.pow(i / n, 1.15), 0.3, p + 0.06 * ((i % 3) - 1), 3000);
};
// o giz que ela pousa na mureta: encosta, e deita-se
const pousaGiz = (M: Mesa, v: number, p = 0.05) => {
  M.s('chalk1', 0.5 * v, 0.62, 0, 0.3, p, 2300, 0.3, 0.1);
  M.s('put1', 0.12 * v, 1.25, 0.01, 0.3, p, 1900);
  M.s('chalk1', 0.26 * v, 0.74, 0.13, 0.3, p, 2300, 0.3, 0.08);
  M.s('chalk1', 0.12 * v, 0.7, 0.21, 0.3, p, 2000, 0.3, 0.07);
};
// uma respiração calma dele, por dentro
const respira = (M: Mesa, t: number, v: number) => {
  M.s('c7_respira', 0.21 * v, 1, t, 0, 0, 0, RESPIRA.puxa[0], RESPIRA.puxa[1]);
  M.s('c7_respira', 0.18 * v, 1, t + 1.35, 0, 0, 0, RESPIRA.solta[0], RESPIRA.solta[1]);
};
const passaros = (M: Mesa, t: number, v: number, r: number, p: number) => M.s('conto_passaros', 0.17 * v, r, t, 0.3, p, 5200);

type Solta = (g: GainNode | undefined) => void; // (o que uma deixa depois precisa de cortar)
export function sonsFim7(M: Mesa, id: Fim7, k: string, v: number, solta: Solta) {
  switch (`${id}.${k}`) {
    // ══ CUMPRIR ══
    case 'conf.confirmado':
      M.s('ignite_small', 0.24 * v, 0.72, 0, 0.7, 0.2, 2200);
      M.s('put1', 0.2 * v, 0.5, 0, 0.8, 0.2, 700);
      return;
    case 'conf.marca': // a mancha desce sobre a frase
      M.s('put2', 0.3 * v, 0.55, 0, 0.4, 0, 900);
      M.m('erase', 0.08 * v, 0.6, 0, { off: 0.05, dur: 1.2, hp: 250, lp: 1700, sala: 0.2 });
      return;
    case 'conf.degrau': // e o ponto desce um degrau
      M.s('c4_pedra', 0.3 * v, 0.8, 0, 0.4, 0, 1700);
      M.s('put1', 0.34 * v, 0.62, 0.42, 0.4, 0, 1200);
      return;
    case 'conf.pedra': // o giz fica pedra
      M.s('settle', 0.42 * v, 0.7, 0, 0.6, 0, 900);
      M.s('boom', 0.22 * v, 0.75, 0.1, 0.9, 0, 260);
      po(M, 1.1 * v, 0.15, 1.6, 0, 7);
      return;
    case 'conf.giz':
      pousaGiz(M, v);
      return;
    case 'conf.passos': // ela: seis passos na pedra, a chegar por trás, e pára ao lado
      [0.62, 1.2, 1.79, 2.4, 3.05, 3.8].forEach((t, i) => M.s('esc_passo', [0.15, 0.18, 0.21, 0.24, 0.25, 0.17][i] * v, 0.95 + (i % 2) * 0.05, t, 0.35, 0.65 - 0.1 * i, 1900, i % 2 ? 0.5 : 0, 0.28));
      M.s('c4_pano', 0.09 * v, 0.95, 3.75, 0.25, 0.12, 1800, 1.0, 0.7);
      return;
    case 'conf.volta': // a escrita volta a ser pedra, bloco a bloco, e cada um maior: quatro pancadas surdas que assentam, no passo da música
      [0.05, 1.85, 3.7, 5.5].forEach((t, i) => {
        M.s('c4_pedra', (0.26 + 0.05 * i) * v, 0.66 - 0.05 * i, t - (i ? 0.12 : 0), 0.7, i % 2 ? 0.45 : -0.45, 1400);
        M.s('settle', (0.3 + 0.08 * i) * v, 0.72 - 0.05 * i, t, 0.7, i % 2 ? 0.3 : -0.3, 800);
      });
      M.s('boom', 0.4 * v, 0.7, 5.5, 1, 0, 300);
      M.t('heavy_drag', 0.13 * v, 0.5, 0.2, 0.7, 0, 420, 0, 5);
      po(M, 1.4 * v, 5.7, 1.4, 0, 8);
      return;
    case 'conf.clique':
      M.s('latch', 0.42 * v, 0.8, 0, 0.35, 0, 2800);
      M.s('pan_stop', 0.16 * v, 0.8, 0.02, 0.4, 0, 1500);
      return;
    case 'conf.cinza': // o dedo na cinza, devagar (6,4 s)
      [0, 1.35, 2.7, 4.05, 5.4].forEach((t, i) => M.m('c5_cinza', 0.3 * v, 0.82 + 0.05 * (i % 2), -0.1 + 0.06 * i, { delay: t, off: 2.65, dur: 1.15, hp: 160, lp: 2000, sala: 0.15 }));
      return;
    case 'conf.conta':
      toque(M, 1.1 * v, 0, 0.35, 0, 0.5);
      toque(M, 0.9 * v, 0.24, 0.35, 1, 0.5);
      return;

    // ══ ABSOLVER ══
    case 'nao.boato':
      M.s('ignite_small', 0.24 * v, 0.88, 0, 0.7, -0.15, 2600);
      return;
    case 'nao.apagam':
      M.s('burnout', 0.26 * v, 0.8, 0, 0.7, -0.15, 1500);
      M.s('burnout', 0.18 * v, 0.7, 0.12, 0.7, 0.3, 1300);
      return;
    case 'nao.risco': // o giz que não pára (de 0,5 a 3,8 s): começa macio, e corre
      [0.5, 1.15, 1.75, 2.3, 2.75, 3.15, 3.5].forEach((t, i) => M.t('pro_giz', (0.16 + 0.018 * i) * v, 0.6 + 0.045 * i, t, 0.35, -0.4 + 0.05 * i, 1500 + 130 * i, [0.7, 2.45, 0.8, 2.6, 0.75, 2.5, 0.9][i], 0.72));
      return;
    case 'nao.atravessa': // passa pela concha, e o dia entra por ele: pedra que se abre sem peso, e ar. Os três sobem em pó
      M.t('c5_relogio', 0.34 * v, 1, 0.1, 0.8, 0, 1500, 1.6, 1.9);
      M.s('gust', 0.24 * v, 0.7, 1.1, 0.8, 0, 1500);
      po(M, 1 * v, 2.3, 2.2, -0.2, 9);
      return;
    case 'nao.apaga': // a cara do dado
      M.s('burnout', 0.13 * v, 1.05, 0, 0.3, 0, 1500);
      M.s('put1', 0.14 * v, 0.8, 1.6, 0.3, 0, 1300); // (e pesa na mão)
      return;
    case 'nao.desfaz': // o giz desfaz-se nos dedos
      po(M, 1.5 * v, 0, 3, 0.05, 12);
      return;
    case 'nao.manto': // escorrega, sem ninguém dentro
      M.t('c4_pano', 0.36 * v, 0.62, 0, 0.35, 0.05, 1900, C4_AT.tunica[0], C4_AT.tunica[1] / 0.62 - 0.05);
      M.t('c4_pano', 0.3 * v, 0.7, 1.2, 0.35, 0.05, 1700, C4_AT.manga[0], C4_AT.manga[1] / 0.7 - 0.05);
      M.s('c4_pano', 0.26 * v, 0.55, 2.5, 0.35, 0.05, 1300, 1.0, 1.1);
      return;
    case 'nao.chave': // bate, salta duas vezes, e pára ao pé dele
      [[0, 0.5, 0.92], [0.34, 0.27, 1.0], [0.54, 0.16, 1.08], [0.64, 0.09, 1.04]].forEach(([t, g, r]) => {
        M.s('latch', g * v, r, t, 0.55, 0.05, 3600);
        M.s('bounce1', 0.35 * g * v, 1.5, t, 0.4, 0.05, 2400);
      });
      return;
    case 'nao.sobe': // os passos dele nos degraus: primeiro pedra, depois giz, depois nada
      for (let i = 0; i < 17; i++) {
        const u = i / 17;
        const f = (1 - u) * (1 - u);
        M.s(i % 2 ? 'step_stair_r' : 'step_stair_l', 0.22 * f * v, 0.95, 0.35 + i * 0.52, 0.4, 0, 2000);
        toque(M, 0.7 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * v, 0.36 + i * 0.52, i % 2 ? 0.1 : -0.1, i, 0.3, 2000);
      }
      return;
    case 'nao.fora': // o ar livre, e um pássaro
      M.s('gust', 0.2 * v, 0.9, 0.1, 0, -0.3, 2600);
      passaros(M, 1.5, v, 1, 0.4);
      return;
    case 'nao.vento':
      M.s('gust', 0.24 * v, 1.0, 0.75, 0, -0.35, 2800);
      M.s('gust', 0.2 * v, 1.1, 4.1, 0, 0.3, 2800);
      passaros(M, 7.2, 0.8 * v, 0.96, -0.5);
      return;
    case 'nao.folha': // a folha quer virar, e a chave não deixa
      M.t('c5_folha', 0.2 * v, 1, 0, 0.05, 0.05, 3600, 0.4, 1.5);
      M.s('latch', 0.05 * v, 1.1, 0.9, 0.05, 0.1, 2600);
      return;

    // ══ REPETIR ══
    case 'denovo.escreve': // cada linha mais depressa (0,95 s, e sempre 0,8 da de cima)
      for (let i = 0, t = 0; i < 6 && t < 2.6; t += 0.95 * Math.pow(0.8, i++)) M.t('pro_giz', (0.17 + 0.01 * i) * v, 0.72 + 0.05 * i, t, 0.25, -0.1 + 0.05 * i, 1900, [0.7, 2.45, 0.8][i % 3], Math.max(0.24, 0.8 * Math.pow(0.8, i)));
      return;
    case 'denovo.linhas': // as sete, ao mesmo tempo que a voz que as lia, já sem fôlego
      for (let i = 0; i < 7; i++) {
        M.s('gust', 0.12 * v, 1.25 + 0.04 * i, 0.32 * i, 0.4, 0.6 - 0.15 * i, 1500);
        M.m('c5_murmurio', 0.13 * v, 1.12, 0.4 - 0.12 * i, { delay: 0.32 * i, off: 0.9 * i, dur: 0.5, hp: 250, lp: 2600, sala: 0.5 });
      }
      return;
    case 'denovo.paratras': { // portas que se fecham e braseiros que se apagam, cada vez mais depressa
      const S = [['door_shut', 0.3, 0.9], ['burnout', 0.22, 1], ['c4_pedra', 0.26, 0.9], ['door_shut', 0.3, 1.02], ['burnout', 0.22, 1.12], ['latch_shut', 0.24, 0.8], ['door_shut', 0.32, 1.15], ['c4_pedra', 0.28, 1.05], ['burnout', 0.22, 1.25], ['door_shut', 0.34, 1.28], ['plate_up', 0.24, 1], ['door_shut', 0.36, 1.4]] as const;
      S.forEach(([n, g, r], i) => M.s(n, g * 0.8 * v, r, 2.7 * Math.pow(i / S.length, 0.8), 0.35, i % 2 ? 0.5 : -0.5, 1700, 0, 0.5));
      return;
    }
    case 'denovo.giz':
      pousaGiz(M, 0.9 * v);
      return;
    case 'denovo.pega':
      M.s('catch', 0.34 * v, 0.95, 0, 0.3, 0, 2600);
      return;
    case 'denovo.cai': // o assobio do poço, o da abertura
      M.s('sweep', 0.4 * v, 0.7, 0, 0.7, 0, 1800, 0, 0, true);
      M.s('gust', 0.3 * v, 0.75, 0.2, 0.8, 0, 1100, 0, 0, true);
      return;
    case 'denovo.baque': // e a pancada grave no chão, a mesma
      M.s('land', 0.7 * v, 0.6, 0, 0.8, 0, 0, 0, 0, true);
      M.s('boom', 0.3 * v, 0.8, 0.01, 0.8, 0, 300);
      respira(M, 2.6, 0.55 * v);
      return;
    case 'denovo.sacode': // o dado dentro da mão fechada
      for (let i = 0; i < 12; i++) M.s(i % 2 ? 'bounce1' : 'bounce3', (0.11 + 0.008 * i) * v, 1.25 + 0.07 * ((i * 5) % 4), i * 0.19 + 0.02 * (i % 3), 0.4, i % 2 ? 0.08 : -0.08, 1700, 0, 0.16);
      return;
    case 'denovo.lanca':
      M.s('throw1', 0.42 * v, 0.85, 0, 0.5, 0, 2600);
      M.t('gust', 0.16 * v, 1.2, 0.5, 0.3, 0, 1600, 0, 2.6);
      return;
    case 'denovo.bate': // no preto: a pedra, perto. Três saltos
      [['bounce3', 0, 0.85, 0.8], ['bounce1', 0.24, 0.62, 0.92], ['bounce3', 0.41, 0.46, 0.98]].forEach(([n, t, g, r]) => solta(M.s(n as string, (g as number) * v, r as number, t as number, 0.12, 0, 4200)?.g));
      M.s('land', 0.3 * v, 0.9, 0, 0.12, 0, 700);
      return;
    case 'denovo.rola': // rola, e rola mais devagar: as quinas, uma a uma, cada vez mais espaçadas. A última que se ouve não é a última
      for (let i = 0, t = 0; t < 3.4; i++) {
        solta(M.s(['bounce1', 'bounce3', 'bounce2', 'bounce4'][i % 4], (0.56 - 0.016 * i) * v, 0.95 + 0.05 * ((i * 3) % 4), t, 0.1, -0.35 + 0.05 * i, 3400, 0, 0.3)?.g);
        t += 0.11 + 0.034 * i;
      }
      solta(M.t('c5_rola', 0.2 * v, 0.9, 0, 0.1, -0.1, 900, 0, 2.3)?.g);
      return;

    // ══ O SECRETO ══
    case 'lancar.le':
      M.s('ignite_small', 0.13 * v, 0.7, 0, 0.4, 0, 1700);
      return;
    case 'lancar.mexe':
      M.s('bounce1', 0.1 * v, 1.3, 0, 0.15, -0.1, 1800, 0, 0.15);
      M.s('bounce3', 0.07 * v, 1.4, 0.2, 0.15, -0.1, 1800, 0, 0.15);
      return;
    case 'lancar.salta':
      M.s('throw2', 0.22 * v, 1.05, 0, 0.2, 0, 2400);
      return;
    case 'lancar.encaixa': // cabe
      M.s('put1', 0.5 * v, 0.72, 0, 0.35, 0.15, 1900);
      M.s('c5_dado', 0.4 * v, 0.9, 0.01, 0.35, 0.15, 2400, 0, 0.4);
      return;
    case 'lancar.parte': // o giz dela no chão: parte-se em dois
      M.s('chalk2', 0.4 * v, 0.8, 0, 0.35, 0, 2900, 0, 0.2);
      M.s('put1', 0.22 * v, 1.35, 0, 0.35, 0, 2400);
      toque(M, 1 * v, 0.4, -0.15, 1, 0.3);
      toque(M, 0.8 * v, 0.44, 0.2, 0, 0.3);
      toque(M, 0.4 * v, 0.62, 0.22, 2, 0.3);
      return;
    case 'lancar.po': // o Contador perde o giz
      po(M, 1.6 * v, 0, 1.8, 0.1, 12);
      return;
    case 'lancar.portas': // três nomes que desbotam
      [0.4, 2.6, 4.85].forEach((t, i) => (M.m('erase', 0.07 * v, 0.6 - 0.03 * i, 0, { delay: t, off: 0.05, dur: 1.2, hp: 250, lp: 1600, sala: 0.4 }), po(M, 0.9 * v, t + 0.1, 1.1, 0, 5)));
      return;
    case 'lancar.caderno':
      M.s('book_open', 0.42 * v, 0.7, 0.3, 0.3, 0, 2600);
      M.t('book_flip2', 0.3 * v, 0.72, 0.75, 0.3, 0.1, 2600, 0, 0.9);
      M.t('book_flip3', 0.26 * v, 0.66, 2.0, 0.3, -0.1, 2400, 0, 0.9);
      return;
    case 'lancar.dobra': // as seis faces fecham-se: papel, depois já pedra
      [0.5, 1.1, 1.7, 2.3, 2.9, 3.4].forEach((t, i) => {
        const u = i / 5;
        M.s('book_flip2', 0.24 * (1 - u) * v, 0.7, t - 0.2, 0.4, i % 2 ? 0.3 : -0.3, 2200, 0, 0.6);
        M.s('put2', (0.2 + 0.3 * u) * v, 0.7 - 0.25 * u, t, 0.5, i % 2 ? 0.15 : -0.15, 1700 - 900 * u);
      });
      return;
    case 'lancar.racha':
      M.s('c4_viga', 0.42 * v, 0.62, 0, 0.6, 0, 1500);
      M.s('c4_pedra', 0.4 * v, 0.5, 0.05, 0.7, 0.1, 1300);
      M.s('boom', 0.5 * v, 0.7, 0.02, 1, 0, 320);
      po(M, 1.4 * v, 0.2, 1.8, 0, 9);
      return;
    case 'lancar.batida': // a Casa inteira cai sobre um lado, e uma sala treme com ela
      M.s('door_shut', 0.57 * v, 0.62, 0, 0.7, 0, 1300);
      M.s('boom', 0.49 * v, 0.7, 0, 1, 0, 420);
      M.s('land', 0.33 * v, 0.5, 0, 0.8, 0, 900);
      M.s('c4_pedra', 0.45 * v, 0.6, 0.03, 0.6, 0, 1800);
      po(M, 1.3 * v, 0.12, 0.9, 0, 6);
      return;
    case 'lancar.queda': // e ele cai, outra vez, e ninguém o empurrou: só ar
      M.s('gust', 0.34 * v, 0.62, 0, 0.4, 0, 1000);
      M.s('gust', 0.26 * v, 0.55, 2.2, 0.4, 0, 700);
      return;
    case 'lancar.respira': // nem um som além dele. Cada uma mais calma
      respira(M, 0.7, 1.1 * v);
      respira(M, 4.0, 0.85 * v);
      respira(M, 7.9, 0.7 * v);
      respira(M, 12.1, 0.55 * v);
      passaros(M, 16.2, 0.34 * v, 0.9, 0.3); // (lá em cima, na luz)
      return;
    case 'lancar.pula': // (quem passou à frente: já na folha)
      respira(M, 0.8, 0.85 * v);
      respira(M, 5, 0.7 * v);
      respira(M, 9.6, 0.55 * v);
      passaros(M, 10.8, 0.34 * v, 0.9, 0.3);
      return;
  }
}

// O AR DE CADA LUGAR: o que muda no estado do ambiente enquanto a cena corre (a sala onde ele estava já não manda). Vale até a deixa seguinte que tiver o seu
type Ar = Partial<AmbientState> & { fogo?: number };
const Q = (windTone: number, verbLP = 4200, mais: object = {}) => ({ windTone, air: 0, trickle: 0, trickleNear: 0, dripBase: 0, caverna: 0, sizeK: 1, nearK: 1, verbLP, ...mais });
const base = { wind: 0, drip: 0, dripPan: 0, calm: false, paused: false };
const PAREDE: Ar = { ...base, size: 0.42, quarto: Q(0.35) };
const CONCHA: Ar = { ...base, size: 1, quarto: Q(0.7, 5200, { sizeK: 1.35, nearK: 0.5, shaft: 0.32, shaftT: 0.27 }) };
const NADA: Ar = { ...base, size: 0.3, quarto: Q(0) };
const POCO: Ar = { ...base, wind: 0.14, size: 0.85, drip: 0.22, dripPan: 0.4, quarto: Q(0.6, 4200, { sizeK: 1.1, shaft: 0.3, shaftT: 0.2 }) };
const FORA: Ar = { ...base, wind: 0.42, size: 0.08, quarto: Q(0, 6000, { sizeK: 0.12, nearK: 0.15 }) };
export const AR_FIM7: Record<Fim7, Record<string, Ar>> = {
  conf: { comeca: CONCHA, marca: PAREDE, volta: { ...base, size: 0.9, quarto: Q(0.8) }, clique: { ...base, size: 0.7, quarto: Q(0.5) }, fogo: { ...base, size: 0.55, fogo: 0.5, quarto: Q(0.4) } },
  nao: { comeca: CONCHA, risco: PAREDE, atravessa: CONCHA, apaga: PAREDE, sobe: { ...base, wind: 0.2, size: 0.7, quarto: Q(0.4) }, fora: FORA, vento: FORA, pula: FORA },
  denovo: { comeca: NADA, escreve: PAREDE, linhas: CONCHA, paratras: { ...base, wind: 0.24, size: 0.7, quarto: Q(0.6) }, giz: PAREDE, cai: { ...base, wind: 0.5, size: 0.9, quarto: Q(0.6) }, baque: POCO, sacode: POCO, bate: NADA, pula: POCO },
  lancar: { comeca: { ...PAREDE, quarto: Q(0.8) }, portas: { ...base, size: 0.6, quarto: Q(0.9) }, caderno: { ...base, size: 0.5, quarto: Q(1) }, racha: { ...base, size: 0.9, quarto: Q(1) }, silencio: NADA, queda: { ...base, wind: 0.3, size: 0.8, quarto: Q(0) }, respira: NADA, pula: NADA },
};
// O FUNDO DA CASA, no secreto (Hz): começa como sempre esteve; sobe quando ela racha; e cada batida deixa-o mais abaixo, até acabar
export const FUNDO7 = { casa: 73.4, racha: 98, batidas: [92.5, 82.4, 73.4, 61.7, 55] } as const;
