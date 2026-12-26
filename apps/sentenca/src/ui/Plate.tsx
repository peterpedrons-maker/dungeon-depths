import type { CSSProperties, ReactNode } from 'react';
import { useSlab } from './uikit';

// (DESIGN.md §221) O SISTEMA DA INTERFACE: duas superfícies, pintadas pelo MESMO kit dos menus (ui/uikit.ts, §155).
//  · PEDRA (`stone`): tudo o que é do jogo e da Casa por cima da imagem: o aviso de ação, o «anotado no caderno», os tutoriais, o pular a
//    introdução, a pergunta do dado, a recusa. É a pedra da pausa, no tamanho de uma plaquinha.
//  · PAPEL (`paper`): tudo o que alguém ESCREVEU: a fala (os pensamentos, o dado, ela, os ecos), o nome da sala na letra dela. É a folha do
//    caderno (a mesma dos espaços de jogo e a cor das páginas do livro 3D).
// `name` é a semente: a mesma peça é sempre a mesma pedra (ou a mesma folha).
export function Plate({ name, paper, className, style, children, role, hidden, toca }: { name: string; paper?: boolean; className: string; style?: CSSProperties; children: ReactNode; role?: string; hidden?: boolean; toca?: () => void }) {
  const paint = useSlab<HTMLDivElement>(paper ? 'paper' : 'plate', name);
  return (
    <div ref={paint} className={`${className} ${paper ? 'ui-paper' : 'ui-plate'}`} style={style} role={role} aria-hidden={hidden || undefined} onPointerDown={toca && ((e) => (e.preventDefault(), toca()))}>
      {children}
    </div>
  );
}

// a TECLA de pedra do HUD (a letra por cima, na fonte do jogo): a mesma tecla pintada dos menus, pequena
export function HudKey({ children, className }: { children: ReactNode; className?: string }) {
  const paint = useSlab<HTMLSpanElement>('key', 'tecla-hud');
  return (
    <span ref={paint} className={`keycap-hud${className ? ` ${className}` : ''}`}>
      {children}
    </span>
  );
}
