R='/home/user/dungeon-depths/apps/sentenca/'
f=R+'docs/cap6/som.md'; s=open(f).read()
a='## 11. Em aberto'; assert s.count(a)==1
s=s.replace(a,'''## 11. A 4ª história do Contador, «Perguntar Não Ofende» (24/12; falta o ouvido do Pedro)
Da família das três primeiras: a mesma orquestra gravada, a mesma sala, e cada som de plano é uma deixa (nenhum relógio próprio). A música está em `src/scene/musicConto.ts`
(`historia4`), os efeitos em `audio.ts` (`contoFx`, os `c4…`). O roteiro: `historia4.md`.

**A frase** (`J`) são seis notas de quem se faz de inocente, que descem e param no SI, um degrau acima do LÁ, onde ela acaba. O degrau é o ponto da parede:

| plano | a nota | o grave | como soa |
|---|---|---|---|
| 2 (2,4 s) | si → lá | desce com ela, mi → lá | acabou, e é uma piada |
| 7 (1,4 s) | o si se parte em si bemol, à esquerda, e dó, à direita | nenhum | os dois pontos |
| 9 (1,8 s) | nenhuma | entra num si bemol: o chão mudou | outra mão |
| 12 (4,6 s) | si bemol → lá | fica no si bemol | acabou, e está errado |
| 14 (5,0 s) | si bemol → lá | desce enfim, si bemol → lá | acabou de verdade, em Lá menor |

| ato | planos | o que se ouve |
|---|---|---|
| 0 | 1 a 3 | a rua de dia, em Lá maior. O pé dela bate no contratempo, no passo do desenho (0,668 s). O livro escorrega no fagote, meio-tom a meio-tom, e um jeito de anca o põe no lugar. No 3, a frase recomeça e o livro no chão a corta; o fagote confessa em duas notas; ela ri, ele ri, e saem lendo em duas vozes |
| 1 | 4 a 6 | a mesma frase, mais de duas vezes mais lenta, uma voz por fila que chega. Quando as cabeças param no alto, só o si, que morre sozinho. A cidade puxa o ar e o segura; aos 5,2 s, um dado posto na pedra; no plano 6, nada |
| 2 | 7 a 9 | os dois pontos; as cabeças que se viram; vento, uma folha, um fio de pó; o grave de pedra |
| 3 | 10 e 11 | por cima dele, a frase do começo, no passo de quem vem contente; os calcanhares a cortam no degrau |
| 4 | 12 e 13 | três toques na laje e silêncio; o cinzel, uma vez; depois a frase desfeita, seis notas cada vez mais longe uma da outra |
| 5 | 14 | a harpa sozinha, com um fio daquele grave; aos 5,0 s, o acorde |

**A lista dos sons, para os planos (`sons` na `LISTA4`, `contosvivos.ts`):**

| plano | ato | sons |
|---|---|---|
| 1 | 0 | `[[0, 'c4rua'], [1.45, 'c4escapa']]` |
| 2 | 0 | `[[0, 'c4rola'], [1.2, 'c4quina'], [2.4, 'c4cai']]` |
| 3 | 0 | `[[1.62, 'c4livro'], [2.05, 'c4ri'], [3.05, 'c4leem']]` |
| 4 | 1 | `[[0.4, 'c4chegam'], [1.5, 'c4glifo'], [1.8, 'c4glifo'], [2.15, 'c4glifo'], [3.34, 'c4glifo']]` |
| 5 | 1 | `[[1.0, 'c4puxa'], [1.8, 'c4alto'], [5.2, 'c4posto']]` |
| 6 | 1 | nenhum |
| 7 | 2 | `[[1.4, 'c4parte'], [3.2, 'c4viram']]` |
| 8 | 2 | `[[0, 'c4vento'], [1.3, 'c4folha'], [3.4, 'c4fio'], [4.2, 'c4atras']]` |
| 9 | 2 | `[[1.8, 'c4voce'], [3.78, 'c4junta']]` |
| 10 | 3 | `[[1.4, 'c4recuam'], [3.6, 'c4vem']]` |
| 11 | 3 | `[[1.0, 'c4pousa']]` |
| 12 | 4 | `[[0.8, 'c4toca'], [1.28, 'c4toca'], [1.76, 'c4toca'], [4.4, 'c4degrau']]` |
| 13 | 4 | `[[0.55, 'c4po'], [2.42, 'c4manta'], [2.85, 'c4alivio'], [3.35, 'c4vao']]` |
| 14 | 5 | `[[0.62, 'c4dobra'], [2.4, 'c4olha'], [2.95, 'c4foge'], [5.0, 'c4fim']]` |

- Os tempos dos planos 1 a 6, 9 e 11 a 14 são os do desenho (`T1P`…`T14P`); os do 7, 8 e 10, ainda sem desenho, são os do roteiro. **No 10, `c4vem` tem de vir de 3,2 a 3,9 s:** a frase leva
  3,1 s até o degrau, e os calcanhares a cortam no 11.
- `c4junta` vem 0,42 s antes de os pontos se juntarem, e `c4degrau` 0,2 s antes de o ponto pousar: o som cai no instante certo.
- **Só efeito** (tirar não mexe na música): `c4rua`, `c4ri`, `c4leem`, `c4chegam`, `c4glifo`, `c4puxa`, `c4posto`, `c4folha`, `c4fio`, `c4atras`, `c4toca`, `c4manta`, `c4alivio`, `c4vao`,
  `c4dobra`, `c4foge`. Os outros carregam um trecho da partitura.
- **O fagote** só entra neste filme (`instDoConto`); os outros três usam a lista de sempre.
- A parede de abertura usa o giz de sempre, que segue o traço; a música põe ali só o si, sozinho.

**Medido** (`HISTORIA=4 node tools/conto_audio.mjs <saida> musica,efeitos,tudo`):

| | música | efeitos | juntos | pico |
|---|---|---|---|---|
| história 4 | −27,1 | −39,1 | −27,1 | −8,1 dB |
| as outras três | −26,7 a −27,2 | −35,7 a −39,7 | −26,4 a −27,0 | |

- **O final:** desce no máximo 2,0 dB a cada 0,25 s até −50 dB, sem degrau, e some uns 7 s depois do fim do filme.
- **Os silêncios:** nenhuma nota dos 22,3 aos 32,9 s; o si acaba perto dos 26 s. No plano 8, só vento, folha e pó.
- **Os filmes antigos e o prólogo saem iguais:** diferença máxima de 1 em 32 768 (as histórias 1 e 2 e o prólogo inteiros; da 3, a música).
- Planos 30 % mais longos, 20 % mais curtos, pulados, o último pulado e Esc: a música nunca fica sem fim.

**O arquivo:** `juiz_gente.mp3` (59 KB), 33ª leva de `tools/build_audio.py`; nada novo para baixar.

**O que pode estar fraco**
- **O grave dos planos 9 a 11** quase some no celular; ficam o toque e a frase, e o erro do plano 12 depende também dele (por isso a trompa, o violoncelo e as vozes o dobram mais acima).
- **A respiração** vem de uma pessoa só, em várias alturas: pode soar mais a sopro que a multidão.
- **O riso dele** é de uma gravação antiga, abafada.
- **O silêncio dos planos 5 e 6** é total: quem estiver sem fone pode achar que o som falhou. É o que o roteiro pede.

## 12. Em aberto''')
open(f,'w').write(s)
f=R+'public/audio/CREDITS.txt'; s=open(f).read()
i=s.index('    c6_portao.mp3 (o portão PEQUENO do abismo)'); j=s.index('\n',i)+1
s=s[:j]+'''  - 33ª leva (24/12), a 4ª história do Contador, «Perguntar Não Ofende» (docs/cap6/som.md): nada novo para baixar, só gravações dos pacotes CC0 acima.
    juiz_gente.mp3: a cidade que puxa o ar e o solta (Breathing Tired, de mikeask, em várias alturas), o livro no chão (RPG Sounds, da Kenney), o riso dela
    (Group giggling, de Nocturnal_Vanguard / AuraVoice), o dele (Do you remember laughter?, de Supergeek) e a folha na rua (papel do 100 CC0 SFX, de
    rubberduck). A música: os instrumentos do FluidR3_GM.
'''+s[j:]
open(f,'w').write(s)
