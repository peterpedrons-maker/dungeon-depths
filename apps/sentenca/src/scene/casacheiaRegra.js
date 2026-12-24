// A REGRA DE «QUEM VEM LÁ» (a s11 do capítulo 5; docs/cap5/puzzles.md §11). JavaScript puro, sem dependências: a sala (rooms/c5quemvemla.ts) e o
// verificador (tools/verify_c5_quemvemla.mjs) usam ESTE arquivo. Os tipos: casacheiaRegra.d.ts. Quem leva a luz é a do Deslizar (entaoRegra.js).
//
// Um LUGAR tem um nome (um número), gente (ou ninguém) e uma pedra com duas palavras: IR n ou VIR n. A pedra se lê UMA vez: quando a luz chega ao lugar, ou
// quando alguém chega a ele a pé. Lida:
//   IR n  · quem está neste lugar agora vai para o lugar n;
//   VIR n · quem está no lugar n agora vem para este.
// Quem está no meio do caminho não está em lugar nenhum. Se não há ninguém para andar (ou o lugar é o mesmo), nada acontece.
export const PASSO = 1.25; // m/s: a gente (a metade da luz)
export const metros = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// o começo: `gente` = { quem: lugar }; `lidas` = quando cada pedra se leu; `andam` = as viagens de agora
export const comeca = (gente) => ({ onde: { ...gente }, lidas: {}, andam: [] });

// a pedra do lugar `l` se lê no instante `t`. `pedras` = { lugar: [verbo, nome] }, `P` = { lugar: [x, z] }. Devolve a viagem que começou, ou null
export function le(E, pedras, P, l, t) {
  if (l in E.lidas) return null;
  E.lidas[l] = t;
  const [verbo, n] = pedras[l];
  const [de, para] = verbo === 'ir' ? [l, n] : [n, l];
  const quem = Object.keys(E.onde).filter((q) => E.onde[q] === de);
  if (de === para || !quem.length) return null;
  for (const q of quem) E.onde[q] = null;
  const v = { quem, de, para, t0: t, t: t + metros(P[de], P[para]) / PASSO };
  E.andam.push(v);
  return v;
}

// as viagens que acabaram até o instante `t`, na ordem em que acabaram: a gente fica no lugar (e a pedra dele se lê, se ainda não se leu: quem chama diz)
export function chegam(E, t) {
  const f = E.andam.filter((v) => v.t <= t + 1e-9).sort((a, b) => a.t - b.t);
  E.andam = E.andam.filter((v) => !f.includes(v));
  for (const v of f) for (const q of v.quem) E.onde[q] = v.para;
  return f;
}

// «TODOS VIR»: toda a gente está diante da porta
export const todos = (E, porta) => Object.values(E.onde).every((l) => l === porta);
