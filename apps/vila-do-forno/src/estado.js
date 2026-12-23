// O que fica guardado no aparelho: o time, o que já foi vencido e quem foi consertado
import { novoFeito } from './regras.js';
const CHAVE = 'vila-do-forno-v1';
const novo = () => ({ time: ['telhinho', 'cobalto', 'vitral'].map((i) => novoFeito(i, 5)), feitos: {} }); // feitos: { emaranho: 'consertou' | 'quebrou' }
export const estado = novo();
try { const d = JSON.parse(localStorage.getItem(CHAVE) ?? 'null'); if (d?.time?.length === 3 && d.feitos) Object.assign(estado, d); } catch { /* sem memória: começa do zero */ }
export const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* segue sem guardar */ } };
export const recomeca = () => { Object.assign(estado, novo()); guarda(); };
