// Verifica «A Lousa de Giz» (capítulo 2, sala 13; no jogo com ?cap2=1, src/scene/rooms/c2lousagiz.ts). REFEITA em 07/12 pela régua nova
// (docs/DIFICULDADE.md §11.2, item 9: sem «ACENDER DOIS» e com uma 2ª roda; DESIGN.md §175). Uso: node tools/verify_c2_lousa_giz.mjs
// Este verificador LÊ a sala (o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2lousagiz.ts), o léxico (src/story/lexicon.json) e
// USA o mesmo leitor de giz do jogo (src/scene/gizLer.js, para a folha p25): a lógica, a leitura e a geometria saem da mesma fonte que o jogo usa.
//
// Fogo + Peso + giz: escrever um VERBO no chão. Placa afundada = PONTO, risco de giz de uma placa a outra = LINHA (a regra da C8). O modelo no
// quadro: JULGAR (os pontos 1, 3, 5, 7; as linhas 1-7 e 3-5, que se cruzam por cima do centro VAZIO). Sem «ACENDER N»: queima-se o que quiser.
// A PEDRA CAI NO QUE ESTIVER EMBAIXO DELA: na placa (ponto) ou numa peça de roda (peso nela). Em cima de cada uma das nove placas pende uma coisa.
// DUAS RODAS (pesoRoda.ts: o lado mais pesado desce; IGUAL, a peça fica onde está, no fim do curso ou no meio dele):
//  - a 1ª: o GRANDE do centro (placa 4, embaixo) e o cesto A em cima da placa 3, com um PEQUENO (o curso curto: embaixo do cesto não cabe o dado);
//  - a 2ª: um GRANDE na placa 1 (embaixo: o ponto 1 «já escrito») e o cesto Q, VAZIO, no ar em cima da placa 2 (desce e nunca chega nela).
// A Casa lê quando o dado de Peso descansa numa PLACA LIVRE e nada se mexe (o julgamento: errado, a recusa e o escuro, e tudo volta).
import { readFileSync } from 'node:fs';
import { lerGlifo } from '../src/scene/gizLer.js';

