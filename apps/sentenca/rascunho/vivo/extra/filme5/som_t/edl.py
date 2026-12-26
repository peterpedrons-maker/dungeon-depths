exec(open('/tmp/claude-0/s/744101831698/scratchpad/ed.py').read())
R='/home/user/dungeon-depths/apps/sentenca/'
S={1:"[0, 'c5g1'], [0, 'c5ar'], [0.25, 'c5po'], [2.35, 'c5respira'], [2.45, 'c5treme'], [4.45, 'c5calca']",
2:"[0, 'c5g2'], [0.95, 'c5pe'], [1.75, 'c5linha'], [3.57, 'c5pe']",
3:"[0, 'c5g3'], [0, 'c5rola'], [0.42, 'c5banco'], [1.02, 'c5banco'], [1.58, 'c5banco'], [1.95, 'c5chega'], [3.7, 'c5baixa'], [4.02, 'c5toc'], [4.38, 'c5toc']",
4:"[0, 'c5g4'], [0, 'c5puxap'], [0.62, 'c5ergue'], [1.42, 'c5veste'], [2.95, 'c5apanha'], [3.92, 'c5prende'], [4.72, 'c5agarra']",
5:"[0, 'c5g5'], [0.3, 'c5sobe'], [3.15, 'c5fio'], [3.72, 'c5capuz']",
6:"[0, 'c5g6'], [0, 'c5passam'], [3.55, 'c5para'], [4.95, 'c5aconchega'], [5.35, 'c5segue']",
7:"[0, 'c5g7'], [0.2, 'c5luz'], [1.1, 'c5luz'], [2.2, 'c5vazia'], [3.25, 'c5fio'], [4.0, 'c5bota'], [4.45, 'c5bota2']",
8:"[0, 'c5g8'], [0.42, 'c5botas'], [2.95, 'c5braco'], [3.6, 'c5toque'], [3.95, 'c5cala']",
9:"[0, 'c5g9'], [0.3, 'c5vira'], [1.15, 'c5braco'], [1.75, 'c5passag'], [2.25, 'c5escorre9'], [3.72, 'c5assentap'], [4.4, 'c5risca9']",
10:"[0, 'c5g10'], [0.25, 'c5mao'], [0.62, 'c5mao'], [0.85, 'c5ri'], [1.62, 'c5pousa'], [1.95, 'c5frio'], [2.35, 'c5pontos']",
11:"[0, 'c5g11'], [0.02, 'c5tamancos'], [1.68, 'c5pulo'], [2.08, 'c5cai'], [2.42, 'c5barra'], [2.66, 'c5barra'], [2.7, 'c5solta'], [3.05, 'c5passag'], [3.21, 'c5trouxa'], [3.22, 'c5escorre11'], [3.7, 'c5emcima'], [4.1, 'c5arrasta'], [4.98, 'c5sobeb'], [5.12, 'c5risca11']",
12:"[0, 'c5g12'], [0, 'c5pesado'], [0.55, 'c5toque'], [0.8, 'c5cala'], [1.12, 'c5passag'], [1.18, 'c5escorre12'], [1.58, 'c5assentap'], [1.86, 'c5desce'], [2.1, 'c5risca12']",
13:"[0, 'c5g13'], [1.15, 'c5recua']",
14:"[0, 'c5g14'], [0, 'c5sombra'], [6.3, 'c5fica']"}
P=R+'src/ui/conto/filme5.ts'
import re
s=open(P,encoding='utf8').read()
for k,v in S.items():
    s,n=re.subn(r"(  \{ nr: %d, [^\n]*?)( \},)"%k,lambda m:m.group(1)+", sons: [%s]"%v+m.group(2),s,count=1); assert n==1,k
open(P,'w',encoding='utf8').write(s)
ed(R+'src/scene/musicConto.ts',[("    case 'c5cala':\n      return cala;","    case 'c5cala':\n    case 'c5solta':\n      return cala;")])
ed(R+'src/scene/audio.ts',[
("t, sala, lado, cl * br, L + 0.05, [0.7, 0.15, 0.95, 0.4][i % 4]);","t, sala, lado, cl * br, L * 1.12 + 0.06, [0.7, 0.15, 0.95, 0.4][i % 4]);"),
("    this.proGizTick(c.giz, now);\n  }\n","""    if (this.contoN === 5) {
      // (a 5ª história abre sem música nenhuma: quatro toques secos, um por risco do banco, no giz macio dela)
      const on = !!c.giz?.on;
      if (on && !this.gizLigado5) {
        this.sample('chalk1', 0.3, 0.8, 0, 0.3, 0, 2900, 0.3, 0.11, false, true);
        this.sample('pro_giz', 0.26, 0.72, 0.01, 0.3, 0, 1700, 0.7, 0.2, false, true);
      }
      this.gizLigado5 = on;
      return;
    }
    this.proGizTick(c.giz, now);
  }
  private gizLigado5 = false;
"""),
])
C=R+'tools/conto_audio.mjs'
ed(C,[
("(ou, com HISTORIA=2, 3 ou 4, a outra)","(ou, com HISTORIA=2, 3, 4 ou 5, a outra)"),
("const H = process.env.HISTORIA === '4'","const H = process.env.HISTORIA === '5' ? 5 : process.env.HISTORIA === '4'"),
("  const P = await import('/src/ui/conto/prologovivo.ts');\n","  const P = await import('/src/ui/conto/prologovivo.ts');\n  // (a 5ª ainda não está ligada ao jogo: vem do arquivo dela. O filme gravado abre em 3 s, e a parede volta 3 s antes do fim, com a última nota)\n  const cinco = H === 5 ? (await import('/src/ui/conto/filme5.ts')).FILME5 : null;\n  if (cinco) C.CONTOS[5] = cinco;\n  const ABRE = cinco ? 3 : 5.5;\n  const GIZ0 = cinco ? 0 : 1.4;\n"),
("    const T0 = pro ? 1 : 1 + 5.5;","    const T0 = pro ? 1 : 1 + ABRE;"),
("for (let t = 0; t < 5.5; t += 1 / 24) ops.push([1 + t, 'proCena', { fogo: t < 0.6 ? [0, 0] : [1, 1], vento: 0, giz: giz(t - 1.4) }]);","for (let t = 0; t < ABRE; t += 1 / 24) ops.push([1 + t, 'proCena', { fogo: t < 0.6 || cinco ? [0, 0] : [1, 1], vento: 0, giz: giz(t - GIZ0) }]);"),
("fogo: u < 4 && variante !== 'filme' ? [1, 1] : [0, 0]","fogo: u < 4 && variante !== 'filme' ? [1, 1] : cinco && u < 4 ? [0.001, 0.001] : [0, 0]"),
])
