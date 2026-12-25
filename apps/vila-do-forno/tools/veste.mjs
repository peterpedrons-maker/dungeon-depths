// o que um time costuma ter em cada altura da viagem (usado por simula, afina e quem mais simular)
import * as R from '../src/regras.js';
const SABIO = ['vitral', 'lumari', 'capim', 'nuvelo'], tipo = (id) => Object.keys(R.TIPO_ARMA).find((t) => R.TIPO_ARMA[t].includes(id));
const ARMA = { patas: ['luva', 'garra', 'anzol'], testa: ['testeira', 'tora', 'ancora'], asas: ['fita', 'trama', 'lume'] };
export const veste = (id, nv) => {
  const s = SABIO.includes(id), p = (arma, cabeca, corpo, amuleto, amuleto2 = null) => ({ arma: arma === null ? null : ARMA[tipo(id)][arma], cabeca, corpo, amuleto, amuleto2 });
  return nv < 3 ? p(null, null, null, null) : nv < 6 ? p(nv < 5 ? null : 0, s ? 'palha' : null, s ? null : 'lenco', null) : nv < 10 ? p(0, s ? 'palha' : 'gorro', s ? 'colete' : 'lenco', s ? 'sino' : null) : nv < 13 ? p(nv < 12 ? 0 : 1, s ? 'flores' : 'gorro', s ? 'colete' : 'azul', s ? 'sino' : 'pena') : nv > 19 ? p(2, s ? 'tiara' : 'chuva', s ? 'cortica' : 'rede', s ? 'sino' : 'toco', s ? 'anil' : 'rubra') : p(1, s ? 'flores' : 'noz', s ? 'folhas' : 'cinto', s ? 'sino' : 'hortela', nv > 15 ? (s ? 'anil' : 'rubra') : null);
};
