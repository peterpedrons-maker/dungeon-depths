// A ESCADA DE SERVIÇO DO POÇO (capítulo 3) DE VOLTA COM O NÃO (docs/cap6/puzzles.md §19), pura: sem Three.js, sem o motor. Quem a usa:
// rooms/c3portoes.ts (o jogo) e tools/verify_c6_portoes.mjs. Só com ?cap6=1. Tudo nas coordenadas de «Sempre Embaixo da Luz» (y 0 = o chão do poço);
// a ponte, da Varanda, está em x = 17 + x dela, z = 44 + z dela, y = 18 + y dela.
//
//  1. Dois portões, um em cada ponta, com FECHAR talhado no pilar ao lado, sem marca. Riscado (o dado ou o eco), o portão não fecha: fica aberto enquanto
//     a palavra não for (e enquanto houver alguém no vão).
//  2. Do lado da escada há um trinco. Com o portão aberto, ele o prende aberto, para sempre. Com o portão fechado não há o que prender.

export const ESPIRAL = { cx: 0, cz: -3.5, a0: 156, a1: 531, ri: 4.3, n: 66, yTop: 17.76, yBot: 2, base: 8.5, rb: 5.3, ra: 5.5 }; // (as medidas da sala, `ESP`: o verificador confere)
export const DA = (ESPIRAL.a1 - ESPIRAL.a0) / ESPIRAL.n; // graus de cada degrau
export const DEG = (ESPIRAL.yTop - ESPIRAL.yBot) / ESPIRAL.n; // a altura de cada um
export const BEIRA = 0.12; // (os pés não passam desta distância da beira de dentro: não há parapeito)
export const CORPO = 0.32;
export const DESVIO = { x: 17, y: 18, z: 44 }; // (da Varanda para cá)

// os dois portões: o vão (`vao` = o que tem de estar livre para fechar), a palavra (a caixa que o dado toca, e o meio das duas faces), o trinco
export const PORTOES = {
  pe: {
    vao: [-5.3, 2, -2.78, -4.3, 3.95, -2.62],
    pilar: [-4.2, 0, -2.87, -3.86, 3.62, -2.53],
    palavra: { caixa: [-4.25, 3.02, -2.95, -3.81, 3.62, -2.45], x: -4.03, y: 3.32, faces: [-2.87, -2.53] },
    trinco: [-5.12, 3.0, -2.4],
    dentro: 1, // (o lado da escada: z maior que o do portão)
  },
  alto: {
    vao: [-5.2, 18, -0.22, -3.87, 19.1, 0],
    pilar: [-3.87, 18, -0.25, -3.53, 19.16, 0.03],
    palavra: { caixa: [-3.89, 18.14, -0.33, -3.51, 19.18, 0.11], x: -3.7, y: 18.62, faces: [-0.25, 0.03] },
    trinco: [-5.08, 18.72, -0.37],
    dentro: -1,
  },
};
export const PATAMAR = { x0: -5.5, x1: -3.85, z0: -1.62, z1: -0.22, y: 18 }; // o patamar do alto (a laje dele, com a emenda até o 1º degrau)

const ang = (x, z) => ((Math.atan2(z - ESPIRAL.cz, x - ESPIRAL.cx) * 180) / Math.PI + 360) % 360;
const raio = (x, z) => Math.hypot(x - ESPIRAL.cx, z - ESPIRAL.cz);

// a altura do degrau debaixo de (x, z) mais perto dos pés; null = não há degrau ali a essa altura
export function degrau(x, z, pes) {
  const r = raio(x, z);
  if (r < ESPIRAL.ri - 0.35 || r > 5.95 || pes < ESPIRAL.yBot - 0.3 || pes > PATAMAR.y + 0.8) return null;
  let m = null;
  for (const t of [ang(x, z), ang(x, z) + 360]) {
    if (t < ESPIRAL.a0 - 8 || t > ESPIRAL.a1 + 8) continue;
    const k = Math.max(0, Math.min(ESPIRAL.n - 1, Math.floor((ESPIRAL.a1 - t) / DA)));
    const h = ESPIRAL.yBot + DEG * (k + 1);
    if (Math.abs(h - pes) <= 0.8 && (m === null || Math.abs(h - pes) < Math.abs(m - pes))) m = h;
  }
  return m;
}
// está no patamar do alto (que é da Varanda)?
export const noPatamar = (x, z, pes) => pes > PATAMAR.y - 0.75 && pes < PATAMAR.y + 2.5 && x > PATAMAR.x0 - 0.1 && x < PATAMAR.x1 + 0.2 && z > PATAMAR.z0 && z < PATAMAR.z1 + 0.4;
// está na escada (que é de «Sempre Embaixo da Luz»)? No pé, ela começa no portão
export function naEscada(x, z, pes) {
  if (noPatamar(x, z, pes)) return false;
  const passou = z > PORTOES.pe.vao[2] + 0.06; // (para cá do portão do pé, nesta altura, é o patamar da porta)
  if (pes < ESPIRAL.yBot + 0.1 && !(x < -4 && passou && z < 0 && pes > ESPIRAL.yBot - 0.3)) return false;
  if (pes < ESPIRAL.yBot + 1 && x < -4 && !passou) return false;
  return degrau(x, z, pes) !== null;
}
// o lugar mais perto de (x, z) em que se anda na escada: entre a beira de dentro e a parede
export function prende(x, z, pes) {
  const r = raio(x, z);
  const max = (pes < 2.7 ? ESPIRAL.rb : pes < ESPIRAL.base + 0.2 ? ESPIRAL.rb - 0.15 : ESPIRAL.ra) - CORPO; // (acima do portão, a fiada e a cornija do tambor saem 15 cm)
  const min = ESPIRAL.ri + BEIRA;
  const k = r < min ? min / r : r > max ? max / r : 1;
  return [ESPIRAL.cx + (x - ESPIRAL.cx) * k, ESPIRAL.cz + (z - ESPIRAL.cz) * k];
}

// O PORTÃO: aberto se está preso pelo trinco, se a palavra está riscada, ou se há alguém no vão (o motor espera: `naoRegra.segue`)
export const aberto = (p) => p.preso || p.estado !== 'e';
// o trinco: só do lado da escada, e só com o portão aberto. Uma vez preso, não se solta
export const prendeAberto = (p, ladoDeDentro) => (ladoDeDentro && aberto(p) ? { ...p, preso: true } : p);
export const deDentro = (id, z) => Math.sign(z - (PORTOES[id].vao[2] + PORTOES[id].vao[5]) / 2) === PORTOES[id].dentro;
