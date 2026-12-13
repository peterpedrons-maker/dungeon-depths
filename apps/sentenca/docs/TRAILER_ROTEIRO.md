# Trailer de «Sentença»: roteiro plano a plano (proposta, 12/12)

Para o YouTube (e daí para as outras redes). ~1:30. Textos em inglês, poucos. Tom: mistério, o jogador diante da escrita e dos ecos; não é um
passeio pelos capítulos. Nada do final secreto, nenhuma solução de puzzle, nada que diga quem é o Escrivão. Música: a do próprio jogo.

| # | tempo | imagem | som | texto na tela |
|---|---|---|---|---|
| 1 | 0:00–0:04 | Preto. | Uma gota. Pedra rangendo longe. | — |
| 2 | 0:04–0:10 | Do fundo do poço, olhando para cima: o círculo de céu. Uma silhueta de capuz se debruça na borda, contra a luz; dois olhos quadrados acendem. | Silêncio; o vento lá em cima. | — |
| 3 | 0:10–0:14 | O dado cai na direção da câmera, girando (a câmera da queda). Corte seco no impacto. | O baque do dado no chão. | — |
| 4 | 0:14–0:19 | Preto. No meio, o balão do dado com três glifos acendendo um a um (VOCÊ · CONDENADO · BOATO), sem tradução. | O som de escrita acendendo. | — |
| 5 | 0:19–0:25 | Primeira pessoa: a mão com o dado, andando devagar por um corredor de cantaria; a tocha passa. | Passos na pedra. | — |
| 6 | 0:25–0:32 | O jogador para diante de uma parede enorme de escrita. A câmera chega devagar. A sombra dele cai sobre os glifos. Uma linha acende em fogo, glifo a glifo. | O fogo correndo no traço; a música entra, baixa. | — |
| 7 | 0:32–0:35 | Close: um glifo queimando, o fogo andando no risco. | Crepitar. | — |
| 8 | 0:35–0:39 | Preto. | — | *You were sentenced in a language you cannot read.* |
| 9 | 0:39–0:45 | Cortes rápidos (1,2 s cada: 0:39,0 · 40,2 · 41,4 · 42,6 · 43,8): a porta de pedra subindo; o prato da balança afundando; a corrente correndo na roda; a ponte levadiça caindo no lugar; braseiros acendendo em fila no chão. | Os sons de cada mecanismo, no ritmo da música. | — |
| 10 | 0:45–0:49 | O caderno se abre: glifos com anotações à mão do lado; o mapa com os furos de luz. | Folhas virando. | — |
| 11 | 0:49–0:51 | Preto. | — | *Learn it.* |
| 12 | 0:51–0:58 | A fenda (cap. 3), em azul: lá longe, na borda, um vulto de pontos de luz anda. Para. Vira a cabeça para a câmera. | A música some; só o vento. | — |
| 13 | 0:58–1:07 | O jogador ergue o giz e escreve na parede, traço a traço: VOCÊ ?. O eco se aproxima, se inclina, lê. Responde ao lado em pontos de luz: EU ESPERAR. A escrita dele vira pó e cai. | O giz riscando; um sopro quando ele escreve. | — |
| 14 | 1:07–1:11 | Numa parede, o Contador de giz se redesenha: a cabeça passa de 4 para 5. Ele «olha» para o jogador e desce da parede para o chão, andando. | O giz rápido, contando. | — |
| 15 | 1:11–1:14 | Preto. | — | *Write back.* |
| 16 | 1:14–1:20 | Um corredor de pedra se desfaz: os blocos soltam glifos que voam para o fundo, e atrás da pedra aparecem linhas e linhas de escrita. | A música volta, forte. | — |
| 17 | 1:20–1:27 | A cátedra vazia, enorme, vista de baixo; a luz marfim enche o assento (ela respira). O losango acende em dourado e talha uma linha na estela. Os ecos em volta erguem a cabeça. Corte para preto no instante em que a linha termina. | Um acorde longo; pedra sendo talhada. | — |
| 18 | 1:27–1:31 | O logo SENTENÇA (o pixel do jogo). | O baque do dado, uma vez. | *Coming soon* |

## Decisões
- Plano 15: era «You are not the first.»; trocado (Pedro, 12/12) porque deixava entender que alguém esteve ali antes, e o único que aparece é
  o Escrivão. «The house remembers.» também saiu (o jogador não sabe que o lugar é uma casa). Agora «Write back.»: fecha a escada dos três textos
  (condenado numa língua que não lê → aprenda → responda), vem logo depois do eco respondendo ao giz, e não entrega lugar nem pessoa.

