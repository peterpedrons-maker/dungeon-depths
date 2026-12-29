// A PONTE entre o jogo e o computador: só estas funções, nada mais do Node chega ao jogo
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('steamConquista', (id) => ipcRenderer.send('conquista', String(id)));
contextBridge.exposeInMainWorld('instalado', {
  salvos: () => ipcRenderer.sendSync('salvos:tudo'),
  grava: (k, v) => ipcRenderer.send('salvos:grava', k, v),
  gravaAgora: () => ipcRenderer.sendSync('salvos:agora'),
  tela: (cheia) => ipcRenderer.send('tela', !!cheia),
  telaCheia: () => ipcRenderer.sendSync('tela:qual'),
  aoMudarTela: (f) => ipcRenderer.on('tela', (_e, c) => f(c)),
  sair: () => ipcRenderer.send('sair'),
});
