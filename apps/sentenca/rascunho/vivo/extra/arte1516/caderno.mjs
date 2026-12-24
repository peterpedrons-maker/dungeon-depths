// node caderno.mjs nome flags(a mais, por vírgula ou -) cap5(0/1) [cel]: põe um salvo com «convs» já gravado (sem as entradas novas), abre o caderno nas folhas dos altares
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/dungeon-depths/apps/sentenca/tools/x.mjs')('playwright');
const [nome, mais, chave, cel] = process.argv.slice(2);
const S = '/tmp/claude-0/s/744101831698/scratchpad/arte1516/conversas';
const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--mute-audio'] });
const cx = await b.newContext(cel ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } });
const p = await cx.newPage();
p.on('pageerror', (e) => console.log(nome, 'ERRO', e.message));
const F = ['intro','caiu','dado','caderno','giz','fogo','dois','tres','peso','eco','passagem1','passagem2','cap3','troca','passagem3','cap4', ...(mais === '-' ? [] : mais.split(','))];
await p.addInitScript(([F]) => {
  if (localStorage.getItem('teste-posto')) return;
  const R = 'O Fogo que Corre';
  for (const [k, v] of Object.entries({ 'teste-posto': '1', 'mdd-slot': '1',
    'mdd-slot1-meta': JSON.stringify({ room: 19, roomName: R, x: 2.6, z: 0.6, feet: 0, yaw: 0, solvedHere: true, bonus: [], gems: 0, time: 100, chapter: 4, duro: true, done: [], metade: 0, fora: [], face: 3, at: 1 }),
    'mdd-slot1-progress': JSON.stringify({ flags: Object.fromEntries(F.map((k) => [k, true])), burned: {} }),
    'mdd-slot1-diary': JSON.stringify({ seen: Object.fromEntries(['eu','dentro','voce','esperar','trocar','seguir'].map((id) => [id, { room: R, at: 1 }])), order: ['eu','dentro','voce','esperar','trocar','seguir'], notes: { eu: 'eu', voce: 'você' }, rooms: [R], strokes: [], stamps: [], convs: ['trib-a', 'eco-a', 'troca-a', 'conto1-a'] }),
    'mdd-slot1-quiz': JSON.stringify(Object.fromEntries(Array.from({ length: 40 }, (_, k) => [`q${k}`, { tries: 1, ok: true, wait: false }]))) })) localStorage.setItem(k, v);
}, [F]);
await p.goto(`http://127.0.0.1:5321/?${chave === '1' ? 'cap5=1&' : ''}titulo=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__mdd?.bookClick && window.__mdd.boot().mode === 'play', null, { timeout: 120000 });
const convs = await p.evaluate(async () => (await import('/src/story/diary.ts')).diaryStore.get().convs);
console.log(nome, JSON.stringify(convs));
if (nome.startsWith('sem')) { // ao vivo: a fala do altar, na sala dela, marca só a entrada dela
  console.log(nome, 'ao vivo', JSON.stringify(await p.evaluate(async () => { const d = await import('/src/story/diary.ts'); d.diary.hearTalk(['seguir'], 'Sala 20 · O Fogo que Corre'); const a = d.diaryStore.get().convs.length; d.diary.hearTalk(['eu', 'dentro'], 'Sala 77 · Quatro Linhas'); const c = d.diaryStore.get().convs.slice(); d.diary.hearTalk(['atravessar'], 'Sala 94 · Cinco Linhas'); return [a, c, d.diaryStore.get().convs]; })));
  await b.close(); process.exit(0);
}
await p.waitForTimeout(4000);
await p.keyboard.press('j'); await p.waitForTimeout(3500);
const onde = await p.evaluate(async () => { const d = (await import('/src/story/diary.ts')).diaryStore.get(); const l = (await import('/src/book/pages.ts')).layout(d); const h = (await import('/src/story/conversas.ts')).heardParts(d.convs).map((x) => x.part.id); return { lista: l.convAt, f: Object.fromEntries(['deslizar-a', 'atravessar-a'].filter((i) => h.includes(i)).map((i) => [i, l.convAt + l.convListN + h.indexOf(i)])) }; });
console.log(nome, JSON.stringify(onde));
for (const [id, s] of [['lista', onde.lista], ...Object.entries(onde.f)]) { await p.evaluate((s) => window.__mdd.bookClick(`goto:${s}`), s); await p.waitForTimeout(3000); await p.screenshot({ path: `${S}/caderno_${nome}_${id}.png`, timeout: 60000 }); }
await b.close();