## O que já existe e o que falta
- **Existe no jogo:** 2, 3 (a abertura nova), 5, 6, 7, 9, 10.
- **Existe como quadro de teste:** 12, 13 (`?vitrine=ecoconversa`), 14 (`?vitrine=contador`), 16 (`?vitrine=casafrase`), 17 (`?vitrine=juiz`).
- **Falta:** caminhos de câmera em cada plano; estender os cenários dos quadros onde a câmera anda; a casa se desfazendo em movimento (o quadro
  hoje mostra dois momentos parados); gravar quadro a quadro em 1080p; montar com a música, os sons e os textos.

## Áudio (12/12)
A trilha (música + efeitos, sem voz) segue a tabela acima ao centésimo: 1:31,000, estéreo, 48 kHz, −14 LUFS integrado, pico verdadeiro −1,9 dBTP.
Só gravações do jogo: os efeitos CC0 (OpenGameArt) e os instrumentos do FluidR3_GM (CC BY 3.0: no texto do vídeo, «Instrument samples:
FluidR3_GM by Frank Wen, CC BY 3.0»). Nada novo entrou em `public/audio`.
- **Como se faz:** `python3 tools/trailer_audio.py --out <pasta>` (grava as camadas com o motor de som do próprio jogo, `tools/trailer_audio.mjs`,
  num OfflineAudioContext com semente fixa; mistura; masteriza; sai `trailer_audio.wav` em 24 bits e `.m4a`). **Os tempos ficam no objeto `T`
  do `trailer_audio.mjs`:** se um plano mudar aqui, mude lá e rode de novo com `--gravar`.
- **A forma:** 0:00–0:25 sem música (a gota e a pedra rangendo longe; o vento do poço; o ar subindo e o baque do dado no corte seco de 0:14; os
  três glifos do balão com a celesta e a harpa da escrita; passos na pedra e a tocha passando da frente para o lado). 0:25 a música entra baixa
  (Ré menor do capítulo 2, o tema lá-ré-mi-FÁ-mi-ré no fagote, o mesmo da tela inicial) enquanto o fogo corre na linha; no preto do 1º texto,
  Sol menor → Mi bemol → Lá maior com o tímpano rufando até 0:39. 0:39–0:45 pulso de 0,6 s: golpe de tímpano em cada corte, o pêndulo do
  pizzicato, cordas em colcheias, o tema na trompa e no fagote. O caderno no Lá maior (a celesta como os furos de luz). 0:49 golpe em Ré
  («Learn it.»), que some na fenda. 0:51–1:14 só vento, o giz, o sopro do eco (garrafa soprada e ar), o pó, o giz contando; no preto do 3º texto,
  uma gota e a onda invertida que chama a volta. 1:14 a música volta forte (os quatro acordes em 1,5 s, o tema subindo até o lá). 1:20 o
  acorde longo: o Ré aberto da tela inicial, e aos 1:23 entra o fá sustenido (a luz enche o assento); o cinzel acelera até a linha terminar;
  corte seco em 1:27,000. 1:27,05 o baque do dado, uma vez.
- **Pontos de sincronia** (para a imagem): impacto 0:14,00; glifos 0:15,2 / 0:16,4 / 0:17,6; o fogo pega 0:28,0 e corre um glifo a cada
  0,48 s (7 glifos); cortes do plano 9 em 0:39,0 / 0:40,2 / 0:41,4 / 0:42,6 / 0:43,8 (a balança bate no fim do curso em 0:40,82; a ponte
  bate em 0:43,1); caderno abre 0:45,2 e vira página em 0:46,3 / 0:47,15 / 0:48,0; o giz risca de 0:58,6 a 1:01,75 (seis traços); o sopro do
  eco 1:03,9–1:06,1; o pó cai 1:05,6; o giz conta 1:07,3–1:08,45 (cinco riscos e um traço); o cinzel de 1:22,5 a 1:26,91.
