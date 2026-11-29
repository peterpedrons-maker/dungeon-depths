// Verifica AS PASSAGENS QUE ESPERAM (docs/passagens/regras.md; proposta do enigmista, nada disto está no jogo). Uso: node tools/verify_passagens.mjs
// Quatro promessas vistas no capítulo 1 que só se abrem voltando com a ferramenta ou a palavra nova:
//   P1 · A Laje Pesada      (Biblioteca, Átrio)          placa que só o Peso afunda                      abre: o altar do Tribunal (marco `peso`)
//   P2 · O Mural sem Nome   (Biblioteca, Ala das Pedras) lacuna a giz: o nome da figura                   abre: cap. 2, s9 (o giz)
//   P3 · O Funil Parado     (corredor junto da Biblioteca) lacunas a giz «▢ ▢ PEQUENO CONFIRMADO» + Fogo + Peso  abre: cap. 2, s14 (COLOCAR)
//   P4 · A Porta dos Seis   (A Escadaria, patamar alto)  lacunas a giz sob os seis pontos: UM ZERO        abre: cap. 3, s10 (o Contador, a base 6)
// O que se prova, para cada uma:
//   (1) no capítulo 1 ela NÃO abre de jeito nenhum (nem testando à força com o que se tem);
//   (2) ela só abre depois de a chave existir na ordem do jogo, e o momento calculado é o declarado;
//   (3) na hora em que abre, há UMA solução só, e quem deduz chega a ela com o que já foi ensinado por canal forte (lido das listas de
//       tools/verify_vocabulario.mjs e tools/verify_c2_vocabulario.mjs, sem copiá-las); as armadilhas dão erro ou nenhuma resposta;
//   (4) o custo de chutar (quantas opções existem com o giz: os glifos de um símbolo só já avistados até ali);
//   (5) nenhuma fica no caminho obrigatório nem dentro de um puzzle, nenhuma palavra que ela ensina é exigida por um puzzle obrigatório, o erro
//       nunca trava, e as contas fixas (21 gemas, 21 furos, 46 folhas) não mudam.
import { readFileSync } from 'node:fs';

const LEX = JSON.parse(readFileSync(new URL('../src/story/lexicon.json', import.meta.url)));
const WORDS = Array.isArray(LEX) ? LEX : LEX.words || Object.values(LEX);
const BY = new Map(WORDS.map((w) => [w.id, w]));
const SINGLE = (id) => !!BY.get(id)?.g; // um símbolo só (as compostas, 'c', não cabem numa lacuna)
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
const NUM = (...n) => n.map((x) => `n${x}`);

let fail = false;
let avisos = 0;
const NOME = (w) => (BY.get(w)?.pt || w).split(' ')[0].toUpperCase();
const check = (c, msg) => {
  console.log(`${c ? '✓' : '✗'} ${msg}`);
  if (!c) fail = true;
};
const aviso = (msg) => {
  console.log(`! AVISO: ${msg}`);
  avisos++;
};

// ── a linha do tempo do jogo (t): cap. 1 = 1..24 (a ordem da planta); o altar do Tribunal = 24.5; cap. 2 = 101..118; cap. 3 = 201..217 ─────
const planta = JSON.parse(readFileSync(new URL('../src/scene/planta.json', import.meta.url)));
const CAP1_SALAS = planta.salas.map((s) => s.n);
check(CAP1_SALAS.length === 24, `a planta do capítulo 1 tem 24 salas (lida de src/scene/planta.json: ${CAP1_SALAS.length})`);
const tSala1 = (nome) => CAP1_SALAS.indexOf(nome) + 1;
const T_ALTAR = 24.5;
const s2 = (n) => 100 + n;
const s3 = (n) => 200 + n;
const quando = (t) => (t <= 24 ? `cap. 1, sala ${t} (${CAP1_SALAS[t - 1]})` : t === T_ALTAR ? 'o altar do Tribunal (fim do cap. 1)' : t < 200 ? `cap. 2, s${t - 100}` : `cap. 3, s${t - 200}`);

