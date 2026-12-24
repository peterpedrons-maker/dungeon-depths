p='docs/cap6/textos.md';s=open(p,encoding='utf8').read()
a="- As legendas das salas 3 e 4 estão na §7.1; as das salas 5 a 15 entram com cada sala, quando ela existir."
assert a in s
s=s.replace(a,"- As legendas das salas 3 e 4 estão na §7.1, e as das salas 5 e 6 na §8; as das salas 7 a 15 entram com cada sala, quando ela existir.")
a="> Só texto. No jogo, por enquanto, só duas linhas: os nomes das salas 1 e 2, em `src/story/roomnames.ts`."
assert a in s
s=s.replace(a,"> Só texto. No jogo, os das salas 1 a 4 (aprovados pelo Pedro em 24/12); no código, à espera das salas, os da 5 e da 6 (`src/story/c6textos.ts`).")
s=s.rstrip('\n')+'''

---

## 8. As salas 5, «Natureza-Morta» (chave «Retrato»), e 6, «Horário de Visita» (chave «Corrente de Ar») · 24/12

Tudo está no código (`C6_RETRATO` e `C6_CORRENTE` em `src/story/c6textos.ts`); falta cada sala chamar.

| s | legenda pt | en | es |
|---|---|---|---|
| 5 | Seco como papel. | Dry as paper. | Seco como papel. |
| 6 | Passos que não são meus. | Footsteps, not mine. | Pasos que no son míos. |

### 8.1 A sala 5
- **A legenda** é o ar do capítulo, depois do molhado do 5. Não fala do mural, do elevador nem do sino.
- **O achado de VIDA é o mural:** a mesma pessoa pequena, grande e velha, e o glifo `vida` ao lado. O que tem de se ver: é **uma** pessoa só (a mesma roupa, os mesmos pontos do corpo, cada vez mais). Sem sol nem lua por
  cima, que ensinariam DIA ou TEMPO; sem ninguém deitado no fim, que ensinaria MORTE.
- **A folha p45** (`herpages.ts`), no caminho, ao pé do mural. Medida: 12 / 13 / 13 linhas.

| pt | en | es |
|---|---|---|
| Na parede, um símbolo e um desenho: a mesma pessoa pequena, grande, velha. / Acho que é vida. / A minha parou quando eu caí. Fome, sono, idade: nada. | On the wall, a symbol and a drawing: one person small, grown, old. / I think it's life. / Mine stopped when I fell. Hunger, sleep, age: nothing. | En la pared, un símbolo y un dibujo: la misma persona chica, grande, vieja. / Creo que es vida. / La mía se detuvo cuando caí. Hambre, sueño, edad: nada. |

- **O pensamento,** uma vez, ao fechar a folha (o marco `vida6`):

| pt | en | es |
|---|---|---|
| Foi a primeira coisa que me perguntaram. | It's the first thing I was asked. | Fue lo primero que me preguntaron. |

- **As duas frases que se riscam:** `eu pequeno mem` e `ele grande agora` (§3.2, 15 e 16). Longe do mural, para não parecerem a legenda dele.
- **A pergunta VIDA (q26),** no corredor 5→6: certa, vida; erradas, morte, tempo, dia. «Viver» não é opção: também estaria certa pela metade.
- **Sem título** (respiro). **O elevador e o sino:** nenhum texto.

**O que mudei do rascunho** (`docs/ROTEIRO_CENAS_4-7.md`, C6.2):
1. **O pensamento.** Era «A primeira pergunta: se eu estava vivo.», que traduz `voce viver perg` inteiro. O jogo nunca traduz uma fala do mundo. A nova só manda a memória ao Poço, e quem quiser relê a fala nas Conversas e a lê sozinho.
2. **O fim da folha.** «Nem fome, nem sono, nem idade» tem a mesma forma da p46 («nem marca, nem ninguém»), e as duas são as únicas folhas do capítulo.
3. **Em espanhol,** «se paró» também é «se levantou»: ficou «se detuvo».

### 8.2 A sala 6
- **A legenda** responde ao nome dela pelo ouvido, e é o par de «Só os meus passos.» (cap. 5). Não diz de quem são. **Pede da sala:** ouvir os passos dos ecos perto da entrada (`passosDosEcos`, em `c6som.ts`).
  Reserva, se não se ouvirem: «Ninguém veio por mim.» · «Nobody came for me.» · «Nadie vino por mí.»
- **As lâminas:** riscam-se `alguem vir alguem ir`, `eu esperar ele`, `ninguem ver eu` e `tempo ir eu esperar`; não se risca `todos ir conf` (§3.2, 17 a 20, e C4). As frases do puzzle são do `enigmista` e têm preferência: se faltar
  lâmina, sai primeiro a 20, depois a 18.
- **O título:** COM (`com`), em `autos.ts`. Se, com a sala pronta, parecer mandar andar junto dos ecos, a reserva é PERTO (`perto`).
- **Nenhum pensamento,** e nada ao tocar o sino da 5ª história.
'''
open(p,'w',encoding='utf8').write(s)
p='docs/ROTEIRO_CENAS_4-7.md';s=open(p,encoding='utf8').read()
a="### C6.2 · s5, respiro 1 · VIDA · caminho\n";assert s.count(a)==1
s=s.replace(a,a+"> **24/12:** o fim da folha e o pensamento mudaram. Vale `docs/cap6/textos.md` §8.1; o texto abaixo é o rascunho.\n")
open(p,'w',encoding='utf8').write(s)
