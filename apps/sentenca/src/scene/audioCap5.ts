// OS SONS DO CAPÍTULO 5, O DESLIZAR (sonoplasta; docs/cap5/som.md): as misturas, no motor de som (audio.ts), das gravações do capítulo (c5_*.mp3;
// tools/build_audio.py, 22ª a 24ª e 26ª a 31ª levas; créditos em public/audio/CREDITS.txt) com as que o jogo já tinha.
//  · `deslizar` = o gesto e a cadeia (engine/entao.ts chama `sfx.entao`); os dois laços (o dado correndo, a luz correndo) moram em audio.ts, `entaoTick`;
//  · `cap5` = o que as salas fazem: ctx.sfx('cap5', chave, onde).
// Pedra lisa e molhada: nada aqui raspa. E o som diz QUANDO e DE QUE LADO uma peça aconteceu, nunca se era a hora dela.
import { C4_AT, type Mesa } from './audioCap4';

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
  argola: [0, 0.36], solta: [0.4, 0.4], chega: [0.85, 0.45], letra: [1.35, 0.19], morre: [1.6, 1.12], pequena: [2.8, 0.7], // c5_lamparina
  passa: [0, 0.36], bate: [0.5, 0.42], treme: [1.05, 0.28], sai: [1.4, 0.2], vao: [1.7, 1.55], // c5_baque
  dente1: [0, 0.16], dente2: [0.22, 0.16], queda: [0.45, 0.5], trava: [1.1, 0.4], nicho: [1.6, 2.0], // c5_relogio
  forte: [0, 1.5], fraco: [1.8, 0.9], // c5_correntes
  pedrinhas: [2.25, 0.6], tear: [2.95, 0.5], pano: [3.5, 0.55], cuia: [4.15, 0.38], // c5_gente (os passos, antes: `anda11`)
  no: [0, 0.3], fresta: [0.35, 0.56], fundo: [0.95, 0.8], // c5_descida
  senta: [0, 0.7], onda: [0.8, 0.95], entra: [1.85, 2.5], // c5_lago
  lenha: [0, 0.95], fogo: [1.05, 1.45], cinza: [2.6, 1.3], volta: [4, 1.75], // c5_cinza
} as const satisfies Record<string, readonly [number, number]>;

// 'pousa' = o dado assenta numa peça (o começo do rastro); 'sai' = o empurrão pega; 'para' = ele chega; 'nao' = o empurrão não sai; 'apaga' = o rastro
// some. A cadeia: 'parte' = uma peça aconteceu e a luz sai dela; 'passa' = a luz passa por um marco; 'chega' = a luz chega a uma peça e ela acontece
export type EntaoSom = 'pousa' | 'sai' | 'para' | 'nao' | 'parte' | 'passa' | 'chega' | 'apaga' | 'labio' | 'plataforma'; // (as duas últimas, só nas calhas da gema 4)

const chegadas = new WeakMap<Mesa, number[]>(); // (quando a luz chegou, nas últimas chegadas; por mesa: a gravação das faixas de demonstração abre uma por trecho)
const lado = (pan: number, k: number) => Math.max(-1, Math.min(1, pan)) * k;

// `r` = que rastro: 0 = o do dado, 1 = o que o eco segura. Cada um tem a nota dele (Lá e Mi, uma quarta abaixo), sempre a mesma: dois que correm juntos se
// separam pelo ouvido, e a altura não sobe nem desce com a ordem (não diz se vai bem)
// (s9) O RELÓGIO: os dentes dos últimos 12 s. Com ele andando a luz chega a um tambor até três vezes por segundo: a nota dela vai para o fundo e quem conta é o dente
const relogio = new WeakMap<Mesa, number[]>();
function batidas(M: Mesa): number[] {
  let R = relogio.get(M);
  if (!R) relogio.set(M, (R = []));
  while (R.length && M.now - R[0] > 12) R.shift();
  return R;
}
const noRelogio = (M: Mesa) => {
  const R = batidas(M);
  return R.length && M.now - R[R.length - 1] < 4 ? 1 - 0.7 * Math.min(1, R.length / 10) : 1;
};

