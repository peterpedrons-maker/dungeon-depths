// O JOGO INSTALÁVEL (docs/STEAM.md §3): a janela do Electron. Serve o jogo (o `jogo.dat`, feito pelo `monta.mjs`) por um endereço interno, sem
// internet; guarda o salvamento num arquivo (o Steam Cloud sincroniza a pasta); passa as conquistas para a Steam. Sem ferramentas de desenvolvedor.
const { app, BrowserWindow, dialog, Menu, ipcMain, powerSaveBlocker, protocol, screen, session, shell } = require('electron');
const path = require('node:path');
const cofre = require('./cofre.cjs');
const { abre } = require('./salvos.cjs');
const resolucao = require('./resolucao.cjs');

// (`jogo.dat` fica ao lado do programa, fora do `app.asar`; nos testes, na pasta de cima)
const JOGO = app.isPackaged ? path.join(process.resourcesPath, 'jogo.dat') : path.join(__dirname, '../jogo.dat');
const PK = require('./package.json');
const APP_ID = Number(process.env.SENTENCA_APPID) || PK.steamAppId || 0; // (0: ainda sem número na Steam)

protocol.registerSchemesAsPrivileged([{ scheme: 'jogo', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, codeCache: true } }]);
// (nada de abrir as ferramentas de desenvolvedor pela linha de comando no jogo de quem joga)
if (app.isPackaged) for (const s of ['remote-debugging-port', 'remote-debugging-pipe', 'remote-debugging-address']) app.commandLine.removeSwitch(s);
for (const k of ['disable-background-networking', 'disable-component-update', 'disable-domain-reliability', 'no-pings']) app.commandLine.appendSwitch(k); // (o navegador por baixo não procura nada na internet)
// nenhum endereço existe para esta janela: nem o que o próprio Electron baixa sozinho sai (a Steam tem a rede dela, por fora)
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
app.commandLine.appendSwitch('no-proxy-server');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('force_high_performance_gpu'); // (notebook com duas placas de vídeo: a mais forte)
// (a pasta dos salvos, sem cedilha: é o caminho que a Steam Cloud sincroniza)
app.setPath('userData', process.env.SENTENCA_PASTA && !app.isPackaged ? process.env.SENTENCA_PASTA : path.join(app.getPath('appData'), PK.pasta || 'Sentenca'));
if (!app.requestSingleInstanceLock()) app.exit(0);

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
// o playtest só abre pela Steam, na conta de quem foi convidado: uma pasta copiada não roda
const convidado = () => {
  try {
    return !!steam?.apps.isSubscribedApp(APP_ID);
  } catch {
    return false;
  }
};

