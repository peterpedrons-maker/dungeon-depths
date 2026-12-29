import { memo } from 'react';
import type React from 'react';
import { ICON_PAL } from './icons';
import { T, tx } from '../i18n';

// O MOUSE, com o botão a apertar em brasa (DESIGN.md §340): a mesma pedra escura, o mesmo contorno de ouro velho e a mesma sombra dos botões do controle
const base = ['....bbbbbbbb....', '...bEEEbbDDDb...', '..bEEEEbbDDDDb..', '..bEEEEbbDDDDb..', '..bEEEEbbDDDDb..', '..bEEEEbbDDDDb..', '..bEEEEbbDDDDb..', '..bbbbbbbbbbbb..', '..bddddddddddb..', '..bddddddddddb..', '..bddddddddddb..', '..bddddddddddb..', '..bddddddddddb..', '...bddddddddb...', '....bbbbbbbb....', '................'];
export const MouseGlyph = memo(function MouseGlyph({ lado }: { lado: 'esq' | 'dir' }) {
  const rects: React.ReactElement[] = [];
  const cor = (c: string) => ICON_PAL[c === 'E' ? (lado === 'esq' ? 'r' : 'd') : c === 'D' ? (lado === 'dir' ? 'r' : 'd') : c];
  for (const sombra of [true, false])
    base.forEach((row, y) => [...row].forEach((c, x) => c !== '.' && rects.push(<rect key={`${sombra ? 's' : ''}${x}-${y}`} x={x + +sombra} y={y + +sombra} width={1} height={1} fill={sombra ? '#05040a' : cor(c)} opacity={sombra ? 0.7 : 1} />)));
  return (
    <svg className="padg mouseg" viewBox="0 0 16 16" shapeRendering="crispEdges" role="img" aria-label={tx(lado === 'esq' ? T('botão esquerdo do mouse', 'left mouse button', 'botón izquierdo del ratón') : T('botão direito do mouse', 'right mouse button', 'botón derecho del ratón'))} style={{ overflow: 'visible' }}>
      {rects}
    </svg>
  );
});
