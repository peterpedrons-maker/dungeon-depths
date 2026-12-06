// O VIAJANTE (PERSONAGEM PROVISÓRIO): uma figura simples feita só de caixas, sem arquivo de modelo, para ter alguém andando na cena.
// Lê bem na imagem de 240 px (uns 34 px de altura com 12 m na tela): silhueta clara (capuz, capa curta que voa para trás, botas escuras),
// três massas de cor (a capa, a túnica, as botas) e a pele só no rosto e nas mãos.
// Animado por código: o passo (pernas e braços em oposição, o corpo sobe e desce, inclina para a frente quando corre), a capa que fica para
// trás com a velocidade e balança, e parado a respiração e um olhar em volta de vez em quando. No ar, as pernas abrem e a capa sobe.
// A frente da figura é +z (como `rotation.y = yaw` com `vx = sin(yaw)`, `vz = cos(yaw)`).
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface CoresViajante {
  capa?: string;
  tunica?: string;
  calca?: string;
  botas?: string;
  cinto?: string;
  pele?: string;
  bolsa?: string;
  lenco?: string;
  manta?: string;
}
export interface PoseViajante {
  speed: number; // m/s no chão
  air?: boolean;
}
export interface Viajante {
  group: THREE.Group;
  animar(dt: number, pose: PoseViajante): void;
  velAndar: number;
}

const PASSADA = 1.15; // metros por ciclo de passos (dois passos)

