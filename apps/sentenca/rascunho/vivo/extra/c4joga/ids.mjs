import { abre } from './lib.mjs';
const P = await abre(process.argv[2]);
console.log(JSON.stringify(await P.ev(async (i) => { const { trocaAlvos } = await import(performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/engine/troca.ts'))); return trocaAlvos(i).filter((c) => !c.nunca).map((c) => c.id); }, P.R)), P.erros);
await P.browser.close();
