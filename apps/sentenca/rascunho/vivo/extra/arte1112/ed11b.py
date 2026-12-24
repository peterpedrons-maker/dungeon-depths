f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quemvemlaArte.ts'
s=open(f).read()
def t(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
def corta(a,b,novo):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); i=s.index(a); j=s.index(b,i); s=s[:i]+novo+s[j:]

t("//  · O CHÃO: pedra bruta, miúda e fosca, e as faixas polidas, que são a única coisa lisa dele.\n",
"""//  · O CORAÇÃO: a lareira do leste, com a mesa na frente. E uma luz baixa de casa em cada lugar (`LAMPADAS`): perto delas a pedra é terracota, longe volta ao
//    violeta. Estão sempre acesas e nunca em cima de uma pedra: nenhuma se parece com a chama do «já se leu».
//  · O CHÃO: pedra bruta, miúda e fosca, com tapetes gastos; as faixas polidas são a única coisa lisa dele.
""")
t("import { materia, type Materia } from '../materia';","import { aguaQual } from '../agua';\nimport { materia, type Materia } from '../materia';")
t("import type { Telas5 } from './c5arte';","import type { Luz5, Telas5 } from './c5arte';")
t("// ══ O CHÃO ══ calçada","""// ══ O QUENTE ══ onde há fogo de casa: [x, y, z, o alcance]. A 1ª é a lareira (tem luz de verdade; aqui, só o tom que ela dá à pedra: alcance negativo).
// As outras são conta no material: nenhuma luz a mais para o motor, e veem-se acesas de qualquer distância
export const LAMPADAS: [number, number, number, number][] = [
  [8.3, 1.2, -2.9, -9],
  [8.66, 1.66, -12.35, 3.4], // o lugar 1: na estante
  [8.56, 1.86, -8.3, 3.2], // o 2: pendurada na parede
  [-1.86, 1.36, -21.72, 3.4], // o 3: em cima da sapateira
  [0.92, 1.42, -3.5, 3.1], // o 4: no pé de ferro, ao lado do tear
  [3.78, 1.06, -18.84, 3.2], // o 5: em cima da arca
  [-8.16, 2.02, -12.72, 3.2], // as camas
  [-8.72, 2.86, -3.12, 2.4], // quem chega: na guarda do patamar
];
const NL = LAMPADAS.length;
const uLamp = { value: LAMPADAS.map((l) => new THREE.Vector4(...l)) };
const GL_LAMP = /* glsl */ `
  uniform vec4 uLamp[${NL}]; uniform float uLt; uniform float uLdim;
  // (x = quanto a pedra dali é de casa; y = a luz que chega)
  vec2 daCasa(vec3 p, vec3 n) {
    vec2 o = vec2(0.0);
    for (int i = 0; i < ${NL}; i++) {
      vec3 d = uLamp[i].xyz - p;
      float L = length(d);
      float s = 1.0 - smoothstep(0.08, 1.0, L / abs(uLamp[i].w));
      o.x = max(o.x, s);
      if (uLamp[i].w > 0.0) o.y += s * s * (0.3 + 0.7 * max(0.0, dot(n, d / max(L, 0.01)))) * (1.0 + 0.05 * sin(uLt * (4.0 + float(i)) + float(i) * 2.1));
    }
    return o;
  }`;
const FORCA_LAMP = '3.4';
// a pedra (rocha5, chao5)
export function casaQuente<M extends THREE.Material>(m: M, U: Luz5): M {
  const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey()];
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r);
    Object.assign(sh.uniforms, { uLamp, uLt: U.uT, uLdim: U.uDimA });
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\\n${GL_LAMP}`).replace(
      /outgoingLight = frio5\\(outgoingLight, [\\d.]+\\);/,
      `{
        vec2 h = daCasa(vP5, normalize(vG5));
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.66, 0.42) * h.y * ${FORCA_LAMP} * uLdim;
        float l11 = dot(outgoingLight, vec3(0.3, 0.55, 0.15));
        outgoingLight = mix(frio5(outgoingLight, 1.0), l11 * vec3(1.42, 0.88, 0.74), min(1.0, h.x * 1.7) * 0.92);
      }`,
    );
  };
  m.customProgramCacheKey = () => `casaQuente|${chave}`;
  return m;
}
// a madeira, o pano, o barro
export function naCasa(m: THREE.MeshLambertMaterial, U: Luz5) {
  const [antes, chave] = [m.onBeforeCompile, m.customProgramCacheKey()];
  m.onBeforeCompile = (sh, r) => {
    antes.call(m, sh, r);
    Object.assign(sh.uniforms, { uLamp, uLt: U.uT, uLdim: U.uDimA, uLorig: U.uOrig });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\\nvarying vec3 vLp; varying vec3 vLn; uniform vec3 uLorig;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\\nvLp = (modelMatrix * vec4(transformed, 1.0)).xyz - uLorig; vLn = mat3(modelMatrix) * objectNormal;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\\nvarying vec3 vLp; varying vec3 vLn;\\n${GL_LAMP}`)
      .replace('#include <opaque_fragment>', `{ vec2 h = daCasa(vLp, normalize(vLn) * (gl_FrontFacing ? 1.0 : -1.0)); outgoingLight += diffuseColor.rgb * vec3(1.0, 0.7, 0.46) * h.y * 2.2 * uLdim; }\\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `naCasa|${chave}`;
  return m;
}

// ══ OS TAPETES ══ pintados no chão (não têm altura): [o meio, a largura, o fundo, as cores: o campo, a barra, o fio; os rasgos]
const TAPETES: [number, number, number, number, [string, string, string]][] = [
  [5.0, -2.75, 6.0, 3.9, ['#5a4336', '#7c5a44', '#a08a78']], // embaixo da mesa, até a lareira
  [-2.05, -11.0, 2.3, 3.5, ['#4c4262', '#7a5a46', '#8e84a4']], // o das crianças
  [2.05, -11.2, 2.1, 3.3, ['#6a4e3e', '#453c58', '#97816e']],
  [6.15, -10.9, 2.0, 3.1, ['#463d5a', '#6c5040', '#7e7494']],
  [-7.35, -12.72, 1.4, 3.9, ['#6e5240', '#4a4160', '#9a8674']], // o das camas
  [-0.35, -3.75, 2.3, 1.8, ['#4a4160', '#745644', '#8a80a0']], // o do tear
  [-2.9, -20.7, 3.0, 1.2, ['#5e4638', '#453c58', '#8e7a6a']], // o da sapateira
  [3.7, -17.75, 1.5, 0.95, ['#4c4262', '#6c5040', '#857a9a']], // o da arca
];
function pintaTapete({ g, px, pz, m, r }: Telas5, [cx, cz, w, d, [campo, barra, fio]]: (typeof TAPETES)[number]) {
  const emX = w > d;
  const [L, A] = [Math.round(Math.max(w, d) * m), Math.round(Math.min(w, d) * m)];
  g.save();
  g.translate(px(cx), pz(cz));
  if (!emX) g.rotate(Math.PI / 2);
  g.rotate((r() - 0.5) * 0.05);
  g.translate(-L / 2, -A / 2);
  g.fillStyle = 'rgba(8,6,12,0.55)';
  g.fillRect(-4, -3, L + 9, A + 9); // (a sombra: é pano em cima de pedra)
  // a franja das duas pontas
  for (let y = 1; y < A - 2; y += 4) for (const x of [-6 - r() * 4, L - 1]) { g.fillStyle = fio; g.globalAlpha = 0.7; g.fillRect(x, y, 9 + r() * 3, 2); }
  g.globalAlpha = 1;
  g.fillStyle = campo;
  g.fillRect(0, 0, L, A);
  // as listras, de través, juntas nas pontas; e a barra em volta
  for (const [a, b, c] of [[0.03, 0.05, barra], [0.09, 0.02, fio], [0.13, 0.07, barra], [0.22, 0.015, fio]] as const) for (const x of [a * L, L - (a + b) * L]) { g.fillStyle = c; g.fillRect(x, 0, b * L, A); }
  g.fillStyle = barra;
  for (const y of [0, A - 7]) g.fillRect(0, y, L, 7);
  for (let x = L * 0.3; x < L * 0.69; x += L * 0.1) { g.fillStyle = barra; g.fillRect(x, A * 0.16, L * 0.045, A * 0.68); }
  // a trama, o desbotado de onde se pisa, e os fios puxados
  for (let y = 0; y < A; y += 2) { g.fillStyle = y % 4 ? 'rgba(10,8,14,0.24)' : 'rgba(190,176,186,0.07)'; g.fillRect(0, y, L, 1); }
  for (let k = 0; k < 40; k++) {
    g.fillStyle = r() < 0.6 ? 'rgba(20,16,26,0.13)' : 'rgba(170,156,172,0.06)';
    g.beginPath();
    g.ellipse(L * (0.2 + r() * 0.6), A * (0.2 + r() * 0.6), 8 + r() * 26, 5 + r() * 14, r() * 3, 0, 7);
    g.fill();
  }
  for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(46,41,58,0.95)'; const [x, y] = [r() < 0.5 ? r() * L * 0.12 : L - r() * L * 0.12, r() < 0.5 ? 0 : A - 5]; g.fillRect(x, y, 5 + r() * 12, 5); }
  g.restore();
}

// ══ O CHÃO ══ calçada""")
t("export const pintaCasa = (C: Caixa) => ({ g, px, pz, m, r }: Telas5) => {","export const pintaCasa = (C: Caixa) => (T5: Telas5) => {\n  const { g, px, pz, m, r } = T5;")
t("    z += h;\n  }\n};\n","    z += h;\n  }\n  for (const q of TAPETES) pintaTapete(T5, q);\n};\n")
# pedras: a beira clara
t("export function pedraDoLugar(B: Batch, mat: THREE.Material, x: number, z: number, nz: number, larg: number) {\n  const b = 0.025;",
"// A volta inteira (os lados e a quina lascada) é da pedra clara: é o contorno dela que se destaca da parede, igual em todas\nexport function pedraDoLugar(B: Batch, mat: THREE.Material, beira: THREE.Material, x: number, z: number, nz: number, larg: number) {\n  const b = 0.055;")
t("""  B.add(new THREE.Mesh(g.translate(x, 0, z), mat));
  const [a, c] = nz ? [larg + 0.12, 0.42] : [0.42, larg + 0.12];
  B.stone(a, 0.1, c, mat, x, 0.05, z); // (o pé)""","""  g.translate(x, 0, z);
  for (const q of g.groups) {
    const h = new THREE.BufferGeometry();
    for (const k of ['position', 'normal', 'uv']) {
      const at = g.attributes[k];
      h.setAttribute(k, new THREE.BufferAttribute((at.array as Float32Array).slice(q.start * at.itemSize, (q.start + q.count) * at.itemSize), at.itemSize));
    }
    B.add(new THREE.Mesh(h, q.materialIndex ? beira : mat));
  }
  g.dispose();
  const [a, c] = nz ? [larg + 0.12, 0.42] : [0.42, larg + 0.12];
  B.stone(a, 0.1, c, beira, x, 0.05, z); // (o pé)""")
