// AS CONQUISTAS (docs/CONQUISTAS.md; as regras em src/story/conquistasRegra.js). Confere, sem o jogo: (1) a lista do documento e as regras do código são as mesmas 39; (2) os textos nos três
// idiomas, sem repetição, e nenhum a contar o que não deve; (3) cada regra: não se ganha antes da hora e ganha-se na hora certa, uma por uma; (4) as chaves de que as regras
// dependem (gemas, folhas, salas) existem mesmo no jogo; (5) os ícones, quando houver.
import { existsSync, readFileSync } from 'node:fs';
import { FECHA, REGRAS } from '../src/story/conquistasRegra.js';
const le = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
let mal = 0;
const diz = (ok, o) => (ok || mal++, console.log(ok ? '  ok ' : '  ✗  ', o));

// 1 e 2: o documento
const linhas = [...le('docs/CONQUISTAS.md').matchAll(/^\| (S\d\d) \| (à vista|oculta) \| (.+?) \| (.+?) \| (.+?) \| (.+) \|$/gm)].map((m) => ({ id: m[1], oculta: m[2] === 'oculta', tx: [m[3], m[4], m[5]] }));
const ids = Object.keys(REGRAS);
diz(linhas.length === 39 && ids.length === 39 && linhas.every((l, i) => l.id === ids[i]), `39 no documento e 39 no código, na mesma ordem (${linhas.length} e ${ids.length})`);
diz(linhas.filter((l) => l.oculta).length === 16, '16 ocultas');
for (const [k, lg] of ['pt', 'en', 'es'].entries()) {
  const ts = linhas.map((l) => /^\*\*(.+?)\*\*: (.+)$/.exec(l.tx[k]));
  diz(ts.every(Boolean) && new Set(ts.map((t) => t[1])).size === 39, `${lg}: título e descrição em todas, e nenhum título repetido`);
  diz(ts.every((t) => t && t[1].length <= 32 && t[2].length <= 80), `${lg}: tudo cabe numa linha curta`);
  diz(new Set(ts.slice(34, 38).map((t) => t[2])).size === 1, `${lg}: os fins têm todos a mesma descrição`);
}
diz(!/Contáveis|Countables|secret|segredo|Juiz\b|Judge|Juez/i.test(linhas.flatMap((l) => l.tx).join(' ')), 'nenhum texto conta o que não deve');

// (a lista do jogo, src/story/conquistasTexto.ts, diz o mesmo que o documento, e a folha de ícones dela existe)
const doJogo = [...le('src/story/conquistasTexto.ts').matchAll(/^  \{ id: '(S\d\d)', oculta: (true|false), nome: T\((.+)\), texto: T\((.+)\) \},$/gm)].map((m) => ({ id: m[1], oculta: m[2] === 'true', nome: eval(`[${m[3]}]`), texto: eval(`[${m[4]}]`) }));
diz(
  doJogo.length === 39 && doJogo.every((c, i) => c.id === linhas[i].id && c.oculta === linhas[i].oculta && [0, 1, 2].every((k) => `**${c.nome[k]}**: ${c.texto[k]}` === linhas[i].tx[k])),
  'a lista do jogo e o documento dizem o mesmo, nos três idiomas',
);
diz(existsSync(new URL('../public/conquistas.png', import.meta.url)), 'a folha de ícones da lista (public/conquistas.png)');

