import * as THREE from "three";

let gradient: THREE.DataTexture | null = null;

// rampa de 4 tons com filtro nearest — sombreamento "chapado" típico de pixel art
export function toonGradient(): THREE.DataTexture {
  if (gradient) return gradient;
  const data = new Uint8Array([70, 130, 200, 255]);
  gradient = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  gradient.minFilter = THREE.NearestFilter;
  gradient.magFilter = THREE.NearestFilter;
  gradient.needsUpdate = true;
  return gradient;
}

export function toon(color: string, emissive = "#000000", emissiveIntensity = 1): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: toonGradient(),
    emissive,
    emissiveIntensity,
  });
}