# assinatura
t("export function arteCasaCheia(kit: Kit, B: Batch,","export function arteCasaCheia(kit: Kit, U: Luz5, B: Batch,")
t("  const MADEIRA = noEscuro(new THREE.MeshLambertMaterial({ color: 0x664638, emissive: 0x0c0807 }));\n  const COISAS = noEscuro(","  const baixa = aguaQual().q === 'baixa'; // (no celular em qualidade baixa, os enfeites pequenos somem)\n  const MADEIRA = naCasa(noEscuro(new THREE.MeshLambertMaterial({ color: 0x664638, emissive: 0x0c0807 })), U);\n  const COISAS = naCasa(noEscuro(")
t("emissive: 0x07060b }), 'claro');\n  const mad","emissive: 0x07060b }), 'claro'), U);\n  const mad")
t("const [tx, tz] = [5.1, -2.55];","const [tx, tz] = [4.55, -2.75];")
t("""  // (o monte ao pé de quem lê: o que já leu)
  for (const [i, a] of [0.2, -0.15, 0.35, 0].entries()) C_(new THREE.BoxGeometry(0.2, 0.055, 0.26).rotateY(a).translate(7.3, 0.03 + i * 0.057, -12.12), [COR.couro, COR.tinta, COR.papel, COR.ocre][i]);
""","")
# estante
t("const [z0, z1, h, x] = [-14.5, -11.7, 2.55, X1 - 0.36];","const [z0, z1, h, x] = [-14.9, -11.5, 3.3, X1 - 0.42];")
t("B.stone(0.36, h, 0.16, R.clara, X1 - 0.18, h / 2, z);","B.stone(0.42, h, 0.18, R.clara, X1 - 0.21, h / 2, z);")
t("B.stone(0.44, 0.13, z1 - z0 + 0.12, R.clara, X1 - 0.22,","B.stone(0.5, 0.15, z1 - z0 + 0.14, R.clara, X1 - 0.25,")
t("const pr = [0.12, 0.75, 1.35, 1.95];","const pr = [0.12, 0.76, 1.4, 2.04, 2.68];")
t("B.stone(0.33, 0.07, z1 - z0 - 0.02, R.clara, X1 - 0.165, y,","B.stone(0.39, 0.07, z1 - z0 - 0.02, R.clara, X1 - 0.195, y,")
t("        while (z < cheio - 0.05) {\n","        while (z < cheio - 0.05) {\n          if (y === pr[2] && Math.abs(z - LAMPADAS[1][2]) < 0.34) { z = LAMPADAS[1][2] + 0.35; continue; } // (o vão da lamparina)\n")
t("const [w, hb] = [0.05 + r() * 0.055, 0.3 + r() * 0.16];","const [w, hb] = [0.065 + r() * 0.07, 0.32 + r() * 0.17];")
t("C_(cx(0.2 + r() * 0.05, hb, w - 0.008, X1 - 0.17,","C_(cx(0.24 + r() * 0.06, hb, w - 0.01, X1 - 0.2,")
# sapateira
corta("    const [x0, x1] = [-4.4, -1.5];","    for (const s of [-1, 1]) pe(-0.86","""    const [x0, x1, D] = [-4.7, -1.5, 0.44];
    const ys = [0.16, 0.66, 1.16];
    for (const y of ys) M_(cx(x1 - x0, 0.06, D, (x0 + x1) / 2, y, Z0 + D / 2));
    for (const x of [x0 + 0.05, (x0 + x1) / 2, x1 - 0.05]) M_(cx(0.1, 1.2, D, x, 0.6, Z0 + D / 2));
    caixa(x0, 0, Z0, x1, 1.19, Z0 + D);
    const cs = [COR.couro, COR.ocre, COR.tinta, COR.barro2, COR.la2];
    for (const [j, xs] of [[0.36, 0.84, 1.3, 2.0, 2.76], [0.44, 1.12, 1.95, 2.42, 2.84], [0.42, 0.98, 1.5]].entries())
      xs.forEach((d, i) => {
        const cano = i % 2 === j % 2 ? 0.2 : 0.06 * (i % 3);
        for (const s of [-1, 1]) pe(x0 + d + s * 0.09, ys[j] + 0.03, Z0 + 0.25, Math.PI + s * 0.06 + (r() - 0.5) * 0.2, cs[(i * 2 + j) % 5], cano, 1.22);
      });
    // em cima dela, os ganchos: um chapéu, dois xales, uma bolsa
    M_(cx(x1 - x0, 0.12, 0.05, (x0 + x1) / 2, 2.26, Z0 + 0.03));
    for (const [d, w, h, cor] of [[0.45, 0.5, 0.8, COR.la2], [1.22, 0.42, 0.62, COR.ocre], [1.86, 0.52, 0.86, COR.tinta]]) pendura(x0 + d, 2.24, Z0 + 0.12, w, h, cor, 'x');
""")
t("    for (const s of [-1, 1]) pe(-0.86 + s * 0.09, 0, -19.55, 0.4 + s * 0.12, COR.couro, 0.2);","    for (const s of [-1, 1]) pe(-1.12 + s * 0.1, 0, -19.3, 0.4 + s * 0.12, COR.couro, 0.2, 1.15);")
t("a: number, cor: number, cano: number) => {\n","a: number, cor: number, cano: number, k = 1) => {\n")
t("    C_(g.rotateY(a).translate(x, y, z), cor);\n  };","    C_(g.scale(k, k, k).rotateY(a).translate(x, y, z), cor);\n  };")
# pendura (o corte dos casacos vira funcao)
t("  // ── A SAPATEIRA ──","""  // um pano pendurado pela gola: estreito em cima, pregueado embaixo (`eixo` = para onde ele se abre)
  const pendura = (x: number, y: number, z: number, w: number, h: number, cor: number, eixo: 'x' | 'z', lado = 1) => {
    const g = new THREE.PlaneGeometry(1, 1, 8, 5);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [u, v] = [p.getX(i), 0.5 - p.getY(i)];
      const l = u * w * (v < 0.02 ? 0.24 : v < 0.25 ? 0.74 : 0.8 + 0.2 * v);
      const f = lado * (0.022 * Math.cos(u * 5 * Math.PI) * v - 0.16 * u * u);
      p.setXYZ(i, eixo === 'x' ? x + l : x + f, y - v * h, eixo === 'x' ? z + f : z + l);
    }
    g.computeVertexNormals();
    C_(g, cor);
  };

  // ── A SAPATEIRA ──""")
