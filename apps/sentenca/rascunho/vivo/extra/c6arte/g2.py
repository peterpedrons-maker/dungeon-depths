exec(open('/tmp/claude-0/s/744101831698/scratchpad/c6arte/g1.py').read().split("A='src")[0])
A='src/scene/rooms/c6arte.ts'
s=open(A).read()
i=s.index("const VEIOS = /* glsl */ `"); j=s.index("  }`;",i)+5
s=s[:i]+"""const VEIOS = /* glsl */ `
  uniform vec2 uVe; uniform float uVk; uniform float uVr;
  float veio6(float a, float y, out float h){
    float g = y + 0.05 * a - 0.5 * ru6(vec2(a * 0.24, 4.0)) - 0.17 * ru6(vec2(a * 0.95, 8.0)) - 0.045 * ru6(vec2(a * 3.7, 2.0));
    float i = floor(g / 0.92);
    float r = h6(vec2(i, 3.0));
    float d = g - (i + 0.5) * 0.92 - 0.42 * (r - 0.5);
    float tem = smoothstep(uVr, uVr + 0.3, ru6(vec2(a * 0.33 + i * 7.3, i * 1.7)));
    tem *= max(smoothstep(uVe.x, uVe.x - 0.15, y), smoothstep(uVe.y, uVe.y + 0.15, y)) * smoothstep(0.25, 0.45, y);
    float fw = max(length(vec2(dFdx(y), dFdy(y))), 1e-4);
    // (um veio e, rente a ele, um fio mais fraco; engrossam, afinam e se apagam aos poucos: nada de traço reto nem falhado, que é do risco do dado)
    float w = 0.004 + 0.034 * pow(ru6(vec2(a * 1.7, i + 20.0)), 2.0);
    float c = 0.25 + 0.75 * ru6(vec2(a * 2.9, i * 3.1));
    float l = (1.0 - smoothstep(w, w + fw, abs(d))) * c * min(1.0, w * 2.0 / fw + 0.3);
    float d2 = d - 0.07 - 0.1 * ru6(vec2(a * 0.7, i + 40.0));
    l = max(l, (1.0 - smoothstep(0.004, 0.004 + fw, abs(d2))) * 0.42 * smoothstep(0.35, 0.7, ru6(vec2(a * 1.3 + 9.0, i))) * min(1.0, 0.01 / fw + 0.35));
    h = exp(-abs(d) / 0.17) * tem * c;
    return l * tem;
  }`;"""+s[j:]
