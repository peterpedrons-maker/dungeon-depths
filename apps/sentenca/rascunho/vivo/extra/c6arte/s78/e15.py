import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/c6arte')
from ed import ed
R='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
s=open(R+'c6corte.ts').read()
s=s.rstrip('\n')+"""

// as MARCAS do que não é (as palavras apagadas de uma lâmina riscada, `apagada` em c6kit.ts), vistas de fora por uma porta: uma a uma, só as que a janela da porta deixa ver, e
// só de frente. A lâmina é alta demais para `pelaPorta`, e uma sala resolvida tem as marcas de todas. (Pela camada: o `visible` é de quem as risca)
export function marcasPelaPorta(kit: Kit, P: { eixo: 'x' | 'z'; c: number; m: number; y: number; dir: 1 | -1 }) {
  const [e0, e1] = P.eixo === 'x' ? (['x', 'z'] as const) : (['z', 'x'] as const);
  const marcas: { o: THREE.Mesh; p: THREE.Vector3; n: THREE.Vector3; c: THREE.Box3 }[] = [];
  kit.group.updateMatrixWorld(true);
  const volta = kit.group.matrixWorld.clone().invert();
  kit.group.traverse((q) => {
    const o = q as THREE.Mesh;
    if (!o.isMesh || o.renderOrder !== 0 || Array.isArray(o.material) || !o.material.transparent || o.material.side !== THREE.FrontSide || !o.userData.noShadow || !o.userData.noCollide) return;
    const [pos, nor] = [o.geometry.attributes.position, o.geometry.attributes.normal];
    if (!nor || pos.count !== 4) return;
    const m = volta.clone().multiply(o.matrixWorld);
    const c = new THREE.Box3();
    for (let i = 0; i < 4; i++) c.expandByPoint(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m));
    marcas.push({ o, c, p: new THREE.Vector3().fromBufferAttribute(pos, 0).applyMatrix4(m), n: new THREE.Vector3().fromBufferAttribute(nor, 0).transformDirection(m) });
  });
  return (olho: THREE.Vector3, dentro: boolean) => {
    const longe = P.dir * (P.c - olho[e0]);
    const tudo = dentro || longe < 0.6;
    const [z0, z1, y0, y1] = [P.m - DW - F - olho[e1], P.m + DW + F - olho[e1], P.y - F - olho.y, P.y + DH + DW + F - olho.y].map((v) => v / longe);
    for (const { o, c, p, n } of marcas) {
      let ve = tudo;
      if (!ve && (olho.x - p.x) * n.x + (olho.y - p.y) * n.y + (olho.z - p.z) * n.z > -0.03) {
        const [a, b] = P.dir > 0 ? [c.min[e0] - olho[e0], c.max[e0] - olho[e0]] : [olho[e0] - c.max[e0], olho[e0] - c.min[e0]];
        ve = Math.min(z0 * a, z0 * b) <= c.max[e1] + F - olho[e1] && Math.max(z1 * a, z1 * b) >= c.min[e1] - F - olho[e1] && Math.min(y0 * a, y0 * b) <= c.max.y + F - olho.y && Math.max(y1 * a, y1 * b) >= c.min.y - F - olho.y;
      }
      if (ve) o.layers.enable(0);
      else o.layers.disable(0);
    }
  };
}
"""
open(R+'c6corte.ts','w').write(s)
ed(R+'c6corrente.ts',[
("import { pelaPorta, pelaPortaX, semCostas } from './c6corte';","import { marcasPelaPorta, pelaPorta, pelaPortaX, semCostas } from './c6corte';"),
("  const daMiuda = pelaPorta(kit, { eixo: 'z', c: Z1, m: SALA.mundo.saida.x, y: 0, dir: -1 }, () => false); // (e da s7, para trás)\n",
 "  const SUL = { eixo: 'z', c: Z1, m: SALA.mundo.saida.x, y: 0, dir: -1 } as const; // (e da s7, para trás)\n  const [daMiuda, marcasDaMiuda] = [pelaPorta(kit, SUL, () => false), marcasPelaPorta(kit, SUL)];\n"),
("      daMiuda(olho, ctx.here());\n","      daMiuda(olho, ctx.here());\n      marcasDaMiuda(olho, ctx.here());\n"),
])
