// ../../../../../../../home/user/dungeon-depths/apps/sentenca/src/scene/music7.ts
var Folha = class {
  out = [];
  n(t, inst, midi, vol, o = {}) {
    this.out.push({ t, inst, midi, vol, o });
  }
  // uma voz que canta: [nota, duração]
  canta(t, inst, notas, vol, o = {}) {
    for (const [m, d] of notas) {
      if (m) this.n(t, inst, m, vol, { fadeIn: Math.min(0.14, d * 0.3), hold: Math.max(0.1, d - 0.4), fadeOut: 0.7, verb: 0.65, ...o });
      t += d;
    }
    return t;
  }
  // um acorde sustentado de `a` a `b` (as gravações têm ~3 s: cada arcada cruza com a seguinte; a última acaba em `b` + 1)
  colchao(inst, ms, a, b, vol, dim = 1) {
    ms.forEach((m, j) => {
      const t0 = a + j * 0.18;
      const K2 = Math.max(1, Math.round((b - t0) / 2));
      for (let k = 0; k < K2; k++) {
        const d = (b - t0) / K2;
        this.n(t0 + k * d, inst, m, vol * (1 + (dim - 1) * k / Math.max(1, K2 - 1)), { fadeIn: Math.min(1, d * 0.5), hold: Math.max(0, d - 1), fadeOut: 1.1, verb: 0.8, pan: (j - (ms.length - 1) / 2) * 0.36 });
      }
    });
  }
  chao(m, a, b, vol, dim = 1) {
    const K2 = Math.max(1, Math.round((b - a) / 2.2));
    const d = (b - a) / K2;
    for (let k = 0; k < K2; k++) {
      const v = vol * (1 + (dim - 1) * k / Math.max(1, K2 - 1));
      this.n(a + k * d, "contrabass", m, v, { fadeIn: k ? 0.7 : 0.12, hold: Math.max(0, d - 0.8), fadeOut: 1, verb: 0.45 });
      this.n(a + k * d + 0.05, "cello", m + 12, 0.42 * v, { fadeIn: k ? 0.8 : 0.2, hold: Math.max(0, d - 0.8), fadeOut: 1, verb: 0.5 });
    }
  }
  harpa(t, ms, d, vol, pan = -0.2, dim = 0.9) {
    ms.forEach((m, i) => this.n(t + i * d, "orchestral_harp", m, vol * Math.pow(dim, i), { fadeIn: 4e-3, fadeOut: 1.4, verb: 0.7, echo: 0.12, pan: pan * (1 - 2 * i / Math.max(1, ms.length - 1)) }));
  }
  cravo(t, m, vol, pan = -0.12) {
    this.n(t, "harpsichord", m, vol, { fadeIn: 3e-3, fadeOut: 0.6, verb: 0.75, echo: 0.2, pan });
  }
  get lista() {
    return this.out.sort((a, b) => a.t - b.t);
  }
};
function cumprir(k) {
  const F = new Folha();
  switch (k) {
    case "confirmado":
      F.chao(33, 0, 8.4, 0.62, 0.55);
      F.harpa(0, [33, 45], 0.02, 0.5, 0, 0.5);
      F.n(0, "timpani", 45, 0.2, { fadeIn: 6e-3, fadeOut: 1.6, verb: 0.9 });
      return { notas: F.lista };
    case "marca":
      F.chao(33, 0, 2.2, 0.4);
      F.colchao("string_ensemble_1", [57, 60, 65], 0, 2.2, 0.3);
      F.harpa(0.15, [65, 69, 77], 0.28, 0.3);
      return { notas: F.lista };
    case "degrau":
      F.colchao("string_ensemble_1", [57, 60, 64], 0, 1.5, 0.3);
      F.chao(33, 0, 1.4, 0.4);
      F.harpa(0, [76, 64], 0.02, 0.42, 0.1, 0.6);
      return { notas: F.lista };
    case "pedra":
      F.chao(33, 0, 2.6, 0.38, 0.5);
      F.colchao("string_ensemble_1", [57, 64], 0, 2.4, 0.24, 0.4);
      F.cravo(2.95, 69, 0.52);
      F.cravo(4, 76, 0.46);
      F.cravo(4.72, 77, 0.5);
      return { notas: F.lista };
    case "giz":
      F.cravo(0.04, 75, 0.46);
      F.n(0.1, "string_ensemble_1", 63, 0.13, { fadeIn: 0.7, hold: 1, fadeOut: 1.2, verb: 0.95, pan: 0.3 });
      return { notas: F.lista };
    case "passos":
      F.chao(33, 0, 3.4, 0.34);
      F.chao(29, 3.6, 6.8, 0.36);
      F.canta(0.3, "cello", [[52, 0.85], [57, 0.85], [59, 0.85], [60, 2], [59, 0.85], [57, 1.5]], 0.56, { pan: -0.12 });
      F.canta(2.85, "english_horn", [[64, 2], [62, 0.85], [60, 1.6]], 0.4, { fadeIn: 0.35, pan: 0.22 });
      F.colchao("string_ensemble_1", [57, 60], 2.9, 6.7, 0.17);
      return { notas: F.lista };
    case "volta": {
      const A = [[0, 41, [60, 65, 69]], [1.85, 40, [60, 64, 67]], [3.7, 38, [57, 62, 65]], [5.5, 28, [56, 59, 64]]];
      A.forEach(([t, b, p], i) => {
        const e = i < 3 ? A[i + 1][0] : 7.3;
        F.chao(b, t, e, 0.52 + 0.04 * i);
        F.colchao("string_ensemble_1", p, t, e, 0.32 + 0.03 * i);
        F.n(t, "timpani", [41, 40, 38, 40][i], 0.2 + 0.05 * i, { fadeIn: 6e-3, fadeOut: 1, verb: 0.7 });
      });
      F.canta(0.05, "french_horn", [[69, 0.95], [72, 0.9], [67, 0.95], [72, 0.9], [69, 0.95], [65, 0.85], [64, 1.9]], 0.42, { pan: 0.18 });
      F.canta(0.05, "cello", [[57, 0.95], [60, 0.9], [55, 0.95], [60, 0.9], [57, 0.95], [53, 0.85], [52, 1.9]], 0.4, { pan: -0.2 });
      F.colchao("string_ensemble_1", [57, 64], 7.7, 14, 0.14, 0.6);
      [[7.9, 74], [8.7, 77], [9.5, 74], [10.35, 77]].forEach(([t, m], i) => F.n(t, "orchestral_harp", m, 0.2 - 0.025 * i, { fadeIn: 4e-3, fadeOut: 1.3, verb: 0.8, pan: i % 2 ? 0.3 : -0.3 }));
      return { notas: F.lista };
    }
    case "clique":
      F.harpa(0.05, [57, 64, 76], 0.03, 0.34, 0.1, 0.85);
      return { notas: F.lista };
    case "fogo":
      F.chao(33, 0.1, 5.4, 0.4);
      F.colchao("string_ensemble_1", [52, 57, 60], 0.2, 5.4, 0.22);
      return { notas: F.lista, corta: 0.8 };
    case "cinza":
      F.cravo(0.35, 69, 0.5);
      F.cravo(1.45, 76, 0.46);
      F.cravo(2.35, 77, 0.48);
      F.cravo(3.55, 76, 0.52);
      F.n(3.58, "orchestral_harp", 64, 0.3, { fadeIn: 4e-3, fadeOut: 1.5, verb: 0.75 });
      F.canta(4.7, "cello", [[52, 0.95], [57, 0.95], [59, 0.95], [60, 2.1], [59, 0.95], [57, 1.4]], 0.56, { pan: -0.1 });
      F.canta(6.6, "french_horn", [[52, 0.95], [53, 2.1], [53, 0.95], [50, 1.4]], 0.3, { pan: 0.25 });
      F.chao(33, 4.6, 7.5, 0.42);
      F.chao(29, 7.6, 9.6, 0.42);
      F.chao(38, 9.7, 11.9, 0.4);
      F.colchao("string_ensemble_1", [57, 60, 64], 4.6, 7.4, 0.22);
      F.colchao("string_ensemble_1", [57, 60, 65], 7.6, 9.6, 0.24);
      F.colchao("string_ensemble_1", [57, 62, 65], 9.7, 11.8, 0.24);
      F.chao(33, 12.1, 19.5, 0.44, 0.22);
      F.colchao("string_ensemble_1", [52, 57, 61], 12.1, 18.6, 0.24, 0.25);
      F.harpa(12.1, [45, 52, 57, 64, 69, 73], 0.24, 0.34, -0.25, 0.97);
      F.n(12.15, "cello", 45, 0.34, { fadeIn: 0.3, hold: 1.5, fadeOut: 1.2, verb: 0.7 });
      return { notas: F.lista };
  }
  return null;
}
function absolver(k) {
  const F = new Folha();
  switch (k) {
    case "boato":
      F.n(0, "string_ensemble_1", 76, 0.26, { fadeIn: 0.5, hold: 0.6, fadeOut: 0.6, verb: 0.9, pan: 0.2 });
      F.n(0, "orchestral_harp", 88, 0.26, { fadeIn: 4e-3, fadeOut: 1.4, verb: 0.9 });
      return { notas: F.lista };
    case "risco": {
      const E = [33, 40, 45, 48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
      E.forEach((m, i) => {
        const t = 4.15 * Math.pow(i / (E.length - 1), 1 / 1.9);
        F.n(t, "orchestral_harp", m, 0.34 + 0.012 * i, { fadeIn: 4e-3, fadeOut: 1.2, verb: 0.6, pan: -0.45 + 0.9 * i / 19 });
        if (i % 4 === 0) F.n(t, i < 9 ? "cello" : "string_ensemble_1", m < 48 ? m + 12 : m, 0.2 + 6e-3 * i, { fadeIn: 0.4, hold: 0.8, fadeOut: 1.2, verb: 0.7 });
      });
      F.chao(33, 0, 4.2, 0.4);
      return { notas: F.lista };
    }
    case "atravessa":
      F.chao(29, 0, 5.9, 0.56);
      F.colchao("string_ensemble_1", [57, 60, 64], 0, 5.9, 0.27);
      F.colchao("voice_oohs", [57, 60, 64], 0.2, 5.6, 0.22);
      F.harpa(0, [53, 57, 60, 64, 67, 69, 72, 76], 0.2, 0.32, -0.4, 0.98);
      F.canta(0.35, "flute", [[64, 0.8], [69, 0.8], [71, 0.8], [72, 2.1], [71, 0.8], [69, 1.1]], 0.5, { pan: 0.2, echo: 0.12 });
      F.canta(0.35, "cello", [[52, 0.8], [57, 0.8], [59, 0.8], [60, 2.1], [59, 0.8], [57, 1.1]], 0.46, { pan: -0.18 });
      F.chao(31, 6.2, 10.4, 0.36, 0.6);
      F.colchao("string_ensemble_1", [55, 59, 64], 6.2, 10.4, 0.2, 0.6);
      return { notas: F.lista };
    case "apaga":
      F.harpa(0.1, [72, 71, 69], 0.55, 0.3, 0.15, 0.7);
      return { notas: F.lista, corta: 1.6 };
    case "desfaz":
      [[0.35, 69, 0.46], [1.45, 76, 0.36], [2.3, 77, 0.28], [3.5, 75, 0.17]].forEach(([t, m, v]) => F.cravo(t, m, v));
      F.n(0.3, "contrabass", 33, 0.3, { fadeIn: 0.8, hold: 1.4, fadeOut: 0.8, verb: 0.6 });
      F.canta(3.75, "flute", [[75, 0.7], [76, 1.6]], 0.34, { fadeIn: 0.4, pan: 0.15 });
      return { notas: F.lista };
    case "manto":
      F.chao(36, 0, 4.8, 0.4, 0.8);
      F.colchao("voice_oohs", [60, 64, 67], 0, 4.8, 0.24);
      F.colchao("string_ensemble_1", [55, 60, 64], 0.2, 4.8, 0.2);
      F.canta(0.15, "flute", [[76, 0.7], [79, 0.7], [81, 0.7], [83, 0.7], [84, 2.2]], 0.42, { pan: 0.2, echo: 0.2 });
      F.harpa(0.5, [64, 67, 72, 76, 79, 84], 0.42, 0.24, -0.3, 0.95);
      return { notas: F.lista };
    case "sobe":
      F.chao(29, 0, 2.9, 0.46);
      F.chao(31, 3, 5.6, 0.5);
      F.chao(33, 5.7, 7.6, 0.54);
      F.chao(36, 7.7, 10, 0.58);
      F.colchao("string_ensemble_1", [57, 60, 65], 0, 2.9, 0.22);
      F.colchao("string_ensemble_1", [55, 59, 62], 3, 5.6, 0.26);
      F.colchao("string_ensemble_1", [57, 60, 64], 5.7, 7.6, 0.3);
      F.colchao("string_ensemble_1", [55, 60, 64, 67], 7.7, 9.7, 0.34);
      F.canta(0.1, "flute", [[76, 0.8], [81, 0.8], [83, 0.8], [84, 1.7], [83, 0.8], [81, 0.8], [79, 0.8], [81, 0.8], [83, 0.8], [84, 1.9]], 0.44, { pan: 0.25, echo: 0.15 });
      F.canta(0.9, "cello", [[52, 0.8], [57, 0.8], [59, 0.8], [60, 1.7], [59, 0.8], [57, 0.8], [55, 0.8], [57, 0.8], [59, 0.8], [60, 1.4]], 0.52, { pan: -0.2 });
      for (let i = 0; i < 24; i++) F.n(0.2 + i * 0.4, "orchestral_harp", [53, 57, 60, 65, 69, 72, 55, 59, 62, 67, 71, 74, 57, 60, 64, 69, 72, 76, 60, 64, 67, 72, 76, 79][i], 0.2 + 5e-3 * i, { fadeIn: 4e-3, fadeOut: 1.1, verb: 0.65, pan: -0.4 + 0.16 * (i % 6) });
      return { notas: F.lista };
    case "fora":
      return { notas: [], corta: 1.4 };
    case "vento":
      F.canta(3.1, "cello", [[52, 1.05], [57, 1.05], [59, 1.05], [60, 2.6]], 0.56, { pan: -0.05 });
      F.canta(9.3, "cello", [[59, 0.75], [57, 0.75], [60, 3]], 0.5, { pan: -0.05 });
      F.chao(36, 10.8, 18.6, 0.42, 0.2);
      F.colchao("string_ensemble_1", [55, 60, 64], 10.8, 17.6, 0.22, 0.25);
      F.harpa(10.8, [48, 55, 60, 64, 67, 72], 0.3, 0.32, -0.25, 0.96);
      return { notas: F.lista, corta: 0.5 };
  }
  return null;
}
var POCO = [69, 74, 76, 77];
function repetir(k) {
  const F = new Folha();
  switch (k) {
    case "escreve":
      for (let i = 0, t = 0; i < 7 && t < 2.85; i++) {
        const d = Math.max(0.16, 0.95 * Math.pow(0.8, i));
        POCO.forEach((m, j) => {
          F.n(t + j * d / 4, "orchestral_harp", m, 0.3 + 0.03 * i, { fadeIn: 4e-3, fadeOut: 0.7, verb: 0.5, pan: -0.4 + 0.27 * j });
          if (i > 1) F.n(t + j * d / 4, "pizzicato_strings", m - 24, 0.34 + 0.04 * i, { fadeIn: 3e-3, fadeOut: 0.3, verb: 0.35, pan: 0.3 });
        });
        F.n(t, "contrabass", 38, 0.4, { fadeIn: 0.03, hold: Math.max(0, d - 0.3), fadeOut: 0.5, verb: 0.4 });
        t += d;
      }
      return { notas: F.lista };
    case "linhas": {
      const P = [[62, 65, 69], [62, 65, 69], [62, 67, 70], [62, 67, 70], [64, 67, 70], [65, 69, 74], [67, 70, 76]];
      P.forEach((c, i) => {
        const t = i * 2.6 / 7;
        for (let j = 0; j < 3; j++) {
          F.n(t + j * 0.124, "pizzicato_strings", c[j] - 12, 0.5 + 0.02 * i, { fadeIn: 3e-3, fadeOut: 0.28, verb: 0.35, pan: -0.3 + 0.3 * j });
          F.n(t + j * 0.124, "clarinet", c[j], 0.17 + 0.015 * i, { fadeIn: 0.02, hold: 0.06, fadeOut: 0.12, verb: 0.4, pan: 0.25 });
        }
        F.n(t, "contrabass", [38, 38, 43, 43, 36, 41, 43][i], 0.46, { fadeIn: 0.02, hold: 0.15, fadeOut: 0.3, verb: 0.4 });
      });
      return { notas: F.lista };
    }
    case "paratras": {
      F.chao(33, 0, 2.7, 0.6);
      const E = [57, 61, 64, 69, 61, 64, 69, 73, 64, 69, 73, 76, 69, 73, 76, 81, 73, 76, 81, 85];
      E.forEach((m, i) => {
        const t = 2.8 * Math.pow(i / 20, 0.86);
        F.n(t, "orchestral_harp", m, 0.3 + 8e-3 * i, { fadeIn: 4e-3, fadeOut: 0.8, verb: 0.5, pan: i % 2 ? 0.4 : -0.4 });
        if (m < 76) F.n(t, "pizzicato_strings", m - 12, 0.5, { fadeIn: 3e-3, fadeOut: 0.25, verb: 0.35, pan: i % 2 ? -0.3 : 0.3 });
      });
      [57, 61, 64].forEach((m, j) => F.n(0, "string_ensemble_1", m, 0.38, { fadeIn: 1.9, hold: 0.4, fadeOut: 0.5, verb: 0.6, pan: (j - 1) * 0.4 }));
      for (let i = 0; i < 9; i++) F.n(1.35 + i * 0.165, "timpani", 45, 0.1 + 0.028 * i, { fadeIn: 5e-3, fadeOut: 0.25, verb: 0.5 });
      return { notas: F.lista };
    }
    case "giz":
      F.n(0, "string_ensemble_1", 69, 0.2, { fadeIn: 0.5, hold: 1.2, fadeOut: 1, verb: 0.9, pan: 0.2 });
      return { notas: F.lista, corta: 0.5 };
    case "pega":
      F.n(0.05, "celesta", 81, 0.3, { fadeIn: 4e-3, fadeOut: 1, verb: 0.6 });
      F.n(0.4, "celesta", 86, 0.28, { fadeIn: 4e-3, fadeOut: 1.2, verb: 0.7, echo: 0.2 });
      return { notas: F.lista };
    case "cai":
      [86, 84, 81, 79, 77, 76, 74, 72, 69, 67, 65, 64, 62, 60, 57, 55, 53, 52, 50, 48].forEach((m, i) => F.n(0.1 + 4.2 * Math.pow(i / 20, 1.25), "orchestral_harp", m, 0.42 - 0.014 * i, { fadeIn: 4e-3, fadeOut: 1, verb: 0.6 + 0.015 * i, pan: 0.5 - 0.05 * i }));
      [93, 93, 93, 93].forEach((m, i) => F.n(0.5 + i * 1.05, "celesta", m, 0.16 - 0.036 * i, { fadeIn: 4e-3, fadeOut: 0.8, verb: 1, echo: 0.3 }));
      F.n(0, "contrabass", 38, 0.4, { fadeIn: 0.05, hold: 1.4, fadeOut: 1.4, verb: 0.6 });
      return { notas: F.lista };
    case "baque": {
      const C = 6;
      F.chao(33, C + 1.2, C + 9.6, 0.4, 0.9);
      F.colchao("string_ensemble_1", [64], C + 2, C + 7.6, 0.13);
      F.cravo(C + 2.2, 69, 0.5);
      F.cravo(C + 3.3, 76, 0.44);
      F.cravo(C + 4.1, 77, 0.48);
      F.cravo(C + 5.4, 75, 0.42);
      F.n(C + 8, "orchestral_harp", 76, 0.44, { fadeIn: 4e-3, fadeOut: 1.8, verb: 0.75 });
      F.n(C + 8, "orchestral_harp", 64, 0.28, { fadeIn: 4e-3, fadeOut: 1.8, verb: 0.75 });
      F.colchao("string_ensemble_1", [57, 61, 64], C + 8, C + 9.8, 0.22);
      const P = C + 10;
      [[0, 38, [57, 62, 65]], [2, 34, [58, 62, 65]], [4, 36, [55, 60, 64]], [6, 33, [57, 61, 64]]].forEach(([t, b, p]) => {
        F.chao(b, P + t, P + t + 2, 0.42);
        F.colchao("string_ensemble_1", p, P + t, P + t + 2, 0.2);
        F.harpa(P + t, [p[2] + 12, p[1] + 12, p[0] + 12], 0.33, 0.24, 0.3);
      });
      F.canta(P + 0.25, "flute", [[69, 0.75], [74, 0.75], [76, 0.75], [77, 0.75], [79, 0.75], [81, 2.1], [77, 0.7], [76, 1.4]], 0.44, { pan: 0.12, echo: 0.15 });
      F.canta(P + 0.25, "cello", [[57, 0.75], [62, 0.75], [64, 0.75], [65, 0.75], [67, 0.75], [69, 2.1], [65, 0.7], [64, 1.4]], 0.4, { pan: -0.2 });
      return { notas: F.lista };
    }
    case "sacode":
      for (let i = 0; i < 12; i++) F.n(i * 0.19, "pizzicato_strings", [57, 52, 57, 61, 57, 52, 57, 61, 64, 61, 64, 69][i] - (i % 2 ? 0 : 12), 0.36 + 0.02 * i, { fadeIn: 3e-3, fadeOut: 0.3, verb: 0.35, pan: i % 2 ? 0.35 : -0.35 });
      return { notas: F.lista, corta: 0.9 };
    case "lanca":
      [62, 66, 69, 74, 78, 81].forEach((m, i) => F.n(i * 0.05, "orchestral_harp", m, 0.34, { fadeIn: 4e-3, fadeOut: 1.4, verb: 0.65, pan: -0.4 + 0.16 * i }));
      F.canta(0.05, "flute", [[69, 0.22], [74, 0.22], [76, 0.22], [78, 2]], 0.5, { fadeIn: 0.03, pan: 0.15 });
      F.n(0.05, "pizzicato_strings", 38, 0.7, { fadeIn: 3e-3, fadeOut: 0.6, verb: 0.4 });
      F.n(0.71, "timpani", 38, 0.34, { fadeIn: 5e-3, fadeOut: 1.1, verb: 0.6 });
      F.n(0.71, "pizzicato_strings", 38, 0.7, { fadeIn: 3e-3, fadeOut: 0.6, verb: 0.4 });
      F.chao(38, 0.71, 2.4, 0.5, 0.6);
      [57, 62, 66].forEach((m, j) => F.n(0.71, "string_ensemble_1", m, 0.32, { fadeIn: 0.12, hold: 0.7, fadeOut: 2, verb: 0.7, pan: (j - 1) * 0.4 }));
      F.n(0.71, "glockenspiel", 90, 0.12, { fadeIn: 3e-3, fadeOut: 1.4, verb: 0.8 });
      return { notas: F.lista };
  }
  return null;
}
var trecho7 = (id, k) => id === "conf" ? cumprir(k) : id === "nao" ? absolver(k) : id === "denovo" ? repetir(k) : null;
var TEMPOS7 = 118;
var TOM = [[57, "orchestral_harp", 12], [50, "bassoon", 0], [55, "clarinet", 12], [60, "english_horn", 0], [53, "cello", 0]];
function creditos7(cor, secs) {
  const F = new Folha();
  const b = Math.max(0.56, Math.min(0.98, secs / TEMPOS7));
  const V = (x) => x.map(([m, d]) => [m, d * b]);
  const fundo = (t2, ms, s, forte = 1) => {
    if (cor === "conf") {
      for (let i = 0; i < 4; i++) F.n(t2 + i * b, "orchestral_harp", ms[(3 - i) % ms.length] + 12, 0.17 * forte, { fadeIn: 4e-3, fadeOut: 1.1, verb: 0.6, pan: 0.35 - 0.2 * i });
      F.cravo(t2 + 2 * b, ms[2 % ms.length] + 12, 0.13 * forte, -0.35);
    } else if (cor === "nao") for (let i = 0; i < 8; i++) F.n(t2 + i * b / 2, "orchestral_harp", ms[i % ms.length] + 12 * Math.floor(i / ms.length), 0.15 * forte, { fadeIn: 4e-3, fadeOut: 1.1, verb: 0.65, pan: -0.4 + 0.1 * i });
    else for (let i = 0; i < 8; i++) {
      F.n(t2 + i * b / 2, "pizzicato_strings", ms[[0, 2, 1, 2, 0, 1, 2, 1][i] % ms.length], (i % 4 ? 0.26 : 0.36) * forte, { fadeIn: 3e-3, fadeOut: 0.28, verb: 0.35, pan: i % 2 ? 0.35 : -0.1 });
      if (i % 2) F.n(t2 + i * b / 2, "orchestral_harp", ms[(i >> 1) % ms.length] + 12, 0.13 * forte, { fadeIn: 4e-3, fadeOut: 0.7, verb: 0.5, pan: -0.35 });
    }
    if (s >= 2) for (const i of [0, 1, 3]) F.n(t2 + i * 4 / 6 * b, "marimba", ms[i % ms.length] + 12, 0.15 * forte, { fadeIn: 3e-3, fadeOut: 0.4, verb: 0.45, pan: 0.45 });
    if (s === 1 || s >= 4) for (const i of [0, 2]) F.n(t2 + i * b, "pizzicato_strings", ms[i ? 1 : 0] - 12, 0.34 * forte, { fadeIn: 3e-3, fadeOut: 0.5, verb: 0.4, pan: -0.25 });
    if (s >= 3) F.n(t2, "vibraphone", ms[ms.length - 1] + 12, 0.15 * forte, { fadeIn: 0.05, fadeOut: 1.4, verb: 0.7, pan: -0.45 });
  };
  const ar = cor === "nao" ? "voice_oohs" : "string_ensemble_1";
  let t = 2 * b;
  F.chao(45, 0, t, 0.3);
  TOM.forEach(([T, quem, oit], s) => {
    const baixo = T > 53 ? T - 24 : T - 12;
    const par = s % 2;
    const H = [[0, [0, 3, 7]], par ? [5, [0, 5, 8]] : [-4, [0, 3, 8]], [3, [-2, 3, 7]], [0, s < 4 ? [-2, 4, 7] : [0, 4, 7]]];
    H.forEach(([r, c], k) => {
      const a = t + 4 * k * b;
      F.chao(baixo + (r > 4 ? r - 12 : r) + (baixo + r < 28 ? 12 : 0), a, a + 4 * b, 0.36 + 0.02 * s);
      const pad = c.map((m) => T + m + (T < 52 ? 12 : 0));
      F.colchao(ar, pad, a, a + 4 * b, (cor === "conf" ? 0.2 : 0.17) + 0.012 * s);
      fundo(a, pad, s);
    });
    const tema = [[-5, 1], [0, 1], [2, 1], [3, 3], [2, 1], [0, 1], [3, 1], [5, 1], [7, 2], [8, 1], [7, 1], [4, 2]];
    const o = s ? { pan: 0.12 * (par ? 1 : -1), verb: 0.6 } : { fadeIn: 4e-3, hold: void 0, fadeOut: 1.4, verb: 0.65, echo: 0.15, pan: 0.05 };
    F.canta(t, quem, V(tema.map(([m, d]) => [T + oit + m, d])), [0.5, 0.52, 0.42, 0.42, 0.6][s], o);
    if (s === 0) F.canta(t, "celesta", V(tema.map(([m, d]) => [T + 24 + m, d])), 0.1, { fadeIn: 4e-3, hold: void 0, fadeOut: 1, verb: 0.8, echo: 0.2, pan: 0.25 });
    if (s === 2) F.canta(t + 3 * b, "clarinet", V([[T + 7, 1], [T + 12, 1], [T + 14, 1], [T + 15, 2]]), 0.15, { verb: 1, pan: -0.5 });
    if (s === 3) F.canta(t, "cello", V([[T - 9, 2], [T - 7, 1], [T - 5, 3], [T - 7, 1], [T - 9, 1], [T - 9, 2], [T - 5, 2], [T - 4, 2], [T - 8, 2]]), 0.3, { pan: 0.3 });
    if (s === 4) F.canta(t, "flute", V(tema.map(([m, d]) => [T + 24 + m, d])), 0.26, { pan: 0.3, echo: 0.12 });
    if (s && cor === "conf") F.n(t, "timpani", [45, 38, 43, 36, 41][s], 0.16 + 0.02 * s, { fadeIn: 6e-3, fadeOut: 1.2, verb: 0.7 });
    if (s && cor === "denovo") F.n(t, "glockenspiel", T + (T < 52 ? 36 : 24), 0.07, { fadeIn: 3e-3, fadeOut: 1.2, verb: 0.9 });
    if (s && cor === "nao") F.harpa(t, [T, T + 7, T + 12, T + 15, T + 19], b / 4, 0.18, -0.3);
    t += 16 * b;
  });
  t += 4 * b;
  const parte = (H, canto, baixoCanto, forte) => {
    H.forEach(([r, c], k) => {
      const a = t + 4 * k * b;
      F.chao(r, a, a + 4 * b, 0.5 * forte);
      F.colchao("string_ensemble_1", c, a, a + 4 * b, 0.27 * forte);
      if (cor === "nao") F.colchao("voice_oohs", c, a, a + 4 * b, 0.18 * forte);
      fundo(a, c, 5, 1.15);
      F.n(a, "timpani", r < 36 ? r + 12 : r > 47 ? r - 12 : r, (k ? 0.16 : 0.28) * forte, { fadeIn: 6e-3, fadeOut: 1.1, verb: 0.65 });
    });
    F.canta(t, "flute", V(canto), 0.42 * forte, { pan: 0.25, echo: 0.1 });
    F.canta(t, "string_ensemble_1", V(canto.map(([m, d]) => [m - 12, d])), 0.36 * forte, { pan: -0.2 });
    F.canta(t, "french_horn", V(baixoCanto), 0.36 * forte, { pan: 0.3 });
    F.canta(t, "cello", V(baixoCanto), 0.46 * forte, { pan: -0.3 });
    t += 16 * b;
  };
  const A = [[76, 1], [81, 1], [83, 1], [84, 3], [83, 1], [81, 1]];
  const G = A.map(([m, d]) => [m - 24, d]);
  const re = cor === "denovo";
  parte([[33, [57, 60, 64]], [41, [57, 60, 65]], [36, [55, 60, 64]], re ? [33, [57, 61, 67]] : [40, [56, 59, 64]]], [...A, [84, 1], [86, 1], [88, 2], [89, 1], [88, 1], [re ? 85 : 83, 2]], [...G, [60, 1], [59, 1], [55, 2], [57, 1], [59, 1], [re ? 57 : 56, 2]], 0.92);
  if (cor === "conf") parte([[41, [57, 60, 65]], [40, [57, 60, 64]], [38, [57, 62, 65]], [28, [56, 59, 64]]], [...A, [77, 1], [81, 1], [86, 2], [84, 1], [83, 1], [80, 2]], [...G, [53, 1], [57, 1], [62, 2], [60, 1], [59, 1], [56, 2]], 1.05);
  else if (cor === "nao") parte([[41, [57, 60, 65]], [43, [59, 62, 67]], [45, [57, 60, 64]], [43, [59, 62, 65]]], [...A, [84, 1], [83, 1], [81, 2], [79, 1], [81, 1], [83, 2]], [...G, [57, 1], [59, 1], [60, 2], [59, 1], [57, 1], [55, 2]], 1.05);
  else parte([[38, [57, 62, 66]], [43, [59, 62, 67]], [35, [59, 62, 66]], [33, [57, 61, 67]]], [[69, 1], [74, 1], [76, 1], [78, 1], [79, 1], [81, 3], [83, 1], [81, 1], [78, 2], [79, 1], [78, 1], [76, 2]], [[57, 1], [62, 1], [64, 1], [66, 1], [67, 1], [62, 3], [59, 1], [57, 1], [54, 2], [55, 1], [54, 1], [57, 2]], 1.05);
  const D = { conf: [56, 59, 64], nao: [59, 62, 65], denovo: [57, 61, 64] }[cor];
  F.colchao("string_ensemble_1", D, t, t + 2.4, 0.2, 0.5);
  return F.lista;
}
function fecho7(cor, k) {
  const F = new Folha();
  const [T, D, notas] = { conf: [33, [56, 59, 64], [69, 76, 73]], nao: [36, [59, 62, 65], [72, 79, 76]], denovo: [38, [57, 61, 64], [69, 74, 78]] }[cor];
  const acorde = { conf: [57, 61, 64], nao: [55, 60, 64], denovo: [57, 62, 66] }[cor];
  if (k < 0) {
    F.colchao("string_ensemble_1", D, 0, 1.2, 0.2);
    F.chao(cor === "conf" ? 28 : cor === "nao" ? 31 : 33, 0, 1.2, 0.34);
    return F.lista;
  }
  if (k === 0) {
    F.chao(T, 0, 8.6, 0.46, 0.25);
    F.colchao("string_ensemble_1", acorde, 0, 8, 0.25, 0.25);
    F.n(0, "timpani", T + 12 > 48 ? T : T + 12, 0.2, { fadeIn: 6e-3, fadeOut: 1.4, verb: 0.8 });
  }
  F.n(0, "orchestral_harp", notas[k], 0.4, { fadeIn: 4e-3, fadeOut: 1.8, verb: 0.75, pan: (k - 1) * 0.35 });
  F.n(0.01, "celesta", notas[k] + 12, 0.12, { fadeIn: 4e-3, fadeOut: 1.4, verb: 0.9, echo: 0.2, pan: (k - 1) * 0.35 });
  if (k === 2) F.n(0, "cello", notas[2] - 24, 0.34, { fadeIn: 0.2, hold: 1.2, fadeOut: 1.5, verb: 0.7 });
  return F.lista;
}
function creditosSecretos(secs) {
  const F = new Folha();
  const t0 = Math.max(6, secs * 0.42);
  [[0, 64], [1.15, 69], [2.3, 71], [3.45, 72], [6.4, 74], [7.7, 76]].forEach(([t, m], i) => {
    F.n(t0 + t, "orchestral_harp", m, 0.44 - 0.02 * i, { fadeIn: 4e-3, fadeOut: 1.8, verb: 0.8, echo: 0.15, pan: -0.1 });
    if (i === 3 || i === 5) F.n(t0 + t + 0.02, "orchestral_harp", m - 12, 0.2, { fadeIn: 4e-3, fadeOut: 1.8, verb: 0.8, pan: 0.1 });
  });
  return F.lista;
}

// faixa.ts
import { readFileSync } from "node:fs";
var man = JSON.parse(readFileSync("/home/user/dungeon-depths/apps/sentenca/public/audio/inst/manifest.json", "utf8"));
var L = [];
var K = { conf: ["confirmado", "marca", "degrau", "pedra", "giz", "passos", "volta", "clique", "fogo", "cinza"], nao: ["boato", "risco", "atravessa", "apaga", "desfaz", "manto", "sobe", "fora", "vento"], denovo: ["escreve", "linhas", "paratras", "giz", "pega", "cai", "baque", "sacode", "lanca"] };
for (const id in K) for (const k of K[id]) {
  const T = trecho7(id, k);
  if (!T) console.log("SEM", id, k);
  T?.notas.forEach((n) => L.push([id + "." + k, n]));
}
for (const c of ["conf", "nao", "denovo"]) {
  const N = creditos7(c, 85);
  console.log(c, "notas", N.length, "fim", N.at(-1).t.toFixed(1));
  let mx = 0;
  for (let t = 0; t < 85; t += 0.25) {
    mx = Math.max(mx, N.filter((n) => n.t <= t && n.t + 3 > t).length);
  }
  console.log("vozes em 3 s max", mx);
  N.forEach((n) => L.push(["cred." + c, n]));
  for (const k of [-1, 0, 1, 2]) fecho7(c, k).forEach((n) => L.push(["fecho", n]));
}
creditosSecretos(85).forEach((n) => L.push(["sec", n]));
var bad = {};
for (const [w, n] of L) {
  const m = man[n.inst];
  if (!m) {
    console.log("SEM INST", n.inst);
    continue;
  }
  const d = Math.min(...m.map((x) => Math.abs(x - n.midi)));
  if (d > 3) {
    const q = n.inst + " " + n.midi;
    (bad[q] ??= /* @__PURE__ */ new Set()).add(w + "(" + d + ")");
  }
}
for (const q in bad) console.log(q, [...bad[q]].join(" "));
