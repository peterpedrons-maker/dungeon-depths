// UMA MALHA GRANDE EM FATIAS (docs/cap6/peso.md): a rocha do abismo é um desenho só de 49 mil triângulos, e a placa pagava-os todos mesmo com só uma parede dela no quadro.
// Aqui ela é repartida numa grade de caixas, cada uma com os triângulos cujo meio cai lá dentro. Os pontos são os MESMOS (as fatias dividem os atributos, só o índice é de
// cada uma): a imagem não muda, e o three deixa de fora a fatia que não está à vista. A malha original fica com a primeira fatia e as outras vão penduradas nela.
// Marca-se a malha com `userData.fatias = [em x, em y, em z]`; o motor reparte-a no fim de montar a sala (depois da conferência das faces coplanares).
import * as THREE from 'three';

export function reparte(raiz: THREE.Object3D) {
  const alvos: THREE.Mesh[] = [];
  raiz.traverse((o) => void (o.userData.fatias && (o as THREE.Mesh).isMesh && alvos.push(o as THREE.Mesh)));
  for (const m of alvos) {
    const [nx, ny, nz] = m.userData.fatias as [number, number, number];
    delete m.userData.fatias;
    const g = m.geometry;
    const pos = g.attributes.position;
    const n = g.index ? g.index.count : pos.count;
    const vert = (k: number) => (g.index ? g.index.getX(k) : k);
    g.computeBoundingBox();
    const b = g.boundingBox!;
    const t = b.getSize(new THREE.Vector3());
    const caixas = new Map<number, number[]>();
    const casa = (v: number, a: number, l: number, q: number) => Math.max(0, Math.min(q - 1, Math.floor(((v - a) / (l || 1)) * q)));
    for (let k = 0; k + 2 < n; k += 3) {
      const v = [vert(k), vert(k + 1), vert(k + 2)];
      const meio = (f: (i: number) => number) => (f(v[0]) + f(v[1]) + f(v[2])) / 3;
      const c = casa(meio((i) => pos.getX(i)), b.min.x, t.x, nx) + nx * (casa(meio((i) => pos.getY(i)), b.min.y, t.y, ny) + ny * casa(meio((i) => pos.getZ(i)), b.min.z, t.z, nz));
      const l = caixas.get(c);
      if (l) l.push(...v);
      else caixas.set(c, [...v]);
    }
    const p = new THREE.Vector3();
    const fatias = [...caixas.values()].map((idx) => {
      const f = new THREE.BufferGeometry();
      for (const k in g.attributes) f.setAttribute(k, g.attributes[k]);
      f.setIndex(pos.count > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
      f.boundingBox = new THREE.Box3();
      for (const i of idx) f.boundingBox.expandByPoint(p.fromBufferAttribute(pos, i));
      f.boundingSphere = f.boundingBox.getBoundingSphere(new THREE.Sphere());
      return f;
    });
    if (fatias.length < 2) continue;
    m.geometry = fatias[0];
    for (const f of fatias.slice(1)) {
      const o = new THREE.Mesh(f, m.material);
      o.userData = { ...m.userData };
      o.castShadow = m.castShadow;
      o.receiveShadow = m.receiveShadow;
      o.renderOrder = m.renderOrder;
      m.add(o);
    }
  }
}
