// AS FAIXAS DO FILME DO CONTADOR (docs/cap4/som.md, «Os filmes do Contador»): grava a história 1 (ou, com HISTORIA=2, 3, 4 ou 5, a outra) com o motor de som de verdade (src/scene/audioRender.ts),
// com os tempos que a LISTA1 tiver agora (src/ui/conto/contosvivos.ts). Pede o servidor (npx vite --port 5317;
// outro: SERVIDOR=http://...). A história 2, enquanto a LISTA2 for rascunho, usa os tempos do roteiro (LISTA2, abaixo); a 3,
// enquanto a LISTA3 não tiver os sons, os tempos firmes dela (docs/cap5/historia_estrela.md, seção 9): a LISTA3 daqui.
//   node tools/conto_audio.mjs <saida> [camadas] [escala] [variante]
// camadas (com vírgula): tudo, musica, efeitos, sino (o que chama), pro_musica, pro_efeitos (o prólogo, para comparar os volumes)
// escala: 1.3 = todos os planos 30 % mais longos; variante: pula (o jogador passa alguns planos), esc (Esc no meio),
// corta (o último plano pulado antes do último acorde), filme (sem o fogo da parede depois do fim: a faixa para montar com a imagem)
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
// a história 3 (docs/cap5/som.md, «A 3ª história do Contador»)
const LISTA3 = [
  [5.0, 0, [[0, 'c3dorme'], [1.3, 'c3clarao'], [2.6, 'c3baque'], [3.05, 'c3senta']]], // 1 o clarão
  [5.5, 0, [[1.75, 'c3porta'], [2.6, 'c3porta'], [3.4, 'c3porta'], [4.35, 'c3sai']]], // 2 a palavra sozinha
  [4.5, 1, [[0.25, 'c3mergulha'], [0.75, 'c3ergue'], [1.0, 'c3mergulha'], [1.15, 'c3poe'], [1.35, 'c3ergue'], [1.6, 'c3mergulha'], [1.7, 'c3poe'], [1.85, 'c3ergue'], [2.15, 'c3poe'], [2.15, 'c3mergulha'], [2.6, 'c3puxa'], [3.4, 'c3remendo']]], // 3 enchem
  [6.0, 1, [[0, 'c3fila'], ...[0.38, 1.12, 1.88, 2.62, 3.38, 4.12, 4.88, 5.62].map((t) => [t, 'c3passa'])]], // 4 a fila
  [4.5, 1, [[0, 'c3sobem']]], // 5 a subida
  [6.5, 2, [[2.6, 'c3param'], [3.55, 'c3passaro'], [5.0, 'c3chao'], [5.25, 'c3chao'], [5.5, 'c3chao'], [5.75, 'c3chao']]], // 6 não há fogo
  [5.5, 2, [[0, 'c3vento'], [1.1, 'c3encosta'], [1.3, 'c3tira'], [2.2, 'c3deixa'], [4.4, 'c3palmas']]], // 7 a pedra fria
  [6.5, 3, [[0.3, 'c3fio'], [1.9, 'c3mao'], [2.2, 'c3larga'], [3.2, 'c3ri'], [4.6, 'c3ombro']]], // 8 a mão na luz
  [7.0, 3, [[0, 'c3corre'], [2.3, 'c3trinca'], [5.0, 'c3gruta'], [6.6, 'c3some']]], // 9 a luz desce
  [5.0, 4, [[0, 'c3volta']]], // 10 a fila, voltando
  [6.0, 4, [[0, 'c3praca'], [4.2, 'c3fala']]], // 11 a palavra já está na praça
  [5.0, 4, [[0.8, 'c3cheio'], [1.6, 'c3passam'], [3.6, 'c3baixa']]], // 12 o balde cheio
  [7.5, 5, [[0.8, 'c3ajoelha'], [1.6, 'c3despeja'], [4.5, 'c3vazio'], [5.8, 'c3inteiros']]], // 13 a palavra na água
].map(([d, ato, sons]) => ({ d, ato, sons }));
// a história 4 (docs/cap6/historia4.md §3; docs/cap6/som.md): até a LISTA4 ter os catorze planos com os sons
const LISTA4 = [
  [5.0, 0, [[0, 'c4rua'], [1.45, 'c4escapa']]], // 1 as mãos vazias
  [5.5, 0, [[0, 'c4rola'], [1.2, 'c4quina'], [2.4, 'c4cai']]], // 2 o dado, e o ponto com ele
  [4.5, 0, [[1.62, 'c4livro'], [2.05, 'c4ri'], [3.05, 'c4leem']]], // 3 o livro
  [5.5, 1, [[0.4, 'c4chegam'], [1.5, 'c4glifo'], [1.8, 'c4glifo'], [2.15, 'c4glifo'], [3.34, 'c4glifo']]], // 4 a acusação grande
  [6.5, 1, [[1.0, 'c4puxa'], [1.8, 'c4alto'], [5.2, 'c4posto']]], // 5 o barulho que não vem
  [4.5, 1, []], // 6 nada
  [5.5, 2, [[1.4, 'c4parte'], [3.2, 'c4viram']]], // 7 a pergunta
  [5.0, 2, [[0, 'c4vento'], [0.7, 'c4folha'], [3.4, 'c4fio'], [4.45, 'c4atras']]], // 8 a Casa
  [5.5, 2, [[1.8, 'c4voce'], [3.78, 'c4junta']]], // 9 o ponto desce
  [6.5, 3, [[1.3, 'c4recuam'], [3.33, 'c4vem']]], // 10 a cidade se abre
  [5.0, 3, [[1.0, 'c4pousa']]], // 11 as mãos vazias, outra vez
  [7.0, 4, [[0.8, 'c4toca'], [1.28, 'c4toca'], [1.76, 'c4toca'], [4.4, 'c4degrau']]], // 12 ninguém joga
  [5.0, 4, [[0.55, 'c4po'], [2.42, 'c4manta'], [2.85, 'c4alivio'], [3.35, 'c4vao']]], // 13 a manta
  [8.0, 5, [[0.62, 'c4dobra'], [2.4, 'c4olha'], [2.95, 'c4foge'], [5.0, 'c4fim']]], // 14 a palavra que fica
].map(([d, ato, sons]) => ({ d, ato, sons }));
const H = process.env.HISTORIA === '5' ? 5 : process.env.HISTORIA === '4' ? 4 : process.env.HISTORIA === '3' ? 3 : process.env.HISTORIA === '2' ? 2 : 1;
const SERV = process.env.SERVIDOR ?? 'http://127.0.0.1:5317';
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
const p = await (await b.newContext()).newPage();
const erros = [];
p.on('pageerror', (e) => erros.push(e.message));
await p.goto(SERV + '/index.html?nada', { waitUntil: 'commit' }).catch(() => {});
await p.route('**/vazia', (r) => r.fulfill({ contentType: 'text/html', body: '<html></html>' }));
await p.goto(SERV + '/vazia');
const E = await p.evaluate(async ([cams, esc, variante, H, lista2, lista3, lista4]) => {
  window.__semente = (a) => (Math.random = () => ((a = (a * 1664525 + 1013904223) >>> 0), a / 4294967296));
  const { renderAudio } = await import('/src/scene/audioRender.ts');
  const C = await import('/src/ui/conto/contosvivos.ts');
  const P = await import('/src/ui/conto/prologovivo.ts');
  // (a 5ª ainda não está ligada ao jogo: vem do arquivo dela. O filme gravado abre em 3 s, e a parede volta 3 s antes do fim, com a última nota)
  const cinco = H === 5 ? (await import('/src/ui/conto/filme5.ts')).FILME5 : null;
  if (cinco) C.CONTOS[5] = cinco;
  const ABRE = cinco ? 3 : 5.5;
  const GIZ0 = cinco ? 0 : 1.4;
  const giz = (t) => ({ f: 0, on: t >= 0 && (C.CONTOS[H].giz ? C.CONTOS[H].giz(t) : t < 2.45 && Math.sin(t * 13) > -0.75), x: 0.5 + 0.3 * Math.sin(t * 5.3), y: 0.5 + 0.2 * Math.sin(t * 8.1), n: Math.floor(t * 6), dots: 0, leg: 0, legX: 0.5, wipe: false });
  const res = {}; let info = null;
  for (const cam of cams.split(',')) {
    window.__semente(7);
    const ops = [];
    if (cam === 'sino') { res[cam] = await renderAudio(25, [[0, 'vol', 0.8, 0, 0.8], [0, 'ambient', { chapter: 4, size: 0.8 }], [0.5, 'play', 'sino', 0.55, 'a1', 0.3], [8, 'play', 'sino', 0.9, 'a1', 0.1], [16, 'play', 'sino', 0.55, 'c2', 0.3]], 48000, true); info = {}; continue; }
    const pro = cam.startsWith('pro');
    const planos = (pro ? P.PLANOS : H === 2 && C.CONTOS[2].planos.length < 5 ? lista2 : H === 3 && !C.CONTOS[3].planos.some((q) => q.sons) ? lista3 : H === 4 && !C.CONTOS[4]?.planos.some((q) => q.sons) ? lista4 : C.CONTOS[H].planos).map((q) => ({ ...q, d: pro ? q.d : q.d * esc }));
    const nome = cam.replace('pro_', '');
    ops.push([0, 'vol', 0.8, nome === 'efeitos' ? 0 : 0.6, nome === 'musica' ? 0 : 0.8]);
    const T0 = pro ? 1 : 1 + ABRE;
    if (pro) ops.push([1, 'pro', 'prepara'], [1, 'pro', 'pega', 0]);
    else {
      ops.push([1, 'conto', H, 'prepara']);
      for (let t = 0; t < ABRE; t += 1 / 24) ops.push([1 + t, 'proCena', { fogo: t < 0.6 || cinco ? [0, 0] : [1, 1], vento: 0, giz: giz(t - GIZ0) }]);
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
    if (!pro) { for (let u = 0; u < 4.6; u += 1 / 24) ops.push([fim + u, 'proCena', { fogo: u < 4 && variante !== 'filme' ? [1, 1] : cinco && u < 4 ? [0.001, 0.001] : [0, 0], vento: 0, giz: giz(9) }]); ops.push([fim + 4.6, 'conto', H, 'fim']); }
    const secs = fim + (pro ? 1 : H === 5 ? 12 : H >= 3 ? 8.5 : 6.5);
    info = { T0, fim, secs, marcas };
    if (variante === 'esc') { const k = T0 + 48; ops.splice(0, ops.length, ...ops.filter((o) => o[0] < k)); ops.push([k, 'conto', H, 'pular'], [k + 1.3, 'conto', H, 'fim']); }
    res[cam] = await renderAudio(secs, ops, 48000, true);
  }
  return { res, info };
}, [cam, +esc, variante, H, LISTA2, LISTA3, LISTA4]);
for (const [k, v] of Object.entries(E.res)) writeFileSync(`${out}_${k}.wav`, Buffer.from(v, 'base64'));
console.log(JSON.stringify(E.info), 'erros', erros.slice(0, 4));
await b.close(); process.exit(0);
