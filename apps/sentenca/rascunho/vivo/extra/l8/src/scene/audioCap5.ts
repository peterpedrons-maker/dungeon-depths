// OS SONS DO CAPÍTULO 5, O DESLIZAR (sonoplasta; docs/cap5/som.md): as misturas, no motor de som (audio.ts), das gravações do capítulo (c5_*.mp3;
// tools/build_audio.py, 22ª a 24ª e 26ª levas; créditos em public/audio/CREDITS.txt) com as que o jogo já tinha.
//  · `deslizar` = o gesto e a cadeia (engine/entao.ts chama `sfx.entao`); os dois laços (o dado correndo, a luz correndo) moram em audio.ts, `entaoTick`;
//  · `cap5` = o que as salas fazem: ctx.sfx('cap5', chave, onde).
// Pedra lisa e molhada: nada aqui raspa. E o som diz QUANDO e DE QUE LADO uma peça aconteceu, nunca se era a hora dela.
import type { Mesa } from './audioCap4';

// onde começa cada parte dos arquivos (início, duração): os mesmos tempos de tools/build_audio.py
const AT = {
  pousa: [0, 0.4], paraDado: [0.5, 0.36], nao: [1.0, 0.36], // c5_dado
  peca: [0, 0.4], marco: [0.5, 0.26], // c5_chega
  agua: [0, 1.3], gole: [1.4, 0.82], lago: [2.28, 1.6], // c5_longe
  um: [0, 0.6], dois: [0.65, 0.8], cinco: [1.5, 1.2], // c5_cacho
  pino: [0, 0.31], foge: [0.35, 0.5], range: [0.95, 0.76], assenta: [1.75, 0.42], encosta: [2.25, 0.33], // c5_balanca
  tecla: [0, 0.28], sobe: [0.3, 0.2], anda: [0.55, 1.9], calha: [2.5, 0.7], // c5_ferro
  chapa: [0, 0.5], grade: [0.55, 0.42], barra: [1.0, 0.09], taca: [1.1, 0.72], aro: [1.85, 0.33], sucata: [2.2, 0.8], // c5_bola
  corre: [0, 4.42], para: [4.45, 0.34], // c5_folha (`para` do dado, acima, é `paraDado`)
} as const satisfies Record<string, readonly [number, number]>;

// 'pousa' = o dado assenta numa peça (o começo do rastro); 'sai' = o empurrão pega; 'para' = ele chega; 'nao' = o empurrão não sai; 'apaga' = o rastro
// some. A cadeia: 'parte' = uma peça aconteceu e a luz sai dela; 'passa' = a luz passa por um marco; 'chega' = a luz chega a uma peça e ela acontece
export type EntaoSom = 'pousa' | 'sai' | 'para' | 'nao' | 'parte' | 'passa' | 'chega' | 'apaga';

const chegadas = new WeakMap<Mesa, number[]>(); // (quando a luz chegou, nas últimas chegadas; por mesa: a gravação das faixas de demonstração abre uma por trecho)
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
      M.t('c5_dado', 0.4, 1.2, 0, 0.15, p, 0, AT.paraDado[0], 0.2);
      return;
    case 'para':
      M.t('c5_dado', 0.85, 1, 0, 0.25, p, 0, ...AT.paraDado);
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
      let recentes = chegadas.get(M);
      if (!recentes) chegadas.set(M, (recentes = []));
      // (um laço de peças bate sem parar: depois de meia dúzia de chegadas em 12 s, elas vão para o fundo)
      while (recentes.length && M.now - recentes[0] > 12) recentes.shift();
      // (três no mesmo instante, os cachos da s3: do terceiro em diante, só um resto; os picos somavam 6 dB e a luz soava mais forte que as pedras)
      const tres = recentes.length > 1 && M.now - recentes[recentes.length - 2] < 0.04 ? 0.3 : 1;
      const g = tres * (1 - 0.45 * Math.max(0, Math.min(1, (recentes.length - 6) / 8)));
      recentes.push(M.now);
      M.t('c5_chega', 0.5 * g, r ? 0.749 : 1, 0, 0.2, q, 0, ...AT.peca);
      M.n('celesta', r ? 76 : 81, 0, 0.15 * g, { fadeIn: 0.003, fadeOut: 0.32, verb: 0.2, pan: q });
      M.n('orchestral_harp', r ? 64 : 69, 0, 0.13 * g, { fadeIn: 0.003, fadeOut: 0.3, verb: 0.15, pan: q });
      return;
    }
  }
}