// ── o que o jogador vê e aprende, com o tempo: as listas de vocabulário dos dois capítulos (lidas dos verificadores, não copiadas) ─────────────
const fatia = (src, inicio, fim) => {
  const a = src.indexOf(inicio);
  const b = src.indexOf(fim, a);
  if (a < 0 || b < 0) throw new Error(`não achei ${inicio} no verificador de vocabulário`);
  return src.slice(a + inicio.length, b + 1); // inclui o ] ou o }
};
const v1 = readFileSync(new URL('./verify_vocabulario.mjs', import.meta.url), 'utf8');
const v2 = readFileSync(new URL('./verify_c2_vocabulario.mjs', import.meta.url), 'utf8');
const CAP1 = new Function('m', `return ${fatia(v1, 'const CAP1 = ', '];')};`)(m);
const FIM_CAP1 = new Function('m', `return ${fatia(v2, 'const FIM_CAP1 = ', '};')};`)(m);
const CAP2 = new Function('m', 'NUM', `return ${fatia(v2, 'const CAP2 = ', '];')};`)(m, NUM);
check(CAP1.length === 24 && CAP2.length === 18, `as listas de vocabulário seguem a ordem do jogo (cap. 1: ${CAP1.length} salas; cap. 2: ${CAP2.length})`);
// os títulos dos autos (giz no alto das entradas) também são AVISTADOS: os do cap. 1 lidos de src/story/autos.ts; os do cap. 2 são a sugestão
// de docs/cap2/puzzles.md («Os títulos dos autos»)
const autosSrc = readFileSync(new URL('../src/story/autos.ts', import.meta.url), 'utf8');
const AUTOS1_TODOS = [...autosSrc.matchAll(/'([^']+)':\s*'([^']+)'/g)].map(([, sala, w]) => ({ sala, t: tSala1(sala), w }));
check(AUTOS1_TODOS.length === 19 && AUTOS1_TODOS.every((a) => a.t > 0), `os 19 títulos dos autos do cap. 1 (src/story/autos.ts) caem em salas da planta`);
// (O Escuro fica sem título no jogo de hoje: não há espaço entre o arco e o teto, DESIGN.md §111. Não conta como avistado.)
const AUTOS1 = AUTOS1_TODOS.filter((a) => a.sala !== 'O Escuro');
const AUTOS2 = [[1, 'placa'], [2, 'igual'], [3, 'pena'], [5, 'pedra'], [6, 'fazer'], [7, 'contar'], [8, 'ponte'], [10, 'crime'], [12, 'nome'], [13, 'julgar'], [14, 'colocar'], [15, 'dizer'], [16, 'escrever'], [17, 'denovo'], [18, 'sentenca']].map(([n, w]) => ({ t: s2(n), w }));
// o capítulo 3 ainda não existe: só o que estas passagens precisam dele (HISTORIA.md F3, s10: o Contador conta as marcas de giz em base 6,
// «CINCO · UM ZERO · UM UM...»; é a 1ª vez que o ZERO aparece). [cap. 3] Se o projeto do cap. 3 mudar isso, a P4 muda junto.
const CAP3 = [{ t: s3(10), sala: 's10 o Contador (respiro 2)', mostra: [...m('demo', 'n0', 'n1', 'n5')] }];

const EVENTOS = []; // { t, w, canal }
CAP1.forEach((s, i) => s.mostra.forEach((x) => EVENTOS.push({ t: i + 1, ...x })));
FIM_CAP1.mostra.forEach((x) => EVENTOS.push({ t: T_ALTAR, ...x }));
CAP2.forEach((s, i) => s.mostra.forEach((x) => EVENTOS.push({ t: s2(i + 1), ...x })));
CAP3.forEach((s) => s.mostra.forEach((x) => EVENTOS.push({ t: s.t, ...x })));
[...AUTOS1, ...AUTOS2].forEach((a) => EVENTOS.push({ t: a.t, w: a.w, canal: 'titulo' }));
for (const e of EVENTOS) if (!BY.has(e.w)) throw new Error(`palavra fora do léxico: ${e.w}`);
const avistados = (t) => new Set(EVENTOS.filter((e) => e.t <= t).map((e) => e.w));
const sabe = (t, w) => EVENTOS.some((e) => e.t <= t && e.w === w && FORTES.has(e.canal));
const primeiro = (w, forte = false) => Math.min(...EVENTOS.filter((e) => e.w === w && (!forte || FORTES.has(e.canal))).map((e) => e.t), Infinity);
const umSimbolo = (t) => [...avistados(t)].filter(SINGLE);

// ── as ferramentas e as regras (o que a Casa faz e o jogador aprendeu, com a sala em que se aprende) ───────────────────────────────────────
const FERRAMENTA = { fogo: 1, peso: T_ALTAR, giz: s2(9) }; // o Fogo desde o Poço; o Peso no altar (DESIGN.md §77); o giz na s9 (§84)
const REGRA = {
  'placa-afunda-com-peso': s2(1), // s1 A Placa (e a placa da porta do Tribunal, logo depois do altar)
  'dado-pesa-um-grande': s2(2), // s2 Os Quatro Pratos: «IGUAL DOIS PEQUENO»
  'grande-pesa-dois-pequenos': 12, // a Balança do cap. 1 e a s2
  'nome-nao-e-peso': s2(12), // a Lacuna (e já a Balança do cap. 1)
  'julgamento-pelo-dado': s2(7), // a Placa que Julga: as peças travadas até o dado de Peso descansar
  'quantidade-antes-da-coisa': s2(14), // o Móbile: «COLOCAR UM PEQUENO» cai um pequeno
  'base-seis': s3(10), // o Contador
  'giz-escreve-na-lacuna': s2(9), // a cena do giz: a 1ª lacuna que ele preenche é a da s12, mas a lacuna já se vê desde o cap. 1
};
const tem = (t, f) => t >= FERRAMENTA[f];
const conhece = (t, r) => t >= REGRA[r];

// ── os lugares: o que é puzzle (ou o que um puzzle precisa ver) e o que é caminho obrigatório, em volta das promessas ───────────────────────
// (biblioteca.ts e docs/cap2/puzzles.md; o cenógrafo confere a planta e pode mexer no lugar exato, mantendo a zona fora destas listas)
const ZONAS_DE_PUZZLE = new Set([
  'bib:atrio-mesas', // a C-Bib (as lamparinas das 9 mesas)
  'bib:escritorio-grade', // a pista da C-Bib (a página de cabeça para baixo) e a cena do Escrivão
  'bib:papel-estante', // os livros que mentem (gema)
  'bib:aula-lousas', 'bib:aula-mural', // a Sala de Aula (p15)
  'bib:museu-pedestais', 'bib:museu-laje', // os nomes, a laje de VOCÊ (§113) e, no cap. 2, o Museu que pesa nomes (p22)
  'bib:atrio-elevador', // cap. 2, s9: o elevador (obrigatório)
  'esc:lances', // a Escadaria: os relevos de CASA e SALA são achado, não puzzle, mas a leitura deles não pode ser tapada
]);
const ZONAS_OBRIGATORIAS = new Set(['bib:atrio-travessia', 'bib:porta-s8', 'bib:atrio-elevador', 'esc:porta-saida', 'cap2:caminho']);

