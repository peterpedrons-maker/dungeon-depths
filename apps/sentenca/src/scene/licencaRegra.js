// A REGRA DA SALA 8 DO CAPÍTULO 5 («Com Licença»; docs/cap5/puzzles.md §8): as pedras que se empurram no chão polido. JavaScript puro, sem dependências:
// a sala (rooms/c5comlicenca.ts) e o verificador (tools/verify_c5_comlicenca.mjs) usam ESTE arquivo. Os tipos estão em licencaRegra.d.ts.
//
// O tabuleiro tem W × H casas; a coluna 0 é a do oeste e a fileira 0 a do sul, encostada na parede da porta. Em volta, menos no sul, há o caminho por onde
// se anda; uma pedra para no meio-fio dele. Tipos: 'leve' (a mão a empurra), 'grande' e 'porta' (a mão não basta: só um baque as move).
//   · Empurrada, a pedra escorrega até bater em alguma coisa.
//   · Se bate noutra pedra, ela para e a OUTRA segue na mesma direção. Pedras encostadas passam o baque: sai a última da fila.
//   · Se a pedra empurrada já está encostada em outra, ela não sai do lugar: o baque passa.
//   · Um pilar, o meio-fio e a parede seguram tudo.
export const DIRS = { L: [1, 0], O: [-1, 0], N: [0, 1], S: [0, -1] }; // (leste, oeste, norte, sul)

const dentro = (T, c, r) => c >= 0 && r >= 0 && c < T.W && r < T.H;
const naCasa = (E, c, r) => E.findIndex((p) => p.c === c && p.r === r);
const pilar = (T, c, r) => T.pilares.some((p) => p[0] === c && p[1] === r);

// o baque chega à pedra `i`: devolve os movimentos, em ordem: [{ i, de: [c, r], para: [c, r] }] (vazio = nada saiu do lugar) e muda `E`
export function baque(T, E, i, dir) {
  const [dc, dr] = DIRS[dir];
  const mov = [];
  for (;;) {
    // a última da fila encostada
    for (;;) {
      const [c, r] = [E[i].c + dc, E[i].r + dr];
      if (!dentro(T, c, r) || pilar(T, c, r)) return mov;
      const j = naCasa(E, c, r);
      if (j < 0) break;
      i = j;
    }
    const de = [E[i].c, E[i].r];
    let [c, r] = de;
    while (dentro(T, c + dc, r + dr) && !pilar(T, c + dc, r + dr) && naCasa(E, c + dc, r + dr) < 0) (c += dc), (r += dr);
    E[i] = { ...E[i], c, r };
    mov.push({ i, de, para: [c, r] });
    const j = dentro(T, c + dc, r + dr) ? naCasa(E, c + dc, r + dr) : -1;
    if (j < 0) return mov;
    i = j;
  }
}
// onde o jogador pisa para empurrar para `dir`: a casa de trás, ou o caminho ('fora'); null = parede. `fechado`: as fileiras do sudoeste em que o
// patamar e a escada da entrada tapam a beira do oeste
export function atras(T, c, r, dir) {
  const [x, y] = [c - DIRS[dir][0], r - DIRS[dir][1]];
  if (y < 0 || (x < 0 && T.fechado.includes(r))) return null;
  return x < 0 || x >= T.W || y >= T.H ? 'fora' : [x, y];
}
// a mão empurra a pedra `i`: a grande e a porta não saem com a mão
export function empurra(T, E, i, dir) {
  return E[i].tipo === 'leve' ? baque(T, E, i, dir) : [];
}
// a porta deu passagem?
export const abriu = (T, E) => !E.some((p) => p.c === T.porta[0] && p.r === T.porta[1]);