app.whenReady().then(() => {
  if (PK.playtest && APP_ID && !convidado()) {
    dialog.showErrorBox('SENTENÇA', 'Este teste abre pela Steam, na conta que foi convidada.\n\nThis test runs through Steam, on the invited account.\n\nEsta prueba se abre desde Steam, con la cuenta invitada.');
    return app.exit(0);
  }
  let jogo;
  try {
    jogo = cofre.abre(JOGO);
  } catch {
    dialog.showErrorBox('SENTENÇA', 'Os arquivos do jogo estão incompletos. Na Steam: Propriedades → Arquivos instalados → Verificar integridade.\n\nThe game files are incomplete. On Steam: Properties → Installed Files → Verify integrity.\n\nLos archivos del juego están incompletos. En Steam: Propiedades → Archivos instalados → Verificar integridad.');
    return app.exit(1);
  }
  Menu.setApplicationMenu(null);
  const salvos = abre(path.join(app.getPath('userData'), 'salvos'), 400, (sim) => BrowserWindow.getAllWindows().forEach((j) => j.webContents.send('salvos:falha', sim)));
  // o jogo só lê o que está no cofre: nada vem de fora
  protocol.handle('jogo', (req) => {
    const u = new URL(req.url);
    const r = u.host === 'app' && u.pathname !== '/correio.json' ? jogo.le(u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1))) : null;
    if (!r) return new Response('', { status: 404 });
    return new Response(r.dados, { headers: { 'content-type': r.tipo, 'content-length': String(r.dados.length), 'cache-control': 'no-cache' } });
  });
  session.defaultSession.setSpellCheckerEnabled(false); // (senão o Electron baixa um dicionário por conta própria)
  session.defaultSession.webRequest.onBeforeRequest((d, ok) => ok({ cancel: !/^(jogo|blob|data|file|devtools):/.test(d.url) }));
  session.defaultSession.setPermissionRequestHandler((_w, p, ok) => ok(p === 'pointerLock' || p === 'fullscreen' || p === 'screen-wake-lock'));

  // o tamanho da janela: o escolhido, se cabe neste monitor; senão, 1280 × 720
  const tamanho = () => {
    const d = screen.getPrimaryDisplay();
    const [l, a] = salvos.janela().janela ?? [1280 * d.scaleFactor, 720 * d.scaleFactor];
    const cabe = l / d.scaleFactor <= d.workArea.width && a / d.scaleFactor <= d.workArea.height;
    return cabe ? { width: Math.round(l / d.scaleFactor), height: Math.round(a / d.scaleFactor) } : { width: 1280, height: 720 };
  };
  const w = new BrowserWindow({
    ...tamanho(),
    useContentSize: true,
    minWidth: 960,
    minHeight: 540,
    fullscreen: salvos.janela().cheia,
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
  ipcMain.on('steam:tem', (e) => (e.returnValue = !!steam));
  ipcMain.on('idioma', (e) => {
    try {
      e.returnValue = steam?.apps.currentGameLanguage() ?? '';
    } catch {
      e.returnValue = '';
    }
  });
  ipcMain.on('conquista', (_e, id) => {
    if (steam && /^S\d\d$/.test(id) && !steam.achievement.isActivated(id)) steam.achievement.activate(id);
  });
  // (só na demo) a página do jogo completo na Steam. No Windows, pelo programa da Steam (abre sempre); no Linux e no Steam Deck, por cima do jogo
  const LOJA = (!app.isPackaged && Number(process.env.SENTENCA_LOJA)) || Number(PK.loja) || 0;
  ipcMain.on('loja:tem', (e) => (e.returnValue = LOJA > 0));
  ipcMain.on('loja', () => {
    if (!LOJA) return;
    if (steam && process.platform === 'linux')
      try {
        return steam.overlay.activateToStore(LOJA, 0);
      } catch {
        /* sem a janela da Steam por cima: pelo programa dela */
      }
    shell.openExternal(steam ? `steam://store/${LOJA}` : `https://store.steampowered.com/app/${LOJA}/`).catch(() => {});
  });
  ipcMain.on('tela', (_e, cheia) => w.setFullScreen(!!cheia));
  ipcMain.on('tela:qual', (e) => (e.returnValue = w.isFullScreen()));
  // a resolução (resolucao.cjs): a da tela cheia é o aumento da página; a da janela, o tamanho dela
  const monitor = () => screen.getDisplayMatching(w.getBounds());
  const ajusta = () => {
    if (w.isDestroyed()) return;
    const z = resolucao.zoom(monitor(), w.isFullScreen(), salvos.janela().res);
    if (Math.abs(w.webContents.getZoomFactor() - z) > 0.001) w.webContents.setZoomFactor(z);
  };
  ipcMain.on('resolucao', (e) => {
    const [d, cheia] = [monitor(), w.isFullScreen()];
    const lista = resolucao.lista(d, cheia);
    const [l, a] = w.getContentSize();
    const res = salvos.janela().res;
    const atual = !cheia ? [Math.round(l * d.scaleFactor), Math.round(a * d.scaleFactor)] : (lista.find((r) => res && r[0] === res[0] && r[1] === res[1]) ?? resolucao.pontos(d));
    e.returnValue = { lista, atual };
  });
  ipcMain.on('resolucao:poe', (_e, l, a) => {
    const [d, cheia] = [monitor(), w.isFullScreen()];
    const r = resolucao.lista(d, cheia).find((x) => x[0] === l && x[1] === a);
    if (!r) return;
    if (cheia) {
      salvos.janela({ res: r });
      return ajusta();
    }
    if (w.isMaximized()) w.unmaximize();
    w.setContentSize(Math.round(l / d.scaleFactor), Math.round(a / d.scaleFactor));
    w.center();
  });
  // (arrastar a borda também vale: a janela abre como ficou)
  let anota = null;
  w.on('resize', () => {
    clearTimeout(anota);
    anota = setTimeout(() => {
      if (w.isDestroyed() || w.isFullScreen() || w.isMaximized() || w.isMinimized()) return;
      const [l, a] = w.getContentSize();
      const f = monitor().scaleFactor;
      salvos.janela({ janela: [Math.round(l * f), Math.round(a * f)] });
    }, 500);
  });
  w.on('moved', ajusta);
  screen.on('display-metrics-changed', ajusta);
  w.webContents.on('dom-ready', ajusta);
  // (só no playtest) «Relatar um problema»: o endereço do canal vai dentro do cofre, e só o correio.cjs fala com ele
  if (PK.playtest) {
    const url = (!app.isPackaged && process.env.SENTENCA_CORREIO) || JSON.parse(jogo.le('correio.json')?.dados.toString('utf8') ?? '{}').url || '';
    const correio = require('./correio.cjs').abre({ pasta: app.getPath('userData'), url });
    ipcMain.handle('relato', (_e, r) => correio.poe(r));
  }
  let saindo = false;
  w.on('close', () => (saindo = true));
  for (const [ev, cheia] of [['enter-full-screen', true], ['leave-full-screen', false]])
    w.on(ev, () => {
      if (saindo) return;
      salvos.janela({ cheia });
      ajusta();
      w.webContents.send('tela', cheia);
    });
  // F11 ou Alt+Enter: tela cheia ou janela (o jogo é avisado pelo «tela» e guarda a escolha)
  w.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown' || k.isAutoRepeat || !(k.key === 'F11' || (k.key === 'Enter' && k.alt))) return;
    e.preventDefault();
    w.setFullScreen(!w.isFullScreen());
  });
  // a parte do desenho caiu (placa de vídeo, memória): o jogo volta sozinho à tela inicial, com tudo salvo; se cair sem parar, fecha
  let quedas = [];
  w.webContents.on('render-process-gone', (_e, d) => {
    if (d.reason === 'clean-exit') return;
    quedas = [...quedas.filter((t) => Date.now() - t < 120000), Date.now()];
    if (quedas.length > 3) return app.quit();
    w.loadURL('jogo://app/');
  });
  powerSaveBlocker.start('prevent-display-sleep'); // (com o controle na mão, o computador acha que ninguém está ali)
  ipcMain.on('sair', () => app.quit());
  app.on('second-instance', () => (w.isMinimized() && w.restore(), w.focus()));
  app.on('before-quit', () => salvos.agora());
  app.on('will-quit', () => salvos.agora());
  app.on('window-all-closed', () => app.quit());
  w.loadURL('jogo://app/');
});
