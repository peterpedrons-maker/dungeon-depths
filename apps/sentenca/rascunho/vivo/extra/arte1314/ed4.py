import re
p='src/scene/abismo.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r("    const mid = us[7 + NT / 2];\n","    const mid = us[7] + R * tE; // (o fundo: os dois sulcos continuam no meio)\n")
r("float wA = vMapUv.y * 4.0 / 0.56 + 0.5 * sin(vMapUv.x * 12.566) + 0.8 * ruA(vec2(vMapUv.x * 7.0, vMapUv.y * 3.0));",
  "float wA = vMapUv.y * 4.0 / 0.62 + 1.5 * ruA(vec2(vMapUv.x * 1.1, vMapUv.y * 0.8)) + 0.22 * ruA(vec2(vMapUv.x * 6.0, vMapUv.y * 2.0));")
r("ruA(vec2(vMapUv.x * 5.0, floor(wA) * 3.7))","ruA(vec2(vMapUv.x * 1.7, floor(wA) * 3.7))")
r("(0.75 * fioA - 0.5 * somA)","(0.6 * fioA - 0.45 * somA)")
s=s.replace("uLamp[3]","uLamp[${NL}]").replace("value: [0, 1, 2].map(() => new THREE.Vector4()) },\n};","value: Array.from({ length: NL }, () => new THREE.Vector4()) },\n};")
r("const CLARAO = 8;","export const NL = 5; // (as lamparinas que a pedra sente de uma vez)\nconst CLARAO = 8;")
r("for (int i = 0; i < 3; i++) {\n            vec3 F = uLamp","for (int i = 0; i < ${NL}; i++) {\n            vec3 F = uLamp")
r("for (int i = 0; i < 7; i++) {","for (int i = 0; i < ${4 + NL}; i++) {")
r("as três lamparinas mais perto dele","as lamparinas mais perto dele")
r("mo += vec3(0.95, 0.5, 0.18) * exp(-la * (i < 4 ? 150.0 : 60.0) - ve * ve * (i < 4 ? 5.0 : 3.0)) * (i < 4 ? min(1.0, f7.w * 0.012) : min(1.0, f7.w * 4.0) * (1.0 - smoothstep(4.0, 9.0, fh)));",
  "mo += vec3(0.95, 0.5, 0.18) * exp(-la * (i < 4 ? 260.0 : 130.0) - ve * ve * (i < 4 ? 2.2 : 1.6)) * (i < 4 ? min(0.8, f7.w * 0.008) : min(1.0, f7.w) * (1.0 - smoothstep(5.0, 11.0, fh)));")
r("            mo *= 0.25 + 1.1 * filme;\n","            // (os riscos compridos do polimento partem o reflexo em fios)\n            mo *= (0.12 + 0.95 * filme) * smoothstep(0.3, 0.62, ruA(vec2(uA * 24.0, sA * 0.5)));\n")
i=s.index("        // (quem está dentro chega a um metro"); j=s.index("      }\n      #include <opaque_fragment>`);")
s=s[:i]+'''        // (quem está dentro chega a um metro dos braseiros e das calhas claras: a pedra para no ouro, ou no lavanda, em vez de estourar; e o quase preto, que
        // no quente caía no vermelho DELE, volta ao violeta)
        if (uDentro > 0.0) {
          float lD = max(dot(outgoingLight, vec3(0.3, 0.55, 0.15)), 0.0001);
          float teto = mix(0.23, 0.42, q);
          outgoingLight *= teto * (1.0 - exp(-lD / teto)) / lD;
          outgoingLight = mix(outgoingLight, lD * vec3(0.94, 0.88, 1.72), 1.0 - smoothstep(0.012, 0.045, lD));
        }
'''+s[j:]
# o lago devolve as lamparinas
r("    uniforms: { uF, uT, uDim: fxDim,","    uniforms: { uF, uT, uL: U.uLamp, uDentro: U.uDentro, uDim: fxDim,")
r("uniform vec4 uF[${luzes.length}]; uniform float uT;","uniform vec4 uF[${luzes.length}]; uniform vec4 uL[${NL}]; uniform float uDentro; uniform float uT;")
r("        quente *= 0.45 + 0.55 * smoothstep(","""        // (na s13, também as lamparinas da margem)
        if (uDentro > 0.0) for (int i = 0; i < ${NL}; i++) {
          if (uL[i].w <= 0.0) continue;
          vec3 f = uL[i].xyz - vW;
          float lat = 1.0 - dot(normalize(f.xz), normalize(v.xz));
          float ver = f.y / length(f.xz) + v.y / length(v.xz);
          quente += exp(-lat * 900.0) * exp(-ver * ver * 7.0) * min(1.0, uL[i].w);
        }
        quente *= 0.45 + 0.55 * smoothstep(""")
