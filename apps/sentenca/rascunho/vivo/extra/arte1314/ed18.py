R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for x in rs:
        a,b=x[:2]; n=x[2] if len(x)>2 else 1
        assert s.count(a)==n,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'rooms/c5parapeitoArte.ts',[
("// (chega à meia luz devagar, sem virar uma mancha chapada)\n","// (chega à meia luz devagar, sem virar uma mancha chapada)\n        outgoingLight *= mix(0.42, 1.14, smoothstep(0.12, 0.62, altA)); // (a meia luz apagava as juntas e os degraus da pedra: a parede ficava lisa)\n"),
("  const c = g.attributes.color;\n  for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 0.42, c.getY(i) * 0.42, c.getZ(i) * 0.42);\n  return g;\n",
"""  const c = g.attributes.color;
  for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 0.42, c.getY(i) * 0.42, c.getZ(i) * 0.42);
  return b.janela ? juntas(g, M) : g;
}
// AS JUNTAS DA OMBREIRA: a volta da janela é de pedras assentadas, e não um rolo liso: um fio escuro que acompanha o corte dela, com a quina clara embaixo
function juntas(g: THREE.BufferGeometry, M: number) {
  const [p, n, c, uv] = [g.attributes.position, g.attributes.normal, g.attributes.color, g.attributes.uv];
  const [pos, nor, cor, tex] = [p, n, c, uv].map((a) => Array.from(a.array as Float32Array));
  const idx = Array.from(g.index!.array);
  const aneis = Math.floor(p.count / M);
  const [A, B, N] = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  // (os lados retos: do peitoril à altura em que o arco começa; os dois lados desencontrados)
  for (const [i0, i1, ys] of [[0, 2, [0.52, 1.02, 1.6, 2.06]], [22, 20, [0.3, 0.86, 1.34, 1.92]]] as [number, number, number[]][])
    for (const y of ys)
      for (const [h, k] of [[0.034, 0.1], [0.022, 0.95]]) {
        const o = pos.length / 3;
        const y0 = k < 0.5 ? y : y - 0.022;
        for (let r = 1; r < aneis; r++)
          for (const yy of [y0, y0 + h]) {
            A.fromBufferAttribute(p, r * M + i0);
            B.fromBufferAttribute(p, r * M + i1);
            N.fromBufferAttribute(n, r * M + i1);
            const t = (yy - 0) / Math.max(0.1, B.y - A.y);
            A.lerp(B, t).addScaledVector(N, 0.008);
            pos.push(A.x, A.y, A.z);
            nor.push(N.x, N.y, N.z);
            const f = k * c.getX(r * M + i1) * (k < 0.5 ? 1 : 1.5);
            cor.push(f, f, f);
            tex.push(A.z / 4 + 0.3, 0.42);
          }
        for (let r = 0; r < aneis - 2; r++) {
          const q = o + r * 2;
          idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2, q, q + 2, q + 1, q + 1, q + 2, q + 3);
        }
      }
  const j = new THREE.BufferGeometry();
  j.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  j.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  j.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  j.setAttribute('uv', new THREE.Float32BufferAttribute(tex, 2));
  j.setIndex(idx);
  return j;
"""),
])
