## Ferro-Velho, s5 (23/12; à espera do ouvido do Pedro; as chamadas AINDA NÃO estão ligadas na sala)

Ferro sobre ferro, seco. Soa o que se vê mexer, e **nada diz se a frase está certa**: a tecla, a manivela, a calha e o dente soam iguais em qualquer frase.

| chave de `cap5` | o que é |
|---|---|
| `tecla`, `teclaSobe` | a tecla de ferro desce, seca; sobe, 12 dB mais baixa |
| `emperra` | a manivela que não gira: a lingueta bate e volta |
| `calhaAnda`, `calhaAssenta` | a manivela e a corrente correndo (1,9 s); a calha encaixa, grave |
| `dente` | o contrapeso cai um dente, do lado dele |
| `portinhola` | um ranger por baixo da máquina, 20 dB abaixo dela, **igual nos quatro dentes**. Nada marca que ela abriu |
| `garra`, `chapa0..2`, `grade0..2`, `taca0..2`, `aro0..2`, `sucata0..2` | a bola solta e onde ela bate. O número é o tamanho: a grande é mais grave e 6 a 7 dB mais forte que a pequena |
| `rola<tamanho><piso>` | a bola correndo, chamada a cada quadro: `c` chapa lisa; `g` e `l`, as duas grades, um toque por barra. Cala 0,1 s depois da última chamada |
| `tranca` | o ferro sai do arco da porta |

- **O quarto:** nenhuma água, gota rara e longe, e de vez em quando o ferro do monte da entrada cede (`c5ferro`, em `lugar4`): o canto mais longe da portinhola, e só com a máquina parada.
- **A porta, a alavanca, a folha do segredo e a recusa** são as de sempre.
- **Se mudar, refazer:** a calha andando (1,9 s), as barras das grades (0,114 e 0,186 s por barra, a 2,1 m/s).
- **Medido** (momentâneo, LUFS): tecla −28, manivela −22, calha assenta −21, dente −21; bolas batendo de −30 a −16; rolando de −36 a −27; ferro velho −32 a −40, mais 3 dB na sala. A porta dá −10; uma pedra da s3, −22.

### O que ligar em `c5ferrovelho.ts`

Tudo é `ctx.sfx('cap5', chave, posição, volume)`; volume 1 quando não digo outro. Fora `toca`, `nega` e `cumpre`, só com `ctx.here()`.

| onde | quando | chave | posição | troca |
|---|---|---|---|---|
| `toca(id)` | depois de a frase mudar | `tecla` se `id` ficou na frase; senão `teclaSobe` | (x da tecla, 1, −4.3), x = `(BC.teclas.indexOf(id) - 4) * -BC.passo` | `maquina`/`tecla` |
| `nega()` | sempre | `emperra` | (x da `manivela`, 1, −4.3) | `latchShut` |
| `cumpre()` | sempre | `calhaAnda` | (0, 4, `TR.z`) | `chainRun` |
| `cumpre()` | junto, se `!solved` | `portinhola` | (`PH.x`, 0.5, 0) | |
| `update`, `mov` | `passou(0.98)` | `calhaAssenta` | (0, 4, `TR.z`) | `latchShut` do 0.95 (tirar) |
| `update`, `mov` | onde `frase.s = frase.p = frase.r = null` | `teclaSobe`, uma vez | (0, 1, −4.3) | |
| `update`, `pesoK` | quando `Math.floor(pesoK + 0.2)` sobe | `dente` | (`CP.x`, 2, `CP.z`) | |
| `update`, queda | `quedaT` cruza `voos[k].trechos[0].t0 - 0.14` | `garra` | `b.casa` | |
| `poeBolas` | trecho rolando (`i % 3 === 1`, não `cai`), **todo quadro** | `rola` + `b.tam` + `'cgl'[calha.vao]` | `b.m.position` | |
| `poeBolas`, batidas | cai numa calha | (`vao` 0: `chapa`; 1 ou 2: `grade`) + `b.tam` | `w.b` | a linha `panStop`/`stoneFall`/`maquina` |
| idem | último trecho, certa | `taca` + `b.tam` | `w.b` | idem |
| idem | fora da calha, `w.b.y > 0.9`, não é o último | `aro` + `b.tam` | `w.b` | idem |
| idem | o resto | `sucata` + `b.tam`; volume 0.55 se `w.pulo` | `w.b` | idem |
| `update`, trancas | `trancas[k].k` vai sair de 0 | `tranca` | (`TZ.x`, `TZ.y`, `trancas[k].z`) | |

