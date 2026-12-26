p='/home/user/dungeon-depths/apps/sentenca/tools/verify_c6_jogo.mjs'; s=open(p).read()
s=s.replace("sala, { timeout: 180000 });\n  await page.goto(`${URL0}?${busca}","sala, { timeout: 180000 }).catch(async (e) => {\n    console.log('   ', JSON.stringify(await page.evaluate(() => ({ b: window.__mdd?.boot(), r: window.__mdd?.rooms()[window.__mdd.state().room]?.n, w: window.__mdd?.quiz().why, f: window.__mdd?.flags() }))).slice(0, 1200));\n    throw e;\n  });\n  await page.goto(`${URL0}?${busca}",1)
open(p,'w').write(s)