// ── as quatro passagens ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const NUMERO = { n0: 0, n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 }; // os algarismos (base 6: não há SEIS; `HISTORIA.md` H3, p15)
const QUANTIDADE = { ...NUMERO, todos: 'todos' }; // TODOS como quantidade = tudo o que o funil tem
const MARCAS_E_FINAIS = new Set(['conf', 'boato', 'perg', 'mem', 'atravessar', 'denovo', 'lancar']); // nenhuma resposta é marca nem verbo de final

const P = [];

// P1 · A Laje Pesada · placa. No Átrio, ao lado da entrada, no chão, uma placa (a MESMA cara da placa da porta do Tribunal e da s1) diante de
// uma laje de parede com a cara das promessas. Afunda com pedra ou com o dado de Peso parado nela (a regra do cap. 2, docs/cap2 §1.2); gente
// não afunda; o dado de outra face «bate seco». Não há pedra solta na Biblioteca. Enquanto o dado está nela, a laje fica embaixo; por dentro,
// uma argola (E/AGIR) a abaixa de novo: ninguém fica preso.
P.push({
  id: 'P1', nome: 'A Laje Pesada', zona: 'bib:atrio-parede-entrada', visto: tSala1('A Biblioteca'), tipo: 'placa (só o Peso afunda)',
  abreDeclarado: T_ALTAR, revisita: { t: s2(9), como: 's9, a volta à Biblioteca (o térreo, antes do elevador)' },
  guarda: { camara: 'eu', folhaExtra: 'p28' }, nivel: 1, erro: 'nenhum (não há o que errar: a placa só não afunda)',
  // o que dá para pôr na placa, com o que se tem em t; a laje abre se o peso parado nela for maior que zero
  tentativas(t) {
    const pesos = [{ o: 'o jogador em cima', w: 0 }, { o: 'o dado de Fogo', w: 0 }];
    if (tem(t, 'peso')) pesos.push({ o: 'o dado de Peso', w: 2 });
    // pedras soltas na Biblioteca: nenhuma (as pedras do Museu estão nos pratos, presas; no cap. 2 também)
    return pesos.map((p) => ({ jeito: p.o, abre: p.w > 0 }));
  },
  deduz(t) {
    return tem(t, 'peso') ? ['o dado de Peso na placa'] : [];
  },
  armadilhas: [['pisar na placa', 'nada: a Casa não pesa gente (a regra da s1, e a da p19)'], ['o dado de Fogo na placa', 'bate seco; no cap. 1 sem legenda ([DECIDIR 3])']],
  custo: () => 'nada a chutar: com o Peso, um gesto; sem ele, nenhum gesto abre',
});

// P2 · O Mural sem Nome · lacuna a giz. Na Ala das Pedras, na fileira dos murais com figura (ESCREVER, LER, ESCRIVÃO, SENTENÇA: a figura em cima,
// a palavra talhada embaixo, com moldura), um 5º mural igual: a figura é um TOCO DE GIZ deitado, sozinho (sem mão, sem risco); embaixo, no lugar
// da palavra, a lacuna (a pedra polida emoldurada). A regra que a fileira ensina: cada figura com o seu nome. O nome de um objeto é o rótulo
// talhado nele, e o giz tem o dele no Museu dos Nomes (cap. 1). Escrever o nome certo: a laje do mural corre. Errado: o giz desbota (é boato).
const OBJETOS_ROTULADOS = { porta: 'porta', chave: 'chave', livro: 'livro', mesa: 'mesa', sino: 'sino', giz: 'giz', dado: 'dado', pedra: 'pedra' }; // Museu (cap. 1) e as pedras da s5
P.push({
  id: 'P2', nome: 'O Mural sem Nome', zona: 'bib:pedras-murais', visto: tSala1('A Biblioteca'), tipo: 'lacuna a giz (o nome da figura)',
  abreDeclarado: FERRAMENTA.giz, revisita: { t: s2(9), como: 's9, depois da cena do giz ([cenógrafo] uma volta natural pelo térreo, ver regras.md §5)', confirmar: true },
  guarda: { camara: 'ver', folhaExtra: 'p29' }, nivel: 2, erro: 'o giz desbota em ~2 s; a lacuna fica limpa',
  figura: 'giz',
  tentativas(t) {
    if (!tem(t, 'giz')) return [];
    return umSimbolo(t).map((w) => ({ jeito: w, abre: w === OBJETOS_ROTULADOS[this.figura] }));
  },
  deduz(t) {
    if (!tem(t, 'giz')) return [];
    // o nome da coisa desenhada = o rótulo que o jogador LEU nela (canal forte), e uma coisa tem um rótulo só
    const nomes = Object.entries(OBJETOS_ROTULADOS).filter(([obj, w]) => obj === this.figura && sabe(t, w)).map(([, w]) => w);
    return nomes;
  },
  armadilhas: [
    ['ESCREVER', 'o que o giz FAZ (sem moldura: é verbo); o mural de ESCREVER é o vizinho, com a mão: a figura aqui é só a coisa'],
    ['PEDRA', 'o giz é pedra-sabão, e PEDRA se aprende na s5; mas o rótulo do giz no Museu é GIZ'],
    ['DADO', 'a outra coisa que ele leva na mão; o Museu tem os dois, cada um com o seu rótulo'],
    ['ESCRIVÃO', 'quem usa o giz; não cabe (são dois símbolos) e já tem o mural dele ao lado'],
  ],
});

