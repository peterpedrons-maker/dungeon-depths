// OS OBJETOS DAS SALAS DO CAPÍTULO 3, leva 3 (cenógrafo, 22/12, docs/props_salas.md): Vertigem, Temos Visita e Sem Resposta. As peças comuns são de
// quemPassou.ts; as de VIAGEM (a cangalha, a carroça, o abrigo de lona, o cajado) ficam aqui.
// A REGRA DESTAS TRÊS (nelas o puzzle é onde o dado e o eco PARAM, e quem olha o quê): nenhum eco novo, nenhum assento onde poderia haver uma testemunha,
// nada em cima nem ao lado de placa, braseiro, corrente, contrapeso ou seteira; nenhuma lenha (o braseiro de vigília só arde com o dado: lenha diria que há
// outro jeito), nenhuma corrente nem corda pendurada (na Vertigem elas dizem o que cada placa move), nenhuma pedra solta (parece peso). Coordenadas da sala.
import * as THREE from 'three';
import type { Kit } from '../kit';
import { BARRO, PANO, Passou, type Muro } from './quemPassou';

type Cor = readonly number[];
// uma pedra parada da sala (o lote dela, no material da cantaria lavrada): sem desenho a mais
export type Pedra = (w: number, h: number, d: number, x: number, y: number, z: number) => void;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const vezes = (c: Cor, k: number) => c.map((v) => v * k);
const em = (P: Muro, a: number, y: number, d: number) => (P.eixo === 'z' ? V(P.w + P.n * d, y, a) : V(a, y, P.w + P.n * d));
const PAU = [0.27, 0.23, 0.17];
const ATILHO = [0.3, 0.26, 0.18];

