import { bancada } from './lib.mjs';
const [ir, porta = '5900'] = process.argv.slice(2);
await bancada({ ir, giz: true }, +porta);
