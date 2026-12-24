p='src/scene/rooms/contador.ts'
s=open(p).read()
a="// o relevo da pedra a partir dos MAPAS DE RELEVO da sala"
assert s.count(a)==1
novo='''// ══ O CONTADOR QUE NÃO TEM O QUE CONTAR (cap. 5, s13: o Escrivão desce sentado, sem um passo; docs/cap5/puzzles.md §13.2; rooms/c5abismoCena.ts) ══
// Os mesmos riscos, parado de pé na parede, com TRÊS na cabeça. `corta`: um risco passa por cima dos três pontos, os três viram pó, e fica o anel, ZERO.
// `deita`: de cima para baixo, os riscos do corpo são puxados para o lado, todos para a altura da cabeça: ali começa a linha comprida (`linhaDeGiz`), que é a
// sala que leva. O anel vai na ponta dela (`anelDeGiz`). `grosso`: cada risco com um ponto a mais, para se ler a 9 m.
export interface ContadorCorta {
  mesh: THREE.Mesh;
  risca(now: number): void;
  corta(now: number): void;
  deita(now: number): void;
  paint(now: number): void;
  readonly fim: boolean; // já não há nada dele na folha
}
const CAB = 1.62; // (a altura do meio da cabeça, no desenho)
export function makeContadorCorta(o: { origin: THREE.Vector3; u: THREE.Vector3; n: THREE.Vector3; esc: number; dir: 1 | -1 }): ContadorCorta {
  const data = new Uint8Array(QW * QH * 4);
  const tex = new THREE.DataTexture(data, QW, QH, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([[QX0, QY0], [QX1, QY0], [QX1, QY1], [QX0, QY1]].flatMap(([x, y]) => o.origin.clone().addScaledVector(o.n, 0.014).addScaledVector(o.u, x * o.esc).setY(o.origin.y + Math.max(0.004, y * o.esc)).toArray()), 3));
  const v0 = 1 + QY0 / (QY1 - QY0);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, v0, 1, v0, 1, 0, 0, 0], 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.computeVertexNormals();
  const mat = chalkMat(tex);
  mat.color.set(0xe4e6ec);
  mat.emissive.set(0xb4b4b0);
  mat.fog = false;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  const corpo = figure({ ...STAND, headless: true }, 7).map((s, i) => raster(s, 700 + i, 0.08 + hash(7, i) * 0.12, toPxConta, QW, QH));
  const [hx, hy] = toPxConta([STAND.head.dx, CAB]);
  const cabeca = (n: number) => headStrokes(n, 1, 0);
  const CORTE = raster({ pts: [[-0.2, CAB - 0.17], [0.01, CAB + 0.005], [0.25, CAB + 0.15]], kind: 'r', part: 'head', dur: 0.2 }, 977, 0.02, toPxConta, QW, QH);
  const PASSO = 0.03;
  let nasce = Infinity;
  let tc = Infinity;
  let td = Infinity;
  let fim = false;
  const tone = [0, 0, 0];
  const poe = (x: number, y: number, c: number[], k: number) => {
    if (x < 0 || y < 0 || x >= QW || y >= QH) return;
    const q = (y * QW + x) * 4;
    data[q] = c[0] * k;
    data[q + 1] = c[1] * k;
    data[q + 2] = c[2] * k;
    data[q + 3] = 255;
  };
  const set = (x: number, y: number, c: number[], k = 1) => {
    poe(x, y, c, k);
    poe(x + 1, y, c, k);
    poe(x, y + 1, c, k);
  };
  // um risco: nasce em `t0`, desfaz-se em pó a partir de `t1`; deitado, cada ponto dele corre para a linha da cabeça e sai da folha pela frente
  const risco = (r: RStroke, t0: number, dur: number, t1: number, now: number, ox = 0, oy = 0) => {
    const prog = (now - t0) / dur;
    if (prog <= 0) return;
    for (const p of r.px) {
      if (p.f > prog) continue;
      const m = t1 + p.d * 0.28;
      if (now >= m) {
        const dt = now - m;
        if (p.dust && dt < 0.7) set(ox + p.x, oy + p.y + Math.round(dt * 13 + dt * dt * 64), DUST, 1 - dt * 0.6);
        continue;
      }
      const w = sm(0.05, 1.2, now - t0 - p.f * dur) * 0.5; // (fica quase fresco: a sala é escura)
      if (p.wear < 0.12 * w) continue;
      pixTone(p, w, tone);
      let [x, y] = [ox + p.x, oy + p.y];
      if (now > td) {
        const k = (now - td - 0.2 * (Math.abs(y - hy) / QH) - 0.04 * p.d) / 0.3;
        if (k >= 1) continue;
        if (k > 0) {
          y = Math.round(hy + (y - hy) * (1 - k) ** 2);
          x = Math.round(x + o.dir * k * k * 0.95 * PPM);
        }
      }
      set(x, y, tone);
    }
  };
  return {
    mesh,
    get fim() {
      return fim;
    },
    risca(now) {
      nasce = now;
      mesh.visible = true;
    },
    corta(now) {
      tc = now;
    },
    deita(now) {
      td = Math.min(td, now);
    },
    paint(now) {
      if (fim || now < nasce) return;
      if (now > td + 0.75) {
        fim = true;
        mesh.visible = false;
        return;
      }
      data.fill(0);
      corpo.forEach((r, i) => risco(r, nasce + i * PASSO, 0.1, Infinity, now));
      const ini = nasce + corpo.length * PASSO;
      const [cx, cy] = [Math.round(hx) - HEAD_OFF, Math.round(hy) - HEAD_OFF];
      cabeca(3).forEach((r, i) => risco(r, Math.min(ini + i * 0.06, tc - 0.05), 0.08, tc + 0.36, now, cx, cy));
      risco(CORTE, tc, 0.2, tc + 0.4, now);
      if (now < td) cabeca(0).forEach((r) => risco(r, tc + 0.42, 0.32, Infinity, now, cx, cy)); // (deitado, o anel é o da ponta da linha)
      tex.needsUpdate = true;
    },
  };
}
// o ANEL sozinho, numa placa de 0,4 m (na escala `esc`), de frente para +z: o meio dele no meio da placa
export function anelDeGiz(esc: number) {
  const N = HEAD_OFF * 2;
  const data = new Uint8Array(N * N * 4);
  for (const r of headStrokes(0, 1, 0))
    for (const p of r.px)
      for (const [x, y] of [[p.x, p.y], [p.x + 1, p.y], [p.x, p.y + 1]]) if (x < N && y < N && p.wear > 0.05) data.set([...FRESH.map((v) => v * (0.86 + 0.14 * p.wear)), 255], (y * N + x) * 4);
  const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = chalkMat(tex);
  mat.color.set(0xe4e6ec);
  mat.emissive.set(0xb4b4b0);
  mat.fog = false;
  mat.side = THREE.DoubleSide;
  return new THREE.Mesh(new THREE.PlaneGeometry((N / PPM) * esc, (N / PPM) * esc), mat);
}
// a LINHA comprida: `L` metros por `A` de alto (o desenho inteiro; a sala a mostra aos poucos). Os riscos do corpo entram espalhados e se juntam num só. O grão
// está no alfa: subindo o `alphaTest`, ela se desfaz ponto a ponto, em pó
export function linhaDeGiz(L: number, A: number, esc: number) {
  const m = PPM / esc;
  const [W, H] = [Math.round(L * m), Math.round(A * m)];
  const data = new Uint8Array(W * H * 4);
  const fios = [-0.62, -0.4, -0.2, 0.16, 0.42].map((d, i) => ({ d, ate: 0.9 + i * 0.5 + hash(i, 3) * 0.5, s: i * 9.7 }));
  const tras = (x: number, y: number, g: number, k: number) => {
    const [a, b] = [Math.round(x), Math.round(y)];
    if (a < 0 || b < 0 || a >= W || b >= H || hash(a * 1.3 + g, b * 7.1) > k) return;
    const c = 0.84 + 0.16 * hash(a, b * 3);
    data.set([FRESH[0] * c, FRESH[1] * c, FRESH[2] * c, 130 + Math.floor(hash(a * 5.1, b * 2.7) * 125)], (b * W + a) * 4);
  };
  for (let x = 0; x < W; x++) {
    const u = x / m;
    const y0 = H / 2 + (Math.sin(u * 2.1) * 0.05 + Math.sin(u * 5.3) * 0.025) * m;
    // (o giz aperta e alivia, e às vezes pula)
    const aperta = 0.72 + 0.28 * Math.sin(u * 3.7 + Math.sin(u * 1.3) * 2);
    const R = 1.6 + 1.5 * aperta;
    for (let q = -R; q <= R; q++) tras(x, y0 + q, 1, (Math.abs(q) > R - 1.2 ? 0.5 : 0.97) * (hash(Math.floor(x / 3), 5) < 0.05 ? 0.25 : 1));
    for (const f of fios) {
      const k = u / f.ate;
      if (k >= 1.25) continue;
      const y = y0 + f.d * m * Math.max(0, 1 - k) ** 2.2 * (A / 2 / 0.62) * 0.92;
      for (let q = -1; q <= 1; q++) tras(x, y + q, f.s, q ? 0.5 : 0.9);
    }
  }
  const tex = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = chalkMat(tex);
  mat.color.set(0xe4e6ec);
  mat.emissive.set(0xb4b4b0);
  mat.fog = false;
  mat.side = THREE.DoubleSide;
  return mat;
}
'''
s=s.replace(a,novo+a)
open(p,'w').write(s)