open(p,'w').write(s)
p='src/scene/rooms/c5abismoArte.ts'
s=open(p).read()
r("import { AB, beiral, BOCAS, LINHA, luzDeDentro, type Abismo }","import { AB, beiral, BOCAS, fundoY, LINHA, luzDeDentro, NL, type Abismo }")
r("const LAMP_H = 2.42;","""// (e na margem do lago, no chão: uma de cada lado da porta da s14, uma ao pé de cada um que olha a água)
const MARGEM: [number, number][] = [[11.2, -10.15], [11.2, -13.85], [6.35, -15.3], [5.35, -7.1], [6.9, -11.9]];
const LAMP_H = 2.42;""")
r("  const lamps = LAMPS.map((s) => ({ s, p: noPonto(s, 1.9, LAMP_H) }));","  const lamps = [...LAMPS.map((s) => ({ s, p: noPonto(s, 1.9, LAMP_H) })), ...MARGEM.map(([x, z]) => ({ s: -1, p: V(x, fundoY(x, z) + 0.13, z) }))];")
r("      const a = noPonto(s, 1.98, LAMP_H - 0.24);","      if (s < 0) continue;\n      const a = noPonto(s, 1.98, LAMP_H - 0.24);")
r("  const uLamps = [0, 1, 2].map(() => new THREE.Vector4());","  const uLamps = Array.from({ length: NL }, () => new THREE.Vector4());")
r("(a quarta mais perto já não ilumina: a terceira se apaga antes de trocar com ela)","(a seguinte mais perto já não ilumina: a última se apaga antes de trocar com ela)")
r("if (k < 3) uLamps[k].set(x.p.x, x.p.y + 0.16, x.p.z, 0.2 * f * Math.min(1, Math.max(0, (perto[3].d - d) / 2.5)));","if (k < NL) uLamps[k].set(x.p.x, x.p.y + 0.16, x.p.z, 1.1 * f * Math.min(1, Math.max(0, (perto[NL].d - d) / 2)));")
# a cortina, mais rala e em cordões
r("            float densa = 0.32 * smoothstep(0.0, 1.6, beira);","            float densa = 0.42 * smoothstep(0.0, 1.6, beira) * smoothstep(0.42, 0.75, 0.5 + 0.3 * sin(vU.x * 1.7 + 1.0) + 0.24 * sin(vU.x * 4.3 + f));")
r("on *= step(x, 0.16 + 0.2 * k / 0.32);","on *= step(x, 0.1 + 0.2 * k);")
r("mix(vec3(0.105, 0.085, 0.19), vec3(0.62, 0.58, 0.8), claro * claro)","mix(vec3(0.105, 0.085, 0.19), vec3(0.46, 0.42, 0.62), claro * claro * claro)")
open(p,'w').write(s)
p='src/scene/rooms/c5abismo.ts'
s=open(p).read()
r("    exit: { x: AB.X1, z: -12, dx: 1, dz: 0 },","    // (a sala seguinte só se desenha para quem está diante da porta do fundo, e esta, dela, só de cima do patamar: de longe, a porta é um corredor escuro)\n    vistaSeguinte: () => ctx.player.pos.x > 5 && ctx.player.pos.x < 18.8,\n    exit: { x: AB.X1, z: -12, dx: 1, dz: 0 },")
open(p,'w').write(s)
