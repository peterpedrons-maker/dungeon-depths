import { useEffect, useRef, useState } from 'react';
import { padNow, padRoute, deviceStore } from '../input/gamepad';
import { padTextStore } from '../input/padtext';
import { useStore } from '../story/store';
import { T, tx, useLang } from '../i18n';
import { Plate } from './Plate';
import { PadGlyph } from './PadGlyph';

// (DESIGN.md §222) O TECLADO DO CONTROLE: o caderno pediu um texto (a anotação de um símbolo, o tutorial do caderno pede uma) e o jogador está
// com o controle. Uma plaquinha de pedra embaixo, com as letras em grade (o português e o espanhol com acento e ç/ñ): o direcional ou o
// analógico anda, A escreve a letra, B apaga, Y põe espaço, Menu termina. O texto vai para o MESMO campo do teclado de verdade (book3d.ts).
// O mouse também aperta as teclas (sem tirar o foco do campo). Fica do lado que não cobre o campo: a anotação de um símbolo é escrita na página
// da direita (o teclado vai para a esquerda); as notas livres começam na da esquerda (o teclado vai para a direita).
const ROWS = ['qwertyuiop', 'asdfghjklç', 'zxcvbnm,.?', 'áéíóúãõâêñ']; // i18n-ok (as letras das teclas)
const COLS = 10;
// a última linha: espaço (4 colunas), apagar (3) e pronto (3)
type Special = 'space' | 'back' | 'ok';
const LAST: Special[] = ['space', 'space', 'space', 'space', 'back', 'back', 'back', 'ok', 'ok', 'ok'];
const L = {
  space: T('espaço', 'space', 'espacio'),
  back: T('apagar', 'delete', 'borrar'),
  ok: T('pronto', 'done', 'listo'),
};

export function PadKeyboard() {
  useLang();
  const pt = useStore(padTextStore);
  const dev = useStore(deviceStore);
  const [at, setAt] = useState({ r: 0, c: 0 });
  const atRef = useRef(at);
  atRef.current = at;
  const on = !!pt && dev === 'pad';
  useEffect(() => {
    if (!on) return;
    const press = (r: number, c: number) => {
      const p = padTextStore.get();
      if (!p) return;
      if (r < ROWS.length) p.type(ROWS[r][c]);
      else if (LAST[c] === 'space') p.type(' ');
      else if (LAST[c] === 'back') p.back();
      else p.done();
    };
    return padRoute.add({
      id: 'teclado',
      prio: 70,
      active: () => !!padTextStore.get() && padNow(),
      stickNav: true,
      button: (b, down) => {
        if (!down) return;
        const { r, c } = atRef.current;
        const nr = ROWS.length + 1;
        if (b === 'up' || b === 'down') setAt({ r: (r + (b === 'down' ? 1 : -1) + nr) % nr, c });
        else if (b === 'left' || b === 'right') {
          let nc = (c + (b === 'right' ? 1 : -1) + COLS) % COLS;
          // na última linha, as teclas largas andam inteiras
          if (r === ROWS.length) while (LAST[nc] === LAST[c] && nc !== c) nc = (nc + (b === 'right' ? 1 : -1) + COLS) % COLS;
          setAt({ r, c: nc });
        } else if (b === 'a') press(r, c);
        else if (b === 'b') padTextStore.get()?.back();
        else if (b === 'y') padTextStore.get()?.type(' ');
        else if (b === 'menu') padTextStore.get()?.done();
      },
    });
  }, [on]);
  if (!on) return null;
  const tap = (r: number, c: number) => (e: React.PointerEvent) => {
    e.preventDefault();
    setAt({ r, c });
    const p = padTextStore.get();
    if (!p) return;
    if (r < ROWS.length) p.type(ROWS[r][c]);
    else if (LAST[c] === 'space') p.type(' ');
    else if (LAST[c] === 'back') p.back();
    else p.done();
  };
  const lastSel = at.r === ROWS.length ? LAST[at.c] : null;
  return (
    <Plate name="teclado-controle" className={`padkb ${pt.kind === 'note' ? 'side-l' : 'side-r'}`} role="group">
      <div className="padkb-grid">
        {ROWS.map((row, r) =>
          [...row].map((ch, c) => (
            <span key={`${r}${c}`} className={`padkb-k${at.r === r && at.c === c ? ' on' : ''}`} onPointerDown={tap(r, c)}>
              {ch}
            </span>
          )),
        )}
        {(['space', 'back', 'ok'] as Special[]).map((k) => (
          <span key={k} className={`padkb-k wide w-${k}${lastSel === k ? ' on' : ''}`} onPointerDown={tap(ROWS.length, LAST.indexOf(k))}>
            {tx(L[k])}
          </span>
        ))}
      </div>
      <div className="padkb-legend">
        <span><PadGlyph b="a" />{tx(T('escrever', 'write', 'escribir'))}</span>
        <span><PadGlyph b="b" />{tx(L.back)}</span>
        <span><PadGlyph b="y" />{tx(L.space)}</span>
        <span><PadGlyph b="menu" />{tx(L.ok)}</span>
      </div>
    </Plate>
  );
}
