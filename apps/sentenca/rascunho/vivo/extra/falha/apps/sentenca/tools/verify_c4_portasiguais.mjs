// Verifica «PORTAS IGUAIS» (capítulo 4, s11; A CONVERSA PELO GIZ + A TROCA: o giz fica, a pedra vai; docs/cap4/puzzles.md §11; docs/cap4/planta.md
// §4 e §7). O verificador lê o bloco SALA da sala (src/scene/rooms/c4portasiguais.ts) e a regra de src/scene/portasLeitura.js, a MESMA da sala.
// Prova:
//   1. a planta e o lugar: a caixa (14 × 18), a entrada (oeste, 1 m acima) e a saída (norte), as quatro casas, as placas ao alcance, o marco;
//   2. as palavras: tudo o que se pede já foi ensinado (NOME, PORTA, IGUAL, CONFIRMADO); as cinco talhadas trocam entre si (a mesma família);
//   3. a sala como jogo: o que os ecos respondem no começo; de quais palavras talhadas se pode perguntar PORTA e NOME; em que porta cada palavra
//      cabe (o giz só acrescenta); a resposta única; o caminho mais curto, passando pela pergunta; ninguém preso; ninguém aponta a porta mais perto;
//   4. as pistas necessárias e as armadilhas; 5. a sorte e o custo de testar (L1, L3); 6. a régua.
// Uso: node tools/verify_c4_portasiguais.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';
import { portasLeitura } from '../src/scene/portasLeitura.js'; // (a regra: a MESMA da sala, rooms/c4portasiguais.ts)

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4portasiguais', 'c4portasiguais.ts');
console.log(`(o bloco SALA de ${fonte}; a regra de src/scene/portasLeitura.js)`);
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const FAM = Object.fromEntries(LEX.map((w) => [w.id, w.fam]));
const PT = Object.fromEntries(LEX.map((w) => [w.id, w.pt.split(' ')[0].toUpperCase()]));
const nome = (w) => PT[w] ?? w;
const R = portasLeitura(SALA, { lex: LEX });
const { X0, X1, Z0, Z1 } = SALA.caixa;
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(s > 36e4 ? 0 : 1)} h` : `${Math.round(s / 60)} min`);
const fmt = (n) => n.toLocaleString('pt-BR');
const grade = (p) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => (p.includes(r * 3 + c) ? '●' : '·')).join('')).join(' / ');
const sub = (a, b) => a.every((x) => b.includes(x));
const PAL = Object.values(SALA.inicio);
const MOR = SALA.moradores;

// ══ 1. A PLANTA E O LUGAR ══
console.log('1. A planta e o lugar');
{
  check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m, o chão a ${SALA.planta.nivel} m`);
  const P = plantaSala('11');
  const [ox, oy] = SALA.mundo.origem;
  check([ox + X0, oy + Z0, ox + X1, oy + Z1].every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === 'W' && ent.z === SALA.mundo.entrada.z && P.ext.lado === 'N' && sai.x === SALA.mundo.saida.x, `entra-se pela parede oeste (z ${ent.z}, da praça da s10) e sai-se pela norte (x ${sai.x}, para a s12)`);
  const dentro = ([x, z], [a, b, c, d]) => x > a && x < c && z > b && z < d;
  const livre = (p) => SALA.casas.every((h) => !dentro(p, h.rect)) && p[0] > X0 && p[0] < X1 && p[1] > Z0 && p[1] < Z1;
  check(SALA.portas.length === 4 && SALA.portas.every((p) => p.placa[1] === 1.5 && Math.abs(p.placa[2] - p.z) < 1.4), 'as quatro portas são iguais, cada uma com a placa ao lado, a 1,5 m do chão (de pé, a um braço): o giz e o toque são fáceis');
  check(Object.values(MOR).every((m) => livre(m.p)) && livre(SALA.marco.p), 'os quatro moradores e o marco ficam na rua, fora das casas');
  // quem aponta o quê: ninguém na rua está na frente da própria porta, e as direções não se confundem
  const portaXZ = Object.fromEntries(SALA.portas.map((p) => [p.id, [p.placa[0], p.z]]));
  for (const [k, m] of Object.entries(MOR)) {
    const ds = SALA.portas.map((p) => [p.id, d2(m.p, portaXZ[p.id])]).sort((a, b) => a[1] - b[1]);
    const ang = (q) => Math.atan2(q[0] - m.p[0], q[1] - m.p[1]);
    const sep = Math.min(...SALA.portas.filter((p) => p.id !== m.porta).map((p) => Math.abs(Math.atan2(Math.sin(ang(portaXZ[p.id]) - ang(portaXZ[m.porta])), Math.cos(ang(portaXZ[p.id]) - ang(portaXZ[m.porta]))))));
    const emCasa = SALA.portas.find((p) => p.id === m.porta).aberta;
    check(emCasa ? ds[0][0] === m.porta : ds[0][0] !== m.porta, `${k} mora na ${m.porta}${emCasa ? ' e está em casa (a porta aberta, a luz acesa, ele no batente)' : `; a porta mais perto dele é outra (${ds[0][0]}): «mora na mais perto» erra`}`);
    if (!emCasa) check(sep > 0.35, `  o braço de ${k} não deixa dúvida: a outra porta mais próxima na direção dele fica a ${Math.round((sep * 180) / Math.PI)}°`);
  }
}

