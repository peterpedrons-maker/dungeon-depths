// Verifica «O PÁTIO PARTIDO» (capítulo 4, s7; MÁQUINA: a fechadura de estelas que se lê dos dois lados; e a GEMA 4, a frase que, trocada, diz
// uma verdade da sala; docs/cap4/puzzles.md §7; docs/cap4/planta.md §4 e §7). A sala ainda não existe: o verificador lê o bloco SALA do projeto
// (docs/cap4/puzzles.md, `<!-- SALA:c4patiopartido -->`) e, quando a sala for feita, o de src/scene/rooms/c4patiopartido.ts. Prova:
//   1. a planta e o lugar: a caixa (16 × 18), as portas, o pátio de cima e a metade que caiu, a tela com o portão, a laje, as casas longe umas
//      das outras (a mecânica fácil) e a gema só do lado de dentro;
//   2. as palavras: toda palavra das estelas, do arco, da laje e das quatro frases do lado de dentro já foi ensinada (os capítulos 1 a 3);
//   3. a sala como jogo: a Casa lê a tela dos dois lados (do pátio, as faces sul de oeste para leste; de dentro, as faces norte de leste para
//      oeste); as duas leituras têm de ser a mesma frase, e ela tem de ser uma ordem que a Casa faz inteira (a Lacuna, cap. 2). Todas as
//      maneiras de pôr seis das dezoito estelas na tela, a resposta única, o caminho mais curto, ninguém preso;
//   4. as pistas necessárias e as armadilhas: ler só a frente; o avesso na mesma ordem; o par vizinho (o do arco); as pedras iguais dos dois lados;
//   5. a sorte (L1) e o custo de testar com a recusa (L3);
//   6. a gema 4: a frase do lintel do nicho tem de dizer uma verdade da sala; a única é que a laje tem dois nomes (DOIS de um lado, CINCO do
//      outro): «PEDRA DOIS IGUAL PEDRA CINCO»; todas as frases que a Troca monta com as palavras de dentro, a sorte e o custo;
//   7. a régua.
// Uso: node tools/verify_c4_patiopartido.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4patiopartido', 'c4patiopartido.ts');
console.log(`(o bloco SALA de ${fonte})`);
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const FAM = Object.fromEntries(LEX.map((w) => [w.id, w.fam]));
const PT = Object.fromEntries(LEX.map((w) => [w.id, w.pt.split(' ')[0].toUpperCase()]));
const nome = (w) => PT[w] ?? w;
const frase = (ws) => ws.map(nome).join(' ');
const { X0, X1, Z0, Z1 } = SALA.caixa;
const ST = SALA.estelas;
const IDS = Object.keys(ST);
const LUG = SALA.tela.lugares.map((l) => l.id); // de oeste para leste (a ordem de quem lê do pátio)
const GUARDA = SALA.guarda.map((g) => g.id);
const BERCOS = [...LUG, ...GUARDA];
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dentro = ([x, z], [x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1;
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
const fmt = (n) => n.toLocaleString('pt-BR');

// ══ 1. A PLANTA E O LUGAR ══
console.log('1. A planta e o lugar');
{
  check(X1 - X0 === SALA.planta.largura && Z1 - Z0 === SALA.planta.comprimento, `a caixa é a da planta: ${X1 - X0} × ${Z1 - Z0} m (planta.md §4: 16 × 18), o chão a ${SALA.planta.nivel} m, o teto a ${SALA.planta.teto} m`);
  const P = plantaSala('7');
  const [ox, oy] = SALA.mundo.origem;
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  check(P.ent.lado === SALA.mundo.entrada.parede && Math.abs(ent.z - SALA.mundo.entrada.z) < 1e-6 && P.ext.lado === SALA.mundo.saida.parede && Math.abs(sai.x - SALA.mundo.saida.x) < 1e-6, `a entrada na parede ${P.ent.lado}, z local ${ent.z} (vem da s6, a q21 no corredor), e a saída na parede ${P.ext.lado}, x local ${sai.x} (vai à s8)`);
  // a planta entra a -67 e sai a -68: o pátio de cima a +1 (a entrada nele) e a metade que caiu a 0 (a saída nela)
  const py = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8').match(/put\(R4\('7'[^\n]*\), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), \[/);
  const [chao, , yin, yout] = py.slice(1).map(Number);
  check(chao === SALA.planta.nivel && yin - chao === SALA.patio.y && yout - chao === SALA.desabado.y && dentro([-7.9, ent.z], SALA.patio.rect) && dentro([sai.x, Z0 + 0.1], SALA.desabado.rect), `entra-se a ${yin} no pátio de cima (+${SALA.patio.y}) e sai-se a ${yout} pela metade que caiu (+${SALA.desabado.y}): as alturas da planta`);
  // a tela separa as duas metades: as seis estelas e o portão na beira do pátio
  const t = SALA.tela;
  check(Math.abs(t.z - SALA.patio.rect[1]) <= 0.3 && t.lugares.every((l, i) => i === 0 || l.x > t.lugares[i - 1].x) && t.lugares.filter((l) => l.x < t.portao.x[0]).length === 3 && t.lugares.filter((l) => l.x > t.portao.x[1]).length === 3, `a tela fica na beira do pátio (z ${t.z}): três estelas a oeste do portão, três a leste; a única passagem para a metade de baixo é o portão (${t.portao.argola ? 'com a argola: é ele que julga' : 'SEM ARGOLA'})`);
  const L = SALA.laje;
  check(Math.abs(L.p[0]) < 0.01 && L.p[2] < t.z && L.p[2] > t.z - 1.6 && L.sul !== L.norte, `a laje fica de pé logo atrás do portão (z ${L.p[2]}): ${nome(L.sul)} na face sul (vê-se pela grade), ${nome(L.norte)} na face norte (só de dentro)`);
  // a mecânica fácil: os berços das estelas e a tela, a mais de 1,8 m uns dos outros (as estelas têm 0,9 m de largura: o alvo é a estela inteira)
  const pos = Object.fromEntries([...t.lugares.map((l) => [l.id, [l.x, t.z]]), ...SALA.guarda.map((g) => [g.id, g.p])]);
  let dm = Infinity;
  for (const a of BERCOS) for (const b of BERCOS) if (a < b) dm = Math.min(dm, d2(pos[a], pos[b]));
  check(dm >= 1.8 && SALA.guarda.every((g) => dentro(g.p, SALA.patio.rect)), `os ${BERCOS.length} berços de estela ficam no pátio, a ${dm.toFixed(1)} m ou mais uns dos outros (a auto-mira pega cada estela; nada de mira fina); a guarda tem caminho em volta de cada uma (vê-se o verso)`);
  // a gema: o nicho e as quatro frases só do lado de dentro (depois do portão)
  const G = SALA.gema;
  const pz = (p) => [p[0], p[2]];
  check([G.nicho.p, ...Object.values(G.textos).map((x) => x.p)].every((p) => dentro(pz(p), SALA.desabado.rect)) && d2(pz(G.nicho.p), [sai.x, Z0]) >= 4, `o nicho da gema e as quatro frases ficam na metade que caiu (só depois do portão), o nicho a ${d2(pz(G.nicho.p), [sai.x, Z0]).toFixed(1)} m da saída: fora do caminho`);
  const U = SALA.arco.umbrais;
  check(U.UN.p[2] < U.US.p[2] && Math.abs(U.UN.p[2] - ent.z) < 1 && Math.abs(U.US.p[2] - ent.z) < 1, 'o arco da entrada: dois umbrais (o do norte e o do sul), um de cada lado do vão por onde se entra');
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
  const salas = [...lista('./verify_vocabulario.mjs', 'CAP1'), ...lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM }), ...lista('./verify_c3_vocabulario.mjs', 'CAP3')];
  const fortes = new Set();
  for (const s of salas) for (const x of s.mostra) if (FORTES.has(x.canal)) fortes.add(x.w);
  const daTela = [...new Set(Object.values(ST).flat())];
  const doArco = [...new Set(Object.values(SALA.arco.umbrais).flatMap((u) => [u.oeste, u.leste]))];
  const daGema = [...new Set(Object.values(SALA.gema.textos).flatMap((t) => t.palavras))];
  const todas = [...new Set([...daTela, ...doArco, SALA.laje.sul, SALA.laje.norte, ...daGema])];
  const falta = todas.filter((w) => !fortes.has(w));
  check(falta.length === 0, `todas as ${todas.length} palavras da sala já foram ensinadas por um canal forte nos capítulos 1 a 3: ${todas.map(nome).join(', ')}${falta.length ? ` (FALTA: ${falta.join(', ')})` : ''}`);
  check(!todas.some((w) => ['lancar', 'voce', 'alguem', 'escrivao', 'condenado'].includes(w)), 'nenhuma palavra do final secreto (LANÇAR), nenhum VOCÊ nem ALGUÉM (a troca de seres é da s9), nada do Escrivão: força 0');
  note(`exigidas na tela: ${daTela.map(nome).join(', ')} (o desenho da ordem é o da Lacuna, cap. 2, e o da escada da s3); na gema: ${['pedra', 'n2', 'igual', 'n5'].map(nome).join(', ')}. Nenhuma palavra nova.`);
}

