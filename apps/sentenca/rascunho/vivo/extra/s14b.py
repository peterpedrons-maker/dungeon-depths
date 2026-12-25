import re
def troca(p, pares):
    s=open(p,encoding='utf8').read()
    for a,b in pares:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
troca('src/story/progress.ts',[("'varal6fim' | 'limiar6pensou' | 'limiar6' | 'limiar6fim' |","'varal6fim' |")])
troca('src/story/c6textos.ts',[
 ("(o marco `limiar6pensou`), antes de o giz começar","(o marco `limiar6viu`), antes de a mão se erguer"),
 ("// a giz, na parede ao lado da porta. É O LIMITE: nada além, e nenhuma resposta a nada que se escreva ali","// no balão, de frente, como toda fala dela para ele. É O LIMITE: nada além, e nenhuma resposta a nada que se escreva a giz ali"),
])
troca('src/story/conversas.ts',[("a pergunta que ficou a giz ao lado da porta (docs/cap6/textos.md §16.6)","a última fala do Escrivão para ele (docs/cap6/textos.md §16.6; rooms/limiarCena.ts)")])
troca('src/scene/rooms/c6nemninguem.ts',[
 ("subtitle: T('Nada nas paredes.', 'Nothing on the walls.', 'Nada en las paredes.'), // (provisória: a legenda é do narrador, docs/cap6/textos.md)",
  "subtitle: '', // (de propósito: o nome sozinho, a única sala sem legenda; narrador, docs/cap6/textos.md §15.2)"),
])
troca('src/scene/rooms/c6passocurto.ts',[
 ("subtitle: T('Tem alguém na porta.', \"Someone's at the door.\", 'Hay alguien en la puerta.'), // (provisória: a legenda é do narrador, docs/cap6/textos.md §16)",
  "subtitle: C6_LIMIAR.legenda, // (narrador, docs/cap6/textos.md §16.7)"),
])
p='docs/cap6/textos.md'
s=open(p,encoding='utf8').read()
a=s.index('## 16. A sala 14 ·'); b=s.index('### 16.7 A legenda e o pensamento')
s=s[:a]+'''## 16. A sala 14 · «Depois de Você» (chave «Passo Curto») · frente a frente · 25/12

**O que a cena tem de deixar:** ela lhe faz uma pergunta e lhe dá passagem. O que ele vai escolher, ela não sabe.
**O tom:** duas pessoas diante da mesma porta, e uma delas deixa a outra ir na frente.
**O jogador só para enquanto a frase está na tela** (uns 4,5 s, e ele pode apressá-la), como em toda fala dela. No resto anda, olha e passa. **A saída está aberta desde o começo.**

### 16.1 O lugar (o desenho é do `cenografo`)
14,6 × 15,5 m, teto 10, tudo no mesmo nível: nem degrau, nem beira, nem banco, nem uma linha nas paredes. As medidas são as da sala no código (`c6passocurto.ts`: x para o leste, z para o norte com sinal menos).

| o quê | onde (x; z) | para quê |
|---|---|---|
| a entrada | (7,3; -9,5), na parede do leste | |
| **a saída** | (0,3; -15,5), na parede do norte. **Aberta** | o caminho vira ali à direita |
| **ela** | **(0,3; -12,7)**, de pé, a 2,8 m da saída, virada para a entrada | no meio do caminho, a 7,7 m de quem entra. A sala é larga: **dá para passar por ela** |
| **o lugar dela no fim** | (-2,5; -14,85), de costas para a parede do norte; se estiver ocupado, (3,1; -14,85) | ao lado da porta, como quem a segura para outro |
| o resto da sala | o sul inteiro, vazio e liso | ela é a única coisa que há |

- **Os olhos dela à altura dos dele:** 1,60 m. Com a escala de sempre (0,92) ficam a 1,57; nesta sala, 0,94.
- **A barra do manto** acaba em pó, como na s8. O giz é um toco.

### 16.2 A cena, passo a passo
**Ao entrar:** ela já está virada para ele, parada, os braços baixos. Não escreve: é a primeira vez no capítulo que ela está à vista e não se ouve giz. O capuz segue-o.
**O gatilho:** o jogador a 3,4 m dela, sem legenda nem caderno na tela.

| nº | s | o que se vê e o que se ouve |
|---|---|---|
| 1 | 0,5 | Nada. Os dois parados |
| 2 | 2,9 | **«Pela primeira vez, da minha altura.»** Ela não se mexe |
| 3 | 1,1 | O dado recua um pouco na mão |
| 4 | 0,8 | Ela ergue a mão do giz entre os dois |
| 5 | 4,5 | **Escreve, sem parar e sem tirar o capuz dele: `voce` `escolher` `perg`.** No ar, no balão. Só o som do giz |
| 6 | 1,8 | A mão desce. Ela espera. Não há resposta para dar: nenhum botão, nenhuma casa |
| 7 | 0,9 + 4,2 | **Sai do caminho:** vira-se e dá os passos curtos do nome da sala, 3,5 m, até a parede |
| 8 | 1,0 | Vira-se de costas para a parede, ao lado da porta. As mãos descem. O capuz, nele |
| 9 | | Não faz mais nada |

- **17,7 s ao todo,** e em nenhum momento a porta está fechada.
- **Se ele não parar:** ao pisar na soleira sem ter visto a frase, a cena salta para o passo 4, com o rosto dele virado para ela. São uns 5 s, uma vez no jogo. Ninguém passa sem a pergunta, e ninguém espera pela cena inteira. O pensamento, nesse caso, não vem.
- **No ar, de frente, e não na parede.** Para escrever na pedra teria de lhe dar as costas, e a cena é o frente a frente. É assim que ela sempre falou com ele: a primeira frase do Poço veio num balão, de cima; esta, a última, vem no mesmo
  balão, da altura dele. E a sala continua lisa: nem uma linha fica nela.
- **Sem parar antes da PERGUNTA.** Uma pausa ali faria olhar para a marca, e a marca é assunto da parede lisa.
- **Nenhum dedo, nenhum aceno, nenhuma mão aberta para a porta.** Sair da frente já basta.

| glifos | pt | en | es |
|---|---|---|---|
| `voce escolher perg` | Você escolhe? | Is it your choice? | ¿Eliges tú? |

### 16.3 A conversa a giz: não há
A da s8 foi a última. **É O LIMITE:** a pergunta é dela, e a resposta não se dá aqui.
- **Não há fila de casas,** nem nada que convide a escrever. O giz dele funciona nas paredes, como em qualquer sala.
- **Se ele escreve,** o capuz continua nele, e mais nada. Não olha para o que ficou escrito, não murmura (murmurar é ler), não se aproxima, não apaga, não escreve.
- **É igual para tudo o que se escreva,** letras, glifos ou desenho. O jogo nem lê o que é. Assim não há frase que ganhe um sim, um não ou meio segundo a mais.

### 16.4 O dado (roteiro, 0.4)
Desde que ela aparece, o olhar fica nela, sem vaguear. Perto, recua um pouco na mão. Quieto a cena inteira, e no corredor até a s15: sem balão, sem cochilo, sem cara nova. **Não olha para a frase, nem para a porta.** Arremessado nela, quica, com qualquer face.

### 16.5 O que ele pode fazer

| o jogador faz | acontece |
|---|---|
| fica longe, sem se aproximar | ela espera, sem prazo |
| afasta-se antes da frase (mais de 7 m) | ela fica onde está. De volta, recomeça desse pedaço, sem repetir o pensamento |
| passa por ela sem parar | a frase vem na soleira (§16.2) |
| fica na frente dela no passo 7 | ela para a um passo; se ele não sai, vai para a outra parede. Ninguém empurra ninguém |
| fica depois da frase | ela o olha. Nada muda, por mais que ele espere. A frase não se repete: está no caderno |
| volta para a s13 antes da frase | ela continua à espera |
| vai embora depois da frase, por qualquer porta | ela já não está quando ele volta. Não se vê para onde foi: só some fora da vista dele |
| volta depois | a sala vazia. Um pouco de pó onde ela esteve parada, no meio do caminho |
| abre o caderno ou a pausa | tudo espera |

### 16.6 Os marcos e o caderno

| marco | quando | ao recarregar |
|---|---|---|
| nenhum | | ela está no meio do caminho; a cena começa do começo |
| `limiar6viu` | o pensamento saiu | a cena recomeça sem ele |
| `limiar6` | a frase acabou | ela está ao lado da porta |
| `limiar6foi` | ele saiu da sala | ninguém |

**No caderno (Conversas):** `voce escolher perg`, no lugar «Depois de Você». Entra sozinha, quando a frase aparece inteira, como as outras falas dela. O quadro da ficha é o do passo 5.

'''+s[b:]
def t1(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
t1("**Recomendo que toque, uma vez só, depois da pergunta.** É a cena para a qual ficou guardado na s8, e as quatro notas do cravo são uma pergunta que não se resolve: a mesma que está na parede.",
   "**Recomendo que toque, uma vez só, depois da pergunta.** É a cena para a qual ficou guardado na s8, e as quatro notas do cravo são uma pergunta que não se resolve, como a dela.")
t1("- **Entra** no passo 6, depois do último ponto (`perto`).","- **Entra** no passo 6 (`perto`), quando a mão desce e ela espera uma resposta que não há.")
t1("- **Sai** quando ele passa da soleira da saída, e se desfaz no corredor.","- **Sai** quando ele deixa a sala, e se desfaz no corredor.")
t1("- **Quem passa sem esperar** não o ouve. Quem volta depois, também não.","- **Quem volta depois** não o ouve.\n- **No código está ao contrário** (`limiarCena.ts`, `TEMA`, com `?tema14=1`): toca enquanto ele espera e cala depois. Para o Pedro ouvir esta versão: calado até o fim do passo 5, e `perto` do 6 em diante.")
t1("a primeira nota do cravo tem de vir logo a seguir ao último ponto, 1 a 2 s. Mais tarde, já não parece resposta ao que ela escreveu.","a primeira nota do cravo tem de cair dentro do passo 6 (1,8 s). Mais tarde, já não parece vir da pergunta.")
t1("| estava à minha espera, saiu da frente, deixou uma coisa escrita | «tenho de lhe responder» | não há casas nem gesto que peça, e a porta está aberta |","| estava à minha espera, perguntou-me uma coisa, saiu da frente | «tenho de lhe responder» | não há casas nem botão, e ela sai do caminho sem esperar mais de 2 s |")
t1("| | «vai barrar-me» | já se passa por ela desde o começo |","| | «vai barrar-me» | a porta está aberta, e passa-se por ela desde o começo |")
open(p,'w',encoding='utf8').write(s)
# os textos da cena, no lugar deles
p='src/scene/rooms/c6passocurto.ts'; s=open(p,encoding='utf8').read()
t1("import { cenaLimiar } from './limiarCena';","import { cenaLimiar } from './limiarCena';\nimport { C6_LIMIAR } from '../../story/c6textos';")
open(p,'w',encoding='utf8').write(s)
p='src/scene/rooms/limiarCena.ts'; s=open(p,encoding='utf8').read()
i=s.index("// OS TEXTOS (os dois são do ROTEIRO"); j=s.index("// OS TEMPOS da cena")
s=s[:i]+"// OS TEXTOS: src/story/c6textos.ts (os glifos não se traduzem na tela)\nconst PENSA = C6_LIMIAR.pensa;\nconst FRASE = C6_LIMIAR.fala;\n"+s[j:]
t1("import { T } from '../../i18n';","import { C6_LIMIAR } from '../../story/c6textos';")
open(p,'w',encoding='utf8').write(s)
