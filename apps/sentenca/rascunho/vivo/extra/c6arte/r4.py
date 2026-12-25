R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def subs(f,L):
    s=open(R+f).read()
    for a,b in L:
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
subs('fundo.ts',[("e três de pedra morna,","e quatro de pedra morna,"),("'#44302a', '#735943'","'#44302a', '#5a4434', '#735943'")])
subs('rooms/c6papeldesedaArte.ts',[
("smoothstep(6.6, 3.6, P6.y)","smoothstep(4.9, 2.9, P6.y)"),
("1.0 + 4.35 * perto","1.0 + 4.9 * perto"),
("(0.8 + 0.5 * cz","(0.84 + 0.4 * cz"),
("vn(x * 31 + 5, y * 31) > 0.86 ? 0.35 : 0","vn(x * 31 + 5, y * 31) > 0.88 ? 0.2 : 0"),
])
