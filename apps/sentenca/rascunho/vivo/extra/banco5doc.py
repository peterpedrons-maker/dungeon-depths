p='docs/cap6/historia5.md'; s=open(p,encoding='utf8').read()
def t(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
t("**Na parede só se lê `voce`,** grande, no começo de cada pedaço. O resto são riscos miúdos, que não são glifo nenhum.",
"**Na parede, tudo são glifos de verdade** (Pedro, 26/12). Cada pedaço começa por um `voce` grande; o resto são frases curtas, em letra pequena, cada Escrivão na letra dele: o banco do §5.1. Nenhum risco inventado. O que aqui se proíbe vale para elas.")
t("e depois riscos miúdos, que ele segue com o dedo.","e depois frases em letra pequena, que ele segue com o dedo.")
t("| parede | `voce` | você | 2 e 13 |","| parede | `voce`, grande | você | 2, 4, 9, 11 e 13 |\n| parede, em letra pequena | as 18 frases do §5.1 | | todos os que mostram a parede |")
t("## 6. A música\n","""### 5.1 As frases da parede (26/12)
**São os autos:** o que cada um fez dentro da Casa, escrito enquanto ele vem. Coisas de toda a gente: ver, ler, esperar, abrir uma porta. **Não são crimes:** a acusação foi sempre a mesma para todos (`HISTORIA.md` B0), e um crime diferente por pessoa seria história nova.

| pedaço | quem escreve | frases, por ordem | leitura (só para os autores) |
|---|---|---|---|
| **1** | o 1º, que não se vê | `voce ver grande sala` · `voce ler agora` · `voce esperar alguem` · `voce ver ninguem` | você vê uma sala grande · agora você lê · você espera alguém · você não vê ninguém |
| **2** | o da manta | `voce colocar mesa` · `voce ver todos vir` · `voce esperar sino` · `voce fazer grande mesa` | você põe a mesa · você vê todos virem · você espera o sino · você faz uma mesa grande |
| **3** | o altíssimo | `voce ler livro` · `voce abrir pequeno porta` · `voce contar sala` | você lê um livro · você abre uma porta pequena · você conta as salas |
| **4** | a pequena | `voce ver dentro` · `voce dizer medo` · `voce ver grande porta` | você olha lá para dentro · você diz o medo · você vê uma porta grande |
| **5** | o largo | `voce abrir porta` · `voce colocar livro dentro` · `voce ver todos ir` · `voce esperar agora` | você abre a porta · você põe o livro lá dentro · você vê todos irem · agora você espera |

- **O `voce` grande é o da 1ª frase do pedaço.** Os outros são do tamanho da letra pequena.
- **Para encher a parede, repete-se o pedaço,** pela mesma ordem, desde a 1ª frase (com `voce` pequeno). Escrever sempre o mesmo é o que ele faz, como as fileiras dela na s8. Nunca se junta uma frase de outro pedaço.
- **Um vão largo entre frases,** umas três letras. Não há marca nenhuma para as separar.
- **Uma frase nunca fica a meio.** O giz só para no fim de uma, e nenhuma acaba na borda do quadro com pedra lisa a seguir: pareceria um lugar por preencher. Tapada pelo corpo de alguém, pode estar.

**A letra de cada um** (proposta; o desenho é do `cenografo`)

| pedaço | tamanho | inclinação | espaço |
|---|---|---|---|
| 1 | médio | direita, a linha a nível | todo igual, como numa pauta |
| 2 | médio | direita, a linha **sobe** (ponta dos pés) | apertado |
| 3 | alto e estreito | **inclinada** para a frente | largo |
| 4 | **miúdo** | direita, a linha um pouco torta | muito apertado |
| 5 | **largo** e grosso | direita | folgado |

**O que se vê em cada plano**

| plano | à vista |
|---|---|
| 2 | pedaço 1: o `voce` grande, `ver grande sala`, `voce ler agora`. Ele lê «agora você lê» |
| **4** | à esquerda, o pedaço 1, a acabar em **`voce ver ninguem`**, junto do banco vazio. A mão começa o pedaço 2: só o `voce` grande, que acaba com o plano |
| 6 | pedaço 2, com `voce ver todos vir` perto dele. Há linha embaixo: a parede fica mais apagada |
| **9** | à esquerda, o pedaço 2, a acabar em **`voce esperar sino`** e **`voce fazer grande mesa`**. O alto começa o `voce` grande do pedaço 3 |
| 11 e 12 | os pedaços 3, 4 e 5, de passagem. No 11 há linha embaixo: parede apagada |
| **13** | os cinco pedaços inteiros, por ordem, cada um com o seu `voce` grande. Lê-se ao começo, perto do quinto (`voce colocar livro dentro`); no fim do recuo só se leem os cinco `voce` |
| **14** | fileira de cima: `voce abrir porta` e `voce colocar livro dentro`. Fileira de baixo: **`voce ver todos ir`**, já escrita, e **`voce esperar agora`**, que ele escreve. O último risco de `agora` cai aos 6,3 s, quando o giz se cala |

**Pistas falsas: o que ficou de fora**
- **Do puzzle:** PEDRA, PLACA, ESCURO, TEMPO, ACIMA e todos os números (s7, s10, s11 e s15; e os cinco contam-se, não se leem).
- **Da história:** ACENDER, FOGO, CASA, SENTENÇA, CRIME, PENA, CONDENADO e JULGAR (a acusação); DADO; VERDADE e MENTIRA; ESCOLHER, TROCAR, ENTÃO, NÃO e DE NOVO; ESCREVER, GIZ, NOME e CHAVE (são dela); VIDA.
- **Trocadas depois de reler:** `voce pegar livro` (é a acusação da 4ª história), `voce ir depois` («você é o próximo»), `voce vir agora` no plano 14 (com a sombra a chegar, apontava para quem vê), `voce contar tempo` no 5º (dizia que é o Contador).
- **Rimas com o que ele já leu:** `eu colocar mesa` está numa lâmina da s1; `eu esperar sino`, na s11, vem depois. A 3 e a 4 têm uma porta pequena para o alto e uma grande para a pequena. O pedaço 2 vê todos virem; o 5, todos irem.

**Conferido por programa:** as 23 palavras existem e estão ensinadas antes da s6; nenhuma é das proibidas; nenhuma marca, nem LANÇAR nem CASA, se forma dentro de uma palavra ou de uma frase; nenhuma frase se repete.

```ts
// a parede do filme 5: os autos, um pedaço por Escrivão (docs/cap6/historia5.md §5.1; narrador)
export const PAREDE5: string[][][] = [
  [['voce', 'ver', 'grande', 'sala'], ['voce', 'ler', 'agora'], ['voce', 'esperar', 'alguem'], ['voce', 'ver', 'ninguem']], // 1º, que não se vê
  [['voce', 'colocar', 'mesa'], ['voce', 'ver', 'todos', 'vir'], ['voce', 'esperar', 'sino'], ['voce', 'fazer', 'grande', 'mesa']], // 2º, o da manta
  [['voce', 'ler', 'livro'], ['voce', 'abrir', 'pequeno', 'porta'], ['voce', 'contar', 'sala']], // 3º, o altíssimo
  [['voce', 'ver', 'dentro'], ['voce', 'dizer', 'medo'], ['voce', 'ver', 'grande', 'porta']], // 4º, a pequena
  [['voce', 'abrir', 'porta'], ['voce', 'colocar', 'livro', 'dentro'], ['voce', 'ver', 'todos', 'ir'], ['voce', 'esperar', 'agora']], // 5º, o largo
];
```

## 6. A música
""")
open(p,'w',encoding='utf8').write(s)