// P3 · O Funil Parado · lacunas a giz + Fogo + Peso. Uma balancinha de pratos (IGUAL assenta no meio), TRAVADA por pinos até o dado de Peso descansar
// num prato (a regra do julgamento do cap. 2). No prato da ESQUERDA, presas por grampos (a Casa não as ergue): um GRANDE com TRÊS talhado, um
// PEQUENO com CINCO, um PEQUENO com QUATRO (os nomes, não os pesos). Sobre o prato da DIREITA, um funil com quatro PEQUENOS sem número, à vista.
// Na parede: «▢ ▢ PEQUENO CONFIRMADO», com um soquete. Preenchidas as duas casas, o Fogo acende a frase e a Casa a CUMPRE (o funil da s14);
// depois, o dado de Peso num prato julga: IGUAL, a parede corre; senão, o travessão pende (MAIS no prato que desce), escuro de 2,5 s, e a Casa repõe
// (as pedras sobem para o funil, o giz das casas some).
const ESQ = [{ tam: 'grande', nome: 'n3' }, { tam: 'pequeno', nome: 'n5' }, { tam: 'pequeno', nome: 'n4' }];
const PESO = { grande: 2, pequeno: 1 };
const FUNIL = 4;
const pesoEsq = ESQ.reduce((s, p) => s + PESO[p.tam], 0);
const julga = (verbo, num, lado) => {
  // devolve 'abre' | 'MAIS esq' | 'MAIS dir' | 'nada' (a frase não age: o giz desbota)
  if (verbo !== 'colocar' || !(num in QUANTIDADE)) return 'nada';
  const q = QUANTIDADE[num] === 'todos' ? FUNIL : QUANTIDADE[num];
  if (q > FUNIL) return 'nada'; // o funil não tem tantos: a frase é boato, não faz nada
  const e = pesoEsq + (lado === 'esq' ? 2 : 0);
  const d = q + (lado === 'dir' ? 2 : 0);
  return e === d ? 'abre' : e > d ? 'MAIS esq' : 'MAIS dir';
};
P.push({
  id: 'P3', nome: 'O Funil Parado', zona: 'cap1:corredor-biblioteca-balanca', visto: tSala1('A Biblioteca'), tipo: 'lacunas a giz numa ordem (COLOCAR) + Fogo + Peso',
  abreDeclarado: s2(14), revisita: { t: s2(14), como: 'depois da s14 ([cenógrafo] a 2ª metade do cap. 2 tem de passar por ali: ver regras.md §5)', confirmar: true },
  guarda: { camara: 'contar', folhaExtra: 'p30' }, nivel: 4, erro: 'o travessão pende para o lado mais pesado, escuro de 2,5 s, a Casa repõe',
  tentativas(t) {
    if (!(tem(t, 'giz') && tem(t, 'fogo') && tem(t, 'peso'))) return [];
    const ws = umSimbolo(t);
    const out = [];
    for (const v of ws) for (const n of ws) for (const lado of ['esq', 'dir']) out.push({ jeito: `${v} ${n} PEQUENO · dado ${lado}`, v, n, lado, abre: julga(v, n, lado) === 'abre' });
    return out;
  },
  deduz(t) {
    // quem deduz: sabe o verbo do funil (COLOCAR, a demonstração da s14) e as regras; faz a conta
    if (!(tem(t, 'giz') && sabe(t, 'colocar') && conhece(t, 'quantidade-antes-da-coisa') && conhece(t, 'dado-pesa-um-grande') && conhece(t, 'grande-pesa-dois-pequenos') && conhece(t, 'nome-nao-e-peso') && conhece(t, 'julgamento-pelo-dado'))) return [];
    const sol = [];
    for (const n of Object.keys(QUANTIDADE)) if (sabe(t, n)) for (const lado of ['esq', 'dir']) if (julga('colocar', n, lado) === 'abre') sol.push(`COLOCAR ${n} PEQUENO · dado ${lado}`);
    return sol;
  },
  armadilhas: [
    [['colocar', 'n1', 'dir'], 'copiar a demonstração da s14 («COLOCAR UM PEQUENO»)'],
    [['colocar', 'n3', 'dir'], 'contar as pedras da esquerda (três), sem ver o tamanho'],
    [['colocar', 'n4', 'dir'], 'esquecer o peso do dado (o dado pesa como um GRANDE, s2)'],
    [['colocar', 'todos', 'dir'], '«tudo o que o funil tem»'],
    [['colocar', 'n2', 'esq'], 'o dado no prato errado (a esquerda já é a mais pesada)'],
    [['colocar', 'n3', 'esq'], 'ler o nome do GRANDE (TRÊS) como peso'],
    [['pegar', 'n2', 'dir'], 'PEGAR (a ordem da s12): as pedras da esquerda estão presas, a Casa não ergue nada'],
    [['acender', 'n2', 'dir'], 'o hábito do cap. 1 («ACENDER DOIS»): não há braseiro pequeno ali, a frase não age'],
  ],
});

