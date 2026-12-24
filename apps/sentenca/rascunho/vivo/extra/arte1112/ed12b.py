R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(f,subs):
    s=open(R+f).read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:110]); s=s.replace(a,b)
    open(R+f,'w').write(s)
# o lago
ed('abismo.ts',[
("// ══ O MATERIAL: a rocha polida","""// A FLOR DO LAGO (uma folha só, em cima da água da `superficie`): a espuma onde a queda bate, os anéis que saem dela e se partem, o escuro da água funda longe dela
// e, com um braseiro aceso, o risco quente dele, em pé na água, virado para quem olha. Conta no shader: vale igual da beira, da varanda e da janela da s12
function florDoLago(kit: Kit, pe: { x: number; z: number }, luzes: Emitter[]) {
  const uF = { value: luzes.map(() => new THREE.Vector4()) };
  const uT = { value: 0 };
  const mat = new THREE.ShaderMaterial({
    uniforms: { uF, uT, uDim: fxDim, uPe: { value: new THREE.Vector2(pe.x, pe.z) }, uO: { value: new THREE.Vector3() } },
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -6,
    vertexShader: 'varying vec3 vW; uniform vec3 uO; varying vec3 vE; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz - uO; vE = cameraPosition - uO; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      uniform vec4 uF[${luzes.length}]; uniform float uT; uniform float uDim; uniform vec2 uPe; varying vec3 vW; varying vec3 vE;
      float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
      void main(){
        vec2 q = vW.xz - uPe;
        float r = length(q);
        vec2 d = q / max(r, 0.01);
        float dist = length(vW - vE);
        // o fundo: escurece longe da queda, em manchas compridas
        float esc = smoothstep(3.0, 11.0, r) * (0.34 + 0.4 * n(vW.xz * vec2(0.22, 0.55) + vec2(uT * 0.05, 0.0)));
        // a espuma: cheia no pé, depois em renda, sempre andando para fora
        float w = n(q * 1.5 - d * uT * 0.75) * 0.62 + n(q * 3.3 - d * uT * 1.1) * 0.38;
        float esp = smoothstep(0.5, 0.62, w + 0.62 - r / 4.6) * (1.0 - smoothstep(3.6, 5.6, r));
        // os anéis: tortos, cada vez mais fracos e mais partidos
        float a = r + (n(q * 0.7) - 0.5) * 1.1;
        float o = sin(a * 3.1 - uT * 2.1);
        float parte = smoothstep(0.42, 0.6, n(q * 0.9 + 7.0) + 0.24 - r * 0.018);
        float some = exp(-r / 6.5) * smoothstep(1.6, 3.0, r);
        float claro = smoothstep(0.72, 0.95, o) * parte * some;
        float fundo = smoothstep(0.35, 0.95, -o) * some * 0.75;
        vec3 cor = vec3(0.07, 0.06, 0.135);
        float alfa = clamp(esc + fundo, 0.0, 0.8);
        float luz = clamp(esp * 0.92 + claro * 0.95, 0.0, 1.0);
        cor = mix(cor, vec3(0.62, 0.59, 0.78), luz);
        alfa = mix(alfa, 0.9, luz);
        // o fogo na água
        vec3 v = normalize(vW - vE);
        float quente = 0.0;
        for (int i = 0; i < ${luzes.length}; i++) {
          if (uF[i].w < 0.5) continue;
          vec3 f = uF[i].xyz - vW;
          float lat = 1.0 - dot(normalize(f.xz), normalize(v.xz));
          float ver = f.y / length(f.xz) + v.y / length(v.xz);
          quente += exp(-lat * 420.0) * exp(-ver * ver * 7.0) * min(1.0, uF[i].w / 20.0);
        }
        quente *= 0.45 + 0.55 * smoothstep(-0.2, 0.5, sin(vW.z * 7.0 + vW.x * 2.0 + uT * 1.7 + 2.0 * n(vW.xz * 1.3)));
        quente = min(1.0, quente);
        cor = mix(cor, vec3(0.86, 0.36, 0.1), quente);
        alfa = max(alfa, quente * 0.85);
        gl_FragColor = vec4(cor * uDim, alfa * (1.0 - smoothstep(30.0, 39.0, dist)));
        #include <colorspace_fragment>
      }`,
  });
  const g = new THREE.PlaneGeometry(25, 27).rotateX(-Math.PI / 2).translate(0, AB.AGUA + 0.02, -13);
  const m = new THREE.Mesh(g, mat);
  m.renderOrder = 2;
  m.userData.noCollide = m.userData.noPlan = m.userData.noShadow = true;
  kit.group.add(m);
  return (t: number) => {
    uT.value = t % 3600;
    mat.uniforms.uO.value.setFromMatrixPosition(kit.group.matrixWorld);
    luzes.forEach((e, i) => uF.value[i].set(e.pos.x, e.pos.y, e.pos.z, e.intensity));
  };
}

// ══ O MATERIAL: a rocha polida"""),
("  const vp = vapor(kit, { x: pe.x, y: AB.AGUA - 0.4,","  const flor = florDoLago(kit, pe, luzes);\n  const vp = vapor(kit, { x: pe.x, y: AB.AGUA - 0.4,"),
("      lago.update();\n","      lago.update();\n      flor(t);\n"),
])
ed('rooms/c5parapeitoArte.ts',[
("  const fogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));\n  fogo.scale.set(0.42,",
"""  // a boca da gruta: três voltas de rocha, uma atrás da outra, cada uma mais funda e mais escura; nenhuma beira reta
  const gs = [0, 1, 2].map((k) => {
    const fora = new THREE.Shape([[-12.6, 23.7], [12.6, 23.7], [12.6, 33.5], [-12.6, 33.5]].map(([a, b]) => new THREE.Vector2(a, b)));
    const furo: THREE.Vector2[] = [];
    const N = 44;
    const n = (u: number) => noise3(u * 9, k * 3.7, 0, 21) + 0.5 * noise3(u * 27, k * 3.7, 1, 22);
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const a = Math.PI * u;
      // (alta em cima do fogo, no oeste, e baixa no leste)
      const [L, A] = [11.3 - k * 1.15, 6.9 - k * 0.75 - 1.7 * (1 - u)];
      const c = Math.cos(a);
      furo.push(new THREE.Vector2(Math.sign(c) * Math.abs(c) ** 0.62 * L + n(u) * 0.55, 24.05 + Math.sin(a) ** 0.6 * A + n(u + 3) * 0.8 * Math.sin(a) ** 0.5));
    }
    // (o chão: pedras rolando na beira, com o vão da água no meio)
    for (let i = 1; i < 26; i++) {
      const x = -(11.3 - k * 1.15) * (1 - (2 * i) / 26);
      furo.push(new THREE.Vector2(x, 24.02 + (k * 0.16 + 0.5 * Math.max(0, noise3(x * 0.6, k * 5, 2, 23) + 0.12)) * Math.min(1, Math.max(0, Math.abs(x) - 1.5) / 2)));
    }
    fora.holes.push(new THREE.Path(furo));
    return pinta(new THREE.ShapeGeometry(fora).translate(0, 0, -25.93 - k * 0.42), [1.0, 0.5, 0.22][k]);
  });
  const gruta = new THREE.Mesh(juntaPedras(gs.map((q) => q.toNonIndexed())), pedraDoAbismo());
  gruta.position.copy(G(0, 0, 0));
  const fogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: kit.tallFrames[0], fog: false, alphaTest: 0.5, depthWrite: false }));
  fogo.scale.set(0.42,"""),
("  for (const o of [m, fogo]) {","  for (const o of [m, fogo, gruta]) {"),
("    m.visible = fogo.visible = perto;","    m.visible = fogo.visible = gruta.visible = perto;"),
("import { bloco, bocaGeo, pedraDoAbismo,","import { bloco, bocaGeo, juntaPedras, pedraDoAbismo,"),
])
ed('rooms/c5quemvemla.ts',[
("    ambience: {","    // (da galeria da s12, a porta entre as duas não se vê: o arco de lá é fundo e enviesado. Sem isto, a sala inteira era desenhada atrás da parede)\n    vistaSeguinte: () => !(ctx.player.pos.x < -14 && ctx.player.pos.z < -20.4),\n    ambience: {"),
])
