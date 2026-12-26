// o motor de som do jogo no Node: monta (esbuild) e devolve { renderAudio, S7, ... }; grava em Int16
import * as nwa from 'node-web-audio-api';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const A = '/home/user/dungeon-depths/apps/sentenca';
const req = createRequire(A + '/package.json');
const esbuild = await import('esbuild');
const N = import.meta.dirname;
for (const [k, v] of Object.entries(nwa)) if (/Node|Context|Buffer|Param|Wave/.test(k)) globalThis[k] = v;
{ const P = nwa.OfflineAudioContext.prototype; const f = P.startRendering; P.startRendering = async function () { await new Promise((r) => setTimeout(r, 1200)); return f.call(this); }; }
process.on('unhandledRejection', (e) => console.log('REJ', e?.message ?? e));
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
const guarda = () => ({ getItem: () => null, setItem() {}, removeItem() {} });
try { globalThis.localStorage = guarda(); } catch {}
globalThis.sessionStorage ??= guarda();
globalThis.location ??= { search: '?cap7=1', href: 'http://x/', hostname: 'x' };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
const el = () => new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'style' ? {} : el()), apply: () => el(), set: () => true });
globalThis.document ??= { documentElement: { style: { setProperty() {} }, lang: 'pt' }, createElement: () => el(), addEventListener() {}, visibilityState: 'visible', body: el() };
const dec = new Map();
globalThis.fetch = async (u) => {
  const p = A + '/public/' + String(u).replace(/^.*?audio\//, 'audio/').replace(/\?.*$/, '');
  const b = readFileSync(p);
  return { ok: true, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), json: async () => JSON.parse(b.toString()) };
};
const saida = N + '/pacote.mjs';
await esbuild.build({ entryPoints: [N + '/ent.ts'], bundle: true, format: 'esm', outfile: saida, platform: 'browser', logLevel: 'error', nodePaths: [A + '/node_modules'], loader: { '.png': 'dataurl', '.css': 'empty', '.glb': 'empty', '.json': 'json', '.woff2': 'empty' }, define: { 'import.meta.env.DEV': 'true', 'import.meta.env.BASE_URL': '"/"', 'import.meta.env.MODE': '"development"', 'import.meta.env.PROD': 'false', 'import.meta.env': '{"DEV":true,"BASE_URL":"/","MODE":"development"}' } });
export const M = await import(saida + '?' + Date.now());
export async function grava(arq, s) {
  let r = 7;
  Math.random = () => ((r = (r * 16807) % 2147483647) / 2147483647);
  const w = await M.renderAudio(s.secs, s.ops, 48000, !!s.dry);
  writeFileSync(arq, Buffer.from(w, 'base64'));
}
