from ed import ed
ed('manto.ts',[
("  let q: number[][] = cam;\n","  let q: number[][] = [cam[0], ...cam.slice(1).flatMap((p, i) => [0.36, 0.68].map((u) => [mix(cam[i][0], p[0], u), mix(cam[i][1], p[1], u)]).concat([[p[0], p[1]]]))];\n"),
("k < 4; k++) q = [q[0]","k < 3; k++) q = [q[0]"),
("({ fs: [c.pE, c.pD].map((p) => tubo([[...p[0], 0.054 * c.h], [mix(p[0][0], p[1][0], 0.7), mix(p[0][1], p[1][1], 0.7), 0.047 * c.h]])),","({ fs: [...[c.pE, c.pD].map((p) => tubo([[...p[0], 0.054 * c.h], [...p[1], 0.044 * c.h], [mix(p[1][0], p[2][0], 0.3), mix(p[1][1], p[2][1], 0.3), 0.036 * c.h]])), tubo([[(c.oE[0] + c.oD[0]) / 2, (c.oE[1] + c.oD[1]) / 2 + 0.05 * c.h, 0.08 * c.h], [...c.quad, 0.084 * c.h]])],"),
])
s=open('tamanho.ts').read()
ed('tamanho.ts',[("...baixo, ...(q.r.yaw! > 45 ? [ancas(c)] : []), ...tronco,","...baixo, ...(q.r.yaw! > 45 ? [ancas(c)] : tronco),")])
ed('tamanho2.ts',[("...(fr ? [] : [ancas(A)]), ...sa.tronco, ...ab.frente,","...(fr ? sa.tronco : [ancas(A)]), ...ab.frente,"),
("ancas(B), ...sb.tronco,","ancas(B),"),("pegaD: [x + 7, sy + 27, 1]","pegaD: [x + mix(7, -1, de(t, 3.7, 4.1)), sy + 27, 1]")])
ed('tamanho3.ts',[("MANGA * 89;","MANGA * 89 + 10.5;"),("[G.x + 16, G.y + 4]","[G.x + 17.5, G.y + 3.4]"),("[G.x - 16, G.y + 4]","[G.x - 17.5, G.y + 3.4]"),
("[24.5 + m.dx, 43.2","[21.8 + m.dx, 42.6"),("cabecao(G, RC)","cabecao({ ...G, rx: 18.5 }, RC)"),
("cotovelo(oD, w, 17.5, 15.5, -1)","cotovelo(oD, w, 16.5, 15.5, -1)"),("cotovelo(oE, wE, 17.5, 15.5, 1)","cotovelo(oE, wE, 16.5, 14.5, 1)")])