export function criarViajante(c: CoresViajante = {}): Viajante {
  const cor = {
    capa: c.capa ?? '#2c3a58',
    tunica: c.tunica ?? '#6e6c8a',
    calca: c.calca ?? '#3a2a28',
    botas: c.botas ?? '#2a180e',
    cinto: c.cinto ?? '#4a2c1c',
    pele: c.pele ?? '#d8a070',
    bolsa: c.bolsa ?? '#8c5a38',
    lenco: c.lenco ?? '#a02840',
    manta: c.manta ?? '#c88a4c',
  };
  // um pouco da própria cor como emissivo: a figura lê na sombra e na noite (como o resto do estilo, tudo Lambert)
  const mat = (hex: string, k = 0.18) => new THREE.MeshLambertMaterial({ color: hex, emissive: hex, emissiveIntensity: k, flatShading: true });
  const M = { capa: mat(cor.capa, 0.22), tunica: mat(cor.tunica), calca: mat(cor.calca), botas: mat(cor.botas), cinto: mat(cor.cinto), pele: mat(cor.pele, 0.15), bolsa: mat(cor.bolsa), lenco: mat(cor.lenco, 0.25), manta: mat(cor.manta, 0.2) };
  // as caixas de cada parte que se mexe (perna, braço, tronco, cabeça, capa) são fundidas por material no fim: poucas chamadas de desenho
  const pecas = new Map<THREE.Object3D, Map<THREE.Material, THREE.BufferGeometry[]>>();
  const caixa = (pai: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
    if (!pecas.has(pai)) pecas.set(pai, new Map());
    const pm = pecas.get(pai)!;
    if (!pm.has(m)) pm.set(m, []);
    pm.get(m)!.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  };
  const fundirPecas = () => {
    for (const [pai, pm] of pecas)
      for (const [m, geos] of pm) {
        const mesh = new THREE.Mesh(geos.length > 1 ? mergeGeometries(geos, false) : geos[0], m);
        mesh.castShadow = mesh.receiveShadow = true;
        pai.add(mesh);
      }
  };

  const group = new THREE.Group();
  const corpo = new THREE.Group(); // tudo o que sobe e desce com o passo
  group.add(corpo);
  const QUADRIL = 0.82;

  // as pernas: pivô no quadril; a bota um pouco para a frente
  const pernas: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const p = new THREE.Group();
    p.position.set(s * 0.1, QUADRIL, 0);
    caixa(p, 0.15, 0.7, 0.16, M.calca, 0, -0.35, 0);
    caixa(p, 0.17, 0.14, 0.26, M.botas, 0, -0.75, 0.04);
    corpo.add(p);
    pernas.push(p);
  }
  // o tronco: inclina para a frente (pivô no quadril)
  const tronco = new THREE.Group();
  tronco.position.y = QUADRIL;
  corpo.add(tronco);
  caixa(tronco, 0.42, 0.5, 0.25, M.tunica, 0, 0.27, 0);
  caixa(tronco, 0.46, 0.24, 0.28, M.tunica, 0, -0.05, 0); // a barra da túnica, por cima do alto das pernas
  caixa(tronco, 0.45, 0.06, 0.29, M.cinto, 0, 0.08, 0);
  caixa(tronco, 0.13, 0.14, 0.09, M.bolsa, 0.19, 0.0, 0.12); // a bolsa no cinto
  // os braços: pivô no ombro
  const bracos: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    const b = new THREE.Group();
    b.position.set(s * 0.275, 0.5, 0);
    caixa(b, 0.12, 0.5, 0.13, M.tunica, 0, -0.24, 0);
    caixa(b, 0.1, 0.1, 0.1, M.pele, 0, -0.53, 0);
    tronco.add(b);
    bracos.push(b);
  }
  // a cabeça com o capuz (o rosto à mostra na frente)
  const cabeca = new THREE.Group();
  cabeca.position.y = 0.56;
  tronco.add(cabeca);
  caixa(cabeca, 0.25, 0.26, 0.25, M.pele, 0, 0.14, 0.02);
  caixa(cabeca, 0.33, 0.13, 0.33, M.capa, 0, 0.3, -0.01); // o alto do capuz
  caixa(cabeca, 0.33, 0.3, 0.11, M.capa, 0, 0.13, -0.12); // a nuca
  for (const s of [-1, 1]) caixa(cabeca, 0.045, 0.25, 0.28, M.capa, s * 0.16, 0.14, -0.01); // os lados
  caixa(cabeca, 0.06, 0.06, 0.06, M.capa, 0, 0.27, -0.2); // a ponta do capuz
  // a capa curta: a gola nos ombros e o pano que cai nas costas até a cintura (pivô na gola)
  caixa(tronco, 0.54, 0.1, 0.34, M.capa, 0, 0.52, -0.01);
  caixa(tronco, 0.3, 0.07, 0.3, M.lenco, 0, 0.59, 0.01); // o lenço vermelho no pescoço (o ponto de cor que o olho acha)
  const capa = new THREE.Group();
  capa.position.set(0, 0.52, -0.16);
  tronco.add(capa);
  caixa(capa, 0.56, 0.72, 0.05, M.capa, 0, -0.36, 0);
  // o rolo de manta atravessado nas costas, por cima da capa
  const manta = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.5, 7).rotateZ(Math.PI / 2), M.manta);
  manta.position.set(0, 0.44, -0.25);
  manta.castShadow = true;
  tronco.add(manta);

  fundirPecas();

  const est = { fase: 0, andar: 0, ar: 0, t: 0, olhar: 0 };
  function animar(dt: number, pose: PoseViajante) {
    est.t += dt;
    const v = pose.air ? 0 : pose.speed;
    est.andar += ((v > 0.1 ? 1 : 0) - est.andar) * (1 - Math.exp(-dt * 8));
    est.ar += ((pose.air ? 1 : 0) - est.ar) * (1 - Math.exp(-dt * 10));
    est.fase += (v / PASSADA) * Math.PI * 2 * dt;
    const corre = Math.min(1, Math.max(0, (v - 2) / 2)); // 0 andando, 1 correndo
    const amp = (0.5 + 0.35 * corre) * est.andar;
    const s = Math.sin(est.fase);
    // as pernas e os braços em oposição
    pernas[0].rotation.x = -s * amp - est.ar * 0.5;
    pernas[1].rotation.x = s * amp + est.ar * 0.35;
    bracos[0].rotation.x = s * amp * 0.8 - est.ar * 0.5;
    bracos[1].rotation.x = -s * amp * 0.8 - est.ar * 0.5;
    bracos[0].rotation.z = -0.06 - est.ar * 0.3;
    bracos[1].rotation.z = 0.06 + est.ar * 0.3;
    // o corpo sobe a cada passo (duas vezes por ciclo); parado, respira
    const respira = Math.sin(est.t * 2.2) * 0.008 * (1 - est.andar);
    corpo.position.y = Math.abs(Math.cos(est.fase)) * 0.045 * est.andar + respira;
    tronco.rotation.x = (0.06 + 0.14 * corre) * est.andar + est.ar * 0.12;
    tronco.rotation.z = Math.sin(est.fase) * 0.03 * est.andar;
    // parado, olha em volta de vez em quando
    const quer = est.andar < 0.2 && Math.sin(est.t * 0.37) > 0.6 ? Math.sin(est.t * 0.9) * 0.5 : 0;
    est.olhar += (quer - est.olhar) * (1 - Math.exp(-dt * 3));
    cabeca.rotation.y = est.olhar;
    cabeca.rotation.x = -tronco.rotation.x * 0.6;
    // a capa: para trás com a velocidade, balança com o passo, sobe no ar, ondula um pouco parada (o vento)
    const vento = Math.sin(est.t * 1.7) * 0.03 + Math.sin(est.t * 3.1) * 0.015;
    capa.rotation.x = 0.08 + Math.min(0.9, v * 0.16) + Math.sin(est.fase * 2) * 0.06 * est.andar + est.ar * 0.5 + vento;
    capa.rotation.z = Math.sin(est.fase) * 0.05 * est.andar;
  }
  return { group, animar, velAndar: PASSADA / 0.62 };
}
