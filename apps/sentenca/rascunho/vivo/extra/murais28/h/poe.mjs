// poe.mjs <porta> <png 1x> <W0,H0 da textura atual> <code depois> : troca a textura no jogo aberto
import { readFileSync } from 'fs';
const [porta, png, wh, depois = ''] = process.argv.slice(2);
const [w, h] = wh.split(',').map(Number);
const url = 'data:image/png;base64,' + readFileSync(png).toString('base64');
const b = `const n = await C.ev(async ([url,w,h]) => { const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im,0,0); let n = 0; window.__mdd.three().scene.traverse((o) => { const t = o.material && o.material.map; if (t && t.image && (t.__meu === undefined ? t.image.width === w && t.image.height === h : t.__meu === w + ',' + h)) { t.__meu = w + ',' + h; t.dispose(); if (t.minFilter !== 1003) t.generateMipmaps = true; t.image = c; t.needsUpdate = true; n++; } }); return n; }, [${JSON.stringify(url)},${w},${h}]); ${depois}; return n;`;
console.log(await (await fetch(`http://127.0.0.1:${porta}/`, { method: 'POST', body: b })).text());
