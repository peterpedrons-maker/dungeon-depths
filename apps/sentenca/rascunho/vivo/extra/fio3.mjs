import { createRequire } from 'module';
import { execSync } from 'child_process';
const { chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const U = 'http://127.0.0.1:5321/?titulo=0&splash=0&aviso=0&lang=pt';
const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const caso = async (nome, m) => {
  const cx = await b.newContext({ viewport: { width: 480, height: 270 } });
  await cx.addInitScript((m) => {
    if (localStorage.getItem('mdd-slot')) return;
    localStorage.setItem('mdd-slot','1'); localStorage.setItem('mdd-slot1-diary', JSON.stringify({ gems: [], rooms: ['O Fio de Fogo','A Lousa'].flatMap((n)=>Array.from({length:20},(_,k)=>'Sala '+(k+1)+' · '+n)), strokes: [], stamps: [] })); localStorage.setItem('mdd-slot1-quiz', JSON.stringify(Object.fromEntries(Array.from({length:40},(_,k)=>['q'+k,{tries:1,ok:true,wait:false}]))));
    localStorage.setItem('mdd-slot1-progress', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} }));
    localStorage.setItem('mdd-slot1-meta', JSON.stringify({ room: 3, roomName: 'O Fio de Fogo', x: 0, z: -14, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: 0, time: 60, chapter: 1, duro: true, done: [], metade: 0, face: 3, at: Date.now(), ...m }));
  }, m);
  const p = await cx.newPage();
  p.on('pageerror', (e) => console.log('ERRO', e.message));
  await p.goto(U);
  const ok = await p.waitForFunction(() => { try { return window.__mdd.boot().mode === 'play' && window.__fio; } catch { return false; } }, null, { timeout: 60000 }).then(() => true, () => false);
  await p.waitForTimeout(3000);
  console.log(nome, ok, await p.evaluate(() => { const s = window.__mdd.state(), f = window.__fio(); return JSON.stringify({ room: s.room, x: s.x, y: s.y, z: s.z, dado: s.dieState, grade: f.grade, caminho: f.caminho, solved: f.solved, b: f.boards.map((x) => x[2]) }); }));
  await cx.close();
};
await caso('salvo no chão, por resolver', {});
await caso('salvo no balcão, por resolver', { x: 0, z: -5, feet: 3 });
await caso('salvo no balcão, porta já resolvida de cima', { x: 0, z: -5, feet: 3, solvedHere: true });
await caso('salvo na sala 3, com o Fio resolvido adiante', { room: 2, roomName: 'A Lousa', x: 0, z: 0, feet: 0, solvedHere: true, done: ['O Fio de Fogo'] });
await caso('salvo na sala 5', { room: 4, roomName: '', x: 0, z: 0, feet: 0 });
await b.close();
