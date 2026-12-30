import type * as THREE from 'three';

// SÓ AS SALAS ACORDADAS ENTRAM NO QUADRO (DESIGN.md §341, Pedro: «as salas vão deixando de existir conforme você vai deixando elas para trás»). As salas longe já não eram
// desenhadas (estão numa camada que a câmera não vê), mas o three percorria-as na mesma, peça a peça, a cada quadro: ~19 mil peças de 61 salas para desenhar umas centenas.
// Agora, só durante o desenho, elas saem da lista da cena. As LUZES delas ficam: o número de luzes faz parte do programa de cada material, e mudá-lo remontava todos (§144).
export function soAsAcordadas(o: { renderer: THREE.WebGLRenderer; readonly scene: THREE.Scene; dorme(g: THREE.Object3D): boolean; tudo(): boolean }) {
  const luzes = new WeakMap<THREE.Object3D, THREE.Light[]>();
  const de = (g: THREE.Object3D) => {
    let l = luzes.get(g);
    if (!l) {
      const q: THREE.Light[] = [];
      g.traverse((c) => (c as THREE.Light).isLight && q.push(c as THREE.Light));
      luzes.set(g, (l = q));
    }
    return l;
  };
  const acesa = (c: THREE.Object3D | null, cena: THREE.Object3D) => {
    for (; c && c !== cena; c = c.parent) if (!c.visible) return false;
    return !!c;
  };
  const render = o.renderer.render;
  const estado = { on: true };
  o.renderer.render = function (cena, camera) {
    if (!estado.on || cena !== o.scene || o.tudo()) return render.call(this, cena, camera);
    const antes = cena.children;
    const l: THREE.Object3D[] = [];
    for (const c of antes) {
      if (!o.dorme(c)) l.push(c);
      else for (const z of de(c)) if (acesa(z, cena)) l.push(z);
    }
    cena.children = l;
    try {
      render.call(this, cena, camera);
    } finally {
      cena.children = antes;
    }
  };
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__acordadas = estado;
  return {
    // (a sala adormeceu agora: as luzes que ela tem são as deste momento)
    adormeceu: (g: THREE.Object3D) => void luzes.delete(g),
  };
}