corta("      // (o corte de um casaco pendurado pela gola","    }\n  }\n\n  // ── A PORTA ──","      pendura(x + 0.11, 1.96, z, w, h, cor, 'z');\n")
# tear maior
t("M_(em(cx(0.09, 1.62, 0.09, s * 0.56, 0.81, 0)));","M_(em(cx(0.11, 2.1, 0.11, s * 0.72, 1.05, 0)));")
t("M_(em(cx(0.1, 0.07, 0.6, s * 0.56, 0.035, 0)));","M_(em(cx(0.12, 0.08, 0.66, s * 0.72, 0.04, 0)));")
t(".rotateX(0.62).translate(s * 0.56, 0.32, -0.17)));",".rotateX(0.62).translate(s * 0.72, 0.32, -0.17)));")
t("[[1.5, 0.1], [0.42, 0.1], [0.98, 0.045]]) M_(em(new THREE.CylinderGeometry(q / 2, q / 2, 1.24, 7)","[[1.96, 0.12], [0.42, 0.12], [1.22, 0.05]]) M_(em(new THREE.CylinderGeometry(q / 2, q / 2, 1.6, 7)")
t("new THREE.PlaneGeometry(1.02, 1.04).translate(0, 0.96, 0)), new THREE.MeshLambertMaterial({ map: tx2, side: THREE.DoubleSide }));","new THREE.PlaneGeometry(1.32, 1.5).translate(0, 1.2, 0)), naCasa(noEscuro(new THREE.MeshLambertMaterial({ map: tx2, side: THREE.DoubleSide })), U));")
t("const [px, pz] = [x + Math.cos(a) * i * 0.25, z - Math.sin(a) * i * 0.25];","const [px, pz] = [x + Math.cos(a) * i * 0.33, z - Math.sin(a) * i * 0.33];")
t("caixa(px - 0.17, 0, pz - 0.17, px + 0.17, 1.62, pz + 0.17);","caixa(px - 0.18, 0, pz - 0.18, px + 0.18, 2.1, pz + 0.18);")
# arca maior
t("const [x0, x1, z0, z1, h] = [3.15, 4.68, -19.2, -18.55, 0.72];","const [x0, x1, z0, z1, h] = [2.72, 4.68, -19.35, -18.55, 0.86];")
t("pilha(3.52, -18.86, h, [COR.la2, COR.la, COR.ocre, COR.la], 0.5, 0.44);\n    pilha(4.2, -18.88, h, [COR.couro, COR.la2], 0.52, 0.46);","pilha(3.14, -18.94, h, [COR.la2, COR.la, COR.ocre, COR.la, COR.la2], 0.62, 0.54);\n    pilha(4.33, -18.94, h, [COR.ocre, COR.la, COR.la2], 0.58, 0.54);")
t("  const lustre = lustreDeFerro(kit, tx, 3.15, tz, M.H, 4, 62);","  const lustre = lustreDeFerro(kit, tx, 3.15, tz, M.H, 4, 30);")
t("  // ── junta tudo ──","""  // ── A LAREIRA ── no leste, de frente para quem chega: a base alta, a boca, a prateleira de madeira e o peito que sobe até o teto
  const fogo = { x: 8.5, y: 0.42, z: -2.9 };
  {
    const [z0, z1, xf] = [-4.55, -1.25, 8.02];
    const zm = (z0 + z1) / 2;
    const po = (xa: number, xb: number, ya: number, yb: number, a: number, b: number, mat: THREE.Material, anda = false) => {
      B.stone(xb - xa, yb - ya, b - a, mat, (xa + xb) / 2, (ya + yb) / 2, (a + b) / 2);
      boxes.push({ min: V(xa, ya, a), max: V(xb, yb, b) });
      if (anda) rects.push([xa, a, xb, b, yb]);
    };
    po(7.5, X1, 0, 0.4, z0 - 0.12, z1 + 0.12, R.clara, true); // (a base, onde se senta)
    for (const [a, b] of [[z0, z0 + 0.62], [z1 - 0.62, z1]]) po(xf, X1, 0.4, 1.78, a, b, R.clara, true);
    rects.push([xf, z0, X1, z1, 9]);
    // a verga em arco, de três aduelas
    for (const [a, b, y] of [[z0 + 0.62, zm - 0.36, 1.5], [zm - 0.36, zm + 0.36, 1.58], [zm + 0.36, z1 - 0.62, 1.5]]) po(xf, X1, y, 1.78, a, b, R.clara);
    B.stone(0.06, 1.4, 2.3, FULIGEM, X1 - 0.03, 1.0, zm);
    for (const [a, s] of [[z0 + 0.62, 1], [z1 - 0.62, -1]]) B.stone(X1 - xf - 0.12, 1.2, 0.04, FULIGEM, (xf + X1) / 2 + 0.06, 1.0, a + s * 0.02);
    B.stone(X1 - xf - 0.06, 0.03, 2.0, FULIGEM, (xf + X1) / 2 + 0.03, 0.415, zm);
    // a prateleira: uma viga só, e o que se deixa nela
    M_(cx(0.42 + X1 - xf - 0.2, 0.14, z1 - z0 + 0.5, (xf - 0.24 + X1) / 2, 1.85, zm));
    boxes.push({ min: V(xf - 0.26, 1.78, z0 - 0.25), max: V(X1, 1.92, z1 + 0.25) });
    for (const [dz, q, h] of [[-1.5, 0, 0.34], [-1.12, 1, 0], [-0.66, 2, 0.24], [0.72, 0, 0.27], [1.1, 1, 0], [1.52, 2, 0.3]]) {
      const [x, z] = [xf - 0.06, zm + dz];
      if (q === 0) C_(jarro(h * 0.42, h).translate(x, 1.92, z), COR.barro);
      else if (q === 1) for (let i = 0; i < 3; i++) C_(tigela(0.13, 0.08).translate(x, 1.92 + i * 0.055, z), i % 2 ? COR.barro2 : COR.osso, 0.9);
      else C_(new THREE.CylinderGeometry(0.075, 0.085, h, 9).translate(x, 1.92 + h / 2, z), COR.couro);
    }
    // o peito: estreita até o teto
    const [N, yt] = [7, M.H + 0.1];
    const g = new THREE.BoxGeometry(1, 1, 1, 1, N, 1);
    const p = g.attributes.position;
    const meia = (v: number) => 0.78 + 0.86 * Math.pow(1 - v, 2.2);
    const frente = (v: number) => 8.42 - 0.36 * Math.pow(1 - v, 2);
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i) + 0.5;
      p.setXYZ(i, p.getX(i) > 0 ? X1 + 0.05 : frente(v), 1.92 + v * (yt - 1.92), zm + Math.sign(p.getZ(i)) * meia(v));
    }
    g.computeVertexNormals();
    B.add(new THREE.Mesh(g, R.rocha));
    for (let i = 0; i < 9; i++) boxes.push({ min: V(frente(i / 9), 1.92 + (i / 9) * (yt - 1.92), zm - meia(i / 9)), max: V(X1, 1.92 + ((i + 1) / 9) * (yt - 1.92), zm + meia(i / 9)) });
    // as panelas e a concha, penduradas na viga; a panela no gancho, em cima do fogo
    if (!baixa) for (const [dz, q] of [[-1.42, 0.13], [1.44, 0.11]]) {
      C_(new THREE.CylinderGeometry(q, q * 0.92, 0.05, 10).rotateZ(Math.PI / 2).translate(xf - 0.05, 1.36, zm + dz), COR.barro2, 1.2);
      C_(cx(0.02, 0.26, 0.03, xf - 0.05, 1.62, zm + dz), COR.couro);
    }
    C_(torno([[0.001, 0], [0.16, 0.02], [0.24, 0.13], [0.23, 0.26], [0.26, 0.29], [0.2, 0.28], [0.001, 0.2]], 10).translate(fogo.x - 0.05, 1.02, fogo.z + 0.42), COR.breu, 1.6);
    C_(cx(0.025, 0.34, 0.025, fogo.x - 0.05, 1.42, fogo.z + 0.42), COR.breu, 1.6);
    // a lenha no fogo, e a pilha dela ao lado
    for (const [a, l, i, dy] of [[0.15, 1.05, 0.04, 0.09], [-0.25, 0.95, -0.05, 0.12], [0.5, 0.8, 0.22, 0.2]]) C_(new THREE.CylinderGeometry(0.075, 0.085, l, 7).rotateX(Math.PI / 2 + i).rotateY(a).translate(fogo.x + a * 0.2, fogo.y + dy, fogo.z), COR.couro2, 0.6);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4 - (j >> 1); i++) {
        const [z, y, q] = [-0.98 + i * 0.235 + (j % 2) * 0.115, 0.115 + j * 0.2, 0.1 + r() * 0.02];
        const l = 0.62 + r() * 0.1;
        M_(new THREE.CylinderGeometry(q, q, l, 7).rotateZ(Math.PI / 2).rotateX(r() * 3).translate(X1 - 0.36, y, z));
        C_(new THREE.CircleGeometry(q * 0.93, 7).rotateY(-Math.PI / 2).translate(X1 - 0.37 - l / 2, y, z), COR.ocre, 1.15);
      }
    caixa(X1 - 0.75, 0, -1.1, X1, 0.85, 0);
  }
  const brasa = new THREE.MeshBasicMaterial({ color: 0xc8481c });
  {
    const g = mergeGeometries(Array.from({ length: 16 }, () => new THREE.DodecahedronGeometry(0.04 + r() * 0.035).translate(fogo.x + (r() - 0.5) * 0.5, fogo.y + 0.05 + r() * 0.05, fogo.z + (r() - 0.5) * 1.05)))!;
    const q = new THREE.Mesh(g, brasa);
    q.userData.noCollide = q.userData.noPlan = q.userData.noShadow = true;
    kit.group.add(q);
  }
  const chama = (x: number, y: number, z: number, w: number, fase: number) => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
    sp.center.set(0.5, 0);
    sp.scale.set(w, (w * FLAME_H) / FLAME_W, 1);
    sp.position.set(x, y, z);
    sp.userData.noCollide = sp.userData.noPlan = true;
    kit.group.add(sp);
    return { sp, w, fase };
  };
  const chamas = [chama(fogo.x, fogo.y + 0.1, fogo.z - 0.02, 0.62, 0), chama(fogo.x + 0.12, fogo.y + 0.08, fogo.z - 0.36, 0.46, 2), chama(fogo.x + 0.1, fogo.y + 0.08, fogo.z + 0.34, 0.42, 4)];
  const brilho = kit.flameGlow(fogo.x - 0.2, fogo.y + 0.5, fogo.z, 2.8);
  const FORCA = 95;
  const luz = kit.light(7.75, 1.15, fogo.z, 0xffb47c, FORCA);
  luz.shadow = true;
  luz.ouve = 0.6;
  luz.range = 13;

  // ── AS LUZES DE CASA ── uma lamparina de barro, com a chama do tamanho de um dedo. O que a segura muda de lugar para lugar
  const lamparina = (x: number, y: number, z: number) => {
    C_(torno([[0.001, 0], [0.07, 0], [0.11, 0.05], [0.1, 0.085], [0.05, 0.07], [0.001, 0.06]], 9).translate(x, y - 0.12, z), COR.barro);
    chamas.push(chama(x, y - 0.06, z, 0.13, chamas.length * 1.7));
    if (!baixa) kit.flameGlow(x, y + 0.04, z, 0.8).material.opacity = 0.16;
  };
  for (const [x, y, z] of LAMPADAS.slice(1)) lamparina(x, y, z);
  {
    // a da parede (o lugar 2) e a das camas: um braço de ferro
    for (const i of [2, 6]) {
      const [x, y, z] = LAMPADAS[i];
      const p = i === 2 ? X1 : X0 + 0.62;
      C_(cx(Math.abs(x - p) + 0.12, 0.03, 0.03, (x + p) / 2, y - 0.14, z), COR.breu, 2);
      C_(new THREE.TorusGeometry(0.1, 0.014, 4, 9, 3.1).translate(0, 0, 0).rotateY(0).translate((x + p) / 2, y - 0.24, z), COR.breu, 2);
      C_(cx(0.03, 0.34, 0.07, p + (i === 2 ? -0.015 : 0.015), y - 0.2, z), COR.breu, 2);
    }
    // o pé de ferro (o lugar 4)
    const [x, y, z] = LAMPADAS[4];
    C_(new THREE.CylinderGeometry(0.018, 0.022, y - 0.14, 6).translate(x, (y - 0.14) / 2, z), COR.breu, 2);
    for (let i = 0; i < 3; i++) C_(new THREE.CylinderGeometry(0.014, 0.018, 0.34, 5).rotateX(1.0).rotateY((i * Math.PI * 2) / 3).translate(x + Math.sin((i * Math.PI * 2) / 3) * 0.14, 0.1, z + Math.cos((i * Math.PI * 2) / 3) * 0.14), COR.breu, 2);
    caixa(x - 0.12, 0, z - 0.12, x + 0.12, y, z + 0.12);
  }

  // ── AS COISAS DO CHÃO ── baixas, fora dos caminhos e das faixas
  const solta = (g: THREE.BufferGeometry, k: number, a: number, x: number, z: number, cor: number, tom = 1) => C_(g.scale(k, k, k).rotateY(a).translate(x, 0, z), cor, tom);
  {
    // o cavalo de rodas, e os três cubos que ele ia puxando
    const [x, z, a, k] = [-2.45, -12.15, 0.7, 1.25];
    for (const [g, c] of [
      [cx(0.44, 0.03, 0.17, 0, 0.09, 0), COR.couro],
      [cx(0.3, 0.13, 0.12, 0, 0.3, 0), COR.ocre],
      [cx(0.1, 0.22, 0.09, 0, 0, 0).rotateZ(-0.5).translate(0.17, 0.42, 0), COR.ocre],
      [cx(0.17, 0.085, 0.085, 0, 0, 0).rotateZ(-0.35).translate(0.25, 0.52, 0), COR.ocre],
      [cx(0.04, 0.2, 0.03, 0, 0, 0).rotateZ(-0.5).translate(0.115, 0.46, 0), COR.osso],
      [cx(0.03, 0.17, 0.05, 0, 0, 0).rotateZ(-0.4).translate(-0.18, 0.29, 0), COR.osso],
      ...[[-0.11, -0.045], [-0.11, 0.045], [0.11, -0.045], [0.11, 0.045]].map(([u, v]) => [cx(0.045, 0.16, 0.04, u, 0.18, v), COR.ocre] as [THREE.BufferGeometry, number]),
      ...[[-0.15, -0.1], [-0.15, 0.1], [0.15, -0.1], [0.15, 0.1]].map(([u, v]) => [new THREE.CylinderGeometry(0.065, 0.065, 0.03, 9).rotateX(Math.PI / 2).translate(u, 0.065, v), COR.barro] as [THREE.BufferGeometry, number]),
    ] as [THREE.BufferGeometry, number][]) solta(g, k, a, x, z, c, 1.1);
    caixa(x - 0.26, 0, z - 0.26, x + 0.26, 0.66, z + 0.26);
    if (!baixa) for (const [dx, dz, q, c, b] of [[0.62, 0.42, 0.14, COR.la2, 0.4], [0.82, 0.3, 0.14, COR.barro, 1.1], [0.72, 0.36, 0.13, COR.la, 0.2]]) {
      const y = c === COR.la ? 0.14 : 0;
      C_(cx(q, q, q, 0, q / 2, 0).rotateY(b).translate(x + dx, y, z + dz), c);
    }
  }
  {
    // o cesto, com o gato de pano dormindo em cima da roupa
    const [x, z] = GATO;
    C_(torno([[0.001, 0.01], [0.3, 0.01], [0.38, 0.27], [0.36, 0.31], [0.31, 0.25], [0.001, 0.2]], 12).translate(x, 0, z), COR.ocre, 0.9);
    C_(new THREE.SphereGeometry(0.27, 10, 5).scale(1.05, 0.42, 0.95).translate(x, 0.27, z), COR.la2);
    const gato = (g: THREE.BufferGeometry, c: number) => C_(g.rotateY(0.6).translate(x, 0.36, z), c, 1.1);
    gato(new THREE.SphereGeometry(0.16, 9, 6).scale(1.25, 0.72, 0.95).translate(-0.03, 0.05, 0), COR.osso);
    gato(new THREE.SphereGeometry(0.1, 8, 6).scale(1, 0.92, 1).translate(0.18, 0.09, 0.05), COR.osso);
    for (const q of [-0.05, 0.05]) gato(new THREE.ConeGeometry(0.036, 0.085, 4).translate(0.18, 0.2, 0.05 + q), COR.la2);
    gato(new THREE.TorusGeometry(0.17, 0.034, 5, 9, 2.6).rotateX(Math.PI / 2).rotateY(1.2).translate(0, 0.03, 0.02), COR.la2);
    gato(new THREE.SphereGeometry(0.085, 7, 5).scale(1.2, 0.5, 1).translate(-0.08, 0.15, 0.02), COR.ocre);
    caixa(x - 0.34, 0, z - 0.34, x + 0.34, 0.5, z + 0.34);
  }
  {
    // o berço, perto das camas
    const [x, z] = [-7.45, -9.25];
    for (const s of [-1, 1]) {
      M_(new THREE.TorusGeometry(0.42, 0.03, 5, 12, 1.7).rotateZ(-Math.PI / 2 - 0.85).translate(x, 0.45, z + s * 0.42));
      M_(cx(0.56, 0.5, 0.05, x, 0.42, z + s * 0.5));
      M_(cx(0.05, 0.3, 1.0, x + s * 0.27, 0.38, z));
    }
    M_(cx(0.5, 0.05, 1.0, x, 0.24, z));
    M_(cx(0.56, 0.22, 0.05, x, 0.76, z - 0.5));
    C_(dobrada(0.44, 0.2, 0.62).translate(x, 0.27, z + 0.14), COR.la);
    C_(dobrada(0.4, 0.13, 0.24).translate(x, 0.29, z - 0.32), COR.osso);
    caixa(x - 0.32, 0, z - 0.54, x + 0.32, 0.86, z + 0.54);
  }
  {
    // na parede do sul: o barril, o saco e a vassoura
    const [x, z] = [1.35, -0.42];
    M_(torno([[0.001, 0], [0.27, 0], [0.33, 0.28], [0.34, 0.45], [0.33, 0.62], [0.28, 0.88], [0.25, 0.88], [0.24, 0.82], [0.001, 0.82]], 12).translate(x, 0, z));
    for (const y of [0.17, 0.7]) C_(new THREE.CylinderGeometry(0.318, 0.312, 0.05, 12, 1, true).translate(x, y, z), COR.breu, 2);
    caixa(x - 0.33, 0, z - 0.33, x + 0.33, 0.88, z + 0.33);
    C_(torno([[0.001, 0], [0.26, 0.01], [0.31, 0.16], [0.27, 0.42], [0.13, 0.55], [0.17, 0.64], [0.001, 0.58]], 10).scale(1, 1, 0.85).translate(x - 0.72, 0, z + 0.06), COR.papel, 0.8);
    caixa(x - 1.0, 0, z - 0.2, x - 0.45, 0.6, z + 0.32);
  }

  // ── AS PAREDES ──
  {
    // o varal, de um arco ao outro, na parede do oeste
    const [x, z0, z1, y] = [X0 + 0.42, -5.62, -9.94, 3.7];
    const yy = (z: number) => y - 0.2 * (1 - (((z - (z0 + z1) / 2) * 2) / (z1 - z0)) ** 2);
    const N = 8;
    for (let i = 0; i < N; i++) {
      const [a, b] = [z0 + ((z1 - z0) * i) / N, z0 + ((z1 - z0) * (i + 1)) / N];
      const L = Math.hypot(b - a, yy(b) - yy(a));
      C_(new THREE.BoxGeometry(0.025, 0.025, L + 0.02).rotateX(-Math.atan2(yy(b) - yy(a), b - a)).translate(x, (yy(a) + yy(b)) / 2, (a + b) / 2), COR.papel);
    }
    const pano = (z: number, pts: [number, number][], cor: number) => {
      // (o corte, de frente: x = de lado, y = para baixo; depois as pregas)
      const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, -b)));
      const g = new THREE.ShapeGeometry(sh);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, x + 0.03 + 0.05 * Math.sin(p.getX(i) * 9 + z) * -p.getY(i), yy(z) + p.getY(i), z + p.getX(i));
      g.computeVertexNormals();
      C_(g, cor, 1.1);
    };
    pano(-6.35, [[-0.5, 0], [0.5, 0], [0.5, 1.3], [0.2, 1.36], [-0.12, 1.3], [-0.5, 1.38]], COR.osso);
    pano(-7.4, [[-0.2, 0], [0.2, 0], [0.52, 0.24], [0.42, 0.44], [0.25, 0.34], [0.27, 0.96], [-0.27, 0.92], [-0.25, 0.34], [-0.42, 0.44], [-0.52, 0.24]], COR.la);
    pano(-8.18, [[-0.09, 0], [0.09, 0], [0.09, 0.3], [0.2, 0.42], [0.14, 0.5], [-0.09, 0.4]], COR.ocre);
    pano(-8.5, [[-0.12, 0], [0.12, 0], [0.3, 0.16], [0.24, 0.28], [0.15, 0.22], [0.17, 0.56], [-0.17, 0.56], [-0.15, 0.22], [-0.24, 0.28], [-0.3, 0.16]], COR.la2);
    pano(-9.3, [[-0.38, 0], [0.38, 0], [0.4, 0.98], [0, 1.04], [-0.4, 0.96]], COR.ocre);
  }
  // os dois panos de parede: listras largas e barrado (nada que lembre escrita)
  {
    const c = document.createElement('canvas');
    [c.width, c.height] = [56, 80];
    const g = c.getContext('2d')!;
    const faixas: [number, string][] = [[6, '#5c4458'], [3, '#a08a78'], [12, '#7a5340'], [3, '#4a4160'], [4, '#a08a78'], [18, '#4a4160'], [3, '#a08a78'], [12, '#84583f'], [4, '#4a4160'], [9, '#6a4c40']];
    let y = 0;
    for (const [h, cor] of faixas) {
      for (let j = 0; j < h; j++, y++) for (let x = 0; x < 56; x++) {
        g.fillStyle = h >= 12 && Math.floor(x / 7) % 2 && j > 2 && j < h - 3 ? '#97765c' : cor;
        g.fillRect(x, y, 1, 1);
        g.fillStyle = (x + y) % 2 ? 'rgba(10,8,14,0.22)' : 'rgba(220,206,216,0.05)';
        g.fillRect(x, y, 1, 1);
      }
    }
    for (let x = 0; x < 56; x += 3) { g.fillStyle = '#a08a78'; g.fillRect(x, 74, 1, 6); g.clearRect(x + 1, 74, 2, 6); }
    const tx3 = new THREE.CanvasTexture(c);
    tx3.magFilter = tx3.minFilter = THREE.NearestFilter;
    tx3.generateMipmaps = false;
    tx3.colorSpace = THREE.SRGBColorSpace;
    const gs = [[2.05, 2.9, 3.0, 2.2], [1.9, 2.6, 2.9, 1.9]].map(([w, h], i) => {
      const q = new THREE.PlaneGeometry(w, h, 12, 4);
      const p = q.attributes.position;
      for (let k = 0; k < p.count; k++) p.setZ(k, 0.05 + 0.03 * Math.sin(p.getX(k) * 6.5) * (0.5 - p.getY(k) / h));
      q.computeVertexNormals();
      if (i) return q.rotateY(-Math.PI / 2).translate(X1 - 0.02, 2.55, -10.12);
      return q.translate(3.15, 2.95, Z0 + 0.02);
    });
    const q = new THREE.Mesh(mergeGeometries(gs)!, naCasa(noEscuro(new THREE.MeshLambertMaterial({ map: tx3, alphaTest: 0.5, side: THREE.DoubleSide, emissive: 0x050408 })), U));
    q.userData.noCollide = q.userData.noPlan = true;
    q.receiveShadow = true;
    kit.group.add(q);
    M_(new THREE.CylinderGeometry(0.035, 0.035, 2.35, 7).rotateZ(Math.PI / 2).translate(3.15, 4.42, Z0 + 0.07));
    M_(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 7).rotateX(Math.PI / 2).translate(X1 - 0.07, 3.87, -10.12));
  }
  // na parede do sul: uma prateleira comprida, com o que se guarda, e as réstias penduradas embaixo
  {
    const [x0, x1, y] = [-2.2, 1.7, 1.98];
    M_(cx(x1 - x0, 0.06, 0.32, (x0 + x1) / 2, y, Z1 - 0.16));
    for (const x of [x0 + 0.3, (x0 + x1) / 2, x1 - 0.3]) M_(cx(0.08, 0.28, 0.24, x, y - 0.16, Z1 - 0.12));
    caixa(x0, y - 0.3, Z1 - 0.32, x1, y + 0.05, Z1, false);
    rects.push([x0, Z1 - 0.32, x1, Z1]);
    for (const [d, q, h] of [[0.3, 0, 0.42], [0.78, 1, 0.3], [1.3, 2, 0.24], [1.95, 0, 0.34], [2.45, 1, 0.36], [3.0, 2, 0.2], [3.5, 0, 0.46]]) {
      const g = q === 0 ? jarro(h * 0.4, h) : q === 1 ? new THREE.CylinderGeometry(0.13, 0.15, h, 10).translate(0, h / 2, 0) : cx(0.4, h, 0.24, 0, h / 2, 0);
      C_(g.translate(x0 + d, y + 0.03, Z1 - 0.17), [COR.barro, COR.la2, COR.couro][q]);
    }
    if (!baixa) for (const d of [0.95, 1.4, 2.7]) for (let i = 0; i < 5; i++) C_(new THREE.IcosahedronGeometry(0.055, 0).translate(x0 + d + (i % 2 ? 0.035 : -0.035), y - 0.14 - i * 0.085, Z1 - 0.2), i % 2 ? COR.ocre : COR.osso);
  }
  // os riscos de altura, na quina das camas: talhados a faca, cada ano um pouco acima
  for (const [y, w, s] of [[0.62, 0.1, 0], [0.74, 0.13, 1], [0.83, 0.09, 0], [0.95, 0.12, 1], [1.02, 0.08, 0], [1.13, 0.13, 1], [1.24, 0.1, 0]]) C_(cx(0.012, 0.022, w, X0 + 0.625, y, -10.78 + (s ? 0.02 : -0.02)), COR.breu, 0.8);

  // ── A GUARDA DO PATAMAR ── a beira comida por quem se apoiou, um xale largado em cima e a caneca que alguém esqueceu
  {
    const { x0, x1, y, z } = M.guarda;
    const g = new THREE.BoxGeometry(x1 - x0, 0.6, 0.16, 26, 3, 2).toNonIndexed();
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)];
      const come = 0.012 + 0.03 * Math.exp(-(((a - 0.35) / 0.3) ** 2)) + 0.014 * (1 + Math.sin(a * 9 + c * 11));
      if (b > 0.29) p.setXYZ(i, a, b - come, c * (0.82 + 0.1 * Math.sin(a * 13)));
    }
    g.computeVertexNormals();
    B.add(new THREE.Mesh(g.translate((x0 + x1) / 2, y + 0.3, z), R.rocha));
    // o xale: cai dos dois lados
    const xale = new THREE.PlaneGeometry(1, 1, 7, 12);
    const q = xale.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const [u, v] = [q.getX(i), q.getY(i)];
      const s = v * 0.98 + 0.12; // (ao longo do pano; 0 = em cima da guarda)
      const cima = Math.min(1, Math.max(-1, s / 0.1));
      q.setXYZ(i, x0 + 1.12 + u * 0.62 + 0.03 * Math.sin(v * 7), y + 0.615 - Math.max(0, Math.abs(s) - 0.09), z + cima * 0.105 + 0.018 * Math.sin(u * 17) * Math.min(1, Math.abs(s) * 3) * Math.sign(s || 1));
    }
    xale.computeVertexNormals();
    C_(xale, COR.ocre, 1.05);
    C_(new THREE.LatheGeometry([[0.001, 0], [0.05, 0], [0.055, 0.1], [0.045, 0.1], [0.04, 0.02], [0.001, 0.02]].map(([a, b]) => new THREE.Vector2(a, b)), 9).translate(x1 - 0.22, y + 0.575, z), COR.barro);
    boxes.push({ min: V(x1 - 0.28, y + 0.57, z - 0.06), max: V(x1 - 0.16, y + 0.68, z + 0.06) }, { min: V(-8.82, y + 0.6, z - 0.1), max: V(-8.62, y + 0.85, z + 0.1) });
  }

  // ── junta tudo ──""")
