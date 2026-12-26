// OS SONS DO CAPÍTULO 4, A TROCA (sonoplasta; docs/cap4/som.md). As misturas, no motor de som (audio.ts), das gravações do capítulo (c4_*.mp3) com as
// que o jogo já tinha. Aqui não há fonte nova: tudo é gravação (tools/build_audio.py, 18ª leva; créditos em public/audio/CREDITS.txt).
// Dois nomes para as salas:
//  · ctx.sfx('cap4', chave, onde): o que o puzzle faz (uma peça que assenta, a máquina que anda): conta como «a sala acabou de soar» (o resolvido);
//  · ctx.sfx('lugar4', chave, onde, volume): o lugar e a cena do Escrivão: não conta, e nunca acorda o dado.
// A regra de sempre (DESIGN.md §230): o som confirma o que se VÊ, nunca o que falta nem se está certo.
type Voz = { s: AudioBufferSourceNode; g: GainNode } | null;
export interface Mesa {
  now: number;
  // a gravação inteira, ou um trecho que some no fim (off, dur)
  s(name: string, vol: number, rate?: number, delay?: number, verb?: number, pan?: number, lp?: number, off?: number, dur?: number, far?: boolean): Voz;
  // um trecho cheio até o fim (um arrasto)
  t(name: string, vol: number, rate: number, delay: number, verb: number, pan: number, lp: number, off: number, dur: number): Voz;
  // como de longe, através de alguma coisa (a lembrança: `memory`); com `sala`, é aqui mesmo: só o filtro, e a reverberação da sala
  m(name: string, vol: number, rate: number, pan: number, o?: { delay?: number; off?: number; dur?: number; hp?: number; lp?: number; echo?: number; sala?: number }): void;
  // um instrumento gravado
  n(inst: string, midi: number, delay: number, vol: number, o: { fadeIn?: number; hold?: number; fadeOut?: number; verb?: number; pan?: number }): void;
  musica(depth: number, hold: number, release: number): void; // a música abre espaço
  abre(secs: number): void; // o ambiente baixa por uns segundos
  corta(secs: number, delay?: number): void; // o ambiente cala-se de repente, por inteiro (cap. 7)
}

// as gravações que só este capítulo usa: baixadas com as outras, DECODIFICADAS só quando o jogador está na metade de baixo do mundo (audio.ts, `c4Tick`)
export const C4_FILES = ['c4_troca', 'c4_pedra', 'c4_tabua', 'c4_viga', 'c4_ferros', 'c4_risco', 'c4_rodas', 'c4_trava', 'c4_pano', 'c4_entulho', 'c4_queda', 'c4_brilho', 'c4_balde',
  // (as da 1ª história do Contador, musicConto.ts e audio.ts `contoFx`)
  'conto_rua', 'conto_murmurio', 'conto_criancas', 'conto_riso', 'conto_caco', 'conto_cinzel',
  // (e as da 2ª)
  'conto_festa', 'juiz_gente', 'conto_passaros', 'conto_casa',
  // (e as do capítulo 5, na mesma metade do mundo: audioCap5.ts)
  'c5_desliza', 'c5_dado', 'c5_chega', 'c5_apaga', 'c5_alavanca', 'c5_pedra', 'c5_tampa', 'c5_longe', 'c5_cacho', 'c5_balanca', 'c5_ferro', 'c5_bola', 'c5_rola', 'c5_folha',
  'c5_lamparina', 'c5_trilho', 'c5_laje', 'c5_polida', 'c5_baque', 'c5_relogio', 'c5_correntes', 'c5_murmurio', 'c5_assento', 'c5_gente', 'c5_calha', 'c5_descida', 'c5_lago', 'c5_cinza', 'step_raso_l', 'step_raso_r',
  // (e as do capítulo 6: audioCap6.ts)
  'c6_nao', 'c6_pedra', 'c6_portao',
  // (e a dos finais: audioFim7.ts)
  'c7_respira',
  // (e as da 3ª história do Contador)
  'baldes_quarto', 'baldes_agua', 'baldes_praca', 'baldes_sobem', 'baldes_riso'];
// onde começa cada parte dos arquivos de duas partes (início, duração): os mesmos tempos de tools/build_audio.py
export const C4_AT = {
  vai: [0, 0.46], poe: [0.55, 0.46], // c4_troca: a pedra correndo; a pedra assentando
  sai: [0, 0.42], entra: [0.5, 0.47], // c4_tabua
  risca: [0, 0.37], soa: [0.45, 0.74], // c4_risco
  manga: [0, 0.86], tunica: [1.0, 0.94], // c4_pano
  corre: [0, 0.56], para: [0.65, 0.5], pousa: [1.25, 0.42], // museu (este é de todos os capítulos: a Biblioteca é do 1)
} as const satisfies Record<string, readonly [number, number]>;
// o instante (s) em que a coisa trocada chega ao lugar (engine/troca.ts, TROCA_S = 0,5: ela cresce até ali)
const CHEGA = 0.4;

