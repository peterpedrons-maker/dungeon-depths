// Verifica «A Lacuna» (capítulo 2, sala 12; docs/cap2/puzzles.md, ficha s12; no jogo com ?cap2=1, src/scene/rooms/c2lacuna.ts; DESIGN.md §139 e
// §177). Uso: node tools/verify_c2_lacuna.mjs
// Este verificador LÊ a sala (o bloco JSON entre `const SALA =` e `// fim da SALA` em rooms/c2lacuna.ts) e USA o mesmo leitor de giz do jogo
// (src/scene/gizLer.js) e o léxico (src/story/lexicon.json): a lógica, a leitura e a geometria saem da mesma fonte que o jogo usa.
// Fogo + Peso + giz. A ordem talhada «PEGAR PEDRA ▢ E PEDRA ▢ E PEDRA ▢ CONFIRMADO»: o giz escreve nas casas; o Fogo acende a frase e a Casa
// cumpre a ORDEM INTEIRA, ou nada: casa por casa, na ordem da frase, cada glifo tem de nomear EXATAMENTE UMA das pedras que ainda estão no prato
// (a que ela já pegou não responde mais); então os ganchos as erguem (deixam de pesar); senão (ou com uma casa vazia), nada sobe e o giz de todas
// as casas some. O nome é o número talhado na pedra; o peso é o tamanho
// (PEQUENO 1, GRANDE 2). (§177) Dois nomes repetidos: à esquerda PEQUENO «UM», GRANDE «CINCO», GRANDE «UM», GRANDE «CINCO», PEQUENO «TRÊS»; à
// direita, uma GRANDE e uma PEQUENA sem nome em cordas (o Fogo as queima e elas caem no prato) e o lugar do dado. O dado de Peso (2) parado num
// prato manda pesar (L2: só «sim» ou «não»; L3: errado, a sala volta ao começo e o giz das casas sai).
import { readFileSync } from 'node:fs';
import { lerGlifo } from '../src/scene/gizLer.js';

const src = readFileSync(new URL('../src/scene/rooms/c2lacuna.ts', import.meta.url), 'utf8');
const a0 = src.indexOf('const SALA = ');
const a1 = src.indexOf('; // fim da SALA', a0);
if (a0 < 0 || a1 < 0) throw new Error('não achei o bloco SALA em rooms/c2lacuna.ts');
const SALA = JSON.parse(src.slice(a0 + 'const SALA = '.length, a1));
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url), 'utf8'));
const G = Object.fromEntries(LEX.map((w) => [w.id, w]));

let fail = false;
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const NOME = { n1: 'UM', n2: 'DOIS', n3: 'TRÊS', n4: 'QUATRO', n5: 'CINCO', grande: 'GRANDE', pequeno: 'PEQUENO', todos: 'TODOS', mais: 'MAIS', menos: 'MENOS' };
const nm = (w) => (w === null ? '▢' : NOME[w] ?? w.toUpperCase());
const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const hm = (s) => (s >= 3600 ? `~${(s / 3600).toFixed(1).replace('.', ',')} h` : `~${(s / 60).toFixed(1).replace('.', ',')} min`);
let seed = 4242;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ══ A LÓGICA ══
const mk = (lista) => lista.map((p, i) => ({ i, nome: p.nome, tam: p.tam, peso: SALA.tam[p.tam].peso }));
const PEDRAS = mk(SALA.pedras);
const CORDAS = SALA.cordas.map((c) => ({ tam: c.tam, peso: SALA.tam[c.tam].peso }));
const DADO = SALA.dado;
const NC = SALA.frase.partes.length - 1; // as casas
const pn = (p) => `${p.tam === 'G' ? 'a GRANDE' : 'a PEQUENA'} «${nm(p.nome)}»`;
const ESQ = PEDRAS.reduce((s, p) => s + p.peso, 0);
console.log('A sala (lida de rooms/c2lacuna.ts)');
check(PEDRAS.map((p) => `${p.nome}${p.tam}`).join(' ') === 'n1P n5G n1G n5G n3P', `à esquerda, em fila: ${PEDRAS.map(pn).join(', ')} (${ESQ}); à direita, ${CORDAS.map((c) => (c.tam === 'G' ? 'uma GRANDE' : 'uma PEQUENA')).join(' e ')} sem nome nas cordas e o lugar do dado`);
check(SALA.tam.P.peso === 1 && SALA.tam.G.peso === 2 && DADO === 2, 'as massas do motor (pesoFisica.ts): PEQUENO 1, GRANDE 2, o dado de Peso 2');
check(SALA.frase.partes.map((p) => p.join(' ')).join(' ▢ ') === 'pegar pedra ▢ e pedra ▢ e pedra ▢ conf', `a ordem: «PEGAR PEDRA ▢ E PEDRA ▢ E PEDRA ▢ CONFIRMADO», ${NC} casas (o número na casa vem DEPOIS de PEDRA: é nome, LINGUA.md)`);
check(SALA.fiel.join(' ') === 'igual conf', 'a porta é só «IGUAL CONFIRMADO», na cartela da balança');
{
  const rep = Object.entries(PEDRAS.reduce((m, p) => ((m[p.nome] = (m[p.nome] ?? 0) + 1), m), {})).filter(([, n]) => n > 1);
  check(rep.length === 2, `dois nomes repetidos: ${rep.map(([w]) => `${nm(w)} (${PEDRAS.filter((p) => p.nome === w).map((p) => (p.tam === 'G' ? 'GRANDE' : 'PEQUENA')).join(' e ')})`).join(' · ')}`);
}

