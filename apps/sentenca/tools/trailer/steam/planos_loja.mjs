// OS VÍDEOS CURTOS DO TEXTO DA PÁGINA DA STEAM (loja/pagina.md §2): cenas que NÃO estão no trailer (Pedro, 29/12: «Voce colocou gifs que ja aparecem no
// vídeo, nao acha que seria melhor coisas diferentes?»). Coordenadas LOCAIS da sala, tempos em segundos. Nenhum mostra uma solução. Grava-se com grava_loja.mjs.
import { PLANOS } from './planos.mjs';
import { PLANOS_PUZZLE } from './planos_puzzle.mjs';
import { PLANOS_MUNDO } from './planos_mundo.mjs';
const T = { pt: 0, en: 1, es: 2 }[process.env.TLANG ?? 'pt'];
const L = (...x) => x[T];
const SEM_DICA = '.facechip{display:none!important}.eco-tut{display:none!important}';
const G = { grade: L('grade?', 'grid?', '¿reja?'), vaso: L('vaso?', 'vase?', '¿vaso?'), ponte: L('ponte?', 'bridge?', '¿puente?') };

export const PLANOS_LOJA = {
  // 1 · O Que a Casa Confirma: o dado numa frase da lousa, e a luz corre de símbolo em símbolo.
  // Não entrega: a frase que se acende é a MENTIRA (a de baixo, com a marca de BOATO); a sala só aceita as verdadeiras.
  loja_parede: {
    ir: 'oqueacasaconfirma', secs: 4.6, hz: 0.7, mostra: SEM_DICA,
    async setup(C) { await C.face(3); await C.espera(1); await C.place(-2.9, -13.3, [-5.47, 1.3, -13.8]); await C.espera(0.5); },
    async each(t, C) { await C.uma(t, 0.6, 'arremesso', () => C.act()); },
  },
  // 2 · O Claustro do Vento: a frase da parede com os palpites do jogador embaixo dos símbolos (todos errados)
  loja_palpites: {
    cfg: { glyphNotes: true, uiSize: 110 }, ir: 'oclaustrodovento', secs: 4, hz: 0.6, sway: 0.5, mostra: SEM_DICA,
    async setup(C) {
      await C.ev(async (n) => { const d = (await import('/src/story/diary.ts')).diaryStore, o = d.get(); d.set({ ...o, notes: { ...o.notes, ...n } }); }, { todos: G.grade, brasa: G.vaso, ordem: G.ponte });
      await C.face(3); await C.espera(1); await C.place(-4.15, -14.35, [-4.05, 1.5, -16]); await C.anda(-4.12, -14.42, 0.03);
    },
  },
  // 3 · três faces, três coisas: o fogo acende, o peso levanta a grade (A Placa) e o eco fica fazendo o que o dado fazia
  loja_peso: { ...PLANOS.face_peso, secs: 3 },
  // (Temos Visita: o fogo entra no braseiro, o dado volta para a mão e, no lugar, o eco mantém a chama. É só o que a face faz: não é o braseiro da solução)
  loja_eco: {
    ir: 'temosvisita', secs: 3.6, hz: 0.9, mostra: SEM_DICA,
    async setup(C) { await C.face(3); await C.espera(1.5); await C.place(-2.4, -4.1, [-4.6, 1.25, -4.2]); await C.espera(0.5); },
    async each(t, C) {
      await C.uma(t, 0.2, 'posiciona', () => C.put());
      await C.uma(t, 1.3, 'deNovo', () => C.face(1));
      await C.uma(t, 1.7, 'recolhe', () => C.act());
    },
  },
  loja_fogo: { ...PLANOS.aprende_fogo, secs: 2.6 },
  // 4 · O Claustro do Vento: o fogo no cesto alto, o vento leva, e as cortinas escritas queimam (a armadilha óbvia da sala)
  loja_erro: PLANOS_PUZZLE.puz_vento,
  // 5 · os lugares: Verde (os cristais do capítulo 4), o salão cheio de Quem Vem Lá e a escrita branca de Papel em Pé
  loja_verde: {
    ir: 'verde', secs: 3, hz: 0.55, sway: 0.3, mostra: SEM_DICA,
    async setup(C) { await C.face(4); await C.espera(1.5); await C.place(0.2, -3.2, [-1.6, 5.2, -14]); await C.espera(0.5); await C.anda(0, -5.4, 0.9); },
    async each(t, C) { await C.glide(t, 0, 2.6, [-1.6, 5.2, -14], [-0.4, 2.6, -14]); },
  },
  loja_casacheia: PLANOS_MUNDO.mundo_casacheia,
  loja_cinza: PLANOS_MUNDO.mundo_cinza,
};