// (s3) os cachos que se soltam ou batem no mesmo instante: o segundo e o terceiro entram um nada depois e mais baixos. Assim os golpes não somam os picos (nada
// estoura) e ouve-se um conjunto só, largo, um prato de cada lado
const juntos = new WeakMap<Mesa, Record<string, { em: number; n: number }>>(); 
function junta(M: Mesa, que: string): readonly [ganho: number, atraso: number, qual: number] {
  let J = juntos.get(M);
  if (!J) juntos.set(M, (J = {}));
  const j = (J[que] ??= { em: -9, n: 0 });
  if (M.now - j.em > 0.08) (j.em = M.now), (j.n = 0);
  const i = Math.min(3, j.n++);
  return [[1, 0.82, 0.74, 0.6][i], [0, 0.012, 0.027, 0.04][i], i];
}
const CACHO = { cacho1: ['um', 0.52, 1], cacho2: ['dois', 0.42, 1], cacho3: ['dois', 0.46, 0.9], cacho5: ['cinco', 0.48, 1] } as const;

// (s5) a bola de ferro: a pequena, a média e a grande são a mesma gravação, mais aguda e leve ou mais grave e pesada
const BOLA = { r: [1.5, 1.14, 0.86], v: [0.26, 0.36, 0.48] } as const;
// (a barra da grade que passa por baixo dela: audio.ts, `rola`, no ritmo do vão)
export const barra5 = (M: Mesa, tam: number, v: number, pan: number, delay: number) => M.t('c5_bola', 0.3 * BOLA.v[tam] * v, BOLA.r[tam], delay, 0.15, lado(pan, 0.7), 0, ...AT.barra);
// (s6) a folha correndo, para calar se a cena é pulada
const folhas = new WeakMap<Mesa, ReturnType<Mesa['t']>>();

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
    // (s1, por baixo) a tampa do atalho: ela descola, a tranca pula nos grampos, a madeira geme e, aos 1,3 s, encosta aberta na gola de pedra
    case 'tampa':
      M.musica(0.65, 1.8, 1.6);
      M.abre(2);
      M.s('c5_tampa', 0.9 * v, 1, 0, 0.35, p);
      return;
    // ── (s3, «Frio nos Pés») A BALANÇA. O som conta o ferro e a pedra que se veem mexer, nunca se a conta fechou ──
    // o pino de bronze afunda na gola, do lado dele; e a corrente do cacho, sem peso, foge para o teto em cima do prato (0,45 s, com a queda)
    case 'pino': {
      const [g, d] = junta(M, 'pino');
      M.t('c5_balanca', 0.55 * v * g, 1, d, 0.25, lado(pan, 0.8), 0, ...AT.pino);
      return;
    }
    case 'foge': {
      const [g, d] = junta(M, 'foge');
      M.t('c5_balanca', 0.5 * v * g, 1 - d * 3, 0, 0.35, p, 0, ...AT.foge);
      return;
    }
    // o cacho bate no prato: uma pedra, duas ou três, cinco (`junta`: três cachos no mesmo instante soam como um golpe só)
    case 'cacho1':
    case 'cacho2':
    case 'cacho3':
    case 'cacho5': {
      const [parte, vol, r] = CACHO[key];
      const [de, dura] = AT[parte];
      const [g, d, i] = junta(M, 'cacho');
      M.musica(0.6, 1, 1.4);
      M.abre(1.6);
      M.t('c5_cacho', vol * v * g, r, d, 0.3, lado(pan, 0.85), 0, de, dura);
      // (e o segundo e o terceiro acordam a balança inteira: a chapa grande outra vez, mais funda e mais longa, no meio)
      if (i === 1 || i === 2) M.t('c5_cacho', [0, 0.22, 0.18][i], [0, 0.8, 0.72][i], 0.02 + d, 0.45, 0, 1500, ...AT.cinco);
      return;
    }
    // o travessão pende (`v` = quanto ele vai andar) e assenta: ferro parando, o mesmo som nivelado ou pendido
    case 'pende':
      if (junta(M, 'pende')[2]) return; // (três cachos em dois quadros: um ranger só)
      M.t('c5_balanca', 0.34 * v, 1.08 - 0.12 * v, 0.03, 0.35, p, 0, ...AT.range);
      return;
    case 'assenta':
      M.t('c5_balanca', 0.2 * v, 1, 0, 0.25, p, 0, ...AT.assenta);
      return;
    // o prato encosta no chão: seco (a recusa, que vem logo, tem o som dela)
    case 'encosta':
      M.abre(1);
      M.t('c5_balanca', 0.9 * v, 1, 0, 0.12, p, 0, ...AT.encosta);
      return;
    // a corrente do meio, puxada: os elos correm (0,3 s) e ela estica, presa em cima; e volta sozinha, leve, até a argola parar de balançar
    case 'corrente':
      M.t('chain_run', 0.5 * v, 0.95, 0, 0.35, p, 4600, 2.8, 0.34);
      M.s('latch_open', 0.36 * v, 0.72, 0.27, 0.35, p, 3000);
      M.s('gate_sill', 0.16 * v, 1.25, 0.28, 0.4, p, 2600);
      return;
    case 'correnteVolta':
      M.t('chain_run', 0.26 * v, 1.12, 0, 0.4, p, 4200, 4.2, 0.42);
      M.s('chain_run', 0.12 * v, 0.9, 0.42, 0.4, p, 3000, 1.4, 0.4);
      return;
    // ── (s5, «Ferro-Velho») A MÁQUINA. O som conta o ferro que se vê mexer. Toda frase cumprida soa igual, e a manivela que não gira também: não diz por quê ──
    case 'tecla': // desce e assenta na mola; e sobe, solta
      M.t('c5_ferro', 0.5 * v, 1, 0, 0.2, p, 0, ...AT.tecla);
      return;
    case 'teclaSobe':
      M.t('c5_ferro', 0.42 * v, 1, 0, 0.2, p, 0, ...AT.sobe);
      return;
    case 'emperra': // a manivela anda um dedo e bate no trinco
      M.s('latch_shut', 0.2 * v, 0.82, 0.05, 0.25, p, 2600);
      M.t('c5_ferro', 0.32 * v, 0.72, 0.05, 0.2, p, 1800, 0, 0.2);
      return;
    case 'calhaAnda': // (1,9 s, o tempo da sala)
      M.musica(0.65, 2, 1.6);
      M.abre(2.4);
      M.t('c5_ferro', 0.62 * v, 1, 0, 0.35, p, 0, ...AT.anda);
      return;
    case 'calhaAssenta':
      M.t('c5_ferro', 0.5 * v, 1, 0, 0.4, p, 0, ...AT.calha);
      return;
    case 'dente': // o contrapeso cai no dente de baixo: os quatro iguais
      M.t('c5_balanca', 0.42 * v, 0.86, 0, 0.4, p, 0, ...AT.assenta);
      M.s('latch_open', 0.2 * v, 0.7, 0, 0.35, p, 3000);
      M.s('pan_stop', 0.16 * v, 0.8, 0.005, 0.35, p, 700, 0, 0.4);
      return;
    // a chapa da portinhola sobe um palmo na corrente fina, por baixo do som da máquina: os quatro dentes iguais, e nada marca que ela abriu
    case 'portinhola':
      M.t('chain_run', 0.05 * v, 1.25, 0.3, 0.3, p, 2600, 3.6, 0.62);
      M.t('c5_balanca', 0.045 * v, 1.2, 0.93, 0.3, p, 1600, ...AT.assenta);
      return;
    case 'garra': // as duas garras do bocal abrem
      M.s('latch_open', 0.14 * v, 1.35, 0, 0.25, p, 4200, 0, 0.22);
      return;
    case 'tranca': // o cabo puxa o ferrolho para fora do arco (0,5 s) e ele bate em cima: o mesmo para as três
      M.t('chain_run', 0.22 * v, 1.1, 0, 0.3, p, 4200, 2.8, 0.5);
      M.t('c5_balanca', 0.4 * v, 1.15, 0.5, 0.35, p, 0, ...AT.assenta);
      M.s('gate_sill', 0.14 * v, 1.15, 0.5, 0.35, p, 3000);
      return;
    // ── (s6, «Água Parada») A NOTA: papel, e quase mais nada ──
    // a folha sai da mão, cai (0,8 s) e escorrega pela língua (3,6 s), um canto de cada vez; `folhaPara` = ela se deita (e cala o resto, se a cena foi pulada)
    case 'folhaCorre':
      M.musica(0.5, 5, 3);
      M.abre(5);
      folhas.set(M, M.t('c5_folha', 0.17 * v, 1, 0, 0.35, p, 0, ...AT.corre));
      return;
    case 'folhaPara': {
      const f = folhas.get(M);
      if (f) {
        f.g.gain.cancelScheduledValues(M.now);
        f.g.gain.setTargetAtTime(0, M.now, 0.03);
        folhas.delete(M);
      }
      M.t('c5_folha', 0.14 * v, 1, 0, 0.25, p, 0, ...AT.para);
      return;
    }
    case 'papel': // ele a pega: a mesma folha dela que sai do vão no Museu (`lugar4` 'folha')
      M.s('book_flip2', 0.4 * v, 0.92, 0, 0.25, p, 5500);
      return;
    // (s4) o dado entra no lago, 24 m abaixo (o som leva 0,07 s para subir; quem o atrasa é a queda dele). `v` = a força da batida
    case 'dadoAgua':
      M.abre(1.6);
      M.s('c5_longe', 0.32 * v, 1, 0.07, 0.9, p, 0, ...AT.agua, true);
      return;
  }
  // (s5) a bola: na chapa, na grade, na taça dela, no aro da de outra, na sucata. A chave diz o tamanho (0 a 2): 'taca1'
  const b = /^(chapa|grade|taca|aro|sucata)([012])$/.exec(key);
  if (!b) return;
  const t = +b[2];
  const onde = b[1] as 'chapa' | 'grade' | 'taca' | 'aro' | 'sucata';
  M.abre(1.2);
  M.t('c5_bola', BOLA.v[t] * (onde === 'sucata' ? 0.9 : 1) * v, BOLA.r[t], 0, 0.35, lado(pan, 0.7), 0, AT[onde][0], AT[onde][1] / BOLA.r[t]);
}

