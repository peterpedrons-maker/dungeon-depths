// O JOGO INSTALADO, ABERTO DE VERDADE (pede `node instalavel/monta.mjs --so-jogo` antes, e uma tela: `xvfb-run -a node tools/instalado_teste.mjs --so janela|jogo|volta|fim|relato|ate|resolucao`).
// (a resolução pede uma tela de 1920×1080 com quem gerencie as janelas: `xvfb-run -a -s "-screen 0 1920x1080x24" bash -c 'openbox & sleep 1; node tools/instalado_teste.mjs --so resolucao'`)
// janela: idioma, tela cheia, F11, nada de internet; jogo: começa um jogo novo e grava no arquivo; volta: reabre com um salvo e sai; fim: entra num
// salvo do capítulo 7. Cada parte
// é um processo com a pasta dela (podem rodar juntas, duas de cada vez). Sem `--so`, uma atrás da outra.
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
const { _electron } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright');
const AQUI = path.resolve(import.meta.dirname, '../instalavel');
const fotos = process.argv.includes('--fotos') ? process.argv[process.argv.indexOf('--fotos') + 1] : '';
const LINGUA = process.argv.includes('--lingua') ? process.argv[process.argv.indexOf('--lingua') + 1] : 'pt';
let erros = 0;
const t0 = Date.now();
const ok = (c, t) => (console.log(`${c ? '✓' : '✗'} ${((Date.now() - t0) / 1000).toFixed(0)}s ${t}`), c || erros++);
const pasta = process.argv.includes('--pasta') ? process.argv[process.argv.indexOf('--pasta') + 1] : mkdtempSync(path.join(tmpdir(), 'sentenca-'));
const ARQ = path.join(pasta, 'salvos/sentenca.json');
const so = process.argv.includes('--so') ? process.argv[process.argv.indexOf('--so') + 1] : '';
const DEMO = process.argv.includes('--demo'); // (a demo: `node instalavel/monta.mjs --demo --so-jogo`)
let canal = ''; // (o canal de mentira da parte `relato`)
const abre = async () => {
  const el = await _electron.launch({
    executablePath: path.join(AQUI, 'node_modules/electron/dist/electron'),
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--lang=pt-BR', path.join(AQUI, so === 'relato' || so === 'ate' ? 'fora-playtest/app' : DEMO ? 'fora-demo/app' : 'fora/app')],
    env: { ...process.env, SENTENCA_PASTA: pasta, SENTENCA_CORREIO: canal, ...(DEMO ? { SENTENCA_LOJA: '999' } : {}) },
    timeout: 60000,
  });
  const p = await el.firstWindow();
  const falhas = [];
  p.on('console', (m) => m.type() === 'error' && falhas.push(m.text().slice(0, 200)));
  p.on('pageerror', (e) => falhas.push('ERRO ' + e.message.slice(0, 200)));
  p.on('requestfailed', (r) => falhas.push('não veio: ' + r.url().slice(0, 140)));
  const foto = async (n) => fotos && (await p.screenshot({ path: path.join(fotos, n + '.png'), timeout: 60000 }).catch((e) => console.log('sem foto', n, e.message.slice(0, 80))));
  const bt = (n) => p.getByRole('button', { name: n, exact: true }).first();
  return { el, p, falhas, foto, bt };
};
const dados = () => (existsSync(ARQ) ? JSON.parse(readFileSync(ARQ, 'utf8')).dados : {});

const janela = (j, f) => j.el.evaluate(({ BrowserWindow }, k) => (k === 'F11' ? BrowserWindow.getAllWindows()[0].webContents.sendInputEvent({ type: 'keyDown', keyCode: 'F11' }) : BrowserWindow.getAllWindows()[0].isFullScreen()), f);
const cfg = (j) => j.p.evaluate(() => JSON.parse(localStorage.getItem('mdd-config-v1') ?? '{}'));
const semErro = (j) => ok(!j.falhas.length, 'nenhum erro' + (j.falhas.length ? ': ' + j.falhas.slice(0, 4).join(' | ') : ''));
// (a placa de vídeo daqui é de mentira: as partes do jogo rodam na qualidade baixa)
const planta = (dados) => {
  mkdirSync(path.dirname(ARQ), { recursive: true });
  writeFileSync(ARQ, JSON.stringify({ versao: 1, dados }));
};
const LEVE = { 'mdd-config-v1': JSON.stringify({ lang: 'pt', langChosen: true, quality: 'baixa', shadows: 'desligadas', fullscreen: true }) };