// ══ 2. AS PALAVRAS ══
console.log('\n2. As palavras');
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
{
  const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
  const lista = (arq, nomeL, extra = {}) => {
    const src = readFileSync(new URL(arq, import.meta.url), 'utf8');
    const a = src.indexOf(`const ${nomeL} = [`);
    const b = src.indexOf('\n];', a);
    return new Function('m', ...Object.keys(extra), `return ${src.slice(a + `const ${nomeL} = `.length, b + 2)};`)(m, ...Object.values(extra));
  };
  const NUM = (...n) => n.map((x) => `n${x}`);
  const salas = [...lista('./verify_vocabulario.mjs', 'CAP1'), ...lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM }), ...lista('./verify_c3_vocabulario.mjs', 'CAP3', { NUM })];
  const fortes = new Set();
  for (const s of salas) for (const x of s.mostra) if (FORTES.has(x.canal)) fortes.add(x.w);
  const pede = [...new Set([...SALA.verga.frase, SALA.perguntas.nome, SALA.perguntas.porta])];
  const falta = pede.filter((w) => !fortes.has(w));
  check(!falta.length, `o que a sala pede para ler já foi ensinado por canal forte: ${pede.map(nome).join(', ')}${falta.length ? ` (FALTA: ${falta})` : ''}`);
  check(PAL.length === 5 && new Set(PAL).size === 5 && PAL.every((w) => FAM[w] === 'coisa'), `as cinco palavras talhadas são da mesma família (as coisas, a moldura fechada) e trocam entre si: ${PAL.map((w) => `${nome(w)} ${grade(R.PTS(w))}`).join(' · ')}`);
  check(PAL.every((w) => { const g = LEX.find((x) => x.id === w).g; return !g.ring.length && !g.s; }), 'nenhuma das cinco tem anel nem símbolo pequeno: os pontos se leem sem dúvida');
  note(`a verga: «${SALA.verga.frase.map(nome).join(' ')}»: diz o que a Casa quer (a porta igual ao nome), não de quem, nem como`);
}

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo');
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
const ARR = perms(PAL).map((p) => Object.fromEntries(R.LUGARES.map((l, i) => [l, p[i]])));
const velho = Object.fromEntries(SALA.portas.map((p) => [p.id, p.giz_velho]));
const dono = (p) => R.NM[R.morador[p]];
// uma palavra (e o giz velho) CABE numa porta se os pontos dela estão todos no nome do dono: o giz só acrescenta, ninguém apaga a pedra
const cabe = (w, p) => sub([...R.PTS(w), ...velho[p]], dono(p));
const certa = (a) => R.PORTAS.every((p) => cabe(a[p], p));
const CERTAS = ARR.filter(certa);
const dist = new Map();
{
  for (const [k, m] of Object.entries(MOR)) note(`${k} (${m.porta}): ${grade(m.nome)}`);
  const nomes = Object.values(R.NM).map(R.S);
  check(new Set(nomes).size === 4 && !nomes.includes(R.NOME) && !nomes.includes(R.PORTA), 'os quatro nomes são diferentes entre si, de NOME e de PORTA');
  const lexPts = new Set(LEX.filter((w) => w.g).map((w) => R.S([...R.PTS(w.id), ...(w.g.ring ?? [])])));
  check(nomes.every((n) => !lexPts.has(n)), 'nenhum nome é igual aos pontos de uma palavra do léxico: um nome é um nome');
  check(R.resp(R.le('marco', SALA.inicio)) === 'aponta', 'do começo, o marco diz PORTA sozinho (a palavra talhada, sem giz): quem chega já vê os quatro apontando, cada um a sua porta. É a demonstração: os ecos leem a pedra');
  const b = SALA.portas.find((p) => p.aberta).id;
  check(R.S(R.le(b, SALA.inicio)) === R.S(dono(b)) && velho[b].length > 0, `a única porta aberta (${b}) já está certa: ${nome(SALA.inicio[b])} mais ${velho[b].length} pontos de giz velho dão, juntos, o nome de quem está sentado no batente. É a outra demonstração: a pedra e o giz contam juntos`);
  check(!R.aceita(SALA.inicio) && R.PORTAS.filter((p) => R.S(R.le(p, SALA.inicio)) === R.S(dono(p))).length === 1, 'do começo, tentar abrir é recusado: só essa porta diz o nome de quem mora nela');
  // as perguntas: de que palavra talhada no marco se escreve NOME (e PORTA) com o giz
  const pN = R.NOME.split(',').map(Number);
  const pP = R.PORTA.split(',').map(Number);
  const deN = PAL.filter((w) => sub(R.PTS(w), pN));
  const deP = PAL.filter((w) => sub(R.PTS(w), pP));
  check(deN.length === 1 && deN[0] === SALA.inicio[b], `só com ${deN.map(nome)} no marco se escreve NOME (${grade(pN)}; falta o giz em ${pN.filter((x) => !R.PTS(deN[0]).includes(x)).join(', ')}): é a palavra da única porta certa. Para perguntar, desmancha-se a que estava pronta`);
  note(`PORTA se pergunta de novo com ${deP.map(nome).join(', ')} no marco (o resto a giz): a pergunta não se perde`);
  // em que porta cada palavra cabe
  for (const p of R.PORTAS) note(`${p} (${R.morador[p]}, ${grade(dono(p))}): cabem ${PAL.filter((w) => cabe(w, p)).map(nome).join(', ')}`);
  check(CERTAS.length === 1, `das ${ARR.length} maneiras de pôr as cinco palavras, só UMA deixa cada porta com pontos que cabem no nome: ${R.LUGARES.map((l) => `${l} ${nome(CERTAS[0][l])}`).join(', ')}`);
  const SOL = CERTAS[0];
  const gizSol = Object.fromEntries(R.PORTAS.map((p) => [p, dono(p).filter((x) => !R.PTS(SOL[p]).includes(x) && !velho[p].includes(x))]));
  check(R.aceita(SOL, gizSol), `com o giz que falta, a Casa aceita: ${R.PORTAS.map((p) => `${p} ${nome(SOL[p])} + ${gizSol[p].length ? gizSol[p].join(', ') : 'nada (o giz velho basta)'}`).join(' · ')}`);
  // o giz de cada porta também é um só (fora os pontos em cima da pedra, que não mudam nada): tirar ou pôr qualquer ponto é recusado
  let soUm = true;
  for (const p of R.PORTAS) for (let i = 0; i < 9; i++) {
    const g = { ...gizSol, [p]: gizSol[p].includes(i) ? gizSol[p].filter((x) => x !== i) : [...gizSol[p], i] };
    const muda = R.S(R.le(p, SOL, g)) !== R.S(R.le(p, SOL, gizSol));
    if (R.aceita(SOL, g) === muda) soUm = false;
  }
  check(soUm, 'e o giz também: um ponto a mais ou a menos em qualquer placa é recusado');
  // o caminho mais curto: trocas de duas palavras, passando pela pergunta (PEDRA no marco)
  const key = (a) => R.LUGARES.map((l) => a[l]).join('|');
  const bfs = (de) => {
    const D = new Map([[key(de), 0]]);
    const q = [de];
    for (const a of q) for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const n = { ...a, [R.LUGARES[i]]: a[R.LUGARES[j]], [R.LUGARES[j]]: a[R.LUGARES[i]] };
      if (!D.has(key(n))) D.set(key(n), D.get(key(a)) + 1), q.push(n);
    }
    return D;
  };
  const D0 = bfs(SALA.inicio);
  D0.forEach((v, k) => dist.set(k, v));
  check(D0.size === ARR.length, `ninguém fica preso: do começo se chega às ${ARR.length} arrumações (toda troca se desfaz com ela mesma), o giz se apaga, e a recusa volta ao começo`);
  let best = Infinity;
  for (const a of ARR) if (a.marco === deN[0]) best = Math.min(best, D0.get(key(a)) + bfs(a).get(key(SOL)));
  check(best === 4, `o caminho mais curto passando pela pergunta: ${best} trocas (${best * 2} toques; sem a pergunta seriam ${D0.get(key(SOL))}, mas ninguém saberia os nomes)`);
  globalThis.__S = { SOL, gizSol, best, D0 };
}

