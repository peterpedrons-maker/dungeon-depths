def sub(f,prs):
    s=open(f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:70]); s=s.replace(a,b)
    open(f,'w').write(s)
sub('tools/build_audio.py',[("""    cx = rd(WM + '/metal_sheet_05.ogg', 0, 0.22, rate(0.7, 'highpass=f=140,lowpass=f=2400'))
""","""    # (três chapas diferentes: com uma só, o rolar cantava uma nota)
    cx = mix(*[(nrm(rd(WM + f'/metal_sheet_0{i}.ogg', 0, 0.24, rate(r, 'highpass=f=140,lowpass=f=2600'))), t, 0) for i, r, t in ((5, 0.62, 0), (6, 0.8, 0.003), (3, 0.7, 0.007))])
""")])
sub('src/scene/audioCap5.ts',[
("// tools/build_audio.py, 22ª a 24ª levas;","// tools/build_audio.py, 22ª a 24ª e 26ª levas;"),
("""  pino: [0, 0.31], foge: [0.35, 0.5], range: [0.95, 0.76], assenta: [1.75, 0.42], encosta: [2.25, 0.33], // c5_balanca
""","""  pino: [0, 0.31], foge: [0.35, 0.5], range: [0.95, 0.76], assenta: [1.75, 0.42], encosta: [2.25, 0.33], // c5_balanca
  tecla: [0, 0.28], sobe: [0.3, 0.2], anda: [0.55, 1.9], calha: [2.5, 0.7], // c5_ferro
  chapa: [0, 0.5], grade: [0.55, 0.42], barra: [1.0, 0.09], taca: [1.1, 0.72], aro: [1.85, 0.33], sucata: [2.2, 0.8], // c5_bola
  corre: [0, 4.42], para: [4.45, 0.34], // c5_folha (`para` do dado, acima, é `paraDado`)
"""),
("  pousa: [0, 0.4], para: [0.5, 0.36], nao:","  pousa: [0, 0.4], paraDado: [0.5, 0.36], nao:"),
("p, 0, AT.para[0], 0.2);","p, 0, AT.paraDado[0], 0.2);"),
("p, 0, ...AT.para);","p, 0, ...AT.paraDado);"),
("""export function cap5(M: Mesa, key: string, v: number, pan: number) {
  const p = lado(pan, 0.6);
""","""// (s5) a bola de ferro: a pequena, a média e a grande são a mesma gravação, mais aguda e leve ou mais grave e pesada
const BOLA = { r: [1.5, 1.14, 0.86], v: [0.26, 0.36, 0.48] } as const;
// (a barra da grade que passa por baixo dela: audio.ts, `rola`, no ritmo do vão)
export const barra5 = (M: Mesa, tam: number, v: number, pan: number, delay: number) => M.t('c5_bola', 0.3 * BOLA.v[tam] * v, BOLA.r[tam], delay, 0.15, lado(pan, 0.7), 0, ...AT.barra);
// (s6) a folha correndo, para calar se a cena é pulada
const folhas = new WeakMap<Mesa, ReturnType<Mesa['t']>>();

export function cap5(M: Mesa, key: string, v: number, pan: number) {
  const p = lado(pan, 0.6);
"""),
("""    // (s4) o dado entra no lago, 24 m abaixo""","""    // ── (s5, «Ferro-Velho») A MÁQUINA. O som conta o ferro que se vê mexer. Toda frase cumprida soa igual, e a manivela que não gira também: não diz por quê ──
    case 'tecla': // desce e assenta na mola; e sobe, solta
      M.t('c5_ferro', 0.5 * v, 1, 0, 0.2, p, 0, ...AT.tecla);
      return;
    case 'teclaSobe':
      M.t('c5_ferro', 0.42 * v, 1, 0, 0.2, p, 0, ...AT.sobe);
      return;
    case 'emperra': // a manivela anda um dedo e bate no trinco
      M.s('latch_shut', 0.3 * v, 0.82, 0.05, 0.25, p, 2600);
      M.t('c5_ferro', 0.4 * v, 0.72, 0.05, 0.2, p, 1800, 0, 0.2);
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
      folhas.set(M, M.t('c5_folha', 0.5 * v, 1, 0, 0.35, p, 0, ...AT.corre));
      return;
    case 'folhaPara': {
      const f = folhas.get(M);
      if (f) {
        f.g.gain.cancelScheduledValues(M.now);
        f.g.gain.setTargetAtTime(0, M.now, 0.03);
        folhas.delete(M);
      }
      M.t('c5_folha', 0.3 * v, 1, 0, 0.25, p, 0, ...AT.para);
      return;
    }
    case 'papel': // ele a pega: a mesma folha dela que sai do vão no Museu (`lugar4` 'folha')
      M.s('book_flip2', 0.4 * v, 0.92, 0, 0.25, p, 5500);
      return;
    // (s4) o dado entra no lago, 24 m abaixo"""),
("""      M.s('c5_longe', 0.32 * v, 1, 0.07, 0.9, p, 0, ...AT.agua, true);
      return;
  }
}
""","""      M.s('c5_longe', 0.32 * v, 1, 0.07, 0.9, p, 0, ...AT.agua, true);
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
"""),
("""let goles = 0;
""","""let goles = 0;
let ferros = 0;
let gotas = 0;
"""),
("""    M.s('c5_longe', 0.42 * v, r, 2.24, 1, p * 0.6, 0, ...AT.lago, true);
  }
}
""","""    M.s('c5_longe', 0.42 * v, r, 2.24, 1, p * 0.6, 0, ...AT.lago, true);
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
    M.s('drip2', 0.3 * v, [0.58, 0.52, 0.63][k], 0, 1.3, p, 1500, [0, 1.4, 0.7][k], 0.95, true);
    return;
  }
  if (key === 'c5porta') {
    // (s6) a porta do sul, aberta por quem está do outro lado (3,2 s): o ferrolho dele, a laje subindo, só o corpo da pedra, e o assentar. Sem o violoncelo: não foi a Casa
    M.musica(0.65, 3, 2);
    M.abre(3.4);
    M.s('latch_open', 0.34 * v, 0.55, 0, 0.9, p, 1100);
    M.t('roll', 0.55 * v, 0.72, 0.3, 0.6, p, 520, 0.4, 2.85);
    M.s('c4_pedra', 0.42 * v, 0.66, 3.05, 0.8, p, 1100);
    M.s('boom', 0.12 * v, 0.85, 3.15, 0.8, p, 320);
  }
}
"""),
])
sub('src/scene/audioCap4.ts',[
("'c5_cacho', 'c5_balanca',\n","'c5_cacho', 'c5_balanca', 'c5_ferro', 'c5_bola', 'c5_rola', 'c5_folha',\n"),
("'avental', 'poteGrande']);","'avental', 'poteGrande', 'c5ferro']);"),
])
sub('src/scene/audio.ts',[
("import { cap5, deslizar,","import { barra5, cap5, deslizar,"),
("const AUDIO_VERSION = 30;","const AUDIO_VERSION = 31;"),
("private c4L: Record<FonteSom | 'cav' | 'desliza' | 'luz', LazyLoop | null>","private c4L: Record<FonteSom | 'cav' | 'desliza' | 'luz' | 'bola0' | 'bola1' | 'bola2', LazyLoop | null>"),
("""      luz: mk('c4_brilho', { lp: 5200, pan: true, verb: [this.space, 0.35] }),
""","""      luz: mk('c4_brilho', { lp: 5200, pan: true, verb: [this.space, 0.35] }),
      // (as três bolas de ferro da s5, cada uma na altura dela: o mesmo arquivo)
      bola0: mk('c5_rola', { lp: 5000, pan: true, verb: [this.space, 0.25] }),
      bola1: mk('c5_rola', { lp: 3600, pan: true, verb: [this.space, 0.25] }),
      bola2: mk('c5_rola', { lp: 2600, pan: true, verb: [this.space, 0.25] }),
"""),
("""        cap5(this.mesa(), key ?? '', v, pan);
""","""        if (key?.startsWith('rola')) {
          this.rola(+key[4], key[5], v, pan);
          break;
        }
        cap5(this.mesa(), key ?? '', v, pan);
"""),
("""  private entaoTick(now: number) {
    const L = this.c4L;
    if (!L) return;
""","""  // A BOLA DE FERRO correndo na calha (s5, docs/cap5/som.md), chamada a cada quadro enquanto ela rola: `tam` 0 a 2; `piso` 'c' = chapa, 'g' = grade estreita,
  // 'l' = grade larga (as barras batem embaixo dela, no ritmo do vão, a 2,1 m/s). Sem chamada por 0,1 s, cala: ela caiu da ponta
  private bolaV = [0, 1, 2].map(() => ({ em: -9, v: 0, pan: 0, barra: 0 }));
  private rola(tam: number, piso: string, v: number, pan: number) {
    const b = this.bolaV[tam];
    if (!b || !this.ac) return;
    const now = this.ac.currentTime;
    if (now - b.em > 0.1) b.barra = now + 0.05;
    Object.assign(b, { em: now, v: v * (piso === 'c' ? 1 : 0.55), pan });
    if (piso === 'c') return;
    for (; b.barra < now + 0.05; b.barra += piso === 'g' ? 0.114 : 0.186) barra5(this.mesa(), tam, v, pan, Math.max(0, b.barra - now));
  }
  private entaoTick(now: number) {
    const L = this.c4L;
    if (!L) return;
    this.bolaV.forEach((b, i) => {
      const q = L[`bola${i}` as 'bola0'];
      const on = this.mode !== 2 && !this.amb.paused && now - b.em < 0.1;
      if (!q || (!on && !q.playing)) return;
      q.set(on ? [0.1, 0.15, 0.2][i] * b.v : 0, now, on ? 0.04 : 0.03, [1.55, 1.15, 0.85][i]);
      if (on) q.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, b.pan)) * 0.7, now, 0.08);
    });
"""),
("""    const now = ac.currentTime;
    if (now - this.vozAt < 0.27) return;
""","""    const now = ac.currentTime;
    if (key === 'lago') return this.vozLago(now);
    if (now - this.vozAt < 0.27) return;
"""),
("""  // A MÁQUINA DE ESPELHOS DE «SOZINHA» (§216).""","""  // e A PERGUNTA DELE, do outro lado do lago («Água Parada», docs/cap5/som.md): a 10 m, por cima da água, o giz só BATE (nunca risca) e a sala inteira devolve. A
  // última marca vem depois de uma pausa (0,6 s) e fica sozinha: um toque mais cheio e dois pontos, o sinal que o jogador acabou de ler na folha
  private lagoV = { em: -9, ini: 0, n: 0, so: false };
  private vozLago(now: number) {
    const q = this.lagoV;
    const pausa = now - q.em;
    q.em = now;
    if (pausa > 0.55) Object.assign(q, { ini: now, n: 0, so: pausa < 3 });
    if (q.so && q.n > 2) return;
    if (now - q.ini < (q.so ? [0, 0.44, 0.74][q.n] : q.n * 0.29) - 0.02) return;
    const cheio = q.so && q.n === 0;
    if (!q.so && q.n === 0) this.duckMusic(0.5, 6, 3);
    this.duckUntil = Math.max(this.duckUntil, now + 0.6);
    this.sample('chalk1', (cheio ? 0.2 : [0.17, 0.13, 0.15][q.n % 3]), cheio ? 0.7 : [0.84, 0.88, 0.8][q.n % 3], 0, 1, 0, 2300, 0.3, cheio ? 0.13 : 0.085, true);
    q.n++;
  }
  // A MÁQUINA DE ESPELHOS DE «SOZINHA» (§216)."""),
])

sub('src/story/dialogue.ts',[("  voz?: 'longe' | 'volta';","  voz?: 'longe' | 'volta' | 'lago';")])
sub('src/scene/types.ts',[("mas quem fala é a Casa; 'mudo' = o quarto sem som da s12. Fora","mas quem fala é a Casa; 'mudo' = o quarto sem som da s12; 'calado' = música nenhuma, nem o tema (a cena da nota). Fora"),
("temaEscrivao?(modo: 'longe' | 'sala' | 'perto' | 'fundo' | 'mudo'): void;","temaEscrivao?(modo: 'longe' | 'sala' | 'perto' | 'fundo' | 'mudo' | 'calado'): void;")])
sub('src/scene/musicEscrivao.ts',[("// quem fala é a Casa; 'mudo' = a s12, o quarto sem som\n","// quem fala é a Casa; 'mudo' = a s12, o quarto sem som; 'calado' = a cena da nota (cap. 5, s6): ele está à vista e não há música nenhuma\n"),
("'fundo' | 'mudo';","'fundo' | 'mudo' | 'calado';"),
("  mudo: { v: 0.6, verb: 1.1 },\n","  mudo: { v: 0.6, verb: 1.1 },\n  calado: { v: 0, verb: 1 },\n")])
