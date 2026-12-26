// Verifica «OS QUE FICARAM» (capítulo 4, s10; o RESPIRO 2, a cidade dos ecos, o centro do capítulo: SEM TRAVA no caminho; docs/cap4/puzzles.md §10;
// docs/cap4/planta.md §4, §6 e §7; roteiro C4.5). O verificador lê o bloco SALA da sala (src/scene/rooms/c4osqueficaram.ts; antes de ela existir,
// o do projeto, docs/cap4/puzzles.md, `<!-- SALA:c4osqueficaram -->`) e a regra da gema de src/scene/cidadeNomes.js, a MESMA da sala. Prova:
//   1. a planta e o lugar: a praça, a rua do canal e o cais (os volumes da planta), a entrada pelo balcão da s9, a saída para a s11, o 3º furo
//      sobre a mesa de lance, o elevador no poço ELEV, a volta do altar, o portão do capítulo 5 no cais;
//   2. o respiro: do balcão à saída nada se resolve (nenhuma porta que julga no caminho); onde fica cada coisa do orçamento (o sino mudo, a
//      placa na parede, o Contador, o lema e o beco da p37, a p38, ELE, as três casas, o canto escondido); nada se sobrepõe;
//   3. a gema 3 (eco e giz): o nome de um Contável é o padrão dele e o da criança são os pontos que os dois mais velhos têm em comum. A regra é
//      a única (entre as regras simples) que as duas famílias inteiras mostram; o nome que falta na terceira sai dela; ele não é nome à vista nem
//      os pontos de palavra nenhuma; só ele, escrito na parede da casa dela, faz o mais velho ir ao canto escondido;
//   4. a sorte (L1) e o custo de testar (a conversa é de graça: o custo é escrever e esperar o eco);
//   5. os ecos (35: 12 perto, 23 longe; os das casas nunca somem);
//   6. a régua.
// Uso: node tools/verify_c4_osqueficaram.mjs
import { readFileSync } from 'node:fs';
import { lerSala, plantaSala, portaLocal } from './troca_modelo.mjs';
import { cidadeNomes } from '../src/scene/cidadeNomes.js'; // (a regra da gema: a MESMA da sala, rooms/c4osqueficaram.ts)

let fail = false;
const check = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail = true;
};
const note = (m) => console.log(`  ${m}`);
const { SALA, fonte } = lerSala('c4osqueficaram', 'c4osqueficaram.ts');
console.log(`(o bloco SALA de ${fonte}; a regra da gema de src/scene/cidadeNomes.js)`);
const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const PY = readFileSync(new URL('./planta/planta_cap4.py', import.meta.url), 'utf8');
const { X0, X1, Z0, Z1 } = SALA.caixa;
const [ox, oy] = SALA.mundo.origem;
const L = ([x, y]) => [x - ox, y - oy]; // do mundo para a sala
const d2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const dentro = ([x, z], [x0, z0, x1, z1], f = 0) => x >= x0 - f && x <= x1 + f && z >= z0 - f && z <= z1 + f;
const sobre = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const XZ = (p) => (p.length === 3 ? [p[0], p[2]] : p);
const min = (s) => (s >= 5400 ? `${(s / 3600).toFixed(1)} h` : `${Math.round(s / 60)} min`);
const fmt = (n) => n.toLocaleString('pt-BR');
const tupla = (nm) => PY.match(new RegExp(`${nm} = \\(\\(?(-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+), (-?[\\d.]+)\\)`)).slice(1, 5).map(Number);
const PR = SALA.partes.praca.rect;
const RU = SALA.partes.rua.rect;
const CA = SALA.partes.cais.rect;
const naSala = (p) => [PR, RU, CA].some((r) => dentro(p, r));

