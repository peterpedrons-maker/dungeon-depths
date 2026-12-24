R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
def ed(f,ps):
    s=open(R+f).read()
    for a,b in ps:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
ed('c5abismo.ts',[("export const LONGE_DA_BOCA = { v: false };\n","export const LONGE_DA_BOCA = { v: false };\n// quem está na s14 de costas para a porta da entrada: o abismo não se desenha atrás dele (c5cinzafria.ts)\nexport const DE_COSTAS_NA_S14 = { v: false };\n"),
 ("  const perto14 = () => !calha.indo()","  const perto14 = () => !DE_COSTAS_NA_S14.v && !calha.indo()")])
ed('c5cinzafria.ts',[("import { fogos } from './c5quasesemsomArte';\n","import { fogos } from './c5quasesemsomArte';\nimport { DE_COSTAS_NA_S14 } from './c5abismo';\n"),
 ("  kit.add(pisoCom(","  const piso = pisoCom("),
 ("pinta: pinta14(MED) })));","""pinta: pinta14(MED) }));
  kit.add(piso);
  // (a porta da entrada está à vista? Os dois batentes dela contra o olhar, com folga para quem gira depressa)
  piso.frustumCulled = false;
  const [frente, ate] = [V(0, 0, 0), V(0, 0, 0)];
  piso.onBeforeRender = (_r, _s, cam) => {
    if (!ctx.here()) return void (DE_COSTAS_NA_S14.v = false);
    cam.getWorldDirection(frente).setY(0).normalize();
    const p = ctx.player.pos;
    DE_COSTAS_NA_S14.v = [-1.4, 1.4].every((d) => {
      ate.set(X0 - p.x, 0, SALA.mundo.entrada.z + d - p.z).normalize();
      return frente.dot(ate) < 0.17; // (a s14 não está girada na planta: o olhar do mundo é o da sala)
    });
  };"""),
 ("[X0 + 0.28, 3.75, -4.2, 4.0]","[X0 + 0.28, 3.75, -4.2, 5.4]"),
])
ed('c5cinzafriaArte.ts',[("ferro2: 0x9a94b4","ferro2: 0x857fa0"),
 ("    poe(tigela(0.13, 0.09).translate(-4.6, S","    poe(dobrada(0.42, 0.2, 0.3).translate(-7.15, S, Z1 - 0.3), 0xa67c50); // (a almofada de palha, no canto)\n    poe(dobrada(0.3, 0.26, 0.44).translate(X0 + 0.24, S, -0.32 - 0.3), COR.la2);\n    poe(tigela(0.13, 0.09).translate(-4.6, S")])
