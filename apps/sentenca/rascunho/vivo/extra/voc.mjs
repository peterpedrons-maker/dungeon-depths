// Verifica o ENSINO DA LÍNGUA no capítulo 4 (docs/cap4/planta.md; docs/cap4/puzzles.md, a seção «Palavras» de cada sala), continuando os capítulos
// 1 a 3: lê as listas CAP1 (tools/verify_vocabulario.mjs), CAP2 (tools/verify_c2_vocabulario.mjs) e CAP3 (tools/verify_c3_vocabulario.mjs), sem
// copiá-las, e soma as salas do capítulo 4 que já existem, com a mesma regra: toda palavra que um puzzle EXIGE tem de ser ensinada na própria sala
// por um canal forte, ou ter aparecido antes pelo menos 2 vezes, uma delas por canal forte. As entradas abaixo são as que o enigmista deixou na
// ficha de cada sala («Para o tools/verify_c4_vocabulario.mjs»). Uso: node tools/verify_c4_vocabulario.mjs
import { readFileSync } from 'node:fs';
const LEX = JSON.parse(readFileSync(new URL('file:///home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json')));
const IDS = new Set((Array.isArray(LEX) ? LEX : Object.values(LEX)).map((w) => w.id));
const FORTES = new Set(['efeito', 'demo', 'rotulo', 'figura', 'dado', 'deducao', 'pergunta']);
const m = (canal, ...ws) => ws.map((w) => ({ w, canal }));
const lista = (arq, nome, extra = {}) => {
  const src = readFileSync(new URL(arq, 'file:///home/user/dungeon-depths/apps/sentenca/tools/'), 'utf8');
  const a = src.indexOf(`const ${nome} = [`);
  const b = src.indexOf('\n];', a);
  if (a < 0 || b < 0) throw new Error(`não achei ${nome} em ${arq}`);
  return new Function('m', ...Object.keys(extra), `return ${src.slice(a + `const ${nome} = `.length, b + 2)};`)(m, ...Object.values(extra));
};
const NUM = (...n) => n.map((x) => `n${x}`);
const CAP1 = lista('./verify_vocabulario.mjs', 'CAP1');
const CAP2 = lista('./verify_c2_vocabulario.mjs', 'CAP2', { NUM });
const CAP3 = lista('./verify_c3_vocabulario.mjs', 'CAP3', { NUM });
const FIM_CAP1 = { sala: 'Tribunal · o altar e a placa', mostra: [...m('efeito', 'igual'), ...m('fala', 'placa'), ...m('frase', 'voce', 'acender', 'casa', 'boato')], exige: [] };
const CAP4 = [
  // s1 Pedra Solta (puzzles.md §1.6): nada exigido; o EM VEZ DE da face acende na 1ª troca (o efeito); as frases do ensino da lanterna
  { sala: 's1 Pedra Solta', mostra: [...m('efeito', 'trocar'), ...m('frase', 'porta', 'abrir', 'conf', 'escuro')], exige: [] },
  // q19, no corredor 1→2 (src/story/quiz.ts)
  { sala: 'q19 (corredor 1→2)', mostra: [...m('pergunta', 'mentira')], exige: [] },
  // s2 A Obra Parada (§2.6): o lintel diz qual pedra abre a porta
  { sala: 's2 A Obra Parada', mostra: [...m('rotulo', 'n1', 'n2', 'n3'), ...m('frase', 'pedra', 'n2', 'abrir', 'porta', 'conf')], exige: ['pedra', 'n2', 'abrir', 'porta', 'conf'] },
  // s3 Colunas Deitadas (§3.6): a frase da escada (a lista da Lacuna) e o boato do Contador
  { sala: 's3 Colunas Deitadas', mostra: [...m('frase', 'pegar', 'pedra', 'n3', 'e', 'n2', 'n1', 'n5', 'abrir', 'porta'), ...m('rotulo', 'n1', 'n4', 'n2', 'n3', 'conf'), ...m('frase', 'eu', 'contar', 'n5', 'pedra', 'e', 'n4', 'porta', 'n0', 'sino', 'boato'), ...m('efeito', 'pegar')], exige: ['pegar', 'pedra', 'e', 'abrir', 'porta', 'n1', 'n2', 'n3', 'n4', 'n5', 'conf'] },
  // q20, no corredor 3→4
  { sala: 'q20 (corredor 3→4)', mostra: [...m('pergunta', 'trocar')], exige: [] },
  // s4 A Nave (§4.6): sala de peso, sem palavra
  { sala: 's4 A Nave', mostra: [], exige: [] },
  // s5 Onde a Água Cai (textos.md §11): o achado de MEDO, talhado no marco (rótulo) e dito pelo dado no meio da coluna; nada exigido
  { sala: 's5 Onde a Água Cai', mostra: [...m('rotulo', 'medo'), ...m('fala', 'medo')], exige: [] },
  // s6 Por Cima das Casas (§6.6): o achado de ESCOLHER (demonstração) e ESCOLHA (rótulo); as tábuas e o lintel
  { sala: 's6 Por Cima das Casas', mostra: [...m('demo', 'escolher'), ...m('rotulo', 'escolha', 'n1', 'n2', 'n3', 'n4', 'n5'), ...m('frase', 'eu', 'escolher', 'pegar', 'pedra', 'contar', 'ninguem', 'alguem', 'n1', 'n2', 'n3', 'dizer', 'igual', 'fazer', 'conf')], exige: ['eu', 'escolher', 'pegar', 'pedra', 'contar', 'ninguem', 'alguem', 'n1', 'n2', 'n3', 'dizer', 'igual', 'fazer', 'conf'] },
  // q21, no corredor 6→7
  { sala: 'q21 (corredor 6→7)', mostra: [...m('pergunta', 'escolher')], exige: [] },
  // s7 O Pátio Partido (§7.6): a tela das estelas (a lista da Lacuna), os pedaços da gema
  { sala: 's7 O Pátio Partido', mostra: [...m('frase', 'pegar', 'pedra', 'n2', 'e', 'abrir', 'porta'), ...m('rotulo', 'n2', 'n5'), ...m('frase', 'porta', 'n3', 'abrir', 'pedra', 'n1', 'n4', 'pegar', 'sino', 'n0', 'mesa', 'n5', 'igual', 'livro', 'dizer')], exige: ['pegar', 'pedra', 'n2', 'e', 'abrir', 'porta'] },
  { sala: 's7 · a gema 4 (o lintel do nicho)', mostra: [], exige: ['pedra', 'n2', 'igual', 'n5'] },
  // s8 Entulho (§8.6): sem frase; lê-se a forma das coisas
  { sala: 's8 Entulho', mostra: [], exige: [] },
  // s9 A Pedra Mais Velha (§9.6): a pedra de origem, os registros, a verga; LANÇAR só no segredo
  { sala: 's9 A Pedra Mais Velha', mostra: [...m('frase', 'alguem', 'acender', 'casa', 'perg', 'voce', 'brasa', 'ninguem', 'trocar', 'porta', 'pegar', 'pedra', 'dizer', 'igual', 'fazer', 'conf'), ...m('frase', 'julgar', 'lancar'), ...m('figura', 'lancar')], exige: ['voce', 'alguem', 'ninguem', 'acender', 'trocar', 'pegar', 'brasa', 'pedra', 'porta', 'casa', 'dizer', 'igual', 'fazer', 'conf'] },
  // s10 Os Que Ficaram (§10.6): o achado de ELE, o lema, os números do Contador; a gema pede NOME (e os pontos)
  { sala: 's10 Os Que Ficaram', mostra: [...m('figura', 'ele'), ...m('frase', 'dizer', 'igual', 'fazer'), ...m('figura', 'dizer', 'fazer'), ...m('rotulo', 'n5', 'n1', 'n0')], exige: ['nome'] },
  // a volta (§18.6): o Museu dos Nomes, na Biblioteca, pelo elevador da cidade. COISA: a lei com os pedestais em equilíbrio e a conta que é verdade
  { sala: 'a volta · o Museu dos Nomes com o Peso (a folha p22)', mostra: [...m('demo', 'nome', 'coisa', 'igual'), ...m('frase', 'nome', 'igual', 'coisa', 'conf', 'n0', 'n1')], exige: [] },
  { sala: 'a volta · a gema 2 (a conta do nicho)', mostra: [], exige: ['nome', 'coisa', 'igual', 'n0', 'n1'] },
  // s11 Portas Iguais (§11.6): a lei da verga, as cinco palavras das placas (os ecos leem só os pontos delas; o que dizem não importa); a pergunta NOME a giz
  { sala: 's11 Portas Iguais', mostra: [...m('frase', 'porta', 'igual', 'nome', 'conf'), ...m('frase', 'pedra', 'fogo', 'livro', 'chao')], exige: ['porta', 'igual', 'nome', 'conf'] },
  // s12 Sem Nome (§12.6): as tábuas da estante (a ordem, a quantidade e o nome, quem vê e quem faz); CONDENADO só AVISTADO nos vereditos
  { sala: 's12 Sem Nome', mostra: [...m('frase', 'voce', 'alguem', 'ver', 'pegar', 'livro', 'pedra', 'n1', 'n2', 'n3', 'antes', 'depois', 'e'), ...m('frase', 'condenado', 'conf', 'denovo', 'perg')], exige: ['voce', 'alguem', 'ver', 'pegar', 'livro', 'pedra', 'n1', 'n2', 'n3', 'antes', 'depois', 'e'] },
  // s13 Debaixo do Templo (§13.6): máquina, sem palavra
  { sala: 's13 Debaixo do Templo', mostra: [], exige: [] },
  // s14 Verde (§14.6): o respiro não exige nada; a C10 (o segredo) pede TEMPO, pela moldura dos conceitos e pelas quatro fixas
  { sala: 's14 Verde', mostra: [], exige: [] },
  { sala: 's14 · a gema 1 (a constelação C10)', mostra: [], exige: ['tempo'] },
  // s15 Embaixo do Rio (§15.6): a verga; os quatro seres da frase só se comparam pela forma (o achado de ELE é na s10)
  { sala: 's15 Embaixo do Rio', mostra: [...m('frase', 'alguem', 'dizer', 'eu', 'ver', 'voce', 'ele'), ...m('frase', 'antes', 'igual', 'depois', 'conf')], exige: ['antes', 'igual', 'depois'] },
  // s16 Céu Pequeno (§16.6): máquina, sem palavra
  { sala: 's16 Céu Pequeno', mostra: [], exige: [] },
  // s17 Quatro Linhas (§17.6): a porta que conta o que diz; no altar, a linha 4 e o glifo SEGUIR (nada exigido dele)
  { sala: 's17 Quatro Linhas', mostra: [...m('frase', 'porta', 'dizer', 'verdade', 'conf', 'pedra', 'brasa', 'n1', 'n2', 'n3', 'n4', 'n5')], exige: ['porta', 'dizer', 'verdade', 'pedra', 'n1', 'n3', 'n4', 'n5'] },
  { sala: 's17 · o altar do Deslizar', mostra: [...m('frase', 'trocar', 'alguem', 'voce', 'boato'), ...m('efeito', 'seguir')], exige: ['trocar', 'alguem', 'voce', 'boato'] },
];
// CONDENADO é da história (o achado é do capítulo 6, docs/CAPITULOS_4-7.md 3.6): avistado na s12, nunca exigido no capítulo 4
let ok = true;
const vistos = new Map();
const passa = (s, imprime) => {
  for (const { w } of s.mostra) if (!IDS.has(w)) throw new Error(`palavra fora do léxico: ${w} (${s.sala})`);
  const faltas = [];
  for (const w of s.exige) {
    if (!IDS.has(w)) throw new Error(`palavra exigida fora do léxico: ${w} (${s.sala})`);
    const aqui = s.mostra.some((x) => x.w === w && FORTES.has(x.canal));
    const antes = vistos.get(w) || [];
    const fortesAntes = antes.filter((x) => FORTES.has(x.canal)).length;
    if (!(aqui || (antes.length >= 2 && fortesAntes >= 1))) faltas.push(`${w} (visto ${antes.length}x antes, ${fortesAntes} forte)`);
  }
  if (imprime) console.log(`${faltas.length ? '✗' : '✓'} ${s.sala}${s.exige.length ? ` — exige: ${s.exige.join(', ')}` : ' — não exige palavra'}${faltas.length ? `\n     FALTA ENSINAR: ${faltas.join('; ')}` : ''}`);
  if (faltas.length && imprime) ok = false;
  for (const x of s.mostra) vistos.set(x.w, [...(vistos.get(x.w) || []), { sala: s.sala, canal: x.canal }]);
};
CAP1.forEach((s) => passa(s, false));
passa(FIM_CAP1, false);
CAP2.forEach((s) => passa(s, false));
CAP3.forEach((s) => passa(s, false));
console.log(`(os capítulos 1 a 3 lidos dos verificadores deles: ${CAP1.length}, ${CAP2.length} e ${CAP3.length} salas)`);
CAP4.forEach((s) => passa(s, true));
if (CAP4.some((s) => s.exige.includes('condenado'))) {
  console.log('✗ CONDENADO é exigido no capítulo 4');
  ok = false;
}
console.log(ok ? '\nOK: as salas do capítulo 4 (s1 a s17) só exigem palavras já ensinadas por canal forte; os achados novos (MEDO, ESCOLHER, ESCOLHA, ELE, LANÇAR) não são exigidos, ou se ensinam na própria sala.' : '\nFALHOU');

console.log('=====');
const tab=new Map();let i=0;
for(const [c,L] of [['1',CAP1],['1',[FIM_CAP1]],['2',CAP2],['3',CAP3],['4',CAP4]]) for(const s of L){ i++; for(const x of s.mostra){ if(!tab.has(x.w)) tab.set(x.w,[]); tab.get(x.w).push(c+'·'+s.sala.slice(0,22)+':'+x.canal);} }
for(const [w,a] of [...tab].sort()) console.log(w, a.length, '| fortes:', a.filter(z=>FORTES.has(z.split(':').pop())).slice(0,4).join(' ; ')||'NENHUM');
console.log('nunca vistas:', [...IDS].filter(w=>!tab.has(w)).join(' '));
