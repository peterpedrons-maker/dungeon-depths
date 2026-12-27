import re
S='/tmp/claude-0/s/744101831698/scratchpad/'
p='/home/user/dungeon-depths/apps/sentenca/tools/conquistas_icones.mjs'
s=open(p).read(); o=open(S+'s25/op2.js').read()
def bl(nome):
    i=o.index('  '+nome+'(a'); j=o.index('\n  },\n',i)+5
    t=o[i:j].rstrip(',')
    return '\n'.join(l[2:] if l.startswith('  ') else l for l in t.split('\n'))
eco='function eco'+bl('_eco')[4:]
def r(a,b):
    global eco
    assert a in eco,a
    eco=eco.replace(a,b)
r(", ouro = 1, corpo = 0 }"," }")
r("  const [c0, s0] = [Math.cos(corpo), Math.sin(corpo)];\n","")
r("    const [u, w] = [x * c0 - z * s0, z * c0 + x * s0];\n","")
r("cap(u, y, w,","cap(x, y, z,"); r("elp(u, y + 3.3, w + 0.3","elp(x, y + 3.3, z + 0.3")
r("const g = ouro * Math.max","const g = Math.max")
noite='function noite'+bl('_noite')[6:]
diz='function dizerAceso'+bl('_dizer')[6:]
aux="""// ── OS ECOS DE PERTO (S25): o vulto em volume (cabeça, nariz, queixo, pescoço, ombros), sem feições, feito de pontos de luz (ecos.ts): a beira
// cerrada e acesa, o meio ralo; do lado da palavra acesa (L = [x, y, z] dela, em px), o ouro bate-lhe na pele ──
// f = { cx, cy: o meio da cabeça; k: px por unidade (a cabeça tem 1 de raio); yaw: 0 = de frente, + vira-se para a direita; pitch;
//       fala: a boca aberta; mao: o braço, junta a junta; claro: abaixo de 0.8, o eco mais ao fundo; alcance: até onde o ouro chega, em px }
"""+eco+"\n// a noite dos ecos, com o clarão da palavra\n"+noite+"\n// DIZER em ouro aceso; (x, y) = o ponto donde saem os três raios\n"+diz+"\n\n"
e1=o[o.index('  e1(a)'):]; e1=e1[:e1.index('\n  },\n')+6]
e1=e1.replace('e1(a)','S25(a)').replace('ICONES._noite','noite').replace('ICONES._eco','eco').replace('ICONES._dizer','dizerAceso').replace('pitch: 0, ','')
i=s.index('  S25(a) {'); k=s.rfind('\n',0,i-1)+1; j=s.index('\n  },\n',i)+6
print('comentario antigo:',s[k:i])
s=s[:k]+"  // Sem Sotaque: um eco a falar com outros dois, e a palavra acesa entre eles\n"+e1+s[j:]
i=s.index('const ICONES = {'); k=s.rfind('\n\n',0,i)+2
s=s[:k]+aux+s[k:]
open(p,'w').write(s)
