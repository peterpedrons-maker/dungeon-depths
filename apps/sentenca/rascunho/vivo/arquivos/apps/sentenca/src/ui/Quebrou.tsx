import { Component, type ReactNode } from 'react';
import { reports } from '../story/relatorios';
import { T, tx } from '../i18n';

// QUANDO UM PEDAÇO DA TELA QUEBRA (28/12): sem isto, um erro ao desenhar a interface (ou um arquivo do jogo que não chega: sem rede, ou uma versão nova
// publicada com a aba aberta) apagava tudo. `fim`: o pedaço some e o jogo segue como se tivesse acabado (um filme); sem ele, o aviso com o botão de recarregar
const Q = {
  t: T('O jogo tropeçou.', 'The game stumbled.', 'El juego tropezó.'),
  s: T('O que você fez está guardado. Recarregue para continuar.', 'Your progress is saved. Reload to continue.', 'Tu progreso está guardado. Recarga para continuar.'),
  b: T('Recarregar', 'Reload', 'Recargar'),
};
export class Quebrou extends Component<{ children: ReactNode; fim?: () => void; onde: string }, { mal: boolean }> {
  state = { mal: false };
  static getDerivedStateFromError() {
    return { mal: true };
  }
  componentDidCatch(e: Error) {
    console.error('[sentença] a tela quebrou:', this.props.onde, e); // i18n-ok
    reports.error(e, `tela: ${this.props.onde}`); // i18n-ok
    this.props.fim?.();
  }
  render() {
    if (!this.state.mal) return this.props.children;
    if (this.props.fim) return null;
    return (
      <div className="quebrou">
        <b>{tx(Q.t)}</b>
        <span>{tx(Q.s)}</span>
        <button onClick={() => location.reload()}>{tx(Q.b)}</button>
      </div>
    );
  }
}