// as palavras que a Casa consegue ler numa casa: as feitas só de pontos (com ou sem as duas laterais), e a casa vazia
const LEGIVEIS = LEX.filter((w) => w.g && !w.g.s && w.g.l.length === 0 && w.g.ring.length === 0 && (!w.g.F || w.g.F === 'V')).map((w) => w.id);
const ESCRITAS = [null, ...LEGIVEIS];
const responde = (p, w) => p.nome === w || (w === 'grande' && p.tam === 'G') || (w === 'pequeno' && p.tam === 'P');
// A LEITURA (c2lacuna.ts, `plano` e `cumpre`): a ordem inteira, ou nada. regra 'hora' (a do jogo): casa por casa, respondem as pedras que AINDA
// ESTÃO no prato; regra 'antiga' (a leitura de quem não viu a ideia): respondem todas as pedras do começo, as já pegas também. `up` = o que sobe
function plano(ws, regra = 'hora', pedras = PEDRAS) {
  const t = [];
  for (const w of ws) {
    const q = w ? pedras.filter((p) => (regra === 'antiga' || !t.includes(p)) && responde(p, w)) : [];
    if (q.length !== 1 || t.includes(q[0])) return null;
    t.push(q[0]);
  }
  return t;
}
const ler = (ws, regra = 'hora', pedras = PEDRAS) => ({ up: plano(ws, regra, pedras) ?? [] });
// quantas pedras uma palavra nomeia depois de a Casa pegar as do começo da frase (`antes`, já cumprido)
const nomeia = (antes, w) => {
  const t = plano(antes) ?? [];
  return PEDRAS.filter((p) => !t.includes(p) && responde(p, w));
};
const pesa = (up, mask, lado, pedras = PEDRAS, cordas = CORDAS, peso = (p) => p.peso) => {
  const e = pedras.filter((p) => !up.includes(p)).reduce((s, p) => s + peso(p), 0) + (lado === 'esq' ? DADO : 0);
  const d = cordas.reduce((s, c, j) => s + ((mask >> j) & 1 ? c.peso : 0), 0) + (lado === 'dir' ? DADO : 0);
  return Math.sign(d - e);
};
function* palavras(alf, n) {
  if (n === 0) {
    yield [];
    return;
  }
  for (const w of alf) for (const r of palavras(alf, n - 1)) yield [w, ...r];
}
const WR = [...palavras(ESCRITAS, NC)];
const MASKS = [...Array(1 << CORDAS.length).keys()];
const cordasDe = (m) => CORDAS.filter((_, j) => (m >> j) & 1).map((c) => (c.tam === 'G' ? 'a GRANDE' : 'a PEQUENA'));
const showM = (m) => (m ? `queimar ${cordasDe(m).join(' e ')}` : 'sem queimar');
// todas as tentativas que a sala julga: a escrita (ordenada) × as cordas queimadas × o prato do dado
function resolve(pedras = PEDRAS, cordas = CORDAS, regra = 'hora', escritas = WR) {
  const sols = [];
  const conj = new Map();
  for (const ws of escritas) {
    const { up } = ler(ws, regra, pedras);
    const k = up.map((p) => p.i).sort().join(',');
    if (!conj.has(k)) conj.set(k, { up, ws: [] });
    conj.get(k).ws.push(ws);
  }
  const masks = [...Array(1 << cordas.length).keys()];
  for (const [k, v] of conj) for (const m of masks) for (const lado of ['esq', 'dir']) if (pesa(v.up, m, lado, pedras, cordas) === 0) sols.push({ k, up: v.up, ws: v.ws, m, lado });
  return { sols, conj };
}
const R0 = resolve();
const N = WR.length * MASKS.length * 2;
const solW = R0.sols.reduce((s, x) => s + x.ws.length, 0);
const S0 = R0.sols[0];
check(R0.sols.length === 1, `uma resposta só entre ${fmt(N)} tentativas (${ESCRITAS.length} escritas possíveis em cada casa, nas ${NC} casas, em ordem: ${fmt(WR.length)}; × as ${MASKS.length} escolhas de cordas × o prato do dado): ${R0.sols.map((s) => `erguer ${s.up.map(pn).join(', ')}; ${showM(s.m)}; o dado na ${s.lado === 'dir' ? 'direita' : 'esquerda'}`).join(' | ')}`);
check(!!S0 && solW === 1 && S0.ws[0].join() === SALA.solucao.casas.join() && cordasDe(S0.m).length === SALA.solucao.cordas.length && CORDAS.filter((_, j) => (S0.m >> j) & 1).every((c) => SALA.solucao.cordas.includes(c.tam)) && S0.lado === SALA.solucao.lado, `...e uma escrita só a monta, a do bloco SALA: ${S0 ? S0.ws[0].map(nm).join(', ') : '?'}, nessa ordem; ${S0 ? showM(S0.m) : ''}; o dado na direita: ${ESQ} − ${S0 ? S0.up.reduce((s, p) => s + p.peso, 0) : '?'} = 2 + 2`);
{
  const passos = plano(SALA.solucao.casas) ?? [];
  console.log(`    a leitura: ${SALA.solucao.casas.map((w, i) => `${nm(w)} → ${passos[i] ? pn(passos[i]) : 'nada'}`).join(' · ')}`);
}
const ESTADOS = [...R0.conj.values()].length * MASKS.length * 2;
console.log(`    (${R0.conj.size} conjuntos de pedras que alguma escrita ergue: ${[...R0.conj.values()].map((v) => `{${v.up.map((p) => `${nm(p.nome)}${p.tam}`).join(' ')}}`).join(' ')}; ${ESTADOS} estados diferentes na balança)`);

