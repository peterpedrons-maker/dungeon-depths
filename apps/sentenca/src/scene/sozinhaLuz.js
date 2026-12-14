// A LUZ DE «SOZINHA» (a s15 do capítulo 3; DESIGN.md §216; PUZZLES.md Sala 59). JavaScript puro, sem dependências: a sala (rooms/c3sozinha.ts) e o
// verificador (tools/verify_c3_sozinha.mjs) usam ESTE arquivo, como a conta de «No Fundo» (nofundoConta.js). Os tipos estão em sozinhaLuz.d.ts.
//
// A SALA É UMA REDE: os pilares de espelho ficam nos cruzamentos de uma grade de 2,25 m (i para o fundo da sala, onde fica a porta; j para a parede da
// entrada). A luz do furo cai no espelho inclinado do RECEPTOR (M0, embaixo do furo) e sai deitada, na altura dos espelhos, numa das oito direções
// (d = 0 para a porta, 2 para a entrada, 4 para o furo, 6 para o fundo; os ímpares são as diagonais). Um espelho de pilar tem duas caras e gira de
// 45° em 45°: o estado dele é m (0..7; para a luz só conta m mod 4: 0 «—», 1 «/», 2 «|», 3 «\»). A luz que chega na direção d sai em 2m − d; se
// ela corre rente ao espelho (d ≡ m mod 4), bate no fio dele e para.
// UM PILAR AFUNDADO (o Peso no telhado dele, o dado ou o eco) desce abaixo da luz: ela passa POR CIMA dele. Mas o dado fica no telhado, e o telhado
// afundado põe o dado bem na altura da luz: o DADO BARRA; o eco é de pontos de luz e não barra (DESIGN.md §192, regra 3: o eco não é sólido).
// A COLUNA DO CONSOLE, no meio, barra a luz. A PORTA: a luz que sai da grade pela fileira do meio (j = 2) andando para o fundo (d = 0) bate no disco.
export const GRADE = { x0: -1.5, z0: -8.0, passo: 2.25, ni: 7, nj: 5, y: 1.7 };
export const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
export const M0 = [0, 2]; // o receptor, embaixo do furo
export const COLUNA = [3, 2]; // a coluna do console (no meio do estrado)
export const FILA_PORTA = 2; // a fileira do disco da porta
// os pilares de espelho (P5 é o que a luz tem de atravessar)
export const PILARES = [
  { id: 'P1', i: 1, j: 2 },
  { id: 'P2', i: 1, j: 1 },
  { id: 'P3', i: 0, j: 1 },
  { id: 'P4', i: 0, j: 0 },
  { id: 'P5', i: 4, j: 1 },
  { id: 'P6', i: 5, j: 1 },
  { id: 'P7', i: 5, j: 2 },
  { id: 'P8', i: 5, j: 4 },
];
// o COMEÇO (a sala recomeça nele): o receptor virado para o fundo da sala (d = 6) e todos os espelhos em «\». Com a luz assim, ela desce do furo,
// bate em P3, corre para o fundo da sala na fileira de P2, bate em P2 e vai parar na parede do fundo (a mancha queimada): a demonstração
export const INICIO = { m0: 6, m: [3, 3, 3, 3, 3, 3, 3, 3] };

export const xz = (i, j) => [GRADE.x0 + GRADE.passo * i, GRADE.z0 + GRADE.passo * j];
const mod = (a, n) => ((a % n) + n) % n;
export const reflete = (m, d) => (mod(d - m, 4) === 0 ? -1 : mod(2 * m - d, 8));

// O CAMINHO DA LUZ. `m0` = o giro do receptor (0..7), `m` = o giro de cada pilar (0..7, na ordem de PILARES), `peso` = o que há no telhado de cada um:
// null (nada: o pilar está em pé), 'e' (o eco do Peso: afundado, a luz passa) ou 'd' (o dado de Peso: afundado, e o dado barra). Devolve se a luz
// chega ao disco (`ok`), os pontos da rede por onde ela vira, passa por cima ou para (`pts`, o primeiro é o receptor), em que pilares ela bate (`bate`),
// por cima de quais passa (`passa`) e como termina (`fim`: 'disco', 'parede', 'coluna', 'receptor', 'dado', 'fio').
export function traca(m0, m, peso) {
  const at = new Map(PILARES.map((p, k) => [p.i + ',' + p.j, k]));
  let [i, j] = M0;
  let d = mod(m0, 8);
  const pts = [[i, j]];
  const bate = [];
  const passa = [];
  for (let n = 0; n < 80; n++) {
    i += DIRS[d][0];
    j += DIRS[d][1];
    if (i < 0 || i >= GRADE.ni || j < 0 || j >= GRADE.nj) {
      pts.push([i, j]);
      return { ok: i >= GRADE.ni && j === FILA_PORTA && d === 0, pts, bate, passa, fim: i >= GRADE.ni && j === FILA_PORTA && d === 0 ? 'disco' : 'parede', d };
    }
    if (i === COLUNA[0] && j === COLUNA[1]) return { ok: false, pts: [...pts, [i, j]], bate, passa, fim: 'coluna', d };
    if (i === M0[0] && j === M0[1]) return { ok: false, pts: [...pts, [i, j]], bate, passa, fim: 'receptor', d };
    const k = at.get(i + ',' + j);
    if (k === undefined) continue;
    if (peso[k] === 'd') return { ok: false, pts: [...pts, [i, j]], bate, passa, fim: 'dado', d };
    if (peso[k] === 'e') {
      passa.push(k);
      continue;
    }
    const d2 = reflete(m[k], d);
    pts.push([i, j]);
    if (d2 < 0) return { ok: false, pts, bate, passa, fim: 'fio', d };
    bate.push(k);
    d = d2;
  }
  return { ok: false, pts, bate, passa, fim: 'laço', d };
}
