R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismo.ts',[
("import { fbm, noise3, slideTexture, strataTexture } from './fundo';","import { fbm, noise3, slideTexture } from './fundo';\nimport { FUNDO_DO_MURO, lajeDoMuro, muroGeo, recuaNoMuro } from './abismoMuro';"),
("  D *= solto(x, y, z, nx, nz);\n","  D *= solto(x, y, z, nx, nz);\n  D = mix(D, FUNDO_DO_MURO, recuaNoMuro(x, y, z)); // (o muro da boca: abismoMuro.ts)\n"),
("    beiralGeo(),\n","    beiralGeo(),\n    muroGeo(),\n"),
("  const calha = new THREE.Mesh(cal.dentro, CALHA);\n","  const calha = new THREE.Mesh(cal.dentro, CALHA);\n  const lisa = lajeDoMuro();\n  const laje = new THREE.Mesh(lisa.g, rochaDoAbismo(lisa.tex, U, 30));\n"),
("  for (const m of [rocha, calha]) {\n","  for (const m of [rocha, calha, laje]) {\n"),
])
edita(R+'rooms/c5abismoArte.ts',[
("const DA_PORTA = V(11.5, 2.35, -14.15);","// (e a do muro da boca, maior: a luz que risca o painel do Contador vem dela, e ela se vê)\nconst DO_MURO = noMuro(1.36, 1.5, 0.46);\nconst DA_PORTA = V(11.5, 2.35, -14.15);"),
("{ s: -2, p: DA_PORTA }];","{ s: -2, p: DA_PORTA }, { s: -3, p: DO_MURO }];"),
("import { aguaQual } from '../agua';","import { noMuro } from '../abismoMuro';\nimport { aguaQual } from '../agua';"),
])
