// A MENSAGEM DO RESET (DESIGN.md §159; docs/DIFICULDADE.md §6.3): quando a Casa recusa um julgamento, a sala volta ao começo no escuro e esta
// legenda aparece. Diz só que a Casa recusou e que a sala voltou, NUNCA o porquê. Igual em todo o jogo.
//
// Texto do `narrador` (06/12): seco, porque vai ser lido dezenas de vezes. Mesma família de «A Casa leu» (o aceite, `fire.ts`): a Casa como
// sujeito, um verbo, sem ponto no título. Nada de dica: sem «pendeu», sem «mentia», sem «leve», sem número, sem nome de mecânica.
import { T, type Tx } from '../i18n';

export const RECUSA_TITULO: Tx = T('A Casa recusou', 'The House refused', 'La Casa lo rechazó');
export const RECUSA_SUB: Tx = T('Tudo voltou ao lugar.', 'Everything is back in place.', 'Todo volvió a su lugar.');
export const RECUSA_COR = '#cfc6e8';
