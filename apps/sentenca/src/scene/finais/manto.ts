// O MANTO QUE CAI VAZIO (o final Absolver): o pano é o dela, o de sempre (scribeRig.ts). Aqui só se dobra, no desenho: cada ponto larga o corpo que já lá não está e assenta sobre a mureta, os de
// cima por último, com as dobras da queda. Os olhos, a sombra do rosto, as mãos e os sapatos não são pano: somem antes.
import * as THREE from 'three';

export interface Queda {
  k: { value: number }; // 0 de pé … 1 caído
  liga(raiz: THREE.Object3D): void;
}
// `chao` = o alto da mureta no MUNDO; `beira` = o z do mundo da face da frente dela; `meio` = o x do mundo; `grosso` = da frente às costas dela
export function fazQuedaDoPano(chao: number, beira: number, meio: number, grosso: number): Queda {
  const k = { value: 0 };
  const GLSL = `
    uniform float uQueda;
    uniform vec4 uOnde; // o meio (x), o alto da mureta (y), a beira (z), a espessura
    vec3 cai(vec3 p) {
      float h = clamp((p.y - uOnde.y) / 1.45, -0.6, 1.0); // a altura no corpo
      float dobra = sin(p.x * 23.0 + p.z * 9.0) * 0.5 + sin(p.x * 11.0 - p.y * 13.0) * 0.5;
      // onde assenta: um monte baixo atravessado na mureta, com uma ponta pendurada para o lado de cá e o resto para trás dela
      vec3 q;
      q.x = uOnde.x + (p.x - uOnde.x) * (1.0 + 0.55 * (1.0 - abs(h))) + 0.05 * dobra;
      float ao = clamp((p.z - (uOnde.z - 0.73)) / 0.7, 0.0, 1.0); // de trás para a frente do corpo
      float s = ao * 0.55 + (0.5 + 0.5 * h) * 0.5;
      q.z = uOnde.z - uOnde.w - 0.12 + s * (uOnde.w + 0.22);
      float monte = exp(-pow((q.x - uOnde.x) * 2.1, 2.0));
      q.y = uOnde.y + 0.035 + monte * (0.1 + 0.07 * dobra + 0.09 * max(h, 0.0));
      float fora = max(0.0, q.z - (uOnde.z + 0.0));
      q.y -= fora * 5.2; // (o que passa da beira pende)
      q.z = min(q.z, uOnde.z + 0.03 + 0.03 * dobra);
      float tras = max(0.0, uOnde.z - uOnde.w - q.z);
      q.y -= tras * 4.0;
      q.z = max(q.z, uOnde.z - uOnde.w - 0.03 + 0.02 * dobra);
      // o que está mais alto demora mais a chegar
      float t0 = 0.45 * max(h, 0.0);
      float u = clamp((uQueda - t0) / 0.55, 0.0, 1.0);
      float cair = u * u * (3.0 - 2.0 * u);
      vec3 r = mix(p, q, vec3(smoothstep(0.1, 1.0, u), cair, smoothstep(0.15, 1.0, u)));
      r.x += 0.05 * dobra * sin(3.1416 * u);
      return r;
    }`;
  const onde = { value: new THREE.Vector4(meio, chao, beira, grosso) };
  return {
    k,
    liga(raiz) {
      raiz.traverse((o) => {
        const m = o as THREE.Mesh;
        const mat = m.material as THREE.MeshLambertMaterial;
        if (!m.isMesh || !(mat instanceof THREE.MeshLambertMaterial) || !mat.emissiveMap || mat.userData.queda) return;
        const antes = mat.onBeforeCompile;
        const chave = mat.customProgramCacheKey();
        mat.userData.queda = true;
        mat.onBeforeCompile = (sh, r) => {
          antes.call(mat, sh, r);
          sh.uniforms.uQueda = k;
          sh.uniforms.uOnde = onde;
          sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\n${GLSL}`).replace(
            '#include <project_vertex>',
            `vec4 mundoQ = modelMatrix * vec4(transformed, 1.0);
             if (uQueda > 0.0) mundoQ.xyz = cai(mundoQ.xyz);
             vec4 mvPosition = viewMatrix * mundoQ;
             gl_Position = projectionMatrix * mvPosition;`,
          );
        };
        mat.customProgramCacheKey = () => `${chave}-queda`;
        mat.needsUpdate = true;
      });
    },
  };
}