// ══ 1. A PLANTA E O LUGAR ══
console.log('1. A planta e o lugar');
{
  const P = plantaSala('10');
  const caixa = [ox + X0, oy + Z0, ox + X1, oy + Z1];
  check(caixa.every((v, i) => Math.abs(v - P.rect[i]) < 1e-6), `no mundo, a sala vai de x ${caixa[0]} a ${caixa[2]} e de y ${caixa[1]} a ${caixa[3]}: a caixa da planta (${P.rect.join(', ')})`);
  const partes = { praca: tupla('CID_PRACA'), rua: tupla('CID_RUA'), cais: tupla('CID_CAIS') };
  const ok = Object.entries(partes).every(([k, r]) => {
    const [a, b] = L([r[0], r[1]]);
    const [c, e] = L([r[2], r[3]]);
    return [a, b, c, e].every((v, i) => Math.abs(v - SALA.partes[k].rect[i]) < 1e-6);
  });
  const ys = PY.match(/CID_PRACA = \(\([^)]*\), (-?[\d.]+), (-?[\d.]+)\)/).slice(1).map(Number);
  const yc = PY.match(/CID_CAIS = \(\([^)]*\), (-?[\d.]+), (-?[\d.]+)\)/).slice(1).map(Number);
  check(ok && ys[0] === SALA.planta.nivel && ys[1] - ys[0] === SALA.partes.praca.teto && yc[0] - ys[0] === SALA.partes.cais.chao, `a praça (19 × 32, o teto a +${SALA.partes.praca.teto}), a rua do canal (10 × 34) e o cais (10 × 10, ${SALA.partes.cais.chao} m) são os volumes CID_PRACA, CID_RUA e CID_CAIS da planta`);
  const ent = portaLocal(P.ent, SALA.mundo.origem);
  const sai = portaLocal(P.ext, SALA.mundo.origem);
  const yin = +PY.match(/put\(R4\('10'[^\n]*\), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), (-?[\d.]+), \[/)[3];
  check(P.ent.lado === 'N' && Math.abs(ent.x - SALA.mundo.entrada.x) < 1e-6 && yin - SALA.planta.nivel === SALA.mundo.entrada.y && P.ext.lado === 'E' && Math.abs(sai.z - SALA.mundo.saida.z) < 1e-6, `a entrada é o balcão da s9 na parede norte (x ${ent.x}, ${yin} m: ${SALA.mundo.entrada.y} m acima da praça); a saída, a porta da parede leste em z ${sai.z} (para a s11)`);
  const C6 = PY.match(/FACE6_C = \((-?[\d.]+), (-?[\d.]+)\)/).slice(1).map(Number);
  const PASSO = +PY.match(/PASSO = (-?[\d.]+)/)[1];
  const HF = L([C6[0] + PASSO, C6[1] + PASSO]);
  check(d2(SALA.furo.p, HF) < 1e-6 && d2(SALA.mesa_lance.p, HF) < 0.3, `o 3º furo da face 6 (F) cai em (${HF.join('; ')}) e a mesa de lance vazia fica embaixo dele: a mancha fria no tampo (a mesa não é puzzle: o furo não ilumina puzzle)`);
  const EL = tupla('ELEV');
  const el = [...L([EL[0], EL[1]]), ...L([EL[2], EL[3]])];
  check(el.every((v, i) => Math.abs(v - SALA.elevador.rect[i]) < 1e-6) && dentro([(el[0] + el[2]) / 2, (el[1] + el[3]) / 2], RU), `o elevador para a Biblioteca fica no poço ELEV da planta (x ${el[0]} a ${el[2]}; z ${el[1]} a ${el[3]}), na rua, com a porta para o oeste`);
  const S45 = PY.match(/SAIDA_45 = \[\((-?[\d.]+), (-?[\d.]+)\)/).slice(1).map(Number);
  check(d2(L(S45), SALA.portao_cap5.p) < 1e-6 && Math.abs(SALA.portao_cap5.p[1] - CA[3]) < 1e-6 && !SALA.portao_cap5.argola, `o portão do capítulo 5 fica na parede sul do cais, onde começa a saída 4→5 da planta (${L(S45).join('; ')}), fechado e sem argola`);
  const vt = PY.match(/VOLTA = \('[^']*', \[C4\['17'\]\.door\(\)\[0\], \(CID_RUA\[0\]\[0\], C4\['17'\]\.door\(\)\[0\]\[1\]\)\]/);
  const door17 = +PY.match(/put\(R4\('17'[^\n]*\('E', (-?[\d.]+), 'E'\)/)[1];
  check(!!vt && d2(L([partes.rua[0], door17]), SALA.volta_altar.p) < 1e-6, `a volta do altar (a porta da s17) entra pela parede oeste da rua em z ${SALA.volta_altar.p[1]}`);
}

// ══ 2. O RESPIRO E ONDE FICA CADA COISA ══
console.log('\n2. O respiro e onde fica cada coisa');
{
  check(!SALA.mundo.saida.argola && !/julg/.test(SALA.mundo.saida.para) && SALA.esconderijo.tampa.argola, 'sem trava: a saída para a s11 é uma porta aberta (sem argola); a única coisa que julga na cidade é a tampa da gema, fora do caminho');
  const [ex, ez] = [X1, SALA.mundo.saida.z];
  const pe = SALA.escada.pe;
  check(dentro(pe, PR) && dentro([ex - 0.5, ez], PR) && !Object.values(SALA.casas).some((h) => dentro(pe, h.rect)), `do pé da escada das fachadas (${pe.join('; ')}) à porta da s11 é o chão aberto da praça: nada a resolver no caminho`);
  const E = SALA.partes.praca.rect;
  check(Math.abs(SALA.placa_parede.p[0] - E[2]) < 0.1 && Math.abs(SALA.contador.p[0] - E[2]) < 0.1 && d2(XZ(SALA.placa_parede.p), XZ(SALA.contador.p)) <= 6 && d2(SALA.sino.p, XZ(SALA.placa_parede.p)) <= 5, `o sino mudo (${SALA.sino.p.join('; ')}), a placa de pressão na parede leste e o Contador no mesmo muro, a ${d2(XZ(SALA.placa_parede.p), XZ(SALA.contador.p)).toFixed(1)} m dela (ele anda pela parede até a placa: as histórias)`);
  const [[mx0, mz], [mx1]] = SALA.lema.muro;
  const beco = SALA.lema.beco;
  check(dentro(SALA.lema.p37, beco) && beco[1] > mz - 1e-9 && SALA.lema.p37[0] < mx1 - 2 && dentro([mx0, mz], PR), `o muro do lema (de x ${mx0} a ${mx1}, z ${mz}, virado para o norte) e o beco atrás dele: a p37 no canto morto (${SALA.lema.p37.join('; ')}), que da praça não se vê`);
  const H = SALA.casas;
  check(dentro(SALA.casas.H1.p38, H.H1.rect), 'a p38 fica embaixo da mesa de H1, a primeira casa para quem desce a escada («Acho que é o nome.» prepara a conversa)');
  check(H.H3.ele && H.H3.vazia === 'C3', 'o achado de ELE: no tampo da mesa de H3, o glifo com a figura que aponta para a cadeira vazia (o nome raspado)');
  const ret = { ...Object.fromEntries(Object.entries(H).map(([k, h]) => [k, h.rect])), escada: SALA.escada.faixa, beco: SALA.lema.beco, esconderijo: SALA.esconderijo.rect, mesa: [SALA.mesa_lance.p[0] - 1.2, SALA.mesa_lance.p[1] - 0.8, SALA.mesa_lance.p[0] + 1.2, SALA.mesa_lance.p[1] + 0.8] };
  const ks = Object.keys(ret);
  const bate = [];
  for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) if (sobre(ret[ks[i]], ret[ks[j]])) bate.push(`${ks[i]} × ${ks[j]}`);
  check(bate.length === 0 && Object.values(ret).every((r) => dentro([r[0], r[1]], PR) && dentro([r[2], r[3]], PR)), `as três casas, a escada, o beco, o canto escondido e a mesa de lance cabem na praça sem se sobrepor${bate.length ? ` (BATEM: ${bate.join(', ')})` : ''}`);
  const canal = SALA.canal;
  const cruza = Object.entries(H).filter(([, h]) => canal.some((p, i) => i > 0 && sobre(h.rect, [Math.min(p[0], canal[i - 1][0]) - 0.8, Math.min(p[1], canal[i - 1][1]) - 0.8, Math.max(p[0], canal[i - 1][0]) + 0.8, Math.max(p[1], canal[i - 1][1]) + 0.8])));
  check(cruza.length === 0 && canal.every(naSala) && !sobre(SALA.elevador.rect, [canal[2][0] - 0.8, canal[2][1], canal[2][0] + 0.8, canal[1][1]]), 'o canal (do arco do rio, pela praça e pela rua, até cair no cais) não passa por casa nenhuma nem pelo poço do elevador');
  const es = SALA.esconderijo;
  check(es.coberto && es.rect[3] <= H.H3.rect[1] + 1e-9 && dentro(H.H3.fundos, H.H3.rect, 0.01) && Math.abs(H.H3.fundos[1] - H.H3.rect[1]) < 1e-9 && dentro(XZ(es.tampa.p), es.rect, 0.1), 'o canto escondido fica entre os fundos de H3 e a parede norte, coberto (do balcão e dos terraços não se vê); só se entra pela porta baixa dos fundos de H3; a tampa na ponta leste');
  check(d2(H.H3.porta, [X1, SALA.mundo.saida.z]) > 5 && d2(H.H3.fundos, [SALA.mundo.entrada.x, Z0]) > 5, 'H3 fica no canto nordeste, longe da saída e do pé do balcão (ninguém tropeça no canto: é preciso entrar na casa)');
}

// ══ 3. A GEMA 3: o nome que falta ══
console.log('\n3. A gema 3 (eco e giz): o nome que falta');
const GEMA = cidadeNomes(SALA, { lex: LEX }); // (os nomes, a chave de um padrão, os pontos de uma palavra, NOME, a conversa e a tampa)
const { NM, S, PTS } = GEMA;
const PALAVRAS = new Map();
for (const w of LEX) {
  const p = PTS(w);
  if (p !== null) PALAVRAS.set(p, [...(PALAVRAS.get(p) || []), w.id]);
}
const PERG = GEMA.PERG;
const grade = (s) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => (s.has(r * 3 + c) ? '●' : '·')).join('')).join('/');
const FAM = SALA.familias;
// as regras simples de herança (quem pensa noutra regra): as operações de conjunto e «um pedaço de cada um» por região da grade
const REG = { 'linha de cima': [0, 1, 2], 'linha do meio': [3, 4, 5], 'linha de baixo': [6, 7, 8], 'coluna da esquerda': [0, 3, 6], 'coluna do meio': [1, 4, 7], 'coluna da direita': [2, 5, 8], 'duas de cima': [0, 1, 2, 3, 4, 5], 'duas de baixo': [3, 4, 5, 6, 7, 8], 'duas da esquerda': [0, 1, 3, 4, 6, 7], 'duas da direita': [1, 2, 4, 5, 7, 8], meio: [4], 'a volta': [0, 1, 2, 3, 5, 6, 7, 8], diagonal: [0, 4, 8], 'a outra diagonal': [2, 4, 6], cantos: [0, 2, 6, 8], lados: [1, 3, 5, 7] };
const RULES = { 'os pontos comuns (∩)': (a, b) => new Set([...a].filter((x) => b.has(x))), 'todos os pontos (∪)': (a, b) => new Set([...a, ...b]), 'os pontos de um só (△)': (a, b) => new Set([...a, ...b].filter((x) => a.has(x) !== b.has(x))), 'os de um sem os do outro': (a, b) => new Set([...a].filter((x) => !b.has(x))) };
for (const [rn, r] of Object.entries(REG)) {
  const R = new Set(r);
  RULES[`a ${rn} de um, o resto do outro`] = (a, b) => new Set([...[...a].filter((x) => R.has(x)), ...[...b].filter((x) => !R.has(x))]);
  RULES[`os comuns só na ${rn}`] = (a, b) => new Set([...a].filter((x) => b.has(x) && R.has(x)));
  RULES[`todos os pontos só na ${rn}`] = (a, b) => new Set([...a, ...b].filter((x) => R.has(x)));
}
const cabe = (rule, fam) => {
  const [p, q] = fam.velhos.map((k) => NM[k]);
  const c = S(NM[fam.crianca]);
  return S(rule(p, q)) === c || S(rule(q, p)) === c;
};
const C3 = NM[FAM.H3.crianca];
{
  const vis = Object.keys(NM).filter((k) => k !== FAM.H3.crianca);
  check(new Set(Object.values(SALA.nomes).map((v) => S(new Set(v)))).size === Object.keys(NM).length, `os ${Object.keys(NM).length} nomes são diferentes uns dos outros (cada Contável, um padrão)`);
  for (const [h, f] of Object.entries(FAM)) {
    const [p, q] = f.velhos.map((k) => NM[k]);
    const c = NM[f.crianca];
    note(`${h}: os mais velhos ${grade(p)} e ${grade(q)}; ${f.falta ? 'a cadeira vazia (o nome raspado)' : `a criança ${grade(c)}`}`);
  }
  check(['H1', 'H2'].every((h) => cabe(RULES['os pontos comuns (∩)'], FAM[h])) && ['H1', 'H2'].every((h) => [...NM[FAM[h].crianca]].every((x) => FAM[h].velhos.every((k) => NM[k].has(x)))), 'nas duas famílias inteiras, o nome da criança é exatamente os pontos que os dois mais velhos têm (MUNDO §12: «herda pedaços do padrão dos dois»; a família se vê no corpo)');
  const fit1 = Object.keys(RULES).filter((r) => cabe(RULES[r], FAM.H1));
  const fit2 = Object.keys(RULES).filter((r) => cabe(RULES[r], FAM.H2));
  const ambas = fit1.filter((r) => fit2.includes(r));
  check(ambas.length === 1 && ambas[0] === 'os pontos comuns (∩)', `das ${Object.keys(RULES).length} regras simples de herança (as de conjunto e «um pedaço de cada um» por linha, coluna, diagonal, cantos...), só «os pontos comuns» serve às duas famílias (H1 sozinha aceita ${fit1.length}: ${fit1.join('; ')}; H2 sozinha, ${fit2.length}): cada família é necessária`);
  const [p3, q3] = FAM.H3.velhos.map((k) => NM[k]);
  check(S(RULES['os pontos comuns (∩)'](p3, q3)) === S(C3), `o nome que falta em H3 é o que os dois mais velhos dela têm em comum: ${grade(C3)} (os pontos ${S(C3)})`);
  const outros = new Set();
  for (const r of Object.keys(RULES)) if (r !== 'os pontos comuns (∩)' && (fit1.includes(r) || fit2.includes(r))) for (const [a, b] of [[p3, q3], [q3, p3]]) outros.add(S(RULES[r](a, b)));
  check(!outros.has(S(C3)), `quem segue uma regra que só uma das famílias mostra chega a outro padrão (${outros.size} padrões diferentes): o eco abaixa a cabeça`);
  check(C3.size === 4 && vis.every((k) => S(NM[k]) !== S(C3)) && !PALAVRAS.has(S(C3)), `o nome que falta tem ${C3.size} pontos, não é nome de ninguém à vista nem os pontos de palavra nenhuma do léxico (ninguém o escreve por acaso escrevendo uma palavra)`);
  check(Object.values(NM).every((s) => S(s) !== PERG), `a pergunta, NOME (os pontos ${PERG}), não é o nome de ninguém: perguntar nunca chama alguém`);
  check(SALA.esconderijo.quem_vai === FAM.H3.velhos[0] && SALA.esconderijo.tampa.casas === 2, `quem vai ao canto é ${SALA.esconderijo.quem_vai}, um dos mais velhos de H3; a tampa tem duas casas: o nome dele ao lado do da criança (amar é escrever o padrão do outro ao lado do seu: MUNDO §12)`);
  // a conversa como regra (cidadeNomes.js, `resp`): só o nome que falta, na parede da casa dele, faz alguém se levantar
  const resp = GEMA.resp;
  const todos = [];
  for (let m = 1; m < 512; m++) todos.push(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((i) => m & (1 << i))));
  const vai = [];
  for (const h of Object.keys(FAM)) for (const s of todos) if (resp(h, s) === 'vai') vai.push([h, S(s)]);
  check(vai.length === 1 && vai[0][0] === 'H3' && vai[0][1] === S(C3), `das ${fmt(todos.length * 3)} coisas que se podem escrever nas três paredes (os 511 padrões de pontos × 3 casas), uma só faz alguém se levantar: o nome que falta, na parede de H3`);
  // a tampa (cidadeNomes.js, `tampa`): os dois nomes lado a lado, o de um dos mais velhos de H3 e o da criança, em qualquer ordem
  const [v1, v2] = FAM.H3.velhos.map((k) => NM[k]);
  const pares = [];
  for (const a of todos) for (const b of todos) if (GEMA.tampa(a, b)) pares.push([S(a), S(b)]);
  check(pares.length === 4 && GEMA.tampa(v1, C3) && GEMA.tampa(C3, v2) && !GEMA.tampa(C3, C3) && !GEMA.tampa(v1, v2), `a tampa abre com ${pares.length} pares de padrões das ${fmt(511 * 511)} maneiras de encher as duas casas: o nome de um dos dois mais velhos de H3 ao lado do da criança, em qualquer ordem (só a criança, ou só os dois mais velhos: recusa)`);
  globalThis.__G = { todos, resp };
}

