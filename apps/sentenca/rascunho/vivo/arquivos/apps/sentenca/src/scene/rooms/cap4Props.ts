// OS OBJETOS DA LEVA 4 (cenógrafo, 23/12, docs/props_salas.md): Cinzas (s56), Todos Contra Mim (s61) e a Pedra Mais Velha (s70, capítulo 4). As peças comuns são
// de quemPassou.ts; as do FOGO QUE SE CUIDA (o monte de cinza, a pá, a armação das ferramentas, o balde cheio de cinza) ficam aqui.
// A REGRA DESTAS TRÊS: em Cinzas, nada queimado, nenhum ferro nem ripa no chão (é o lampião que caiu, e ele é a pista) e nada que alimente fogo; no tribunal, nenhum
// assento, capa ou vulto do lado de dentro da barra (ali quem está sentado é testemunha); na Pedra, nada que pareça casa de Troca (nenhum gancho, encaixe, pedra
// solta clara, luz ou fogo) e nada na vista do patamar até a pedra. Coordenadas da sala.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { TOM } from './c4vida';
import { BARRO, PANO, Passou, type Muro } from './quemPassou';

type Cor = readonly number[];
// uma pedra parada da sala (o lote dela, na cantaria lavrada): sem desenho a mais. `rz` = girada na parede (as aduelas)
export type Pedra = (w: number, h: number, d: number, x: number, y: number, z: number, rz?: number) => void;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const vezes = (c: Cor, k: number) => c.map((v) => v * k);
const em = (P: Muro, a: number, y: number, d: number) => (P.eixo === 'z' ? V(P.w + P.n * d, y, a) : V(a, y, P.w + P.n * d));
const PAU = [0.27, 0.23, 0.17];
const COURO = [0.15, 0.12, 0.09];
const CINZA = [0.27, 0.275, 0.29];

