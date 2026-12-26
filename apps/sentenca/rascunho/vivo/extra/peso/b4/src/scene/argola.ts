// A ARGOLA (a aldrava de ferro) das PORTAS QUE JULGAM (DESIGN.md §245; DIRECAO_DE_ARTE.md §4, «a argola»). Pedido do Pedro (20/12): a porta em
// que a Casa JULGA («Tentar abrir»: se errou, a Casa recusa e a sala volta ao começo) tem de se distinguir da porta que abre sozinha quando o
// puzzle está resolvido. A marca é UMA peça só, igual em todas: a roseta de ferro pregada, a argola pendurada nela e o batedor embaixo, onde a
// argola bate. O ferro de baixo (o arco da argola e o batedor) está POLIDO pelas mãos de quem bateu antes (a história: muitos condenados pediram
// para passar aqui), e é ele que lê na penumbra: um brilho fosco, frio, que não é o dourado da escrita acesa nem a brasa do acendível. A argola
// não diz o que fazer na sala: diz só «esta porta se pede».
// Portas que NÃO julgam (as que abrem sozinhas) nunca ganham argola.
//
// COMO PÔR NUMA SALA (uma linha):
//   · porta do `buildDoor` (a laje que sobe):   argolaNaPorta(door);
//   · outra folha (uma laje de muro, uma porta de casa): argola(folha, x, y, z, giro, { chapa })  (x, y, z no quadro da folha: o meio da
//     roseta, rente à face; `giro` vira o +z da peça para a frente da face; `chapa: true` numa folha clara). A peça vai como filha da folha:
//     sobe, desce ou gira junto com ela.
// O PENSAMENTO DE ENSINO (só na 1ª porta que julga do capítulo 3, «Do Lado de Lá»): `argolaEnsina(ctx, onde)` devolve a função do quadro; a 1ª
// vez que o jogador chega perto (o marco `argola`, uma vez no save), ele pensa uma frase curta.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { T } from '../i18n';
import type { Ctx } from './types';

// as medidas (m): a argola tem de ler a 5 m (a ~2,5 cm por pixel no PC, ~3,5 no celular): o aro com 42 cm de fora a fora e o ferro com 8 cm
const R = 0.17; // o raio da argola (do meio do ferro)
const TUBE = 0.038; // a grossura do ferro (meia)
const ROSETA = 0.1; // o raio da roseta pregada na folha
const CENTRO = -R + 0.03; // o meio da argola, abaixo do pino (ela pende da roseta)
const BATE = CENTRO - R - 0.01; // onde a argola bate: o meio do batedor

let mats: { ferro: THREE.MeshLambertMaterial; polido: THREE.MeshLambertMaterial } | null = null;
let geos: { ferro: THREE.BufferGeometry; polido: THREE.BufferGeometry } | null = null;

function materiais() {
  // o ferro velho (quase preto, um fio de luz própria para não sumir no escuro) e o ferro polido pela mão (claro e frio, com um brilho fosco:
  // a penumbra do capítulo 4 não o apaga; fraco demais para o bloom)
  return (mats ??= {
    ferro: new THREE.MeshLambertMaterial({ color: 0x5e5d62, emissive: 0x141418 }),
    polido: new THREE.MeshLambertMaterial({ color: 0xdcdad4, emissive: 0x4a4c54 }),
  });
}

function geometrias() {
  if (geos) return geos;
  const fz = (g: THREE.BufferGeometry) => g.rotateX(Math.PI / 2); // (os cilindros de pé viram para fora da face, +z)
  const ferro: THREE.BufferGeometry[] = [
    // a roseta (oito lados) e o pino que segura a argola
    fz(new THREE.CylinderGeometry(ROSETA, ROSETA, 0.02, 8)).rotateZ(Math.PI / 8).translate(0, 0, 0.01),
    fz(new THREE.CylinderGeometry(0.04, 0.05, 0.06, 6)).translate(0, 0, 0.04),
    // a argola (o aro inteiro, em ferro velho)
    new THREE.TorusGeometry(R, TUBE, 5, 16).translate(0, CENTRO, 0.05),
    // o batedor: a chapa pregada na folha, embaixo da argola
    new THREE.BoxGeometry(0.18, 0.09, 0.02).translate(0, BATE, 0.01),
  ];
  // os quatro cravos da roseta (cabeças polidas)
  const polido: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 4 + (k * Math.PI) / 2;
    polido.push(new THREE.BoxGeometry(0.022, 0.022, 0.012).translate(Math.cos(a) * ROSETA * 0.66, Math.sin(a) * ROSETA * 0.66, 0.024));
  }
  // o arco de baixo da argola, polido pela mão (um pouco mais grosso: cobre o ferro velho ali) e o ponto gasto do batedor
  const ARCO = 2.3;
  polido.push(new THREE.TorusGeometry(R, TUBE * 1.12, 5, 9, ARCO).rotateZ(-Math.PI / 2 - ARCO / 2).translate(0, CENTRO, 0.05));
  polido.push(fz(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 6)).translate(0, BATE, 0.024));
  const junta = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)))!;
  geos = { ferro: junta(ferro), polido: junta(polido) };
  return geos;
}