const src = readFileSync(new URL('../src/scene/rooms/c2lousagiz.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2lousagiz.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
const W = Object.fromEntries(LEX.map((w) => [w.id, w]));

let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const fmtT = (s) => (s >= 3600 * 24 * 365 ? `${(s / (3600 * 24 * 365)).toExponential(1).replace('.', ',')} anos` : s >= 3600 ? `${(s / 3600).toFixed(1).replace('.', ',')} h` : `${(s / 60).toFixed(1).replace('.', ',')} min`);
const key = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
const pat = (id) => {
  const g = W[id].g;
  return { p: [...new Set([...(g.p || []), ...(g.l || []).flat()])].sort((a, b) => a - b).join(), l: (g.l || []).map(([a, b]) => key(a, b)).sort().join(), F: g.F || '' };
};
const RC = (i) => [i % 3, Math.floor(i / 3)];
const unit = (a, b) => {
  const [ca, ra] = RC(a);
  const [cb, rb] = RC(b);
  const n = Math.max(Math.abs(cb - ca), Math.abs(rb - ra));
  return Array.from({ length: n }, (_, s) => key(ca + ((cb - ca) / n) * s + 3 * (ra + ((rb - ra) / n) * s), ca + ((cb - ca) / n) * (s + 1) + 3 * (ra + ((rb - ra) / n) * (s + 1))));
};
const gapsOf = (lines) => (lines ? lines.split(',').flatMap((l) => unit(...l.split('-').map(Number))) : []).sort().join();
const ALVO = pat(SALA.alvo);
const ALVO_G = gapsOf(ALVO.l);
const ALVO_P = new Set(ALVO.p.split(',').map(Number));
const DADO = 2;
const R = 0.22; // (o raio do dado: ctx.die.R)

// ══ A SALA ══
console.log('A sala (lida de rooms/c2lousagiz.ts)');
const GR = SALA.grupos;
const RO = SALA.roda;
const R2 = SALA.roda2;
const TAM = SALA.tam;
const massa = (t) => TAM[t].peso;
const pesoDe = (g) => (g.tam ? massa(g.tam) : SALA.pedra.peso);
// as rodas: o lado a (o GRANDE, numa placa) e o lado b (o cesto); `ar` = o cesto nunca chega na placa
const RODAS = [
  { nome: 'a 1ª roda', a: { c: RO.centro.c, m: massa(RO.centro.tam), nome: 'o GRANDE do centro' }, b: { c: RO.cesto.c, m: RO.cesto.pre.reduce((s, t) => s + massa(t), 0), nome: 'o cesto A' } },
  { nome: 'a 2ª roda', a: { c: R2.peca.c, m: massa(R2.peca.tam), nome: 'o GRANDE da placa 1' }, b: { c: R2.cesto.c, m: R2.cesto.pre.reduce((s, t) => s + massa(t), 0), ar: true, nome: 'o cesto Q' } },
];
const LADO = new Map();
RODAS.forEach((w, i) => {
  LADO.set(w.a.c, [i, 'a']);
  LADO.set(w.b.c, [i, 'b']);
});
// as cordas: cada pedra cai na placa (ponto) ou na peça de roda que está embaixo dela (peso)
const CORDAS = GR.map((g) => ({ q: g.c.map((c) => ({ c, m: pesoDe(g) })), g }));
const nomeC = (k) => {
  const g = GR[k];
  if (g.c.length > 1) return `a barra ${g.c.join('-')}`;
  const l = LADO.get(g.c[0]);
  const qual = g.tam === 'P' ? 'a pequena' : 'a pedra';
  return l ? `${qual} de cima ${l[1] === 'b' ? 'd' : 'd'}${RODAS[l[0]][l[1]].nome.replace(/^o /, 'o ')}` : `${qual} do ${g.c[0]}`;
};
check(ALVO.p === '1,3,5,7' && ALVO.l === '1-7,3-5' && !ALVO.F, `o modelo é JULGAR: pontos ${ALVO.p}, linhas ${ALVO.l}, sem moldura (o centro fica vazio; as linhas passam por cima dele)`);
check(ALVO_G === '1-4,3-4,4-5,4-7', `no chão, as duas linhas são os quatro vãos em volta do centro: ${ALVO_G}`);
check(SALA.n === undefined && SALA.frase === undefined && !/acender/.test(JSON.stringify(SALA.quadro)), 'sem «ACENDER DOIS» e sem os soquetes: o quadro só tem o modelo e a cópia (quantas cordas é parte do que se tem de entender)');
{
  const cobre = new Map();
  GR.forEach((g, k) => g.c.forEach((c) => cobre.set(c, [...(cobre.get(c) || []), k])));
  check([0, 1, 2, 3, 4, 5, 6, 7, 8].every((c) => (cobre.get(c) || []).length === 1), 'em cima de cada uma das nove placas pende UMA coisa (nenhuma placa diz, por estar vazia em cima, que é dela ou não)');
}
check(GR.every((g) => g.c.length === 1 || g.c.every((c) => !LADO.has(c))), 'as barras caem só em placas; as cordas em cima de uma peça de roda são de uma pedra só (e ficam deslocadas da corrente)');
check(RODAS[0].a.m === 2 && RODAS[0].b.m === 1 && RODAS[1].a.m === 2 && RODAS[1].b.m === 0 && SALA.pedra.peso === 2 && TAM.P.peso === 1, `as massas: o GRANDE do centro ${RODAS[0].a.m} contra o cesto A com um PEQUENO (${RODAS[0].b.m}); o GRANDE da placa 1 ${RODAS[1].a.m} contra o cesto Q vazio (${RODAS[1].b.m}); a pedra da grade pesa como um GRANDE (${SALA.pedra.peso}), a pequena ${TAM.P.peso}, o dado de Peso ${DADO}`);
console.log(`  o que pende: ${GR.map((_, k) => nomeC(k)).join(', ')}`);
// onde o dado não cabe: embaixo do cesto A e do GRANDE do centro (o curso curto da 1ª roda)
const VAO = 0.07 + 2 * R; // (a altura que o dado pede em cima da placa)
const SEM_VAO = [RO.cesto.c, RO.centro.c];
check(RO.cima < VAO - 0.02, `o curso curto da 1ª roda: o cesto A em cima tem o fundo a ${RO.cima} m e o GRANDE do centro erguido o pé a ${RO.cima} m; o dado pede ${VAO.toFixed(2)}: embaixo deles não cabe (as placas 3 e 4 nunca são do dado)`);
// (§175.1) o cesto Q descido tem de ler «no ar» do olho e de longe: o fundo a pelo menos 0,5 m (a placa em cima a 0,07), não 0,37 como era
check(0.07 + R2.curso >= VAO + 0.3 && R2.cesto.ar - R2.curso >= 0.5, `a 2ª roda: erguido, o GRANDE da placa 1 tem o pé a ${(0.07 + R2.curso).toFixed(2)} m (o dado cabe embaixo, com ${(0.07 + R2.curso - VAO).toFixed(2)} m de folga); o cesto Q desce de ${R2.cesto.ar} a ${(R2.cesto.ar - R2.curso).toFixed(2)} m, ${(R2.cesto.ar - R2.curso - 0.07).toFixed(2)} m acima da placa 2: nunca chega nela e lê «no ar» de longe`);

// ══ A LÓGICA (a de c2lousagiz.ts: as cordas, as rodas de pesoRoda.ts, as placas de pesoFisica.ts, a leitura da s5) ══
// O estado: as cordas queimadas (B), a posição de cada roda ('a' = o GRANDE embaixo, 'b' = o cesto embaixo, 'm' = parada no meio, IGUAL) e o
// dado (na mão, ou num lado de roda). Queimar pede o dado na mão (ele é o de Fogo); pôr o dado num lado e recolher é o «empurrão»: com IGUAL sem o
// dado, a roda fica onde o dado a levou (ou no meio, se ele for recolhido com ela andando). Julgar: o dado de Peso numa placa livre.
// Regras alternativas, para mostrar que cada peça é necessária: `balanca` (IGUAL volta ao meio), `leCesto` (a Casa leria o dado parado numa peça),
// `semVao` (onde o dado não cabe), `cordas` (as que existem), `massas` (outras massas nas rodas), `meio` (a parada no meio do curso).
const BASE = { balanca: false, leCesto: false, semVao: SEM_VAO, cordas: CORDAS.map((_, k) => k), massas: null, meio: true };
function explora(R = BASE) {
  const Wm = RODAS.map((w, i) => (R.massas ? { a: R.massas[i][0], b: R.massas[i][1] } : { a: w.a.m, b: w.b.m }));
  const massas = (B) => {
    const m = Wm.map((x) => ({ ...x }));
    for (const k of R.cordas) if (B & (1 << k)) for (const q of CORDAS[k].q) { const l = LADO.get(q.c); if (l) m[l[0]][l[1]] += q.m; }
    return m;
  };
  const res = (p, ma, mb) => (ma > mb ? 'a' : mb > ma ? 'b' : R.balanca ? 'm' : p);
  const settle = (B, P, d) => { const m = massas(B); return P.map((p, i) => res(p, m[i].a + (d === `${i}a` ? DADO : 0), m[i].b + (d === `${i}b` ? DADO : 0))); };
  const pontos = (B, P) => {
    const s = new Set();
    for (const k of R.cordas) if (B & (1 << k)) for (const q of CORDAS[k].q) if (!LADO.has(q.c)) s.add(q.c);
    P.forEach((p, i) => { if (p !== 'm' && !RODAS[i][p].ar && !(R.pecaFora && i === 1 && p === 'a')) s.add(RODAS[i][p].c); });
    return s;
  };
  const kk = (B, P, d) => `${B}|${P.join('')}|${d}`;
  const P0 = settle(0, RODAS.map(() => 'a'), 'H');
  const seen = new Map([[kk(0, P0, 'H'), null]]);
  const fila = [{ B: 0, P: P0, d: 'H' }];
  const finais = new Map();
  const add = (t, de, acao) => { const k = kk(t.B, t.P, t.d); if (!seen.has(k)) { seen.set(k, [de, acao]); fila.push(t); } };
  while (fila.length) {
    const s = fila.shift();
    const k0 = kk(s.B, s.P, s.d);
    if (s.d === 'H') {
      for (const c of R.cordas) if (!(s.B & (1 << c))) { const B = s.B | (1 << c); add({ B, P: settle(B, s.P, 'H'), d: 'H' }, k0, `q${c}`); }
      RODAS.forEach((_, i) => ['a', 'b'].forEach((sd) => { const P1 = settle(s.B, s.P, `${i}${sd}`); add({ B: s.B, P: P1, d: `${i}${sd}${P1[i] !== s.P[i] ? '+' : ''}` }, k0, `p${i}${sd}`); }));
      const pts = pontos(s.B, s.P);
      for (let c = 0; c < 9; c++) {
        if (pts.has(c) || R.semVao.includes(c)) continue;
        const fk = `${s.B}|${s.P.join('')}|${c}`;
        if (!finais.has(fk)) finais.set(fk, { B: s.B, P: s.P.slice(), d: c, pts: [...pts, c].sort((a, b) => a - b).join(), via: k0 });
      }
    } else {
      const i = +s.d[0];
      const P = settle(s.B, s.P, 'H');
      add({ B: s.B, P, d: 'H' }, k0, 'r');
      // recolher com a roda andando (o dado a moveu) e IGUAL sem ele: ela fica no meio do curso
      const m = massas(s.B)[i];
      if (R.meio && m.a === m.b && s.d.endsWith('+')) { const Pm = P.slice(); Pm[i] = 'm'; add({ B: s.B, P: Pm, d: 'H' }, k0, 'rm'); }
      if (R.leCesto) {
        const pts = pontos(s.B, s.P);
        const fk = `${s.B}|${s.P.join('')}|${s.d}`;
        if (!finais.has(fk)) finais.set(fk, { B: s.B, P: s.P.slice(), d: s.d, pts: [...pts].sort((a, b) => a - b).join(), via: k0 });
      }
    }
  }
  const F = [...finais.values()];
  return { F, ok: F.filter((f) => f.pts === ALVO.p), seen, massas, settle, pontos, P0 };
}
// a mesma resposta: as mesmas cordas, o dado na mesma placa e as rodas com as mesmas peças fora da placa (erguida até em cima ou parada no meio
// do curso, o GRANDE da placa 1 deixa a placa livre do mesmo jeito)
const canon = (f) => `${f.B}|${f.P.map((p, i) => (p === 'm' ? (RODAS[i].b.ar ? 'b' : 'm') : p)).join('')}|${f.d}`;
const respostas = (X) => [...new Set(X.ok.map(canon))];
const noLado = (n) => n.replace(/^o cesto/, 'no cesto').replace(/^o GRANDE/, 'em cima do GRANDE');
const showF = (f) => `${CORDAS.map((_, k) => (f.B & (1 << k) ? nomeC(k) : null)).filter(Boolean).join(' + ') || 'nada queimado'}; ${f.P.map((p, i) => `${RODAS[i].nome} ${p === 'a' ? `com ${RODAS[i].a.nome} embaixo` : p === 'b' ? `com ${RODAS[i].b.nome} embaixo` : 'parada no meio'}`).join(', ')}; o dado ${typeof f.d === 'number' ? `na placa ${f.d}` : noLado(RODAS[+f.d[0]][f.d[1]].nome)}`;

console.log('\nA resposta (com o giz certo: as linhas 1-7 e 3-5)');
const X = explora();
const RESP = respostas(X);
const SOL = X.ok.find((f) => canon(f) === RESP[0] && !f.P.includes('m')) ?? X.ok[0];
check(RESP.length === 1, `uma resposta só entre ${X.F.length} finais que a Casa julga (${X.seen.size} estados de queimar, empurrar as rodas e recolher): ${showF(SOL)} (o GRANDE da placa 1 erguido até em cima ou parado no meio do curso dá o mesmo chão)`);
check(SOL && CORDAS.map((_, k) => k).filter((k) => SOL.B & (1 << k)).join() === SALA.solucao.queima.slice().sort((a, b) => a - b).join() && SOL.d === SALA.solucao.dado && SOL.P.every((p, i) => (SALA.solucao.rodas[i] === 0 ? p === 'b' || (p === 'm' && RODAS[i].b.ar) : p === 'a')), '...a do bloco `solucao` da sala (a que o `skip` monta): as duas rodas com o cesto embaixo, o dado na placa 1');
{
  // o caminho mais curto até a resposta, e a ordem: cada empurrão depois do IGUAL da roda dele (a queima que o fecha)
  const alvoK = `${SOL.via}`;
  const passos = [];
  for (let k = alvoK; X.seen.get(k); k = X.seen.get(k)[0]) passos.unshift(X.seen.get(k)[1]);
  const fala = (a) => (a[0] === 'q' ? `queimar ${nomeC(+a.slice(1))}` : a[0] === 'p' ? `o dado ${noLado(RODAS[+a[1]][a[2]].nome)}` : a === 'r' ? 'recolher' : 'recolher no meio');
  console.log(`  o caminho mais curto (${passos.length + 1} ações): ${passos.map(fala).join(' → ')} → o dado na placa ${SOL.d}`);
}

const PEDRA_Q = CORDAS.findIndex((c) => c.q.length === 1 && LADO.get(c.q[0].c)?.join() === '1,b');
const P_S = CORDAS.findIndex((c) => c.q.length === 1 && LADO.get(c.q[0].c)?.join() === '1,a');
const P_G = CORDAS.findIndex((c) => c.q.length === 1 && LADO.get(c.q[0].c)?.join() === '0,a');
const P_A = CORDAS.findIndex((c) => c.q.length === 1 && LADO.get(c.q[0].c)?.join() === '0,b');

// ══ CADA PEÇA É NECESSÁRIA ══
console.log('\nCada peça é necessária (tirando uma, a sala não tem resposta, ou tem mais de uma)');
const nR = (R) => respostas(explora({ ...BASE, ...R })).length;
check(nR({ balanca: true }) === 0, 'o IGUAL que fica onde está (a s3): se ele voltasse ao meio, como na balança, nenhum cesto ficaria embaixo sem o dado: nenhuma resposta');
check(nR({ meio: false }) === 1, 'a parada no meio do curso não abre outra resposta (o dado não cabe embaixo do cesto A parado no meio, e o GRANDE da placa 1 no meio é a mesma)');
{
  const n = nR({ semVao: [] });
  check(n > 1, `o curso curto da 1ª roda: se o dado coubesse embaixo do cesto A erguido, haveria ${n} respostas (a 1ª roda parada no meio, o centro fora da placa 4 e o dado no 3: a 2ª roda nem seria usada)`);
}
{
  const n = nR({ leCesto: true });
  check(n > 1, `a regra da s5 (a Casa lê o dado numa PLACA livre): se ela lesse com o dado parado num cesto ou em cima de um GRANDE, haveria ${n} respostas (o GRANDE da placa 1 embaixo, o dado guardado no cesto Q: a 2ª roda nem seria usada)`);
}
const semCorda = (k) => BASE.cordas.filter((c) => c !== k);
for (const k of SALA.solucao.queima) check(nR({ cordas: semCorda(k) }) === 0, `sem ${nomeC(k)}: nenhuma resposta`);
{
  const Y = explora({ ...BASE, pecaFora: true });
  check(Y.ok.some((f) => !(f.B & (1 << PEDRA_Q))) && respostas(Y).length > 1, `o GRANDE da placa 1 (o ponto 1 «já escrito»): sem ele, a placa 1 ficaria livre, a 2ª roda não serviria para nada e haveria ${respostas(Y).length} respostas`);
}
check(nR({ massas: [[2, 0], [2, 0]] }) === 0, 'o PEQUENO que já está no cesto A: sem ele, a pequena de cima não fecha o IGUAL: nenhuma resposta');
{
  const mesmos = LEX.filter((w) => w.g && !w.g.s && (w.g.ring || []).length === 0 && pat(w.id).p === ALVO.p && !pat(w.id).F);
  check(mesmos.length > 1 && mesmos.filter((w) => pat(w.id).l === ALVO.l).length === 1, `o giz: os pontos 1, 3, 5, 7 sem moldura são ${mesmos.length} palavras (${mesmos.map((w) => `${w.id.toUpperCase()}${pat(w.id).l ? ` ${pat(w.id).l}` : ''}`).join(' · ')}): só a cruz é JULGAR`);
}

// ══ AS ARMADILHAS ══
console.log('\nAs armadilhas (o hábito e a leitura pelo desenho dão contradição ou nada)');
{
  // (1) o hábito da s5 e da C8: nunca queimar o que pende em cima de um canto (fora do glifo)
  const cantos = BASE.cordas.filter((k) => CORDAS[k].q.every((q) => !ALVO_P.has(q.c) && q.c !== RO.centro.c));
  check(cantos.includes(PEDRA_Q) && nR({ cordas: BASE.cordas.filter((k) => !cantos.includes(k)) }) === 0, `o hábito da s5 (nunca queimar em cima de um canto: ${cantos.map(nomeC).join(', ')}): nenhuma resposta. A pedra do canto 2 não é ponto: cai no cesto Q, que está no ar embaixo dela`);
  // (2) o ponto 1 «já escrito»: quem não mexe na 2ª roda fica sem placa para o dado
  const sem2 = X.F.filter((f) => f.P[1] === 'a' && f.pts.split(',').filter((c) => !ALVO_P.has(+c)).length === 0);
  check(X.ok.every((f) => f.P[1] !== 'a'), `o ponto 1 «já escrito»: com o GRANDE da placa 1 embaixo, nenhum chão é JULGAR (os pontos 3, 5 e 7 pedem o cesto A e a barra, e o dado sobra: ${sem2.length} finais sem ponto fora do glifo, todos com um braço faltando)`);
  // (3) a pequena de cima do 1 (no glifo: o hábito manda queimar) cai no GRANDE da placa 1, e a do centro no GRANDE do centro
  check(X.ok.every((f) => !(f.B & (1 << P_S)) && !(f.B & (1 << P_G))), `${nomeC(P_S)} (em cima do 1, no glifo) e ${nomeC(P_G)}: caem nos GRANDES (3 contra no máximo 2) e nenhum IGUAL fecha depois`);
  // (4) o fogo para subir o centro: a pequena no cesto A empata (2 = 2) e a roda não mexe; a pedra no cesto Q, idem
  const m1 = X.massas(1 << P_A)[0];
  const m2 = X.massas(1 << PEDRA_Q)[1];
  check(m1.a === m1.b && m2.a === m2.b, `o fogo sozinho não ergue nada: ${nomeC(P_A)} deixa a 1ª roda em ${m1.a} = ${m1.b} e ${nomeC(PEDRA_Q)} a 2ª em ${m2.a} = ${m2.b} (IGUAL: a roda não mexe e o IGUAL dela acende)`);
  // (5) o dado como contrapeso (a s3): deixado num cesto, a Casa não lê; tirado sem o IGUAL, o cesto volta
  const semFogo = X.F.filter((f) => f.B === 0);
  check(semFogo.every((f) => f.pts !== ALVO.p) && semFogo.every((f) => f.P.join() === X.P0.join()), 'o dado como contrapeso, sem fogo (a s3): no cesto A, ele desce e volta sem ele (1 < 2); no cesto Q vazio, 2 = 2 e nada mexe; nada fica');
}

// ══ A SORTE E A FORÇA BRUTA (a L1; docs/DIFICULDADE.md §1) ══
console.log('\nA sorte e a força bruta (L1: p1 ≤ 1 em 1000; o testador ideal ≥ 5 vezes o pensar)');
// os tempos (s): queimar uma corda (mirar, a cena do dado, a corda queimando, a queda, andar), empurrar uma roda (pôr o dado num cesto ou em cima
// de um GRANDE, a roda andando, recolher, andar), riscar a cruz (o giz escrito volta no escuro: a cada tentativa), o julgamento errado (pôr o dado,
// a leitura, a recusa, o escuro, o dado volta)
const TT = { queima: 1.2 + 0.3 + SALA.queima + 0.6 + 2, empurra: 2.5 + 1.2 + 1.0 + 1.5, giz: 12, julga: 2.5 + SALA.tempo.leitura + 0.4 + SALA.tempo.escuro + 1 };
const PENSAR = 14 * 60; // (um jogador bom que fez tudo antes e não conhece a solução: as duas rodas, a placa do dado, a pedra do canto, as contas)
let seedW = 1313;
const rndW = () => ((seedW = (seedW * 16807) % 2147483647) / 2147483647);
{
  // o custo de montar cada final: o caminho mais barato até ele (Dijkstra pelos estados de `explora`), mais o giz e o julgamento
  const R0 = BASE;
  const custo = new Map();
  {
    const P0 = X.P0;
    const k0 = `0|${P0.join('')}|H`;
    custo.set(k0, 0);
    const fila = [[0, 0, P0, 'H']];
    while (fila.length) {
      fila.sort((a, b) => a[0] - b[0]);
      const [c, B, P, d] = fila.shift();
      const k = `${B}|${P.join('')}|${d}`;
      if (custo.get(k) < c) continue;
      const vai = (t, B2, P2, d2) => {
        const k2 = `${B2}|${P2.join('')}|${d2}`;
        if (!custo.has(k2) || custo.get(k2) > c + t) {
          custo.set(k2, c + t);
          fila.push([c + t, B2, P2, d2]);
        }
      };
      if (d === 'H') {
        for (const q of R0.cordas) if (!(B & (1 << q))) { const B2 = B | (1 << q); vai(TT.queima, B2, X.settle(B2, P, 'H'), 'H'); }
        RODAS.forEach((_, i) => ['a', 'b'].forEach((sd) => { const P1 = X.settle(B, P, `${i}${sd}`); vai(TT.empurra / 2, B, P1, `${i}${sd}${P1[i] !== P[i] ? '+' : ''}`); }));
      } else {
        vai(TT.empurra / 2, B, X.settle(B, P, 'H'), 'H');
        const m = X.massas(B)[+d[0]];
        if (m.a === m.b && d.endsWith('+')) { const Pm = X.settle(B, P, 'H'); Pm[+d[0]] = 'm'; vai(TT.empurra / 2, B, Pm, 'H'); }
      }
    }
  }
  const cF = (f) => custo.get(f.via) + TT.giz + TT.julga;
  const F = X.F;
  const N = F.length;
  const p1 = 1 / N;
  const cMed = F.reduce((s, f) => s + cF(f), 0) / N;
  const cSol = cF(SOL);
  check(p1 <= 1 / 1000, `p1 (um final ao acaso entre os que a Casa julga): 1 em ${N}; montar a resposta inteira custa ~${Math.round(cSol)} s (três cordas, dois empurrões, a cruz, o julgamento), um final qualquer ~${Math.round(cMed)} s`);
  const tAcaso = ((N + 1) / 2) * cMed;
  console.log(`    T acaso: ~${fmtT(tAcaso)} (~${Math.round((N + 1) / 2)} tentativas, cada uma com o escuro e a sala de volta ao começo)`);
  // T ideal: o melhor testador que NÃO LÊ o modelo (sabe a física, monta cada chão diferente uma vez, o mais barato primeiro entre os iguais)
  const chao = new Map();
  for (const f of F) if (!chao.has(f.pts) || cF(chao.get(f.pts)) > cF(f)) chao.set(f.pts, f);
  const NC = chao.size;
  const cChao = [...chao.values()].reduce((s, f) => s + cF(f), 0) / NC;
  const tIdeal = ((NC + 1) / 2) * cChao;
  check(tIdeal >= 5 * PENSAR, `T ideal (quem não lê o modelo, sabe a física e usa só o «não»): ${NC} chãos diferentes, ~${Math.round((NC + 1) / 2)} tentativas de ~${Math.round(cChao)} s, ~${fmtT(tIdeal)} (${(tIdeal / PENSAR).toFixed(1).replace('.', ',')} vezes o pensar de ~${PENSAR / 60} min)`);
  // quem conhece a língua e não lê o quadro: só os chãos que são os pontos de alguma palavra (sem moldura), cada uma com as linhas dela
  const palavras = LEX.filter((w) => w.g && !w.g.s && (w.g.ring || []).length === 0 && !w.g.F);
  const daPalavra = [...chao.keys()].filter((p) => palavras.some((w) => pat(w.id).p === p));
  const nPal = palavras.filter((w) => chao.has(pat(w.id).p)).length;
  console.log(`    quem conhece a língua e não lê o quadro: ${daPalavra.length} chãos são os pontos de alguma palavra, ${nPal} palavras com as linhas delas: ~${Math.round((nPal + 1) / 2)} tentativas, ~${fmtT(((nPal + 1) / 2) * cChao)}`);

  // o andarilho cego: ações ao acaso (queimar uma corda, pôr o dado numa peça e recolher, ou o dado numa placa livre: o julgamento)
  {
    const RUNS = 40;
    const CAP = 200000;
    let acertos = 0;
    let tTot = 0;
    let acoes = 0;
    for (let r = 0; r < RUNS; r++) {
      let B = 0;
      let P = X.P0.slice();
      let t = 0;
      let n = 0;
      for (; n < CAP; n++) {
        const ops = [];
        for (const q of BASE.cordas) if (!(B & (1 << q))) ops.push(['q', q]);
        RODAS.forEach((_, i) => ['a', 'b'].forEach((sd) => ops.push(['p', i, sd])));
        const pts = X.pontos(B, P);
        for (let c = 0; c < 9; c++) if (!pts.has(c) && !SEM_VAO.includes(c)) ops.push(['j', c]);
        const o = ops[Math.floor(rndW() * ops.length)];
        if (o[0] === 'q') { B |= 1 << o[1]; P = X.settle(B, P, 'H'); t += TT.queima; }
        else if (o[0] === 'p') {
          const P1 = X.settle(B, P, `${o[1]}${o[2]}`);
          P = X.settle(B, P1, 'H');
          const m = X.massas(B)[o[1]];
          if (m.a === m.b && P1[o[1]] !== P[o[1]] && rndW() < 0.2) P[o[1]] = 'm';
          t += TT.empurra;
        } else {
          t += TT.giz + TT.julga;
          if ([...pts, o[1]].sort((a, b) => a - b).join() === ALVO.p) { acertos++; break; }
          B = 0;
          P = X.P0.slice();
        }
      }
      tTot += t;
      acoes += n;
    }
    const tMed = acertos ? tTot / acertos : Infinity;
    check(acertos === 0 || tMed >= 5 * PENSAR, `o andarilho cego (ações ao acaso, o julgamento quando o dado cai numa placa): ${acertos ? `${acertos} acertos em ${RUNS} corridas, ~${fmtT(tMed)} por acerto` : `nenhum acerto em ${acoes.toLocaleString('pt-BR')} ações`}`);
  }

  // quem LÊ o modelo e não planeja (o elo mais fraco): vê o chão, nunca queima o que cai numa placa fora do glifo, não repete um estado, e
  // recomeça (a recusa) quando não tem mais nada de novo a fazer; julga quando o chão, com uma placa do glifo livre para o dado, é JULGAR
  const mapeador = (habito, RUNS = 3000) => {
    const sens = BASE.cordas.filter((k) => CORDAS[k].q.every((q) => (LADO.has(q.c) ? !(habito && !ALVO_P.has(q.c) && q.c !== RO.centro.c) : ALVO_P.has(q.c))));
    const pronto = (B, P) => {
      const pts = X.pontos(B, P);
      if ([...pts].some((c) => !ALVO_P.has(c))) return false;
      const falta = [...ALVO_P].filter((c) => !pts.has(c));
      return falta.length === 1 && !SEM_VAO.includes(falta[0]);
    };
    let tot = 0;
    let ok = 0;
    for (let r = 0; r < RUNS; r++) {
      let B = 0;
      let P = X.P0.slice();
      let vis = new Set([`${B}|${P}`]);
      let t = 0;
      let n = 0;
      for (; n < 5000; n++) {
        if (pronto(B, P)) { ok++; t += TT.giz + 2.5 + SALA.tempo.leitura; break; }
        const acts = [];
        for (const q of sens) if (!(B & (1 << q))) { const B2 = B | (1 << q); const P2 = X.settle(B2, P, 'H'); if (!vis.has(`${B2}|${P2}`)) acts.push(['q', B2, P2]); }
        RODAS.forEach((_, i) => ['a', 'b'].forEach((sd) => { const P2 = X.settle(B, X.settle(B, P, `${i}${sd}`), 'H'); if (!vis.has(`${B}|${P2}`)) acts.push(['p', B, P2]); }));
        if (!acts.length) { t += TT.giz + TT.julga; B = 0; P = X.P0.slice(); vis = new Set([`${B}|${P}`]); continue; }
        const a = acts[Math.floor(rndW() * acts.length)];
        t += a[0] === 'q' ? TT.queima : TT.empurra;
        B = a[1];
        P = a[2];
        vis.add(`${B}|${P}`);
      }
      tot += t;
    }
    return { t: ok ? tot / ok : Infinity, ok: ok / RUNS };
  };
  const m1 = mapeador(false);
  const m2 = mapeador(true, 300);
  console.log(`    quem lê o modelo e não planeja (o elo mais fraco): ~${fmtT(m1.t)} (${(m1.t / PENSAR).toFixed(1).replace('.', ',')} vezes o pensar), sem nunca queimar em cima de uma placa fora do glifo`);
  check(m2.ok === 0, `...e com o hábito da s5 (nunca queimar em cima de um canto): ${m2.ok ? `acha em ~${fmtT(m2.t)}` : 'não acha nunca (a pedra do canto 2 é a que enche o cesto Q)'}`);
  // quem pensa pela metade
  {
    // entendeu as duas rodas e a placa do dado, e escolhe ao acaso o que queimar entre as pedras que caem nas peças (sem fazer a conta)
    const nasPecas = BASE.cordas.filter((k) => CORDAS[k].q.every((q) => LADO.has(q.c)));
    const sub = 1 << nasPecas.length;
    console.log(`    quem entendeu as rodas e a placa do dado e não faz a conta das massas: ${sub} conjuntos das ${nasPecas.length} pedras que caem nas peças, ~${Math.round((sub + 1) / 2)} montagens, ~${fmtT(((sub + 1) / 2) * cSol)}`);
    // não larga o ponto 1: com o GRANDE da placa 1 embaixo, nenhum final é JULGAR (preso)
    console.log('    quem não larga o ponto 1 «já escrito», ou não queima em cima de um canto: preso (nada a chutar: nenhum final serve)');
  }
}


// ══ O GIZ NO CHÃO (a regra da C8: a Casa olha cinco pontos em cada vão; o vão conta se o risco passa a menos de `lat` de todos) ══
console.log('\nO giz no chão (a regra da C8, vão por vão)');
const GD = SALA.grade;
const P = GD.passo;
const hu = GD.meia / P;
const LAT = SALA.giz.lat;
const cellXZ = (i) => [GD.x + (RC(i)[0] - 1) * P, GD.z + (RC(i)[1] - 1) * P];
const atCR = (c, r) => [GD.x + (c - 1) * P, GD.z + (r - 1) * P];
const GAPS = [];
for (let a = 0; a < 9; a++)
  for (let b = a + 1; b < 9; b++) {
    const [ca, ra] = RC(a);
    const [cb, rb] = RC(b);
    if (Math.max(Math.abs(ca - cb), Math.abs(ra - rb)) !== 1) continue;
    const diag = ca !== cb && ra !== rb;
    GAPS.push({ key: key(a, b), a, b, diag, pts: (diag ? SALA.giz.diag : SALA.giz.orto).map((s) => atCR(ca + (cb - ca) * (hu + (1 - 2 * hu) * s), ra + (rb - ra) * (hu + (1 - 2 * hu) * s))) });
  }
const le = (dots) => GAPS.filter((g) => g.pts.every(([x, z]) => dots.some((d) => (d[0] - x) ** 2 + (d[1] - z) ** 2 < LAT * LAT))).map((g) => g.key).sort().join();
let seed = 1313;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
const risco = (A, B, off, amp) => {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const ux = (B[0] - A[0]) / L;
  const uz = (B[1] - A[1]) / L;
  const f1 = 1 + rnd() * 3;
  const f2 = rnd() * 6;
  const out = [];
  for (let s = 0; s <= L; s += 0.02) {
    const o = off + amp * Math.sin((s / L) * Math.PI * f1 + f2);
    out.push([A[0] + ux * s - uz * o, A[1] + uz * s + ux * o]);
  }
  return out;
};
// a mão: de um meio de placa ao outro (por cima do centro, que não guarda giz: o risco fica só nos vãos), tremida
const mao = (a, b, k = 1) => {
  const A = cellXZ(a);
  const B = cellXZ(b);
  const j = () => (rnd() - 0.5) * 0.2 * k;
  return risco([A[0] + j(), A[1] + j()], [B[0] + j(), B[1] + j()], (rnd() - 0.5) * 0.2 * k, rnd() * 0.06 * k);
};
const naoPlaca = (pts) => pts.filter(([x, z]) => ![0, 1, 2, 3, 4, 5, 6, 7, 8].some((i) => Math.abs(x - cellXZ(i)[0]) < GD.meia && Math.abs(z - cellXZ(i)[1]) < GD.meia));
{
  const N = 1500;
  let ok = 0;
  let okLargo = 0;
  let quatro = 0;
  for (let i = 0; i < N; i++) if (le(naoPlaca([...mao(1, 7), ...mao(3, 5)])) === ALVO_G) ok++;
  for (let i = 0; i < N; i++) if (le(naoPlaca([...mao(1, 7, 1.4), ...mao(3, 5, 1.4)])) === ALVO_G) okLargo++;
  // quem risca do braço ao centro (quatro riscos curtos, 1-4, 4-7, 3-4, 4-5) escreve o mesmo no chão
  for (let i = 0; i < N; i++) if (le(naoPlaca([...mao(1, 4), ...mao(4, 7), ...mao(3, 4), ...mao(4, 5)])) === ALVO_G) quatro++;
  check(ok === N, `a cruz riscada à mão (de 1 a 7 e de 3 a 5, por cima do centro, tremida até ~26 cm fora da reta): a Casa lê os quatro vãos em ${ok} de ${N} (com a mão 40% mais torta, ${okLargo}); em quatro riscos curtos até o centro, ${quatro}`);
  check(le(risco(cellXZ(1), cellXZ(7), LAT + 0.05, 0)) === '' && le(risco(cellXZ(3), cellXZ(5), LAT + 0.05, 0)) === '', `um risco ${((LAT + 0.05) * 100).toFixed(0)} cm fora da reta das placas não é linha`);
}


// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão do motor; posicionar a 3,2 m; giz a 4,5 m; olho a 1,6 m)');
const S = SALA.sala;
const FOGO = { speed: 8.5, up: 0.12, g: 16, e: 0.5 };
const EYE = 1.6;
const PLACE = 3.2;
const GIZ = 4.5;
const pedra = SALA.pedra;
const C = RO.cesto;
const Q2 = R2.cesto;
const c1 = cellXZ(R2.peca.c);
const c2 = cellXZ(Q2.c);
const c3 = cellXZ(C.c);
const c4 = cellXZ(RO.centro.c);
const TG = TAM.G;
// as cordas: onde descem e de que altura; as que pendem em cima de uma peça de roda ficam deslocadas da corrente
const cordas = GR.map((g) => {
  const h = g.tam ? TAM[g.tam].h : pedra.h;
  if (g.c.length === 1 && LADO.has(g.c[0])) {
    const [x, z] = cellXZ(g.c[0]);
    return { x: x + (g.dx ?? 0), z: z + (g.dz ?? 0), top: SALA.pendura + h, g, peca: LADO.get(g.c[0]) };
  }
  const cs = g.c.map(cellXZ);
  return { x: cs.reduce((s, c) => s + c[0], 0) / cs.length, z: cs.reduce((s, c) => s + c[1], 0) / cs.length, top: SALA.pendura + h + (g.c.length > 1 ? SALA.barra : 0), g, peca: null };
});
check(SALA.pendura - (EYE + 0.15) >= 0.4, `as pedras penduradas ficam ${(SALA.pendura - EYE - 0.15).toFixed(2)} m acima da cabeça: anda-se por baixo delas`);
const pico = EYE - 0.26 + (FOGO.speed * (1 + FOGO.up)) ** 2 / (2 * FOGO.g);
check(SALA.corda <= S.TETO - 0.3 && pico < SALA.corda + 0.3, `as cordas sobem até a trave de ferro a ${SALA.corda} m (o teto a ${S.TETO}); o dado de Fogo não sobe acima de ${pico.toFixed(2)}: a corda queima em toda a altura que ele alcança`);
// as rodas: o disco de ferro (o dado bate nele), o diâmetro do passo, entre a cabeça e a trave
const WX = (c3[0] + c4[0]) / 2;
const WX2 = (c1[0] + c2[0]) / 2;
const RODA_BOX = { x0: WX - RO.r, x1: WX + RO.r, y0: RO.y - RO.r, y1: RO.y + RO.r, z0: c3[1] - 0.09, z1: c3[1] + 0.09 };
const RODA2_BOX = { x0: WX2 - R2.r, x1: WX2 + R2.r, y0: R2.y - R2.r, y1: R2.y + R2.r, z0: c1[1] - 0.09, z1: c1[1] + 0.09 };
check(Math.abs(c4[0] - c3[0] - 2 * RO.r) < 1e-6 && Math.abs(c2[0] - c1[0] - 2 * R2.r) < 1e-6 && c3[1] === c4[1] && c1[1] === c2[1], `as duas rodas (raio ${RO.r} m) têm o diâmetro do passo: as correntes descem a prumo, no meio de cada peça (a 1ª na fileira do meio, a 2ª na do fundo)`);
check(Math.min(RO.y - RO.r, R2.y - R2.r) >= EYE + 0.6 && Math.max(RO.y + RO.r, R2.y + R2.r) <= SALA.corda, `as rodas ficam entre ${(RO.y - RO.r).toFixed(2)} e ${(RO.y + RO.r).toFixed(2)} m: acima da cabeça e embaixo da trave`);
check(cordas.every((c) => !c.peca || Math.abs(c.z - cellXZ(c.g.c[0])[1]) >= 0.09 + 0.025 + 0.03), 'as cordas em cima das peças de roda passam ao lado do disco e da corrente (deslocadas na fileira)');
// a pedra cai na peça: dentro do cesto (ao lado da alça), ou em cima do GRANDE
for (const c of cordas.filter((c) => c.peca)) {
  const [i, sd] = c.peca;
  const [x0, z0] = cellXZ(c.g.c[0]);
  const w = c.g.tam ? TAM[c.g.tam].w : pedra.w;
  const dx = Math.abs(c.x - x0);
  const dz = Math.abs(c.z - z0);
  if (sd === 'b') {
    const CW = i === 0 ? C.w : Q2.w;
    const dentro = Math.max(dx, dz) + w / 2 <= CW / 2 - 0.06 && dz - w / 2 >= 0.03;
    check(dentro, `${nomeC(GR.indexOf(c.g))} cai DENTRO de ${RODAS[i].b.nome} (${CW} m), ao lado da alça (a ${(dz - w / 2).toFixed(2)} m da barra de cima, a ${(CW / 2 - 0.06 - dz - w / 2).toFixed(2)} m da borda)`);
  } else check(Math.hypot(dx, dz) < TG.w / 2, `${nomeC(GR.indexOf(c.g))} cai EM CIMA de ${RODAS[i].a.nome} (o meio dela a ${Math.hypot(dx, dz).toFixed(2)} m do meio do GRANDE, que tem ${TG.w / 2} de meia largura)`);
}
const QTOPO = Q2.ar + Q2.borda + Q2.alca;
check(SALA.pendura - QTOPO >= 0.2 && SALA.pendura - (0.07 + R2.curso + TG.h + 0.12) >= 0.4, `nada pendurado encosta nas peças: o alto da alça do cesto Q a ${QTOPO.toFixed(2)} m e o olhal do GRANDE erguido a ${(0.07 + R2.curso + TG.h + 0.12).toFixed(2)} m, as pedras a ${SALA.pendura} m`);
const PLACAS = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
  const [x, z] = cellXZ(i);
  return { x0: x - GD.meia, x1: x + GD.meia, y0: 0, y1: 0.07, z0: z - GD.meia, z1: z + GD.meia };
});
const peca = (c, w, y0, h) => ({ x0: c[0] - w / 2, x1: c[0] + w / 2, y0, y1: y0 + h, z0: c[1] - w / 2, z1: c[1] + w / 2 });
const CENTRO_EMB = peca(c4, TG.w, 0.07, TG.h);
const S_EMB = peca(c1, TG.w, 0.07, TG.h);
const CESTO_CIMA = peca(c3, C.w, RO.cima, C.borda);
const Q_CIMA = peca(c2, Q2.w, Q2.ar, Q2.borda);
const OBST = [...PLACAS, RODA_BOX, RODA2_BOX, CENTRO_EMB, S_EMB, CESTO_CIMA, Q_CIMA];
const d2 = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
const toca = (c, x, y, z) => Math.hypot(x - c.x, z - c.z) < SALA.hit && y > c.top - 0.3 && y < SALA.corda;
const voa = (ex, ez, k, ya, assist = 0.5) => {
  const c = cordas[k];
  const cy = c.top + 0.06;
  ya = Math.max(c.top + 0.06, Math.min(SALA.corda - 0.1, ya));
  const dx = c.x - ex;
  const dy = ya - EYE;
  const dz = c.z - ez;
  const L = Math.hypot(dx, dy, dz);
  const fx = dx / L;
  const fy = dy / L;
  const fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const rx = -fz / hl;
  const rz = fx / hl;
  const hx = ex + 0.6 * fx + 0.3 * rx;
  const hy = EYE - 0.26;
  const hz = ez + 0.6 * fz + 0.3 * rz;
  const Xh = Math.hypot(c.x - hx, c.z - hz);
  const v2 = FOGO.speed ** 2;
  const g = FOGO.g;
  const disc = v2 * v2 - g * (g * Xh * Xh + 2 * (cy - hy) * v2);
  let V;
  let como = 'reto';
  if (Xh >= 0.05 && disc >= 0) {
    como = 'arco';
    const th = Math.atan((v2 - Math.sqrt(disc)) / (g * Xh));
    const vh = FOGO.speed * Math.cos(th);
    V = [((c.x - hx) / Xh) * vh, FOGO.speed * Math.sin(th), ((c.z - hz) / Xh) * vh];
  } else V = [fx * FOGO.speed, fy * FOGO.speed + FOGO.up * FOGO.speed, fz * FOGO.speed];
  const Pp = [hx, hy, hz];
  const dt = 1 / 120;
  for (let i = 0; i < 480; i++) {
    if (i % 2 === 0) {
      const q = Math.max(c.top + 0.06, Math.min(SALA.corda - 0.1, Pp[1]));
      const nx = c.x - Pp[0];
      const ny = q - Pp[1];
      const nz = c.z - Pp[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < assist && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
        const sp = Math.max(5, Math.hypot(V[0], V[1], V[2])) / nd;
        const kk = 1 - Math.exp(-2 * dt * 14);
        V[0] += (nx * sp - V[0]) * kk;
        V[1] += (ny * sp - V[1]) * kk;
        V[2] += (nz * sp - V[2]) * kk;
      }
    }
    V[1] -= g * dt;
    Pp[0] += V[0] * dt;
    Pp[1] += V[1] * dt;
    Pp[2] += V[2] * dt;
    if (Pp[1] < R) {
      Pp[1] = R;
      if (V[1] < 0) V[1] = -V[1] * FOGO.e;
    }
    if (toca(c, ...Pp)) return como;
    for (const b of OBST)
      if (d2(b, ...Pp) < R * R) {
        const cx = Math.min(b.x1, Math.max(b.x0, Pp[0]));
        const cy2 = Math.min(b.y1, Math.max(b.y0, Pp[1]));
        const cz = Math.min(b.z1, Math.max(b.z0, Pp[2]));
        const n = [Pp[0] - cx, Pp[1] - cy2, Pp[2] - cz];
        const nl = Math.hypot(...n) || 1;
        for (let a = 0; a < 3; a++) n[a] /= nl;
        Pp[0] = cx + n[0] * R;
        Pp[1] = cy2 + n[1] * R;
        Pp[2] = cz + n[2] * R;
        const vn = V[0] * n[0] + V[1] * n[1] + V[2] * n[2];
        if (vn < 0) for (let a = 0; a < 3; a++) V[a] -= (1 + FOGO.e) * vn * n[a];
      }
    if (Pp[1] <= R + 0.01 && Math.hypot(...V) < 0.45) return false;
  }
  return false;
};
const ALT = [];
for (let y = 2.7; y <= SALA.corda - 0.1 + 1e-6; y += 0.2) ALT.push(y);
const queima = (x, z, k, assist = 0.5) => ALT.some((y) => voa(x, z, k, y, assist));
const semPontaria = (x, z, k) => ALT.every((y) => voa(x, z, k, y) === 'arco');
const naPeca = (x, z, c, w) => Math.abs(x - c[0]) < w / 2 + 0.3 && Math.abs(z - c[1]) < w / 2 + 0.3;
const solido = (x, z) => naPeca(x, z, c4, TG.w) || naPeca(x, z, c1, TG.w) || naPeca(x, z, c3, C.w) || naPeca(x, z, c2, Q2.w) || x < S.X0 + 0.3 || x > S.X1 - 0.3 || z < S.Z0 + 0.3;
const LUG = [];
for (let x = GD.x - 1.5 * P - 2.5; x <= GD.x + 1.5 * P + 2.5 + 1e-6; x += 0.25)
  for (let z = GD.z - 1.5 * P - 2.5; z <= GD.z + 1.5 * P + 2.5 + 1e-6; z += 0.25) if (!solido(x, z) && !cordas.some((c) => Math.hypot(x - c.x, z - c.z) < 0.3)) LUG.push([x, z]);
{
  const t0 = Date.now();
  const raio = (c, l) => Math.max(0, ...l.map(([x, z]) => Math.hypot(x - c.x, z - c.z)));
  cordas.forEach((c, k) => {
    const pp = LUG.filter(([x, z]) => Math.hypot(x - c.x, z - c.z) <= 3.0);
    const ok = pp.filter(([x, z]) => queima(x, z, k));
    const arco = pp.filter(([x, z]) => semPontaria(x, z, k));
    const cel = LUG.filter(([x, z]) => Math.hypot(x - c.x, z - c.z) <= 3.0 && queima(x, z, k, 0.75)).length;
    // (as que pendem em cima de uma peça de roda ficam a centímetros da roda e da corrente: de trás delas, do lado do quadro, o arremesso bate
    // na roda, e isso se vê. Do lado da galeria, de onde se chega, a mais de 1 m, têm de queimar de todo lugar)
    const frente = c.peca ? pp.filter(([x, z]) => z > c.z + 0.6 && Math.hypot(x - c.x, z - c.z) > 1.0) : [];
    const okF = frente.filter(([x, z]) => queima(x, z, k)).length;
    if (process.env.DBG && okF < frente.length) console.log('   falham ' + nomeC(k) + ':', frente.filter(([x, z]) => !queima(x, z, k)).map(([x, z]) => `(${(x - c.x).toFixed(2)},${(z - c.z).toFixed(2)})`).join(' '));
    // (as de cima das peças: de trás da roda, ou com o cesto Q no caminho, o arremesso bate no ferro, à vista)
    const min = c.peca ? 0.6 : 0.95;
    check(okF >= 0.9 * frente.length && ok.length / pp.length >= min && arco.length / pp.length >= min - 0.05, `${nomeC(k)}: dos ${pp.length} lugares a até 3 m, queima de ${ok.length} (no celular ${cel}), ${arco.length} sem acertar a altura (pelo arco, até ${raio(c, arco).toFixed(1)} m)${c.peca ? `; do lado da galeria, a mais de 1 m, de ${okF} de ${frente.length}` : ''}`);
  });
  console.log(`    (${LUG.length * cordas.length * ALT.length * 2} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
const cortaCaixa = (o, p, b) => {
  // o segmento de o a p corta a caixa b?
  let t0 = 0;
  let t1 = 1;
  const d = [p[0] - o[0], p[1] - o[1], p[2] - o[2]];
  const lo = [b.x0, b.y0, b.z0];
  const hi = [b.x1, b.y1, b.z1];
  for (let a = 0; a < 3; a++) {
    if (Math.abs(d[a]) < 1e-9) {
      if (o[a] < lo[a] || o[a] > hi[a]) return false;
      continue;
    }
    let ta = (lo[a] - o[a]) / d[a];
    let tb = (hi[a] - o[a]) / d[a];
    if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta);
    t1 = Math.min(t1, tb);
    if (t0 > t1) return false;
  }
  return true;
};
{
  // posicionar: o dado nos dois cestos (a mira do cesto, como na C7 e no elevador: a caixa invisível em volta dele leva o dado ao fundo) e na placa 1,
  // embaixo do GRANDE erguido (a mira tem de passar por baixo dele)
  const fundoA = [c3[0] + C.dado_dx, RO.cima + C.fundo + R, c3[1] + C.dado_dz];
  const fundoQ = [c2[0] + Q2.dado_dx, Q2.ar + Q2.fundo + R, c2[1] + Q2.dado_dz];
  const dE = (f, x, z) => Math.hypot(x - f[0], EYE - f[1], z - f[2]);
  const lA = LUG.filter(([x, z]) => dE(fundoA, x, z) <= PLACE - 0.4);
  const lQ = LUG.filter(([x, z]) => dE(fundoQ, x, z) <= PLACE - 0.4);
  check(lA.length > 20 && lQ.length > 20, `pôr o dado nos cestos (em cima: o fundo do A a ${(RO.cima + C.fundo).toFixed(2)} m, o do Q a ${(Q2.ar + Q2.fundo).toFixed(2)} m, a borda do Q a ${(Q2.ar + Q2.borda).toFixed(2)}, à altura do olho): de ${lA.length} e ${lQ.length} lugares a menos de ${(PLACE - 0.4).toFixed(1)} m`);
  const p1 = [c1[0], 0.07 + R, c1[1]];
  const S_CIMA = peca(c1, TG.w, 0.07 + R2.curso, TG.h + 0.12);
  const CENTRO_CIMA = peca(c4, TG.w, RO.cima, TG.h + 0.12);
  const Q_BAIXO = peca(c2, Q2.w, Q2.ar - R2.curso, Q2.borda + Q2.alca);
  const CESTO_BAIXO = peca(c3, C.w, 0.07, C.borda + 0.5);
  const fim = [S_CIMA, CENTRO_CIMA, Q_BAIXO, CESTO_BAIXO, RODA_BOX, RODA2_BOX];
  const l1 = LUG.filter(([x, z]) => Math.hypot(x - p1[0], EYE - p1[1], z - p1[2]) <= PLACE && !fim.some((b) => cortaCaixa([x, EYE, z], p1, b)));
  check(l1.length > 15, `pôr o dado na placa 1 embaixo do GRANDE erguido (o pé a ${(0.07 + R2.curso).toFixed(2)} m): de ${l1.length} lugares a mira passa por baixo dele (dos lados e de trás, do lado do quadro)`);
  // o giz: os quatro vãos do centro de um lugar só, sem a linha do olho passar pelas peças (no começo e no fim)
  const pts = GAPS.filter((g) => ALVO_G.split(',').includes(g.key)).flatMap((g) => g.pts);
  const visto = (sp, caixas) => pts.every(([x, z]) => Math.hypot(x - sp[0], z - sp[1], EYE) <= GIZ && !caixas.some((b) => cortaCaixa([sp[0], EYE, sp[1]], [x, 0.02, z], b)));
  const antes = LUG.filter((sp) => visto(sp, [CENTRO_EMB, CESTO_CIMA, S_EMB, Q_CIMA]));
  const depois = LUG.filter((sp) => visto(sp, [CENTRO_CIMA, CESTO_BAIXO, S_CIMA, Q_BAIXO]));
  check(antes.length > 10 && depois.length > 10, `riscar a cruz inteira de um lugar só: no começo, de ${antes.length} lugares; com as duas rodas viradas, de ${depois.length}`);
}

// ══ A FOLHA p25 (o segredo da ficha 3.5, decidido pelo narrador para a s13: textos.md §1) ══
console.log('\nA folha p25 (opcional)');
{
  const Q = SALA.p25;
  // (1) a regra (a da demonstração da s12: a Casa ergue a pedra se a casa NOMEIA EXATAMENTE UMA; o nome é o número talhado, o tamanho é o peso)
  const pedrasNicho = [{ nome: Q.pedra.nome, tam: Q.pedra.tam }];
  const responde = (w) => pedrasNicho.filter((p) => p.nome === w || (w === 'grande' && p.tam === 'G') || (w === 'pequeno' && p.tam === 'P'));
  const LEG = LEX.filter((w) => w.g && !w.g.s && w.g.l.length === 0 && (w.g.ring || []).length === 0 && (!w.g.F || w.g.F === 'V')).map((w) => w.id);
  const aceitas = LEG.filter((w) => responde(w).length === 1);
  check(aceitas.sort().join() === ['n1', 'pequeno'].sort().join(), `«PEGAR PEDRA ▢ CONFIRMADO»: das ${LEG.length} palavras que a Casa lê numa casa, abrem o nicho só UM (o nome talhado) e PEQUENO (a única pedra da frase); GRANDE e os outros números, nada (o giz some)`);
  // (2) o nome não se repete: nenhuma outra pedra da sala tem nome (as da grade, o GRANDE do centro e as pequenas do cesto são lisas)
  check(GR.every((g) => !g.nome) && !RO.centro.nome && Q.pedra.nome === 'n1', 'UM é o único nome talhado na sala: as pedras da grade, o GRANDE do centro e as pequenas do cesto são lisas');
  // (3) onde: na parede da entrada (oeste), por dentro, na galeria, na altura do olho, a mais de 3 m da grade e do outro lado da sala do mural
  const dGrade = Math.hypot(Q.x - GD.x, S.Z1 - (GD.z + 1.5 * P)) - 0;
  const dMural = Math.hypot(Q.x - SALA.mural.x, S.Z1 - S.Z0);
  check(dGrade > 3 && S.Z1 - S.Z0 > 20 && Q.y >= 1.3 && Q.y <= 1.8, `na parede da entrada (por dentro, na galeria, a ${(S.GAL + Q.y).toFixed(2)} m do chão da grade e a ${Q.y} m do chão da galeria): a ${dGrade.toFixed(1)} m da grade; o mural de JULGAR fica na parede da porta, do outro lado, a ${dMural.toFixed(1)} m`);
  // (4) não interfere: a frase não é corda (não gasta o «ACENDER DOIS»), a placa do nicho não é das nove, o escuro do erro não a toca, e a
  // resposta da sala não depende dela (a lógica acima não a conhece)
  check(!GR.some((g) => g.p25) && Q.pedra.x < S.X0 + 3 && S.GAL > 3, 'não mexe na sala: a frase não é corda (os soquetes do quadro só contam as cordas da grade), a placa do nicho está na galeria, 4 m acima, e não é uma das nove; o escuro do erro repõe a grade e não toca no nicho');
  // (5) o alcance, de pé na galeria na frente da frase: o giz na casa e o dado no soquete
  const casaX = Q.x; // (a casa fica perto do meio da frase)
  const dCasa = Math.hypot(0, EYE - Q.y, 1.4);
  check(dCasa <= GIZ - 2 && Math.hypot(EYE - 1.15, 1.2) <= PLACE, `de pé na galeria, a 1,4 m da parede: a casa a ${dCasa.toFixed(2)} m do olho (o giz risca até ${GIZ}); o soquete a ${Math.hypot(EYE - 1.15, 1.2).toFixed(2)} m (posicionar alcança ${PLACE})`);
  void casaX;
  // (6) a leitura do giz (o mesmo gizLer.js da s12), com a mão simulada
  const H = Q.casa / 2 - 0.02;
  let sd = 2525;
  const rn = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const tr = (a, b, out, wob) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / L;
    const ny = (b[0] - a[0]) / L;
    const ph = rn() * 6.28;
    const fr = 1 + rn() * 2;
    const Pt = (t) => {
      const o = wob * Math.sin(ph + t * fr * 6.28);
      return [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o];
    };
    let last = Pt(0);
    out.push(last);
    const pressa = 0.005 + rn() * 0.065;
    let t = 0;
    while (t < 1) {
      t = Math.min(1, t + (pressa * (0.6 + rn() * 0.8)) / L);
      const p = Pt(t);
      const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (d < 0.02 && t < 1) continue;
      if (d < 0.02) break;
      const k = Math.floor(d / 0.02);
      for (let j = 1; j <= k; j++) out.push([last[0] + ((p[0] - last[0]) * j) / k, last[1] + ((p[1] - last[1]) * j) / k]);
      last = p;
    }
  };
  const escreve = (id) => {
    const g = W[id].g;
    const out = [];
    const esc = 0.6 + rn() * 0.45;
    const Sz = H * 0.47 * esc;
    const cu = (rn() - 0.5) * 0.1;
    const cv = (rn() - 0.5) * 0.1;
    const cel = (i) => [cu + ((i % 3) - 1) * Sz + (rn() - 0.5) * Sz * 0.3, cv - (Math.floor(i / 3) - 1) * Sz + (rn() - 0.5) * Sz * 0.3];
    for (const i of g.p) {
      const [x, y] = cel(i);
      const k = rn();
      if (k < 0.5) out.push([x, y]);
      else {
        const a = rn() * 6.28;
        const L = 0.02 + rn() * 0.035;
        tr([x - (Math.cos(a) * L) / 2, y - (Math.sin(a) * L) / 2], [x + (Math.cos(a) * L) / 2, y + (Math.sin(a) * L) / 2], out, 0.004);
      }
    }
    const h = 1.65 * Sz * (0.9 + rn() * 0.2);
    if (g.F === 'V') for (const s of [-1, 1]) tr([cu + s * h, cv - h], [cu + s * h, cv + h], out, 0.015);
    return out;
  };
  const NN = 1500;
  const taxa = (id) => {
    let ok = 0;
    for (let k = 0; k < NN; k++) if (lerGlifo(escreve(id), H, LEX).id === id) ok++;
    return ok / NN;
  };
  const tUm = taxa('n1');
  const tPe = taxa('pequeno');
  // (PEQUENO é a 2ª porta, não a resposta da ficha: com as laterais tortas a Casa às vezes lê só o ponto, que é UM, e abre do mesmo jeito)
  let outra = 0;
  for (let k = 0; k < NN; k++) {
    const r = lerGlifo(escreve(k % 2 ? 'n1' : 'pequeno'), H, LEX).id;
    if (r && !aceitas.includes(r)) outra++;
  }
  check(tUm >= 0.99 && outra === 0, `o giz na casa de ${Q.casa} m: UM lido certo em ${(100 * tUm).toFixed(1)}%, PEQUENO em ${(100 * tPe).toFixed(1)}% (${NN} vezes cada; o resto, nada ou UM: a Casa apaga e ele escreve de novo); lido como outra palavra: ${outra}`);
}


// ══ A RÉGUA (docs/DIFICULDADE.md §2 e §3) ══
console.log('\nA régua');
{
  const nota = { I: 3, O: 2, M: 2, Inf: 1, F: fail ? 0 : 3 };
  const soma = nota.I + nota.O + nota.M + nota.Inf + nota.F;
  check(soma >= 10 && nota.I >= 2 && nota.O >= 2 && (nota.M >= 2 || nota.Inf >= 2) && nota.F === 3, `I ${nota.I} (caem «em cima de um canto nunca se queima» e «o ponto que já está certo fica»; o IGUAL que segura, duas vezes) · O ${nota.O} · M ${nota.M} (o Fogo pesa nas rodas, as rodas abrem a placa do dado, o dado vira as rodas) · Inf ${nota.Inf} · F ${nota.F} = ${soma}: faixa 3`);
}

console.log(fail ? '\nFALHOU' : '\nOK: A Lousa de Giz escreve JULGAR de um jeito só: o centro vazio pelo IGUAL da 1ª roda, a placa 1 livre pelo IGUAL da 2ª (a pedra do canto cai no cesto do ar), e a p25 não mexe em nada.');
process.exit(fail ? 1 : 0);
