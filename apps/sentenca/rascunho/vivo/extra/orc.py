import sys
p=sys.argv[1]; s=open(p,encoding='utf-8').read()
for a,b in [("/desenhoCondenado\\(\\)[^]*words: \\['condenado'\\]/","/condenadoS3\\(kit[^]*words: \\['condenado'\\]/"),
 ("(s1; do cenógrafo)', 'c6papelempe', null]","(s1)', 'c6papelempeArte', /ecoRalo\\(kit/]"),
 ("(s2; do cenógrafo)', 'c6porumtriz', null]","(s2)', 'c6porumtrizArte', /ecoRalo\\(kit/]")]:
    assert s.count(a)==1,a
    s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
