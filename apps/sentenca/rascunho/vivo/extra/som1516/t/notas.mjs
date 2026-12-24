import { phrase5, CHORD5 } from '/home/user/dungeon-depths/apps/sentenca/src/scene/music5.ts';
const { notes, len } = phrase5(() => 0.5); console.log('dur', len, 'notas', notes.length);
const N = ['do','reb','re','mib','mi','fa','solb','sol','lab','la','sib','si'];
for (let t = 0; t < len; t += 3.5) { const s = notes.filter((n) => n.t <= t + 1 && n.t + 2.6 > t + 1 && !(n.inst === 'timpani')); console.log((t + 1).toFixed(1).padStart(6), Math.floor((t+1) / CHORD5), s.map((n) => `${n.inst.slice(0, 5)}:${N[n.midi % 12]}${n.midi}`).join(' ')); }
let mx = 0; for (let t = 0; t < len; t += .5) mx = Math.max(mx, notes.filter((n) => n.t <= t && n.t + 3 > t).length); console.log('vozes max', mx);