// P4 · A Porta dos Seis · lacunas a giz. A portinha que já existe no patamar alto da Escadaria (R4: seis pontos de bronze, fechada, «abre num
// capítulo posterior», PUZZLES.md sala 19) ganha embaixo duas lacunas lado a lado (a cara das promessas). A Casa lê as duas como um número e
// acende, um por um, tantos pontos de bronze quanto ele vale (até seis); se passar de seis, os seis piscam; se faltar, os acesos se apagam; o
// giz desbota. Seis pontos = seis = UM ZERO (a base 6 do Contador, cap. 3, s10). Não há SEIS num glifo só (a p15 dela: «aqui o seis não existe»).
const valor = (a, b) => (a in NUMERO && b in NUMERO ? NUMERO[a] * 6 + NUMERO[b] : null);
P.push({
  id: 'P4', nome: 'A Porta dos Seis', zona: 'esc:patamar-alto-portinha', visto: tSala1('A Escadaria'), tipo: 'lacunas a giz (um número que a língua do cap. 1 e 2 não escreve)',
  abreDeclarado: s3(10), revisita: { t: s3(10), como: 'cap. 3, depois do Contador ([cenógrafo] a planta do cap. 3 ainda não existe)', confirmar: true },
  guarda: { camara: 'alguem', folha: 'uma das 5 folhas em segredo do cap. 3 ([DECIDIR 2])' }, nivel: 3, erro: 'os pontos de bronze contam o número escrito e o giz desbota',
  tentativas(t) {
    if (!tem(t, 'giz')) return [];
    const ws = umSimbolo(t);
    const out = [];
    for (const a of ws) for (const b of ws) out.push({ jeito: `${a} ${b}`, a, b, abre: valor(a, b) === 6 });
    return out;
  },
  deduz(t) {
    if (!(tem(t, 'giz') && conhece(t, 'base-seis'))) return [];
    const sol = [];
    for (const a of Object.keys(NUMERO)) for (const b of Object.keys(NUMERO)) if (sabe(t, a) && sabe(t, b) && valor(a, b) === 6) sol.push(`${a} ${b}`);
    return sol;
  },
  armadilhas: [
    [['n5', 'n1'], 'CINCO e UM (somar): em base 6 é 31; os seis piscam (passou)'],
    [['n1', 'n5'], 'UM e CINCO: é 11; os seis piscam'],
    [['n3', 'n3'], 'TRÊS e TRÊS: é 21; os seis piscam'],
    [['n0', 'n1'], 'ZERO e UM (a ordem ao contrário): vale um; um ponto acende e apaga'],
    [['n1', 'n1'], 'UM e UM: é 7 (o menor número de dois algarismos sem ZERO); os seis piscam'],
  ],
});

// ── as provas ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const FIM_CAP1_T = 24; // antes do altar
const resumo = [];
for (const p of P) {
  console.log(`\n── ${p.id} · ${p.nome} · ${p.tipo} · nível ${p.nivel}`);
  // (1) no capítulo 1, nada abre (nem testando tudo)
  const cap1 = p.tentativas(FIM_CAP1_T).filter((x) => x.abre);
  check(cap1.length === 0, `no capítulo 1 (até o Tribunal, antes do altar) nenhuma tentativa abre (${p.tentativas(FIM_CAP1_T).length} tentativas possíveis)`);
  // a promessa se vê antes da chave
  check(p.visto <= 24 && p.visto < p.abreDeclarado, `a promessa se vê no cap. 1 (${quando(p.visto)}), antes da chave`);
  // (2) o 1º momento em que abre (testando à força) e o 1º em que se deduz
  const TS = [...new Set([...Array.from({ length: 24 }, (_, i) => i + 1), T_ALTAR, ...Array.from({ length: 18 }, (_, i) => s2(i + 1)), ...Array.from({ length: 17 }, (_, i) => s3(i + 1))])].sort((a, b) => a - b);
  const tForca = TS.find((t) => p.tentativas(t).some((x) => x.abre));
  const tDeduz = TS.find((t) => p.deduz(t).length > 0);
  check(tForca === p.abreDeclarado, `só abre depois da chave: o 1º momento em que alguma tentativa abre é ${quando(tForca)} (declarado: ${quando(p.abreDeclarado)})`);
  check(tDeduz === p.abreDeclarado, `e é também quando se DEDUZ (${quando(tDeduz)}): ninguém abre antes de poder entender`);
  // (3) solução única na hora em que abre
  const ok = p.tentativas(p.abreDeclarado).filter((x) => x.abre);
  const ded = p.deduz(p.abreDeclarado);
  check(ok.length === 1, `uma solução só entre ${p.tentativas(p.abreDeclarado).length} tentativas possíveis: ${ok.map((x) => x.jeito).join(' | ')}`);
  check(ded.length === 1, `quem deduz chega a uma resposta só: ${ded.join(' | ')}`);
  // a revisita natural
  if (p.revisita.t < p.abreDeclarado) check(false, `a revisita natural (${quando(p.revisita.t)}) vem antes de a passagem poder abrir`);
  else if (p.revisita.confirmar) aviso(`${p.id}: o jogador tem de passar de novo por ali em ${p.revisita.como}`);
  else check(true, `o jogador passa de novo por ali sem desvio: ${p.revisita.como}`);
  // (5) lugar
  check(!ZONAS_DE_PUZZLE.has(p.zona) && !ZONAS_OBRIGATORIAS.has(p.zona), `o lugar (${p.zona}) não é puzzle, nem o que um puzzle precisa ver, nem caminho obrigatório`);
  resumo.push(p);
}

