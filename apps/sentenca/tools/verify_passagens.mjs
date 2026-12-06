// Verifica AS PASSAGENS QUE ESPERAM (docs/passagens/regras.md; o projeto é do enigmista; a peça entrou no jogo pelo cenógrafo, src/scene/passagem.ts).
// Uso: node tools/verify_passagens.mjs
// Quatro promessas vistas no capítulo 1 que só se abrem voltando com a ferramenta ou a palavra nova:
//   P1 · A Laje Pesada      (Biblioteca, Átrio, canto da entrada)  placa que só o Peso afunda                 abre: o altar do Tribunal (marco `peso`)
//   P2 · O Mural sem Nome   (Biblioteca, Ala das Pedras)          lacuna a giz: o nome da figura              abre: cap. 2, s9 (o giz)
//   P3 · O Funil Parado     (o corredor do Pano para a Biblioteca) «▢ ▢ PEQUENO CONFIRMADO» + Fogo + Peso      abre: cap. 2, s14 (COLOCAR)
//   P4 · A Porta dos Seis   (A Escadaria, galeria alta)           lacunas a giz junto dos seis pontos: UM ZERO abre: cap. 3, s10 (o Contador, a base 6)
// No jogo de hoje (só o capítulo 1, com o altar) as quatro são PROMESSA; só a P1 pode abrir, e só depois do altar (o caminho de volta à
// Biblioteca fica livre). A P2, a P3 e a P4 pedem o giz (cap. 2); a regra da P3 (o funil, COLOCAR, o julgamento) ainda não está no código.
// O que se prova, para cada uma:
//   (1) no capítulo 1, antes do altar, ela NÃO abre de jeito nenhum (nem testando à força com o que se tem);
//   (2) ela só abre depois de a chave existir na ordem do jogo, e o momento calculado é o declarado;
//   (3) na hora em que abre, há UMA solução só, e quem deduz chega a ela com o que já foi ensinado por canal forte (lido das listas de
//       tools/verify_vocabulario.mjs e tools/verify_c2_vocabulario.mjs, sem copiá-las); as armadilhas dão erro ou nenhuma resposta;
//   (4) o custo de chutar (quantas opções existem com o giz: os glifos de um símbolo só já avistados até ali);
//   (5) nenhuma fica no caminho obrigatório nem dentro de um puzzle, nenhuma palavra que ela ensina é exigida por um puzzle obrigatório, o erro
//       nunca trava, e as contas fixas (21 gemas, 21 furos; 46 folhas + as 3 das passagens = 49) batem;
//   (6) o que está no código bate com a regra (lido de biblioteca.ts, respiro4.ts, herpages.ts, progress.ts e passagem.ts);
//   (7) o leitor do giz (uma cópia do readGlyph de passagem.ts) lê a resposta escrita do jeito de gente (avisos para o motor).
import { readFileSync } from 'node:fs';

const rd = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const LEX = JSON.parse(rd('../src/story/lexicon.json'));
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
const planta = JSON.parse(rd('../src/scene/planta.json'));
const CAP1_SALAS = planta.salas.map((s) => s.n);
check(CAP1_SALAS.length === 24, `a planta do capítulo 1 tem 24 salas (lida de src/scene/planta.json: ${CAP1_SALAS.length})`);
const tSala1 = (nome) => CAP1_SALAS.indexOf(nome) + 1;
const T_ALTAR = 24.5;
const s2 = (n) => 100 + n;
const s3 = (n) => 200 + n;
const quando = (t) => (t <= 24 ? `cap. 1, sala ${Math.floor(t)} (${CAP1_SALAS[Math.floor(t) - 1]})` : t === T_ALTAR ? 'o altar do Tribunal (fim do cap. 1)' : t < 200 ? `cap. 2, s${t - 100}` : `cap. 3, s${t - 200}`);
const capDe = (t) => (t <= 24.5 ? 1 : t < 200 ? 2 : 3);

// ── o que o jogador vê e aprende, com o tempo: as listas de vocabulário dos dois capítulos (lidas dos verificadores, não copiadas) ─────────────
const fatia = (src, inicio, fim) => {
  const a = src.indexOf(inicio);
  const b = src.indexOf(fim, a);
  if (a < 0 || b < 0) throw new Error(`não achei ${inicio} no verificador de vocabulário`);
  return src.slice(a + inicio.length, b + 1); // inclui o ] ou o }
};
const v1 = rd('./verify_vocabulario.mjs');
const v2 = rd('./verify_c2_vocabulario.mjs');
const CAP1 = new Function('m', `return ${fatia(v1, 'const CAP1 = ', '];')};`)(m);
const CAMARAS = new Function('m', `return ${fatia(v1, 'const CAMARAS = ', '];')};`)(m); // (as câmaras: achado opcional, fora da conta do ensino)
const FIM_CAP1 = new Function('m', `return ${fatia(v2, 'const FIM_CAP1 = ', '};')};`)(m);
const CAP2 = new Function('m', 'NUM', `return ${fatia(v2, 'const CAP2 = ', '];')};`)(m, NUM);
check(CAP1.length === 24 && CAP2.length === 18, `as listas de vocabulário seguem a ordem do jogo (cap. 1: ${CAP1.length} salas; cap. 2: ${CAP2.length})`);
// os títulos dos autos (giz no alto das entradas) também são AVISTADOS: os do cap. 1 lidos de src/story/autos.ts; os do cap. 2 são a sugestão
// de docs/cap2/puzzles.md («Os títulos dos autos»)
const autosSrc = rd('../src/story/autos.ts');
// (o autos.ts tem os dois capítulos: os do cap. 1 caem nas salas da planta dele; os do cap. 2, nas salas da lista CAP2 de verify_c2_vocabulario.mjs)
const AUTOS_TODOS = [...autosSrc.matchAll(/'([^']+)':\s*'([^']+)'/g)].map(([, sala, w]) => ({ sala, t: tSala1(sala), w }));
const AUTOS1_TODOS = AUTOS_TODOS.filter((a) => a.t > 0);
const salaC2 = (nome) => CAP2.findIndex((x) => x.sala.replace(/^s\d+ /, '').startsWith(nome)) + 1;
const AUTOS2_CODIGO = AUTOS_TODOS.filter((a) => a.t === 0).map((a) => ({ t: salaC2(a.sala) ? s2(salaC2(a.sala)) : 0, w: a.w, sala: a.sala }));
check(AUTOS1_TODOS.length === 19, `os 19 títulos dos autos do cap. 1 (src/story/autos.ts) caem em salas da planta`);
check(AUTOS2_CODIGO.every((a) => a.t > 0), `os títulos dos autos do cap. 2 (src/story/autos.ts) caem em salas do cap. 2 (${AUTOS2_CODIGO.filter((a) => !a.t).map((a) => a.sala).join(', ') || 'todos'})`);
// (O Escuro fica sem título no jogo de hoje: não há espaço entre o arco e o teto, DESIGN.md §111. Não conta como avistado.)
const AUTOS1 = AUTOS1_TODOS.filter((a) => a.sala !== 'O Escuro');
// os do cap. 2: os do código (src/story/autos.ts), e, para as salas que ainda não os têm, a sugestão de docs/cap2/puzzles.md
const AUTOS2_SUGESTAO = [[1, 'placa'], [2, 'igual'], [3, 'pena'], [5, 'pedra'], [6, 'fazer'], [7, 'contar'], [8, 'ponte'], [10, 'crime'], [12, 'nome'], [13, 'julgar'], [14, 'colocar'], [15, 'dizer'], [16, 'escrever'], [17, 'denovo'], [18, 'sentenca']].map(([n, w]) => ({ t: s2(n), w }));
const AUTOS2 = [...AUTOS2_CODIGO, ...AUTOS2_SUGESTAO.filter((a) => !AUTOS2_CODIGO.some((c) => c.t === a.t))];
// o capítulo 3 ainda não existe: só o que estas passagens precisam dele (HISTORIA.md F3, s10: o Contador conta as marcas de giz em base 6,
// «CINCO · UM ZERO · UM UM...»; é a 1ª vez que o ZERO aparece). [cap. 3] Se o projeto do cap. 3 mudar isso, a P4 muda junto.
const CAP3 = [{ t: s3(10), sala: 's10 o Contador (respiro 2)', mostra: [...m('demo', 'n0', 'n1', 'n5')] }];

