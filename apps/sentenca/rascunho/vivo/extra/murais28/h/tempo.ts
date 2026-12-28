import { gente, braseiroCheio, molduraCheia, chaoCheio } from '@/scene/muralgente';
import { muralCanvas } from '@/scene/muralgiz';
const T = (n: string, f: () => unknown) => { const t = performance.now(); f(); console.log(n, (performance.now() - t).toFixed(1)); };
const u = () => gente(18, 42, 32.5, { le: [-7, -3], ld: [7, 2], be: [-10, 14], bd: [0, 0], inc: 3 }, { rosto: 1, saia: 0.27, listras: 2, cabelo: 'coque', cheio: 0.72, pegaD: [31, 20, 1], pegaE: [30, 25, 1] });
for (let i = 0; i < 6; i++) T('gente', u);
const it = [u()]; T('mold', () => molduraCheia(136, 48)); T('bras', () => braseiroCheio(68, 42, 18, 14)); T('chao', () => chaoCheio(4, 132, 42));
for (let i = 0; i < 4; i++) T('pinta', () => muralCanvas(it, { w: 136, h: 48, fundo: 'laje', sulco: true, tone: 0.74, traco: 3 }));
for (let i = 0; i < 2; i++) T('vazio', () => muralCanvas([], { w: 136, h: 48, fundo: 'laje', sulco: true, tone: 0.74, traco: 3 }));
