import { useEffect } from 'react';

// A moldura: o palco (o mundo ou a luta) e o painel com uma frase e os botões. O jogo mora em inicio.js e mundo.js.
let ligado = false; // o motor liga uma vez só
export default function App() {
  useEffect(() => {
    if (ligado) return;
    ligado = true;
    void import('./inicio.js');
  }, []);
  return (
    <main>
      <div id="palco">
        <canvas id="tela" width={480} height={300} tabIndex={-1} aria-label="O mundo em pixel art; ande com as setas" />
        <div id="arena" hidden />
        <h1 id="titulo" hidden>Vila do Forno</h1>
        <p id="placa" aria-hidden="true" />
        <p id="erro">Carregando a vila…</p>
      </div>
      <section id="painel">
        <p id="msg" aria-live="polite" />
        <div id="menu" />
      </section>
      <section id="janela" hidden aria-label="Menu" />
    </main>
  );
}
