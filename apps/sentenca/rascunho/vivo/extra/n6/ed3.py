D='/tmp/claude-0/s/744101831698/scratchpad/n6/'
def sub(p,a,b):
    s=open(p,encoding='utf8').read(); assert s.count(a)==1,(p,a[:50],s.count(a)); open(p,'w',encoding='utf8').write(s.replace(a,b))
T='docs/cap6/textos.md'
sub(T,"| 22 | 7 | `contar todos` | Conte todos. | Count everyone. | Cuenta a todos. |","| 22 | 7 | `todos dizer ninguem fazer` | Todos dizem, ninguém faz. | Everyone says, no one does. | Todos dicen, nadie hace. |")
sub(T,"e as das salas 5 e 6 na §8; as das salas 7 a 15 entram","as das salas 5 e 6 na §8, e as das salas 7 e 8 na §9; as das salas 9 a 15 entram")
s=open(T,encoding='utf8').read().rstrip('\n'); open(T,'w',encoding='utf8').write(s+open(D+'s9.md',encoding='utf8').read())
sub('docs/ROTEIRO_CENAS_4-7.md',"### C6.3 · s8, respiro 2 · o Contador e ela ao fundo · caminho\n","### C6.3 · s8, respiro 2 · o Contador e ela ao fundo · caminho\n> **24/12:** a cena, pronta para montar, está em `docs/cap6/textos.md` §10 (o pensamento nº 1 mudou, e há duas respostas novas). O texto abaixo é o rascunho.\n")
R='src/story/'
sub(R+'autos.ts',"  'Corrente de Ar': 'com',","  'Letra Miúda': 'poder', // (não é palavra de nenhuma lei do banco: docs/cap6/textos.md §9.1. A s8, «Lá no Fundo», é respiro: sem título)\n  'Corrente de Ar': 'com',")
s=open(R+'roomnames.ts',encoding='utf8').read(); 
a="'Corrente de Ar': T('Horário de Visita', 'Visiting Hours', 'Horario de Visitas'), // (s6)\n"; assert s.count(a)==1
s=s.replace(a,a+"  'Letra Miúda': T('Letra Miúda', 'Fine Print', 'Letra Chica'), // (s7)\n  'Lá no Fundo': T('Roupa no Varal', 'Laundry Day', 'Ropa Tendida'), // (s8)\n").replace("as outras nove entram com as salas","as outras sete entram com as salas")
open(R+'roomnames.ts','w',encoding='utf8').write(s)
s=open(R+'c6textos.ts',encoding='utf8').read().rstrip('\n')
s+='''

// s7, «Letra Miúda» (docs/cap6/textos.md §9). Nenhum pensamento. As LEIS são da sala (o banco: §9.3); estas são as lâminas que só conversam, e por isso começam por alguém, não pelo verbo
export const C6_LEIS = {
  legenda: T('Muita conversa.', 'A lot of talk.', 'Mucha charla.'),
  riscam: [['dado', 'mentir', 'boato'], ['todos', 'dizer', 'ninguem', 'fazer'], ['eu', 'fazer', 'ele', 'mentir']],
  ficam: [['dizer', 'igual', 'fazer', 'conf']], // (com a marca: o dado quica)
};

// s8, «Roupa no Varal» (chave «Lá no Fundo»; a cena inteira: docs/cap6/textos.md §10)
export const C6_VARAL = {
  legenda: T('Parecem lençóis. É pedra.', "They look like sheets. It's stone.", 'Parecen sábanas. Son piedra.'),
  riscam: [['eu', 'lembrar', 'nome'], ['escuro', 'pegar', 'pequeno', 'boato'], ['eu', 'ir', 'depois']],
  ficam: [['n1', 'mais', 'n1', 'igual', 'n2', 'conf']],
  // o Contador: a cabeça dele, pela única vez, é palavra (ESCRIVÃO são dois glifos, um depois do outro). A frase fica a giz na lâmina, ao lado dele
  cabeca: ['eu', 'escrivao', 'mem'],
  dedos: ['n1', 'n2', 'n3', 'n4', 'n5'], // no cinco, a mão no próprio peito
  aponta: ['n1', 'n0'], // a mão se fecha, e o braço vai para o fundo
  // ela
  escreve: ['eu', 'escrever'], // as fileiras, sempre a mesma
  desvia: ['voce', 'ler'], // a ESCRIVÃO e a QUEM (as mesmas de C5_SOFA)
  esquece: ['eu', 'esquecer'], // a LEMBRAR, sem hesitar
  devolve: ['voce', 'viver', 'perg'], // a `voce viver perg`: a mesma pergunta, de volta. (a NOME, nada: a mão fica no ar)
  // os pensamentos
  numero: T('Isso não é número.', "That's not a number.", 'Eso no es un número.'),
  fundo: T('Continua escrevendo, lá no fundo.', 'Still writing, back there.', 'Sigue escribiendo, allá al fondo.'),
  ponto: T('Desta vez, só um ponto.', 'Only a dot, this time.', 'Esta vez, solo un punto.'),
  soPonto: T('Só um ponto.', 'Just a dot.', 'Solo un punto.'), // (no lugar de `ponto`, para quem não tem o marco `sofa5faltou`)
};
'''
open(R+'c6textos.ts','w',encoding='utf8').write(s)