class Rastro extends Passou {
  // (o veio corre sempre no comprimento da peça: atravessado, um pau virava uma pilha de moedas; a mesma conta das levas 2 e 3)
  private fio(w: number, h: number, d: number, seed: number) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = [w, h, d];
    const L = m.indexOf(Math.max(w, h, d));
    const ps = g.attributes.position as THREE.BufferAttribute;
    const nr = g.attributes.normal as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const [ou, ov] = [((Math.abs(seed) * 0.618) % 1) * 2.4, Math.floor(((Math.abs(seed) * 0.414) % 1) * 8) * 0.3 + 0.15];
    for (let i = 0; i < ps.count; i++) {
      const c = [ps.getX(i), ps.getY(i), ps.getZ(i)];
      const n = Math.abs(nr.getX(i)) > 0.5 ? 0 : Math.abs(nr.getY(i)) > 0.5 ? 1 : 2;
      const [e0, e1] = [0, 1, 2].filter((k) => k !== n);
      const [a, b] = n === L ? [c[e0], c[e1]] : [c[L], c[e0 === L ? e1 : e0]];
      uv.setXY(i, (a + ou) / 2.4, (b + ov) / 2.4);
    }
    return g;
  }
  override vara(m: THREE.Material, a: THREE.Vector3, b: THREE.Vector3, w: number, d = w) {
    const v = b.clone().sub(a);
    const q = new THREE.Mesh(this.fio(w, v.length(), d, a.x * 3.1 + a.z * 5.7 + a.y), m);
    q.position.copy(a).add(b).multiplyScalar(0.5);
    q.position.y += this.y0;
    q.quaternion.setFromUnitVectors(V(0, 1, 0), v.normalize());
    this.B.add(q);
  }
  // UM PÉ DE SANDÁLIA: a sola escura em forma de pé e a tira clara (o par de caixas da `Passou` lia, em monte, como grade de madeira)
  pe(x: number, y: number, z: number, ry: number, s = 1, tomba = 0) {
    const T = this.em(x, y, z, { ry, tomba, s });
    for (const [dz, rx, rz] of [[0.055, 0.056, 0.085], [-0.065, 0.044, 0.07]]) this.geo(new THREE.CylinderGeometry(1, 1, 1, 8).scale(rx, 0.03, rz).translate(0, 0.015, dz).applyMatrix4(T), vezes(COURO, 0.9 + this.rnd() * 0.35));
    this.geo(new THREE.BoxGeometry(0.1, 0.038, 0.034).translate(0, 0.045, 0.06).applyMatrix4(T), vezes(COURO, 2.3));
  }
  par(x: number, y: number, z: number, ry: number, s = 1) {
    for (const q of [-1, 1]) this.pe(x + Math.cos(ry) * q * 0.075 * s, y, z - Math.sin(ry) * q * 0.075 * s, ry + q * 0.08, s);
  }
  // OS CAJADOS encostados: cada um torto do seu jeito, a ponta de cima escurecida da mão
  cajados(P: Muro, as: readonly (readonly [number, number, number])[]) {
    for (const [a, h, t] of as) {
      const [b, m, c] = [em(P, a, 0.01, 0.3), em(P, a + t * 0.6, h * 0.55, 0.17), em(P, a + t, h, 0.05)];
      this.vara(this.M.woodV, b, m, 0.055);
      this.vara(this.M.woodV, m, c, 0.05);
      this.geo(new THREE.BoxGeometry(0.07, 0.2, 0.07).translate(c.x, c.y - 0.02, c.z), vezes(PAU, 0.6));
    }
    const xs = as.flatMap(([a, , t]) => [a, a + t]);
    const h = Math.max(...as.map((q) => q[1]));
    this.solidoEm(P, Math.min(...xs) - 0.05, Math.max(...xs) + 0.05, 0, h, 0, 0.18);
    this.solidoEm(P, Math.min(...xs) - 0.05, Math.max(...xs) + 0.05, 0, h * 0.45, 0, 0.33);
  }
  // um LUGAR DE DORMIR: a esteira no chão, a manta em cima, o pano dobrado de cabeceira (a cabeça na parede `P`)
  cama(P: Muro, a: number, L: number, cor: Cor, o: { dobrada?: boolean } = {}) {
    const c = em(P, a, 0, 0.18 + L / 2);
    const ry = P.eixo === 'z' ? Math.PI / 2 : 0;
    this.esteira(c.x, c.z, 0.72, L, ry, vezes(PANO.palha, 0.75), 0.004);
    const t = em(P, a, 0.035, 0.36);
    this.dobrado(t.x, t.y, t.z, PANO.cru, P.eixo === 'z' ? 0.26 : 0.42, P.eixo === 'z' ? 0.42 : 0.26, this.rnd() * 0.2);
    if (o.dobrada) {
      const q = em(P, a + 0.04, 0.035, L - 0.12);
      this.dobrado(q.x, q.y, q.z, cor, 0.46, 0.36, 0.1);
      this.dobrado(q.x, q.y + 0.1, q.z, vezes(cor, 0.85), 0.44, 0.34, 0.06);
      this.solido(q.x - 0.23, 0, q.z - 0.18, q.x + 0.23, 0.2, q.z + 0.18, false); // (o dado pousa em cima da coberta)
      return;
    }
    // a manta largada: um pano em ondas baixas, jogado para o lado por quem se levantou
    const [nu, nv] = [6, 8];
    const h = (i: number, j: number) => 0.05 + 0.075 * Math.abs(Math.sin(i * 1.1 + j * 0.8 + a)) * Math.min(1, i, nu - i, j, nv - j);
    const p = (i: number, j: number) => em(P, a - 0.34 + (0.78 * i) / nu + 0.06 * Math.sin(j * 0.9), h(i, j), 0.75 + ((L - 0.62) * j) / nv + 0.05 * Math.sin(i * 1.3));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) this.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), vezes(cor, 0.75 + ((i * 3 + j * 5) % 4) * 0.12), V(0, 1, 0), undefined, [[i / nu, j / nv], [(i + 1) / nu, j / nv], [(i + 1) / nu, (j + 1) / nv], [i / nu, (j + 1) / nv]]);
  }
  // O MONTE DE CINZA varrida: baixo, largo, escorrido (cinza fria: nenhum carvão, nenhuma brasa); `h` no alto
  monte(x: number, z: number, r: number, h: number) {
    const N = 15;
    const pf = [[1, 0], [0.8, 0.16], [0.55, 0.5], [0.3, 0.84], [0.1, 1]] as const;
    const j = pf.map(([, y], k) => Array.from({ length: N }, () => [0.88 + this.rnd() * 0.24, y * h * (k ? 0.92 + this.rnd() * 0.14 : 0)]));
    const p = (k: number, i: number) => {
      const a = ((i % N) / N) * Math.PI * 2;
      const q = j[k][i % N];
      return V(x + Math.cos(a) * r * pf[k][0] * q[0], 0.012 + q[1], z + Math.sin(a) * r * 0.82 * pf[k][0] * q[0]);
    };
    for (let k = 0; k + 1 < pf.length; k++) for (let i = 0; i < N; i++) this.quad(p(k, i), p(k, i + 1), p(k + 1, i + 1), p(k + 1, i), vezes(CINZA, 0.72 + ((i * 7 + k * 5) % 6) * 0.09), V(Math.cos(((i + 0.5) / N) * 6.2832) * 0.5, 1, Math.sin(((i + 0.5) / N) * 6.2832) * 0.5));
    for (let i = 0; i < N; i++) this.tri(p(4, i), p(4, i + 1), V(x, h * 1.01, z), vezes(CINZA, 1.15), V(0, 1, 0));
    this.solido(x - r * 0.72, 0, z - r * 0.6, x + r * 0.72, h * 0.45, z + r * 0.6);
    this.solido(x - r * 0.38, 0, z - r * 0.32, x + r * 0.38, h * 0.95, z + r * 0.32, false);
    this.kit.contact(x, z, r * 2.5, r * 2.1, this.y0);
  }
  // A PÁ de madeira: o cabo e a folha larga; `pe` = onde a folha entra, `alto` = a ponta do cabo
  pa(pe: THREE.Vector3, alto: THREE.Vector3) {
    const d = alto.clone().sub(pe).normalize();
    this.vara(this.M.woodV, pe.clone().addScaledVector(d, 0.28), alto, 0.045);
    const q = new THREE.Matrix4().compose(pe, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(1, 1, 1));
    this.geo(new THREE.BoxGeometry(0.27, 0.34, 0.035).translate(0, 0.17, 0).applyMatrix4(q), vezes(PAU, 0.95));
    this.geo(new THREE.BoxGeometry(0.2, 0.05, 0.05).applyMatrix4(new THREE.Matrix4().compose(alto, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(1, 1, 1))), vezes(PAU, 0.7));
    const [a, b] = [pe, alto];
    for (let k = 0; k < 4; k++) {
      const c = a.clone().lerp(b, (k + 0.5) / 4);
      const [hx, hz, hy] = [Math.abs(b.x - a.x) / 8 + 0.07, Math.abs(b.z - a.z) / 8 + 0.07, Math.abs(b.y - a.y) / 8 + 0.03];
      this.solido(c.x - hx, Math.max(0, c.y - hy), c.z - hz, c.x + hx, c.y + hy, c.z + hz, false);
    }
  }
  // o BALDE cheio de cinza até a boca
  baldeCinza(x: number, z: number, r = 0.18, h = 0.32) {
    this.balde(x, z, { r, h });
    this.roda([[r * 0.93, h * 0.9], [r * 0.5, h * 1.02], [0.001, h * 1.12]], 9, (_k, i) => vezes(CINZA, 0.75 + ((i * 5) % 4) * 0.1), this.em(x, 0, z));
  }
  // A ARMAÇÃO DAS FERRAMENTAS de quem cuidava do fogo: dois pés, a travessa e, pendurados, a tenaz comprida, o gancho de mexer a cinza, o avental e as luvas
  armacao(P: Muro, a0: number, a1: number, d: number) {
    const y = 1.62;
    const W = this.M.woodV;
    for (const a of [a0, a1]) {
      this.vara(W, em(P, a, 0, d - 0.2), em(P, a, y + 0.1, d), 0.075);
      this.vara(W, em(P, a, 0, d + 0.24), em(P, a, y - 0.06, d + 0.02), 0.065);
      this.vara(W, em(P, a, 0.36, d - 0.16), em(P, a, 0.36, d + 0.19), 0.05);
    }
    this.vara(W, em(P, a0 - 0.14, y, d), em(P, a1 + 0.14, y, d), 0.075);
    const L = a1 - a0;
    const ferro = vezes(TOM.ferro, 1.15);
    const barra = (a: number, b: number, y0: number, y1: number, dd: number) => this.fita(em(P, a, y1, dd), em(P, b, y0, dd), 0.04, ferro);
    // a tenaz: duas pernas que se cruzam no pino, as pontas abertas
    const t = a0 + L * 0.2;
    barra(t - 0.05, t + 0.045, 0.62, y - 0.02, d + 0.07);
    barra(t + 0.05, t - 0.045, 0.62, y - 0.02, d + 0.085);
    barra(t + 0.045, t - 0.02, 0.44, 0.63, d + 0.07);
    barra(t - 0.045, t + 0.02, 0.44, 0.63, d + 0.085);
    // o rodo de puxar cinza: a haste e a chapa
    const g = a0 + L * 0.4;
    barra(g, g + 0.02, 0.5, y - 0.02, d + 0.075);
    const c = em(P, g + 0.02, 0.46, d + 0.08);
    this.geo(new THREE.BoxGeometry(P.eixo === 'z' ? 0.03 : 0.24, 0.1, P.eixo === 'z' ? 0.24 : 0.03).translate(c.x, c.y, c.z), ferro);
    // o avental de couro e o par de luvas
    const n = P.eixo === 'z' ? V(P.n, 0, 0) : V(0, 0, P.n);
    const v = a0 + L * 0.66;
    this.pano(em(P, v - 0.13, y - 0.03, d + 0.06), em(P, v + 0.13, y - 0.03, d + 0.06), em(P, v - 0.25, y - 0.92, d + 0.075), em(P, v + 0.25, y - 0.9, d + 0.075), n, vezes(COURO, 1.75), { pregas: 4, fundo: 0.018, solta: 0.008, fiadas: 2 });
    for (const [q, h] of [[0.86, 0.32], [0.93, 0.29]]) this.pano(em(P, a0 + L * q - 0.045, y - 0.03, d + 0.055), em(P, a0 + L * q + 0.045, y - 0.03, d + 0.055), em(P, a0 + L * q - 0.065, y - h, d + 0.065), em(P, a0 + L * q + 0.06, y - h, d + 0.065), n, vezes(COURO, 1.35), { pregas: 2, fundo: 0.014, fiadas: 1 });
    this.solidoEm(P, a0 - 0.14, a1 + 0.14, 0, y + 0.1, d - 0.24, d + 0.27);
    const m = em(P, (a0 + a1) / 2, 0, d);
    this.kit.contact(m.x, m.z, P.eixo === 'z' ? 1.0 : L * 1.25, P.eixo === 'z' ? L * 1.25 : 1.0, this.y0);
  }
}

