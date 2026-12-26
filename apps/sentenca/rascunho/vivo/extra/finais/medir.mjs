// os ossos dela em todos os planos: comprimento do braço e do antebraço (devem ser constantes) e quanto o pulso fica do ponto pedido. MUR=2.2 troca a mureta
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/')('playwright');
const br = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
try {
  const pg = await br.newPage({ viewport: { width: +(process.env.W ?? 640), height: +(process.env.H ?? 360) } }); pg.setDefaultTimeout(240000);
  pg.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 200)));
  if (process.env.MUR) await pg.route((u) => u.pathname.endsWith('rooms/c7parede.ts'), async (r) => { const x = await r.fetch(); const b = (await x.text()).replace(/("mureta": *\{\s*"y": *)[\d.]+/, '$1' + process.env.MUR); await r.fulfill({ response: x, body: b }); });
  await pg.goto('http://127.0.0.1:5346/?cap7=1&ir=paredelisa&titulo=0&intro=0&splash=0&lang=pt', { timeout: 180000 });
  await pg.waitForFunction(() => window.__mdd?.fimJa && window.__mdd.state?.() && window.__mdd.progs().warm === 'done', null, { timeout: 600000 });
  const fins = { conf: ['giz', 'sombras', 'museu', 'braseiro'], denovo: ['giz', 'capuz', 'perguntas', 'lanca'], lancar: ['giz'], nao: ['manto', 'chave'] };
  for (const [id, ps] of Object.entries(fins)) {
    await pg.evaluate((id) => void window.__mdd.fim(id), id);
    await pg.waitForFunction((id) => { const e = window.__mdd.fim(); return e?.id === id && e.i >= 0 && window.__mdd.fimPreparo()?.acabou; }, id, { timeout: 400000 });
    for (const nome of ps) {
      const dur = await pg.evaluate((n) => window.__mdd.fim().planos.find((x) => x[0] === n)?.[1], nome);
      const r = { braco: [9, 0], ante: [9, 0], esc: [9, 0], n: 0 };
      for (let k = 0; k < 9; k++) {
        const t = 0.1 + (dur - 0.3) * (k / 8);
        await pg.evaluate(([n, t]) => { const m = window.__mdd; m.fim(undefined, m.fim().planos.findIndex((x) => x[0] === n), t, true); }, [nome, t]);
        await pg.waitForTimeout(350);
        const v = await pg.evaluate(() => { const T = window.__mdd.three(); const out = []; T.scene.traverse((o) => { if (/RightArm$/.test(o.name)) { let vis = true; for (let p = o; p; p = p.parent) vis &&= p.visible; if (!vis) return; const f = o.children.find((c) => /RightForeArm$/.test(c.name)); const h = f?.children.find((c) => /RightHand$/.test(c.name)); if (!h) return; o.updateWorldMatrix(true, true); const w = (x) => { const e = x.matrixWorld.elements; return [e[12], e[13], e[14]]; }; const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); const e = h.matrixWorld.elements; out.push([d(w(o), w(f)), d(w(f), w(h)), Math.hypot(e[0], e[1], e[2])]); } }); return out; });
        for (const [a, b, c] of v) { r.n++; for (const [q, x] of [['braco', a], ['ante', b], ['esc', c]]) (r[q][0] = Math.min(r[q][0], x)), (r[q][1] = Math.max(r[q][1], x)); }
        if (process.env.FOTO && (k === 2 || k === 5)) await pg.screenshot({ path: `m_${id}_${nome}_${k}.png`, timeout: 200000 });
      }
      console.log(id, nome, 'braço', r.braco.map((x) => x.toFixed(4)).join('–'), 'antebraço', r.ante.map((x) => x.toFixed(4)).join('–'), 'escala da mão', r.esc.map((x) => x.toFixed(4)).join('–'), `(${r.n})`);
    }
  }
} catch (e) { console.log('FALHOU', e.message.slice(0, 400)); }
await br.close();
