// A PAREDE LISA (cap. 7, s3): a gramática das quatro respostas (textos.md §4.3), a sorte, e a legibilidade do giz na casa. Node puro.
//   node tools/verify_c7_parede.mjs [--so gramatica|frases|sorte|giz]
import { readFileSync } from 'node:fs';
import { leParede, GEMAS, ORDENS } from '../src/scene/paredeRegra.js';
import { simbolos } from '../src/scene/sofaRegra.js';
import { desenhar } from '../src/scene/gizPontos.js';
import { CASA7, leCasa7, toca, traca, doGiz, LADOS } from '../src/scene/paredeMedidas.js';

const dir = new URL('../', import.meta.url).pathname;
const LEX = JSON.parse(readFileSync(dir + 'src/story/lexicon.json', 'utf8'));
const lex = Array.isArray(LEX) ? LEX : LEX.words;
const so = process.argv.includes('--so') ? process.argv[process.argv.indexOf('--so') + 1] : null;
let ruim = 0;
const diz = (ok, s) => (console.log((ok ? '  ok     ' : '  FALHOU ') + s), ok || ruim++);
const S = (w) => simbolos(w, lex);
const F = (...ws) => ws.flatMap(S);
const faz = (casa, fila = [], gemas = false) => leParede({ casa, fila, gemas }, lex).faz;
const glifos = lex.filter((w) => w.g).map((w) => w.id);
console.log(`léxico: ${lex.length} palavras, ${glifos.length} símbolos; LANÇAR = ${S('lancar').join(' ')}, CASA = ${S('casa').join(' ')}`);

if (!so || so === 'gramatica') {
  console.log('\n1 · A TABELA (textos.md §4.3), sem e com as 21');
  const T = [
    ['conf', [], 'conf', 'conf'], ['atravessar', [], 'nao', 'nao'], ['denovo', [], 'denovo', 'denovo'],
    ['perg', [], 'pergunta', 'pergunta'], [null, F('perg'), 'pergunta', 'pergunta'], [null, F('lancar', 'casa', 'perg'), 'pergunta', 'pergunta'],
    ['conf', F('perg'), 'pergunta', 'pergunta'], ['', F('perg'), 'pergunta', 'pergunta'], [null, F('quem'), 'pergunta', 'pergunta'],
    [null, F('lancar', 'casa'), 'desbota', 'lancar'], [null, F('lancar', 'casa', 'conf'), 'desbota', 'lancar'],
    [null, [null, ...F('lancar'), null, ...F('casa'), null], 'desbota', 'lancar'], // (casas saltadas não contam)
    ['boato', [], 'desbota', 'desbota'], ['mem', [], 'desbota', 'desbota'], ['', [], 'desbota', 'desbota'],
    [null, F('voce', 'condenado', 'conf'), 'desbota', 'desbota'], [null, F('voce', 'condenado', 'atravessar'), 'desbota', 'desbota'], [null, F('voce', 'condenado', 'denovo'), 'desbota', 'desbota'],
    [null, F('conf'), 'desbota', 'desbota'], [null, F('atravessar'), 'desbota', 'desbota'], [null, F('denovo'), 'desbota', 'desbota'],
    [null, F('casa', 'lancar'), 'desbota', 'desbota'], [null, F('voce', 'lancar', 'casa'), 'desbota', 'desbota'], [null, F('lancar'), 'desbota', 'lancar'], [null, F('lancar', 'conf'), 'desbota', 'lancar'], [null, F('lancar', 'sala'), 'desbota', 'desbota'], [null, F('dado', 'ir'), 'desbota', 'desbota'], [null, F('casa'), 'desbota', 'desbota'],
    [null, F('lancar', 'casa', 'boato'), 'desbota', 'desbota'], [null, F('lancar', 'casa', 'atravessar'), 'desbota', 'desbota'], [null, F('lancar', 'casa', 'denovo'), 'desbota', 'desbota'],
    [null, F('lancar', 'casa', 'conf', 'conf'), 'desbota', 'desbota'], [null, [...F('lancar', 'casa'), ''], 'desbota', 'desbota'],
    ['boato', F('lancar', 'casa'), 'desbota', 'desbota'], ['', F('lancar', 'casa'), 'desbota', 'desbota'], ['abrir', F('lancar', 'casa'), 'desbota', 'desbota'],
    ['atravessar', F('lancar', 'casa'), 'nao', 'nao'], ['conf', F('lancar', 'casa'), 'conf', 'conf'],
    [null, [], 'nada', 'nada'],
  ];
  for (const [c, f, a, b] of T) {
    const [x, y] = [faz(c, f), faz(c, f, true)];
    diz(x === a && y === b, `[${c ?? ' '}] ${f.map((q) => (q === null ? '_' : q || '?')).join(' ') || '(nada embaixo)'} → ${x}${y !== x ? ` · com as ${GEMAS}: ${y}` : ''}`);
  }
  diz(leParede({ fila: F('lancar', 'casa', 'conf'), gemas: true }, lex).cai && !leParede({ fila: F('lancar', 'casa'), gemas: true }, lex).cai, 'só com CONFIRMADO no fim da ordem a marca cai primeiro');
  const r = Object.groupBy(glifos, (q) => faz(q));
  diz(['conf', 'nao', 'denovo', 'pergunta'].every((k) => r[k]?.length === 1) && Object.keys(r).length === 5, `os ${glifos.length} símbolos na casa: ${Object.entries(r).map(([k, v]) => `${k} ${v.length}`).join(', ')}`);
}

