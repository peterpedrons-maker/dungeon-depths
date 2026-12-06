// COLISÃO POR CAIXAS: cada sólido é uma caixa no chão (x0..x1, z0..z1) com a altura do topo. O chão de um ponto é o MAIOR topo embaixo dele
// (um círculo de raio r). Quem anda sobe degraus de até `SUBIDA` m; o resto é parede. Topo 99 = parede que não se sobe.
export interface Solido {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  top: number;
}
export const RAIO = 0.28; // o raio de quem anda
export const SUBIDA = 0.42; // o degrau mais alto que se sobe andando
export const PAREDE = 99;

export class Colisao {
  solidos: Solido[] = [];
  piso = -3; // o chão do vazio (onde não há nada)
  add(x0: number, x1: number, z0: number, z1: number, top: number): Solido {
    const s = { x0, x1, z0, z1, top };
    this.solidos.push(s);
    return s;
  }
  chao(x: number, z: number, r = RAIO): number {
    let h = this.piso;
    for (const s of this.solidos) if (x + r > s.x0 && x - r < s.x1 && z + r > s.z0 && z - r < s.z1) h = Math.max(h, s.top);
    return h;
  }
}
