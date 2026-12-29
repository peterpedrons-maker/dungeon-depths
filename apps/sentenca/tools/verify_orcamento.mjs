// O ORÇAMENTO DOS CAPÍTULOS (CLAUDE.md, «NÃO ESQUECER NADA DO CAPÍTULO»): conta, no código do jogo, o que cada capítulo publicado prometeu na planta
// dele (as gemas, os furos da face, as folhas, as perguntas, os achados de palavra, os ecos, as cenas), e falha se faltar alguma coisa. Rode antes de
// tirar a chave de teste de um capítulo (o do 4: docs/cap4/planta.md §7; DESIGN.md §280). Um capítulo novo entra em CAPS com a conta da planta dele.
// Uso: node tools/verify_orcamento.mjs   (não precisa de servidor)
import { readFileSync, readdirSync } from 'node:fs';

const RAIZ = new URL('../src/', import.meta.url);
const le = (p) => readFileSync(new URL(p, RAIZ), 'utf8');
const semNota = (s) => s.replace(/^\s*\/\/.*$/gm, ''); // (uma linha só de comentário não conta como feita)
const SALAS = Object.fromEntries(readdirSync(new URL('scene/rooms/', RAIZ)).filter((f) => f.endsWith('.ts')).map((f) => [f.slice(0, -3), semNota(le(`scene/rooms/${f}`))]));

let falhou = 0;
const conta = (cap, nome, tem, pede) => {
  const ok = tem === pede;
  if (!ok) falhou++;
  console.log(`${ok ? '✓' : '✗'} cap. ${cap} · ${nome}: ${tem} de ${pede}`);
};
const tem = (cap, nome, sim) => {
  if (!sim) falhou++;
  console.log(`${sim ? '✓' : '✗'} cap. ${cap} · ${nome}`);
};