// O QUE CADA PEÇA FAZ AO CHEGAR (depois do gesto da Troca, que é o mesmo para todas): só o corpo dela
function pousa(M: Mesa, key: string, v: number, p: number): boolean {
  const pedra = (vol: number, r: number, verb = 0.3) => M.s('c4_pedra', vol * v, r, CHEGA - 0.15 / r, verb, p);
  switch (key) {
    case 'pedra': // um bloco, um banco, a laje de uma estela
      pedra(0.42, 1);
      return true;
    case 'pedrona': // a coluna, o tambor grosso, a GRANDE
      pedra(0.55, 0.8, 0.4);
      return true;
    case 'pedrinha':
      pedra(0.3, 1.35);
      return true;
    case 'banco': // o banco e, com ele, quem está sentado: o pó dos pontos dele se arruma
      pedra(0.4, 0.95);
      M.m('erase', 0.07 * v, 0.9, p, { delay: 0.3, off: 0.1, dur: 0.6, hp: 1100, lp: 4800 });
      return true;
    case 'gancho': // pende de uma argola: o ferro estala e a corrente curta balança
      M.s('latch', 0.42 * v, 0.72, CHEGA, 0.3, p, 4200);
      M.s('scale_settle', 0.6 * v, 1.1, CHEGA, 0.35, p, 5000, 0.62, 0.8);
      return true;
    case 'fardo': // os três tambores amarrados, no gancho: o ferro, a corda pegando o peso, a pedra batendo na pedra
      M.s('latch', 0.28 * v, 0.62, CHEGA, 0.3, p, 3800);
      M.s('creak', 0.4 * v, 0.7, CHEGA, 0.35, p, 1800, 0.35, 0.9);
      pedra(0.42, 0.72, 0.4);
      return true;
    case 'madeira': // a viga ou a roda de madeira
      M.s('locked', 0.32 * v, 0.72, CHEGA, 0.25, p, 2600);
      M.s('conta', 0.22 * v, 0.6, CHEGA, 0.25, p, 3000);
      return true;
    case 'roda': // a roda de pedra entra no eixo de ferro
      pedra(0.34, 1.12);
      M.s('maq_tecla', 0.3 * v, 0.8, CHEGA, 0.25, p, 5000);
      return true;
    case 'tabua': // uma tábua no gancho dela
      M.t('c4_tabua', 0.55 * v, 0.9, CHEGA - 0.16, 0.25, p, 5500, ...C4_AT.entra);
      return true;
    case 'cristal': // o cristal grande no colar: o vidro tocado, frio, e o pé na pedra
      M.s('c4_risco', 0.2 * v, 0.84, CHEGA, 0.7, p, 5200, ...C4_AT.soa);
      M.s('put2', 0.16 * v, 0.8, CHEGA, 0.25, p, 2200);
      return true;
    case 'fogo': // o fogo passou de um lugar para o outro: a chama pega onde chegou
      M.s('ignite_small', 0.5 * v, 0.95, 0.25, 0.3, p);
      return true;
  }
  return false;
}

// OS SONS À TOA (docs/som_escrivao.md, «os raros do capítulo 1»): coisas velhas que cedem sozinhas. Não tocam nos segundos seguintes a um gesto do jogador
// nem a um som do puzzle (audio.ts, `gestoEm`): nenhum pode passar por resposta
export const A_TOA = new Set(['bancoRange', 'cordaRange', 'c6alto', 'correnteRange', 'gotaSeca', 'tina', 'balde', 'pote', 'travessa', 'corrente', 'panoAlto', 'tiras',
  'varal', 'cortina', 'graxa', 'lonaObra', 'andaime', 'lonaAbrigo', 'carroca', 'capas', 'gotaPote', 'cinza', 'avental', 'poteGrande', 'c5ferro', 'c5seco', 'c5forte', 'c5fraco', 'c5lustra']);
export const A_TOA_ESPERA = 6; // (s)

