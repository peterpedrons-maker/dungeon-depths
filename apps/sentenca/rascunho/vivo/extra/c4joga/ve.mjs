import { abre } from './lib.mjs';
const [, , ir, x, z, y, tx, ty, tz, nome] = process.argv; const P = await abre(ir);
await P.ev(([i, x, z, y]) => window.__mdd.placeIn(i, x, z, 0, 0, y), [P.R, +x, +z, +y]); await P.face(4); await P.olha([+tx, +ty, +tz], 0); await P.jogo(0.5);
console.log(JSON.stringify(await P.ev(() => window.__mdd.painel().magnet))); await P.shot(nome); await P.browser.close();
