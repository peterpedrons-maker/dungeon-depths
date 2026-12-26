// node prova.mjs <h|pro> <de> <ate>  — antes.mjs contra novo.mjs, píxel a píxel, 12 quadros por segundo
import fs from 'node:fs';
globalThis.window = globalThis; globalThis.location = { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener = () => {};
let ult; const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData(i) { ult = i.data; } };
globalThis.document = { createElement: () => ({ getContext: () => ctx, style: {} }), documentElement: { style: {} }, addEventListener() {}, body: { style: {} } };
const S = import.meta.dirname; const [h, a, b] = process.argv.slice(2);
const Ms = [await import(S + '/antes.mjs'), await import(S + '/prova_novo.mjs')]; const T = Ms.map((M) => { const t = M.makeTela(); t.resize(640, 360); return t; });
const P = Ms.map((M) => (h === 'pro' ? M.PLANOS : M.CONTOS[h].planos)); if (P[0].length !== P[1].length) console.log('NUMERO DE PLANOS DIFERENTE');
for (let k = +a; k < Math.min(+b, P[0].length); k++) { let n = 0, dif = 0, cheio = 0; if (P[0][k].d !== P[1][k].d) console.log('DURACAO', k);
  for (let t = 0; t < P[0][k].d; t += 1 / 12, n++) { const r = T.map((x, i) => { ult = null; x.pinta(P[i][k].f(t, n), n); return Buffer.from(ult); }); if (!r[0].equals(r[1])) dif++; if (r[0].some((v, i) => i % 4 < 3 && v > 60)) cheio++; }
  fs.appendFileSync(S + '/prova_b.txt', `${h}:${P[0][k].nr ?? k + 1} quadros ${n} diferentes ${dif} (com desenho ${cheio})\n`); }
