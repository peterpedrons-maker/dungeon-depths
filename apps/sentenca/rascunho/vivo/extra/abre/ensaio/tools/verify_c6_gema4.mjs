// A GEMA 4 DO CAPÍTULO 6: a volta a «O Arquivo Alto» com o NÃO (docs/cap6/gema4.md, docs/cap6/puzzles.md). A regra é a do jogo (src/scene/arquivoVoltaRegra.js) e
// as tábuas são as do bloco SALA de src/scene/rooms/c2arquivo.ts. Prova: a forma da solução é uma só; sem o NÃO não há nenhuma; cada pista faz falta; quanto custa
// não pensar; e que nada disto se monta sem a chave e sem a face. Sem dependências. Uso: node tools/verify_c6_gema4.mjs
import { readFileSync } from 'node:fs';
import { aceita, conta, descanso, ENTALHES, pesoCrime } from '../src/scene/arquivoVoltaRegra.js';
const le = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const TS = le('src/scene/rooms/c2arquivo.ts');
const VT = le('src/scene/rooms/c2arquivoVolta.ts');
const S = JSON.parse(TS.match(/\nconst SALA = (\{.*\});/)[1]);
let fail = 0;
const ok = (c, m) => (console.log(`${c ? '✓' : '✗'} ${m}`), c || fail++, c);
const F = S.frases;
const bits = (q) => F.map((_, i) => i).filter((i) => (q >> i) & 1);
const sup = (a, b) => (a & b) === a && a !== b;
const nome = (q) => ['E', 'D'].map((l, k) => ['G', 'P'].map((t) => { const n = bits(q).filter((i) => F[i].lado < 0 === !k && F[i].tam === t).length; return n ? `${l}${n}${t}` : ''; }).join('')).join('') || '0';

// ── todos os descansos possíveis: a cinza × (o Peso num prato, uma tábua riscada, o CRIME riscado) ──
const varre = (sala) => {
  const bons = new Map();
  const nivel = new Map();
  for (let q = 1; q < 4096; q++)
    for (const d of [{ lado: -1 }, { lado: 1 }, ...F.map((_, r) => ({ r })), { r: 'crime' }]) {
      if (typeof d.r === 'number' && (q >> d.r) & 1) continue;
      const x = descanso(sala, { q: bits(q), ...d });
      if (x.pratos[0] === x.pratos[1]) nivel.set(q, [...(nivel.get(q) ?? []), d]);
      if (x.certo) bons.set(q, [...(bons.get(q) ?? []), d]);
    }
  return { bons, nivel };
};
// as filas de n descansos com cinza sempre nova (cada cinza contém a de antes): quantas, contando as maneiras de cada descanso, por queimadas no fim
const filas = (m, n) => {
  const Q = [...m.keys()];
  let w = new Map(Q.map((q) => [q, m.get(q).length]));
  for (let k = 1; k < n; k++) {
    const x = new Map();
    for (const [a, p] of w) for (const b of Q) if (sup(a, b)) x.set(b, (x.get(b) ?? 0) + p * m.get(b).length);
    w = x;
  }
  const o = {};
  for (const [q, p] of w) o[bits(q).length] = (o[bits(q).length] ?? 0) + p;
  return o;
};
const soma = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const { bons, nivel } = varre(S);

