import re
p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c6letramiudaArte.ts'
s=open(p).read()
a=s.index("      ${S.pocos.map((p) => `else if (abs"); b=s.index("}`).join(' ')}",a)+len("}`).join(' ')}")
bloco=s[a:b]
s=s[:a]+"      ${POCOS}"+s[b:]
novo='''  // (dentro de cada poço: o claro que desce; e no do fogo, o fogo)
  const DENTRO = `{
        float a = smoothstep(${n3(S.maquina.base)}, ${n3(S.maquina.boca)}, P6.y);
        ex6 += mix(0.5, 1.15, a) * (0.42 + 1.15 * max(N6.y, 0.0) + 0.6 * max(N6.x, 0.0));`; // i18n-ok
  const ARDE = `
        vec3 l = ${FOGO} - P6; float d = max(length(l), 0.12);
        ex6 += 1.7 * exp(-1.9 * d) * (0.35 + 0.65 * max(dot(N6, l / d), 0.0));`; // i18n-ok
  const POCOS = S.pocos.map((p) => 'else if (abs(P6.z - (' + n3(p.z) + ')) < ' + n3(meio) + ' && P6.y > ' + n3(S.maquina.base - 0.01) + ') ' + DENTRO + (p.fogo ? ARDE : '') + '\\n      }').join(' ');
'''
i=s.index("  U.extra = /* glsl */")
s=s[:i]+novo+s[i:]
print(bloco)
open(p,'w').write(s)
