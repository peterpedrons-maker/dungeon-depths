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
export type NaoSom = 'crava' | 'some' | 'volta' | 'espera' | 'conf' | 'eco' | 'somePedaco' | 'voltaPedaco' | 'someFina' | 'voltaFina'; // (s12: as duas últimas, uma folha fina)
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
    // (s12) uma FOLHA FINA: a mesma laje, mais aguda, curta e leve, sem o corpo grave; a que volta ainda soa um instante, como um prato fino
    case 'someFina':
      parte(M, 'c6_nao', 'some', 0.42 * v, 1.62, 0.09, 0, p);
      return;
    case 'voltaFina':
      parte(M, 'c6_nao', 'volta', 0.42 * v, 1.62, 0, 0.3, p);
      M.s('conta', 0.07 * v, 1.15, 0.02, 0.45, p, 3600);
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

// (s7, «Letra Miúda») A MÁQUINA DE LEIS. Toca dezenas de vezes: tudo curto, escuro, sem repique; e, puxada a alavanca várias vezes seguidas, ela vai um pouco mais baixo
// (até 70%), e volta inteira depois de um minuto parada. Nenhum som muda com o que o jogador riscou certo ou errado: só conta o que se vê mexer
const leis = new WeakMap<Mesa, { em: number; n: number; quebra: number; k: number }>();
function maquina6(M: Mesa, key: string, vol: number, p: number) {
  let L = leis.get(M);
  if (!L) leis.set(M, (L = { em: -99, n: 0, quebra: -9, k: 0 }));
  const [que, n] = key.split('_');
  const i = +(n ?? 0);
  if (que === 'leiPuxa') {
    L.n = M.now - L.em > 60 ? 0 : L.n + 1;
    L.em = M.now;
  }
  const v = 0.72 * vol * Math.max(0.7, 1 - 0.06 * L.n);
  switch (que) {
    case 'leiPuxa': // a alavanca desce e trava; atrás da pedra, uns elos correm
      M.abre(1.2);
      M.s('c5_alavanca', 0.5 * v, 0.92, 0, 0.25, p, 3600);
      M.t('chain_run', 0.15 * v, 0.8, 0.12, 0.4, p, 1500, 2.8, 0.5);
      return;
    // A CASA LÊ UMA LINHA, de cima para baixo: cada uma um pouco mais grave que a de cima. A que é: um toque cheio na pedra, e a luz que corre pelas palavras (0,4 s).
    // A que não é: o mesmo compasso, a pedra oca, e nada corre
    case 'leiLe':
    case 'leiMuda': {
      const r = [1.14, 1.07, 1, 0.94, 0.88][i] ?? 1;
      if (que === 'leiMuda') {
        parte(M, 'c6_nao', 'nua', 0.37 * v, 0.82 * r, 0, 0.18, p, 1100);
        return;
      }
      M.s('put1', 0.35 * v, 0.56 * r, 0, 0.3, p, 1700);
      M.s('conta', 0.1 * v, 0.5 * r, 0, 0.3, p, 1600);
      for (let k = 0; k < 4; k++) M.t('c5_lamparina', (0.05 + 0.016 * k) * v, 0.92 * r, 0.06 + 0.09 * k, 0.4, p, 3000, 1.35, 0.19);
      return;
    }
    // as duas folhas de ferro se encontram no meio (0,14 s depois de soltas); a do quadro (3) é menor. E, ao abrir, a lingueta solta e cada uma encosta do seu lado (0,3 s)
    case 'leiFecha': {
      const r = [1.06, 0.96, 0.88, 1.36][i] ?? 1;
      M.s('gate_sill', 0.3 * v, 1.15 * r, 0.11, 0.3, p, 2600);
      M.s('locked', 0.26 * v, 0.6 * r, 0.12, 0.3, p, 1400);
      return;
    }
    case 'leiAbre': {
      const r = [1.06, 0.96, 0.88, 1.36][i] ?? 1;
      M.s('latch_open', 0.26 * v, 0.92 * r, 0, 0.3, p, 2800);
      M.s('gate_sill', 0.1 * v, 1.5 * r, 0.27, 0.3, p - 0.06, 2000);
      M.s('gate_sill', 0.08 * v, 1.62 * r, 0.3, 0.3, p + 0.06, 2000);
      return;
    }
    // a racha corre pela pedra em três degraus; aos 0,4 s ela se desfaz em duas, e os pedaços somem na vala. Duas ou três de uma vez são um som só, mais largo
    case 'leiQuebra': {
      const j = M.now - L.quebra < 0.09 ? ++L.k : (L.k = 0);
      L.quebra = M.now;
      const g = v * [1, 0.6, 0.45][Math.min(2, j)];
      const d = 0.03 * j;
      for (const [k, t] of [0, 0.09, 0.2].entries()) parte(M, 'c6_pedra', 'pousa', (0.24 + 0.07 * k) * g, 1.75 - 0.2 * k, d + t, 0.2, p, 2600, 0.11);
      parte(M, 'c6_pedra', 'cai', 0.42 * g, 0.94, d + 0.44, 0.3, p, 1500);
      M.s('c4_entulho', 0.2 * g, 1.2, d + 0.46, 0.3, p, 2400, 0.15, 0.75);
      return;
    }
    // uma pedra vem da boca de trás (0,45 s): só o grave dela correndo
    case 'leiVem':
      parte(M, 'c6_pedra', 'corre', 0.2 * v, 0.9, 0, 0.25, p, 900, 0.46);
      return;
    case 'leiNaPorta': // pousa em cima da portinhola fechada: pedra em ferro oco, e a chapa responde
      parte(M, 'c6_pedra', 'pousa', 0.34 * v, 0.92, 0, 0.3, p, 1500);
      M.t('c5_bola', 0.3 * v, 0.62, 0, 0.35, p, 1500, 0, 0.5);
      return;
    case 'leiNaPlaca': // cai até a placa: pedra em pedra, e a placa cede. Seco, no fundo do poço
      parte(M, 'c6_pedra', 'cai', 0.6 * v, 0.84, 0, 0.35, p, 1300);
      M.s('plate_down', 0.24 * v, 0.88, 0.04, 0.3, p, 1300);
      return;
    case 'leiRola': // a placa já tem uma: bate nela e rola para a vala
      parte(M, 'c6_pedra', 'pousa', 0.4 * v, 0.8, 0, 0.3, p, 1700);
      M.t('roll', 0.2 * v, 1.05, 0.08, 0.35, p, 900, 0.4, 0.42);
      return;
  }
}