- **Versão 2 (12/12, trilha nova):** o Pedro achou o começo da 1ª estranho (gota, rangido, garrafa soprada, o ar subindo) e pediu algo épico e de
  ação. A trilha nova é uma trilha de trailer escrita nota a nota em `tools/trailer_audio_v2.py` (não usa mais o motor do jogo: leva ~1,5 min,
  `python3 tools/trailer_audio_v2.py --sync <sync_v2.json> --out <pasta> [--conferir]`), só com gravações: as notas do FluidR3_GM, cada uma
  na altura em que foi gravada (as do jogo e mais taiko, piano, metais, trombone, tuba, trompete e o prato; `CREDITS.txt`), e os efeitos CC0
  do jogo. Os tempos vêm do `sync_v2.json` da montagem (os cortes da exploração, dos mecanismos e do fundo; os glifos; o cinzel); o compasso é
  amarrado à imagem (cada corte cai numa batida). Tudo em Ré menor, com o tema do jogo (lá-ré-mi-FÁ-mi-ré).
  0:00 baque grave (taiko, tímpano, piano grave, o tambor de tronco) e o ré mais fundo (contrabaixo, tuba, tímpano em ppp); 0:03 o Poço: o ré
  cresce nas cordas, a trompa no lá quando a silhueta surge, o si bemol e o coro quando o braço solta o dado, taikos acelerando e o rufo desde
  o corte da queda (0:08,87), e o IMPACTO em 0:12,00 (golpe seco com metais curtos e prato; tudo de antes é cortado com a sala junto; o golpe
  cai em ~0,8 s). 0:13 o começo do tema na celesta com a harpa; os glifos 0:16,2 / 17,4 / 18,6 na celesta; a harpa no quase-sorriso. 0:20 a
  exploração a 109 por minuto (um compasso por plano de 2,2 s): ostinato de violoncelo, contrabaixo, pizzicato e piano (3+3+2), taikos,
  ré–dó–si♭–lá; o tema nas trompas a partir de 0:28,8; sobe até 0:42. «Learn it.»: golpe com metais e prato, respiro, o prato ao contrário
  puxa 0:44. Mecanismos a 120: um golpe em CADA corte (12, de 1 em 1 s), com o grampo de ferro do jogo e o som de cada mecanismo por baixo; as
  notas de cima dos metais cantam o tema e sobem até o lá agudo em 0:55. «Go deeper.»: a música é cortada em 0:56,00 com a sala; só o ré
  mais grave e o tambor de tronco. 0:58 o fundo, em ternário (seis batidas por plano de 3,2 s), o tema grande nas trompas, trombones, tuba,
  coro e cordas, um acorde a cada meio plano. 1:14 o clímax (o mais forte): o tema no agudo, taikos em semicolcheias, o cinzel do losango em
  colcheias de 1:22,5 a 1:26,91, rufo e pratos até o corte SECO em 1:27,000 (silêncio absoluto até o logo). 1:27,05 o baque do dado e o ré
  longo até o logo sumir. Medidas: −14,0 LUFS, −1,7 dBTP (wav) / −1,6 (m4a), LRA 10 LU; cada golpe conferido no tempo da imagem (±3 ms
  nos isolados); nenhum estalo; o corte 1:27,000–1:27,050 é zero digital.
- **Versão 3 (13/12, a trilha em uso):** o Pedro achou a v2 «épica até demais», e o começo do vídeo mudou (sai o Poço; entra o jogador
  pegando o dado). `tools/trailer_audio_v3.py` (a v2 continua reproduzível) faz uma trilha contida, no tom do jogo, de jogo de puzzle:
  `python3 tools/trailer_audio_v3.py --sync <sync_v3.json> --out <pasta>`. Sem metais fortes, sem coro (só um fio escuro no clímax), sem
  trombone, tuba ou trompete; taikos poucos e secos; um prato só (ao contrário, no fim do clímax). 0:00 o baque grave no preto (piano
  grave, tímpano, taiko, o tambor de tronco) com a cauda da sala; quase silêncio com o ré suave do contrabaixo e do violoncelo enquanto a mão
  pega o dado; uma nota de celesta (com a harpa) por glifo do balão; a harpa em ré menor no quase-sorriso; no texto 1, o começo do tema na
  celesta. Exploração: pulso de pizzicato e contrabaixo curto, o piano entrando, a harpa em arpejos, golpes leves (tímpano, tambor de tronco)
  nos cortes; o tema num instrumento só (o violoncelo) e a subida na trompa suave. «Learn it.»: um golpe leve e as cordas. Mecanismos: o
  tímpano baixo e o tambor de tronco em cada corte, os sons reais dos mecanismos em primeiro plano, a nota de cima (o tema subindo) numa
  trompa. «Go deeper.»: o ré grave. Fundo: o tema maior nas cordas em oitavas e numa trompa, em ternário. Clímax: o pulso com as cordas
  agudas, o tema na trompa, nas cordas e no violoncelo, o rufo crescendo, o cinzel, o corte seco em 1:27,000; o baque do dado no logo e o ré
  longo. Tempos do `sync_v3.json` (o baque 0:00; o dado no chão 0:04; a mão fecha 0:07,63; glifos 10,2 / 11,4 / 12,6; sorriso 12,85;
  texto 1 15–20; onze mecanismos de 0:44 a 0:56, com a balança 45,67, a ponte 47,73, o fogo 49,77, o lampião 51,33 e o braseiro 54,33).
  Medidas: −16,0 LUFS, −1,8 dBTP (wav e m4a), LRA 10,9 LU (a v2: 10,3); o compressor quase parado (≤ 1,6 dB); auge do clímax ~−10 LUFS
  momentâneo (a v2 passava de −9 com o limitador trabalhando); o corte 1:27,000–1:27,050 é zero digital; os únicos picos curtos são estalos
  de verdade da gravação do fogo.

