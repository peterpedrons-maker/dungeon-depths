def troca(p, pares):
    s=open(p,encoding='utf8').read()
    for a,b in pares:
        assert s.count(a)==1,(p,s.count(a),a[:90])
        s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
p='src/story/c6textos.ts'
s=open(p,encoding='utf8').read().rstrip('\n')
s+='''

// s15, «Fim da Linha» (chave «Vinte Passos»; docs/cap6/textos.md §17; o puzzle: docs/cap6/s15_projeto.md). AS FRASES DA SALA MORAM SÓ AQUI: o bloco SALA dela copia estas.
// O EM VEZ DE vem primeiro, como na linha 4 («TROCAR ALGUÉM VOCÊ»), e nunca se troca: só as duas palavras depois dele são casas da Troca
const C6_CONF: Record<string, string[]> = {
  tempo: ['tempo', 'ir', 'conf'],
  sino: ['sino', 'dizer', 'tempo', 'conf'], // (a 2ª fileira da porta)
  pesos: ['n2', 'pequeno', 'igual', 'grande', 'conf'],
  todos: ['todos', 'ir', 'conf'],
  fazer: ['dizer', 'igual', 'fazer', 'conf'],
  soma: ['n1', 'mais', 'n1', 'igual', 'n2', 'conf'],
  fogo: ['fogo', 'ir', 'escuro', 'vir', 'conf'], // (a 1ª fileira da porta, quando está certa)
  depois: ['alguem', 'vir', 'depois', 'conf'],
};
export const C6_PASSOS = {
  legenda: T('Escrito até o teto.', 'Written up to the ceiling.', 'Escrito hasta el techo.'),
  porta: [['escuro', 'ir', 'fogo', 'vir'], ['sino', 'dizer', 'tempo']], // como está quando ele chega (o CONFIRMADO é da moldura)
  certa: [['fogo', 'ir', 'escuro', 'vir'], ['sino', 'dizer', 'tempo']],
  arco1: ['trocar', 'dizer', 'tempo', 'conf'],
  arco2: ['trocar', 'tempo', 'sino'],
  entaipado: ['trocar', 'tempo', 'escuro', 'conf'],
  estela: ['trocar', 'fogo', 'sino'],
  // as vinte fileiras da parede do fundo, de BAIXO para CIMA: uma frase por fileira, repetida ao longo dela. São as oito com CONFIRMADO que ele leu pelo capítulo (o dado quica).
  // As oito de baixo têm cada uma a sua vez; as duas da porta aparecem duas vezes, como as outras ou menos, e nunca juntas
  parede: ['todos', 'pesos', 'sino', 'soma', 'fogo', 'depois', 'tempo', 'fazer', 'pesos', 'fogo', 'todos', 'soma', 'sino', 'tempo', 'depois', 'fazer', 'pesos', 'soma', 'todos', 'tempo'].map((k) => C6_CONF[k]), // i18n-ok (chaves)
  // o altar: a linha 6, a giz, no tampo; o dado diz o de sempre antes de entrar, e NADA na volta
  linha: ['voce', 'atravessar', 'dizer', 'atravessar', 'boato'],
  dado: [['eu', 'dentro'], ['voce', 'esperar']],
  pensa: T('Voltou igual.', 'It came back the same.', 'Volvió igual.'), // uma vez, com o dado de novo na mão
};
'''
open(p,'w',encoding='utf8').write(s)
troca('src/story/roomnames.ts',[
 (" a última entra com a sala)"," as quinze)"),
 ("'After You', 'Después de Usted'), // (s14)\n","'After You', 'Después de Usted'), // (s14)\n  'Vinte Passos': T('Fim da Linha', 'End of the Line', 'Fin de la Línea'), // (s15)\n"),
])
troca('src/story/autos.ts',[("lisa e muda: as duas sem título; docs/cap6/textos.md §§4, 15 e 16)\n","lisa e muda: as duas sem título; docs/cap6/textos.md §§4, 15 e 16)\n  'Vinte Passos': 'para', // (não é palavra da porta, dos arcos nem da parede; não se lê ainda; docs/cap6/textos.md §17.6)\n")])
s=open('src/story/progress.ts',encoding='utf8').read()
if "'fim6'" not in s:
    troca('src/story/progress.ts',[("| 'cap6abre' |","| 'cap6abre' | 'cap6' | 'fim6' |")])
s=open('src/story/conversas.ts',encoding='utf8').read()
troca('src/story/conversas.ts',[
 ("import { C6_LIMIAR, C6_VARAL } from './c6textos';","import { C6_LIMIAR, C6_PASSOS, C6_VARAL } from './c6textos';"),
])
s=open('src/story/conversas.ts',encoding='utf8').read()
l=[x for x in s.split('\n') if "id: 'limiar'" in x]; assert len(l)==1
s=s.replace(l[0],l[0]+'''
  // o último altar: o que o dado diz antes de entrar (na volta não diz nada) e, no lugar da palavra nova, a linha 6 (docs/cap6/textos.md §17.8). A linha não é uma fala:
  // a sala chama `diary.hearTalk(C6_PASSOS.linha, 'Vinte Passos')` quando ela se lê
  {
    id: 'silencio',
    cap: 6,
    lugar: 'Vinte Passos',
    depois: false,
    marco: 'cap6',
    parts: [{ id: 'silencio-a', sala: 'Vinte Passos', falas: C6_PASSOS.dado }, { id: 'silencio-b', sala: 'Vinte Passos', falas: [C6_PASSOS.linha] }],
  },''')
open('src/story/conversas.ts','w',encoding='utf8').write(s)
s=open('src/App.tsx',encoding='utf8').read()
l=[x for x in s.split('\n') if x.startswith('  contTitle6:')]; assert len(l)==1
s=s.replace(l[0],l[0]+"\n  contTitle7: T('Continua no capítulo sete', 'To be continued in chapter seven', 'Continúa en el capítulo siete'), // (o mesmo, atrás da porta da luz: docs/cap6/textos.md §17.9)")
a="(complete.cap === 5 ? A.contTitle6 : A.contTitle)"; assert s.count(a)==1
s=s.replace(a,"(complete.cap === 6 ? A.contTitle7 : complete.cap === 5 ? A.contTitle6 : A.contTitle)")
open('src/App.tsx','w',encoding='utf8').write(s)