// (s10, «Mal Contado») A MÁQUINA QUE CONTA. Anda sozinha, para sempre, a cada 12 s: tudo escuro e curto, e, depois de quatro batidas, um pouco mais baixo (volta inteiro se ela
// ficou um minuto sem bater: ninguém ali). Cada som conta só o que se vê: o peso, a luz, o braço, a pedra. Nenhum sabe se a conta está certa.
// (`lugar4`, chaves c6conta...: é o lugar que anda, não uma resposta ao jogador)
const contas = new WeakMap<Mesa, { em: number; n: number }>();
function maquina10(M: Mesa, key: string, vol: number, pan: number) {
  let C = contas.get(M);
  if (!C) contas.set(M, (C = { em: -99, n: 0 }));
  const [que, n] = key.split('_');
  if (que === 'contaSino' || que === 'contaSurdo') {
    C.n = M.now - C.em > 60 ? 0 : C.n + 1;
    C.em = M.now;
  }
  const v = vol * (1 - 0.3 * Math.max(0, Math.min(1, (C.n - 3) / 3)));
  const p = lado(pan, 0.75);
  switch (que) {
    // o peso desce pela coluna: um dente a cada segundo e meio, cada um um nada mais grave que o de cima (de ouvido se sabe se falta muito). O de cima é o 0
    case 'contaDente': {
      const r = 1 - 0.035 * +n;
      M.s('maq_tecla', 0.07 * v, 0.6 * r, 0, 0.35, p, 1500);
      M.s('put1', (0.08 - 0.003 * +n) * v, 0.62 * r, 0.01, 0.35, p, 900);
      return;
    }
    // o sino baixo: o bronze rachado, uma oitava abaixo e abafado. Curto e torto: não é o da praça, que é claro e canta. E a corrente ergue o peso
    case 'contaSurdo': // (riscado, ele não é sino: o peso bate na pedra, e nada parte)
    case 'contaSino':
      if (que === 'contaSino') M.s('sino_rachado', 0.24 * v, 0.5, 0, 0.45, p, 1100);
      M.s('c4_pedra', 0.12 * v, 0.62, 0, 0.3, p, 700);
      M.t('chain_run', 0.05 * v, 0.72, 0.5, 0.35, p, 1200, 2.8, 0.8);
      return;
    // o braço ergue uma pedra (`n` = quantos décimos de segundo ela viaja) e ela corre pela calha
    case 'contaBraco': {
      const d = +n / 10;
      M.s('locked', 0.085 * v, 0.72, 0, 0.25, p, 1500);
      parte(M, 'c6_pedra', 'pousa', 0.1 * v, 1.9, 0.08, 0.25, p, 2600);
      M.t('roll', 0.11 * v, 1.5, 0.2 * d, 0.3, p, 950, 0.4, 0.68 * d);
      return;
    }
    // o cocho está vazio: o mesmo braço, e nada na ponta
    case 'contaNada':
      M.s('locked', 0.08 * v, 0.72, 0, 0.25, p, 1500);
      M.s('maq_tecla', 0.05 * v, 0.95, 0.16, 0.25, p, 2200);
      return;
    case 'contaCocho': // no meio das outras: um toque de pedra miúda
      parte(M, 'c6_pedra', 'pousa', 0.36 * v, 1.45, 0, 0.3, p, 3000);
      M.s('conta', 0.1 * v, 0.6, 0.05, 0.3, p, 2200);
      return;
    case 'contaCampo': // no campo: longe das outras, na terra; quica duas vezes, e o lugar fica com ela
      parte(M, 'c6_pedra', 'cai', 0.25 * v, 0.92, 0, 0.8, p, 1500);
      parte(M, 'c6_pedra', 'pousa', 0.12 * v, 1.1, 0.36, 0.85, p, 1300);
      parte(M, 'c6_pedra', 'pousa', 0.07 * v, 1.2, 0.6, 0.9, p, 1100);
      M.s('step_rubble_l', 0.09 * v, 0.8, 0.08, 0.7, p, 1700);
      return;
    case 'contaEnche': // a Casa torna a encher: as oito pedras, dos dois lados
      M.t('roll', 0.3 * v, 1.1, 0, 0.45, 0, 700, 0.4, 0.9);
      for (let i = 0; i < 8; i++) parte(M, 'c6_pedra', 'pousa', (0.36 - 0.02 * i) * v, 1.3 + 0.12 * (i % 3), 0.1 + 0.11 * i, 0.4, [-0.55, -0.5, 0.2, -0.6, 0.55, 0.25, -0.5, 0.2][i], 2600);
      return;
    case 'contaPara': // a porta abriu: o peso assenta onde estava e a corrente fica frouxa. Dali em diante, nada mais bate
      M.t('c5_correntes', 0.16 * v, 0.72, 0.9, 0.5, p, 1800, 1.8, 0.9);
      M.s('c4_pedra', 0.22 * v, 0.56, 1.25, 0.5, p, 700);
      return;
  }
}

