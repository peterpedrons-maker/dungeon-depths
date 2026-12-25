// ══ AS FIGURAS DA VIGA ══ em relevo, uma de cada lado: UMA SALA com CINCO LIVROS (a da entrada); UM DADO entre DUAS MESAS (a do fundo). A mesma conta de alturas do mural da s5
// e da laje de DENTRO (s11): dela saem a malha e o desenho da luz
const PPM = 170;
const [FL, FH] = [5.6, 1.42];
interface Peca {
  f: Forma;
  tom: number;
  vao?: boolean;
}
const hs = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const vn = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((t) => t * t * (3 - 2 * t));
  return (hs(i, j) * (1 - u) + hs(i + 1, j) * u) * (1 - v) + (hs(i, j + 1) * (1 - u) + hs(i + 1, j + 1) * u) * v;
};
const [CORTE, VAO, CAMPO, CLARO] = [0.5, 0.05, 0.13, 1];
const ZC = 0.018; // (o campo sai isto da face do fundo)
const PISO = 0.12;
// a borda gasta: come um pouco do contorno, mais nuns sítios que noutros
const gasto = (x: number, y: number) => 0.007 * vn(x * 11, y * 11) + 0.016 * Math.max(0, vn(x * 5.3 + 7, y * 5.3) - 0.66) * 3;
// a almofada: `d` = quanto falta para a beira; sobe em curva até `r` e fica
const cheia = (d: number, r: number, base: number, alto: number) => (d < 0 ? -1 : base + alto * Math.sqrt(1 - (1 - cl(d / r)) ** 2));
// o veio da madeira: riscos compridos que ondulam (`u` ao comprido, `v` ao través)
const veio = (u: number, v: number, s: number) => {
  const g = v * 46 + 2.4 * vn(u * 1.7, s) + 1.2 * vn(u * 5, s + 3) + 5 * Math.exp(-(((u - 0.31) * 7) ** 2 + ((v - 0.06) * 22) ** 2));
  return -0.0042 * Math.pow(Math.abs(Math.sin(g)), 6) - 0.002 * vn(u * 9, v * 90 + s);
};

