import { monta } from './casca.mjs'; const W = monta({});
import { readFileSync } from 'node:fs';
const { createRequire } = await import('node:module'); const N = createRequire('/opt/node-tools/node_modules/x.js')('@napi-rs/canvas');
const b = readFileSync('/home/user/dungeon-depths/apps/sentenca/public/icons/icon-192.png');
for (const [n, f] of [['cru', () => { const i = new N.Image(); i.onload = () => console.log('cru ok', i.width); i.src = b; }], ['blob', () => { const i = new Image(); i.addEventListener('load', () => console.log('blob ok', i.width)); i.src = URL.createObjectURL(new Blob([b])); }]]) { try { f(); } catch (e) { console.log(n, e); } }
