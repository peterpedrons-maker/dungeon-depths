// A ABERTURA SEGURA (Pedro, 16/12: «o jogo travou na primeira tela, precisando apagar o save»). Cada abertura marca no aparelho que começou;
// depois de 20 s jogando (ou na tela inicial pronta), a marca sai. Se a página abrir e a marca ainda estiver lá, a abertura anterior não
// terminou (travou, fechou sozinha, o celular ficou sem memória): esta abre em MODO SEGURO, sem precisar apagar nada:
//  - qualidade baixa e sem sombras SÓ nesta vez (nada é gravado nas configurações);
//  - (até 16/12 também abria a tela inicial em vez de entrar direto no jogo; saiu: um jogador da demo ficava preso voltando ao menu
//    toda vez que o jogo recarregava para entrar. App.tsx `PLAY_NOW`; a escolha na tela inicial também tira a marca antes de recarregar);
//  - um relatório 'congelou' vai para o ?admin, com quantas aberturas seguidas falharam.
// Os testes (?lab, ?vitrine, ?bench, ?admin, ?ir) não entram na conta.
const K = 'mdd-bootguard';
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
const TEST = ['lab', 'vitrine', 'bench', 'admin', 'ir'].some((k) => Q.has(k)) || Q.get('seguro') === '0';
let fails = 0;
if (!TEST) {
  try {
    const j = JSON.parse(localStorage.getItem(K) ?? 'null') as { n?: number; t?: number } | null;
    if (j && typeof j.t === 'number' && Date.now() - j.t < 30 * 60e3) fails = (j.n ?? 0) + 1;
    localStorage.setItem(K, JSON.stringify({ n: fails, t: Date.now() }));
  } catch {
    /* sem armazenamento: sem modo seguro */
  }
}
let done = TEST;
export const bootGuard = {
  // a abertura anterior não terminou (ou ?seguro=1, para testar)
  safe: Q.get('seguro') === '1' || fails >= 1,
  fails,
  // a abertura terminou bem: a marca sai
  ok() {
    if (done) return;
    done = true;
    try {
      localStorage.removeItem(K);
    } catch {
      /* ok */
    }
  },
};
