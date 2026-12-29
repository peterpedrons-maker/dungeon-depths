// O JOGO INSTALÁVEL (docs/STEAM.md §3): a janela do Electron. Serve o jogo montado (`dist-steam`, copiado para `jogo/`) por um endereço interno, sem
// internet; guarda o salvamento num arquivo (o Steam Cloud sincroniza a pasta); passa as conquistas para a Steam. Sem ferramentas de desenvolvedor.
const { app, BrowserWindow, Menu, ipcMain, net, protocol, session, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { abre } = require('./salvos.cjs');

const JOGO = path.join(__dirname, 'jogo');
const APP_ID = Number(process.env.SENTENCA_APPID) || require('./package.json').steamAppId || 0; // (0: ainda sem número na Steam)

protocol.registerSchemesAsPrivileged([{ scheme: 'jogo', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu'); // (notebook com duas placas de vídeo: a mais forte)
if (!app.requestSingleInstanceLock()) app.quit();

let steam = null;
if (APP_ID)
  try {
    const sw = require('steamworks.js');
    if (sw.restartAppIfNecessary(APP_ID)) app.exit(0); // (aberto pelo arquivo: a Steam o abre de novo, com a conta de quem joga)
    steam = sw.init(APP_ID);
    sw.electronEnableSteamOverlay();
  } catch {
    steam = null; // sem a Steam aberta, o jogo roda igual (as conquistas ficam no salvamento e vão na próxima vez)
  }

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const salvos = abre(path.join(app.getPath('userData'), 'salvos'));
  // o jogo só lê os arquivos dele: nada vem de fora, e um caminho para fora da pasta não passa
  protocol.handle('jogo', (req) => {
    const u = new URL(req.url);
    const p = path.normalize(path.join(JOGO, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
    if (u.host !== 'app' || !p.startsWith(JOGO + path.sep) || !fs.existsSync(p)) return new Response('', { status: 404 });
    return net.fetch(pathToFileURL(p).toString(), { headers: req.headers });
  });
  session.defaultSession.webRequest.onBeforeRequest((d, ok) => ok({ cancel: !/^(jogo|blob|data|file|devtools):/.test(d.url) }));
  session.defaultSession.setPermissionRequestHandler((_w, p, ok) => ok(p === 'pointerLock' || p === 'fullscreen'));

  const w = new BrowserWindow({
    width: 1280,
    height: 720,
    minWidth: 960,
    minHeight: 540,
    fullscreen: salvos.telaCheia(),
    backgroundColor: '#06060a',
    title: 'SENTENÇA',
    icon: path.join(__dirname, 'icone.png'),
    show: false,
    webPreferences: { preload: path.join(__dirname, 'ponte.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, devTools: false, backgroundThrottling: false, spellcheck: false },
  });
  w.once('ready-to-show', () => w.show());
  w.webContents.setWindowOpenHandler(({ url }) => (/^https:\/\//.test(url) && shell.openExternal(url), { action: 'deny' }));
  w.webContents.on('will-navigate', (e) => !e.url.startsWith('jogo://app/') && e.preventDefault());
  w.webContents.on('page-title-updated', (e) => e.preventDefault());

  ipcMain.on('salvos:tudo', (e) => (e.returnValue = salvos.tudo()));
  ipcMain.on('salvos:grava', (_e, k, v) => salvos.grava(String(k), v === null ? null : String(v)));
  ipcMain.on('salvos:agora', (e) => ((e.returnValue = true), salvos.agora()));
  ipcMain.on('conquista', (_e, id) => {
    if (steam && /^S\d\d$/.test(id) && !steam.achievement.isActivated(id)) steam.achievement.activate(id);
  });
  ipcMain.on('tela', (_e, cheia) => (w.setFullScreen(!!cheia), salvos.telaCheia(!!cheia)));
  ipcMain.on('tela:qual', (e) => (e.returnValue = w.isFullScreen()));
  for (const ev of ['enter-full-screen', 'leave-full-screen']) w.on(ev, () => w.webContents.send('tela', w.isFullScreen()));
  ipcMain.on('sair', () => app.quit());
  app.on('second-instance', () => (w.isMinimized() && w.restore(), w.focus()));
  app.on('before-quit', () => salvos.agora());
  app.on('window-all-closed', () => app.quit());
  w.loadURL('jogo://app/');
});