// ══ 4. A SORTE E O CUSTO (L1) ══
console.log('\n4. A sorte e o custo de testar (a gema)');
const C = SALA.custo;
{
  const { todos } = globalThis.__G;
  const N = todos.length * 3;
  const p1 = 1 / N;
  check(p1 <= 1 / 1000, `p1 = 1 em ${fmt(N)} (um padrão ao acaso numa parede ao acaso); a tampa sozinha, sem seguir o mais velho, pede dois nomes lado a lado (um dos dois mais velhos e a criança, em qualquer ordem): 1 em ${fmt(Math.round((511 * 511) / 4))}`);
  const cTent = (k) => k * C.ponto + C.parar + C.eco + C.apagar; // escrever os pontos, parar, o eco vir e responder, apagar
  // o testador que não lê: primeiro os nomes à vista em todas as paredes; depois, só na casa da cadeira vazia (a mais suspeita), todos os padrões,
  // dos menores para os maiores
  const vis = Object.keys(SALA.nomes).filter((k) => k !== SALA.familias.H3.crianca);
  let T = vis.length * 3 * cTent(5);
  const ordem = todos.slice().sort((a, b) => a.size - b.size || S(a).localeCompare(S(b)));
  const pos = ordem.findIndex((s) => S(s) === S(new Set(SALA.nomes.C3)));
  for (let i = 0; i <= pos; i++) T += cTent(ordem[i].size);
  const TP = C.pensar_gema * 60;
  check(T >= 5 * TP, `o testador que não lê (os ${vis.length} nomes à vista nas três paredes, depois todos os padrões na parede de H3, dos menores para os maiores): ${pos + 1 + vis.length * 3} escritas, ~${min(T)}, ${(T / TP).toFixed(1)} vezes o pensar (~${C.pensar_gema} min; a faixa 3 pede 5)`);
  note(`quem pensa pela metade: (a) vê a cadeira vazia e escreve os nomes à vista: nada; (b) acha a regra errada (um pedaço de cada um, todos os pontos): o eco abaixa a cabeça, e ele testa as outras regras simples (poucos minutos: a conversa é de graça); (c) escreve só o nome da criança na tampa, sem o mais velho lá e sem o nome dele ao lado: a recusa (só o giz da tampa sai)`);
  globalThis.__T = { N, T, TP };
}

