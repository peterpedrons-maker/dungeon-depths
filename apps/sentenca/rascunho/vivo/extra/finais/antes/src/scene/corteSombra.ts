// O QUE SE CORTA DO DESENHO NÃO PERDE A SOMBRA (docs/cap6/arte.md, «O corte das vizinhas»). Uma peça que a sala esconde por estar fora da vista (`c6corte.ts`) deixava também
// de fazer sombra, e a sombra dela podia cair em pedra que se vê. O three escolhe o que vai desenhar ANTES de refazer os mapas de sombra: por isso a peça cortada volta só
// durante esse passo. Não custa desenho nenhum na imagem; nos mapas de sombra, custa o que sempre custou.
import type * as THREE from 'three';

const cortadas = new Set<THREE.Object3D>();
export function cortaPeca(g: THREE.Object3D, ve: boolean) {
  g.visible = ve;
  if (ve) cortadas.delete(g);
  else cortadas.add(g);
}
const naCena = (g: THREE.Object3D, cena: THREE.Object3D) => {
  let o: THREE.Object3D | null = g;
  while (o.parent) o = o.parent;
  return o === cena;
};
export function sombraDoQueSeCorta(renderer: THREE.WebGLRenderer) {
  const m = renderer.shadowMap as unknown as { render(luzes: THREE.Light[], cena: THREE.Scene, camera: THREE.Camera): void };
  const render = m.render;
  m.render = (luzes, cena, camera) => {
    const voltam: THREE.Object3D[] = [];
    if (renderer.shadowMap.needsUpdate && luzes.length)
      for (const g of cortadas) {
        if (g.visible) continue;
        if (naCena(g, cena)) voltam.push(g);
        else if (cena.type === 'Scene' && !g.parent) cortadas.delete(g); // (a sala foi-se)
      }
    for (const g of voltam) g.visible = true;
    render.call(m, luzes, cena, camera);
    for (const g of voltam) g.visible = false;
  };
}
