// OS PLANOS DO MUNDO do trailer da Steam (docs/TRAILER_STEAM.md): as faces 4 e 5 e os lugares dos capítulos 4 a 6. Coordenadas LOCAIS da sala, tempos em
// segundos. Nenhum plano mostra uma solução. Grava-se com grava_mundo.mjs.
const SEM_FACE = '.facechip{display:none!important}'; // (nos `mundo_*` a caixinha da face some)


export const PLANOS_MUNDO = {
  // A FACE 4 (Troca), n'A Obra Parada: um toque marca a lanterna, o outro toca a pedra da parede, e as duas trocam de lugar: a luz vai junto
  // (não é a solução: a lanterna vai para outro gancho, e a pedra da parede não é a que a porta pede)
  face_troca: {
    ir: 'obraparada', secs: 4,
    async setup(C) { await C.face(4); await C.espera(2); await C.place(-1.2, -4.8, [-4, 2, -6]); await C.espera(0.4); C.op.hz = 1.5; },
    async each(t, C) {
      C.op.sway = t < 0.3 ? 0 : t < 1.7 ? 0.4 : Math.min(1, t - 1.6);
      await C.uma(t, 0.25, 'marca', () => C.act());
      await C.uma(t, 0.95, 'olhaPedra', () => C.olha(-7.85, 3.9, -3));
      await C.uma(t, 1.6, 'arremesso2', () => C.act());
      await C.uma(t, 1.75, 'olhaAsDuas', () => C.olha(-5.0, 1.9, -5.3));
      if (!C.feitos.has('troca') && (await C.ev(() => window.__mdd.troca().feitas)) > 0) { C.feitos.add('troca'); C.mark('troca', t); }
    },
    info: (C) => C.ev(() => window.__mdd.troca().casas),
  },
  // A FACE 5 (Deslizar), na Pedra Molhada: o dado desliza por baixo da grade e deixa um rastro; a luz da alavanca corre atrás dele e o braseiro acende
  // (um trecho só: a sala pede três braseiros, numa ordem)
  face_deslizar: {
    ir: 'pedramolhada', secs: 4.4,
    async setup(C) {
      await C.face(5); await C.espera(1.5);
      await C.place(2.2, -13, [2, 0, -9]);
      await C.ev(() => window.__mdd.drop(-2, 0.3, -11)); await C.espera(1);
      await C.ev(() => window.__mdd.entaoEmpurra('N')); await C.espera(2);
      await C.place(2.25, -12.9, [2.1, 0.45, -8.2]);
      C.op.hz = 0.8; C.op.sway = 0.6;
    },
    async each(t, C) {
      await C.uma(t, 0.15, 'empurra', () => C.ev(() => window.__mdd.entaoEmpurra('B3')));
      await C.uma(t, 0.3, 'alavanca', () => C.ev(() => window.__c5molhada().puxa()));
      await C.uma(t, 0.7, 'anda', () => C.anda(2.35, -11.7, 0.6));
      await C.glide(t, 0.6, 3.2, [2.1, 0.45, -8.2], [2.3, 0.75, -7.6]);
      if (!C.feitos.has('acende') && (await C.ev(() => window.__mdd.entao().paradas.B3.ligada))) { C.feitos.add('acende'); C.mark('acende', t); }
    },
  },
  // Onde a Água Cai: andando pela ponte partida, a queda d'água e o cristal
  mundo_agua: {
    ir: 'ondeaaguacai', secs: 3, mostra: SEM_FACE, hz: 0.6,
    async setup(C) { await C.face(3); await C.espera(1.5); await C.place(0.75, -5.6, [-2.2, 1.6, -14]); await C.espera(0.5); await C.anda(0.75, -9.4, 1.5); },
    async each(t, C) { await C.glide(t, 0, 2.6, [-2.2, 1.6, -14], [-3.6, 3.6, -13]); },
  },
  // Os Que Ficaram: a cidade dos ecos, do alto da escada das fachadas
  mundo_cidade: {
    ir: 'osqueficaram', secs: 3, mostra: SEM_FACE, hz: 0.55,
    async setup(C) { await C.face(4); await C.espera(2); await C.place(0.4, -72.7, [0.5, 13, -48], 20); await C.espera(0.5); await C.anda(-2.6, -72.5, 1.1); },
    async each(t, C) { await C.glide(t, 0, 2.4, [0.5, 13, -48], [2.2, 1.5, -50]); },
  },
  // O Abismo: escorregando pela calha, com os braseiros acesos (como eles ficam depois do Parapeito); sem o Escrivão
  mundo_abismo: {
    ir: 'oabismo', secs: 3, mostra: SEM_FACE, hz: 0.7,
    async setup(C) {
      await C.face(3); await C.espera(1);
      await C.ev(() => { for (let i = 0; i < 4; i++) window.__c5abismo.acende(i, true); });
      await C.place(8, -0.9, [9.3, 10.4, -9], 11); await C.espera(1);
      await C.anda(9.5, -6, 2.5); await C.espera(0.2);
    },
    async each(t, C) {
      const s = await C.ev(() => window.__c5abismo.indo()?.s ?? null);
      if (s !== null) { if (!C.feitos.has('desce')) { C.feitos.add('desce'); C.mark('desce', t); } C.para(); const p = await C.ev((s) => window.__c5abismo.noS(s).p.toArray(), s + 7); await C.olha(p[0] - 0.8, p[1] + 1.2, p[2]); }
    },
    info: (C) => C.ev(() => window.__c5abismo.indo()?.s ?? null),
  },
  // Quem Vem Lá («Casa Cheia»): o salão aceso, a gente nos lugares dela e um que atravessa a sala
  mundo_casacheia: {
    ir: 'quemvemla', secs: 2.5, mostra: SEM_FACE, hz: 0.6,
    async setup(C) {
      await C.face(5); await C.espera(1);
      await C.place(-3.6, -6.6, [3, 1.6, -13]);
      await C.ev(() => window.__mdd.drop(0, 0.3, -8)); await C.espera(1);
      await C.ev(() => window.__mdd.entaoEmpurra('P')); await C.espera(1.2);
      await C.ev(() => window.__c5quem().puxa()); await C.espera(4);
      await C.place(-3.6, -6.6, [2, 1.6, -13]); await C.anda(-2.2, -8.4, 0.9);
    },
    async each(t, C) { await C.glide(t, 0, 2.3, [2, 1.6, -13], [4.5, 1.8, -13]); },
    info: (C) => C.ev(() => window.__c5quem().gente),
  },
  // Papel em Pé («Folha de Rosto»): a escrita branca no cinza, em volta de quem entra
  mundo_cinza: {
    ir: 'papelempe', secs: 3, mostra: SEM_FACE, hz: 0.6,
    async setup(C) { await C.face(3); await C.espera(1.5); await C.place(0.7, -2.0, [2.8, 3.2, -10]); await C.espera(0.3); await C.anda(0.7, -4.6, 1.1); },
    async each(t, C) { await C.glide(t, 0, 2.6, [2.8, 3.2, -10], [-1.0, 3.0, -12]); },
  },
  // Mal Contado: o campo dos dados de pedra, da passarela
  mundo_alto: {
    ir: 'malcontado', secs: 3, mostra: SEM_FACE, hz: 0.6,
    async setup(C) { await C.face(4); await C.espera(1.5); await C.place(-3.6, -10, [2.4, 2.6, -16], 1); await C.espera(0.3); await C.anda(0, -10, 1.3); },
    async each(t, C) { await C.glide(t, 0, 2.6, [2.4, 2.6, -16], [5, 2.4, -17]); },
  },
  // Passo Curto: a sala branca, e ele, longe, de pé
  mundo_escrivao: {
    ir: 'passocurto', secs: 3, mostra: SEM_FACE, hz: 0.5,
    async setup(C) { await C.face(3); await C.espera(2); await C.place(1.2, -1.2, [1.0, 1.9, -14]); await C.espera(0.3); await C.anda(1.6, -4.4, 1.0); },
    async each(t, C) { await C.glide(t, 0, 2.2, [1.0, 1.9, -14], [5.2, 1.7, -13.5]); },
  },
};