// 3: as regras, uma por uma, sobre um jogo do zero
const VAZIO = { flags: {}, brasas: 0, gemas: [], folhas: [], folhasTodas: ['p1', 'p2'], salas: [], salasTodas: ['A', 'B'], perguntas: [{ ok: false, vezes: 0 }, { ok: false, vezes: 0 }], historias: [], recusas: 0, fez: {} };
const ganha = (o) => ids.filter((id) => REGRAS[id]({ ...VAZIO, ...o })).join(' ');
const G21 = [...le('src/story/gems.ts').matchAll(/\{ id: '(\w+)', chapter/g)].map((m) => m[1]);
const soma = (n) => G21.filter((g) => !/^c\d+$/.test(g) && !['volta', 'museu', 'seguir', 'arquivo'].includes(g)).concat(G21.filter((g) => /^c\d+$/.test(g) || ['volta', 'museu', 'seguir', 'arquivo'].includes(g))).slice(0, n);
const f = (...ks) => ({ flags: Object.fromEntries(ks.map((k) => [k, true])) });
const CASOS = [
  ['nada', {}, ''],
  ['acordou', f('intro'), 'S01'], ['a 1ª luz', { brasas: 1 }, 'S02'], ['o caderno', f('caderno'), 'S03'],
  ['cap. 1', f('cap1'), 'S04'], ['cap. 2', f('cap2'), 'S05'], ['cap. 3', f('cap3'), 'S06'], ['cap. 4', f('cap4'), 'S07'], ['o altar do 5, antes do fecho', f('cap5', 'atravessar'), ''], ['cap. 5', f('fim5'), 'S08'], ['cap. 6', f('cap6'), 'S09'], ['cap. 7', f('cap7abre'), 'S10'],
  ['falta uma sala', { salas: ['A'] }, ''], ['todas as salas', { salas: ['B', 'A', 'X'] }, 'S11'],
  ['1 gema', { gemas: soma(1) }, 'S12'], ['2', { gemas: soma(2) }, 'S12'], ['3', { gemas: soma(3) }, 'S12 S13'], ['6', { gemas: soma(6) }, 'S12 S13 S14'], ['10', { gemas: soma(10) }, 'S12 S13 S14 S15'],
  ['20', { gemas: soma(20) }, 'S12 S13 S14 S15 S16 S18 S19'], ['21', { gemas: soma(21) }, 'S12 S13 S14 S15 S16 S17 S18 S19'],
  ['a constelação que é gema', { gemas: ['c7'] }, 'S12 S18'], ['a que é folha', { folhas: ['p10'] }, 'S18 S20'], ['uma gema de volta', { gemas: ['museu'] }, 'S12 S19'],
  ['uma folha', { folhas: ['p1'] }, 'S20'], ['todas as folhas', { folhas: ['p2', 'p1'] }, 'S20 S21'],
  ['riscou o mapa por si', { fez: { mapa: true } }, 'S22'],
  ['uma pergunta certa', { perguntas: [{ ok: true, vezes: 1 }, { ok: false, vezes: 1 }] }, 'S23'], ['todas, uma à segunda', { perguntas: [{ ok: true, vezes: 1 }, { ok: true, vezes: 2 }] }, 'S23 S24'], ['todas de primeira', { perguntas: [{ ok: true, vezes: 1 }, { ok: true, vezes: 1 }] }, 'S23 S24 S25'],
  ['não sei', { fez: { naosei: true } }, 'S26'], ['giz', { fez: { giz: true } }, 'S27'], ['conversa', { fez: { conversa: true } }, 'S28'],
  ['uma história', { historias: [3] }, 'S29'], ['quatro', { historias: [1, 2, 3, 4] }, 'S29'], ['as cinco', { historias: [1, 2, 3, 4, 5] }, 'S29 S30'],
  ['uma recusa', { recusas: 1 }, 'S31'], ['49', { recusas: 49 }, 'S31'], ['50', { recusas: 50 }, 'S31 S32'], ['de primeira', { fez: { deprimeira: true } }, 'S33'], ['o abismo', { fez: { abismo: true } }, 'S34'],
  ['um fim', f('fimconf'), 'S35'], ['outro', f('fimnao'), 'S36'], ['outro', f('fimdenovo'), 'S37'], ['outro', f('fimlancar'), 'S38'], ['os créditos', { fez: { creditos: true } }, 'S39'],
];
const errados = CASOS.filter(([, o, q]) => ganha(o) !== q);
for (const [n, o, q] of errados) console.log(`       ${n}: esperava «${q}», deu «${ganha(o)}»`);
diz(!errados.length, `${CASOS.length} situações: cada conquista na hora dela, e nenhuma antes`);
diz(ids.every((id) => CASOS.some(([, , q]) => q.split(' ').includes(id))), 'as 39 foram provadas');

// 4: as chaves
diz(G21.length === 21, '21 gemas no jogo');
const paginas = new Set([...le('src/story/herpages.ts').matchAll(/id: '(p\d+)'/g)].map((m) => m[1]));
diz(['p10', 'p13', 'p16', 'p18'].every((p) => paginas.has(p)), `as folhas das constelações existem (${paginas.size} folhas)`);
const salas = JSON.parse(le('src/scene/mapa_metades.json')).flatMap((m) => m.salas.map((r) => r.n));
diz(salas.length > 100 && salas.every(Boolean) && new Set(salas).size === salas.length, `${salas.length} salas com nome, sem repetição`);
diz(Object.values(FECHA).every((s) => salas.includes(s)), 'a última sala de cada capítulo existe');
const marcos = le('src/story/progress.ts');
diz(['intro', 'caderno', 'cap1', 'cap2', 'cap3', 'cap4', 'fim5', 'cap6abre', 'cap6', 'cap7abre', 'fimconf', 'fimnao', 'fimdenovo', 'fimlancar', ...Object.keys(FECHA)].every((k) => marcos.includes(`'${k}'`)), 'os marcos existem');

// 5: os ícones
const pasta = new URL('../loja/conquistas/', import.meta.url);
if (existsSync(pasta)) {
  const mede = (n) => {
    const u = new URL(n, pasta);
    if (!existsSync(u)) return `falta ${n}`;
    const b = readFileSync(u);
    return b.readUInt32BE(16) === 256 && b.readUInt32BE(20) === 256 ? '' : `${n} não tem 256×256`;
  };
  const q = ids.flatMap((id) => [mede(`${id}.png`), mede(`${id}_apagada.png`)]).filter(Boolean);
  diz(!q.length, `78 ícones de 256×256 ${q.slice(0, 5).join(', ')}`);
}
console.log(mal ? `\n${mal} FALHAS` : '\nTUDO CERTO');
process.exit(mal ? 1 : 0);