// ══ 5. OS ECOS ══
console.log('\n5. Os ecos');
{
  const E = SALA.ecos;
  const nasCasas = Object.values(SALA.casas).reduce((s, h) => s + h.ecos.length, 0);
  check(E.total === 35 && E.perto + E.longe === E.total && E.casas + E.praca === E.perto && nasCasas === E.casas, `${E.total} ecos (o Contador conta ${E.total} e, tocando o peito, 36): ${E.perto} perto (${E.casas} nas três casas, ${E.praca} na praça) e ${E.longe} longe (silhuetas baratas: ver §10.8)`);
  check(/nunca os 8/.test(E.somem), 'some no meio do gesto (o chamado) só quem está longe ou na praça: nunca os oito das três casas (a gema depende deles)');
}

// ══ 6. A RÉGUA ══
console.log('\n6. A régua');
{
  const { N, T, TP } = globalThis.__T;
  note(`Ficha (a gema 3): segredo de gema · I 2 (o nome é o corpo, e a criança herda o que os dois têm; quem foi chamado perdeu o nome, e o nome volta pela família) · O 2 · M 1 (a conversa pelo giz e a tampa) · Inf 2 (os nomes só aparecem perguntando; o lugar só quando o mais velho vai) · F 3 (p1 1 em ${fmt(N)}; T ideal ${min(T)}, ${(T / TP).toFixed(1)} ×) · nota 10 → faixa 3 · T pensar ~${C.pensar_gema} min`);
  note('A cidade: respiro (sem nota). O que entra pelo orçamento (o furo 3, ELE, o lema, a p37 e a p38, o Contador, o sino e a placa, o elevador, o portão do capítulo 5) está no lugar e não trava nada.');
}
console.log(fail ? '\nFALHOU' : '\nOK: Os Que Ficaram: o respiro sem trava, cada coisa do orçamento no seu lugar; a gema 3, o nome que falta, sai da família (os pontos comuns dos dois mais velhos) e só ele leva o mais velho ao canto escondido.');
process.exit(fail ? 1 : 0);
