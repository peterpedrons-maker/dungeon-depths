B='/home/user/dungeon-depths/apps/sentenca/src/scene/rooms/'
def ed(p,prs):
    s=open(B+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b)
    open(B+p,'w').write(s)
ed('juiz.ts',[("const RULE_Y = 10.0;","export const RULE_Y = 10.0;"),("const BACK = { f: -12.8,","export const BACK = { f: -12.8,"),("const SEAT = { f: -11.2,","export const SEAT = { f: -11.2,")])
ed('c7escrita.ts',[
("import { glyphSeq, pxTex } from '../fundo';","import { glyphsOf } from '../../story/lexicon';\nimport { makeWordGlow } from '../firefx';\nimport { glyphSeq, pxTex } from '../fundo';\nimport { CELL, GLYPH_SIZE, PAD } from '../glyphcell';"),
("// O PONTO DE LUZ: a coluna","""// UMA FILA QUE ASSENTA NA ESTELA (s2): os símbolos dela a giz, numa fita que vem pelo ar, para direita e lisa na pedra, e acende símbolo a símbolo com o mesmo traço de luz de qualquer palavra
// talhada (firefx.ts). `CEL` = o tamanho de um símbolo na pedra (m); `PASSO_CEL` = de um símbolo ao seguinte
export const CEL = 1.9;
const PASSO_CEL = 1.33; // (em células)
export class FilaDaEstela {
  mesh: THREE.Mesh;
  larga: number; // (m, na pedra)
  n: number;
  private N = 40;
  private luzes: ReturnType<typeof makeWordGlow>[] = [];
  private grupo = new THREE.Group();
  private p = new THREE.Vector3();
  // `y`, `z` = o meio da fila na pedra
  constructor(raiz: THREE.Object3D, palavras: string[], y: number, z: number, seed: number) {
    const H = CELL + 2 * PAD;
    this.n = palavras.length;
    const un = (this.n - 1) * PASSO_CEL + 1;
    const c = document.createElement('canvas');
    c.width = Math.round(un * CELL + 2 * PAD);
    c.height = H;
    const g = c.getContext('2d')!;
    const px = (i: number) => PAD + (0.5 + i * PASSO_CEL) * CELL;
    palavras.forEach((w, i) => {
      const def = glyphsOf(w)[0];
      drawGlyphPart(g, def, px(i), H / 2, GLYPH_SIZE, 'rgba(12,12,14,0.9)', 1, 12); // (a sombra do traço: lê-se diante da pedra clara)
      drawGlyphPart(g, def, px(i), H / 2, GLYPH_SIZE, CAL7, 1, 6);
    });
    const alto = (H / CELL) * CEL;
    this.larga = (c.width / CELL) * CEL;
    const geo = new THREE.BufferGeometry();
    const [uv, idx]: number[][] = [[], []];
    for (let i = 0; i <= this.N; i++) {
      uv.push(i / this.N, 0, i / this.N, 1);
      if (i < this.N) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((this.N + 1) * 6), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    this.alto = alto;
    this.mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: pxTex(c, false), alphaTest: 0.35, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = this.mesh.visible = false;
    this.mesh.userData.noCollide = this.mesh.userData.noPlan = true;
    this.grupo.position.set(0, y, z + 0.012);
    this.grupo.visible = false;
    raiz.add(this.mesh, this.grupo);
    palavras.forEach((w, i) => {
      const base = new THREE.Mesh(new THREE.PlaneGeometry(alto, alto));
      base.visible = false;
      base.position.x = ((px(i) - c.width / 2) / CELL) * CEL;
      this.grupo.add(base);
      this.luzes.push(makeWordGlow(base, w, new THREE.Vector3(0, 0, 1), seed + i * 7));
    });
    this.grupo.traverse((o) => (o.userData.noCollide = o.userData.noPlan = o.userData.noShadow = true));
  }
  private alto: number;
  xDe(i: number) {
    return ((PAD + (0.5 + i * PASSO_CEL) * CELL) / CELL) * CEL - this.larga / 2;
  }
  some() {
    this.mesh.visible = this.grupo.visible = false;
  }
  // o meio da fita a `s` m do começo do caminho; `k` = o tamanho dela (1 = o da pedra); `solta` = quanto está fora da pedra (m); `vivo` = 0 parada na pedra, 1 a respirar no ar
  poe(s: number, L: number, k: number, solta: number, vivo: number, caminho: (s: number, p: THREE.Vector3) => void, t: number) {
    const a = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const p = this.p;
    const h = (this.alto * k) / 2;
    for (let i = 0; i <= this.N; i++) {
      const q = s + (i / this.N - 0.5) * this.larga * k;
      caminho(Math.max(0, Math.min(L, q)), p);
      const y = p.y + vivo * 0.06 * Math.sin(t * 1.1 + q * 0.5);
      a.setXYZ(i * 2, p.x, y - h, p.z + solta);
      a.setXYZ(i * 2 + 1, p.x, y + h, p.z + solta);
    }
    a.needsUpdate = true;
    this.mesh.visible = true;
  }
  // `aceso(i)` = 0..1; `ritmo` = quanto mais devagar do que o Fogo do jogador a luz escreve
  acende(aceso: (i: number) => number, na: boolean, dt: number, t: number, ritmo: number) {
    this.grupo.visible = na;
    if (na) this.luzes.forEach((l, i) => l.update(aceso(i), true, dt * ritmo, t));
  }
}

// O PONTO DE LUZ: a coluna"""),
])
s=open(B+'c7juizArte.ts').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
a=s.index("// ══ O CAMINHO DAS LINHAS ══"); b=s.index("type Fase = 'branco'")
s=s[:a]+"""// ══ O CAMINHO DAS LINHAS ══ da boca por onde ele veio, pela esquerda dele, a subir, até a pedra clara do espaldar (a ESTELA: o risco do §210); dali para a parede do lado. Quem está na luz
// lê-as sempre da esquerda para a direita. Cada linha vem numa fita só e assenta em DUAS filas em cima do risco (as primeiras palavras em cima): numa só, cada símbolo teria metade do tamanho
const Z_ESTELA = BACK.f + 0.05;
const Y_FILA = [RULE_Y + 3.62, RULE_Y + 1.28]; // o meio da fila de cima, e o da de baixo
const caminhoDe = (y: number) => {
  const c = new THREE.CatmullRomCurve3(
    [V(0, 3.4, BACK + 2.4), V(-1.4, 3.5, 8.3), V(-6.4, 4.4, 3.4), V(-9.4, 6.4, -3.4), V(-8.2, y - 1.6, -9.2), V(-5.7, y - 0.1, -11.7), V(-3.8, y, Z_ESTELA), V(-2.5, y, Z_ESTELA), V(-1.2, y, Z_ESTELA), V(0, y, Z_ESTELA), V(1.2, y, Z_ESTELA), V(2.5, y, Z_ESTELA), V(3.8, y, Z_ESTELA), V(5.7, y - 0.1, -11.7), V(9.4, y - 2, -9.2), V(15.2, 5.6, -5.2), V(20.2, 2.5, -1.5), V(BOCA7.x + 0.6, BOCA7.y, 0)],
    false,
    'centripetal',
  );
  c.arcLengthDivisions = 500;
  const L = c.getLength();
  let [m, S] = [1e9, 0];
  for (let i = 0; i <= 600; i++) {
    const p = c.getPointAt(i / 600);
    if (p.z < -12 && Math.abs(p.x) < m) [m, S] = [Math.abs(p.x), (i / 600) * L];
  }
  return { L, S, em: (s: number, p: THREE.Vector3) => void c.getPointAt(Math.max(0, Math.min(1, s / L)), p) };
};
// OS TEMPOS (s). Cada linha: voa (`vem`); assenta; acende, um símbolo a cada `simbolo`; fica inteira acesa (`inteira`); apaga (`apaga`); solta-se a giz e vai (`vai`). A seguinte sai da boca `passo` s
// depois da anterior: vem a caminho enquanto a outra parte. A última abre a parede (`abre`)
export const TEMPO7 = { nada: 2, passo: 5.9, vem: 4.4, simbolo: 0.36, inteira: 1.2, apaga: 0.9, vai: 3.8, abre: 2.4, pensa: 1.5, volta: 2.6, branco: 0.9 };
// (de cada linha, em segundos desde que saiu da boca) quando assenta, quando está toda acesa, quando começa a apagar, quando parte, e quando acaba de entrar na parede
export const marcos7 = (n: number) => {
  const T = TEMPO7;
  const toda = T.vem + n * T.simbolo;
  return { assenta: T.vem, toda, apaga: toda + T.inteira, parte: toda + T.inteira + T.apaga, fim: toda + T.inteira + T.apaga + T.vai };
};
// A LEITURA: a luz por cima da cadeira, um pulso por símbolo, de força e duração desiguais, como quem lê em silêncio e move a boca. As forças de cada linha têm sempre a mesma média (nenhuma palavra
// pesa mais do que outra: `voce condenado` lê-se como todas)
const PULSOS = C7_LINHAS.map((l, i) => {
  let k = 4099 + i * 733;
  const rnd = () => ((k = (k * 16807) % 2147483647) & 0xffff) / 0x10000;
  rnd();
  const f = l.map(() => 0.35 + 0.65 * rnd());
  const media = f.reduce((a, b) => a + b, 0) / f.length;
  return f.map((v) => ({ f: (v / media) * 0.68, atraso: 0.02 + 0.09 * rnd(), sobe: 0.05 + 0.06 * rnd(), cai: 0.2 + 0.24 * rnd() }));
});
const pulsoEm = (i: number, u: number) => {
  let v = 0;
  PULSOS[i].forEach((p, j) => {
    const d = u - TEMPO7.vem - j * TEMPO7.simbolo - p.atraso;
    if (d > 0) v = Math.max(v, p.f * (d < p.sobe ? d / p.sobe : Math.max(0, 1 - (d - p.sobe) / p.cai) ** 1.4));
  });
  return v;
};

"""+s[b:]
r("import { exhaleAt, makeJuizSet } from './juiz';","import { BACK as ESTELA, exhaleAt, makeJuizSet, MOUTH, RULE_Y } from './juiz';")
s=s.replace("const Z_ESTELA = BACK.f + 0.05;","const Z_ESTELA = ESTELA.f + 0.05;")
r("import { brancoEm, Faixas, farol7, LinhaQuePassa } from './c7escrita';","import { brancoEm, Faixas, farol7, FilaDaEstela } from './c7escrita';\nimport { PER_GLYPH } from '../firefx';")
r("AS SETE LINHAS passam, a giz, por diante da cadeira, e entram na parede do lado. A última abre-a. O Juiz não faz nada, e ninguém levanta a cabeça.","AS SETE LINHAS sobem, a giz, até a pedra clara do espaldar; cada uma assenta em cima do risco, acende símbolo a símbolo, apaga, solta-se e entra na parede do lado. A última abre-a. A luz\n//    por cima da cadeira mexe-se com a leitura; o Juiz não diz nada, e ninguém levanta a cabeça.")
a=s.index("  const linhas = C7_LINHAS.map((l) => new LinhaQuePassa"); b=s.index("  // o pó que cada uma larga ao entrar na parede")
s=s[:a]+"""  const via = Y_FILA.map(caminhoDe);
  const linhas = C7_LINHAS.map((l, i) => {
    const corte = l.length > 2 ? Math.ceil(l.length / 2) : 0; // (a de duas palavras fica toda na fila de baixo, em cima do risco)
    const filas = [l.slice(0, corte), l.slice(corte)].map((w, f) => (w.length ? new FilaDaEstela(raiz, w, Y_FILA[f], Z_ESTELA, 7300 + i * 40 + f * 20) : null));
    return { n: l.length, corte, filas, m: marcos7(l.length) };
  });
  // onde vai o meio da fila `f`, `u` s depois de a linha sair da boca. No ar é uma fita só, com as últimas palavras à frente (lê-se da esquerda para a direita): a fila de baixo vai à frente da de cima
  const AR = 0.5; // (o tamanho dela no ar)
  const ondeVai = (l: (typeof linhas)[number], f: number, u: number) => {
    const { S, L } = via[f];
    const [a, b] = l.filas;
    const atras = a && b && f === 0 ? ((a.larga + b.larga) / 2 + 0.7) * AR : 0;
    const ini = -(b!.larga / 2) * AR - 0.1;
    let d: number; // (a distância ao meio da estela)
    if (u < T.vem) d = (ini - S) * Math.pow(1 - u / T.vem, 2.1);
    else if (u < l.m.parte) d = 0;
    else d = (L - S + ((a?.larga ?? 0) + b!.larga) * AR + 0.8) * Math.pow((u - l.m.parte) / T.vai, 1.9);
    const longe = ss(Math.abs(d), 0, 7);
    d -= atras * longe;
    return { s: S + d, k: 1 - (1 - AR) * ss(Math.abs(d), 0.8, 9), solta: 0.7 * ss(Math.abs(d), 0.02, 1.4), vivo: longe };
  };
"""+s[b:]
r("  const FIM = 6 * T.passo + T.vem + T.para + T.vai;\n  const meio = V(0, 0, 0);","  const FIM = 6 * T.passo + marcos7(2).fim;\n  const meio = V(0, 0, 0);\n  // a luz da leitura: por cima da cadeira, fria e clara, e a que a linha acesa deixa na pedra em volta\n  const leitura = kit.light(0, MOUTH.y + 1.2, ESTELA.f + 2.6, 0xf4efe2, 0);\n  leitura.range = 9;\n  const acesa = kit.light(0, RULE_Y + 2.4, ESTELA.f + 1.9, 0xffc870, 0);\n  acesa.range = 8;\n  let le = 0; // (0..1) o pulso de agora")
r("  const som = somDasLinhas(ctx, T);","  const som = somDasLinhas(ctx, { vem: T.vem, para: 4 * T.simbolo + T.inteira + T.apaga, vai: T.vai });")
# solta com lugar
r("  const solta = (n: number) => {\n    for (let i = 0; i < n; i++, pi = (pi + 1) % NP) {\n      pPos.set([22.55 - Math.random() * 0.1, BOCA7.y + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.3], pi * 3);\n      pVel.splice(pi * 3, 3, -Math.random() * 0.7, (Math.random() - 0.3) * 0.6, (Math.random() - 0.5) * 0.7);",
"""  const solta = (n: number, daEstela = 0) => {
    for (let i = 0; i < n; i++, pi = (pi + 1) % NP) {
      if (daEstela) {
        pPos.set([(Math.random() - 0.5) * daEstela, RULE_Y + 0.3 + Math.random() * 4, Z_ESTELA + 0.1], pi * 3);
        pVel.splice(pi * 3, 3, Math.random() * 0.5, Math.random() * 0.2, 0.15 + Math.random() * 0.5);
        pVida[pi] = 0;
        continue;
      }
      pPos.set([22.55 - Math.random() * 0.1, BOCA7.y + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.3], pi * 3);
      pVel.splice(pi * 3, 3, -Math.random() * 0.7, (Math.random() - 0.3) * 0.6, (Math.random() - 0.5) * 0.7);""")
