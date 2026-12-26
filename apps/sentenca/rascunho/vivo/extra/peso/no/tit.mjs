// node tit.mjs <pacote> : a tela inicial com o jogo salvo em cada sala da metade de baixo (uma abertura só; o fundo segue o salvo a cada quadro)
console.warn = () => {}; import { monta } from './casca.mjs'; import { gancho } from './gancho.mjs';
const [pac] = process.argv.slice(2); const erros = []; const ce = console.error; console.error = (...a) => erros.push(a.map((v) => v?.stack ?? String(v)).join(' ').slice(0, 260));
const W = monta({ cel: false, busca: '?cap7=1&splash=0&lang=pt', config: { quality: 'alta', shadows: 'altas' } }); globalThis.__noCatchUp = true;
const fl = Object.fromEntries('intro prologo dado giz fogo dois tres escrivao selo brasas caderno cap1 peso cap2 eco cap3 troca passagem3 cap4 deslizar cap5 atravessar cap6'.split(' ').map((k) => [k, true]));
const meta = (room, roomName, x, z, feet, yaw) => localStorage.setItem('mdd-slot1-meta', JSON.stringify({ room, roomName, x, z, feet, yaw, metade: 1, fora: [], bonus: [], time: 9, duro: true, solvedHere: false, at: 1, chapter: 4 }));
localStorage.setItem('mdd-slot1-progress', JSON.stringify({ flags: fl, burned: {} })); meta(61, 'Pedra Solta', 0, -4, 0, 0);
const { createScene } = await import(pac); const api = createScene(W.canvas, { title: true }); const an = async (n) => { for (let k = 0; k < n; k++) { W.quadro(); if (k % 5 === 4) await W.dorme(2); } }; await an(40); gancho();
const M = globalThis.__mdd, T = M.three(), G = window.__G; console.log('começo', M.boot().mode, 'metade', M.metade().metade, 'montadas', T.rooms.filter((r) => r.name).length, 'sala', T.rooms[M.state().room].name);
const mundo0 = JSON.stringify(localStorage.getItem('mdd-slot1-progress')); let pior = 0;
for (let i = 0; i < T.rooms.length; i++) { const r = T.rooms[i]; if (!r.name) continue; let pts; try { pts = window.__chao(i, 5).slice(0, 5); } catch (e) { pts = [[r.start.x, r.start.z, 0]]; } const e0 = erros.length; let mau = '';
  for (const [x, z, f] of pts) { meta(i, r.name, x, z, f, r.startYaw ?? 0); await an(12); const s = M.state(), b = M.boot(); const c = T.camera.position; if (b.mode !== 'title') mau += ` modo ${b.mode}`; if (s.room !== i) mau += ` sala ${s.room}`; if (![c.x, c.y, c.z].every(Number.isFinite)) mau += ' camera'; pior = Math.max(pior, G.ult?.mundo?.[0] ?? 0); }
  console.log(i, r.name, pts.length, mau || 'ok', erros.slice(e0).join(' | ')); }
console.log('pior desenhos', pior, 'marcos iguais', JSON.stringify(localStorage.getItem('mdd-slot1-progress')) === mundo0); process.exit(0);
