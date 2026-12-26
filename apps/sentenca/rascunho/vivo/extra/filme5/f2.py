from ed import ed
ed('manto.ts',[("// as mangas vazias, penduradas","""// o caminho da manga: sai de dentro dos ombros, para o contorno deles seguir direito para o braço
export const daGola = (pesc: P2, b: P2[]): P2[] => [[mix(pesc[0], b[0][0], 0.5), mix(pesc[1], b[0][1], 0.72)], ...b];
// as mangas vazias, penduradas""")])
ed('tamanho.ts',[
("import { abasDoManto, caido, porFora,","import { abasDoManto, agarra, cotovelo, daGola, manga, mangasVazias, porFora,"),
("y: 12.6, u: 3.9","y: 13.6, u: 3.9"),
("export const MANTO = 0.735 * H4;","export const MANGA = 0.24; // (o comprimento da manga, em partes da altura do de camisa: é igual nos cinco)\nexport const MANTO = 0.735 * H4;"),
("+ 13.5 * de(t, 4.55, 5.75) + 2.6 * pux + 1.5 * (1 - safa) * pux * de(t, 4.9, 5.2) - 5 * de(t, 6.0, 6.3);",";"),
("le: [66, -46], ld: [58, -36], be: [22, 40], bd: [30, 20], inc: 62, cab: 6 }, ag)","le: [60, -44], ld: [52, -34], be: [22, 40], bd: [30, 20], inc: 58, cab: 2 }, ag)"),
("inc: -14 - 13 * safa, cab: 9 + 5 * safa }, pux);","inc: -13 - 11 * safa, cab: 9 + 5 * safa }, pux);\n  // (o traço que sobe leva-o consigo: endireita-o à força, até à ponta dos pés)\n  const ica = de(k, 0.6, 0.86) * (1 - 0.75 * de(k, 0.89, 0.95)) * pux;\n  p = mistura(p, { le: [2, -3], ld: [16, 6], be: [0, 0], bd: [0, 0], inc: -5 - 4 * safa, cab: 2 }, ica);"),
("(1 - 0.8 * pux), pegaE","(1 - pux + ica), pegaE"),
])
s=open('tamanho.ts',encoding='utf8').read()
a=s.index("const corpo4 = guarda("); b=s.index("const gola4 =")
s=s[:a]+'''const PEGA4 = 4.62; // (a outra mão fecha-se em volta do pulso)
const corpo4 = guarda((t: number): Corpo => {
  const q = quem4(t);
  let x = q.x;
  let c = pedacos(x, GY4, H4, q.p, q.r);
  // (o corpo vai atrás da mão: ela arrasta-o, e ele recua o que pode, sem nunca esticar o braço todo)
  const leva = de(t, 3.95, 4.5);
  if (leva > 0) {
    const pux = de(t, T4.agarra, 5.1);
    const R = 0.314 * H4 * (0.8 - 0.05 * pux + 0.13 * pux * (0.5 - 0.5 * Math.cos((t - T4.agarra) * 8.4)));
    const m = q.r.pegaD!;
    const dy = m[1] - c.oD[1];
    const falta = m[0] - Math.sqrt(Math.max((0.42 * R) ** 2, R * R - dy * dy)) - c.oD[0];
    x += falta * leva;
    c = pedacos(x, GY4, H4, q.p, q.r);
  }
  return c;
});
'''+s[b:]
a=s.index("  const E = bracoDe(c, 1,"); b=s.index("  // o giz: no chão, depois na mão")
s=s[:a]+'''  const vestido = G.solto! < 0.5;
  const E = bracoDe(c, 1, !vestido);
  const D = bracoDe(c, -1, !vestido);
  const r = 0.041 * H4;
  const L = MANGA * H4;
  const bal = 0.5 * Math.sin(t * 6.5);
  // o braço que escreve; a manga escorrega um pouco quando ele o ergue
  const mD4 = manga(daGola(c.pesc, c.bD), L - 1.3 * de(t, T4.foge, T4.parede), r, D, { peso: 0.04 * H4, bal });
  // o outro: ao lado do corpo, depois vai buscar o pulso daquele, e fecha-se nele
  let bE = c.bE;
  let pE = E;
  const vai = de(t, 4.3, PEGA4);
  if (vai > 0) {
    const [, a, b] = c.bD;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u: P2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const p: P2 = [b[0] - u[0] * 1.5, b[1] - u[1] * 1.5];
    const alvo = agarra(p, u, H4, a).pulso;
    const m: P2 = [mix(c.bE[2][0], alvo[0], vai), mix(c.bE[2][1], alvo[1], vai) + 1.6 * Math.sin(Math.PI * vai)];
    const k = cotovelo(c.oE, m, 0.168 * H4, 0.15 * H4, -1);
    bE = [c.oE, k, m];
    const ap = de(t, PEGA4 - 0.12, PEGA4 + 0.06);
    const q0: P2 = [p[0] + m[0] - alvo[0], p[1] + m[1] - alvo[1]];
    pE = [agarra(q0, u, H4, k, mix(0.55, 1, ap)).pele];
  }
  const mE4 = manga(daGola(c.pesc, bE), L, r, pE, { peso: 0.04 * H4, bal: -bal });
  const vazias = mangasVazias(T, L, r);
  const gente: VItem[] = segura
    ? [...bloco([...baixo, ...tronco, ...cabeca, ...vazias, ...ab.frente, bolsa, ...E, ...D], H4)]
    : atras
      ? [...bloco([bolsa, ...vazias, ...ab.frente], H4), ...bloco([...baixo, ...tronco, ...cabeca, ...E, ...D], H4)]
      : [...bloco([...ab.tras, hood.tras, ...(q.r.yaw! > 45 ? mD4 : []), ...baixo, ...tronco, ...ab.frente, cd, ...tronco.slice(0, 1), hood.frente, ...cabeca, ...(q.r.yaw! > 45 ? [] : mD4), ...mE4], H4, 0.0105, 0.0052)];
'''+s[b:]
open('tamanho.ts','w',encoding='utf8').write(s)