class Viagem extends Passou {
  // A CANGALHA: a armação de levar carga nas costas, encostada na parede com a carga atada (o rolo da esteira em cima, o fardo embaixo). `vazia` = só a armação
  cangalha(P: Muro, a: number, cor: Cor, o: { vazia?: boolean; torta?: number } = {}) {
    const t = o.torta ?? 0;
    const pe = (s: number, y: number) => em(P, a + s * (0.23 - y * 0.03) + t * y, y, 0.42 - y * 0.27);
    for (const s of [-1, 1]) {
      this.vara(this.M.woodV, pe(s, 0.02), pe(s, 1.32), 0.07);
      this.vara(this.M.woodV, pe(s, 0.3), em(P, a + s * 0.23 + t * 0.3, 0.27, 0.74), 0.06); // (a forquilha em que a carga assenta)
    }
    for (const y of [0.34, 0.8, 1.2]) this.vara(this.M.wood, pe(-1, y), pe(1, y), 0.06);
    if (!o.vazia) {
      // o fardo: um pano cheio, atado em cruz
      const c = em(P, a + t * 0.6, 0.31, 0.56);
      const T = this.em(c.x, c.y, c.z, { ry: P.eixo === 'z' ? Math.PI / 2 : 0, tomba: -t });
      const N = 10;
      const alarga = new THREE.Matrix4().makeScale(1.12, 1, 0.82);
      const M = T.clone().multiply(alarga);
      this.roda([[0.16, 0], [0.27, 0.07], [0.29, 0.3], [0.26, 0.48], [0.14, 0.57], [0.001, 0.58]], N, (k, i) => vezes(cor, k > 2 ? 1.05 : 0.72 + ((i * 7 + k * 3) % 5) * 0.09), M);
      this.roda([[0.302, 0.21], [0.302, 0.25]], N, () => ATILHO, M);
      for (const s of [-1, 1]) this.fita(V(s * 0.1, 0.02, 0.27).applyMatrix4(T), V(s * 0.1, 0.55, 0.17).applyMatrix4(T), 0.035, ATILHO);
      // a esteira enrolada, atravessada em cima dele
      const r = em(P, a + t, 0.99, 0.45);
      const R = new THREE.Matrix4().makeTranslation(r.x, r.y, r.z).multiply(new THREE.Matrix4().makeRotationY(P.eixo === 'z' ? Math.PI / 2 : 0)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2 + 0.05)).multiply(new THREE.Matrix4().makeTranslation(0, -0.42, 0));
      this.roda([[0.001, 0], [0.105, 0.002], [0.11, 0.42], [0.105, 0.838], [0.001, 0.84]], 8, (k, i) => vezes(PANO.palha, k % 3 ? 0.55 + ((i * 3) % 4) * 0.12 : 0.4), R);
      for (const y of [0.16, 0.68]) this.roda([[0.118, y - 0.02], [0.118, y + 0.02]], 8, () => vezes(ATILHO, 0.6), R);
    }
    const w = 0.4;
    this.solidoEm(P, a - w, a + w, 0, o.vazia ? 0.4 : 0.92, 0, o.vazia ? 0.76 : 0.86);
    this.solidoEm(P, a - w - 0.04, a + w + 0.04, o.vazia ? 0.4 : 0.92, 1.34, 0, o.vazia ? 0.36 : 0.6, false);
    const g = em(P, a, 0, 0.45);
    this.kit.contact(g.x, g.z, 1.1, 1.1, this.y0);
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
  // A CARROÇA de duas rodas, apoiada nos varais, a boca para `lado` (em x). O que não coube na ponte ficou nela
  carroca(x: number, z: number, lado: 1 | -1, cor: Cor) {
    const { M } = this;
    const R = 0.56;
    const inc = -0.17; // (o leito cai para a frente, onde os varais tocam o chão)
    const at = (u: number, v: number, w: number) => V(x + lado * u, R + 0.12 + v + u * inc, z + w); // (u para a frente, v para cima do leito)
    for (let k = 0; k < 4; k++) this.vara(M.woodV, at(-0.98, 0, -0.39 + k * 0.26), at(0.88, 0, -0.39 + k * 0.26), 0.05, 0.245);
    for (const s of [-1, 1]) {
      this.vara(M.woodV, at(-1.0, -0.08, s * 0.4), at(2.36, -0.14, s * 0.36), 0.09); // (a longarina que vira varal)
      for (const v of [0.2, 0.43]) this.vara(M.woodV, at(-1.0, v, s * 0.53), at(0.9, v, s * 0.53), 0.11, 0.045);
      for (const u of [-0.9, 0, 0.8]) this.vara(M.wood, at(u, -0.06, s * 0.575), at(u, 0.52, s * 0.6), 0.06);
      const N = 12;
      const c = V(x, R, z + s * 0.72);
      const p = (k: number, r: number) => V(c.x + Math.cos((k / N) * 6.2832 + s) * r, c.y + Math.sin((k / N) * 6.2832 + s) * r, c.z);
      for (let k = 0; k < N; k++) this.vara(M.wood, p(k - 0.06, R - 0.05), p(k + 1.06, R - 0.05), 0.1);
      for (let k = 0; k < 3; k++) this.vara(M.wood, p(k * 2, R - 0.06), p(k * 2 + 6, R - 0.06), 0.065);
      this.geo(new THREE.CylinderGeometry(0.1, 0.12, 0.2, 7).rotateX(Math.PI / 2).translate(c.x, c.y, c.z), vezes(PAU, 0.75));
    }
    this.vara(M.wood, V(x, R, z - 0.72), V(x, R, z + 0.72), 0.09);
    this.vara(M.wood, at(-0.99, 0.3, -0.52), at(-0.99, 0.3, 0.52), 0.28, 0.05); // (a tábua de trás)
    this.vara(M.wood, at(2.1, -0.1, -0.44), at(2.1, -0.1, 0.44), 0.07); // (a travessa que se segura)
    // a carga, embaixo de uma lona: três corcovas e a barra caída dos lados
    const n = 9;
    const m = 6;
    const h = (i: number, j: number) => {
      const u = i / n;
      const w = Math.sin((j / m) * Math.PI);
      return 0.16 + w ** 0.7 * (0.34 + 0.13 * Math.sin(u * 9.2 + 0.7) + (u > 0.6 ? -0.1 : 0)) * Math.min(1, 6 * Math.min(u + 0.08, 1.06 - u));
    };
    const q = (i: number, j: number) => at(-0.92 + (1.72 * i) / n, h(i, j), -0.5 + j / m);
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) this.quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), vezes(cor, 0.78 + ((i * 5 + j * 3) % 4) * 0.1), V(0, 1, 0), undefined, [[i / n, j / m], [(i + 1) / n, j / m], [(i + 1) / n, (j + 1) / m], [i / n, (j + 1) / m]]);
    for (const s of [-1, 1]) {
      const y = (u: number, v: number) => at(u, v, s * 0.62);
      this.pano(y(-0.92, 0.5), y(0.7, 0.42), y(-0.9, -0.02), y(0.6, 0.1), V(0, 0, s), vezes(cor, 0.92), { pregas: 9, fundo: 0.02, solta: 0.02, fiadas: 2 });
      this.quad(at(-0.92, 0.5, s * 0.62), at(0.7, 0.42, s * 0.62), at(0.7, 0.28, s * 0.46), at(-0.92, 0.32, s * 0.46), cor, V(0, 1, 0));
    }
    const X = (u0: number, u1: number): [number, number] => [Math.min(x + lado * u0, x + lado * u1), Math.max(x + lado * u0, x + lado * u1)];
    const [x0, x1] = X(-1.08, 1.0);
    this.solido(x0, 0, z - 0.8, x1, 1.18, z + 0.8);
    const [f0, f1] = X(-1.06, 0);
    this.solido(f0, 1.18, z - 0.66, f1, 1.42, z + 0.66, false);
    const [v0, v1] = X(1.0, 2.42);
    this.solido(v0, 0, z - 0.46, v1, 0.52, z + 0.46);
    this.kit.contact(x, z, 2.7, 2.1, this.y0);
    this.kit.contact(x + lado * 1.7, z, 1.6, 1.2, this.y0);
  }
  // O ABRIGO: a lona presa na parede e em dois paus, contra o vento que sobe da fenda; por baixo, os lugares de dormir
  abrigo(P: Muro, a0: number, a1: number, prof: number, cor: Cor) {
    const n = P.eixo === 'z' ? V(P.n, 0, 0) : V(0, 0, P.n);
    const [alto, baixo] = [2.25, 1.62];
    this.tabua(P, (a0 + a1) / 2, alto, 0.04, a1 - a0 + 0.16, 0.12, 0.08);
    for (const [k, a] of [a0 + 0.06, a1 - 0.06].entries()) {
      this.vara(this.M.woodV, em(P, a, 0, prof + 0.04), em(P, a + (k ? 0.02 : -0.03), baixo + 0.16, prof), 0.1);
      this.solidoEm(P, a - 0.08, a + 0.08, 0, baixo + 0.12, prof - 0.06, prof + 0.12);
    }
    this.vara(this.M.woodV, em(P, a0 - 0.1, baixo + 0.02, prof), em(P, a1 + 0.1, baixo + 0.05, prof), 0.075);
    // o pano: barrigudo entre a parede e a travessa, e a aba da frente, que o vento mexe
    const N = 9;
    const R = 4;
    const p = (i: number, j: number) => {
      const [u, v] = [i / N, j / R];
      const barriga = Math.sin(v * Math.PI) * (0.1 + 0.08 * Math.sin(u * Math.PI)) + (i % 2 ? 0.018 : 0);
      return em(P, a0 + 0.02 + (a1 - a0 - 0.04) * u, alto + 0.04 + (baixo + 0.06 - alto) * v - barriga, 0.05 + (prof - 0.02) * v);
    };
    for (let i = 0; i < N; i++)
      for (let j = 0; j < R; j++) {
        const uv = [[i / N, j / R], [(i + 1) / N, j / R], [(i + 1) / N, (j + 1) / R], [i / N, (j + 1) / R]];
        this.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), vezes(cor, (i % 2 ? 0.95 : 0.8) + (j % 2) * 0.05), V(0, 1, 0), undefined, uv);
        this.quad(...([p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)].map((q) => q.setY(q.y - 0.012)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3]), vezes(cor, 0.4), V(0, -1, 0));
      }
    this.pano(em(P, a0, baixo + 0.08, prof + 0.05), em(P, a1, baixo + 0.08, prof + 0.05), em(P, a0 + 0.04, baixo - 0.24, prof + 0.07), em(P, a1 - 0.08, baixo - 0.18, prof + 0.07), n, cor, { pregas: 14, fundo: 0.028, solta: 0.05, fiadas: 2 });
    // (a caixa do dado em degraus, seguindo a queda da lona)
    const m = 5;
    for (let k = 0; k < m; k++) {
      const y = alto + (baixo - alto) * ((k + 0.5) / m);
      this.solidoEm(P, a0, a1, y - 0.14, y + 0.08, (prof * k) / m, (prof * (k + 1)) / m + 0.06, false);
    }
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
      return;
    }
    // a manta largada: um pano em ondas baixas, jogado para o lado por quem se levantou
    const [nu, nv] = [6, 8];
    const h = (i: number, j: number) => 0.05 + 0.075 * Math.abs(Math.sin(i * 1.1 + j * 0.8 + a)) * Math.min(1, i, nu - i, j, nv - j);
    const p = (i: number, j: number) => em(P, a - 0.34 + (0.78 * i) / nu + 0.06 * Math.sin(j * 0.9), h(i, j), 0.75 + ((L - 0.62) * j) / nv + 0.05 * Math.sin(i * 1.3));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) this.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), vezes(cor, 0.75 + ((i * 3 + j * 5) % 4) * 0.12), V(0, 1, 0), undefined, [[i / nu, j / nv], [(i + 1) / nu, j / nv], [(i + 1) / nu, (j + 1) / nv], [i / nu, (j + 1) / nv]]);
  }
  // A CESTA COBERTA por um pano: um presente
  cestaCoberta(x: number, z: number, r: number, h: number, cor: Cor) {
    this.cesto(x, z, { r, h });
    const N = 11;
    const T = this.em(x, 0, z, { ry: this.rnd() * 6 });
    this.roda([[r * 1.16, h - 0.1], [r * 1.1, h + 0.03], [r * 0.72, h + 0.1], [r * 0.3, h + 0.13], [0.001, h + 0.11]], N, (k, i) => vezes(cor, k ? 0.95 + (i % 2) * 0.12 : i % 2 ? 0.62 : 0.95), T);
  }
}

