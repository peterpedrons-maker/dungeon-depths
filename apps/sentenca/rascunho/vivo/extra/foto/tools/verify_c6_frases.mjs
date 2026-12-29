// AS FRASES DAS LÂMINAS DO CAPÍTULO 6 cabem na pedra (docs/cap6/arte.md): nenhuma passa das pontas, e sobra pedra dos dois lados. Lê o bloco SALA de cada rooms/c6*.ts, com a mesma
// conta de quem as escreve (src/scene/laminaFrase.js): uma sala nova entra sozinha. Quem não couber ganha `vao` (o espaço entre as palavras) e, só se for preciso, `tamanho` (a
// letra), na lâmina. Sem servidor. Uso: node tools/verify_c6_frases.mjs [--tudo]
import { readFileSync, readdirSync } from 'node:fs';
import { margemDaLamina, fraseDaLamina, VAO } from '../src/scene/laminaFrase.js';

const MARGEM = 0.1; // m, de cada lado
// as aprovadas antes desta conta: cabem inteiras, com menos folga. Não se acrescenta aqui
const JUSTAS = { 'c6fundo.ts V2': 0.04 };
let fail = 0;
const check = (ok, m) => {
  console.log(`${ok ? '✓' : '✗'} ${m}`);
  if (!ok) fail++;
};
const ler = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const lex = new Map(JSON.parse(ler('../src/story/lexicon.json')).map((e) => [e.id, e]));
const simbolos = (w) => {
  const e = lex.get(w);
  if (!e) throw new Error(`palavra fora do léxico: ${w}`);
  return e.c ? e.c.reduce((a, q) => a + simbolos(q), 0) : 1;
};
const cel = ler('../src/scene/glyphcell.ts');
const num = (n) => +cel.match(new RegExp(`export const ${n} = ([\\d.]+);`))[1];
const borda = num('PAD') / num('CELL');
check(new RegExp(`o\\.vao \\?\\? ${String(VAO).replace('.', '\\.')}\\)`).test(ler('../src/scene/inscription.ts')), `o espaço de toda a escrita é o mesmo nos dois lugares (${VAO})`);

const DIR = '../src/scene/rooms/';
const vistas = new Set();
let n = 0;
for (const f of readdirSync(new URL(DIR, import.meta.url)).filter((q) => /^c6.*\.ts$/.test(q) && q !== 'c6kit.ts').sort()) {
  const t = ler(DIR + f);
  const usa = /\blamina\(kit/.test(t);
  const bloco = t.match(/const SALA(?:: [^=]+)? = (\{[\s\S]*?\n\}); \/\/ fim da SALA/);
  const achadas = [];
  const anda = (o) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o.palavras) && typeof o.de === 'number' && typeof o.ate === 'number' && o.eixo) achadas.push(o);
    for (const q of Object.values(o)) anda(q);
  };
  if (bloco) anda(JSON.parse(bloco[1]));
  if (usa && !achadas.length) check(false, `${f}: faz lâminas, e nenhuma se leu no bloco SALA`);
  const com = achadas.filter((l) => l.palavras.length);
  if (!com.length) continue;
  const ruins = [];
  let pior = null;
  for (const l of com) {
    n++;
    const k = `${f} ${l.id}`;
    const m = margemDaLamina(l, simbolos, borda);
    if (k in JUSTAS) vistas.add(k);
    if (m < (JUSTAS[k] ?? MARGEM) - 1e-6) ruins.push(`${l.id} (${(m * 100).toFixed(0)} cm)`);
    if (!pior || m < pior.m) pior = { id: l.id, m };
    if (process.argv.includes('--tudo')) console.log(`    ${k}: letra ${fraseDaLamina(l).letra.toFixed(2)}, espaço ${fraseDaLamina(l).vao}, margem ${(m * 100).toFixed(0)} cm`);
  }
  check(!ruins.length, `${f}: ${com.length} com frase, ${ruins.length ? `sem margem: ${ruins.join(', ')}` : `a mais justa é a ${pior.id}, com ${(pior.m * 100).toFixed(0)} cm de cada lado`}`);
}
check(vistas.size === Object.keys(JUSTAS).length, `as exceções ainda existem (${Object.keys(JUSTAS).join(', ')})`);
check(n >= 35, `${n} lâminas com frase conferidas (margem mínima de ${MARGEM * 100} cm)`);
console.log(fail ? `\n${fail} FALHA(S)` : '\nOK');
process.exit(fail ? 1 : 0);
