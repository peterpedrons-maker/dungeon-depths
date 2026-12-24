p='src/scene/abismo.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r("* 0.65 + 0.35) * (1.0 - smoothstep(2.0, 6.0, dd)) / (0.35 + dd * dd);","* 0.6 + 0.4) * (1.0 - smoothstep(2.0, 5.5, dd)) / (0.7 + dd * dd);")
open(p,'w').write(s)
p='src/scene/rooms/c5abismoArte.ts'
s=open(p).read()
r("const MARGEM: [number, number][] = [[11.2, -10.15], [11.2, -13.85], [6.35, -15.3], [5.35, -7.1], [6.9, -11.9]];","const MARGEM: [number, number][] = [[6.35, -15.3], [5.35, -7.1], [6.9, -11.9]];\nconst DA_PORTA = V(11.5, 2.35, -14.15); // (longe do título, que fica do outro lado)")
r("p: V(x, fundoY(x, z) + 0.13, z) }))];","p: V(x, fundoY(x, z) + 0.13, z) })), { s: -2, p: DA_PORTA }];")
r("      if (s < 0) continue;\n      const a = noPonto(s, 1.98, LAMP_H - 0.24);\n      const dir = noPonto(s, 1, 0).sub(noPonto(s, 0, 0));","      if (s === -1) continue;\n      const a = s < 0 ? V(p.x + 0.08, p.y - 0.24, p.z) : noPonto(s, 1.98, LAMP_H - 0.24);\n      const dir = s < 0 ? V(1, 0, 0) : noPonto(s, 1, 0).sub(noPonto(s, 0, 0));")
r("(e na margem do lago, no chão: uma de cada lado da porta da s14, uma ao pé de cada um que olha a água)","(e na margem do lago: no chão, ao pé de quem olha a água, e uma na parede, ao lado da porta da s14)")
r("1.1 * f * Math.min","2.4 * f * Math.min")
r("emissive: 0x100d12 })), 0.3);","emissive: 0x2c2632 })), 0.3);")
open(p,'w').write(s)
p='src/scene/rooms/c5abismo.ts'
s=open(p).read()
r("export const FOGOS_S12 = { on: [false, false, false, false], quieto: true };","export const FOGOS_S12 = { on: [false, false, false, false], quieto: true };\n// longe da boca do tobogã, já lá embaixo: a s12 não se desenha (`vistaSeguinte` dela), e a boca volta a ser o fundo escuro de sempre\nexport const LONGE_DA_BOCA = { v: false };")
r("    for (const m of Object.values(ab.tampas)) m.visible = !on; // (de fora, o fundo escuro de sempre; de dentro, a passagem)\n    if (!on) cena.larga();\n  };","""    if (!on) cena.larga();
  };
  // (de fora, e de longe, o fundo escuro de sempre; de dentro, chegando perto, a passagem)
  const passagens = (on: boolean) => {
    const p = ctx.player.pos;
    LONGE_DA_BOCA.v = on && (ctx.feetY() < 8 || p.z < -12);
    if (ab.tampas.s13) ab.tampas.s13.visible = !on || LONGE_DA_BOCA.v;
    if (ab.tampas.s14) ab.tampas.s14.visible = !on || !perto14();
  };
  const perto14 = () => ctx.player.pos.x > 5 && ctx.player.pos.x < 18.8;""")
r("      mostra(ctx.here());\n","      mostra(ctx.here());\n      passagens(ctx.here());\n")
r("    vistaSeguinte: () => ctx.player.pos.x > 5 && ctx.player.pos.x < 18.8,","    vistaSeguinte: perto14,")
r("  mostra(false);\n","  mostra(false);\n  passagens(false);\n")
open(p,'w').write(s)
p='src/scene/rooms/c5parapeito.ts'
s=open(p).read()
r("import { dadoNoAbismo, FOGOS_S12 } from './c5abismo';","import { dadoNoAbismo, FOGOS_S12, LONGE_DA_BOCA } from './c5abismo';")
i=s.index("    views: [{ room: 'O Abismo'")
s=s[:i]+"    vistaSeguinte: () => !LONGE_DA_BOCA.v, // (quem já desceu não vê esta sala: c5abismo.ts)\n"+s[i:]
open(p,'w').write(s)
