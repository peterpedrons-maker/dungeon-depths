p='src/scene/abismo.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80])
    s=s.replace(a,b)
# 1. a borda do lado do vazio, baixa
r("""function calhaGeo() {
  const NT = 12;""","""// OS ARCOS (s13): o que sobrou da pedra entre uma volta e outra da rosca, por cima da calha; `s` = metros da boca. E o BEIRAL atrás da queda. Só na parede do
// leste e na do norte: nas outras duas eles tapariam a pista da s12
const ARCOS = [10.6, 16.4, 21.4];
const BEIRAL: [number, number] = [27.4, 40.4];
// a BORDA DO LADO DO VAZIO (metros acima do fundo): gasta e baixa quase toda, para quem escorrega ver o fundo; inteira na boca e no pé dos arcos
function bordaDoVazio(s: number) {
  let k = 1 - ss(3.2, 5.4, s);
  for (const a of ARCOS) k = Math.max(k, Math.exp(-(((s - a) / 0.62) ** 2)));
  return mix(0.27 + 0.05 * noise3(s * 0.7, 2, 5, 37), LABIO, k);
}
function calhaGeo() {
  const NT = 12;""")
r("""    const [e1, d1] = [E1(q.p.y), D1(q.p.y)];
    const lerp = (a: Pt, b: Pt): Pt => [mix(a[0], b[0], q.solta), mix(a[1], b[1], q.solta)];
    E0.forEach((a, i) => row.push([lerp(a, e1[i]), false]));
    for (let i = 0; i <= NT; i++) {
      const th = -TH + (2 * TH * i) / NT;""","""    const [e1, d1] = [E1(q.p.y), D1(q.p.y)];
    const lerp = (a: Pt, b: Pt): Pt => [mix(a[0], b[0], q.solta), mix(a[1], b[1], q.solta)];
    const hE = bordaDoVazio(q.s);
    const tE = Math.acos(1 - hE / R);
    const dE = MEIA - R * Math.sin(tE); // (o quanto a borda recua para dentro)
    E0.forEach((a, i) => {
      const [l, h] = lerp(a, e1[i]);
      row.push([i > 3 ? [l + dE * [0.45, 0.75, 1][i - 4], h - (LABIO - hE) * [0.35, 1, 1][i - 4]] : [l, h], false]);
    });
    for (let i = 0; i <= NT; i++) {
      const th = -tE + ((TH + tE) * i) / NT;""")
