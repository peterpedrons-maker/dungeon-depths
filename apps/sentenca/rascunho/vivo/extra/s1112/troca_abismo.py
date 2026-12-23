import re,json,subprocess
p='src/scene/abismo.ts'; s=open(p).read()
i=s.index("const NOS: Record<string"); j=s.index("const PARTIDAS = ")
old=s[i:j]
nos=dict((m[0],json.loads('['+m[1]+']')) for m in re.findall(r"(\w+): \[([-\d., \n]+)\]",old[:old.index('const CALHAS')]))
cal=[c.split('>') for c in re.findall(r"\w+>\w+",old[old.index('const CALHAS'):])]
r=json.loads(subprocess.check_output(['node','-e',"import('"+subprocess.os.getcwd()+"/src/scene/parapeitoRegra.js').then(R=>console.log(JSON.stringify([R.NOS,R.CALHAS])))"]))
assert nos==r[0],(nos,r[0])
assert [c[:2] for c in r[1]]==cal,(cal,r[1])
s=s[:i]+"// (os pontos e as ligações moram em parapeitoRegra.js, que a sala 12 e o verificador dela também usam)\n"+s[j:]
s=s.replace("import { fbm, noise3, slideTexture, strataTexture } from './fundo';","import { fbm, noise3, slideTexture, strataTexture } from './fundo';\nimport { CALHAS, NOS } from './parapeitoRegra';",1)
assert "from './parapeitoRegra'" in s
open(p,'w').write(s); print('ok',len(nos),len(cal))
