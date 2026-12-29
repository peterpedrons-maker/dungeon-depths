// VERIFICADOR da conversa a giz (cap. 5, s10 «Sofá»; docs/cap5/textos.md §13): não é um puzzle; o que se prova é que ele entende o que se escreve.
//  1. todo símbolo do léxico, escrito a giz com a mão tremida, se lê (os que têm a mesma forma de outro caem no outro, e nenhuma resposta muda por isso);
//  2. cada frase da tabela (e as que valem como ela) cabe nas seis casas e recebe a resposta dela, em qualquer lugar da fila;
//  3. nenhuma frase que toca um final (LANÇAR, CASA, DE NOVO, NÃO, CONFIRMADO, o nome, o Juiz) recebe resposta;
//  4. letras latinas não se leem como símbolos em número que engane.
import { readFileSync } from 'node:fs';
import { desenhar, lerPontos, assinatura } from '../src/scene/gizPontos.js';
import { CASAS, entende, simbolos } from '../src/scene/sofaRegra.js';
const raw = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const LEX = Array.isArray(raw) ? raw : raw.words;
const [S, F] = [0.13, 0.22];
let sem = 71;
const rnd = () => ((sem = (sem * 16807) % 2147483647) & 0xffff) / 0x10000;
let erros = 0;
const ok = (c, t) => {
  if (!c) erros++;
  console.log(`${c ? '  ok ' : ' ERRO'} ${t}`);
};
const g = new Map(LEX.filter((w) => w.g).map((w) => [w.id, w.g]));
// (o anel à mão: uma volta pequena na covinha)
const risca = (id) => {
  const d = g.get(id);
  const pts = desenhar(d, S, F, 0.004, rnd);
  for (const i of d.ring || []) for (let a = 0; a < 6.3; a += 0.4) pts.push([((i % 3) - 1) * S + Math.cos(a) * 0.036, (1 - Math.floor(i / 3)) * S + Math.sin(a) * 0.036]);
  return pts;
};
// (um símbolo tremido se lê errado uma vez em três mil: aqui se escreve outra vez, como faria quem vê o aro apagado)
const escreve = (id) => {
  let r = '';
  for (let n = 0; n < 3 && !r; n++) r = leCasa(risca(id));
  return r;
};
const leCasa = (pts) => (pts.length ? lerPontos(pts, S, F, LEX, true).id ?? '' : null);

// 1
const iguais = {};
const mudos = [];
for (const [id, d] of g) {
  for (let n = 0; n < 30; n++) {
    const r = leCasa(risca(id));
    if (r === id) continue;
    if (r && assinatura(g.get(r), true) === assinatura(d, true)) iguais[id] = r;
    else mudos.push(`${id}→${r || '?'}`);
  }
}
ok(mudos.length / (g.size * 30) < 0.003, `os ${g.size} símbolos se leem com a mão tremida (30 vezes cada; falhou ${mudos.length} vez(es) em ${g.size * 30}${mudos.length ? ': ' + [...new Set(mudos)].join(', ') : ''})`);
console.log(`       a mesma forma de outro: ${Object.entries(iguais).map((e) => e.join(' = ')).join(', ') || 'nenhum'}`);
const nasRespostas = new Set(['condenar', 'voce', 'lembrar', 'escrivao', 'alguem', 'perg', 'eu', 'com'].flatMap((w) => simbolos(w, LEX)));
// (um símbolo que se lê como outro só atrapalha se o outro decide uma resposta: diz qual)
for (const [a, b] of Object.entries(iguais)) if (nasRespostas.has(b)) console.log(`       (quem escreve ${a} é lido como ${b}, que está nas respostas)`);

