import { MURAIS, muralTex, type MuralKind } from '@/scene/murais';
import { achadoTexture } from '@/scene/achados';
const q = new URLSearchParams(location.search); const Z = +(q.get('z') ?? 3); const ks = (q.get('k') ?? '').split(',').filter(Boolean); const W = 1640;
const o = document.getElementById('o') as HTMLCanvasElement; o.width = W; o.height = 2600; const g = o.getContext('2d')!; g.imageSmoothingEnabled = false; g.fillStyle = '#4e4a48'; g.fillRect(0, 0, W, 2600);
let x = 5, y = 5, L = 0, T = 0; const AK = ['crime', 'pena', 'julgar', 'fazer', 'esta', 'esteve', 'e'];
for (const k of ks.length ? ks : [...Object.keys(MURAIS), ...AK]) { const t0 = performance.now(); const t = AK.includes(k) ? achadoTexture(k as 'crime') : muralTex(k as MuralKind); const d = performance.now() - t0; T += d; if (!ks.length) console.log(k, d.toFixed(1)); const c = t.image as HTMLCanvasElement; const [w, h] = [c.width * Z, c.height * Z]; if (x + w > W - 5) { x = 5; y += L + 6; L = 0; } g.drawImage(c, x, y, w, h); x += w + 6; L = Math.max(L, h); }
console.log('TOTAL', T.toFixed(1)); const H = y + L + 5; const im = g.getImageData(0, 0, W, H); o.height = H; g.putImageData(im, 0, 0);
