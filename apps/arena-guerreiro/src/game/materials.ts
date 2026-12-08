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

// rampa de 2 tons (luz / sombra com corte seco) usada nos personagens — cel shading de anime
let gradient2: THREE.DataTexture | null = null;
export function animeGradient(): THREE.DataTexture {
  if (gradient2) return gradient2;
  const data = new Uint8Array([150, 150, 255, 255]);
  gradient2 = new THREE.DataTexture(data, data.length, 1, THREE.RedFormat);
  gradient2.minFilter = THREE.NearestFilter;
  gradient2.magFilter = THREE.NearestFilter;
  gradient2.needsUpdate = true;
  return gradient2;
}

// Material de personagem estilo anime: toon de 2 tons + sombra puxada pro roxo (em vez de
// só escurecer) + luz de contorno (rim light) no lado iluminado da silhueta.
export function animeMaterial(opts: { vertexColors?: boolean; color?: string } = {}): THREE.MeshToonMaterial {
  const m = new THREE.MeshToonMaterial({
    vertexColors: opts.vertexColors ?? true,
    color: opts.color ?? "#ffffff",
    gradientMap: animeGradient(),
    emissive: new THREE.Color(0, 0, 0),
    side: THREE.DoubleSide,
  });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <opaque_fragment>",
      /* glsl */ `
      {
        vec3 nv = normalize(normal);
        float rim = 1.0 - clamp(nv.z, 0.0, 1.0);
        #if NUM_DIR_LIGHTS > 0
          vec3 ld = directionalLights[0].direction;
        #else
          vec3 ld = normalize(vec3(0.4, 0.8, 0.4));
        #endif
        float ndl = dot(nv, ld);
        float lit = smoothstep(-0.02, 0.06, ndl);
        // sombra com tom frio/roxo, luz levemente quente
        outgoingLight *= mix(vec3(0.82, 0.74, 1.0), vec3(1.04, 1.0, 0.96), lit);
        float rimMask = smoothstep(0.62, 0.68, rim) * smoothstep(-0.15, 0.25, ndl);
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.95, 0.85) * rimMask * 0.55;
      }
      #include <opaque_fragment>`,
    );
  };
  m.customProgramCacheKey = () => "anime-v1";
  return m;
}