// ══ SALA 56 · CINZAS: quem cuidava destes seis fogos morava com eles. Dois turnos: duas camas (uma por fazer), o banco, as ferramentas; e a cinza de anos, varrida
// para o canto do fundo e levada em baldes. Tudo no pé da rocha: a ronda dela, os seis braseiros, o alpendre e os restos do lampião ficam limpos ══
export function propsCinzas(kit: Kit, o: { X0: number; X1: number; Z0: number; Z1: number; rocha: number }) {
  const { X0, X1, Z0, Z1, rocha } = o;
  const p = new Rastro(kit, 56223);
  const N: Muro = { eixo: 'x', w: Z1 - rocha, n: -1 }; // (as faces: onde a rocha acaba)
  const O: Muro = { eixo: 'z', w: X0 + rocha, n: 1 };

  // 1 · A CINZA (o canto do fundo, à direita do alpendre): o monte, a pá fincada, o carrinho e os baldes
  p.monte(4.45, Z0 + 1.35, 1.2, 0.72);
  p.pa(V(4.72, 0.42, Z0 + 1.5), V(5.2, 1.62, Z0 + 1.95));
  p.carrinho(2.95, Z0 + 1.75, 1);
  p.baldeCinza(5.95, Z0 + 1.25);
  p.balde(5.75, Z0 + 2.1, { r: 0.18, h: 0.32, tomba: true, ry: 0.7 });

  // 2 · AS FERRAMENTAS (a parede da esquerda, entre dois braseiros)
  p.armacao(O, -6.95, -5.35, 0.32);
  p.balde(X0 + rocha + 0.28, -7.45, { r: 0.18, h: 0.32 });

  // 3 · O CANTO DE DORMIR (à esquerda da entrada): um turno dormia enquanto o outro velava
  p.cama(N, -5.75, 1.6, PANO.azul);
  p.cama(N, -4.7, 1.6, PANO.terra, { dobrada: true });
  kit.rects.push([-6.2, Z1 - rocha - 1.82, -4.25, Z1, 0.5]); // (anda-se em volta)
  p.pote(-3.75, Z1 - rocha - 0.22, 0.36, { cor: BARRO.b });
  p.pote(-3.45, Z1 - rocha - 0.42, 0.075, { tipo: 'tigela', cor: BARRO.a });
  p.trouxa(-3.0, 0, Z1 - rocha - 0.25, 0.25, PANO.verde);
  p.par(-5.225, 0, Z1 - rocha - 1.5, 0.08);

  // 4 · A SAÍDA DA CINZA (à direita da entrada): o banco de esperar o turno, os baldes cheios que ninguém levou
  p.banco(N, 3.1, 4.9);
  p.dobrado(3.45, 0.45, Z1 - rocha - 0.24, PANO.cinza, 0.34, 0.26, 0.1);
  p.tamancos(4.3, 0, Z1 - rocha - 0.62, Math.PI + 0.2, 0.3);
  p.baldeCinza(5.45, Z1 - rocha - 0.25);
  p.baldeCinza(5.95, Z1 - rocha - 0.3);
  p.baldeCinza(6.48, Z1 - rocha - 0.24);
  p.acaba([X0, Z0, X1, Z1]);
}

