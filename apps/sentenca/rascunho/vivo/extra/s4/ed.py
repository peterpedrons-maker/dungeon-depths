import re,json
p='src/scene/abismo.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a)
    s=s.replace(a,b,1)
C=json.loads(re.search(r'<!-- CALHAS:s12 -->\s*```json\s*([\s\S]*?)```',open('docs/cap5/puzzles.md').read()).group(1))
def num(v): return ('%g'%v)
nos=', '.join("%s: [%s]"%(q['id'],', '.join(map(num,q['p']))) for q in C['pontos'])
cal=' '.join('%s>%s'%(c[0],c[1]) for c in C['calhas'])
a=s.index('// OS QUATRO BRASEIROS, na ordem'); b=s.index('\n',s.index('const NICHOS'))+1
def wrap(t,sep,ind='  ',w=150):
    out=[];l=ind
    for x in t.split(sep):
        if len(l)+len(x)>w: out.append(l.rstrip()); l=ind
        l+=x+sep
    out.append(l.rstrip()); return '\n'.join(out)
s=s[:a]+'''// OS QUATRO BRASEIROS (abaixo, em `NICHOS`) E AS CALHAS DO DADO: a pista da s12 (docs/cap5/puzzles.md §12, bloco CALHAS; `tools/verify_c5_pista12.mjs`). Os
// pontos são os da ficha, em coordenadas da planta [x, y, altura]: mudam lá primeiro. Nada aqui diz qual é o caminho certo, e nada pode dizer: as calhas têm
// todas a mesma pedra, a mesma largura e o mesmo desgaste
const NOS: Record<string, [number, number, number]> = {
'''+wrap(nos,', ')+('''
};
const CALHAS = [
''')+'\n'.join("  '%s',"%' '.join(cal.split(' ')[i:i+14]) for i in range(0,len(cal.split(' ')),14))+'''
].join(' ').split(' ').map((c) => c.split('>') as [string, string]);
const PARTIDAS = ['Q1', 'Q2', 'Q3']; // (onde a calha acaba no ar)
const SALIENTE = 0.3; // (os pontos ficam a 30 cm do plano da rocha)
// as duas paredes desenroladas: `u` = metros andados do meio da parede do sul para o oeste, dobrando o canto. `d` = para fora da rocha
const CANTO_U = 8 + Math.PI * 2;
const noU = (p: THREE.Vector3) => (p.x > -8 ? -p.x : p.z < -4 ? CANTO_U - 4 - p.z : 8 + 4 * Math.atan2(-(p.x + 8), p.z + 4));
function doU(u: number, y: number, d: number) {
  if (u <= 8) return V(-u, y, -d);
  if (u >= CANTO_U) return V(-12 + d, y, -4 - (u - CANTO_U));
  const t = (u - 8) / 4;
  return V(-8 - (4 - d) * Math.sin(t), y, -4 + (4 - d) * Math.cos(t));
}
const PISTA = CALHAS.map(([a, b]) => {
  const [p, q] = [daPlanta(...NOS[a]), daPlanta(...NOS[b])];
  return { a, b, p, q, ua: noU(p), ub: noU(q), solta: b === 'FIM' };
});
// a que distância da calha mais perto está um lugar destas duas paredes (99 = longe, ou outra parede)
function daPista(x: number, y: number, z: number) {
  if (y < 2 || y > 20 || x > 2.5 || (x > -7.9 && z < -2) || z < -24) return 99;
  const u = noU(V(x, y, z));
  let m = 99;
  for (const t of PISTA) {
    if (t.solta) continue;
    const [du, dy] = [t.ub - t.ua, t.q.y - t.p.y];
    const k = Math.max(0, Math.min(1, ((u - t.ua) * du + (y - t.p.y) * dy) / (du * du + dy * dy)));
    m = Math.min(m, Math.hypot(u - t.ua - du * k, y - t.p.y - dy * k));
  }
  return m;
}
const NICHOS = ['A', 'B', 'C', 'D'].map((id) => daPlanta(...NOS[id]));
'''+s[b:]
r("  s13: { c: V(8, 11, 0), n: [0, -1], w: 2.5, h: 3.1, prof: 0.5 },","  s13: { c: V(8, 11, 0), n: [0, -1], w: 2.5, h: 3.1, prof: 0.5, fundo: 0.5 }, // (FECHADA com a pedra rente à face de dentro, até a s12 se resolver)")
# solto
r("  for (const b of (nichos ??= NICHOS.map((_, i) => nicho(i)))) lisa(b.c.x, b.c.z, b.n, b.w, b.c.y, b.c.y + b.h, 1.4, 2.7);\n","  k = Math.min(k, ss(0.7, 2, daPista(x, y, z))); // (nenhum sulco da rosca corre junto das calhas do dado: nada se parece com elas)\n")
r("let nichos: Boca[] | null = null;\n","")
r("(1 - 0.5 * lousa(x, y, z, nx, nz));","(1 - Math.max(0.5 * lousa(x, y, z, nx, nz), 0.42 * (1 - ss(0.6, 2, daPista(x, y, z)))));")
r("  cut.push({ b: BOCA_DAGUA, plano: 0 });","  cut.push({ b: BOCA_DAGUA, plano: 0 }, { b: FRESTA, plano: 0 });")
# recorte
r("      idx.push(a, c, b, a, d, c);\n    }\n  const g = new THREE.BufferGeometry();","      // (os vãos menores que um quadro da malha: basta tocar)\n      if (cut.some(({ b: q }) => q.w < 1.6 && nx * q.n[0] + nz * q.n[1] > 0.8 && toca(q, q.n[0] ? A[2] : A[0], q.n[0] ? C[2] : C[0], A[1], C[1]))) continue;\n      idx.push(a, c, b, a, d, c);\n    }\n  const g = new THREE.BufferGeometry();")
r("  const base: [number, number, number, number, number][] = [];","  const toca = (q: Boca, a0: number, a1: number, y0: number, y1: number) => {\n    const m = q.n[0] ? q.c.z : q.c.x;\n    return Math.max(a0, a1) > m - q.w / 2 && Math.min(a0, a1) < m + q.w / 2 && y1 > q.c.y && y0 < q.c.y + q.h;\n  };\n  const base: [number, number, number, number, number][] = [];")
a=s.index("function nicho(i: number): Boca {"); b=s.index("\n}\n",a)+3
s=s[:a]+'''function nicho(i: number): Boca {
  const p = NICHOS[i];
  return { c: V(-12, p.y + 0.12, p.z), n: [1, 0], w: 1.3, h: 1.05, prof: 0.9, fundo: 0.3, aro: 0.16, tom: 0.45, reto: 0.35, janela: true };
}
// A FRESTA por onde o dado sai (o começo de todas as calhas): 50 cm, com o cotovelo no escuro
const FRESTA: Boca = { c: V(-0.12, 16.68, 0), n: [0, -1], w: 0.5, h: 0.62, prof: 0.5, aro: 0.16, tom: 0.45, reto: 0.5, janela: true };
// UMA CALHA DO DADO: o rego escuro contra a parede e, por fora, a borda grossa e clara, que é o que se lê a 30 m. Todas iguais; a ponta partida acaba em dentes
function calhasDoDado() {
  // o corte: (para fora da rocha, para cima no sentido da parede, o tom). Entre +22 e -34 cm do ponto da ficha, e nunca a mais de 36 cm da rocha
  const PF: [number, number, number][] = [[-0.08, 0.03, 0.35], [0.04, -0.09, 0.3], [0.16, -0.11, 0.3], [0.2, 0.12, 1.2], [0.25, 0.22, CLARA], [0.34, 0.19, CLARA * 1.08], [0.36, 0.02, CLARA], [0.32, -0.16, CLARA * 0.8], [0.17, -0.29, 1.2], [-0.08, -0.36, 0.6]];
  const DENTES = [0.1, 0.02, 0.2, 0.34, 0.12, 0.3, 0.05, 0.26, 0.4, 0.16];
  const pos: number[] = [];
  const cor: number[] = [];
  const idx: number[] = [];
  const W = PF.length;
  for (const t of PISTA) {
    const L = Math.hypot(t.ub - t.ua, t.q.y - t.p.y);
    const partida = PARTIDAS.includes(t.b);
    // (um palmo a mais em cada ponta: as duas calhas de uma dobra se encaixam)
    const [s0, s1] = [t.a === 'L' ? -0.15 : -0.13, partida ? L : L + 0.13];
    const n = Math.max(2, Math.round((s1 - s0) / 0.4));
    const [cu, cy] = [(t.ub - t.ua) / L, (t.q.y - t.p.y) / L];
    const [hu, hy] = cu >= 0 ? [-cy, cu] : [cy, -cu]; // (o «para cima» do corte: de través na parede)
    const o = pos.length / 3;
    const reto = t.q.clone().sub(t.p);
    const lado = V(-reto.z, 0, reto.x).normalize();
    if (lado.x < 0) lado.negate();
    for (let i = 0; i <= n; i++)
      PF.forEach(([d, h, k], j) => {
        let m = s0 + ((s1 - s0) * i) / n;
        if (partida && i === n) m -= DENTES[j];
        const w = noise3(t.ua + m * 0.9, t.p.y + j * 0.4, d * 3, 83) * 0.02;
        const v = t.solta
          ? t.p.clone().addScaledVector(reto, m / reto.length()).addScaledVector(lado, d - SALIENTE).add(V(0, h, 0))
          : doU(t.ua + cu * m + hu * (h + w), t.p.y + cy * m + hy * (h + w), d);
        pos.push(v.x, v.y, v.z);
        cor.push(k, k * 0.98, k * 0.86); // (menos violeta que a rocha)
        if (i < n && j < W - 1) {
          const q = o + i * W + j;
          idx.push(q, q + 1, q + W, q + 1, q + W + 1, q + W);
        }
      });
    // as duas pontas tapadas: a pedra partida é escura por dentro
    for (const [i, vira] of [[0, false], [n, true]] as const) {
      const c = pos.length / 3;
      const b0 = o + i * W;
      for (let j = 0; j < W; j++) {
        pos.push(...pos.slice((b0 + j) * 3, (b0 + j) * 3 + 3));
        const k = partida && i === n ? 0.3 : CLARA * 0.5;
        cor.push(k, k, k * 0.9);
      }
      for (let j = 1; j < W - 1; j++) idx.push(c, vira ? c + j + 1 : c + j, vira ? c + j : c + j + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // (a face certa, calha por calha: a que anda ao contrário na parede sai virada. A borda olha para fora da rocha)
  const nn = g.attributes.normal as THREE.BufferAttribute;
  const fora = (i: number) => (pos[i * 3] > -8 ? V(0, 0, -1) : pos[i * 3 + 2] < -4 ? V(1, 0, 0) : V(-8 - pos[i * 3], 0, -4 - pos[i * 3 + 2]).normalize());
  let o = 0;
  for (const t of PISTA) {
    const L = Math.hypot(t.ub - t.ua, t.q.y - t.p.y);
    const n = Math.max(2, Math.round(((PARTIDAS.includes(t.b) ? L : L + 0.13) + (t.a === 'L' ? 0.15 : 0.13)) / 0.4));
    const [v0, v1] = [o, o + (n + 1) * W + 2 * W];
    const m = o + Math.floor(n / 2) * W + 6;
    if (V(nn.getX(m), nn.getY(m), nn.getZ(m)).dot(fora(m)) < 0) for (let i = 0; i < idx.length; i += 3) if (idx[i] >= v0 && idx[i] < v1) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    o = v1;
  }
  g.setIndex(idx);
  g.computeVertexNormals();
  pinta(g, 1);
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  return g;
}
'''+s[b:]
r("const BOCA_DAGUA: Boca","const CLARA = 2.6; // (a borda das calhas do dado: mais clara que qualquer pedra dali, menos que o giz)\nconst BOCA_DAGUA: Boca")
r("    bocaGeo(FRESTA),\n","") if "    bocaGeo(FRESTA),\n" in s else None
r("    ...NICHOS.map((_, i) => bocaGeo(nicho(i))),\n","    ...NICHOS.map((_, i) => bocaGeo(nicho(i))),\n    bocaGeo(FRESTA),\n    calhasDoDado(),\n")
r("makeBrazier(kit, ctx, c.x + NICHOS[i].lado * 0.62, c.z, false, 1.15, c.y, 1.2, 0.6);","makeBrazier(kit, ctx, c.x - 0.28, c.z, false, 0.6, c.y, 1.2, 0.6);")
r("e.pos.set(c.x - NICHOS[i].lado * 0.75, c.y + 2.05, c.z);","e.pos.set(c.x + 0.75, c.y + 1.05, c.z);")
r("nBraz.forEach((c, i) => {","nBraz.forEach((c) => {")
s=s.replace("    BRASA.copy(brasas[i].emissive);","    BRASA.copy(brasas[brasas.length - 1].emissive);")
r("quatro braseiros, um por trecho da calha, em nichos na parede.","quatro braseiros, em nichos na parede do oeste, no pé dos quais passam as calhas do dado (a pista da s12).")
open(p,'w').write(s)
