import re
R='/home/user/dungeon-depths/apps/sentenca/'
s=open(R+'tools/verify_c5_jogo.mjs').read(); v=open('../som1314/t/jogo.mjs').read()
s=re.sub(r"from '\.\./src/",f"from '{R}src/",s)
s=re.sub(r"new URL\('\.\./([^']+)', import\.meta\.url\)",lambda m:f"'{R}{m[1]}'",s)
s=s.replace("'--mute-audio']","'--mute-audio', '--autoplay-policy=no-user-gesture-required']")
s=s.replace("const erros = [];","const erros = []; const PAGS = [];",1)
linha=[l for l in v.split('\n') if 'addInitScript' in l and '__cont' in l][0]
a="  page.on('pageerror', (e) => erros.push(e.message));\n"; assert a in s
s=s.replace(a,"  page.on('pageerror', (e) => erros.push(e.message)); PAGS.push(page);\n"+linha+"\n",1)
open('t/jogo.mjs','w').write(s)
print(linha[:900]); print([l[:300] for l in v.split('\n') if 'PAGS' in l and 'push' not in l]); print([l[:300] for l in s.split('\n') if 'import.meta' in l or "'../" in l])
