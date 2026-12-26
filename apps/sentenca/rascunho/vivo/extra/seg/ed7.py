import sys,re
p=sys.argv[1]+'/src/App.tsx'; s=open(p,encoding='utf-8').read()
i=s.index("a LOUSA-PAINEL: no PC"); j=s.index('painelDica?.grava && (\n            <button\n              onPointerDown',i)
t=s[i:j]; assert t.count("{!oneFace && <FaceChip where=\"touch\" />}")==1 and t.count("{!oneFace && (\n")==1
t=t.replace("{!oneFace && <FaceChip where=\"touch\" />}","{!oneFace && tool === 'die' && <FaceChip where=\"touch\" />}").replace("{!oneFace && (\n","{!oneFace && tool === 'die' && (\n")
s=s[:i]+t+s[j:]
k=s.index('<div className="lookzone"'); h=s.rindex('{',0,k); 
print(repr(s[h:k])); assert "tool === 'chalk'" in s[h:k]
s=s[:h]+s[h:k].replace("tool === 'chalk'","!painel && tool === 'chalk'",1)+s[k:]
open(p,'w',encoding='utf-8').write(s)