## Produção (12/12, vídeo sem áudio)
Gravado quadro a quadro com o jogo de verdade (servidor de desenvolvimento, relógio virtual `tools/trailer/vt.js`, 30 qps, 1920 × 1080, sem
interface), scripts em `tools/trailer/v2/` (`lib.mjs`; montagem `montar.sh`, 2730 quadros, 1:31,000 exatos; os textos em `MDD Pixel` pelo
`drawtext`). Nenhum tempo da tabela mudou.
- **2 e 3** (`abertura.mjs`): a abertura de verdade (§187), passada sem gravar até o olhar subir; 2 = do zoom no círculo de céu até a cabeça e os
  olhos dele na borda; 3 = do braço estendido à câmera da queda, cortado no quadro do impacto (0:14,00).
- **4, 5, 6, 7, 9, 10** (`jogo.mjs`): 4 = o mundo apagado, só o dado da mão no meio (curioso, olhando para o jogador; o quase-sorriso no BOATO) e
  o balão de verdade VOCÊ · CONDENADO · BOATO (glifos em 1,2 · 2,4 · 3,6 s: o relógio anda a 1,1/1,2); 5 = a Galeria dos Condenados, a mão com
  o dado, uma tocha passando; 6 = o Tribunal dos Rumores, a câmera chega à parede de frases, o dado acende uma linha (o fogo pega ~0:28,0 e corre
  um glifo a cada ~0,48 s; a linha tem **5 glifos**, não 7: termina ~0:30,4); 7 = o close de um glifo queimando (câmera lenta); 9 = a porta da
  Balança Acesa, o prato da Balança (bate ~0:40,8), a corrente no poço da Volta à Biblioteca, a ponte X das Levadiças (bate ~0:43,1), o fogo
  descendo as canaletas do Fogo que Corre; 10 = o caderno abre (índice), símbolos com anotações em inglês, o mapa.
- **12 a 17** (vitrines): 12 e 13 = `?vitrine=ecoconversa` (12 com `&livre=1`, o vulto vindo da porta, lento; 13 com a câmera dela, o tempo puxado
  para o giz de 0:58,6 a 1:01,75 e o pó em 1:05,6); 14 = `?vitrine=contador` (o 5 na cabeça e a descida da parede para o chão); 16 =
  `?vitrine=casafrase&mover=1` (**novo, só atrás da chave**: a Casa se desfaz em movimento, `moverCasa`, com a câmera andando); 17 =
  `?vitrine=juiz` (o sopro, o losango e a linha talhada de 1:22,5 a 1:26,91, corte em 1:27,0; ela não aparece: `__juiz.semEla`, e os ecos
  erguem a cabeça devagar: `__juiz.ease`, ganchos só em desenvolvimento). 18 = `tools/trailer/v2/logo.html` (o logo da tela inicial, «Coming soon»).

## Versão 2 (12/12, depois do Pedro ver a 1ª)

