// A REGRA DA SOMBRA (cap. 6, s9 «Vista Cansada»; docs/cap6/puzzles.md §10). JavaScript puro: a sala (rooms/c6vistacansada.ts) e o verificador
// (tools/verify_c6_vistacansada.mjs) usam ESTE arquivo; o desenho faz a mesma conta na placa de vídeo (sombraLuz.ts). Os tipos: sombraRegra.d.ts.
//
// Tudo se vê de cima (x, z): um fogo aceso é um ponto; o que tapa a luz são retângulos de pé, da altura dele para cima, e o corpo do jogador, um círculo.
// Um ponto da parede está no ESCURO quando nenhum fogo aceso o alcança. A frase da porta foi escrita em cal: só se vê, e só se diz, onde está escuro.
// Uma palavra é dita quando está INTEIRA no escuro. NUNCA são dois símbolos, NÃO e SEMPRE, e cada um vale por si (como na s3).

export const CORPO = 0.26; // o raio do corpo que faz sombra (m)
export const RESPOSTA = ['sempre', 'abrir', 'porta', 'conf'];

// a luz que vai de (ax, az) a (bx, bz) passa por dentro do retângulo r = [x0, z0, x1, z1]?
export function tapa(r, ax, az, bx, bz) {
  let t0 = 0;
  let t1 = 1;
  for (const [p, d, lo, hi] of [[ax, bx - ax, r[0], r[2]], [az, bz - az, r[1], r[3]]]) {
    if (Math.abs(d) < 1e-9) {
      if (p < lo || p > hi) return false;
      continue;
    }
    const [u, v] = d > 0 ? [(lo - p) / d, (hi - p) / d] : [(hi - p) / d, (lo - p) / d];
    t0 = Math.max(t0, u);
    t1 = Math.min(t1, v);
    if (t0 > t1) return false;
  }
  return true;
}
export function tapaCorpo(q, ax, az, bx, bz) {
  const [dx, dz] = [bx - ax, bz - az];
  const u = Math.max(0, Math.min(1, ((q[0] - ax) * dx + (q[1] - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(q[0] - ax - dx * u, q[1] - az - dz * u) < CORPO;
}
// `L` = { fogos: [[x, z]] (os acesos), caixas: [[x0, z0, x1, z1]] (o que tapa agora), corpo: [x, z] | null }
export const claro = (L, x, z) => L.fogos.some(([fx, fz]) => !L.caixas.some((r) => tapa(r, fx, fz, x, z)) && !(L.corpo && tapaCorpo(L.corpo, fx, fz, x, z)));

// os pontos de um símbolo de largura `w` com o meio em z (na parede, em x)
const NS = 7;
const pontos = (z, w) => Array.from({ length: NS }, (_, i) => z + w * (i / (NS - 1) - 0.5) * 0.94);
// quanto de um símbolo está no escuro (0 a 1)
export function escuro(L, x, z, w) {
  const ps = pontos(z, w);
  return ps.filter((q) => !claro(L, x, q)).length / ps.length;
}
// a linha `F` = { x, letra, palavras: [{ w, z }] }, de quem olha para o oeste (a esquerda é o sul, z maior): as partes que se dizem, na ordem
export function simbolos(F) {
  return F.palavras.flatMap(({ w, z }) => (w === 'nunca' ? [{ s: 'atravessar', z: z + F.letra / 2 }, { s: 'sempre', z: z - F.letra / 2 }] : [{ s: w, z }]));
}
export function dita(F, L) {
  const ss = simbolos(F).filter(({ z }) => escuro(L, F.x, z, F.letra) === 1).map((q) => q.s);
  const i = ss.indexOf('atravessar');
  if (i >= 0 && ss[i + 1] === 'sempre') ss.splice(i, 2, 'nunca');
  return ss;
}
export const abre = (F, L) => dita(F, L).join() === RESPOSTA.join();

// ── A CONSTELAÇÃO C12 ── três linhas brancas, em cal, na parede do leste, partidas em alguns lugares: o que NÃO está escrito são os pontos. `pontos` = as casas (0 a 8, a grade
// de sempre) em que a linha falta. A lousa do nicho: nove furos por palavra; um furo destapado é um ponto escuro
export const fechaC12 = (C, furos) => C.grupos.every((g, i) => [...furos[i]].sort().join() === [...g.pontos].sort().join());
