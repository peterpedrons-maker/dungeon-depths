// A REGRA DA CONTA (cap. 6, s10 «Mal Contado»; docs/cap6/puzzles.md §11). JavaScript puro: a sala (rooms/c6malcontado.ts) e o verificador (tools/verify_c6_malcontado.mjs)
// usam ESTE arquivo. Os tipos: contaRegra.d.ts.
//
// Quatro cochos com pedras. Seis braços: cada um, quando a luz da corrente chega à placa dele, leva UMA pedra de um cocho para outro (ou para o campo, de
// onde nada volta). Do cocho vazio o braço não leva nada, e a luz segue do mesmo jeito. A corrente é da Casa: dois rastros que saem do mesmo sino; a luz
// passa pelos braços sempre na mesma ordem. Cortado um trecho, dali em diante aquele rastro não faz mais nada naquela batida.

export const comeca = (S) => S.cochos.map((c) => c.tem);

// o braço `b` ({ de, para }; para = -1: o campo) age sobre a conta `c`: devolve a conta nova, ou null se não havia o que levar
export function leva(b, c) {
  if (c[b.de] <= 0) return null;
  const n = [...c];
  n[b.de]--;
  if (b.para >= 0) n[b.para]++;
  return n;
}
export const vazia = (c) => c.every((n) => n === 0);
// cada cocho tem o que está escrito nele? (`calado(i)`: a frase dele está riscada, e não diz nada: nem verdade)
export const aceita = (S, c, calado = () => false) => S.cochos.every((q, i) => !calado(i) && c[i] === q.diz);