p='src/scene/rooms/c5abismoCena.ts'
s=open(p).read()
i=s.index("  const g0 = noS(C.giz);")
j=s.index("  let f: 'nada' | 'espera'")
s=s[:i]+'''  // O CONTADOR (contador.ts, `makeContadorCorta`: o traço de sempre, mais grosso, porque se vê a 9 m): os pés na beirada, na parede do leste
  const g0 = noS(C.giz);
  const parede = g0.p.clone().addScaledVector(g0.lat, 2.04).setY(g0.p.y + 0.74);
  const uDele = V(0, 1, 0).cross(g0.lat).negate(); // (para a direita de quem olha a parede: quem desce vai para a esquerda)
  const giz = makeContadorCorta({ origin: parede, u: uDele, n: g0.lat.clone().negate(), esc: GIZ, dir: -1 });
  giz.mesh.userData.noCollide = giz.mesh.userData.noPlan = giz.mesh.userData.noShadow = true;
  kit.group.add(giz.mesh);
  // a LINHA em que ele se deita: na altura da cabeça, pela parede, atrás do Escrivão; e o anel, na ponta dela
  const N = Math.round((C.risco[1] - C.risco[0]) / 0.25);
  const ALTO = 0.9;
  const naParede = (s: number) => {
    const o = noS(s);
    return { p: o.p.clone().addScaledVector(o.lat, 2.05).setY(o.p.y + 0.74 + 1.62 * GIZ), lat: o.lat, giro: o.giro };
  };
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const { p } = naParede(C.risco[0] + ((C.risco[1] - C.risco[0]) * i) / N);
    pos.push(p.x, p.y - ALTO / 2, p.z, p.x, p.y + ALTO / 2, p.z);
    uv.push(i / N, 1, i / N, 0);
    if (i < N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  fg.setIndex(idx);
  fg.computeVertexNormals();
  fg.setDrawRange(0, 0);
  const fm = linhaDeGiz(C.risco[1] - C.risco[0], ALTO, GIZ);
  const fita = new THREE.Mesh(fg, fm);
  const anel = anelDeGiz(GIZ);
  for (const m of [fita, anel]) {
    m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
    m.visible = false;
    kit.group.add(m);
  }

'''+s[j:]
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90])
    s=s.replace(a,b)
