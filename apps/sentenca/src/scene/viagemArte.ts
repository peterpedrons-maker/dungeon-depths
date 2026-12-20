// A ARTE DA VIAGEM (DESIGN.md §239): o POÇO e a CABINE do elevador que liga as duas metades do mundo (a regra do Pedro, CLAUDE.md «O MUNDO EM
// DUAS METADES»: o carregamento é a própria viagem). O motor (engine/viagem.ts) é dono da viagem; aqui fica só o desenho, para o cenógrafo
// vestir sem mexer no motor.
//
// O CONTRATO com o motor:
//  · coordenadas locais: a origem é o MEIO do poço, na altura do chão de CIMA; o poço desce até y = -queda; o lado da PORTA (por onde se entra
//    em cima e se sai embaixo) é o +Z. O motor gira e põe o `grupo` no mundo;
//  · `cabine`: o grupo da cabine, com a origem no meio do chão dela; o motor só muda o `position.y` (de 0 a -queda);
//  · `porta(k)`: a grade da cabine, 0 = fechada, 1 = aberta (sobe);
//  · `tick(dt, t, v)`: a cada quadro, com a altura da cabine, a velocidade, o quanto já desceu (0..1) e se está parada no meio (o tranco);
//  · `dispose()`.
// A DESCIDA CONTA A PASSAGEM (Pedro, 20/12: «uma transição de cenário que seja boa… a iluminação começa a alterar nesse capítulo»): em cima, a
// cantaria da Casa (o tijolo dos capítulos 1 a 3, a luz quente da lanterna); no meio, a rocha bruta com veios e água escorrendo; embaixo, os
// blocos grandes e gastos do TEMPLO ANTIGO e o LÍQUEN de luz fria que nasce onde a água passa (a luz do capítulo 4).
import * as THREE from 'three';

export interface ViagemArte {
  grupo: THREE.Group;
  cabine: THREE.Group;
  porta(k: number): void;
  tick(dt: number, t: number, v: { y: number; vel: number; k: number; parada: boolean }): void;
  dispose(): void;
}

const R = 1.75; // o meio-lado de dentro do poço
const VAO = { w: 2.2, h: 2.5 }; // a boca do poço, em cima e embaixo, no lado da porta

