import re
def le(p): return open(p,encoding='utf-8').read()
def esc(p,s): open(p,'w',encoding='utf-8').write(s)
def r(p,a,b,n=1):
    s=le(p); assert s.count(a)==n,(p,a[:80],s.count(a)); esc(p,s.replace(a,b))
r('src/scene/engine/save.ts',"!cx.trocando() && !cx.viajando() && cx.mode === 'play' &&","cx.mode === 'play' && !cx.trocando() && !cx.viajando() &&")
p='src/story/conquistas.ts'
r(p,"const KEY = 'mdd-conquistas-v1';","const KEY = 'mdd-conquistas-v1';\nexport const CHAVE_CONQUISTAS = KEY;")
r(p,"  // o aviso desta já apareceu\n","""  // outra janela do jogo gravou (story/duasabas.ts): o que ela ganhou vale aqui
  rele() {
    G = le();
    mostra();
  },
  // o aviso desta já apareceu
""")
# filmes: o soltar da tecla chega ao motor; pré-carga
r('src/ui/conto/FilmeScreen.tsx',"    const ku = (e: KeyboardEvent) => st.current.p !== 'fim' && e.stopImmediatePropagation();\n","")
r('src/ui/conto/FilmeScreen.tsx',"    window.addEventListener('keyup', ku, true);\n","    // (o soltar da tecla passa: quem chegou a andar e soltou durante a história voltava a andar sozinho no fim)\n")
r('src/ui/conto/FilmeScreen.tsx',"      window.removeEventListener('keyup', ku, true);\n","")
p='src/App.tsx'
r(p,"const FilmeScreen = lazy(() => import('./ui/conto/FilmeScreen'));","const pegaFilme = () => import('./ui/conto/FilmeScreen');\nconst pegaFinal = () => import('./ui/final/FinalScreen');\nconst FilmeScreen = lazy(pegaFilme);")
r(p,"const FinalScreen = lazy(() => import('./ui/final/FinalScreen'));","const FinalScreen = lazy(pegaFinal);")
r(p,"  const inMenu = uis.menu !== null;\n","""  const inMenu = uis.menu !== null;
  // (28/12) duas janelas no mesmo espaço (story/duasabas.ts), e as telas que chegam à parte (os filmes, os créditos) buscadas com calma, já no jogo: na hora
  // delas a rede pode ter caído, ou o jogo publicado pode já ser outro
  useEffect(vigiaOutraJanela, []);
  useEffect(() => {
    if (inMenu || DEMO) return;
    const t = window.setTimeout(() => void Promise.allSettled([pegaFilme(), pegaFinal()]), 20000);
    return () => window.clearTimeout(t);
  }, [inMenu]);
""")
r(p,"import { ConquistaAviso } from './ui/Conquistas';\n","import { ConquistaAviso } from './ui/Conquistas';\nimport { Quebrou } from './ui/Quebrou';\nimport { vigiaOutraJanela } from './story/duasabas';\n")
# as teclas de verdade nas dicas
r(p,"  hintPc1: T('WASD anda · clique arremessa · G posiciona', 'WASD moves · click throws · G places', 'WASD mueve · clic lanza · G coloca'),","  // (as teclas são as que o jogador escolheu: {W} as de andar, {R} correr, {G} posicionar, {E} agir, {J} o caderno)\n  hintPc1: T('{W} anda · clique arremessa · {G} posiciona', '{W} moves · click throws · {G} places', '{W} mueve · clic arroja · {G} coloca'),")
r(p,"  hintPc2: T('1-6 trocam a face · E age · J caderno', '1-6 change the face · E acts · J notebook', '1-6 cambian la cara · E actúa · J cuaderno'),","  hintPc2: T('1-6 trocam a face · {E} age · {J} caderno', '1-6 change the face · {E} acts · {J} notebook', '1-6 cambian la cara · {E} actúa · {J} cuaderno'),")
r(p,"  hintPc2One: T('E age · J caderno', 'E acts · J notebook', 'E actúa · J cuaderno'),","  hintPc2One: T('{E} age · {J} caderno', '{E} acts · {J} notebook', '{E} actúa · {J} cuaderno'),")
r(p,"  clickHelp: T('WASD anda · Shift corre · mouse olha · Esc solta o mouse', 'WASD moves · Shift runs · mouse looks · Esc frees the mouse', 'WASD mueve · Shift corre · ratón mira · Esc suelta el ratón'),","  clickHelp: T('{W} anda · {R} corre · mouse olha · Esc solta o mouse', '{W} moves · {R} runs · mouse looks · Esc frees the mouse', '{W} mueve · {R} corre · ratón mira · Esc suelta el ratón'),")
r(p,"{tx(A.hintPc1)}","{teclas(A.hintPc1)}")
r(p,"{tx(oneFace ? A.hintPc2One : A.hintPc2)}","{teclas(oneFace ? A.hintPc2One : A.hintPc2)}")
r(p,"{tx(A.clickHelp)}","{teclas(A.clickHelp)}")
r(p,"// (§222) uma linha de dica com os botões do controle","""// uma dica com as teclas do jogador no lugar (as de andar juntas, «WASD», quando são letras)
const teclas = (t: Tx) => {
  const k = configStore.get().keys;
  const andar = [k.frente, k.esquerda, k.tras, k.direita].map(keyName);
  const V: Record<string, string> = { W: andar.join(andar.every((x) => x.length === 1) ? '' : ' '), R: keyName(k.correr), G: keyName(k.posicionar), E: keyName(k.agir), J: keyName(k.diario) };
  return tx(t).replace(/\\{(\\w)\\}/g, (_, x: string) => V[x] ?? x);
};

// (§222) uma linha de dica com os botões do controle""")
# o verbo do dado em espanhol
r(p,"'botones: lanzar, colocar, girar'","'botones: arrojar, colocar, girar'")
r(p,"'botones: lanzar, colocar'","'botones: arrojar, colocar'")
r(p,"'Lanzar el dado'","'Arrojar el dado'")
r(p,"'LANZAR'","'ARROJAR'")
r(p,"T('arremessar', 'throw', 'lanzar')","T('arremessar', 'throw', 'arrojar')")
# conversas
p='src/story/conversas.ts'
s=le(p)
a=s.index("  {\n    id: 'vestibulo',"); b=s.index("  {\n    id: 'tribunal',")
s=s[:a]+s[b:]
s=s.replace("""ajudar', 'eu', 'perg']] }, // o dado no chão
""","""ajudar', 'eu', 'perg']] }, // o dado no chão
      { id: 'vest-a', falas: [['voce', 'condenado', 'boato'], ['eu', 'ajudar', 'voce'], ['acender', 'brasa']] }, // (o dado já na mão, ainda no Poço)
      { id: 'vest-b', falas: [['voce', 'acender', 'conf'], ['eu', 'sentir', 'alegria']] },
""",1)
esc(p,s)
# o caderno: os Textos, vazios para sempre, saem
p='src/book/pages.ts'
r(p,"const textsN = Math.max(1, d.texts.length);","const textsN = d.texts.length; // (28/12: sem texto nenhum não há seção; o jogo pôs tudo nas folhas dela, nos Autos e nas Conversas)")
r(p,"        [tx(P.texts), `${d.texts.length}`, lay.textsAt, 2],\n","        ...(lay.textsN ? ([[tx(P.texts), `${d.texts.length}`, lay.textsAt, 2]] as [string, string, number, number][]) : []),\n")
p='src/book/book3d.ts'
r(p,"['dela', 'simbolos', 'faces', 'textos', 'mapa', 'notas', 'gemas'];","['dela', 'simbolos', 'faces', 'mapa', 'notas', 'gemas'];")
r('docs/CONQUISTAS.md',"46 folhas","47 folhas",1) if '46 folhas' in le('docs/CONQUISTAS.md') else None
