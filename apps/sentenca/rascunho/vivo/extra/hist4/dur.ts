import { onde } from '@src/ui/conto/perguntar'; import { HISTORIA4_PAREDE } from '@src/story/c6contador';
for (const [k, w] of Object.entries(HISTORIA4_PAREDE)) { const o = onde(w, 1); console.log(k, o.w.toFixed(2), o.x.map((v) => v.toFixed(2)).join(' ')); }