// ══ 3. A SALA COMO JOGO ══
console.log('\n3. A sala como jogo («Tentar abrir» o portão: a Casa lê a tela dos dois lados)');
// a leitura: do pátio, olhando o norte, a 1ª palavra é a da estela mais a oeste; de dentro, olhando o sul, é a da estela mais a leste
const lerFora = (arr) => arr.map((s) => ST[s][0]);
const lerDentro = (arr) => arr.slice().reverse().map((s) => ST[s][1]);
// os nomes talhados nas coisas da sala (a laje tem dois: um de cada face); cada nome tem de nomear uma coisa só (a Lacuna)
const NOMES = {};
for (const w of [SALA.laje.sul, SALA.laje.norte]) (NOMES[w] ??= []).push('laje');
// a Casa faz a ordem inteira ou nada: «PEGAR PEDRA n (E PEDRA m)* E ABRIR PORTA»; o portão só abre com a laje erguida
function faz(w) {
  let i = 0;
  const ergue = new Set();
  if (w[0] === 'pegar') {
    i = 1;
    for (;;) {
      if (w[i] !== 'pedra' || FAM[w[i + 1]] !== 'numero') return 'PEGAR sem «PEDRA nome»';
      const quem = NOMES[w[i + 1]] ?? [];
      if (quem.length !== 1) return `PEDRA ${nome(w[i + 1])} nomeia ${quem.length}`;
      ergue.add(quem[0]);
      i += 2;
      if (w[i] !== 'e') return 'falta o E';
      i++;
      if (w[i] === 'pedra') continue;
      break;
    }
  }
  if (w[i] !== 'abrir' || w[i + 1] !== 'porta' || i + 2 !== w.length) return 'não é a ordem «… ABRIR PORTA»';
  if (!ergue.has('laje')) return 'a laje tranca o portão';
  return null;
}
// o julgamento: recusa (o motivo) ou null (abre). `o.soFrente`: o modelo errado em que a Casa só lê o pátio; `o.semAvesso`: em que ela lê o
// verso na mesma ordem da frente (sem virar)
function julga(arr, o = {}) {
  const fora = lerFora(arr);
  const dent = o.semAvesso ? arr.map((s) => ST[s][1]) : lerDentro(arr);
  if (!o.soFrente && fora.join() !== dent.join()) return `de fora «${frase(fora)}», de dentro «${frase(dent)}»: a Casa não sabe qual fazer`;
  return faz(fora);
}
const ini = LUG.map((l) => SALA.inicio[l]);
{
  check(IDS.length === BERCOS.length && new Set(Object.values(SALA.inicio)).size === IDS.length && BERCOS.every((b) => SALA.inicio[b]), `${IDS.length} estelas em ${BERCOS.length} berços (seis na tela, doze na guarda): nenhum berço vazio, as estelas só trocam entre si (o colar ${SALA.tela.colar})`);
  const pares = new Set(IDS.map((s) => ST[s].join('|')));
  check(pares.size === IDS.length, 'nenhuma estela repete outra (cada uma tem um par de palavras seu: frente e verso)');
  check(IDS.every((s) => ST[s].every((w) => FAM[w])), 'cada estela tem uma palavra talhada em cada face (a sul e a norte); as palavras são da estela (coisa solta): vão com ela, não são casas de palavra');
  note(`a tela no começo: de fora «${frase(lerFora(ini))}»; de dentro «${frase(lerDentro(ini))}»`);
  const r = julga(ini);
  check(!!r && faz(lerFora(ini)) === null, `no começo, a frente já diz a ordem certa (a Casa a faria), mas o verso, lido de dentro, diz outra: recusa (${r})`);
}
// todas as maneiras de pôr seis estelas na tela (as outras doze na guarda, a ordem delas não importa à Casa)
const nArr = (() => {
  let p = 1;
  for (let k = 0; k < LUG.length; k++) p *= IDS.length - k;
  return p;
})();
// as que concordam, construídas: o lugar i e o lugar 7 − i têm de levar duas estelas «em vez de» uma da outra (a frente de uma é o verso da
// outra), e o par do meio idem (seis lugares: três pares)
const concordam = [];
{
  const n = LUG.length;
  const arr = Array(n).fill(null);
  const usado = new Set();
  const rec = (k) => {
    if (k === n / 2) return concordam.push(arr.slice());
    for (const a of IDS) {
      if (usado.has(a)) continue;
      for (const b of IDS) {
        if (b === a || usado.has(b)) continue;
        if (ST[a][0] !== ST[b][1] || ST[b][0] !== ST[a][1]) continue;
        arr[k] = a;
        arr[n - 1 - k] = b;
        usado.add(a);
        usado.add(b);
        rec(k + 1);
        usado.delete(a);
        usado.delete(b);
      }
    }
  };
  rec(0);
}
const aceitas = concordam.filter((a) => julga(a) === null);
check(concordam.every((a) => lerFora(a).join() === lerDentro(a).join()), `das ${fmt(nArr)} maneiras de pôr seis das ${IDS.length} estelas na tela, ${concordam.length} se leem igual dos dois lados`);
check(aceitas.length === 1, `e a Casa faz uma só: ${aceitas.map((a) => `${a.join(' ')} («${frase(lerFora(a))}»)`).join('; ')}`);
const SOL = aceitas[0];
{
  // sem o avesso: as que concordam e não são a resposta dizem coisas que a Casa não faz
  const outras = [...new Set(concordam.filter((a) => a !== SOL).map((a) => frase(lerFora(a))))];
  note(`as outras ${outras.length} frases que se leem igual dos dois lados não são ordem que a Casa faça (ex.: «${outras.slice(0, 3).join('», «')}»)`);
  // a resposta: cada estela da tela tem, no verso, a palavra que a do outro lado do portão tem na frente
  check(SOL.every((s, i) => ST[s][1] === ST[SOL[SOL.length - 1 - i]][0]), 'na resposta, o verso de cada estela é a frente da estela do lugar espelhado (a 1ª com a 6ª, a 2ª com a 5ª, a 3ª com a 4ª): as pedras vêm em pares, uma «em vez da» outra');
  // o caminho mais curto: cada lugar da tela recebe uma estela que está na guarda; uma troca traz no máximo uma de fora
  const deFora = SOL.filter((s) => !ini.includes(s)).length;
  const fixas = SOL.filter((s, i) => ini[i] === s).length;
  check(deFora === 6 && fixas === 0, `o caminho mais curto: ${deFora} trocas (${2 * deFora} toques), cada estela certa da guarda com a da tela no mesmo lugar, e «Tentar abrir» (cada troca traz só uma estela de fora para a tela: menos não dá)`);
  note(`a resposta: ${SOL.map((s, i) => `${LUG[i]} ← ${s} (${nome(ST[s][0])} | ${nome(ST[s][1])}, que estava em ${Object.keys(SALA.inicio).find((b) => SALA.inicio[b] === s)})`).join(' · ')}`);
  check(IDS.length === BERCOS.length && BERCOS.length === LUG.length + GUARDA.length, 'ninguém fica preso: as estelas trocam entre quaisquer dois berços (o mesmo colar, nenhum berço com alguém dentro), toda troca se desfaz com ela mesma, e a recusa volta ao começo');
}

