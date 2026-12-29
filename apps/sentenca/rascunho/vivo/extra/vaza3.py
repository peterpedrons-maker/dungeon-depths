import glob,re
O='/tmp/claude-0/s/744101831698/scratchpad/../../../../../../home/user/dungeon-depths/apps/sentenca/dist-steam/assets/'
for w in ['Sem Nome','Pedra Solta','Os Que Ficaram','Quatro Linhas','Papel em Pé','Vinte Passos','Parede Lisa','Cadeira Cativa','fimlancar','veredito','c5sofa','juiz','p39','p46']:
    for f in glob.glob(O+'*.js'):
        t=open(f,encoding='utf-8').read()
        for m in re.finditer(re.escape(w),t): print(w,'|',f.split('/')[-1][:8],'|',re.sub(r'\s+',' ',t[max(0,m.start()-70):m.end()+70]))
