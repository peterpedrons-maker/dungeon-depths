# abre os capítulos 5, 6 e 7 ao público. Uso: python3 abre.py <pasta do jogo>
import sys,re
R=sys.argv[1]
def ed(p,prs):
    s=open(f'{R}/{p}',encoding='utf-8').read()
    for a,b in prs:
        n=s.count(a)
        assert n==1,(p,n,a[:80])
        s=s.replace(a,b)
    open(f'{R}/{p}','w',encoding='utf-8').write(s)
ed('src/scene/plan.ts',[
 ("""// O CAPÍTULO 5 (a planta aprovada pelo Pedro em 23/12, docs/cap5/planta.md): EM FEITURA, só com ?cap5=1. As salas dele entram na metade B, depois da
// s17 do capítulo 4; entra-se pelo portão do cais, em «Os Que Ficaram»
export const CAP5 = DEMO ? false : CAP4 && (Q.get('cap5') === '1' || Q.get('cap6') === '1' || Q.get('cap7') === '1');""",
  """// OS CAPÍTULOS 5, 6 E 7: PUBLICADOS desde 26/12 (pedido do Pedro: «vai fazendo tudo até ficar pronto»; DESIGN.md §308): são o padrão, sem chave na URL
// (`?cap5=1`, `?cap6=1` e `?cap7=1` continuam valendo e não mudam nada). Só para teste, `?cap5=0`, `?cap6=0` e `?cap7=0` voltam ao jogo que acaba no
// capítulo anterior, com a tela «Continua no capítulo...» dele.
// O 5 (docs/cap5/planta.md): as salas entram na metade B, depois da s17 do capítulo 4; entra-se pelo portão do cais, em «Os Que Ficaram»
export const CAP5 = DEMO ? false : CAP4 && Q.get('cap5') !== '0';"""),
 ("""// O CAPÍTULO 6 (a planta aprovada pelo Pedro em 24/12, docs/cap6/planta.md): EM FEITURA, só com ?cap6=1, que liga também o 5. Entra-se pelo portão
// PEQUENO, no fundo do abismo (rooms/c5abismo.ts)
export const CAP6 = DEMO ? false : CAP5 && (Q.get('cap6') === '1' || Q.get('cap7') === '1');
// O CAPÍTULO 7 (docs/cap7/planta.md, 26/12): EM FEITURA, só com ?cap7=1, que liga também o 5 e o 6. Entra-se pela porta da luz, na última sala do 6
export const CAP7 = DEMO ? false : CAP6 && Q.get('cap7') === '1';""",
  """// O 6 (docs/cap6/planta.md): entra-se pelo portão PEQUENO, no fundo do abismo (rooms/c5abismo.ts)
export const CAP6 = DEMO ? false : CAP5 && Q.get('cap6') !== '0';
// O 7 (docs/cap7/planta.md): entra-se pela porta da luz, na última sala do 6
export const CAP7 = DEMO ? false : CAP6 && Q.get('cap7') !== '0';"""),
])
# os testes que comparam com o jogo de antes, ou que só querem as salas de um capítulo
ed('tools/verify_colisao.mjs',[("${CAP5 || VOLTA5 ? '&cap5=1' : ''}${CAP6 ? '&cap6=1' : ''}${CAP7 ? '&cap7=1' : ''}${VOLTA6 ? '&cap6=1&ir=arquivo6' : ESCADA3 ? '&cap6=1&ir=escada3' : ''}",
  "${CAP5 || VOLTA5 || VOLTA6 || ESCADA3 ? '' : '&cap5=0'}${CAP6 || VOLTA6 || ESCADA3 ? '' : '&cap6=0'}${CAP7 ? '' : '&cap7=0'}${VOLTA6 ? '&ir=arquivo6' : ESCADA3 ? '&ir=escada3' : ''}")])
ed('tools/verify_c5_gema4_jogo.mjs',[("${chave ? 'cap5=1&' : ''}","${chave ? '' : 'cap5=0&'}")])
ed('tools/verify_c6_gema4_jogo.mjs',[("await tira('ir=oarquivoalto&', skip)","await tira('cap6=0&ir=oarquivoalto&', skip)")])
ed('tools/bake_mapa.mjs',[("'&cap5=1' : ''","'&cap5=1' : ''")])
s=open(f'{R}/tools/verify_c6_jogo.mjs',encoding='utf-8').read()
s=s.replace("[['cap5=1&ir=abismo', false,","[['cap6=0&ir=abismo', false,").replace("'conto4'], 'cap5=1')","'conto4'], 'cap6=0')").replace("'cidade6'], 'cap5=1')","'cidade6'], 'cap6=0')")
s=s.replace("abre('cap6=1&ir=vintepassos', 'Vinte Passos')","abre('cap7=0&ir=vintepassos', 'Vinte Passos')")
open(f'{R}/tools/verify_c6_jogo.mjs','w',encoding='utf-8').write(s)
# (a metade de baixo passa a ter as salas dos quatro capítulos)
ed('tools/verify_orcamento.mjs',[("conta(4, 'salas montadas', metades[1].salas.length, 17);","conta(4, 'salas montadas na metade de baixo (17 do 4, 16 do 5, 15 do 6, 3 do 7)', metades[1].salas.length, 17 + 16 + 15 + 3);")])
# (a tela «continua» no alto do elevador só existe sem o capítulo 6)
ed('tools/verify_c5_salvo.mjs',[("${URL0}?cap5=1&titulo=0","${URL0}?cap6=0&titulo=0")])
