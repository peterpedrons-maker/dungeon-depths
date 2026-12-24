f='/home/user/dungeon-depths/apps/sentenca/docs/cap6/som.md'; s=open(f).read()
a='## 10. Em aberto'; assert s.count(a)==1
novo='''## 10. Salas 3 e 4 (24/12; falta o ouvido do Pedro)
As seções 1 a 9 já estão aprovadas. Estas duas salas não têm arquivo novo: tudo sai das gravações que o jogo já tem (`audioCap6.ts`).

**Só um pedaço da frase** (`somePedaco`, `voltaPedaco`; o `Riscavel` diz `pedaco: true`). O cravar é o de sempre. Depois dele, em vez de a coisa ser cortada no silêncio, solta uma lasca:
a mesma gravação do «deixa de ser», com pouco mais que o dobro da altura e metade do tempo, e três fios de pó que escorrem por 1 s, com o desenho. A volta é um encaixe curto, um toque só.

**Sala 3, «Bico Calado»**
- **A lousa:** as quatro peças correm no mesmo trilho (0,23 s por parada) e cada uma para com a sua matéria. A mesa é madeira grossa; a chave, um toque de ferro pequeno; o giz encosta seco,
  sem riscar; o sino é um baque surdo de metal, sem badalar. Vão no mesmo volume (3 LUFS entre a mais alta e a mais baixa), em qualquer casa.
- **O dado largado** numa das três salinhas assenta com um toque grave, igual nas três.
- **Os relevos de SEM e FORA:** pedra pequena que corre e encosta. Na recusa mudam calados.
- **O lugar:** ar parado; dentro das salinhas ele cai mais 6 dB e a reverberação quase some. «Meus ouvidos zumbem»: só dentro delas, a cada 35 a 80 s, um fio de vidro de 4 s, quase
  no limite de se ouvir (`c6ouvido`). Não é um laço.

**Sala 4, «Quarto de Hóspedes»**
- **O lugar** é o mais calado do capítulo. Os passos têm um rabo de eco que desce até o silêncio em uns 3 s.
- **O dado na tábua** é o CONFIRMADO de sempre, igual em todas as linhas, com a cauda da câmara por cima.
- **Antes do pensamento** o ambiente cai: quando o dado bate (o pensamento vem 1,2 s depois), ou 1 s antes, para quem só olha. Nada toca com ele. Quem sai da sala e pensa na saída não tem essa queda.

| som | LUFS | som | LUFS |
|---|---|---|---|
| só um pedaço some / a frase inteira some | -32 / -30 | mesa / chave / giz / sino | -26 / -29 / -29 / -26 |
| o pedaço volta / a frase volta | VP / -29 | o dado assenta | -31 |
| relevos | -35 | o fio do ouvido | -48 |

O ar parado, já assentado (LUFS médio): a s3 -56, dentro de uma salinha -62, a s4 -69.

**O que pode estar fraco:** o fio do ouvido some no celular e com barulho em volta; o pó do pedaço também é baixo. O dado que assenta é grave, e no celular fica fraco.

## 11. Em aberto'''
import re,subprocess
r=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/claude-0/s/744101831698/scratchpad/c6som/t/ofx/voltaPedaco.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
m=max(float(v) for v in re.findall(r' M:\s*(-?[\d.]+)',r)); print(m)
s=s.replace(a,novo.replace('VP','%.0f'%m)); open(f,'w').write(s)