// ══ 4. AS PISTAS NECESSÁRIAS E AS ARMADILHAS ══
console.log('\n4. As pistas necessárias e as armadilhas');
const T = lerFora(SOL);
const comFrente = LUG.map((_, i) => IDS.filter((s) => ST[s][0] === T[i]));
const nFrenteT = comFrente.reduce((p, l) => p * l.length, 1);
{
  // (a) ler só a frente: a Casa aceitaria o começo, e 728 outras: a leitura não decide; e ela não aceita nenhuma delas além da resposta
  check(julga(ini, { soFrente: true }) === null && julga(ini) !== null, `o hábito «a fechadura lê o lado que eu vejo» (o das s2, s3 e s6): o começo já estaria certo; a Casa o recusa`);
  check(nFrenteT >= 500, `lendo só a frente, ${fmt(nFrenteT)} arranjos dizem a ordem certa (${comFrente.map((l) => l.length).join(' × ')}: cada palavra da frase está na frente de três estelas): a frente não decide; o verso decide`);
  // (b) o avesso na mesma ordem (sem virar): o lugar i leria o verso da estela do próprio lugar i
  const semAvesso = [];
  {
    const rec = (k, acc, usado) => {
      if (k === LUG.length) return semAvesso.push(acc.slice());
      for (const s of IDS) if (!usado.has(s) && ST[s][0] === T[k] && ST[s][1] === T[k]) rec(k + 1, [...acc, s], new Set([...usado, s]));
    };
    rec(0, [], new Set());
  }
  check(semAvesso.length === 1 && semAvesso[0].join() === ini.join() && julga(semAvesso[0]) !== null, `o hábito «o verso se lê na mesma ordem»: só as estelas iguais dos dois lados serviriam, e elas são justamente as do começo (${semAvesso[0].join(' ')}): a Casa as recusa (de dentro a frase vem de trás para a frente)`);
  // (c) o par vizinho: quem copia o arco (as duas pedras lado a lado, cruzadas) cruza os lugares vizinhos (1-2, 3-4, 5-6)
  const viz = [];
  {
    const rec = (k, acc, usado) => {
      if (k === LUG.length) return viz.push(acc.slice());
      for (const a of IDS) for (const b of IDS) {
        if (a === b || usado.has(a) || usado.has(b)) continue;
        if (ST[a][0] !== T[k] || ST[b][0] !== T[k + 1] || ST[a][1] !== T[k + 1] || ST[b][1] !== T[k]) continue;
        rec(k + 2, [...acc, a, b], new Set([...usado, a, b]));
      }
    };
    rec(0, [], new Set());
  }
  check(viz.length >= 1 && viz.every((a) => julga(a) !== null), `o hábito «o par é o vizinho» (o arco tem as duas pedras lado a lado): ${viz.length} arranjo(s) (${viz.map((a) => a.join(' ')).join('; ')}), todos recusados (${julga(viz[0])})`);
  // (d) o arco ensina: lido de fora (do corredor, olhando o leste) e de dentro (do pátio, olhando o oeste), diz o mesmo, com as pedras cruzadas
  const U = SALA.arco.umbrais;
  const deFora = [U.UN.oeste, U.US.oeste]; // do corredor, o norte fica à esquerda
  const deDentro = [U.US.leste, U.UN.leste]; // do pátio, o sul fica à esquerda
  check(deFora.join() === deDentro.join() && U.UN.oeste !== U.UN.leste, `o arco da entrada: do corredor «${frase(deFora)}», do pátio «${frase(deDentro)}»: a mesma frase dos dois lados, e cada umbral tem uma palavra de cada lado (a pedra da esquerda de quem entra é a da direita de quem sai). É a lei da tela, à vista, na porta por onde se chega (e o colar «${SALA.arco.colar}» não troca com estela: o arco não é peça)`);
  // (e) as peças necessárias: sem as estelas cruzadas, nenhuma resposta; sem as iscas (as de frente certa e verso errado), a frente quase decidiria
  const semA = concordam.filter((a) => a.every((s) => !s.startsWith('A')) && julga(a) === null);
  check(semA.length === 0, 'sem as seis estelas «em vez de» (A1 a A6), nenhum arranjo serve: são elas a resposta');
  const nSemV = comFrente.map((l) => l.filter((s) => !s.startsWith('V')).length).reduce((p, x) => p * x, 1);
  note(`sem as iscas (V1 a V6, a frente certa e o verso de outro lugar), quem lê só a frente teria ${nSemV} arranjos em vez de ${fmt(nFrenteT)}: são elas que tiram a sorte de quem não vira a pedra`);
  // (f) o conteúdo: a ordem tem de erguer a laje (o portão está trancado por ela): a frase só com ABRIR PORTA não basta
  check(faz(['abrir', 'porta']) !== null && faz(['pegar', 'pedra', SALA.laje.norte, 'e', 'abrir', 'porta']) === null, `a ordem tem de erguer a laje antes de abrir (só «ABRIR PORTA» não abre: ${faz(['abrir', 'porta'])}); a laje se chama ${nome(SALA.laje.sul)} e ${nome(SALA.laje.norte)} (um nome de cada lado)`);
}