// ══ SALA 61 · TODOS CONTRA MIM: o fim do capítulo, e a sala mais cheia de gente que não está. Atrás da barra, onde se esperava ser chamado; lá dentro, contra a
// parede da direita, o que tiravam de quem era julgado: as trouxas, as sandálias, tudo o que ninguém voltou para buscar. E as paredes compridas ganham as
// pilastras que seguram a cornija. O chão das testemunhas, a frase, a porta, o altar e a cadeira do juiz ficam limpos ══
export function propsTribunal(kit: Kit, o: { X0: number; X1: number; Z0: number; Z1: number}, pedra: Pedra) {
  const { X0, X1, Z0, Z1 } = o;
  const p = new Rastro(kit, 61223);
  const N: Muro = { eixo: 'x', w: Z1, n: -1 };
  const E: Muro = { eixo: 'z', w: X1 - 0.12, n: -1 }; // (a face do rodapé)

  // 0 · AS PILASTRAS (nenhuma perto da frase, da porta nem do altar; as lanternas ficam no meio dos vãos)
  for (const [x, s, zs] of [[X1, -1, [-2.2, -6.9, -11.7, -17.3]], [X0, 1, [-2.2, -4.6, -8.9]]] as const)
    for (const z of zs) {
      pedra(0.18, 4.6, 0.5, x + s * 0.09, 0.34 + 2.3, z);
      pedra(0.28, 0.34, 0.64, x + s * 0.14, 0.17, z);
      pedra(0.3, 0.16, 0.62, x + s * 0.15, 5.01, z);
      const f = (d: number, y0: number, y1: number, w: number, r: boolean) => p.solido(Math.min(x, x + s * d), y0, z - w, Math.max(x, x + s * d), y1, z + w, r);
      f(0.28, 0, 0.34, 0.32, true);
      f(0.18, 0.34, 4.94, 0.25, true);
      f(0.3, 4.93, 5.09, 0.31, false);
    }

  // 1 · ATRÁS DA BARRA, à esquerda: o banco de esperar a vez, e quem estava nele
  const b = p.banco(N, -6.3, -3.5, { calco: -1 });
  p.banco(N, -3.2, -1.1);
  for (const [a, s] of [[-5.8, 1], [-5.05, 0.9], [-4.2, 1.05], [-2.7, 1], [-1.75, 0.8]] as const) p.encosto(N, a, 1.0, s);
  p.manta(N, -4.35, -3.75, b + 0.003, 0.07, 0.43, 0.26, PANO.azul);
  p.trouxa(-5.5, 0.45, Z1 - 0.23, 0.17, PANO.terra, false);
  p.par(-4.95, 0, Z1 - 0.68, Math.PI - 0.15);
  p.par(-1.75, 0, Z1 - 0.64, Math.PI + 0.1, 0.78);
  p.pote(-3.35, Z1 - 0.62, 0.07, { tipo: 'tigela', cor: BARRO.a });

  // 2 · ATRÁS DA BARRA, à direita: as capas de quem entrou e não voltou
  const t = p.cabide(N, 3.15, 5.95, 1.72, 7, 2);
  p.capa(N, t[0], 1.74, PANO.terra, { alto: 1.0, larg: 0.46 });
  p.capa(N, t[1], 1.74, PANO.cinza, { alto: 1.08, larg: 0.48 });
  p.capa(N, t[3], 1.74, PANO.verde, { alto: 0.7, larg: 0.36 });
  p.capa(N, t[4], 1.74, PANO.azul, { alto: 1.04, larg: 0.48 });
  p.capa(N, t[6], 1.74, PANO.terra, { alto: 0.96, larg: 0.46 });
  p.pendurado(N, 3.15, 5.95, 0.62, 1.82, 0.16);
  p.cajados(N, [[6.25, 1.66, 0.07], [6.45, 1.78, -0.05]]);

  // 3 · O QUE FICOU DOS JULGADOS (a parede da direita, entre a lanterna e o canto que cedeu): o tablado baixo cheio, e o que já não coube nele
  const h = p.banco(E, -19.2, -17.75, { h: 0.5, prof: 0.62 });
  p.banco(E, -16.85, -15.0, { h: 0.5, prof: 0.62 });
  const cores = [PANO.terra, PANO.cinza, PANO.verde, PANO.cru, PANO.azul];
  const no = (z: number, d: number, y: number, s: number, k: number) => {
    const q = em(E, z, y, d);
    p.trouxa(q.x, q.y, q.z, s, vezes(cores[k % 5], 0.9), y === 0);
  };
  no(-18.85, 0.33, h, 0.23, 0);
  no(-18.3, 0.36, h, 0.27, 1);
  no(-16.5, 0.34, h, 0.25, 2);
  no(-15.98, 0.32, h, 0.2, 4);
  no(-15.45, 0.36, h, 0.27, 0);
  no(-16.22, 0.3, h + 0.27, 0.19, 3);
  p.solidoEm(E, -19.1, -17.98, h, h + 0.36, 0.04, 0.62, false);
  p.solidoEm(E, -16.8, -15.12, h, h + 0.4, 0.04, 0.62, false);
  no(-15.75, 1.0, 0, 0.27, 1);
  no(-16.35, 1.06, 0, 0.21, 0);
  no(-18.6, 1.02, 0, 0.24, 4);
  const c = em(E, -14.55, 0, 0.36);
  p.cesto(c.x, c.z, { r: 0.28, h: 0.38, cheio: vezes(COURO, 1.1) });
  for (const [k, z] of [-13.95, -13.65, -13.35, -13.05, -12.75, -12.45].entries()) p.par(em(E, z, 0, 0).x - 0.24, 0, z, Math.PI / 2 + (k === 3 ? 0.3 : 0.02 * k), [1, 0.95, 1.05, 0.72, 1, 0.9][k]);
  p.acaba([X0, Z0, X1, Z1]);
}

