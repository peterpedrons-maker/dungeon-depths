# Capítulo 4 · Troca · os textos (narrador)

> O que o narrador escreveu e decidiu para o capítulo 4, sala por sala. Fontes: `HISTORIA.md`, `LINGUA.md`, o léxico,
> `docs/ROTEIRO_CENAS_4-7.md` (C4.0 a C4.9, §5), `docs/cap4/planta.md` §7 e `docs/cap4/puzzles.md`. Só texto: nada de puzzle, arte, som ou tempo.

## 1. Os nomes e as legendas (s1, s2) · 20/12

As chaves continuam as da planta (`Pedra Solta`, `A Obra Parada`): planta, salvos, perguntas e verificadores procuram a sala por elas. Na tela
vale o nome na voz dela (`src/story/roomnames.ts`), pelo critério de `docs/NOMES_SALAS.md`: quem dá o nome é ela, presa, no diário (uma impressão
do corpo, uma piada contra o medo), nunca o que a sala pede nem a peça da virada. A legenda, embaixo, é a voz dele: o lugar e o clima.

| chave | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|
| Pedra Solta (s1) | **Emparedada** | Walled In | Emparedada | Tudo aqui é mais antigo. | Everything here is older. | Aquí todo es más antiguo. |
| A Obra Parada (s2) | **Desculpe o Transtorno** | Pardon Our Dust | Disculpen las Molestias | Cheiro de cal fresca. | A smell of fresh mortar. | Olor a cal fresca. |

- **Emparedada:** a cabine abre num nicho fechado por uma pedra, rocha dos três lados. É o corpo dela (o medo de ficar fechada), como Vertigem
  abriu o capítulo 3. Lê o obstáculo como obstáculo, que é justamente a suposição que a sala derruba (a pedra que fecha é a que faz a ponte): não
  ajuda, e paga depois de resolvida. «Pedra Solta» apontava a peça. Força 0.
- **Tudo aqui é mais antigo.** É a chegada ao mundo de baixo e faz as vezes do pensamento de chegada (seção 5). Conversa com o nome: fechada dentro
  de uma coisa mais velha que tudo.
- **Desculpe o Transtorno:** a placa de obra, o fio da casa que ela trata como casa (Na Fila, O Porão, Temos Visita, Fique à Vontade). Cada idioma
  usa a placa dele (no Brasil, «Desculpe o transtorno, estamos em obras»; na Espanha, «Disculpen las molestias»; nos EUA, «Pardon our dust»):
  traduz a voz, não as palavras. «Em Obras» ficou de fora porque, em inglês, «Under Construction» lê como piada de jogo inacabado.
- **Cheiro de cal fresca.** O clima. A obra parou há séculos e a cal ainda está fresca; o eco, que continua assentando, explica sem ninguém dizer.
  Nada da lanterna, da grade nem da porta.

**Autos a giz (proposta; não aplicada):** s1 PRENDER (`prender`, lê-se no cap. 7; bate com «Emparedada»); s2 NOVO (`novo`, quase bate: a obra
nova que não nasce). As duas são força 0, nenhuma é palavra de final nem diz o que fazer. Fica para quando o cenógrafo fechar as entradas e a lista
do capítulo inteiro for feita de uma vez (para não repetir título; `CAPITULOS_4-7.md` §0 item 6). Com uma entrada em `ROOM_AUTOS`, o motor desenha
sozinho o título em cima da entrada (`engine/world.ts`, `autosDa`).

## 2. A frase do lintel da s2 · conferida, sem mudança

`pedra n2 abrir porta conf` · «PEDRA DOIS ABRIR PORTA CONFIRMADO» (a pedra DOIS abre a porta).
- **Forma:** afirmação, então o sujeito vem primeiro, como «PLACA ABRIR PORTA CONFIRMADO» (caps. 1 e 2), a lei que diz quem abre a porta. O número
  **depois** da coisa é nome (LINGUA.md, a Balança Acesa); é o que a sala precisa: QUAL pedra, não quantas.
