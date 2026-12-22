// (avulso) grava a passagem 1→2 no Poço de Carga com o jogo de verdade, quadro a quadro, para ver as correntes balançando (DESIGN.md §122, §124)
// uso: npx vite --port 5310 --host 127.0.0.1 ; node tools/trailer/out_correntes.mjs  → clips/correntes_bruto.mp4 + correntes_fases.json
import { open, encoder, shot, T } from './common.mjs';
import { writeFileSync } from 'fs';
const W = +(process.env.W ?? 1280);
const H = +(process.env.H ?? 720);
const SECS = +(process.env.SECS ?? 16);
const { browser, page, ev } = await open({
  w: W,
  h: H,
  url: '?titulo=0&splash=0&cap2=1',
  progress: { flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true, peso: true }, burned: {} },
});
const i = (await ev(() => window.__mdd.rooms())).findIndex((r) => r.n.includes('Poço de Carga'));
// (?intro=0 dá o giz de teste: sem a mão na tela, só a sala e as correntes)
await ev(() => {
  window.__vtStart();
  window.__mdd.noHud(true);
});
const step = () => ev(() => window.__vtStep(1000 / 24));
await ev((i) => window.__mdd.goto(i), i);
const enc = encoder(T + 'clips/correntes_bruto.mp4');
const fases = [];
for (let f = 0; f < SECS * 24; f++) {
  await step();
  fases.push(await ev(() => window.__mdd.passageState()?.ph ?? null));
  await enc.put(await shot(page));
}
await enc.close();
writeFileSync(T + 'correntes_fases.json', JSON.stringify(fases));
console.log('sala', i, 'fases', [...new Set(fases)].join(' '));
await browser.close();