open(A,'w').write(s)
ed(A,[
("vn((u + torce) * 8, v * 8, 8, 8, 1) * 0.54 + vn((u + torce) * 19, v * 17, 19, 17, 2) * 0.28 + vn(u * 43, v * 40, 43, 40, 3) * 0.18; // (a lasca tem o dobro da largura em altura, não mais)",
 "vn((u + torce) * 7, v * 5, 7, 5, 1) * 0.6 + vn((u + torce) * 18, v * 11, 18, 11, 2) * 0.26 + vn(u * 43, v * 27, 43, 27, 3) * 0.14;"),
("vec2(6.0, 4.0))","vec2(6.0, 3.2))"),
])
P='src/scene/rooms/c6papelempeArte.ts'
ed(P,[
("ex6 += (0.03 + 0.13 * mancha) * (0.55 + 0.45 * fundo);","ex6 += (0.02 + 0.62 * mancha * mancha) * (0.2 + 0.8 * fundo) * (1.0 - 0.75 * exp(-max(lado, 0.0) / 0.5)); // (junto do corte, quase preta)"),
("ex6 += P6.x > -7.139 && lado < 0.05 ? 1.5 : 0.0;","ex6 += lado < 0.05 ? 1.9 * pow(clamp((-7.02 - P6.x) / 0.12, 0.0, 1.0), 1.5) * (0.5 + 0.7 * ru6(P6.yx * vec2(3.0, 9.0))) : 0.0;"),
("dentro * 0.75 * exp(-max(lado, 0.0) / 0.035);","dentro * 0.8 * exp(-max(lado, 0.0) / 0.012) * smoothstep(0.25, 0.7, ru6(vec2(P6.y * 2.3, 1.0)));"),
("(N6.y > 0.4 ? 2.3 : 1.7) * pow(gu, 1.9)","(N6.y > 0.4 ? 3.0 : 1.9) * pow(gu, 1.9)"),
("smoothstep(y, 6, 11.5)","smoothstep(y, 5.6, 9.2)"),
("smoothstep(7.0, 12.0, vP.y);","smoothstep(6.6, 9.6, vP.y);"),
])
# ══ s2
Q='src/scene/rooms/c6porumtrizArte.ts'
s=open(Q).read()
i=s.index("  float rk = exp("); j=s.index("}`;",i)
s=s[:i]+"""  float dc = max(dot(N6, normalize(rl)), 0.0);
  float rk = exp(-rh * rh / 7.5) * (0.4 + 0.6 * smoothstep(-1.0, 11.0, P6.y)) * (0.1 + 0.9 * dc);
  rk *= 0.75 + 0.5 * ru6(vec2(rt * 34.0, 3.0)); // (cai em fios, como passa pela racha)
  if (aqui) {
    if (P6.z < -9.02) {
      float ff = clamp((-9.0 - P6.z) / 2.2, 0.0, 1.0);
      rk *= mix(1.0, 0.55, ff) * (P6.x < -0.32 || P6.x > 2.42 ? 0.25 : 1.0);
      if (N6.z > 0.5 && P6.z < -11.0) rk *= 0.12; // (o fundo do poço, atrás das pedras: escuro, para elas se lerem)
    }
    // a luz bate de chapa na frente da torre, nas prateleiras, nas pedras e na calha
    float tx = (P6.x - 1.05) / 1.9;
    rk += 0.5 * exp(-tx * tx) * smoothstep(-11.0, -9.6, P6.z) * smoothstep(-7.6, -8.8, P6.z) * smoothstep(3.0, 5.4, P6.y) * max(N6.z, 0.0) * (0.75 + 0.5 * ru6(P6.xy * vec2(2.2, 0.5)));
    if (P6.x > 2.38 && P6.z > -9.0 && P6.z < -5.0 && P6.y < 5.05) rk *= 0.03; // (a alcova tem teto)
  } else rk *= 0.5;
  ex6 += 3.4 * rk;
"""+s[j:]
open(Q,'w').write(s)
ed(Q,[
("    pecas: pedra6(U, { geo: true, alto: [9, 16] }),\n    ferro: pedra6(U, { tom: 0.5, liso: 0.7 }),","    pecas: pedra6(U, { geo: true, alto: [9, 16] }),\n    parede: pedra6(U, { geo: true, alto: [9, 16], veios: { v: new THREE.Vector2(1.1, 3.0), k: 0.6, raro: 0.5 } }),\n    ferro: pedra6(U, { tom: 0.9, liso: 0.7, amb: 0.12, luz: 0.3 }),"),
("tom: 0.8 }),\n    degrau: pedra6(U, { tom: 1.18, amb: 0.18 }),","tom: 0.95 }),\n    degrau: pedra6(U, { tom: 1.25, amb: 0.085 }),"),
("pedra6(A.U, { geo: true, tom: 0.62 })","pedra6(A.U, { geo: true, tom: 1.15, amb: 0.14, luz: 0.3 })"),
("  kit.group.add(M.malha(A.pecas));\n  kit.group.add(gradesS2(A, S), rachaS2());","  kit.group.add(M.malha(A.parede));\n  kit.group.add(gradesS2(A, S), rachaS2(), feixeS2());"),
("// ══ AS DUAS PEDRAS ══","""// ══ O FEIXE ══ a luz da racha no ar: véus de través, um atrás do outro, do teto ao chão, e um ao comprido (um desenho). Vê-se de frente e de lado
function feixeS2() {
  const pos: number[] = [];
  const q: number[] = []; // de lado (m), a altura, a semente, a largura em cima
  const nor: number[] = [];
  const quad = (a: THREE.Vector3, b: THREE.Vector3, y0: number, L: number, s: number, meio: number) => {
    const n = V(b.z - a.z, 0, a.x - b.x).normalize();
    const c = [[a, y0, -L], [b, y0, L], [b, H - 0.05, L], [a, H - 0.05, -L]] as const;
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [p, y, u] = c[i];
      pos.push(p.x, y, p.z);
      q.push(u, y, s, meio);
      nor.push(n.x, n.y, n.z);
    }
  };
  for (const [k, [x0, z0, x1, z1]] of RACHA.entries()) {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.6) / n;
      const [x, z] = [x0 + (x1 - x0) * u, z0 + (z1 - z0) * u];
      quad(V(x - 2, 0, z), V(x + 2, 0, z), 0.02, 2, i + k * 9, 0);
    }
    quad(V(x0, 0, z0), V(x1, 0, z1), 0.02, Math.hypot(x1 - x0, z1 - z0) / 2, 7 + k * 9, 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aQ', new THREE.Float32BufferAttribute(q, 4));
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { uT: fxClock, uDim: fxDim },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec4 aQ; varying vec4 vQ; varying float vF; void main(){ vQ = aQ; vec4 mv = modelViewMatrix * vec4(position, 1.0); vF = abs(dot(normalize(normalMatrix * normal), normalize(mv.xyz))) * smoothstep(0.4, 2.0, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: /* glsl */ `
        varying vec4 vQ; varying float vF; uniform float uT; uniform float uDim;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
        void main(){
          float a = vQ.x, desce = (12.0 - vQ.y) / 12.0;
          float s = 0.22 + 0.62 * desce;                       // (abre-se ao descer)
          float v = vQ.w > 0.5 ? 0.5 : exp(-a * a / (2.0 * s * s)) * mix(1.0, 0.5, desce);
          // os fios de luz, em pé, que mal se mexem
          float f = n(vec2(a / (0.35 + desce) * 2.6 + vQ.z * 5.0 + uT * 0.02, vQ.y * 0.1 + vQ.z)) * 0.65 + n(vec2(a / (0.35 + desce) * 7.0 + vQ.z * 3.0 - uT * 0.03, 2.0)) * 0.35;
          v *= smoothstep(0.25, 0.75, f) * (1.0 - 0.75 * smoothstep(0.55, 1.0, desce)) * vF * 0.085;
          gl_FragColor = vec4(vec3(v) * uDim, 1.0);
        }`,
    }),
  );
  m.renderOrder = 5;
  return enfeite(m);
}

// ══ AS DUAS PEDRAS ══"""),
])
s=open('src/scene/rooms/c6porumtriz.ts').read()
print(s.count("forca: 1.5, alcance: 3.4"),s.count("forca: 1.5, alcance: 3 }"),s.count("forca: 1.6, alcance: 5"))
s=s.replace("forca: 1.5, alcance: 3.4","forca: 2.5, alcance: 3.8").replace("forca: 1.5, alcance: 3 }","forca: 1.7, alcance: 3 }").replace("forca: 1.6, alcance: 5","forca: 3.0, alcance: 5.5")
open('src/scene/rooms/c6porumtriz.ts','w').write(s)