console.log('\nA ideia: a Casa cumpre a frase casa por casa, e a pedra que ela já pegou não responde mais (cada pista é necessária, e as armadilhas fecham)');
{
  const velha = resolve(PEDRAS, CORDAS, 'antiga');
  check(velha.sols.length === 0 && velha.conj.size === 1, `a leitura antiga (a Casa conta as pedras do começo, as já pegas também): nenhuma ordem se cumpre (só a TRÊS tem um nome só; UM nomeia duas, CINCO duas, GRANDE três, PEQUENO duas): nada sobe, nenhuma resposta`);
  check(R0.conj.size === 2, `a ordem inteira, ou nada: das ${fmt(WR.length)} escritas, ${R0.conj.get(S0.k).ws.length} se cumpre (${SALA.solucao.casas.map(nm).join(', ')}); todas as outras não erguem nada (uma casa vazia também: a frase não está inteira). Não há um «não» parcial por casa (L2)`);
  const perms = [];
  const sol = SALA.solucao.casas;
  for (const a of sol) for (const b of sol) for (const c of sol) if (new Set([a, b, c]).size === 3) perms.push([a, b, c]);
  const ok = perms.filter((ws) => ler(ws).up.length === 3);
  check(ok.length === 1, `a ordem das casas decide: das ${perms.length} ordens de ${sol.map(nm).join(', ')}, só ${ok.map((w) => w.map(nm).join(', ')).join(' | ')} se cumpre`);
  const p2 = nomeia([sol[0]], 'pequeno');
  check(nomeia([], 'pequeno').length === 2 && p2.length === 1, `PEQUENO no começo nomeia duas; depois de a Casa pegar a TRÊS, nomeia uma só (${p2.map(pn).join('')}): a lição da demonstração, no tempo da frase`);
  const u3 = nomeia(sol.slice(0, 2), 'n1');
  check(nomeia([], 'n1').length === 2 && u3.length === 1, `UM no começo nomeia duas; depois de a pequena UM subir, uma só (${u3.map(pn).join('')})`);
  let gr = 0;
  for (const ws of WR) for (let i = 0; i < NC; i++) if (plano(ws.slice(0, i)) && nomeia(ws.slice(0, i), 'grande').length === 1) gr++;
  check(gr === 0, 'GRANDE nunca nomeia uma pedra só, em casa nenhuma (os dois CINCO, GRANDES, ficam sempre no prato)');
  const cinco = [...R0.conj.values()].some((v) => v.up.some((p) => p.nome === 'n5'));
  check(!cinco, 'os dois CINCO (o mesmo nome e o mesmo tamanho) nunca sobem: nada os separa. São o que fica no prato: 2 + 2');
}
{
  // as peças: tirar ou mudar uma deixa a sala sem resposta, ou com mais de uma
  const variante = (msg, pedras, cordas = CORDAS) => {
    const r = resolve(mk(pedras), cordas);
    const n = new Set(r.sols.map((s) => `${s.k}|${s.m}|${s.lado}`)).size;
    check(n !== 1 || r.sols[0].ws.length > 1, `${msg}: ${n === 0 ? 'nenhuma resposta' : n === 1 ? `a mesma resposta, mas por ${r.sols[0].ws.length} escritas (a ordem deixa de importar)` : `${n} respostas`}`);
  };
  const P = SALA.pedras;
  const troca = (i, o) => P.map((p, j) => (j === i ? { ...p, ...o } : p));
  variante('sem a corda da GRANDE', P, CORDAS.filter((c) => c.tam !== 'G'));
  variante('se a TRÊS fosse GRANDE (a 1ª pequena a sair, a que abre o PEQUENO)', troca(4, { tam: 'G' }));
  variante('se os dois UM fossem do mesmo tamanho (os dois pequenos)', troca(2, { tam: 'P' }));
  variante('se um dos CINCO se chamasse QUATRO (os dois nomes repetidos viram um)', troca(3, { nome: 'n4' }));
  variante('se um dos CINCO fosse PEQUENO', troca(3, { tam: 'P' }));
  const semP = resolve(PEDRAS, CORDAS.filter((c) => c.tam === 'G'));
  check(semP.sols.length === 1, 'a corda da PEQUENA é a isca (sem ela a resposta é a mesma): queimá-la junto passa do ponto (2 + 2 + 1 contra 4)');
}
{
  // o hábito da Balança do cap. 1: «o número é o peso»
  const pesoN = (p) => Number({ n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 }[p.nome]);
  let r = 0;
  for (const v of R0.conj.values()) for (const m of MASKS) for (const lado of ['esq', 'dir']) if (pesa(v.up, m, lado, PEDRAS, CORDAS, pesoN) === 0) r++;
  check(r === 0, `«o número é o peso» (UM 1, CINCO 5, TRÊS 3: ${PEDRAS.reduce((s, p) => s + pesoN(p), 0)} à esquerda; os dois CINCO que ficam já pesariam 10): nenhuma resposta (e as pedras mostram o contrário: a GRANDE e a PEQUENA se chamam UM)`);
  check(nomeia([], 'n2').length === 0 && nomeia([], 'n5').length === 2, '«PEGAR PEDRA DOIS» não é «pegar duas pedras»: o número depois da coisa é nome, e nenhuma pedra se chama DOIS; CINCO nomeia duas: a Casa não ergue nada');
  // o hábito da Lacuna antiga: escrever os nomes das GRANDES
  const gs = ler(['n5', 'n1', 'n5']).up;
  check(gs.length === 0, `o hábito antigo («os nomes das GRANDES»: CINCO, UM, CINCO): nada sobe`);
}
{
  // a leitura pelo desenho do glifo: GRANDE sem as laterais é QUATRO, PEQUENO sem as laterais é UM
  const sb = (id) => {
    const p = [...G[id].g.p].sort((a, b) => a - b).join(',');
    return LEX.find((w) => w.g && !w.g.F && !w.g.s && w.g.l.length === 0 && w.g.ring.length === 0 && [...w.g.p].sort((a, b) => a - b).join(',') === p)?.id;
  };
  const sol = SALA.solucao.casas;
  const semLat = sol.map((w) => (w === 'pequeno' ? sb('pequeno') : w));
  check(sb('pequeno') === 'n1' && ler(semLat).up.length === 0 && sb('grande') === 'n4' && !PEDRAS.some((p) => p.nome === 'n4'), `PEQUENO escrito sem as laterais é ${nm(sb('pequeno'))}: na 2ª casa, depois da TRÊS, UM ainda nomeia duas e a ordem não se cumpre (o erro de mão nunca ergue outra pedra); GRANDE sem elas é QUATRO, que ninguém se chama`);
  check(SALA.demo.velho === 'pequeno' && SALA.demo.partes.map((p) => p.join(' ')).join(' ▢ ') === 'pegar pedra ▢ conf', 'a demonstração: «PEGAR PEDRA [PEQUENO] CONFIRMADO», com uma pedra só, pequena e sem nome: lá PEQUENO vale (uma só); embaixo, com duas pequenas no prato, só depois de uma delas subir');
}

