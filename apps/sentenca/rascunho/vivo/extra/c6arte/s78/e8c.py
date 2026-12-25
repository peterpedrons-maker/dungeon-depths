import sys; sys.path.insert(0,'..')
from ed import ed
P='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
ed(P+'c6fundoArte.ts',[
("const PANO = (k: number) => /* glsl */ `{\n  float a = abs(N6.y) > 0.7 ? 0.5 : abs(vG6.x) > abs(vG6.z) ? -N6.z : N6.x;","const PANO = (k: number, lado = 'abs(vG6.x) > abs(vG6.z) ? -N6.z : N6.x') => /* glsl */ `{\n  float a = abs(N6.y) > 0.7 ? 0.5 : ${lado};"),
("extra: PANO(0.3), lado","relevo: 0.05, extra: PANO(0.3, 'dot(N6, vec3(0.935, 0.0, 0.354))'), lado"),
("liso: 0.82, veios: undefined,","liso: 0.82, relevo: DOS_DOIS.includes(id) ? 0.025 : 0.07, veios: undefined,"),
])
ed(P+'c6fundo.ts',[
("  void antes;\n","""  {
    // (os dois mexem-se, e o corpo dela chega depois: cada um pela caixa de onde nunca sai)
    const [K, E] = [SALA.contador, SALA.ela];
    const dele = new THREE.Box3(V(K.x - 2.2, 0, K.z - 0.9), V(K.x + 2.2, 3.2, K.z + 0.1));
    const dela = new THREE.Box3(V(E.x - 1.6, 0, E.z - 1.6), V(E.x + 1.6, 2.4, E.face + 0.2));
    kit.group.children.slice(antes).forEach((o, i) => {
      if (!i || (!(o as THREE.Mesh).isMesh && o.children.length === 5)) o.userData.corte = dele;
      else if (!(o as THREE.Mesh).isMesh) o.userData.corte = dela;
    });
  }
"""),
])
ed(P+'c6letramiuda.ts',[
("  const costas = semCostas(kit);\n","  const doFundo = pelaPorta(kit, { eixo: 'z', c: Z1, m: SALA.mundo.saida.x, y: 0, dir: -1 }, () => false); // (e da s8, para trás)\n  const costas = semCostas(kit);\n"),
("      costas(olho);\n","      doFundo(olho, ctx.here());\n      costas(olho);\n"),
])