t("  return lustre;\n}\n","""  return {
    anda(t: number) {
      lustre.anda(t);
      const k = 1 + 0.06 * Math.sin(t * 5.3) + 0.05 * Math.sin(t * 11.7 + 1) + 0.03 * Math.sin(t * 19);
      luz.intensity = FORCA * k;
      brilho.material.opacity = 0.32 * k * fxDim.value;
      brasa.color.setRGB(0.58 + 0.1 * Math.sin(t * 2.1), 0.07, 0.015).multiplyScalar(0.5 + 0.5 * fxDim.value);
      for (const c of chamas) {
        c.sp.material.map = kit.frame(t * 9 + c.fase, true);
        c.sp.scale.y = ((c.w * FLAME_H) / FLAME_W) * (0.94 + 0.09 * Math.sin(t * (6 + (c.fase % 3)) + c.fase));
      }
    },
  };
}
""")
t("  porta: number; // o z da porta\n}","  porta: number; // o z da porta\n  guarda: { x0: number; x1: number; y: number; z: number }; // a do patamar: de x0 a x1, em cima de y, no meio de z\n}\nconst GATO = [1.92, -12.2]; // o cesto")
t("  const { X0, X1, Z0, Z1 } = M.caixa;\n  const baixa","  const { X0, X1, Z0, Z1 } = M.caixa;\n  const FULIGEM = new THREE.MeshLambertMaterial({ color: 0x1c161a, emissive: 0x060405 });\n  const baixa")
open(f,'w').write(s)

