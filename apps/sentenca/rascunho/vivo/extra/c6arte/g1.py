def ed(p,subs):
    s=open(p).read()
    for a,b in subs:
        assert a in s,(p,a[:90]); s=s.replace(a,b,1)
    open(p,'w').write(s)
A='src/scene/rooms/c6arte.ts'
ed(A,[
# textura menos esticada
("let n = vn((u + torce) * 7, v * 3, 7, 3, 1) * 0.56 + vn((u + torce) * 17, v * 6, 17, 6, 2) * 0.27 + vn(u * 43, v * 17, 43, 17, 3) * 0.17;",
 "let n = vn((u + torce) * 8, v * 8, 8, 8, 1) * 0.54 + vn((u + torce) * 19, v * 17, 19, 17, 2) * 0.28 + vn(u * 43, v * 40, 43, 40, 3) * 0.18; // (a lasca tem o dobro da largura em altura, não mais)"),
("(y / H) * 24, 70, 24, 6)","(y / H) * 70, 70, 70, 6)"),
("const LUZES = (NL: number) => /* glsl */ `","// (`macia`: a queda larga, a do portão; nas salas ela é curta: perto da frase é claro, a dois metros já é escuro)\nconst LUZES = (NL: number, macia = false) => /* glsl */ `"),
("r += s * s * m * uLb","r += ${macia ? 's * s' : 's * exp(-0.78 * d)'} * m * uLb"),
("${LUZES(U.nl)}","${LUZES(U.nl, o.macia)}\n        ${o.veios ? VEIOS : ''}"),
("  lado?: THREE.Side;\n}\nexport function pedra6","""  lado?: THREE.Side;
  macia?: boolean; // a luz larga e o claro por toda parte (o portão, no abismo)
  relevo?: number; // quanto a luz pega nas lascas (0,11)
  muda?: boolean; // nenhuma frase a acende (a lâmina lisa): só a luz que a sala der em `extra`
  veios?: { v: THREE.Vector2; k: number; raro?: number }; // os ESTRATOS de luz, deitados: `v` = a faixa que fica sem nenhum (a da frase), `k` = a força
}
// OS ESTRATOS: veios claros que correm deitados pelas faces, partidos e desiguais, como linhas que ninguém chegou a escrever. Nunca na altura da frase
const VEIOS = /* glsl */ `
  uniform vec2 uVe; uniform float uVk; uniform float uVr;
  float veio6(float a, float y, out float h){
    float g = y + 0.055 * a - 0.34 * ru6(vec2(a * 0.23, 4.0)) - 0.05 * ru6(vec2(a * 1.9, 8.0));
    float i = floor(g / 0.92);
    float d = abs(g - (i + 0.5) * 0.92 - 0.42 * (h6(vec2(i, 3.0)) - 0.5));
    float tem = smoothstep(uVr, uVr + 0.1, ru6(vec2(a * 0.37 + i * 7.3, i * 1.7))) * smoothstep(uVe.x, uVe.x - 0.12, y) + 0.0;
    tem = max(tem, smoothstep(uVr, uVr + 0.1, ru6(vec2(a * 0.37 + i * 7.3, i * 1.7))) * smoothstep(uVe.y, uVe.y + 0.12, y));
    tem *= smoothstep(0.25, 0.45, y);
    float w = 0.008 + 0.022 * ru6(vec2(a * 2.6, i + 20.0));
    float fw = max(length(vec2(dFdx(y), dFdy(y))), 1e-4);
    float l = (1.0 - smoothstep(w, w + 1.1 * fw, d)) * step(0.3, ru6(vec2(a * 5.5, i * 3.1))) * min(1.0, w * 3.0 / fw + 0.25);
    h = exp(-d / 0.17) * tem;
    return l * tem;
  }`;
export function pedra6"""),
("  const u = { uTx:","  const V_ = o.veios;\n  const u = { ...(V_ ? { uVe: { value: V_.v }, uVk: { value: V_.k }, uVr: { value: V_.raro ?? 0.44 } } : {}), uTx:"),
("* 0.11 * (1.0 - lis6));","* ${f1(o.relevo ?? 0.11)} * (1.0 - lis6));"),
("float amb = ${f1(o.amb ?? 0.15)} * (0.72 + 0.28 * N6.y)","float amb = ${o.macia ? `${f1(o.amb ?? 0.15)} * (0.72 + 0.28 * N6.y)` : `${f1(o.amb ?? 0.06)} * (N6.y > 0.0 ? mix(0.75, 2.1, N6.y) : 0.5)`}"),
("${f1(o.luz ?? 0.4)};","${f1(o.luz ?? (o.macia ? 0.4 : 0.16))};"),
("amb + escrita6(P6, N6) + ex6 + de;","amb + ${o.muda ? '0.0' : 'escrita6(P6, N6)'} + ex6 + de;"),
("ru6(q6 * vec2(7.0, 2.4))","ru6(q6 * vec2(6.0, 4.0))"),
("          v6 = alb6 * e6 * uDimA;\n","""          v6 = alb6 * e6 * uDimA;
          ${V_ ? `if (abs(N6.y) < 0.6) { float vh; float vl = veio6(abs(vG6.x) > abs(vG6.z) ? P6.z : P6.x + 40.0, P6.y, vh); v6 += (0.34 * vl + 0.035 * vh) * uVk * uDimA; }` : ''}
"""),
("JSON.stringify({ ...o, tom: 0, liso: 0, desfaz: !!o.desfaz })","JSON.stringify({ ...o, tom: 0, liso: 0, desfaz: !!o.desfaz, veios: !!o.veios })"),
("alt?: number; sai?: number; k?: number; tem?","alt?: number; sai?: number; k?: number; tem?"),
("(o.alt ?? 3.4)","(o.alt ?? 2.6)"),
("const geo = pedra6(U, { geo: true, amb: 0.13 });\n      const chao = pedra6(U, { lajes","const geo = pedra6(U, { geo: true, amb: 0.13, macia: true });\n      const chao = pedra6(U, { macia: true, lajes"),
])
ed('src/scene/rooms/c6portaoArte.ts',[("amb: 0.12, luz: 0.7","amb: 0.12, luz: 0.7, macia: true")])
ed('src/scene/rooms/c6kit.ts',[
("tom: l.palavras.at(-1) === 'conf' ? 0.82 : 1 })","tom: l.palavras.at(-1) === 'conf' ? 0.82 : 1, veios: { v: new THREE.Vector2((l.y0 ?? 0) + (l.nivel ?? 1.9) - 0.75, (l.y0 ?? 0) + (l.nivel ?? 1.9) + 0.75), k: 1 } })"),
("? 1.45 : 1.75, alcance: 5.4","? 2.3 : 2.8, alcance: 5.4"),
])
P='src/scene/rooms/c6papelempeArte.ts'
ed(P,[
# a lisa
("    lisa: pedra6(U, { liso: 1, tom: 1.05, amb: 0.19 }),","    parede: pedra6(U, { geo: true, veios: { v: new THREE.Vector2(1.2, 2.4), k: 0.6, raro: 0.56 } }),\n    lisa: pedra6(U, { liso: 1, tom: 0.95, amb: 0.05, muda: true, luz: 0.06, extra: POLIDA }),"),
("    degrau: pedra6(U, { tom: 1.18, amb: 0.2 }),","    degrau: pedra6(U, { tom: 1.25, amb: 0.085 }),"),
("export interface SalaS1 {","""// A LÂMINA LISA: pedra polida. Nenhuma frase a acende. O corpo dela são manchas largas e fracas e veios fundos que mal se veem; de lado, ela brilha; e na
// quina do corte pega a luz de fora
const POLIDA = /* glsl */ `{
  vec2 pz = P6.zy;
  vec2 tz = pz + 1.5 * vec2(ru6(pz * 0.31), ru6(pz * 0.27 + 5.0));
  float mancha = ru6(tz * vec2(0.55, 0.3)) * 0.65 + ru6(tz * vec2(1.5, 0.75) + 9.0) * 0.35;
  float fundo = smoothstep(0.0, 0.2, abs(ru6(tz * vec2(0.8, 0.34) + 17.0) - 0.5)); // (o veio: onde o ruído cruza o meio)
  float raso = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.6);
  float lado = abs(P6.z + 2.5) - 0.25;
  float dentro = smoothstep(0.7, 1.0, P6.y) * (1.0 - smoothstep(6.9, 7.2, P6.y));
  ex6 += (0.03 + 0.13 * mancha) * (0.55 + 0.45 * fundo);
  ex6 += raso * (0.22 + 0.75 * mancha) * (0.5 + 0.5 * fundo) * (1.0 - 0.6 * smoothstep(4.0, 11.0, P6.y));
  if (abs(vG6.z) > 0.5 || abs(vG6.y) > 0.5) ex6 += P6.x > -7.139 && lado < 0.05 ? 1.5 : 0.0; // (a grossura dela, no corte)
  else ex6 += dentro * 0.75 * exp(-max(lado, 0.0) / 0.035);
}`;
// a goela da fresta: escura junto da lâmina, clara onde a rocha acaba (a luz da parede do fundo lambe a pedra de baixo e as beiras)
const GOELA = /* glsl */ `{
  float gu = clamp((-7.14 - P6.x) / 3.86, 0.0, 1.0);
  ex6 += (N6.y > 0.4 ? 2.3 : 1.7) * pow(gu, 1.9) * (0.35 + 0.65 * max(-N6.x + (N6.y > 0.4 ? 0.75 : 0.35), 0.0));
}`;

export interface SalaS1 {"""),
("    float meia = 0.2 + dx * 0.15;\n    float fz = 1.0 - smoothstep(meia * 0.75, meia * 1.1,","    float meia = 0.22 + dx * 0.15;\n    float fz = 1.0 - smoothstep(meia * 0.6, meia * 1.25,"),
("ex6 += fz * fy * (N6.y > 0.6 ? 0.95 : 0.62 *","ex6 += fz * fy * (N6.y > 0.6 ? 1.15 : 0.75 *"),
("  kit.group.add(M.malha(pedra6(A.U, { geo: true, lado: THREE.DoubleSide })));\n  A.U.linha(V(XB - 0.4, y0 + 0.4, zm), V(XB - 0.4, y1 - 0.4, zm), null, { forca: 2.4, alcance: 4.8 });\n","  kit.group.add(M.malha(pedra6(A.U, { geo: true, lado: THREE.DoubleSide, muda: true, luz: 0, amb: 0.02, relevo: 0.4, extra: GOELA })));\n"),
("  kit.group.add(paredeDoFundo(F, XB));","  kit.group.add(paredeDoFundo(F, XB), neblina());"),
# a parede do fundo
("  const [zA, zB] = F.z;\n  const [yA, yB] = F.y;\n","  // (só para se ver daqui: ela vai 9 m além da ponta norte da câmara, para encher o corte de quem se encosta nele, e some no escuro em cima; quando a s15\n  // existir, é a parede dela que conta)\n  const [zA, zB] = [-14, F.z[1]];\n  const [yA, yB] = [-4, 13];\n"),
("const h = 1.12 * passo","const h = 1.3 * passo"),
("const P = prop[li] * h * 0.68;","const P = prop[li] * h * 0.72;"),
("const alt = 0.68 * h","const alt = 0.72 * h"),
("const topo = 0.8 - 0.62 *","const topo = 0.8 - 0.74 *"),
("const some = 1 - 0.55 * THREE.MathUtils.smoothstep(y, 1.5, 8);","const some = 1 - 0.94 * THREE.MathUtils.smoothstep(y, 6, 11.5);"),
("[0.86, 0.86, topo, topo], tom);","[1, 1, topo, topo], tom);"),
("[1.7, 1.7, 0.6, 0.6], tom)","[2.4, 2.4, 0.6, 0.6], tom)"),
("null, 0.05, tom);\n      for","null, 0.02, tom);\n      for"),
("null, 0.5, tom);\n      z = b;","null, 0.18, tom);\n      z = b;"),
("null, 0.1, 0.6);\n  const N = 6;","null, 0.02, 0.6);\n  const N = 6;"),
])
s=open(P).read()
i=s.index("    quad([V(X(u), yB, zA), V(X(v), yB, zA)"); j=s.index("\n",i); s=s[:i]+s[j+1:]
i=s.index("          float l = min(0.6 * vD.y"); j=s.index("          gl_FragColor = vec4(vec3(l, l, l * 1.03)",i)
s=s[:i]+"""          float l = 0.62 * vD.y * t * vD.x;
          float alto = 1.0 - 0.94 * smoothstep(7.0, 12.0, vP.y);
          if (vD.z > 0.5) {
            float halo = texture2D(uAt, vU, 3.2).r;
            float a = texture2D(uAt, vU).r;
            l = l * 0.75 + halo * 0.55 * min(vD.y, 1.0);
            l = mix(min(l, 0.42), 1.0, smoothstep(0.1, 0.36, a) * alto);
          } else l = min(l, 1.0);
          // (entre o cinza mais claro e o branco não há pedra: só o marfim das frases acendíveis)
          l = l > 0.47 ? max(l, 0.86) : min(l, 0.42);
          // o ar entre aqui e lá, claro do que ela dá: o escuro das juntas sobe
          l = max(l, mix(l, 0.1, clamp((vZ - 9.0) / 22.0, 0.0, 0.5)));
"""+s[j:]
i=s.index("// ══ A ÁGUA ══")
s=s[:i]+"""// O AR entre a goela e a parede: uma névoa parada, acesa por ela, que anda devagar (um desenho)
function neblina() {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 15).rotateY(Math.PI / 2).translate(-13.6, 4, -2.5),
    new THREE.ShaderMaterial({
      uniforms: { uT: fxClock, uDim: fxDim },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        varying vec3 vP; uniform float uT; uniform float uDim;
        float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + 1.0), f.x), f.y); }
        void main(){
          vec2 q = vP.zy * vec2(0.5, 0.9) + vec2(uT * 0.03, 0.0);
          float f = n(q + n(q * 1.7) * 1.2) * 0.6 + n(q * 2.6 - uT * 0.02) * 0.4;
          float baixo = 1.0 - smoothstep(-1.0, 4.5, vP.y);
          float v = (0.025 + 0.13 * baixo) * smoothstep(0.2, 0.8, f) * (1.0 - smoothstep(6.0, 9.0, vP.y));
          gl_FragColor = vec4(vec3(v) * uDim, 1.0);
        }`,
    }),
  );
  m.renderOrder = 2;
  return enfeite(m);
}

"""+s[i:]
# paredes da caixa com estratos
s=s.replace("    M.bloco([[-w / 2 + 0.15, H - h + q]","    M.bloco([[-w / 2 + 0.15, H - h + q]",1)
i=s.index("  // as lascas de uma lâmina que se partiu"); j=s.index("  kit.group.add(M.malha(A.pecas));",i)
s=s[:j]+"  kit.group.add(M.malha(A.parede));"+s[j+len("  kit.group.add(M.malha(A.pecas));"):]
s=s.replace("{ forca: 1.0, alcance: 4 }","{ forca: 1.5, alcance: 4 }")
open(P,'w').write(s)
