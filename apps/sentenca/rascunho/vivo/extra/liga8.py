import sys
p=sys.argv[1]+'/src/scene/rooms/c5comlicenca.ts'; s=open(p,encoding='utf-8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
r("import { argola", "import { cenaLicenca } from './licencaCena';\nimport { argola") if s.count("import { argola")==1 else r("import { abriu, atras, DIRS","import { cenaLicenca } from './licencaCena';\nimport { abriu, atras, DIRS")
r('"caminho": [[4.95, -1.0], [6.2, -2.0], [6.2, -8.6], [7.0, -8.6]]','"caminho": [[4.95, -1.0], [6.35, -3.0], [6.5, -7.5], [7.5, -8.6], [8.9, -8.6]]')
r('"larguraDaLaje": 1.1, "contador": {"parede": "E", "de": -0.6, "ate": -7.9}','"larguraDaLaje": 1.1, "altoDaLaje": 2.4, "contador": {"parede": "E", "de": -1.25, "ate": -7.4}')
r("  solido(B, ROCHA, boxes, rects, X1, 0, Z0, X1 + 0.6, H, Z1 + 0.6); // o leste\n",
"""  // o leste, com a passagem do Escrivão: uma laje igual às outras (a cena, licencaCena.ts, é quem a abre; o jogador não passa por ela)
  const ES = SALA.escrivao;
  const [lz0, lz1, ly] = [ES.laje[1] - ES.larguraDaLaje / 2, ES.laje[1] + ES.larguraDaLaje / 2, CAM + ES.altoDaLaje];
  B.stone(0.6, H, lz0 - Z0, ROCHA, X1 + 0.3, H / 2, (Z0 + lz0) / 2);
  B.stone(0.6, H, Z1 + 0.6 - lz1, ROCHA, X1 + 0.3, H / 2, (lz1 + Z1 + 0.6) / 2);
  B.stone(0.6, H - ly, lz1 - lz0, ROCHA, X1 + 0.3, (H + ly) / 2, (lz0 + lz1) / 2);
  boxes.push({ min: V(X1, 0, Z0), max: V(X1 + 0.6, H, Z1 + 0.6) });
  rects.push([X1, Z0, X1 + 0.6, Z1 + 0.6, H]);
""")
r("  const groundY = (x: number, z: number) => {","""  // ══ ELE (docs/cap5/textos.md §8; licencaCena.ts): a espera, o que o dado diz, os catorze passos e o Contador na parede do leste ══
  const cena = cenaLicenca(kit, ctx, {
    espera: ES.espera as [number, number],
    olha: [X0, SALA.mundo.entrada.z],
    caminho: ES.caminho.slice(1) as [number, number][],
    y: CAM,
    parede: { origin: V(X1, CAM, ES.contador.de), u: V(0, 0, 1), n: V(-1, 0, 0), passo: (ES.contador.de - ES.contador.ate) / 11, dir: -1 },
    laje: { x: X1, z: ES.laje[1], larg: ES.larguraDaLaje, alto: ES.altoDaLaje, mat: ROCHA },
    soleira: (x, z) => solved && Math.abs(x - SALA.mundo.saida.x) < 0.9 && z > Z1 - 0.9,
    aberta: () => solved,
  });
  boxes.push(cena.corpo);
  if (import.meta.env.DEV) (globalThis as Record<string, unknown>).__c5cena8 = () => cena.estado();

  const groundY = (x: number, z: number) => {""")
r("[p.x - p.a, p.z - p.f, p.x + p.a, p.z + p.f] as Rect)],\n    clampDie","[p.x - p.a, p.z - p.f, p.x + p.a, p.z + p.f] as Rect), ...cena.rects()],\n    clampDie")
r("      andaLuz5(U, kit, t);\n","      andaLuz5(U, kit, t);\n      cena.update(dt, t);\n")
open(p,'w',encoding='utf-8').write(s)
