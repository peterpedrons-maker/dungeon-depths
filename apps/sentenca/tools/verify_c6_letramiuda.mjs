// Verifica «LETRA MIÚDA» (capítulo 6, s7; docs/cap6/puzzles.md §8), com a regra do jogo (src/scene/leisRegra.js) e o bloco SALA de rooms/c6letramiuda.ts:
// a ordem das leituras mais curta é uma só; cada peça da ideia é necessária; ninguém fica preso; a máquina ensina FECHAR e QUEBRAR antes de se riscar qualquer coisa;
// quanto custa testar. Uso: node tools/verify_c6_letramiuda.mjs
import { readFileSync } from 'node:fs';
import { chega, vocabulario } from './entao_modelo.mjs';
import { lerSala6, min, planta6 } from './nao_modelo.mjs';
import { aceita, comeca, leitura, umaLei } from '../src/scene/leisRegra.js';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const S = lerSala6('c6letramiuda');
const codigo = readFileSync(new URL('../src/scene/rooms/c6letramiuda.ts', import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const LEIS = S.leis;
const TAPADA = S.tampa.lei;

console.log('── a sala ──');
{
  const j = planta6('Letra Miúda');
  check(!!j && j.x === S.mundo.origem[0] && j.z === S.mundo.origem[1] && j.y === S.planta.nivel && j.saida.join() === `F,${S.mundo.saida.x}` && j.entrada.join() === `B,${S.mundo.entrada.x}`, 'a origem, o nível, a entrada e a porta batem com a planta');
  const simb = (w) => ({ sem: 2, com: 1 })[w] ?? 1;
  const larg = (l) => l.palavras.reduce((a, w) => a + simb(w), 0) * S.quadro.letra * 1.2;
  check(LEIS.every((l) => larg(l) < S.quadro.rect[3] - S.quadro.rect[1] - 0.2), `as cinco leis cabem no quadro (a mais comprida tem ${Math.max(...LEIS.map(larg)).toFixed(2)} m de ${(S.quadro.rect[3] - S.quadro.rect[1]).toFixed(2)})`);
  check(S.quadro.ys.every((y, i) => !i || S.quadro.ys[i - 1] - y >= S.quadro.letra + 0.14), 'as linhas têm espaço entre elas');
  const m = S.maquina;
  check(S.pocos.every((p) => p.z + m.largura / 2 < m.rect[3] && p.z - m.largura / 2 > m.rect[1]) && S.pocos.every((p, i) => !i || S.pocos[i - 1].z - p.z >= m.largura + m.largura / 2), 'os poços cabem na máquina, e as folhas das portinholas cabem abertas dentro da pedra');
  check(LEIS.every((l) => (l.diz === 'sem') === l.palavras.includes('sem') && (l.diz === 'com') === l.palavras.includes('com') && l.palavras[0] === { abrir: 'abrir', fechar: 'fechar', quebrar: 'quebrar', colocar: 'colocar' }[l.faz] && l.palavras.at(-1) !== 'conf'), 'o que cada lei faz é o que ela diz; nenhuma tem a marca (todas se riscam)');
  check(S.pocos.filter((p) => p.fogo).length === 1, 'só um poço tem fogo');
}

// ══ A BUSCA ══ uma situação = os três poços, a portinhola do quadro, e se a lei debaixo dela está riscada desde a leitura de antes (com ela fechada, só assim)
const alvos = LEIS.flatMap((l) => (l.diz === 'sem' ? [[l.id, 'x'], [l.id, 'n']] : [[l.id, 'x']]));
const CFG = [[]];
alvos.forEach((a, i) => {
  CFG.push([a]);
  alvos.slice(i + 1).forEach((b) => b[0] !== a[0] && CFG.push([a, b]));
});
const nome = (k) => (k.length ? k.map((a) => (a[1] === 'n' ? `NÃO de ${a[0]}` : a[0])).join(' + ') : 'nada');
const chv = (m) => m.pocos.map((p) => `${+p.porta}${+p.cima}${+p.placa}${+p.fogo}`).join('|') + `|${+m.tampa}`;
const poeTapada = (k) => k.find((a) => a[0] === TAPADA)?.[1] ?? '';
const pode = (m, h, k) => !poeTapada(k) || m.tampa || h === poeTapada(k);
function busca({ leis = LEIS, cfg = CFG, tapa = true, de = comeca(S), max = 12 } = {}) {
  const G = new Map(); // situação → { m, h, d, vai: [] }
  const k0 = `${chv(de)}#`;
  G.set(k0, { m: de, h: '', d: 0, n: 1, vai: null, meta: aceita(de) });
  let fr = [k0];
  let d = 0;
  while (fr.length && d < max) {
    d++;
    const nx = [];
    for (const q of fr) {
      const s = G.get(q);
      if (s.meta) continue;
      s.vai = cfg.map((k) => {
        if (tapa && !pode(s.m, s.h, k)) return null;
        const m = leitura(leis, Object.fromEntries(k), s.m);
        const h = tapa ? poeTapada(k) : '';
        const c = `${chv(m)}#${aceita(m) ? '' : h}`;
        const v = G.get(c);
        if (!v) {
          G.set(c, { m, h, d, n: s.n, vai: null, meta: aceita(m) });
          nx.push(c);
        } else if (v.d === d) v.n += s.n;
        return c;
      });
    }
    fr = nx;
  }
  const metas = [...G].filter(([, s]) => s.meta);
  const perto = metas.reduce((a, [, s]) => Math.min(a, s.d), Infinity);
  return { G, k0, metas, perto, modos: metas.filter(([, s]) => s.d === perto).reduce((a, [, s]) => a + s.n, 0) };
}
console.log('\n── a resposta ──');
const T = busca();
{
  check(T.perto === S.solucao.length && T.modos === 1, `a mais curta tem ${T.perto} leituras, e é uma só (${T.G.size} situações, ${CFG.length} jeitos de riscar)`);
  let m = comeca(S);
  let h = '';
  let bem = true;
  const conta = [];
  for (const r of S.solucao) {
    const k = Object.entries(r);
    bem &&= pode(m, h, k) && !aceita(m);
    m = leitura(LEIS, r, m);
    h = poeTapada(k);
    conta.push(`${nome(k)} → ${m.pocos.map((p) => (p.porta ? 'aberta' : 'fechada') + (p.cima ? ', em cima' : '') + (p.placa ? ', NA PLACA' : '')).join(' / ')}`);
  }
  check(bem && aceita(m), 'a solução do bloco SALA enche as três placas:');
  conta.forEach((c, i) => console.log(`    ${i + 1}. ${c}`));
  check(T.metas.length === 1, `todo caminho, curto ou comprido, acaba na mesma situação (${T.metas.length})`);
}

console.log('\n── cada ideia é necessária ──');
const nada = (o, txt) => {
  const r = busca(o);
  check(!r.metas.length, `${txt}: não há resposta (${r.G.size} situações)`);
  return r;
};
const semId = (...ids) => CFG.filter((k) => k.every((a) => !ids.includes(a.join('.'))));
nada({ cfg: CFG.filter((k) => k.every((a) => a[1] === 'x')) }, 'só riscar leis inteiras');
nada({ cfg: CFG.filter((k) => k.length < 2) }, 'uma riscada só (sem o eco)');
nada({ cfg: semId('abre.n') }, 'sem virar a de ABRIR');
nada({ cfg: semId('poe.n') }, 'sem virar a de COLOCAR');
nada({ cfg: semId('fecha.x') }, 'sem nunca calar a de FECHAR');
nada({ cfg: CFG.filter((k) => k.some((a) => a[0] === 'fecha')) }, 'com a de FECHAR sempre calada');
nada({ cfg: CFG.filter((k) => k.some((a) => a[0] === 'quebra')) }, 'com a de QUEBRAR TODOS sempre calada');
nada({ cfg: CFG.filter((k) => k.some((a) => a[0] === 'queima')) }, 'com a de QUEBRAR COM FOGO sempre calada');
{
  const fixas = CFG.filter((k) => {
    let m = comeca(S);
    for (let i = 0; i < 12; i++) {
      if (aceita(m)) return true;
      m = leitura(LEIS, Object.fromEntries(k), m);
    }
    return false;
  });
  check(!fixas.length, 'nenhum par riscado do começo ao fim enche as três, por mais que se puxe');
  let m = comeca(S);
  for (let i = 0; i < 4; i++) m = leitura(LEIS, { quebra: 'x', queima: 'x' }, m);
  check(m.pocos.filter((p) => p.placa).length === 2 && !m.pocos.find((p) => p.fogo).placa, 'as duas que quebram, riscadas (o «riscar a que me atrapalha»): duas placas cheias, e a do fogo nunca');
  const inv = busca({ leis: [...LEIS].reverse() });
  check(inv.perto !== T.perto || !inv.metas.length, `a ordem do quadro importa: lido de baixo para cima, ${inv.metas.length ? `a conta muda (${inv.perto} leituras)` : 'não há resposta'}`);
}

console.log('\n── nunca preso ──');
{
  // de toda situação que se alcança, há caminho até o fim (e a argola devolve a máquina ao começo)
  const volta = new Map([...T.G.keys()].map((k) => [k, []]));
  for (const [k, s] of T.G) for (const v of s.vai ?? []) if (v) volta.get(v).push(k);
  const bons = new Set(T.metas.map(([k]) => k));
  const f = [...bons];
  while (f.length) for (const v of volta.get(f.pop())) if (!bons.has(v)) (bons.add(v), f.push(v));
  check(bons.size === T.G.size, `das ${T.G.size} situações, chega-se ao fim de todas`);
  const caixas = [S.maquina.rect, S.quadro.rect];
  for (const l of S.laminas) caixas.push(l.eixo === 'x' ? [l.c - 0.07, l.de, l.c + 0.07, l.ate] : [l.de, l.c - 0.07, l.ate, l.c + 0.07]);
  const [ax, az] = S.alavanca;
  const r = chega(S.caixa, [...caixas, [ax - 0.2, az - 0.2, ax + 0.2, az + 0.2]], [0.25, -12.6]);
  check([[S.mundo.saida.x, -0.7], [ax + 0.8, az], [6, -8], [6, -2], [6, -14]].every((q) => r(q)), 'a pé, sem riscar nada: a alavanca, a porta e os cantos atrás das conversas');
}

console.log('\n── FECHAR e QUEBRAR, vistas antes de se precisar delas ──');
{
  const m0 = comeca(S);
  let m = m0;
  const viu = {};
  for (const l of LEIS) {
    const d = umaLei(l, {}, m);
    viu[l.id] = { fechou: d.pocos.filter((p, i) => !p.porta && m.pocos[i].porta).length + (m.tampa && !d.tampa ? 1 : 0), abriu: d.pocos.filter((p, i) => p.porta && !m.pocos[i].porta).length + (d.tampa && !m.tampa ? 1 : 0), quebrou: m.pocos.reduce((a, p, i) => a + (p.placa && !d.pocos[i].placa ? 1 : 0) + (p.cima && !p.porta && !d.pocos[i].cima ? 1 : 0), 0), pos: d.pocos.filter((p, i) => p.cima && !m.pocos[i].cima).length, tampa: d.tampa };
    m = d;
  }
  check(chv(m) === chv(m0), 'sem riscar nada, a leitura acaba onde começou: a máquina gira em falso, e pode-se ver quantas vezes se quiser');
  check(viu.fecha.fechou === 3 && viu.abre.abriu === 3, 'numa leitura, a de FECHAR fecha três portinholas que a de ABRIR abriu (a mesma palavra ao lado, no mesmo quadro)');
  check(viu.quebra.quebrou === 2, 'e a de QUEBRAR racha as duas pedras, já pousadas nas placas');
  check(viu.queima.quebrou === 0 && viu.quebra.tampa, 'a que está debaixo da portinhola se lê durante a leitura, e ainda não fez nada que se veja');
  check(/ctx\.feetY\(\) < 0\.3 && ctx\.nao\.dado === null/.test(codigo), 'a primeira leitura a Casa faz sozinha, antes de ele riscar qualquer coisa');
}

console.log('\n── enquanto a Casa lê, o quadro está parado ──');
{
  check(/defineProperty\(r, 'confirmado', \{ get: \(\) => !!lendo \}\)/.test(codigo) && /ocupado = \(\) => !!lendo/.test(codigo), 'o dado quica no que ela vai cumprir, e o que estava riscado só volta no fim');
  // (sem isto: riscando outra linha a cada lei, numa leitura só?)
  const todas = [];
  const rec = (i, r) => (i === LEIS.length ? todas.push(r) : [undefined, 'x', ...(LEIS[i].diz === 'sem' ? ['n'] : [])].forEach((q) => rec(i + 1, { ...r, [LEIS[i].id]: q })));
  rec(0, {});
  const cfg = todas.map((r) => Object.entries(r).filter(([, q]) => q));
  const livre = busca({ cfg, tapa: false });
  console.log(`  (se se pudesse riscar no meio da leitura: ${livre.perto} leituras em vez de ${T.perto}; por isso ela não deixa)`);
}

// ══ A SORTE E A FORÇA ══
console.log('\n── a sorte e a força ──');
let FORCA = 0;
{
  const K = [...T.G.keys()];
  const ix = new Map(K.map((k, i) => [k, i]));
  const vai = K.map((k) => T.G.get(k).vai?.map((v) => (v ? ix.get(v) : -1)) ?? null);
  // ao acaso: a cada leitura, um dos jeitos de riscar que se pode
  let p = new Float64Array(K.length);
  p[0] = 1;
  const chance = [];
  for (let n = 1; n <= 12; n++) {
    const q = new Float64Array(K.length);
    p.forEach((x, i) => {
      if (!x) return;
      if (!vai[i]) return void (q[i] += x);
      const bons = vai[i].filter((v) => v >= 0);
      for (const v of bons) q[v] += x / bons.length;
    });
    p = q;
    chance.push(K.reduce((a, _, i) => a + (vai[i] ? 0 : p[i]), 0));
  }
  let e = new Float64Array(K.length);
  for (let r = 0; r < 400000; r++) {
    let mx = 0;
    for (let i = 0; i < K.length; i++) {
      if (!vai[i]) continue;
      const bons = vai[i].filter((v) => v >= 0);
      const n = 1 + bons.reduce((a, v) => a + e[v], 0) / bons.length;
      mx = Math.max(mx, Math.abs(n - e[i]) / n);
      e[i] = n;
    }
    if (mx < 1e-7) break;
  }
  const c = S.custo;
  const riscos = CFG.reduce((a, k) => a + k.length, 0) / CFG.length;
  const porVez = riscos * c.risco + c.leitura + c.anda;
  console.log(`  p1 (quatro leituras ao acaso): 1 em ${Math.round(1 / chance[3]).toLocaleString('pt-BR')} · em doze: 1 em ${Math.round(1 / chance[11]).toLocaleString('pt-BR')}`);
  console.log(`  ao acaso, sem parar: ${Math.round(e[0]).toLocaleString('pt-BR')} leituras em média, a ${porVez.toFixed(0)} s cada: ${Math.round((e[0] * porVez) / 3600)} h`);
  // o testador que se lembra de tudo: vai sempre à situação mais perto em que ainda há um jeito por provar (as que ele já viu, sabe refazer), e recomeça quando é mais curto
  let sem = 20261224;
  const rnd = () => (sem = (sem * 48271) % 2147483647) / 2147483647;
  const custoDe = (i) => CFG[i].length * c.risco + c.leitura + c.anda;
  const tempos = [];
  let testes = 0;
  for (let rodada = 0; rodada < 400; rodada++) {
    const sabe = K.map(() => new Set());
    let em = 0;
    let t = 0;
    for (let g = 0; g < 5000; g++) {
      // Dijkstra pelas já provadas
      const d = new Float64Array(K.length).fill(Infinity);
      const de = new Array(K.length).fill(null);
      d[em] = 0;
      if (em) d[0] = c.tentar;
      const feito = new Set();
      let alvo = -1;
      for (;;) {
        let u = -1;
        for (let i = 0; i < K.length; i++) if (!feito.has(i) && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i;
        if (u < 0) break;
        feito.add(u);
        if (vai[u].some((v, i) => v >= 0 && !sabe[u].has(i))) {
          alvo = u;
          break;
        }
        for (const i of sabe[u]) if (vai[vai[u][i]] && d[u] + custoDe(i) < d[vai[u][i]]) (d[vai[u][i]] = d[u] + custoDe(i)), (de[vai[u][i]] = u);
      }
      if (alvo < 0) break;
      t += d[alvo];
      const novos = vai[alvo].map((v, i) => i).filter((i) => vai[alvo][i] >= 0 && !sabe[alvo].has(i));
      const i = novos[Math.floor(rnd() * novos.length)];
      sabe[alvo].add(i);
      t += custoDe(i);
      testes++;
      em = vai[alvo][i];
      if (!vai[em]) break;
    }
    tempos.push(t);
  }
  tempos.sort((a, b) => a - b);
  const media = tempos.reduce((a, b) => a + b, 0) / tempos.length;
  const total = vai.reduce((a, v) => a + (v ? v.filter((x) => x >= 0).length : 0), 0);
  console.log(`  o testador que se lembra de tudo: ${total} provas possíveis; em média ${Math.round(testes / 400)} até achar, ${(media / 3600).toFixed(1)} h (os 10 % mais sortudos, ${(tempos[40] / 3600).toFixed(1)} h); pensar: ${min(c.pensar)}`);
  const vezes = media / c.pensar;
  FORCA = vezes >= 5 && chance[3] <= 1 / 1000 ? 3 : vezes >= 3 ? 2 : 1;
  check(chance[3] <= 1 / 100000 && chance[11] <= 1 / 1000, 'a sorte fica muito abaixo do limite da régua (1 em 1.000)');
  check(FORCA === 3, `testar custa ${vezes.toFixed(1)} vezes o pensar (o mínimo é 5)`);
}

console.log('\n── as palavras ──');
{
  const V = vocabulario();
  const CAP5 = ['seguir', 'acima', 'fogo'];
  const AQUI = ['fechar', 'quebrar']; // (os dois achados desta sala)
  const C6 = ['sem', 'com']; // (o relevo da s3: as duas figuras longe, e, tirado o NÃO, juntas)
  const pede = [...new Set([...S.verga, ...LEIS.flatMap((l) => l.palavras)])];
  const mal = pede.filter((w) => ![...CAP5, ...AQUI, ...C6].includes(w) && !V.get(w)?.fortes);
  check(!mal.length, `as que a porta e as leis pedem já têm achado forte (${pede.join(', ')})${mal.length ? `; FALTAM ${mal}` : ''}`);
  const todas = [...pede, ...S.laminas.flatMap((l) => l.palavras)];
  check(!todas.some((w) => ['voce', 'casa', 'crime', 'pena', 'condenado', 'sentenca', 'escrivao', 'lancar', 'denovo', 'perg', 'nunca', 'nao', 'julgar', 'escolher', 'acender'].includes(w)), 'nada da acusação, nem das palavras que o capítulo guarda');
}

console.log('\n── a ficha da régua (docs/DIFICULDADE.md §2) ──');
{
  // I: duas ideias (a lei que se vira em vez de calar; deixar falar a que atrapalha, quando ela não tem o que estragar) · O: o que se quer se lê, o como não · M: um laço (o que
  // se risca muda a máquina, e a máquina abre e fecha o próprio quadro) · Inf: atrás de um estado (a lei debaixo da portinhola; o que ela faz só se vê com uma pedra no fogo)
  const f = { I: 3, O: 2, M: 3, Inf: 2, F: FORCA };
  const t = Object.values(f).reduce((a, b) => a + b, 0);
  check(t >= 13 && f.F === 3 && f.M + f.Inf >= 4, `I ${f.I} · O ${f.O} · M ${f.M} · Inf ${f.Inf} · F ${f.F} = ${t}: faixa ${t >= 13 && f.M + f.Inf >= 4 && f.F === 3 ? 4 : 3}`);
}
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
