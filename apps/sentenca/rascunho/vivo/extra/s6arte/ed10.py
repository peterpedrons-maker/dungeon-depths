exec(open('/tmp/claude-0/s/744101831698/scratchpad/s6arte/ed2.py').read().split("ed(A,[")[0])
ed(A,[
("smoothstep(9.75, 10.1, vP5.x) * smoothstep(8.7, 7.0, vP5.y)","smoothstep(10.06, 10.5, vP5.x) * smoothstep(8.7, 7.0, vP5.y)"),
("float c = ${o.lisa ? '0.4'","float c = ${o.lisa ? '0.21'"),
("mix(0.55, 1.9, gasto6)","mix(0.72, 1.5, gasto6)"),
("vec3(1.0, 0.985, 1.13) * luz6 * 2.1)","vec3(1.0, 0.985, 1.1) * luz6 * ${o.lisa ? '1.15' : '2.1'})"),
("vec3(1.0, 0.985, 1.13) * exp(-de * de - dv * dv) * (0.05 + 0.2 * gasto6)","vec3(1.0, 0.985, 1.1) * exp(-de * de - dv * dv) * (0.03 + 0.09 * gasto6)"),
("smoothstep(-0.1, 0.95, c) * 0.62 /","smoothstep(0.15, 0.97, c) * 0.62 /"),
("        #include <opaque_fragment>`,\n      );","        // (o claro da pedra é quase sem cor: o roxo vivo é só dele)\n        float l6 = dot(outgoingLight, vec3(0.3, 0.55, 0.15));\n        outgoingLight = mix(outgoingLight, l6 * vec3(0.99, 0.97, 1.16), smoothstep(0.1, 0.3, l6) * step(outgoingLight.r, outgoingLight.b));\n        #include <opaque_fragment>`,\n      );"),
("[0.55, 0], [0.25, 0], ...BEIRA]","[0.55, 0], [0.25, -0.006], ...BEIRA]"),
("= [[0, -0.012], [-0.22, -0.045], [-0.5, -0.11]","= [[0, -0.022], [-0.22, -0.055], [-0.5, -0.115]"),
])
