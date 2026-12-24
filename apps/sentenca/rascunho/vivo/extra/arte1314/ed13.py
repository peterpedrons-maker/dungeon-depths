R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
p=R+'rooms/contador.ts'
s=open(p).read(); i=s.index("export function linhaDeGiz"); h,t=s[:i],s[i:]
for a,b in [
("const R = 3 + 2 * aperta;","const R = 1.2 + 1.5 * aperta;"),
("[-0.62, -0.4, -0.2, 0.16, 0.42].map((d, i) => ({ d, ate: 0.9 + i * 0.5 + hash(i, 3) * 0.5, s: i * 9.7 }))","[-0.42, -0.2, 0.14, 0.32].map((d, i) => ({ d, ate: 1.6 + ((i * 2) % 5) * 0.8 + hash(i, 3) * 0.5, s: i * 9.7 }))"),
("Math.max(0, 1 - k) ** 2.2","Math.max(0, 1 - k) ** 1.7"),
("(hash(Math.floor(x / 3), 5) < 0.04 ? 0.5 : 1)","(hash(Math.floor(x / 5), 5) < 0.09 ? 0.12 : 1)"),
]:
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
open(p,'w').write(h+t)
s=open(R+'abismo.ts').read()
a="(i < 4 ? min(0.8, f7.w * 0.008) :"
assert s.count(a)==1
s=s.replace(a,"(i < 4 ? min(0.8, f7.w * 0.008) * (1.0 - smoothstep(5.0, 10.0, fh)) :")
open(R+'abismo.ts','w').write(s)