// ══ 4. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n4. As pistas necessárias e as armadilhas');
{
  const { SOL } = globalThis.__S;
  // o giz por cima, sem trocar a pedra do marco
  const p = R.le('marco', SALA.inicio, { marco: R.NOME.split(',').map(Number) });
  check(R.resp(p) === 'abaixa', `«o giz é a pergunta» (escrever NOME por cima de PORTA): os ecos leem ${grade(p)}, que não diz nada, e abaixam a cabeça; a pedra não se apaga`);
  check(R.PORTAS.every((q) => SALA.portas.find((x) => x.id === q).aberta || !cabe(SALA.inicio[q], q) || SOL[q] !== SALA.inicio[q]), 'fora a do que está em casa, nenhuma palavra começa na porta certa');
  const isca = R.PORTAS.filter((q) => !SALA.portas.find((x) => x.id === q).aberta && cabe(SALA.inicio[q], q));
  check(isca.length === 1, `a isca: em ${isca} a palavra do começo (${nome(SALA.inicio[isca[0]])}) cabe no nome do dono, mas quem a deixa ali não fecha as outras (${nome(SALA.inicio[isca[0]])} é a única que serve à ${R.PORTAS.find((q) => SOL[q] === SALA.inicio[isca[0]])})`);
  const semMarco = CERTAS.filter((a) => a.marco === 'porta');
  check(semMarco.length === 0, '«PORTA é do marco, é a pergunta»: nenhuma resposta. A pedra da pergunta também é pedra de porta');
  const troca = ARR.filter((a) => a.P3 !== SOL.P3 && ['P1', 'P2', 'P4'].filter((q) => cabe(a[q], q)).length === 3 && cabe(a.P3, 'P3'));
  check(troca.length === 0, `na porta de quem está em casa cabem ${PAL.filter((w) => cabe(w, 'P3')).map(nome).join(', ')} (quatro das cinco); só devolvendo ${nome(SOL.P3)} as outras fecham`);
  check(R.PORTAS.every((q) => !cabe('livro', q)), 'LIVRO não cabe em nome nenhum: tem de sair da porta dele e sobrar no marco');
  // sem uma das respostas dos ecos
  const semOnde = perms(Object.keys(MOR).filter((k) => k !== 'B')).length;
  note(`sem ver quem aponta o quê (só os nomes): ${semOnde} maneiras de dar os três nomes às três portas; sem perguntar os nomes, nenhum caminho (${fmt(2 ** 9)} padrões por placa)`);
  note('as duas respostas se pedem no MESMO lugar com pedras diferentes: nunca se veem juntas (quem aponta tem de ser lembrado, ou anotado, quando eles escrevem o nome)');
}

