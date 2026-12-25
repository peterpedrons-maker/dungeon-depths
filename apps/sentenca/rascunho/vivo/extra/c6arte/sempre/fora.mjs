// o friso, desenhado fora do jogo (sem navegador): node fora.mjs saida.png
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync } from 'node:fs'; import { execFileSync } from 'node:child_process';
const R='/home/user/dungeon-depths/apps/sentenca/'; const { build } = createRequire(R+'tools/x.mjs')('rolldown');
const D='/tmp/claude-0/s/744101831698/scratchpad/c6arte/sempre/';
writeFileSync(D+'_e.ts', `import {frisoDeSempre} from '${R}src/scene/rooms/c6sempreArte.ts'; try { frisoDeSempre({surfaces:[],group:{add(){}}} , ${JSON.stringify({palavra:'sempre',paredes:[-2.95,-1.05],z:[-21.35,-18.95],chao:2,base:.7,alto:.72,quadro:.466,arvore:['nua','brotos','cheia','cai','nua'],letra:[1.86,.42]})}, {laje:.065,sai:.12,topo:1.86+.42*.75-.7}, 7380);} catch(e){console.log(e.stack.slice(0,900))}`);
await build({ input: D+'_e.ts', write: true, resolve: { modules: [R+'node_modules', 'node_modules'] }, output: { file: D+'_f.cjs', format: 'cjs', codeSplitting: false }, platform: 'node', transform: { define: { 'import.meta.env.BASE_URL': '"/"', 'import.meta.env.DEV': 'false' } }, logLevel: 'silent',
  plugins: [{ name: 'x', load(id) { if (id.endsWith('c6sempreArte.ts')) return { moduleType: 'ts', code: readFileSync(id, 'utf8').replace('const t = new THREE.DataTexture(luzDoMural(A, [180, 1000], 0.85), w, h,', 'const LL = luzDoMural(A, [180, 1000], 0.85); (globalThis as any).SAI(A, LL, figura); const t = new THREE.DataTexture(LL, w, h,') }; } }] });
globalThis.fetch = () => new Promise(() => {}); globalThis.SAI = (A, L) => { writeFileSync(D+'_f.raw', Buffer.from(L.buffer)); writeFileSync(D+'_f.txt', `${A.w} ${A.h}`); };
const P0 = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "length" ? 0 : P0), apply: () => P0, construct: () => P0, set: () => true }); for (const k of ["document", "window", "localStorage", "Image", "Audio", "matchMedia", "screen", "location"]) globalThis[k] = P0;
writeFileSync(D+'_f.cjs', readFileSync(D+'_f.cjs','utf8').replaceAll('{}.env.BASE_URL','"/"').replaceAll('{}.env.','globalThis.').replaceAll('new Request(','new (class{constructor(){}})(').replaceAll('fetch(','(()=>new Promise(()=>{}))('));
try { createRequire(R)(D+'_f.cjs'); } catch (e) { console.log(e.stack.slice(0,900)); }
process.exit(0);