// a CHAPA (o espelho de ferro escuro atrás da argola), para as folhas CLARAS (a laje de pedra lavrada de um muro): no ferro sobre pedra clara
// a argola some no cinza; com a chapa, a silhueta dela lê escura e o arco polido lê claro em cima dela. Nas lajes das portas não precisa: o
// medalhão de ferro pintado nelas já faz esse fundo
const CHAPA = { w: 0.32, y0: BATE - 0.085, y1: ROSETA + 0.07, esp: 0.014 };
let chapaGeo: { ferro: THREE.BufferGeometry; polido: THREE.BufferGeometry } | null = null;
let chapaMat: THREE.MeshLambertMaterial | null = null;
function chapa() {
  if (chapaGeo) return chapaGeo;
  const h = CHAPA.y1 - CHAPA.y0;
  const cy = (CHAPA.y0 + CHAPA.y1) / 2;
  const cravos: THREE.BufferGeometry[] = [];
  for (const sx of [-1, 1]) for (const yy of [CHAPA.y1 - 0.04, CHAPA.y0 + 0.04]) cravos.push(new THREE.BoxGeometry(0.02, 0.02, 0.01).translate(sx * (CHAPA.w / 2 - 0.04), yy, CHAPA.esp + 0.004).toNonIndexed());
  chapaGeo = { ferro: new THREE.BoxGeometry(CHAPA.w, h, CHAPA.esp).translate(0, cy, CHAPA.esp / 2), polido: mergeGeometries(cravos)! };
  return chapaGeo;
}

// a peça: o meio da roseta na origem, rente à face, com o +z para fora da face (duas malhas, dois desenhos; com a `chapa`, quatro)
export function makeArgola(o: { chapa?: boolean } = {}): THREE.Group {
  const g = new THREE.Group();
  g.name = 'argola';
  const M = materiais();
  const G = geometrias();
  const pecas: [THREE.BufferGeometry, THREE.Material, number][] = [
    [G.ferro, M.ferro, 0],
    [G.polido, M.polido, 0],
  ];
  if (o.chapa) {
    const C = chapa();
    chapaMat ??= new THREE.MeshLambertMaterial({ color: 0x2c2b30, emissive: 0x08080a });
    pecas.forEach((p) => (p[2] = CHAPA.esp)); // (a argola vai para a frente da chapa)
    pecas.push([C.ferro, chapaMat, 0], [C.polido, M.polido, 0]);
  }
  for (const [geo, mat, dz] of pecas) {
    const m = new THREE.Mesh(geo, mat);
    m.position.z = dz;
    // (ferragem de 6 a 10 cm na frente da folha, dentro do vão da porta: a colisão da folha fechada já segura o jogador e o dado ali; fora da
    // planta do caderno)
    m.userData.noCollide = true;
    m.userData.noPlan = true;
    g.add(m);
  }
  return g;
}

// põe a argola numa folha qualquer (a laje de um muro, a porta de uma casa): x, y, z no quadro da folha; `giro` (rad, em y) vira a frente da
// peça; `chapa`: com o espelho de ferro escuro atrás (folha clara)
export function argola(folha: THREE.Object3D, x: number, y: number, z: number, giro = 0, o: { chapa?: boolean } = {}): THREE.Group {
  const g = makeArgola(o);
  g.position.set(x, y, z);
  g.rotation.y = giro;
  folha.add(g);
  return g;
}

// a altura da argola nas portas do `buildDoor`: pendurada no pé do MEDALHÃO de ferro pintado na laje (doorgate.ts, o medalhão a 1,43 m, raio de
// 0,42 m, onde a runa vermelha da porta trancada brilha): a roseta pregada na borda de baixo dele, a argola pendendo até ~0,65 m. A runa e o
// medalhão ficam como estão (a argola não cobre nada deles)
const NA_PORTA_Y = 0.98;

// põe a argola na laje de uma porta do `buildDoor`: ela sobe junto com a laje quando a porta abre
export function argolaNaPorta(door: { slab: THREE.Object3D }): THREE.Group {
  return argola(door.slab, 0, NA_PORTA_Y, 0.09);
}

// O PENSAMENTO DE ENSINO (a 1ª porta que julga do capítulo 3): a 1ª vez que o jogador chega a `r` m de `onde` (local da sala, no chão), com a sala
// em paz (sem cena, conversa nem escuro), ele pensa a frase; o marco `argola` guarda que já foi (uma vez no save). `pode` = a porta ainda está
// fechada (depois de aberta, não há o que ensinar)
export function argolaEnsina(ctx: Ctx, onde: THREE.Vector3, r = 3.0, pode: () => boolean = () => true) {
  return () => {
    if (!ctx.here() || ctx.paused() || ctx.dark() > 0 || ctx.flag('argola') || !pode()) return;
    const p = ctx.player.pos;
    if (Math.hypot(p.x - onde.x, p.z - onde.z) > r) return;
    if (!ctx.milestone('argola')) return;
    ctx.say(
      [
        {
          who: 'thought',
          text: T('Uma argola. Esta não abre sozinha: a Casa quer que eu bata.', "A knocker. This one won't open by itself: the House wants me to knock.", 'Una aldaba. Esta no se abre sola: la Casa quiere que llame.'),
        },
      ],
      { block: false },
    );
  };
}
