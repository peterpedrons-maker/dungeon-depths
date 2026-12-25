// OS TONS: a mesma criatura volta mais forte, em outro lugar, com outra cor (como nos RPGs antigos). A figura 131 é a 31 no tom 1: figura = base + 100 × tom.
// Cada tom gira a cor (graus), e mexe na força dela e na luz; branco, preto e o contorno quase não mudam
export const TONS = [null, { gira: 118, cor: 0.9, luz: 0.96 }, { gira: 46, cor: 0.62, luz: 0.8 }, { gira: -62, cor: 0.8, luz: 0.8 }, { gira: 0, cor: 0.12, luz: 0.98 }, { gira: -78, cor: 0.95, luz: 1.02 }];
export const base = (fig) => fig % 100, tomDe = (fig) => Math.floor(fig / 100);
export function tinge(tom, r, g, b) {
  const t = TONS[tom]; if (!t) return [r, g, b];
  const a = Math.max(r, g, b), c = Math.min(r, g, b), l = (a + c) / 510, d = (a - c) / 255; if (d < 0.02) return [r, g, b];
  let h = a === r ? ((g - b) / (a - c)) % 6 : a === g ? (b - r) / (a - c) + 2 : (r - g) / (a - c) + 4; h = (((h * 60 + t.gira) % 360) + 360) % 360;
  const s = Math.min(1, (d / (1 - Math.abs(2 * l - 1) || 1)) * t.cor), L = Math.min(0.97, l * t.luz), k = (n) => (n + h / 30) % 12, q = s * Math.min(L, 1 - L), f = (n) => Math.round(255 * (L - q * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1)))); return [f(0), f(8), f(4)];
}