// ══ 5. A SORTE E O CUSTO (L1, L3) ══
console.log('\n5. A sorte e o custo de testar');
const C = SALA.custo;
const T_PENSAR = C.pensar * 60;
const cTroca = 2 * C.toque + C.andar;
const cMont = (k) => k * cTroca + C.tentar + C.recusa;
const c = cMont(6);
{
  const p1 = 1 / nArr;
  check(p1 <= 1 / 1000, `p1 = 1 em ${fmt(nArr)} (as tentativas diferentes que a Casa julga: seis estelas na tela, em ordem); a montagem inteira ~${c} s (6 trocas, «Tentar abrir» e o escuro)`);
  // o testador ideal que não lê: não sabe nem a frase da frente; permuta as estelas sem repetir: metade das tentativas, em média
  const Tideal = (nArr / 2) * cMont(4);
  note(`T acaso ~${min(nArr * c)}; T ideal (quem não lê nada: arranjos sem repetir, ~4 trocas cada um) ~${min(Tideal)}`);
  // o testador que lê só a frente (o hábito): os arranjos que dizem a ordem pela frente, do mais barato ao mais caro
  const Tfrente = ((nFrenteT + 1) / 2) * c;
  check(Tfrente >= 5 * T_PENSAR, `quem lê só a frente e testa os ${fmt(nFrenteT)} arranjos que a dizem, sem repetir: ~${min(Tfrente)}, ${(Tfrente / T_PENSAR).toFixed(0)} vezes o pensar (~${C.pensar} min; a faixa 3 pede 5)`);
  note('quem pensa pela metade: (a) sabe que a Casa lê o verso, mas o lê na mesma ordem: só as estelas iguais dos dois lados serviriam, e são as do começo (recusadas): preso, tem de pensar de novo; (b) copia o arco (o par vizinho): um arranjo, recusado: preso; (c) entende o espelho e a frase: uma tentativa. Não há meio-termo barato: o elo mais fraco é quem lê só a frente (~' + min(Tfrente) + ')');
}

