cd /tmp/claude-0/s/744101831698/scratchpad/rec
python3 - <<'P'
s=open('rota2.mjs').read()
s=s.replace("await page.evaluate(() => void window.__mdd.fim('denovo'));","""await page.evaluate(async (l) => { const m = await import('/src/scene/finais/recuo.ts'); const ps = []; for (const [f, n] of l) ps.push({ faz: (await import('/src/scene/rooms/' + f + '.ts'))[n], meio: [] }); m.PARADAS.splice(0, 6, ...ps); void window.__mdd.fim('denovo'); }, JSON.parse(process.argv[2]));""")
s=s.replace("for (const k of [4, 5])","for (const k of [0, 1, 2, 3, 4, 5])").replace("v.folga < 0.22 ","v.folga < 0.33 ")
open('rota3.mjs','w').write(s)
P
