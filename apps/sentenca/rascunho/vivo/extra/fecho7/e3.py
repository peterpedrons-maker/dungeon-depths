import sys
sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/fecho7')
D='/home/user/dungeon-depths/apps/sentenca/src/ui/final/'
def ed(f,subs):
    s=open(D+f).read()
    for a,b in subs:
        assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
    open(D+f,'w').write(s)
if __name__=='__main__':
    ed('mural.ts',[("if (a) for (let i = 0; i < a.length","if (a && p.area) for (let i = 0; i < a.length")])
    ed('murais.ts',[
    ("cl(0.12 + 1.0 * Math.exp(-((x - FOGO.x) ** 2) / 700 - (y - 40) ** 2 / 160))","cl(0.1 + 0.56 * Math.exp(-((x - FOGO.x) ** 2) / 800 - (y - 40) ** 2 / 190))"),
    ("y: 32, r: 30,","y: 34, r: 35,"),
    ("x: 118, gy: 45, h: 28.5,","x: 113.5, gy: 47.5, h: 27,"),
    ("x: 109.5, gy: 39.5, h: 27, d: -1,","x: 108.5, gy: 38.6, h: 27, d: -1,"),
    ("...comNosBracos(c, h, livroF(x + 0.03 * h, -0.535 * h, 0.105 * h, 82), 1)]","...comNosBracos(c, h, caderno(x - 0.02 * h, -0.545 * h, h), 1)]"),
    ("const caminhante = ","""// o caderno: capa escura, atada, com as folhas à vista em baixo; sai-lhe para trás e para a frente do braço
const caderno = (x: number, y: number, h: number): VItem[] => {
  const at = (p: number, q: number) => [x + (p - 0.12 * q) * h, y + (q + 0.12 * p) * h];
  const R = (a: number, b: number, c: number, e: number) => [at(a, b), at(c, b), at(c, e), at(a, e)];
  const C = R(-0.15, -0.075, 0.15, 0.075);
  return [{ f: R(-0.163, -0.088, 0.163, 0.1), k: 0 }, { f: R(-0.145, 0.06, 0.145, 0.09), k: 1, t: 3 }, { f: C, k: 0 }, { f: C, k: 0.95, t: 8 }, { p: [...C, C[0]], e: 0.36, t: 3 }, { p: [at(-0.1, -0.07), at(-0.1, 0.07)], e: 0.3, t: 3 }, { p: [at(-0.145, 0.075), at(0.145, 0.075)], apaga: true, fino: true }];
};
const caminhante = """),
    ("import { livroF } from '../conto/perguntar4';\n",""),
    ("  else { // (no telhado",""  "  else if (c.gente === 4) { // (no telhado") if False else ("  } else { // (no telhado, a pôr uma telha)","  } else if (c.gente === 4) { // (no telhado, a pôr uma telha)"),
    ("papel: [0, 0, 0], ceu: [[60, 74, 98], [98, 100, 108]]","papel: [0, 0, 0], ceu: [[58, 84, 116], [112, 116, 116]]"),
    ("4: [70, 78, 84], 5: [128, 128, 122]","4: [70, 90, 74], 5: [146, 134, 104]"),
    ("8: [220, 120, 70], 9: [255, 255, 255] },\n    },\n    pecas,\n    quadro: (t, k) => {\n      const D","8: [150, 66, 44], 9: [255, 255, 255] },\n    },\n    pecas,\n    quadro: (t, k) => {\n      const D"),
    ])
    s=open(D+'murais.ts').read()
    i=s.index("      // três pássaros"); j=s.index("      return m;",i); bl=s[i:j]; s=s[:i]+s[j:]
    a="      // as casas: riscam-se"; assert s.count(a)==1
    s=s.replace(a,bl+a); open(D+'murais.ts','w').write(s)
    ed('murais2.ts',[
    ("[-9 + k * 6, 6.2 * (k + 1)]","[-15 + k * 6, 6.2 * (k + 1)]"),
    ("c: [-10, -20, 10.5, 3], dx: x, dy: CHAO","c: [-16, -20, 10.5, 3], dx: x, dy: CHAO"),
    ("{ f: roda(72, 2, 4.2, 26), k: 1, t: 3 },","{ f: roda(71, 3, 4.2, 26), k: 1, t: 6 }, ...Array.from({ length: 12 }, (_, k): VItem => { const a = (k / 12) * 6.283; const r = k % 2 ? 8.6 : 7.2; return { p: [[71 + Math.sin(a) * 5.7, 3 - Math.cos(a) * 5.7], [71 + Math.sin(a) * r, 3 - Math.cos(a) * r]], e: 0.4, t: 3 }; }),"),
    ("id: 'largo', x: 67,","id: 'largo', x: 67.5,"),
    ("id: 'pequena', x: 118, y: 53.5","id: 'pequena', x: 115.5, y: 53.5"),
    ("dx: 72.6, dy: 57","dx: 80.5, dy: 60.4"),
    ("const f = [sombra(0, 0, p.h, 0.4), ...figura(0, 0, p.h, passada(t * Math.abs(p.v), p.h, 1), p.r)];","const f = [sombra(0, 0, p.h, 0.4), ...figura(0, 0, p.h, passada(t * Math.abs(p.v), p.h, 1), p.r).map((q): VItem => (('p' in q && q.apaga) || (q.t !== undefined && (q.t > 3 || q.t < 0)) ? q : { ...q, t: 0 }))];"),
    ])
    s=open(D+'murais2.ts').read()
    for a,b in [("67 + 4.6","67.5 + 4.6"),("corpoDe(Q5, 67,","corpoDe(Q5, 67.5,"),("corpoDe(Q4, 118,","corpoDe(Q4, 115.5,"),("118 + 4.6","115.5 + 4.6"),("107.5","105.5"),
      ("16.4","14.6"),("13.6, MY - 4.2","12.2, MY - 4.2"),("-14.6, MP]","-13, MP]"),("[12.4, MP]]","[11, MP]]"),("[[-8.6, -2.1, 1.7]","[[-8, -2.1, 1.7]"),("[9.8, -2.6, 1.6]","[9.2, -2.6, 1.6]")]:
        assert a in s,a; s=s.replace(a,b)
    # a criança
    i=s.index("  { id: 'crianca'"); j=s.index("\n",i); L=s[i:j]
    L2=L.replace("x: 81, y: 55.5, h: 16.5","x: 90, y: 59.8, h: 16.5").replace("figura(81, 55.5","figura(90, 59.8").replace("81 + ","90 + ").replace("55.5 - ","59.8 - ")
    s=s.replace(L,L2).replace("e a pequena, que lhe","e a pequena, que lhe"); open(D+'murais2.ts','w').write(s)