// ── as armadilhas de cada uma ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log('\n── As armadilhas (o hábito, a leitura apressada, o desenho do glifo)');
{
  const p2 = P[1];
  for (const [w, porque] of p2.armadilhas) {
    const id = { ESCREVER: 'escrever', PEDRA: 'pedra', DADO: 'dado', 'ESCRIVÃO': 'escrivao' }[w];
    const abre = SINGLE(id) && id === OBJETOS_ROTULADOS[p2.figura];
    check(!abre, `P2 · ${w}: não abre (${SINGLE(id) ? 'desbota' : 'não cabe numa lacuna'}): ${porque}`);
  }
  const giz = BY.get('giz').g;
  const esc = BY.get('escrever').g;
  check(giz.F === 'full' && !esc.F && JSON.stringify(giz.l) === JSON.stringify(esc.l), 'P2 · a leitura pelo desenho: GIZ e ESCREVER têm o mesmo risco (6-2); só a moldura (coisa) os separa, e a figura é uma coisa');
  check(sabe(s2(9), 'giz') && primeiro('giz', true) <= 24, `P2 · o nome do giz foi ensinado no cap. 1 (${quando(primeiro('giz', true))}, rótulo no Museu): no cap. 1 já se SABE a resposta e falta só a ferramenta`);
}
{
  for (const [[v, n, lado], porque] of P[2].armadilhas) {
    const r = julga(v, n, lado);
    check(r !== 'abre', `P3 · ${v.toUpperCase()} ${n} · dado ${lado}: ${r === 'nada' ? 'a frase não age, o giz desbota' : `o travessão pende (${r})`}: ${porque}`);
  }
  const somaNomes = ESQ.reduce((s, p) => s + NUMERO[p.nome], 0);
  check(somaNomes > FUNIL && !Object.values(NUMERO).includes(somaNomes), `P3 · ler os NOMES como pesos (TRÊS + CINCO + QUATRO = ${somaNomes}) não dá número que caiba numa casa nem no funil: nenhuma resposta`);
  check(!ESQ.some((p) => p.nome === 'n2') && ESQ.length !== 2, 'P3 · nenhum atalho por coincidência: nenhuma pedra se chama DOIS e são três pedras, não duas');
  const comDadoEsq = Object.keys(QUANTIDADE).some((n) => julga('colocar', n, 'esq') === 'abre');
  check(!comDadoEsq, `P3 · com o dado na esquerda nada iguala (${pesoEsq} + 2 contra no máximo ${FUNIL}): o dado vai onde as pedras caem`);
  check(primeiro('colocar') === s2(14) && primeiro('colocar', true) === s2(14), `P3 · COLOCAR não é avistado antes da s14 (1ª vez: ${quando(primeiro('colocar'))}, pela demonstração): antes dela, nem copiando dá para escrever o verbo`);
}
{
  for (const [[a, b], porque] of P[3].armadilhas) {
    const v = valor(a, b);
    check(v !== 6, `P4 · ${a} ${b}: ${porque}`);
  }
  check(primeiro('n0') === s3(10), `P4 · o ZERO não é avistado antes do Contador (1ª vez: ${quando(primeiro('n0'))})`);
  const numCap2 = umSimbolo(s2(18)).filter((w) => w in NUMERO);
  const menor = Math.min(...numCap2.flatMap((a) => numCap2.map((b) => valor(a, b))).filter((v) => v !== null));
  check(menor > 6, `P4 · com os algarismos que se têm no cap. 2 (${numCap2.join(', ')}), o menor número de dois algarismos é ${menor}: os seis sempre piscam (passou); o erro aponta para um algarismo menor que UM, que só o Contador mostra`);
}

// ── (4) o custo de chutar ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log('\n── O custo de chutar (média de tentativas ao acaso sem repetir = (n + 1) / 2; o tempo de uma tentativa é estimado)');
const SEG = { P2: 8, P3: 30, P4: 14 }; // P2: um glifo + desbotar; P3: dois glifos, acender, o dado, o julgamento, o escuro e a reposição; P4: dois glifos + a contagem
const fmt = (s) => (s < 120 ? `${Math.round(s)} s` : s < 7200 ? `${(s / 60).toFixed(1)} min` : `${(s / 3600).toFixed(0)} h`);
{
  const n = umSimbolo(s2(9)).length;
  const coisas = umSimbolo(s2(9)).filter((w) => BY.get(w).g.F === 'full').length;
  console.log(`  P2 · na s9, ${n} glifos de um símbolo já avistados: ao acaso, ~${((n + 1) / 2).toFixed(0)} tentativas (~${fmt(((n + 1) / 2) * SEG.P2)}); só as COISAS (com moldura): ${coisas} (~${((coisas + 1) / 2).toFixed(0)}); quem lê a figura: 1`);
  check(n >= 30, 'P2 · chutar sai caro (mais de 30 opções)');
}
{
  const t = s2(14);
  const n = umSimbolo(t).length;
  const nums = Object.keys(QUANTIDADE).filter((w) => avistados(t).has(w)).length;
  const cego = n * n * 2;
  const sabeVerbo = nums * 2;
  console.log(`  P3 · antes da s14: 0 soluções ao alcance (COLOCAR nunca foi avistado). Na s14: às cegas, ${n} × ${n} × 2 lados = ${cego} tentativas (~${fmt(((cego + 1) / 2) * SEG.P3)})`);
  console.log(`       sabendo só o verbo (a demonstração), ${nums} quantidades × 2 lados = ${sabeVerbo} (~${((sabeVerbo + 1) / 2).toFixed(1)} tentativas, ~${fmt(((sabeVerbo + 1) / 2) * SEG.P3)}, se a Casa só apagasse a luz)`);
  // com o lado à vista: o jogador sobe ou desce o número conforme o travessão (o dado na direita, onde as pedras caem)
  const busca = (ordem) => {
    let k = 0;
    for (const nn of ordem) {
      k++;
      const r = julga('colocar', nn, 'dir');
      if (r === 'abre') return k;
    }
    return Infinity;
  };
  const piores = [busca(['n1', 'n2']), busca(['n4', 'n3', 'n2']), busca(['n3', 'n1', 'n2'])];
  console.log(`       com o lado à vista (MAIS no prato que desce, como no cap. 2 [DECIDIR 3]), quem não faz a conta e só sobe ou desce o número acha em ${Math.min(...piores)} a ${Math.max(...piores)} julgamentos (~${fmt(Math.max(...piores) * SEG.P3)}); quem faz a conta: 1`);
  check(Math.max(...piores) <= 3, 'P3 · o erro ensina a conta (mostra o lado) sem virar oráculo do VERBO: sem COLOCAR, o travessão nem é julgado');
}
{
  const n2 = umSimbolo(s2(18)).length;
  const n3 = umSimbolo(s3(10)).length;
  const numsCap2 = umSimbolo(s2(18)).filter((w) => w in QUANTIDADE || w === 'mais' || w === 'menos').length;
  console.log(`  P4 · no cap. 2, com o giz: ${n2} × ${n2} = ${n2 * n2} pares de glifos avistados e NENHUM certo (falta o ZERO); só os de número (${numsCap2}): ${numsCap2 * numsCap2} pares, nenhum certo`);
  console.log(`       no cap. 3, depois do Contador: ${n3 * n3} pares ao acaso (~${fmt(((n3 * n3 + 1) / 2) * SEG.P4)}); só algarismos: 36 (~${((36 + 1) / 2).toFixed(1)} tentativas, ~${fmt(18.5 * SEG.P4)}); quem conta os pontos: 1`);
}

