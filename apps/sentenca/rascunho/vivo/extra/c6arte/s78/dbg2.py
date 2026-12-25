p='/home/user/dungeon-depths/apps/sentenca/tools/verify_c6_giz.mjs';s=open(p).read()
a="""        rato = [rato[0] + a[0] / 0.0022, rato[1] - a[1] / 0.0022];
        await page.mouse.move(...rato);
"""
assert a in s
s=s.replace(a,"""        // (com o mouse preso, o que conta é quanto ele andou: o acontecimento vai direto, senão a janela de teste o cortava na beira)
        await page.evaluate(([x, y]) => window.__mdd.three().renderer.domElement.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse', pointerId: 1, movementX: x, movementY: y })), [a[0] / 0.0022, -a[1] / 0.0022]);
""")
s=s.replace("      if (process.env.DIZ) console.log('   ', t, a.map((v) => v.toFixed(3)).join(' '));\n","")
open(p,'w').write(s)
