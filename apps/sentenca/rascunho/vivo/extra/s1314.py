def troca(p, pares):
    s=open(p,encoding='utf8').read()
    for a,b in pares:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
# a folha
p='src/story/herpages.ts'
s=open(p,encoding='utf8').read()
i=s.index("    id: 'p45',"); j=s.index("\n];\n",i)
s=s[:j]+'''
  {
    id: 'p46',
    // onde: 'Deu Branco (a chave «Nem Ninguém», cap. 6, s13)': no caminho, encostada na porta de saída, a única coisa da sala; fechado o caderno, a porta abre
    // (docs/cap6/textos.md §15; a última do caderno. O texto é o de HISTORIA.md F6, sem mudança. Todos já leram a nota (cap. 5, s6): sabem que ela chegou ao fim
    // e que não soube. A sala não tem estrato, eco, título nem legenda, para a folha ser verdade. Medida: 8 / 8 / 8 linhas de 16 letras)
    body: CAP6
      ? [
          T('Aqui não tem desenho, nem marca, nem ninguém.', 'There are no drawings here, no marks, no one.', 'Aquí no hay dibujos, ni marcas, ni nadie.'),
          T('Se eu chegar ao fim, vou saber a palavra?', 'If I reach the end, will I know the word?', 'Si llego al final, ¿sabré la palabra?'),
        ]
      : [],
  },'''+s[j:]