// a batida do dado lá embaixo na pedra, ouvida da beira: o corpo do choque e a volta dele nas paredes, sem o estalo (`k` = quanto dele chega aqui)
export function longe5(M: Mesa, impacto: number, k: number, pan: number) {
  const f = k * Math.min(1, impacto / 15);
  if (f < 0.06) return;
  const p = lado(pan, 0.6);
  M.abre(0.8);
  M.s('c5_dado', 0.95 * f, 0.8, 0.07, 1, p, 2600, AT.pousa[0], 0.45, true);
  M.s('stone_fall', 0.7 * f, 1.15, 0.07, 1, p, 1500, 1, 0.5, true);
}

// o que soa de vez em quando nas salas do capítulo (`Ambience.raros`, chaves que começam com 'c5')
let goles = 0;
let ferros = 0;
let gotas = 0;
export function lugar5(M: Mesa, key: string, v: number, pan: number) {
  const p = lado(pan, 0.7);
  if (key === 'c5gole') {
    // (s4, «A água demora a cair.») o fio engrossa um instante: um gole passa pela quina da borda, e só 2,2 s depois (24 m de queda) ele bate no lago,
    // desfeito em gotas, longe e com a volta das paredes. Três alturas, em rodízio
    const r = [1, 0.92, 1.07][goles++ % 3];
    M.s('c5_longe', 0.45 * v, r, 0, 0.2, p, 0, ...AT.gole);
    M.s('c5_longe', 0.42 * v, r, 2.24, 1, p * 0.6, 0, ...AT.lago, true);
    return;
  }
  if (key === 'c5ferro') {
    // (s5) o ferro parado: uma chapa que range com o próprio peso; dois estalos de ferro frio; uns elos que se acomodam. Nunca a máquina (`A_TOA`: nem perto de um gesto)
    const k = ferros++ % 3;
    if (k === 0) M.s('c5_balanca', 0.13 * v, 0.62, 0, 0.9, p, 1300, ...AT.range);
    else if (k === 1) for (const [t, g, r] of [[0, 1, 0.8], [0.42, 0.5, 0.7]]) M.s('c5_bola', 0.13 * g * v, r, t, 0.9, p, 2600, AT.barra[0], 0.11);
    else M.s('scale_settle', 0.2 * v, 0.78, 0, 0.9, p, 1900, 0.62, 0.9);
    return;
  }
  if (key === 'c5gota') {
    // (s6) uma gota grande em água funda, do outro lado da pedra: nunca no lago, que não tem uma onda
    const k = gotas++ % 3;
    M.s('drip2', 0.14 * v, [0.58, 0.52, 0.63][k], 0, 1.3, p, 1500, [0, 1.4, 0.7][k], 0.95, true);
    return;
  }
  if (key === 'c5porta') {
    // (s6) a porta do sul, aberta por quem está do outro lado (3,2 s): o ferrolho dele, a laje subindo, só o corpo da pedra, e o assentar. Sem o violoncelo: não foi a Casa
    M.musica(0.65, 3, 2);
    M.abre(3.4);
    M.s('latch_open', 0.24 * v, 0.55, 0, 0.9, p, 1100);
    M.t('roll', 0.24 * v, 0.72, 0.3, 0.6, p, 520, 0.4, 2.85);
    M.s('c4_pedra', 0.26 * v, 0.66, 3.05, 0.8, p, 1100);
    M.s('boom', 0.06 * v, 0.85, 3.15, 0.8, p, 320);
  }
}
