// Verifica «O Móbile» (capítulo 2, sala 14, nível 8; docs/cap2/puzzles.md, ficha s14, 2ª rodada; no jogo com ?cap2=1, src/scene/rooms/c2movel.ts
// e o motor src/scene/pesoMovel.ts; DESIGN.md §141). Uso: node tools/verify_c2_movel.mjs
// Este verificador LÊ a sala (o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2movel.ts) e USA o mesmo leitor de giz do jogo
// (src/scene/gizLer.js) e o léxico (src/story/lexicon.json).
// Fogo + Peso + giz. Uma balança pendurada noutra (um móbile): a viga de CIMA pende do teto; na ponta da esquerda pende a viga de BAIXO (os pratos
// P e Q), na da direita o prato R. Uma viga sente numa ponta TUDO o que pende dela: nivelado quando P = Q e P + Q = R. Pedras GRANDE = 2,
// PEQUENO = 1, o dado de Peso = 2 (pesoFisica.ts); vigas, pratos e correntes não contam (a Casa pesa pedras e o dado).
// Uma corda de CIMA pende da trave (fixa): queimada, a pedra cai DENTRO do prato (+). A de BAIXO pende do fundo do prato R: ela JÁ pesa nele;
// queimada, a pedra cai no chão (-). O FUNIL tem três PEQUENOS e a frase «COLOCAR ▢ PEQUENO CONFIRMADO»: o giz escreve o número, o Fogo acende,
// caem N pequenos no R (o número ANTES da coisa é quantidade). O dado de Peso parado num prato manda pesar.
import { readFileSync } from 'node:fs';
import { lerGlifo } from '../src/scene/gizLer.js';