open(p,'w',encoding='utf8').write(s)
# o pensamento e a fala
p='src/story/c6textos.ts'
s=open(p,encoding='utf8').read().rstrip('\n')
s+='''

// s14, «Depois de Você» (chave «Passo Curto»; a cena inteira: docs/cap6/textos.md §16). (A s13, «Deu Branco», não tem texto nenhum além da folha p46, e a legenda dela é vazia: §15)
export const C6_LIMIAR = {
  legenda: T('Tudo liso até a porta.', 'Smooth all the way to the door.', 'Todo liso hasta la puerta.'),
  pensa: T('Pela primeira vez, da minha altura.', 'For the first time, at my height.', 'Por primera vez, a mi altura.'), // uma vez no jogo (o marco `limiar6pensou`), antes de o giz começar
  fala: ['voce', 'escolher', 'perg'], // a giz, na parede ao lado da porta. É O LIMITE: nada além, e nenhuma resposta a nada que se escreva ali
};
'''
open(p,'w',encoding='utf8').write(s)
troca('src/story/roomnames.ts',[
 ("as outras três entram com as salas","a última entra com a sala"),
 ("'Última Llamada'), // (s12)\n","'Última Llamada'), // (s12)\n  'Nem Ninguém': T('Deu Branco', 'Drawing a Blank', 'En Blanco'), // (s13)\n  'Passo Curto': T('Depois de Você', 'After You', 'Después de Usted'), // (s14)\n"),
])
troca('src/story/autos.ts',[
 ("nem do nicho; docs/cap6/textos.md §14)\n};","nem do nicho; docs/cap6/textos.md §14)\n  // (a s13, «Nem Ninguém», é respiro, e a s14, «Passo Curto», é lisa e muda: as duas sem título; docs/cap6/textos.md §§4, 15 e 16)\n};"),
])
troca('src/story/progress.ts',[("| 'varal6fim' |","| 'varal6fim' | 'limiar6pensou' | 'limiar6' | 'limiar6fim' |")])
troca('src/story/conversas.ts',[
 ("import { C6_VARAL } from './c6textos';","import { C6_LIMIAR, C6_VARAL } from './c6textos';"),
 ("falas: [C6_VARAL.devolve] },\n    ],\n  },\n","falas: [C6_VARAL.devolve] },\n    ],\n  },\n  // «Depois de Você»: a pergunta que ficou a giz ao lado da porta (docs/cap6/textos.md §16.6)\n  { id: 'limiar', cap: 6, lugar: 'Passo Curto', depois: false, parts: [{ id: 'limiar-a', sala: 'Passo Curto', falas: [C6_LIMIAR.fala] }] },\n"),
])
troca('docs/cap6/textos.md',[("a da 11 na §13 e a da 12 na §14; as das salas 13 a 15 entram","a da 11 na §13, a da 12 na §14, a da 13 na §15 e a da 14 na §16; a da sala 15 entra")])
s=open('docs/cap6/textos.md',encoding='utf8').read().rstrip('\n')
s+='''

---

## 15. A sala 13 · «Deu Branco» (chave «Nem Ninguém») · a última folha · 25/12

**O que a sala tem de deixar:** ela esteve aqui sozinha, sem nada para ler, e ainda esperava uma resposta. Ele já sabe que não veio.
**O tom:** uma folha em branco. Depois de doze salas de conversa, nenhuma.

### 15.1 O lugar (o desenho é do `cenografo`)
12 × 12 m, teto 6, tudo no mesmo nível. Entra-se pelo leste, perto do canto do sul; sai-se pelo oeste, 3 m mais para o norte.

| o quê | onde | para quê |
|---|---|---|
| **a porta de saída** | na parede do oeste. Uma laje lisa: sem argola, sem frase, sem moldura que brilhe | fechada até a folha ser lida. Por ela se veria a s14 |
| **a folha** | **em pé, encostada na porta**, no meio dela, no chão | é a única coisa da sala, e está onde ele vai passar: não se procura |
| o resto | parede, chão e teto lisos. Luz igual por todo lado | a folha tem de ser verdade |

**O que não há:** estrato, eco, gema, título, giz dela, pó, marca no chão, pensamento, balão do dado, aviso (só o rótulo da folha). O dado quica em tudo.

### 15.2 A legenda: nenhuma
O nome aparece sozinho: «Deu Branco», e embaixo nada. É a única sala do jogo assim, e o nome já é a piada. A tela aceita (`subtitle: ''`: sem texto, a linha não se desenha). **Reserva,** se parecer defeito: «Só parede.» / «Just walls.» / «Solo paredes.»

### 15.3 A ordem do que ele vê

| nº | s | o que se vê e o que se ouve |
|---|---|---|
| 1 | | Do corredor: uma sala clara e vazia. Os sons da s12 ficam para trás. Lá dentro, só os passos dele |
| 2 | | O nome, sem legenda |
| 3 | 3 a 4 | Atravessa a sala. No fundo, a porta fechada e um papel claro ao pé dela |
| 4 | 0,6 | «Pegar a folha» / «Take the page» / «Tomar la hoja». **O caderno abre nela sozinho**, como abriu na nota: ninguém fica diante de uma porta fechada sem saber que tem de abrir o caderno |
| 5 | | A p46. É a última folha do caderno: depois dela não há mais nenhuma rasgada adiante |
| 6 | 0,8 | Fecha o caderno. Silêncio |
| 7 | 1,4 | A laje desce para dentro do chão, sem pressa. Atrás dela, o corredor. **Ninguém à vista** |

- **Não é um puzzle.** A porta espera a folha e mais nada. Fechar o caderno logo, sem ler, também a abre.
- **A folha não some do caminho de quem corre:** ele tem de parar ali de qualquer jeito.

### 15.4 A folha (texto fechado, `HISTORIA.md` F6)

| pt | en | es |
|---|---|---|
| Aqui não tem desenho, nem marca, nem ninguém. | There are no drawings here, no marks, no one. | Aquí no hay dibujos, ni marcas, ni nadie. |
| Se eu chegar ao fim, vou saber a palavra? | If I reach the end, will I know the word? | Si llego al final, ¿sabré la palabra? |

**Depois da nota:** a nota é do caminho (cap. 5, s6), e por isso todos já a leram quando chegam aqui. A pergunta dela já tem resposta, e o jogador é o único que a sabe. Ninguém o diz: nem ele, nem o dado, nem a sala.

### 15.5 Quem volta, quem sai, quem recarrega
| o jogador faz | acontece |
|---|---|
| volta depois | a sala vazia, sem a folha. A porta continua aberta |
| pega a folha e o jogo fecha antes de o caderno fechar | a folha está no caderno e a porta está aberta |
| volta para a s12 sem pegar a folha | nada. A folha continua ali |
| joga o dado na folha, na porta ou na parede | quica |

**O marco:** nenhum novo. A folha no caderno (`p46`) já diz que a porta está aberta.

---

## 16. A sala 14 · «Depois de Você» (chave «Passo Curto») · frente a frente · 25/12

**O que a cena tem de deixar:** ela lhe faz uma pergunta e lhe dá passagem. O que ele vai escolher, ela não sabe.
**O tom:** duas pessoas diante da mesma porta, e uma delas deixa a outra ir na frente.
**O jogador nunca perde o controle:** sem faixas, sem câmera, sem trava, sem balão. A saída está aberta desde o começo.

### 16.1 O lugar (o desenho é do `cenografo`)
14,6 × 15,5 m, teto 10, tudo no mesmo nível: nem degrau, nem beira, nem banco. Medidas a partir da porta de entrada: x para o leste, z para o sul. A sala vai de x -14,6 a 0 e de z -6 a 9,5.

| o quê | onde (x; z) | para quê |
|---|---|---|
| a entrada | (0; 0), na parede do leste | |
| **a saída** | (-7; -6), na parede do norte. Aberta | o caminho vira ali à direita |
| **ela** | **(-7; -4,4)**, de pé, a 1,6 m da saída, virada para a entrada | no meio do caminho, a 8,3 m de quem entra. Sobra quase 1 m de cada lado: **dá para passar por ela** |
| **a parede dela** | a do norte, a oeste da porta, de x -10,2 a -8,6 | onde ela escreve. O giz do jogador não pega ali |
| **o lugar dela no fim** | (-10,9; -5,5), de costas para a mesma parede | de frente para a porta leem-se, da esquerda para a direita: ela, a pergunta, a passagem |
| o resto da sala | o sul inteiro, vazio e liso | ela é a única coisa que há |

- **Os olhos dela à altura dos dele:** 1,60 m. Com a escala de sempre (0,92) ficam a 1,57; nesta sala, 0,94.
- **A barra do manto** acaba em pó, como na s8. O giz é um toco.

### 16.2 A cena, passo a passo
**Ao entrar:** ela já está virada para ele, parada, os braços baixos, o toco de giz na mão direita. Não escreve. Pela primeira vez, não se ouve giz. O capuz segue-o.
**O gatilho:** o jogador a 3,2 m dela, sem legenda nem caderno na tela, com ela na tela por 0,3 s; **ou** ele pisa na soleira da saída.

| nº | s | o que se vê e o que se ouve |
|---|---|---|
| 1 | 0,6 | Nada. Os dois parados. O dado recua um pouco na mão |
| 2 | 2,4 | **«Pela primeira vez, da minha altura.»** Ela não se mexe |
| 3 | 3,2 | **Sai do caminho:** vira-se para o oeste e dá os passos curtos do nome da sala, 2,9 m. **A passagem fica livre** |
| 4 | 0,8 | Vira-se para a parede e ergue o giz, à altura dos olhos dos dois |
| 5 | 4,8 | **Escreve, ponto a ponto, sem parar: `voce` `escolher` `perg`.** Só o giz. Anda com a frase, da esquerda para a direita |
| 6 | 0,9 | O último ponto da PERGUNTA. A mão desce |
| 7 | 3,2 | Volta por onde veio, vira-se e fica de costas para a parede, ao lado da frase. As mãos descem ao colo. O capuz, nele |
| 8 | | Não faz mais nada |

- **15,9 s ao todo, 6,2 até a passagem ficar livre,** e nem nesses 6,2 ele está preso: passa por ela.
- **A ordem mudou do roteiro (C6.6):** lá, escrevia e depois saía do caminho. Assim ele esperaria de pé que ela acabasse. Saindo primeiro, a pergunta se escreve com a passagem já aberta, e ninguém a troca pela licença para passar.
- **Na parede, e não no ar nem no chão:** ela sempre escreveu na pedra; no chão, teria de se abaixar, e a cena é a altura. E numa parede sem nada, é a única coisa escrita.
- **Sem parar antes da PERGUNTA.** Uma pausa ali faria olhar para a marca, e a marca é assunto da parede lisa.
- **Nenhum dedo, nenhum aceno, nenhuma mão aberta para a porta.** Sair da frente já basta.

| glifos | pt | en | es |
|---|---|---|---|
| `voce escolher perg` | Você escolhe? | Is it your choice? | ¿Eliges tú? |

### 16.3 A conversa a giz: não há
A da s8 foi a última. **É O LIMITE:** a pergunta é dela, e a resposta não se dá aqui.
- **Não há fila de casas,** nem nada que convide a escrever. O giz dele funciona no resto da sala, como em qualquer parede.
- **Se ele escreve,** o capuz segue a **mão** dele, e volta ao rosto 1 s depois de ela parar. Não olha para o que ficou escrito, não murmura (murmurar é ler), não se aproxima, não apaga, não escreve.
- **É igual para tudo o que se escreva,** letras, glifos ou desenho, no mesmo tempo. O jogo nem lê o que é. Assim não há frase que ganhe um sim, um não ou meio segundo a mais.
- **O giz dele não pega na parede dela** para que nada fique escrito embaixo da pergunta.

### 16.4 O dado (roteiro, 0.4)
Desde que ela aparece, o olhar fica nela, sem vaguear. A menos de 3,2 m, recua um pouco na mão, uma vez. Quieto a cena inteira, e no corredor até a s15: sem balão, sem cochilo, sem cara nova. **Não olha para a frase, nem para a porta.** Arremessado nela
ou na frase, quica, com qualquer face.

### 16.5 O que ele pode fazer

| o jogador faz | acontece |
|---|---|
| fica longe, sem se aproximar | ela espera, sem prazo |
| passa por ela sem parar | ao pisar na soleira, ela começa do passo 3. Ele ouve o giz atrás de si. O pensamento não vem fora de hora |
| fica na frente dela nos passos 3 a 7 | ela para a um passo e espera. Ninguém empurra ninguém |
| fica depois da frase | ela o olha. Nada muda, por mais que ele espere |
| chega perto depois da frase | nada. O capuz acompanha |
| sai da sala antes de a frase acabar | ela acaba. Se ele volta logo, está ao lado da frase |
| vai embora, tendo lido ou não | quando ele entra na s15, ela já não está. Não se vê para onde foi |
| volta depois | a sala vazia, a pergunta a giz ao lado da porta e um pouco de pó onde ela esteve parada, no meio do caminho |
| abre o caderno ou a pausa | tudo espera |

### 16.6 Os marcos e o caderno

| marco | quando | ao recarregar |
|---|---|---|
| nenhum | | ela está no meio do caminho; a cena começa do começo |
| `limiar6pensou` | o pensamento saiu | a cena recomeça sem ele |
| `limiar6` | o último ponto da frase | a frase na parede, ela ao lado |
| `limiar6fim` | ele entrou na s15 | a frase e o pó; ninguém |

**No caderno (Conversas):** `voce escolher perg`, no lugar «Depois de Você». Entra quando ele teve a frase inteira na tela, a menos de 6 m, por 0,5 s: na hora, ou na volta. Quem nunca olhou não a ganha. O quadro da ficha é o do passo 8.

### 16.7 A legenda e o pensamento

| | pt | en | es |
|---|---|---|---|
| legenda | Tudo liso até a porta. | Smooth all the way to the door. | Todo liso hasta la puerta. |
| pensamento | Pela primeira vez, da minha altura. | For the first time, at my height. | Por primera vez, a mi altura. |

- **Um pensamento só.** Nenhum sobre a pergunta: quem a responde é o jogador.
- **Uma dúvida sobre ele, para o Pedro.** Em «Com Licença» (cap. 5, s8) o Escrivão já esperou de pé, a 1,8 m, no mesmo chão. «Pela primeira vez» não é bem verdade, e um jogador atento sabe disso. **Alternativa: «Somos da mesma altura.»** / «We're the
  same height.» / «Somos de la misma altura.» É verdade sempre, é mais curto, e diz sem querer que os dois são parecidos. No jogo fica o aprovado, até ele decidir.

### 16.8 O tema do Escrivão (o Pedro ouve com e sem, e decide)
**Recomendo que toque, uma vez só, depois da pergunta.** É a cena para a qual ficou guardado na s8, e as quatro notas do cravo são uma pergunta que não se resolve: a mesma que está na parede.
- **Entra** no passo 6, depois do último ponto (`perto`). Antes, nada: nem ao entrar, nem com o pensamento, nem com o giz. O giz sozinho é a voz dela; a música vem quando ela se cala.
- **Sai** quando ele passa da soleira da saída, e se desfaz no corredor. **Tem de haver silêncio antes da s15,** ou a música do altar perde a entrada. Quem fica na sala ouve cada vez menos, como já é do tema.
- **Quem passa sem esperar** não o ouve. Quem volta depois, também não.
- **Sem tema:** a cena fica de pé com o giz e os passos dela. É mais seca, e a s13 e a s14 ficam uma só coisa muda até o altar.
- **Para o `sonoplasta`:** a primeira nota do cravo tem de vir logo a seguir ao último ponto, 1 a 2 s. Mais tarde, já não parece resposta ao que ela escreveu.

### 16.9 O que se pode deduzir, e o que não se diz

| o que se vê | entrega | não entrega |
|---|---|---|
| ela à espera, no caminho | esperava por ele | há quanto tempo, nem por quê |
| a pergunta | há uma escolha à frente | entre o quê, nem quando |
| sai da frente | não o impede nem o leva | qual fim ela quer |
| não responde ao giz | a conversa acabou | que haja uma frase certa |

- **Nunca aqui:** CONFIRMADO, NÃO, DE NOVO, BOATO, LANÇAR, PUNIR, CONDENADO, SENTENÇA, DADO ou CASA; nada da s15 à vista pela porta que diga marca nenhuma; a chave do cinto como coisa que se peça; «a próxima», «agora é você».
- **ESCOLHER** já se lê desde o cap. 4 (Por Cima das Casas), e a PERGUNTA desde o cap. 1. Nenhuma palavra nova.
- **A primeira fala dela no jogo foi uma pergunta com VOCÊ, vinda de cima** (`voce viver perg`, no Poço). Esta é a última, da altura dele. Ninguém o comenta: quem folhear as Conversas acha as duas.

### 16.10 A leitura às cegas
Fiz eu; falta a de alguém de fora.

| o que se entende sem ler | o engano possível | o que faço com ele |
|---|---|---|
| estava à minha espera, saiu da frente, deixou uma coisa escrita | «tenho de lhe responder» | não há casas nem gesto que peça, e a porta está aberta |
| | «vai barrar-me» | já se passa por ela desde o começo |
| | «escolher é entre ficar com ela e ir» | é possível, e não faz mal: quem fica vê que nada acontece |
'''
open('docs/cap6/textos.md','w',encoding='utf8').write(s)