// ── (5) fora do caminho, o que ensinam e as contas fixas ──────────────────────────────────────────────────────────────────────────────────
console.log('\n── O que elas guardam e as contas fixas');
const EXIGE = new Map(); // palavra -> 1ª sala obrigatória que a exige
CAP1.forEach((s, i) => s.exige.forEach((w) => EXIGE.has(w) || EXIGE.set(w, i + 1)));
CAP2.forEach((s, i) => s.exige.forEach((w) => EXIGE.has(w) || EXIGE.set(w, s2(i + 1))));
for (const p of P) {
  const w = p.guarda.camara;
  if (!w) continue;
  check(BY.has(w) && SINGLE(w), `${p.id} · a câmara ensina ${NOME(w)} (um símbolo só, do léxico): o glifo talhado e, embaixo, o desenho`);
  check(!EXIGE.has(w) || EVENTOS.some((e) => e.w === w && FORTES.has(e.canal) && e.t < EXIGE.get(w)), `${p.id} · nenhum puzzle obrigatório dos caps. 1 e 2 depende de ${NOME(w)} (a câmara adianta; não substitui o achado do caminho)`);
  const titulos = [...AUTOS1, ...AUTOS2].filter((a) => a.w === w);
  if (titulos.length) console.log(`  ${p.id} · ${NOME(w)} é o título dos autos de ${titulos.map((a) => (a.t <= 24 ? CAP1_SALAS[a.t - 1] : `s${a.t - 100} do cap. 2`)).join(' e de ')}, avistado sem se ler: a câmara o paga`);
  const ouve = EVENTOS.filter((e) => e.w === w && e.t < p.abreDeclarado && !FORTES.has(e.canal) && e.canal !== 'titulo').length;
  if (ouve) console.log(`  ${p.id} · antes de abrir, ${NOME(w)} aparece ${ouve} vez(es) só por canal fraco (fala, frase): a câmara é o 1º ensino forte`);
  check(!sabe(p.abreDeclarado - 0.01, w), `${p.id} · ${NOME(w)} ainda não tinha sido ensinado por canal forte antes de a câmara abrir (ela ensina de verdade)`);
}
for (const p of P) {
  const respostas = p.id === 'P2' ? ['giz'] : p.id === 'P3' ? ['colocar', 'n2'] : p.id === 'P4' ? ['n1', 'n0'] : [];
  check(respostas.every((w) => !MARCAS_E_FINAIS.has(w)), `${p.id} · nenhuma resposta é marca nem verbo de final (NÃO, CONFIRMADO, DE NOVO, LANÇAR): nada ensaia o gesto do fim`);
}
check(P.every((p) => !/trava|perde/.test(p.erro)), 'o erro nunca trava nem tira nada: desbota, ou a Casa repõe (P3, com o escuro de 2,5 s de sempre)');
const GEMAS = [3, 3, 3, 4, 4, 4];
const FOLHAS = { 1: 18, 2: 9, 3: 7, 4: 6, 5: 4, 6: 2 }; // HISTORIA.md H4 (sem o relato e a nota)
const SEGREDO_CAP3 = 5; // HISTORIA.md F3: 7 folhas, 2 no caminho, 5 em segredos
const gemasNovas = P.filter((p) => p.guarda.gema).length;
const furosNovos = P.filter((p) => p.guarda.furo).length;
const folhasCap3 = P.filter((p) => p.guarda.folha && p.abreDeclarado > 200 && p.abreDeclarado < 300).length;
const folhasCap2 = P.filter((p) => p.guarda.folha && p.abreDeclarado > 100 && p.abreDeclarado < 200).length;
check(gemasNovas === 0 && GEMAS.reduce((a, b) => a + b) === 21, 'as gemas continuam 21 (3, 3, 3, 4, 4, 4): nenhuma passagem guarda gema');
check(furosNovos === 0, 'os furos redondos continuam 21: nenhuma câmara tem furo de luz (a luz delas é fresta, vela ou brasa)');
check(folhasCap2 === 0, 'as 9 folhas do cap. 2 (p19 a p27) ficam onde o docs/cap2/puzzles.md as pôs: nenhuma passagem do cap. 2 guarda folha');
check(folhasCap3 <= SEGREDO_CAP3 && Object.values(FOLHAS).reduce((a, b) => a + b) === 46, `a folha da P4 sai das ${SEGREDO_CAP3} em segredo do cap. 3 (ainda sem lugar): o total continua 46`);

