import { DE_LADO, maoViva, MEIA_ARESTA, poeEm, vez } from './maoviva';
import { giro, gx, gy, gz, junta, type M3 } from './pecasvivas';
const inv = (m: M3): M3 => [[m[0][0], m[1][0], m[2][0]], [m[0][1], m[1][1], m[2][1]], [m[0][2], m[1][2], m[2][2]]];
const CS: M3[] = [];
for (const a of [gx(0), gx(90), gx(180), gx(270), gz(90), gz(270)]) for (const b of [0, 90, 180, 270]) CS.push(junta(a, gy(b)));
export const cena = (nn: number, s = 18) => {
  const n = 1;
  const [ga, gb, gc] = ([[-20, 0, 0], [-26, 0, 0], [-24, 0, 12], [-20, -12, 0], [-24, -10, 10], [-30, 8, 14]] as number[][])[nn];
  const F = junta(DE_LADO.d, junta(junta(gx(ga), junta(gy(gb), gz(gc))), inv(DE_LADO.d)));
  const M9 = giro(17, -48);
  const E = junta(M9, junta(inv(CS[n]), inv(DE_LADO.d)));
  const M = junta(E, junta(F, DE_LADO.m));
  const P = vez(F, vez(DE_LADO.m, DE_LADO.p)); void P;
  const S = s / MEIA_ARESTA;
  const [x, y] = poeEm(60, 20, S, M, DE_LADO.p);
  return { g: [{ i: maoViva(x, y, S, { m: M, dedos: DE_LADO.dedos, pol: DE_LADO.pol, manga: 0, solto: { x: 60, y: 20, z: vez(M, DE_LADO.p)[2] * S, s, m: M9 } }) }], dia: 1 };
};
