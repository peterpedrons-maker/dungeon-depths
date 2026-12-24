import re
def sub(p,a,b):
    s=open(p,encoding='utf8').read(); assert s.count(a)==1,(p,a[:40],s.count(a)); open(p,'w',encoding='utf8').write(s.replace(a,b))
R='src/story/'
s=open(R+'c6textos.ts',encoding='utf8').read().rstrip('\n')
s+='''

// s5, «Natureza-Morta» (chave «Retrato»; docs/cap6/textos.md §8.1)
export const C6_RETRATO = {
  legenda: T('Seco como papel.', 'Dry as paper.', 'Seco como papel.'),
  mural: ['vida'], // o achado: o glifo ao lado da mesma pessoa em três idades (os glifos não se traduzem na tela)
  riscam: [['eu', 'pequeno', 'mem'], ['ele', 'grande', 'agora']], // as frases das lâminas, sem marca: riscam-se
  // depois de fechar a p45, uma vez (o marco `vida6`). Relê o `voce viver perg` do Poço sem o traduzir: quem quiser, acha a fala nas Conversas do caderno
  pergunta: T('Foi a primeira coisa que me perguntaram.', "It's the first thing I was asked.", 'Fue lo primero que me preguntaron.'),
};

// s6, «Horário de Visita» (chave «Corrente de Ar»; docs/cap6/textos.md §8.2). Nenhum pensamento. As frases que são peça do puzzle são da sala; estas são as outras lâminas
export const C6_CORRENTE = {
  legenda: T('Passos que não são meus.', 'Footsteps, not mine.', 'Pasos que no son míos.'),
  riscam: [['alguem', 'vir', 'alguem', 'ir'], ['eu', 'esperar', 'ele'], ['ninguem', 'ver', 'eu'], ['tempo', 'ir', 'eu', 'esperar']],
  ficam: [['todos', 'ir', 'conf']], // (com a marca: o dado quica)
};
'''
open(R+'c6textos.ts','w',encoding='utf8').write(s)
sub(R+'roomnames.ts',"'A Mais Nova': T('Quarto de Hóspedes', 'Guest Room', 'Cuarto de Huéspedes'), // (s4)\n","'A Mais Nova': T('Quarto de Hóspedes', 'Guest Room', 'Cuarto de Huéspedes'), // (s4)\n  'Retrato': T('Natureza-Morta', 'Still Life', 'Naturaleza Muerta'), // (s5)\n  'Corrente de Ar': T('Horário de Visita', 'Visiting Hours', 'Horario de Visitas'), // (s6)\n")
sub(R+'roomnames.ts',"as outras treze entram com as salas","as outras nove entram com as salas")
sub(R+'autos.ts',"  'A Mais Nova': 'outro',\n","  'A Mais Nova': 'outro',\n  // (a s5, «Retrato», é respiro: sem título)\n  'Corrente de Ar': 'com', // (a reserva, se na sala COM parecer mandar andar junto dos ecos: 'perto'; docs/cap6/textos.md §4)\n")
sub(R+'progress.ts',"| 'dela6' |","| 'dela6' | 'vida6' |")
sub(R+'quiz.ts',"when: { room: 'Boca Fechada', at: 'after' } }, // i18n-ok (chaves)\n","""when: { room: 'Boca Fechada', at: 'after' } }, // i18n-ok (chaves)
  // VIDA (cap. 6, s5), no corredor 5→6 (narrador, 24/12; docs/cap6/textos.md §8.1): o achado é o mural da mesma pessoa em três idades. «tempo» e «dia» são o que lê quem viu
  // as idades passarem e não a pessoa; «morte», o fim da mesma fila. «viver» fica de fora: é o verbo feito com ela, e seria injusto
  { id: 'q26', word: 'vida', right: 'vida', wrong: ['morte', 'tempo', 'dia'], when: { room: 'Retrato', at: 'after' } }, // i18n-ok (chaves)
""")
sub(R+'quiz.ts',"  fora: T('fora', 'outside', 'fuera'),\n","  fora: T('fora', 'outside', 'fuera'),\n  vida: T('vida', 'life', 'vida'), // (q26)\n  morte: T('morte', 'death', 'muerte'),\n  tempo: T('tempo', 'time', 'tiempo'),\n  dia: T('dia', 'day', 'día'),\n")
sub(R+'herpages.ts',"import { CAP2, CAP3, CAP4, CAP5 } from '../scene/plan';","import { CAP2, CAP3, CAP4, CAP5, CAP6 } from '../scene/plan';")
s=open(R+'herpages.ts',encoding='utf8').read()
a="'For me or for it, I can\\'t tell.'"
i=s.index("id: 'p44'"); j=s.index("\n];",i)
s=s[:j]+'''
  // ── CAPÍTULO 6 (docs/cap6/planta.md §7: p45 e p46, as duas no caminho). Só com `?cap6=1` (`CAP6`).
  {
    id: 'p45',
    // onde: 'Natureza-Morta (a chave «Retrato», cap. 6, s5): no caminho, ao pé do mural das três idades'
    // (docs/cap6/textos.md §8.1; só depois da nota. O achado de VIDA é o MURAL; a folha só o lê, com um «acho» que está certo. O fio da p11, o corpo que não sente
    // o tempo (HISTORIA.md B1). Do rascunho mudou a última linha: três «nem» seguidos são a forma da p46, no mesmo capítulo. Medida: 12 / 13 / 13 linhas de 16 letras)
    body: CAP6
      ? [
          T(
            'Na parede, um símbolo e um desenho: a mesma pessoa pequena, grande, velha.',
            'On the wall, a symbol and a drawing: one person small, grown, old.',
            'En la pared, un símbolo y un dibujo: la misma persona chica, grande, vieja.',
          ),
          T('Acho que é vida.', "I think it's life.", 'Creo que es vida.'),
          T('A minha parou quando eu caí. Fome, sono, idade: nada.', 'Mine stopped when I fell. Hunger, sleep, age: nothing.', 'La mía se detuvo cuando caí. Hambre, sueño, edad: nada.'),
        ]
      : [],
  },'''+s[j:]
open(R+'herpages.ts','w',encoding='utf8').write(s)