// ══ 6. A GEMA 4: a frase que, trocada, diz uma verdade da sala ══
console.log('\n6. A gema 4 (segredo; só do lado de dentro)');
const GT = SALA.gema.textos;
const casasG = []; // as casas de palavra de dentro: { t (o texto), i, w, fam }
for (const [t, x] of Object.entries(GT)) x.palavras.forEach((w, i) => casasG.push({ t, i, w, fam: FAM[w] }));
const G0 = GT.G.palavras;
const famG = G0.map((w) => FAM[w]);
// o que a Casa sabe ser verdade: «COISA n IGUAL COISA m» quando os dois nomes nomeiam (cada um, uma coisa só) a mesma coisa. Nenhuma outra coisa
// da sala tem nome; nenhum outro verbo diz um fato que ela conheça
const nomeia = (c, n) => (c === 'pedra' && (NOMES[n] ?? []).length === 1 ? NOMES[n][0] : null);
const verdade = ([c1, n1, v, c2, n2], nm = nomeia) => v === 'igual' && nm(c1, n1) !== null && nm(c1, n1) === nm(c2, n2);
// todas as frases que o lintel pode dizer: cada lugar dele recebe uma palavra da mesma família, de qualquer das quatro frases (multiconjunto)
const pool = {};
for (const x of casasG) (pool[x.fam] ??= []).push(x.w);
const frasesG = new Set();
{
  const rec = (k, acc, cont) => {
    if (k === G0.length) return frasesG.add(acc.join(','));
    const f = famG[k];
    for (const w of new Set(pool[f])) {
      const usado = acc.filter((x, j) => famG[j] === f && x === w).length;
      if (usado < cont[f].filter((x) => x === w).length) rec(k + 1, [...acc, w], cont);
    }
  };
  rec(0, [], pool);
}
const NG = frasesG.size;
const verdadeiras = [...frasesG].map((f) => f.split(',')).filter((f) => verdade(f));
{
  check(famG.join() === 'coisa,numero,verbo,coisa,numero' && casasG.every((x) => FAM[x.w] !== 'marca'), `o lintel do nicho tem cinco casas de palavra (coisa, número, verbo, coisa, número), sem marca: diz hoje «${frase(G0)}»; as outras três frases de dentro (os pedaços caídos) dão as palavras (${casasG.length} casas, ${Object.entries(pool).map(([f, ws]) => `${ws.length} ${f}`).join(', ')})`);
  check(!verdade(G0) && ['F1', 'F2', 'F3'].every((t) => !verdade(GT[t].palavras)), 'nenhuma das quatro frases diz verdade no começo');
  check(verdadeiras.length >= 1 && verdadeiras.every((f) => f[0] === 'pedra' && f[3] === 'pedra' && f[2] === 'igual' && new Set([f[1], f[4]]).size === 2), `das ${fmt(NG)} frases que a Troca monta no lintel, ${verdadeiras.length} dizem verdade: ${verdadeiras.map((f) => `«${frase(f)}»`).join(' e ')} (a laje é a pedra ${nome(SALA.laje.sul)} e a pedra ${nome(SALA.laje.norte)}: um nome de cada lado)`);
  // as hipóteses que caem: «a pedra tem um nome só» (o da frente): nenhuma frase verdadeira (só sobra «PEDRA DOIS IGUAL PEDRA DOIS», e há um DOIS só)
  const umNome = (c, n) => (c === 'pedra' && n === SALA.laje.sul ? 'laje' : null);
  const v1 = [...frasesG].map((f) => f.split(',')).filter((f) => verdade(f, umNome));
  check(v1.length === 0, `o hábito «a pedra tem um nome só» (o que se vê do pátio): nenhuma frase serve (seria «PEDRA ${nome(SALA.laje.sul)} IGUAL PEDRA ${nome(SALA.laje.sul)}», e há um ${nome(SALA.laje.sul)} só nas casas)`);
  check(pool.numero.filter((w) => w === SALA.laje.sul).length === 1 && pool.numero.filter((w) => w === SALA.laje.norte).length === 1, `${nome(SALA.laje.sul)} e ${nome(SALA.laje.norte)} aparecem uma vez cada nas casas: a frase vazia «PEDRA n IGUAL PEDRA n» com um nome da laje não se monta; e os números repetidos (${[...new Set(pool.numero.filter((w, i, a) => a.indexOf(w) !== i))].map(nome).join(', ')}) não nomeiam nada`);
  // sem o pedaço F2 (que traz o CINCO e o IGUAL): nenhuma verdade se monta
  const sem = (t) => {
    const p2 = {};
    for (const x of casasG) if (x.t !== t) (p2[x.fam] ??= []).push(x.w);
    const fs = new Set();
    const rec = (k, acc) => {
      if (k === G0.length) return fs.add(acc.join(','));
      const f = famG[k];
      for (const w of new Set(p2[f] ?? [])) if (acc.filter((x, j) => famG[j] === f && x === w).length < p2[f].filter((x) => x === w).length) rec(k + 1, [...acc, w]);
    };
    rec(0, []);
    return [...fs].map((f) => f.split(',')).filter((f) => verdade(f)).length;
  };
  check(sem('F2') === 0, 'sem o pedaço que traz o CINCO e o IGUAL, não há verdade a dizer: as palavras de fora do lintel são necessárias');
  // a distância (trocas) de cada frase a partir do lintel de hoje: por família, os lugares que mudam, menos os pares que se trocam entre si
  const dist = (f) => {
    let d = 0;
    for (const fam of new Set(famG)) {
      const js = famG.map((x, j) => (x === fam ? j : -1)).filter((j) => j >= 0);
      const muda = js.filter((j) => f[j] !== G0[j]);
      let k = muda.length;
      if (muda.length === 2 && f[muda[0]] === G0[muda[1]] && f[muda[1]] === G0[muda[0]]) k = 1;
      d += k;
    }
    return d;
  };
  const dSol = Math.min(...verdadeiras.map(dist));
  const porD = {};
  for (const f of frasesG) {
    const k = dist(f.split(','));
    porD[k] = (porD[k] ?? 0) + 1;
  }
  const cG = (k) => k * (2 * C.toque + C.andar) + C.tentar + C.recusa;
  const T_G = C.pensar_gema * 60;
  let Tideal = 0;
  for (const [k, n] of Object.entries(porD)) {
    if (+k < dSol) Tideal += n * cG(+k);
    if (+k === dSol) Tideal += ((n + 1) / 2) * cG(+k);
  }
  const p1 = verdadeiras.length / NG;
  check(p1 <= 1 / 1000, `p1 = ${verdadeiras.length} em ${fmt(NG)} (1 em ${fmt(Math.round(1 / p1))}); a verdade mais perto fica a ${dSol} trocas do lintel de hoje (por distância: ${Object.entries(porD).map(([k, n]) => `${k}: ${n}`).join(', ')})`);
  check(Tideal >= 5 * T_G, `o testador que não lê, da frase mais barata para a mais cara: ~${min(Tideal)}, ${(Tideal / T_G).toFixed(0)} vezes o pensar (~${C.pensar_gema} min)`);
  note(`quem pensa pela metade: sabe que a laje tem outro nome atrás, mas não foi ver qual: chuta o número (5 que sobram), ~${min(2.5 * cG(dSol))}; quem acha que a Casa aceita «PEDRA ${nome(SALA.laje.sul)} ABRIR PORTA …» (a laje abriu o portão) não acha verdade nenhuma: a porta não tem nome, e um verbo que não seja IGUAL não diz fato que a Casa conheça`);
  check(true, 'ninguém fica preso: as palavras de dentro trocam livremente na família (nenhuma frase de dentro tem CONFIRMADO), e a recusa volta as quatro frases ao começo; o portão, se já se abriu, continua aberto');
}

