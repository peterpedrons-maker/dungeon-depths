def troca(p, pares):
    s=open(p,encoding='utf8').read()
    for a,b in pares:
        assert s.count(a)==1,(p,s.count(a),a[:70])
        s=s.replace(a,b)
    open(p,'w',encoding='utf8').write(s)

troca('src/story/roomnames.ts',[
 ("as outras sete entram com as salas","as outras cinco entram com as salas"),
 ("'Ropa Tendida'), // (s8)\n","'Ropa Tendida'), // (s8)\n  'Vista Cansada': T('Dor de Cabeça', 'Headache', 'Dolor de Cabeza'), // (s9)\n  'Mal Contado': T('Cemitério de Elefantes', 'Elephant Graveyard', 'Cementerio de Elefantes'), // (s10)\n"),
])
troca('src/story/autos.ts',[
 ("'perto'; docs/cap6/textos.md §4)\n};\nObject.assign(ROOM_AUTOS, AUTOS_CAP6);",
  "'perto'; docs/cap6/textos.md §4)\n  'Vista Cansada': 'quente', // (conferido: não está em nenhuma frase da sala nem na lousa; tools/verify_c6_vistacansada.mjs)\n  'Mal Contado': 'grande', // (conferido: não está na porta, nos cochos nem nas lâminas; tools/verify_c6_malcontado.mjs)\n};\nObject.assign(ROOM_AUTOS, AUTOS_CAP6);"),
])
troca('src/scene/rooms/c6vistacansada.ts',[
 ("subtitle: T('Fecho os olhos e ainda está claro.', 'I close my eyes and it is still bright.', 'Cierro los ojos y sigue habiendo luz.'), // (PROVISÓRIA: do narrador)",
  "subtitle: T('Ar de quarto fechado.', 'Stuffy as a shut room.', 'Aire de cuarto cerrado.'), // (narrador, docs/cap6/textos.md §11: o clima; nada da luz, do escuro nem da parede)"),
])
troca('src/scene/rooms/c6malcontado.ts',[
 ("subtitle: T('Tudo aqui é grande demais.', 'Everything here is too big.', 'Aquí todo es demasiado grande.'), // (PROVISÓRIA: do narrador)",
  "subtitle: T('Faltam flores.', 'No flowers.', 'Faltan flores.'), // (narrador, docs/cap6/textos.md §12: responde ao cemitério dela; nada das pedras, do sino nem dos dados)"),
 ('"palavras": ["ele", "ver", "todos", "boato"]','"palavras": ["medo", "ir", "agora", "boato"]'),
])
p='docs/cap6/textos.md'
troca(p,[
 ("| 30 | 10 | `ele ver todos boato` | Dizem que ele vê todos. | They say he sees everyone. | Dicen que él ve a todos. |",
  "| 30 | 10 | `medo ir agora boato` | Dizem que agora o medo vai embora. | They say fear is leaving now. | Dicen que ahora el miedo se va. |"),
 ("e as das salas 7 e 8 na §9; as das salas 9 a 15 entram","as das salas 7 e 8 na §9, a da 9 na §11 e a da 10 na §12; as das salas 11 a 15 entram"),
])
s=open(p,encoding='utf8').read().rstrip('\n')
s+='''

---

## 11. A sala 9 · «Dor de Cabeça» (chave «Vista Cansada») · 25/12

| | pt | en | es |
|---|---|---|---|
| legenda | Ar de quarto fechado. | Stuffy as a shut room. | Aire de cuarto cerrado. |

- **A legenda** é o clima. A provisória («Fecho os olhos e ainda está claro.») falava da luz e do escuro, que são o puzzle.
- **O título:** QUENTE. Não está na porta, nas lâminas nem na lousa. MAU continua de reserva.
- **As lâminas:** `eu ver todos mem` e `ninguem contar tempo`, as da §3.2. Sem mudança.
- **Pensamento e folha:** nenhum, como na planta. Não falta.
- **Os rótulos:** «Empurrar» / «Push» / «Empujar» nos biombos; «Tocar a lousa» / «Touch the board» / «Tocar la pizarra»; «Pegar a gema» / «Take the gem» / «Tomar la gema»; «Tentar abrir». São os mesmos do resto do jogo.

### 11.1 A frase da porta (do `enigmista`; sem mudança)
`acender fogo seguir nunca abrir porta conf`: Acenda o fogo, então nunca abra a porta. A que abre: `sempre abrir porta conf`, Sempre abra a porta.
- **A gramática está certa.** As duas metades são ordens; NUNCA e SEMPRE vêm antes do verbo, no lugar do NÃO. São 8 símbolos, mais que os 6 de costume, mas nunca se leem todos de uma vez.
- **NUNCA e SEMPRE ainda não têm achado.** Nenhuma sala antes desta mostra a palavra NUNCA. SEMPRE só foi o título de Ninguém em Casa (cap. 3), sem figura. O verificador as deixa passar dizendo que a s3 as ensina, mas a s3 só tem SEM e FORA.
  O NÃO reconhece-se; o que sobra, não. **A decidir com o `enigmista`,** antes de o capítulo abrir. Proposta: um relevo com figura de SEMPRE no corredor da 8 para a 9, com a mesma pessoa fazendo a mesma coisa em três quadros iguais. Só SEMPRE:
  o NÃO na frente, ele já sabe tirar e pôr desde a s3.

### 11.2 A frase da lousa: proponho trocar
No jogo: `escuro dizer nome conf` (O escuro diz o nome). A gramática está certa e as palavras já se leem.
- **Diz demais.** A porta não mostra frase nenhuma, e quem chega procura onde ler. Encontra uma afirmação com CONFIRMADO: é no escuro que se lê. É a ideia da sala inteira, e não só a da gema. A sombra do corpo dele já a mostra, de graça.
- **Proposta: `ninguem dizer nome conf`** (Ninguém diz o nome). Troca só a primeira palavra e continua a ser verdade: o nome é o que não está escrito. Só se entende depois de achar as linhas partidas.
- **Reserva: `n2 nome conf`** (Dois nomes), que só diz o que cabe na lousa.
- O `enigmista` decide: tem de ver se a gema ainda se acha sem a palavra ESCURO. As duas faixas lisas, os dois grupos e as duas palavras da lousa continuam à vista.

---

## 12. A sala 10 · «Cemitério de Elefantes» (chave «Mal Contado») · 25/12

| | pt | en | es |
|---|---|---|---|
| legenda | Faltam flores. | No flowers. | Faltan flores. |

- **A legenda** responde ao cemitério dela, com humor seco. A provisória («Tudo aqui é grande demais.») repetia o nome e o título.
- **O título:** GRANDE. Não está na porta, nos cochos nem nas lâminas. VAZIO continua de reserva.
- **As lâminas:** `eu fazer dado mem`, `medo ir agora boato` e `fogo ir escuro vir conf`.
- **Troquei uma delas,** `ele ver todos boato` (Dizem que ele vê todos). Era minha, de antes de haver sala: ao lado dos dados gigantes, ELE pareceria um dado que vê todos, e daí à Casa é um passo (§5, nº 3). A nova continua o fio do medo: na s1 ele
  «vem depois», aqui «vai embora agora», na s11 «olha para baixo». O mesmo número de palavras, e não é peça do puzzle.
- **Pensamento e folha:** nenhum, como na planta. Não falta: qualquer frase dele diante dos dados os compararia com alguma coisa.
- **Os rótulos:** só «Tentar abrir». O resto faz-se com o dado.

### 12.1 A frase da porta (do `enigmista`; sem mudança)
`n4 dizer verdade seguir abrir porta conf`: Quatro dizem a verdade, então abra a porta.
- **A gramática passa, com uma folga.** Um número sozinho também pode ser nome («o QUATRO diz a verdade», `LINGUA.md`). Mas nenhum cocho tem nome, os cochos são quatro, e a porta da s6 já usa o número sozinho como quantidade.
- **TODOS seria pior:** as lâminas também dizem coisas, e contariam.
- **O que cada cocho diz** (`n1 pedra`, `n2 pedra`, `n3 pedra`): o número vem antes da coisa, e é quantidade. Certo.
'''
open(p,'w',encoding='utf8').write(s)