r("  let sumiu = 0;\n  let semPontos = false;\n","")
r("    fita.visible = giz.visible = false;\n","    fita.visible = anel.visible = giz.mesh.visible = false;\n")
r("        giz.visible = true;\n","        giz.risca(0);\n")
r("""          zero = true;
          ctx.sfx('ecoFala'""","""          zero = true;
          giz.corta(rel);
          ctx.sfx('ecoFala'""")
r("        zero = true; // (se o olhar não chegou a acontecer, os três pontos são cortados agora)\n","        if (!zero) giz.corta(rel); // (se o olhar não chegou a acontecer, os três pontos são cortados agora)\n        zero = true;\n")
r("""          foi = true;
          fita.visible = true;
""","""          foi = true;
          fita.visible = anel.visible = true;
          giz.deita(rel);
""")
r("""        fg.setDrawRange(0, Math.floor(ate * N) * 6);
""","""        fg.setDrawRange(0, Math.floor(ate * N) * 6);
        const q = naParede(C.risco[0] + ate * (C.risco[1] - C.risco[0]));
        anel.position.copy(q.p).addScaledVector(q.lat, -0.03);
        anel.rotation.set(0, q.giro - Math.PI / 2, (-ate * (C.risco[1] - C.risco[0])) / 0.3, 'YXZ'); // (rola na ponta da linha)
""")
i=s.index("        fm.opacity = 0.9 *"); j=s.index("      if (f === 'vai' && alpha <= 0 && desfaz >= 1)")
s=s[:i]+'''        fm.alphaTest = 0.45 + 0.6 * Math.min(1, desfaz); // (ponto a ponto, em pó)
        anel.visible = desfaz < 0.35;
      }
      giz.paint(rel);
'''+s[j:]
r("      acaba();\n      giz.visible = false;\n","      acaba();\n")
r("const ESC = 0.92;\n","const ESC = 0.92;\nconst GIZ = 1.26; // (a escala do Contador)\n")
r("import { folhaNumeros } from './c5kit';","import { anelDeGiz, linhaDeGiz, makeContadorCorta } from './contador';\nimport { folhaNumeros } from './c5kit';")
r("  let foi = false;\n","  let foi = false; // (a linha já saiu)\n")
open(p,'w').write(s)