if (!so || so === 'frases') {
  console.log('\n2 · TODAS AS FRASES DE 1 A 3 PALAVRAS EMBAIXO, com as 21');
  const sim = lex.map((w) => S(w.id));
  const temP = sim.map((s) => s.includes('perg'));
  const ids = lex.map((w) => w.id);
  const achou = [];
  let n = 0, erros = 0;
  const ve = (is) => {
    n++;
    const f = faz(null, is.flatMap((i) => sim[i]), true);
    if (f === 'lancar') achou.push(is.map((i) => ids[i]).join(' '));
    if ((f === 'pergunta') !== is.some((i) => temP[i]) || !['lancar', 'pergunta', 'desbota'].includes(f)) erros++;
  };
  for (let a = 0; a < sim.length; a++) {
    ve([a]);
    for (let b = 0; b < sim.length; b++) {
      ve([a, b]);
      for (let c = 0; c < sim.length; c++) ve([a, b, c]);
    }
  }
  console.log(`  ${n.toLocaleString('pt-BR')} frases; respondem: ${achou.join(' · ')}`);
  diz(!erros, 'as outras desbotam; as que têm PERGUNTA chamam a mão');
  // (as que respondem são LANÇAR ou LANÇAR CASA, com as compostas inteiras ou abertas, com ou sem CONFIRMADO)
  const alvos = ORDENS.flatMap((o) => [o.flatMap(S).join(' '), o.flatMap(S).join(' ') + ' conf']);
  diz(achou.length > 0 && achou.every((q) => alvos.includes(q.split(' ').flatMap(S).join(' '))), 'as que respondem são todas LANÇAR ou LANÇAR CASA, escritas de um modo ou de outro');
}

if (!so || so === 'sorte') {
  console.log('\n3 · A SORTE');
  const g = glifos.length;
  console.log(`  na casa: 3 respostas em ${g} símbolos (1 em ${(g / 3).toFixed(0)}); não há resposta errada nem certa entre as três`);
  // (LANÇAR sozinha, desde 26/12: dois símbolos, e só para quem tem as 21; sem elas desbota como tudo)
  const p2 = g ** 2;
  console.log(`  LANÇAR: 1 em ${p2.toLocaleString('pt-BR')} por dois símbolos ao acaso; 1 em ${lex.length} para quem escreve uma palavra do caderno ao acaso`);
  console.log(`  à força, o caderno inteiro: ${((lex.length / 2) * (2 * 4 + 6.5) / 60).toFixed(0)} min em média, e só depois das ${GEMAS} gemas`);
  diz(p2 > 10000, 'por acaso, menos de 1 em 10 mil');
}