console.log('── a solução ──');
const sol = [{ q: [1], r: 0 }, { q: [1, 2, 3], r: 8 }, { q: [1, 2, 3, 7], r: 0 }, { q: [1, 2, 3, 5, 6, 7], lado: 1 }];
for (const [k, d] of sol.entries()) { const x = descanso(S, d); ok(x.certo, `descanso ${k + 1}: em cinza ${d.q.join(' ')}, ${d.lado ? 'o Peso no prato da direita' : `o NÃO na ${d.r}`} → ${x.pratos.join(' e ')}, verdades ${x.verdades.join(' e ')}`); }
ok(aceita(S, sol) && sol.every((d, k) => conta(sol.slice(0, k), d)), 'os quatro contam (cinza nova em cada um) e a Casa aceita');
const formas = new Map();
{
  const Q = [...bons.keys()];
  const rec = (cs) => { if (cs.length === ENTALHES) return void formas.set(cs.map(nome).join(' > '), [...(formas.get(cs.map(nome).join(' > ')) ?? []), cs]); for (const q of Q) if (!cs.length || sup(cs.at(-1), q)) rec([...cs, q]); };
  rec([]);
}
const velha = S.solucao.queimar.reduce((a, i) => a | (1 << i), 0);
ok(formas.size === 1, `uma forma só: ${[...formas.keys()].join(' ; ')} (${[...formas.values()][0].length} filas de cinza, só com tábuas equivalentes)`);
ok([...formas.values()].flat().every((c) => c[3] === velha && bons.get(velha).length === 1 && bons.get(velha)[0].lado === (S.solucao.lado === 'dir' ? 1 : -1)), 'todas acabam na resposta velha, com o Peso no prato dela');
ok(soma(filas(bons, ENTALHES + 1)) === 0, 'e não há fila de cinco: quatro é o mais que a sala dá');

console.log('── sem o NÃO ──');
const soPeso = [...bons].filter(([, d]) => d.some((x) => x.lado));
ok(soPeso.length === 1 && soPeso[0][0] === velha, 'só com o Peso há um descanso certo em toda a sala, o da resposta velha: faltam três');

console.log('── cada pista faz falta ──');
const outra = (muda) => { const s = structuredClone(S); muda(s); return soma(filas(varre(s).bons, ENTALHES)); };
const ks = [0, 1, 2, 3, 4, 5].map((k) => outra((s) => void (s.lei.k = k)));
ok(ks.filter((n) => n > 0).length > 1, `a lei (DUAS verdades): sem ela, outras contas também dão quatro descansos (0 a 5 verdades: ${ks.join(', ')} filas)`);
const pesos = [['n1', 'pequeno'], ['n1', 'grande'], ['n3', 'pequeno'], ['n2', 'grande'], ['n5', 'pequeno'], ['n3', 'grande'], ['n4', 'grande']].map((w) => [w.join(' '), outra((s) => void (s.lisa.w = ['crime', 'igual', ...w, 'conf']))]);
ok(pesos.filter(([, n]) => n > 0).length > 1, `a lisa (o peso do CRIME): com outro peso há outras respostas (${pesos.map(([w, n]) => `${w}: ${n}`).join('; ')})`);
ok(!conta([sol[0]], { q: [1], r: 3 }) && conta([sol[0]], sol[1]) && !conta([], { q: [], lado: 1 }), 'a cinza nova: repetir um descanso com outra tábua não conta, nem pousar o dado sem ter queimado nada');
ok([...bons.values()].flat().every((d) => d.r !== 'crime') && [...nivel.values()].flat().some((d) => d.r === 'crime'), 'o CRIME riscado equilibra muitas vezes, e nunca vale: a lisa confirma o peso dele');

console.log('── a armadilha ──');
const tres = [...bons].filter(([q]) => bits(q).length === 3);
const boas3 = new Set([...formas.values()].flat().map((c) => c[1]));
const [n3, n3b] = [tres.reduce((a, [, d]) => a + d.length, 0), tres.filter(([q]) => boas3.has(q)).reduce((a, [, d]) => a + d.length, 0)];
ok(n3b * 3 < n3, `com três em cinza há ${n3} descansos certos, e só ${n3b} deixam chegar ao quarto`);

