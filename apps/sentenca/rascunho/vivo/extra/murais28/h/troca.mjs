// troca.mjs porta nome dist indice kind : troca só o mural `indice` (tamanho w,h) e fotografa
import { readFileSync } from 'fs';
const [porta, foto, w, h, n, png] = process.argv.slice(2);
const url = 'data:image/png;base64,' + readFileSync(png).toString('base64');
const b = `return await C.ev(async ([url,w,h,n]) => { const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; c.getContext('2d').drawImage(im,0,0); const r = []; window.__mdd.three().scene.traverse((o) => { const t = o.material && o.material.map; if (t && t.image && t.image.width === w && t.image.height === h && o.geometry.type === 'PlaneGeometry') r.push(t); }); const t = r[n]; const v = t.image; v.width = v.width; v.getContext('2d').drawImage(c, 0, 0); t.minFilter = 1003; t.generateMipmaps = false; t.needsUpdate = true; return r.length; }, [${JSON.stringify(url)},${w},${h},${n}]);`;
console.log(await (await fetch(`http://127.0.0.1:${porta}/`, { method: 'POST', body: b })).text());
