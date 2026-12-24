exec(open('/tmp/claude-0/s/744101831698/scratchpad/c6arte/g1.py').read().split("A='src")[0])
ed('src/scene/rooms/c6arte.ts',[
("    float r = 0.0;\n    for (int i = 0; i < ${NL}","    float r = 0.0;\n    ${macia ? '' : 'vec2 pj = vec2(P.x + P.z, P.y); float ji = 0.66 + 0.46 * ru6(pj * vec2(0.8, 0.55)) + 0.24 * ru6(pj * vec2(2.7, 1.5) + 5.0); // (a luz escorre pela pedra: nunca um círculo)'}\n    for (int i = 0; i < ${NL}"),
("float d = max(length(l), 0.05);","float d = max(length(l), 0.05);\n      ${macia ? '' : 'd *= d > 0.7 ? mix(1.0, ji, min(1.0, d - 0.7)) : 1.0;'}"),
("dot(N, l / d)","dot(N, normalize(l))"),
])
s=open('src/scene/rooms/c6papelempeArte.ts').read()
i=s.index("  vec2 pz = P6.zy;"); j=s.index("  float raso = pow(",i)
s=s[:i]+"""  // veios em pé, largos e fracos, que se torcem juntos, como na pedra serrada; e um ou outro fio escuro entre eles
  vec2 pz = P6.zy;
  float tz = pz.x + 0.16 * pz.y + 1.5 * ru6(pz * vec2(0.3, 0.2)) + 0.5 * ru6(pz * vec2(0.9, 0.55) + 5.0) + 0.13 * ru6(pz * vec2(3.0, 1.9) + 2.0);
  float mancha = ru6(vec2(tz * 2.1, 1.0 + pz.y * 0.05)) * 0.6 + ru6(vec2(tz * 6.3, 7.0 + pz.y * 0.12)) * 0.4;
  float fundo = 1.0 - 0.75 * (1.0 - smoothstep(0.0, 0.05, abs(ru6(vec2(tz * 1.3, 30.0)) - 0.5))) * smoothstep(0.3, 0.7, ru6(pz * vec2(0.6, 0.35) + 40.0));
  mancha = clamp(mancha + 0.16 * (ru6(pz * vec2(17.0, 9.0)) - 0.5), 0.0, 1.0);
"""+s[j:]
open('src/scene/rooms/c6papelempeArte.ts','w').write(s)
ed('src/scene/rooms/c6papelempeArte.ts',[
("amb: 0.05, muda: true, luz: 0.06, extra: POLIDA","amb: 0.03, muda: true, luz: 0.04, extra: POLIDA"),
("(0.02 + 0.62 * mancha * mancha) * (0.2 + 0.8 * fundo) * (1.0 - 0.75 * exp(-max(lado, 0.0) / 0.5));","((0.01 + 0.75 * mancha * mancha * mancha) * fundo) * (1.0 - 0.94 * exp(-max(lado, 0.0) / 0.9)) * (1.0 - 0.6 * smoothstep(3.0, 10.0, P6.y));"),
("? 3.0 : 1.9) * pow(gu, 1.9)","? 4.6 : 2.4) * pow(gu, 2.1)"),
("const topo = 0.8 - 0.74 *","const topo = 0.95 - 1.5 *"),
("l = l * 0.75 + halo * 0.55","l = max(l, 0.02) * 0.8 + halo * 0.42"),
("smoothstep(0.1, 0.36, a)","smoothstep(0.17, 0.42, a)"),
])
ed('src/scene/rooms/c6porumtrizArte.ts',[
("* vF * 0.26;","* vF * 0.19;"),
("    pecas: pedra6(U, { geo: true, alto: [9, 16] }),","    pecas: pedra6(U, { geo: true, alto: [9, 16], teto: 0.33 }), // (o feixe soma por cima: mais claro que isto, a pedra caía no marfim)"),
])