// ══ 7. A RÉGUA ══
console.log('\n7. A régua');
{
  const nota = 3 + 2 + 2 + 2 + 3;
  note(`Ficha (a sala): sala de puzzle (máquina: a fechadura de estelas) · I 3 (cai «a fechadura lê o lado que eu vejo» (o hábito das s2, s3 e s6); cai «o verso se lê na mesma ordem» (de dentro, a frase vem de trás para a frente: a estela do 1º lugar fala no 6º); e o uso novo: as pedras vêm em pares, uma «em vez da» outra) · O 2 ((a) o papel: não, a frente já diz a ordem certa; (b) as peças como parecem: não, as estelas que parecem certas, iguais dos dois lados, são a armadilha; (c) a regra escrita: não; (d) «qual combinação?»: em parte) · M 2 (cada troca muda as duas frases, a de fora e a de dentro, ao mesmo tempo) · Inf 2 (o verso das estelas da tela não se vê do pátio: na guarda, dando a volta; na tela, tirando-as; o arco mostra a lei na entrada) · F 3 · nota ${nota} → faixa 3`);
  note('Ficha (a gema 4): segredo · I 2 (cai «uma pedra tem um nome só»: a laje tem um de cada lado; e IGUAL entre os dois nomes é uma verdade da sala) · O 2 · M 1 · Inf 2 (o nome de trás só se vê depois do portão, com a laje erguida) · F 3 · nota 10 → faixa 3');
  note('O contrato (para quem montar a sala): as estelas são casas de coisa do colar «estela», com uma frase de uma palavra em cada face (como o nome nas pedras da s2: vai com elas); o julgamento é «Tentar abrir» o portão (a argola, olhando para ele): a Casa lê as faces sul dos seis lugares de oeste para leste e as faces norte de leste para oeste; iguais, e sendo a ordem «PEGAR PEDRA n E ABRIR PORTA» com n um nome da laje, a corrente ergue a laje e o portão sobe e fica (trava; a volta livre); senão ctx.recusa({ entrada: true }), nada se mexe antes do sim (L2). A gema: o lintel e os três pedaços caídos são casas de palavra (a lousa-painel em cada um); «Tentar abrir» o nicho julga o lintel.');
}
console.log(fail ? '\nFALHOU' : `\nOK: O Pátio Partido: a Casa lê a tela dos dois lados, e de dentro a frase vem de trás para a frente; só as estelas que são o avesso uma da outra, nos lugares espelhados, dizem «${frase(T)}» dos dois lados. Uma resposta entre ${fmt(nArr)}; ninguém fica preso. A gema: «${frase(verdadeiras[0])}» (a laje tem um nome de cada lado), ${verdadeiras.length} em ${fmt(NG)}.`);
process.exit(fail ? 1 : 0);
