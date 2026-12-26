// as poses, no jogo de verdade: node jogo.mjs <pre> <porta> <sala&cap> [poses]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [pre, porta, url, quais] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage();
p.on('pageerror', (e) => console.log('ERRO', e.message.slice(0, 500)));
p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text().slice(0, 1200)));
await p.goto(`http://127.0.0.1:${porta}/?${url}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded', timeout: 200000 });
await p.waitForFunction(() => window.__mdd?.boot && window.__mdd.boot().mode === 'play', null, { timeout: 400000 });
await p.addStyleTag({ content: 'body *:not(canvas):not(:has(canvas)){visibility:hidden!important}' });
await p.waitForTimeout(3000); await p.evaluate(() => window.__mdd.noHud?.(true));
await p.evaluate(async () => {
  const R = await import('/src/scene/scribeRig.ts'); const F = await import('/src/scene/finais/base.ts'); const THREE = await import('/node_modules/.vite/deps/three.js').catch(() => null);
  const T = window.__mdd.three(); const r = R.makeScribeRig({}); await r.ready; r.setKey?.(false); r.setAlpha?.(1);
  const dado = F.fazDado({}); const giz = F.fazGiz(0.13); giz.traverse((o) => o.isMesh && (o.scale.x *= 0.6, o.scale.z *= 0.6)); const { mureta } = { mureta: null }; const g = new T.scene.constructor(); g.add(r.group, dado.g, giz); T.scene.add(g); r.group.scale.setScalar(0.92);
  const Caixa = await import('/node_modules/three/build/three.module.js'); const laje = new (dado.g.children[0].children[0].constructor)(new Caixa.BoxGeometry(1.5, 0.12, 0.5), new Caixa.MeshLambertMaterial({ color: 0x6d6a70 })); laje.receiveShadow = true; g.add(laje);
  window.__m = { laje, r, dado, giz, g, T, V: r.group.position.constructor, novo: !!r.giz, on: false, pose: {}, t: 0, tipo: '' };
  const M = window.__m; const orig = T.renderer.render;
  M.quadro = (dt) => {
    M.t += dt; const { V } = M; const pose = { ...M.pose }; r.group.updateMatrixWorld(true);
    dado.g.visible = giz.visible = laje.visible = false; if (M.tipo === 'mesa') { laje.visible = true; laje.position.set(0.1, 0, 0.26 + 0.25).multiplyScalar(0.92).applyAxisAngle(new V(0, 1, 0), M.yaw).add(r.group.position); laje.position.y = M.mesaY - 0.06; laje.rotation.y = M.yaw; }
    const h = r.hand.getWorldPosition(new V());
    if (/dado/.test(M.tipo)) { dado.g.visible = true; dado.g.scale.setScalar(0.11); dado.g.rotation.set(0, M.yaw + (M.tipo === 'dadoCima' ? 0.35 : 0.12), 0); dado.g.position.set(h.x, h.y + (M.tipo === 'dadoCima' ? 0.027 : -0.131), h.z); dado.g.updateMatrixWorld(true); }
    if (M.novo) { const maos = {}; if (/dado/.test(M.tipo)) maos.D = { forma: M.tipo === 'dado' ? 'dado' : 'palma', toca: [{ caixa: dado.g.matrixWorld, meio: 0.055 }] }; if (M.tipo === 'giz') maos.D = { forma: 'giz' }; if (M.tipo === 'aponta') maos.D = { forma: 'aponta' }; if (M.tipo === 'palma') maos.D = { forma: 'palma' };
      if (M.tipo === 'mesa') maos.E = { forma: 'pousada', toca: [{ normal: new V(0, 1, 0), ponto: new V(0, M.mesaY, 0) }] }; pose.maos = maos; }
    r.animate(dt, M.t, pose); r.group.updateMatrixWorld(true);
    if (M.tipo === 'giz') { giz.visible = true; if (r.giz) { giz.position.copy(r.giz.getWorldPosition(new V())); giz.quaternion.copy(r.giz.getWorldQuaternion(giz.quaternion.clone())); } else { giz.position.copy(r.hand.getWorldPosition(new V())).add(new V(0.02 * -1, 0.05, 0.07)); giz.rotation.set(0.5, 0, 0.45); } }
  };
  T.renderer.render = function (s, c) { if (s === T.scene && M.on) M.quadro(1 / 60); if (s === T.scene && M.fov) { c.fov = M.fov; c.updateProjectionMatrix(); c.position.fromArray(M.cam); c.lookAt(...M.alvo); c.updateMatrixWorld(true); } return orig.call(this, s, c); };
});
const i = await p.evaluate(() => window.__mdd.state().room);
const [px, pz, yaw] = JSON.parse(process.env.EM || '[0,0,0]');
const Q = (d, pl) => ({ dedos: d, palma: pl, peso: 1 });
const P = {
  longe: { pose: { headPitch: 0.1 }, olho: [0.3, 1.5, 3.4], alvo: [0, 1.05, 0], fov: 40 },
  repouso: { pose: {}, olho: [-0.75, 1.15, 1.25], alvo: [-0.22, 0.82, 0.05], fov: 34 },
  mesa: { tipo: 'mesa', pose: { lean: 0.5, rest: 1, restAt: [0.24, 0.905, 0.42], espalma: true, press: 0.2, ledgeY: 0.86 }, olho: [0.7, 1.5, 1.5], alvo: [0.24, 0.86, 0.5], fov: 34 },
  dado: { tipo: 'dado', pose: { hold: 1, holdAt: [-0.3, 1.32, 0.5], punho: Q([0.05, -0.2, 1], [0, -1, -0.2]), grip: 1 }, olho: [-0.7, 1.4, 1.75], alvo: [-0.28, 1.17, 0.55], fov: 34 },
  dadoCima: { tipo: 'dadoCima', pose: { hold: 1, palma: 1, holdAt: [-0.2, 1.22, 0.6] }, olho: [-0.45, 1.62, 1.85], alvo: [-0.2, 1.16, 0.65], fov: 34 },
  giz: { tipo: 'giz', pose: { hold: 1, holdAt: [-0.22, 1.34, 0.42], punho: Q([0.35, 0.25, 0.9], [0.75, -0.62, -0.1]), grip: 1 }, olho: [0.35, 1.5, 1.7], alvo: [-0.15, 1.25, 0.5], fov: 34 },
  aponta: { tipo: 'aponta', pose: { hold: 1, holdAt: [-0.3, 1.4, 0.5], punho: Q([-0.1, 0.05, 1], [0.5, -0.85, 0]) }, olho: [-1.0, 1.5, 1.35], alvo: [-0.3, 1.28, 0.6], fov: 34 },
};
for (const n of (quais || Object.keys(P).join(',')).split(',')) {
  const c = P[n];
  await p.evaluate(([i, c, px, pz, yaw]) => { const M = window.__m; const off = window.__mdd.three().rooms[i].group.getWorldPosition(new M.V()); const rm = window.__mdd.three().rooms[i]; const y = off.y + (rm.groundY?.(px, pz) ?? rm.floorY?.(px, pz) ?? 0); M.yaw = yaw; M.r.group.position.set(off.x + px, y, off.z + pz); M.r.group.rotation.y = yaw; M.mesaY = y + 0.86 * 0.92; Object.assign(M, { pose: c.pose, tipo: c.tipo ?? '', on: true, fov: c.fov }); M.r.assenta?.();
    const s = 0.92, co = Math.cos(yaw), si = Math.sin(yaw); const L = ([x, y, z]) => [px + (x * co + z * si) * s, y * s, pz + (-x * si + z * co) * s]; const o = L(c.olho), a = L(c.alvo); M.cam = [off.x + o[0], y + o[1], off.z + o[2]]; M.alvo = [off.x + a[0], y + a[1], off.z + a[2]];
    window.__mdd.placeIn(i, o[0], o[2], Math.atan2(-(a[0] - o[0]), -(a[2] - o[2])), Math.atan2(a[1] - o[1], Math.hypot(a[0] - o[0], a[2] - o[2])), 0); }, [i, c, px, pz, yaw]);
  await p.evaluate(() => new Promise((f) => { let k = 0; const r = () => (++k >= 45 ? f() : requestAnimationFrame(r)); requestAnimationFrame(r); }));
  await p.screenshot({ path: `${pre}_${n}.png`, timeout: 180000 }); console.log(n);
}
await b.close();
