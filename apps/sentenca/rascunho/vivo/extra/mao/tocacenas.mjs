// toca as poses gravadas no jogo de verdade e fotografa: EM='[0,-6,0]' node tocacenas.mjs <pre> <porta> "cap4=1&ir=semnome" poses.json [quais]
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs'; import { QUADROS } from './quadros.mjs';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, porta, url, arq, quais] = process.argv.slice(2); const PO = JSON.parse(readFileSync(arq));
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 500)));
await p.goto(`http://127.0.0.1:${porta}/?${url}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 400000 });
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' }); await p.waitForTimeout(3000); await p.evaluate(() => window.__mdd.noHud?.(true));
await p.evaluate(async () => {
  const R = await import('/src/scene/scribeRig.ts'); const F = await import('/src/scene/finais/base.ts'); const X = await import('/node_modules/three/build/three.module.js'); const T = window.__mdd.three();
  const g = new T.scene.constructor(); T.scene.add(g); const dado = F.fazDado({}); g.add(dado.g); const cx = (w, h, d, c) => { const m = new (dado.g.children[0].children[0].constructor)(new X.BoxGeometry(w, h, d), new X.MeshLambertMaterial({ color: c, emissive: 0x1c1c20 })); g.add(m); return m; };
  const mesa = cx(1.7, 1, 1, 0x77778a), papel = cx(0.2, 0.28, 0.006, 0xd8d0b8); window.__k = { R, F, X, T, g, dado, mesa, papel, V: g.position.constructor, r: null, on: false };
  const K = window.__k, orig = T.renderer.render; T.renderer.render = function (s, c) { if (s === T.scene && K.cam) { c.fov = K.fov; c.updateProjectionMatrix(); c.position.fromArray(K.cam); c.lookAt(...K.alvo); c.updateMatrixWorld(true); } return orig.call(this, s, c); };
});
const i = await p.evaluate(() => window.__mdd.state().room); const [px, pz, yaw] = JSON.parse(process.env.EM || '[0,0,0]');
for (const n of quais ? quais.split(',') : Object.keys(QUADROS)) {
  if (!PO[n]) continue; const c = QUADROS[n];
  await p.evaluate(async ([i, n, c, P, px, pz, yaw]) => {
    const K = window.__k, { V, T, X } = K; if (K.r) K.g.remove(K.r.group); const r = (K.r = K.R.makeScribeRig({})); await r.ready; r.setKey?.(false); r.setAlpha?.(1); K.g.add(r.group);
    const rm = T.rooms[i], off = rm.group.getWorldPosition(new V()), y = off.y + (rm.groundY?.(px, pz) ?? rm.floorY?.(px, pz) ?? 0); r.group.scale.setScalar(P.esc); const L0 = P.L.at(-1);
    const base = new X.Vector3(off.x + px, y, off.z + pz); K.g.position.copy(base); K.g.rotation.y = 0; const sent = L0.pose.sit ? L0.y : 0; const w0 = -0;
    let ultimo = null; for (const q of P.L) { r.group.position.set(q.x - L0.x, q.y - (sent && 0), q.z - L0.z); r.group.rotation.y = q.yaw - L0.yaw + yaw; const po = { ...q.pose }; if (po.maos === undefined) delete po.maos; K.g.updateMatrixWorld(true); r.animate(1 / 60, q.t, po); ultimo = po; }
    r.group.updateMatrixWorld(true); const s = P.esc, co = Math.cos(yaw), si = Math.sin(yaw), Lc = ([a, h, d]) => [a * co * s + d * si * s, h * s + r.group.position.y, -a * si * s + d * co * s];
    K.dado.g.visible = K.mesa.visible = K.papel.visible = false; const hw = K.g.worldToLocal(r.hand.getWorldPosition(new V()));
    if (c.dado) { K.dado.g.visible = true; const g = ultimo.maos?.D?.leva, novo = !!r.giz; if (novo && g) { K.dado.g.position.copy(K.g.worldToLocal(r.hand.localToWorld(new V().fromArray(g.p)))); K.dado.g.quaternion.copy(r.hand.getWorldQuaternion(K.dado.g.quaternion.clone())); if (g.q) K.dado.g.quaternion.multiply(new X.Quaternion(g.q.x, g.q.y, g.q.z, g.q.w)); K.dado.g.scale.setScalar(g.meio * 2 * s); } else { const poco = /poco/.test(n); K.dado.g.position.copy(hw).add(new V(0, poco ? -0.15 : 0.035, 0.02)); K.dado.g.rotation.set(poco ? 0 : -0.95, 0, 0); K.dado.g.scale.setScalar(poco ? 0.22 : 0.27); } }
    if (c.mesa) { K.mesa.visible = true; K.mesa.scale.set(1, c.mesa[0] * s, (c.mesa[2] - c.mesa[1]) * s); K.mesa.position.set(...Lc([0, c.mesa[0] / 2, (c.mesa[1] + c.mesa[2]) / 2])); K.mesa.rotation.y = yaw; }
    if (c.papel) { K.papel.visible = true; K.papel.position.copy(hw).add(new V(0, 0.09, 0.05)); K.papel.rotation.set(-0.4, yaw, 0); }
    const o = Lc(c.olho), a = Lc(c.alvo); K.cam = [base.x + o[0], base.y + o[1], base.z + o[2]]; K.alvo = [base.x + a[0], base.y + a[1], base.z + a[2]]; K.fov = c.fov;
    window.__mdd.placeIn(i, px + o[0], pz + o[2], Math.atan2(-(a[0] - o[0]), -(a[2] - o[2])), 0, 0);
  }, [i, n, c, PO[n], px, pz, yaw]);
  await p.evaluate(() => new Promise((f) => { let k = 0; const r = () => (++k >= 6 ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }));
  await p.screenshot({ path: `${pre}_${n}.png`, timeout: 180000 }); console.log(n);
}
await b.close();