// (s11) a corrente puxada no alto: os elos correm pelo teto, da mão até a parede do sul, cada vez mais longe; um instante, e a porta de sempre abre, 22 m abaixo. `pan` = o lado da porta
export function portaDeBaixo(M: Mesa, v: number, pan: number) {
  const p = lado(pan, 0.7);
  M.abre(3.6);
  M.t('c5_correntes', 0.3 * v, 0.95, 0, 0.3, 0, 3600, 1.8, 0.7);
  for (let k = 0; k < 6; k++) M.t('chain_run', (0.3 - 0.038 * k) * v, 0.92 - 0.02 * k, 0.18 + 0.19 * k, 0.3 + 0.11 * k, (p * k) / 5, 3400 - 480 * k, 1.9 + 0.45 * k, 0.3);
  M.s('locked', 0.16 * v, 0.6, 1.36, 0.9, p, 900);
  M.s('door_open', 0.42 * v, 0.88, 1.42, 0.95, p, 1100);
  M.n('cello', 36, 1.6, 0.24 * v, { verb: 0.9, pan: p * 0.5 });
}

// (s15) escuro, fogo, dizer, tempo, sino
const PEDRA15 = [0.56, 0.7, 0.87, 1.09, 1.36];
// (s15) a porta escrita desce para dentro do muro (1,8 s): a pedra lisa e o peso das sete; assenta no chão. E o violoncelo de toda porta que a Casa abre
export function portaNoMuro(M: Mesa, v: number, pan: number) {
  const p = lado(pan, 0.6);
  M.abre(2.6);
  parte(M, 'c6_pedra', 'cunha', 0.34 * v, 0.7, 0, 0.45, p, 1800);
  M.t('c5_relogio', 0.66 * v, 0.89, 0.02, 0.5, p, 2600, 1.6, 2.2);
  M.t('roll', 0.22 * v, 0.6, 0.06, 0.5, p, 400, 0.4, 1.7);
  parte(M, 'c6_pedra', 'grande', 0.42 * v, 0.66, 1.76, 0.6, p, 900);
  M.n('cello', 36, 0.1, 0.42, { verb: 0.8 });
}
export function cap6(M: Mesa, key: string, v: number, pan: number) {
  if (key.startsWith('lei')) return maquina6(M, key, v, lado(pan, 0.65));
  const p = lado(pan, 0.65);
  if (key.startsWith('peca_')) {
    const [, qual, n] = key.split('_');
    return peca(M, qual, +n, v, p);
  }
  const P = (q: keyof typeof AT, vol: number, r: number, delay = 0, verb = 0.28, lp = 0, dur = 9) => parte(M, 'c6_pedra', q, vol * v, r, delay, verb, p, lp, dur);
  // ── s15, «Vinte Passos»: A PORTA. Cada pedra tem a sua altura (`PEDRA15`, sempre a mesma). `X_Y` = as duas que trocam, na ordem em que estavam na porta: na volta estão ao contrário, e
  // soa ao contrário. O ARCO diz as duas, de perto e leve; a PORTA responde com as mesmas, de longe e pesadas: levantam juntas, correm por baixo, e assentam uma depois da outra
  if (key.startsWith('arcoFala_') || key.startsWith('pedras_') || key.startsWith('presa_')) {
    const [q, x, y] = key.split('_');
    const [a, b] = [PEDRA15[+x] ?? 1, PEDRA15[+y] ?? 1];
    if (q === 'arcoFala') {
      M.s('maq_tecla', 0.13 * v, a, 0, 0.35, p, 3000, 0, 0.16);
      M.s('maq_tecla', 0.13 * v, b, 0.12, 0.35, p, 3000, 0, 0.16);
      return;
    }
    P('pousa', 0.16, 1.3, 0.03, 0.4, 1600, 0.1); // (soltam-se)
    if (q === 'pedras') {
      M.abre(0.9);
      M.t('roll', 0.34 * v, 0.7, 0.05, 0.4, p, 380, 0.4, 0.34);
      for (const [r, t] of [[a, 0.35], [b, 0.52]]) {
        P('pousa', 0.6, 0.6, t, 0.4, 240); // (o peso, igual em todas)
        M.s('maq_tecla', 0.66 * v, r, t, 0.45, p, 3800); // (a altura dela: a pedra que tem nota, e a mesma nota uma oitava abaixo. É o que se ouve num celular)
        M.s('put1', 0.34 * v, 1.09 * r, t, 0.45, p, 700);
      }
      return;
    }
    // e a que tem o PESO em cima não sai: as duas levantam, o peso do dado as assenta no mesmo lugar, juntas, num baque só e surdo
    M.s('face_weight', 0.3 * v, 0.95, 0.2, 0.3, p, 1100);
    P('cunha', 0.42, 0.78, 0.22, 0.3, 1500, 0.3);
    return;
  }
  switch (key) {
    case 'arcoMudo': // o arco às escuras: a pedra em cima da cabeça, e mais nada
      P('pousa', 0.05, 0.7, 0, 0.5, 700, 0.3);
      return;
    case 'lajeEscuta': // a laje do patamar cede, sempre igual; e tudo em volta se cala enquanto a porta não responde
      M.abre(1.1);
      P('pousa', 0.62, 0.62, 0, 0.25, 1300);
      M.s('plate_down', 0.26 * v, 0.84, 0, 0.25, p, 2200);
      M.s('latch', 0.05 * v, 0.6, 0.02, 0.25, p, 1500);
      return;
    case 'lance': // uma fileira sai da parede (0,4 s): só o peso, por baixo da nota dela
      M.t('roll', 0.1 * v, 0.7, 0, 0.35, p, 360, 0.4, 0.36);
      P('pousa', 0.11, 0.6, 0.34, 0.4, 900);
      return;
    case 'fresta': // a parede abre, 15 m acima (1,6 s), e a porta da luz com ela: pedra lisa e longe, por baixo da música
      M.t('c5_relogio', 0.2 * v, 0.95, 0, 0.8, p, 900, 1.6, 1.9);
      M.t('roll', 0.12 * v, 0.55, 0.05, 0.8, p, 340, 0.4, 1.6);
      return;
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
    // ── s11 («Pescoço Duro»): uma laje de 5,6 m perde uma ponta (0,9 s): geme, desce como uma ponte e bate no andar de baixo; o castelo inteiro responde, e ela fica
    case 'lajeTomba':
      M.abre(2);
      M.t('c4_viga', 0.3 * v, 0.8, 0, 0.35, p, 900, 0.4, 0.8);
      M.t('roll', 0.2 * v, 0.7, 0.1, 0.35, p, 420, 0.4, 0.72);
      P('grande', 0.52, 0.8, 0.8, 0.5);
      M.s('boom', 0.24 * v, 0.72, 0.8, 0.5, p, 260);
      P('pousa', 0.3, 0.75, 0.83, 0.45, 2200);
      M.s('step_rubble_l', 0.08 * v, 1.1, 1.1, 0.5, p, 2600);
      M.s('step_rubble_r', 0.05 * v, 1.3, 1.45, 0.55, p, 2400);
      return;
    // e a que perdeu as duas: racha de um lado ao outro, e os pedaços vão-se no escuro, cada um mais fundo. Nada bate inteiro: não fica laje nenhuma
    case 'lajeParte':
      M.abre(2);
      for (const [k, t] of [0, 0.08, 0.19].entries()) P('pousa', 0.42 - 0.05 * k, 1.5 - 0.18 * k, t, 0.3, 3200, 0.14);
      M.s('c4_entulho', 0.24 * v, 0.95, 0.22, 0.45, p, 2400);
      for (let k = 0; k < 5; k++) P('cai', 0.36 - 0.055 * k, 1.12 - 0.07 * k, 0.5 + 0.17 * k + 0.02 * k * k, 0.4 + 0.12 * k, 2200 - 340 * k);
      return;
    // a boca do abismo, vista de dentro: a pedra que a lâmina segurava desliza para fora, desce em degraus (o 1º assenta aos 1,0 s, o último, na água, aos 1,6) e fica
    case 'bocaCai':
      M.abre(3);
      P('grande', 0.4, 0.95, 0, 0.5, 900);
      M.t('roll', 0.3 * v, 0.72, 0.15, 0.55, p, 500, 0.4, 1.35);
      for (let k = 0; k < 7; k++) P(k % 2 ? 'cai' : 'pousa', 0.46 - 0.035 * k, 1 - 0.045 * k, 1 + 0.1 * k, 0.4 + 0.09 * k, 2400 - 230 * k);
      M.s('boom', 0.22 * v, 0.7, 1.58, 0.8, p, 240, 0, 9, true);
      M.t('c5_lago', 0.24 * v, 0.72, 1.58, 0.9, p, 1700, 0.8, 1.25);
      M.s('c5_longe', 0.2 * v, 0.85, 2.5, 1, p, 1800, 2.28, 1.6, true); // (e a onda bate na outra margem)
      return;
    // ── s12 («Papel de Seda»): o fogo está agora atrás das folhas. Cada uma, fina como é, estala ao aquecer, na altura dela, sempre a mesma; por baixo, um fio de luz que se abre e se
    // vai. É igual com qualquer palavra, qualquer lado: só diz que a luz atravessou. Quando ela sai, a pedra esfria: menos, e sem o fio
    case 'folhaLuz':
      M.t('c4_brilho', 0.1 * v, 1.12, 0.12, 0.5, p, 2600, 2.4, 1.7);
      return;
    case 'folhaAcende_0':
    case 'folhaAcende_1':
    case 'folhaAcende_2':
    case 'folhaAcende_3':
    case 'folhaAcende_4': {
      const i = +key[12];
      const t = 0.14 + [0.21, 0, 0.34, 0.12, 0.29][i];
      M.s('conta', 0.12 * v, [1.02, 0.9, 1.1, 0.96, 0.84][i], t, 0.35, p, 3800);
      parte(M, 'c6_nao', 'nua', 0.09 * v, [2.3, 2.05, 2.5, 2.2, 1.95][i], t, 0.35, p, 4200);
      return;
    }
    case 'folhaApaga':
      for (let k = 0; k < 3; k++) M.s('conta', (0.06 - 0.015 * k) * v, 0.8 - 0.06 * k, 0.1 + 0.19 * k, 0.35, p + 0.2 * (k - 1), 2200);
      return;
    // ── s9 («Vista Cansada»): o biombo corre uma parada no trilho (0,8 s) e para. Só o grave da pedra lisa, sem arrasto; o fim é que conta: ela encosta, e o trilho de ferro responde
    case 'biombo':
      M.t('c5_polida', 0.24 * v, 0.62, 0, 0.3, p, 560, 0.4, 0.78);
      M.t('roll', 0.15 * v, 0.8, 0.04, 0.3, p, 420, 0.4, 0.7);
      P('grande', 0.24, 1.3, 0.72, 0.35, 1100, 0.6);
      M.s('gate_sill', 0.07 * v, 0.72, 0.74, 0.35, p, 1100);
      return;
    // o fogo riscado: depois do som da face, a chama é engolida e a brasa se cala. Ao voltar ela pega de novo, menor que um braseiro que se acende: já estava lá
    case 'fogoCala':
      M.t('burnout', 0.28 * v, 0.8, 0.08, 0.15, p, 1800, 0.3, 0.55);
      return;
    case 'fogoVolta':
      M.s('ignite_small', 0.27 * v, 0.84, 0.05, 0.3, p, 2600);
      M.s('crackle', 0.15 * v, 0.95, 0.4, 0.3, p, 4200, 2.95, 0.6);
      return;
    case 'fogoMorre': // o frio torna a esfriar, com a porta já aberta: a chama encolhe devagar e um carvão estala
      M.t('burnout', 0.26 * v, 0.7, 0, 0.35, p, 1900, 0.28, 1.4);
      M.s('maq_tecla', 0.035 * v, 1.5, 1.5, 0.4, p, 2600);
      return;
    // a lousa: o tampão que sai do furo (solta, e o oco responde) e o que entra (encosta)
    case 'tampaoTira':
      M.s('put1', 0.2 * v, 1.5, 0, 0.15, p, 2600);
      M.s('conta', 0.09 * v, 0.5, 0.03, 0.2, p, 1500);
      return;
    case 'tampaoPoe':
      P('pousa', 0.42, 1.9, 0, 0.15, 2400);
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

let brasas = 0;
const ESTALOS = [3.06, 4.18, 0.29, 3.69, 1.09]; // (s: onde a gravação do fogo estala)
let secos = 0;
const andam = [0, 0];
let gizes = 0;
// O LUGAR (`lugar4`, chaves c6...): baixo, e nunca resposta a nada
export function lugar6(M: Mesa, key: string, v: number, pan: number) {
  if (key.startsWith('c6conta')) return maquina10(M, key.slice(2), v, pan);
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
  // ── (s9) cada braseiro estala no lugar dele, por cima do crepitar de todos; cada um na sua altura, sempre a mesma, e os estalos em rodízio
  if (key.startsWith('c6brasa_')) {
    const i = +key[8];
    M.s('crackle', 0.3 * v, [0.84, 1, 0.92, 1.1, 0.76][i], 0, 0.25, lado(pan, 0.95), 4000, ESTALOS[brasas++ % ESTALOS.length], 0.34);
    return;
  }
  switch (key) {
    // ── (s11) o castelo de cartas: uma lâmina em pé, lá em cima, estala debaixo do peso que segura
    case 'c6carta':
      parte(M, 'c6_nao', 'nua', 0.1 * v, 0.6, 0, 0.8, p, 800);
      M.s('maq_tecla', 0.03 * v, 0.55, 0.12, 0.8, p, 1400);
      return;
    // ── (s10) o campo: um dos dados grandes assenta na terra, muito fundo e longe
    case 'c6campo':
      M.s('boom', 0.035 * v, 0.6, 0, 0.8, p, 240);
      parte(M, 'c6_pedra', 'grande', 0.05 * v, 0.62, 0.04, 0.95, p, 420);
      M.s('step_rubble_r', 0.02 * v, 0.7, 0.5, 0.9, p, 1300);
      return;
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
    // ── (s7) o ferro das portinholas, morno do fogo, estala uma vez
    case 'c6ferroFrio':
      M.s('maq_tecla', 0.06 * v, 0.72, 0, 0.35, p, 2200);
      return;
    // ── (s8, «Roupa no Varal») O GIZ DELA, DE LONGE: o mesmo toque de perto (`c5gizPonto`), que chega pela sala: `L` = pelo vão, `M` = com lâminas no meio
    case 'c6gizL':
    case 'c6gizM': {
      const k = gizes++ % 3;
      M.m('chalk1', [0.25, 0.2, 0.28][k] * v, [0.84, 0.9, 0.7][k], p, { off: 0.3, dur: [0.09, 0.09, 0.13][k], hp: 240, lp: key === 'c6gizM' ? 1500 : 2300, sala: 0.55 });
      return;
    }
    case 'c6gizCalca': // o giz calca o ponto, uma vez: bate, e gira no lugar
      M.s('chalk1', 0.27 * v, 0.62, 0, 0.25, p, 2200, 0.3, 0.14);
      M.s('erase', 0.05 * v, 0.66, 0.1, 0.25, p, 1500, 0.1, 0.4);
      return;
    case 'c6pano': // o pano dela: as mãos que descem ao colo, a que se ergue. E o pó da barra
      M.t('c5_gente', 0.13 * v, 0.86, 0, 0.25, p, 1700, 3.5, 0.6);
      M.s('step_rubble_l', 0.02 * v, 2.3, 0.3, 0.3, p, 2800);
      return;
    // ── (s13, «Nem Ninguém») A FOLHA sai do chão: só papel. E A LAJE LISA desce para dentro do chão em 1,4 s, sem pressa: a pedra polida da s9 do cap. 5, com o peso por baixo; ela
    // assenta e acabou. Sem corrente, sem pó e sem o violoncelo das portas: a Casa não diz nada
    case 'c6folha':
      M.s('book_flip2', 0.32 * v, 0.86, 0, 0.4, p, 3400);
      return;
    case 'c6lajeFunda':
      M.t('c5_relogio', 0.62 * v, 1.14, 0, 0.45, p, 1500, 1.6, 1.75);
      M.t('roll', 0.2 * v, 0.6, 0.06, 0.45, p, 380, 0.4, 1.35);
      M.s('boom', 0.16 * v, 0.8, 1.38, 0.6, p, 300);
      return;
    // ── (s14, «Passo Curto») Nada aqui abre espaço (`abre`): o tema dele pode estar entrando, e baixaria. A mão do giz desce; as costas encostam na pedra, macias; o dado se encolhe
    // na mão do jogador
    case 'c6maoDesce':
      M.t('c5_gente', 0.1 * v, 0.8, 0, 0.25, p, 1500, 3.5, 0.55);
      return;
    case 'c6encosta':
      M.t('c5_gente', 0.12 * v, 0.76, 0, 0.3, p, 1400, 3.5, 0.6);
      M.s('put1', 0.15 * v, 0.58, 0.16, 0.35, p, 620);
      return;
    case 'c6dadoRecua':
      M.s('catch', 0.13 * v, 0.76, 0, 0.06, 0, 1300);
      return;
    case 'c6alto': // (s15) um grão solto da parede, lá do alto: bate, e o eco dos 23 m
      M.s('bounce2', 0.16 * v, 1.9, 0, 1, p, 3000, 0, 0, true);
      M.s('bounce4', 0.09 * v, 2.3, 0.21, 1, p, 2600, 0, 0, true);
      return;
    case 'c6capuz': // o capuz que se inclina ou se ergue: menos ainda
      M.t('c5_gente', 0.07 * v, 0.98, 0, 0.25, p, 1500, 3.5, 0.5);
      return;
    // O CONTADOR é giz velho na pedra: o que ele mexe em si é o mesmo giz da cabeça (`ecoFala`). Um traço que ele deixa na lâmina; um dedo que se abre; a mão no peito; os cinco que se
    // apagam ao fechar; o braço que se estica até a beira, e que baixa
    case 'c6traco':
      M.s('chalk1', 0.26 * v, 0.96, 0, 0.2, p, 3400, 0.3, 0.07);
      M.t('chalk2', 0.17 * v, 0.84, 0.04, 0.2, p, 2600, 0.02, 0.26);
      return;
    case 'c6dedo':
      M.s('chalk1', 0.3 * v, 0.78, 0, 0.2, p, 3200, 0.3, 0.1);
      return;
    case 'c6peito':
      M.s('chalk1', 0.16 * v, 0.56, 0.45, 0.2, p, 1500, 0.3, 0.14);
      M.s('erase', 0.05 * v, 0.7, 0.47, 0.2, p, 1500, 0.1, 0.3);
      return;
    case 'c6maoFecha':
      for (let i = 0; i < 5; i++) M.s('chalk1', (0.13 - 0.01 * i) * v, 0.98 - 0.04 * i, 0.083 * (i + 1), 0.2, p, 2300, 0.3, 0.05);
      return;
    case 'c6braco':
      M.t('chalk2', 0.1 * v, 0.62, 0, 0.3, p, 1300, 0.02, 0.5);
      return;
    case 'c6baixa':
      M.m('erase', 0.08 * v, 0.7, p, { off: 0.05, dur: 0.8, hp: 400, lp: 2200, sala: 0.25 });
      return;
    // e depois que os dois se vão: de longe em longe, uma lâmina pendurada assenta
    case 'c6lencol':
      parte(M, 'c6_nao', 'nua', 0.07 * v, 0.55, 0, 0.7, p, 700);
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
