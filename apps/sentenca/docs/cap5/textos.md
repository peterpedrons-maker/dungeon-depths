# Capítulo 5 · Deslizar · os textos (narrador)

> Só texto; nada aplicado no jogo. Fontes: `docs/cap5/planta.md` (aprovada em 23/12), `docs/NOMES_SALAS.md` (o critério), `docs/cap4/textos.md`, `HISTORIA.md` F5 e E2.
> O filme da estrela está em `docs/cap5/historia_estrela.md`.

## 1. Os nomes e as legendas das 16 salas · 23/12

**O critério é o de sempre.** O nome é dela, presa, no diário: o corpo, uma piada contra o medo, a Casa tratada como casa. A legenda, embaixo, é dele: o lugar e o clima.
Nenhum dos dois diz o que fazer. As **chaves** continuam as da planta; aqui muda só o que aparece na tela (`src/story/roomnames.ts` e o `subtitle` de cada sala).

| s | chave (a planta) | nome pt | en | es | legenda pt | en | es |
|---|---|---|---|---|---|---|---|
| 1 | Pedra Molhada | **Piso Molhado** | Wet Floor | Piso Mojado | A água veio comigo. | The water came with me. | El agua vino conmigo. |
| 2 | Escorregão | **Joelho Ralado** | Skinned Knee | Rodilla Raspada | Nada onde segurar. | Nothing to hold on to. | Nada de donde agarrarse. |
| 3 | Frio nos Pés | **Frio nos Pés** (fica) | Cold Feet | Pies Fríos | A pedra não esquenta. | The stone never warms up. | La piedra no se calienta. |
| 4 | A Beira | **Fim do Mundo** | World's End | Fin del Mundo | A água demora a cair. | The water takes its time falling. | El agua tarda en caer. |
| 5 | Ferrugem | **Ferro-Velho** | Scrapyard | Chatarra | O ar tem gosto de moeda. | The air tastes like pennies. | El aire sabe a moneda. |
| 6 | Água Parada | **Água Parada** (fica) | Still Waters | Aguas Mansas | Nem uma onda. | Not a ripple. | Ni una onda. |
| 7 | Boca Seca | **Boca Seca** (fica) | Dry Mouth | Boca Seca | Não ouço mais a água. | I can't hear the water anymore. | Ya no oigo el agua. |
| 8 | Com Licença | **Com Licença** (fica) | Excuse Me | Con Permiso | Pedra gasta de tanto passo. | Stone worn down by footsteps. | Piedra gastada de tanto paso. |
| 9 | Bem Encerado | **Bem Encerado** (fica) | Freshly Waxed | Recién Encerado | Nem a poeira fica. | Not even the dust stays. | Ni el polvo se queda. |
| 10 | Encosta | **Sofá** | The Couch | El Sofá | Ninguém com pressa. | Nobody in a hurry. | Nadie con prisa. |
| 11 | Quem Vem Lá | **Casa Cheia** | Full House | Casa Llena | Todos ocupados. | Everyone's busy. | Todos ocupados. |
| 12 | Parapeito | **Lugar na Janela** | Window Seat | Asiento de Ventanilla | O abismo, de frente. | The abyss, head-on. | El abismo, de frente. |
| 13 | O Abismo | **Frio na Barriga** | Butterflies | Vacío en el Estómago | O chão fica para depois. | The floor comes later. | El suelo queda para después. |
| 14 | Cinza Fria | **Terra Firme** | Dry Land | Tierra Firme | As pernas ainda tremem. | My legs are still shaking. | Todavía me tiemblan las piernas. |
| 15 | Quase Sem Som | **Pé Ante Pé** | Tiptoe | De Puntillas | Até respirar faz barulho. | Even breathing is loud. | Hasta respirar hace ruido. |
| 16 | Cinco Linhas | **Nó na Garganta** | Lump in the Throat | Nudo en la Garganta | Só os meus passos. | Just my own footsteps. | Solo mis pasos. |

