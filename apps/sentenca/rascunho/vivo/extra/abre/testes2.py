import sys,os
r=sys.argv[1]
p=os.path.join(r,'tools/verify_c6_gema4_jogo.mjs'); s=open(p,encoding='utf-8').read()
a="window.__mdd.boot().mode === 'play' && window.__mdd.nao, null, { timeout: 240000 });"
b="window.__mdd.boot().mode === 'play' && window.__mdd.nao && window.__mdd.progs().warm === 'done', null, { timeout: 240000 }); // (a placa de vídeo a frio parava o jogo dezenas de segundos no 1.º arremesso)"
if a in s: s=s.replace(a,b)
c="      if (!foi) console.log(`  (o Fogo na"
i=s.index(c); 
d="      if (!foi && (await p0f(i))) foi = await ate((i) => window.__arquivo.state().frases[i] === 'cinza', i, 90000); // (já arde: outro arremesso passava pelo lugar dela e queimava a do lado)\n"
if 'p0f' not in s:
    s=s[:i]+d.replace("await p0f(i)","await page.evaluate((i) => window.__arquivo.state().frases[i] !== 'pe', i)")+s[i:]
open(p,'w',encoding='utf-8').write(s)
