// A PAREDE LISA (cap. 7, s3): a gramática das quatro respostas (textos.md §4.3), a sorte, e a legibilidade do giz na casa. Node puro.
//   node tools/verify_c7_parede.mjs [--so gramatica|frases|sorte|giz|lousa]
import { readFileSync } from 'node:fs';
import { leParede, GEMAS, ORDENS, daLousa, temTodas } from '../src/scene/paredeRegra.js';
import { simbolos } from '../src/scene/sofaRegra.js';
import { desenhar } from '../src/scene/gizPontos.js';
import { CASA7, leCasa7, toca, traca, doGiz, LADOS, resto, RESTO } from '../src/scene/paredeMedidas.js';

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
    [null, ['ir'], 'desbota', 'desbota'], [null, ['dado'], 'desbota', 'desbota'], [null, ['dado', 'ir'], 'desbota', 'desbota'], [null, ['ir', 'ir', 'dado'], 'desbota', 'desbota'], [null, ['ir', 'dado', 'dado'], 'desbota', 'desbota'],
    [null, ['ir', null, 'dado'], 'desbota', 'lancar'], [null, [null, null, 'ir', 'dado'], 'desbota', 'lancar'], [null, ['', 'ir', 'dado'], 'desbota', 'desbota'], [null, ['ir', '', 'dado'], 'desbota', 'desbota'], [null, ['ir', 'dado', ''], 'desbota', 'desbota'],
    ['ir', ['dado'], 'desbota', 'desbota'], ['dado', ['ir'], 'desbota', 'desbota'], ['ir', ['ir', 'dado'], 'desbota', 'desbota'], ['', F('lancar'), 'desbota', 'desbota'], ['boato', F('lancar'), 'desbota', 'desbota'],
    ['conf', F('lancar'), 'conf', 'conf'], ['atravessar', F('lancar'), 'nao', 'nao'], ['denovo', F('lancar'), 'denovo', 'denovo'],
    [null, F('lancar', 'perg'), 'pergunta', 'pergunta'], [null, F('lancar', 'conf', 'conf'), 'desbota', 'desbota'], [null, F('lancar', 'boato'), 'desbota', 'desbota'], [null, F('lancar', 'atravessar'), 'desbota', 'desbota'], [null, F('conf', 'lancar'), 'desbota', 'desbota'],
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
  // tudo o que se pode pôr, contado e não calculado: a casa de cima vazia ou com um símbolo, e um, dois ou três embaixo
  const conta = (casas) => casas.reduce((n, [c, f]) => n + (faz(c, f, true) === 'lancar'), 0);
  const um = conta(glifos.map((a) => [null, [a]]));
  const dois = conta(glifos.flatMap((a) => glifos.map((b) => [null, [a, b]])));
  let tres = 0;
  for (const a of glifos) for (const b of glifos) for (const c of glifos) if (faz(null, [a, b, c], true) === 'lancar') tres++;
  const comCima = conta(glifos.flatMap((c) => glifos.map((b) => [c, ['ir', b]])));
  diz(um === 0 && dois === 1 && tres === 1 && comCima === 0, `com as ${GEMAS}, embaixo: um símbolo ${um} em ${g}; dois ${dois} em ${p2.toLocaleString('pt-BR')}; três ${tres} em ${(g ** 3).toLocaleString('pt-BR')} (o CONFIRMADO por hábito); com algo escrito em cima, ${comCima}`);
  // quem já percebeu que duas casas são UMA palavra de dois símbolos (é a leitura certa das casas): quantas há no caderno
  const pares = lex.filter((w) => S(w.id).length === 2).length;
  console.log(`  quem percebe que é uma palavra de dois símbolos e tenta todas: ${pares} no caderno; ${Math.round(((pares / 2) * (2 * 9 + 6.5)) / 60)} min em média (9 s por símbolo, 6,5 s a desbotar)`);
  diz(pares >= 30, 'e mesmo essas são mais de 30: não se acerta à primeira sem saber');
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
if (!so || so === 'lousa') {
  console.log('\n5 · DO GIZ À RESPOSTA: as gemas, os restos, os símbolos sobrepostos, apagar e reescrever');
  const fonte = readFileSync(dir + 'src/story/gems.ts', 'utf8');
  const ids = [...fonte.matchAll(/^\s*\{ id: '(\w+)', chapter/gm)].map((m) => m[1]);
  const com = (l) => temTodas(ids, (q) => l.includes(q));
  diz(ids.length === GEMAS && com(ids), `o jogo tem ${ids.length} gemas, e com todas a condição é verdadeira`);
  diz(!com([]) && ids.every((q) => !com(ids.filter((x) => x !== q))), 'sem nenhuma, não; e com 20, falte qual faltar, também não');
  diz(!temTodas([], () => true) && !temTodas(ids.slice(1), () => true) && !temTodas([...ids.slice(1), ids[1]], () => true), 'uma lista de gemas vazia, curta ou repetida nunca abre o secreto');
  const { s: L, f: M } = CASA7;
  const d = (id) => { const w = lex.find((q) => q.id === id); return desenhar({ ...w.g, p: [...new Set([...w.g.p, ...(w.g.ring ?? [])])] }, L, M); };
  // casas de giz (0 = a de cima) → a resposta, pelo caminho da sala
  const le = (p) => (!p.length || resto(p) ? null : (leCasa7(p, lex).id ?? ''));
  const responde = (casas, gemas = true) => leParede({ ...daLousa(casas.map(le)), gemas }, lex).faz;
  const [ir, dado, conf, nao] = ['ir', 'dado', 'conf', 'atravessar'].map(d);
  const cisco = (n) => Array.from({ length: n }, (_, i) => [0.12 + 0.012 * i, -0.1]);
  const casos = [
    ['LANÇAR', [[], ir, dado], 'lancar'], ['LANÇAR e a casa seguinte vazia', [[], ir, dado, []], 'lancar'], ['DADO IR', [[], dado, ir], 'desbota'], ['IR e uma casa vazia', [[], ir, []], 'desbota'], ['uma casa saltada', [[], ir, [], dado], 'lancar'],
    ['os dois na mesma casa', [[], [...ir, ...dado], []], 'desbota'], ['IR em cima, DADO embaixo', [ir, dado, []], 'desbota'],
    ['IR riscado por cima de NÃO', [[], [...nao, ...ir], dado], 'desbota'], ['DADO riscado por cima de CONFIRMADO', [[], ir, [...conf, ...dado]], 'desbota'],
    [`um cisco de ${RESTO.graos} grãos na casa de cima`, [cisco(RESTO.graos), ir, dado], 'lancar'], ['um cisco na casa seguinte', [[], ir, dado, cisco(2)], 'lancar'], ['um toque só, na casa de cima', [cisco(1), ir, dado], 'lancar'],
    ['um risco na casa de cima', [cisco(9), ir, dado], 'desbota'], ['um ponto cheio na casa de cima', [desenhar({ p: [0] }, L, M), ir, dado], 'desbota'], ['CONFIRMADO em cima e LANÇAR embaixo', [conf, ir, dado], 'conf'], ['NÃO em cima e um cisco embaixo', [nao, cisco(3)], 'nao'],
    ['só um cisco', [[], cisco(3)], 'desbota'], ['só riscos na pedra', [[], []], 'desbota'],
  ];
  for (const [n, c, quer] of casos) {
    const [a, b] = [responde(c), responde(c, false)];
    diz(a === quer && b === (quer === 'lancar' ? 'desbota' : quer), `${n} → ${a}${a !== b ? ` (com 20: ${b})` : ''}`);
  }
  // nenhum símbolo do léxico se confunde com um cisco, inteiro ou torto
  const menor = Math.min(...glifos.map((q) => d(q).length));
  diz(menor > RESTO.graos * 3 && glifos.every((q) => !resto(d(q))), `o símbolo com menos giz tem ${menor} grãos; um cisco, até ${RESTO.graos}`);
  // dois símbolos sobrepostos: nenhum par dos que contam faz um terceiro que conte
  const contam = ['conf', 'atravessar', 'denovo', 'perg', 'ir', 'dado'];
  const mistura = contam.flatMap((a, i) => contam.slice(i + 1).map((b) => [a, b, le([...d(a), ...d(b)])])).filter(([, , q]) => q);
  diz(!mistura.length, `sobrepostos dois a dois, os ${contam.length} que contam não se leem ${mistura.join(' · ')}`);
  // apagar com a borracha (raio de 0,1 m, como no jogo), passada torta pela casa inteira, e escrever outro por cima
  let sem = 5;
  const rnd = () => ((sem = (sem * 16807) % 2147483647) - 1) / 2147483646;
  let [n, bom, vazia, sobra] = [0, 0, 0, 0];
  for (const a of contam) for (let k = 0; k < 40; k++) {
    let p = d(a);
    for (let y = M + 0.02; y >= -M - 0.02; y -= 0.13) for (let x = -M - 0.03; x <= M + 0.03; x += 0.05) {
      const [cx, cy] = [x, y + (rnd() - 0.5) * 0.06];
      p = p.filter(([u, v]) => Math.hypot(u - cx, v - cy) > 0.1);
    }
    n++;
    if (!p.length) vazia++;
    else if (!resto(p)) sobra++;
    if (responde([p, ir, dado]) === 'lancar') bom++;
  }
  console.log(`  a borracha à pressa na casa de cima: ${vazia} limpas, ${n - vazia - sobra} só com um cisco, ${sobra} com um pedaço que se vê, em ${n}`);
  diz(bom === n - sobra, 'sem um pedaço que se veja, LANÇAR embaixo vale');
  // na lousa-painel: tirar tudo o que se pôs deixa a casa vazia; reabrir um símbolo torto e trocá-lo por outro dá o outro
  const VAZIO = { linhas: [], pontos: [], lados: [], de: -1 };
  const alvo = (id) => doGiz(d(id), lex);
  const chega = (de, a) => {
    // (os toques que levam de um ao outro: tira o que sobra, põe o que falta)
    let q = { ...de, de: -1 };
    const dif = (x, y) => [...x.filter((k) => !y.includes(k)), ...y.filter((k) => !x.includes(k))];
    for (const l of dif(q.lados, a.lados)) q = toca(q, 9 + LADOS.indexOf(l));
    for (const l of dif(q.linhas, a.linhas)) { const [x, y] = l.split(',').map(Number); q = { ...toca(toca({ ...q, de: -1 }, x), y), de: -1 }; }
    for (const k of dif(q.pontos, a.pontos)) q = toca(toca(q, k), k);
    return q;
  };
  const torce = (p, e) => { const [c, t] = [Math.cos(e), Math.sin(e)]; return p.map(([u, v]) => [u * c - v * t + e / 6, u * t + v * c]); };
  const mau = [];
  for (const a of contam) {
    if (traca(chega(alvo(a), VAZIO)).length) mau.push(`${a}: fica giz`);
    for (const b of contam) if (a !== b) {
      const [p, q] = [torce(d(a), 0.05), traca(chega(doGiz(torce(d(a), 0.05), lex), alvo(b)))];
      if (le(p) !== a || le(q) !== b) mau.push(`${a}→${b}: ${le(p)}, ${le(q)}`);
    }
  }
  diz(!mau.length, `na lousa, apagar deixa a casa vazia, e de cada um dos ${contam.length} (torto, à mão livre) se passa a qualquer outro ${mau.join(' · ')}`);
  // a mão dela não desce por engano a meio de outro símbolo: por que símbolos se passa na PERGUNTA, ligando-os pela ordem do caderno
  const passa = [];
  for (const id of glifos) if (id !== 'perg') {
    let q = VAZIO;
    const w = alvo(id);
    for (const l of w.linhas) { const [x, y] = l.split(',').map(Number); q = { ...toca(toca({ ...q, de: -1 }, x), y), de: -1 }; if (le(traca(q)) === 'perg') passa.push(id); }
    for (const k of w.pontos) { q = toca(toca(q, k), k); if (le(traca(q)) === 'perg') passa.push(id); }
  }
  // (DÚVIDA tem a PERGUNTA desenhada dentro: a mão dela desce, como em QUEM ou ONDE)
  diz([...new Set(passa)].join() === 'duvida', `a caminho de outro símbolo só se passa pela PERGUNTA em ${[...new Set(passa)].join(' ')}, que a tem dentro`);
}
console.log(ruim ? `\nFALHOU (${ruim})` : '\nOK');
process.exit(ruim ? 1 : 0);