// ══ SALA 45 · VERTIGEM: o posto da travessia. Um dia a ponte ficou de pé, e quem chegava foi ficando: as cargas no chão, a carroça que não passou, um abrigo de
// lona contra o vento da fenda. Do outro lado, quase nada: quem atravessou bebeu água, largou as sandálias gastas e seguiu. O balcão, a borda, as três placas, as
// guias das correntes, a porta e os contrapesos ficam limpos; a carga mais perto de uma placa está a 6 m dela ══
export function propsVertigem(kit: Kit, o: { X0: number; X1: number; Z0: number; Z1: number }) {
  const { X0, X1, Z0, Z1 } = o;
  const p = new Viagem(kit, 45222);
  const N: Muro = { eixo: 'x', w: Z1, n: -1 };
  const S: Muro = { eixo: 'x', w: Z0, n: 1 };

  // 1 · AS CARGAS, em fila na parede da entrada, à esquerda: cada um encostou a sua para esperar
  p.cangalha(N, -13.0, PANO.terra, { torta: 0.06 });
  p.cangalha(N, -11.95, PANO.cinza, { torta: -0.03 });
  p.cangalha(N, -10.95, PANO.verde, { vazia: true, torta: 0.09 });
  p.cangalha(N, -9.8, PANO.terra, { torta: -0.07 });
  p.trouxa(-8.85, 0, Z1 - 0.42, 0.27, PANO.cru);
  p.cajados(N, [[-4.75, 1.72, 0.12], [-4.45, 1.58, 0.05], [-4.2, 1.8, -0.09]]);

  // 2 · A CARROÇA que não coube na ponte, virada para ela
  p.carroca(-9.1, -4.7, 1, PANO.cinza);
  p.cesto(-10.55, -5.55, { r: 0.27, h: 0.36, cheio: PANO.terra });

  // 3 · O ABRIGO (o canto do fundo, ao lado da tocha): dois lugares de dormir, um desfeito
  p.abrigo(S, -13.1, -9.7, 2.0, PANO.cru);
  p.cama(S, -12.35, 1.72, PANO.azul);
  p.cama(S, -10.5, 1.72, PANO.terra, { dobrada: true });
  p.pote(-11.42, Z0 + 0.32, 0.36, { cor: BARRO.b });
  p.pote(-11.36, Z0 + 0.72, 0.07, { tipo: 'tigela', cor: BARRO.a });
  p.sandalias(-10.0, 0, Z0 + 1.7, 0.4);
  kit.rects.push([-13.1, Z0, -9.7, Z0 + 1.95, 1.6]); // (as camas: anda-se em volta; o dado entra embaixo da lona e volta)
  p.trouxa(X0 + 0.46, 0, Z0 + 0.6, 0.3, PANO.terra);

  // 4 · DO OUTRO LADO: a água de quem chegava, o banco, e as sandálias gastas que ficaram
  p.banco(N, 11.35, 13.0);
  p.encosto(N, 11.85, 1.0, 1);
  p.pote(13.5, Z1 - 0.45, 0.62, { tipo: 'pote', cor: BARRO.b });
  p.pote(12.75, Z1 - 0.24, 0.07, { tipo: 'tigela', y: 0.45, cor: BARRO.a });
  const r = (k: number) => {
    const v = Math.sin((k + 3) * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let k = 0; k < 13; k++) p.sandalias(8.55 + r(k) * 1.35, k < 8 ? 0 : 0.055, Z1 - 0.24 - r(k + 20) * (k < 8 ? 0.62 : 0.34), r(k + 40) * 6.28, 0.95 + r(k + 60) * 0.25);
  p.solido(8.4, 0, Z1 - 0.95, 10.05, 0.11, Z1, false);
  p.acaba([X0, Z0, X1, Z1]);
}

// ══ SALA 46 · TEMOS VISITA: alguém esperava gente. As visitas penduraram a capa, descalçaram as sandálias, deixaram os presentes ao pé da porta de pedra e
// sentaram; do lado de dentro, a mesa posta e as camas feitas nunca foram usadas. Os braseiros, as duas placas, a linha da seteira até a porta de saída, a escrita
// dela, o biombo e o banco do fundo ficam limpos (embaixo dele há uma coisa que se acha olhando, e nada aqui puxa o olho para lá) ══
export function propsVisita(kit: Kit, o: { X0: number; X1: number; Z0: number; Z1: number; xa: number; xb: number }, pedra: Pedra) {
  const { X0, X1, Z0, Z1, xa, xb } = o;
  const p = new Viagem(kit, 46222);
  const E: Muro = { eixo: 'x', w: Z1, n: -1 }; // (a parede da entrada)
  const S: Muro = { eixo: 'z', w: xa, n: -1 }; // (o muro, do lado do salão)
  const D: Muro = { eixo: 'z', w: xb, n: 1 }; // (o muro, do lado de dentro)
  const F: Muro = { eixo: 'x', w: Z0, n: 1 }; // (o fundo)

  // 0 · A CORNIJA: uma fiada de pedra que amarra as paredes altas (o muro e o fundo), acima de tudo o que se lê
  for (const x of [xa - 0.06, xb + 0.06]) pedra(0.12, 0.16, -0.2 - Z0, x, 4.55, (Z0 - 0.2) / 2);
  pedra(xa - X0, 0.16, 0.12, (X0 + xa) / 2, 4.55, Z0 + 0.06);
  pedra(X1 - xb, 0.16, 0.12, (X1 + xb) / 2, 4.55, Z0 + 0.06);
  p.solidoEm(S, Z0, -0.2, 4.47, 4.63, 0, 0.12, false);
  p.solidoEm(D, Z0, -0.2, 4.47, 4.63, 0, 0.12, false);
  p.solidoEm(F, X0, X1, 4.47, 4.63, 0, 0.12, false);

  // 1 · QUEM CHEGOU: a régua de pregos à esquerda da entrada, três capas, as sandálias embaixo, os cajados no canto
  const t = p.cabide(E, X0 + 0.55, X0 + 2.95, 1.7, 5, 3);
  p.capa(E, t[0], 1.72, PANO.azul, { alto: 1.02, larg: 0.5 });
  p.capa(E, t[1], 1.72, PANO.terra, { alto: 0.9, larg: 0.46 });
  p.capa(E, t[2] + 0.02, 1.72, PANO.cinza, { alto: 1.06, larg: 0.5 });
  p.pendurado(E, X0 + 0.55, X0 + 2.95, 0.62, 1.8, 0.15);
  p.tabua(E, X0 + 1.45, 0.06, 0.22, 1.7, 0.05, 0.34);
  for (const [k, s] of [1, 0.86, 1.04].entries()) p.sandalias(X0 + 0.85 + k * 0.52, 0.087, Z1 - 0.24, Math.PI + (k === 2 ? 0.25 : 0.03), s);
  p.solidoEm(E, X0 + 0.6, X0 + 2.3, 0, 0.16, 0, 0.4, false);
  p.cajados(E, [[X0 + 3.25, 1.62, 0.07], [X0 + 3.45, 1.74, -0.06]]);

  // 2 · A ÁGUA DAS VISITAS (o muro, à direita): a mesa estreita, o pote com a concha, as tigelas emborcadas, o pano
  const m = p.banco(S, -6.9, -5.05, { h: 0.7, prof: 0.42 });
  p.pote(xa - 0.28, -6.5, 0.44, { tipo: 'pote', y: m, cor: BARRO.b });
  for (const [k, z] of [-5.98, -5.74, -5.5].entries()) p.roda([[0.1, m], [0.085, m + 0.045], [0.035, m + 0.07], [0.001, m + 0.07]], 8, (q, i) => vezes(k % 2 ? BARRO.b : BARRO.a, q ? 1.1 : 0.8 + (i % 2) * 0.1), p.em(xa - 0.27, 0, z));
  p.manta(S, -5.32, -5.1, m + 0.003, 0.06, 0.45, 0.24, PANO.cru);
  p.solidoEm(S, -6.75, -5.1, 0.7, 1.14, 0, 0.5, false);

  // 3 · OS PRESENTES, ao pé da porta de pedra que não se abriu
  p.cestaCoberta(xa - 0.36, -3.28, 0.25, 0.34, PANO.cru);
  p.pote(xa - 0.32, -3.86, 0.42, { tipo: 'pote', cor: BARRO.a });
  p.roda([[0.235, 0.36], [0.225, 0.43], [0.1, 0.47], [0.001, 0.47]], 9, (k, i) => vezes(PANO.terra, k ? 1.2 : i % 2 ? 0.7 : 1.05), p.em(xa - 0.32, 0, -3.86)); // (o pano atado na boca)
  p.trouxa(xa - 0.9, 0, -3.55, 0.17, PANO.verde);

  // 4 · DO LADO DE DENTRO, a mesa posta que ninguém usou: três tigelas, a bilha, os banquinhos; e as camas dos hóspedes, feitas
  const b = p.banco(D, -13.1, -11.0, { h: 0.62, prof: 0.62 });
  for (const z of [-12.75, -12.05, -11.35]) p.pote(xb + 0.5, z, 0.075, { tipo: 'tigela', y: b, cor: BARRO.a });
  p.pote(xb + 0.24, -12.4, 0.3, { y: b, cor: BARRO.b });
  p.dobrado(xb + 0.26, b, -11.62, PANO.cru, 0.24, 0.32, 0.05);
  p.solidoEm(D, -12.9, -11.2, 0.62, 0.94, 0, 0.62, false);
  for (const z of [-12.72, -12.02, -11.3]) p.banquinho(xb + 1.02, z, { r: 0.17, h: 0.36 });
  p.cama(F, 3.05, 1.6, PANO.azul, { dobrada: true });
  p.cama(F, 4.05, 1.6, PANO.terra, { dobrada: true });
  kit.rects.push([2.62, Z0, 4.48, Z0 + 1.82, 0.5]); // (não se pisa na cama de ninguém)

  // 5 · NO VESTÍBULO de pedra, quem ia receber: o banco de ouvir a porta, a capa, a marca das costas
  const L: Muro = { eixo: 'z', w: X1, n: -1 };
  p.banco(L, -1.2, 0.5);
  p.encosto(L, -0.6, 1.0, 1);
  const g = p.cabide(L, 0.75, 1.65, 1.68, 2);
  p.capa(L, g[0], 1.7, PANO.verde, { alto: 1.0, larg: 0.48 });
  p.pendurado(L, 0.75, 1.65, 0.65, 1.78, 0.15);
  p.acaba([X0, Z0, X1, Z1]);
}

// ══ SALA 47 · SEM RESPOSTA: quase nada, de propósito. O salão é escuro e a informação é QUEM aparece na luz: um assento a mais lá embaixo seria uma testemunha
// que falta, um pano na parede seria coisa a acender. Só a GALERIA ganha gente: era dali que se assistia. Dois bancos corridos, vazios; no fim de um deles, as
// coisas de quem ficou até o fim, à espera de uma resposta. Embaixo, só pedra: as pilastras que faltavam às vigas ══
export function propsSemResposta(kit: Kit, o: { X0: number; X1: number; Z0: number; Z1: number; H: number; GAL: number; GZ: number }, pedra: Pedra) {
  const { X0, X1, Z0, Z1, H, GAL, GZ } = o;
  const p = new Viagem(kit, 47222);
  // 1 · AS PILASTRAS, embaixo das mísulas das vigas da frente e do fundo (a do meio fica atrás de duas testemunhas: ali a parede continua lisa)
  for (const z of [-3.3, -14.6])
    for (const s of [-1, 1]) {
      const x = s < 0 ? X0 : X1;
      pedra(0.18, H - 0.72 - 0.34, 0.5, x - s * 0.09, 0.34 + (H - 0.72 - 0.34) / 2, z);
      pedra(0.28, 0.34, 0.64, x - s * 0.14, 0.17, z);
      pedra(0.26, 0.14, 0.6, x - s * 0.13, H - 0.79, z);
      p.solido(Math.min(x, x - s * 0.28), 0, z - 0.32, Math.max(x, x - s * 0.28), 0.34, z + 0.32);
      p.solido(Math.min(x, x - s * 0.18), 0.34, z - 0.25, Math.max(x, x - s * 0.18), H - 0.72, z + 0.25);
    }
  // 2 · A GALERIA
  p.y0 = GAL;
  const N: Muro = { eixo: 'x', w: Z1, n: -1 };
  p.banco(N, 0.1, 2.75, { prof: 0.38 });
  p.banco(N, 3.05, 5.7, { prof: 0.38, calco: 1 });
  for (const [a, s] of [[0.7, 1], [1.55, 0.92], [2.3, 1], [3.6, 0.95], [5.2, 1.05]] as const) p.encosto(N, a, 1.0, s);
  // quem ficou até o fim (a ponta mais longe da porta)
  p.manta(N, 4.75, 5.35, 0.454, 0.08, 0.44, 0.28, PANO.azul);
  p.trouxa(6.15, 0, Z1 - 0.42, 0.24, PANO.terra);
  p.pote(5.55, Z1 - 0.72, 0.07, { tipo: 'tigela', cor: BARRO.a });
  p.sandalias(5.0, 0, Z1 - 0.66, 0.1);
  // do outro lado da escada, no escuro: a régua de pregos, uma capa que não foi buscada
  const t = p.cabide(N, X0 + 0.7, X0 + 2.5, 1.68, 5, 2);
  p.capa(N, t[3], 1.7, PANO.cinza, { alto: 1.0, larg: 0.48 });
  p.pendurado(N, X0 + 0.7, X0 + 2.5, 0.65, 1.78, 0.15);
  p.banquinho(X0 + 0.75, GZ + 0.95, { r: 0.19, h: 0.38, tomba: true });
  p.y0 = 0;
  p.acaba([X0, Z0, X1, Z1]);
}
