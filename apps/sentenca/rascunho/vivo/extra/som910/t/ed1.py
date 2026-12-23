import re
def ed(f,subs):
    s=open(f).read()
    for a,b in subs:
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/scene/audioCap4.ts',[
("'c5_polida', 'c5_baque',\n","'c5_polida', 'c5_baque', 'c5_relogio', 'c5_correntes', 'c5_murmurio', 'c5_assento',\n"),
("'c5ferro', 'c5seco']);","'c5ferro', 'c5seco', 'c5forte', 'c5fraco', 'c5lustra']);"),
])
ed('src/scene/audioCap5.ts',[
("tools/build_audio.py, 22ª a 24ª, 26ª e 27ª levas;","tools/build_audio.py, 22ª a 24ª e 26ª a 28ª levas;"),
("sai: [1.4, 0.2], vao: [1.7, 1.55], // c5_baque\n","sai: [1.4, 0.2], vao: [1.7, 1.55], // c5_baque\n  dente1: [0, 0.16], dente2: [0.22, 0.16], queda: [0.45, 0.5], trava: [1.1, 0.4], nicho: [1.6, 2.0], // c5_relogio\n  forte: [0, 1.5], fraco: [1.8, 0.9], // c5_correntes\n"),
("export function deslizar(M: Mesa, ev: EntaoSom, pan: number, r: number) {\n  const p = lado(pan, 0.7);","""// (s9) O RELÓGIO: os dentes dos últimos 12 s. Com ele andando a luz chega a um tambor até três vezes por segundo: a nota dela vai para o fundo e quem conta é o dente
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
  const p = lado(pan, 0.7);"""),
("M.t('c5_chega', 0.14, r ? 0.84 : 1, 0, 0.3, lado(pan, 0.85), 0, ...AT.marco);","M.t('c5_chega', 0.14 * noRelogio(M), r ? 0.84 : 1, 0, 0.3, lado(pan, 0.85), 0, ...AT.marco);"),
("const g = tres * (1 - 0.45 * Math.max(0, Math.min(1, (recentes.length - 6) / 8)));","const g = tres * noRelogio(M) * (1 - 0.45 * Math.max(0, Math.min(1, (recentes.length - 6) / 8)));"),
("// OS LAÇOS DAS SALAS 7 E 8, chamados","// OS LAÇOS DAS SALAS 7, 8 E 10, chamados"),
("readonly ['trilho' | 'polida', number,","readonly ['trilho' | 'polida' | 'assento', number,"),
("  polida2: ['polida', 0.6, 0.74, 1700], // a da porta\n","  polida2: ['polida', 0.6, 0.74, 1700], // a da porta\n  c5assento: ['assento', 0.2, 1, 2400], // (s10) o Escrivão desliza sentado: `v` = a velocidade dele\n"),
("""      M.n('cello', 36, 0.1, 0.42, { verb: 0.8 });
      return;
  }
""","""      M.n('cello', 36, 0.1, 0.42, { verb: 0.8 });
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
  // o dente e a queda; o último algarismo é o tambor (A, B, C, D). Cada um tem a altura dele, sempre a mesma, como quatro peças de tamanhos diferentes: A e D, que
  // se alternam na volta, fazem o tique e o toque de um relógio. O trinco assenta um nada depois de a luz chegar
  const d = /^(dente|cai)([0-3])$/.exec(key);
  if (d) {
    const R = batidas(M);
    const [g, atraso] = junta(M, 'dente'); // (na recusa os quatro rolam juntos)
    if (v >= 0.6) R.push(M.now);
    const r = [1, 1.08, 0.93, 0.86][+d[2]];
    if (d[1] === 'cai') M.t('c5_relogio', 0.52 * v * g, r, 0.03 + atraso, 0.25, lado(pan, 0.7), 0, AT.queda[0], AT.queda[1] / r);
    else M.t('c5_relogio', 0.5 * v * g * (1 - 0.35 * Math.max(0, Math.min(1, (R.length - 8) / 16))), r, 0.03 + atraso, 0.15, lado(pan, 0.7), 0, AT[R.length % 2 ? 'dente1' : 'dente2'][0], 0.16 / r);
    return;
  }
"""),
("let secos = 0;\n","""let secos = 0;
// (s10) O ESCRIVÃO NO SOFÁ. A leitura é uma só gravação em pedaços de 0,45 s, um por símbolo; cada leitura começa no começo de uma frase dela e segue de onde a outra parou.
// É A VOZ QUE O CAPÍTULO 7 COBRA (c5_murmurio): não trocar
const VOZ = { k: 0, em: -9 };
const GIZ = { k: 0, em: -9, i: 0, curva: -9 };
let mangas = 0;
function murmura(M: Mesa, v: number, p: number, delay = 0) {
  if (M.now + delay - VOZ.em > 1.3) VOZ.k = (Math.ceil(VOZ.k / 3) * 3) % 18;
  VOZ.em = M.now + delay;
  M.abre(delay + 0.7);
  M.t('c5_murmurio', 0.2 * v, 1, delay, 0.12, p, 0, VOZ.k * 0.45, 0.5);
  VOZ.k = (VOZ.k + 1) % 18;
}
"""),
("""  if (key === 'c5lajeAbre') {""","""  if (key === 'c5forte') {
    // (s9) as duas correntes do canto, que não são da máquina: a que segura a pedra geme, esticada
    M.s('c5_correntes', 0.2 * v, 1, 0, 0.5, p, 1800, ...AT.forte);
    return;
  }
  if (key === 'c5fraco') {
    // e a partida: uns elos soltos no chão, sem peso nenhum
    M.s('c5_correntes', 0.13 * v, 1, 0, 0.4, p, 3600, ...AT.fraco);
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
    murmura(M, 0.62 * v, p);
    murmura(M, 0.62 * v, p, 0.47);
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
    const q = M.t('pro_giz', 0.2 * v, 0.7, 0, 0.35, p, 1900, 0.12 + ((i * 0.43) % 2.1), 0.62);
    if (q) {
      const R = q.s.playbackRate;
      const G = q.g.gain;
      const m = i % 2 ? 1.06 : 1;
      R.setValueAtTime(0.6, M.now);
      G.cancelScheduledValues(0);
      G.setValueAtTime(0, M.now);
      for (const [t, r, g] of [[0.05, 0.66, 0.55], [0.16, 1.02, 1], [0.29, 0.68, 0.45], [0.42, 0.94, 0.9], [0.55, 0.64, 0.5], [0.62, 0.6, 0]]) {
        R.linearRampToValueAtTime(r * m, M.now + t);
        G.linearRampToValueAtTime(0.2 * v * g, M.now + t);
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
  if (key === 'c5lajeAbre') {"""),
])
ed('src/scene/audio.ts',[
("const AUDIO_VERSION = 32;","const AUDIO_VERSION = 33;"),
("'bola2' | 'trilho' | 'polida', LazyLoop","'bola2' | 'trilho' | 'polida' | 'assento', LazyLoop"),
("      polida: mk('c5_polida', { lp: 2400, pan: true, verb: [this.space, 0.25] }),\n","      polida: mk('c5_polida', { lp: 2400, pan: true, verb: [this.space, 0.25] }),\n      assento: mk('c5_assento', { lp: 2400, pan: true, verb: [this.space, 0.12] }), // (s10: a túnica no banco)\n"),
("polida: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 } };","polida: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 }, assento: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 } };"),
("for (const k of ['trilho', 'polida'] as const)","for (const k of ['trilho', 'polida', 'assento'] as const)"),
("      case 'lugar4':\n        (key?.startsWith","      case 'lugar4':\n        if (key && CORRE5[key]) {\n          this.corrida(key, v, pan); // (s10 do cap. 5: ele desliza no assento)\n          break;\n        }\n        (key?.startsWith"),
])
ed('public/sw.js',[("sentenca-v407","sentenca-v408")])
