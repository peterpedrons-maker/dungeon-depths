// AS GRAVURAS DO CADERNO A GIZ: o último altar (silencio-a/b), o Juiz e a parede lisa (veredito-a/b), desenhadas em conversas_giz.ts, e as dos finais já vistos (fim-*), tiradas dos murais dos
// créditos (src/ui/final/mural.ts). Escreve quadros inteiros `<id>.png` numa pasta, sem navegador; quem lhes dá a tinta do caderno é `conversas_quadros.mjs --de <pasta>`.
// Uso: node tools/conversas_giz.mjs <pasta> [ids,separados]      (precisa do ImageMagick)
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const PASTA = process.argv[2];
if (!PASTA) throw new Error('falta a pasta');
const SO = process.argv[3]?.split(',');
const env = '({ BASE_URL: "/", DEV: false, PROD: true, MODE: "giz" })';
const b = await rolldown({ input: path.join(AQUI, 'conversas_giz.ts'), platform: 'node', transform: { define: { 'import.meta.env': env } }, moduleTypes: { '.css': 'empty' } });
const pac = path.join(mkdtempSync(path.join(tmpdir(), 'giz-')), 'giz.mjs');
await b.write({ file: pac, format: 'esm', codeSplitting: false });
// (o bocado de navegador que os módulos pedem ao carregar)
const G = globalThis;
G.window ??= G;
G.self ??= G;
G.location ??= { search: '', href: 'http://x/', pathname: '/' };
G.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
G.matchMedia ??= () => ({ matches: false, addEventListener() {} });
G.addEventListener ??= () => {};
G.innerWidth = 1280;
G.innerHeight = 720;
const tela = () => { const c = { width: 1, height: 1, style: {}, getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), putImageData: (i) => void (c.img = i) }) }; return c; };
G.document ??= { createElement: tela, documentElement: { style: {} }, body: { style: {} }, addEventListener() {} };
const M = await import(pathToFileURL(pac).href);
mkdirSync(PASTA, { recursive: true });
const png = (id, d, w, h, e) => { execFileSync('convert', ['-size', `${w}x${h}`, '-depth', '8', 'rgba:-', '-filter', 'point', '-resize', `${e}%`, path.join(PASTA, `${id}.png`)], { input: Buffer.from(d.buffer, d.byteOffset, d.byteLength) }); console.log(`✓ ${id}`); };
const quer = (id) => !SO || SO.includes(id);
const CINZA = { [-9]: 8, [-2]: 14, [-1]: 176, 0: 172, 1: 200, 2: 226, 3: 250, 4: 62, 5: 104, 6: 232, 7: 220, 8: 150, 9: 255 };
for (const [id, f] of Object.entries(M.GIZ)) {
  if (!quer(id)) continue;
  const [W, H] = [500, 250];
  const T = new Int8Array(W * H);
  M.pintaVivo(T, W, H, { g: f().map((g) => ({ ferve: 0, ...g })) }, { bx: 0, by: 0, sc: 5, cheia: true }, 0);
  const d = new Uint8ClampedArray(W * H * 4);
  T.forEach((t, i) => { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = CINZA[t] ?? 14; d[i * 4 + 3] = 255; });
  png(id, d, W, H, 200);
}
for (const id of ['conf', 'nao', 'denovo', 'lancar']) {
  if (!quer(`fim-${id}`)) continue;
  const c = tela();
  const m = M.criaMural(c, id);
  const k = { conf: 0.395, nao: 0.6, denovo: 0.62, lancar: 0.295 }[id];
  for (let j = 6; j >= 0; j--) m.quadro(20 + k * 110 - j / 12 + 0.001, k);
  png(`fim-${id}`, c.img.data, c.img.width, c.img.height, 200);
}