// um padrão de pixel simples por canvas (o cenógrafo troca pelos do kit)
function textura(desenha: (g: CanvasRenderingContext2D, n: number) => void, n = 64, rep: [number, number] = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const g = c.getContext('2d')!;
  desenha(g, n);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function criaArteViagem(o: { queda: number }): ViagemArte {
  const Q = o.queda;
  const grupo = new THREE.Group();
  grupo.name = 'viagem';
  const solta: { dispose(): void }[] = [];
  const mat = (m: THREE.Material) => (solta.push(m), m);
  const geo = <G extends THREE.BufferGeometry>(g: G) => (solta.push(g), g);

  // ── as três pedras do poço, de cima para baixo ──
  const tijolo = textura((g, n) => {
    g.fillStyle = '#5a4436';
    g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 8)
      for (let x = (y / 8) % 2 ? -8 : 0; x < n; x += 16) {
        const v = 0.85 + 0.3 * hash(x, y);
        g.fillStyle = `rgb(${Math.round(120 * v)},${Math.round(92 * v)},${Math.round(72 * v)})`;
        g.fillRect(x + 1, y + 1, 14, 6);
      }
  });
  const rocha = textura((g, n) => {
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = 0.55 + 0.35 * hash(Math.floor(x / 3), Math.floor(y / 2)) + 0.15 * Math.sin(y * 0.4 + x * 0.05);
        g.fillStyle = `rgb(${Math.round(70 * v)},${Math.round(66 * v)},${Math.round(64 * v)})`;
        g.fillRect(x, y, 1, 1);
      }
  });
  const templo = textura((g, n) => {
    g.fillStyle = '#2c3130';
    g.fillRect(0, 0, n, n);
    for (let y = 0; y < n; y += 21)
      for (let x = (y / 21) % 2 ? -16 : 0; x < n; x += 32) {
        const v = 0.8 + 0.3 * hash(x + 3, y + 7);
        g.fillStyle = `rgb(${Math.round(92 * v)},${Math.round(98 * v)},${Math.round(92 * v)})`;
        g.fillRect(x + 1, y + 1, 30, 19);
        // o relevo gasto (um risco de glifo velho em alguns blocos)
        if (hash(x, y) > 0.6) {
          g.fillStyle = 'rgba(30,34,33,0.7)';
          g.fillRect(x + 10, y + 6, 2, 8);
          g.fillRect(x + 10, y + 6, 8, 2);
        }
      }
  });
  const mTij = mat(new THREE.MeshLambertMaterial({ map: tijolo }));
  const mRoc = mat(new THREE.MeshLambertMaterial({ map: rocha }));
  const mTem = mat(new THREE.MeshLambertMaterial({ map: templo }));
  solta.push(tijolo, rocha, templo);

  // um trecho de parede do poço (as 4 paredes), de y0 a y1, com o material dele; o lado +Z tem a boca em cima (y 0..VAO.h) e embaixo
  const trecho = (y0: number, y1: number, m: THREE.Material, rep: number) => {
    const h = y1 - y0;
    const mk = (w: number, hh: number, x: number, y: number, z: number, ry: number) => {
      const g = geo(new THREE.PlaneGeometry(w, hh));
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w / 2) * rep, uv.getY(i) * (hh / 2) * rep);
      const me = new THREE.Mesh(g, m);
      me.position.set(x, y, z);
      me.rotation.y = ry;
      grupo.add(me);
    };
    mk(2 * R, h, 0, (y0 + y1) / 2, -R, 0); // o fundo (-Z), virado para dentro
    mk(2 * R, h, -R, (y0 + y1) / 2, 0, Math.PI / 2);
    mk(2 * R, h, R, (y0 + y1) / 2, 0, -Math.PI / 2);
    // o +Z, com as bocas: cortado em pedaços onde a faixa encosta numa boca
    const bocas = [
      [0, VAO.h],
      [-Q, -Q + VAO.h],
    ].filter(([a, b]) => b > y0 && a < y1);
    if (!bocas.length) mk(2 * R, h, 0, (y0 + y1) / 2, R, Math.PI);
    else {
      const [a, b] = bocas[0];
      const lo = Math.max(y0, a);
      const hi = Math.min(y1, b);
      const lado = (2 * R - VAO.w) / 2;
      mk(lado, hi - lo, -R + lado / 2, (lo + hi) / 2, R, Math.PI);
      mk(lado, hi - lo, R - lado / 2, (lo + hi) / 2, R, Math.PI);
      if (y1 > hi) mk(2 * R, y1 - hi, 0, (hi + y1) / 2, R, Math.PI);
      if (lo > y0) mk(2 * R, lo - y0, 0, (y0 + lo) / 2, R, Math.PI);
    }
  };
  // em cima a Casa (3 m acima do chão de cima até 5 m abaixo), a rocha no meio, o templo nos últimos 7 m
  const t1 = -5;
  const t2 = -Q + 7;
  trecho(t1, 4, mTij, 0.5);
  trecho(t2, t1, mRoc, 0.35);
  trecho(-Q - 0.2, t2, mTem, 0.3);
  // as emendas: uma cinta de pedra onde a Casa acaba (a última fiada assentada) e onde o templo começa (a cornija quebrada)
  for (const [y, m] of [
    [t1, mTij],
    [t2, mTem],
  ] as [number, THREE.Material][]) {
    for (let k = 0; k < 4; k++) {
      const b = new THREE.Mesh(geo(new THREE.BoxGeometry(2 * R, 0.22, 0.18)), m);
      const a = (k * Math.PI) / 2;
      b.position.set(Math.sin(a) * (R - 0.09), y, Math.cos(a) * (R - 0.09));
      b.rotation.y = a;
      if (k === 0 && y === t1) continue; // (o lado da porta: a boca de cima já fica perto)
      grupo.add(b);
    }
  }
  // o teto do poço (lá em cima, escuro) e o fundo (o chão de baixo, a 20 cm sob o chão da cabine parada)
  const teto = new THREE.Mesh(geo(new THREE.PlaneGeometry(2 * R, 2 * R)), mat(new THREE.MeshBasicMaterial({ color: 0x050405 })));
  teto.rotation.x = Math.PI / 2;
  teto.position.y = 4;
  grupo.add(teto);
  const fundo = new THREE.Mesh(geo(new THREE.PlaneGeometry(2 * R, 2 * R)), mTem);
  fundo.rotation.x = -Math.PI / 2;
  fundo.position.y = -Q - 0.2;
  grupo.add(fundo);

  // ── a ÁGUA que escorre pela rocha (o capítulo 4 começa pela água: ela se ouve antes de se ver) ──
  const filetes: THREE.Mesh[] = [];
  const mAgua = mat(new THREE.MeshBasicMaterial({ color: 0x7a9692, transparent: true, opacity: 0.55, depthWrite: false }));
  for (let k = 0; k < 3; k++) {
    const f = new THREE.Mesh(geo(new THREE.PlaneGeometry(0.06, t1 - t2)), mAgua);
    const lado = [-1, 1, -1][k];
    f.position.set(lado * (R - 0.02), (t1 + t2) / 2, -0.9 + k * 0.8);
    f.rotation.y = lado * -Math.PI / 2;
    grupo.add(f);
    filetes.push(f);
  }

  // ── o LÍQUEN: manchas de luz fria embaixo, mais densas quanto mais fundo (a luz do capítulo 4) ──
  const liquen = new THREE.Group();
  const mLiq = new THREE.MeshBasicMaterial({ color: 0x7fd6c4 });
  solta.push(mLiq);
  const gLiq = geo(new THREE.PlaneGeometry(0.07, 0.07));
  for (let k = 0; k < 140; k++) {
    const d = hash(k, 3); // 0 em cima do trecho, 1 no fundo
    const y = t1 - 2 - (Math.pow(d, 0.6) * (Q + t1 - 2));
    if (y > t2 + 4 && hash(k, 9) > 0.25) continue; // (na rocha, só uns pontos; o grosso no templo)
    const lado = Math.floor(hash(k, 5) * 4);
    const a = (lado * Math.PI) / 2;
    const s = (hash(k, 7) - 0.5) * 2 * (R - 0.1);
    const p = new THREE.Mesh(gLiq, mLiq);
    p.position.set(Math.sin(a) * (R - 0.01) + Math.cos(a) * s, y, Math.cos(a) * (R - 0.01) - Math.sin(a) * s);
    p.rotation.y = a + Math.PI;
    p.scale.setScalar(0.6 + 1.6 * hash(k, 11));
    if (lado === 0 && y > -Q - 0.2 && y < -Q + VAO.h + 0.1 && Math.abs(s) < VAO.w / 2) continue; // (não na boca de baixo)
    liquen.add(p);
  }
  grupo.add(liquen);
  // a luz que sobra do líquen, lá embaixo (fria e fraca; acende conforme a cabine chega)
  const luzFria = new THREE.PointLight(0x6fd0c0, 0, 9, 1.6);
  luzFria.position.set(0, -Q + 2.2, 0);
  grupo.add(luzFria);

  // ── a CABINE: a gaiola de ferro, o piso de tábuas, o teto fechado (de dentro não se vê o alto do poço), a lanterna ──
  const cabine = new THREE.Group();
  grupo.add(cabine);
  const L = 1.25; // o meio-lado da cabine
  const H = 2.45;
  const mFerro = mat(new THREE.MeshLambertMaterial({ color: 0x2b2624 }));
  const mPiso = mat(new THREE.MeshLambertMaterial({ color: 0x4a3626 }));
  const piso = new THREE.Mesh(geo(new THREE.BoxGeometry(2 * L, 0.1, 2 * L)), mPiso);
  piso.position.y = -0.05;
  cabine.add(piso);
  const tetoC = new THREE.Mesh(geo(new THREE.BoxGeometry(2 * L, 0.08, 2 * L)), mFerro);
  tetoC.position.y = H;
  cabine.add(tetoC);
  const gBarra = geo(new THREE.BoxGeometry(0.045, H, 0.045));
  const gCanto = geo(new THREE.BoxGeometry(0.09, H, 0.09));
  for (const [x, z] of [
    [-L, -L],
    [L, -L],
    [-L, L],
    [L, L],
  ]) {
    const c = new THREE.Mesh(gCanto, mFerro);
    c.position.set(x, H / 2, z);
    cabine.add(c);
  }
  // as grades dos três lados fechados (-Z, -X, +X) e as cintas
  const gCinta = geo(new THREE.BoxGeometry(2 * L, 0.06, 0.06));
  for (let lado = 0; lado < 3; lado++) {
    const a = [0, Math.PI / 2, -Math.PI / 2][lado];
    const face = new THREE.Group();
    face.rotation.y = a;
    for (let k = 1; k < 9; k++) {
      const b = new THREE.Mesh(gBarra, mFerro);
      b.position.set(-L + (k * 2 * L) / 9, H / 2, -L);
      face.add(b);
    }
    for (const y of [0.05, 1.05, H - 0.05]) {
      const c = new THREE.Mesh(gCinta, mFerro);
      c.position.set(0, y, -L);
      face.add(c);
    }
    cabine.add(face);
  }
  // a GRADE da porta (+Z), que sobe para abrir
  const grade = new THREE.Group();
  for (let k = 1; k < 9; k++) {
    const b = new THREE.Mesh(gBarra, mFerro);
    b.position.set(-L + (k * 2 * L) / 9, H / 2, L);
    grade.add(b);
  }
  for (const y of [0.15, 1.05, H - 0.15]) {
    const c = new THREE.Mesh(gCinta, mFerro);
    c.position.set(0, y, L);
    grade.add(c);
  }
  cabine.add(grade);
  // a lanterna (a luz quente que vai junto: a última luz da Casa)
  const lanterna = new THREE.Mesh(geo(new THREE.BoxGeometry(0.16, 0.24, 0.16)), mat(new THREE.MeshBasicMaterial({ color: 0xffc070 })));
  lanterna.position.set(-L + 0.25, H - 0.35, -L + 0.25);
  cabine.add(lanterna);
  const luzQuente = new THREE.PointLight(0xffb070, 5, 7, 1.7);
  luzQuente.position.copy(lanterna.position);
  cabine.add(luzQuente);
  // as correntes: do teto da cabine para cima, até sumirem no escuro
  const mCorr = mat(new THREE.MeshLambertMaterial({ color: 0x1d1a19 }));
  const correntes: THREE.Mesh[] = [];
  for (const x of [-0.55, 0.55]) {
    const c = new THREE.Mesh(geo(new THREE.BoxGeometry(0.05, 1, 0.05)), mCorr);
    c.position.set(x, H, 0);
    cabine.add(c);
    correntes.push(c);
  }

  let gradeK = 0;
  return {
    grupo,
    cabine,
    porta(k) {
      gradeK = Math.max(0, Math.min(1, k));
      grade.position.y = gradeK * (H - 0.25);
    },
    tick(dt, t, v) {
      // as correntes vão até o teto do poço (4 m acima do chão de cima), qualquer que seja a altura da cabine
      const alto = 4 - (v.y + H);
      for (const c of correntes) {
        c.scale.y = Math.max(0.01, alto);
        c.position.y = H + alto / 2;
        c.rotation.z = v.parada ? 0.02 * Math.sin(t * 9) : 0;
      }
      // a lanterna balança um pouco com a descida e com o tranco
      luzQuente.intensity = 5 * (0.92 + 0.08 * Math.sin(t * 7.3)) * (1 - 0.35 * v.k);
      // o líquen e a luz fria acordam conforme a cabine desce (a luz do capítulo 4)
      luzFria.intensity = 4 * Math.max(0, Math.min(1, (v.k - 0.55) / 0.4));
      mLiq.color.setRGB(0.5 + 0.1 * Math.sin(t * 1.3), 0.84, 0.77);
      for (const f of filetes) {
        const m = f.material as THREE.MeshBasicMaterial;
        m.opacity = 0.45 + 0.15 * Math.sin(t * 3 + f.position.z * 4);
      }
      void dt;
    },
    dispose() {
      grupo.removeFromParent();
      for (const s of solta) s.dispose();
    },
  };
}