const extras = P.filter((p) => p.guarda.folhaExtra).map((p) => p.guarda.folhaExtra);
console.log(`  (se o Pedro quiser folhas A MAIS, as do narrador (textos.md §2) cabem: ${P.filter((p) => p.guarda.folhaExtra).map((p) => `${p.guarda.folhaExtra} na ${p.id}`).join(', ')}; o total vai de 46 para ${46 + extras.length}, [DECIDIR 2])`);
// a lacuna nunca fica no lugar da marca (textos.md §3.0, de acordo): as frases com lacuna e onde ela cai
const FRASES = { P2: [null], P3: [null, null, 'pequeno', 'conf'], P4: [null, null] }; // (P2: o mural, uma palavra só, sem marca; P4: um número)
for (const [id, f] of Object.entries(FRASES)) {
  const ultima = f[f.length - 1];
  check(f.length === 1 || f.indexOf(null) >= 0 && (id === 'P4' || (ultima !== null && MARCAS_E_FINAIS.has(ultima))), `${id} · a lacuna não cai no lugar da marca (${f.map((w) => (w === null ? '▢' : w.toUpperCase())).join(' ')})`);
}

// ── as frases propostas pelo narrador (docs/passagens/textos.md §3), conferidas com a mesma régua ───────────────────────────────────────────
console.log('\n── As frases do textos.md §3, conferidas (o que muda de lá para cá está em regras.md §6)');
{
  // L1 «ABRIR ▢ CONFIRMADO»: as frases ABRIR + coisa + CONFIRMADO que o jogo já DEMONSTRA (a Casa obedece à vista)
  const DEMONSTRADAS = [{ t: tSala1('A Antecâmara Fria'), w: 'porta', onde: 'R5, a cal «ABRIR PORTA CONFIRMADO»' }, { t: s2(17), w: 'pedra', onde: 's17, o segredo da p27 «ABRIR PEDRA CONFIRMADO»' }];
  const leituras = (t) => DEMONSTRADAS.filter((d) => d.t <= t);
  check(leituras(s2(9)).length === 1, `L1 · na s9, uma leitura só já demonstrada: PORTA (${leituras(s2(9)).map((d) => d.onde).join('; ')})`);
  check(leituras(s2(18)).length === 2, `L1 · depois da s17, duas leituras demonstradas (PORTA e PEDRA), e a promessa é uma parede DE PEDRA: quem volta tarde tem duas respostas boas; pede regra que escolha uma (ou a Casa aceita as duas)`);
  // L2 «ACENDER ▢ BRASEIRO CONFIRMADO» diante de três braseiros acesos: só números servem
  const nums = Object.keys(QUANTIDADE).filter((w) => avistados(s2(9)).has(w)).length;
  check(nums <= 8, `L2 · a lacuna é um número entre ${nums} já avistados: ao acaso ~${((nums + 1) / 2).toFixed(1)} tentativas (~${fmt(((nums + 1) / 2) * SEG.P2)}); é contar, nível 1: vale como promessa, não como passagem que custa pensar (regras.md §6)`);
  // B1 «ACENDER PEDRA CONFIRMADO»: a pedra recebe o Fogo no cap. 1 ou não recebe
  console.log('  · B1 · se a pedra aceita o Fogo no cap. 1, quem joga fogo em tudo abre sem ler (o cap. 1 abriria); se não aceita até o jogador aprender PEDRA, a Casa estaria lendo a cabeça dele (nada mágico sem regra): as duas saídas quebram uma regra; fica de fora (observação, não prova)');
  // B2 «ACENDER DE NOVO BRASEIRO CONFIRMADO» + Eco: a regra do Eco ainda não existe (docs/cap2/puzzles.md §3.6, item 4)
  console.log('  · B2 · depende da regra do Eco (cap. 3), que ainda não foi projetada: fica guardada para a 5ª passagem, quando o Eco existir (observação)');
}

// ── o ritmo ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// (o capítulo em que o jogador a ABRE de fato: o da revisita natural; a P1 pode abrir logo depois do altar, mas o caminho a traz na s9)
const capDe = (t) => (t <= 24.5 ? 1 : t < 200 ? 2 : 3);
const porCap = (c) => P.filter((p) => capDe(p.revisita.t) === c).map((p) => p.id);
console.log(`\n── O ritmo (pela volta natural): no cap. 2: ${porCap(2).join(', ')}; no cap. 3: ${porCap(3).join(', ')}`);
check(porCap(1).length === 0 && porCap(2).length === 3 && porCap(3).length === 1, '3 abrem no capítulo 2 (duas na volta à Biblioteca, uma na 2ª metade) e 1 no capítulo 3; nenhuma no capítulo 1');
const porVolta = new Map();
P.forEach((p) => porVolta.set(p.revisita.t, (porVolta.get(p.revisita.t) || 0) + 1));
check(Math.max(...porVolta.values()) <= 2, `nunca mais de duas na mesma volta (${[...porVolta].map(([t, k]) => `${quando(t)}: ${k}`).join('; ')})`);

console.log(`\nResumo: ${P.map((p) => `${p.id} ${p.nome} (abre: ${quando(p.abreDeclarado)}; guarda ${NOME(p.guarda.camara)}${p.guarda.folha ? ' + folha' : ''})`).join(' · ')}`);
console.log(fail ? '\nFALHOU' : `\nOK: as quatro passagens só abrem depois da chave, têm uma solução só, ninguém as abre chutando e nada do caminho depende delas${avisos ? ` (${avisos} avisos para o cenógrafo: a volta natural)` : ''}.`);
process.exit(fail ? 1 : 0);