const EVENTOS = []; // { t, w, canal }  (as câmaras NÃO entram: são opcionais)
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
  'placa-afunda-com-peso': T_ALTAR, // a placa da porta do Tribunal, logo depois do altar (e a s1 do cap. 2)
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
// (biblioteca.ts, respiro4.ts e docs/cap2/puzzles.md; o cenógrafo pode mexer no lugar exato, mantendo a zona fora destas listas)
const ZONAS_DE_PUZZLE = new Set([
  'bib:atrio-mesas', // a C-Bib (as lamparinas das 9 mesas)
  'bib:escritorio-grade', // a pista da C-Bib (a página de cabeça para baixo) e a cena do Escrivão
  'bib:papel-estante', // os livros que mentem (gema)
  'bib:aula-lousas', 'bib:aula-mural', // a Sala de Aula (p15)
  'bib:museu-pedestais', 'bib:museu-laje', // os nomes, a laje de VOCÊ (§113) e, no cap. 2, o Museu que pesa nomes (p22)
  'bib:atrio-elevador', // cap. 2, s9: o elevador (obrigatório)
  'esc:lances', 'esc:relevos-chao', // a Escadaria: os relevos de CASA e SALA são achado, não puzzle, mas a leitura deles não pode ser tapada
  'sala:balanca', // a Balança do cap. 1 (as balancinhas da P3 longe dela)
]);
// caminho obrigatório: o que a passagem não pode tapar nem estreitar (passar AO LADO dela é bom: é como a promessa se vê)
const ZONAS_OBRIGATORIAS = new Set(['bib:atrio-travessia', 'bib:porta-s8', 'bib:atrio-elevador', 'esc:porta-saida', 'cap2:caminho']);

// ── as quatro passagens ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const NUMERO = { n0: 0, n1: 1, n2: 2, n3: 3, n4: 4, n5: 5 }; // os algarismos (base 6: não há SEIS; `HISTORIA.md` H3, p15)
const QUANTIDADE = { ...NUMERO, todos: 'todos' }; // TODOS como quantidade = tudo o que o funil tem
const MARCAS_E_FINAIS = new Set(['conf', 'boato', 'perg', 'mem', 'atravessar', 'denovo', 'lancar']); // nenhuma resposta é marca nem verbo de final

const P = [];

// P1 · A Laje Pesada · placa. No Átrio, no canto da entrada (embaixo da passarela), um cômodo de pedra cuja frente é a parede da promessa; no chão
// à frente, uma placa (a MESMA cara da placa da porta do Tribunal). No jogo: abre com o dado de face 2 (Peso) PARADO na placa, e fica aberta (é
// salva, marco `p1`): não precisa da argola de dentro da regra antiga. Gente não afunda; o Fogo bate seco, sem legenda. Não há pedra solta na
// Biblioteca. Como o Peso chega no altar e o caminho de volta fica livre, ela JÁ PODE abrir no fim do cap. 1 (a volta natural é a s9 do cap. 2).
P.push({
  id: 'P1', nome: 'A Laje Pesada', zona: 'bib:atrio-canto-entrada', visto: tSala1('A Biblioteca'), tipo: 'placa (só o Peso afunda)',
  abreDeclarado: T_ALTAR, revisita: { t: s2(9), como: 's9, a volta à Biblioteca (o térreo, antes do elevador)' },
  cedo: { t: T_ALTAR, como: 'no fim do cap. 1, voltando do Tribunal à Biblioteca com o Peso (opcional; o caminho de volta fica livre)' },
  guarda: { camara: 'eu', folha: 'p28', aMais: true }, nivel: 1, erro: 'nenhum (não há o que errar: a placa só não afunda)',
  // o que dá para pôr na placa, com o que se tem em t; a laje abre se o peso parado nela for maior que zero
  tentativas(t) {
    const pesos = [{ o: 'o jogador em cima', w: 0 }, { o: 'o dado de Fogo', w: 0 }];
    if (tem(t, 'peso')) pesos.push({ o: 'o dado de Peso', w: 2 });
    // pedras soltas na Biblioteca: nenhuma (as pedras do Museu estão nos pratos, presas; no cap. 2 também)
    return pesos.map((p) => ({ jeito: p.o, abre: p.w > 0 }));
  },
  deduz(t) {
    return tem(t, 'peso') && conhece(t, 'placa-afunda-com-peso') ? ['o dado de Peso na placa'] : [];
  },
  armadilhas: [['pisar na placa', 'nada: a Casa não pesa gente (a regra das placas, e a da p19)'], ['o dado de Fogo na placa', 'bate seco; sem legenda no cap. 1 ([DECIDIR 3])']],
});

// P2 · O Mural sem Nome · lacuna a giz. Na Ala das Pedras, os murais com figura (ESCREVER, LER, ESCRIVÃO, SENTENÇA: a figura em cima, a palavra
// talhada embaixo) seguem na parede de fora; o 5º mural, igual, fica virando o canto, na parede do fundo da ala, ao lado de SENTENÇA: a figura é um
// TOCO DE GIZ deitado, sozinho; embaixo, no lugar da palavra, a lacuna. Ao lado dele, a porta que corre. O nome de um objeto é o rótulo talhado
// nele, e o giz tem o dele no Museu dos Nomes (cap. 1). No jogo: lê o giz quando o jogador para de riscar; GIZ abre; outro glifo: nada acontece,
// e o giz fica (a Casa não apaga giz; o jogador apaga).
const OBJETOS_ROTULADOS = { porta: 'porta', chave: 'chave', livro: 'livro', mesa: 'mesa', sino: 'sino', giz: 'giz', dado: 'dado', pedra: 'pedra' }; // Museu (cap. 1) e as pedras da s5
P.push({
  id: 'P2', nome: 'O Mural sem Nome', zona: 'bib:pedras-parede-do-fundo', visto: tSala1('A Biblioteca'), tipo: 'lacuna a giz (o nome da figura)',
  abreDeclarado: FERRAMENTA.giz, revisita: { t: s2(9), como: 's9, depois da cena do giz ([cenógrafo] uma volta natural pelo térreo, ver regras.md §5)', confirmar: true },
  guarda: { camara: 'ver', folha: 'p29', aMais: true }, nivel: 2, erro: 'nada acontece; o giz fica (o jogador apaga e escreve de novo)',
  figura: 'giz',
  tentativas(t) {
    if (!tem(t, 'giz')) return [];
    return umSimbolo(t).map((w) => ({ jeito: w, abre: w === OBJETOS_ROTULADOS[this.figura] }));
  },
  deduz(t) {
    if (!tem(t, 'giz')) return [];
    // o nome da coisa desenhada = o rótulo que o jogador LEU nela (canal forte), e uma coisa tem um rótulo só
    return Object.entries(OBJETOS_ROTULADOS).filter(([obj, w]) => obj === this.figura && sabe(t, w)).map(([, w]) => w);
  },
  armadilhas: [
    ['ESCREVER', 'o que o giz FAZ (sem moldura: é verbo); o mural de ESCREVER está na mesma ala, com a mão: a figura aqui é só a coisa'],
    ['PEDRA', 'o giz é pedra-sabão, e PEDRA se aprende na s5; mas o rótulo do giz no Museu é GIZ'],
    ['DADO', 'a outra coisa que ele leva na mão; o Museu tem os dois, cada um com o seu rótulo'],
    ['ESCRIVÃO', 'quem usa o giz; não cabe (são dois símbolos) e já tem o mural dele na ala'],
  ],
});

