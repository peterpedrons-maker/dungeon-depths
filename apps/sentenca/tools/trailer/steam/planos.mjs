// OS PLANOS DO TRAILER DA STEAM (docs/TRAILER_STEAM.md). Coordenadas LOCAIS da sala, tempos em segundos. Nenhum plano mostra uma solução.
const T = { pt: 0, en: 1, es: 2 }[process.env.TLANG ?? 'pt'];
const L = (...x) => x[T];

const SEM_FACE = '.facechip{display:none!important}';
const SEM_DICA = '.eco-tut{display:none!important}';
// (o balão do dado 1,5 vez maior, com o bico no mesmo lugar)
const BALAO = '.boato{display:flex!important;scale:1.5;transform-origin:50% 0;transform:translate(-50%,calc(-100% - var(--die-up,19vh)/1.5))!important;animation:none!important}';
// os palpites do jogador, embaixo dos símbolos da parede (a opção do jogo, §323). Nunca a resposta: o que ele ACHA, quase sempre errado
const anota = (C, notas) => C.ev(async (n) => {
  const c = (await import('/src/story/config.ts')).configStore, d = (await import('/src/story/diary.ts')).diaryStore;
  c.set({ ...c.get(), glyphNotes: true });
  const o = d.get();
  d.set({ ...o, notes: { ...o.notes, ...n } });
}, notas);
const P = {
  porta: L('uma porta?', 'a door?', '¿una puerta?'), ponte: L('uma ponte?', 'a bridge?', '¿un puente?'), boca: L('boca?', 'mouth?', '¿boca?'),
  muitos: L('muitos', 'many', 'muchos'), subir: L('subir?', 'climb?', '¿subir?'), poco: L('poço?', 'a well?', '¿pozo?'), olho: L('olho?', 'eye?', '¿ojo?'), fim: L('fim?', 'end?', '¿fin?'),
};
// O Tribunal dos Rumores: a frase grande da parede do fundo, com o dado à direita dela
const FRASE = { cfg: { glyphNotes: true, uiSize: 140 }, ir: 'otribunaldosrumores', mostra: SEM_FACE, giz: false };
const naFrase = async (C, x = -3.1, z = -13.0) => { await C.face(3); await C.espera(1); await C.place(x, z, [-3.0, 1.25, -15.97]); };
// o caderno aberto numa palavra (já aberto quando o plano começa) e a anotação do jogador entrando letra a letra
const caderno = (w, nota, secs = 2.5, antes = '') => ({
  ir: 'ovestibulo', secs, livre: true, mostra: SEM_FACE,
  async setup(C) {
    await C.face(3); await C.espera(0.5);
    await C.ev((w) => { for (const x of ['acender', 'n2', 'ordem', 'todos', 'conf', 'antes', 'igual', 'voce', 'porta', 'depois']) window.__mdd.seen(x); }, w);
    if (antes) await anota(C, { [w]: antes });
    await C.ev(() => window.__mdd.diary(true));
    await C.espera(2.5);
    await C.ev((w) => window.__mdd.bookClick('word:' + w), w);
    await C.espera(2);
    await C.ev(() => window.__mdd.bookClick('edit:note'));
    await C.espera(0.3);
  },
  async each(t, C) {
    const n = Math.max(0, Math.min(nota.length, Math.floor((t - 0.4) * 15)));
    if (n === (C.n ?? 0)) return;
    C.n = n;
    C.mark('letra' + n, t);
    await C.ev((v) => { const a = document.querySelector('textarea'); a.value = v; a.setSelectionRange(v.length, v.length); a.dispatchEvent(new Event('input')); }, (antes ? antes + '\n' : '') + nota.slice(0, n));
  },
});