const src = readFileSync(new URL('../src/scene/rooms/c2movel.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2movel.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
const G = Object.fromEntries(LEX.map((w) => [w.id, w]));

let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const NOME = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', grande: 'GRANDE', pequeno: 'PEQUENO', todos: 'TODOS', mais: 'MAIS', menos: 'MENOS', colocar: 'COLOCAR', conf: 'CONFIRMADO', igual: 'IGUAL' };
const nm = (w) => (w === null ? '(nada)' : NOME[w] ?? w.toUpperCase());

// ══ A LÓGICA ══
const TAM = SALA.tam;
const PR = SALA.pratos;
const DADO = SALA.dado;
const PANS = ['P', 'Q', 'R'];
const peso = (t) => TAM[t].peso;
const BASE = Object.fromEntries(PANS.map((p) => [p, PR[p].fixas.reduce((s, [t]) => s + peso(t), 0) + (PR[p].baixo ? peso(PR[p].baixo[0]) : 0)]));
const CORDAS = [];
for (const p of PANS) {
  if (PR[p].cima) CORDAS.push({ id: `${p}:cima`, p, v: peso(PR[p].cima[0]) });
  if (PR[p].baixo) CORDAS.push({ id: `${p}:baixo`, p, v: -peso(PR[p].baixo[0]) });
}
const NF = PR.R.funil[0];
console.log('A sala (lida de rooms/c2movel.ts)');
const raiz = SALA.movel.raiz;
check(raiz.l.l.prato === 'P' && raiz.l.r.prato === 'Q' && raiz.r.prato === 'R' && raiz.braco > 0 && raiz.l.braco > 0, 'o móbile: a viga de cima pende do teto; na ponta da esquerda, a viga de baixo com P e Q; na da direita, o prato R');
check(TAM.P.peso === 1 && TAM.G.peso === 2 && DADO === 2, 'as massas do motor (pesoFisica.ts): PEQUENO 1, GRANDE 2, o dado de Peso 2');
console.log(`  P: ${PR.P.fixas.length} GRANDE presos (${BASE.P}), um GRANDE na corda de cima · Q: ${PR.Q.fixas.length} GRANDE preso (${BASE.Q}), um GRANDE na corda de cima`);
console.log(`  R: a bandeja vazia; um GRANDE na corda de cima; um GRANDE pendurado EMBAIXO do prato (já pesa: ${BASE.R}); o funil com ${NF} PEQUENOS`);
check(PR.R.fixas.length === 0 && !!PR.R.baixo, 'o R começa vazio por dentro: o que pesa nele é só a pedra de baixo (a ficha tinha também um GRANDE preso no R; com a de baixo pesando, como pende do prato, a sala teria 4 respostas: ver abaixo)');
check(SALA.frase.partes.map((p) => p.join(' ')).join(' ▢ ') === 'colocar ▢ pequeno conf', 'a ordem: «COLOCAR ▢ PEQUENO CONFIRMADO» (o número na casa vem ANTES da coisa: é quantidade, LINGUA.md)');
check(SALA.porta.frase.join(' ') === 'igual todos conf', 'a porta: «IGUAL TODOS CONFIRMADO» (acende quando as duas vigas assentam no meio)');

// todas as tentativas: o conjunto de cordas queimadas, quantos pequenos caíram (0 a 3) e o prato do dado
function tentativas(base = BASE, cordas = CORDAS, nf = NF) {
  const out = [];
  for (let m = 0; m < 1 << cordas.length; m++)
    for (let x = 0; x <= nf; x++)
      for (const d of PANS) {
        const W = { ...base };
        W.R += x;
        W[d] += DADO;
        cordas.forEach((c, k) => {
          if ((m >> k) & 1) W[c.p] += c.v;
        });
        const baixo = Math.sign(W.Q - W.P);
        const cima = Math.sign(W.R - (W.P + W.Q));
        out.push({ m, queima: cordas.filter((_, k) => (m >> k) & 1).map((c) => c.id), x, d, W, baixo, cima, ok: baixo === 0 && cima === 0 });
      }
  return out;
}
const TODAS = tentativas();
const sols = TODAS.filter((t) => t.ok);
const fmt = (s) => `queimar [${s.queima.join(', ') || 'nada'}], COLOCAR ${s.x} PEQUENO, o dado no ${s.d} → P ${s.W.P}, Q ${s.W.Q}, R ${s.W.R}`;
console.log('\nA resposta');
check(sols.length === 1, `uma resposta só entre ${TODAS.length} (${1 << CORDAS.length} jeitos de queimar as ${CORDAS.length} cordas × ${NF + 1} quantidades × 3 pratos): ${sols.map(fmt).join(' | ')}`);
const S0 = sols[0];
check(!!S0 && S0.queima.join() === SALA.solucao.queima.join() && S0.x === SALA.solucao.n && S0.d === SALA.solucao.dado, `é a do bloco SALA: queimar a corda de CIMA do Q e a de CIMA do R, escrever ${nm('n' + SALA.solucao.n)} e acender, o dado no R: 4 = 4 e 4 + 4 = 2 + 2 + 2 + 2`);

console.log('\nCada ferramenta é necessária');
check(!TODAS.some((t) => t.ok && t.x === 0), 'sem o giz (COLOCAR nada) não dá');
check(!TODAS.some((t) => t.ok && !t.queima.length), 'sem o Fogo nas cordas não dá');
check(S0 && S0.x > 0 && S0.x < NF, `o número certo não é «tudo o que o funil tem» (${NF}) nem «um»: é preciso contar (${S0?.x})`);
for (const d of PANS) console.log(`  com o dado no ${d}: ${TODAS.filter((t) => t.ok && t.d === d).length} resposta(s)`);

console.log('\nAs armadilhas fecham (o hábito, a 1ª impressão, a leitura errada)');
check(!sols.some((t) => t.queima.includes('P:cima')), 'a corda de cima do P é isca: o P (4) é o único prato que já está certo');
check(!sols.some((t) => t.queima.includes('R:baixo')), 'a corda de BAIXO do R é isca («queimar tudo», ou «tirar o que pende»): ela tira 2 do lado que precisa de mais');
check(!TODAS.some((t) => t.ok && t.queima.length === CORDAS.length), 'queimar todas as cordas não fecha com nada');
check(!sols.some((t) => t.d === 'Q'), 'o dado no Q (o mais leve da viga de baixo: a 1ª impressão) não fecha: com ele lá, o R precisaria de 8 sem o dado e chega no máximo a 2 + 2 + 3 = 7');
check(!sols.some((t) => t.x === NF), `escrever ${nm('n' + NF)} («tudo o que o funil tem») não fecha`);
{
  // quem esquece que a pedra de baixo pesa no R (ela não está DENTRO do prato): na conta dele, o R começa com 0. Não acha resposta nenhuma:
  // a contradição o faz olhar de novo (e o erro mostra o R subindo)
  const semBaixo = tentativas({ ...BASE, R: BASE.R - peso(PR.R.baixo[0]) }, CORDAS.filter((c) => c.id !== 'R:baixo')).filter((t) => t.ok);
  check(semBaixo.length === 0, `quem esquece que a pedra de BAIXO pesa no R (na conta dele o R começa vazio) não acha resposta nenhuma: precisaria de COLOCAR 4 (${semBaixo.length})`);
  // a balança sozinha: quem trata as duas vigas como balanças separadas e iguala os três pratos (a leitura de «IGUAL TODOS» como «todos os
  // pratos iguais»): há jeitos de fazer P = Q = R, e nenhum nivela o móbile
  const iguais = TODAS.filter((t) => t.W.P === t.W.Q && t.W.Q === t.W.R);
  check(iguais.length > 0 && iguais.every((t) => !t.ok && t.cima < 0), `«todos os pratos iguais» (P = Q = R): ${iguais.length} jeitos, e em todos a viga de cima pende para a esquerda (o R sobe: MENOS nele); IGUAL TODOS são as duas vigas`);
  // a ficha como estava (um GRANDE preso no R além do de baixo): 4 respostas
  const ficha = tentativas({ ...BASE, R: BASE.R + 2 }).filter((t) => t.ok);
  check(ficha.length > 1, `a ficha da 1ª rodada (um GRANDE preso no R além do de baixo, que pende do prato e pesa nele) teria ${ficha.length} respostas: o R começa vazio`);
  // o número como nome (a gramática da s12): «o pequeno chamado DOIS». Os pequenos do funil são lisos
  check(!/"nome"/.test(JSON.stringify(SALA.pratos)) && !src.includes("words: [nome]"), 'os pequenos do funil e as pedras dos pratos são lisos (sem número talhado): «COLOCAR DOIS PEQUENO» só tem a leitura da quantidade');
}

console.log('\nO erro mostra QUAL viga e para que lado (MAIS e MENOS nos aventais, IGUAL nas cartelas), e só então o escuro');
{
  const erros = TODAS.filter((t) => !t.ok);
  const soBaixo = erros.filter((t) => t.baixo === 0).length;
  const soCima = erros.filter((t) => t.cima === 0).length;
  console.log(`  dos ${erros.length} erros, ${soBaixo} acertam a viga de baixo (o IGUAL dela acende) e ${soCima} a de cima; os outros ${erros.length - soBaixo - soCima} pendem nas duas`);
  check(erros.every((t) => t.baixo !== 0 || t.cima !== 0), 'todo erro faz pender pelo menos uma viga, à vista (a Casa não apaga a luz sem mostrar por quê)');
}

// ══ O CUSTO DE QUEM NÃO PENSA ══
console.log('\nO custo (o caminho de quem não pensa)');
let seed = 4141;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
{
  const TQ = SALA.tempo;
  // uma tentativa: cada corda (arremesso, a cena do dado, a queima, a queda), o giz (trocar de mão, um glifo) e a frase (arremesso, a luz, os
  // pequenos descendo), trocar para o Peso e posicionar, a leitura, as vigas pendendo, o erro, o escuro e a volta (o dado volta para a mão)
  const seg = (t) => t.queima.length * (1.2 + 0.3 + TQ.corda + 0.5) + (t.x ? 5 + 1.2 + 3.5 + t.x * TQ.pedra : 0) + 2.5 + TQ.leitura + TQ.pesa + TQ.erro + TQ.escuro + 3;
  const media = TODAS.reduce((s, t) => s + seg(t), 0) / TODAS.length;
  const meio = (TODAS.length + 1) / 2;
  console.log(`  chutar ao acaso: ${TODAS.length} tentativas diferentes; ~${meio.toFixed(0)} de ~${Math.round(media)} s (~${Math.round((meio * media) / 60)} min), cada uma com o escuro`);
  // QUEM USA O MÓBILE COMO MEDIDOR, sem contar: sabe o sentido de cada coisa (a corda de cima põe no prato dela, a de baixo tira do R, os
  // pequenos põem no R, o dado põe no prato dele; o R contra P + Q em cima, Q contra P embaixo) e descarta o que é, sem conta nenhuma, pelo menos
  // tão pesado para o lado em que pendeu (ou diferente de um lado que ficou IGUAL); escolhe ao acaso entre os que sobram
  const vec = (t, beam) => {
    // os componentes que mexem Q - P (baixo) ou R - (P + Q) (cima), cada um com o sinal do efeito: 1 = aumenta a diferença
    const has = (id) => t.queima.includes(id);
    if (beam === 'baixo') return [has('Q:cima') ? 1 : 0, has('P:cima') ? -1 : 0, t.d === 'Q' ? 1 : t.d === 'P' ? -1 : 0];
    return [has('R:cima') ? 1 : 0, has('R:baixo') ? -1 : 0, has('P:cima') ? -1 : 0, has('Q:cima') ? -1 : 0, t.x, t.d === 'R' ? 1 : -1];
  };
  const cmp = (a, b) => {
    // 1: a ≥ b em tudo (e maior em algum), -1: o contrário, 0: iguais, null: não se sabe sem contar
    let ge = true;
    let le = true;
    for (let k = 0; k < a.length; k++) {
      if (a[k] < b[k]) ge = false;
      if (a[k] > b[k]) le = false;
    }
    return ge && le ? 0 : ge ? 1 : le ? -1 : null;
  };
  const descarta = (c, t, beam, s) => {
    const r = cmp(vec(c, beam), vec(t, beam));
    if (r === null) return false;
    if (s > 0) return r >= 0; // pendeu para o lado que aumenta: tudo o que aumenta pelo menos tanto também pende
    if (s < 0) return r <= 0;
    return r !== 0; // ficou IGUAL: o que é diferente sem conta (maior ou menor) não fica
  };
  let tot = 0;
  let pior = 0;
  const RUNS = 4000;
  for (let r = 0; r < RUNS; r++) {
    let cand = TODAS.slice();
    let n = 0;
    for (;;) {
      n++;
      const t = cand[Math.floor(rnd() * cand.length)];
      if (t.ok) break;
      cand = cand.filter((c) => c !== t && !descarta(c, t, 'baixo', t.baixo) && !descarta(c, t, 'cima', t.cima));
    }
    tot += n;
    pior = Math.max(pior, n);
  }
  console.log(`  (antes da lei L2) quem usava o móbile como medidor (sem contar: só o sentido de cada coisa e o lado que pendeu): ~${(tot / RUNS).toFixed(1)} tentativas (~${Math.round(((tot / RUNS) * media) / 60)} min; no pior caso ${pior})`);
  {
    // (a lei L2, DESIGN.md §159) o móbile errado NÃO pende mais (nem qual viga, nem o lado): a Casa diz só «não», e o medidor só pode descartar
    // o que já tentou. (Um sorteio à parte, para não mexer no da leitura do giz, abaixo)
    let s2 = 9191;
    const r2 = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
    let t2 = 0;
    let p2 = 0;
    for (let r = 0; r < RUNS; r++) {
      let cand = TODAS.slice();
      let n = 0;
      for (;;) {
        n++;
        const t = cand[Math.floor(r2() * cand.length)];
        if (t.ok) break;
        cand = cand.filter((c) => c !== t);
      }
      t2 += n;
      p2 = Math.max(p2, n);
    }
    check(t2 / RUNS > 6 && t2 / RUNS > tot / RUNS, `L2: sem o lado, o medidor descarta só o que tentou: ~${(t2 / RUNS).toFixed(1)} tentativas (~${Math.round(((t2 / RUNS) * media) / 60)} min; no pior caso ${p2}), cada uma com o escuro e a sala inteira de novo`);
  }
  console.log('  testar a frase antes de pesar (acender COLOCAR com um número e ver quantos caem): a demonstração já faz isso de graça; no R, o que cai fica até o escuro');
  console.log('  quem lê (o P já está certo; o Q precisa de +2; o R precisa de P + Q = 8 e só chega lá com o dado nele e DOIS): 1, ~1,5 min');
}

// ══ A LEITURA DO GIZ (o mesmo gizLer.js do jogo) ══
console.log('\nA Casa lê o giz (src/scene/gizLer.js) e só aceita QUANTIDADE');
const H = SALA.frase.casa / 2 - 0.02;
function risco(a, b, out, wob) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / L;
  const ny = (b[0] - a[0]) / L;
  const ph = rnd() * 6.28;
  const fr = 1 + rnd() * 2;
  const P = (t) => {
    const o = wob * Math.sin(ph + t * fr * 6.28);
    return [a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o];
  };
  let last = P(0);
  out.push(last);
  const pressa = 0.005 + rnd() * 0.065;
  let t = 0;
  while (t < 1) {
    t = Math.min(1, t + (pressa * (0.6 + rnd() * 0.8)) / L);
    const p = P(t);
    const d = Math.hypot(p[0] - last[0], p[1] - last[1]);
    if (d < 0.02 && t < 1) continue;
    if (d < 0.02) break;
    const k = Math.floor(d / 0.02);
    for (let j = 1; j <= k; j++) out.push([last[0] + ((p[0] - last[0]) * j) / k, last[1] + ((p[1] - last[1]) * j) / k]);
    last = p;
  }
}
function escreve(id, o, HH = H) {
  const g = G[id].g;
  const out = [];
  const esc = o.esc[0] + rnd() * (o.esc[1] - o.esc[0]);
  const S = HH * 0.47 * esc;
  const cu = (rnd() - 0.5) * o.off;
  const cv = (rnd() - 0.5) * o.off;
  const cel = (i) => {
    let c = i % 3;
    if (o.espelho) c = 2 - c;
    return [cu + (c - 1) * S + (rnd() - 0.5) * S * o.jit, cv - (Math.floor(i / 3) - 1) * S + (rnd() - 0.5) * S * o.jit];
  };
  for (const i of g.p) {
    const [x, y] = cel(i);
    const k = rnd();
    if (k < 0.4) out.push([x, y]);
    else if (k < 0.75) {
      const a = rnd() * 6.28;
      const L = 0.02 + rnd() * o.rab;
      risco([x - (Math.cos(a) * L) / 2, y - (Math.sin(a) * L) / 2], [x + (Math.cos(a) * L) / 2, y + (Math.sin(a) * L) / 2], out, 0.004);
    } else {
      const rr = 0.02 + rnd() * 0.015;
      for (let q = 0; q < 8; q++) out.push([x + Math.cos((q / 8) * 6.28) * rr, y + Math.sin((q / 8) * 6.28) * rr]);
    }
  }
  for (const [a, b] of g.l) risco(cel(a), cel(b), out, 0.012);
  const h = 1.65 * S * (0.9 + rnd() * 0.2);
  const lado = (x0, y0, x1, y1) => risco([x0, y0], [x1, y1], out, 0.015);
  if (g.F === 'V') for (const s of [-1, 1]) lado(cu + s * h + (rnd() - 0.5) * 0.02, cv - h, cu + s * h + (rnd() - 0.5) * 0.02, cv + h);
  if (g.F && g.F !== 'V') {
    lado(cu - h, cv - h, cu + h, cv - h);
    lado(cu + h, cv - h, cu + h, cv + h);
    lado(cu + h, cv + h, cu - h, cv + h);
    lado(cu - h, cv + h, cu - h, cv - h);
  }
  return out;
}
// a regra de c2movel.ts (`quantos`): os números e TODOS são quantidade; o resto não
const QTD = { n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 };
const quantos = (w, resta) => (w === 'todos' ? resta : w && w in QTD ? QTD[w] : null);
{
  const MAOS = {
    'a mão de quem copia (do tamanho da casa, tremida)': { esc: [0.75, 1.05], off: 0.08, jit: 0.25, rab: 0.035 },
    'a mão apressada (pequena, num canto, torta)': { esc: [0.55, 1.0], off: 0.12, jit: 0.35, rab: 0.035 },
  };
  for (const [mao, o] of Object.entries(MAOS)) {
    const N = 1500;
    console.log(`  ${mao}, ${N} vezes cada (metade espelhada):`);
    for (const id of ['n2', 'n1', 'n3']) {
      let ok = 0;
      let outro = 0;
      for (let k = 0; k < N; k++) {
        const r = lerGlifo(escreve(id, { ...o, espelho: k % 2 === 1 }), H, LEX).id;
        if (r === id) ok++;
        else if (r && quantos(r, NF) !== null) outro++;
      }
      check(ok / N >= 0.99 && outro === 0, `${nm(id)}${id === 'n' + SALA.solucao.n ? ' (a resposta)' : ''}: lido certo em ${((100 * ok) / N).toFixed(1)}% (o resto, nada: a Casa apaga e ele escreve de novo); lido como OUTRA quantidade: ${outro}`);
    }
  }
  // o que não é quantidade nunca vira quantidade (o tamanho, os verbos, as marcas)
  const nao = ['pequeno', 'grande', 'colocar', 'igual', 'conf', 'mais', 'menos', 'pedra', 'e', 'acender'];
  let vira = 0;
  for (const id of nao) for (let k = 0; k < 400; k++) if (quantos(lerGlifo(escreve(id, { esc: [0.55, 1.05], off: 0.12, jit: 0.35, rab: 0.035 }), H, LEX).id, NF) !== null) vira++;
  check(vira === 0, `${nao.length} palavras que não são quantidade (${nao.map(nm).join(', ')}), 400 vezes cada: nenhuma vira quantidade (${vira})`);
  check(quantos('n4', NF) > NF && quantos('n5', NF) > NF, `QUATRO e CINCO são quantidade, mas o funil só tem ${NF}: os pequenos estremecem e o giz sai (a Casa não tem tantos)`);
  check(quantos('todos', NF) === NF, `TODOS vale o que o funil ainda tem (${NF} cheio): é TRÊS com outra palavra, não abre resposta nova`);
}

// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão do motor, a ajuda de mira; posicionar a 3,2 m; giz a 4,5 m; olho a 1,6 m)');
const S = SALA.sala;
const MV = SALA.movel;
const FOGO = { speed: 8.5, up: 0.12, g: 16, e: 0.5 };
const R = 0.22;
const EYE = 1.6;
const PLACE = 3.2;
const GIZ = 4.5;
const CI = SALA.cima;
// as posições com tudo nivelado (as da árvore; os pratos a `panY`)
const lv = {};
(function walk(n, hx, hy) {
  if (n.prato) {
    lv[n.prato] = hx;
    return;
  }
  const py = hy - n.desce;
  walk(n.l, hx - n.braco, py);
  walk(n.r, hx + n.braco, py);
})(raiz, MV.x, MV.hook);
check(Math.abs(lv.P - (MV.x - raiz.braco - raiz.l.braco)) < 1e-9 && Math.abs(lv.R - (MV.x + raiz.braco)) < 1e-9, `os pratos: P em x ${lv.P.toFixed(2)}, Q em ${lv.Q.toFixed(2)}, R em ${lv.R.toFixed(2)} (z ${MV.z}), a ${MV.panY} m do chão; a viga de cima a ${(MV.hook - raiz.desce).toFixed(2)} m, a de baixo a ${(MV.hook - raiz.desce - raiz.l.desce).toFixed(2)} m`);
const PW = MV.pan.w;
const PDp = MV.pan.d;
check(lv.Q + PW / 2 + 0.3 < lv.R - PW / 2 && lv.Q - lv.P - PW >= 0.3, `os pratos não se tocam (P–Q ${(lv.Q - lv.P - PW).toFixed(2)} m, Q–R ${(lv.R - lv.Q - PW).toFixed(2)} m)`);
const dyMax = Math.max(raiz.braco * Math.sin(raiz.thmax) + raiz.l.braco * Math.sin(raiz.l.thmax), raiz.braco * Math.sin(raiz.thmax));
{
  const pe = MV.panY - raiz.braco * Math.sin(raiz.thmax) - 0.06 - PR.R.baixo[1] - 0.09 - TAM.G.h;
  check(MV.panY - dyMax > 0.6 && pe > 0.05 && PR.R.baixo[2] - TAM.G.d / 2 > PDp / 2 + 0.035, `pendendo, o prato mais baixo fica a ${(MV.panY - dyMax).toFixed(2)} m do chão; a pedra de baixo do R pende na FRENTE do avental (a ${PR.R.baixo[2]} m do meio do prato, à vista de quem olha o R) e, com o R embaixo, o pé dela fica a ${pe.toFixed(2)} m do chão`);
}
// as caixas que barram o dado (o que importa no arremesso): as bandejas, as pedras presas, o funil, a estela, os pilares da trave
const box = (x0, y0, z0, x1, y1, z1) => ({ x0, y0, z0, x1, y1, z1 });
const OB = [];
for (const p of PANS) {
  OB.push(box(lv[p] - PW / 2, MV.panY - 0.06, MV.z - PDp / 2, lv[p] + PW / 2, MV.panY + 0.05, MV.z + PDp / 2));
  for (const [t, dx, dz] of PR[p].fixas) OB.push(box(lv[p] + dx - TAM[t].w / 2, MV.panY, MV.z + dz - TAM[t].d / 2, lv[p] + dx + TAM[t].w / 2, MV.panY + TAM[t].h, MV.z + dz + TAM[t].d / 2));
}
const FU = SALA.funil;
const FX = lv.R + FU.dx;
const FZ = MV.z + FU.dz;
OB.push(box(FX - 0.31, 0, FZ - 0.31, FX + 0.31, FU.y + 0.3, FZ + 0.31));
const FR = SALA.frase;
const insW = (ws, size) => ws.length * 124 * (size / 96) + (ws.length - 1) * size * 0.55;
const FTOT = FR.partes.reduce((a, p) => a + insW(p, FR.size), 0) + (FR.partes.length - 1) * (FR.casa + 2 * FR.vao);
OB.push(box(FR.x - FTOT / 2 + SALA.soquete.dx - 0.47, 0, FR.z - 0.45, FR.x + FTOT / 2 + 0.42, 2.62, FR.z + 0.04));
const TZ = MV.z + CI.trave_dz;
const cx = (p) => lv[p] + PR[p].cima[1];
const txs = PANS.map(cx);
for (const x of [Math.min(...txs) - 1.2, Math.max(...txs) + 0.6]) OB.push(box(x - 0.23, 0, TZ - 0.23, x + 0.23, CI.trave + 0.15, TZ + 0.23));
// as cordas: onde está a pedra e de onde a corda desce (a regra `ropeHit` da sala)
const CD = CORDAS.map((c) => {
  if (c.id.endsWith('cima')) {
    const [t, dx, dz] = PR[c.p].cima;
    return { ...c, x: lv[c.p] + dx, z: MV.z + dz, y: MV.panY + CI.folga, t, top: CI.trave - 0.03 };
  }
  const [t, len, dz] = PR[c.p].baixo;
  const y = MV.panY - 0.06 - len - 0.09 - TAM[t].h;
  return { ...c, x: lv[c.p], z: MV.z + dz, y, t, top: MV.panY - 0.06 };
});
for (const c of CD) OB.push(box(c.x - TAM[c.t].w / 2, c.y, c.z - TAM[c.t].d / 2, c.x + TAM[c.t].w / 2, c.y + TAM[c.t].h, c.z + TAM[c.t].d / 2));
const QZ = SALA.queima;
const eyeY = (c) => c.y + TAM[c.t].h + 0.09;
// o alvo da mira (`ropeAim` da sala): o PÉ da corda de cima, logo acima do olhal; a de BAIXO, a frente da pedra (o pé da corda fica embaixo da
// bandeja, onde o dado não cabe)
const aimPt = (c) => (c.id.endsWith('baixo') ? [c.x, c.y + TAM[c.t].h / 2, c.z + TAM[c.t].d / 2 + 0.05] : [c.x, eyeY(c) + 0.06, c.z]);
const toca = (c, x, y, z, r) => {
  const t = TAM[c.t];
  const m = QZ.folga + r * 0.5;
  if (Math.abs(x - c.x) < t.w / 2 + m && Math.abs(z - c.z) < t.d / 2 + m && y > c.y - m && y < c.y + t.h + 0.12 + m) return true;
  return y > eyeY(c) && y < c.top + 0.05 && Math.hypot(x - c.x, z - c.z) < QZ.hit + r * 0.3;
};
const d2 = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
// um arremesso de Fogo do olho em (ex, ez), com a mira no alvo da sala (o PÉ da corda k: `ropeAim`), a mão do motor, o arco baixo (arcTo), a
// ajuda de mira (0,5 m no PC, 0,75 no celular), passos de 1/120 s e o quique nas caixas. Devolve a corda que queimou (ou -1)
function voa(ex, ez, k, assist = 0.5) {
  const c = CD[k];
  const T = aimPt(c);
  let cruza = false;
  const dx = T[0] - ex;
  const dz = T[2] - ez;
  const L = Math.hypot(dx, T[1] - EYE, dz);
  const fx = dx / L;
  const fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const hx = ex + 0.6 * fx + 0.3 * (-fz / hl);
  const hy = EYE - 0.26;
  const hz = ez + 0.6 * fz + 0.3 * (fx / hl);
  const X = Math.hypot(T[0] - hx, T[2] - hz);
  const v2 = FOGO.speed ** 2;
  const g = FOGO.g;
  const disc = v2 * v2 - g * (g * X * X + 2 * (T[1] - hy) * v2);
  if (X < 0.05 || disc < 0) return -1;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
  const vh = FOGO.speed * Math.cos(th);
  const P = [hx, hy, hz];
  const V = [((T[0] - hx) / X) * vh, FOGO.speed * Math.sin(th), ((T[2] - hz) / X) * vh];
  const dt = 1 / 120;
  for (let i = 0; i < 480; i++) {
    if (i % 2 === 0) {
      const q = c.id.endsWith('baixo') ? T : [c.x, Math.max(eyeY(c) + 0.06, Math.min(c.top - 0.1, P[1])), c.z];
      const nx = q[0] - P[0];
      const ny = q[1] - P[1];
      const nz = q[2] - P[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < assist && nd > 0.02 && nx * V[0] + ny * V[1] + nz * V[2] > 0) {
        const sp = Math.max(5, Math.hypot(...V)) / nd;
        const kk = 1 - Math.exp(-2 * dt * 14);
        V[0] += (nx * sp - V[0]) * kk;
        V[1] += (ny * sp - V[1]) * kk;
        V[2] += (nz * sp - V[2]) * kk;
      }
    }
    V[1] -= g * dt;
    P[0] += V[0] * dt;
    P[1] += V[1] * dt;
    P[2] += V[2] * dt;
    if (P[1] < R) {
      P[1] = R;
      if (V[1] < 0) V[1] = -V[1] * FOGO.e;
      V[0] *= 0.98;
      V[2] *= 0.98;
    }
    if (P[1] > S.TETO - R && V[1] > 0) V[1] = -V[1] * FOGO.e;
    // (a trava da mira, `lock` na sala: o arremesso mirado numa corda só queima ELA; as outras zonas por onde ele passa não contam)
    if (toca(c, ...P, R)) return cruza ? k + 100 : k;
    if (!cruza && CD.some((o, j) => j !== k && toca(o, ...P, R))) cruza = true;
    for (const b of OB)
      if (d2(b, ...P) < R * R) {
        const qx = Math.min(b.x1, Math.max(b.x0, P[0]));
        const qy = Math.min(b.y1, Math.max(b.y0, P[1]));
        const qz = Math.min(b.z1, Math.max(b.z0, P[2]));
        const n = [P[0] - qx, P[1] - qy, P[2] - qz];
        const nl = Math.hypot(...n) || 1;
        for (let a = 0; a < 3; a++) n[a] /= nl;
        P[0] = qx + n[0] * R;
        P[1] = qy + n[1] * R;
        P[2] = qz + n[2] * R;
        const vn = V[0] * n[0] + V[1] * n[1] + V[2] * n[2];
        if (vn < 0) for (let a = 0; a < 3; a++) V[a] -= (1 + FOGO.e) * vn * n[a];
      }
    if (P[1] <= R + 0.01 && Math.hypot(...V) < 0.45) return -1;
  }
  return -1;
}
const queimou = (r, k) => r === k || r === k + 100;
// os lugares de onde se joga: o chão livre na frente e dos lados do móbile (fora das bandejas, do funil, da estela, da trave)
const livre = (x, z) => x > S.X0 + 0.4 && x < S.X1 - 0.4 && z > S.Z0 + 0.4 && z < S.GZ - 0.3 && !(x < SALA.escada.x1 + 0.3 && z > SALA.escada.zPe) && !OB.some((b) => x > b.x0 - 0.35 && x < b.x1 + 0.35 && z > b.z0 - 0.35 && z < b.z1 + 0.35);
const LUG = [];
for (let x = S.X0; x <= S.X1; x += 0.25) for (let z = S.Z0; z <= S.GZ; z += 0.25) if (livre(x, z)) LUG.push([x, z]);
{
  const t0 = Date.now();
  let n = 0;
  CD.forEach((c, k) => {
    // da frente (do lado da galeria, de onde se chega), a até 3 m
    const pp = LUG.filter(([x, z]) => z > c.z + 0.5 && Math.hypot(x - c.x, z - c.z) <= 3.0);
    const res = pp.map(([x, z]) => voa(x, z, k));
    const cel = pp.filter(([x, z]) => queimou(voa(x, z, k, 0.75), k)).length;
    n += 2 * pp.length;
    const ok = res.filter((r) => queimou(r, k)).length;
    const cruza = res.filter((r) => r === k + 100).length;
    if (process.env.DBG) console.log('   falham:', pp.filter((_, j) => !queimou(res[j], k)).map(([x, z]) => `(${x.toFixed(2)},${z.toFixed(2)})`).join(' '));
    check(ok / pp.length >= (c.id === 'R:cima' ? 0.85 : 0.9), `${c.id}: de ${pp.length} lugares na frente, a até 3 m, queima de ${ok} (no celular ${cel}); em ${cruza} o arco passa pela zona de outra corda antes (a trava da mira a protege: só a mirada queima)`);
  });
  console.log(`    (${n} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
{
  // as cordas de cima acima da cabeça? Não: a pedra fica em cima do prato, dentro das correntes, e o jogador não entra no prato
  const pico = EYE - 0.26 + (FOGO.speed * (1 + FOGO.up)) ** 2 / (2 * FOGO.g);
  check(CI.trave + 0.3 < S.TETO && pico > CI.trave, `as cordas de cima sobem até a trave a ${CI.trave} m; o dado de Fogo sobe até ${pico.toFixed(2)}: a corda queima em toda a altura`);
  // posicionar: o dado no lugar dele (na frente do prato), de pé na frente do prato
  for (const p of PANS) {
    const sx = lv[p];
    const sz = MV.z + MV.dado_dz;
    const dd = Math.hypot(1.6 - 0.0, EYE - (MV.panY + R)); // (de pé a 1,6 m do lugar do dado)
    check(dd < PLACE, `pôr o dado no ${p}: de pé a 1,6 m na frente do prato, a mira chega a ${dd.toFixed(2)} m (alcance ${PLACE}); a mira em qualquer lugar da bandeja leva o dado ao lugar dele (o soquete do prato, r 0,75)`);
    void sx;
    void sz;
  }
  // o giz: na casa, de pé na frente da estela
  check(Math.hypot(1.4, EYE - FR.y) < GIZ, `escrever na casa: de pé a 1,4 m da estela, a casa a ${Math.hypot(1.4, EYE - FR.y).toFixed(2)} m do olho (o giz risca até ${GIZ})`);
}
{
  // o furo da face 4: longe do puzzle (não ilumina o móbile, as cordas, o funil nem a frase) e a 1,5 m ou mais das paredes
  const [hx, hz] = SALA.furo;
  const alvos = [...PANS.map((p) => [lv[p], MV.z]), [FX, FZ], [FR.x - FTOT / 2, FR.z], [FR.x + FTOT / 2, FR.z], [SALA.demo.prato.x, SALA.demo.prato.z]];
  const dmin = Math.min(...alvos.map(([x, z]) => Math.hypot(x - hx, z - hz)));
  const dw = Math.min(hx - S.X0, S.X1 - hx, hz - S.Z0, S.Z1 - hz);
  check(dmin > 5 && dw >= 1.5 && hz < S.GZ, `o furo em (${hx}, ${hz}): logo depois da borda da galeria, a ${dmin.toFixed(1)} m do puzzle mais perto e a ${dw.toFixed(1)} m da parede; o poço sobe livre (planta_cap2.py --checar)`);
}
{
  // a leitura: do lugar de leitura, o móbile inteiro e a estela juntos; as pedras (GRANDE contra PEQUENO) e a frase em pixels, PC e celular
  const [lx, lz] = SALA.leitura;
  const ang = (x, z) => (Math.atan2(x - lx, lz - z) * 180) / Math.PI;
  const esq = ang(lv.P - PW / 2, MV.z);
  const dir = ang(FR.x + FTOT / 2, FR.z);
  check(dir - esq < 95, `do lugar de leitura (${lx}, ${lz}): do P à ponta da frase são ${(dir - esq).toFixed(0)}° (a tela do PC mostra 95° na horizontal): as três cargas, o funil e a frase de um lugar só`);
  // no celular deitado (844 × 390, 66° na vertical): os botões GIRAR/POSICIONAR/ARREMESSAR começam a 742 px; o que fica livre vai da borda
  // esquerda até eles. A conta (o enigmista, 30/11, o pedido do cenógrafo no §141.1): com o olhar no meio do vão, a ponta da frase cai antes dos
  // botões; e o que tem de ser visto JUNTO (as três cargas e o funil, a conta da sala) cabe com folga. A frase se lê e se escreve na própria
  // estela (o giz pede 1,4 m), então a estela fica onde está (aproximá-la em x esbarra no funil; recuá-la põe o soquete atrás dele; girá-la para
  // o lugar de leitura traz a ponta direita para a frente e alarga o vão)
  {
    const tH = Math.tan((33 * Math.PI) / 180) * (844 / 390);
    const bot = ((742 / 844) * 2 - 1) * tH; // (a tangente do ângulo onde começam os botões)
    const meio = (esq + dir) / 2;
    const xPx = (a) => ((Math.tan(((a - meio) * Math.PI) / 180) / tH + 1) / 2) * 844;
    const fun = ang(FX + 0.31, FZ);
    check(Math.tan(((dir - meio) * Math.PI) / 180) < bot && Math.tan(((esq - meio) * Math.PI) / 180) > -tH, `celular deitado, olhando o meio do vão: o P começa em ${xPx(esq).toFixed(0)} px e a ponta da frase acaba em ${xPx(dir).toFixed(0)} px (os botões começam em 742)`);
    check(fun - esq < 2 * Math.atan(bot) * (180 / Math.PI), `o que se vê junto (do P ao funil, a conta da sala): ${(fun - esq).toFixed(0)}°, com folga na área livre do celular`);
  }
  const px = (s, d, lines, fov) => (s / d) * (lines / (2 * Math.tan((fov * Math.PI) / 360)));
  const dR = Math.hypot(lv.R - lx, MV.z - lz, MV.panY - EYE);
  const dF = Math.hypot(FR.x - lx, FR.z - lz, FR.y - EYE);
  const dP = Math.hypot(lv.P - lx, MV.z - lz, MV.panY - EYE);
  for (const [nome, lines, fov] of [['PC', 270, 63], ['celular', 200, 66]]) {
    const pg = px(TAM.P.h, dP, lines, fov);
    const gg = px(TAM.G.h, dP, lines, fov);
    const fr = px(FR.size, dF, lines, fov);
    check(pg >= 3 && gg >= 2 * pg - 1 && fr >= 5, `${nome}: no prato mais longe (P, a ${dP.toFixed(1)} m), um PEQUENO tem ${pg.toFixed(1)} px de altura e um GRANDE ${gg.toFixed(1)}; o glifo da frase (a ${dF.toFixed(1)} m), ${fr.toFixed(1)} px; o R a ${dR.toFixed(1)} m`);
  }
}
{
  // a demonstração: o mesmo jeito de escrever, o UM a giz velho, o prato vazio, fora do caminho do móbile
  const DM = SALA.demo;
  check(DM.partes.map((p) => p.join(' ')).join(' ▢ ') === 'colocar ▢ pequeno conf' && DM.velho === 'n1' && quantos(DM.velho, DM.n) === 1, `a demonstração: «COLOCAR [${nm(DM.velho)}] PEQUENO CONFIRMADO», o UM a giz velho, ${DM.n} pequenos no funil sobre um prato vazio: acesa, cai UM (COLOCAR e a quantidade, sem custo; ele pode escrever outro número e ver)`);
  const dz = Math.hypot(DM.prato.x - lv.P, DM.prato.z - MV.z);
  const dEsc = Math.hypot(DM.prato.x - (SALA.escada.x0 + SALA.escada.x1) / 2, DM.prato.z - SALA.escada.zPe);
  check(dz > 4 && dEsc < 6, `ela fica ao pé da escada (${dEsc.toFixed(1)} m), na parede da esquerda, de frente para quem desce; a ${dz.toFixed(1)} m do móbile`);
}
console.log(fail ? '\nFALHOU' : '\nOK: O Móbile tem uma resposta só; o fogo, o giz e o peso são todos necessários; as iscas fecham; o erro não mostra nada (L2); tudo se alcança e se lê.');
process.exit(fail ? 1 : 0);
