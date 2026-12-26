// da escada, em cada passo e nos dois sentidos: quantas das sete pedras se veem (raio do olho ao centro e aos quatro cantos), e o tamanho delas na tela
import { b, abre } from './comum.mjs';
const { p, i, vai } = await abre(320, 180);
const r = await p.evaluate(async () => {
  const THREE = await import('/@id/three');
  const M = window.__mdd, i = M.state().room, R = M.three().rooms[i], G = R.group;
  G.updateMatrixWorld(true);
  const S = window.__c6vinte().SALA, P = S.pedras;
  const vis = []; G.traverseVisible((o) => o.isMesh && o.material.colorWrite !== false && (o.material.opacity ?? 1) > 0.5 && !o.material.transparent && vis.push(o));
  const ray = new THREE.Raycaster();
  const L = [0, 1, 2, 3, 4, 5, 6].map((k) => (k < 4 ? [P.x + (k - 1.5) * P.passo, P.y[0]] : [P.x + (k - 5) * P.passo, P.y[1]]));
  const FZ = S.muro.z[1] + P.fundo;
  const out = [];
  for (const [x, z] of [[0.9, -0.95], [1.5, -0.95], [2.0, -0.95], [2.4, -0.95], [3, -0.95], [3.6, -0.95], [4.2, -0.95], [5, -0.95], [6.4, -0.95], [6.4, -1.6], [6.4, -2.1], [6.4, -2.6], [6.4, -3.2], [6.4, -4], [6.4, -5], [6.4, -6.2], [5.95, -3.2], [5.95, -5]]) {
    const y = R.groundY(x, z, 3) + 1.6;
    const o = G.localToWorld(new THREE.Vector3(x, y, z));
    let v = '';
    L.forEach(([a, c]) => {
      let n = 0;
      for (const [u, w] of [[0, 0], [-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) {
        const q = G.localToWorld(new THREE.Vector3(a + u, c + w, FZ + 0.03));
        const d = q.clone().sub(o); const len = d.length();
        ray.set(o, d.normalize()); ray.far = len - 0.05;
        if (!ray.intersectObjects(vis, false).length) n++;
      }
      v += n;
    });
    const d = Math.hypot(x - P.x, y - 1.5, z - FZ);
    const cos = (z - FZ) / d;
    out.push(`${x}, ${z}  pés ${(y - 1.6).toFixed(2)}  pedras ${v}  a ${d.toFixed(1)} m  largura ${((0.66 * cos / d) * 180 / Math.PI).toFixed(1)}°`);
  }
  return out;
});
console.log(r.join('\n'));
await b.close();