`ambience`: manter `size` e a `fonte` da queda, e somar

```ts
quarto: { trickle: 0, trickleNear: 0, dripBase: 0.05, dripEvery: [9, 24], dripFar: 0.8, windTone: 0.6, verbLP: 6000, nearK: 1.1 },
raros: [{ som: 'c5ferro', cada: [40, 95], x: X0 + 1.4, y: 1, z: Z0 + 1.4, r: 40, v: 1.4, quando: () => !mov && (!puxada || solved) }],
```

**O que ficou fraco**
- **A tecla é o som mais baixo que o jogador provoca** (−28): três seguidas e a manivela por cima pediam pouco.
- **A bola pequena rolando** some debaixo das outras duas; ouve-se quando corre sozinha.
- **A bola certa e a errada soam diferente porque caem em lugares diferentes** (taça ou sucata), à vista. Não há som de acerto antes da porta.
- **`panStop` e `stoneFall` levavam junto o que o motor faz com eles.** Conferir, ao ligar, se o controle ainda deve tremer na batida.

## Água Parada, s6 (23/12; ligada; à espera do ouvido do Pedro)

Silêncio manda. Só há música enquanto ele lê, parado (o tema dele, no modo `mudo`); da folha solta até ele sumir, **nenhuma** (modo novo, `calado`).

| o que | como soa |
|---|---|
| `folhaCorre`, `folhaPara` | papel no ar, 4,4 s (o tempo da queda); pousa na pedra |
| `papel` | a mão pega: a folha do caderno |
| o giz dele (`voz: 'lago'` na fala) | só os toques do giz na pedra, baixos e com o eco da sala. Nenhum traço corrido: raspava |
| `escPasso` | os passos dele até a fenda, 3 dB mais altos que antes: sumiam a 10 m |
| `c5porta` (`lugar4`) | trinco, pedra que rola e encosta, 3,2 s, longe. Toma o lugar da porta de sempre, que é a Casa aceitando: aqui ninguém acertou nada. O salvamento que vinha com ela está em `engine/roomctx.ts` |
| `c5gota` (`lugar4`) | uma gota funda, a cada 20 a 48 s, atrás da parede do norte |

- **A gota só cai depois que a porta abriu.** O roteiro (`textos.md` §7.2) diz «nem um som de água» enquanto ele está lá, e uma gota no lago abriria um anel que não se vê.
- **O anel de pó na água é mudo.**
- **Se a queda da folha (4,4 s) ou a porta (3,2 s) mudarem, refazer.**
- **Medido** (momentâneo, LUFS): folha no ar −29, papel −31, giz −32, passo dele −35, porta −24, gota −33 (na sala, até 2 dB mais). O ambiente fica em −38 a −41, uns 4 dB abaixo das salas 1 e 2.

**O que ficou fraco**
- **A gota e os passos dele** podem sumir no celular em lugar barulhento.
- **A porta é quase toda grave** (59% abaixo de 150 Hz): no alto-falante do celular fica o trinco e um resto da pedra.

> Os quatro arquivos novos (`c5_ferro`, `c5_bola`, `c5_rola`, `c5_folha`; 94 KB) são a 26ª leva, sem download novo. `AUDIO_VERSION` subiu para 31; **o cache de `public/sw.js` ainda precisa subir**.

