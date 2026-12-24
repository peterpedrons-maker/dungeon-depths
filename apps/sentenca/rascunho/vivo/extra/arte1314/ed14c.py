p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5cinzafriaArte.ts'
s=open(p).read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a))
    s=s.replace(a,b)
t("""      const d = 0.075 + 0.07 * n + 0.05 * pe + (0.1 + 0.1 * n) * canto""","""      const d = 0.02 + 0.13 * sai[j] + 0.06 * n + 0.05 * pe + (0.1 + 0.1 * n) * canto""")
t("    const dDe = (i: number, j: number) => {","    const sai = Y.map((_, j) => (j % 2 ? 0.55 : 0) + m.r() * 0.45); // (um sai, o de cima recua: os degraus se leem de longe)\n    const dDe = (i: number, j: number) => {")
t("0, sobe ? 1 : -1, 0), k * (sobe ? 1.5 : 0.5)","0, sobe ? 1 : -1, 0), k * (sobe ? 2.7 : 0.4)")
t("(h3 - q, d0)" if False else "k * (sobe ? 1.35 : 0.8)","k * (sobe ? 1.9 : 0.75)")
s=s.replace("uv(i, h3 - q)], 0.5);","uv(i, h3 - q)], 0.88);").replace("uv(i, h3, q)], 0.5);","uv(i, h3, q)], 0.9);").replace("uv(i, h3, 0.1)], 0.5);","uv(i, h3, 0.1)], 0.9);")
t("const k0 = 0.92 + m.r() * 0.34;","const k0 = 0.8 + m.r() * 0.6;")
t("(y < 0.045 ? C14.po2 : r() < 0.12 ? 0xe2dce4 : C14.po)","(y < 0.045 ? C14.po2 : C14.po)")
t("  const r = rng(seed);\n  const g = monte(m * 0.84","  const g = monte(m * 0.84")
t("(y < 1.24 ? 0xb07a5a : COR.la2)","(y < 1.24 ? 0xc08a62 : y < 1.3 ? 0x5e3a30 : 0x8a5440)")
t("const FRIO14 = `(0.13 + 0.05 * N5.y + 0.34","const FRIO14 = `(0.17 + 0.07 * N5.y + 0.36")
t("liso: 0.45, raso: true,","liso: 0.62, raso: true,")
open(p,'w').write(s)
p='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5cinzafria.ts'
s=open(p).read()
t("SUJA, { liso: 0.5 }","SUJA, { liso: 0.88 }")
open(p,'w').write(s)
