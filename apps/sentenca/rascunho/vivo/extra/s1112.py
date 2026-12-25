def troca(p, pares):
    s=open(p,encoding='utf8').read()
    for a,b in pares:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)
pal=lambda s:'"palavras":['+','.join('"%s"'%w for w in s.split())+']'
P='src/scene/rooms/c6pescoco.ts'
troca(P,[(pal(a),pal(b)) for a,b in [
 ('pedra acima','eu esperar sino'),('eu ficar abaixo','todos ver eu'),('todos ir acima','eu grande agora'),
 ('eu esperar abaixo','alguem lembrar eu'),('ninguem ver acima','dizer depois'),('alguem cair boato','ele ir mem'),
 ('eu ver longe','alguem vir'),('ele ir acima','ninguem dizer')]]+[
 ('"porta": ["abrir","porta","acima","conf"]','"porta": ["acima","abrir","porta","conf"]'),
 ('com as frases (provisórias, menos l03 e l13; o narrador), e a da boca.','com as frases (docs/cap6/textos.md §13.1), e a da boca.'),
 ("subtitle: T('O teto ficou longe.', 'The ceiling got far.', 'El techo quedó lejos.'), // (provisória: o narrador)",
  "subtitle: T('Sem elevador.', 'No elevator.', 'Sin ascensor.'), // (narrador, docs/cap6/textos.md §13: responde ao prédio dela; nada das lâminas nem do alto)"),
])
troca('src/scene/rooms/c6papeldeseda.ts',[
 ('"verga": ["n2", "dizer", "verdade", "seguir", "abrir", "porta", "conf"]','"verga": ["dizer", "n2", "verdade", "seguir", "abrir", "porta", "conf"]'),
 ('Graybox; as frases são provisórias (o narrador).','Graybox; as frases: docs/cap6/textos.md §14.'),
 ("subtitle: T('Falem um de cada vez.', 'One at a time, please.', 'Hablen de a uno.'), // (provisória: o narrador)",
  "subtitle: T('Todos de pé.', 'Standing room only.', 'Todos de pie.'), // (narrador, docs/cap6/textos.md §14: os que estão lá; nada das folhas nem do que vem depois)"),
])
troca('src/story/roomnames.ts',[
 ("as outras cinco entram com as salas","as outras três entram com as salas"),
 ("'Cementerio de Elefantes'), // (s10)\n","'Cementerio de Elefantes'), // (s10)\n  'Pescoço Duro': T('Arranha-Céu', 'Skyscraper', 'Rascacielos'), // (s11)\n  'Papel de Seda': T('Última Chamada', 'Last Call', 'Última Llamada'), // (s12)\n"),
])
troca('src/story/autos.ts',[
 ("tools/verify_c6_malcontado.mjs)\n};","tools/verify_c6_malcontado.mjs)\n  'Pescoço Duro': 'dentro', // (o mesmo da boca do abismo, que dá para o alto dela; não é palavra da porta. A s3 o ensina; docs/cap6/textos.md §13)\n  'Papel de Seda': 'depois', // (fecha ANTES e AGORA, do cap. 2; não é palavra das folhas, da porta nem do nicho; docs/cap6/textos.md §14)\n};"),
])
p='docs/cap6/textos.md'
troca(p,[
 ("a da 9 na §11 e a da 10 na §12; as das salas 11 a 15 entram","a da 9 na §11, a da 10 na §12, a da 11 na §13 e a da 12 na §14; as das salas 13 a 15 entram"),
 ("| riscam-se | 5 | 5 | 3 | 0 | 2 | 5 | 3 | 3 | 2 | 2 | 2 | 1 | 0 | 0 |","| riscam-se | 5 | 5 | 3 | 0 | 2 | 5 | 3 | 3 | 2 | 2 | 11 | 1 | 0 | 0 |"),
 ("- **A 11 saiu** (`eu contar n5 sino mem`)","- **A s11 tem 11** (o castelo tem dez lâminas, e a boca uma): as duas daqui e as nove da §13.1. O que rareia ali são as palavras, andar a andar.\n- **A 11 saiu** (`eu contar n5 sino mem`)"),
])
s=open(p,encoding='utf8').read().rstrip('\n')
s+='''

---

## 13. A sala 11 · «Arranha-Céu» (chave «Pescoço Duro») · 25/12

| | pt | en | es |
|---|---|---|---|
| legenda | Sem elevador. | No elevator. | Sin ascensor. |

- **A legenda** responde ao prédio dela, com humor seco. Só diz o que se vê da entrada: uma torre. Reserva: «Nenhuma janela.» / «Not one window.» / «Ni una ventana.»
- **O título:** DENTRO. A s3 o ensina (o relevo de FORA, sem o NÃO). Não está na porta. É o mesmo da boca do abismo, que dá para o alto desta sala.
- **Pensamento e folha:** nenhum, como na planta. A mesa dela é só arte: nem uma palavra por cima.
- **Os rótulos:** «Puxar a corrente» / «Pull the chain» / «Tirar de la cadena» e «Tentar abrir». Certos.

### 13.1 As lâminas do castelo
Um prédio de paredes finas: ouve-se um pouco de cada andar. **Quanto mais alto, menos palavras,** até quase nada.

| lâmina | andar | glifos (ids) | pt | en | es |
|---|---|---|---|---|---|
| l01 | 0 | `eu esperar sino` | Eu espero o sino. | I wait for the bell. | Yo espero la campana. |
| l03 | 0 | `ele acima eu abaixo` (a 31) | Ele em cima, eu embaixo. | Him above, me below. | Él arriba, yo abajo. |
| l11 | 1 | `todos ver eu` | Todos me veem. | Everyone sees me. | Todos me ven. |
| l13 | 1 | `medo ver abaixo boato` (a 32) | Dizem que o medo olha para baixo. | They say fear looks down. | Dicen que el miedo mira hacia abajo. |
| l21 | 2 | `eu grande agora` | Agora eu sou grande. | I am big now. | Ahora yo soy grande. |
| l22 | 2 | `alguem lembrar eu` | Alguém se lembra de mim. | Someone remembers me. | Alguien se acuerda de mí. |
| l32 | 3 | `dizer depois` | Diga depois. | Tell me later. | Dilo después. |
| l33 | 3 | `ele ir mem` | Ele foi embora. | He left. | Él se fue. |
| l41 | 4 | `alguem vir` | Alguém vem. | Someone is coming. | Alguien viene. |
| l42 | 4 | `ninguem dizer` | Ninguém diz. | No one says. | Nadie dice. |
| boca | o alto | `ninguem dentro` (fica) | Ninguém dentro. | No one inside. | Nadie dentro. |

- **Saíram ACIMA, ABAIXO, IR ACIMA, CAIR e PEDRA das oito que faltavam.** No meio de uma torre pareceriam instruções, e `pedra acima` dizia o que a lâmina segura. Só a 31 e a 32, já aprovadas, falam de alto e baixo.
- **LONGE e FICAR** também saíram: só foram títulos, sem achado.
- **Quem sobe pelo caminho certo** lê por último `ninguem dizer` e `ninguem dentro`; na s12, a primeira é `ninguem lembrar`. O silêncio chega aos poucos, sem ninguém o anunciar.

### 13.2 A porta
`acima abrir porta conf`: Lá em cima abre a porta. Era `abrir porta acima conf`, com as mesmas palavras.
**Por que mudei:** o que vem depois da coisa diz qual delas é («PEGAR PEDRA PEQUENO», a pequena; `LINGUA.md`). A antiga lia-se «abra a porta de cima», e há mesmo uma abertura no alto, a boca, que não é a porta. A nova tem a forma de
«PLACA ABRIR PORTA CONFIRMADO»: quem abre vem primeiro.

---

## 14. A sala 12 · «Última Chamada» (chave «Papel de Seda») · 25/12

| | pt | en | es |
|---|---|---|---|
| legenda | Todos de pé. | Standing room only. | Todos de pie. |

- **A legenda** são os quatro que estão lá, parados. Conversa com a de Todos Contra Mim (cap. 3, «Todos sentados. Menos eu.»). A provisória («Falem um de cada vez.») encostava nos dois lados que falam.
- **O título:** DEPOIS (cap. 1, os Nichos). Não está nas folhas, na porta nem no nicho; a ordem das trocas é livre, e por isso não engana. Está numa lâmina de conversa (C8), e fica: o que os autos dizem, ali a Casa confirma. PERTO sai da
  reserva, porque ainda não tem achado.
- **As lâminas:** `ninguem lembrar` (a da entrada) e `alguem vir depois conf`, as da §3. Sem mudança.
- **As palavras das cinco folhas** são o puzzle, do `enigmista`.
- **Pensamento e folha:** nenhum, como na planta.

### 14.1 A porta
`dizer n2 verdade seguir abrir porta conf`: Diga duas verdades, então abra a porta. Era `n2 dizer verdade ...`, com as mesmas palavras.
**Por que mudei:** DOIS está talhado numa folha desta sala, e um número sozinho também é nome: lia-se «o DOIS diz a verdade». Antes da coisa, só pode ser quantidade.

### 14.2 O nicho da gema
`todos ver igual conf`: Todos veem igual. Fica como estava. TODOS são também os quatro parados, dois de cada lado das folhas.

### 14.3 Os últimos ecos: nenhum texto
A cena não pede nada. Nem pensamento, nem aviso, nem fala do dado: qualquer frase ali faria o jogador reparar neles, e daí a perguntar por quê é um passo. Que não há mais nenhum, ele descobre na s13, sozinho. A quem fizer a arte e o som: nenhum
gesto de despedida.
'''
open(p,'w',encoding='utf8').write(s)
