p='/home/user/dungeon-depths/apps/sentenca/tools/verify_c6_giz.mjs';s=open(p).read()
s=s.replace("""      if (Math.hypot(...a) < 0.006) break;
""","""      if (Math.hypot(...a) < 0.006) break;
      if (process.env.DIZ) console.log('   ', t, a.map((v) => v.toFixed(3)).join(' '));
""")
s=s.replace("""        console.log(`  (${tipo}: na""","""        if (opt('--fotos')) await page.screenshot({ path: `${opt('--fotos')}/giz_${tipo}_falha.png`, timeout: 120000 });
        console.log(`  (${tipo}: na""")
open(p,'w').write(s)
