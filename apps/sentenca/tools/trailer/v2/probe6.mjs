import { open, probe, unpause } from './lib.mjs';
import { writeFileSync } from 'fs';
const prog = { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true }, burned: {} };
const { browser, page, ev, step } = await open({ url: '?intro=0&titulo=0&splash=0&lang=en', progress: prog });
await ev(() => { window.__vtStart(); window.__mdd.noHud(true); });
const go = async (i) => { await ev((i) => window.__mdd.goto(i), i); await step(40); await unpause(page); };
const log = {};
// elevador
await go(33);
log.elev = await ev(() => ({ st: window.__elevador.state(), cesto: window.__elevador.cesto(), SALA: Object.keys(window.__elevador) }));
await probe(page, 'm_elev_start');
// levadiças
await go(32);
log.lev = await ev(() => ({ st: window.__levadicas.state(), laje: window.__levadicas.laje('X'), cesto: window.__levadicas.cesto('X') }));
await probe(page, 'm_lev_start');
// door rooms
for (const i of [25, 29, 30]) { await go(i); await ev(() => window.__mdd.doorPeek(0.35)); await step(3); await probe(page, `m_door_${i}`); await ev(() => window.__mdd.doorPeek(null)); }
// balança
await go(11);
const bal = [];
await ev(() => window.__balanca.burn(0));
for (let f = 0; f < 120; f++) { await step(1); bal.push(await ev(() => window.__balanca.state().theta)); }
log.bal = bal;
writeFileSync(process.env.OUTLOG ?? '/tmp/claude-0/-home-user-dungeon-depths/18b32634-8cae-52e0-943d-b710a2854822/scratchpad/m.json', JSON.stringify(log));
await browser.close();
