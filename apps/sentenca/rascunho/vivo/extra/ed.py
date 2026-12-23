import re
p='src/story/herpages.ts'; s=open(p).read()
s=s.replace("import { CAP2, CAP3, CAP4 } from '../scene/plan';","import { CAP2, CAP3, CAP4, CAP5 } from '../scene/plan';",1)
i=s.index("    id: 'p40',"); j=s.index("\n];\n",i)
novo='''
  // ── CAPÍTULO 5 (docs/cap5/planta.md §7: p41 a p44, todas em segredos; a nota, no caminho, é a 1ª desta lista). Só com `?cap5=1` (`CAP5`).
  {
    id: 'p41',
    // onde: 'Ferro-Velho (a chave «Ferrugem», cap. 5, s5): no vão da portinhola que o contrapeso levanta, na parede do sul (`SALA.folha` em c5ferrovelho.ts)'
    // (força 0, E2: não fala de quem escreve os títulos. docs/cap5/textos.md §6. ERRO PLANTADO: ninguém passou para escrever aquilo; foi escrito
    // ANTES (o «Já está escrito.» dele, na beira, lido ao contrário). A última linha é nova (23/12) e faz a pergunta que a sala seguinte responde:
    // quem passou antes saiu? «Alguém»/«they»/«Alguien» sem gênero. Nada do puzzle: a frase do roteiro dizia «em cima das portas lá de baixo», que
    // é, em português, o que as teclas ACIMA e ABAIXO ensinam aqui; saiu. Medida: 12 / 13 / 13 linhas de 16 letras)
    body: CAP5
      ? [
          T(
            'Vi umas portas de longe. Já têm coisa escrita a giz.',
            "I saw some doors from a distance. There's chalk writing on them already.",
            'Vi unas puertas de lejos. Ya tienen algo escrito con tiza.',
          ),
          T('Ainda nem cheguei lá.', "I'm not even there yet.", 'Todavía no llegué.'),
          T('Alguém passou antes de mim. Espero que tenha saído.', 'Someone went before me. I hope they got out.', 'Alguien pasó antes que yo. Ojalá haya salido.'),
        ]
      : [],
  },'''
s=s[:j]+novo+s[j:]
open(p,'w').write(s)
