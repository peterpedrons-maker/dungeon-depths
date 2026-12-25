// O que fica guardado no aparelho: o time, a mochila e onde a Lia está
import { PARCEIROS, arruma } from './regras.js';
const CHAVE = 'vila-do-forno-v3';
const novo = () => ({ heroi: { fig: 0, nome: 'Lia', pele: 'skinD', cabelo: 'hairS', roupa: 'teal' }, time: [], itens: { fruta: 2, cha: 1, mel: 1 }, moedas: 0, lugar: 'vila', pos: null, vitorias: 0, tempo: 0, tronco: false, forno: false, porta: false, roda: false, foi: {}, visto: {}, viu: {}, raizes: {}, brejo: {}, barco: {}, torre: {}, vivo: false, ivo: 0, ola: 0, cantiga: 0, rapido: false, achou: {}, falou: {}, equip: {} });
export const estado = novo();
export const carrega = () => { try { const d = JSON.parse(localStorage.getItem(CHAVE) ?? 'null'); if (d && d.heroi && Array.isArray(d.time) && d.time.length === 3 && d.time.every((f) => PARCEIROS[f.id])) { Object.assign(estado, novo(), d); estado.time.forEach(arruma); if (!Object.keys(estado.foi).length) estado.foi = { vila: 1, ...(estado.lugar !== 'vila' || estado.vitorias ? { estrada: 1 } : {}), ...(estado.tronco ? { nogueiral: 1 } : {}) }; return true; } } catch { /* sem memória */ } return false; };
export const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* segue sem guardar */ } };
export const recomeca = () => { for (const k of Object.keys(estado)) delete estado[k]; Object.assign(estado, novo()); try { localStorage.removeItem(CHAVE); } catch { /* sem memória */ } };
