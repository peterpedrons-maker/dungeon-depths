import { abre } from './abre.mjs';
const t0 = Date.now(); const { W, M } = await abre({ pacote: './antes.mjs', ir: 'papelempe' }); const t1 = Date.now();
console.log(t1 - t0, M.boot(), M.perf(), M.state().room, M.rooms().length, M.metade()); 
for (let k = 0; k < 20; k++) W.quadro(); console.log('20 quadros', Date.now() - t1, M.perf()); process.exit(0);
