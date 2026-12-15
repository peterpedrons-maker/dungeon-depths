import { memo, type ReactNode } from 'react';
import type React from 'react';
import { ICON_PAL } from './icons';
import { PAD_ICONS, type PadIcon } from './padicons';
import { deviceStore } from '../input/gamepad';
import { useStore } from '../story/store';
import { HudKey } from './Plate';
import { T, tx, type Tx } from '../i18n';

// (DESIGN.md §222) o BOTÃO DO CONTROLE na tela: o desenho de ui/padicons.ts, com a sombra talhada dos ícones do HUD. O tamanho é 16 pixels do
// kit (`--kp`): cada pixel do desenho é um pixel da pedra e da letra, o mesmo grão (§221).
export const PadGlyph = memo(function PadGlyph({ b, className }: { b: PadIcon; className?: string }) {
  const rows = PAD_ICONS[b];
  const rects: React.ReactElement[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      rects.push(<rect key={`s${x}-${y}`} x={x + 1} y={y + 1} width={1} height={1} fill="#05040a" opacity={0.7} />);
    }),
  );
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={ICON_PAL[ch] ?? '#ffd36b'} />);
    }),
  );
  return (
    <svg className={`padg${className ? ` ${className}` : ''}`} viewBox="0 0 16 16" shapeRendering="crispEdges" role="img" aria-label={tx(PAD_NAME[b])} style={{ overflow: 'visible' }}>
      {rects}
    </svg>
  );
});

// os nomes dos botões (leitores de tela e a lista de botões das configurações)
export const PAD_NAME: Record<PadIcon, Tx> = {
  a: T('A (o botão de baixo)', 'A (bottom button)', 'A (el botón de abajo)'),
  b: T('B (o botão da direita)', 'B (right button)', 'B (el botón de la derecha)'),
  x: T('X (o botão da esquerda)', 'X (left button)', 'X (el botón de la izquierda)'),
  y: T('Y (o botão de cima)', 'Y (top button)', 'Y (el botón de arriba)'),
  lb: T('Ombro esquerdo', 'Left bumper', 'Botón superior izquierdo'),
  rb: T('Ombro direito', 'Right bumper', 'Botón superior derecho'),
  lt: T('Gatilho esquerdo', 'Left trigger', 'Gatillo izquierdo'),
  rt: T('Gatilho direito', 'Right trigger', 'Gatillo derecho'),
  view: T('Botão View / Select', 'View / Select button', 'Botón View / Select'),
  menu: T('Botão Menu / Start', 'Menu / Start button', 'Botón Menú / Start'),
  l3: T('Apertar o analógico esquerdo', 'Click the left stick', 'Pulsar el stick izquierdo'),
  r3: T('Apertar o analógico direito', 'Click the right stick', 'Pulsar el stick derecho'),
  ls: T('Analógico esquerdo', 'Left stick', 'Stick izquierdo'),
  rs: T('Analógico direito', 'Right stick', 'Stick derecho'),
  up: T('Direcional para cima', 'D-pad up', 'Cruceta arriba'),
  down: T('Direcional para baixo', 'D-pad down', 'Cruceta abajo'),
  left: T('Direcional para a esquerda', 'D-pad left', 'Cruceta izquierda'),
  right: T('Direcional para a direita', 'D-pad right', 'Cruceta derecha'),
  dpad: T('Direcional', 'D-pad', 'Cruceta'),
  dpadlr: T('Direcional, esquerda e direita', 'D-pad left and right', 'Cruceta, izquierda y derecha'),
  dpadud: T('Direcional, cima e baixo', 'D-pad up and down', 'Cruceta, arriba y abajo'),
};

// o controle é o último aparelho usado (a interface mostra os botões dele)
export const usePad = () => useStore(deviceStore) === 'pad';

// a TECLA ou o BOTÃO: com o controle em uso, o botão; senão, a tecla de pedra de sempre
export function KeyHint({ k, pad, className }: { k: ReactNode; pad: PadIcon | PadIcon[]; className?: string }) {
  const onPad = usePad();
  if (!onPad) return <HudKey className={className}>{k}</HudKey>;
  const list = Array.isArray(pad) ? pad : [pad];
  return (
    <span className={`padkeys${className ? ` ${className}` : ''}`}>
      {list.map((b) => (
        <PadGlyph key={b} b={b} />
      ))}
    </span>
  );
}
