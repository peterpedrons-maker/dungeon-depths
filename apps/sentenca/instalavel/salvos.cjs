// O SALVAMENTO EM ARQUIVO (docs/STEAM.md §3.2): tudo o que o jogo guarda, num arquivo só, `sentenca.json`. Grava primeiro num arquivo ao lado e só então
// troca (a luz que cai no meio não estraga o salvo) e mantém a cópia anterior, lida se a principal não abrir.
const fs = require('node:fs');
const path = require('node:path');

exports.abre = (pasta, espera = 400, avisa = () => {}) => {
  fs.mkdirSync(pasta, { recursive: true });
  const A = path.join(pasta, 'sentenca.json');
  const B = path.join(pasta, 'sentenca.anterior.json');
  const TELA = path.join(path.dirname(pasta), 'janela.json'); // (é deste computador, não vai para a nuvem)
  const le = (f) => {
    try {
      const j = JSON.parse(fs.readFileSync(f, 'utf8'));
      return j && typeof j.dados === 'object' && j.dados ? j.dados : null;
    } catch {
      return null;
    }
  };
  const boa = le(A);
  const dados = boa ?? le(B) ?? {};
  let relogio = null;
  let mudou = false;
  let falhou = false;
  let inteira = !!boa; // (só uma principal que abriu vira a cópia: uma estragada não apaga a boa)
  const agora = () => {
    clearTimeout(relogio);
    relogio = null;
    if (!mudou) return;
    try {
      const novo = A + '.novo';
      const fd = fs.openSync(novo, 'w');
      fs.writeSync(fd, JSON.stringify({ versao: 1, dados }));
      fs.fsyncSync(fd);
      fs.closeSync(fd);
      if (inteira && fs.existsSync(A)) fs.copyFileSync(A, B);
      fs.renameSync(novo, A);
      mudou = false;
      inteira = true;
      if (falhou) avisa((falhou = false));
    } catch {
      if (!falhou) avisa((falhou = true)); // (o jogo mostra o aviso na tela até dar certo)
      relogio = setTimeout(agora, 5000); // (disco cheio ou arquivo preso: tenta de novo, sem parar o jogo)
    }
  };
  return {
    tudo: () => ({ ...dados }),
    grava(k, v) {
      if (v === null) delete dados[k];
      else dados[k] = v;
      mudou = true;
      relogio ??= setTimeout(agora, espera);
    },
    agora,
    // a janela deste computador: { cheia, janela: [l, a], res: [l, a] } (a resolução da janela e a da tela cheia)
    janela(muda) {
      let j = {};
      try {
        j = JSON.parse(fs.readFileSync(TELA, 'utf8')) || {};
      } catch {
        /* a primeira vez */
      }
      const par = (v) => (Array.isArray(v) && v.length === 2 && v.every((n) => Number.isFinite(n) && n >= 320 && n <= 16384) ? v : null);
      j = { cheia: j.cheia !== false, janela: par(j.janela), res: par(j.res), ...muda };
      if (muda)
        try {
          fs.writeFileSync(TELA, JSON.stringify(j));
        } catch {
          /* fica como estava */
        }
      return j;
    },
  };
};