// UM LIVRO ABERTO, de pé, virado para quem olha: as duas folhas nascem da lombada, fazem barriga e tornam a descer; por baixo delas veem-se as outras, e a capa sobra em volta
const livro = (cx: number, y0: number, s: number): Peca[] => {
  const [W, A0] = [0.29, 0.52];
  const sobe = (a: number) => 0.12 * Math.sin(Math.pow(cl(a / W), 0.62) * 2.35);
  const falta = (a: number, h: number, e: number) => Math.min(W + e - a, h - sobe(a) + e * 0.8, A0 - 0.09 + sobe(a) + e * 0.5 - h);
  const barriga = (a: number) => 0.026 + 0.062 * Math.sin(Math.PI * Math.pow(cl(a / W), 0.55) * 0.93);
  const linha = (a: number, h: number, lado: number) => {
    const k = Math.round((h - sobe(a) - 0.085) / 0.068);
    const fim = W * (0.84 - 0.3 * (k === 4 ? 1 : 0) - 0.1 * hs(k, s + lado));
    return k >= 0 && k <= 4 && a > W * 0.2 && a < fim && Math.abs(h - sobe(a) - 0.085 - k * 0.068) < 0.0095;
  };
  const q = [cx - W - 0.05, y0 - 0.04, cx + W + 0.05, y0 + A0 + 0.1] as const;
  return [
    { f: cabe((x, y) => cheia(falta(Math.abs(x - cx), y - y0, 0.04) - gasto(x, y), 0.016, 0.016, 0.018), ...q), tom: 0.42 },
    { f: cabe((x, y) => {
      const [a, h] = [Math.abs(x - cx), y - y0];
      const d = falta(a, h, 0.012) - 0.3 * gasto(x, y);
      if (d < 0) return -1;
      // (as folhas de baixo: três degraus miúdos na beira de fora)
      const g = W - a;
      const degrau = g < 0.034 ? -0.0085 * Math.ceil(cl(1 - g / 0.034) * 3) : 0;
      return Math.max(0.02, barriga(Math.min(a, W)) * (0.9 + 0.1 * cl(d / 0.012)) + degrau - (a < 0.012 ? 0.02 * (1 - a / 0.012) : 0) - (linha(a, h, Math.sign(x - cx)) ? 0.007 : 0));
    }, ...q), tom: CLARO },
    { f: cabe((x, y) => {
      const [a, h] = [Math.abs(x - cx), y - y0];
      return falta(a, h, 0) > 0 && linha(a, h, Math.sign(x - cx)) ? barriga(a) + 0.0006 : -1;
    }, ...q), tom: 0.42 },
  ];
};
// A SALA, em corte: o chão, as duas paredes, o teto, de pedra em fiadas; o vão da porta, ao fundo, num canto
const [SX0, SX1, SY1] = [0.3, 5.3, 1.32];
const PORTA = 4.72;
const G0 = 0.14;
const naSala = (x: number, y: number) => Math.min(x - SX0 - G0, SX1 - G0 - x, y - PISO, SY1 - G0 - y) - 0.4 * gasto(x + 3, y);
const arco = (x: number, y: number, e: number) => {
  const [a, h] = [Math.abs(x - PORTA), y - PISO];
  return h < 0.56 ? 0.21 + e - a : 0.21 + e - Math.hypot(a, h - 0.56);
};
const junta = (x: number, y: number) => {
  const lado = x < SX0 + G0 || x > SX1 - G0;
  const u = lado ? y - PISO : x - SX0;
  const p = lado ? 0.235 : 0.52;
  const f = Math.abs(((u + p * 0.5) % p) - p * 0.5);
  return f < 0.0065 && (lado ? y > PISO && y < SY1 - G0 : y > PISO) ? -0.014 : 0;
};
const SALA_: Peca[] = [
  { f: cabe((x, y) => (naSala(x, y) > 0 ? 0.0015 : -1), SX0, 0, SX1, SY1), tom: VAO, vao: true },
  { f: cabe((x, y) => {
    if (naSala(x, y) > 0) return -1;
    const d = Math.min(x - SX0, SX1 - x, SY1 - y, y + 0.02) - gasto(x, y);
    const z = cheia(Math.min(d, d < 0 ? d : -naSala(x, y)), 0.028, 0.03, 0.042);
    return z < 0 ? -1 : Math.max(0.012, z + junta(x, y) + 0.004 * (vn(x * 24, y * 24) - 0.5));
  }, SX0, 0, SX1, SY1), tom: CORTE },
  { f: cabe((x, y) => (y < PISO || arco(x, y, 0.075) < 0 || arco(x, y, 0) > 0 ? -1 : Math.max(0.01, cheia(Math.min(arco(x, y, 0.075), -arco(x, y, 0)) - 0.4 * gasto(x, y), 0.03, 0.008, 0.026))), PORTA - 0.32, PISO, PORTA + 0.32, 1.1), tom: 0.36 },
  ...[0.86, 1.62, 2.38, 3.14, 3.9].flatMap((x, i) => livro(x, PISO + 0.035, i)),
];
// UMA MESA, de frente: o tampo de duas tábuas, a cinta, duas pernas que afinam para o pé
const mesa = (cx: number, s: number): Peca[] => [
  ...[-1, 1].map((l): Peca => ({ f: cabe((x, y) => {
    const u = l * (x - cx);
    const t = (y - PISO) / 0.8;
    const [a, b] = [0.555 + 0.035 * (1 - t), 0.705];
    const d = Math.min(u - a, b - u, y - PISO) - 0.6 * gasto(x, y);
    if (t < 0 || t > 1 || d < 0) return -1;
    const v = (2 * (u - a)) / (b - a) - 1;
    return 0.022 + 0.05 * Math.sqrt(Math.max(0, 1 - v * v * 0.92)) + veio(y, u, s + l) * 0.8;
  }, cx - 0.76, PISO, cx + 0.76, PISO + 0.8), tom: 0.92 })),
  { f: cabe((x, y) => {
    const d = Math.min(x - cx + 0.6, cx + 0.6 - x, y - PISO - 0.665) - 0.5 * gasto(x, y);
    return d < 0 || y > PISO + 0.82 ? -1 : cheia(d, 0.014, 0.018, 0.018) + veio(x - cx + 0.7, y - PISO - 0.67, s + 5);
  }, cx - 0.62, PISO + 0.64, cx + 0.62, PISO + 0.83), tom: 0.72 },
  { f: cabe((x, y) => {
    const h = y - PISO - 0.79;
    const d = Math.min(x - cx + 0.85, cx + 0.85 - x, h, 0.175 - h) - gasto(x, y);
    if (d < 0) return -1;
    // (a fenda entre as duas tábuas, e a cabeça de um prego em cada ponta)
    const fenda = Math.abs(h - 0.088 - 0.004 * vn(x * 4, s)) < 0.005 ? -0.016 : 0;
    return Math.max(0.03, cheia(d, 0.034, 0.05, 0.05) + fenda + veio(x - cx + 0.85, h, s + 11) * 1.25);
  }, cx - 0.86, PISO + 0.78, cx + 0.86, PISO + 0.98), tom: CLARO },
];
// O DADO, pousado no chão entre as duas: de osso, as quinas roladas; a face de um ponto de frente
const dado = (cx: number): Peca[] => {
  const [a, d] = [0.47, 0.16];
  const x0 = cx - (a + d) / 2;
  const [y0, y1, x1] = [PISO, PISO + a, x0 + a];
  const K = 0.8; // (a inclinação das arestas que fogem)
  return [
    // o tampo e o lado: planos que fogem, por isso a luz os separa
    { f: cabe((x, y) => {
      const v = (y - y1) / (d * K);
      const u = x - x0 - v * d;
      const e = Math.min(u, a - u, (1 - v) * d * K) - 0.6 * gasto(x, y);
      return v < -0.12 || e < 0 ? -1 : 0.088 - 0.05 * v - 0.012 * (1 - cl(e / 0.014)) + 0.003 * (vn(x * 30, y * 30) - 0.5);
    }, x0, y1 - 0.02, x1 + d, y1 + d), tom: CLARO },
    { f: cabe((x, y) => {
      const v = (x - x1) / d;
      const u = y - y0 - v * d * K;
      const e = Math.min(u, a - u, (1 - v) * d) - 0.6 * gasto(x, y);
      return v < -0.12 || e < 0 ? -1 : 0.088 - 0.066 * v - 0.012 * (1 - cl(e / 0.014)) + 0.003 * (vn(x * 30, y * 30) - 0.5);
    }, x1 - 0.02, y0, x1 + d, y1 + d), tom: 0.62 },
    { f: cabe((x, y) => {
      const [u, v] = [Math.abs(x - x0 - a / 2), Math.abs(y - y0 - a / 2)];
      const r = 0.06;
      const e = a / 2 - r;
      const m = r - Math.hypot(Math.max(0, u - e), Math.max(0, v - e)) - 0.6 * gasto(x, y);
      const furo = Math.hypot(x - x0 - a / 2, y - y0 - a / 2) / 0.075;
      if (u > a / 2 || v > a / 2 || m < 0 || furo < 1) return -1;
      return 0.074 + 0.028 * Math.sqrt(1 - (1 - cl(Math.min(m, a / 2 - Math.max(u, v)) / 0.045)) ** 2) + 0.004 * (vn(x * 26, y * 26) - 0.5) - 0.008 * Math.exp(-(((furo - 1) / 0.16) ** 2));
    }, x0, y0, x1, y1), tom: 0.95 },
    // o ponto: uma cova funda
    { f: cabe((x, y) => {
      const q = Math.hypot(x - x0 - a / 2, y - y0 - a / 2) / 0.076;
      return q > 1 ? -1 : 0.1 - 0.05 * Math.sqrt(1 - q * q);
    }, x0, y0, x1, y1), tom: 0.08 },
  ];
};
const MESAS: Peca[] = [
  { f: cabe((x, y) => {
    const d = Math.min(x - SX0, SX1 - x, PISO - y, y + 0.03) - gasto(x, y);
    return d < 0 ? -1 : cheia(d, 0.024, 0.03, 0.04) + junta(x, PISO + 0.1);
  }, SX0, 0, SX1, PISO), tom: CORTE },
  ...mesa(1.35, 2), ...mesa(4.25, 23), ...dado(2.8),
];