r("""// OS DEGRAUS GASTOS na beirada""","""// uma peça comprida de rocha: a seção (meia largura ao longo da calha, meia grossura) varrida pelo caminho `P`; `eixo` = ao longo da calha
function lombada(P: THREE.Vector3[], sec: (u: number) => [number, number], eixo: THREE.Vector3, seed: number, tom: (u: number, a: number) => number) {
  const [N, M] = [P.length - 1, 9];
  const pos: number[] = [];
  const cor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const t = P[Math.min(N, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize();
    const n = t.clone().cross(eixo).normalize();
    const [a, b] = sec(i / N);
    for (let j = 0; j <= M; j++) {
      const g = (j / M) * Math.PI * 2;
      const w = 1 + 0.22 * fbm(P[i].x * 0.9 + Math.cos(g), P[i].y * 0.9 + Math.sin(g), P[i].z * 0.9, seed, 2) * (j % M ? 1 : 1);
      const v = P[i].clone().addScaledVector(eixo, Math.cos(g) * a * w).addScaledVector(n, Math.sin(g) * b * w);
      pos.push(v.x, v.y, v.z);
      const k = tom(i / N, g);
      cor.push(k, k, k);
      uv.push(((j / M) * 2 * (a + b)) / 4, (i * 0.45) / 4);
      if (i < N && j < M) {
        const q = i * (M + 1) + j;
        idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (a face certa: para fora do miolo)
  const m = Math.floor(N / 2) * (M + 1) + 2;
  if (V(0, 0, 0).fromBufferAttribute(g.attributes.normal as THREE.BufferAttribute, m).dot(V(pos[m * 3], pos[m * 3 + 1], pos[m * 3 + 2]).sub(P[Math.floor(N / 2)])) < 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  return g;
}
const naLinha = (s: number) => LINHA.reduce((a, b) => (Math.abs(b.s - s) < Math.abs(a.s - s) ? b : a));
function arcosGeo() {
  // (de fora da parede, por cima de quem anda na beirada, até a borda do vazio, e dela para dentro da massa da calha)
  const PF: [number, number][] = [[3.6, 2.2], [2.75, 3.25], [1.9, 4.0], [0.9, 4.42], [-0.1, 4.4], [-0.95, 3.95], [-1.5, 3.15], [-1.68, 2.2], [-1.66, 1.2], [-1.6, 0.3], [-1.55, -0.7], [-1.0, -1.7]];
  return ARCOS.map((s, k) => {
    const q = naLinha(s);
    const c = new THREE.CatmullRomCurve3(PF.map(([a, h], i) => {
      const w = noise3(k * 3.1, i * 0.6, 1, 47) * 0.22 * (i > 0 && i < 9 ? 1 : 0);
      return V(q.p.x + q.lat.x * a + q.t.x * (w * 2 + (k % 2 ? 0.1 : -0.1) * (a + 1)), q.p.y + h + Math.abs(w), q.p.z + q.lat.z * a + q.t.z * (w * 2 + (k % 2 ? 0.1 : -0.1) * (a + 1)));
    }));
    // (larga na parede, fina no meio, onde passaram mais; o pé se abre na borda)
    return lombada(c.getPoints(17), (u) => [mix(0.36, 1.15, ss(0.35, 0, u)) + 0.5 * ss(0.62, 0.95, u), mix(0.24, 0.62, ss(0.3, 0, u)) + 0.12 * ss(0.7, 1, u)], q.t.clone(), 60 + k, (u, g) => 1.05 + 0.55 * ss(0.15, 0.5, u) * (0.5 + 0.5 * Math.abs(Math.cos(g))));
  });
}
// O BEIRAL: a pedra que cobre a calha atrás da queda, com a beira por onde a água pinga (a linha dela: `beiral`)
const BP: [number, number, number][] = [[3.4, 2.9, 0.7], [2.2, 3.3, 0.7], [1.1, 3.5, 0.75], [0, 3.5, 0.85], [-0.95, 3.25, 1.0], [-1.62, 2.86, 1.5], [-1.9, 2.95, 1.7], [-1.95, 3.3, 1.35], [-1.35, 4.1, 1.1], [-0.2, 5.0, 1.0], [1.6, 6.2, 0.95], [3.4, 7.0, 0.9]];
const noBeiral = (s: number, j: number) => {
  const q = LINHA[Math.max(0, Math.min(LINHA.length - 1, Math.round((s / LINHA[LINHA.length - 1].s) * (LINHA.length - 1))))];
  const u = (s - BEIRAL[0]) / (BEIRAL[1] - BEIRAL[0]);
  const e = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, u)))), 0.42); // (nas pontas, recolhe-se à parede)
  const [a, h, k] = BP[j];
  const w = fbm(s * 0.42, j * 0.5, 3, 53, 2);
  const lat = mix(3.4, a + w * 0.34, e);
  return { p: V(q.p.x + q.lat.x * lat, q.p.y + mix(4.4, h, e) + w * 0.3 + (j > 3 && j < 8 ? 0.16 * noise3(s * 1.7, 1, j * 0.2, 54) : 0), q.p.z + q.lat.z * lat), k, u };
};
// a beira do beiral, ponto a ponto (de onde a água pinga)
export const beiral = (n: number) => Array.from({ length: n + 1 }, (_, i) => noBeiral(mix(BEIRAL[0] + 1.3, BEIRAL[1] - 1.3, i / n), 5).p);
function beiralGeo() {
  const n = Math.round((BEIRAL[1] - BEIRAL[0]) / 0.5);
  const W = BP.length;
  const pos: number[] = [];
  const cor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j < W; j++) {
      const s = mix(BEIRAL[0], BEIRAL[1], i / n);
      const { p, k } = noBeiral(s, j);
      pos.push(p.x, p.y, p.z);
      cor.push(k, k, k);
      uv.push(s / 4, (j * 0.9) / 4);
      if (i < n && j < W - 1) {
        const a = i * W + j;
        idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (o forro, j = 3, olha para baixo)
  if ((g.attributes.normal as THREE.BufferAttribute).getY(Math.round(n / 2) * W + 3) > 0) {
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    g.setIndex(idx);
    g.computeVertexNormals();
  }
  return g;
}
// OS DEGRAUS GASTOS na beirada""")
r("    ...degrausGeo(),\n","    ...degrausGeo(),\n    ...arcosGeo(),\n    beiralGeo(),\n")
# 2. a luz de quem está dentro
r("""  uDimA: { value: number };
}
const CLARAO""","""  uDimA: { value: number };
  uDentro: { value: number }; // 1 = o jogador está no abismo (s13): a pedra de perto, a calha molhada, as lamparinas. 0 = visto das outras salas, como sempre foi
  uLamp: { value: THREE.Vector4[] }; // as três lamparinas mais perto dele (x, y, z, força)
}
const CLARAO""")
r("""  uDimA: fxDim,
};""","""  uDimA: fxDim,
  uDentro: { value: 0 },
  uLamp: { value: [0, 1, 2].map(() => new THREE.Vector4()) },
};
// (a s13 diz: o jogador está aqui, e as lamparinas acesas mais perto dele)
export function luzDeDentro(on: boolean, lamps: readonly THREE.Vector4[] = []) {
  U.uDentro.value = on ? 1 : 0;
  U.uLamp.value.forEach((v, i) => (on && lamps[i] ? v.copy(lamps[i]) : v.set(0, 0, 0, 0)));
}""")
r("uniform vec3 uFogoC; uniform float uT; uniform float uDimA;\n","""uniform vec3 uFogoC; uniform float uT; uniform float uDimA; uniform float uDentro; uniform vec4 uLamp[3];
        float hA(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float ruA(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hA(i), hA(i + vec2(1.0, 0.0)), f.x), mix(hA(i + vec2(0.0, 1.0)), hA(i + 1.0), f.x), f.y); }
""")
r("""          vec3 olho = normalize(vAbE - vAb);
""","""          vec3 olho = normalize(vAbE - vAb);
          float pertoA = 0.0;
          if (uDentro > 0.0) {
            pertoA = uDentro * (1.0 - smoothstep(6.0, 20.0, length(vAbE - vAb)));
            ${o.cinza ? '' : `
            // A PEDRA DE PERTO: o grão fino, e as voltas miúdas do que escorregou aqui, cada uma com o fio polido em cima e a sombra embaixo
            float finoA = clamp(texture2D(map, vMapUv * vec2(5.0, 3.0) + 0.37).g / 0.125, 0.45, 1.7);
            float pareA = 1.0 - smoothstep(0.55, 0.8, abs(nA.y));
            float wA = vMapUv.y * 4.0 / 0.56 + 0.5 * sin(vMapUv.x * 12.566) + 0.8 * ruA(vec2(vMapUv.x * 7.0, vMapUv.y * 3.0));
            float fA = fract(wA);
            float vivoA = smoothstep(0.32, 0.7, ruA(vec2(vMapUv.x * 5.0, floor(wA) * 3.7)));
            float fioA = smoothstep(0.0, 0.06, fA) * (1.0 - smoothstep(0.1, 0.3, fA));
            float somA = smoothstep(0.62, 0.95, fA) * (1.0 - smoothstep(0.97, 1.0, fA));
            diffuseColor.rgb *= mix(1.0, finoA, 0.5 * pertoA) * (1.0 + pertoA * pareA * vivoA * (0.75 * fioA - 0.5 * somA));`}
          }
""")
r("""            fogoA += uFogoC * uFogo[i].w * (max(dot(nA, F / dd), 0.0) * 0.8 + 0.2) * jan * jan / (dd * dd + 14.0) * RECIPROCAL_PI;
          }
""","""            fogoA += uFogoC * uFogo[i].w * (max(dot(nA, F / dd), 0.0) * 0.8 + 0.2) * jan * jan / (dd * dd + 14.0) * RECIPROCAL_PI;
          }
          if (uDentro > 0.0) for (int i = 0; i < 3; i++) {
            vec3 F = uLamp[i].xyz - vAb;
            float dd = max(length(F), 0.01);
            fogoA += uFogoC * uLamp[i].w * (max(dot(nA, F / dd), 0.0) * 0.65 + 0.35) * (1.0 - smoothstep(2.0, 6.0, dd)) / (0.35 + dd * dd);
          }
""")
r("""          totalEmissiveRadiance += uFrio * diffuseColor.rgb * sp * ${(o.forca ?? 1).toFixed(2)} * 2.2 / (1.0 + dot(Ls, Ls) * 0.006) * uDimA;
          #endif
""","""          totalEmissiveRadiance += uFrio * diffuseColor.rgb * sp * ${(o.forca ?? 1).toFixed(2)} * 2.2 / (1.0 + dot(Ls, Ls) * 0.006) * uDimA;
          if (uDentro > 0.0) {
            ${o.cinza ? `
            // A CALHA MOLHADA: a película que corre para baixo quebra o reflexo dos fogos, das lamparinas e da queda; e o fio d'água nos dois sulcos
            float uA = (vMapUv.x - 0.5) * 4.0; float sA = vMapUv.y * 4.0;
            float n1 = ruA(vec2(uA * 6.0, sA * 0.7 - uT * 3.2));
            float n2 = ruA(vec2(uA * 13.0 + 3.0, sA * 1.9 - uT * 5.6));
            float filme = smoothstep(0.38, 0.72, n1 * 0.6 + n2 * 0.4);
            vec3 Rm = reflect(-olho, normalize(nA + vec3(n1 - 0.5, 0.0, n2 - 0.5) * 0.09));
            float lh = max(length(Rm.xz), 0.05);
            vec3 mo = vec3(0.0);
            for (int i = 0; i < 7; i++) {
              vec4 f7 = i < 4 ? uFogo[i] : uLamp[i - 4];
              if (f7.w <= 0.0) continue;
              vec3 F = f7.xyz - vAb;
              float fh = max(length(F.xz), 0.05);
              float la = 1.0 - dot(F.xz / fh, Rm.xz / lh);
              float ve = F.y / fh - Rm.y / lh;
              mo += vec3(0.95, 0.5, 0.18) * exp(-la * (i < 4 ? 150.0 : 60.0) - ve * ve * (i < 4 ? 5.0 : 3.0)) * (i < 4 ? min(1.0, f7.w * 0.012) : min(1.0, f7.w * 4.0) * (1.0 - smoothstep(4.0, 9.0, fh)));
            }
            float ras = pow(1.0 - max(dot(nA, olho), 0.0), 3.0);
            mo *= 0.25 + 1.1 * filme;
            mo += uFrio * (ras * (0.05 + 0.5 * filme) + 0.10 * filme * smoothstep(0.55, 0.9, n2)) * (0.35 + 0.65 * exp(-dot(vAb.xz - vec2(0.0, -23.0), vAb.xz - vec2(0.0, -23.0)) * 0.02));
            float sulA = 1.0 - smoothstep(0.02, 0.05, abs(abs(uA) - 0.4));
            mo += uFrio * sulA * smoothstep(0.55, 0.95, ruA(vec2(sA * 1.3 - uT * 7.0, floor(uA) * 5.0))) * 0.75;
            totalEmissiveRadiance += mo * uDimA * uDentro;` : `
            // a parede que escorre, atrás da queda
            float molA = exp(-vAb.x * vAb.x * 0.05) * smoothstep(-19.0, -23.0, vAb.z) * (1.0 - smoothstep(0.5, 0.85, abs(nA.y)));
            totalEmissiveRadiance += uFrio * uDimA * molA * pertoA * 0.32 * smoothstep(0.62, 0.92, ruA(vec2(vAb.x * 7.0, vAb.y * 0.7 + uT * 2.2)));`}
          }
          #endif
""")
r("""        outgoingLight.b = mix(outgoingLight.b, min(outgoingLight.b, outgoingLight.g * 0.55), q);
""","""        outgoingLight.b = mix(outgoingLight.b, min(outgoingLight.b, outgoingLight.g * 0.55), q);
        // (quem está dentro chega a um metro dos braseiros e das calhas claras: ali a pedra para no ouro, em vez de estourar)
        if (uDentro > 0.0) outgoingLight *= min(1.0, 0.46 / max(dot(outgoingLight, vec3(0.3, 0.55, 0.15)), 0.001));
""")
open(p,'w').write(s)