export const PLANOS = {
  // 0 · a primeira conversa, como ela é no jogo (engine/opening.ts, fases 10 a 11.5): o dado caído no fundo do Poço abre os olhos, leva um susto, olha em
  // volta, olha para quem joga e fala, em símbolos, sem tradução; depois a mão o pega. A cena do Escrivão no alto do poço passa inteira ANTES, sem gravar
  dado_acorda: {
    url: '?titulo=0&splash=0&intro=poco&aviso=0&lang=' + (process.env.TLANG ?? 'pt'), secs: 18.6, livre: true, giz: false,
    // (o balão 2,4 vezes maior, com o bico no mesmo lugar, e a câmera mais perto do que a da cena: numa janela pequena o rosto e os símbolos têm de se ler)
    mostra: SEM_FACE + '.boato{display:flex!important;scale:2.4;transform-origin:50% 0;transform:translate(calc(-50%/2.4),calc(-100% - var(--die-up,19vh)/2.4))!important;animation:none!important}',
    async setup(C) {
      let porta = false, n = 0;
      for (let k = 0; k < 2600; k++) {
        await C.step(1, 50);
        const o = await C.ev(() => ({ ph: window.__mdd.opening().ph, cc: window.__mdd.opening().cine, walk: window.__mdd.opening().walk, next: !!document.querySelector('.dlg-next'), dlg: !!document.querySelector('.dlg'), pr: document.querySelector('.prompt span')?.textContent ?? '' }));
        if (o.ph !== null && o.ph >= 11) { await C.step(20, 50); break; }
        if (o.next && ++n > 6) { n = 0; await C.page.keyboard.press('Enter'); }
        if (!porta && k > 20 && o.ph === null && !o.dlg && !o.walk) { porta = true; await C.ev(() => window.__mdd.placeIn(0, 0, -7.6, 0, 0)); await C.step(4, 50); }
        if (porta && o.ph === null && o.pr && k % 12 === 0) await C.ev(() => window.__mdd.interact());
        if (k % 200 === 0) console.log(k, JSON.stringify(o));
      }
    },
    async each(t, C) {
      const { ph, n, g } = await C.ev(() => ({ ph: window.__mdd.opening().ph, n: document.querySelectorAll('.boato svg,.boato canvas').length, g: { cam: window.__mdd.three().camera.position.toArray(), die: window.__mdd.pocoMundo().die } }));
      C.G ??= g;
      if (ph === 11.5) await C.uma(t, 0, 'fala', () => {});
      if (C.marks.linha2 == null && (C.max ?? 0) >= 2 && n < 2) C.mark('linha2', t); // (o balão da 1ª frase fechou: vem a segunda)
      C.max = Math.max(C.max ?? 0, n);
      if (ph === null) await C.uma(t, 0, 'fim', () => {});
      if (C.marks.fim != null) { await C.uma(t, C.marks.fim + 0.2, 'pega', () => C.ev(() => { window.__trailerCam = undefined; window.__mdd.interact(); })); }
      if (C.marks.pega != null) return;
      // a câmera, na linha do olhar de quem joga: baixa, chegando devagar; na segunda frase, mais perto
      const l2 = C.marks.linha2, k = l2 == null ? 0.8 - 0.015 * t : 0.57 - 0.008 * (t - l2), alt = l2 == null ? 0.44 : 0.3;
      const pos = C.G.cam.map((v, i) => C.G.die[i] + (v - C.G.die[i]) * k);
      pos[1] = 0.22 + alt;
      await C.ev((c) => (window.__trailerCam = c), { p: pos, t: [C.G.die[0], 0.22 + (l2 == null ? 0.2 : 0.17), C.G.die[2]], fov: 40 });
    },
  },
  // 1 · o Tribunal: escrita em todas as paredes, em três olhares lentos com corte seco (um giro rápido pela sala fazia as pedras cintilarem), e a mensagem
  // vem por cima do terceiro, que para diante da frase do fundo
  parede_a: { ...FRASE, secs: 2.6, hz: 0.5, async setup(C) { await C.face(3); await C.espera(1); await C.place(-2.9, -0.5, [-6.17, 1.75, -0.9]); await C.anda(-3.4, -0.7, 0.3); } },
  parede_b: { ...FRASE, secs: 2.6, hz: 0.5, async setup(C) { await C.face(3); await C.espera(1); await C.place(1.6, -3.6, [6.17, 1.7, -5.0]); await C.anda(2.1, -3.8, 0.3); } },
  parede_abre: { ...FRASE, secs: 5, hz: 0.5, async setup(C) { await naFrase(C, -3.05, -11.9); await C.anda(-3.0, -13.1, 0.3); } },
  // 3 · a frase com os primeiros palpites
  parede_palpite1: { ...FRASE, secs: 4, hz: 0.6, async setup(C) { await anota(C, { todos: P.muitos, brasa: P.boca, ordem: P.porta }); await naFrase(C); await C.anda(-3.0, -13.5, 0.12); } },
  // 6 · os palpites mudaram
  parede_palpite2: { ...FRASE, secs: 4, hz: 0.6, async setup(C) { await anota(C, { acender: P.subir, todos: P.muitos, brasa: P.poco, ordem: P.ponte }); await naFrase(C); await C.anda(-3.0, -13.5, 0.12); } },
  // o fim: o corredor que desce para a luz. As pedras se soltam e por baixo delas não há parede, há escrita; e a luz do fundo cresce até o branco, de onde
  // nasce o nome do jogo (cartoes.html). Só o corredor: nada do que vem depois dele
  fim_tunel: {
    ir: 'adescida', secs: 4.2, mostra: SEM_FACE, hz: 0.8, sway: 0.5, giz: false,
    async setup(C) { await C.face(3); await C.espera(1); await C.place(-5.05, -63.5, [-5.05, -43, -24]); await C.espera(0.5); await C.anda(-5.05, -46, 3.1); await C.espera(0.3); },
    info: (C) => C.ev(() => window.__mdd.state().z),
  },
  fim_luz: {
    ir: 'adescida', secs: 4.4, mostra: SEM_FACE, hz: 0.9, sway: 0.4, giz: false,
    async setup(C) { await C.face(3); await C.espera(1); await C.place(-5.05, -31, [-5.05, -45.2, 5]); await C.espera(0.5); await C.anda(-5.05, -12, 4.2); await C.espera(0.3); },
    info: (C) => C.ev(() => window.__mdd.state().z),
  },
  // 6 · o Fogo: O Fogo que Corre: o dado no braseiro da frente e o fogo correndo pelas canaletas da parede (não é a solução, que pede outra ordem)
  face_fogo: {
    ir: 'ofogoquecorre', secs: 4.6, hz: 0.9, mostra: SEM_DICA,
    async setup(C) { await C.face(3); await C.espera(1.5); await C.place(2.3, -2.3, [0, 2.5, -3.8]); await C.espera(0.3); },
    async each(t, C) {
      C.op.sway = Math.min(1, Math.max(0, (t - 0.5) / 0.7));
      await C.uma(t, 0.4, 'arremesso', () => C.act());
      await C.uma(t, 1.25, 'olha', () => C.olha(0.4, 1.9, -3.8));
      await C.glide(t, 2.1, 3.3, [1.5, 1.5, -3.8], [5.3, 0.9, -3.8]);
    },
  },
  // 1b · O Vestíbulo: a porta de pedra subindo (com os dois braseiros acesos fora do quadro)
  abre_porta: {
    ir: 'ovestibulo', secs: 3.6, hz: 0.8, mostra: SEM_FACE,
    async setup(C) {
      await C.face(3); await C.espera(1);
      const so = await C.ev(() => window.__mdd.sockets(window.__mdd.state().room));
      C.SO = so;
      await C.ev((s) => window.__mdd.drop(s[0], s[1] + 0.3, s[2]), so[0]);
      await C.espera(4);
      const [ex, ez, dx, dz] = (await C.ev(() => { const m = window.__mdd; return m.footprints()[m.state().room]; })).exit;
      C.D = [ex, ez, dx, dz];
      await C.place(ex - dx * 4.2 + dz * 0.3, ez - dz * 4.2 - dx * 0.3, [ex, 1.5, ez]);
      await C.ev((s) => { window.__noDieHand = true; window.__mdd.drop(s[0], s[1] + 0.3, s[2]); }, so[1]);
      await C.espera(0.4);
    },
    async each(t, C) {
      if (!C.volta && (await C.ev(() => window.__mdd.state().dieState)) === 'hand') { C.volta = true; await C.ev(() => (window.__noDieHand = false)); C.mark('dadoVolta', t); }
      await C.uma(t, 1.0, 'olha', () => C.olha(C.D[0], 2.0, C.D[1]));
      await C.uma(t, 1.4, 'anda', () => C.anda(C.D[0] + C.D[2] * 2, C.D[1] + C.D[3] * 2, 1.6));
    },
  },
  // 1a · O Que a Casa Confirma: uma frase inteira na parede; o dado no braseiro dela e a luz correndo de símbolo em símbolo
  abre_frase: {
    ir: 'oqueacasaconfirma', secs: 4, hz: 0.7, mostra: SEM_FACE,
    async setup(C) { await C.face(3); await C.espera(1); await C.place(-3.0, -13.0, [-5.47, 1.85, -13.1]); },
    async each(t, C) {
      await C.uma(t, 0.7, 'arremesso', () => C.act());
      await C.glide(t, 1.3, 2.6, [-5.47, 1.85, -13.1], [-5.47, 1.75, -13.25]);
    },
  },
  // 6 · as faces (aqui a figura da face fica na tela)
  face_peso: {
    ir: 'aplaca', secs: 3.6, hz: 1, mostra: SEM_DICA,
    async setup(C) { await C.face(2); await C.espera(2); await C.place(0, -2.95, [0, 0, -5.45]); },
    async each(t, C) {
      await C.uma(t, 0.3, 'posiciona', () => C.put());
      await C.glide(t, 1.0, 2.2, [0, 0.4, -5.2], [0.1, 1.55, -3.6]);
    },
  },
  // Vertigem (Peso), de perto: o dado pesado na placa e a ponte levadiça desce na frente dele. É o engano de todo mundo (a porta não abre).
  ponte_peso: {
    ir: 'vertigem', secs: 3.4, hz: 1.4, giz: false, mostra: SEM_DICA + SEM_FACE,
    async setup(C) { await C.face(2); await C.espera(1.5); await C.place(0.3, -4.1, [0.75, 0.1, -5.5]); await C.espera(0.5); },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : 0.6;
      await C.uma(t, 0.25, 'posiciona', () => C.put());
      await C.glide(t, 0.6, 1.25, [0.75, 0.1, -5.5], [5.5, 1.35, -5.6]);
    },
  },
  face_eco: {
    ir: 'vertigem', secs: 5, hz: 0.9, mostra: SEM_DICA,
    async setup(C) { await C.face(2); await C.espera(2); await C.place(1.5, -8.8, [-0.6, 0, -10.3]); },
    async each(t, C) {
      await C.uma(t, 0.3, 'posiciona', () => C.put());
      await C.uma(t, 1.0, 'olha', () => C.olha(-0.6, 0.25, -10.3));
      await C.uma(t, 1.8, 'deNovo', () => C.face(1));
      await C.uma(t, 2.8, 'recolhe', () => C.act());
      await C.uma(t, 3.2, 'anda', () => { C.anda(0.5, -9.6, 0.9); C.olha(-0.45, 0.2, -10.3); });
    },
  },
  // a Troca: Pedra Solta (cap. 4): o ✕ na pedra do tablado, e ela aparece no buraco da passarela
  face_troca: {
    ir: 'pedrasolta', secs: 4.6, hz: 1.1, giz: false, mostra: SEM_DICA,
    async setup(C) { await C.face(4); await C.espera(1.5); await C.place(1.0, -8.0, [3.0, 0.6, -11.4]); },
    async each(t, C) {
      await C.uma(t, 0.3, 'marca', () => C.act());
      await C.uma(t, 1.35, 'olha', () => C.olha(0, -0.3, -9.7));
      await C.uma(t, 2.35, 'troca', () => C.act());
    },
  },
  // o Deslizar: Pedra Molhada (cap. 5): o dado escorrega pela calha e passa por baixo da grade, onde o jogador não passa
  face_deslizar: {
    ir: 'pedramolhada', secs: 3.8, hz: 1, giz: false, mostra: SEM_DICA,
    async setup(C) {
      await C.face(5); await C.espera(1.5); await C.place(-0.6, -12.9, [-2, 0, -11]); await C.put(); await C.espera(2);
      await C.place(-1.1, -13.1, [-2, 0.1, -10.2]);
    },
    async each(t, C) {
      await C.uma(t, 0.1, 'olha', () => C.olha(-2, 0.2, -7));
      await C.uma(t, 0.9, 'empurra', () => C.act());
      await C.uma(t, 1.0, 'anda', () => C.anda(-0.9, -10.6, 1.3));
    },
  },
  // o Escrivão de longe: a janela de grade de Os Nichos e a Cisterna (a 1ª vez: a cena do jogo conduz o olhar)
  mundo_escrivao: {
    ir: 'osnichoseacisterna', secs: 4.2, giz: false, livre: true, mostra: SEM_FACE,
    // (o dado na mão, com a janela à esquerda dele; o Escrivão entra no arco iluminado uns 6 s depois, e vira o capuz no meio dele)
    async setup(C) { await C.face(3); await C.espera(1); await C.place(-6.0, -7, [-13, 1.6, -8.4]); await C.espera(6.4); },
  },
  // 4 · o dado no centro diz VOCÊ
  dado_voce: {
    ir: 'ovestibulo', secs: 3, livre: true, mostra: SEM_FACE + BALAO,
    async setup(C) { await C.face(3); await C.espera(1); await C.place(0, -3, [0, 1.5, -12]); await C.ev(() => window.__mdd.dieCenter(true)); await C.espera(1.2); },
    async each(t, C) { await C.uma(t, 0.2, 'fala', () => C.ev(() => window.__mdd.dieSay(['voce']))); },
  },
  // o dado jogado num braseiro: acende, e o olhar sobe à frase
  aprende_fogo: {
    ir: 'ovestibulo', secs: 4, mostra: SEM_FACE,
    async setup(C) { await C.face(3); await C.espera(2); await C.place(2.25, -2.5, [3.7, 1.1, -5]); },
    async each(t, C) {
      C.op.sway = t < 0.5 ? 0 : Math.min(1, t - 0.5);
      await C.uma(t, 0.4, 'arremesso', () => C.act());
    },
  },
  // (os quatro planos do caderno saem de `caderno`, no fim do arquivo)
  // o fim: o dado no centro da tela pergunta, só em símbolos
  fim_dado: {
    ir: 'ovestibulo', secs: 7, livre: true, mostra: SEM_FACE + BALAO,
    async setup(C) { await C.face(3); await C.espera(1); await C.place(0, -3, [0, 1.5, -12]); },
    async each(t, C) {
      await C.uma(t, 0.3, 'centro', () => C.ev(() => window.__mdd.dieCenter(true)));
      await C.uma(t, 1.6, 'fala', () => C.ev(() => window.__mdd.dieSay(['voce', 'ler', 'perg'])));
    },
  },
  caderno_porta: caderno('ordem', P.porta, 2.2),
  caderno_ponte: caderno('ordem', P.ponte, 2.2, P.porta),
  caderno_brasa: caderno('brasa', L('braseiro', 'brazier', 'brasero')),
  caderno_voce: caderno('voce', L('você', 'you', 'tú'), 2),
  caderno_ler: caderno('ler', L('ler', 'read', 'leer'), 2),
  caderno_perg: caderno('perg', L('pergunta', 'question', 'pregunta'), 2),
};