f='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/c5quemvemla.ts'
s=open(f).read()
t("arteCasaCheia, biombo,","arteCasaCheia, biombo, casaQuente,")
t("  const ROCHA = segura(rocha5(U, { brilho: 1.2 }), 0.3);","  const ROCHA = casaQuente(segura(rocha5(U, { brilho: 1.2 }), 0.3), U); // (perto do fogo, a pedra é de casa: `LAMPADAS`)")
t("  const LISA = segura(rocha5(U, { claro: 1.45, brilho: 1.2, sulcos: 0 }), 0.32);","  const LISA = casaQuente(segura(rocha5(U, { claro: 1.45, brilho: 1.2, sulcos: 0 }), 0.32), U);")
t("  const PEDRA = segura(rocha5(U, { claro: 0.74, brilho: 0.3, sulcos: 0 }), 0.13);","  const PEDRA = casaQuente(segura(rocha5(U, { claro: 0.74, brilho: 0.3, sulcos: 0 }), 0.12), U);")
t("[], chao5(U, SALA.caixa, {","[], casaQuente(chao5(U, SALA.caixa, {")
t("pinta: pintaCasa(SALA.caixa) })));","pinta: pintaCasa(SALA.caixa) }), U)));")
t("    pedraDoLugar(B, PEDRA, x, z, nz, larg);","    pedraDoLugar(B, PEDRA, LISA, x, z, nz, larg);")
t("  B.stone(PAT.x1 - PAT.x0, 0.6, 0.16, LISA, (PAT.x0 + PAT.x1) / 2, PAT.y + 0.3, PAT.z0 + 0.08);\n","  // (o desenho dela, gasto, está em `arteCasaCheia`)\n")
t("arteCasaCheia(kit, B, {","arteCasaCheia(kit, U, B, {")
t("porta: SALA.mundo.saida.z }","porta: SALA.mundo.saida.z, guarda: { x0: PAT.x0, x1: PAT.x1, y: PAT.y, z: PAT.z0 + 0.08 } }")
t('"alavanca": [-1.7, -8.75]','"alavanca": [1.6, -9.0]')
t("a: [0.6, -0.12], b: [0, 0], c: [-0.03, -0.62], d: [0.02, 0.62]","a: [0.85, -0.12], b: [0, 0], c: [-0.1, -0.97], d: [0.1, 0.68]")
t("  kit.torch(X0 + 0.06, 3.3, -5.3, 1, 0, 0.4, 0xff9a3c, 16);\n","")
t("  kit.torch(X1 - 0.06, 3.3, -10.25, -1, 0, 2.2, 0xff9a3c, 18);\n","")
t("// ══ A LUZ ══ (a mais forte é a da mesa, em `casa`)","// ══ A LUZ ══ (a mais forte é a da lareira, em `casa`; as lamparinas são conta no material)")
t("0, 1, 3.1, 0xff9a3c, 24);","0, 1, 3.1, 0xff9a3c, 16);")
open(f,'w').write(s)