if (!so || so === 'janela') {
  const j = await abre();
  ok(j.p.url() === 'jogo://app/', 'a janela abriu');
  ok((await j.p.evaluate(() => typeof window.instalado?.salvos)) === 'function' && (await j.p.evaluate(() => typeof window.require)) === 'undefined', 'a ponte existe, e o jogo não alcança o computador');
  ok((await j.p.evaluate(() => typeof window.steamConquista)) === 'undefined', 'sem a Steam, os avisos de conquista são os do jogo');
  await j.bt('Português').waitFor({ timeout: 150000 });
  ok(true, 'a escolha do idioma');
  await j.foto('1_idioma');
  ok((await janela(j)) === true, 'abre em tela cheia');
  await janela(j, 'F11');
  const mudou = await j.p.waitForFunction(() => JSON.parse(localStorage.getItem('mdd-config-v1') ?? '{}').fullscreen === false, null, { timeout: 8000 }).then(() => true, () => false);
  ok((await janela(j)) === false, 'F11 passa para janela');
  ok(mudou, 'e as Configurações sabem');
  ok((await j.p.evaluate(() => fetch('https://example.com/').then(() => 'foi', () => 'barrado'))) === 'barrado', 'um pedido para a internet é barrado');
  ok((await j.el.evaluate(({ net }) => net.fetch('https://example.com/').then(() => 'foi', (e) => 'barrado: ' + e.message))).startsWith('barrado'), 'nem a própria janela alcança a internet');
  await j.el.close();
  ok(existsSync(path.join(pasta, 'janela.json')) && JSON.parse(readFileSync(path.join(pasta, 'janela.json'), 'utf8')).cheia === false, 'a janela lembra o modo de tela');
}
if (!so || so === 'jogo') {
  planta(LEVE);
  const j = await abre();
  await j.bt('Novo jogo').waitFor({ timeout: 150000 });
  ok(await j.bt('Sair do jogo').isVisible(), 'a tela inicial, com o «Sair do jogo»');
  ok(await j.p.evaluate(() => !document.body.innerText.includes('Instalar')), 'sem convite para instalar');
  if (DEMO) {
    ok(!(await j.bt('Conquistas').count()), 'a demo não fala das conquistas');
    await j.el.evaluate(({ shell }) => ((globalThis.abriu = []), (shell.openExternal = async (u) => void globalThis.abriu.push(u))));
    await j.p.waitForTimeout(1200);
    await j.foto('d1_inicial');
    await j.bt('Lista de desejos').click();
    await j.p.waitForTimeout(500);
    const u = await j.el.evaluate(() => globalThis.abriu);
    ok(u.length === 1 && u[0] === 'https://store.steampowered.com/app/999/', `«Lista de desejos» abre a página do jogo completo (${u})`);
  }
  await j.p.waitForTimeout(1500);
  await j.bt('Novo jogo').click();
  await j.p.waitForTimeout(1500);
  await j.foto('3_espacos');
  await j.bt('Começar aqui').click();
  const comecou = () => !!dados()['mdd-slot1-progress'];
  ok(await j.p.waitForFunction(() => !document.body.innerText.includes('Começar aqui') && !document.body.innerText.includes('Configurações'), null, { timeout: 30000 }).then(() => true, () => false), 'o jogo novo saiu da tela inicial');
  await j.foto('4_abertura');
  // (segurar Esc pula a abertura; depois dela o jogo anda e grava)
  for (let k = 0; k < 7 && !comecou(); k++) {
    await j.p.keyboard.down('Escape');
    await j.p.waitForTimeout(2200);
    await j.p.keyboard.up('Escape');
    await j.p.waitForTimeout(800);
  }
  ok(comecou(), `o progresso está no arquivo: ${Object.keys(dados()).join(', ')}`);
  await j.foto('4_comeco');
  semErro(j);
  await j.el.close();
}
if (!so || so === 'volta') {
  planta({ ...LEVE, 'mdd-slot': '1', 'mdd-slot1-progress': JSON.stringify({ flags: ['intro'] }) });
  const j = await abre();
  await j.bt('Novo jogo').waitFor({ timeout: 150000 });
  ok(true, 'reaberto com o salvo: não pergunta o idioma outra vez');
  await j.p.waitForTimeout(1500);
  await j.foto('6_reaberto');
  semErro(j);
  const fechou = j.el.waitForEvent('close', { timeout: 20000 }).then(() => true, () => false);
  await j.bt('Sair do jogo').click();
  ok(await fechou, '«Sair do jogo» fecha tudo');
}
// a resolução (pede uma tela de 1920 × 1080 com um gerenciador de janelas, senão a tela cheia não cresce:
// `xvfb-run -a -s "-screen 0 1920x1080x24" bash -c 'openbox & sleep 1; node tools/instalado_teste.mjs --so resolucao'`)
if (so === 'resolucao') {
  planta(LEVE);
  let j = await abre();
  await j.bt('Novo jogo').waitFor({ timeout: 150000 });
  await j.p.waitForTimeout(1200);
  const vale = () => j.p.locator('.reso-v').filter({ hasText: '×' }).innerText();
  const abreGraf = async () => (await j.bt('Configurações').click(), await j.p.waitForTimeout(500), await j.p.getByRole('tab', { name: 'Gráficos' }).click(), await j.p.waitForTimeout(700));
  const medida = () => j.p.evaluate(() => ({ w: innerWidth, h: innerHeight, d: +devicePixelRatio.toFixed(3), c: document.querySelector('.stage canvas').height }));
  const inteiro = (m) => Math.abs((m.h * m.d) / m.c - Math.round((m.h * m.d) / m.c)) < 0.06;
  const seta = (n) => j.p.locator('.reso .adj-b.' + n).click();
  await abreGraf();
  ok((await vale()) === '1920 × 1080', `tela cheia: começa na do monitor (${await vale()})`);
  let m = await medida();
  ok(inteiro(m), `um pixel do jogo = ${((m.h * m.d) / m.c).toFixed(2)} pontos do monitor`);
  await j.foto('r1_cheia');
  await seta('l');
  ok((await vale()) === '1600 × 900' && (await medida()).w === 1920 && (await j.bt('Aplicar').count()) === 1, 'a seta só escolhe; nada muda antes do «Aplicar»');
  await seta('l');
  await seta('l');
  await j.foto('r2_escolhendo');
  await j.bt('Aplicar').click();
  await j.p.waitForTimeout(1200);
  m = await medida();
  ok(m.w === 1280 && m.h === 720, `aplicada: a página passa a ${m.w} × ${m.h}, na tela inteira`);
  ok(inteiro(m), `e o pixel do jogo continua inteiro (${((m.h * m.d) / m.c).toFixed(2)})`);
  ok((await vale()) === '1280 × 720' && !(await j.bt('Aplicar').count()), 'as Configurações mostram a nova, sem «Aplicar»');
  await j.foto('r3_720');
  await janela(j, 'F11');
  await j.p.waitForTimeout(2000);
  m = await medida();
  ok(m.d === 1, `na janela, sem aumento (${m.w} × ${m.h}); mostra ${await vale()}`);
  await seta('r');
  const quer = await vale();
  await j.bt('Aplicar').click();
  await j.p.waitForTimeout(1500);
  m = await medida();
  ok(`${m.w} × ${m.h}` === quer && (await vale()) === quer, `a janela fica com ${quer} (${m.w} × ${m.h})`);
  await j.foto('r4_janela');
  await j.p.waitForTimeout(700);
  await j.el.close();
  j = await abre();
  await j.bt('Novo jogo').waitFor({ timeout: 150000 });
  m = await medida();
  ok(`${m.w} × ${m.h}` === quer, `reaberto: a janela volta com ${m.w} × ${m.h}`);
  await janela(j, 'F11');
  await j.p.waitForTimeout(2000);
  m = await medida();
  ok(m.w === 1280, `e a tela cheia, com ${m.w} × ${m.h}`);
  semErro(j);
  await j.el.close();
}
if ((!so && !DEMO) || so === 'fim') {
  // um salvo do fim do jogo: a montagem do instalado tira as salas de teste, e não pode ter tirado nenhuma de verdade
  const v7 = readFileSync(path.resolve(import.meta.dirname, 'verify_c7_jogo.mjs'), 'utf8');
  const marcos = [...v7.match(/const MARCOS = \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  planta({
    ...LEVE,
    'mdd-slot': '1',
    'mdd-slot1-meta': JSON.stringify({ room: 0, roomName: 'Sala 1 · A Parede Lisa', x: 0, z: -3, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: 0, time: 100, chapter: 7, duro: true, done: [], metade: 1, fora: [], face: 6, at: 1 }),
    'mdd-slot1-progress': JSON.stringify({ flags: Object.fromEntries(marcos.map((m) => [m, true])), burned: {} }),
    'mdd-slot1-diary': JSON.stringify({ gems: [], rooms: ['Sala 1 · A Parede Lisa'], strokes: [], stamps: [], pages: ['p23'] }),
  });
  const j = await abre();
  await j.bt('Continuar').waitFor({ timeout: 150000 });
  ok(true, 'a tela inicial oferece «Continuar»');
  await j.p.waitForTimeout(1500);
  await j.bt('Continuar').click();
  ok(await j.p.waitForFunction(() => !document.body.innerText.includes('Configurações'), null, { timeout: 60000 }).then(() => true, () => false), 'entra no jogo salvo');
  const meta = () => JSON.parse(dados()['mdd-slot1-meta'] ?? '{}');
  await j.p.waitForFunction(() => !!document.querySelector('.facechip'), null, { timeout: 60000 }).catch(() => {});
  await j.p.waitForTimeout(3000);
  await j.foto('7_fim');
  semErro(j);
  const antes = meta().time;
  // o X da janela, no meio do jogo: o que ainda não foi gravado vai para o arquivo
  const fechou = j.el.waitForEvent('close', { timeout: 20000 }).then(() => true, () => false);
  await j.el.evaluate(({ BrowserWindow }) => setTimeout(() => BrowserWindow.getAllWindows()[0].close(), 50));
  ok(await fechou, 'fecha no X');
  ok(meta().time > antes && meta().chapter === 7, `e o jogo ficou gravado: ${meta().roomName}, ${antes} → ${meta().time} s`);
}
// (só com `--so ate`, e a mesma montagem do playtest) um salvo da última sala do capítulo 2: ela existe, e o jogo grava
if (so === 'ate') {
  planta({
    ...LEVE,
    'mdd-slot': '1',
    'mdd-slot1-meta': JSON.stringify({ room: 42, roomName: 'Sala 43 · A Balança Grande', x: 0, z: -3, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: 0, time: 100, chapter: 2, duro: true, done: [], metade: 0, fora: [], face: 1, at: 1 }),
    'mdd-slot1-progress': JSON.stringify({ flags: Object.fromEntries(['intro', 'caiu', 'dado', 'caderno', 'cap1', 'peso', 'eco', 'giz'].map((m) => [m, true])), burned: {} }),
    'mdd-slot1-diary': JSON.stringify({ gems: [], rooms: ['Sala 43 · A Balança Grande'], strokes: [], stamps: [], pages: [] }),
  });
  const j = await abre();
  await j.bt('Continuar').waitFor({ timeout: 150000 });
  await j.p.waitForTimeout(1500);
  await j.bt('Continuar').click();
  ok(await j.p.waitForFunction(() => !!document.querySelector('.facechip'), null, { timeout: 80000 }).then(() => true, () => false), 'entra na última sala do capítulo 2');
  await j.p.waitForTimeout(3000);
  await j.foto('ate');
  semErro(j);
  const fechou = j.el.waitForEvent('close', { timeout: 20000 }).then(() => true, () => false);
  await j.el.evaluate(({ BrowserWindow }) => setTimeout(() => BrowserWindow.getAllWindows()[0].close(), 50));
  ok(await fechou, 'fecha no X');
  const m = JSON.parse(dados()['mdd-slot1-meta'] ?? '{}');
  ok(m.time > 100 && /A Balança Grande/.test(m.roomName), `e ficou gravado: ${m.roomName}, ${m.time} s`);
}
// (só com `--so relato`, e a montagem de `node instalavel/monta.mjs --playtest --so-jogo`) o jogador relata um problema, e ele chega ao canal
if (so === 'relato') {
  const { createServer } = await import('node:http');
  const veio = [];
  const srv = createServer(async (q, r) => {
    const f = await new Request('http://x/', { method: 'POST', headers: q.headers, body: q, duplex: 'half' }).formData();
    veio.push({ j: JSON.parse(f.get('payload_json')), foto: f.get('files[0]') && Buffer.from(await f.get('files[0]').arrayBuffer()) });
    r.writeHead(204).end();
  });
  await new Promise((f) => srv.listen(0, '127.0.0.1', f));
  canal = `http://127.0.0.1:${srv.address().port}/`;
  planta({
    'mdd-config-v1': JSON.stringify({ lang: LINGUA, langChosen: true, quality: 'baixa', shadows: 'desligadas', fullscreen: true }),
    'mdd-slot': '1',
    'mdd-slot1-meta': JSON.stringify({ room: 2, roomName: 'Sala 3 · A Lousa', x: 0, z: 3, feet: 0, yaw: 0, solvedHere: false, bonus: [], gems: 0, time: 700, chapter: 1, duro: true, done: [], metade: 0, fora: [], face: 1, at: 1 }),
    'mdd-slot1-progress': JSON.stringify({ flags: { intro: true, caiu: true, dado: true, caderno: true }, burned: {} }),
  });
  const j = await abre();
  const t = { pt: ['Continuar', 'Relatar um problema', 'Enviar', 'Relato enviado'], en: ['Continue', 'Report a problem', 'Send', 'Report sent'], es: ['Continuar', 'Informar de un problema', 'Enviar', 'Informe enviado'] }[LINGUA];
  await j.bt(t[0]).waitFor({ timeout: 150000 });
  await j.p.waitForTimeout(1500);
  await j.foto('r0_inicial');
  await j.bt(t[0]).click();
  await j.p.waitForFunction(() => !!document.querySelector('.facechip'), null, { timeout: 60000 }).catch(() => {});
  await j.p.waitForTimeout(5000);
  await j.p.keyboard.press('Escape');
  await j.bt(t[1]).waitFor({ timeout: 20000 });
  await j.foto('r1_pausa');
  await j.bt(t[1]).click();
  await j.p.waitForSelector('.relato textarea');
  ok(await j.bt(t[2]).isDisabled(), 'sem texto, não há o que enviar');
  const frase = 'A lousa WASD não acendeu (jJ, g, m, 1-6).';
  await j.p.keyboard.type(frase);
  ok((await j.p.inputValue('.relato textarea')) === frase, 'o texto sai como foi escrito, sem o jogo pegar as teclas');
  ok(await j.p.waitForSelector('.relato-foto img', { timeout: 20000 }).then(() => true, () => false), 'com a foto da tela');
  await j.p.waitForTimeout(600);
  await j.foto('r2_escrito');
  await j.bt(t[2]).click();
  ok(await j.p.waitForFunction((x) => document.querySelector('.relato')?.innerText.includes(x), t[3], { timeout: 20000 }).then(() => true, () => false), 'o jogador vê que foi enviado');
  await j.foto('r3_enviado');
  semErro(j); // (antes do pedido barrado de propósito, ali embaixo)
  const e = veio[0]?.j.embeds[0];
  const sala = JSON.parse(dados()['mdd-slot1-meta'] ?? '{}').roomName; // (a pausa salva: é onde o jogador está)
  ok(e?.description === frase && sala && e.fields[0].value.startsWith(sala) && e.fields[0].value.includes('cap. 1'), `chegou ao canal: ${e?.fields.map((f) => f.name + ' = ' + f.value).join(' | ')}`);
  ok(veio[0]?.foto?.length > 5000, `a foto chegou (${Math.round((veio[0]?.foto?.length ?? 0) / 1000)} KB)`);
  if (fotos && veio[0]?.foto) writeFileSync(path.join(fotos, 'r4_foto_que_chega.jpg'), veio[0].foto);
  ok((await j.p.evaluate((u) => fetch(u).then(() => 'foi', () => 'barrado'), canal)) === 'barrado' && (await j.p.evaluate(() => fetch('jogo://app/correio.json').then((r) => r.status))) === 404, 'a página continua sem internet e não alcança o endereço do canal');
  await j.el.close();
  srv.close();
}
console.log(erros ? `${erros} FALHA(S)` : 'TUDO CERTO');
process.exit(erros ? 1 : 0);
