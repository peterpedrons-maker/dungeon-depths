// A REGRA DE «LETRA MIÚDA» (capítulo 6, s7; docs/cap6/puzzles.md §8), pura: o jogo (rooms/c6letramiuda.ts) e o verificador (tools/verify_c6_letramiuda.mjs) usam ESTE
// arquivo. Os tipos estão em leisRegra.d.ts.
//
// A CASA LÊ O QUADRO, de cima para baixo, uma lei de cada vez, e cumpre cada uma antes de ler a seguinte. O que uma lei fez FICA para as outras, e para a leitura que vem.
//   um POÇO: { porta: aberta?, cima: há pedra em cima da porta?, placa: há pedra na placa?, fogo }  (o fogo não muda)
//   a TAMPA: a portinhola que cobre uma das leis do próprio quadro. É uma porta, sem fogo: as leis das portas valem para ela. (Não tem calha: nenhuma pedra.)
//   uma LEI: { id, faz: 'abrir'|'fechar'|'quebrar'|'colocar', diz: 'todos'|'sem'|'com' }  SEM FOGO / COM FOGO / TODOS
//   RISCOS: { [id]: 'x' } = a lei não é; { [id]: 'n' } = só o NÃO de dentro do SEM não é, e ela diz COM.
// Uma porta aberta larga a pedra na placa. Placa que já tem uma pedra: a segunda rola para a vala.
const vale = (diz, fogo) => diz === 'todos' || (diz === 'com') === fogo;

// o que a lei diz com estes riscos (null = nada)
export const dita = (lei, riscos) => (riscos[lei.id] === 'x' ? null : riscos[lei.id] === 'n' && lei.diz === 'sem' ? 'com' : lei.diz);

const cai = (p) => (p.porta && p.cima ? { ...p, cima: false, placa: true, rola: p.placa } : p);
function cumpre(faz, p) {
  if (faz === 'abrir') return cai({ ...p, porta: true });
  if (faz === 'fechar') return { ...p, porta: false };
  if (faz === 'quebrar') return { ...p, cima: false, placa: false };
  return p.cima ? p : cai({ ...p, cima: true });
}
// uma lei só, no mundo { pocos, tampa }: devolve o mundo depois dela (sem mexer no que recebeu)
export function umaLei(lei, riscos, mundo) {
  const diz = dita(lei, riscos);
  if (!diz) return mundo;
  const pocos = mundo.pocos.map((p) => (vale(diz, p.fogo) ? cumpre(lei.faz, p) : p)).map(({ porta, cima, placa, fogo }) => ({ porta, cima, placa, fogo }));
  let tampa = mundo.tampa;
  if (vale(diz, false)) tampa = lei.faz === 'abrir' ? true : lei.faz === 'fechar' ? false : tampa;
  return { pocos, tampa };
}
export const leitura = (leis, riscos, mundo) => leis.reduce((m, l) => umaLei(l, riscos, m), mundo);
export const comeca = (S) => ({ pocos: S.pocos.map((p) => ({ porta: !!p.porta, cima: !!p.cima, placa: !!p.placa, fogo: !!p.fogo })), tampa: !!S.tampa.aberta });
// o que a porta da sala quer: todas as placas com pedra
export const aceita = (mundo) => mundo.pocos.every((p) => p.placa);
