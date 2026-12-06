// O React mínimo: o palco do canvas, a dica de controles na fonte pixel e, no celular, o direcional e dois botões (noite, afastar).
import { useEffect, useRef, useState } from 'react';
import { iniciarJogo } from './cena/jogo';
import { entrada } from './cena/entrada';
import { Direcional } from './ui/Direcional';
import { T, tx } from './i18n';

const TEXTO = {
  carregando: T('Carregando…', 'Loading…', 'Cargando…'),
  dicaPc: T('WASD/setas andar · Shift correr · N noite · Z afastar', 'WASD/arrows walk · Shift run · N night · Z zoom out', 'WASD/flechas andar · Shift correr · N noche · Z alejar'),
  dicaToque: T('direcional: andar (na borda, correr)', 'pad: walk (at the edge, run)', 'cruceta: andar (en el borde, correr)'),
  noite: T('NOITE', 'NIGHT', 'NOCHE'),
  longe: T('LONGE', 'FAR', 'LEJOS'),
  gire: T('Gire o aparelho para a horizontal', 'Turn your device sideways', 'Gira el dispositivo en horizontal'),
  erro: T('Não deu para abrir a cena', 'The scene could not open', 'No se pudo abrir la escena'),
};
const TOQUE = typeof window !== 'undefined' && (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0);

export default function App() {
  const palco = useRef<HTMLDivElement>(null);
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'erro'>('carregando');
  useEffect(() => {
    let vivo = true;
    let parar: (() => void) | null = null;
    iniciarJogo(palco.current!)
      .then((j) => {
        if (!vivo) return j.parar();
        parar = j.parar;
        setEstado('pronto');
      })
      .catch((e) => {
        console.error(e);
        if (vivo) setEstado('erro');
      });
    return () => {
      vivo = false;
      parar?.();
    };
  }, []);
  return (
    <>
      <div className="palco" ref={palco} />
      {estado === 'carregando' && <div className="carregando">{tx(TEXTO.carregando)}</div>}
      {estado === 'erro' && <div className="carregando">{tx(TEXTO.erro)}</div>}
      {estado === 'pronto' && (
        <>
          <div className={TOQUE ? 'dica toque' : 'dica'}>{tx(TOQUE ? TEXTO.dicaToque : TEXTO.dicaPc)}</div>
          {TOQUE && (
            <>
              <Direcional />
              <div className="botoes">
                <button onPointerDown={() => entrada.pedidos.noite++}>{tx(TEXTO.noite)}</button>
                <button onPointerDown={() => entrada.pedidos.longe++}>{tx(TEXTO.longe)}</button>
              </div>
            </>
          )}
        </>
      )}
      <div className="gire">{tx(TEXTO.gire)}</div>
    </>
  );
}
