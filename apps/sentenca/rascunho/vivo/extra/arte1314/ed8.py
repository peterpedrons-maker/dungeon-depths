R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
p=R+'pedra5.ts'
s=open(p).read()
s=s.replace("import { noise3, rng } from './fundo';\n\nconst N = 256;","import { noise3, rng } from './fundo';\n\nconst N = 256;\n// (o ruído que fecha de lado: nos últimos pontos ele passa para o do começo)\nconst rui = (x: number, kx: number, y: number, z: number, s: number) => {\n  const t = Math.max(0, (x - N + 28) / 28);\n  return noise3(x * kx, y, z, s) * (1 - t) + (t ? noise3((x - N) * kx, y, z, s) * t : 0);\n};")
s=s.replace("noise3(x * 0.35, y * 0.5, seed, 1)","rui(x, 0.35, y * 0.5, seed, 1)").replace("noise3(x * 0.09, y * 0.16, e * 3.1, 7)","rui(x, 0.09, y * 0.16, e * 3.1, 7)").replace("noise3(x * 0.11, e * 9.7, seed, 11)","rui(x, 0.11, e * 9.7, seed, 11)")
open(p,'w').write(s)
edita(R+'abismo.ts',[
("m = rochaDoAbismo(strataTexture(57, [104, 97, 124], { px: 128, bands: 5, veins: 0, speck: 0.012 }), U, 48)","m = rochaDoAbismo(pedraEmCamadas([108, 101, 129]), U, 48, { camadas: true })"),
("o: { spec?: number; forca?: number; cinza?: number } = {}) {","o: { spec?: number; forca?: number; cinza?: number; camadas?: boolean } = {}) {"),
("        float hA(vec2 p){","""        // A LUZ DO FOGO CAI EM DEGRAUS: cada um com metade da luz do de dentro. A quina deles segue a pedra (o relevo e o tom dela), não um círculo
        float degrau(float i, float j){ float l = log2(max(i, 1e-5)) + j; float f = floor(l); return exp2(f + smoothstep(0.4, 0.6, l - f) - j); }
        vec3 fogoD = vec3(0.0);
        float hA(vec2 p){"""),
("      .replace(\n        '#include <emissivemap_fragment>',\n","""      .replace(
        '#include <map_fragment>',
        o.camadas
          ? `
        // (cada volta de 4 m da textura anda para o lado: a repetição não se vê; a emenda cai na junta de dois estratos)
        float altA; vec2 uvA = vMapUv + vec2(hA(vec2(floor(vMapUv.y), 3.0)), 0.0);
        { vec4 tA = textureGrad(map, uvA, dFdx(vMapUv), dFdy(vMapUv)); altA = tA.a; diffuseColor.rgb *= tA.rgb; }`
          : '#include <map_fragment>',
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        {
          // (a luz de verdade dos braseiros e a conta deste shader são a mesma luz: somam-se antes de virar degraus)
          float cD = max(dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)), 0.004);
          reflectedLight.directDiffuse += fogoD;
          float lF = dot(reflectedLight.directDiffuse, vec3(0.3, 0.55, 0.15)) / cD;
          reflectedLight.directDiffuse *= degrau(lF, 0.35 * sin(vAb.y * 1.7 + vAb.x + vAb.z * 1.3) * 0.5) / max(lF, 1e-5);
        }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
"""),
("          vec3 nA = normalize(vAbN);\n","""          vec3 nA = normalize(vAbN);
          ${o.camadas && polida ? `
          // o RELEVO das camadas (a altura está no alfa da textura)
          {
            vec2 dx = dFdx(vMapUv), dy = dFdy(vMapUv);
            float hx = textureGrad(map, uvA + dx, dx, dy).a - altA, hy = textureGrad(map, uvA + dy, dx, dy).a - altA;
            vec3 sx = dFdx(vAb), sy = dFdy(vAb);
            vec3 r1 = cross(sy, nA), r2 = cross(nA, sx);
            float det = dot(sx, r1);
            nA = normalize(abs(det) * nA - sign(det) * (hx * r1 + hy * r2) * 0.16);
          }` : ''}
"""),
("            fogoA += uFogoC * uFogo[i].w * (max(dot(nA, F / dd), 0.0) * 0.8 + 0.2) * jan * jan / (dd * dd + 14.0) * RECIPROCAL_PI;","            fogoA += uFogoC * uFogo[i].w * (max(dot(nA, F / dd), 0.0) * 0.85 + 0.15) * jan * jan / (dd * dd + 5.0) * RECIPROCAL_PI;"),
("totalEmissiveRadiance += (diffuseColor.rgb * luzA + mix(diffuseColor.rgb, vec3(cinza) * vec3(1.0, 0.98, 0.8), 0.8) * fogoA) * uDimA;","fogoD = mix(diffuseColor.rgb, vec3(cinza) * vec3(1.0, 0.98, 0.8), 0.8) * fogoA * uDimA;\n          totalEmissiveRadiance += diffuseColor.rgb * luzA * uDimA;"),
("  uFogoR: { value: 30 },","  uFogoR: { value: 13 }, // (o fogo aquece o lugar dele: comprido, o abismo inteiro ficava manchado de laranja sem dono)"),
("${o.forca ?? 1}|${o.cinza ?? 0}`;","${o.forca ?? 1}|${o.cinza ?? 0}|${o.camadas ? 1 : 0}`;"),
])
s=open(R+'abismo.ts').read()
# a pedra de perto: as pinceladas saem, fica so o grao
i=s.index("            // A PEDRA DE PERTO: o grão fino"); j=s.index("            float finoA"); 
k=s.index("            float pareA"); l=s.index("`}\n          }\n          // A QUEDA")
s=s[:i]+"            // A PEDRA DE PERTO: o grão fino\n"+s[j:k]+"            diffuseColor.rgb *= mix(1.0, finoA, 0.35 * pertoA);"+s[l:]
import re
m=re.search(r"import \{([^}]*)strataTexture([^}]*)\} from '\./fundo';",s); print(m and m.group(0))
s=s.replace("import { ","import { pedraEmCamadas } from './pedra5';\nimport { ",1)
open(R+'abismo.ts','w').write(s)
