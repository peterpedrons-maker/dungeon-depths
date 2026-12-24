def ed(f,subs):
    s=open(f).read()
    for a,b in subs: assert s.count(a)==1,(f,a[:90],s.count(a))
    for a,b in subs: s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/scene/audioCap4.ts',[("'c5_murmurio', 'c5_assento',\n","'c5_murmurio', 'c5_assento', 'c5_gente', 'c5_calha', 'c5_descida',\n")])
ed('src/scene/audio.ts',[
("const AUDIO_VERSION = 33;","const AUDIO_VERSION = 34;"),
("'polida' | 'assento', LazyLoop","'polida' | 'assento' | 'calha' | 'calhaL' | 'ressoa', LazyLoop"),
(" // (s10: a túnica no banco)\n"," // (s10: a túnica no banco)\n      // (s12: o dado na calha, aqui perto; o mesmo, lá no fundo do abismo; e a rocha do abismo respondendo, por baixo)\n      calha: mk('c5_calha', { lp: 4200, pan: true, verb: [this.space, 0.3] }),\n      calhaL: mk('c5_calha', { lp: 1600, pan: true, verb: [this.verbSend, 0.8] }),\n      ressoa: mk('c5_polida', { lp: 300, verb: [this.verbSend, 0.9] }),\n"),
("assento: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 } };","assento: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 }, calha: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 }, calhaL: { em: -9, v: 0, pan: 0, r: 1, lp: 2000 }, ressoa: { em: -9, v: 0, pan: 0, r: 1, lp: 300 } };"),
("for (const k of ['trilho', 'polida', 'assento'] as const)","for (const k of ['trilho', 'polida', 'assento', 'calha', 'calhaL', 'ressoa'] as const)"),
("q.set(on ? c.v : 0, now, on ? 0.035 : 0.02, c.r);","q.set(on ? c.v : 0, now, k === 'ressoa' ? 0.6 : on ? 0.035 : 0.02, c.r);"),
])
ed('src/scene/audioCap5.ts',[
("26ª a 28ª levas","26ª a 29ª levas"),
("  forte: [0, 1.5], fraco: [1.8, 0.9], // c5_correntes\n","  forte: [0, 1.5], fraco: [1.8, 0.9], // c5_correntes\n  pedrinhas: [2.25, 0.6], tear: [2.95, 0.5], pano: [3.5, 0.55], cuia: [4.15, 0.38], // c5_gente (os passos, antes: `anda11`)\n  no: [0, 0.3], fresta: [0.35, 0.56], fundo: [0.95, 0.8], // c5_descida\n"),
("// OS LAÇOS DAS SALAS 7, 8 E 10, chamados","// OS LAÇOS DAS SALAS 7, 8, 10 E 12, chamados"),
("readonly ['trilho' | 'polida' | 'assento', number,","readonly ['trilho' | 'polida' | 'assento' | 'calha' | 'calhaL' | 'ressoa', number,"),
("`v` = a velocidade dele\n};","`v` = a velocidade dele\n  calha: ['calha', 0.3, 1, 4200], // (s12) o dado na calha: `v` = quão perto\n  calhaL: ['calhaL', 0.22, 0.86, 2400], // o mesmo, longe, no eco do abismo\n  ressoa: ['ressoa', 0.5, 0.42, 420], // e a rocha que responde, mais a cada braseiro\n};"),
("  const p = lado(pan, 0.7);\n  if (key === 'c5gole') {","""  const p = lado(pan, 0.7);
  // ── (s11, «Casa Cheia») a gente ocupada: uma coisa por vez, do lugar de cada um. Ninguém fala ──
  switch (key) {
    case 'c5pagina': // quem lê vira a página
      M.s('book_flip1', 0.16 * v, 0.9, 0, 0.3, p, 3200);
      return;
    case 'c5pano11': // quem espera de pé ajeita a roupa
      M.s('c5_gente', 0.2 * v, 0.92, 0, 0.3, p, 2600, ...AT.pano);
      return;
    case 'c5pedrinhas': // quem está curvado põe pedrinhas em fila
      M.t('c5_gente', 0.17 * v, 0.95, 0, 0.35, p, 0, ...AT.pedrinhas);
      return;
    case 'c5tear': // a lançadeira vai e vem duas vezes
      M.t('c5_gente', 0.24 * v, 1, 0, 0.35, p, 0, ...AT.tear);
      M.t('c5_gente', 0.19 * v, 0.95, 0.72, 0.35, p, 0, ...AT.tear);
      return;
    case 'c5cuia': // uma cuia posta no chão
      M.t('c5_gente', 0.2 * v, 1, 0, 0.35, p, 0, ...AT.cuia);
      return;
  }
  if (key === 'c5gole') {"""),
("  // o dente e a queda; o último algarismo é o tambor","""  switch (key) {
    // ── (s11, «Casa Cheia») OS ECOS COMO PEÇA. Nada diz quem falta, nem que pedra está errada ──
    case 'le11': // a pedra se lê: a chama pequena pega em cima dela. Sempre a mesma, tenha alguém ali ou não
      M.s('ignite_small', 0.3 * v, 1.15, 0, 0.3, p, 3000, 0, 0.6);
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
      M.t('c5_descida', 0.42 * v, 1.15, 0, 0.3, p, 0, ...AT.no);
      return;
    case 'largaP': // na pequena
      M.t('c5_descida', 0.42 * v, 1.15, 0, 0.3, p, 0, ...AT.no);
      return;
    case 'no': // a quina da bifurcação: a mesma, por cima ou por baixo
      M.t('c5_descida', 0.5 * v, 1, 0, 0.3, p, 0, ...AT.no);
      return;
    case 'noL': // lá no abismo
      M.s('c5_descida', 0.5 * v, 0.88, 0.04, 0.9, p, 1500, AT.no[0], 0.3, true);
      return;
    case 'paraP': // ele cai no braseiro da calha pequena
      M.t('c5_descida', 0.34 * v, 1.2, 0, 0.3, p, 0, AT.fundo[0], 0.3);
      return;
    case 'paraL': // e para no fundo do abismo
      M.s('c5_descida', 0.7 * v, 0.8, 0.05, 1, p, 1300, ...AT.fundo, true);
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
    M.t('c5_gente', (0.36 * v) / Math.sqrt(quem), 1, 0, 0.3, lado(pan, 0.8), 600 + 2000 * Math.min(1, v), 0.44 * +a[1] + 0.22 * +a[2], 0.2);
    return;
  }
  // o dente e a queda; o último algarismo é o tambor"""),
("export function cap5(M: Mesa, key","const pisadas = new WeakMap<Mesa, { t: number; i: string }[]>();\nexport function cap5(M: Mesa, key"),
])
ed('public/sw.js',[("sentenca-v408","sentenca-v409")])
# s10: o fogo de chão
ed('src/scene/engine/lights.ts',[
("      if (((c >> 16) & 255) < 0xf0 || ((c >> 8) & 255) > 0xa8) return;\n      const k = sl.w *","      const ouve = sl.em!.ouve ?? 1; // (um fogo de luz mais clara, que a cor não acusa, diz ele mesmo quanto se ouve)\n      if (sl.em!.ouve === undefined && (((c >> 16) & 255) < 0xf0 || ((c >> 8) & 255) > 0xa8)) return;\n      const k = ouve * sl.w *"),
])
