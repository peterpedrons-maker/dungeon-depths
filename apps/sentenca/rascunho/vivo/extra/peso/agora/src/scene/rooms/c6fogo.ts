// O BRASEIRO QUE SE RISCA (cap. 6; docs/REGRAS_FACES.md §4.1, 2c e §4.2): o NÃO no fogo dele o apaga, e enquanto está riscado não acende por nada; recolhido o dado (ou desfeito o eco),
// volta como estava. Pronto para qualquer sala do Atravessar: ela junta `risc` às coisas dela e chama `toque()` a cada quadro (o Fogo no que está frio).
import * as THREE from 'three';
import type { Brazier } from '../brazier';
import type { Ctx, Riscavel } from '../types';

export interface Fogo6 {
  b: Brazier;
  risc: Riscavel;
  arde(): boolean; // arde agora (nem frio, nem riscado)
  aceso(): boolean; // está aceso, mesmo que riscado (o que ele volta a ser)
  poe(on: boolean): void; // a sala o acende ou apaga (o recomeçar); riscado, só vale quando o dado sair
  toque(): boolean; // o dado de Fogo o tocou agora: acende (true no quadro em que acendeu)
}
export function fogo6(ctx: Ctx, id: string, b: Brazier): Fogo6 {
  let aceso = b.lit;
  const { x, y, z } = b.bowl;
  return {
    b,
    arde: () => b.lit,
    aceso: () => aceso,
    poe(on) {
      aceso = on;
      if (!ctx.nao.naoE(id)) b.light(on, true);
    },
    toque() {
      if (aceso || ctx.nao.naoE(id) || !b.touched()) return false;
      aceso = true;
      b.light(true);
      return true;
    },
    risc: {
      id,
      caixa: { min: new THREE.Vector3(x - 0.35, y - 0.4, z - 0.35), max: new THREE.Vector3(x + 0.35, y + 0.6, z + 0.35) },
      ativo: () => aceso, // (o frio não disse nada: não há o que riscar)
      alvo: new THREE.Vector3(x, y + 0.1, z),
      riscar: (on) => b.light(on ? false : aceso, true),
    },
  };
}
