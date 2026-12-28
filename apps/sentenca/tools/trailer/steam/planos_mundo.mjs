// OS PLANOS DO MUNDO do trailer da Steam (docs/TRAILER_STEAM.md): os lugares dos capítulos 4 a 6. Coordenadas LOCAIS da sala, tempos em
// segundos. Nenhum plano mostra uma solução. Grava-se com grava_mundo.mjs.
const SEM_FACE = '.facechip{display:none!important}'; // (nos `mundo_*` a caixinha da face some)


export const PLANOS_MUNDO = {
  // Onde a Água Cai: andando pela ponte partida, a queda d'água e o cristal
  mundo_agua: {
    ir: 'ondeaaguacai', secs: 3.2, mostra: SEM_FACE, hz: 0.6, sway: 0.3,
    async setup(C) { await C.face(3); await C.espera(1.5); await C.place(0.75, -6.3, [-2.6, 1.8, -14]); await C.espera(0.5); await C.anda(0.75, -9.6, 0.9); },
    async each(t, C) { await C.glide(t, 0, 2.3, [-2.6, 1.8, -14], [-2.6, 4.5, -13.6]); },
  },
  // Os Que Ficaram: a cidade dos ecos, da praça: o sino, os ecos na beira do canal, e o olhar sobe pelas janelas acesas
  mundo_cidade: {
    ir: 'osqueficaram', secs: 3.4, mostra: SEM_FACE, hz: 0.55, sway: 0.3,
    async setup(C) { await C.face(4); await C.espera(2); await C.place(-0.6, -69.6, [1.4, 1.8, -45], 0); await C.espera(0.6); await C.anda(-1.6, -64, 1.1); },
    async each(t, C) { await C.glide(t, 0.2, 2.8, [1.4, 1.8, -45], [2.4, 8.5, -45]); },
  },
  // O Abismo: escorregando pela calha, com os braseiros acesos (como eles ficam depois do Parapeito); sem o Escrivão
  mundo_abismo: {
    ir: 'oabismo', secs: 3.6, mostra: SEM_FACE, hz: 0.6, sway: 0.2,
    async setup(C) {
      await C.face(3); await C.espera(1);
      await C.ev(() => { for (let i = 0; i < 4; i++) window.__c5abismo.acende(i, true); });
      C._segue = async () => {
        const s = await C.ev(() => window.__c5abismo.indo()?.s ?? null);
        if (s === null) return;
        C.para(); const p = await C.ev((s) => window.__c5abismo.noS(s).p.toArray(), s + 7); await C.olha(p[0] - 0.8, p[1] + 1.2, p[2]);
      };
      await C.place(8.4, -2.4, [9.3, 10.4, -9], 11); await C.espera(0.3); await C.anda(9.5, -6, 2.5);
      for (let k = 0; k < 27; k++) { await C.espera(0.05); await C._segue(); } // (o plano começa já escorregando)
    },
    async each(t, C) { await C._segue(); },
    info: (C) => C.ev(() => window.__c5abismo.indo()?.s ?? null),
  },
  // Quem Vem Lá («Casa Cheia»): o salão aceso, a gente nos lugares dela e um que atravessa a sala
  mundo_casacheia: {
    ir: 'quemvemla', secs: 2.8, mostra: SEM_FACE, hz: 0.6,
    async setup(C) {
      await C.face(5); await C.espera(1);
      await C.place(-3.6, -6.6, [3, 1.6, -13]);
      await C.ev(() => window.__mdd.drop(0, 0.3, -8)); await C.espera(1);
      await C.ev(() => window.__mdd.entaoEmpurra('P')); await C.espera(1.2);
      await C.ev(() => window.__c5quem().puxa()); await C.espera(5.2);
      await C.place(-3.6, -6.6, [2, 1.6, -13]); await C.anda(-2.2, -8.4, 0.9);
    },
    async each(t, C) { await C.glide(t, 0, 2.3, [2, 1.5, -13], [3.8, 1.5, -13]); },
    info: (C) => C.ev(() => window.__c5quem().gente),
  },
  // Papel em Pé («Folha de Rosto»): a escrita branca no cinza, em volta de quem entra
  mundo_cinza: {
    ir: 'papelempe', secs: 2.8, mostra: SEM_FACE, hz: 0.6,
    async setup(C) { await C.face(3); await C.espera(1.5); await C.place(0.7, -2.0, [2.8, 3.2, -10]); await C.espera(0.3); await C.anda(0.7, -4.6, 1.1); },
    async each(t, C) { await C.glide(t, 0, 2.6, [2.8, 3.2, -10], [0.9, 3.0, -12]); },
  },
  // Mal Contado: andando entre os dados de pedra do tamanho de casas (o salto de escala)
  mundo_escala: {
    ir: 'malcontado', secs: 3, mostra: SEM_FACE, hz: 0.6, sway: 0.3,
    async setup(C) { await C.face(3); await C.espera(1.5); await C.place(-3.3, -10, [2.2, 2.6, -16], 1); await C.espera(0.5); await C.anda(1.2, -10, 0.75); },
    async each(t, C) { await C.glide(t, 0, 2.8, [2.2, 2.6, -16], [3.6, 2.8, -16.6]); },
  },
};
