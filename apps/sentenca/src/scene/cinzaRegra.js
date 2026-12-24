// A REGRA DA SALA 14 DO CAPÍTULO 5 («Cinza Fria»; docs/cap5/puzzles.md §14): o fogo que já passou. JavaScript puro, sem dependências: a sala
// (rooms/c5cinzafria.ts) e o verificador (tools/verify_c5_cinzafria.mjs) usam ESTE arquivo. Os tipos: cinzaRegra.d.ts.
//
// Seis fogueiras de pedra. Em cima de quase todas passa uma corda, e cada corda segura uma pedra por cima de OUTRA fogueira.
//   · a frase acende uma fogueira por TEMPO, na ordem em que os nomes estão escritos;
//   · uma fogueira arde um tempo por acha (as pequenas têm duas, as grandes três) e se apaga sozinha: cinza inteira;
//   · meio tempo depois de ela pegar, a corda de cima dela se parte e a pedra cai onde estava pendurada:
//       na lenha que ainda não ardeu  → a lenha fica crua, e ali nada mais pega;
//       no fogo                        → o fogo morre: achas pretas, pela metade;
//       na cinza                       → fica em cima da cinza. Duas pedras se empilham na ordem em que caem;
//   · mandar acender a que já ardeu, a que está tapada, ou um nome que não há, ou uma casa vazia no meio: a frase morre ali.
export const CRUA = 0;
export const MEIA = 1;
export const CINZA = 2;

// `G` = { fogueiras: [{ nome, achas, cai: nome | null }] }; `ordem` = os nomes, como estão escritos (null = casa vazia no meio)
// devolve os acontecimentos [{ t, faz: 'acende' | 'apaga' | 'cai' | 'morre', qual, em? }] (em tempos), as marcas que ficaram e se a frase morreu
export function corre(G, ordem) {
  const F = new Map(G.fogueiras.map((f) => [f.nome, { ...f, t: -1, est: CRUA, pedras: [] }]));
  const ev = [];
  let morreu = false;
  let k = 0;
  for (; k < ordem.length; k++) {
    const f = F.get(ordem[k]);
    if (!f || f.t >= 0 || f.pedras.length) {
      ev.push({ t: k, faz: 'morre', qual: ordem[k] });
      morreu = true;
      break;
    }
    f.t = k;
    f.est = CINZA;
    ev.push({ t: k, faz: 'acende', qual: f.nome });
    if (!f.cai) continue;
    const y = F.get(f.cai);
    const quando = k + 0.5;
    ev.push({ t: quando, faz: 'cai', qual: f.nome, em: y.nome });
    if (y.t < 0) y.est = CRUA;
    else if (!y.pedras.length && quando < y.t + y.achas) y.est = MEIA;
    y.pedras.push(f.nome);
  }
  // (a que arde até o fim se apaga sozinha)
  for (const f of F.values()) if (f.t >= 0 && f.est === CINZA) ev.push({ t: f.t + f.achas, faz: 'apaga', qual: f.nome });
  ev.sort((a, b) => a.t - b.t);
  const marcas = G.fogueiras.map((f) => ({ nome: f.nome, est: F.get(f.nome).est, pedras: F.get(f.nome).pedras }));
  return { ev, marcas, morreu, acesas: [...F.values()].filter((f) => f.t >= 0).length, fim: k + 3 };
}
export const iguais = (a, b) => a.length === b.length && a.every((m, i) => m.est === b[i].est && m.pedras.join() === b[i].pedras.join());
// o que a Casa vê quando o último fogo se apaga: ficou como estava (a porta), arderam todas (o vão pequeno), ou nada que ela aceite
export function veredito(G, r, antes) {
  if (!r.morreu && iguais(r.marcas, antes)) return 'igual';
  if (!r.morreu && r.acesas === G.fogueiras.length) return 'todas';
  return 'recusa';
}
// o que está escrito nas casas → a ordem: as casas vazias do fim não contam; uma vazia no meio mata a frase
export function escrita(casas) {
  const s = [...casas];
  while (s.length && s[s.length - 1] == null) s.pop();
  return s;
}
