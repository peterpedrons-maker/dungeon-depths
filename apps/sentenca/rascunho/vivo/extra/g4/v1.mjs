import { abre } from './lib.mjs';
const { b, p, vai, st, foto } = await abre();
console.log(JSON.stringify(await st()));
await foto('chega'); await vai(0, 1.6, -3, 1.6, -9); await foto('porta'); await vai(-0.3, -6.4, -0.3, 2.4, -10); await foto('balanca'); await vai(3.4, -12.6, -0.3, 1.9, -10.5); await foto('costas'); await vai(-0.3, -13, -0.3, 1.7, -10.3); await foto('nicho');
await b.close();
