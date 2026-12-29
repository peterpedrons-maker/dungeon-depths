// O JOGO INSTALADO, ABERTO DE VERDADE (pede `node instalavel/monta.mjs --so-jogo` antes, e uma tela: `xvfb-run -a node tools/instalado_teste.mjs --so janela|jogo|volta|fim`).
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
let erros = 0;
const t0 = Date.now();
const ok = (c, t) => (console.log(`${c ? '✓' : '✗'} ${((Date.now() - t0) / 1000).toFixed(0)}s ${t}`), c || erros++);
const pasta = process.argv.includes('--pasta') ? process.argv[process.argv.indexOf('--pasta') + 1] : mkdtempSync(path.join(tmpdir(), 'sentenca-'));
const ARQ = path.join(pasta, 'salvos/sentenca.json');
const abre = async () => {
  const el = await _electron.launch({
    executablePath: path.join(AQUI, 'node_modules/electron/dist/electron'),
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--lang=pt-BR', path.join(AQUI, 'fora/app')],
    env: { ...process.env, SENTENCA_PASTA: pasta },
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

const so = process.argv.includes('--so') ? process.argv[process.argv.indexOf('--so') + 1] : '';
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
  await j.bt('Português').waitFor({ timeout: 90000 });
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
  await j.bt('Novo jogo').waitFor({ timeout: 90000 });
  ok(await j.bt('Sair do jogo').isVisible(), 'a tela inicial, com o «Sair do jogo»');
  ok(await j.p.evaluate(() => !document.body.innerText.includes('Instalar')), 'sem convite para instalar');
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
  await j.bt('Novo jogo').waitFor({ timeout: 90000 });
  ok(true, 'reaberto com o salvo: não pergunta o idioma outra vez');
  await j.p.waitForTimeout(1500);
  await j.foto('6_reaberto');
  semErro(j);
  const fechou = j.el.waitForEvent('close', { timeout: 20000 }).then(() => true, () => false);
  await j.bt('Sair do jogo').click();
  ok(await fechou, '«Sair do jogo» fecha tudo');
}
if (!so || so === 'fim') {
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
  await j.bt('Continuar').waitFor({ timeout: 90000 });
  ok(true, 'a tela inicial oferece «Continuar»');
  await j.p.waitForTimeout(1500);
  await j.bt('Continuar').click();
  ok(await j.p.waitForFunction(() => !document.body.innerText.includes('Configurações'), null, { timeout: 60000 }).then(() => true, () => false), 'entra no jogo salvo');
  const meta = () => JSON.parse(dados()['mdd-slot1-meta'] ?? '{}');
  await j.p.waitForFunction(() => !!document.querySelector('.power, .face-now, [class*=power]'), null, { timeout: 60000 }).catch(() => {});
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
console.log(erros ? `${erros} FALHA(S)` : 'TUDO CERTO');
process.exit(erros ? 1 : 0);
