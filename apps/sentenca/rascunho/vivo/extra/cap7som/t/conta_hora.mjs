import { abre } from './abre2.mjs';
const { b, p, er } = await abre('cap7=1&ir=descida', { width: 320, height: 180 });
const i = await p.evaluate(() => window.__mdd.state().room);
const poe = (x, z, yaw) => p.evaluate(([i, x, z, yaw]) => window.__mdd.placeIn(i, x, z, yaw, 0, 0), [i, x, z, yaw]);
await p.waitForTimeout(1500); console.log('à entrada', JSON.stringify(await p.evaluate(() => window.__toca.splice(0))));
for (let z = -1; z > -25.5; z -= 0.6) { await poe(1.8, z, -0.9); await p.waitForTimeout(250); }
await poe(1.8, -28.5, -0.9); await p.waitForTimeout(14000);
const L = await p.evaluate(() => window.__toca.splice(0)); const c = L.filter((q) => /baixa|apaga/.test(q[1])); console.log('fim do Contador', c.map((q) => `${(q[0] - c[0][0] + 0.7).toFixed(2)} ${q[1]}`).join(' | '), 'toques', L.filter((q) => q[1] === 'bate').length);
const B = await p.evaluate(() => window.__descida7.arte.BRASEIRO.bowl.toArray()); console.log('braseiro em', B.map((v) => +v.toFixed(1)));
for (const d of [12, 8, 5, 2.5, 0, -2.5, -5, -8]) { await poe(2.4, B[2] + d, 0); await p.waitForTimeout(900); const a = await p.evaluate(() => window.__agora); console.log(`fogo a ${d} m:`, a.map((v) => +v.toFixed(2)).join(' lado ')); }
console.log('erros', er); await b.close(); console.log('FIM');
