import sys
R=sys.argv[1]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
ed('PUZZLES.md',[
("2. A parede só lê quando ele guarda o giz, sai do painel ou dá um passo atrás.\n","2. A parede só lê quando ele **grava**: o botão «Gravar» da lousa (Enter no PC, X no controle), ou a tecla de agir fora dela. Guardar o giz ou dar um passo atrás também valem; sair da lousa, não.\n"),
("encoste o giz na pedra lisa, embaixo. Nasce uma fila de casas. Escreva **LANÇAR CASA**, um símbolo em cada: IR, DADO, SALA, MUITOS. Com CONFIRMADO n","duas casas esperam embaixo da frase. Escreva **LANÇAR**: IR na da esquerda, DADO na da direita (a mesma lousa mostra as duas), e «Gravar». LANÇAR CASA (IR, DADO, SALA, MUITOS) também vale, e com CONFIRMADO n"),
])
ed('docs/cap7/textos.md',[("### 4.3 O que responde a quê\n","### 4.3 O que responde a quê\n\n> **26/12 (Pedro):** LANÇAR sozinho basta para o final secreto; LANÇAR CASA continua a valer. E a parede responde ao «Gravar», não ao giz guardado (`docs/cap7/puzzles.md`).\n")])
ed('HISTORIA.md',[('### G3. O final secreto «LANÇAR CASA» (absorve o antigo epílogo das 21 gemas)\n','### G3. O final secreto «LANÇAR CASA» (absorve o antigo epílogo das 21 gemas)\n\n> **26/12 (Pedro: quatro símbolos eram passo demais):** na parede escreve-se só **LANÇAR** (IR, DADO). O nome do final, entre os autores, fica; escrever LANÇAR CASA continua a valer.\n')])
