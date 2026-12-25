def ed(f,prs):
    s=open(f,encoding='utf8').read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(f,'w',encoding='utf8').write(s)