// P3 · O Funil Parado · lacunas a giz + Fogo + Peso. MUDOU DE LUGAR (cenógrafo, 29/11): no corredor de ENTRADA da Biblioteca (do Pano para ela),
// trecho reto, parede oeste; não no corredor da Biblioteca para a Balança (uma balancinha com pedras numeradas logo antes daquele puzzle o
// confundiria). Uma balancinha de pratos TRAVADA por pinos. No prato da ESQUERDA (de quem olha a parede), presas por grampos: um GRANDE com
// TRÊS talhado, um PEQUENO com CINCO, um PEQUENO com QUATRO (os nomes, não os pesos). Sobre o prato da DIREITA, um funil com quatro PEQUENOS sem
// número. Na parede: «▢ ▢ PEQUENO CONFIRMADO», com um soquete. A regra (do cap. 2, ainda NÃO no código; no cap. 1 nada reage): preenchidas as duas
// casas, o Fogo acende a frase e a Casa a CUMPRE (o funil da s14); depois, o dado de Peso num prato julga: IGUAL, a parede corre; senão, o
// travessão pende (MAIS no prato que desce), escuro de 2,5 s, e a Casa repõe as pedras no funil (o giz das casas fica: a Casa não apaga giz).
const ESQ = [{ tam: 'grande', nome: 'n3' }, { tam: 'pequeno', nome: 'n5' }, { tam: 'pequeno', nome: 'n4' }];
const PESO = { grande: 2, pequeno: 1 };
const FUNIL = 4;
const pesoEsq = ESQ.reduce((s, p) => s + PESO[p.tam], 0);
const julga = (verbo, num, lado) => {
  // devolve 'abre' | 'MAIS esq' | 'MAIS dir' | 'nada' (a frase não age)
  if (verbo !== 'colocar' || !(num in QUANTIDADE)) return 'nada';
  const q = QUANTIDADE[num] === 'todos' ? FUNIL : QUANTIDADE[num];
  if (q > FUNIL) return 'nada'; // o funil não tem tantos: a frase é boato, não faz nada
  const e = pesoEsq + (lado === 'esq' ? 2 : 0);
  const d = q + (lado === 'dir' ? 2 : 0);
  return e === d ? 'abre' : e > d ? 'MAIS esq' : 'MAIS dir';
};
P.push({
  id: 'P3', nome: 'O Funil Parado', zona: 'cap1:corredor-pano-biblioteca', corredor: ['O Pano', 'A Biblioteca'], visto: tSala1('A Biblioteca'),
  tipo: 'lacunas a giz numa ordem (COLOCAR) + Fogo + Peso',
  abreDeclarado: s2(14), revisita: { t: s2(14), como: 'depois da s14 ([cenógrafo] a 2ª metade do cap. 2 tem de passar pelo corredor do Pano para a Biblioteca: ver regras.md §5)', confirmar: true },
  guarda: { camara: 'contar', folha: 'p30', aMais: true }, nivel: 4, erro: 'o travessão pende para o lado mais pesado, escuro de 2,5 s, a Casa repõe as pedras',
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

// P4 · A Porta dos Seis · lacunas a giz. MUDOU DE LUGAR (cenógrafo, 29/11): a portinha dos seis saiu do canto do patamar alto (z = -7,25) para a
// GALERIA do patamar alto (a mesma parede esquerda, z = -5), onde cabe a câmara; a porta é a pedra lavrada das passagens com os seis pontos de
// bronze, e as duas lacunas ficam AO LADO, na parede fixa (o giz não anda com a laje que afunda). A Casa lê as duas casas como um número de dois
// algarismos (valor = esquerda · 6 + direita) e acende um ponto a cada 0,4 s: seis, a parede afunda; mais, os seis piscam e apagam; menos, os
// acesos se apagam; um glifo que não é algarismo: nada. O giz fica no erro (o jogador apaga). Seis = UM ZERO (o Contador, cap. 3, s10).
const valor = (a, b) => (a in NUMERO && b in NUMERO ? NUMERO[a] * 6 + NUMERO[b] : null);
P.push({
  id: 'P4', nome: 'A Porta dos Seis', zona: 'esc:galeria-alta', visto: tSala1('A Escadaria'), tipo: 'lacunas a giz (um número que a língua dos caps. 1 e 2 não escreve)',
  abreDeclarado: s3(10), revisita: { t: s3(10), como: 'cap. 3, depois do Contador ([cenógrafo] a planta do cap. 3 ainda não existe)', confirmar: true },
  guarda: { camara: 'alguem', folha: 'p31', segredoCap3: true }, nivel: 3, erro: 'os pontos de bronze contam o número escrito; o giz fica',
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
    [['n0', 'n0'], 'ZERO e ZERO: vale zero; nenhum ponto acende (ver o aviso do leitor: o "zero" não pode parecer "não li")'],
  ],
});

// ── as provas ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
const ANTES_DO_ALTAR = 24;
for (const p of P) {
  console.log(`\n── ${p.id} · ${p.nome} · ${p.tipo} · nível ${p.nivel}`);
  // (1) no capítulo 1, antes do altar, nada abre (nem testando tudo)
  const cap1 = p.tentativas(ANTES_DO_ALTAR).filter((x) => x.abre);
  check(cap1.length === 0, `no capítulo 1, antes do altar, nenhuma tentativa abre (${p.tentativas(ANTES_DO_ALTAR).length} tentativas possíveis)`);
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
  // a revisita natural (e, se houver, o momento mais cedo em que já dá para voltar)
  if (p.cedo) check(p.cedo.t === p.abreDeclarado && p.cedo.t <= p.revisita.t, `já pode abrir ${p.cedo.como}`);
  if (p.revisita.t < p.abreDeclarado) check(false, `a revisita natural (${quando(p.revisita.t)}) vem antes de a passagem poder abrir`);
  else if (p.revisita.confirmar) aviso(`${p.id}: o jogador tem de passar de novo por ali em ${p.revisita.como}`);
  else check(true, `o jogador passa de novo por ali sem desvio: ${p.revisita.como}`);
  // (5) lugar
  check(!ZONAS_DE_PUZZLE.has(p.zona) && !ZONAS_OBRIGATORIAS.has(p.zona), `o lugar (${p.zona}) não é puzzle, nem o que um puzzle precisa ver, nem tapa o caminho obrigatório`);
}
// no jogo de hoje (o capítulo 1 inteiro, com o altar): só a P1 pode abrir
{
  const hoje = P.filter((p) => p.tentativas(T_ALTAR).some((x) => x.abre)).map((p) => p.id);
  check(hoje.length === 1 && hoje[0] === 'P1', `no jogo de hoje (só o cap. 1, com o altar) só a P1 pode abrir, e só depois do altar (abrem: ${hoje.join(', ') || 'nenhuma'})`);
}

// ── as armadilhas de cada uma ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
console.log('\n── As armadilhas (o hábito, a leitura apressada, o desenho do glifo)');
{
  const p2 = P[1];
  for (const [w, porque] of p2.armadilhas) {
    const id = { ESCREVER: 'escrever', PEDRA: 'pedra', DADO: 'dado', 'ESCRIVÃO': 'escrivao' }[w];
    const abre = SINGLE(id) && id === OBJETOS_ROTULADOS[p2.figura];
    check(!abre, `P2 · ${w}: não abre (${SINGLE(id) ? 'nada acontece' : 'não cabe numa lacuna'}): ${porque}`);
  }
  const giz = BY.get('giz').g;
  const esc = BY.get('escrever').g;
  check(giz.F === 'full' && !esc.F && JSON.stringify(giz.l) === JSON.stringify(esc.l), 'P2 · a leitura pelo desenho: GIZ e ESCREVER têm o mesmo risco (6-2); a moldura (coisa) os separa, e a figura é uma coisa');
  check(sabe(s2(9), 'giz') && primeiro('giz', true) <= 24, `P2 · o nome do giz foi ensinado no cap. 1 (${quando(primeiro('giz', true))}, rótulo no Museu): no cap. 1 já se SABE a resposta e falta só a ferramenta`);
}
{
  for (const [[v, n, lado], porque] of P[2].armadilhas) {
    const r = julga(v, n, lado);
    check(r !== 'abre', `P3 · ${v.toUpperCase()} ${n} · dado ${lado}: ${r === 'nada' ? 'a frase não age' : `o travessão pende (${r})`}: ${porque}`);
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
const SEG = { P2: 8, P3: 30, P4: 14 }; // P2: um glifo + apagar; P3: dois glifos, acender, o dado, o julgamento, o escuro e a reposição; P4: dois glifos + a contagem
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
  const busca = (ordem) => {
    let k = 0;
    for (const nn of ordem) {
      k++;
      if (julga('colocar', nn, 'dir') === 'abre') return k;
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

// ── (5) o que elas guardam e as contas fixas ──────────────────────────────────────────────────────────────────────────────────────────────
console.log('\n── O que elas guardam e as contas fixas');
const EXIGE = new Map(); // palavra -> 1ª sala obrigatória que a exige
CAP1.forEach((s, i) => s.exige.forEach((w) => EXIGE.has(w) || EXIGE.set(w, i + 1)));
CAP2.forEach((s, i) => s.exige.forEach((w) => EXIGE.has(w) || EXIGE.set(w, s2(i + 1))));
for (const p of P) {
  const w = p.guarda.camara;
  check(BY.has(w) && SINGLE(w), `${p.id} · a câmara ensina ${NOME(w)} (um símbolo só, do léxico): o glifo talhado e, embaixo, o desenho`);
  const c = CAMARAS.find((x) => x.p === p.id);
  check(!!c && c.mostra.length === 1 && c.mostra[0].w === w && c.mostra[0].canal === 'figura' && c.cap === capDe(p.abreDeclarado), `${p.id} · está em verify_vocabulario.mjs (CAMARAS) como figura de ${NOME(w)} no cap. ${capDe(p.abreDeclarado)}, fora da conta do ensino (opcional)`);
  check(!EXIGE.has(w) || EVENTOS.some((e) => e.w === w && FORTES.has(e.canal) && e.t < EXIGE.get(w)), `${p.id} · nenhum puzzle obrigatório dos caps. 1 e 2 depende de ${NOME(w)} só pela câmara (ela adianta; não substitui o achado do caminho)`);
  const titulos = [...AUTOS1, ...AUTOS2].filter((a) => a.w === w);
  if (titulos.length) console.log(`  ${p.id} · ${NOME(w)} é o título dos autos de ${titulos.map((a) => (a.t <= 24 ? CAP1_SALAS[a.t - 1] : `s${a.t - 100} do cap. 2`)).join(' e de ')}, avistado sem se ler: a câmara o paga`);
  const ouve = EVENTOS.filter((e) => e.w === w && e.t < p.abreDeclarado && !FORTES.has(e.canal) && e.canal !== 'titulo').length;
  if (ouve) console.log(`  ${p.id} · antes de abrir, ${NOME(w)} aparece ${ouve} vez(es) só por canal fraco (fala, frase): a câmara é o 1º ensino forte`);
  if (!sabe(p.abreDeclarado - 0.01, w)) check(true, `${p.id} · ${NOME(w)} ainda não tinha sido ensinado por canal forte antes de a câmara poder abrir (ela ensina de verdade)`);
  else aviso(`[enigmista/narrador] ${p.id} · ${NOME(w)} já é ensinado por canal forte antes de a câmara poder abrir (${EVENTOS.filter((e) => e.w === w && FORTES.has(e.canal) && e.t < p.abreDeclarado).map((e) => (e.t <= 24 ? CAP1_SALAS[e.t - 1] : `s${e.t - 100} do cap. 2`)).join(', ')}): a câmara confirma, não ensina; decidir se a palavra dela muda`);
}
for (const p of P) {
  const respostas = p.id === 'P2' ? ['giz'] : p.id === 'P3' ? ['colocar', 'n2'] : p.id === 'P4' ? ['n1', 'n0'] : [];
  check(respostas.every((w) => !MARCAS_E_FINAIS.has(w)), `${p.id} · nenhuma resposta é marca nem verbo de final (NÃO, CONFIRMADO, DE NOVO, LANÇAR): nada ensaia o gesto do fim`);
}
check(P.every((p) => !/trava|perde/.test(p.erro)), 'o erro nunca trava nem tira nada: nada acontece, os pontos contam, ou a Casa repõe (P3, com o escuro de 2,5 s de sempre)');
// as folhas (HISTORIA.md H4): 46 do orçamento + 3 a mais das passagens (p28, p29, p30) = 49; a p31 da P4 é uma das 5 em segredo do cap. 3
const GEMAS = [3, 3, 3, 4, 4, 4];
const FOLHAS = { 1: 18, 2: 9, 3: 7, 4: 6, 5: 4, 6: 2 }; // HISTORIA.md H4 (sem o relato e a nota)
const SEGREDO_CAP3 = 5; // HISTORIA.md F3: 7 folhas, 2 no caminho, 5 em segredos
const base = Object.values(FOLHAS).reduce((a, b) => a + b);
const aMais = P.filter((p) => p.guarda.aMais).map((p) => p.guarda.folha);
const daCota3 = P.filter((p) => p.guarda.segredoCap3);
check(P.every((p) => !p.guarda.gema) && GEMAS.reduce((a, b) => a + b) === 21, 'as gemas continuam 21 (3, 3, 3, 4, 4, 4): nenhuma passagem guarda gema');
check(P.every((p) => !p.guarda.furo), 'os furos redondos continuam 21: nenhuma câmara tem furo de luz (a luz delas é fresta)');
check(base === 46 && aMais.join(',') === 'p28,p29,p30' && daCota3.length === 1 && daCota3[0].guarda.folha === 'p31' && daCota3.length <= SEGREDO_CAP3, `as folhas: 46 do orçamento + ${aMais.length} a mais (${aMais.join(', ')}) = ${base + aMais.length}; a p31 (P4) sai das ${SEGREDO_CAP3} em segredo do cap. 3`);
const historia = rd('../HISTORIA.md');
const h4 = historia.slice(historia.indexOf('### H4.'), historia.indexOf('\n---', historia.indexOf('### H4.')));
check(/Total: 49/.test(h4), 'HISTORIA.md H4 diz o mesmo total: 49');
// por capítulo, pela volta natural (o que a HISTORIA.md conta) e pelo mais cedo (o que o índice do caderno conta: HER_PAGES)
const porCapFolhas = (quandoDe) => {
  const c = { ...FOLHAS };
  for (const p of P) if (p.guarda.aMais) c[capDe(quandoDe(p))]++;
  return Object.values(c).join(', ');
};
const natural = porCapFolhas((p) => p.revisita.t);
const cedo = porCapFolhas((p) => (p.cedo ? p.cedo.t : p.revisita.t));
// (a H4 diz as duas contas: "pela volta natural ...: 18, 12, ..." e "pelo mais cedo: 19, 11, ..."; sem negrito, em qualquer quebra de linha)
const h4txt = h4.replace(/\*\*/g, '').replace(/\s+/g, ' ');
const seq = (re) => (h4txt.match(re)?.[1] ?? '').trim().replace(/[.,]$/, '');
const naturalH4 = seq(/volta natural[^:]*:\s*([\d, ]+\d)/);
const cedoH4 = seq(/mais cedo[^:]*:\s*([\d, ]+\d)/);
check(naturalH4 === natural, `por capítulo, pela volta natural: ${natural} (HISTORIA.md H4: ${naturalH4 || '?'})`);
if (cedoH4) check(cedoH4 === cedo, `por capítulo, pelo mais cedo (o índice do caderno; a p28 já no cap. 1): ${cedo} (HISTORIA.md H4: ${cedoH4})`);
else console.log(`  pelo mais cedo em que já se pode achar (o índice do caderno): ${cedo} (a p28 já no cap. 1, depois do altar)`);
if (!/p28[^\n]*(cap\. 1|capítulo 1)/.test(h4)) aviso('[narrador] HISTORIA.md H4 diz que a p28 se acha no cap. 2; ela já pode ser achada no fim do cap. 1 (depois do altar), e o índice do caderno do cap. 1 conta 19 + a nota. Vale uma linha lá (e em I1: "P1 (Átrio, Peso, cap. 2)" → "fim do cap. 1 ou cap. 2")');
// a lacuna nunca fica no lugar da marca (textos.md §3.0, de acordo): as frases com lacuna e onde ela cai
const FRASES = { P2: [null], P3: [null, null, 'pequeno', 'conf'], P4: [null, null] }; // (P2: o mural, uma palavra só, sem marca; P4: um número)
for (const [id, f] of Object.entries(FRASES)) {
  const ultima = f[f.length - 1];
  check(f.length === 1 || (f.indexOf(null) >= 0 && (id === 'P4' || (ultima !== null && MARCAS_E_FINAIS.has(ultima)))), `${id} · a lacuna não cai no lugar da marca (${f.map((w) => (w === null ? '▢' : w.toUpperCase())).join(' ')})`);
}

// ── (6) o que está no código bate com a regra ─────────────────────────────────────────────────────────────────────────────────────────────
console.log('\n── O que está no jogo (lido do código)');
{
  const bib = rd('../src/scene/rooms/biblioteca.ts');
  const esc = rd('../src/scene/rooms/respiro4.ts');
  const her = rd('../src/story/herpages.ts');
  const prog = rd('../src/story/progress.ts');
  // P1: a face 2 parada na placa, e a folha p28
  check(/ctx\.die\.state === 'rest' && ctx\.die\.face === 2 && onP1Plate\(\)/.test(bib), "P1 · biblioteca.ts: abre só com o dado PARADO (state 'rest') de face 2 (Peso) na placa; o Fogo e o jogador não abrem");
  check(/id: 'p1'[^\n]*word: 'eu'[^\n]*page: 'p28'/.test(bib), "P1 · biblioteca.ts: a câmara de EU guarda a p28");
  // P2: GIZ abre
  check(/p2Read\.id === 'giz'\) p2\.open\(\)/.test(bib) && /id: 'p2'[^\n]*word: 'ver'/.test(bib), 'P2 · biblioteca.ts: GIZ na lacuna abre; a câmara é a de VER');
  // P3: o lugar (o corredor de entrada da Biblioteca), a frase, as pedras e o funil
  const p3z = bib.match(/const P3Z = Z1 \+ ([\d.]+);/);
  check(!!p3z && Number(p3z[1]) > 0 && CAP1_SALAS[tSala1('A Biblioteca') - 2] === P[2].corredor[0], `P3 · biblioteca.ts: no corredor de ENTRADA da Biblioteca (${p3z ? `Z1 + ${p3z[1]} m` : '?'}), o que vem de ${P[2].corredor[0]} (planta: ${CAP1_SALAS[tSala1('A Biblioteca') - 2]} → A Biblioteca); não no da Balança`);
  const solid = bib.match(/solid: \[\[P3X, BZ - [\d.]+, P3X \+ ([\d.]+), BZ/);
  const p3x = bib.match(/const P3X = (-?[\d.]+);/);
  if (solid && p3x) {
    const livre = 2 * Math.abs(Number(p3x[1])) - Number(solid[1]);
    check(livre >= 1.0, `P3 · a prateleira da balancinha deixa ${livre.toFixed(2)} m livres no corredor (o caminho não estreita abaixo de 1 m)`);
  } else check(false, 'P3 · não achei a largura do corredor nem a prateleira (P3X, solid) em biblioteca.ts');
  const frase = bib.match(/words: \[null, null, ([^\]]*)\], x: P3X/);
  const fraseIds = frase ? frase[1].split(',').map((s) => s.trim().replace(/'/g, '')) : [];
  const fraseOk = fraseIds.length === 2 && fraseIds.every((w) => BY.has(w)) && JSON.stringify([null, null, ...fraseIds]) === JSON.stringify(FRASES.P3);
  check(fraseOk, `P3 · biblioteca.ts: a frase é «▢ ▢ ${fraseIds.map((w) => (BY.has(w) ? NOME(w) : `'${w}' (FORA DO LÉXICO: não desenha nada)`)).join(' ')}»; a regra pede ${FRASES.P3.map((w) => (w ? `'${w}'` : '▢')).join(' ')}`);
  const pedras = [...(bib.match(/const stones[^;]*;/)?.[0] ?? '').matchAll(/\[(-?[\d.]+), (-?[\d.]+), ([\d.]+), '(n\d)'\]/g)].map((x) => ({ sz: Number(x[3]), nome: x[4] }));
  const maior = Math.max(...pedras.map((p) => p.sz));
  const lidas = pedras.map((p) => ({ tam: p.sz === maior ? 'grande' : 'pequeno', nome: p.nome }));
  check(pedras.length === 3 && JSON.stringify(lidas) === JSON.stringify(ESQ) && maior >= 1.4 * Math.max(...pedras.filter((p) => p.sz < maior).map((p) => p.sz)), `P3 · as pedras do prato da esquerda: ${pedras.map((p) => `${p.sz * 100} cm «${NOME(p.nome)}»`).join(', ')} = GRANDE TRÊS, PEQUENO CINCO, PEQUENO QUATRO`);
  // (as pedras do funil: um laço de N malhas, caixa (lado) ou dodecaedro (raio))
  const funil = bib.match(/for \(let i = 0; i < (\d+); i\+\+\) \{\s*const g = new THREE\.Mesh\(new THREE\.(Box|Dodecahedron)Geometry\(([\d.]+)/);
  check(!!funil && Number(funil[1]) === FUNIL, `P3 · o funil tem ${funil?.[1] ?? '?'} pedras (a regra: ${FUNIL})`);
  if (funil) {
    const dFunil = funil[2] === 'Box' ? Number(funil[3]) : 2 * Number(funil[3]);
    const pequenas = pedras.filter((p) => p.sz < maior).map((p) => p.sz);
    if (dFunil < 0.8 * Math.min(...pequenas))
      aviso(`[cenógrafo] P3 · as pedras do funil têm ~${(dFunil * 100).toFixed(0)} cm e as PEQUENAS do prato ${pequenas.map((s) => s * 100).join(' e ')} cm: parecem um TERCEIRO tamanho (seixo), e a conta 2 + 2 = 4 depende de elas serem PEQUENAS iguais às da esquerda. Antes de a regra entrar (cap. 2), o mesmo tamanho das pequenas (ou as pequenas do prato no tamanho delas)`);
    else check(true, `P3 · as pedras do funil (${(dFunil * 100).toFixed(0)} cm) têm o tamanho das PEQUENAS do prato (${pequenas.map((s) => Math.round(s * 100)).join(' e ')} cm): são PEQUENAS, não um terceiro tamanho`);
  }
  // P4: o lugar, a ordem das casas, a conta e o que abre
  const p4z = Number(esc.match(/const P4Z = (-?[\d.]+);/)?.[1]);
  const p4w = Number(esc.match(/const P4W = ([\d.]+);/)?.[1]);
  const dspan = Number(esc.match(/const DSPAN = ([\d.]+);/)?.[1]);
  const saida = planta.salas.find((s) => s.n === 'A Escadaria')?.saida;
  const dz = Number(saida?.[1]);
  const folga = Math.min(Math.abs(p4z + p4w / 2 - (dz - dspan)), Math.abs(p4z - p4w / 2 - (dz + dspan)));
  check(saida?.[0] === 'L' && Number.isFinite(folga) && (p4z + p4w / 2 < dz - dspan || p4z - p4w / 2 > dz + dspan) && folga >= 1, `P4 · respiro4.ts: na galeria alta (z = ${p4z}), na mesma parede da porta de saída (z = ${dz} ± ${dspan}), ${folga.toFixed(1)} m longe dela: se vê ao passar e não tapa a porta`);
  const gz = esc.match(/const gaps = \[P4Z - P4W \/ 2 - ([\d.]+), P4Z - P4W \/ 2 - ([\d.]+) - ([\d.]+)\][^\n]*nx: 1, nz: 0/);
  // (a parede olha para +x: quem a lê olha para -x, e a ESQUERDA dele é +z; gaps[0] é o mais perto da porta, com z maior)
  check(!!gz && /const \[a, b\] = p4Read\.map\(digit\)/.test(esc) && /const v = a \* 6 \+ b;/.test(esc), 'P4 · a casa da ESQUERDA (a mais perto da porta, z maior) é o algarismo de cima: valor = esquerda · 6 + direita');
  check(/\/\^n\[0-5\]\$\//.test(esc) && /if \(a < 0 \|\| b < 0\) (return;|\{[\s\S]{0,160}?return;)/.test(esc), 'P4 · só lê com as duas casas escritas, e só algarismos (n0 a n5): qualquer outro glifo, nada');
  check(/show\.n === 6\)[\s\S]{0,80}p4\.open\(\)/.test(esc) && /over: v > 6/.test(esc), 'P4 · seis abre; mais de seis, os seis piscam; menos, os acesos apagam (a conta se vê, ponto a ponto)');
  check(/id: 'p4'[\s\S]{0,200}word: 'alguem'/.test(esc), 'P4 · a câmara é a de ALGUÉM');
  // as folhas no caderno: só entra em HER_PAGES a folha de passagem que já pode abrir no jogo de hoje
  const cut = her.indexOf('export const HER_PASSAGENS');
  const idsDe = (s) => [...s.matchAll(/id: '(p\d+|nota)'/g)].map((x) => x[1]);
  const herPages = idsDe(her.slice(her.indexOf('export const HER_PAGES'), cut));
  const herPass = idsDe(her.slice(cut, her.indexOf('];', cut)));
  const nCap1 = herPages.filter((x) => x !== 'nota' && !(/^p(19|2[0-7])$/.test(x))).length; // (as do cap. 2, p19 a p27, só existem com ?cap2=1: fora da conta do cap. 1)
  check(herPages.includes('p28') && !['p29', 'p30', 'p31'].some((x) => herPages.includes(x)), `herpages.ts · no caderno de hoje (HER_PAGES) entra a p28 (a P1 já abre no fim do cap. 1) e não a p29, a p30 nem a p31 (as passagens delas não abrem no jogo de hoje)`);
  check(herPages.indexOf('p28') === herPages.indexOf('p18') + 1, `herpages.ts · a p28 vem logo depois da p18, e fica ali mesmo quando as folhas do cap. 2 entrarem (decisão do Pedro, 29/11, pela recomendação do narrador: para quem a achou no cap. 1, ela não muda de lugar no caderno)`);
  check(['p29', 'p30', 'p31'].every((x) => herPass.includes(x)), `herpages.ts · a p29, a p30 e a p31 esperam em HER_PASSAGENS`);
  check(nCap1 === FOLHAS[1] + 1, `herpages.ts · o índice do cap. 1 conta ${nCap1} folhas + a nota (as ${FOLHAS[1]} do cap. 1 + a p28)`);
  check(/HER_PAGES\.some\(\(pg\) => pg\.id === 'p29'\)/.test(bib) && /HER_PAGES\.some\(\(pg\) => pg\.id === 'p30'\)/.test(bib) && /HER_PAGES\.some\(\(pg\) => pg\.id === 'p31'\)/.test(esc), 'as câmaras da P2, da P3 e da P4 só põem a folha quando ela estiver em HER_PAGES (nenhum nicho entrega uma folha que o índice não conta)');
  check(/'p1' \| 'p2' \| 'p3' \| 'p4'/.test(prog), 'progress.ts · cada passagem aberta fica salva (marcos p1 a p4)');
}

// ── (7) o leitor do giz: uma CÓPIA do readGlyph de src/scene/passagem.ts, com giz escrito do jeito de gente ───────────────────────────────────
// (o giz põe um quadradinho de 4,2 cm a cada 2 cm de arrasto, chalk.ts; um clique é UM quadradinho. Na lacuna, 0,3 m por símbolo (P4) ou
// 0,34 m (P2): o ponto cheio do glifo tem ~3,4 cm e o anel do ZERO ~5 cm. Quem escreve UM clica uma vez; quem escreve ZERO faz um anel com
// buraco que se vê. Se a Casa não lê o que está certo, o erro de execução parece erro de ideia: aviso para o motor, que só pesa com o giz, cap. 2)
console.log('\n── O leitor do giz (cópia de readGlyph, src/scene/passagem.ts), com giz escrito do jeito de gente');
{
  const pas = rd('../src/scene/passagem.ts');
  // (as marcas da versão de 29/11, com a correção do §7.5 do regras.md: um pontinho basta, o anel antes de comparar, o encaixe na caixa)
  const marca = ['near(p, dots, 9)', 'bf >= 0.7', 'if (!dots.length)', 'if (dots.length < 6) return false', '> 12) return false', 'rmax >= 1.3 * S_GRID', 'rmin <= 0.55 * rmax', 'rmin <= half + 1', 'const half = 0.021 / (size / CELL)', 'gap <= Math.PI / 3', 'db.s > 30 && gb.s > 30', 'Math.min(1.35, Math.max(0.75, gb.s / db.s))', "if (best === 'n0') best = 'n1'"];
  const igual = marca.every((s) => pas.includes(s));
  if (!igual) aviso('[enigmista] o readGlyph de passagem.ts mudou: refaça a cópia abaixo antes de confiar nestas medidas');
  const CELL = 96;
  const PAD = 14;
  const N = CELL + PAD * 2;
  const GS = (CELL / 0.86) * 0.94;
  const k = GS / 130;
  const S = 34 * k;
  const H = 56 * k;
  const c = N / 2;
  const frameEdges = (F) => {
    const [L, R, T, B] = [c - H, c + H, c - H, c + H];
    return F === 'full' ? [[L, T, R, T], [R, T, R, B], [R, B, L, B], [L, B, L, T]] : F === 'U' ? [[L, T, L, B], [L, B, R, B], [R, B, R, T]] : F === 'N' ? [[L, B, L, T], [L, T, R, T], [R, T, R, B]] : F === 'R' ? [[R, T, L, T], [L, T, L, B], [L, B, R, B]] : F === 'L' ? [[L, T, R, T], [R, T, R, B], [R, B, L, B]] : F === 'V' ? [[L, T, L, B], [R, T, R, B]] : [];
  };
  const cellAt = (i) => [c + ((i % 3) - 1) * S, c + (Math.floor(i / 3) - 1) * S];
  const ink = (g) => {
    // (drawGlyph de src/book/font.ts, num canvas de N × N, amostrado de 3 em 3 px como glyphInk)
    const a = new Uint8Array(N * N);
    const fr = (x, y, w, h) => {
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < N && j < N) a[j * N + i] = 1;
    };
    const plot = (x0, y0, x1, y1, w) => {
      [x0, y0, x1, y1] = [x0, y0, x1, y1].map(Math.round);
      const dx = Math.abs(x1 - x0);
      const dy = -Math.abs(y1 - y0);
      const sx = x0 < x1 ? 1 : -1;
      const sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      const o = Math.floor((w - 1) / 2);
      for (let n = 0; n < 400; n++) {
        fr(x0 - o, y0 - o, w, w);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) (err += dy), (x0 += sx);
        if (e2 <= dx) (err += dx), (y0 += sy);
      }
    };
    for (const [x0, y0, x1, y1] of frameEdges(g.F)) plot(x0, y0, x1, y1, Math.max(1, Math.round(4 * k * 0.62)));
    for (const [p, q] of g.l) plot(...cellAt(p), ...cellAt(q), Math.max(1, Math.round(5 * k * 0.62)));
    for (const i of g.p) {
      const [x, y] = cellAt(i);
      const d = Math.max(2, Math.round((g.big.includes(i) ? 10 * k : (g.s ? 4.2 : 7) * k) * 2));
      fr(Math.round(x - d / 2), Math.round(y - d / 2), d, d);
    }
    for (const i of g.ring) {
      const [x, y] = cellAt(i);
      const d = Math.max(4, Math.round(20 * k));
      const [x0, y0] = [Math.round(x - d / 2), Math.round(y - d / 2)];
      fr(x0, y0, d, 1), fr(x0, y0 + d - 1, d, 1), fr(x0, y0, 1, d), fr(x0 + d - 1, y0, 1, d);
    }
    const out = [];
    for (let y = 0; y < N; y += 3) for (let x = 0; x < N; x += 3) if (a[y * N + x]) out.push([x, y]);
    return out;
  };
  const INK = WORDS.filter((w) => w.g).map((w) => [w.id, ink(w.g)]);
  const near = (p, list, r) => list.some((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < r * r);
  const score = (inkPts, dots) => {
    const rc = inkPts.filter((p) => near(p, dots, 9)).length / inkPts.length;
    const pr = dots.filter((p) => near(p, inkPts, 9)).length / dots.length;
    return rc + pr > 0 ? (2 * rc * pr) / (rc + pr) : 0;
  };
  // (a cópia de readGlyph(dots, size), passagem.ts: o anel do ZERO antes de comparar, o encaixe na caixa de cada glifo, ZERO sem anel = UM)
  const box = (pts) => {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, y] of pts) (x0 = Math.min(x0, x)), (y0 = Math.min(y0, y)), (x1 = Math.max(x1, x)), (y1 = Math.max(y1, y));
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, s: Math.max(x1 - x0, y1 - y0) };
  };
  const INKBOX = new Map(INK.map(([id, i]) => [id, box(i)]));
  const isRing = (dots, size) => {
    if (dots.length < 6) return false;
    const cx = dots.reduce((a, d) => a + d[0], 0) / dots.length;
    const cy = dots.reduce((a, d) => a + d[1], 0) / dots.length;
    if (Math.hypot(cx - c, cy - c) > 12) return false;
    const r = dots.map((d) => Math.hypot(d[0] - cx, d[1] - cy));
    const [rmax, rmin] = [Math.max(...r), Math.min(...r)];
    const half = 0.021 / (size / CELL);
    if (rmax >= 1.3 * S || rmin <= 0.55 * rmax || rmin <= half + 1) return false;
    const ang = dots.map((d) => Math.atan2(d[1] - cy, d[0] - cx)).sort((p, q) => p - q);
    let gap = ang[0] + Math.PI * 2 - ang[ang.length - 1];
    for (let i = 1; i < ang.length; i++) gap = Math.max(gap, ang[i] - ang[i - 1]);
    return gap <= Math.PI / 3;
  };
  const readGlyph = (dots, size) => {
    if (!dots.length) return '';
    if (isRing(dots, size)) return 'n0';
    const db = box(dots);
    let best = '';
    let bf = -1;
    for (const [id, i] of INK) {
      const gb = INKBOX.get(id);
      let pts = dots;
      if (db.s > 30 && gb.s > 30) {
        const kk = Math.min(1.35, Math.max(0.75, gb.s / db.s));
        pts = dots.map(([x, y]) => [gb.cx + (x - db.cx) * kk, gb.cy + (y - db.cy) * kk]);
      }
      const f = score(i, pts);
      if (f > bf) (bf = f), (best = id);
    }
    if (best === 'n0') best = 'n1';
    return bf >= 0.7 ? best : '';
  };
  // o giz de gente, em px da célula: traços com um quadradinho a cada 2 cm; o ponto, um clique; o anel, um círculo
  const escreve = (id, size, { s = 1, ox = 0, oy = 0, anel = 0.045, ponto = 'clique' } = {}) => {
    const pxm = size / CELL;
    const STEP = 0.02 / pxm;
    const T = ([x, y]) => [c + (x - c) * s + ox / pxm, c + (y - c) * s + oy / pxm];
    const seg = (a, b) => {
      const n = Math.max(1, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
      return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
    };
    const g = BY.get(id).g;
    const out = [];
    for (const [x0, y0, x1, y1] of frameEdges(g.F)) out.push(...seg(T([x0, y0]), T([x1, y1])));
    for (const [p, q] of g.l) out.push(...seg(T(cellAt(p)), T(cellAt(q))));
    for (const i of g.p) {
      const [x, y] = T(cellAt(i));
      if (ponto === 'clique') out.push([x, y]);
      else for (let a = 0, last = null; a <= Math.PI * 4; a += 0.02) {
        // "enchido em círculos": duas voltas de 2 cm de raio (com o quadradinho de 4,2 cm, parece um ponto CHEIO)
        const q = [x + (0.02 / pxm) * Math.cos(a), y + (0.02 / pxm) * Math.sin(a)];
        if (!last || Math.hypot(q[0] - last[0], q[1] - last[1]) >= STEP) out.push((last = q));
      }
    }
    for (const i of g.ring) {
      const [x, y] = T(cellAt(i));
      const r = anel / pxm;
      for (let a = 0; a < Math.PI * 2; a += STEP / r) out.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
    }
    return out;
  };
  const casos = (id, size, vs) => vs.map((v) => readGlyph(escreve(id, size, v), size));
  const mede = (rotulo, id, size, vs, deve) => {
    const r = casos(id, size, vs);
    const certos = r.filter((x) => x === deve).length;
    const outros = [...new Set(r.filter((x) => x !== deve))].map((x) => (x ? NOME(x) : '(nada)'));
    console.log(`  ${certos === r.length ? '·' : '!'} ${rotulo}: ${certos}/${r.length} lidos ${NOME(deve)}${outros.length ? `; senão: ${outros.join(', ')}` : ''}`);
    return certos / r.length;
  };
  // ±20% de tamanho e até 2,8 cm fora do meio (o UM, um ponto só, até 2 cm: UM e AGENTE só diferem pela posição do ponto)
  const jeitos = [];
  for (const s of [0.8, 0.9, 1, 1.1, 1.2]) for (const [ox, oy] of [[0, 0], [0.02, 0], [0, -0.02], [-0.02, 0.02]]) jeitos.push({ s, ox, oy });
  const perto = jeitos.filter((v) => Math.hypot(v.ox, v.oy) <= 0.02);
  const P4S = 0.3;
  const P2S = 0.34;
  const um = mede('P4 · UM com um clique (até 2 cm do meio)', 'n1', P4S, perto, 'n1');
  const umCheio = mede('P4 · UM "enchido em círculos" (2 cm de raio: um ponto cheio para quem vê)', 'n1', P4S, [{ ponto: 'circulos' }], 'n1');
  const zero = mede('P4 · ZERO como anel de 3,5 / 4,5 / 6 / 8 cm de raio, fora do meio', 'n0', P4S, [0.035, 0.045, 0.06, 0.08].flatMap((anel) => jeitos.map((v) => ({ ...v, anel }))), 'n0');
  const digitos = ['n2', 'n3', 'n4', 'n5'].map((d) => mede(`P4 · ${NOME(d)} com cliques`, d, P4S, jeitos, d));
  const giz = mede('P2 · GIZ (moldura + risco)', 'giz', P2S, jeitos, 'giz');
  const escGiz = casos('escrever', P2S, jeitos).filter((x) => x === 'giz').length;
  check(escGiz === 0, `P2 · a armadilha fecha no leitor também: ESCREVER escrito à mão nunca é lido como GIZ (${escGiz}/${jeitos.length})`);
  // nenhum ZERO falso: o ZERO só sai do anel (a comparação devolve UM no lugar dele), então basta o anel não pegar nenhum outro glifo à mão
  const falsos = new Set();
  for (const w of WORDS) if (w.g && w.id !== 'n0') for (const v of jeitos) for (const ponto of ['clique', 'circulos']) if (isRing(escreve(w.id, P4S, { ...v, ponto }), P4S)) falsos.add(w.id);
  check(falsos.size === 0, `o anel do ZERO não pega nenhum outro glifo escrito à mão (${WORDS.filter((w) => w.g).length - 1} glifos × ${jeitos.length * 2} jeitos${falsos.size ? `; pega: ${[...falsos].join(', ')}` : ''})`);
  if (um < 1 || umCheio < 1 || zero < 1) aviso('[motor] P4 · o leitor ainda não lê o UM de um clique, o UM cheio ou o ZERO de 3,5 a 8 cm (regras.md §7, item 5)');
  if (digitos.some((x) => x < 1)) aviso('[motor] P4 · os algarismos de ponto (DOIS a CINCO) escritos com cliques não são todos lidos: o erro que conta os pontos pode não acontecer');
  if (giz < 1) aviso('[motor] P2 · o GIZ escrito à mão não é lido com ±20% de tamanho ou 2,8 cm fora do meio');
  const bib = rd('../src/scene/rooms/biblioteca.ts');
  const esc = rd('../src/scene/rooms/respiro4.ts');
  const sinal = /readSign\(/.test(bib) && /else if \(p2Read\.id\) p2Sign2\.flash\(\)/.test(bib) && /readSign\(/.test(esc) && /if \(v === 0\) p4Sign\.flash\(\)/.test(esc);
  check(sinal, 'o sinal de "li" (readSign): na P2 quando lê um glifo que não é GIZ; na P4 quando lê as duas casas e não são números, e no ZERO ZERO (nada acende, mas a Casa diz que leu)');
  check(/gapsSig\(ctx, \[p2Gap\]\)/.test(bib) && /gapsSig\(ctx, gaps\)/.test(esc) && pas.includes('if (s === last) return;'), 'a Casa só lê quando o giz NAS LACUNAS muda (gapsSig): um traço noutra parede da sala não refaz a contagem');
}

// ── as frases propostas pelo narrador (docs/passagens/textos.md §3), conferidas com a mesma régua ───────────────────────────────────────────
console.log('\n── As frases do textos.md §3, conferidas (o que muda de lá para cá está em regras.md §6)');
{
  const DEMONSTRADAS = [{ t: tSala1('A Antecâmara Fria'), w: 'porta', onde: 'R5, a cal «ABRIR PORTA CONFIRMADO»' }, { t: s2(17), w: 'pedra', onde: 's17, o segredo da p27 «ABRIR PEDRA CONFIRMADO»' }];
  const leituras = (t) => DEMONSTRADAS.filter((d) => d.t <= t);
  check(leituras(s2(9)).length === 1, `L1 · na s9, uma leitura só já demonstrada: PORTA (${leituras(s2(9)).map((d) => d.onde).join('; ')})`);
  check(leituras(s2(18)).length === 2, `L1 · depois da s17, duas leituras demonstradas (PORTA e PEDRA), e a promessa é uma parede DE PEDRA: quem volta tarde tem duas respostas boas; pede regra que escolha uma (ou a Casa aceita as duas)`);
  const nums = Object.keys(QUANTIDADE).filter((w) => avistados(s2(9)).has(w)).length;
  check(nums <= 8, `L2 · a lacuna é um número entre ${nums} já avistados: ao acaso ~${((nums + 1) / 2).toFixed(1)} tentativas (~${fmt(((nums + 1) / 2) * SEG.P2)}); é contar, nível 1: vale como promessa, não como passagem que custa pensar (regras.md §6)`);
  console.log('  · B1 · se a pedra aceita o Fogo no cap. 1, quem joga fogo em tudo abre sem ler; se não aceita até o jogador aprender PEDRA, a Casa estaria lendo a cabeça dele: as duas saídas quebram uma regra; fica de fora (observação, não prova)');
  console.log('  · B2 · depende da regra do Eco (cap. 3), que ainda não foi projetada: fica guardada para a 5ª passagem, quando o Eco existir (observação)');
}

// ── o ritmo ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// (o capítulo em que o jogador a abre pela volta natural; a P1 também já pode abrir no fim do cap. 1, depois do altar)
const porCap = (c) => P.filter((p) => capDe(p.revisita.t) === c).map((p) => p.id);
console.log(`\n── O ritmo (pela volta natural): no cap. 2: ${porCap(2).join(', ')}; no cap. 3: ${porCap(3).join(', ')}; a P1 também já no fim do cap. 1 (opcional)`);
check(porCap(1).length === 0 && porCap(2).length === 3 && porCap(3).length === 1, '3 abrem no capítulo 2 pela volta natural (duas na volta à Biblioteca, uma na 2ª metade) e 1 no capítulo 3; no cap. 1, só a P1, e só para quem volta depois do altar');
const porVolta = new Map();
P.forEach((p) => porVolta.set(p.revisita.t, (porVolta.get(p.revisita.t) || 0) + 1));
check(Math.max(...porVolta.values()) <= 2, `nunca mais de duas na mesma volta (${[...porVolta].map(([t, n]) => `${quando(t)}: ${n}`).join('; ')})`);

console.log(`\nResumo: ${P.map((p) => `${p.id} ${p.nome} (abre: ${quando(p.abreDeclarado)}; guarda ${NOME(p.guarda.camara)} + ${p.guarda.folha})`).join(' · ')}`);
console.log(fail ? '\nFALHOU' : `\nOK: as quatro passagens só abrem depois da chave, têm uma solução só, ninguém as abre chutando e nada do caminho depende delas${avisos ? ` (${avisos} avisos)` : ''}.`);
process.exit(fail ? 1 : 0);
