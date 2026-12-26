import { abre } from './abre.mjs';
const { W, M } = await abre({ pacote: './d4c.mjs', ir: 'papelempe' }); const T = M.three();
const i = T.rooms.findIndex((r) => r.name.endsWith('Quatro Linhas'));
for (const c of M.connectors()) if (c.from === i || c.to === i) console.log(JSON.stringify(c).slice(0, 600));
for (const k of [i, i - 7]) console.log(T.rooms[k].name, JSON.stringify(M.footprints()[k]), JSON.stringify(T.rooms[k].group.position), T.rooms[k].group.rotation.y);
console.log(JSON.stringify(M.paths()[i]).slice(0, 400));
process.exit(0);