// 2 e 3
const frase = (t) => t.split(' ').flatMap((w) => simbolos(w, LEX));
const responde = (t, desloca = 0) => {
  const q = frase(t);
  if (q.length + desloca > CASAS) return null;
  const casas = Array.from({ length: CASAS }, (_, i) => (q[i - desloca] ? escreve(q[i - desloca]) : null));
  return entende(casas, LEX).faz;
};
const TABELA = {
  desvia: ['voce escrivao perg', 'voce escrivao', 'voce quem', 'quem voce', 'escrivao voce perg'],
  esquece: ['voce lembrar perg', 'voce lembrar', 'voce esquecer', 'voce esquecer perg', 'voce lembrar eu'],
  apaga: ['voce condenado perg', 'voce condenado', 'eu condenado perg', 'condenar voce', 'quem condenado'],
  fica: ['eu ajudar voce', 'eu com voce', 'eu ajudar voce perg'],
  copia: ['eu escrever sentenca'],
  le: ['escrever sentenca', 'eu escrever', 'voce escrever sentenca', 'lancar casa', 'casa lancar', 'denovo', 'atravessar', 'voce absolver', 'ir dado casa', 'conf', 'voce conf', 'voce nome perg', 'pedra', 'voce ele perg', 'casa dado', 'eu', 'voce', 'perg', 'voce ajudar eu', 'juiz', 'voce juiz perg', 'eu esperar voce'],
};
for (const [faz, fs] of Object.entries(TABELA))
  for (const f of fs) {
    if (f.split(' ').some((w) => !LEX.some((q) => q.id === w))) {
      console.log(`       (${f}: palavra que o léxico não tem, pulada)`);
      continue;
    }
    const n = frase(f).length;
    const r = [];
    for (let d = 0; d + n <= CASAS; d++) r.push(responde(f, d));
    if (!r.length) ok(faz === 'le', `${f}: não cabe (${n} símbolos)`);
    else ok(r.every((x) => x === faz), `${f} → ${[...new Set(r)].join('/')} (${n} casas, ${r.length} lugares)`);
  }

// 4. letras à mão: traços de letras de forma do tamanho de uma casa, em lugares e tamanhos ao acaso
const LETRAS = { O: [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]], I: [[0, 1, 0, -1]], L: [[-1, 1, -1, -1], [-1, -1, 1, -1]], T: [[-1, 1, 1, 1], [0, 1, 0, -1]], E: [[1, 1, -1, 1], [-1, 1, -1, -1], [-1, 0, 0.7, 0], [-1, -1, 1, -1]], A: [[-1, -1, 0, 1], [0, 1, 1, -1], [-0.5, 0, 0.5, 0]], N: [[-1, -1, -1, 1], [-1, 1, 1, -1], [1, -1, 1, 1]], S: [[1, 1, -1, 1], [-1, 1, -1, 0], [-1, 0, 1, 0], [1, 0, 1, -1], [1, -1, -1, -1]], M: [[-1, -1, -1, 1], [-1, 1, 0, 0], [0, 0, 1, 1], [1, 1, 1, -1]] };
const letra = (c) => {
  const [w, h, x, y] = [0.05 + rnd() * 0.1, 0.09 + rnd() * 0.1, (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.08];
  const out = [];
  for (const [ax, ay, bx, by] of LETRAS[c]) for (let i = 0; i <= 16; i++) out.push([x + w * (ax + ((bx - ax) * i) / 16), y + h * (ay + ((by - ay) * i) / 16)]);
  return out;
};
let como = { letras: 0, torta: 0, outra: 0 };
const N = 600;
for (let k = 0; k < N; k++) {
  const pal = ['OI', 'NOME', 'SIM', 'NAO', 'TESTE', 'AMIM', 'OLA', 'LEIA'][k % 8].replace(/[^OILTEANSM]/g, '');
  const casas = Array.from({ length: CASAS }, (_, i) => (pal[i] ? leCasa(letra(pal[i])) : null));
  const f = entende(casas, LEX).faz;
  como[f === 'letras' ? 'letras' : f === 'torta' ? 'torta' : 'outra']++;
}
ok(como.letras / N > 0.6 && como.outra / N < 0.02, `palavras em letras (${N}): ${Math.round((100 * como.letras) / N)}% nenhuma casa se lê, ${Math.round((100 * como.torta) / N)}% uma casa parece um símbolo, ${Math.round((100 * como.outra) / N)}% passam por frase`);
console.log(erros ? `\n${erros} ERRO(S)` : '\nTUDO CERTO');
process.exit(erros ? 1 : 0);