console.log('── a sorte e a força bruta ──');
const [cT, nT] = [filas(bons, ENTALHES), filas(nivel, ENTALHES)];
const p1 = soma(nT) / soma(cT);
ok(p1 > 1000, `quem equilibra os quatro e não lê a lei: ${soma(cT)} filas em ${soma(nT)}: 1 em ${Math.round(p1)}`);
const antes = Object.entries(nT).filter(([k]) => +k < bits(velha).length).reduce((a, [, n]) => a + n, 0);
ok(antes > 1000, `queimando sempre o mínimo, ${antes} filas niveladas antes da primeira certa`);
{
  const Q = [...bons.keys()];
  const P = (q, k, menos) => { if (k === ENTALHES) return 1; let c = Q.filter((x) => q < 0 || sup(q, x)); if (menos && c.length) { const m = Math.min(...c.map((x) => bits(x).length)); c = c.filter((x) => bits(x).length === m); } const t = c.reduce((a, x) => a + bons.get(x).length, 0); return c.reduce((a, x) => a + (bons.get(x).length / t) * P(x, k + 1, menos), 0); };
  console.log(`  quem lê a lei e não prevê: 1 em ${Math.round(1 / P(-1, 0, false))}; queimando sempre o mínimo, 1 em ${Math.round(1 / P(-1, 0, true))}`);
  const dentro = (m) => new Map([...m].filter(([q]) => (q & velha) === q).map(([q, d]) => [q, d]));
  const fim = (m) => filas(m, ENTALHES)[bits(velha).length] ?? 0;
  const [c, n] = [fim(dentro(bons)), fim(new Map([...dentro(nivel)].map(([q, d]) => [q, q === velha ? d.filter((x) => x.lado) : d])))];
  const tenta = (n + 1) / (c + 1);
  console.log(`  quem já sabe que o fim é a resposta velha, e só equilibra: ${c} em ${n}, 1 em ${Math.round(n / c)}; ~${tenta.toFixed(0)} tentativas de ~61 s, ~${Math.round((tenta * 61) / 60)} min (aceite no projeto, fora da L1)`);
}

console.log('── a laje e o nicho ──');
const V6 = Object.fromEntries([...VT.match(/const V6 = \{(.*)\};/)[1].matchAll(/(\w+): (-?[\d.]+)/g)].map((m) => [m[1], +m[2]]));
const MO = S.moldura;
const Z = MO.z - MO.d;
const zl = Z - V6.folga;
{
  // do lugar de leitura (olhos a 1,6 m), a linha que roça a quina da estela: o que da cabeça fica acima dela, na frente da laje
  const [, zo] = S.leitura;
  const ve = (n) => { const topo = V6.topo + (ENTALHES - n) * V6.passo; const y = 1.6 + ((MO.h + 0.08 - 1.6) * (zo - zl)) / (zo - MO.z); return topo - y; };
  const h = [0, 1, 2, 3, 4].map(ve);
  ok(h.slice(0, 4).every((x, k) => x - Math.max(0, h[k + 1]) > 0.15), `da balança, a cabeça da laje vê-se descer em cada entalhe (acima da estela: ${h.map((x) => `${(x * 100).toFixed(0)} cm`).join(', ')})`);
  ok(V6.topo + ENTALHES * V6.passo < S.sala.TETO, 'e no alto ela cabe por baixo do teto');
  ok(V6.pe + ENTALHES * V6.passo <= V6.nicho - 0.41 && V6.nicho + ENTALHES * V6.passo - 0.43 >= V6.nicho + 0.41, 'no alto, a laje tapa o nicho inteiro; no quarto entalhe, a janela fica-lhe à frente');
}

console.log('── sem a chave e sem o NÃO, nada disto se monta ──');
ok(/const VOLTA = CAP6 && \(ctx\.flag\('atravessar'\) \|\| IR === 'arquivo6'\);/.test(TS) && (TS.match(/makeVoltaArquivo\(/g) ?? []).length === 1 && /const volta = VOLTA\s*\? makeVoltaArquivo\(/.test(TS), 'a volta só se constrói com ?cap6=1 e a face 6');
ok(/if \(o\.resolvida\(\) && \(!naHora \|\| !ctx\.here\(\)\)\) acorda\(\);/.test(VT), 'e só acorda com a s10 resolvida e o jogador fora dela');
ok(/id: 'arquivo', chapter: 6, room: 'O Arquivo Alto'/.test(le('src/story/gems.ts')), 'a gema `arquivo` está em story/gems.ts');
ok(pesoCrime(S) === 4, 'o CRIME pesa dois GRANDES');
console.log(fail ? `\nFALHOU: ${fail}` : '\nOK');
process.exit(fail ? 1 : 0);