if (!so || so === 'giz') {
  console.log(`\n4 · O GIZ NA CASA (passo da grade ${CASA7.s} m, moldura ${CASA7.f.toFixed(3)} m)`);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
  // o traço de uma mão torta: a casa inteira deslocada e de tamanho errado, cada ponta fora do lugar, e o traço a tremer
  const CEL = Array.from({ length: 9 }, (_, i) => [(i % 3) - 1, 1 - Math.floor(i / 3)]);
  const torto = (id, mm) => {
    const w = lex.find((q) => q.id === id);
    const e = mm / 1000;
    const [dx, dy, k] = [gauss() * e, gauss() * e, 1 + gauss() * e * 1.2];
    const desvio = CEL.map(() => [gauss() * e, gauss() * e]);
    const lado = CASA7.s;
    return desenhar({ ...w.g, p: [...new Set([...w.g.p, ...(w.g.ring ?? [])])] }, CASA7.s, CASA7.f).map(([x, y]) => {
      let [ox, oy, tot] = [0, 0, 1e-9];
      CEL.forEach(([px, py], i) => {
        const q = Math.exp(-(((x - px * lado) ** 2 + (y - py * lado) ** 2) / (lado * 0.45) ** 2));
        ox += desvio[i][0] * q;
        oy += desvio[i][1] * q;
        tot += q;
      });
      return [(x + ox / Math.max(1, tot)) * k + dx + gauss() * 0.002, (y + oy / Math.max(1, tot)) * k + dy + gauss() * 0.002];
    });
  };
  const le = (pts) => leCasa7(pts, lex);
  const QUEM = ['conf', 'boato', 'mem', 'perg', 'atravessar', 'denovo', 'ir', 'dado', 'sala', 'muitos'];
  const N = +(process.env.N ?? 40);
  const tab = {};
  for (const mm of [0, 10, 15, 20, 25, 30]) {
    tab[mm] = {};
    for (const id of QUEM) {
      const c = {};
      for (let i = 0; i < N; i++) {
        const q = le(torto(id, mm)).id ?? 'nada';
        c[q] = (c[q] ?? 0) + 1 / N;
      }
      tab[mm][id] = c;
    }
  }
  const pc = (x) => ((x ?? 0) * 100).toFixed(1).padStart(5) + '%';
  console.log('  desvio      ' + Object.keys(tab).map((m) => (m + ' mm').padStart(7)).join(''));
  if (process.argv.includes('--tudo')) for (const id of QUEM) console.log(id, JSON.stringify(tab[15][id]));
  const certa = (id, c) => (c[id] ?? 0) + (id === 'conf' ? (c.ficar ?? 0) : 0);
  for (const id of QUEM) console.log(`  ${id.padEnd(11)}` + Object.values(tab).map((t) => pc(certa(id, t[id])).padStart(7)).join(''));
  console.log(`  conf→boato ` + Object.values(tab).map((t) => pc(t.conf.boato).padStart(7)).join('') + '\n  boato→conf ' + Object.values(tab).map((t) => pc(t.boato.conf).padStart(7)).join(''));
  diz(QUEM.every((id) => certa(id, tab[0][id]) > 0.999), 'direitos, todos se leem');
  diz(QUEM.every((id) => certa(id, tab[15][id]) > 0.95), 'com 15 mm de desvio em cada ponta (o de uma mão descuidada), todos se leem em mais de 95%');
  diz([10, 15, 20].every((m) => (tab[m].conf.boato ?? 0) < 0.01 && (tab[m].boato.conf ?? 0) < 0.01), 'até 20 mm, CONFIRMADO e BOATO trocam-se em menos de 1%');
  const dois = [{ p: [0, 3, 5], l: [[3, 5]] }, { p: [2, 3, 5], l: [[3, 5]] }].map((g) => le(desenhar(g, CASA7.s, CASA7.f, 0.004, rnd)));
  diz(dois.every((q) => q.quase && !q.id), 'a PERGUNTA com um só dos dois pontos reconhece-se');
  diz(!le(desenhar({ p: [], l: [[3, 5]] }, CASA7.s, CASA7.f)).id, 'a linha sozinha não é CONFIRMADO: falta o ponto do meio');
  // um símbolo mal lido nunca pode dar um final que não se escreveu
  const outros = glifos.filter((q) => !['conf', 'atravessar', 'denovo', 'perg', 'ficar'].includes(q));
  const falso = {};
  for (const id of outros) for (let i = 0; i < 8; i++) {
    const f = faz(le(torto(id, 20)).id ?? '');
    if (f !== 'desbota') falso[`${id}→${f}`] = (falso[`${id}→${f}`] ?? 0) + 1;
  }
  const tot = Object.values(falso).reduce((a, b) => a + b, 0);
  diz(tot / (outros.length * 8) < 0.005, `os outros ${outros.length} símbolos, tortos de 20 mm: ${tot} em ${outros.length * 8} dão uma resposta que não se escreveu ${JSON.stringify(falso)}`);
  const direito = glifos.map((id) => [id, le(torto(id, 0)).id]).filter(([a, b]) => a !== b).map((q) => q.join('→'));
  console.log(`  símbolos direitos que se leem como outro (a mesma forma): ${direito.join(', ')}`);
  // a lousa-painel: cada símbolo do léxico, ligado covinha a covinha, lê-se; e reabrir a casa continua de onde estava
  const mau = [];
  const toques = [];
  for (const id of glifos) {
    const g = lex.find((q) => q.id === id).g;
    let q = { linhas: [], pontos: [], lados: [], de: -1 };
    let n = 0;
    const t = (i) => (n++, (q = toca(q, i)));
    const lados = { full: 'TRBL', U: 'RBL', N: 'TRL', R: 'TBL', L: 'TRB', V: 'RL' }[g.F] ?? '';
    for (const l of lados) t(9 + LADOS.indexOf(l));
    let em = -1;
    for (const [a, b] of g.l ?? []) {
      if (em !== a) {
        if (em >= 0) (q = { ...q, de: -1 }), n++;
        t(a);
      }
      t(b);
      em = b;
    }
    q = { ...q, de: -1 };
    const pontas = new Set((g.l ?? []).flat());
    for (const p of new Set([...g.p, ...(g.ring ?? [])])) if (!pontas.has(p) || g.ring?.includes(p)) t(p), t(p);
    toques.push(n);
    const lido = le(traca(q)).id;
    const outra = le(traca(doGiz(traca(q), lex))).id;
    const alvo = le(torto(id, 0)).id;
    if (lido !== alvo || outra !== alvo) mau.push(`${id}: ${lido} / ${outra} (${alvo})`);
  }
  diz(!mau.length, `na lousa-painel, os ${glifos.length} símbolos escrevem-se e leem-se (até ${Math.max(...toques)} toques) ${mau.join(' · ')}`);
  // a pergunta: a forma a meio (a linha e um dos dois pontos) só existe a caminho dela
  const meio = lex.filter((w) => w.g && le(desenhar(w.g, CASA7.s, CASA7.f)).quase);
  diz(!meio.length, 'nenhum símbolo inteiro tem a forma da pergunta a meio');
}
console.log(ruim ? `\nFALHOU (${ruim})` : '\nOK');
process.exit(ruim ? 1 : 0);
