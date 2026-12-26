from e3 import ed, D
s=open(D+'murais2.ts').read()
i=s.index("  { id: 'crianca'"); j=s.index("\n",i); L=s[i:j]
s=s.replace(L,L.replace("59.8","57.2").replace("x: 90,","x: 91.5,").replace("figura(90,","figura(91.5,").replace("90 + ","91.5 + ").replace("16.5","15.4").replace("57.2 - 9 -","57.2 - 8.4 -").replace("57.2 - 8 -","57.2 - 7.4 -"))
for a,b in [("115.5","116.8"),("dx: 80.5, dy: 60.4","dx: 82.6, dy: 57.6"),
 ("105.5 + 6.6, 52 - 15.6","105 + 5.2, 52 - 14.6"),("105.5 + 8, 52 - 14.6","105 + 6.4, 52 - 15.4"),("corpoDe(Q3, 105.5,","corpoDe(Q3, 105,"),("id: 'alto', x: 105.5","id: 'alto', x: 105"),
 ("[MX - 14.6, MY]], 0.62, 0)","[MX - 14.6, MY]], 0.42, 0)"),
 ("o.push({ f: roda(MX - 1.4, MY + 0.05, 2.7, 14, 0.62), k: 0.7, x: true }, { f: roda(MX - 2, MY - 1.9, 2.3, 12), k: 0 }, ...dado(MX - 2, MY - 1.75, 1.5, junta(gx(24), gy(-30))));",
  "o.push({ f: roda(MX - 0.4, MY - 0.6, 3.6, 16, 0.8), k: 0.85, x: true }, { f: roda(MX - 1.6, MY - 2.7, 3, 14), k: 0 }, ...dado(MX - 1.6, MY - 2.6, 1.95, junta(gx(26), gy(-32)), { e: 0.3 }).map((q): VItem => ('f' in q && q.k ? { ...q, t: 3 } : q)));"),
 ("c: [MX - 18, MY - 8,","c: [MX - 18, MY - 9,")]:
    assert a in s,a; s=s.replace(a,b)
open(D+'murais2.ts','w').write(s)
