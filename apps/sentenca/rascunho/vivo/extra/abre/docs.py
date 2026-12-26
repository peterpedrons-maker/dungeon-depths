# documentos da abertura dos capítulos 5 a 7. Uso: python3 docs.py <pasta do repositório> <versão>
import sys
R,V=sys.argv[1],sys.argv[2]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:80]); s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
ed('CLAUDE.md',[
 ("  Capítulos 1, 2, 3 e 4 publicados (","  O jogo inteiro publicado, os 7 capítulos e os quatro finais ("),
 ("`?cap4=0` volta ao jogo que acaba no 3; as duas só para teste)","`?cap4=0` volta ao jogo que acaba no 3; o 5, o 6 e o 7 desde 26/12, `DESIGN.md` §308, `?cap5=0`, `?cap6=0` e `?cap7=0`; todas só para teste)"),
])
ed('apps/sentenca/ROTEIRO.md',[
 ("**completo, atrás de `?cap5=1`** (`DESIGN.md` §§281–293)",f"**PUBLICADO (26/12, {V}; `DESIGN.md` §308)**, sem chave na URL; o capítulo: §§281–293"),
 ("**completo, atrás de `?cap6=1`** (`DESIGN.md` §§294–304 e §311)",f"**PUBLICADO (26/12, {V}; §308)**; o capítulo: §§294–304 e §311"),
 ("**completo, atrás de `?cap7=1`** (§§305–315)",f"**PUBLICADO (26/12, {V}; §308)**; o capítulo e os finais: §§305–315"),
 ("Falta o `bake_mapa`, ao abrir o capítulo 6.","O mapa do caderno já os mostra (o `bake_mapa` da abertura)."),
])
p=f'{R}/apps/sentenca/ROTEIRO.md'; s=open(p,encoding='utf-8').read()
i=s.index('Última atualização:'); j=s.index('\n',i)
s=s[:i]+f"Última atualização: 26/12 ({V}: **o jogo inteiro aberto ao público**, os 7 capítulos e os quatro finais, sem chave na URL; `DESIGN.md` §308)."+s[j:]
open(p,'w',encoding='utf-8').write(s)
ed('apps/sentenca/docs/VISAO_GERAL.md',[
 ("Enquanto não abrem ao público, os três ficam atrás de `?cap5=1`, `?cap6=1` e `?cap7=1`.",f"Abertos ao público em 26/12 ({V}, §308); só para teste, `?cap5=0`, `?cap6=0` e `?cap7=0` voltam ao jogo que acaba no capítulo anterior."),
])
p=f'{R}/apps/sentenca/DESIGN.md'; s=open(p,encoding='utf-8').read()
m='## 309. «Gravar»'; assert s.count(m)==1
s=s.replace(m,f"""## 308. Os capítulos 5, 6 e 7 abertos ao público (26/12, {V})

O Pedro pediu para ir «fazendo tudo até ficar pronto», sem parar para pedir autorização. O jogo vai agora do acordar no Poço aos quatro finais sem chave na URL.

- **As chaves** (`src/scene/plan.ts`): `CAP5`, `CAP6` e `CAP7` são o padrão. Só para teste, `?cap5=0`, `?cap6=0` e `?cap7=0` voltam ao jogo que acaba no capítulo anterior, com a tela «Continua no capítulo...». A demo da
  Vercel não muda. Os links antigos com `=1` continuam valendo.
- **Quem já tinha acabado o capítulo 4** segue de onde parou: o portão do cais abre com a face do Deslizar, que o altar do 4 já deu.
- **O mapa do caderno** (`tools/bake_mapa.mjs`): 112 salas (61 na metade de cima, 51 na de baixo) e os 21 furos. Das salas que já lá estavam nenhuma saiu do lugar.
- **A conta** (`tools/verify_orcamento.mjs`): as 21 gemas, os 21 furos, as folhas, as perguntas, as aparições do Escrivão e as cinco histórias do Contador, sem nada por fazer.
- **Por testar:** num celular de verdade; e alguém jogar o jogo todo, do começo ao fim.

"""+m)
open(p,'w',encoding='utf-8').write(s)
print('ok')