O que o Pedro disse da 1ª versão: o começo não ficou bom, com um áudio estranho; a conversa com o eco pelo giz é um SEGREDO do jogo e não pode
aparecer no trailer; a parte dos mecanismos ficou legal; o final ficou legal; faltou algo ÉPICO, mais voltado para ação: o jogador andando,
vendo um monte de coisa. Fora, portanto: os planos 12 e 13 (eco e giz) e o texto «Write back.», que só fazia sentido com eles.

Linha do tempo nova (~1:31, o mesmo fecho):

| Tempo | O quê |
|---|---|
| 0:00–0:03 | preto; um baque grave e um rumor fundo (nada de gota, rangido ou sopro) |
| 0:03–0:12 | o Poço: a silhueta dele contra o céu, o dado solto, a queda com a câmera, o impacto em 0:12 e corte seco para o preto |
| 0:12–0:16 | texto 1: «You were sentenced in a language you cannot read.» (letra GRANDE, legível no celular) |
| 0:16–0:20 | o dado na mão, de perto, curioso; o balão escreve; o quase-sorriso (curto) |
| 0:20–0:42 | EXPLORAÇÃO: o jogador andando rápido por muitos lugares, 1,5 a 3 s cada, câmera sempre andando para a frente e revelando a escala (Galeria, Biblioteca vista de baixo, Cisterna, a Ponte de madeira, a Escadaria, o Tribunal com a parede de frases acendendo, o Poço de Carga, o Mirante dos Pesos, a Casa das Máquinas, o Arquivo Alto) |
| 0:42–0:44 | texto 2: «Learn it.» |
| 0:44–0:56 | MECANISMOS em cortes rápidos no ritmo (o trecho que o Pedro gostou, mais rápido): porta subindo, prato afundando, corrente do elevador, ponte levadiça, fogo nas canaletas, frase pegando fogo, grade subindo |
| 0:56–0:58 | texto 3: «Go deeper.» |
| 0:58–1:14 | MAIS FUNDO, em escala épica: a fenda do cap. 3 com ecos andando ao longe (só presença, nenhuma conversa), o cap. 4, o abismo polido do cap. 5 com a câmera varrendo, as lâminas do cap. 6, o Contador atravessando parede e chão |
| 1:14–1:27 | o clímax (o que o Pedro gostou): a casa se desfazendo em movimento, a cátedra talhando a linha, corte seco em 1:27 |
| 1:27–1:31 | o logo SENTENÇA, o baque do dado e «Coming soon» |

Som: trilha de trailer épica, com gravações reais (instrumentos do FluidR3_GM e efeitos CC0 já usados no jogo): grave e tímpanos no começo,
pulso de cordas e percussão crescendo na exploração, batidas nos cortes dos mecanismos, um respiro antes do «Go deeper.», o maior volume no
fundo e no clímax, silêncio no corte e o baque no logo.

### Produção da versão 2 (vídeo sem áudio)
Montada por `tools/trailer/v2/montar2.sh` (2730 quadros, 1:31,000; os pontos de sincronia em `sync_v2.json`, junto do vídeo). Os tempos da
tabela acima valem ao quadro. Novos: `explora.mjs` (dez planos de 2,2 s andando pelas salas: Galeria dos Condenados, Vestíbulo, Biblioteca de
baixo para cima, Ponte de Frases, Ponte de Madeira, Escadaria, Tribunal com a frase pegando fogo, Claustro do Vento, Casa das Máquinas, Balança
Grande; a Cisterna saiu porque da janela dela se vê o Escrivão); mecanismos em doze cortes de 1 s (porta, prato, corrente, ponte levadiça,
outra porta, canaletas, frase pegando fogo, glifo de perto, canaletas, fagulhas no estandarte, o dado no braseiro, a linha acesa; a grade não
subiu na gravação e ficou de fora); mais fundo com `?vitrine=cap3` (ecos andando ao longe, nenhuma conversa), `cap4`, `cap5` (o abismo, sem ela:
`__semEla`, gancho só em desenvolvimento), `cap6` e o Contador. Os textos em `MDD Pixel` a 84 px (duas linhas) e 120 px; «Coming soon» a 72 px.