### Por que cada um
**Os cinco que ficam**
- **Frio nos Pés:** o corpo dela, e em inglês é também perder a coragem. É o primeiro degrau de um fio (abaixo).
- **Água Parada:** o lugar da nota, e nada concorre com ela. O inglês e o espanhol trazem o provérbio de cada um: a água calma esconde alguma coisa. Quem não o conhece vê um lago.
- **Boca Seca:** medo, não sede (ela não sente sede, p11). Bom logo depois de tanta água.
- **Com Licença:** o fio das visitas (Temos Visita, Fique à Vontade). Ela não sabia quem estaria ali; a graça é só do jogador, como em Fique à Vontade.
- **Bem Encerado:** o polido visto por uma dona de casa. Nada do relógio nem do seis.

**Os onze que mudam**
- **Piso Molhado:** a placa, como Desculpe o Transtorno abriu o capítulo 4. «Pedra Molhada» só descrevia.
- **Joelho Ralado:** «Escorregão» era quase o nome da face (Deslizar) e repetia Tropeço. O joelho é o que sobra depois, e ri da placa da sala anterior.
- **Fim do Mundo:** o que se diz de um lugar longe demais, e o que se vê dali. «A Beira» só descrevia.
- **Ferro-Velho:** o bairro do capítulo 4 (Vizinhos, Rua sem Saída) ganha o dele. «Ferrugem» repetia a legenda da Lousa de Pedra (cap. 2), «Cheira a ferrugem.».
- **Sofá:** o respiro, na casa dela. «Encosta» só funciona em português.
- **Casa Cheia:** responde a Ninguém em Casa (cap. 3). «Quem Vem Lá» repetia Quem Está Aí? (cap. 1) e trazia a palavra VIR, que é o achado da sala.
- **Lugar na Janela:** a piada de viagem contra a altura. «Parapeito» só descrevia.
- **Frio na Barriga:** o que se sente numa descida dessas, sem dizer descida. «O Abismo» fica para a aba do mapa.
- **Terra Firme:** o alívio de chegar. «Cinza Fria» repetia Cinzas (cap. 3) e apontava o fogo, que é a peça.
- **Pé Ante Pé:** o silêncio no corpo dela. «Quase Sem Som» repetia a forma de Quase Lá Fora (cap. 1).
- **Nó na Garganta:** «Cinco Linhas» contava as linhas da porta (o mesmo motivo que tirou «Quatro Linhas» do capítulo 4). E é a palavra que não sai, na porta do capítulo do silêncio.

### O fio, sem ninguém dizer
O frio sobe pelo corpo dela. No capítulo 4 a legenda dizia «O frio sobe pela sola.»; aqui são os pés (s3), a barriga (s13) e, no fim, a garganta (s16).

### Cuidados
- **Força na escada (`HISTORIA.md` E2): 0 em todos.** Nenhum fala do Escrivão, do dado ou da nota.
- **Piso Molhado** é a placa sem a palavra «cuidado», a que escapa da mão do Escrivão (cap. 4, s12, e s10 daqui). A palavra não aparece em lugar nenhum da sala, e assim deve
  ficar: nada de escrever a placa inteira no cenário.
- **As legendas não apontam peças.** Nada de portas, títulos, calhas e braseiros (s4), da lembrança da beira (s12), do reflexo (s6 e s15) nem dos ecos como peça (s11).
- **«Fim do Mundo» e o que ele pensa ali** («Já está escrito.») não se repetem: o nome é o lugar, o pensamento é o que ele lê.

### O que as legendas pedem da sala
São caixas ainda; se a arte ou o som mudarem isto, a legenda muda junto.
- **s4:** a cascata se vê cair até o lago. **s5:** ferro de verdade, enferrujado. **s7:** a queda d'água já não se ouve.
- **s8:** a pedra do caminho gasta por pés. **s10:** um encosto largo, gasto na pedra, para o nome ter graça; sem ele, a reserva é o provisório, «Encosta» · «The Slope» · «La Ladera».
- **s16:** nenhum eco e ninguém por perto (já é assim na planta).

### Para quem aplica
- Uma linha por sala em `src/story/roomnames.ts`, com a chave da planta.
- Conferido por programa: nenhum dos 16 nomes repete outro do jogo, em nenhum dos três idiomas, e nenhuma legenda repete outra.