// ── as gemas (story/gems.ts): 3, 3, 3, 4, 4, 4 (a do capítulo 6, só quando a chave dele sair; até lá, a conta aparece sem falhar) ──
const gemas = [...le('story/gems.ts').matchAll(/\{ id: '(\w+)', chapter: (\d), room: '([^']+)'/g)].map((m) => ({ id: m[1], cap: +m[2], sala: m[3] }));
const CAP6_FEITO = !/export const CAP6 = [^\n]*Q\.get\('cap6'\) === '1'/.test(le('scene/plan.ts'));
const PEDE = JSON.parse(le('story/gems.ts').match(/GEMS_PER_CHAPTER = (\[[^\]]*\])/)[1]);
PEDE.forEach((n, i) => {
  const t = gemas.filter((g) => g.cap === i + 1).length;
  if (i < 5 || CAP6_FEITO || t === n) conta(i + 1, 'gemas', t, n);
  else console.log(`· cap. 6 · gemas: ${t} de ${n}`);
});
tem(6, 'a soma das gemas é 21', PEDE.reduce((a, b) => a + b, 0) === 21);
const DONO = { patio: 'c4patiopartido', cidade: 'c4osqueficaram', c10: 'c4verde', museu: 'bibMuseu' }; // (o nicho de cada uma: `makeGemNiche`)
for (const [id, sala] of Object.entries(DONO)) tem(4, `gema «${id}»: o nicho dela (${sala})`, gemas.some((g) => g.id === id) && /makeGemNiche\(/.test(SALAS[sala] ?? ''));

// ── os furos de luz (os 21: as faces 1 a 6), pelo mapa gravado das duas metades (tools/bake_mapa.mjs --confere prova que ele está em dia) ──
const metades = JSON.parse(le('scene/mapa_metades.json'));
const furos = metades.map((m) => m.salas.reduce((n, s) => n + (s.holes?.length ?? 0), 0));
conta(4, 'furos da face 6 (a metade de baixo)', furos[1], 6);
conta('1 a 4', 'furos no jogo inteiro', furos[0] + furos[1], 21);

// ── as folhas dela: o texto existe e alguma sala a entrega ──
const folhas = le('story/herpages.ts');
const naSala = (id) => Object.entries(SALAS).filter(([, s]) => new RegExp(`['"]${id}['"]`).test(s)).map(([k]) => k);
for (const id of ['p35', 'p36', 'p37', 'p38', 'p39', 'p40', 'p22']) tem(4, `folha ${id} (${naSala(id).join(', ') || 'EM NENHUMA SALA'})`, folhas.includes(`id: '${id}'`) && naSala(id).length > 0);

// ── as perguntas do dado ──
const quiz = le('story/quiz.ts');
for (const [id, palavra, sala] of [['q19', 'mentira', 'Pedra Solta'], ['q20', 'trocar', 'Colunas Deitadas'], ['q21', 'escolher', 'Por Cima das Casas'], ['q28', 'nome', 'Os Que Ficaram']])
  tem(4, `pergunta ${id} (${palavra}), depois de «${sala}»`, new RegExp(`id: '${id}', word: '${palavra}'.*room: '${sala}'`).test(quiz));

// ── as salas, e o nome de cada uma nos três idiomas ──
const planta = JSON.parse(le('scene/planta_cap4.json')).salas.map((s) => s.n);
conta(4, 'salas na planta', planta.length, 17);
conta(4, 'salas montadas na metade de baixo (17 do 4, 16 do 5, 15 do 6, 3 do 7)', metades[1].salas.length, 17 + 16 + 15 + 3);
const nomes = le('story/roomnames.ts');
const semNome = planta.filter((n) => !nomes.includes(`'${n}'`));
tem(4, `nomes das salas em três idiomas${semNome.length ? ` (faltam: ${semNome.join(', ')})` : ''}`, semNome.length === 0);

// ── as cenas, os segredos, os achados e os ecos: a peça que prova cada um ──
const PROVAS = [
  ['achado de LANÇAR (s9)', 'c4pedramaisvelha', /lancar/],
  ['achado de ESCOLHER / ESCOLHA (s6)', 'c4porcimadascasas', /escolher/],
  ['achado de ELE (s10)', 'c4osqueficaram', /words: \['ele'\]/],
  ['achado de MEDO (s5)', 'c4ondeaaguacai', /words: \['medo'\]/],
  ['ecos na obra parada (s2)', 'c4obraparada', /makeEco/],
  ['ecos como peça (s6)', 'c4porcimadascasas', /makeEco/],
  ['a cidade dos ecos (s10)', 'c4osqueficaram', /makeEco/],
  ['ecos nas portas (s11)', 'c4portasiguais', /makeEco/],
  ['ecos na fila (s15)', 'c4embaixodorio', /makeEco/],
  ['o mural da estrela (s8), desenhado', 'c4entulhoArte', /muralTexture\(muralEstrela\(\)/],
  ['a cena do Escrivão (s12)', 'semnomeCena', /c4_entregou/],
  ['o Contador e as duas histórias (s10)', 'c4osqueficaram', /contadorConta/],
  ['o elevador da cidade (s10)', 'c4osqueficaram', /cabines/],
  ['a porta do elevador na Biblioteca', 'bibElevador', /./],
  ['o altar do Deslizar (s17)', 'c4quatrolinhas', /deslizar/],
  ['o cartão de fecho (s17)', 'c4quatrolinhas', /cartao\(4\)/],
  ['a tela «continua», uma vez (s10)', 'c4osqueficaram', /fimPorAgora\?\.\(4\)/],
];
for (const [nome, sala, prova] of PROVAS) tem(4, nome, prova.test(SALAS[sala] ?? ''));

// ── publicado: sem chave na URL (e fora da demo) ──
tem(4, 'publicado (o padrão, sem ?cap4=1; a demo continua só com o capítulo 1)', /export const CAP4 = DEMO \|\| __ATE__ < 4 \? false : CAP3 && Q\.get\('cap4'\) !== '0'/.test(le('scene/plan.ts')));

// ── o capítulo 5 (docs/cap5/planta.md §7), ainda atrás de `?cap5=1`: a sala que já está na planta tem de trazer a parte dela (senão falha); o que é de sala
// ainda não feita sai como «falta fazer». Quando ele for publicado (`CAP5` sem chave), tudo aqui passa a ser obrigatório. Cada linha: a sala dona (pelo nome da
// planta; null = fora do capítulo), a coisa, e a prova: o arquivo da sala e o que se procura nele, ou uma função. Sala nova: preencher a prova dela.
const CAP5_ABERTO = !/export const CAP5 = [^\n]*Q\.get\('cap5'\) === '1'/.test(le('scene/plan.ts'));
const salas5 = JSON.parse(le('scene/planta_cap5.json')).salas.map((s) => s.n);
const TODAS5 = ['Pedra Molhada', 'Escorregão', 'Frio nos Pés', 'A Beira', 'Ferrugem', 'Água Parada', 'Boca Seca', 'Com Licença', 'Bem Encerado', 'Encosta', 'Quem Vem Lá', 'Parapeito', 'O Abismo', 'Cinza Fria', 'Quase Sem Som', 'Cinco Linhas']; // (o nome entra quando a sala entra)
const O5 = [
  ['Pedra Molhada', 'o cartão «CINCO · A Ordem» (s1)', 'c5pedramolhada', /cartao\(5, 'open'\)/],
  ['Pedra Molhada', 'os ecos que escorregam em ordem (s1)', 'c5pedramolhada', /calhaDosEcos\(/],
  ['Escorregão', 'os mesmos ecos (s2)', 'c5escorregao', /calhaDosEcos\(/],
  ['Frio nos Pés', 'os mesmos ecos (s3)', 'c5frionospes', /calhaDosEcos\(/],
  ['Frio nos Pés', 'gema 1, de sala (s3)', 'c5frionospes', /makeGemNiche\(/],
  ['Frio nos Pés', 'pergunta ENTÃO (s3 → s4)', 'quiz', /room: 'Frio nos Pés'/],
  ['A Beira', 'os sete títulos já escritos (s4)', 'c5abismo', /AUTOS_ABISMO: Record<BocaId, string>/],
  ['A Beira', '«Já está escrito.» (s4)', 'c5beira', /text: C5_BEIRA/],
  ['A Beira', 'ecos parados junto do lago (s4)', 'c5abismo', /makeEco\(/],
  ['A Beira', 'o atalho s4 → s1 (a tampa por baixo)', 'c5pedramolhada', /milestone\('atalho5'\)/],
  ['A Beira', 'o sino da cidade toca (s4)', 'c5beira', /sfx\('sino', 'a3'/],
  ['A Beira', 'a 3ª história do Contador, a estrela (o sino da s4 → a cidade)', 'conto', /3: 'sino5'/],
  ['Ferrugem', 'folha p41, o esconderijo (s5)', 'c5ferrovelho', /"folha": "p41"/],
  ['Ferrugem', 'achados ACIMA e ABAIXO, nas teclas (s5)', 'c5ferrovelho', /"teclas": \[[^\]]*"acima", "abaixo"/],
  ['Água Parada', 'A NOTA (s6)', 'notaCena', /diary\.addPage\('nota'\)/], ['Água Parada', 'a folha «Autos» (s6)', 'notaCena', /diary\.folhaAutos\(\)/],
  ['Água Parada', 'o Escrivão, 1ª vez (s6)', 'notaCena', /makeScribeRig\(\)/],
  ['Boca Seca', 'achado IR, a placa e a lamparina que se afasta (s7)', 'c5bocaseca', /"achado"/], ['Boca Seca', 'pergunta IR (s7 → s8)', 'quiz', /room: 'Boca Seca'/],
  ['Com Licença', 'o Escrivão, 2ª vez; o Contador conta os passos (s8)', 'licencaCena', /licenca5dado/],
  ['Bem Encerado', 'folha p42, o nicho no pé do patamar (s9)', 'c5bemencerado', /"folha": "p42"/],
  ['Bem Encerado', 'achado de MEMÓRIA: os dois relevos (s9)', 'c5bemencerado', /'esteve' : 'esta'/], ['Bem Encerado', 'FORTE e FRACO, as duas correntes (s9)', 'c5bemencerado', /"palavra": "forte"/],
  ['Bem Encerado', 'ecos parados no polido (s9)', 'c5bemencerado', /makeEco\(/], ['Bem Encerado', 'pergunta LEMBRAR (s9 → s10)', 'quiz', /room: 'Bem Encerado'/],
  ['Encosta', 'respiro: o Escrivão, 3ª vez, a conversa a giz (s10)', 'sofaCena', /entende\(/],
  ['Quem Vem Lá', 'ecos como peça: a gente que anda (s11)', 'c5quemvemla', /casacheiaRegra/], ['Quem Vem Lá', 'o eco dela com o dado, ao fundo, nunca peça (s11)', 'c5quemvemla', /dadoDela/],
  ['Quem Vem Lá', 'achado de VIR: o biombo diante da escada (s11)', 'c5quemvemla', /\(\['vir', 'ir'\] as const\)/],
  ['Parapeito', 'folha p43, o vão no pé do púlpito (s12)', 'c5parapeito', /"folha": "p43"/], ['Parapeito', 'o dado que desce o abismo, a pista vista da beira (s12)', 'c5parapeito', /from '\.\.\/parapeitoRegra'/],
  ['O Abismo', 'o Escrivão, 4ª vez; o Contador vira risco (s13)', 'c5abismoCena', /milestone\('abismo5'\)/], ['O Abismo', 'gema 2, o desvio da calha (s13)', 'c5abismo', /"gema": "desvio"/],
  ['Cinza Fria', 'achado de FOGO, no patamar (s14)', 'c5cinzafria', /"achado": \{[^}]*"palavra": "fogo"/], ['Cinza Fria', 'folha p44, o vão baixo do sul (s14)', 'c5cinzafria', /"folha": "p44"/],
  ['Quase Sem Som', 'gema 3, a constelação C11, só no reflexo (s15)', 'c5quasesemsom', /fechaC11\(/],
  ['Cinco Linhas', 'o altar do Atravessar: a linha 5 e a face 6 (s16)', 'c5cincolinhas', /flag: 'atravessar'/], ['Cinco Linhas', 'o cartão de fecho e o elevador de pedra até a beira (s16)', 'c5cincolinhas', /cartao\(5\)[\s\S]*fimPorAgora\?\.\(5\)/],
  ['Cinco Linhas', 'gema 4, o segredo de volta (O Fogo que Corre, cap. 1)', 'chapter1b', /makeGemNiche\(kit, ctx, 3\.6, 1\.35, 2, 0, -1, undefined, 'seguir'\)/],
];
let falta5 = 0;
for (const [sala, nome, arq, prova] of O5) {
  if (CAP5_ABERTO || (sala && salas5.includes(sala))) tem(5, nome, !!prova && prova.test(SALAS[arq] ?? semNota(le(`story/${arq}.ts`))));
  else { falta5++; console.log(`· cap. 5 · falta fazer: ${nome}`); }
}
const semNome5 = salas5.filter((n) => !nomes.includes(`'${n}'`));
tem(5, `nomes das salas em três idiomas${semNome5.length ? ` (faltam: ${semNome5.join(', ')})` : ''}`, semNome5.length === 0);
const estranhas = salas5.filter((n) => !TODAS5.includes(n));
tem(5, `toda sala da planta tem linha nesta conta${estranhas.length ? ` (sem linha: ${estranhas.join(', ')})` : ''}`, estranhas.length === 0);
if (CAP5_ABERTO) conta(5, 'salas na planta', salas5.length, 16);
else console.log(`  (capítulo 5 em feitura, atrás de ?cap5=1: ${salas5.length} de 16 salas; ${falta5} coisas do orçamento por fazer)`);

// ── o capítulo 6 (docs/cap6/planta.md §5), atrás de `?cap6=1`: as salas que já estão no jogo trazem a parte delas (senão falha); cada sala nova ganha as
// linhas dela aqui, e a conta inteira (15 salas) passa a ser obrigatória quando a chave sair
const salas6 = JSON.parse(le('scene/planta_cap6.json')).salas.map((s) => s.n);
const CAP6_ABERTO = !/export const CAP6 = [^\n]*Q\.get\('cap6'\) === '1'/.test(le('scene/plan.ts'));
const O6 = [
  ['Papel em Pé', 'o cartão do capítulo, uma vez (s1)', 'c6papelempe', /ctx\.cartao\(6, 'open'\)/],
  ['Papel em Pé', 'a fresta e a parede do fundo da s15 (s1)', 'c6papelempe', /"fresta": \{[^\n]*"fundo"/],
  ['Papel em Pé', 'a água do abismo some numa trinca (s1)', 'c6papelempe', /"trinca"/],
  ['Papel em Pé', 'ecos ralos que atravessam as lâminas (s1)', 'c6papelempeArte', /ecoRalo\(kit/],
  ['Por um Triz', 'os mesmos ecos (s2)', 'c6porumtrizArte', /ecoRalo\(kit/],
  ['Boca Fechada', 'o achado de CONDENADO, com figura, antes da s4 (s3)', 'c6bocafechada', /condenadoS3\(kit[^]*words: \['condenado'\]/],
  ['Boca Fechada', 'os achados de SEM e de FORA, em relevo (s3)', 'c6bocafechada', /mural\('sem'\);\s*mural\('fora'\)/],
  ['Boca Fechada', 'a pergunta NÃO no corredor 3→4 (q25)', '../../story/quiz', /word: 'atravessar', right: 'não'[^\n]*room: 'Boca Fechada', at: 'after'/],
  ['A Mais Nova', 'a sentença dela, confirmada linha por linha menos a última (s4)', 'c6amaisnova', /"giz": \["voce", "condenado", "perg"\]/],
  ['A Mais Nova', '«A dela tem a marca.», uma vez (s4)', 'c6amaisnova', /ctx\.milestone\('dela6'\)[^]*C6_DELA/],
  ['Retrato', 'o achado de VIDA, no mural das três idades (s5)', 'c6retrato', /words: C6_RETRATO\.mural/],
  ['Retrato', 'a folha p45 e o pensamento depois dela (s5)', 'c6retrato', /milestone\('vida6'\)[^]*C6_RETRATO\.pergunta[^]*addPage\(SALA\.folha\.id\)/],
  ['Retrato', 'o elevador da cidade, aberto para sempre (s5)', 'c6retrato', /id: 'cidade6'[^\n]*own: true/],
  ['Retrato', 'o sino da cidade toca, quatro vezes, no alto do elevador (s5)', 'c6retrato', /sinoChama\(ctx, 4,/],
  ['Retrato', 'a 4ª história do Contador, «Perguntar Não Ofende» (o elevador da s5 → a cidade)', '../../story/conto', /4: 'cidade6'/],
  ['Retrato', 'as cinco folhas da 4ª história no caderno', '../../story/conversas', /id: 'conto4-a'[^]*id: 'conto4-e'/],
  ['Retrato', 'a pergunta VIDA no corredor 5→6 (q26)', '../../story/quiz', /word: 'vida', right: 'vida'[^\n]*room: 'Retrato', at: 'after'/],
  ['Corrente de Ar', 'os ecos como peça (s6)', 'c6corrente', /from '\.\.\/visitaRegra'/],
  ['Corrente de Ar', 'a gema 1, no avesso de uma lâmina (s6)', 'c6corrente', /makeGemNiche\(kit, ctx[^\n]*SALA\.gema\)/],
  ['Corrente de Ar', 'o gancho do sino da 5ª história (s6)', 'c6corrente', /milestone\('visita6'\)/],
  ['Letra Miúda', 'os achados de FECHAR e de QUEBRAR: a lei age antes de ele riscar (s7)', 'c6letramiuda', /"fechar", "todos", "porta"[^]*if \(!viuUma[^]*comecaLer\(\)/],
  ['Lá no Fundo', 'o Contador fala uma vez sem número (s8)', 'varalCena', /C6_VARAL\.cabeca[^]*milestone\('conta6frase'\)/],
  ['Lá no Fundo', 'o Escrivão ao fundo, 1ª aparição (s8)', 'varalCena', /makeScribeRig\(/],
  ['Lá no Fundo', 'a 2ª conversa a giz (s8)', 'varalCena', /entende6\(/],
  ['Lá no Fundo', 'três pensamentos (s8)', 'varalCena', /C6_VARAL\.numero[^]*C6_VARAL\.ponto : C6_VARAL\.soPonto[^]*C6_VARAL\.fundo/],
  ['Vista Cansada', 'o achado de SEMPRE, no corredor da s8 para a s9', 'c6vistacansada', /achadoSempre\(kit, SALA\.sempre/],
  ['Vista Cansada', 'a frase que só se lê onde o fogo não está (s9)', 'c6vistacansada', /som\.cal\(q\.mat\.map\)[^]*abre\(FAIXA, luzes\(\)\)/],
  ['Vista Cansada', 'a gema 2, a constelação C12, o que não está escrito (s9)', 'c6vistacansada', /makeGemNiche\(kit, ctx[^\n]*SALA\.gema\)[^]*fechaC12\(C12, furos\)/],
  ['Mal Contado', 'a corrente da Casa, que só se corta (s10)', 'c6malcontado', /rastrosDaCasa: \(\) => SALA\.rastros/],
  ['Mal Contado', 'os ecos parados (s10)', 'c6malcontado', /makeEco\(/],
  ['Mal Contado', 'o campo dos dados de pedra, da passarela (s10)', 'c6malcontado', /of SALA\.dados\)/],
  ['Letra Miúda', 'a volta ao cap. 3: FECHAR no portão do pé da escada de serviço (Sempre Embaixo da Luz), com o NÃO', 'c3sempreembaixo', /palavraDoPortao\(ctx, 'poco', 'pe'\)[^]*escada3/],
  ['Letra Miúda', 'a volta ao cap. 3: FECHAR no portão do alto, na ponte 5→6 (A Varanda)', 'c3varanda', /palavraDoPortao\(ctx, 'varanda', 'alto'\)/],
  ['Pescoço Duro', 'o achado de DENTRO, ao pé da boca (s11; falta a leitura às cegas da figura)', 'c6pescoco', /kit\.inscribe\(\{ words: \[D\.palavra\]/],
  ['Pescoço Duro', 'a boca do abismo abre por dentro, e desce ao lago (s11)', 'c6boca', /ctx\.flag\('boca6'\)[^]*aberta/],
  ['Pescoço Duro', 'a mesa dela, no canto do alto (s11; faltam as folhas, que são arte)', 'c6pescoco', /COR\.mesa/],
  ['Papel de Seda', 'a folha de dois lados e um risco só, com a Troca (s12)', 'c6papeldeseda', /abre\(SALA, agora\(\), SOMA\)/],
  ['Papel de Seda', 'a gema 3, de sala: a mesma frase dos dois lados (s12)', 'c6papeldeseda', /makeGemNiche\(kit, ctx[^\n]*SALA\.gema\)[^]*igual\(q, SOMA\)/],
  ['Papel de Seda', 'os últimos ecos do jogo (s12)', 'c6papeldeseda', /of SALA\.ecos|SALA\.ecos\.map/],
  ['Nem Ninguém', 'a folha p46, encostada à porta (s13)', 'c6nemninguem', /"id": "p46"[^]*diary\.addPage\(F\.id\)/],
  ['Nem Ninguém', 'o marco que esvazia a s8 (s13)', 'c6nemninguem', /milestone\('varal6fim'\)/],
  ['Passo Curto', 'o Escrivão, 2ª aparição, frente a frente: VOCÊ ESCOLHER ? (s14)', 'limiarCena', /C6_LIMIAR\.fala[^]*makeScribeRig\([^]*milestone\('limiar6'\)/],
  ['Passo Curto', 'o pensamento (s14)', 'limiarCena', /C6_LIMIAR\.pensa[^]*milestone\('limiar6viu'\)/],
  ['Vinte Passos', 'a porta com as seis faces (s15)', 'c6vintepassos', /eco: true,\s*nao: true,\s*troca: true,\s*entao: true/],
  ['Vinte Passos', 'o último altar: a linha 6 a giz, e o dado volta igual (s15)', 'c6vintepassos', /linha: N6\.line[^]*igual: \{ volta/],
  ['Vinte Passos', '«Voltou igual.», uma vez (s15)', 'c6vintepassos', /text: C6_PASSOS\.pensa/],
  ['Vinte Passos', 'a linha 6 nas Conversas (s15)', 'c6vintepassos', /diary\.hearTalk\(C6_PASSOS\.linha/],
  ['Vinte Passos', 'as vinte fileiras que viram lances (s15)', 'c6vintepassos', /osVinteLances\([^]*musicaDoAltar\?\.\('fileira'/],
  ['Vinte Passos', 'a fresta larga: o atalho de volta à s1 (s15)', 'c6vintepassos', /id: 'volta6'[^]*se: 'cap6'/],
  ['Papel em Pé', 'a outra ponta do atalho, só depois do último altar (s1)', 'c6papelempe', /^(?=[^]*id: 'volta6')[^]*ctx\.flag\('cap6'\)\) alarga\(\)/],
  ['Papel de Seda', 'a gema 4, o segredo de volta (O Arquivo Alto, cap. 2): só com o NÃO', 'c2arquivoVolta', /GEMA6 = 'arquivo'[^]*makeGemNiche\(kit, ctx, [^\n]*GEMA6\)/],
  ['Vinte Passos', 'o cartão do fecho e o marco (s15)', 'c6vintepassos', /ctx\.milestone\('cap6'\)[^]*ctx\.cartao\(6\)/],
];
let falta6 = 0;
for (const [sala, nome, arq, prova] of O6) {
  if (prova && salas6.includes(sala)) tem(6, nome, prova.test(semNota(le(`scene/rooms/${arq}.ts`))));
  else if (CAP6_ABERTO) tem(6, nome, false);
  else { falta6++; console.log(`· cap. 6 · falta fazer: ${nome}`); }
}
const semNome6 = salas6.filter((n) => !nomes.includes(`'${n}'`));
tem(6, `nomes das salas em três idiomas${semNome6.length ? ` (faltam: ${semNome6.join(', ')})` : ''}`, semNome6.length === 0);
if (CAP6_ABERTO) conta(6, 'salas na planta', salas6.length, 15);
else console.log(`  (capítulo 6 em feitura, atrás de ?cap6=1: ${salas6.length} de 15 salas; destas, ${falta6} coisas do orçamento por fazer)`);

// ── o capítulo 7 (docs/cap7/planta.md), atrás de `?cap7=1`: três salas, nenhum puzzle, dois achados e quatro finais; a conta passa a obrigatória quando a chave sair
const CAP7_ABERTO = !/export const CAP7 = [^\n]*Q\.get\('cap7'\) === '1'/.test(le('scene/plan.ts'));
const le7 = (f) => { try { return le(f); } catch { return ''; } };
const [D7, J7, P7] = ['c7descida', 'c7juiz', 'c7parede'].map((n) => [n, `${n}Arte`, `${n}Cena`, n === 'c7parede' ? 'paredeCena' : ''].map((f) => f && le7(`scene/rooms/${f}.ts`)).join(''));
const planos = (id) => (le7(`scene/finais/${id}.ts`).match(/quadro(\(|:)|entra(\(|:)/g) ?? []).length;
let falta7 = 0;
for (const [nome, c] of [
  ['o cartão de abertura (s1)', /cartao\(7, 'open'\)/.test(D7)],
  ['o Contador conta os passos e para (s1)', /contou7/.test(D7)],
  ['o Escrivão na mureta, contra a luz (s1)', /mureta7/.test(D7)],
  ['o achado de PRENDER (s1)', /prender/.test(D7)],
  ['o achado de LEI (s1)', /\blei\b/.test(D7) && /prender/.test(D7)],
  ['as sete linhas passam diante do Juiz (s2)', /C7_LINHAS/.test(J7) && /juiz7/.test(J7)],
  ['a escrita na parede lisa pede um final (s3)', /ctx\.fim\?*\.*\(/.test(P7)],
  ['a mão dela na pergunta (s3), a de verdade e não a provisória', /pergunta7/.test(P7) && /\bmao: [a-zA-Z]/.test(le7('scene/rooms/c7parede.ts'))],
  ...[['conf', 'Cumprir'], ['nao', 'Absolver'], ['denovo', 'Repetir'], ['lancar', 'o secreto']].map(([id, n]) => [`o final «${n}», com a cena dele`, planos(id) > 4]),
  ['os créditos e o último glifo', /C7_ULTIMO/.test(le7('ui/final/FinalScreen.tsx'))],
  ['as Conversas do capítulo e dos finais', /'fim-lancar'/.test(le('story/conversas.ts'))],
]) {
  if (c || CAP7_ABERTO) tem(7, nome, c);
  else { falta7++; console.log(`· cap. 7 · falta fazer: ${nome}`); }
}
if (!CAP7_ABERTO) console.log(`  (capítulo 7 em feitura, atrás de ?cap7=1; ${falta7} coisas do orçamento por fazer)`);

console.log(falhou ? `\n${falhou} coisa(s) do orçamento faltando` : '\nO orçamento dos capítulos publicados está inteiro.');
process.exit(falhou ? 1 : 0);