### Produção da versão 3 (pedidos do Pedro sobre a v2)
`tools/trailer/v2/montar3.sh`; os pontos de sincronia em `sync_v3.json`, junto do vídeo. Nada da abertura do jogo: 0:00–0:04 preto; 0:04–0:15
um plano só (`pegar.mjs`, na Antecâmara Fria): o dado no chão, a câmera chega, ele sobe para a mão (0:07,6), vem ao meio de frente com os olhos
no centro (ganchos só em desenvolvimento: `__mdd.dieCenter`, `__olharFixo`, `__semVolta`, `__semMira`, `__semGiz`) e o balão escreve VOCÊ ·
CONDENADO · BOATO (10,2 / 11,4 / 12,6) com o quase-sorriso (12,85); 0:15–0:20 o texto 1. Nenhum lugar se repete: a exploração passa por Galeria,
Vestíbulo, Biblioteca, Ponte de Frases, Ponte de Madeira, Escadaria, Lei Pequena, Banhos Secos, Casa das Máquinas e Balança Grande; os onze
mecanismos (1,1 s ou 1,07 s cada) são cada um de uma sala: porta (Balança Acesa), prato (Balança), corrente (Volta à Biblioteca), ponte levadiça,
canaletas (Fogo que Corre), frase pegando fogo (Tribunal), lampião da lousa (A Lousa), o dado no braseiro (O Poço), fagulhas no estandarte
(Claustro do Vento), braseiro da Chama Curta, o cesto na roda (O Contrapeso). O resto como na v2.

## Versão 4 (13/12): roteiro do Pedro, aprovado

O Pedro achou que as versões 1 a 3 não contavam uma história (colagem de lugares) e ditou o trailer passo a passo; esta é a versão organizada
e aprovada por ele. Mais curto (~1:18). Tudo pelos olhos do jogador. Só dois textos («Learn it.» sai).

| Tempo | Plano |
|---|---|
| 0:00–0:03 | preto; vento baixo e goteiras |
| 0:03–0:06 | o dado caindo pelo poço, só ele e a luz lá em cima (o Escrivão NUNCA aparece); a câmera acompanha a queda |
| 0:06 | corte seco para o preto com o som de impacto (não se vê o dado chegar ao chão) |
| 0:07–0:10 | no preto: «You were sentenced in a language you cannot read.» |
| 0:10–0:15 | o dado na mão, de frente, olhando para o jogador; o balão escreve três ou quatro glifos; o quase-sorriso |
| 0:15–0:21 | três braseiros em três salas: o dado é jogado, o braseiro acende, o som do fogo; a tela «salta» de um para o outro, o mesmo gesto nos três |
| 0:21–0:25 | uma lousa: as casas acendem, dá certo |
| 0:25–0:29 | o Peso numa placa de pressão: a placa afunda, algo se move |
| 0:29–0:35 | uma frase na parede com a última palavra faltando; o jogador escreve com o giz, traço a traço; a frase inteira acende como no jogo. Frase criada só para o trailer (não é de nenhuma sala) |
| 0:35–0:38 | a câmera vira para a porta, que sobe com som de pedra; um baque no alto; corte para o preto |
| 0:38–0:41 | «Go deeper.» |
| 0:41–0:46 | em silêncio, passos lentos: a descida do capítulo 1 para o 2, sem tremor, a cor mudando do quente para o frio |
| 0:46–0:49 | fade para o nicho do fim do capítulo 1: o brilho em que o dado ganha o Peso (curto, sem mostrar o dado entrando) |
| 0:49–0:55 | três lugares fundos, ~2 s cada: o penhasco do cap. 5, os ecos andando ao longe no cap. 3 (sem conversa), as lâminas do cap. 6 |
| 0:55–1:00 | o jogador anda pelo corredor que se desfaz em glifos |
| 1:00–1:02 | uma luz forte toma a tela e, de repente, tudo apaga |
| 1:02–1:07 | escuro total, só o dado na mão com brilho fraco e os passos ecoando, como se andasse sobre o abismo |
| 1:07–1:09 | a tela treme; os passos param; silêncio total |
| 1:09–1:15 | a revelação cerimonial do Juiz, por partes: linhas de luz sobem pela pedra e mostram pedaços da cátedra (nunca inteira); o losango acende e a luz dele se mexe como uma boca enquanto talha uma linha de escrita |
| 1:15–1:18 | corte seco para o preto, um baque grave, o logo SENTENÇA e «Coming soon» |

Som (pedido do Pedro): boa parte do trailer com a MESMA música do jogo, a que o jogo já toca; no escuro (a descida, o abismo, o Juiz) sem
música nenhuma, só passos e silêncio; um efeito sonoro de revelação quando o Juiz surge; os efeitos do próprio jogo (fogo, pedra, porta,
impacto, giz, passos).
