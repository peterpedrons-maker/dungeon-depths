// OS PLANOS DO TRAILER DA STEAM (docs/TRAILER_STEAM.md). Coordenadas LOCAIS da sala, tempos em segundos. Nenhum plano mostra uma solução.
const T = { pt: 0, en: 1, es: 2 }[process.env.TLANG ?? 'pt'];
const L = (...x) => x[T];

const SEM_FACE = '.facechip{display:none!important}';
const SEM_DICA = '.eco-tut{display:none!important}';
// (o balão do dado 1,5 vez maior, com o bico no mesmo lugar)
const BALAO = '.boato{display:flex!important;scale:1.5;transform-origin:50% 0;transform:translate(-50%,calc(-100% - var(--die-up,19vh)/1.5))!important;animation:none!important}';
// o caderno aberto numa palavra (já aberto quando o plano começa) e a anotação do jogador entrando letra a letra
const caderno = (w, nota, secs = 2.5) => ({
  ir: 'ovestibulo', secs, livre: true, mostra: SEM_FACE,
  async setup(C) {
    await C.face(3); await C.espera(0.5);
    await C.ev((w) => { for (const x of ['acender', 'n2', 'brasa', 'voce', 'ler', 'perg']) window.__mdd.seen(x); window.__mdd.diary(true); }, w);
    await C.espera(2.5);
    await C.ev((w) => window.__mdd.bookClick('word:' + w), w);
    await C.espera(2);
    await C.ev(() => window.__mdd.bookClick('edit:note'));
    await C.espera(0.3);
  },
  async each(t, C) {
    const n = Math.max(0, Math.min(nota.length, Math.floor((t - 0.45) * 14)));
    if (n === (C.n ?? 0)) return;
    C.n = n;
    C.mark('letra' + n, t);
    await C.ev((v) => { const a = document.querySelector('textarea'); a.value = v; a.setSelectionRange(v.length, v.length); a.dispatchEvent(new Event('input')); }, nota.slice(0, n));
  },
});

export const PLANOS = {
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
    // (sem o dado na mão, que tapa a janela; ele entra no arco iluminado uns 6 s depois, e vira o capuz no meio dele)
    async setup(C) { await C.face(3); await C.ev(() => { window.__noDieHand = true; }); await C.espera(1); await C.place(-6.0, -7, [-13, 1.6, -7]); await C.espera(6.4); },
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
  caderno_brasa: caderno('brasa', L('braseiro', 'brazier', 'brasero')),
  caderno_voce: caderno('voce', L('você', 'you', 'tú'), 2),
  caderno_ler: caderno('ler', L('ler', 'read', 'leer'), 2),
  caderno_perg: caderno('perg', L('pergunta', 'question', 'pregunta'), 2),
};
