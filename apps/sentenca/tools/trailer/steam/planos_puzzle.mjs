// OS PLANOS DE PUZZLE do trailer da Steam (docs/TRAILER_STEAM.md): um gesto e um efeito que se lê sem som. Coordenadas LOCAIS da sala, tempos em segundos.
// NENHUM mostra a solução: cada um é um erro bonito, um passo solto do meio ou uma coisa fora de ordem (o porquê está em cima de cada plano).
const SEM_DICA = '.facechip{display:none!important}.eco-tut{display:none!important}';
const fino = (C) => C.ev(() => window.__mdd.cfg('pixel', 'fino')); // (o tamanho de pixel «fino», do menu do jogo)

export const PLANOS_PUZZLE = {
  // Entulho (Troca + Fogo): o dado toca o braseiro, o fogo pula para a boca do óleo do outro lado da sala, corre pelo chão inteiro, e a abóbada vem abaixo.
  // Não entrega: é o primeiro erro da sala (acender sem trocar nada): as trancas ficam na porta e a Casa recusa.
  // As Gangorras: o dado cai numa calha, o fogo desce por ela até o braseiro e pula para a calha vizinha (um começo errado, não a solução)
  puz_rede: {
    ir: 'asgangorras', secs: 4.2, hz: 0.8, mostra: SEM_DICA,
    async setup(C) { await fino(C); await C.face(3); await C.espera(1); await C.place(-1.5, -7.9, [0, 1.5, -12.6]); await C.espera(0.4); },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : 0.5;
      await C.uma(t, 0.25, 'arremesso', () => C.act());
      await C.uma(t, 1.25, 'olha', () => C.olha(1.5, 1.0, -12.0)); // (o fogo fica à esquerda do dado que volta)
    },
    info: (C) => C.ev(() => window.__gangorras.state().lit),
  },
  // O Móbile: a corda de cima do prato do meio queima e a pedra cai no prato (uma das cordas erradas)
  puz_movel: {
    ir: 'omobile', secs: 4.4, hz: 0.7, mostra: SEM_DICA,
    async setup(C) { await fino(C); await C.face(3); await C.espera(1); await C.place(-1.6, -6.6, await C.ev(() => window.__movel.corda('Q:cima'))); await C.espera(0.4); },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : 0.5;
      await C.uma(t, 0.25, 'arremesso', () => C.act());
      await C.uma(t, 1.35, 'olha', () => C.olha(0.1, 2.1, -9.6));
    },
    info: (C) => C.ev(() => window.__movel.state().cordas),
  },
  // O Claustro do Vento: o cesto alto pega e o vento leva o fogo para as cortinas escritas (a armadilha óbvia da sala, não a solução)
  puz_vento: {
    ir: 'oclaustrodovento', secs: 6, hz: 0.7, mostra: SEM_DICA,
    async setup(C) { await fino(C); await C.face(3); await C.espera(1); await C.place(-0.84, -9.74, [0, 2.8, -12]); await C.ev(() => window.__vento.setWind(0.4)); await C.espera(0.4); },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : 0.5;
      await C.uma(t, 0.25, 'arremesso', () => C.act());
      await C.uma(t, 1.9, 'olha', () => C.olha(-0.6, 2.9, -16));
    },
    info: (C) => C.ev(() => { const s = window.__vento.state(); return [s.fires, s.banners]; }),
  },
  puz_entulho: {
    ir: 'entulho', secs: 3.3, hz: 0.9, mostra: SEM_DICA,
    async setup(C) {
      await fino(C); await C.face(3); await C.espera(0.5);
      await C.ev(() => window.__mdd.drop(-5.6, 1.4, -4.4)); await C.espera(1.2);
      if (await C.ev(() => window.__mdd.state().dieState !== 'hand')) await C.act();
      await C.espera(2); await C.face(4); await C.espera(0.6);
      await C.ev(() => window.__mdd.trocaToque('O')); await C.espera(0.4);
      await C.place(1.3, -1.8, [-5.6, 2.1, -4.4], 2); await C.espera(0.3);
    },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : 0.5;
      await C.uma(t, 0.25, 'arremesso', () => C.act());
      await C.uma(t, 0.65, 'olha', () => C.olha(-0.6, 1.5, -10));
      await C.glide(t, 1.7, 2.5, [-0.6, 1.5, -10], [2.4, 1.7, -10]); // (a laje que cai fica à esquerda do dado)
      if (!C.feitos.has('fogo') && (await C.ev(() => !!window.__entulho().corrida))) { C.feitos.add('fogo'); C.mark('fogo', t); }
    },
  },
  // A Obra Parada (Troca): o ✕ na lanterna do andaime, o dado na pedra da parede, e as duas trocam: a luz muda de lugar com a lanterna.
  // Não entrega: a sala pede a lanterna noutro gancho (longe dali), e esta pedra não é a que a porta quer.
  puz_lanterna: {
    ir: 'obraparada', secs: 3.6, hz: 1.5, mostra: SEM_DICA,
    async setup(C) { await fino(C); await C.face(4); await C.espera(2); await C.place(-1.7, -4.6, [-4, 2, -5.9]); await C.espera(0.4); },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : t < 1.6 ? 0.4 : Math.min(1, t - 1.5);
      await C.uma(t, 0.2, 'marca', () => C.act());
      await C.uma(t, 0.85, 'olhaPedra', () => C.olha(-7.85, 3.9, -3));
      await C.uma(t, 1.45, 'arremesso2', () => C.act());
      await C.uma(t, 1.6, 'olhaAsDuas', () => C.olha(-4.8, 1.9, -5.4));
    },
  },
  // Bem Encerado (Deslizar): o dado desliza pela faixa, vira a esquina, a alavanca desce, e a luz corre atrás pelo caminho que ele riscou: o tambor vira.
  // Não entrega: a alavanca é puxada cedo demais (o relógio pede quatro tambores e um caminho de nove empurrões; este morre no primeiro e a Casa recusa).
  puz_relogio: {
    ir: 'bemencerado', secs: 4, hz: 0.7, sway: 0.5, mostra: SEM_DICA,
    async setup(C) {
      await fino(C); await C.face(5); await C.espera(0.5);
      await C.place(-2.6, -14.75, [-2.6, 0.3, -10], 2);
      await C.ev(() => window.__mdd.drop(-4, 0.4, -10)); await C.espera(1.4);
      await C.place(-5.7, -10.75, [-1.3, 0.35, -9.2]); await C.espera(0.4);
    },
    async each(t, C) {
      const parado = () => C.ev(() => !window.__mdd.entao().deslizando);
      await C.uma(t, 0.03, 'empurra1', () => C.ev(() => window.__mdd.entaoEmpurra('a')));
      if (t > 0.6 && !C.feitos.has('empurra2') && (await parado())) await C.uma(t, 0, 'empurra2', () => C.ev(() => window.__mdd.entaoEmpurra('A')));
      else if (C.feitos.has('empurra2') && !C.feitos.has('alavanca') && t > C.marks.empurra2 + 0.2 && (await parado()))
        await C.uma(t, 0, 'alavanca', () => C.ev(() => { for (const k of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(k, { code: 'KeyE', key: 'e', bubbles: true })); }));
      await C.glide(t, 0.6, 2.6, [-1.3, 0.35, -9.2], [-1.3, 0.75, -8.5]);
      if (!C.feitos.has('vira') && (await C.ev(() => window.__c5encerado().mostra.startsWith('A0')))) { C.feitos.add('vira'); C.mark('vira', t); }
    },
  },
  // Cinza Fria (Fogo): o tempo volta (a cinza vira lenha, as pedras sobem) e o fogo acontece outra vez: uma fogueira pega, a corda parte, a pedra despenca.
  // Não entrega: a sala pede a ORDEM em que seis fogueiras arderam; esta começa pela errada.
  puz_cinza: {
    ir: 'cinzafria', secs: 3.8, hz: 0.7, sway: 0.7, mostra: SEM_DICA,
    async setup(C) {
      await fino(C); await C.face(3); await C.espera(0.6);
      await C.place(-6.0, -10.7, [-0.5, 1.0, -14.2], 1); await C.espera(0.5);
      await C.ev(() => window.__c5cinzaCorre(['n1', 'n4', 'n0', 'n5', 'n2']));
    },
    async each(t, C) { await C.glide(t, 1.6, 3.4, [-0.5, 1.0, -14.2], [-1.3, 1.2, -14.2]); },
    info: (C) => C.ev(() => window.__c5cinza().marcas),
  },
};
