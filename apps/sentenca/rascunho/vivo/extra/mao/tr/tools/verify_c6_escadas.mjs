// AS ESCADAS DA S11 «Pescoço Duro» E DA BOCA DO ABISMO (docs/cap6/puzzles.md §12.12), por simulação: o andar do motor (src/scene/engine/movement.ts: `move` e `vertical`) nos chãos,
// nos muros e nas bordas da própria sala, a 60, 30 e 20 quadros, a passo e a correr. Se `move`, `vertical`, MAX_SPEED, SPRINT, PR ou DEGRAU mudarem lá, mude-os aqui (o verificador confere os números).
// Falha: quem fica preso, quem cai (pousa) ao descer andando, quem dá um pulo ao subir, e a pedra que se vê a mais de um degrau do que se pisa.
// PEDE SERVIDOR (de desenvolvimento). Uso: node tools/verify_c6_escadas.mjs [--url http://127.0.0.1:5321/] [--so lances|lajes1|lajes2|frente|solucao|buracos|boca|passos]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { assenta, CAIU, DEITADA } from '../src/scene/cartasRegra.js';
import { lerSala6 } from './nao_modelo.mjs';
const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const URL0 = opt('--url') ?? 'http://127.0.0.1:5321/';
const SO = opt('--so');
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
let fail = 0;
const ok = (c, m) => {
  console.log(`${c ? '✓' : '✗'} ${m}`);
  if (!c) fail++;
};
const S = lerSala6('c6pescoco');
const J = S.castelo;
const XS = S.xs;
const [ZB, ZF] = S.z;
const Y = (k) => +(S.base + k * S.andar).toFixed(3);
const ZM = (ZB + ZF) / 2;

// (os números do motor, para a simulação não envelhecer calada)
const mov = readFileSync(new URL('../src/scene/engine/movement.ts', import.meta.url), 'utf8');
ok(/MAX_SPEED = 4\.2;/.test(mov) && /SPRINT = 1\.35;/.test(mov) && /DEGRAU = 0\.34;/.test(mov) && /cx\.vy -= 22 \* dt/.test(mov) && /\? 15 : 20\)/.test(mov), 'o andar simulado é o do motor (velocidade, corrida, degrau, gravidade)');