export function deslizar(M: Mesa, ev: EntaoSom, pan: number, r: number) {
  const p = lado(pan, 0.7);
  // (cap. 6, s10) os rastros DA CASA (2 = o do leste, 3 = o do oeste) correm sozinhos a cada 12 s: sem harpa e sem celesta, só a pedra da placa que recebe a luz, cada rastro na sua altura
  if (r > 1) {
    if (ev === 'chega') M.t('c5_chega', 0.15, r > 2 ? 0.56 : 0.75, 0, 0.25, lado(pan, 0.85), 2400, ...AT.peca);
    if (ev === 'passa') M.t('c5_chega', 0.07, r > 2 ? 0.63 : 0.84, 0, 0.3, lado(pan, 0.85), 2400, ...AT.marco);
    return;
  }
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
    case 'labio': // (gema 4) a quina do dado na borda da calha
      M.s('c4_pedra', 0.13, 1.9, 0, 0.2, p, 2600, 0.1, 0.16);
      return;
    case 'plataforma': // (gema 4) a parada de sempre, e a plataforma de pedra, oca, que o recebe
      M.t('c5_dado', 0.85, 1, 0, 0.25, p, 0, ...AT.paraDado);
      M.s('c4_pedra', 0.3, 0.72, 0.01, 0.4, p, 700);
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
      M.t('c5_chega', 0.14 * noRelogio(M), r ? 0.84 : 1, 0, 0.3, lado(pan, 0.85), 0, ...AT.marco);
      return;
    case 'chega': {
      const q = lado(pan, 0.85);
      let recentes = chegadas.get(M);
      if (!recentes) chegadas.set(M, (recentes = []));
      // (um laço de peças bate sem parar: depois de meia dúzia de chegadas em 12 s, elas vão para o fundo)
      while (recentes.length && M.now - recentes[0] > 12) recentes.shift();
      // (três no mesmo instante, os cachos da s3: do terceiro em diante, só um resto; os picos somavam 6 dB e a luz soava mais forte que as pedras)
      const tres = recentes.length > 1 && M.now - recentes[recentes.length - 2] < 0.04 ? 0.3 : 1;
      const g = tres * noRelogio(M) * (1 - 0.45 * Math.max(0, Math.min(1, (recentes.length - 6) / 8)));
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
// (s7) as palavras que a luz lê: até trinta numa corrida. Depois da primeira pedra elas vão para o fundo
const lidas = new WeakMap<Mesa, number[]>();
// (s8) as pedras do chão polido: a leve, a grande, a da porta. A mesma gravação, mais grave e mais forte com o tamanho
const PEDRA = { r: [1.12, 0.84, 0.72], v: [0.5, 0.64, 0.72] } as const;
// OS LAÇOS DAS SALAS 7, 8, 10, 12, 13 E 16, chamados a cada quadro enquanto a coisa corre (audio.ts, `corrida`): [laço, volume, altura, até quantos Hz]
export const CORRE5: Record<string, readonly ['trilho' | 'polida' | 'assento' | 'calha' | 'calhaL' | 'ressoa' | 'corpo' | 'rego' | 'ar' | 'orbe' | 'elev', number, number, number]> = {
  trilho: ['trilho', 0.17, 1, 4200], // (s7) a lamparina
  trilhoP: ['trilho', 0.1, 1.28, 3600], // a pequena, do achado de IR
  polida0: ['polida', 0.42, 1.15, 2600], // (s8) a pedra leve
  polida1: ['polida', 0.55, 0.86, 1900], // a grande
  polida2: ['polida', 0.6, 0.74, 1700], // a da porta
  c5assento: ['assento', 0.16, 1, 2400], // (s10) o Escrivão desliza sentado: `v` = a velocidade dele
  calha: ['calha', 0.3, 1, 4200], // (s12) o dado na calha: `v` = quão perto
  calhaL: ['calhaL', 0.36, 0.86, 2400], // o mesmo, longe, no eco do abismo
  ressoa: ['ressoa', 0.5, 0.42, 420], // e a rocha que responde, mais a cada braseiro
  corpo13: ['corpo', 0.3, 0.84, 1700], // (s13) o jogador escorrega: `v` = a velocidade (1 = a calha solta); na curva, o corpo pesa para fora
  rego13: ['rego', 0.42, 1.06, 2600], // a água que ele empurra: mais na curva e perto da queda
  ar13: ['ar', 0.3, 1.2, 1300], // o ar no ouvido
  orbe16: ['orbe', 0.1, 1.3, 4200], // (s16) a luz que lê as placas
  elev16: ['elev', 0.42, 0.78, 1000], // o elevador de pedra: os ferros
  elevPedra16: ['polida', 0.3, 0.56, 620], // e a laje correndo no poço
  // (a gema 4, em «O Fogo que Corre») o dado na calha de pedra: a gravação da calha da s12, sem o abismo. Descendo ele vai leve; subindo, mais grave e abafado
  desce17: ['calha', 0.32, 1.04, 3200],
  sobe17: ['calha', 0.35, 0.8, 1900],
  contra16: ['trilho', 0.3, 0.52, 1500], // (s16) o contrapeso passando pela pedra do elevador: ferro na calha dele
  // (cap. 6, s5: o elevador da cidade, docs/cap6/som.md; rooms/c6som.ts os chama) as correntes, a laje e o contrapeso que cruza: mais fundos e escuros que os da s16
  c6ferro: ['elev', 0.24, 0.68, 1150],
  c6laje: ['polida', 0.2, 0.48, 520],
  c6contra: ['trilho', 0.2, 0.44, 1200],
  ele13: ['assento', 0.3, 0.92, 2000], // o Escrivão, na frente: o mesmo pano da s10. `v` = perto e depressa
};
// os sons que param os laços na hora: a que bateu tem de calar antes de a outra sair
export const PARA5 = /^(passa|para|chega|vao)/;
// (s6) a folha correndo, para calar se a cena é pulada
const folhas = new WeakMap<Mesa, ReturnType<Mesa['t']>>();

const pisadas = new WeakMap<Mesa, { t: number; i: string }[]>();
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
  // ── (s7, «Boca Seca») A LAMPARINA E AS PEDRAS QUE SÃO FRASES. Seco: ferro, corrente, brasa e pó; nenhuma água. Nada diz se a frase serve nem por que a luz morreu ──
  switch (key) {
    case 'argola': // quem bate na porta (aqui a argola solta a lamparina; na s8, a pedra da porta treme com ela)
      M.t('c5_lamparina', 0.5 * v, 1, 0, 0.4, p, 0, ...AT.argola);
      return;
    case 'solta': // a trava do trilho solta o gancho, um nada depois da argola
      M.t('c5_lamparina', 0.42 * v, 1, 0.16, 0.3, p, 0, ...AT.solta);
      return;
    case 'chega': // a roda no batente, e a alça que ainda balança
      M.t('c5_lamparina', 0.5 * v, 1, 0, 0.3, p, 0, ...AT.chega);
      return;
    case 'letra0': // uma palavra lida: a mesma brasa para todas; só a primeira de cada linha é um pouco mais forte (PEGAR, ENTÃO): ouve-se ler
    case 'letra1': {
      let L = lidas.get(M);
      if (!L) lidas.set(M, (L = []));
      while (L.length && M.now - L[0] > 14) L.shift();
      const g = (key === 'letra0' ? 1 : 0.66) * (1 - 0.35 * Math.min(1, Math.max(0, L.length - 6) / 6));
      L.push(M.now);
      M.t('c5_lamparina', 0.4 * v * g, 1, 0, 0.18, p, 0, ...AT.letra);
      return;
    }
    case 'laje': // a pedra sobe na corrente (1,2 s) e para no alto
      M.musica(0.7, 1.4, 1.4);
      M.abre(2);
      M.s('c5_laje', 0.62 * v, 1, 0, 0.35, p);
      return;
    case 'morre': // a luz morre (0,9 s, o tempo do desenho): sempre a mesma, por qualquer razão
      M.musica(0.6, 1.2, 1.6);
      M.abre(1.4);
      M.t('c5_lamparina', 0.62 * v, 1, 0, 0.35, p, 0, ...AT.morre);
      return;
    case 'pequena': // (o achado) a luz de lá se apaga, sem ferro: não é um erro; e a chama nova pega no lugar dela
      M.t('c5_lamparina', 0.4 * v, 1.1, 0, 0.35, p, 0, ...AT.pequena);
      return;
    case 'pega':
      M.s('ignite_small', 0.15 * v, 1.5, 0, 0.3, p, 4600, 0, 0.5);
      return;
    // ── (s8, «Com Licença») AS PEDRAS NO CHÃO POLIDO. Escorregam (o laço, `CORRE5`), nunca raspam. O baque que passa e o que para são sons diferentes ──
    case 'vao': // a pedra da porta assenta uma casa para o leste, a soleira sobe, o ar do corredor entra; e o violoncelo de toda porta que a Casa abre
      M.musica(0.65, 1.6, 1.6);
      M.abre(2);
      M.t('c5_baque', 0.95 * v, 1, 0, 0.4, p, 0, ...AT.vao);
      M.n('cello', 36, 0.1, 0.42, { verb: 0.8 });
      return;
    // ── (s9, «Bem Encerado») O RELÓGIO. Todo dente soa igual, e toda queda também: nada diz se um número está certo ──
    case 'alavancaRelogio': // a alavanca de sempre, e a trava do relógio que ela solta
      M.s('c5_alavanca', 0.62 * v, 1, 0, 0.3, p);
      M.t('c5_relogio', 0.6 * v, 1, 0.36, 0.25, p, 0, ...AT.trava);
      return;
    case 'alavancaSobe': // e sobe sozinha, quando ele para sem nada a recusar
      M.s('c5_alavanca', 0.28 * v, 1.12, 0, 0.3, p, 2600);
      return;
    case 'lajeNicho': // a laje polida desce para dentro do chão (1,6 s) e assenta. Lisa: sem corrente, sem água
      M.musica(0.65, 2, 1.6);
      M.abre(2.2);
      M.t('c5_relogio', 0.8 * v, 1, 0, 0.3, p, 0, ...AT.nicho);
      return;
  }
  switch (key) {
    // ── (s11, «Casa Cheia») OS ECOS COMO PEÇA. Nada diz quem falta, nem que pedra está errada ──
    case 'le11': // a pedra se lê: a chama pequena pega em cima dela. Sempre a mesma, tenha alguém ali ou não
      M.s('ignite_small', 0.25 * v, 1.15, 0, 0.3, p, 3000, 0, 0.6);
      M.t('c5_lamparina', 0.26 * v, 0.8, 0, 0.3, p, 0, ...AT.letra);
      return;
    case 'maos': // as mãos na porta, cinco, quase juntas, antes de a pedra ceder
      [0, 0.07, 0.12, 0.2, 0.25].forEach((t, i) => M.t('c5_gente', (0.42 - 0.03 * i) * v, 0.72 + 0.05 * i, t, 0.3, p + 0.06 * (i - 2), 1100, 0.44 * i, 0.2));
      M.s('c4_pano', 0.2 * v, 0.8, 0.08, 0.25, p, 1800, 1.0, 0.9);
      return;
    case 'foi': // um deles se desfaz em pó (o mesmo pano e a mesma areia do passo, soltos)
      M.s('erase', 0.09 * v, 0.62, 0, 0.6, p, 1900, 0.1, 0.9);
      return;
    // ── (s12, «Lugar na Janela») A DESCIDA. Os laços são de cada quadro (`calha`, `calhaL`, `ressoa`) ──
    case 'lousa': // uma casa da lousa vira: dois toques de giz, os mesmos para as duas palavras
      M.s('chalk1', 0.3 * v, 0.84, 0, 0.2, p, 2900, 0.3, 0.085);
      M.s('chalk1', 0.22 * v, 0.9, 0.09, 0.2, p, 2900, 0.3, 0.085);
      return;
    case 'fresta': // a pedra que tapa a saída sobe (0,4 s)
      M.t('c5_descida', 0.5 * v, 1, 0, 0.3, p, 0, ...AT.fresta);
      return;
    case 'frestaFecha':
      M.t('c5_descida', 0.3 * v, 0.86, 0.1, 0.3, p, 1800, AT.fresta[0] + 0.18, 0.36);
      return;
    case 'larga': // o dado sai da mão para a calha grande: a música e o lugar abrem espaço até ele parar lá embaixo
      M.musica(0.3, 20.5, 3);
      M.abre(20.5);
      M.t('c5_descida', 0.42 * v, 1.15, 0, 0.3, p, 0, ...AT.no);
      return;
    case 'largaP': // na pequena
      M.t('c5_descida', 0.42 * v, 1.15, 0, 0.3, p, 0, ...AT.no);
      return;
    case 'no': // a quina da bifurcação: a mesma, por cima ou por baixo
      M.t('c5_descida', 0.5 * v, 1, 0, 0.3, p, 0, ...AT.no);
      return;
    case 'noL': // lá no abismo
      M.s('c5_descida', 0.24 * v, 0.88, 0.04, 0.9, p, 1500, AT.no[0], 0.3, true);
      return;
    case 'paraP': // ele cai no braseiro da calha pequena
      M.t('c5_descida', 0.34 * v, 1.2, 0, 0.3, p, 0, AT.fundo[0], 0.3);
      return;
    case 'paraL': // e para no fundo do abismo
      M.s('c5_descida', 0.42 * v, 0.8, 0.05, 1, p, 1300, ...AT.fundo, true);
      return;
    case 'tomba': // da calha pequena partida, ao chão da sala: dois quiques (0 e 0,35 s, o tempo do desenho)
      M.s('bounce2', 0.4 * v, 0.9, 0, 0.25, p, 4200);
      M.s('bounce4', 0.2 * v, 1, 0.35, 0.25, p, 3600);
      return;
    case 'vaozinho': // o vão da folha: a laje lisa da s9, mais depressa (1,2 s)
      M.musica(0.6, 2, 1.6);
      M.abre(1.8);
      M.t('c5_relogio', 0.7 * v, 1.33, 0, 0.35, p, 0, AT.nicho[0], 1.5);
      return;
    case 'boca': // a pedra da boca do tobogã sobe (2,2 s) e o ar do abismo passa por ela; por cima do som de porta, que toca junto
      M.t('c5_relogio', 0.7 * v, 0.73, 0, 0.5, p, 0, AT.nicho[0], 1.62);
      M.s('gust', 0.3 * v, 0.62, 0.5, 0.5, p, 900);
      return;
  }
  switch (key) {
    // ── (s13, «Frio na Barriga») A DESCIDA. Os laços são de cada quadro (`corpo13`, `rego13`, `ar13`, `ele13`); aqui, o que acontece uma vez ──
    case 'senta13': // o fundo da calha o leva: ele cai sentado, e a música abre espaço até o lago
      M.musica(0.45, 24, 4);
      M.t('c5_lago', 0.5 * v, 1, 0, 0.25, p, 0, ...AT.senta);
      return;
    case 'sobe13': // ele se agarra à beirada e sobe: pano, a sola na pedra; a música volta
      M.musica(0.4, 0.4, 2);
      M.s('c4_pano', 0.24 * v, 0.9, 0, 0.2, p, 2200, 1.0, 0.7);
      M.s('step_wet_l', 0.3 * v, 0.86, 0.32, 0.25, p, 2600);
      return;
    case 'curva13': // na curva a água sobe a parede e cai de volta
      M.t('c5_lago', 0.3 * v, 0.95, 0, 0.3, p, 0, ...AT.onda);
      return;
    case 'lago13': // o corpo entra na água rasa e para
      M.musica(0.4, 1.4, 4);
      M.abre(2);
      M.t('c5_lago', 0.46 * v, 1, 0, 0.5, p, 0, ...AT.entra);
      return;
    case 'eleSenta13': // o Escrivão se senta na calha
      M.s('c4_pano', 0.3 * v, 0.8, 0.05, 0.4, p, 2000, 1.0, 0.8);
      M.t('c5_lago', 0.24 * v, 0.9, 0.42, 0.4, p, 1300, ...AT.senta);
      return;
    // O CONTADOR, sempre em giz surdo: batidas e pó, nenhum traço que arranhe
    case 'conta13': // ele se faz na parede (1,2 s), e os três pontos da cabeça
      [0.02, 0.17, 0.3, 0.46, 0.58, 0.75, 0.9].forEach((t, i) => M.s('chalk1', (i % 2 ? 0.2 : 0.28) * v, [0.8, 0.88, 0.76][i % 3], t, 0.4, p, 2300, 0.3, 0.085));
      [1.14, 1.2, 1.26].forEach((t) => M.s('chalk1', 0.28 * v, 0.95, t, 0.4, p, 2600, 0.3, 0.07));
      return;
    case 'corta13': // um risco corta os três: um toque só, cheio; o pó cai; e o anel se fecha no lugar deles
      M.s('chalk1', 0.44 * v, 0.6, 0, 0.45, p, 1800, 0.3, 0.13);
      M.s('erase', 0.14 * v, 0.62, 0.34, 0.5, p, 1700, 0.1, 0.8);
      M.s('chalk1', 0.2 * v, 0.8, 0.44, 0.4, p, 2300, 0.3, 0.085);
      M.s('chalk1', 0.26 * v, 0.72, 0.72, 0.45, p, 2300, 0.3, 0.1);
      return;
    case 'risco13': // o corpo se deita e corre na parede, atrás do Escrivão: o giz corrido da s10, sem pulso nenhum, e some com ele
      M.t('pro_giz', 0.23 * v, 0.62, 0, 0.5, p, 1200, 0.7, 1.55);
      M.s('pro_giz', 0.19 * v, 0.6, 1.45, 0.6, p * 0.5, 1000, 2.45, 2);
      M.s('erase', 0.06 * v, 0.55, 2.6, 0.6, 0, 1500, 0.1, 1.2);
      return;
    case 'punho13': // o punho da tranca: a argola levanta e bate. O mesmo, abra ou não (quem responde é a Casa)
      M.t('c5_lamparina', 0.34 * v, 0.86, 0, 0.3, p, 0, ...AT.argola);
      return;
    case 'nicho13': // e, se abriu, a laje do nicho desce por baixo do som de segredo (1,8 s)
      M.t('c5_relogio', 0.4 * v, 0.95, 0, 0.35, p, 1200, AT.nicho[0], 1.8);
      return;
    // ── (s14, «Terra Firme») O FOGO QUE JÁ PASSOU. Todas as fogueiras pegam igual, e se apagam igual. A pedra é que muda: o som é do chão em que ela caiu ──
    case 'desfaz14': // antes de o fogo correr, tudo volta (1,8 s): as correntes recolhem as pedras, o pó sobe, as achas se juntam
      M.musica(0.5, 2, 2);
      M.abre(2.2);
      M.t('chain_run', 0.2 * v, 0.8, 0.05, 0.35, p, 2400, 1.2, 1.6);
      M.t('c5_cinza', 0.6 * v, 1, 0, 0.3, p, 0, ...AT.volta);
      return;
    case 'pira14': // a luz chega ao anel FOGO: a pira grande
      M.s('ignite', 0.5 * v, 0.84, 0, 0.35, p, 5000);
      return;
    case 'acende14': // uma fogueira pega: a de duas achas e a de três soam igual
      M.musica(0.6, 1.2, 1.6);
      M.s('ignite', 0.5 * v, 1, 0, 0.3, p);
      M.s('crackle', 0.16 * v, 0.9, 0.35, 0.2, p, 4200, 0.6, 1.4);
      return;
    case 'apaga14': // e, no tempo dela, acaba sozinha: a chama encolhe, sem golpe nenhum
      M.s('burnout', 0.26 * v, 0.8, 0, 0.3, p, 2000);
      return;
    case 'corda14': // a corda arrebenta, e a corrente da pedra dela corre
      M.s('rope_snap', 0.46 * v, 0.9, 0, 0.3, p, 5000);
      M.s('chain_run', 0.16 * v, 1.1, 0.04, 0.3, p, 3200, 2.8, 0.5);
      return;
    case 'naLenha14':
      M.abre(1.2);
      M.t('c5_cinza', 0.56 * v, 1, 0, 0.3, p, 0, ...AT.lenha);
      return;
    case 'noFogo14':
      M.abre(1.6);
      M.t('c5_cinza', 0.6 * v, 1, 0, 0.3, p, 0, ...AT.fogo);
      return;
    case 'naCinza14':
      M.abre(1.4);
      M.t('c5_cinza', 0.78 * v, 1, 0, 0.3, p, 0, ...AT.cinza);
      return;
    case 'naPedra14': // em cima de outra pedra: a pedra na pedra de sempre (s5 do capítulo 1)
      M.abre(1);
      M.s('stone_fall', 0.95 * v, 1.05, 0, 0.3, p, 3600, 1, 0.8);
      return;
    case 'palavra14': // (o achado) a palavra FOGO acende na pedra: luz, ainda nenhum fogo
      M.t('c5_lamparina', 0.3 * v, 0.72, 0, 0.35, p, 0, ...AT.letra);
      M.n('orchestral_harp', 57, 0.02, 0.13 * v, { fadeIn: 0.004, hold: 0.7, fadeOut: 1.1, verb: 0.4, pan: p });
      M.n('voice_oohs', 57, 0.05, 0.05 * v, { fadeIn: 0.35, hold: 0.4, fadeOut: 0.7, verb: 0.5, pan: p });
      return;
    case 'fogo14': // e só então o fogo pega, na tigela em cima dela
      M.s('ignite_small', 0.5 * v, 0.92, 0, 0.3, p, 0, 0, 0.9);
      return;
  }
  switch (key) {
    // ── (s15, «Pé Ante Pé») A SALA MAIS CALADA. O som conta em que mundo a pedra andou, que é o que se vê; nada diz se a linha está certa ──
    case 'fundo15': // a mesma Troca, no reflexo: as duas pedras assentam outra vez, atrasadas, debaixo da água (`Sfx.troca` já soou em cima)
      M.s('c4_troca', 0.44 * v, 0.67, 0.72, 1, p, 560, C4_AT.poe[0], C4_AT.poe[1] / 0.67, true);
      M.s('c4_troca', 0.38 * v, 0.89, 0.86, 1, p * 0.5, 640, C4_AT.poe[0], C4_AT.poe[1] / 0.89, true);
      return;
    case 'dado15': // o dado entra no palmo de água, por cima do quique dele
      M.s('step_raso_l', 0.72 * v, 1.2, 0.02, 0.6, p, 3000);
      return;
    case 'estrelas15': // a constelação se fecha: as quatro pontas, e a do meio, lá embaixo
      [81, 88, 85, 93].forEach((m, i) => M.n('celesta', m, 0.13 * i, 0.1 * v, { fadeIn: 0.004, fadeOut: 1.2, verb: 0.9, pan: [-0.4, 0.4, -0.2, 0.2][i] }));
      M.n('orchestral_harp', 57, 0.62, 0.14 * v, { fadeIn: 0.004, hold: 0.8, fadeOut: 1.4, verb: 0.8 });
      return;
    // ── (s16, «Nó na Garganta») O DADO É A PALAVRA. Cada palavra faz a porta se mexer, e é isso que se ouve; a que não muda nada só acende a placa ──
    case 'placa16': // o dado para na placa lisa, e a palavra fica nela: igual para as cinco faces
      M.s('c4_pedra', 0.2 * v, 0.76, 0, 0.3, p, 900);
      M.t('c5_lamparina', 0.42 * v, 0.84, 0.05, 0.3, p, 0, ...AT.letra);
      return;
    case 'solta16': // a alavanca solta a luz no sulco
      M.s('ignite_small', 0.16 * v, 1.5, 0.34, 0.4, p, 3600, 0, 0.5);
      return;
    case 'le16': // a luz lê uma placa
      M.t('c5_lamparina', 0.4 * v, 1, 0, 0.25, p, 0, ...AT.letra);
      return;
    case 'denovo16': // e em DE NOVO ela volta ao começo da fila: a mesma brasa, e o eco dela
      M.t('c5_lamparina', 0.4 * v, 1, 0, 0.25, p, 0, ...AT.letra);
      M.s('c5_lamparina', 0.26 * v, 0.96, 0.2, 0.9, p * 0.4, 1400, ...AT.letra, true);
      return;
    case 'chama16': // mais uma chama na linha da vez: a 1ª e a 5ª soam iguais
      M.s('ignite_small', 0.3 * v, 1.12, 0, 0.4, p, 4200, 0, 0.45);
      return;
    case 'apagam16': // a linha volta a nenhuma
      M.s('burnout', 0.24 * v, 1.35, 0, 0.45, p, 2600, 0.2, 0.6);
      return;
    case 'troca16': // as chamas de duas linhas trocam de lugar: dois sopros que se cruzam, nas duas alturas da Troca
      M.s('ignite_small', 0.24 * v, 1.3, 0, 0.4, p - 0.25, 3800, 0, 0.4);
      M.s('ignite_small', 0.24 * v, 0.92, 0.09, 0.4, p + 0.25, 3000, 0, 0.45);
      return;
    case 'iguala16': // a linha fica como a de cima: um sopro só, largo, e o baque leve do que se nivela
      M.s('ignite_small', 0.32 * v, 0.76, 0, 0.45, p, 2600, 0, 0.5);
      M.s('c4_pedra', 0.1 * v, 0.7, 0.04, 0.4, p, 600);
      return;
    case 'barra16': // a barra da linha da vez desce um dente
      M.t('c5_ferro', 0.42 * v, 1.2, 0, 0.4, p, 3200, ...AT.tecla);
      return;
    case 'chega16': // a luz chega à porta: acabou de ler. O que a Casa acha vem depois
      M.t('c5_chega', 0.26 * v, 0.84, 0.6, 0.5, p, 0, ...AT.peca);
      return;
    case 'laje16': // a porta das cinco linhas desce inteira para dentro do chão (2,4 s): pedra lisa e muito peso; e o violoncelo de toda porta que a Casa abre
      M.musica(0.5, 2.8, 2.4);
      M.abre(3);
      M.t('c5_relogio', 0.95 * v, 0.74, 0, 0.6, p, 0, AT.nicho[0], 2.5);
      M.t('roll', 0.3 * v, 0.6, 0.1, 0.6, p, 380, 0.4, 2.2);
      M.s('boom', 0.3 * v, 0.8, 2.3, 0.8, p, 380);
      M.n('cello', 36, 0.1, 0.4, { verb: 0.8 });
      M.n('cello', 43, 2.3, 0.22, { verb: 0.9 });
      return;
    case 'elevSai16': // a laje do elevador acorda debaixo dele
      M.musica(0.45, 13, 4);
      M.abre(2);
      M.s('lift_start', 0.36 * v, 0.84, 0, 0.5, p);
      return;
    case 'elevPara16': // e assenta (do baque do `lift_stop` em diante)
      M.musica(0.45, 0.6, 3);
      M.abre(1.6);
      M.t('lift_stop', 0.7 * v, 0.86, 0, 0.5, p, 0, 0.78, 1.5);
      M.s('boom', 0.16 * v, 0.8, 0.02, 0.6, p, 300);
      return;
    case 'cruza16': // no meio do poço, o contrapeso cruza com a pedra: a corrente dele estremece
      M.t('c5_correntes', 0.24 * v, 0.8, 0, 0.5, p, 2600, ...AT.fraco);
      return;
    // ── (a gema 4) os nove ardendo juntos: o ar todo da sala pega de uma vez, largo e baixo; e só então a pedra do nicho corre
    case 'nove17':
      M.musica(0.55, 2.2, 2);
      M.s('ignite', 0.3 * v, 0.62, 0, 0.6, p * 0.3, 1500);
      M.s('ignite', 0.22 * v, 0.78, 0.14, 0.6, -0.4, 1900);
      return;
    case 'corredor16': // lá em cima, antes de ele chegar, a laje do corredor se recolhe na parede (1,3 s)
      M.t('roll', 0.34 * v, 0.7, 0, 0.7, p, 480, 0.4, 1.25);
      M.s('c4_pedra', 0.3 * v, 0.64, 1.2, 0.8, p, 1000);
      return;
  }
  // (s12) UM BRASEIRO PEGA FOGO LÁ EMBAIXO, o 1º, o 2º, o 3º, o 4º (a ordem em que ELE os acende, não qual é): o sopro da chama, longe, e o abismo responde com uma voz a mais.
  // Lá, depois Mi por cima, depois Lá e Dó, depois o acorde inteiro com o coro e um sino: ouve-se a descida crescer; não resolve (quem resolve é a porta)
  const f = /^pega([1-4])$/.exec(key);
  if (f) {
    const n = +f[1];
    M.s('ignite', (0.3 + 0.05 * n) * v, 0.8, 0.05, 1, p, 1500, 0, 0, true);
    M.s('boom', (0.05 + 0.03 * n) * v, 0.9, 0.05, 0.8, p, 260);
    const o = (h: number, w = 0.8) => ({ fadeIn: 0.25, hold: h, fadeOut: 1.4, verb: w, pan: p * 0.4 });
    M.n('cello', 45, 0.1, 0.1 + 0.012 * n, o(1.2));
    if (n > 1) M.n('contrabass', 33, 0.1, 0.1, o(1.2)), M.n('cello', 52, 0.14, 0.09, o(1.2));
    if (n > 2) M.n('string_ensemble_1', 57, 0.18, 0.075, o(1.3)), M.n('string_ensemble_1', 60, 0.18, 0.07, o(1.3));
    if (n > 3) {
      M.n('choir_aahs', 64, 0.2, 0.085, o(1.5, 1)), M.n('choir_aahs', 69, 0.2, 0.07, o(1.5, 1));
      M.n('tubular_bells', 69, 0.06, 0.09, { fadeIn: 0.003, hold: 1.6, fadeOut: 1.3, verb: 1, pan: p * 0.4 });
    }
    return;
  }
  // (s11) O PASSO DE UM ECO: a pessoa (0 a 4) e o pé (0, 1), sempre os mesmos dois de cada uma. Se outro acabou de pisar, este some por baixo (dois pés no mesmo instante são um só), e quanto
  // mais gente anda, mais baixo cada um: cinco soam como um grupo, não como um tropel
  const a = /^anda([0-4])([01])$/.exec(key);
  if (a) {
    let P = pisadas.get(M);
    if (!P) pisadas.set(M, (P = []));
    while (P.length && M.now - P[0].t > 0.7) P.shift();
    if (P.length && M.now - P[P.length - 1].t < 0.05) return;
    const quem = new Set(P.map((q) => q.i)).add(a[1]).size;
    P.push({ t: M.now, i: a[1] });
    M.t('c5_gente', (0.25 * v) / Math.sqrt(quem), 1, 0, 0.3, lado(pan, 0.8), 600 + 2000 * Math.min(1, v), 0.44 * +a[1] + 0.22 * +a[2], 0.2);
    return;
  }
  // o dente e a queda; o último algarismo é o tambor (A, B, C, D). Cada um tem a altura dele, sempre a mesma, como quatro peças de tamanhos diferentes: A e D, que
  // se alternam na volta, fazem o tique e o toque de um relógio. O trinco assenta um nada depois de a luz chegar
  const d = /^(dente|cai)([0-3])$/.exec(key);
  if (d) {
    const R = batidas(M);
    const [g, atraso] = junta(M, 'dente'); // (na recusa os quatro rolam juntos)
    if (v >= 0.6) R.push(M.now);
    const r = [1, 1.08, 0.93, 0.86][+d[2]];
    if (d[1] === 'cai') M.t('c5_relogio', 0.33 * v * g, r, 0.03 + atraso, 0.25, lado(pan, 0.7), 0, AT.queda[0], AT.queda[1] / r);
    else M.t('c5_relogio', 0.5 * v * g * (1 - 0.35 * Math.max(0, Math.min(1, (R.length - 8) / 16))), r, 0.03 + atraso, 0.15, lado(pan, 0.7), 0, AT[R.length % 2 ? 'dente1' : 'dente2'][0], 0.16 / r);
    return;
  }
  // (o último algarismo é o tamanho: 0 a leve, 1 a grande, 2 a da porta)
  const q = /^(sai|treme|para|passa)([012])([012])?$/.exec(key);
  if (q) {
    const a = +q[2];
    if (q[1] === 'sai') M.t('c5_baque', 0.6 * v, PEDRA.r[a], 0, 0.2, p, 0, ...AT.sai);
    else if (q[1] === 'treme') M.t('c5_baque', (a ? 0.7 : 0.5) * v, [1.15, 0.92, 0.84][a], 0, 0.2, p, 0, ...AT.treme);
    else if (q[1] === 'para') {
      M.abre(0.8);
      M.t('c5_baque', PEDRA.v[a] * v, PEDRA.r[a], 0, 0.35, p, 0, AT.bate[0], AT.bate[1] / PEDRA.r[a]);
    } else {
      // O BAQUE QUE PASSA, a mecânica da sala: a que chega bate (claro, na altura dela) e, 70 ms depois, responde a que sai, na altura DELA
      const b = +(q[3] ?? 0);
      M.abre(0.8);
      M.t('c5_baque', PEDRA.v[a] * 0.95 * v, PEDRA.r[a], 0, 0.3, p, 0, AT.passa[0], AT.passa[1] / PEDRA.r[a]);
      M.t('c5_baque', PEDRA.v[b] * 0.6 * v, PEDRA.r[b] * 0.8, 0.07, 0.3, p, 1800, AT.passa[0], AT.passa[1] / (PEDRA.r[b] * 0.8));
    }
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
let secos = 0;
// (s10) O ESCRIVÃO NO SOFÁ. A leitura é uma só gravação em pedaços de 0,45 s, um por símbolo; cada leitura começa no começo de uma frase dela e segue de onde a outra parou.
// É A VOZ QUE O CAPÍTULO 7 COBRA (c5_murmurio): não trocar
const VOZ = { k: 0, em: -9 };
const GIZ = { k: 0, em: -9, i: 0, curva: -9 };
let mangas = 0;
function murmura(M: Mesa, v: number, p: number, delay = 0) {
  if (M.now + delay - VOZ.em > 1.3) VOZ.k = (Math.ceil(VOZ.k / 3) * 3) % 18;
  VOZ.em = M.now + delay;
  M.abre(delay + 0.7);
  M.t('c5_murmurio', 0.12 * v, 1, delay, 0.12, p, 0, VOZ.k * 0.45, 0.5);
  VOZ.k = (VOZ.k + 1) % 18;
}
export function lugar5(M: Mesa, key: string, v: number, pan: number) {
  const p = lado(pan, 0.7);
  // ── (s11, «Casa Cheia») a gente ocupada: uma coisa por vez, do lugar de cada um. Ninguém fala ──
  switch (key) {
    case 'c5pagina': // quem lê vira a página
      M.s('book_flip1', 0.42 * v, 0.9, 0, 0.3, p, 3200);
      return;
    case 'c5pano11': // quem espera de pé ajeita a roupa
      M.s('c5_gente', 0.42 * v, 0.92, 0, 0.3, p, 2600, ...AT.pano);
      return;
    case 'c5pedrinhas': // quem está curvado põe pedrinhas em fila
      M.t('c5_gente', 0.4 * v, 0.95, 0, 0.35, p, 0, ...AT.pedrinhas);
      return;
    case 'c5tear': // a lançadeira vai e vem duas vezes
      M.t('c5_gente', 0.52 * v, 1, 0, 0.35, p, 0, ...AT.tear);
      M.t('c5_gente', 0.42 * v, 0.95, 0.72, 0.35, p, 0, ...AT.tear);
      return;
    case 'c5cuia': // uma cuia posta no chão
      M.t('c5_gente', 0.36 * v, 1, 0, 0.35, p, 0, ...AT.cuia);
      return;
  }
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
  if (key === 'c5seco') {
    // (s7) a sala seca cede: um fio de pó que escorre da rocha; uma corrente parada que estala; a pedra que assenta, longe. Em rodízio, só com a luz parada
    const k = secos++ % 3;
    if (k === 0) M.s('step_rubble_l', 0.1 * v, 1.9, 0, 0.6, p, 4200), M.s('step_rubble_r', 0.06 * v, 2.2, 0.35, 0.6, p, 4200);
    else if (k === 1) M.s('scale_settle', 0.2 * v, 0.92, 0, 0.7, p, 2400, 0.62, 0.8);
    else M.s('settle', 0.14 * v, 0.85, 0, 0.8, p, 1400);
    return;
  }
  if (key === 'c5forte') {
    // (s9) as duas correntes do canto, que não são da máquina: a que segura a pedra geme, esticada
    M.s('c5_correntes', 0.28 * v, 1, 0, 0.5, p, 1800, ...AT.forte);
    return;
  }
  if (key === 'c5fraco') {
    // e a partida: uns elos soltos no chão, sem peso nenhum
    M.s('c5_correntes', 0.22 * v, 1, 0, 0.4, p, 3600, ...AT.fraco);
    return;
  }
  if (key === 'c5lustra') {
    // (s9, «Alguém cuida disto.») do outro lado da pedra, alguma coisa macia passa no chão, reta e sem parar: chega, vai embora. Não é mão de gente: nenhum vaivém
    const q = M.s('c5_polida', 0.2 * v, 0.5, 0, 0.7, p, 620, 0, 5.8, true);
    if (q) {
      const G = q.g.gain;
      G.cancelScheduledValues(0);
      G.setValueAtTime(0, M.now);
      G.linearRampToValueAtTime(0.2 * v, M.now + 2.6);
      G.linearRampToValueAtTime(0, M.now + 5.8);
    }
    return;
  }
  // ── (s10, «Sofá») O QUARTO MAIS QUIETO: uma voz de boca fechada, giz, pano. Nenhum traço de giz raspa ──
  if (key === 'c5murmura') return murmura(M, v, p);
  if (key === 'c5murmuraEscreve') {
    // escrevendo, ele murmura junto do giz, mais baixo: dois pedaços por símbolo, e um fôlego
    murmura(M, 0.8 * v, p);
    murmura(M, 0.8 * v, p, 0.47);
    return;
  }
  if (key === 'c5gizPonto') {
    // o mesmo giz da pergunta dele no lago (audio.ts, `vozLago`): só bate; de perto, menos sala. A cada três, um toque mais cheio
    if (M.now - GIZ.em > 1.5) GIZ.k = 0;
    GIZ.em = M.now;
    const k = GIZ.k++ % 3;
    M.s('chalk1', [0.24, 0.19, 0.28][k] * v, [0.84, 0.9, 0.7][k], 0, 0.2, p, 2900, 0.3, [0.085, 0.085, 0.13][k]);
    return;
  }
  if (key === 'c5gizCurva') {
    // A PALAVRA QUE A MÃO ESCREVE SOZINHA: o mesmo giz, sem bater nenhuma vez: corre, 0,55 s por letra, duas curvas em cada, uma letra ligada na outra. Escuro: não arranha
    if (M.now - GIZ.curva > 1.6) GIZ.i = 0;
    GIZ.curva = M.now;
    const i = GIZ.i++;
    const q = M.t('pro_giz', 0.34 * v, 0.7, 0, 0.35, p, 1600, [0.7, 2.45, 2.85, 0.8, 2.6, 3][i % 6], 0.62);
    if (q) {
      const R = q.s.playbackRate;
      const G = q.g.gain;
      const m = i % 2 ? 1.06 : 1;
      R.setValueAtTime(0.6, M.now);
      G.cancelScheduledValues(0);
      G.setValueAtTime(0, M.now);
      for (const [t, r, g] of [[0.05, 0.66, 0.55], [0.16, 1.02, 1], [0.29, 0.68, 0.45], [0.42, 0.94, 0.9], [0.55, 0.64, 0.5], [0.62, 0.6, 0]]) {
        R.linearRampToValueAtTime(r * m, M.now + t);
        G.linearRampToValueAtTime(0.34 * v * g, M.now + t);
      }
    }
    return;
  }
  if (key === 'c5manga' || key === 'c5mangaLonga') {
    // a manga na pedra, 0,75 s; a longa (ele apaga a frase dele inteira, 1,45 s) são duas passadas. Pano e pó, uma tomada depois da outra
    const passa = (t: number, g: number) => {
      const r = mangas++ % 2 ? 1.02 : 1.12;
      M.t('c4_pano', 0.27 * g * v, r, t, 0.15, p, 2800, 0, 0.84 / r);
    };
    passa(0, 1);
    if (key === 'c5mangaLonga') passa(0.68, 0.85);
    return;
  }
  if (key === 'c5pano') {
    // ele solta o peso do assento e começa a deslizar (o resto do caminho é o laço, `c5assento`)
    M.s('c4_pano', 0.15 * v, 0.85, 0, 0.15, p, 2200, 1.0, 0.6);
    return;
  }
  if (key === 'c5gizPousa') {
    // o giz posto na pedra, ao lado dele: encosta, tomba, fica
    M.s('chalk1', 0.24 * v, 0.64, 0, 0.2, p, 2200, 0.3, 0.12);
    M.s('put2', 0.05 * v, 1.2, 0, 0.15, p, 1600);
    M.s('chalk1', 0.1 * v, 0.8, 0.11, 0.2, p, 2600, 0.3, 0.07);
    M.s('chalk1', 0.05 * v, 0.86, 0.19, 0.2, p, 2600, 0.3, 0.06);
    return;
  }
  if (key === 'c5maoNoGiz') {
    // a mão encosta no que está riscado (0,3 s até a parede) e os dedos descem um palmo: pele e pó. Quase nada: em volta é silêncio
    M.s('catch', 0.12 * v, 0.68, 0.28, 0.15, p, 1200);
    M.m('erase', 0.07 * v, 0.6, p, { delay: 0.5, off: 0.05, dur: 1.1, hp: 200, lp: 1300, sala: 0.15 });
    return;
  }
  if (key === 'c5lajeAbre') {
    // (s8) A PASSAGEM DELE: a laje recua um palmo (0,3 s) e corre para dentro da parede (até 1,1 s). Só o grave da pedra: o 13º passo cai no meio, e tem de se contar
    M.s('latch_open', 0.2 * v, 0.6, 0.02, 0.7, p, 1300);
    M.s('c4_pedra', 0.2 * v, 0.8, 0.12, 0.6, p, 800);
    M.t('roll', 0.26 * v, 0.72, 0.28, 0.5, p, 420, 0.4, 0.84);
    M.s('c4_pedra', 0.14 * v, 0.7, 0.92, 0.7, p, 600);
    return;
  }
  if (key === 'c5lajeFecha') {
    // e se fecha atrás dele (1,2 s): corre de volta, sai rente à parede, encosta; e o trinco, do lado de lá
    M.abre(2.4);
    M.t('roll', 0.32 * v, 0.72, 0, 0.6, p, 560, 0.4, 0.95);
    M.s('c4_pedra', 0.42 * v, 0.66, 1.0, 0.8, p, 1300);
    M.s('boom', 0.07 * v, 0.85, 1.18, 0.8, p, 320);
    M.s('latch_shut', 0.24 * v, 0.6, 1.5, 0.8, p, 1300);
    return;
  }
  if (key === 'c5gota15') {
    // (s15) uma gota, de muito alto, num palmo de água parada: clara, sozinha, e o salão inteiro a repete. Três, em rodízio
    const k = gotas++ % 3;
    M.s('drip2', 0.2 * v, [0.94, 1.06, 0.86][k], 0, 1.4, p, 3600, [0, 1.4, 0.7][k], 0.7);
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
