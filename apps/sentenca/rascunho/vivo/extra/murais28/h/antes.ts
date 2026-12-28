import { muralTex, muralKinds, muralSize } from '../antes/murais';
import { achadoTexture } from '../antes/achados';
const o = document.getElementById('o') as HTMLCanvasElement; o.width = 1500; o.height = 1150; const g = o.getContext('2d')!; g.imageSmoothingEnabled = false; g.fillStyle = '#4a4546'; g.fillRect(0, 0, 1500, 1150);
let x = 5, y = 5, L = 0, T = 0;
const put = (c: HTMLCanvasElement) => { if (x + c.width > 1495) { x = 5; y += L + 5; L = 0; } g.drawImage(c, x, y); x += c.width + 5; L = Math.max(L, c.height); };
for (const k of muralKinds()) { const t0 = performance.now(); const t = muralTex(k); const d = performance.now() - t0; T += d; console.log(k, d.toFixed(1)); put(t.image as HTMLCanvasElement); }
console.log('MURAIS', T.toFixed(1)); T = 0;
for (const k of ['crime', 'pena', 'julgar', 'e', 'fazer', 'esta', 'esteve'] as const) { const t0 = performance.now(); const t = achadoTexture(k); const d = performance.now() - t0; T += d; console.log(k, d.toFixed(1)); put(t.image as HTMLCanvasElement); }
console.log('ACHADOS', T.toFixed(1));