// ══ OS CASOS ══ { nome, L, abertas, rota: [[x, z, pés no começo], ..., [x, z, pés que se esperam?, 'cai'?]], pedra: quanto a pedra pode fugir do chão (um degrau) }
const casos = { lances: [], lajes1: [], lajes2: [], frente: [], solucao: [], buracos: [] };
const zero = J.lajes.map(() => DEITADA).join('');
const ida = (g, nome, L, a, b, pedra) => {
  casos[g].push({ nome, L, rota: [a, b], pedra, sobe: true });
  casos[g].push({ nome, L, rota: [b, a], desce: true });
};
for (const [k, , a, b, p, q, n] of S.lances) for (const x of [a + 0.32, (a + b) / 2, b - 0.1]) ida('lances', `lance do ${k}º`, zero, [x, p + 0.3, Y(k)], [x, q - 0.22, Y(k + 1)], S.andar / n);
for (const z of [-11.6, -11.2, -10.8]) ida('frente', 'subida da frente', zero, [-5.8, z, 0], [3.2, z, Y(0)], S.base / (S.subida.n + 1));
for (const z of [-4, -3, -2]) ida('frente', 'patamar da entrada', zero, [4.2, z, 0], [7.2, z, 1], 1 / (S.patamar.degraus.n + 1));
J.lajes.forEach((l, n) => {
  for (const e of [1, 2]) {
    const L = J.lajes.map((_, i) => (i === n ? e : 0)).join('');
    const [lo, hi] = e === 1 ? [XS[l.a] + 0.47, XS[l.b] - 0.47] : [XS[l.b] - 0.47, XS[l.a] + 0.47];
    const y = (x) => Y(l.k - 1) + (S.andar * Math.abs(x - (e === 1 ? XS[l.a] : XS[l.b]))) / (XS[l.b] - XS[l.a]);
    for (const z of [-15.9, -14.2, -12.5]) ida(n < 3 ? 'lajes1' : 'lajes2', `laje ${n + 1}, a ponta do ${e === 1 ? 'oeste' : 'leste'}`, L, [lo, z, y(lo)], [hi, z, y(hi)], S.andar / 12);
  }
});
// A SOLUÇÃO INTEIRA, da porta da s10 à boca: os estados do castelo saem da regra, uma riscada de cada vez
{
  const [, , wa, wb, wp, wq] = S.lances[0];
  const [, , ea, eb, ep, eq] = S.lances[1];
  const [wx, ex] = [(wa + wb) / 2, (ea + eb) / 2];
  let L = J.lajes.map(() => DEITADA);
  const risca = (id) => ((L = assenta(J, L, [id])), { L: L.join(''), abertas: [id] });
  const poe = (passo, m, rota) => casos.solucao.push({ nome: `${casos.solucao.length + 1}. ${passo}`, ...m, rota });
  poe('da entrada ao vão da grade', { L: zero }, [[7.1, -3, 1], [4, -3, 0], [-5.8, -9.5], [-5.8, -11.2, 0], [2.8, -11.2, Y(0)], [2.8, ZM, Y(0)]]);
  poe('l01, e o lance da rocha', risca('l01'), [[2.8, ZM, Y(0)], [-6.2, ZM, Y(0)], [-6.2, wp + 0.3], [wx, wp + 0.3, Y(0)], [wx, wq - 0.12, Y(1)], [-6.25, wq - 0.12, Y(1)], [-6.3, ZM, Y(1)]]);
  poe('l11, e a escada que ela dá', risca('l11'), [[-6.3, ZM, Y(1)], [-0.8, ZM]]);
  risca('l21');
  ok(L[2] === CAIU, 'solução: riscada a l21, a laje de cima parte-se');
  poe('l22, e o andar que se cai', risca('l22'), [[-0.9, ZM, Y(2) - 0.6], [0.7, ZM, Y(1), 'cai'], [4.8, ZM, Y(1)]]);
  poe('l13, e os dois lances do leste, um a seguir ao outro', risca('l13'), [[4.8, ZM, Y(1)], [6.2, ZM, Y(1)], [6.2, ep + 0.3], [ex, ep + 0.3, Y(1)], [ex, eq - 0.12, Y(2)], [6.25, eq - 0.12, Y(2)], [6.2, ep + 0.3, Y(2)], [ex, ep + 0.3, Y(2)], [ex, eq - 0.12, Y(3)], [6.25, eq - 0.12, Y(3)], [6.3, ZM, Y(3)]]);
  poe('l33, e a escada que ela dá', risca('l33'), [[6.3, ZM, Y(3)], [0.8, ZM]]);
  poe('l42, e o alto: a corrente, a galeria, a boca', risca('l42'), [[0.8, ZM, Y(4) + 0.5], [-6.3, ZM, Y(5)], [-7.1, -13.4, Y(5)], [-6.5, -17.2, Y(5)], [-1, -17.2, Y(5)]]);
  ok(L.join('') === S.final.join(''), `solução: o castelo acaba como a regra manda (${L.join('')})`);
  // e a volta, a pé, dos lances: de cima para baixo, com as mesmas esquinas
  for (const i of [1, 4]) casos.solucao.push({ ...casos.solucao[i], nome: `${casos.solucao[i].nome} (de volta)`, rota: [...casos.solucao[i].rota].reverse().map(([x, z], n, r) => (n && n < r.length - 1 ? [x, z] : [x, z, casos.solucao[i].rota[r.length - 1 - n][2]])), desce: true });
}
// AS BEIRAS DOS BURACOS: rente aos dois lados abertos não se cai; quem dá o passo a mais cai na escada de baixo, e sobe-se por ela outra vez
for (const [k, v, a, b, p, q, , f] of S.lances) {
  const y = Y(k + 1);
  const oeste = v === 0;
  const lado = (d) => (oeste ? b + d : a - d);
  const cx = (a + b) / 2;
  const nome = `buraco do ${k + 1}º`;
  // (no do 2º, o lance de cima passa por cima da frente do buraco: aí o flanco dele barra, e não se cai)
  const tapa = S.lances.some((l) => l[0] === k + 1 && l[1] === v);
  const rente = [[lado(0.12), f + 0.12, y], [lado(0.12), q - 0.12, y], [cx, q - 0.12, y], [lado(0.12), q - 0.12, y], [lado(0.12), f + 0.12, y]];
  casos.buracos.push({ nome: `${nome}, rente`, L: zero, rota: tapa ? rente : [[cx, f + 0.12, y], ...rente, [cx, f + 0.12, y]] });
  for (const [de, para, frente] of [[[cx, f + 0.4], [cx, f - 0.25], true], [[lado(0.4), f - 0.3], [cx, f - 0.3], true], [[lado(0.4), (f + q) / 2], [cx, (f + q) / 2]], [[lado(0.4), q + 0.3], [cx, q + 0.3]]]) {
    if (!(tapa && frente)) casos.buracos.push({ nome: `${nome}, um passo a mais`, L: zero, rota: [[...de, y], [...para, undefined, 'cai'], [cx, q - 0.12, y], [lado(0.6), q - 0.12, y]] });
    else if (de[0] !== cx) casos.buracos.push({ nome: `${nome}, o flanco do lance de cima`, L: zero, rota: [[...de, y], [...para, y, 'barra'], [lado(0.6), q - 0.12, y], [lado(0.6), p + 0.3, y]] });
  }
  // por baixo da parte alta do lance anda-se, e sai-se
  casos.buracos.push({ nome: `por baixo do lance do ${k}º`, L: zero, rota: [[lado(0.6), q + 0.1, Y(k)], [cx, q + 0.1, Y(k)], [lado(0.6), q + 0.1, Y(k)], [lado(0.6), p + 0.3, Y(k)]] });
}

