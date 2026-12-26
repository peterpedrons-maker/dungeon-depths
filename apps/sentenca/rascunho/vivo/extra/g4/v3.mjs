import { abre } from './lib.mjs';
const { b, p, vai, st, foto } = await abre('cap6=1&ir=arquivo6', 320, 180);
const ate = (f, a, ms = 30000) => p.waitForFunction(f, a, { timeout: ms, polling: 60 }).then(() => true, () => false);
const mao = () => ate(() => window.__mdd.quiz().why.dieState === 'hand');
const F = await p.evaluate(() => [...Array(12)].map((_, i) => window.__arquivo.frase(i)));
// cada tábua, as doze de pé: o NÃO (com a mira torta 4 graus, de dois sítios), e o Fogo, da frente dela
const solta = async (face, i, x0, torto) => { await mao(); await p.evaluate((f) => window.__mdd.face(f), face); const [x, y, z] = F[i]; await vai(x0, -6.5, x + Math.tan(torto) * 1.6, y, z); await p.waitForTimeout(300); await p.evaluate(() => window.__mdd.act()); await ate(() => window.__mdd.quiz().why.dieState !== 'hand', null, 5000); };
const res = {};
for (let i = 0; i < 12; i++) for (const [n, x0, t] of [['reto', F[i][0], 0], ['torto', F[i][0] + 0.8, 0.07]]) {
  await solta(6, i, x0, t); await ate(() => !['flying'].includes(window.__mdd.quiz().why.dieState), null, 15000); await p.waitForTimeout(200);
  const d = await p.evaluate(() => window.__mdd.nao().dado?.id ?? null); (res[n] ??= []).push(d === 't' + i ? 'ok' : `${i}:${d}`); await p.evaluate(() => window.__mdd.quiz().why.dieState !== 'hand' && window.__mdd.act());
}
console.log(JSON.stringify(res), JSON.stringify((await st()).volta));
const fogo = []; for (let i = 0; i < 12; i++) { await solta(3, i, F[i][0], 0); const q = await ate((i) => window.__arquivo.state().frases[i] !== 'pe', i, 9000); fogo.push(q ? 'ok' : `${i}: ${JSON.stringify((await st()).frases.map((x) => x[0]).join(''))}`); }
console.log('fogo', fogo.join(' '));
await b.close();
