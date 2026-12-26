from ed import ed
ed('tamanho2.ts',[
("import { cam, caneta, em, lajes, pedra, voce, type Cam }","import { cam, caneta, em, lajes, leva, pedra, voce, type Cam }"),
("vira: 0.25, estende: 0.95,","vira: 0.3, estende: 1.15,"),
("const CAM: Cam = { z: 1, x: 60, y: 25 };","const CAM: Cam = { z: 0.95, x: 60, y: 26 };"),
("  const vira = de(t, T9.vira, 1.0);\n","  const vira = 0.46 * de(t, T9.vira, 0.72) + 0.08 * cl((t - 0.6) / 0.35) + 0.46 * de(t, 0.88, 1.25); // (a meio, fica um instante virado para nós: lá dentro não há ninguém)\n"),
("[x - 4, sy + 9], de(t, 0.35, 0.95)","[x + 3, sy + 12], de(t, 0.18, 0.6)"),
("de(t, T9.estende, 1.45), 1)","de(t, T9.estende, 1.6), 1)"),
("[x + 5.2, sy + 5.2], frio","[x + 1.5, sy + 4.6], frio"),
("vai([x + 21, sy + 16], [x + 11, sy + 19]","vai([x + 26, sy + 15], [x + 11, sy + 19]"),
("+ 14.5 * de(t, 3.75, T9.parede) + 2 *","+ 17.5 * de(t, 3.75, T9.parede) + 2 *"),
("[[69.5, 29], [70, 41], [55, 45], [31, 42], [b[0] - 5, b[1] + 14], b]","[[69.5, 29], [67, 35], [55, 37], [38, 36], [b[0] - 6, b[1] + 13], b]"),
("voce(V.x, V.y, V.u, k)","voce(...leva(CAM, [V.x, V.y]), V.u * CAM.z, k)"),
("      { i: po, ferve: 0 },\n      { i: pano, treme: 0.1 },\n      { i: [...ga, ...(comA ? giz9 : [])], treme: 0.1 },\n      { i: [...gb, ...(comA ? [] : giz9)], treme: 0.1 },","      cam(CAM, { i: po, ferve: 0 }),\n      cam(CAM, { i: pano, treme: 0.1 }),\n      cam(CAM, { i: [...ga, ...(comA ? giz9 : [])], treme: 0.1 }),\n      cam(CAM, { i: [...gb, ...(comA ? [] : giz9)], treme: 0.1 }),"),
])
