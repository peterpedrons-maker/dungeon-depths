// AS FAIXAS DO FILME DO CONTADOR (docs/cap4/som.md, «Os filmes do Contador»): grava a história 1 (ou, com HISTORIA=2, a 2) com o motor de som de verdade (src/scene/audioRender.ts),
// com os tempos que a LISTA1 tiver agora (src/ui/conto/contosvivos.ts). Pede o servidor (npx vite --port 5317;
// outro: SERVIDOR=http://...). A história 2, enquanto a LISTA2 for rascunho, usa os tempos do roteiro (LISTA2, abaixo).
//   node tools/conto_audio.mjs <saida> [camadas] [escala] [variante]
// camadas (com vírgula): tudo, musica, efeitos, sino (o que chama), pro_musica, pro_efeitos (o prólogo, para comparar os volumes)
// escala: 1.3 = todos os planos 30 % mais longos; variante: pula (o jogador passa alguns planos), esc (Esc no meio),
// corta (o último plano pulado antes do último acorde)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [out, cam = 'musica', esc = '1', variante = ''] = process.argv.slice(2);
// a história 2 pelo roteiro (docs/cap4/historias_contador.md, seção 3): [duração, ato, sons]. Só até o desenho existir
const LISTA2 = [
  [4.5, 0, [[0, 'c2canal'], [2.8, 'c2comporta'], [3.4, 'c2pes']]], // 1 a água
  [4.0, 0, [[0, 'c2seca']]], // 2 a seca
  [4.5, 1, [[0.2, 'c2passos']]], // 3 a comporta arrebentada
  [4.0, 1, [[0.8, 'c2eu'], [2.0, 'c2pilar']]], // 4 ele mostra a tábua
  [4.0, 1, [[0.6, 'c2ele'], [1.4, 'c2eles'], [2.2, 'c2racha']]], // 5 eles apontam
  [3.5, 2, [[0, 'c2sobem']]], // 6 a subida
  [4.0, 2, [[0.4, 'c2pano'], [1.7, 'c2no'], [3.1, 'c2dedo']]], // 7 a faixa
  [5.5, 2, [[0, 'c2tabua'], [3.3, 'c2aceno'], [3.8, 'c2maos']]], // 8 a tábua na boca
  [5.5, 3, [[0.1, 'c2puxam'], [2.1, 'c2trava'], [3.0, 'c2quina'], [4.0, 'c2cai']]], // 9 a corda, a quina
  [5.5, 3, [[0, 'c2dentro'], [0.8, 'c2boca'], [2.2, 'c2boca'], [3.6, 'c2boca']]], // 10 dentro
  [5.5, 3, [[0, 'c2espera']]], // 11 a vigília
  [5.5, 3, [[0, 'c2aurora'], [0.6, 'c2quina'], [2.3, 'c2assenta'], [3.0, 'c2passaros']]], // 12 assenta
  [5.5, 4, [[1.8, 'c2cabecas'], [3.6, 'c2desce']]], // 13 a boca, as cabeças, a corda
  [4.0, 4, [[0.6, 'c2encaixa'], [1.4, 'c2volta']]], // 14 a água de volta
  [6.0, 4, [[0, 'c2festa'], [2.6, 'c2colher']]], // 15 a festa, a colher
  [3.5, 4, [[0, 'c2longe'], [1.7, 'c2preto']]], // 16 até o preto
].map(([d, ato, sons]) => ({ d, ato, sons }));
const H = process.env.HISTORIA === '2' ? 2 : 1;
const SERV = process.env.SERVIDOR ?? 'http://127.0.0.1:5317';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const p = await (await b.newContext()).newPage();
const erros = [];
p.on('pageerror', (e) => erros.push(e.message));
await p.goto(SERV + '/index.html?nada', { waitUntil: 'commit' }).catch(() => {});
await p.route('**/vazia', (r) => r.fulfill({ contentType: 'text/html', body: '<html></html>' }));
await p.goto(SERV + '/vazia');
const E = await p.evaluate(async ([cams, esc, variante, H, lista2]) => {
  window.__semente = (a) => (Math.random = () => ((a = (a * 1664525 + 1013904223) >>> 0), a / 4294967296));
  const { renderAudio } = await import('/src/scene/audioRender.ts');
  const C = await import('/src/ui/conto/contosvivos.ts');
  const P = await import('/src/ui/conto/prologovivo.ts');
  const giz = (t) => ({ f: 0, on: t >= 0 && t < 2.45 && Math.sin(t * 13) > -0.75, x: 0.5 + 0.3 * Math.sin(t * 5.3), y: 0.5 + 0.2 * Math.sin(t * 8.1), n: Math.floor(t * 6), dots: 0, leg: 0, legX: 0.5, wipe: false });
  const res = {}; let info = null;
  for (const cam of cams.split(',')) {
    window.__semente(7);
    const ops = [];
    if (cam === 'sino') { res[cam] = await renderAudio(25, [[0, 'vol', 0.8, 0, 0.8], [0, 'ambient', { chapter: 4, size: 0.8 }], [0.5, 'play', 'sino', 0.55, 'a1', 0.3], [8, 'play', 'sino', 0.9, 'a1', 0.1], [16, 'play', 'sino', 0.55, 'c2', 0.3]], 48000, true); info = {}; continue; }
    const pro = cam.startsWith('pro');
    const planos = (pro ? P.PLANOS : H === 2 && C.CONTOS[2].planos.length < 5 ? lista2 : C.CONTOS[H].planos).map((q) => ({ ...q, d: pro ? q.d : q.d * esc }));
    const nome = cam.replace('pro_', '');
    ops.push([0, 'vol', 0.8, nome === 'efeitos' ? 0 : 0.6, nome === 'musica' ? 0 : 0.8]);
    const T0 = pro ? 1 : 1 + 5.5;
    if (pro) ops.push([1, 'pro', 'prepara'], [1, 'pro', 'pega', 0]);
    else {
      ops.push([1, 'conto', H, 'prepara']);
      for (let t = 0; t < 5.5; t += 1 / 24) ops.push([1 + t, 'proCena', { fogo: t < 0.6 ? [0, 0] : [1, 1], vento: 0, giz: giz(t - 1.4) }]);
    }
    let t = T0, ato = -1; const marcas = [];
    planos.forEach((q, i) => {
      if (variante === 'pula' && [2, 5, 9, 11].includes(i)) q.d = 0.8; // (o jogador passa depressa)
      if (variante === 'corta' && i === planos.length - 1) q.d = 0.5; // (o último plano pulado antes do último acorde)
      marcas.push([+(t - T0).toFixed(2), i + 1]);
      if (q.ato !== ato) ops.push(pro ? [t, 'pro', 'quadro', (ato = q.ato)] : [t, 'conto', H, 'quadro', (ato = q.ato)]);
      for (const [a, nm] of q.sons ?? []) if (a <= q.d) ops.push([t + a + 1e-4, 'proFx', nm]);
      if (!pro) for (let u = 0; u < q.d; u += 1 / 12) ops.push([t + u, 'proCena', { fogo: [0, 0], vento: 0, giz: giz(9) }]);
      t += q.d;
    });
    const fim = t;
    if (!pro) { for (let u = 0; u < 4.6; u += 1 / 24) ops.push([fim + u, 'proCena', { fogo: u < 4 ? [1, 1] : [0, 0], vento: 0, giz: giz(9) }]); ops.push([fim + 4.6, 'conto', H, 'fim']); }
    const secs = fim + (pro ? 1 : 6.5);
    info = { T0, fim, secs, marcas };
    if (variante === 'esc') { const k = T0 + 48; ops.splice(0, ops.length, ...ops.filter((o) => o[0] < k)); ops.push([k, 'conto', H, 'pular'], [k + 1.3, 'conto', H, 'fim']); }
    res[cam] = await renderAudio(secs, ops, 48000, true);
  }
  return { res, info };
}, [cam, +esc, variante, H, LISTA2]);
for (const [k, v] of Object.entries(E.res)) writeFileSync(`${out}_${k}.wav`, Buffer.from(v, 'base64'));
console.log(JSON.stringify(E.info), 'erros', erros.slice(0, 4));
await b.close(); process.exit(0);