r("    linhasEm: (s: number) => void ((fase = 'concha'), (luz = 1), (veu = 0), (chegou = 99), (tl = s)),","""    linhasEm(s: number) {
      fase = 'concha';
      luz = 1;
      veu = 0;
      chegou = 99;
      tl = Math.max(0, s - 4);
      while (tl < s) (tl += 0.05), passam(0.05, 0);
    },
    marcos: marcos7,""")
r("      for (const l of linhas) l.mesh.visible = false;\n","      for (const l of linhas) for (const f of l.filas) f?.some();\n      le = acesa.intensity = 0;\n")
a=s.index("        linhas.forEach((l, i) => {\n          const u = tl - i * T.passo;"); b=s.index("        // ── a última entra, e a parede abre-se")
s=s[:a]+"""        passam(anda && chegou > T.nada ? dt : 0, t);
        // o dado segue com os olhos a que está a ser lida, ou a que vem a caminho, sem parar em marca nenhuma
        if (tl > 0 && tl < FIM && anda) {
          const i = Math.max(0, Math.min(6, Math.floor((tl - 2) / T.passo)));
          const q = ondeVai(linhas[i], 1, Math.max(0, tl - i * T.passo));
          via[1].em(q.s, meio);
          ctx.dieLook(meio, 0.4);
        }
"""+s[b:]
r("  return {\n    set,\n    aberta","""  // as linhas, `dt` s depois do quadro de antes (com ele fora, `dt` = 0: tudo fica como estava)
  const passam = (dt: number, t: number) => {
    le = 0;
    let brilho = 0;
    linhas.forEach((l, i) => {
      const u = tl - i * T.passo;
      const on = u > 0 && u < l.m.fim;
      if (!on) {
        for (const f of l.filas) f?.some();
        return;
      }
      const naPedra = u > T.vem - 0.05 && u < l.m.parte + 0.4;
      l.filas.forEach((f, j) => {
        if (!f) return;
        const q = ondeVai(l, j, u);
        f.poe(q.s, via[j].L, q.k, q.solta, q.vivo, via[j].em, t);
        const i0 = j ? l.corte : 0;
        f.acende((k) => (u >= T.vem + (i0 + k) * T.simbolo && u < l.m.apaga ? 1 : 0), naPedra, dt, t, PER_GLYPH / (T.simbolo * 0.92));
        if (j === 1) {
          const naParede = q.s + (f.larga * q.k) / 2 > via[1].L;
          som.linha(i, u, naParede, PAREDE7);
        }
        if (dt > 0 && q.s + (f.larga * q.k) / 2 > via[j].L && q.s - (f.larga * q.k) / 2 < via[j].L && Math.random() < dt * 40) solta(1);
      });
      if (dt > 0 && u >= l.m.parte && u - dt < l.m.parte) solta(16, 6);
      le = Math.max(le, pulsoEm(i, u));
      brilho = Math.max(brilho, Math.min(1, Math.max(0, (u - T.vem) / (l.n * T.simbolo))) * (1 - ss(u, l.m.apaga, l.m.apaga + 0.7)));
    });
    acesa.intensity = 9 * brilho;
  };

  return {
    set,
    aberta""")
r("breath: resp ?? null,","breath: resp === undefined ? null : 0.95 * le,")
r("      larga.intensity = 44 * L;","      leitura.intensity = 34 * le * L;\n      larga.intensity = 44 * L * (1 + 0.1 * le);")
r("          if (abre === 0) solta(NP), som.abre","          if (abre === 0) (le = 0), solta(NP), som.abre")
open(B+'c7juizArte.ts','w').write(s)
