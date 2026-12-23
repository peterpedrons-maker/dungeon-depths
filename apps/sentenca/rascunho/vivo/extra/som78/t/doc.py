def ed(f,rs):
    s=open(f).read()
    for a,b in rs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w').write(s)
ed('docs/cap5/som.md',[("## Para depois\n","""## Boca Seca, s7 (23/12; ligada; FALTA O OUVIDO DO PEDRO)

A única sala seca do capítulo: ferro, corrente, brasa e pó. Nada diz se uma frase serve, nem por que a luz morreu.

| chave de `cap5` | o que é |
|---|---|
| `argola`, `solta` | a argola bate na porta; no trilho, a trava solta o gancho e a alça balança |
| `letra0`, `letra1` | uma palavra lida: uma brasa no talho, a mesma para todas. A primeira de cada linha é 3 dB mais forte: ouve-se ler. Depois da primeira pedra, todas descem até 4 dB |
| `laje` | as duas correntes pegam o peso, a pedra sobe (1,2 s) soltando pó, os elos mordem. Sem água: a da s2 pinga |
| `trilho`, `chega` | a roda pequena no ferro, com as juntas do trilho (chamada a cada quadro); o batente, e a alça ainda balança |
| `morre` | a chama treme e some (0,9 s), o ferro estala. Sempre a mesma |
| `trilhoP`, `pequena`, `pega` | o achado de IR: a lamparina pequena, mais aguda, some e abafa com a distância; apaga-se lá, sem ferro, porque não é um erro; a chama nova pega no lugar dela |

- **O quarto:** nenhuma gota, nenhum fio, quase nada do vazio, a cauda curta e sem brilho. A cada 35 a 85 s ela cede (`c5seco`, em `lugar4`: pó, uma corrente, pedra longe), só com a luz parada.
- **A porta** e a recusa são as de sempre.
- **Se mudar, refazer:** a pedra subindo (1,2 s), a luz morrendo (0,9 s). O resto segue o jogo.
- **Medido** (momentâneo, LUFS): palavra −31 e −35, trilho −30, a pequena −34 (perto), chega −28, pedra −19, luz que morre −23. O lugar, −41 a −44: o mais quieto do capítulo.

## Com Licença, s8 (23/12; ligada; FALTA O OUVIDO DO PEDRO)

| chave de `cap5` | o que é |
|---|---|
| `sai0` | a mão solta a pedra |
| `polida0`, `polida1`, `polida2` | ela escorrega (chamada a cada quadro): um corpo grave e liso, com um filme de água por cima. O número é o tamanho: leve, grande, a da porta |
| `passa<de><para>` | **o baque que passa:** a que chega bate, clara, e cala na hora; 70 ms depois responde a que sai, na altura dela |
| `para<n>` | ela bate na rocha ou no meio-fio e acabou: surdo, sem o claro. É assim que se ouve que nada passou |
| `treme<n>` | a mão bate e ela não sai |
| `vao` | a pedra da porta assenta uma laje para o leste, a soleira sobe em dois dentes, o ar do corredor entra, e o violoncelo de toda porta que a Casa abre |

- **`vao` faz tudo o que `door` faz fora do som** (treme o controle, o dado reage, o pó, o salvamento): `engine/roomctx.ts`. A porta de sempre arrasta pedra, e aqui ninguém arrasta nada.
- **«Tentar abrir»** agora bate a argola e a pedra da porta treme, antes da recusa.
- **O quarto:** o mais claro do capítulo, gota rara e longe; pela janela do norte, a queda e, perto dela, o ar que sobe.
- **Medido** (momentâneo, LUFS): escorregar −24 a −27, passa −17 a −20, para −21 a −24, treme −26 a −30, vão −15 (a porta de sempre, −10). O lugar, −39 no sul e −33 junto da janela.

### A cena (`licencaCena.ts`; nenhum tempo mudou)

- **O pé e o giz:** o pé subiu 4 dB e o giz desceu 3 ou mais. O pé soa a −30 LUFS, o giz a −34 ou menos, em outra faixa. Entre um passo e outro o volume cai uns 15 dB (medido no 7º e no 8º): contam-se os catorze.
- **O tema cala de fato:** ele agora começa a se desfazer quando o Escrivão se vira, 2,3 s antes do primeiro passo. No primeiro passo está 34 dB abaixo do que era; no segundo, 45. A música volta 1 s depois de a cena acabar.
- **Nada entra no meio da conta:** com ele andando, nenhuma gota solta nem respiro da Casa (`Ambience.silencio`, novo e opcional).
- **A laje dele** (`c5lajeAbre`, `c5lajeFecha`): era a porta da s6, de 3,2 s, por cima dos passos 13 e 14. Agora dura o que se vê: abre em 1,1 s, baixa e grave; fecha em 1,2 s, encosta, e o trinco cai do lado de lá.
- **O Contador** se risca 2 dB mais baixo e se desfaz 4 dB mais alto.

**O que ficou fraco (s7 e s8)**
- **Ninguém ouviu ainda.** O que está aqui foi medido.
- **A lamparina pequena** quase some quando chega a TRÊS, a 12 m. É de propósito, mas no celular pode sumir antes.
- **O pó do Contador** (−35) é o som mais fraco da cena.
- **A pedra que treme** é quase toda grave: no celular fica só a batida da mão.
- **O escorregar da leve e o da grande** são a mesma gravação em duas alturas. Quem os separa é o baque.
- **Uma pedra da s8 não baixa com a distância:** só muda de lado. O mesmo na lamparina grande.
- **O gongo de sala nova** toca nas duas salas. Se atrapalhar a entrada na s8, com ele ali, basta `quieta`, como na s6.

> Os cinco arquivos novos (`c5_lamparina`, `c5_trilho`, `c5_laje`, `c5_polida`, `c5_baque`; 106 KB) são a 27ª leva, sem download novo. `AUDIO_VERSION` 32.

## Para depois
""")])
ed('public/audio/CREDITS.txt',[("c5_rola.mp3 (a bola rolando), c5_folha.mp3 (a folha no ar).\n","""c5_rola.mp3 (a bola rolando), c5_folha.mp3 (a folha no ar).
  - 27ª leva (23/12), «Boca Seca» e «Com Licença» (capítulo 5, salas 7 e 8; docs/cap5/som.md): nada novo para baixar, só gravações dos
    pacotes CC0 acima (100 CC0 SFX, 100 CC0 SFX #2, 100 CC0 metal and wood SFX e o pacote de coisas quebrando e caindo, de rubberduck; a
    bola de qubodup; o guincho de corrente de bart; Mechanical Sounds, de bmaczero; 27 Metal Audio Samples, de blacklodgegames; o fogo da
    LEGIT Audio; o pedregulho de themightyglider; RPG Sounds, da Kenney).
    c5_lamparina.mp3 (a argola, a trava, a palavra que acende, a luz que morre), c5_trilho.mp3 (a lamparina no trilho), c5_laje.mp3 (a pedra
    que sobe, seca), c5_polida.mp3 (a pedra que escorrega), c5_baque.mp3 (o baque que passa, a que para, a que treme, o vão livre).
""")])
ed('tools/fetch_audio.sh',[("public/audio c5_ferro c5_bola c5_rola c5_folha\n","public/audio c5_ferro c5_bola c5_rola c5_folha\n# 27ª leva, AS SALAS 7 E 8 DO CAPÍTULO 5 (docs/cap5/som.md): nada novo para baixar. Só ela: build_audio.py <pasta> public/audio c5_lamparina c5_trilho c5_laje c5_polida c5_baque\n")])
ed('public/sw.js',[("sentenca-v406","sentenca-v407")])