export function figurasS12(kit: Kit, A: ArteS12, S: SalaS12) {
  const G = S.viga;
  const cx = (G.x0 + G.x1) / 2;
  const y0 = G.y0 + 0.07;
  const [w, h] = [Math.round(FL * PPM), Math.round(FH * PPM)];
  return ([['e', SALA_, -1], ['f', MESAS, 1]] as const).map(([lado, pecas, s]) => {
    const R: Alturas = { w, h, ppm: PPM, a0: 0, h0: 0, z: new Float32Array(w * h).fill(ZC), tom: new Float32Array(w * h).fill(CAMPO) };
    const marca = new Uint8Array(w * h);
    for (const { f, tom, vao } of pecas) {
      const [a0, b0, a1, b1] = f.ate!;
      for (let j = Math.max(0, Math.floor(b0 * PPM)); j < Math.min(h, b1 * PPM + 1); j++)
        for (let i = Math.max(0, Math.floor(a0 * PPM)); i < Math.min(w, a1 * PPM + 1); i++) {
          const z = f((i + 0.5) / PPM, (j + 0.5) / PPM);
          const q = j * w + i;
          if (z < 0 || (!vao && marca[q] && z <= R.z[q])) continue;
          (R.z[q] = z), (R.tom[q] = tom);
          marca[q] = 1;
        }
    }
    const t = new THREE.DataTexture(luzDoMural(R, [700, 1000], 0.8), w, h, THREE.RGBAFormat);
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    // (a luz do relevo é a mesma com fogo e sem ele: conta-se sempre, dos dois lados; o fogo só a aquece um pouco)
    const mat = pedra6(A.U, { luz: 0, liso: 1, lisa: true, amb: 0.09, alto: [60, 80], extra: /* glsl */ `
      if (abs(vG6.z) > 0.05) {
        vec2 q9 = vec2(${s < 0 ? `${n3(cx + FL / 2)} - P6.x` : `P6.x - ${n3(cx - FL / 2)}`}, P6.y - ${n3(y0)});
        vec4 mu = texture2D(uMu, q9 / vec2(${n3(FL)}, ${n3(FH)}));
        vec2 n9 = (mu.rg * 255.0 - 127.5) / 127.0;
        vec3 l9 = vec3(n9, sqrt(max(0.04, 1.0 - dot(n9, n9))));
        float fig = smoothstep(0.2, 0.3, mu.a) + step(mu.a, 0.08);
        float cz = 0.5 + 0.5 * sin((q9.y * 0.8 + q9.x * 0.6) * 88.0 + 5.0 * ru6(q9 * 5.0));
        float bruto = (0.6 + 0.6 * t6.r) * (0.86 + 0.3 * cz * ru6(q9 * 3.0 + 4.0));
        alb6 = 0.36 * mu.b * 1.25 * mu.a * mix(bruto, 0.84 + 0.24 * t6.r, min(1.0, fig));
        float fr = max(dot(l9, normalize(vec3(0.42, 0.62, 0.66))), 0.0);
        ex6 = 0.3 * ex6 + 0.14 + 2.0 * fr * fr;
      } else alb6 *= 0.6;` });
    const [antes, chave] = [mat.onBeforeCompile.bind(mat), mat.customProgramCacheKey.bind(mat)];
    mat.onBeforeCompile = (sh, r) => {
      antes(sh, r);
      sh.uniforms.uMu = { value: t };
      sh.fragmentShader = `uniform sampler2D uMu;\n${sh.fragmentShader}`;
    };
    mat.customProgramCacheKey = () => `${chave()}|viga12|${lado}`;
    // a malha: a altura de verdade, de 2,5 em 2,5 cm; a borda da laje, partida
    const [pos, nor]: [number[], number[]] = [[], []];
    const em = (a: number, y: number, d: number) => V(s < 0 ? cx + FL / 2 - a : cx - FL / 2 + a, y0 + y, S.fila.z + s * (G.prof / 2 - 0.012 + d));
    const quad = (p: THREE.Vector3[], m: THREE.Vector3) => {
      const vira = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(m) < 0;
      for (const q of vira ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) (pos.push(p[q].x, p[q].y, p[q].z), nor.push(m.x, m.y, m.z));
    };
    const P = 0.025;
    const [nx, ny] = [Math.round(FL / P), Math.round(FH / P)];
    const quebra = (v: number, k: number) => 0.004 + 0.018 * vn(v * 6, k) + 0.01 * vn(v * 17, k + 5);
    const X = (u: number, j: number) => (u === 0 ? quebra(j * P, 3) : u === nx ? FL - quebra(j * P, 41) : u * P);
    const Y = (u: number, j: number) => (j === 0 ? quebra(u * P, 13) : j === ny ? FH - quebra(u * P, 27) : (j / ny) * FH);
    const Z = new Float32Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++) for (let u = 0; u <= nx; u++) Z[j * (nx + 1) + u] = u === 0 || u === nx || j === ny || j === 0 ? ZC - 0.01 : alturaEm(R, X(u, j), Y(u, j));
    const alt = (u: number, j: number) => Z[j * (nx + 1) + u];
    const v = (u: number, j: number) => em(X(u, j), Y(u, j), 0.014 + alt(u, j));
    const fora = V(0, 0, s);
    for (let j = 0; j < ny; j++) {
      let u0 = 0;
      const liso = (u: number) => u > 0 && u < nx - 1 && j > 0 && j < ny - 1 && Math.max(...[[u, j], [u + 1, j], [u, j + 1], [u + 1, j + 1]].map(([a, b]) => Math.abs(alt(a, b) - alt(u0, j)))) < 0.004;
      while (u0 < nx) {
        let u1 = u0 + 1;
        if (liso(u0)) while (liso(u1)) u1++;
        quad([v(u0, j), v(u1, j), v(u1, j + 1), v(u0, j + 1)], fora);
        u0 = u1;
      }
    }
    const beira = (a: [number, number], b: [number, number], n: THREE.Vector3) => quad([em(X(...a), Y(...a), 0), v(...a), v(...b), em(X(...b), Y(...b), 0)], n);
    for (let j = 0; j < ny; j++) (beira([0, j], [0, j + 1], V(-s, 0, 0)), beira([nx, j], [nx, j + 1], V(s, 0, 0)));
    for (let u = 0; u < nx; u++) (beira([u, 0], [u + 1, 0], V(0, -1, 0)), beira([u, ny], [u + 1, ny], V(0, 1, 0)));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
    const m = enfeite(new THREE.Mesh(g, mat));
    kit.group.add(m);
    kit.surfaces.push(m);
    return { m, lado };
  });
}
