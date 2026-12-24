// A REGRA DO ATRAVESSAR (a face 6, glifo NÃO; docs/REGRAS_FACES.md §4), pura: sem Three.js, sem o motor. Quem a usa: engine/nao.ts (o jogo) e os
// verificadores (tools/verify_nao.mjs, tools/verify_c6_*.mjs). Caixas: [x0, y0, z0, x1, y1, z1], em metros, locais da sala; pontos: [x, y, z].
//
//  1. O dado se crava na PRIMEIRA coisa riscável que toca no voo; a confirmada o faz quicar; a rocha e a obra sem escrita, também (é a colisão de
//     sempre). O que já não é (riscado pelo eco, ou esperando para voltar) não se toca: o dado passa.
//  2. Uma coisa é `e` (é), `nao` (riscada agora) ou `espera` (o dado já saiu, mas há alguém ou alguma coisa dentro: ela não volta em cima de ninguém).

export const FOLGA = 0.05; // quanto a coisa se estica para o toque (o dado que se põe com a mão assenta a 2 cm dela)

// quando (0 a 1) uma bola de raio r, andando de a até b, encosta na caixa: a distância de uma bola a uma caixa, em vinte passos firmes. null = não encosta
export function encosta(c, a, b, r) {
  const d2 = (t) => {
    let s = 0;
    for (let i = 0; i < 3; i++) {
      const p = a[i] + (b[i] - a[i]) * t;
      const q = p < c[i] ? c[i] - p : p > c[i + 3] ? p - c[i + 3] : 0;
      s += q * q;
    }
    return s;
  };
  const R2 = r * r;
  if (d2(0) <= R2) return 0;
  const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const n = Math.max(1, Math.ceil(L / 0.03));
  for (let k = 1; k <= n; k++)
    if (d2(k / n) <= R2) {
      let [x, y] = [(k - 1) / n, k / n];
      for (let i = 0; i < 20; i++) {
        const m = (x + y) / 2;
        if (d2(m) <= R2) y = m;
        else x = m;
      }
      return y;
    }
  return null;
}

// o primeiro toque do voo. `coisas` = [{ id, caixa, confirmado? }] que são agora; `solidos` = as caixas em que o dado bate.
// Devolve { id, u, como: 'crava' | 'quica' }, ou null (nada, ou um sólido sem escrita chegou antes)
export function primeira(coisas, solidos, a, b, r) {
  let m = null;
  for (const c of coisas) {
    const u = encosta(c.caixa, a, b, r + FOLGA);
    if (u !== null && (!m || u < m.u)) m = { id: c.id, u, como: c.confirmado ? 'quica' : 'crava' };
  }
  if (!m || m.u === 0) return m;
  for (const s of solidos) {
    const u = encosta(s, a, b, r);
    if (u !== null && u < m.u - 1e-6) return null;
  }
  return m;
}

// o estado seguinte de uma coisa: `riscada` agora (pelo dado ou pelo eco)? há alguém ou alguma coisa `dentro`?
export function segue(estado, riscada, dentro) {
  if (riscada) return 'nao';
  return estado !== 'e' && dentro ? 'espera' : 'e';
}

// há uma pessoa (os pés em p, de raio r e altura h) dentro de alguma das caixas?
export function pessoaDentro(caixas, p, r, h) {
  return caixas.some((c) => p[0] > c[0] - r && p[0] < c[3] + r && p[2] > c[2] - r && p[2] < c[5] + r && p[1] < c[4] - 0.02 && p[1] + h > c[1]);
}
// duas caixas se atravessam (mais que um dedo)?
export function caixaDentro(caixas, q, folga = 0.02) {
  return caixas.some((c) => [0, 1, 2].every((i) => q[i] < c[i + 3] - folga && q[i + 3] > c[i] + folga));
}