// AS PEÇAS E AS MÁQUINAS (`cap4`)
export function cap4(M: Mesa, key: string, v: number, pan: number) {
  const p = Math.max(-1, Math.min(1, pan)) * 0.6;
  if (pousa(M, key, v, p)) return;
  switch (key) {
    // ── s2: a grade de ferro na corrente do contrapeso (sobe ~1,2 s; cai em ~0,35 s, e a soleira é o `gateSill` de sempre)
    case 'gradeSobe':
      M.abre(1.2);
      M.s('chain_run', 0.5 * v, 0.9, 0, 0.4, p, 5000, 2.8, 1.25);
      M.t('pan_move', 0.34 * v, 0.85, 0.05, 0.4, p, 3000, 0.1, 1.1);
      return;
    case 'gradeCai':
      M.s('chain_run', 0.6 * v, 1.35, 0, 0.35, p, 6000, 2.8, 0.42);
      M.t('pan_move', 0.34 * v, 1.7, 0, 0.35, p, 3600, 0.1, 0.34);
      return;
    // ── s3: a Casa ergue um fuste pelas correntes (~1,1 s cada, um depois do outro): a corrente pega o peso, a coluna larga da pilha
    case 'fuste':
      M.abre(1.2);
      M.s('chain_run', 0.62 * v, 0.8, 0, 0.45, p, 4800, 2.8, 1.15);
      M.s('heavy_drag', 0.4 * v, 0.85, 0, 0.45, p, 1800, 0.3, 0.7);
      M.s('step_rubble_r', 0.1 * v, 1.2, 0.45, 0.5, p, 3600);
      return;
    // ── s8: o óleo pega na boca e o clarão corre pelo chão (~1,5 s); uma viga de madeira que ele alcança queima; o monte escorrega
    case 'oleo':
      M.abre(1.6);
      M.s('ignite', 0.6 * v, 0.9, 0, 0.35, p);
      M.s('ignite_cloth', 0.5 * v, 0.8, 0.12, 0.45, p * 0.4, 4200);
      M.t('fire', 0.8 * v, 1.3, 0.3, 0.3, 0, 3400, 1.2, 1.7);
      return;
    case 'queima':
      M.s('ignite_small', 0.4 * v, 0.85, 0, 0.3, p);
      M.s('crackle', 0.4 * v, 0.8, 0.12, 0.25, p, 0, 0.6, 0.9);
      M.s('rope_snap', 0.3 * v, 0.62, 0.62, 0.3, p, 3200); // (a madeira cede)
      return;
    case 'monte': // (o monte da s8, o entulho atrás da pedra da s9)
      M.musica(0.6, 1.8, 1.4);
      M.abre(1.8);
      M.s('c4_entulho', 0.75 * v, 0.95, 0, 0.4, p);
      return;
    // ── s11: as quatro portas das casas descem juntas (~1,2 s), pequenas e abafadas: quem voltou para casa abre
    case 'casas':
      M.s('door_shut', 0.32 * v, 1.2, 0, 0.4, -0.35, 2000, 0.2, 0.95);
      M.s('door_shut', 0.28 * v, 1.12, 0.09, 0.4, 0.35, 1800, 0.2, 0.95);
      M.s('c4_pedra', 0.2 * v, 1.2, 1.05, 0.4, 0, 1800);
      return;
    // ── s12: a mão tira uma tábua do nicho; e a guarda (as duas, quando troca)
    case 'tabuaSai':
      M.t('c4_tabua', 0.7 * v, 1, 0, 0.3, p, 6500, ...C4_AT.sai);
      return;
    case 'tabuaEntra':
      M.t('c4_tabua', 0.68 * v, 1, 0, 0.35, p, 6500, ...C4_AT.entra);
      return;
    // ── s13: a viga geme, treme e cai no escuro (no meio, sem lado: não se ouve para onde pendeu); presa, os ferros a mordem
    case 'viga':
      M.musica(0.35, 2.2, 2.2);
      M.abre(2.4);
      M.s('c4_viga', 1.0 * v, 1, 0, 0.5);
      M.s('boom', 0.34 * v, 0.7, 0.86, 0.8, 0, 260, 0, 0, true);
      return;
    case 'ferros':
      M.musica(0.6, 1.2, 1.4);
      M.abre(1.2);
      M.s('c4_ferros', 0.85 * v, 1, 0, 0.45, p);
      return;
    // ── s14: o céu se apaga (o cristal saiu da moldura): os riscos somem, um sopro ao contrário e o vidro descendo
    case 'ceuApaga':
      M.s('c4_risco', 0.2 * v, 0.66, 0, 0.9, p, 3400, ...C4_AT.soa);
      M.s('c4_risco', 0.13 * v, 0.5, 0.16, 0.9, p, 2400, ...C4_AT.soa);
      M.m('erase', 0.1 * v, 0.75, p, { off: 0.1, dur: 0.8, hp: 700, lp: 3000 });
      return;
    // ── s16: a corda que segura o prato queima (0,6 s até ceder); a máquina anda (4,3 s, um arquivo só, nos tempos da sala) ou trava
    case 'corda':
      M.s('ignite_small', 0.42 * v, 1, 0, 0.3, p);
      M.s('crackle', 0.3 * v, 1.1, 0.1, 0.2, p, 0, 2.0, 0.5);
      M.s('rope_snap', 0.85 * v, 0.95, 0.52, 0.35, p);
      return;
    case 'rodas':
      M.musica(0.45, 4.0, 2.2);
      M.abre(4.2);
      M.s('c4_rodas', 0.95 * v, 1, 0, 0.4, p * 0.5);
      M.n('cello', 36, 1.5, 0.15, { fadeIn: 0.5, hold: 1.1, fadeOut: 1.4, verb: 0.8 }); // (a porta que abre: o violoncelo de todas elas)
      return;
    case 'trava':
      M.musica(0.45, 1.4, 1.8);
      M.abre(1.6);
      M.s('c4_trava', 0.95 * v, 1, 0, 0.45);
      return;
    // ── s17: um bloco de pedra gira um quarto de volta no encaixe dele (~0,17 s); a porta, uma laje inteira, desce no chão (2,4 s)
    case 'bloco':
      M.s('trib_cadeira', 0.55 * v, 1.35, 0, 0.3, p, 3200, 0.5, 0.26);
      M.s('c4_troca', 0.26 * v, 0.92, 0.15, 0.3, p, 3600, ...C4_AT.poe);
      return;
    case 'laje':
      M.musica(0.5, 2.8, 1.8);
      M.abre(2.8);
      M.s('c4_pedra', 0.6 * v, 0.75, 0, 0.45, p);
      M.t('heavy_drag', 0.95 * v, 0.95, 0.12, 0.45, p, 0, 0, 2.3);
      M.s('step_rubble_l', 0.12 * v, 1.2, 0.6, 0.45, p, 3600);
      M.s('step_rubble_r', 0.09 * v, 1.4, 1.3, 0.45, p, 3600);
      M.s('c4_pedra', 0.8 * v, 0.7, 2.2, 0.5, p);
      M.s('boom', 0.26 * v, 0.85, 2.4, 0.7, p, 320, 0, 0, true);
      M.n('cello', 36, 0.2, 0.17, { fadeIn: 0.4, hold: 1.4, fadeOut: 1.6, verb: 0.8 });
      return;
  }
  // ── s14: 'risco' + n: o caminho do cristal riscando o chão, o n-ésimo risco do gesto (cada um um pouco mais claro: ele anda)
  if (key.startsWith('risco')) {
    const n = Math.max(0, Math.min(5, Number(key.slice(5)) || 0));
    M.s('c4_risco', 0.3 * v, 0.95 + 0.04 * n, 0, 0.4, p, 7000, ...C4_AT.risca);
    M.s('c4_risco', 0.12 * v, 1 + 0.06 * n, 0.24, 0.9, p, 4800, ...C4_AT.soa);
  }
}

