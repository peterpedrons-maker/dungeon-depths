// O escultor: funde as formas de um bicho num corpo só (uniao suave de elipsoides e membros conicos) e diz, para cada ponto da tela, a que
// distancia esta a pele, para onde ela aponta, quanto de sombra recebe e de que peca e. Compilado e chamado por spr.py.
#include <math.h>
#include <stdlib.h>
#include <string.h>
#define W 44
typedef const double *P;
enum { TIPO, MEMBRO, MAT, K, A0, C0 = 13, X0 = 16, X1, Y0, Y1, Z0, Z1, NC, PL, B = 35, KK, LIT, KM, RB, SX, SY, SZ };
static inline double smin(double a, double b, double k) { if (k < 1e-4) return a < b ? a : b; double h = k - fabs(a - b); if (h < 0) h = 0; h /= k; return (a < b ? a : b) - h * h * k * .25; }
static inline double um(P q, double x, double y, double z) {
  double d;
  if (q[TIPO] < .5) {
    double a = x - q[C0], b = y - q[C0 + 1], c = z - q[C0 + 2], u = q[4] * a + q[5] * b + q[6] * c, v = q[7] * a + q[8] * b + q[9] * c, w = q[10] * a + q[11] * b + q[12] * c, k0 = sqrt(u * u + v * v + w * w);
    double gx = q[4] * u + q[7] * v + q[10] * w, gy = q[5] * u + q[8] * v + q[11] * w, gz = q[6] * u + q[9] * v + q[12] * w, k1 = sqrt(gx * gx + gy * gy + gz * gz); d = k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -q[RB];
  } else {
    double bx = q[7] - q[4], by = q[8] - q[5], bz = q[9] - q[6], px = x - q[4], py = y - q[5], pz = z - q[6], l = bx * bx + by * by + bz * bz, h = l > 1e-9 ? (px * bx + py * by + pz * bz) / l : 0; h = h < 0 ? 0 : h > 1 ? 1 : h; px -= bx * h; py -= by * h; pz -= bz * h; d = sqrt(px * px + py * py + pz * pz) - (q[10] + (q[11] - q[10]) * h);
  }
  int n = (int)q[NC]; for (int i = 0; i < n; i++) { P c = q + PL + 4 * i; double e = c[0] * x + c[1] * y + c[2] * z - c[3]; if (e > d) d = e; }
  return d;
}
// as pecas chegam ordenadas por membro, o tronco (0) primeiro: cada membro se funde com o tronco, mas nunca com outro membro
static double campo(P p, const int *l, int n, double x, double y, double z) {
  double T = 1e9, D = 1e9; int i = 0;
  for (; i < n && p[l[i] * W + MEMBRO] < .5; i++) { P q = p + l[i] * W; T = smin(T, um(q, x, y, z), q[K]); }
  D = T;
  while (i < n) { double m = p[l[i] * W + MEMBRO], L = 1e9, km = 0; for (; i < n && p[l[i] * W + MEMBRO] == m; i++) { P q = p + l[i] * W; L = smin(L, um(q, x, y, z), q[K]); km = q[KM]; } L = smin(T, L, km); if (L < D) D = L; }
  return D;
}
void esculpe(int n, P p, int N, double SS, double CEL, double GY, const double *lv, double *prof, double *nor, int *quem, double *luz, double *oc, double *bb, double *kk) {
  enum { T = 10 }; int *l = malloc(n * sizeof(int)), *s = malloc(n * sizeof(int)); double e = 0; for (int i = 0; i < n; i++) { P q = p + i * W; if (q[K] > e) e = q[K]; if (q[KM] > e) e = q[KM]; }
  for (int ty = 0; ty < N; ty += T) for (int tx = 0; tx < N; tx += T) {
    double xa = (tx) / SS - CEL / 2, xb = (tx + T) / SS - CEL / 2, yb = GY - ty / SS, ya = GY - (ty + T) / SS, zt = -1e9, zf = 1e9; int m = 0, algum = 0;
    for (int i = 0; i < n; i++) { P q = p + i * W; if (q[X0] - e > xb || q[X1] + e < xa || q[Y0] - e > yb || q[Y1] + e < ya) continue; l[m++] = i; if (q[X0] - .8 > xb || q[X1] + .8 < xa || q[Y0] - .8 > yb || q[Y1] + .8 < ya) { } else algum = 1; if (q[Z1] + 1 > zt) zt = q[Z1] + 1; if (q[Z0] < zf) zf = q[Z0]; }
    if (!m || (!algum && m < 2)) continue;
    for (int j = ty; j < ty + T && j < N; j++) for (int i = tx; i < tx + T && i < N; i++) {
      double x = (i + .5) / SS - CEL / 2, y = GY - (j + .5) / SS, z = zt, d = 0; int ok = 0;
      for (int k = 0; k < 90 && z > zf - 1; k++) { d = campo(p, l, m, x, y, z); if (d < .025) { ok = 1; break; } z -= d * .82 + .004; }
      if (!ok) continue; int c = j * N + i; const double h = .12;
      double a = campo(p, l, m, x + h, y - h, z - h), b = campo(p, l, m, x - h, y - h, z + h), v = campo(p, l, m, x - h, y + h, z - h), f = campo(p, l, m, x + h, y + h, z + h), nx = a - b - v + f, ny = -a - b + v + f, nz = -a + b - v + f, r = sqrt(nx * nx + ny * ny + nz * nz) + 1e-9; nx /= r; ny /= r; nz /= r;
      prof[c] = z; nor[c * 3] = nx; nor[c * 3 + 1] = ny; nor[c * 3 + 2] = nz;
      // de que peca e: a mais perto; o brilho proprio de cada uma se mistura com o da vizinha da mesma tinta
      double me = 1e9; int qm = 0; for (int k = 0; k < m; k++) { double u = um(p + l[k] * W, x, y, z); if (u < me) { me = u; qm = l[k]; } }
      double sw = 0, sb = 0, sk = 0; P Q = p + qm * W; for (int k = 0; k < m; k++) { P q = p + l[k] * W; if (q[MAT] != Q[MAT]) continue; double u = um(q, x, y, z) - me; if (u > 3) continue; double w = exp(-u / .55); sw += w; sb += w * q[B]; sk += w * q[KK]; }
      quem[c] = qm; bb[c] = sb / sw; kk[c] = sk / sw;
      double o = 0, g = 1; for (int k = 0; k < 4; k++) { double t = .7 + k * 1.25, u = campo(p, l, m, x + nx * t, y + ny * t, z + nz * t); if (u < t) o += (t - u) / t * g; g *= .72; } oc[c] = o;
      // a sombra propria, macia: so as pecas que o raio de luz pode encontrar
      luz[c] = 1; if (Q[LIT] > .5 || nx * lv[0] + ny * lv[1] + nz * lv[2] < 0) continue; int ns = 0; for (int k = 0; k < n; k++) { P q = p + k * W; double ax = q[SX] - x, ay = q[SY] - y, az = q[SZ] - z, t = ax * lv[0] + ay * lv[1] + az * lv[2]; if (t < -q[RB]) continue; double dd = ax * ax + ay * ay + az * az - t * t, R = q[RB] + 1; if (dd < R * R) s[ns++] = k; }
      double t = 1.1, S = 1; for (int k = 0; k < 26 && t < 44; k++) { double u = campo(p, s, ns, x + nx * .35 + lv[0] * t, y + ny * .35 + lv[1] * t, z + nz * .35 + lv[2] * t); if (u < .03) { S = 0; break; } double v = 7 * u / t; if (v < S) S = v; t += u < .35 ? .35 : u; } luz[c] = S;
    }
  }
  free(l); free(s);
}
