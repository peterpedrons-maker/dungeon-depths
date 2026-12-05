# Trabalho pausado (30/11)

O Pedro pediu para parar as salas e cuidar do desempenho primeiro (DESIGN.md §144). O que três agentes estavam fazendo ficou guardado aqui,
fora do jogo, para não se perder:

- **a arte da s15, A Balança que Fala** (cenógrafo; `c2cestos.ts`, `pesoCestos.ts`, DESIGN §142.6);
- **a s16, O Fio Pesado** (enigmista; `rooms/c2fiopesado.ts`, `verify_c2_fio_pesado.mjs`, `firegrid.ts` com o tempo por canaleta, a planta, os nomes,
  DESIGN §143): o tempo do fogo como ferramenta; o verificador passava quando foi pausada, mas a sala não tinha sido testada de ponta a ponta;
- **a C8 nova** (enigmista; `c8.ts`, `c2mirante.ts`, `verify_c2_constelacoes.mjs`): refeita com ideia própria e secreta, a pedido do Pedro;
  estava pela metade (o verificador novo ainda sendo escrito).

**05/12:** a arte da s15 voltou ao jogo (DESIGN.md §142.6), portada à mão sobre o código de hoje. O patch ainda a contém: ao trazer a s16 e
a C8, pular os trechos de `c2cestos.ts`, `pesoCestos.ts` e a linha da s15 em `roomnames.ts` (já aplicados).

**05/12 (2):** a s16 voltou ao jogo (DESIGN.md §143.6): `c2fiopesado.ts`, `firegrid.ts`, a planta, os autos, o nome, o `PUZZLES.md`, a ficha e os
verificadores. **No patch, só falta a C8 nova** (`c8.ts`, `c2mirante.ts`, `verify_c2_constelacoes.mjs`), que espera a decisão do Pedro; ao trazê-la,
pular também os trechos da s16 (já aplicados) e o do `DESIGN.md` (o §143 já está lá; o §144 do patch, o da C8, terá de ganhar outro número: o §144
de hoje é o congelamento da gema).

## Para retomar
```
git apply apps/sentenca/docs/pausado/cap2-s15arte-s16-c8.patch
```
(a partir do commit em que o patch foi guardado; se não aplicar limpo, `git apply --3way`). Depois: rodar tsc, o build, todos os `tools/verify_*.mjs`
e a colisão das salas 36, 40 e 41, terminar a C8 com o enigmista e conferir a s16 no navegador antes de commitar. Apagar esta pasta quando o
trabalho voltar ao jogo.
