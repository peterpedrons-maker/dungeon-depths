R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,ps):
    s=open(R+f).read()
    for a,b in ps:
        assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
s=open(R+'rooms/c5abismoArte.ts').read()
a=s.index("  {\n    const b = BOCAS.s12;\n    const [W, H] = [64, 60];"); b=s.index("  let on = false;\n  let quando = 0;",a)
s=s[:a]+"""  // A JANELA DA s12: a galeria de verdade, funda, com a parede do fundo e o vão por onde sai a luz da sala. (Perto da boca é a própria s12 que se vê: isto se esconde)
  const janela = poe(new THREE.Group());
  {
    const b = BOCAS.s12;
    const [x0, x1, y0, y1] = [b.c.x - 2.7, b.c.x + 2.7, b.c.y - 0.1, b.c.y + 4.5];
    const [z0, z1] = [0.46, 2.3];
    const cx = b.c.x - 0.75; // o meio do vão para a sala
    const perto = (x: number, y: number, z: number) => Math.exp(-(((x - cx) / 1.7) ** 2) - ((y - y0 - 1.4) / 2.2) ** 2 - ((z1 - z) / 1.3) ** 2);
    const tom = (k: number) => (x: number, y: number, z: number) => k * (0.8 + 0.5 * perto(x, y, z));
    const gs = [
      bloco(x0 - 0.3, x0, y0, y1, z0, z1, tom(1.1), 0.7), bloco(x1, x1 + 0.3, y0, y1, z0, z1, tom(1.1), 0.7),
      bloco(x0, x1, y1, y1 + 0.3, z0, z1, tom(1.0), 0.7), bloco(x0, x1, y0 - 0.3, y0, z0, z1, tom(1.5), 0.7),
      ...[0.9, 1.65].map((z) => bloco(x0, x1, y1 - 0.34, y1, z - 0.14, z + 0.14, 1.7, 0.7)), // as vergas do teto
      ...[x0 + 0.16, x1 - 0.16].map((x) => bloco(x - 0.16, x + 0.16, y0, y1, 0.78, 1.02, 1.8, 0.7)),
    ];
    // a parede do fundo: aduelas em volta do vão, a pedra em fiadas, a luz em três degraus (as terracotas da paleta)
    const [W, H] = [72, 62];
    const c = document.createElement('canvas');
    [c.width, c.height] = [W, H];
    const x = c.getContext('2d')!;
    const im = x.createImageData(W, H);
    const [LX, LY] = [x1 - x0, y1 - y0];
    const DEG = [[23, 20, 34], [46, 38, 66], [94, 58, 48], [138, 84, 64], [176, 122, 90]];
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const [a, y] = [x1 - ((i + 0.5) / W) * LX - cx, (1 - (j + 0.5) / H) * LY];
        const r = y < 2.1 ? Math.abs(a) : Math.hypot(a, y - 2.1);
        const n = noise3(a * 1.6 + 9, y * 3.1, 1, 71);
        const fi = Math.floor(y / 0.42);
        const junta = y % 0.42 < 0.075 || Math.abs(((a + (fi % 2) * 0.45 + 9) % 0.9) - 0.04) < 0.04;
        let k: number;
        if (r < 0.78) k = 4.2 - Math.max(0, y - 1.5) * 1.1 - Math.abs(a) * 0.6 + n * 0.4; // o vão: a luz da sala, mais forte embaixo
        else if (r < 1.08) k = 2.7 - (Math.abs(((y < 2.1 ? y * 2.6 : Math.atan2(a, y - 2.1) * 3.1) % 1 + 1) % 1) < 0.16 ? 1.6 : 0); // as aduelas
        else k = 2.5 - (r - 1.08) * 1.25 + n * 0.7 - (junta ? 0.9 : 0);
        if (r < 0.78 && y < 0.14) k = 3;
        const q = DEG[Math.max(0, Math.min(4, Math.round(k)))];
        im.data.set([q[0], q[1], q[2], 255], (j * W + i) * 4);
      }
    x.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(LX, LY).rotateY(Math.PI).translate((x0 + x1) / 2, (y0 + y1) / 2, z1 - 0.02), new THREE.MeshBasicMaterial({ map: tex, fog: false }));
    const p = new THREE.Mesh(juntaPedras(gs), ab.pedra);
    for (const o of [m, p]) { o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true; janela.add(o); }
  }

"""+s[b:]
open(R+'rooms/c5abismoArte.ts','w').write(s)
ed('rooms/c5abismoArte.ts',[("      beira(t, aqui && ctx.player.pos.z > -20);","      beira(t, aqui && ctx.player.pos.z > -20);\n      janela.visible = longe;"),
 ("indo: { s: number; v: number } | null) {","indo: { s: number; v: number } | null, longe = true) {")])
ed('rooms/c5abismo.ts',[(".filter((b) => b.lit).length, v);",".filter((b) => b.lit).length, v, LONGE_DA_BOCA.v);")])
ed('abismo.ts',[
 ("            ${o.cinza ? '' : DE_PERTO}","            ${o.cinza ? CALHA_GASTA : DE_PERTO}"),
 ("const CALHA_MOLHADA = `","""// A CALHA GASTA: a subida lisa do lado tem veios compridos, que correm com a descida, e nódoas onde a água seca; o fundo (as palavras) fica como é
const CALHA_GASTA = `
            { float uG = (vMapUv.x - 0.5) * 4.0; float sG = vMapUv.y * 4.0;
              float fG = smoothstep(0.5, 0.75, abs(uG)) * pertoA;
              float v1 = ruA(vec2(uG * 5.0 + 0.5 * sin(sG * 0.5), sG * 0.22)); float v2 = ruA(vec2(uG * 17.0, sG * 0.6 + 4.0));
              float k = 1.0 - 0.42 * smoothstep(0.42, 0.6, v1) - 0.3 * smoothstep(0.6, 0.72, v2);
              diffuseColor.rgb *= mix(1.0, k, fG); }`;
const CALHA_MOLHADA = `"""),
 ("(1.0 + 0.5 * claraA); //","(1.0 + 0.85 * claraA); //"),
 ("float tQ = 0.40 + 0.35 * smoothstep(2.2, 2.9","float tQ = 0.40 + 0.6 * smoothstep(2.2, 2.9"),
])
ed('rooms/c5cinzafria.ts',[("kit.light(1.4, 5.0, -5.4, 0xb8b4d0, 24)","kit.light(-0.6, 4.6, -4.2, 0xb8b4d0, 24)")])
