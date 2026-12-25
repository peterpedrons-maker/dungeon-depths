s=open('/tmp/claude-0/s/744101831698/scratchpad/c6s78/q7.js').read()
i=s.index('const DE=');j=s.index('const roda=')
s=s[:i]+"const DE=[[-3.2,null,0],[-5,null,0],[-6.6,null,0],[-0.6,null,0],[1.2,-2.6,0],[-3.4,-5.2,0],[-3.4,-0.6,0],[-6.4,-0.6,0],[-5.8,-5.0,0],[0.25,-17.2,2]];\n"+s[j:]
s=s.replace("for(const on of [true,false]){console.log(on?'COM':'SEM',await tira(on));","{const on=true;").replace("await tira(true);","")
s=s.replace("l.push(r.d===id?'ok':(r.d??r.s));","l.push(r.d===id?'ok':(r.d??r.s));if(__m)0;")
s=s.replace("if(__m)0;","")
s+="\nawait roda(['queima','quebra','poe.nao']);"
open('/tmp/claude-0/s/744101831698/scratchpad/c6s78/q7.js','w').write(s)