// O LUGAR E A CENA (`lugar4`). `v` = o volume (a sala o dá pela distância)
let pe = 0; // (o pé do Escrivão: alternam sempre na mesma ordem)
let graosK = 0;
let baldeK = 0;
let poteK = 0;
let travessaK = 0;
let correnteK = 0;
let tirasK = 0;
// os trechos dos dois panos da Kenney em que o tecido só ROÇA: as gravações têm estalos (em 0,06 a 0,1, 0,18 e 0,24 s numa; 0,04 e 0,15 s na outra) que,
// baixos e longe, soariam como batida
// e os do pedrisco (`settle`) entre as pancadas dele: [onde começa, quanto dura (s), quando entra, altura, força]
const CINZA = [[0.46, 0.18, 0, 2.0, 1], [0.7, 0.24, 0.07, 2.2, 1], [0.98, 0.22, 0.17, 2.0, 0.9], [0.24, 0.4, 0.27, 2.4, 0.9], [0.7, 0.24, 0.42, 1.8, 0.7], [1.0, 0.34, 0.56, 2.1, 0.6], [0.46, 0.18, 0.78, 1.7, 0.4], [1.08, 0.28, 0.95, 2.3, 0.3]] as const;
const PANO = { roca: ['swap1', 0.29, 0.28], solta: ['swap2', 0.165, 0.23], fio: ['swap2', 0.062, 0.078] } as const;
const vez: Record<string, number> = {}; // (o rodízio dos sons dos objetos dos capítulos 2 a 4: um contador por chave)
// (s16) os elos soltos no fim do `chain_run`: onde cada um bate e quanto dura (s)
const ELO = [[3.53, 0.17], [3.71, 0.15], [2.83, 0.16], [5.09, 0.12]] as const;
export function lugar4(M: Mesa, key: string, v: number, pan: number) {
  if (v < 0.02) return;
  const p = Math.max(-1, Math.min(1, pan)) * 0.6;
  // (os objetos dos capítulos 2 a 4) uma vez uma tomada, na outra a outra, sem sorteio; um pano sem o grave; um rangido de madeira em pedacinhos
  const troca = (k: string) => (vez[k] = (vez[k] ?? 0) ^ 1) === 1;
  const pano = (parte: keyof typeof PANO, vol: number, r: number, delay: number, hp: number, lp: number, sala = 0.3) => {
    const [n, off, dur] = PANO[parte];
    M.m(n, vol * v, r, p, { delay, off, dur: dur / r, hp, lp, sala });
  };
  const rangido = (ts: [number, number][], vol: number, r: number, lp: number, sala: number) =>
    ts.forEach(([off, t], i) => M.m('porta_casa', vol * v * [0.8, 1, 0.6][i], r, p, { delay: t, off, dur: 0.12, hp: 300, lp, sala }));
  switch (key) {
    // ── O ESCRIVÃO na s12 (HISTORIA.md E2: nada no som dele pode lembrar «a que veio antes»). A bota é a MESMA da ponte da s14 do capítulo 3
    // (esc_passo), agora perto; nunca o passo do jogador nem o da ronda de «Cinzas». Sem voz, sem respiração
    case 'escPasso':
      M.s('esc_passo', 0.3 * v, 0.86, 0, 0.4, p, 2000, pe ? 0.5 : 0, 0.28);
      M.s('c4_pano', 0.05 * v, 1.1, 0.05, 0.2, p, 1800, 1.0 + 0.3 * pe, 0.3); // (a barra da túnica)
      pe ^= 1;
      return;
    case 'manga': // uma passada na tábua
      M.t('c4_pano', 0.26 * v, 1, 0, 0.3, p, 3200, ...C4_AT.manga);
      return;
    case 'senta':
      M.s('c4_pano', 0.28 * v, 0.9, 0.35, 0.3, p, 3000, ...C4_AT.tunica);
      M.s('put1', 0.14 * v, 0.6, 1.05, 0.3, p, 900);
      return;
    case 'levanta':
      M.s('c4_pano', 0.28 * v, 1, 0.1, 0.3, p, 3200, ...C4_AT.tunica);
      return;
    case 'palma': // o dado pousa na mão dele: a luva, sem pedra
      M.s('catch', 0.27 * v, 0.82, 0, 0.2, p, 2200);
      return;
    case 'degrau': // e no degrau: a pedrinha do dado na pedra, posta com cuidado
      M.s('bounce3', 0.26 * v, 0.8, 0, 0.35, p, 3600);
      M.s('put2', 0.16 * v, 0.85, 0.01, 0.25, p, 2400);
      return;
    // ── O LUGAR
    case 'assenta': // (s2) o eco da obra assenta a pedra que nunca fica: o mesmo som de uma pedra, só que de longe
      M.m('c4_pedra', 0.34 * v, 0.95, p, { hp: 220, lp: 1700, echo: 0.12 });
      return;
    case 'conta': // (s6) quem conta bate na pedra com o dedo
      M.m('c4_troca', 0.6 * v, 1.25, p, { off: 0.55, dur: 0.35, hp: 350, lp: 2600 });
      return;
    case 'passa': // (s15) a frase chega a mais um eco: três toques de giz, sempre os mesmos, em todos (não diz se alguma palavra mudou)
      for (let i = 0; i < 3; i++) M.s('chalk1', (0.36 - 0.05 * i) * v, 0.86, i * 0.075, 0.35, p, 4200, 0.3, 0.07);
      return;
    case 'escrita': // (a cidade) alguém escreve numa parede, longe: uma dúzia de toques e um traço
      for (let i = 0; i < 9; i++) M.m(i % 2 ? 'chalk2' : 'chalk1', 0.22 * v * (0.7 + 0.3 * ((i * 7) % 3) / 2), 0.86, p, { delay: 0.17 * i + (i > 4 ? 0.5 : 0), off: 0.12 + ((i * 0.071) % 0.2), dur: 0.1, hp: 500, lp: 2400 });
      M.m('chalk2', 0.2 * v, 0.84, p, { delay: 2.4, off: 0.05, dur: 0.45, hp: 500, lp: 2200 });
      return;
    case 'graos': { // uns grãos caem do teto, em outro canto das ruínas (três quedas, em rodízio)
      const k = graosK++ % 3;
      M.s(k === 1 ? 'step_rubble_r' : 'step_rubble_l', 0.12 * v, [1.5, 1.8, 1.3][k], 0, 0.8, p, 3000);
      M.s('bounce4', 0.05 * v, [1.6, 1.9, 1.4][k], 0.22, 0.9, p, 2800);
      if (k === 2) M.s('c4_entulho', 0.1 * v, 1.1, 0.1, 0.9, p, 1200, 0, 0, true);
      return;
    }
    // ── O MUSEU DOS NOMES (Biblioteca, docs/cap4/som.md): a lápide do nome corre nos trilhos e para; uma peça trocada pousa no prato (a mesma para todas: o
    // peso delas é o que o Museu pergunta); a folha dela sai do vão
    case 'lapideCorre':
      M.t('museu', 0.5 * v, 1, 0, 0.4, p, 5200, ...C4_AT.corre);
      return;
    case 'lapidePara':
      M.s('museu', 0.55 * v, 1, 0, 0.4, p, 5200, ...C4_AT.para);
      return;
    case 'peca':
      M.s('museu', 0.6 * v, 1, CHEGA, 0.4, p, 5200, ...C4_AT.pousa);
      return;
    case 'folha':
      M.s('book_flip2', 0.4 * v, 0.92, 0, 0.3, p, 5500);
      return;
    // ── O ECO DA OBRA lê o giz (s2, `rooms/c4obraparada.ts`): ergue-se e os pontos dele se arrumam; a pedra aparece nas mãos; no fim ela se desfaz. (A pedra
    // posta no muro é o `assenta` de sempre.) Tudo como de longe
    case 'obraErgue':
      M.m('erase', 0.13 * v, 0.8, p, { off: 0.1, dur: 0.7, hp: 900, lp: 4200, echo: 0.1 });
      return;
    case 'obraPedra':
      M.m('c4_troca', 0.3 * v, 0.95, p, { off: 0.55, dur: 0.4, hp: 260, lp: 2000, echo: 0.1 });
      M.m('erase', 0.07 * v, 1.1, p, { off: 0.2, dur: 0.5, hp: 1200, lp: 5000 });
      return;
    case 'obraSome':
      M.m('step_rubble_l', 0.12 * v, 1.5, p, { hp: 900, lp: 4200, echo: 0.15 });
      M.m('erase', 0.09 * v, 0.65, p, { delay: 0.05, off: 0.1, dur: 0.9, hp: 900, lp: 3600, echo: 0.15 });
      return;
    // ── O CONTADOR (s10, `rooms/c4conta.ts`): o FÔLEGO antes de recomeçar. Ele é giz na parede: é o pó que se solta e volta, não um sopro de gente
    case 'folego':
      M.m('erase', 0.15 * v, 0.6, p, { off: 0.1, dur: 0.55, hp: 500, lp: 2600 });
      M.m('erase', 0.1 * v, 0.48, p, { delay: 0.62, off: 0.25, dur: 0.8, hp: 400, lp: 1900 });
      return;
    // ── uma goteira num balde de madeira (as duas gotas em rodízio)
    case 'balde':
      M.s('c4_balde', 0.19 * v, 1, 0, 0.45, p, 4200, baldeK ? 0.8 : 0, 0.62);
      baldeK ^= 1;
      return;
    // ── (s15) a goteira no pote de barro: a mesma gota do balde, numa vasilha menor (mais aguda e mais curta)
    case 'pote':
      M.s('c4_balde', 0.13 * v, poteK ? 1.52 : 1.42, 0, 0.5, p, 5200, poteK ? 0.8 : 0, 0.4);
      poteK ^= 1;
      return;
    // ── (s15) uma viga do escoramento range debaixo do rio, sem lugar certo (duas, em rodízio)
    case 'travessa':
      travessaK ^= 1;
      if (travessaK) {
        M.s('creak', 0.06 * v, 0.62, 0, 0.55, p, 1500, 0.35, 1.5);
        M.s('conta', 0.03 * v, 0.55, 1.15, 0.6, p, 1800);
      } else {
        M.s('porta_casa', 0.025 * v, 0.55, 0, 0.6, p, 1300, 0.25, 0.9);
        M.s('creak', 0.05 * v, 0.72, 0.5, 0.55, p, 1300, 0.7, 1.1);
      }
      return;
    // ── (s16) uma corrente do teto balança: um elo toca o outro, espera, e mais um, cada vez mais fraco. Elos soltos, nunca uma corrente CORRENDO: esse é o som
    // da máquina
    case 'corrente': {
      const k = correnteK++ % 3;
      const toques = [[0, 1], [0.21, 0.5], [1.5, 0.6], [2.9, 0.3]];
      toques.forEach(([t, f], i) => {
        const [off, dur] = ELO[(i + k) % ELO.length];
        const r = 0.68 + 0.05 * ((i + 2 * k) % 3);
        M.s('chain_run', 0.24 * f * v, r, t * (1 + 0.12 * k), 0.6, p, 3400, off, dur / r);
      });
      return;
    }
    // ── (s16) o pano na ponta da vara da torre: o ar do furo passa e ele bate duas vezes. É a gravação da Kenney, mais aguda e curta que a túnica do Escrivão
    case 'panoAlto':
      M.s('gust', 0.08 * v, 0.7, 0, 0.7, p, 700, 0.6, 2.4);
      M.s('swap2', 0.34 * v, 1.12, 0.55, 0.6, p, 2600);
      M.s('swap1', 0.24 * v, 1.25, 1.05, 0.6, p, 2400);
      M.s('swap2', 0.13 * v, 1.35, 1.75, 0.6, p, 2000);
      return;
    // ── (s17) as tiras nas cordas: trapos leves, um roçar curto e outro (dois, em rodízio)
    case 'tiras':
      tirasK ^= 1;
      M.s(tirasK ? 'swap1' : 'swap2', 0.27 * v, 1.55, 0, 0.7, p, 3000);
      M.s(tirasK ? 'swap2' : 'swap1', 0.19 * v, 1.8, tirasK ? 0.42 : 0.3, 0.7, p, 2800);
      M.s('swap1', 0.095 * v, 1.7, 0.95, 0.7, p, 2400);
      return;
    // ── a bancada: uma batida do gesto do eco que trabalha (a sala chama uma vez por batida)
    case 'bancada':
      M.m('conta', 0.3 * v, 0.62, p, { hp: 240, lp: 1900, echo: 0.1 });
      return;
    // ── OS OBJETOS DO CAPÍTULO 1 (os lugares: `sonsCap1.ts`): baixos, raros, só com gravações que o jogo já tem
    case 'bancoRange': // (Na Fila) a tábua do banco comprido cede no calço
      M.s('creak', 0.11 * v, 1.12, 0, 0.3, p, 2400, 0.35, 0.6);
      return;
    case 'cordaRange': // (Na Fila) a corda da fila torce no poste
      M.s('creak', 0.09 * v, 0.62, 0, 0.3, p, 1300, 0.9, 0.9);
      return;
    case 'correnteRange': // (Atrás das Grades) a corrente da tarimba caída assenta um elo
      M.s('scale_settle', 0.26 * v, 0.95, 0, 0.35, p, 4200, 0.62, 0.8);
      return;
    case 'trapos': // (Atrás das Grades) os trapos atados roçam nas barras enquanto o portão sobe
      M.s('catch', 0.16 * v, 0.62, 0.08, 0.2, p, 2600);
      M.s('erase', 0.1 * v, 0.7, 0.25, 0.2, p, 2200, 0.1, 0.6);
      return;
    case 'gotaSeca': // (Os Banhos Secos) uma gota na pedra seca do lava-pés: o toque, sem água embaixo
      M.s('drip', 0.14 * v, 1.2, 0, 0.6, p, 3200, 1.2, 0.3);
      return;
    case 'tina': // (Os Banhos Secos) a madeira da tina, a secar, estala uma vez
      M.s('conta', 0.1 * v, 0.7, 0, 0.35, p, 2600);
      M.s('creak', 0.06 * v, 1.3, 0.05, 0.35, p, 2200, 0.5, 0.25);
      return;
    // ── OS OBJETOS DOS CAPÍTULOS 2, 3 E 4 (os lugares: `sonsObjetos.ts`; docs/props_salas.md). Só gravações que o jogo já tem.
    // Os PANOS são as duas da Kenney SEM O GRAVE (passa-alta) e só nos trechos em que o tecido roça (`PANO`): inteiras, elas têm um sopro surdo em 60 a
    // 130 Hz e estalos, que perto de um braseiro ou de uma placa passariam por chama pegando ou por batida. Nunca a borracha (`erase`) nem o cinto
    // (`sweep`): são o giz sendo apagado
    case 'varal': { // (O Moinho) os sacos lavados se roçam na corda, um e depois outro
      const r = troca('varal') ? 0.84 : 0.76;
      pano('roca', 0.43, r, 0, 300, 2600);
      pano('solta', 0.35, r, 0.22, 300, 2400);
      pano('roca', 0.21, r * 1.12, 0.85, 340, 2200);
      return;
    }
    case 'cortina': { // (Onde Dormi) a cortina de lona, pesada: um roçar comprido
      const r = troca('cortina') ? 0.6 : 0.54;
      pano('roca', 0.72, r, 0, 260, 1900);
      pano('solta', 0.62, r, 0.3, 260, 1700);
      return;
    }
    case 'graxa': // (Onde Dormi) uma gota grossa na graxa: surda, sem respingo e quase sem sala
      M.m('drip', 0.17 * v, troca('graxa') ? 0.62 : 0.56, p, { off: 1.2, dur: 0.32, hp: 180, lp: 950, sala: 0.12 });
      return;
    case 'lonaObra': { // (O Caracol) a lona grande do andaime, lá no alto: mais sala que pano
      const r = troca('lonaObra') ? 0.66 : 0.58;
      pano('roca', 0.85, r, 0, 280, 1900, 0.7);
      pano('solta', 0.6, r, 0.28, 280, 1700, 0.7);
      pano('roca', 0.36, r * 1.1, 0.95, 280, 1600, 0.7);
      return;
    }
    case 'andaime': // (O Caracol) o pau do andaime cede: três estalidos dentro de um rangido curto. Nunca um «toc» só (é o erro) nem o `creak`
      rangido(troca('andaime') ? [[0.62, 0], [0.98, 0.13], [0.74, 0.21]] : [[1.02, 0], [0.7, 0.09], [0.86, 0.25]], 0.11, 1.3, 2600, 0.6);
      return;
    case 'lonaAbrigo': { // (Vertigem) a lona do abrigo, no vento da fenda: enche, treme e solta mais fraco
      const r = troca('lonaAbrigo') ? 0.7 : 0.62;
      pano('roca', 0.7, r, 0, 260, 2100);
      for (let i = 0; i < 3; i++) pano('fio', 0.22 - 0.05 * i, r, 0.4 + 0.13 * i, 300, 2000);
      pano('solta', 0.4, r, 0.85, 280, 1800);
      return;
    }
    case 'carroca': // (Vertigem) a tábua da carroça: mais grave e mais lenta que o andaime. Longe do rangido da ponte (o `creak`, comprido e grave)
      rangido(troca('carroca') ? [[0.8, 0], [0.66, 0.17]] : [[0.72, 0], [1.0, 0.12]], 0.12, 1.05, 2100, 0.3);
      return;
    case 'capas': // (Temos Visita; Todos Contra Mim) as capas penduradas se encostam: uma passada só, leve (no tribunal, a chama que se ergue é um sopro)
      pano('roca', 0.42, troca('capas') ? 1 : 0.9, 0, 420, 2800);
      pano('solta', 0.29, 0.95, 0.2, 420, 2600);
      return;
    case 'gotaPote': // (Temos Visita) uma gota no pote de barro da mesa: pequena, fechada
      M.m('drip2', 0.19 * v, troca('gotaPote') ? 1.3 : 1.22, p, { off: 0.7, dur: 0.36, hp: 420, lp: 3400, sala: 0.35 });
      return;
    case 'cinza': { // (Cinzas) um fio de cinza escorre do monte: só grãos miúdos, cada vez menos. Nenhum chiado liso (seria a chama se apagando)
      const k = troca('cinza') ? 1 : 0.93;
      for (const [off, dur, t, r, f] of CINZA) M.m('settle', 1.0 * f * v, r * k, p, { delay: t, off, dur: dur / r, hp: 1300, lp: 6000, sala: 0.12 });
      return;
    }
    case 'avental': { // (Cinzas) o avental de couro roça na armação: uma passada só, comprida (duas seriam dois passos)
      const r = troca('avental') ? 0.72 : 0.66;
      pano('roca', 0.42, r, 0, 320, 1700);
      pano('solta', 0.35, r, 0.22, 320, 1600);
      return;
    }
    case 'poteGrande': // (Arco do Triunfo) a gota no pote grande: a do balde, mais aguda; entre ele e o pote pequeno da s15
      if (troca('poteGrande')) M.s('c4_balde', 0.16 * v, 1.18, 0, 0.45, p, 4000, 0.8, 0.5);
      else M.s('c4_balde', 0.13 * v, 1.12, 0, 0.45, p, 4000, 0, 0.5);
      return;
    case 'escora': // (s8) o teto está escorado: a madeira range sob o peso
      M.s('creak', 0.15 * v, 0.82, 0, 0.45, p, 2200);
      M.s('porta_casa', 0.06 * v, 0.6, 0.35, 0.5, p, 1500, 0.15, 0.7);
      return;
    case 'estalo': // (s13) a pedra muito carregada estala, uma vez, lá dentro
      M.s('settle', 0.16 * v, 0.62, 0, 0.8, p, 1100);
      M.s('c4_viga', 0.08 * v, 0.7, 0, 0.8, p, 420, 0.05, 1.0);
      return;
    case 'furo': // o vento muito longe, lá em cima, na boca de um poço de 60 a 107 m: quase nada (cada um mais fundo que o outro; ROTEIRO_CENAS 0.7)
      M.s('gust', 0.09 * v, 0.55, 0, 1, p * 0.2, 650, 0, 0, true);
      return;
    case 'tinido': // (s14) um cristal responde a uma gota
      M.s('c4_risco', 0.07 * v, 0.75, 0, 1, p, 3600, ...C4_AT.soa);
      return;
  }
}