// ══ A LEITURA DO GIZ (o mesmo gizLer.js do jogo) ══
console.log('\nA Casa lê o giz (src/scene/gizLer.js): glifos escritos à mão numa casa lisa');
const H = SALA.frase.casa / 2 - 0.02;
// um risco do cursor: a onda da mão para o lado, e o giz do motor (chalk.ts, `add`): a cada quadro o cursor anda um tanto (a pressa da mão,
// de 0,5 a 7 cm por quadro); andou menos de 2 cm, espera; senão põe k = ⌊andado / 2 cm⌋ pontinhos iguais até ele (de 2 a 4 cm um do outro)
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
// a mão: o glifo do tamanho `esc` (1 = o do desenho do jogo, na casa), em qualquer lugar perto do meio; cada ponto um toque, um rabisco ou uma
// bolinha, fora do lugar até `jit` do passo da grade; as laterais e as ligações tremidas
function escreve(id, o) {
  const g = G[id].g;
  const out = [];
  const esc = o.esc[0] + rnd() * (o.esc[1] - o.esc[0]);
  const S = H * 0.47 * esc;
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
const MAOS = {
  'a mão de quem copia a pedra (do tamanho da casa, tremida)': { esc: [0.75, 1.05], off: 0.08, jit: 0.25, rab: 0.035, min: 0.995 },
  'a mão apressada (pequena, num canto, torta)': { esc: [0.55, 1.0], off: 0.12, jit: 0.35, rab: 0.035, min: 0.99 },
};
const NOMES = PEDRAS.map((p) => p.nome);
for (const [mao, o] of Object.entries(MAOS)) {
  const N = 1500;
  console.log(`  ${mao}, ${N} vezes cada:`);
  for (const id of ['n1', 'n2', 'n3', 'n4', 'n5']) {
    let ok = 0;
    let outro = 0;
    for (let k = 0; k < N; k++) {
      const r = lerGlifo(escreve(id, { ...o, espelho: k % 2 === 1 }), H, LEX).id;
      if (r === id) ok++;
      else if (r && NOMES.includes(r)) outro++;
    }
    const sol = SALA.solucao.casas.includes(id);
    check(ok / N >= (sol ? o.min : 0.98) && outro === 0, `${nm(id)}${sol ? ' (a resposta)' : ''}: lido certo em ${((100 * ok) / N).toFixed(1)}% (o resto, nada: a Casa apaga e ele escreve de novo); lido como o nome de OUTRA pedra: ${outro}${id === 'n2' || id === 'n3' ? '; metade espelhada, a outra diagonal, como num dado' : ''}`);
  }
  for (const id of ['grande', 'pequeno']) {
    let ok = 0;
    let nomeia = 0;
    for (let k = 0; k < N; k++) {
      const r = lerGlifo(escreve(id, o), H, LEX).id;
      if (r === id) ok++;
      else if (r && NOMES.includes(r)) nomeia++;
    }
    const sol = SALA.solucao.casas.includes(id);
    check(nomeia === 0 && (!sol || ok / N >= o.min), `${nm(id)} (com as laterais)${sol ? ' (a resposta)' : ''}: lido certo em ${((100 * ok) / N).toFixed(1)}% (o resto, nada: a Casa apaga e ele escreve de novo); nunca lido como o nome de uma pedra (${nomeia})`);
  }
}
{
  // os glifos com ligações (os verbos), os de moldura (coisas, ligações) e as marcas nunca são nome
  const naoNome = ['pegar', 'pedra', 'e', 'acender', 'igual', 'conf', 'boato', 'abrir', 'colocar', 'julgar', 'contar', 'escrever'];
  let lidos = 0;
  for (const id of naoNome) for (let k = 0; k < 400; k++) if (lerGlifo(escreve(id, MAOS['a mão apressada (pequena, num canto, torta)']), H, LEX).id) lidos++;
  check(lidos === 0, `${naoNome.length} glifos com ligações ou moldura de coisa (${naoNome.map(nm).join(', ')}), 400 vezes cada: nenhum vira palavra (${lidos})`);
}

// ══ A GEOMETRIA (o motor de verdade) ══
console.log('\nA geometria (arremesso de Fogo 8,5 m/s, g 16, a mão do motor; posicionar a 3,2 m; giz a 4,5 m; olho a 1,6 m; 200 linhas em 66° no celular)');
const FOGO = { speed: 8.5, g: 16, e: 0.5 };
const R = 0.22;
const EYE = 1.6;
const PLACE_RANGE = 3.2;
const CHALK_RANGE = 4.5;
const PX = (tam, dist) => ((tam / dist) * (180 / Math.PI) * 200) / 66;
const SL = SALA.sala;
const BA = SALA.balanca;
const FR = SALA.frase;
const PO = SALA.portico;
const ES = SALA.escada;
const panX = (lado) => BA.x + lado * BA.arm;
const FZ = BA.z + SALA.fila;
const T = SALA.tam;
const pos = SALA.pedras.map((p) => ({ x: panX(-1) + p.dx, z: FZ, ...T[p.tam], tam: p.tam, nome: p.nome }));
const box = (x0, x1, y0, y1, z0, z1) => ({ x0, x1, y0, y1, z0, z1 });
// o comprimento de uma parte da frase (inscription.ts: 124 px por símbolo, 96 px = `size`; o vão entre palavras = 0,55 × size)
const insW = (ws, size) => ws.length * 124 * (size / 96) + (ws.length - 1) * size * 0.55;
const FTOT = FR.partes.reduce((a, p) => a + insW(p, FR.size), 0) + (FR.partes.length - 1) * (FR.casa + 2 * FR.vao);
const casasX = (() => {
  const out = [];
  let s = -FTOT / 2;
  FR.partes.forEach((p, i) => {
    s += insW(p, FR.size);
    if (i < FR.partes.length - 1) {
      out.push(FR.x + s + FR.vao + FR.casa / 2);
      s += FR.casa + 2 * FR.vao;
    }
  });
  return out;
})();
const SOQ = { x: FR.x - FTOT / 2 + SALA.soquete.dx, y: SALA.soquete.y, z: FR.z + 0.03 + 0.2 };
const CORDAS_P = SALA.cordas.map((c) => ({ x: panX(1) + c.dx, z: FZ, y0: c.y, tam: c.tam, ...T[c.tam] }));
const ropeTop = PO.y;
const ropeEye = (c) => c.y0 + c.h + 0.09;
const Q = SALA.queima;
const BOXES = (() => {
  const X = BA.x;
  const Z = BA.z;
  const A = BA.arm;
  const PR = BA.panR;
  const PY = BA.panY;
  const UP = PY - 0.2;
  const LO = UP - 0.3;
  const STOP_H = LO - 0.04 - A * Math.sin(BA.thmax) - 0.004;
  const POST_TOP = BA.cartela - 0.17;
  const out = [
    box(X - 0.56, X + 0.56, 0, 0.06, Z - 0.44, Z + 0.44),
    box(X - 0.4, X + 0.4, 0, 0.14, Z - 0.31, Z + 0.31),
    box(X - 0.11, X + 0.11, 0, POST_TOP, Z - 0.11, Z + 0.11),
    box(X - 0.38, X + 0.38, POST_TOP, BA.cartela + 0.22, Z - 0.05, Z + 0.09),
    box(X - 0.03, X + 0.03, UP - 0.06, UP + 0.06, Z + 0.11, Z + 0.25),
    box(X - 0.115, X + 0.115, BA.cartela - 0.095, BA.cartela + 0.405, Z - 0.25, Z - 0.095),
  ];
  for (const sd of [-1, 1]) {
    out.push(box(X + sd * A - 0.11, X + sd * A + 0.11, 0, STOP_H, Z - 0.15, Z + 0.15));
    out.push(box(X + sd * A - PR, X + sd * A + PR, PY - 0.14, PY, Z - PR, Z + PR));
    out.push(box(X + sd * A - PR, X + sd * A + PR, PY, PY + 0.04, Z + PR - 0.03, Z + PR + 0.05));
  }
  for (const x of [PO.x0, PO.x1]) out.push(box(x - PO.poste / 2 - 0.08, x + PO.poste / 2 + 0.08, 0, PO.y + PO.h, FZ - PO.poste / 2 - 0.08, FZ + PO.poste / 2 + 0.08));
  out.push(box(PO.x0 - 0.22, PO.x1 + 0.22, PO.y, PO.y + PO.h, FZ - 0.15, FZ + 0.15));
  for (const p of pos) out.push(box(p.x - p.w / 2, p.x + p.w / 2, BA.panY, BA.panY + p.h, p.z - p.d / 2, p.z + p.d / 2));
  // a estela e o soquete
  const sx0 = FR.x - FTOT / 2 + SALA.soquete.dx - 0.35;
  const sx1 = FR.x + FTOT / 2 + 0.3;
  out.push(box(sx0 - 0.12, sx1 + 0.12, 0, 2.6, FR.z - 0.45, FR.z + 0.04));
  out.push(box(SOQ.x - 0.25, SOQ.x + 0.25, SOQ.y - 0.34, SOQ.y, FR.z, FR.z + 0.34));
  // o bloco da galeria
  out.push(box(SL.X0, SL.X1, 0, SL.GAL, SL.GZ, SL.Z1));
  return out;
})();
const d2box = (b, x, y, z) => (x - Math.min(b.x1, Math.max(b.x0, x))) ** 2 + (y - Math.min(b.y1, Math.max(b.y0, y))) ** 2 + (z - Math.min(b.z1, Math.max(b.z0, z))) ** 2;
function collide(b, P, Vv, e) {
  const cx0 = Math.min(b.x1, Math.max(b.x0, P[0]));
  const cy0 = Math.min(b.y1, Math.max(b.y0, P[1]));
  const cz0 = Math.min(b.z1, Math.max(b.z0, P[2]));
  let nx = P[0] - cx0;
  let ny = P[1] - cy0;
  let nz = P[2] - cz0;
  const dd = nx * nx + ny * ny + nz * nz;
  if (dd >= R * R) return;
  let pen;
  if (dd > 1e-10) {
    const d = Math.sqrt(dd);
    nx /= d;
    ny /= d;
    nz /= d;
    pen = R - d;
  } else {
    const o = [[P[0] - b.x0, -1, 0, 0], [b.x1 - P[0], 1, 0, 0], [P[1] - b.y0, 0, -1, 0], [b.y1 - P[1], 0, 1, 0], [P[2] - b.z0, 0, 0, -1], [b.z1 - P[2], 0, 0, 1]].sort((u, v) => u[0] - v[0])[0];
    [, nx, ny, nz] = o;
    pen = o[0] + R;
  }
  P[0] += nx * pen;
  P[1] += ny * pen;
  P[2] += nz * pen;
  const vn = Vv[0] * nx + Vv[1] * ny + Vv[2] * nz;
  if (vn < 0) {
    Vv[0] -= (1 + e) * vn * nx;
    Vv[1] -= (1 + e) * vn * ny;
    Vv[2] -= (1 + e) * vn * nz;
  }
}
// a zona do Fogo numa corda (a de c2lacuna.ts, `ropeZone`): a pedra pendurada, ou a corda acima dela
const naCordaDe = (c, x, y, z) => {
  if (Math.abs(x - c.x) < c.w / 2 + Q.folga + R * 0.5 && Math.abs(z - c.z) < c.d / 2 + Q.folga + R * 0.5 && y > c.y0 - Q.folga - R * 0.5 && y < c.y0 + c.h + Q.folga + R * 0.5) return true;
  return y > ropeEye(c) && y < ropeTop && Math.hypot(x - c.x, z - c.z) < Q.corda + R;
};
// o toque na corda k: 1 se é ela; -1 se o dado encostou ANTES na outra (queimaria a outra: falha)
const naCorda = (k) => (x, y, z) => {
  for (let j = 0; j < CORDAS_P.length; j++) if (naCordaDe(CORDAS_P[j], x, y, z)) return j === k ? 1 : -1;
  return 0;
};
// a frase inteira, do soquete ao fim, é o alvo do Fogo (a de c2lacuna.ts, `naFrase`): encostar em qualquer parte dela a acende
const ZF_ = { u0: -FTOT / 2 + SALA.soquete.dx - 0.3, u1: FTOT / 2 + 0.1, y0: Math.min(SALA.soquete.y - 0.2, FR.y - FR.casa / 2 - 0.1), y1: FR.y + FR.casa / 2 + 0.1, z: FR.z + 0.03 };
const naFrase = (x, y, z) => {
  const u = x - FR.x;
  const nd = z - ZF_.z;
  return u > ZF_.u0 - R * 0.5 && u < ZF_.u1 + R * 0.5 && y > ZF_.y0 - R * 0.5 && y < ZF_.y1 + R * 0.5 && nd > -0.1 && nd < 0.12 + R;
};
// um arremesso de Fogo do olho (ex, ez), com a mira no alvo `c` (o fireAim da sala: o meio da pedra da corda, ou o soquete), a mão do motor,
// o arco baixo (arcTo), a ajuda de mira (fireNear: 0,5 m no PC, 0,75 no celular), passos de 1/120 s, o quique nas caixas; `zona` = o toque
function voaFogo(ex, ez, c, zona, assist = 0.5) {
  const ey = EYE;
  const dx = c.x - ex;
  const dy = c.y - ey;
  const dz = c.z - ez;
  const L = Math.hypot(dx, dy, dz);
  const fx = dx / L;
  const fz = dz / L;
  const hl = Math.hypot(fx, fz) || 1;
  const rx = -fz / hl;
  const rz = fx / hl;
  let hx = ex + 0.6 * fx + 0.3 * rx;
  let hy = ey - 0.26;
  let hz = ez + 0.6 * fz + 0.3 * rz;
  {
    let free = 0;
    for (let k = 1; k <= 12; k++) {
      const u = k / 12;
      if (BOXES.some((b) => d2box(b, ex + (hx - ex) * u, ey + (hy - ey) * u, ez + (hz - ez) * u) < R * R)) break;
      free = u;
    }
    if (free < 1) {
      hx = ex + (hx - ex) * free;
      hy = ey + (hy - ey) * free;
      hz = ez + (hz - ez) * free;
    }
  }
  const X = Math.hypot(c.x - hx, c.z - hz);
  if (X < 0.05) return false;
  const v2 = FOGO.speed ** 2;
  const g = FOGO.g;
  const disc = v2 * v2 - g * (g * X * X + 2 * (c.y - hy) * v2);
  if (disc < 0) return false;
  const th = Math.atan((v2 - Math.sqrt(disc)) / (g * X));
  const vh = FOGO.speed * Math.cos(th);
  const P = [hx, hy, hz];
  const Vv = [((c.x - hx) / X) * vh, FOGO.speed * Math.sin(th), ((c.z - hz) / X) * vh];
  const dt = 1 / 120;
  for (let i = 0; i < 480; i++) {
    if (i % 2 === 0) {
      const nx = c.x - P[0];
      const ny = c.y - P[1];
      const nz = c.z - P[2];
      const nd = Math.hypot(nx, ny, nz);
      if (nd < assist && nd > 0.02 && nx * Vv[0] + ny * Vv[1] + nz * Vv[2] > 0) {
        const sp = Math.max(5, Math.hypot(Vv[0], Vv[1], Vv[2])) / nd;
        const k = 1 - Math.exp(-2 * dt * 14);
        Vv[0] += (nx * sp - Vv[0]) * k;
        Vv[1] += (ny * sp - Vv[1]) * k;
        Vv[2] += (nz * sp - Vv[2]) * k;
      }
    }
    Vv[1] -= g * dt;
    P[0] += Vv[0] * dt;
    P[1] += Vv[1] * dt;
    P[2] += Vv[2] * dt;
    if (P[1] < R) {
      P[1] = R;
      if (Vv[1] < 0) Vv[1] = -Vv[1] * FOGO.e;
      Vv[0] *= 0.98;
      Vv[2] *= 0.98;
    }
    if (P[1] > SL.TETO - R) {
      P[1] = SL.TETO - R;
      if (Vv[1] > 0) Vv[1] = -Vv[1] * FOGO.e;
    }
    if (P[0] < SL.X0 + R) {
      P[0] = SL.X0 + R;
      Vv[0] = Math.abs(Vv[0]) * FOGO.e;
    } else if (P[0] > SL.X1 - R) {
      P[0] = SL.X1 - R;
      Vv[0] = -Math.abs(Vv[0]) * FOGO.e;
    }
    if (P[2] < SL.Z0 + R) {
      P[2] = SL.Z0 + R;
      Vv[2] = Math.abs(Vv[2]) * FOGO.e;
    } else if (P[2] > SL.Z1 - R) {
      P[2] = SL.Z1 - R;
      Vv[2] = -Math.abs(Vv[2]) * FOGO.e;
    }
    const zz = zona(P[0], P[1], P[2]);
    if (zz === true || zz === 1) return true;
    if (zz === -1) return false;
    for (const b of BOXES) collide(b, P, Vv, FOGO.e);
    if (P[1] <= R + 0.01 && Math.hypot(Vv[0], Vv[1], Vv[2]) < 0.45) return false;
  }
  return false;
}
// (1) as pedras cabem no prato atrás, em fila, e o dado na frente; a da corda e o dado cabem no da direita
{
  const PR = BA.panR;
  let ok = true;
  for (const p of pos) {
    const cx = Math.abs(p.x - panX(-1)) + p.w / 2;
    const cz = Math.abs(SALA.fila) + p.d / 2;
    if (Math.hypot(cx, cz) > PR - 0.03) ok = false;
  }
  const gap = Math.min(...pos.slice(1).map((p, i) => p.x - p.w / 2 - (pos[i].x + pos[i].w / 2)));
  check(ok && gap >= 0.08, `as ${pos.length} pedras cabem atrás, em fila, no prato da esquerda (raio ${PR} m), com ${(gap * 100).toFixed(0)} cm entre elas (o gancho de cada uma fica em cima dela)`);
  const frente = SALA.dado_z - R - (Math.abs(SALA.fila) > 0 ? SALA.fila + Math.max(...Object.values(T).map((t) => t.d)) / 2 : 0);
  check(Math.hypot(R, SALA.dado_z + R) < PR - 0.03 && frente > 0.15, `o dado (44 cm) cabe na frente, em z ${SALA.dado_z} do centro do prato, a ${(frente * 100).toFixed(0)} cm das pedras (e das caídas, à direita)`);
  // as duas pedras das cordas: cabem atrás no prato da direita, caídas, sem se tocar; as zonas de Fogo delas não se encostam (a mira escolhe uma)
  const cabe = CORDAS_P.every((c) => Math.hypot(Math.abs(c.x - panX(1)) + c.w / 2, Math.abs(SALA.fila) + c.d / 2) < PR - 0.03);
  const [c0, c1] = [...CORDAS_P].sort((a, b) => a.x - b.x);
  const vao = c1.x - c1.w / 2 - (c0.x + c0.w / 2);
  const zonas = c1.x - (c1.w / 2 + Q.folga + R * 0.5) - (c0.x + c0.w / 2 + Q.folga + R * 0.5);
  check(cabe && vao >= 0.3 && zonas > 0.05, `as pedras das cordas (${CORDAS_P.map((c) => (c.tam === 'G' ? 'GRANDE' : 'PEQUENA')).join(' e ')}) caem atrás no prato da direita, a ${(vao * 100).toFixed(0)} cm uma da outra; as zonas de Fogo delas ficam ${(zonas * 100).toFixed(0)} cm separadas (o dado que queima uma não encosta na outra)`);
  check(BA.arm - PR >= 0.5, `entre os pratos sobram ${(2 * (BA.arm - PR)).toFixed(2)} m para o poste e a cartela (76 cm)`);
  check(PO.x0 + PO.poste / 2 + 0.08 < panX(-1) - PR - 0.1 && PO.x1 - PO.poste / 2 - 0.08 > panX(1) + PR + 0.1, 'os postes do pórtico ficam fora dos pratos (a balança anda livre)');
}
// (2) os ganchos: parados, acima dos olhais com folga mesmo com o prato no alto do curso; com a pedra erguida, abaixo da viga
{
  const curso = BA.arm * Math.sin(BA.thmax);
  const folga = SALA.gancho.folga - curso;
  check(folga >= 0.05, `o gancho parado fica ${SALA.gancho.folga} m acima do olhal; com o prato da esquerda no alto do curso (${(curso * 100).toFixed(0)} cm) sobram ${(folga * 100).toFixed(0)} cm: ninguém pega uma pedra sem a ordem`);
  check(SALA.gancho.sobe + 0.16 < PO.y, `erguido, o gancho fica a ${(PO.y - SALA.gancho.sobe).toFixed(2)} m da viga`);
}
// (3) o que se lê de onde
const RD = SALA.leitura;
{
  const ds = pos.map((p) => Math.hypot(p.x - RD[0], BA.panY + p.h * 0.55 - EYE, p.z + p.d / 2 - RD[1]));
  const pxs = pos.map((p, i) => PX(T[p.tam].nome, ds[i]));
  check(Math.min(...pxs) >= 8, `os nomes nas pedras, do lugar de leitura (${RD.join(', ')}): ${Math.min(...pxs).toFixed(1)} px no celular no pior (a ${Math.max(...ds).toFixed(2)} m; o mínimo é 8)`);
  const dF = Math.hypot(Math.max(Math.abs(FR.x - FTOT / 2 - RD[0]), Math.abs(FR.x + FTOT / 2 - RD[0])), FR.y - EYE, FR.z - RD[1]);
  check(PX(FR.size, dF) >= 8, `a frase, do mesmo lugar: ${PX(FR.size, dF).toFixed(1)} px no celular na ponta mais longe (a ${dF.toFixed(2)} m)`);
  // a linha do olho até a frase passa por cima das pedras paradas e da cartela, e por baixo das pedras erguidas
  const dist = RD[1] - FR.z;
  const at = (zz, y) => EYE + ((y - EYE) * (RD[1] - zz)) / dist;
  const baixo = FR.y - FR.casa / 2;
  const alto = FR.y + FR.casa / 2;
  const topoParado = BA.panY + Math.max(...Object.values(T).map((t) => t.h)) + SALA.olhal + 0.06;
  const passa = Math.min(at(FZ, baixo) - topoParado, at(BA.z, baixo) - (BA.cartela + 0.22));
  const erguida = Math.min(...pos.map((p) => SALA.gancho.sobe - SALA.olhal - p.h));
  const sob = erguida - at(FZ, alto);
  check(passa > 0.03 && sob > 0.05, `a frase se lê inteira dali, com as pedras paradas ou erguidas: a linha mais baixa passa ${passa.toFixed(2)} m acima dos olhais e da cartela, a mais alta ${sob.toFixed(2)} m abaixo da pedra erguida mais baixa (${erguida.toFixed(2)} m); só os ganchos parados e as correntes finas cruzam a vista`);
  check(FR.y - FR.casa / 2 >= 1.3 && FR.y + FR.casa / 2 <= 2.0, `a frase entre 1,3 e 2,0 m (as casas de ${(FR.y - FR.casa / 2).toFixed(2)} a ${(FR.y + FR.casa / 2).toFixed(2)})`);
}
// (4) o giz: a faixa entre os pratos e a estela; de pé nela, as duas casas ficam perto
{
  const zMin = FR.z + 0.15 + 0.3;
  const zMax = BA.z - BA.panR - 0.05 - 0.3;
  check(zMax - zMin >= 0.4, `atrás da balança, na frente da estela, uma faixa de ${(zMax - zMin + 0.6).toFixed(2)} m por onde se anda (o corpo do jogador ocupa 0,6)`);
  const zc = (zMin + zMax) / 2;
  const dc = casasX.map((x) => Math.hypot(0, FR.y - EYE, FR.z + 0.03 - zc));
  check(dc.every((d) => d < 1.6), `de pé na faixa, na frente de cada casa, o giz alcança: ${dc.map((d) => d.toFixed(2)).join(' e ')} m (o giz risca até ${CHALK_RANGE})`);
  const dLeitura = casasX.map((x) => Math.hypot(x - RD[0], FR.y - EYE, FR.z - RD[1]));
  check(dLeitura.every((d) => d > CHALK_RANGE), `do lugar de leitura, na frente da balança, as casas ficam a ${dLeitura.map((d) => d.toFixed(1)).join(' e ')} m: escreve-se de perto, atrás dela`);
  check(FR.casa >= 2.0 * FR.size, `as casas lisas (${FR.casa} m) têm ${(FR.casa / (FR.size * 1.29)).toFixed(1)} vezes a largura de uma palavra talhada: o giz do motor (quadrados de 4,2 cm) cabe num glifo de pontos`);
}
// (5) posicionar: o dado de Peso no prato da direita, de pé na frente dele; o dado de Fogo no soquete, de pé na faixa
{
  const zf = BA.z + BA.panR + 0.08 + 0.3;
  const ds = [-1, 1].map((sd) => Math.hypot(0, zf - (BA.z + SALA.dado_z), EYE - (BA.panY + R)));
  check(ds.every((d) => d < PLACE_RANGE), `posicionar num prato, de pé na frente dele: ${ds.map((d) => d.toFixed(2)).join(' e ')} m de mira (menos de ${PLACE_RANGE})`);
  const ss = Math.hypot(0.3, EYE - SOQ.y, (FR.z + 0.45) - SOQ.z);
  check(ss < PLACE_RANGE, `o soquete, de pé na faixa ao lado dele: ${ss.toFixed(2)} m de mira`);
}
// (6) o Fogo, com arremessos do motor: de onde se queima a corda (uma grade de 25 cm na frente da balança) e de onde se acende a frase
{
  const t0 = Date.now();
  const ZF = BA.z + BA.panR + 0.08 + 0.3;
  const CELLS = [];
  for (let x = SL.X0 + 0.5; x <= ES.x0 - 0.5; x += 0.25) for (let z = ZF; z <= SL.GZ - 0.4; z += 0.25) CELLS.push([+x.toFixed(2), +z.toFixed(2)]);
  CORDAS_P.forEach((c, k) => {
    const alvoC = { x: c.x, y: c.y0 + c.h / 2, z: c.z };
    const pc = CELLS.filter(([x, z]) => voaFogo(x, z, alvoC, naCorda(k)));
    const cel = CELLS.filter(([x, z]) => voaFogo(x, z, alvoC, naCorda(k), 0.75)).length;
    check(pc.length >= 60 && voaFogo(RD[0], RD[1], alvoC, naCorda(k)), `a corda da ${c.tam === 'G' ? 'GRANDE' : 'PEQUENA'}: queima de ${pc.length} de ${CELLS.length} lugares na frente da balança, sem encostar antes na outra (no celular, com a ajuda de 0,75 m, ${cel}); do lugar de leitura, sim`);
  });
  // a frase: mirando no meio dela (o arremesso vai aonde se mira, um palmo na frente da pedra), da frente da balança e da faixa atrás dela
  const alvoF = { x: FR.x, y: FR.y, z: ZF_.z + 0.12 };
  const pf = CELLS.filter(([x, z]) => voaFogo(x, z, alvoF, naFrase));
  const lane = [];
  for (let x = SOQ.x - 1; x <= FR.x + FTOT / 2; x += 0.25) lane.push([+x.toFixed(2), +((FR.z + 0.15 + 0.3 + BA.z - BA.panR - 0.35) / 2).toFixed(2)]);
  const pl = lane.filter(([x, z]) => voaFogo(x, z, { x: Math.max(FR.x - FTOT / 2, Math.min(FR.x + FTOT / 2, x)), y: FR.y, z: ZF_.z + 0.12 }, naFrase));
  check(pl.length >= lane.length * 0.9, `a frase (o Fogo que encosta em qualquer parte dela a acende, como no capítulo 1): da faixa atrás da balança, onde se escreve, mirando na frente de si, acende de ${pl.length} de ${lane.length} lugares; e posicionando no soquete`);
  console.log(`    (da frente da balança, a 5 m, o arco baixo bate na cartela, nas pedras ou no pórtico: só ${pf.length} de ${CELLS.length} lugares; acende-se de perto, de onde se escreveu)`);
  console.log(`    (${CELLS.length * (2 * CORDAS_P.length + 1) + lane.length} arremessos simulados em ${((Date.now() - t0) / 1000).toFixed(1)} s)`);
}
// (7) a galeria e a escada: da entrada se vê o puzzle de cima; a escada não é íngreme demais; a demonstração fica no caminho
{
  const run = ES.zTop - ES.zPe;
  const ang = (Math.atan2(SL.GAL, run) * 180) / Math.PI;
  check(ang <= 32 && ES.n >= 28, `a escada desce ${SL.GAL} m em ${run.toFixed(1)} m (${ang.toFixed(0)}°, ${ES.n} degraus de ${((SL.GAL / ES.n) * 100).toFixed(0)} cm)`);
  // de pé no parapeito da galeria (o corpo a 0,3 m dele), por cima da capa (0,95 m e a capa): o que se vê lá embaixo
  const olhoZ = SL.GZ + 0.26 + 0.3;
  const capa = 1.03;
  const abaixo = (y, z) => (Math.atan2(SL.GAL + EYE - y, olhoZ - z) * 180) / Math.PI;
  const borda = (Math.atan2(EYE - capa, olhoZ - SL.GZ) * 180) / Math.PI;
  const alvos = [['as pedras', BA.panY + 0.38, FZ], ['o lugar do dado', BA.panY, BA.z + SALA.dado_z], ['as cordas', Math.min(...SALA.cordas.map((c) => c.y)), FZ], ['a frase', FR.y, FR.z]];
  check(alvos.every(([, y, z]) => abaixo(y, z) < borda - 1), `do parapeito da galeria, por cima da capa (a borda a ${borda.toFixed(0)}° abaixo do olho), o puzzle inteiro se vê de cima: ${alvos.map(([n, y, z]) => `${n} a ${abaixo(y, z).toFixed(0)}°`).join(', ')}`);
  const DM = SALA.demo;
  const dDemo = Math.hypot(DM.x - (ES.x0 + ES.x1) / 2, DM.z - (SL.GZ + 0.5));
  check(dDemo < 3, `a demonstração fica a ${dDemo.toFixed(1)} m do alto da escada, de frente para quem anda da entrada até ela`);
}


console.log('\nA sorte e a força bruta (L1: p1 ≤ 1 em 1000; o testador ideal ≥ 5 vezes o pensar)');
const T_PENSAR = 15 * 60; // (um jogador bom que fez tudo antes: ler as pedras, a conta, ficar preso no UM e no PEQUENO, a ideia, escrever e acender)
{
  // o custo de uma tentativa: a montagem inteira (a L3 apaga o giz e repõe tudo a cada erro): trocar de mão e escrever cada glifo, acender (o
  // arremesso, a cena do dado, a luz correndo parte por parte, os ganchos), cada corda (arremesso, a cena, a queima, a queda), o dado de Peso no
  // prato, a leitura, a recusa no escuro e a volta
  const segFrase = 1.2 + 0.3 + 0.8 * (NC + 1) + SALA.tempo.casa * NC + 1.6;
  const segCorda = 1.2 + 0.3 + SALA.tempo.corda + 0.45;
  const segJ = 1.5 + SALA.tempo.leitura + SALA.tempo.pesa + 2.5 + 3;
  const custo = (ws, m) => 1 + 4 * ws.filter((w) => w).length + segFrase + segCorda * cordasDe(m).length + segJ;
  let cs = 0;
  for (const ws of WR) for (const m of MASKS) cs += custo(ws, m);
  const cMed = cs / (WR.length * MASKS.length);
  const cSol = custo(SALA.solucao.casas, S0.m);
  const p1 = solW / N;
  check(p1 <= 1 / 1000, `p1 (uma tentativa ao acaso entre as que a Casa julga): 1 em ${fmt(1 / p1)}; montar a resposta custa ~${Math.round(cSol)} s (três glifos, a frase, uma corda, o julgamento), uma tentativa qualquer ~${Math.round(cMed)} s`);
  console.log(`    T acaso: ${hm((((N + 1) / (solW + 1)) * cMed))} (~${fmt((N + 1) / (solW + 1))} tentativas, cada uma com o escuro, o giz apagado e a sala de volta ao começo)`);
  // T ideal: quem NÃO LÊ (não sabe como a Casa lê) e sabe a mecânica: acender é de graça e diz só se a ordem se cumpriu (tudo sobe, ou nada); a
  // frase tem de estar inteira (sem casa vazia). Ele escreve as palavras que a Casa lê, ao acaso sem repetir, até a ordem se cumprir; depois, a
  // conta (sabe a física: uma tentativa)
  const segAcende = 1 + 4 * NC + segFrase; // (trocar de mão, os glifos, acender: a recusa apaga o giz de todas as casas)
  const cheias = WR.filter((ws) => ws.every((w) => w));
  const kC = cheias.filter((ws) => plano(ws)).length;
  const tIdeal = ((cheias.length + 1) / (kC + 1)) * segAcende + cSol;
  check(kC === 1 && tIdeal >= 5 * T_PENSAR, `T ideal (não lê, sabe a mecânica, usa toda resposta: acender de graça diz «cumpriu» ou «não»): ${fmt(cheias.length)} escritas inteiras, ${kC} se cumpre; ~${fmt((cheias.length + 1) / (kC + 1))} acendimentos de ~${Math.round(segAcende)} s e a conta, ${hm(tIdeal)} (${(tIdeal / T_PENSAR).toFixed(1).replace('.', ',')} vezes o pensar de ~${T_PENSAR / 60} min)`);
  const ALF = [...new Set(PEDRAS.map((p) => p.nome)), 'grande', 'pequeno'];
  const WA = [...palavras(ALF, NC)];
  const kA = WA.filter((ws) => plano(ws)).length;
  // o andarilho cego: ações ao acaso (escrever ou apagar uma casa, acender, queimar uma corda que pende, pôr o dado num prato); o dado no prato é o
  // julgamento; errado, tudo volta (e o giz sai)
  {
    let s3 = 9091;
    const r3 = () => ((s3 = (s3 * 16807) % 2147483647) / 2147483647);
    const RUN = 2_000_000;
    let tempo = 0;
    let acertos = 0;
    let casas = Array(NC).fill(null);
    let up = [];
    let mask = 0;
    for (let j = 0; j < RUN; ) {
      const a = r3();
      if (a < 0.45) {
        casas[Math.floor(r3() * NC)] = ESCRITAS[Math.floor(r3() * ESCRITAS.length)];
        up = []; // (mudar o giz com a frase acesa a apaga: as pedras voltam)
        tempo += 4;
      } else if (a < 0.65) {
        up = ler(casas).up;
        tempo += segFrase;
      } else if (a < 0.8) {
        const k = Math.floor(r3() * CORDAS.length);
        if (!((mask >> k) & 1)) {
          mask |= 1 << k;
          tempo += segCorda;
        }
      } else {
        j++;
        const lado = r3() < 0.5 ? 'esq' : 'dir';
        tempo += segJ;
        if (pesa(up, mask, lado) === 0) acertos++;
        casas = Array(NC).fill(null);
        up = [];
        mask = 0;
      }
    }
    check(acertos === 0 || tempo / acertos >= 5 * T_PENSAR, `o andarilho cego (ações ao acaso, ${fmt(RUN)} julgamentos): ${acertos} acertos, ${acertos ? `${hm(tempo / acertos)} por acerto` : `nenhum em ${hm(tempo)}`}`);
  }
  // os elos fracos (quem pensou pela metade)
  console.log(`    o elo mais fraco: quem copia as ${ALF.length} palavras que vê (${ALF.map(nm).join(', ')}) e acende de graça, ao acaso sem repetir: ${fmt(WA.length)} escritas, ${kA} se cumpre, ~${fmt((WA.length + 1) / (kA + 1))} acendimentos, ${hm(((WA.length + 1) / (kA + 1)) * segAcende + cSol)} (${((((WA.length + 1) / (kA + 1)) * segAcende + cSol) / T_PENSAR).toFixed(1).replace('.', ',')} vezes o pensar)`);
  console.log('    acender casa por casa não ensina nada: a ordem só se cumpre inteira (uma casa vazia recusa) e a recusa apaga o giz de todas as casas, sem dizer qual');
  console.log(`    quem entendeu a ordem e não faz a conta (as ${MASKS.length} escolhas de cordas × os dois pratos): ~${((MASKS.length * 2 + 1) / 2).toFixed(1).replace('.', ',')} tentativas, ${hm(((MASKS.length * 2 + 1) / 2) * cSol)}`);
  console.log('    quem faz a conta e não vê a ideia (a leitura antiga): preso, nada a chutar (com ela nenhuma ordem de três casas se cumpre)');
}

console.log('\nA régua (docs/DIFICULDADE.md)');
{
  const I = 3; // caem «a palavra que nomeia duas nunca vale» (o PEQUENO depois da TRÊS) e «um nome repetido nunca vale» (o UM depois da pequena UM); e os dois CINCO, que nada separa, ficam
  const O = 2; // o objetivo se lê (IGUAL), o como não: toda pedra parece pedir o nome dela, e os nomes repetidos parecem proibidos
  const M = 2; // o que a Casa pega (o Peso nos ganchos) muda o que a palavra seguinte nomeia (o giz); o Fogo duas vezes (a frase e a corda certa)
  const Inf = 1; // tudo na sala; o sentido de cada casa depende do estado na hora da leitura
  const F = 3;
  const nota = I + O + M + Inf + F;
  check(nota >= 10 && I >= 2 && O >= 2 && M >= 2 && F === 3, `I ${I} · O ${O} · M ${M} · Inf ${Inf} · F ${F} = ${nota}: faixa 3`);
}
console.log(fail ? '\nFALHOU' : '\nOK: A Lacuna tem uma resposta só, montada por uma escrita só: TRÊS, PEQUENO, UM, nessa ordem (a Casa cumpre a ordem inteira, casa por casa, e a pedra pega não responde mais); a corda da GRANDE e o dado na direita; os dois CINCO ficam.');
process.exit(fail ? 1 : 0);
