import { readFileSync, writeFileSync } from 'node:fs';
const D = '/home/user/dungeon-depths/apps/sentenca', S = '/tmp/claude-0/s/744101831698/scratchpad/';
const b = '.......................';
// 24 linhas: a 1.ª fica um px abaixo do filete
const preoc = ['.......##.....##.......', '.....##.........##.....', '..###.............###..', '.#...................#.'];
const nariz = ['..........###..........', '.........#...#.........'];
const V = {
  a: [b, b, ...preoc,
    '...#####...#...#####...', '..#....w#..#..#....w#..', '.#....www#.#.#....www#.', '.#.....w.#.#.#.....w.#.', '.#.......#.#.#.......#.', '..#.....#..#..#.....#..', '...#####...#...#####...', '...........#...........', ...nariz, b, b,
    '.......##....##........', '......#..#..#..#.......', '..........##...........', b, b, b],
  b: [b, '..d....................', '..d....##.....##.......', '.ddd.##.........##.....', '.dwd#.............###..', '..d..................#.',
    '...#####...#...#####...', '..#.....#..#..#.....#..', '.#.......#.#.#.......#.', '.#.w.....#.#.#.w.....#.', '.#www....#.#.#www....#.', '..#w....#..#..#w....#..', '...#####...#...#####...', '...........#...........', ...nariz, b, b,
    '........######.........', '..............##.......', '................#......', b, b, b],
  c: [b, '...#####...............', '.##.....##.............', '.#........#............', '.............########..', b,
    '...#####...#...#####...', '..#.....#..#..#.....#..', '.#...w...#.#.#...w...#.', '.#..www..#.#.#..www..#.', '.#...w...#.#.#...w...#.', '..#.....#..#..#.....#..', '...#####...#...#####...', '...........#...........', ...nariz, b, b, b,
    '............#######....', b, b, b, b],
};
for (const [k, l] of Object.entries(V)) { if (l.length !== 24 || l.some((x) => x.length !== 23)) throw new Error(k + l.length + l.map((x) => x.length)); }
let s = readFileSync(D + '/tools/conquistas_icones.mjs', 'utf8').replace("join(dirname(fileURLToPath(import.meta.url)), '..')", `'${D}'`).replace("q: '#a87038' }", "q: '#a87038', d: '#8fd0f4', k: '#08060c' }");
s = s.slice(0, s.indexOf('const t0 = Date.now()')) + `
for (const [k, l] of Object.entries(${JSON.stringify(V)})) { ROSTO.curioso = l; const a = new Arte(); a.cada(() => TINTA); ICONES.S26(a); moldura(a); const b = apagada(a);
writeFileSync('${S}S26_'+k+'.png', png(256,256,amplia(a.c,G,G,4))); writeFileSync('${S}S26_'+k+'_apagada.png', png(256,256,amplia(b.c,G,G,4))); }`;
writeFileSync(S + 's26/gera.mjs', s); await import(S + 's26/gera.mjs');
