import re,json
t=open('/home/user/dungeon-depths/apps/sentenca/docs/cap4/historias_contador.md').read()
for h,(a,b) in {'1':('## 2. Hist','## 3. Hist'),'2':('## 3. Hist','## 4. A narr')}.items():
    sec=t[t.index(a):t.index(b)]
    d=[float(x.replace(',','.')) for x in re.findall(r'^\| \d+ \| (\d+,\d) \|',sec,re.M)]
    print(h,len(d),sum(d))
L=json.load(open('/home/user/dungeon-depths/apps/sentenca/src/story/lexicon.json')); ids={w['id'] for w in (L if isinstance(L,list) else L.values())} if not isinstance(L,dict) or 'words' not in L else {w['id'] for w in L['words']}
c=open('/home/user/dungeon-depths/apps/sentenca/src/story/c4contador.ts').read()
w=set(re.findall(r"'(\w+)'",c[c.index('export const HISTORIA1:'):c.index('export const HISTORIA1_TITULO')]))|{'eu'}
print(sorted(w),'faltam:',w-ids)
