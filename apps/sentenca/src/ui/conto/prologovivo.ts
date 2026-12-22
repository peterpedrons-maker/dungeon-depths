// O PRÓLOGO VIVO (DESIGN.md §261; pedido do Pedro, 22/12): os planos, na ordem, com a duração de cada um, o ATO a que ele pertence (a música muda
// a cada ato: scene/musicPrologo.ts) e os sons dele (scene/audio.ts `proFx`). Tela cheia, tudo a giz, poucos balões de glifos. A tela que toca
// isto: PrologoScreen.tsx.
import { aMesa, doAlto, naPraca } from './cidadeviva';
import { boca1, boca2, boca3, boquinha, cerco, devolve, olhaACasa, para, pega, poco } from './boatoviva';
import { chove, rosto, semLei } from './chuvaviva';
import { esvazia, mesaVazia, ninguem } from './tempoviva';
import { briga, emPaz, naLaje, noAr, sacode } from './leiviva';
import { cometa, golpe, onda, passa, silencio, vaiBater, vejam } from './noiteviva';
import { HORA, type VCena } from './vivo';

export interface Plano {
  d: number; // segundos
  f: (t: number, passo: number) => VCena;
  ato: number; // 0 a cidade · 1 a lei · 2 a estrela · 3 o boato · 4 a mão · 5 a chuva · 6 o tempo passa · 7 a queda
  sons?: [number, string][]; // [quando, o som]
}
const LISTA: Plano[] = [
  { d: 8.4, f: doAlto, ato: 0, sons: [[4.6, 'sino'], [7.0, 'sino']] },
  { d: 5.2, f: naPraca, ato: 0, sons: [[0.3, 'sino'], [1.2, 'passos'], [2.7, 'sino']] },
  { d: 4.4, f: aMesa, ato: 0, sons: [[0.7, 'tigela'], [2.2, 'tigela']] },
  { d: 4.3, f: briga, ato: 1, sons: [[0.2, 'arrasta'], [0.5, 'balao'], [1.3, 'balao'], [1.9, 'arrasta']] },
  { d: 2.35, f: sacode, ato: 1, sons: [[0.4, 'sacode'], [1.98, 'joga']] },
  { d: 2.6, f: noAr, ato: 1, sons: [[0.05, 'gira']] },
  { d: 3.9, f: naLaje, ato: 1, sons: [[0.42, 'bate1'], [1.12, 'bate2'], [1.56, 'bate3'], [1.82, 'bate4'], [2.55, 'um']] },
  { d: 4.4, f: emPaz, ato: 1, sons: [[3.0, 'passos']] },
  { d: 3.5, f: vejam, ato: 2, sons: [[0.6, 'brilho'], [1.35, 'balao']] },
  { d: 1.8, f: cometa, ato: 2, sons: [[0, 'cometa']] },
  { d: 1.85, f: passa, ato: 2, sons: [[1.38, 'jarro']] },
  { d: 0.95, f: vaiBater, ato: 2, sons: [[0, 'cai']] },
  { d: 4.2, f: golpe, ato: 2, sons: [[0.28, 'golpe'], [1.1, 'racha'], [2.0, 'racha2'], [1.8, 'frio']] },
  { d: 3.3, f: onda, ato: 2, sons: [[0.05, 'onda'], [1.5, 'ondaPassa'], [1.75, 'sinoSolto']] },
  { d: 4.4, f: silencio, ato: 2, sons: [[0.5, 'frio']] },
  { d: 3.1, f: boca1, ato: 3, sons: [[0.8, 'balao']] },
  { d: 3.2, f: boca2, ato: 3, sons: [[0.6, 'balao'], [1.15, 'balao']] },
  { d: 5.0, f: boca3, ato: 3, sons: [[0.3, 'cochicho'], [2.5, 'balaoG'], [2.95, 'balao'], [3.3, 'balao']] },
  { d: 3.8, f: pega, ato: 4, sons: [[1.9, 'pegaDado']] },
  { d: 4.8, f: para, ato: 4, sons: [[0.6, 'sacode1'], [1.3, 'coracao'], [2.15, 'coracao'], [3.0, 'coracao']] },
  { d: 3.6, f: devolve, ato: 4, sons: [[1.28, 'poe']] },
  { d: 3.7, f: olhaACasa, ato: 4, sons: [[0.6, 'vento']] },
  { d: 5.2, f: semLei, ato: 5, sons: [[0.2, 'arrasta'], [0.25, 'balao'], [0.5, 'balao'], [1.5, 'arrasta'], [2.55, 'corda'], [2.95, 'tombo'], [2.75, 'foge'], [4.3, 'passos']] },
  { d: 4.0, f: chove, ato: 5, sons: [[0, 'trovao'], [0.3, 'chuva'], [0.7, 'corre']] },
  { d: 8.9, f: rosto, ato: 5, sons: [[0, 'chuvaPerto'], [1.15, 'pingo'], [2.0, 'pingo'], [2.65, 'pingo'], [3.1, 'pingo'], [3.45, 'pingo'], [3.8, 'pingo'], [4.1, 'pingo'], [4.4, 'pingo'], [4.7, 'pingo'], [5.0, 'pingo'], [5.25, 'pingo'], [5.5, 'pingo'], [5.8, 'pingo'], [6.1, 'pingo'], [6.0, 'balao'], [6.75, 'lava']] },
  { d: 10.6, f: esvazia, ato: 6, sons: [[0, 'chuvaFim'], [0.9, 'balao'], [1.5, 'some'], [2.4, 'balao'], [3.0, 'some'], [3.4, 'balao'], [4.0, 'some'], [4.1, 'balao'], [4.6, 'balao'], [4.7, 'some'], [5.0, 'balao'], [5.35, 'balao'], [5.6, 'some'], [5.65, 'balao'], [5.9, 'balao'], [6.15, 'balao'], [6.25, 'some'], [6.4, 'balao'], [6.65, 'balao'], [7.0, 'some'], [7.0, 'desaba'], [6.6, 'badalo'], [8.0, 'desaba'], [8.4, 'vento']] },
  { d: 6.6, f: mesaVazia, ato: 6, sons: [[0.7, 'balao'], [1.4, 'some'], [2.9, 'balao'], [3.5, 'some'], [3.75, 'balao'], [4.35, 'some'], [5.3, 'apagaVela']] },
  { d: 4.3, f: ninguem, ato: 6, sons: [[0.05, 'vento'], [0.12, 'balao'], [3.05, 'vaiEmbora']] },
  { d: 5.05, f: cerco, ato: 7, sons: [[0.7, 'balao'], [1.25, 'balao'], [1.7, 'balao'], [2.05, 'balao'], [2.35, 'balao'], [2.55, 'balao'], [2.72, 'balao'], [2.88, 'balaoG'], [3.6, 'racha'], [4.05, 'abre']] },
  { d: 5.6, f: poco, ato: 7, sons: [[0, 'queda']] },
];
// (o relógio das figuras corre pelo filme inteiro: respirar, piscar e balançar não recomeçam a cada plano)
let soma = 0;
export const PLANOS: Plano[] = LISTA.map((p) => {
  const ini = soma;
  soma += p.d;
  return { ...p, f: (t, passo) => ((HORA.t = ini + t), p.f(t, passo)) };
});
export const PROLOGO_DUR = PLANOS.reduce((a, p) => a + p.d, 0);
export const FIM_PLANO = boquinha;
