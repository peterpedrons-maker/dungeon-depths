import { useEffect } from 'react';

// A moldura da página. O jogo (vila.js) pinta o canvas, monta os botões do elenco em #gente e escreve em #fala.
let ligado = false; // o motor liga uma vez só
export default function App() {
  useEffect(() => {
    if (ligado) return;
    ligado = true;
    void import('./vila.js');
  }, []);
  return (
    <main>
      <header>
        <h1>Vila do Forno</h1>
        <p>Setas ou WASD para andar. No toque, segure o dedo para onde quer ir. Espaço mostra o poder. Na luta, clique ou use os números.</p>
      </header>
      <div id="mundo">
        <p id="meta" aria-live="polite" />
        <div id="palco">
          <canvas id="tela" width={400} height={300} tabIndex={0} aria-label="Vila isométrica em pixel art; ande com as setas" />
          <p id="erro">Carregando a vila…</p>
        </div>
        <div id="linha">
          <p id="fala" />
          <button id="bras" type="button" hidden>Colar com ouro</button>
          <button id="poder" type="button">Poder</button>
          <button id="evoluir" type="button" hidden>Evoluir</button>
        </div>
        <div id="gente" />
        <button id="zera" type="button">Recomeçar</button>
      </div>
      <div id="batalha" hidden />
    </main>
  );
}
