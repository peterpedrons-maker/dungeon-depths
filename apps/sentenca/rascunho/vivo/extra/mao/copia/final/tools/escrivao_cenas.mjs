// AS CENAS DO ESCRIVÃO, para as mãos (tools/verify_escrivao_mao.mjs): o que cada lugar do jogo pede ao corpo dele, quadro a quadro, com os mesmos números, tempos e demoras do arquivo da sala
// (`de`). Mudou a pose numa sala, muda aqui. `f(S, t, dt)` escreve `S.pose`; `obj(t)` = o que está na mão ou debaixo dela.
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { rolldown } from 'rolldown';
import { CENAS as DO_PANO } from './verify_escrivao_pano.mjs';
// (os gestos, as pinças e as contas de onde vai o pulso são os do jogo: src/scene/scribeMao.ts)
const dir = mkdtempSync(join(tmpdir(), 'mao-'));
writeFileSync(join(dir, 'm.mjs'), (await (await rolldown({ input: join(fileURLToPath(new URL('..', import.meta.url)), 'src/scene/scribeMao.ts'), platform: 'browser', logLevel: 'silent' })).generate({ format: 'esm' })).output[0].code);
export const { VIRA, COTOVELO_FORA, comPeso, contraPedra, doLado, espelho, naPalma, naPedra, pulsoDe, TOMBA, DEDOS } = await import(pathToFileURL(join(dir, 'm.mjs')).href);
rmSync(dir, { recursive: true, force: true });
const PAREDE = contraPedra([0, 0, 1], 'giz');
const comGiz = (k = 1) => ({ forma: k > 0.5 ? 'gizGrosso' : 'larga', vira: comPeso(VIRA.giz, k) });
const comDado = (m, q, k = 1) => ({ forma: k > 0.5 ? 'dado' : 'larga', vira: VIRA.porCima, leva: k > 0.5 ? { p: [0, -0.083 - m, 0.03], q, meio: m } : undefined }); // (finais/lugares.ts)
const JOELHOS = { D: { forma: 'pousada', vira: VIRA.joelho }, E: { forma: 'pousada', vira: espelho(VIRA.joelho) } };
const NO_AR = (k) => (k > 0.05 ? { forma: 'giz', vira: comPeso(PAREDE, k) } : undefined);
const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const suave = (u) => ((u = lim(u)), u * u * (3 - 2 * u));
const passa = (t, a, b) => suave((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const vai = (S, n, alvo, r, dt) => { S[n] ??= alvo.slice(); for (let i = 0; i < 3; i++) S[n][i] += (alvo[i] - S[n][i]) * (1 - Math.exp(-dt * r)); return S[n].slice(); };
const ESC = 0.92;
const SENTADO = { sit: 1, banco: [0.42, 0.33] };
const COLO = { coxa: 0.5, abre: 0.8, pes: [0.24, 0.52], largo: [0.4, 0.54, 0.44], barra: 0, recosta: 0.1 };
// a mureta da Parede Lisa e dos finais (finais/lugares.ts, rooms/maoDela.ts)
const MURO = { ledgeY: 0.75, press: 0.16, parapeito: [0.75, 0.38], espalma: true };
const apoia = (p) => { const d = lim(((p.lean ?? 0) - 0.45) / 0.5), w = p.rest ?? 0; return { ...p, restAt: [0.25 + 0.33 * d, 0.756 + 0.034 * d * d + 0.5 * w * (1 - w), 0.21 + 0.05 * d - 0.12 * (1 - w)] }; };
const HOLD = [-0.5, 1.4, 1.25];
const POCO = { press: 0.11, ledgeY: 0.8, cotovelo: [-1.2, 0.9, 0.1] };

export const CENAS = {
  // ── capítulo 1 ──
  'O Poço: a abertura': { de: 'engine/opening.ts', dur: 15, esc: 1, f: (S, t) => {
    if (t < 1) S.pose = { lean: 0, rest: 0, headPitch: 0.1 };
    else if (t < 5) { const u = passa(t, 1, 3.7); S.pose = { lean: 1.05 * u, rest: Math.min(1, u * 1.6), headPitch: 0.1 + 0.25 * u }; }
    else if (t < 8) S.pose = { lean: 1.05, rest: 1, headPitch: 0.4, hold: 0.02 + 0.98 * passa(t, 5, 6.3), holdAt: HOLD, grip: 1 };
    else if (t < 8.3) S.pose = { lean: 1.05, rest: 1, headPitch: 0.4, hold: 1, holdAt: HOLD, grip: 1, open: 1 };
    else if (t < 10.5) S.pose = { lean: 1.05, rest: 1, headPitch: 0.55, hold: 0.25, holdAt: HOLD, grip: 0, open: 1 };
    else if (t < 12.5) S.pose = { lean: 1.05, rest: 1, headPitch: 0.5 };
    else S.pose = { lean: 0, rest: 0, headPitch: 0.1 };
    Object.assign(S.pose, POCO);
    if (S.pose.hold) {
      const tem = t >= 5 && t < 8.12, tb = t < 8 ? passa(t, 7.2, 8.1) : 1, { p, vira } = naPalma(0.11, tb), g = tb * TOMBA / 2;
      S.pose.holdAt = [HOLD[0], 1.24, HOLD[2]];
      S.pose.maos = { D: { forma: tem ? 'palma' : 'larga', vira: comPeso(vira, S.pose.hold), leva: tem ? { p, q: q3(Math.sin(g), 0, 0, Math.cos(g)), meio: 0.11 } : undefined } };
    }
  } },
  'Os Nichos (atravessa a grade)': { de: 'rooms/respiro1.ts', dur: 6, f: (S, t) => { S.z = 0.89 * t; S.pose = { walk: 8 / 9, headYaw: Math.sin(t * 6) * 0.2 }; } },
  'A Mais Nova (respiro 3)': { de: 'rooms/respiro3.ts', dur: 7, f: (S, t) => { const up = lim((t - 4) * 1.6); S.pose = { lean: 1 - 0.8 * up, rest: 1 - up, press: 0.52, ledgeY: 0.489, write: 1 - up, writeAt: pulsoDe([-0.06, 0.501, 0.76], contraPedra([0, 0, 1], 'giz', 1), 'giz'), headPitch: 0.25 * (1 - up) }; } },
  'A Biblioteca (escreve na estante)': { de: 'rooms/biblioteca.ts', dur: 5, f: (S, t) => { S.pose = { lean: 0.3, headPitch: 0.45, write: 1, writeAt: [-0.2, 1.36, 0.5] }; } },
  'A Biblioteca: o giz na passarela': { de: 'rooms/bibGiz.ts', dur: 13, f: (S, t) => {
    const k = Math.floor(t / 0.95) % 5;
    if (t < 7) S.pose = { lean: 0.08, headPitch: 0.1, write: 1, writeAt: [-0.25 + 0.12 * k, 1.5, 0.42], headYaw: t > 3 && t < 4.6 ? -1.4 : 0 };
    else if (t < 8) S.pose = { lean: 0.08, headPitch: 0.2 };
    if (t < 7) { S.pose.writeAt = pulsoDe([-0.25 + 0.12 * k, 1.5, 0.52], PAREDE, 'giz'); S.pose.maos = { D: { forma: 'giz', vira: PAREDE } }; }
    if (t < 8) {}
    else { const l = t - 8; S.pose = { lean: 0.35, headPitch: 0.2, back: l < 1.2 ? 1 : 0, reach: l >= 1.2 && l < 2.8 ? 1 : 0, open: l > 2.2 && l < 2.8 ? 1 : 0 }; }
  } },
  // ── capítulo 2 ──
  'A Balança que Fala (Cestos)': { de: 'rooms/c2cestos.ts', dur: 9, f: (S, t) => { if (t < 4.5) S.pose = { lean: 0.12, write: 1, writeAt: pulsoDe([0.05, 1.62, 0.5], PAREDE, 'giz'), headPitch: -0.15 }; else if (t < 5.4) { S.yaw = 1.57 * ((t - 4.5) / 0.9); S.pose = { walk: 0.3 }; } else { S.x = (t - 5.4) * 0.8; S.pose = { walk: 0.8 }; } } },
  // ── capítulo 3 ──
  'A Varanda': { de: 'rooms/c3varanda.ts', dur: 11, f: (S, t) => {
    if (t < 4) S.pose = { lean: 0.08, write: 1, writeAt: pulsoDe([-0.2 + 0.03 * t, 1.42, 0.45], PAREDE, 'giz'), headPitch: 0.12 };
    else if (t < 5) S.pose = { headPitch: 0.05 };
    else if (t < 6.6) { S.yaw = 0.45 * lim((t - 5) / 0.7); S.pose = { lean: t < 6 ? 0.75 : 0, headPitch: 0.3 }; }
    else { S.z = (t - 6.6) * 0.85; S.pose = { walk: 0.85 }; }
  } },
  'Sempre Embaixo': { de: 'rooms/c3sempreembaixo.ts', dur: 7, f: (S, t) => { const o = passa(t, 3, 4); if (t < 3) S.z = t * 0.8; S.pose = { walk: t < 3 ? 0.8 : 0, lean: 0.05 * o, headPitch: 0.62 * o, headYaw: -0.35 * o }; } },
  // ── capítulo 4 ──
  'O Limiar': { de: 'rooms/limiarCena.ts', dur: 9, f: (S, t, dt) => { S.m ??= 0; S.m += ((t > 2 && t < 6 ? 1 : 0) - S.m) * (1 - Math.exp(-dt * 5)); S.pose = { headPitch: 0.2, hold: suave(S.m), holdAt: [-0.12 + 0.12 * Math.sin(t * 2.3) * S.m, 1.36 + 0.05 * Math.sin(t * 5.1), 0.5], maos: { D: NO_AR(suave(S.m)) } }; } },
  'O Museu (Sem Nome): sentado, com o dado': { de: 'rooms/semnomeCena.ts', dur: 27, obj: (t) => (t > 6.6 && t < 13 ? 'dado' : null), f: (S, t, dt) => {
    let H = [-0.17, 1.12, 0.4], L = [0.17, 1.12, 0.4], r = 3.5; const p = { ...SENTADO, hold: 1, rest: 1 };
    if (t < 3) { S.pose = { walk: 0, hold: 1, holdAt: vai(S, 'H', [-0.12 + 0.24 * Math.sin(t * 3.1), 1.5 + 0.1 * Math.cos(t * 6.2), 0.9], 6, dt), restAt: L, headPitch: 0.12 }; return; } // (limpa a parede com a mão)
    if (t < 4.5) { const u = (t - 3) / 1.5; p.sit = suave(u); p.hold = p.rest = Math.min(1, t - 3); }
    else if (t < 5) {}
    else if (t < 8) { const a = 0.4 * Math.sin(t * 0.7); H = [-0.2 + 0.5 * Math.sin(a), 1.22, 0.14 + 0.56 * Math.cos(a)]; p.palma = 1; p.open = 0.25; }
    else if (t < 12) { H = [-0.14, 1.24, 0.5]; p.palma = 1; p.headPitch = 0.42; p.headYaw = -0.12; if (t > 9) L = [0.03, 1.55 + 0.012 * Math.sin(t * 2.6), 0.53 + 0.02 * Math.sin(t * 1.7)]; }
    else if (t < 14) { H = [-0.62, 0.98, 0.1]; r = 3; p.palma = 0.9; p.headYaw = -0.6; p.headPitch = 0.4; }
    else if (t < 17) { H = [-0.42, 1.42, 0.55]; p.palma = 0.7; p.headYaw = -0.45; }
    else if (t < 20) { H = [-0.2, 1.22, 0.66]; p.open = 0.25; p.palma = 1; }
    else if (t < 23) { p.grip = 1; p.headPitch = 0.42; }
    else { p.sit = 1 - suave((t - 23) / 1.4); if (t > 24.6) { delete p.sit; p.walk = 0.9; p.hold = p.rest = 0; S.z = (t - 24.6) * 0.9; } }
    p.holdAt = vai(S, 'H', H, r, dt); p.restAt = vai(S, 'L', L, 3.5, dt); S.pose = p;
  } },
  'O Museu: aponta de pé': { de: 'rooms/semnomeCena.ts', dur: 5, f: (S, t, dt) => { const u = passa(t, 1, 3); S.pose = { hold: 1, holdAt: vai(S, 'H', [0.25 - 0.6 * u, 1.38, 0.52], 5, dt) }; } },
  // ── capítulo 5 ──
  'A nota (Fundo de Lago)': { de: 'rooms/notaCena.ts', dur: 15, f: (S, t, dt) => {
    let H = [-0.12, 1.12, 0.42], r = 4; const p = { hold: 1, headPitch: 0.3 };
    if (t > 3 && t < 6.2) { const u = t - 3, q = suave((u - 0.8) / 0.6) - suave((u - 2.7) / 0.5); H = [-0.12 + 0.05 * q, 1.12 + 0.3 * q, 0.42 - 0.04 * q]; r = 7; p.headPitch = 0.3 - 0.12 * q; }
    else if (t >= 6.2 && t < 8) { H = [-0.2, 1.2, 0.55]; p.open = suave((t - 6.9) / 0.4); }
    else if (t >= 8 && t < 10) p.hold = 1 - suave((t - 8) / 1.5);
    else if (t >= 10 && t < 13) { const u = t - 10; H = [-0.12 + 0.12 * Math.sin(u * 2.3), 1.36 + 0.05 * Math.sin(u * 5.1), 0.55]; p.hold = suave(u / 0.6); }
    else if (t >= 13) p.hold = 1 - suave((t - 13) / 0.8);
    p.holdAt = vai(S, 'H', H, r, dt); S.pose = p;
  } },
  'O Sofá': { de: 'rooms/sofaCena.ts', dur: 14, f: (S, t, dt) => {
    const m = t > 2 && t < 8 ? [-0.55, 1.5 + 0.02 * Math.sin(t * 9), 0.05 + 0.09 * (t - 2)] : t > 10 && t < 12.5 ? [-0.5, 1.3, 0.35] : null;
    S.pose = { ...SENTADO, banco: [0.42, 0.26], colo: COLO, peito: (S.pt = (S.pt ?? 0) + ((m ? -0.48 : 0) - (S.pt ?? 0)) * (1 - Math.exp(-dt * 2.6))), headYaw: m ? -1 : 0.3 * Math.sin(t), hold: 1, rest: 1, restAt: [0.2, 1.08, 0.35], holdAt: vai(S, 'H', m ?? [-0.18, 1.08, 0.35], m ? 8 : 4, dt), grip: m ? 0 : 0.6 };
  } },
  'O Varal': { de: 'rooms/varalCena.ts', dur: 12, f: (S, t, dt) => { const m = t > 2 && t < 8 ? [-0.3 + 0.1 * (t - 2) * 0.5, 1.45, 0.55] : null; S.pose = { peito: (S.pt = (S.pt ?? 0) + ((m ? 0.95 : 0) - (S.pt ?? 0)) * (1 - Math.exp(-dt * 2.6))), ...SENTADO, banco: [0.05, 0.3], colo: COLO, hold: 1, rest: 1, restAt: [0.2, 1.02, 0.36], holdAt: vai(S, 'H', m ?? [-0.18, 1.02, 0.36], m ? 8 : 4, dt), grip: m ? 0 : 0.6 }; } },
  'O Abismo (senta e escorrega)': { de: 'rooms/c5abismoCena.ts', dur: 6, f: (S, t) => { S.pose = { sit: lim((t - 2) / 0.7), banco: [0.05, 0.3], headYaw: t < 1.5 ? 0.8 : 0 }; } },
  'Com Licença': { de: 'rooms/licencaCena.ts', dur: 6, f: (S, t) => { if (t > 2) S.z = (t - 2) * 0.85; S.pose = { headYaw: t < 2 ? 0.8 : 0, walk: t > 2 ? 0.85 : 0 }; } },
  // ── capítulo 7 ──
  'O Juiz / a Descida (no vão, olha para baixo)': { de: 'rooms/juiz.ts, rooms/c7descidaCena.ts', dur: 5, esc: 1, f: (S) => { S.pose = { lean: 0.76, headPitch: 0.9, rest: 1, ledgeY: 0.64, press: 0.2 }; } },
  'Final Cumprir: pousa o giz': { de: 'finais/conf.ts', dur: 6, esc: 1, f: (S, t) => { const po = passa(t, 1.5, 2.5), la = passa(t, 2.6, 2.9), er = passa(t, 3, 3.6), ba = passa(t, 4.5, 5.2); S.yaw = 1.45 * passa(t, 4.7, 5.5);
    S.pose = apoia({ walk: 0.62 * passa(t, 5, 5.5), lean: mix(mix(0.54, 0.62, po), 0.52, Math.max(ba, er * 0.6)) * (1 - passa(t, 4.6, 5.2)), headPitch: 0.4, rest: 1 - passa(t, 4.3, 4.9), ...MURO, hold: 1 - ba, holdAt: [mix(mix(-0.34, -0.4, po), -0.32, er), mix(mix(1.2, 0.9, po), 1.16, er), mix(mix(0.52, 0.34, po), 0.46, er)], grip: 1 - la, open: la }); } },
  'Final Cumprir: a chave no prato': { de: 'finais/conf.ts', dur: 6, esc: 1, f: (S, t) => { const v = passa(t, 0.4, 1.8), d = passa(t, 2.2, 3.4), a = passa(t, 3.5, 3.8), w = passa(t, 4.4, 5.6); S.pose = { lean: 0.35 + 0.15 * d - 0.25 * w, headPitch: 0.5, hold: Math.max(0, v - w), holdAt: [mix(-0.42, -0.06, v), mix(mix(1.05, 1.36, v), 1.21, d) + 0.12 * w, mix(0.4, 0.98, v) - 0.3 * w], grip: 1 - a, open: a }; } },
  'Final Cumprir: escreve na cinza': { de: 'finais/conf.ts', dur: 11, esc: 1, f: (S, t) => { const l = passa(t, 7.7, 9.1), v = lim((t - 1) / 6.4); S.y = 0.05 - 0.78; S.pose = { ...SENTADO, banco: [0.05, 0.3], colo: { coxa: 0.42, abre: 0.62, pes: [0.2, 0.5], largo: [0.42, 0.5, 0.46], barra: 0, recosta: 0 }, lean: 0.8 * (1 - l), headPitch: mix(0.62, 0.12, l), rest: 1, restAt: [0.2, 1.02, 0.36], hold: 1, holdAt: [mix(-0.35 + 0.4 * v, -0.24, l), mix(0.88, 1.13, l) + 0.12 * Math.sin(Math.PI * l), mix(0.72, 0.42, l)], grip: 0.55 * (1 - l), open: l }; } },
  'Final Repetir: pousa o giz e apanha o dado': { de: 'finais/denovo.ts', dur: 5, esc: 1, f: (S, t) => { const po = passa(t, 0.2, 1.1), la = passa(t, 1.2, 1.5), v = passa(t, 1.75, 3.1), fe = passa(t, 3.7, 4.1); S.pose = apoia({ lean: mix(0.55, 0.95, v), headPitch: 0.5, rest: 1, ...MURO, hold: 1, holdAt: [mix(mix(-0.3, -0.42, po), -0.18, v), mix(mix(1.25, 0.9, po), 0.8, v) + 0.22 * Math.sin(Math.PI * passa(t, 1.5, 2.6)), mix(0.36, 0.68, v)], grip: Math.max(1 - la, fe), open: la * (1 - fe) }); } },
  'Final Repetir: sacode e lança': { de: 'finais/denovo.ts', dur: 7, esc: 1, f: (S, t) => { const sa = passa(t, 1, 1.25) * (1 - passa(t, 2.6, 2.85)), ar = passa(t, 2.75, 3.2) * (1 - passa(t, 3.35, 3.6)), la = passa(t, 3.35, 3.65), w = t * 21; S.pose = { ...POCO, lean: 1.05, rest: 1, headPitch: 0.4, hold: 1, holdAt: [HOLD[0] + 0.07 * sa * Math.sin(w) - 0.1 * ar, HOLD[1] + 0.09 * sa * Math.cos(w * 1.1) + 0.28 * ar - 0.22 * la, HOLD[2] - 0.12 * ar + 0.1 * la], grip: 1, open: la }; } },
  'Final Recusar: abre a mão e olha a palma': { de: 'finais/nao.ts', dur: 7, esc: 1, f: (S, t) => { const v = passa(t, 1.5, 2.6), er = passa(t, 4, 5.4); S.pose = apoia({ lean: mix(0.54, 0.46, er), headPitch: mix(mix(0.36, 0.58, v), -0.8, er), rest: 1, ...MURO, hold: 1, holdAt: [mix(-0.33, -0.24, v), mix(mix(1.2, 1.16, v), 1.12, er), 0.52], grip: 1 - v, open: v, palma: v }); } },
  'Final Lançar: larga o giz': { de: 'finais/lancar.ts', dur: 5, esc: 1, f: (S, t) => { const a = passa(t, 1.1, 1.5); S.pose = apoia({ lean: 0.75, headPitch: 0.62, rest: 1, ...MURO, hold: 1, holdAt: [-0.28, 1.02 + 0.015 * Math.sin(t * 1.7), 0.69], grip: 1 - a, open: a }); } },
};
// ── AS MÃOS de cada cena, como as salas as pedem (`pose.maos`) ──
const mais = (n, g) => { const c = CENAS[n]; if (!c) throw new Error(n); const f = c.f; c.f = (S, t, dt) => { f(S, t, dt); g(S.pose, t, S, dt); }; };
const q3 = (x, y, z, w) => ({ x, y, z, w, isQuaternion: true, _x: x, _y: y, _z: z, _w: w });
const giroX = q3(Math.SQRT1_2, 0, 0, Math.SQRT1_2), reto = q3(0, Math.sin(0.15), 0, Math.cos(0.15));
mais('O Museu (Sem Nome): sentado, com o dado', (p, t) => {
  const k = p.hold ?? 0, DADO = { forma: 'palma', leva: { p: [0, 0.176, 0], q: q3(-Math.sin(0.475), 0, 0, Math.cos(0.475)), meio: 0.147 } };
  if (t < 3) { p.maos = { D: { forma: 'esfrega', vira: contraPedra([0, 0, 1], 'palma') } }; return; }
  p.maos = t < 24.6 ? { D: { forma: 'pousada', vira: comPeso(VIRA.joelho, k) }, E: { forma: 'pousada', vira: comPeso(espelho(VIRA.joelho), k) } } : {};
  if (t >= 5 && t < 6.6) p.maos.D = { forma: 'palma' };
  if (t >= 6.6 && t < 13) p.maos.D = DADO;
  if (t >= 13 && t < 14) p.maos.D = { forma: 'larga' };
  if (t >= 14 && t < 17) (p.palma = 0), (p.maos.D = { forma: 'aponta', vira: { dedos: [-0.5, 0.12, 0.85], palma: [0.55, -0.8, 0.3], peso: 1 } });
  if (t >= 17 && t < 20) p.maos.D = { forma: 'palma' };
  if (t >= 20 && t < 20.7) p.maos.D = { forma: 'punho' };
});
mais('O Museu: aponta de pé', (p) => { p.maos = { D: { forma: 'esfrega', vira: contraPedra([0, 0, 1], 'palma') } }; });
mais('A nota (Fundo de Lago)', (p, t) => { const k = p.hold ?? 0; p.maos = { D: t < 7.05 ? { forma: 'papel', vira: VIRA.papel } : t < 10 ? { forma: 'larga', vira: comPeso(VIRA.papel, k) } : k > 0.02 ? { forma: 'giz', vira: comPeso(PAREDE, k) } : undefined }; });
// (no colo, os joelhos; na pedra, o giz de um lado e a palma do outro. A parede fica de lado, no Sofá, e atrás, no Varal)
const ESC5 = 0.92;
const noCorpo = (S, w, e, y) => { const [dx, dz] = [w[0] - e[0], w[2] - e[1]], c = Math.cos(S.yaw), s = Math.sin(S.yaw); return [(dx * c - dz * s) / ESC5, (w[1] - y) / ESC5, (dx * s + dz * c) / ESC5]; };
const naParede = (p, S, dt, m, n, colo, como = 'giz') => {
  const c = m ? naPedra(m, n, como) : null;
  p.cotovelo = COTOVELO_FORA; delete p.grip; if (!!m !== !!S.nap) (S.nap = !!m), (S.rt = 2); S.rt = (S.rt ?? 4) + ((m ? 8 : 4) - (S.rt ?? 4)) * (1 - Math.exp(-dt * 5)); const alvo = c ? c.pulso : colo, H0 = (S.HP ??= alvo.slice()), qd = Math.hypot(...alvo.map((v, i) => v - H0[i])), kk = Math.min(1 - Math.exp(-dt * S.rt), (2 * dt) / Math.max(1e-6, qd)); for (let i = 0; i < 3; i++) H0[i] += (alvo[i] - H0[i]) * kk; p.holdAt = H0.slice(); p.maos = { D: c ? c.D : JOELHOS.D, E: JOELHOS.E };
};
// (rooms/c5encosta.ts: a parede em x = 9, a resposta a 1,69 m e a casa da fila a 1,56; ele, em x = 8,55, desliza até ficar 0,5 m para lá do que escreve)
mais('O Sofá', (p, t, S, dt) => {
  S.yaw = -(Math.PI / 2 + 0.7); const e = [8.55, 0], y = 0.46 - 0.78 * ESC5, u = Math.min(1, (t - 2) / 6);
  const m = t > 2 && t < 8 ? [8.95, 1.69 + 0.05 * Math.sin(t * 9), -0.5 + 0.15 * Math.sin(u * 5)] : t > 10 && t < 12.5 ? [8.97, 1.56, -0.5] : null;
  naParede(p, S, dt, m && noCorpo(S, m, e, y), doLado(1, 0, S.yaw), [-0.18, 1.08, 0.35], t < 8 ? 'giz' : 'palma');
});
// (rooms/c6fundo.ts: a face da lâmina em z = -1,97; ela em (-7,35, -2,5); a resposta em x = -6,2, da esquerda para a direita de quem lê)
mais('O Varal', (p, t, S, dt) => {
  S.yaw = Math.PI - 0.7; const m = t > 2 && t < 8 ? [-5.9 - 0.1 * (t - 2), 1.36 + 0.03 * Math.sin(t * 9), -2.015] : t > 9 && t < 10.5 ? [-5.75 - 0.6 * (t - 9), 1.36, -2.015] : null;
  naParede(p, S, dt, m && noCorpo(S, m, [-7.35, -2.5], 0.16 - 0.78 * ESC5), doLado(0, 1, S.yaw), [-0.18, 1.02, 0.36], t < 8 ? 'giz' : 'palma');
});
mais('Final Cumprir: pousa o giz', (p, t) => { p.maos = { D: t < 3 ? comGiz(1 - passa(t, 2.6, 2.9)) : undefined }; });
mais('Final Cumprir: a chave no prato', (p, t) => { const a = passa(t, 3.5, 3.8); p.maos = { D: { forma: a < 0.5 ? 'dado' : 'larga', vira: comPeso(VIRA.porCima, Math.max(0.01, passa(t, 0.4, 0.9) * (1 - passa(t, 4.1, 5.6)))), leva: a < 0.5 ? { haste: [[-0.12, -0.103, 0.05], [0.16, -0.103, 0.05]], raio: 0.018 } : undefined } }; });
mais('Final Cumprir: escreve na cinza', (p, t) => {
  const l = passa(t, 7.7, 9.1), v = lim((t - 1) / 6.4), a = pulsoDe([-0.3 + 0.45 * v, 0.62, 0.86], VIRA.risca, 'dedo');
  p.holdAt = [mix(a[0], -0.24, l), mix(a[1], 1.13, l) + 0.12 * Math.sin(Math.PI * l), mix(a[2], 0.42, l)];
  p.cotovelo = COTOVELO_FORA; delete p.grip; delete p.open;
  p.maos = { D: l < 0.45 ? { forma: 'aponta', vira: VIRA.risca } : JOELHOS.D, E: JOELHOS.E };
});
mais('Final Repetir: pousa o giz e apanha o dado', (p, t) => { p.maos = { D: t < 1.6 ? comGiz(1 - passa(t, 1.2, 1.5)) : comDado(0.11, reto, passa(t, 3.7, 3.72)) }; });
mais('Final Repetir: sacode e lança', (p, t) => { p.maos = { D: comDado(0.11, giroX, t < 3.55 ? 1 : 0) }; });
mais('Final Recusar: abre a mão e olha a palma', (p, t) => { p.maos = { D: t < 1.45 ? comGiz() : undefined }; });
mais('Final Lançar: larga o giz', (p, t) => { p.maos = { D: comGiz(1 - passa(t, 1.1, 1.5)) }; });
export const BASE = DO_PANO;
