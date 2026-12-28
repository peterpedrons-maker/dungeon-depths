// a bancada (lib.mjs) aberta numa sala, ou parada no começo de um plano: node bancada.mjs <sala | plano:nome> <porta>
import { bancada } from './lib.mjs';
import { PLANOS } from './planos.mjs';
const [q, porta] = process.argv.slice(2);
await bancada(q.startsWith('plano:') ? PLANOS[q.slice(6)] : { ir: q, giz: false, mostra: '.facechip{display:none!important}' }, +porta);