// ══ 5. A SORTE E O CUSTO ══
console.log('\n5. A sorte e o custo de testar');
{
  const C = SALA.custo;
  const { SOL, gizSol, best } = globalThis.__S;
  const nGiz = R.PORTAS.reduce((a, p) => a + gizSol[p].length, 0);
  const c = best * 2 * C.toque + best * C.andar + nGiz * C.ponto + C.tentar + C.recusa + C.volta;
  // as leituras que a Casa pode julgar: por arrumação das palavras, os pontos a mais em cada placa (a união é o que ela lê)
  let N = 0;
  for (const a of ARR) {
    let n = 1;
    for (const p of R.PORTAS) n *= 2 ** (9 - new Set([...R.PTS(a[p]), ...velho[p]]).size);
    N += n;
  }
  check(1 / N <= 1 / 1000, `p1 = 1 em ${fmt(N)} (as arrumações das palavras com todo giz possível, que a Casa julga); a montagem inteira ~${Math.round(c)} s (${best} trocas, ${nGiz} pontos de giz, «Tentar abrir», o escuro e a volta)`);
  const T = C.pensar * 60;
  // o testador que não lê, mas sabe que cada placa tem de ter um nome plausível de 4 a 6 pontos: ainda assim
  const plaus = [...Array(512).keys()].filter((m) => { const n = m.toString(2).replace(/0/g, '').length; return n >= 4 && n <= 6; }).length;
  const Tid = ((plaus ** 3) / 2) * c;
  check(Tid >= 5 * T, `o testador que não pergunta nada e só chuta nomes de 4 a 6 pontos nas três portas (${plaus} por porta): ~${fmt(Math.round(Tid / 3600))} h (${fmt(Math.round(Tid / T))} vezes o pensar, ~${C.pensar} min; a faixa 3 pede 5)`);
  note(`o elo mais fraco: quem fez tudo, leu os quatro nomes e não reparou quem apontava o quê: 6 maneiras, ~${min(3.5 * c)} (e basta pôr PORTA de volta no marco para ver de novo)`);
  note('os ecos não olham as placas das portas e nada muda nelas antes do «sim»: nenhuma confirma nada (L2)');
  globalThis.__L = { N, Tid, T };
}

// ══ 6. A RÉGUA ══
console.log('\n6. A régua');
{
  const L = globalThis.__L;
  note(`Ficha: sala de puzzle (conversa pelo giz + Troca) · I 3 (cai «o giz é a escrita, a pedra é o fundo»: quem só vê pontos lê os dois juntos; o uso novo: a Troca leva a pedra e o giz fica; e, para perguntar, desmancha-se a única porta pronta) · O 2 · M 3 (a pedra que se tem no marco decide o que o giz pode perguntar, e a mesma pedra é a de uma porta) · Inf 2 (duas respostas no mesmo lugar, uma de cada vez) · F 3 (p1 1 em ${fmt(L.N)}) · nota 13; entra como faixa 3 · T pensar ~${SALA.custo.pensar} min`);
}
console.log(fail ? '\nFALHOU' : '\nOK: Portas Iguais: os ecos leem a pedra e o giz juntos; a pergunta pede a pedra da única porta pronta; uma arrumação só das cinco palavras deixa cada porta dizer o nome de quem mora nela; ninguém fica preso.');
process.exit(fail ? 1 : 0);
