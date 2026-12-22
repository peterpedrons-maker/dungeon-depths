import json,re,os,subprocess
C=json.load(open('calls.json'))
def res(i): return C[i][1][1]
def cmd(i): return C[i][0][3]['command']
P={'tools/escrivao_feitura.py':[], 'src/scene/scribeRig.ts':[]}  # [ini, fim, texto, passo]
F='tools/escrivao_feitura.py'; G='src/scene/scribeRig.ts'
def corta(i,arq,ini,fim,primeira,desloc=0):
    """n linhas literais da saída `i`, a partir da linha que começa com `primeira`"""
    L=res(i).split('\n'); k=[j for j,l in enumerate(L) if l.startswith(primeira)][desloc]
    t=L[k:k+fim-ini+1]; assert len(t)==fim-ini+1,(i,len(t)); P[arq].append([ini,fim,'\n'.join(t)+'\n',i])
antes={}
def aplica(i):
    s=cmd(i)
    for m in re.finditer(r"python3 - <<'E'\n(.*?)\nE(?:\n|$)|sed -i ('(?:[^']*)') ([^;\n&]+)",s,re.S):
        if m[1] is not None:
            if "open(p,'w')" not in m[1]: continue
            ps=re.split(r"(?m)^(?=p='[^']+'(?:;|$))",m[1])
            for q in ps[1:]:
                a=re.match(r"p='([^']+)'",q)[1]
                if a not in P: continue
                usos=set()
                for fr in P[a]:
                    if fr[3]>i or (fr[3]==i): continue
                    # linha a linha de comando: cada instrução por si; a que não acha o seu trecho neste pedaço não faz nada
                    corpo=re.sub(r"^p='[^']+'; s=open\(p\)\.read\(\)\n",'',q); corpo=corpo.replace("open(p,'w').write(s)\n",'').replace("open(p,'w').write(s)",'')
                    import ast
                    env={'s':fr[2],'re':re}
                    for n in ast.parse(corpo).body:
                        t=env['s']
                        try: exec(compile(ast.Module([n],[]),'x','exec'),env)
                        except (ValueError,NameError) as e: env['s']=t; env.pop('a',None); env.pop('b',None); usos.add(('NAO COUBE',repr(e)[:50])); continue
                        if env['s']!=t: usos.add('l%d'%n.lineno)
                    fr[2]=env['s']
                print(i,a,'instruções com efeito:',sorted(map(str,usos)))
        else:
            for a in m[3].split():
                if a in P:
                    for fr in P[a]:
                        if fr[3]<i:
                            open('tmp.txt','w').write(fr[2]); subprocess.run(['sed','-i',m[2][1:-1],'tmp.txt']); n=open('tmp.txt').read(); print(i,a,'sed',n!=fr[2]); fr[2]=n
for i in range(4,73):
    if i==12:
        L=[re.match(r'^(\d+)[-:](.*)$',l) for l in res(12).split('\n')]; k=[j for j,m in enumerate(L) if m and m[1]=='493'][-1]
        t=[]; n=493
        for m in L[k:]:
            if not m or int(m[1])!=n: break
            t.append(m[2]); n+=1
        P[F].append([493,n-1,'\n'.join(t)+'\n',12]); print('saia',493,n-1)
    if i==15: corta(15,G,625,645,'    }')
    if i==17: corta(17,F,700,745,'trde = ')
    if i==21: corta(21,F,583,700,'SM = [0.16')
    if i==22: corta(22,G,95,295,'      ),'); corta(22,F,745,900,'def tronco(y):')
    if i==23:
        corta(23,G,22,92,'import { ClothSim }'); corta(23,G,318,350,'  const ready ='); corta(23,G,395,410,'      geo.setAttribute')
    if i==29: corta(29,F,455,492,"            q = lambda ii, jj: (ii / seg")
    if C[i][0][2]=='Bash': aplica(i)
    if i==40:
        L=res(40).split('\n'); k=next(j for j,l in enumerate(L) if l.startswith('def grava_malha')); P[F].append([0,0,'\n'.join(L[k:])+'\n',40])
    if i==41: corta(41,G,425,440,'      }')
    if i==57:
        corta(57,G,795,935,'      // (o que a cena manda')
json.dump(P,open('partes.json','w'))
for a in P:
    for f in P[a]: print(a,f[0],f[1],'lido no passo',f[3],f[2].count('\n'),'linhas |',f[2].split('\n')[0][:60],'...',f[2].rstrip().split('\n')[-1][:60])
