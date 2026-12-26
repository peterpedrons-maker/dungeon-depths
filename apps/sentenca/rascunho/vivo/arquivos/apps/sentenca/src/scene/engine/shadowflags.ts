import * as THREE from 'three';

// SOMBRAS EM TODA SALA (DESIGN.md §64): tudo que é sólido recebe sombra; projeta o que tem volume (caixas, colunas, pedestais, objetos);
// não projetam os planos (paredes antigas, chão, decalques, escritas), o que é transparente ou "aceso" (MeshBasic) e o que pediu `noShadow`
export function applyShadowFlags(g: THREE.Object3D) {
  const FLAT = new Set(['PlaneGeometry', 'ShapeGeometry', 'CircleGeometry', 'RingGeometry']);
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.Material;
    if (!mat || mat.transparent || (mat as THREE.MeshBasicMaterial).isMeshBasicMaterial || (mat as THREE.ShaderMaterial).isShaderMaterial) return;
    m.receiveShadow = true;
    if (!FLAT.has(m.geometry.type) && !m.userData.noShadow) m.castShadow = true;
  });
}
