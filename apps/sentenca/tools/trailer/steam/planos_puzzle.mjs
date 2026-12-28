// OS PLANOS DE PUZZLE do trailer da Steam (docs/TRAILER_STEAM.md): um gesto e um efeito que se lê sem som. Coordenadas LOCAIS da sala, tempos em segundos.
// NENHUM mostra a solução: cada um é um erro bonito, um passo solto do meio ou uma coisa fora de ordem (o porquê está em cima de cada plano).
const SEM_DICA = '.facechip{display:none!important}.eco-tut{display:none!important}';
const fino = (C) => C.ev(() => window.__mdd.cfg('pixel', 'fino')); // (o tamanho de pixel «fino», do menu do jogo)

// risca a giz, ao longo do tempo (de t0, durante d segundos), a palavra EU na casa de escrever de Arrepio: o quadrado e o ponto de baixo
const TRACO = [[-0.25, 0.25], [-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]];
async function risca(t, C, t0, d) {
  const u = Math.min(1, (t - t0) / d);
  if (u <= 0 || C.riscoFim) return;
  const na = (dx, dy) => C.W(-6 - dx, 1.45 + dy, -9.621);
  const pos = (v) => { const k = Math.min(3, Math.floor(v * 4)), f = v * 4 - k; return TRACO[k].map((a, i) => a + (TRACO[k + 1][i] - a) * f); };
  const ate = Math.min(1, u / 0.82), de = C.riscoU ?? 0;
  if (ate > de) {
    const pts = [];
    const n = Math.max(2, Math.ceil((ate - de) * 60));
    for (let i = 0; i <= n; i++) pts.push(await na(...pos(de + ((ate - de) * i) / n)));
    await C.ev((ps) => window.__mdd.stroke(ps.map((p) => window.__mdd.ndc(...p))), pts);
    C.riscoU = ate;
  }
  if (u >= 0.95) { // o ponto: um toque com o giz
    const pts = []; for (const [x, y] of [[0, 0], [0.012, 0], [0, 0.012], [-0.012, 0], [0, -0.012], [0, 0]]) pts.push(await na(x, -0.15 + y));
    await C.ev((ps) => window.__mdd.stroke(ps.map((p) => window.__mdd.ndc(...p))), pts);
    C.riscoFim = true; C.mark('ponto', t);
  }
}

export const PLANOS_PUZZLE = {
  // ── O ECO E O GIZ (28/12, pedido do Pedro: «menos puzzle envolvendo fogo e outros envolvendo o Eco e o Giz») ──
  // Vertigem (Peso + Eco): o dado pesa na placa e a ponte desce; ele volta para a mão, no lugar fica um dado de pontos de luz, e a ponte continua no chão.
  // Não entrega: é o primeiro eco que todo mundo faz, na placa errada (quem atravessa assim fica preso do lado de lá).
  eco_ponte: {
    ir: 'vertigem', secs: 4.4, hz: 1.2, mostra: SEM_DICA,
    async setup(C) { await C.ev(() => window.__mdd.cfg('pixel', 'medio')); /* (o eco lê-se melhor no tamanho de sempre) */ await C.face(2); await C.espera(1.5); await C.place(-0.2, -3.6, [0.75, 0.1, -5.5]); await C.espera(0.5); },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : 0.6;
      await C.uma(t, 0.15, 'posiciona', () => C.put());
      await C.glide(t, 0.4, 1.0, [0.75, 0.1, -5.5], [2.05, 0.5, -5.7]);
      await C.uma(t, 1.7, 'deNovo', () => C.face(1));
      await C.uma(t, 1.95, 'recolhe', () => C.act());
    },
    info: (C) => C.ev(() => window.__vertigem()),
  },
  // Domingo (a torre dos sinos): o dado na placa puxa a corda e o sino bate; logo depois, um que já tinha soado bate de novo, sozinho.
  // Não entrega: são duas notas soltas, fora da partitura da parede.
  eco_sinos: {
    ir: 'domingo', secs: 3.6, hz: 1.0, mostra: SEM_DICA,
    async setup(C) {
      await fino(C); await C.face(2); await C.espera(1);
      await C.place(-0.9, -6.4, [-1.5, 0.1, -8.45]); await C.put(); await C.espera(1.6); await C.act(); await C.espera(2.6);
      await C.place(0.9, -6.4, [1.5, 0.1, -8.45]); await C.espera(0.4);
    },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : 0.6;
      await C.uma(t, 0.1, 'posiciona', () => C.put());
      await C.uma(t, 0.4, 'olha', () => C.olha(0.0, 4.3, -9.6));
    },
    info: (C) => C.ev(() => window.__domingo()),
  },
  // Arrepio (o giz e o eco): alguém escreve na laje, um eco vem, lê, e responde ao lado em pontos de luz. Dois planos, o mesmo lugar.
  // Não entrega: a palavra é a que já está talhada na porta, e a resposta é só o primeiro passo (os pontos sem as linhas).
  giz_escreve: {
    ir: 'arrepio', secs: 3.0, hz: 0.8, sway: 0.35, giz: true, mostra: SEM_DICA,
    async setup(C) { await fino(C); await C.ev(() => window.__mdd.tool('chalk')); await C.espera(1); await C.place(-5.8, -11.0, [-6.12, 1.42, -9.6]); await C.espera(1); },
    async each(t, C) { await risca(t, C, 0.12, 1.75); },
    info: (C) => C.ev(() => window.__arrepio()),
  },
  giz_responde: {
    ir: 'arrepio', secs: 5.9, hz: 0.7, sway: 0.5, mostra: SEM_DICA,
    async setup(C) {
      await C.ev(() => window.__mdd.cfg('pixel', 'medio')); /* (o tamanho de sempre: cada grão do eco é um pixel, e no «fino» ele some) */ await C.ev(() => window.__mdd.tool('chalk')); await C.espera(1); await C.place(-5.75, -11.35, [-6.1, 1.42, -9.6]); await C.espera(1);
      for (let t = 0; t <= 1.7; t += 0.05) { await risca(t, C, 0, 1.6); await C.step(1, 50); }
      C.riscoFim = true;
      await C.ev(() => window.__mdd.tool('die')); await C.place(-4.6, -12.25, [-6.9, 1.24, -10.0]);
      for (let k = 0; k < 160 && (await C.ev(() => window.__arrepio().fase)) !== 'vem'; k++) await C.step(1, 50);
    },
    async each(t, C) { if (!C.feitos.has('responde') && (await C.ev(() => window.__arrepio().fase)) === 'escreve') { C.feitos.add('responde'); C.mark('responde', t); } },
    info: (C) => C.ev(() => window.__arrepio()),
  },
  // Sozinha (a luz do furo): quem joga passa ao lado do raio, que vira de espelho em espelho e morre na parede. É a sala como ela está ao chegar.
  puz_espelhos: {
    ir: 'sozinha', secs: 3.8, hz: 0.6, mostra: SEM_DICA,
    async setup(C) { await fino(C); await C.face(1); await C.espera(1.5); await C.place(3.6, -0.9, [2.0, 1.5, -6]); await C.espera(0.4); await C.anda(1.6, -1.4, 1.0); },
    async each(t, C) { await C.glide(t, 0, 3.0, [2.0, 1.5, -6], [0.4, 1.7, -6]); },
  },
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