const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio'] });
const erros = [];
const abre = async (sala) => {
  const p = await (await b.newContext({ viewport: { width: 320, height: 180 } })).newPage();
  p.on('pageerror', (e) => erros.push(e.message));
  await p.goto(`${URL0}?cap6=1&ir=${sala}&titulo=0&intro=0&splash=0&lang=pt`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__mdd?.nao && window.__mdd.boot().mode === 'play', null, { timeout: 120000 });
  // (o que anda e o que mede, na página)
  await p.evaluate(async () => {
    const THREE = await import('/@id/three');
    const M = window.__mdd;
    const i = M.state().room;
    const R = M.three().rooms[i];
    const [PR, DEGRAU] = [0.3, 0.34];
    const p0 = new THREE.Vector3();
    window.__anda = (rota, fps, corre, fora = []) => {
      const dt = 1 / fps;
      let [x, z, pes] = rota[0];
      pes = R.groundY(x, z, (pes ?? 0) + 0.1);
      let [vx, vz, vy, pousos, pulo, t] = [0, 0, 0, 0, 0, 0];
      M.placeIn(i, x, z, 0, 0, pes);
      R.clampPlayer?.(p0.set(x, 0, z));
      let onde = '';
      const aqui = () => `${x.toFixed(2)}, ${z.toFixed(2)}, pés ${pes.toFixed(2)}`;
      for (const [a, c, quer, cai] of rota.slice(1)) {
        let [melhor, parado, chegou] = [1e9, 0, false];
        const antes = pousos;
        const [sx, sz] = [a - x, c - z];
        while (parado < 1.2) {
          t += dt;
          const [dx, dz] = [a - x, c - z];
          const d = Math.hypot(dx, dz);
          if (vy === 0 && (d < 0.06 || dx * sx + dz * sz <= 0)) {
            chegou = Math.hypot(dx, dz) < 0.35;
            break;
          }
          if (d < melhor - 0.01) [melhor, parado] = [d, 0];
          else parado += dt;
          M.placeIn(i, x, z, 0, 0, pes);
          const rit = R.ritmo?.(x, z, pes) ?? 1;
          const v = 4.2 * (rit === 1 ? corre : 1) * rit;
          const k = 1 - Math.exp(-dt * 15);
          vx += ((dx / d) * v - vx) * k;
          vz += ((dz / d) * v - vz) * k;
          const n = Math.max(1, Math.ceil((Math.hypot(vx, vz) * dt) / 0.1));
          for (let s = 0; s < n; s++) {
            x += (vx * dt) / n;
            z += (vz * dt) / n;
            for (let q = 0; q < 2; q++)
              for (const r of R.rects(pes)) {
                if (r[4] !== undefined && pes >= r[4] - 0.3) continue;
                if (r[5] !== undefined && pes < r[5] - 0.5) continue;
                if (fora.some((l) => r[0] > l.c - 0.4 && r[2] < l.c + 0.4 && Math.abs((r[5] ?? 0) - l.y0) < 0.2)) continue; // (a lâmina riscada)
                const [qx, qz] = [Math.max(r[0], Math.min(r[2], x)), Math.max(r[1], Math.min(r[3], z))];
                const e = Math.hypot(x - qx, z - qz);
                if (e < PR && e > 1e-6) [x, z] = [qx + ((x - qx) / e) * PR, qz + ((z - qz) / e) * PR];
              }
            p0.set(x, 0, z); // (nem toda sala tem `clampPlayer`)
            R.clampPlayer?.(p0);
            [x, z] = [p0.x, p0.z];
          }
          const g = R.groundY(x, z, pes);
          const df = g - pes;
          if (df >= 0 || (df > -DEGRAU && vy === 0)) {
            if (vy === 0) pulo = Math.max(pulo, df);
            [pes, vy] = [g, 0];
          } else {
            vy -= 22 * dt;
            pes += vy * dt;
            if (pes <= g) [pousos, pes, vy, onde] = [pousos + 1, g, 0, `${x.toFixed(3)}, ${z.toFixed(3)}, ${g.toFixed(2)}`];
          }
        }
        if (cai === 'barra') {
          if (chegou || pousos > antes) return { mal: `NÃO BARRA a caminho de ${a.toFixed(2)}, ${c.toFixed(2)}: ${aqui()}` };
          continue;
        }
        if (!chegou) return { mal: `PRESO a caminho de ${a.toFixed(2)}, ${c.toFixed(2)}: ${aqui()}` };
        if (quer !== undefined && quer !== null && Math.abs(pes - quer) > 0.35) return { mal: `à altura errada (${quer.toFixed(2)}): ${aqui()}` };
        if (cai) pousos = antes;
        else if (pousos > antes) return { mal: `CAIU a caminho de ${a.toFixed(2)}, ${c.toFixed(2)}: ${aqui()} (pousou em ${onde})` };
      }
      return { pulo, t };
    };
    // a pedra que se vê, contra o chão que se pisa, ao longo de um troço
    window.__pedra = ([ax, az, ay], [bx, bz, by], alto = 0.9) => {
      const G = R.group;
      G.updateMatrixWorld(true);
      const vis = [];
      G.traverseVisible((o) => {
        if (!o.isMesh || o.material.colorWrite === false || (o.material.opacity ?? 1) <= 0.5) return;
        if (o.isInstancedMesh) o.boundingSphere = null; // (as lajes mexeram-se)
        vis.push(o);
      });
      const ray = new THREE.Raycaster();
      const o = { mais: 0, menos: 0, nada: 0, n: 0 };
      for (let q = 0; q <= 40; q++) {
        const u = q / 40;
        const [x, z] = [ax + (bx - ax) * u, az + (bz - az) * u];
        const g = R.groundY(x, z, ay + (by - ay) * u + 0.2);
        ray.far = 3;
        const em = (dx, dz) => {
          ray.set(G.localToWorld(new THREE.Vector3(x + dx, g + alto, z + dz)), new THREE.Vector3(0, -1, 0));
          const h = ray.intersectObjects(vis, false)[0];
          return h ? G.worldToLocal(h.point.clone()).y - g : -9;
        };
        let y = em(0, 0);
        if (y < -0.25) y = Math.max(y, em(0.05, 0), em(-0.05, 0), em(0, 0.05), em(0, -0.05)); // (a fresta entre duas pedras não é a pedra: conta o que há debaixo do pé)
        o.n++;
        if (y < -8) {
          o.nada++;
          continue;
        }
        o.mais = Math.max(o.mais, y);
        o.menos = Math.min(o.menos, y);
      }
      return o;
    };
    window.__corre = (cs, lams) =>
      cs.map((c) => {
        if (c.L) window.__c6pescocoPoe(c.L.split('').map(Number), true);
        const fora = lams.filter((l) => c.abertas?.includes(l.id));
        const r = [60, 30, 20].flatMap((f) => [1, 1.35].map((q) => ({ f, q, ...window.__anda(c.rota, f, q, fora) })));
        return { nome: c.nome, r, pedra: c.pedra ? { ...window.__pedra(c.rota[0], c.rota[1]), max: c.pedra } : null };
      });
  });
  return p;
};
const PULO = 0.36; // (um degrau dos do jogo, com folga: o olho não salta com ele, `eyeOff`)
const diz = (cs, out, livre) => {
  const g = new Map();
  out.forEach((o, i) => (g.has(o.nome) ? g.get(o.nome) : g.set(o.nome, []).get(o.nome)).push([o, cs[i]]));
  for (const [nome, l] of g) {
    const mal = l.flatMap(([o]) => o.r.filter((q) => q.mal).map((q) => `${q.f} q${q.q > 1 ? ', a correr' : ''}: ${q.mal}`));
    const pulo = Math.max(...l.flatMap(([o]) => o.r.map((q) => q.pulo ?? 0)));
    const pd = l.map(([o]) => o.pedra).filter(Boolean);
    const [mais, menos, nada, n] = [Math.max(0, ...pd.map((q) => q.mais)), Math.min(0, ...pd.map((q) => q.menos)), pd.reduce((s, q) => s + q.nada, 0), pd.reduce((s, q) => s + q.n, 0)];
    const pedraMal = pd.some((q) => q.mais > q.max + 0.05 || q.menos < -q.max - 0.05) || nada > 0;
    ok(!mal.length && (livre || pulo <= PULO) && !pedraMal, `${nome}: ${mal.length ? `${mal.length} mal; ${mal[0]}` : `${l.length * 6} andadas`}, o maior passo para cima ${(pulo * 100).toFixed(0)} cm${pd.length ? `; pedra-chão ${(menos * 100).toFixed(0)} a +${(mais * 100).toFixed(0)} cm${nada ? `, SEM PEDRA em ${nada} de ${n}` : ''}` : ''}`);
  }
};
if (SO !== 'boca' && SO !== 'passos') {
  const p = await abre('pescoco');
  for (const [g, cs] of Object.entries(casos)) {
    if (SO && SO !== g) continue;
    console.log(`── ${g} ──`);
    const out = [];
    for (let i = 0; i < cs.length; i += 6) out.push(...(await p.evaluate(([c, l]) => window.__corre(c, l), [cs.slice(i, i + 6), S.laminas])));
    diz(cs, out, g === 'buracos' || g === 'solucao'); // (aí entra-se no andar de lado, da ponta do lance)
  }
  await p.close();
}
if (!SO || SO === 'boca') {
  console.log('── a escada da boca do abismo ──');
  const p = await abre('abismo');
  await p.evaluate(() => window.__mdd.setFlag('boca6'));
  await p.waitForTimeout(5000);
  const cs = [-0.7, 0, 0.7].flatMap((dx) => [
    { nome: 'do lago ao alto', rota: [[-7 + dx * 0.7, -6.7, -0.5], [-7 + dx * 0.7, -0.4, 7]] },
    { nome: 'do alto ao lago', rota: [[-7 + dx, -0.2, 7], [-7 + dx, -6.7]] },
  ]);
  diz(cs, await p.evaluate((c) => window.__corre(c, []), cs));
  const q = await p.evaluate(() => [-0.6, 0, 0.6].map((d) => window.__pedra([-7 + d, -0.4, 6.9], [-7 + d, -6.4, -0.4])));
  const [mais, menos, nada] = [Math.max(...q.map((o) => o.mais)), Math.min(...q.map((o) => o.menos)), q.reduce((s, o) => s + o.nada, 0)];
  ok(mais <= 0.43 && menos >= -0.43 && !nada, `a pedra que se vê e a que se pisa: ${(menos * 100).toFixed(0)} a +${(mais * 100).toFixed(0)} cm (um degrau: 38)${nada ? `, SEM PEDRA em ${nada}` : ''}`);
  // quem está no lago: por onde se anda a partir do pé da escada (casas de 25 cm), e se todos os rasos da beira lá chegam
  const o = await p.evaluate(() => {
    const M = window.__mdd;
    const i = M.state().room;
    const R = M.three().rooms[i];
    const G = 0.25;
    const k = (a, c) => a + ',' + c;
    const visto = new Set([k(-28, -27)]);
    const fila = [[-28, -27]];
    const p0 = R.start.clone();
    const livre = (x, z, y) => !R.rects(y).some((r) => !(r[4] !== undefined && y >= r[4] - 0.3) && !(r[5] !== undefined && y < r[5] - 0.5) && Math.hypot(x - Math.max(r[0], Math.min(r[2], x)), z - Math.max(r[1], Math.min(r[3], z))) < 0.3 - 1e-6);
    while (fila.length) {
      const [a, c] = fila.pop();
      const [x, z] = [a * G, c * G];
      const y = R.groundY(x, z, 0.2);
      for (const [u, w] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [nx, nz] = [(a + u) * G, (c + w) * G];
        if (visto.has(k(a + u, c + w)) || Math.abs(nx) > 14 || nz < -34 || nz > 0 || R.groundY(nx, nz, y) - y > 0.6 || !livre(nx, nz, y)) continue;
        M.placeIn(i, x, z, 0, 0, y);
        R.clampPlayer?.(p0.set(x, 0, z));
        R.clampPlayer?.(p0.set(nx, 0, nz));
        if (Math.hypot(p0.x - nx, p0.z - nz) > 0.05) continue;
        visto.add(k(a + u, c + w));
        fila.push([a + u, c + w]);
      }
    }
    const pts = [];
    for (let x = -10; x <= 11; x += 1) for (let z = -2; z >= -26; z -= 1) if (R.groundY(x, z, 0) > -0.6 && R.groundY(x, z, 0) < 0.3 && livre(x, z, R.groundY(x, z, 0))) {
      M.placeIn(i, x, z, 0, 0, R.groundY(x, z, 0));
      R.clampPlayer?.(p0.set(50, 0, 50)); // (esquece onde estava)
      R.clampPlayer?.(p0.set(x, 0, z));
      // (só conta o que a sala deixa pisar: debaixo da massa da calha não há chão, e de lá não se dá nem meio passo)
      if ([[0.05, 0], [-0.05, 0], [0, 0.05], [0, -0.05]].some(([u, w]) => (R.clampPlayer?.(p0.set(x + u, 0, z + w)), Math.hypot(p0.x - x - u, p0.z - z - w) < 0.01))) pts.push([x, z]);
    }
    return { casas: visto.size, pts: pts.length, fora: pts.filter(([x, z]) => !visto.has(k(Math.round(x / G), Math.round(z / G)))) };
  });
  ok(o.casas > 500 && !o.fora.length, `do pé da escada alcançam-se ${o.casas} casas do lago, e os ${o.pts} pontos rasos da beira${o.fora.length ? `, menos ${o.fora.length}: ${o.fora.slice(0, 12).join(' · ')}` : ''}`);
}
// a s15: os degraus do patamar, a escada de vinte degraus (e o parapeito dela, sem falha: a 3ª garantia do puzzle), e os vinte lances que saem da parede depois do altar
if (!SO || SO === 'passos') {
  console.log('── s15, «Vinte Passos» ──');
  const p = await abre('vintepassos');
  const [E, D] = [0.6, 0.45].map((d) => [-d, 0, d]);
  const vira = (l) => l.map((q) => [q[0], q[1], q[2]]).reverse();
  const ida = (nome, rota, volta = `${nome}, a descer`) => [{ nome, rota }, { nome: volta, rota: vira(rota) }];
  const cs = [
    ...E.flatMap((d) => ida('do chão ao patamar', [[0.3 + d, -5, 0], [0.3 + d, -1.2, 1]])),
    ...D.flatMap((d) => ida('a escada, da laje ao alto', [[0.6, -0.9 + d, 1], [6.4 + d, -0.9 + d, 2.75], [6.4 + d, -6.4, 4.5]])),
    // (o parapeito: de cada passo da escada, para fora, de frente e de esguelha; e do alto)
    ...[2.1, 2.6, 3.4, 4.2, 5.0, 5.35].flatMap((x) => [-0.8, 0, 0.8].filter((k) => x + k < 5.2 && x < 5.2).map((k) => ({ nome: 'o parapeito do 1º lance barra', rota: [[x, -0.9], [x + k, -3.6, null, 'barra']] }))),
    ...[-2.4, -3, -3.9, -4.7, -5.6, -6.4].flatMap((z) => [-0.8, 0, 0.8].filter((k) => z + k < -2.35).map((k) => ({ nome: 'o parapeito do 2º lance barra', rota: [[6.4, z, 4], [4, z + k, null, 'barra']] }))),
    ...[5.8, 6.4, 7].map((x) => ({ nome: 'o alto não dá para lado nenhum', rota: [[x, -6.3, 4.5], [x, -8.6, null, 'barra']] })),
    ...[-0.4, 0, 0.4].map((d) => ({ nome: 'o arco entaipado não se passa', rota: [[0, -0.9 + d, 1], [-3, -0.9 + d, null, 'barra']] })),
  ];
  for (let i = 0; i < cs.length; i += 12) (cs.out ??= []).push(...(await p.evaluate((c) => window.__corre(c, []), cs.slice(i, i + 12))));
  diz(cs, cs.out);
  // A PORTA VÊ-SE DA ESCADA: a cada passo, a subir e a descer, os raios do olho às sete pedras (o centro e quatro cantos de cada uma)
  const vs = await p.evaluate(async () => {
    const THREE = await import('/@id/three');
    const M = window.__mdd, R = M.three().rooms[M.state().room], G = R.group;
    G.updateMatrixWorld(true);
    const S = window.__c6vinte().SALA, P = S.pedras, FZ = S.muro.z[1] + P.fundo;
    const vis = [];
    G.traverseVisible((o) => o.isMesh && o.material.colorWrite !== false && !o.material.transparent && vis.push(o));
    const ray = new THREE.Raycaster();
    const L = [0, 1, 2, 3, 4, 5, 6].map((k) => (k < 4 ? [P.x + (k - 1.5) * P.passo, P.y[0]] : [P.x + (k - 5) * P.passo, P.y[1]]));
    const pts = [];
    for (let x = 0.9; x < 6.2; x += 0.3) pts.push([x, -0.95]);
    for (let z = -0.95; z > -6.3; z -= 0.3) pts.push([6.4, z], [5.95, z]);
    return pts.map(([x, z]) => {
      const o = G.localToWorld(new THREE.Vector3(x, R.groundY(x, z, 3) + 1.6, z));
      const n = L.map(([a, c]) => [[0, 0], [-0.25, -0.22], [0.25, -0.22], [-0.25, 0.22], [0.25, 0.22]].filter(([u, w]) => {
        const d = G.localToWorld(new THREE.Vector3(a + u, c + w, FZ + 0.03)).sub(o);
        ray.far = d.length() - 0.05;
        ray.set(o, d.normalize());
        return !ray.intersectObjects(vis, false).length;
      }).length);
      return { x, z, vistas: n.filter((q) => q >= 2).length, n: n.join('') };
    });
  });
  const pior = vs.reduce((a, q) => (q.vistas < a.vistas ? q : a));
  const cheias = vs.filter((q) => q.vistas >= 6).length;
  ok(pior.vistas >= 3 && cheias >= vs.length * 0.75, `da escada, em ${vs.length} passos, a porta vê-se: seis ou sete pedras em ${cheias} deles; no pior, ${pior.vistas} (${pior.x.toFixed(1)}, ${pior.z.toFixed(1)}: ${pior.n})${cheias < vs.length * 0.75 ? ' · ' + vs.filter((q) => q.vistas < 6).map((q) => `${q.x.toFixed(2)},${q.z.toFixed(2)}:${q.n}`).join(' ') : ''}`);
  await p.evaluate(() => { const M = window.__mdd; M.setFlag('cap6'); M.three().rooms[M.state().room].skip(); });
  await p.waitForTimeout(3000);
  const ls = [
    ...D.flatMap((d) => ida('os vinte lances, do chão à fresta', [[-1.2, -9.95 + d, 0], [-6.48 + d * 0.8, -9.95 + d, 3], [-6.48 + d * 0.8, -15.25 + d * 0.8, 6], [6.5 + d * 0.8, -15.25 + d * 0.8, 15], [6.5 + d * 0.8, -13.5, 15]])),
    ...[2.9, 3.8, 4.7].map((x) => ({ nome: 'por cima da porta da luz, a parede barra', rota: [[x, -15, 6 + ((x + 5.65) / 0.95) * 0.75], [x, -17.5, null, 'barra']] })),
    ...D.flatMap((d) => ida('pela soleira da fresta', [[6.4, -13.5 + d, 15], [7.7, -13.5 + d, 15]])),
  ];
  const out = [];
  for (let i = 0; i < ls.length; i += 3) out.push(...(await p.evaluate((c) => window.__corre(c, []), ls.slice(i, i + 3))));
  diz(ls, out);
  await p.close();
}
await b.close();
ok(!erros.length, `sem erros no navegador ${erros.slice(0, 2).join(' | ')}`);
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
