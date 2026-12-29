// A PONTE entre o jogo e o computador: só estas funções, nada mais do Node chega ao jogo
const { contextBridge, ipcRenderer } = require('electron');
// (sem a Steam aberta, esta não existe: o jogo mostra os avisos dele)
if (ipcRenderer.sendSync('steam:tem')) contextBridge.exposeInMainWorld('steamConquista', (id) => ipcRenderer.send('conquista', String(id)));
contextBridge.exposeInMainWorld('instalado', {
  salvos: () => ipcRenderer.sendSync('salvos:tudo'),
  grava: (k, v) => ipcRenderer.send('salvos:grava', k, v),
  gravaAgora: () => ipcRenderer.sendSync('salvos:agora'),
  tela: (cheia) => ipcRenderer.send('tela', !!cheia),
  telaCheia: () => ipcRenderer.sendSync('tela:qual'),
  resolucao: () => ipcRenderer.sendSync('resolucao'),
  poeResolucao: (l, a) => ipcRenderer.send('resolucao:poe', Number(l), Number(a)),
  aoMudarTela: (f) => ipcRenderer.on('tela', (_e, c) => f(c)),
  relata: (r) => ipcRenderer.invoke('relato', r),
  aoFalhar: (f) => ipcRenderer.on('salvos:falha', (_e, sim) => f(!!sim)),
  temLoja: () => ipcRenderer.sendSync('loja:tem'),
  loja: () => ipcRenderer.send('loja'),
  idioma: () => ipcRenderer.sendSync('idioma'),
  sair: () => ipcRenderer.send('sair'),
});