// ══ SALA 70 · A PEDRA MAIS VELHA («Arco do Triunfo»): quase nada. A sala é de um arco e de uma pedra, e a parede sul, lisa de ponta a ponta, era a única sem
// história: ela é a fachada da sala de depois, e ganha a ARCADA CEGA que uma fachada tem (tapada com a própria parede), com um banco corrido de pedra embaixo. De gente,
// só o que se deixa na entrada de um lugar velho: as sandálias na beira do chão da cela, e a água de quem subia, no pé da escada ══
export function propsPedra(kit: Kit, o: { X0: number; X1: number; Z0: number; Z1: number; arcoX: number; pat: { x0: number; z1: number } }, pedra: Pedra) {
  const { X0, X1, Z0, Z1, arcoX, pat } = o;
  const p = new Rastro(kit, 70223);
  const S: Muro = { eixo: 'x', w: Z1, n: -1 };
  // 1 · A ARCADA CEGA: as pilastras até a cornija e, entre elas, os arcos de aduelas; à direita da porta, só as pilastras
  const PX = [-10.7, -7.95, -5.2, -2.45, 0.3];
  for (const x of [...PX, 7.6, 10.35]) {
    pedra(0.56, 0.42, 0.3, x, 0.21, Z1 - 0.15);
    pedra(0.44, 2.6, 0.2, x, 0.42 + 1.3, Z1 - 0.1);
    pedra(0.56, 0.2, 0.28, x, 3.12, Z1 - 0.14);
    pedra(0.4, 2.86, 0.16, x, 3.22 + 1.43, Z1 - 0.08);
    const f = (w: number, y0: number, y1: number, d: number, r = false) => p.solido(x - w, y0, Z1 - d, x + w, y1, Z1, r);
    f(0.28, 0, 0.42, 0.3, true);
    f(0.22, 0.42, 3.02, 0.2, true);
    f(0.28, 3.02, 3.22, 0.28);
    f(0.2, 3.22, 6.08, 0.16);
  }
  for (let k = 0; k + 1 < PX.length; k++) {
    const c = (PX[k] + PX[k + 1]) / 2;
    const r = (PX[k + 1] - PX[k]) / 2 - 0.05;
    const n = 9;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI;
      const chave = i === (n - 1) / 2;
      const R = r + (chave ? 0.03 : 0);
      pedra(((Math.PI * r) / n) * 1.02, chave ? 0.48 : 0.36, chave ? 0.28 : 0.2, c + Math.cos(a) * R, 3.22 + Math.sin(a) * R, Z1 - (chave ? 0.14 : 0.1), a - Math.PI / 2);
      p.solido(c + Math.cos(a) * R - 0.22, 3.22 + Math.sin(a) * R - 0.2, Z1 - (chave ? 0.28 : 0.2), c + Math.cos(a) * R + 0.22, 3.22 + Math.sin(a) * R + 0.2, Z1, false);
    }
    // o banco corrido, de pilastra a pilastra (no tramo do bloco caído só resta uma ponta: entre o bloco e a parede tem de se passar)
    const [b0, b1] = [PX[k] + 0.28, PX[k + 1] - 0.28];
    const [e0, e1] = k === 1 ? [b0, b0 + 0.95] : k === 2 ? [b0 + 0.3, b1] : [b0, b1];
    pedra(e1 - e0, 0.34, 0.34, (e0 + e1) / 2, 0.17, Z1 - 0.17);
    pedra(e1 - e0, 0.1, 0.42, (e0 + e1) / 2, 0.39, Z1 - 0.21);
    p.solido(e0, 0, Z1 - 0.42, e1, 0.44, Z1);
  }
  for (const [a, s] of [[-7.2, 1], [-3.9, 1.05], [-1.3, 1]] as const) p.encosto(S, a, 1.0, s);
  // quem esperou no banco e deixou as coisas
  p.manta(S, -4.35, -3.7, 0.443, 0.06, 0.4, 0.24, PANO.azul);
  p.pote(-3.3, Z1 - 0.2, 0.3, { y: 0.44, cor: BARRO.b });
  p.solido(-3.42, 0.44, Z1 - 0.32, -3.18, 0.74, Z1 - 0.08, false);
  p.trouxa(-9.7, 0, Z1 - 0.72, 0.25, PANO.terra);

  // 2 · AS SANDÁLIAS na beira do chão da cela, dos dois lados do arco (o caminho por dentro dele fica limpo): ninguém pisava ali calçado
  const lado = (zs: readonly number[], x: number, q: number) => zs.forEach((z, k) => p.par(x + ((k * 7) % 3) * 0.05, 0.012, z, -Math.PI / 2 + (k === q ? 0.35 : ((k * 5) % 3) * 0.03), [1, 0.94, 1.06, 0.74, 1][k % 5]));
  lado([-11.45, -11.15, -10.85, -10.55], arcoX + 1.15, 2);
  lado([-5.35, -5.02, -4.7], arcoX + 1.2, 1);

  // 3 · A ÁGUA DE QUEM SUBIA, encostada no patamar: o pote grande, as tigelas emborcadas no banco, os cajados
  const T: Muro = { eixo: 'x', w: pat.z1, n: 1 };
  const m = p.banco(T, pat.x0 + 0.35, pat.x0 + 1.75, { h: 0.42 });
  for (const [k, x] of [0.65, 0.95, 1.25].entries()) p.roda([[0.1, m], [0.085, m + 0.045], [0.035, m + 0.07], [0.001, m + 0.07]], 8, (q, i) => vezes(k % 2 ? BARRO.b : BARRO.a, q ? 1.1 : 0.8 + (i % 2) * 0.1), p.em(pat.x0 + x, 0, pat.z1 + 0.24));
  p.pote(pat.x0 + 2.1, pat.z1 + 0.34, 0.62, { tipo: 'pote', cor: BARRO.b });
  p.acaba([X0, Z0, X1, Z1]);
}
