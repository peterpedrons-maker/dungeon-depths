D='/tmp/claude-0/s/744101831698/scratchpad/filme5/'
s=open(D+'novo.mjs').read()
i=s.index('naParede = (Ts'); j=s.index('{',i)+1
s=s[:j]+' globalThis.__T?.push(Ts);'+s[j:]
s+='\nexport { PAREDE5 as BANCO5 };\n'
open(D+'confere_pac.mjs','w').write(s)