- **Palavras:** PEDRA (cap. 2: rótulo na s5, exigida na s12), DOIS, ABRIR, PORTA e CONFIRMADO (cap. 1). Nenhuma nova, nenhuma desconhecida.
  Cinco símbolos. Termina na marca (porta depois da sala 8).
- **O sentido do enigmista não muda.** O CONFIRMADO ainda faz o papel dele: as palavras quicam na Troca (a 1ª vez que o jogador vê isso).

## 3. A conversa pelo giz com o eco da obra (C4.1) · texto pronto, falta o gancho do motor

**O pensamento** (`ECO_OBRA_PENSA` em `src/scene/rooms/c4obraparada.ts`):

| pt | en | es |
|---|---|---|
| Ainda está construindo. | Still building. | Sigue construyendo. |

**O roteiro da conversa** (para quem ligar: motor e cenógrafo; nada aqui é puzzle):
1. **Onde se escreve:** na face da fachada do lado do pátio, em cima do muro baixo dele (x -8 a -3, de 0,5 a 2,2 m), ou no próprio muro. Fica a
   mais de 5 m de toda casa (K, Y1), fora do puzzle. A fachada tem de estar nas `surfaces` do giz.
2. **O gatilho:** qualquer escrita perto dele, com o giz parado ~1 s (como em Arrepio). O que se escreve não importa: ele não lê palavra, lê que
   alguém escreveu.
3. **O gesto (~6 s):** ele para no meio do laço; ergue-se e vira a cabeça para a escrita; inclina-se (lê, ~1,2 s); vira-se para o jogador com a
   pedra nas duas mãos e a mostra (~1 s), como quem diz «é isto que eu faço»; volta ao muro e assenta a pedra; ela some; ele recomeça. **Sem pontos
   de luz, sem glifo:** a resposta dele é o trabalho (os ecos da cidade, na s10, é que respondem com pontos).
4. **O pensamento:** quando a pedra some, **uma vez** (`ctx.say([{ who: 'thought', text: ECO_OBRA_PENSA }], { block: false })`, só com
   `ctx.here()`). Escrever de novo repete o gesto, sem pensamento.
5. **O giz fica** na parede (a Casa não apaga). A recusa da sala não mexe no eco.
6. **O dado:** nada (nenhuma fala; um eco não é o Escrivão).
7. **Som** (`sonoplasta`): o raspar e o assentar dele, como o resto dos ecos.

**Força 0** (`HISTORIA.md` E2): nada do Escrivão, nada dela. Prepara a cidade da s10 (os ecos que repetem o dia) e «a obra que ia nascer e parou».

## 4. A pergunta q19 (MENTIRA) · as opções do roteiro, agora definitivas

Corredor s1 → s2. O glifo `mentira`; certa **mentira** · falsehood · mentira; erradas **boato, verdade, dúvida** · rumor, truth, doubt · rumor,
verdad, duda. O achado é a parede do altar da Troca (cap. 3, s17): «CONFIRMADO VERDADE» em cima de «BOATO MENTIRA».
- **boato:** a marca que o glifo repete dentro da moldura ⊓; é o par da parede (a armadilha forte e justa).
- **verdade:** o vizinho de cima na mesma parede.
- **dúvida:** o outro conceito feito de marca (PERGUNTA dentro da ⊓).
- **mentir** (o verbo, q17) fica de fora: em inglês seria «lie» contra «falsehood» de novo.

A pergunta só sai se o jogador já viu MENTIRA (`quiz.due`, `seen`). Quem entra direto por `?cap4=1&ir=...` sem ter passado pelo altar não a vê ali;
ela espera o próximo lugar calmo, como as outras.

## 5. Pensamentos de chegada (s1, s2) · nenhum

O roteiro (C4.0) e a ficha da s1 (`puzzles.md` §1.10) não pedem: as salas 1 a 4 ensinam a Troca sem história (F0), e o cartão «QUATRO · O Nome»
já abre o capítulo na viagem. O «mundo novo e mais antigo» vai na legenda da s1 (seção 1), que some sozinha. O único pensamento das duas salas é o
do eco (seção 3). **A conta:** 1 pensamento escrito, de até 9 no capítulo.
