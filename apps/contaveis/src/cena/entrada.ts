// A ENTRADA: teclado (WASD/setas andar, Shift correr, N noite, Z afastar a câmera) e o direcional de toque do celular (o componente
// React escreve em `entrada.toque`). Nenhuma ação de jogo: só andar e olhar o estilo.
export const entrada = {
  teclas: new Set<string>(),
  toque: { x: 0, y: 0 }, // o direcional: x para a direita da tela, y para cima da tela, comprimento até 1
  pedidos: { noite: 0, longe: 0 }, // contadores (cada toque/tecla soma 1; o jogo consome)
};

export function ligarTeclado() {
  const down = (e: KeyboardEvent) => {
    if (e.repeat) return;
    entrada.teclas.add(e.code);
    if (e.code === 'KeyN') entrada.pedidos.noite++;
    if (e.code === 'KeyZ') entrada.pedidos.longe++;
  };
  const up = (e: KeyboardEvent) => entrada.teclas.delete(e.code);
  const blur = () => entrada.teclas.clear();
  addEventListener('keydown', down);
  addEventListener('keyup', up);
  addEventListener('blur', blur);
  return () => {
    removeEventListener('keydown', down);
    removeEventListener('keyup', up);
    removeEventListener('blur', blur);
  };
}

// o movimento pedido, na tela: (direita, cima), comprimento até 1; e se corre
export function movimento(): { x: number; y: number; correr: boolean } {
  const k = entrada.teclas;
  let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
  let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
  let correr = k.has('ShiftLeft') || k.has('ShiftRight');
  if (x === 0 && y === 0) {
    x = entrada.toque.x;
    y = entrada.toque.y;
    correr = Math.hypot(x, y) > 0.92; // o direcional empurrado até a borda corre
  }
  const l = Math.hypot(x, y);
  if (l > 1) (x /= l), (y /= l);
  return { x, y, correr };
}
