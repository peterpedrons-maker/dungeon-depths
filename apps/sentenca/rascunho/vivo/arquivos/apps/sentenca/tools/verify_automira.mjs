// A AUTO-MIRA E AS LOUSAS-PAINEL (`?painel=1`, DESIGN.md §184; a auditoria e as regras: docs/AUTOMIRA_PAINEL.md, enigmista). No navegador,
// com o servidor de desenvolvimento no ar, confere os cinco riscos altos da auditoria (§5.1) e o painel:
//  (1) PELA FACE: diante de cada alvo ligado, com a OUTRA face na mão (Fogo diante de prato/placa/cesto; Peso diante de braseiro/soquete/lousa),
//      a mira não gruda nele;
//  (2) O ESCURO: no Escuro (sala 17), com o painel aberto, a recusa da Casa solta a câmera antes de a luz cair (e o painel não abre no escuro);
//  (3) SEGREDOS E ESCONDIDOS: em TODAS as salas, nenhum alvo marcado `autoAim: false` (ou encaixe com r = 0) gruda, olhando direto para ele
//      de 2 m com a face dele na mão (a C8 sob a lona, p21, p25, p23, p27, a placa do vão do Contrapeso, as placas das lousas de chão...);
//  (4) as lousas-painel são só as marcadas: a da Casa Escreve não é painel (0), a Lousa tem 4 (a S1 fria também, sem auto-mira; Pedro, 16/12), o Fio 3, o Escuro 3;
//  (5) o ENCAIXE GRUDADO passa pelos testes do posicionar: grudado num ponto além da porta (no corredor) ou além do alcance, o posicionar não o usa;
//      grudado num ponto válido, usa;
//  (6) o painel: a Lousa (sala 3) resolvida pelo painel (as casas 0 e 8: a grade sobe), Esc sai, e a câmera do painel fica dentro da sala.
// Uso: node tools/verify_automira.mjs [--url http://127.0.0.1:5402/] [--sala N]
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k) => {
  const i = args.indexOf(k);
  return i >= 0 ? args[i + 1] : undefined;
};
const URL0 = opt('--url') ?? 'http://127.0.0.1:5402/';
const ONLY = opt('--sala') ? +opt('--sala') : null;
const SWEEP = !args.includes('--sem-varredura'); // (pula a varredura de todas as salas: só 2, 4, 5 e 6)
let chromium;
try {
  ({ chromium } = createRequire(import.meta.url)('playwright'));
} catch {
  ({ chromium } = createRequire(execSync('npm root -g').toString().trim() + '/')('playwright'));
}
let fail = false;
const check = (ok, msg) => {
  console.log(`${ok ? '✓' : '✗'} ${msg}`);
  if (!ok) fail = true;
};
const exe = process.env.CHROME ?? '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));
await page.addInitScript(() => {
  localStorage.clear();
  localStorage.setItem('mdd-progress-v1', JSON.stringify({ flags: { intro: true, caiu: true, dado: true, caderno: true, fogo: true, dois: true, peso: true, giz: true, passagem1: true }, burned: {} }));
});
await page.goto(`${URL0}?intro=0&titulo=0&splash=0&lang=pt&painel=1&cap4=0`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
await page.waitForTimeout(5000);
const ev = (f, a) => page.evaluate(f, a);
const rooms = await ev(() => window.__mdd.rooms().map((r) => r.n));
const idx = (re) => rooms.findIndex((n) => re.test(n));

// olhar direto para o ponto p (mundo) de `d` m, vindo do lado do começo da sala; devolve a mira grudada (ou null)
const lookFrom = async (p, face, d = 2.0) => {
  await ev(([p, face, d]) => {
    const s = window.__mdd.state();
    let dx = s.x - p[0];
    let dz = s.z - p[2];
    const L = Math.hypot(dx, dz) || 1;
    dx /= L;
    dz /= L;
    const k = Math.min(d, L);
    const x = p[0] + dx * k;
    const z = p[2] + dz * k;
    const eyeY = s.y + 1.6;
    window.__mdd.face(face);
    window.__mdd.place(x, z, Math.atan2(dx, dz), Math.atan2(p[1] - eyeY, k));
  }, [p, face, d]);
  await page.waitForTimeout(130);
  return (await ev(() => window.__mdd.painel())).magnet;
};
const near = (a, b) => !!a && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.06;

// ── (1) e (3): todas as salas ──
let offN = 0;
let offStuck = 0;
let faceN = 0;
let faceStuck = 0;
let onN = 0;
let onStuck = 0;
for (let i = 0; i < rooms.length && SWEEP; i++) {
  if (ONLY && ONLY !== i + 1) continue;
  await ev((i) => window.__mdd.goto(i), i);
  await page.waitForTimeout(1200);
  await ev(() => window.__mdd.say([], false));
  const all = await ev((i) => window.__mdd.painel().todos(i), i);
  const bad = [];
  for (const [x, y, z, face, on] of all) {
    const p = [x, y, z];
    await ev((i) => window.__mdd.goto(i), i); // (o pé no chão do começo da sala)
    if (!on) {
      offN++;
      const m = await lookFrom(p, face);
      if (near(m, p)) {
        offStuck++;
        bad.push(`desligado grudou em [${p.map((v) => v.toFixed(2))}] (face ${face})`);
      }
    } else {
      onN++;
      if (near(await lookFrom(p, face), p)) onStuck++;
      faceN++;
      const m = await lookFrom(p, face === 3 ? 2 : 3);
      if (near(m, p)) {
        faceStuck++;
        bad.push(`a face ${face === 3 ? 2 : 3} grudou num alvo da face ${face} em [${p.map((v) => v.toFixed(2))}]`);
      }
    }
  }
  if (bad.length) for (const b of bad) check(false, `${rooms[i]}: ${b}`);
}
if (SWEEP) check(offStuck === 0, `(3) ${offN} alvos desligados (segredo, gema, escondido, o que se nota): nenhum grudou (${offStuck})`);
if (SWEEP) check(faceStuck === 0, `(1) ${faceN} alvos ligados com a OUTRA face na mão: nenhum grudou (${faceStuck})`);
if (SWEEP) check(onStuck > 0, `(sanidade) ${onStuck} de ${onN} alvos ligados grudam olhando direto de 2 m com a face certa (o resto fica atrás de algo, noutro andar ou longe do começo)`);

// (a varredura passa pela saída das salas do fim e pode fechar o capítulo, o fim da demonstração: a página recomeça do zero)
if (SWEEP) {
  await page.goto(`${URL0}?intro=0&titulo=0&splash=0&lang=pt&painel=1&cap4=0`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__mdd?.state?.(), null, { timeout: 240000 });
  await page.waitForTimeout(5000);
}

// ── (4) as lousas-painel são só as marcadas ──
if (!ONLY) {
  const want = [
    [/A Lousa$/, 4],
    [/A Casa Escreve$/, 0],
    [/O Fio de Fogo$/, 3],
    [/O Escuro$/, 3],
    [/A Lousa de Pedra$/, 0],
    [/A Lousa de Giz$/, 0],
  ];
  for (const [re, n] of want) {
    const i = idx(re);
    if (i < 0) {
      check(false, `(4) sala ${re} não achada`);
      continue;
    }
    const got = await ev((i) => window.__mdd.painel().paineis(i), i);
    check(got === n, `(4) ${rooms[i]}: ${got} lousa(s)-painel (esperado ${n})`);
  }
}

// ── (5) o encaixe grudado passa pelos testes do posicionar ──
if (!ONLY) {
  const i = idx(/A Lousa$/);
  await ev((i) => window.__mdd.goto(i), i);
  await page.waitForTimeout(1500);
  await ev(() => window.__mdd.face(3));
  const r = await ev((i) => window.__mdd.rooms()[i], i);
  // de pé no começo (um quadro depois: a câmera já está lá); um ponto válido a 2 m na frente, um além do fundo da sala (fora dela) e um além do
  // alcance. (O ponto local da sala vira mundo pelo `localToWorld`)
  const probe = async (lx, ly, lz) => {
    await ev(([i, r]) => window.__mdd.placeIn(i, r.sx, r.sz, 0, -0.3), [i, r]);
    await page.waitForTimeout(120);
    return ev(([i, lx, ly, lz]) => {
      const w = window.__mdd.localToWorld(i, lx, ly, lz);
      window.__mdd.painel().force(w[0], w[1], w[2]);
      const a = window.__mdd.aimProbe();
      window.__mdd.painel().unforce();
      return !!a && Math.hypot(a[0] - w[0], a[1] - w[1], a[2] - w[2]) < 0.01;
    }, [i, lx, ly, lz]);
  };
  const res = { valido: await probe(r.sx, 1.1, r.sz - 2.0), porta: await probe(r.sx + 0.3, 1.1, r.door - 0.5), longe: await probe(r.sx, 1.1, r.sz - 3.6) };
  check(res.valido === true, '(5) grudado num encaixe válido a 2 m: o posicionar assenta nele');
  check(res.porta === false, '(5) grudado num ponto além do fundo da sala (fora do salão, como a porta e o corredor): o posicionar NÃO o usa');
  check(res.longe === false, '(5) grudado num ponto além de 3,2 m: o posicionar NÃO o usa');
}

// ── (2) o Escuro: a recusa solta o painel antes de a luz cair; o painel não abre no escuro ──
if (!ONLY) {
  const i = idx(/O Escuro$/);
  await ev((i) => window.__mdd.goto(i), i);
  await page.waitForTimeout(2500);
  await ev(() => window.__mdd.say([], false));
  const f = await ev((i) => window.__mdd.painel().frente(i, 0, 1.6), i);
  await ev((f) => {
    window.__mdd.place(f[0], f[1], f[2], 0);
    window.__mdd.face(3);
  }, f);
  await page.waitForTimeout(300);
  await ev((f) => window.__mdd.look(f[2], Math.atan2(f[4] - window.__mdd.state().y - 1.6, 1.6)), f);
  await page.waitForTimeout(300);
  await ev(() => window.__mdd.interact());
  await page.waitForTimeout(800);
  const open = (await ev(() => window.__mdd.painel())).on;
  if (!open) console.log('    (diagnóstico)', JSON.stringify(await ev(() => ({ hud: window.__mdd.hud(), cine: window.__mdd.cine(), st: window.__mdd.state(), quiz: window.__mdd.quiz().ph, p: window.__mdd.painel() }))));
  check(open, '(2) O Escuro: o painel abre na 1ª lousa');
  const t = await ev(async (i) => {
    window.__mdd.recusa(i);
    const t0 = performance.now();
    let off = -1;
    let dark = -1;
    while (performance.now() - t0 < 3000) {
      await new Promise((r) => requestAnimationFrame(r));
      const dt = performance.now() - t0;
      if (off < 0 && !window.__mdd.painel().on) off = dt;
      if (dark < 0 && window.__mdd.darkLevel() > 0.05) dark = dt;
      if (off >= 0 && dark >= 0) break;
    }
    return { off, dark, k: window.__mdd.painel().k };
  }, i);
  check(t.off >= 0 && (t.dark < 0 || t.off <= t.dark + 1), `(2) a recusa solta o painel em ${t.off.toFixed(0)} ms (a luz começa a cair aos ${t.dark.toFixed(0)} ms)`);
  // no escuro, a lousa não abre
  await page.waitForTimeout(200);
  const cand = await ev(() => window.__mdd.darkLevel() > 0.05 && window.__mdd.painel().cand);
  check(cand === false, '(2) no escuro, «Tocar a lousa» não aparece');
  await page.waitForTimeout(4000);
}

// ── (6) a Lousa pelo painel ──
if (!ONLY) {
  const i = idx(/A Lousa$/);
  await ev((i) => window.__mdd.goto(i), i);
  await page.waitForTimeout(2500);
  await ev(() => window.__mdd.say([], false));
  const f = await ev((i) => window.__mdd.painel().frente(i, 0, 1.8), i);
  await ev((f) => {
    window.__mdd.place(f[0], f[1], f[2], 0);
    window.__mdd.face(3);
  }, f);
  await page.waitForTimeout(300);
  await ev(() => window.__mdd.interact());
  await page.waitForTimeout(900);
  const st = await ev(() => window.__mdd.painel());
  if (!st.on) console.log('    (diagnóstico)', JSON.stringify(await ev(() => ({ hud: window.__mdd.hud(), cine: window.__mdd.cine(), st: window.__mdd.state(), quiz: window.__mdd.quiz().ph, p: window.__mdd.painel() }))));
  check(st.on && st.k === 1, '(6) A Lousa: o painel abre e a câmera chega');
  const cam = await ev(() => window.__mdd.painel().cam());
  const w = await ev(([i, c]) => window.__mdd.worldToLocal(i, c[0], c[1], c[2]), [i, cam]);
  const r = await ev((i) => window.__mdd.rooms()[i], i);
  check(w[2] < r.ent && w[2] > r.door && Math.abs(w[0]) < 3.6 && w[1] > 0.3, `(6) a câmera do painel fica dentro da sala (local ${w.map((v) => v.toFixed(2))})`);
  const lousaId = await ev(() => window.__lousa().l1);
  for (const c of [0, 8]) {
    const xy = await ev((c) => window.__mdd.painel().tela(c), c);
    await page.mouse.click(xy[0], xy[1]);
    await page.waitForTimeout(400);
    await page.waitForFunction(() => window.__mdd.state().dieState === 'hand' && !window.__mdd.cine().burn, null, { timeout: 30000 });
  }
  const l = await ev(() => window.__lousa());
  check(!lousaId && l.l1, '(6) A Lousa: tocar as casas 0 e 8 no painel copia o DOIS (o mesmo caminho do posicionar: a sala aceita)');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  const out = await ev(() => ({ p: window.__mdd.painel(), menu: !!document.querySelector('.menu') }));
  check(!out.p.on && out.p.k === 0, '(6) Esc sai do painel (a câmera volta)');
  // (Pedro, 16/12) a lousa secreta do CINCO também abre em painel e se escreve tocando as casas 0, 2, 4, 6 e 8
  let s1 = false;
  for (let k = 0; k < 4 && !s1; k++) {
    const f = await ev(([i, k]) => window.__mdd.painel().frente(i, k, 1.6), [i, k]);
    if (!f) continue;
    await ev((f) => {
      window.__mdd.place(f[0], f[1], f[2], 0);
      window.__mdd.face(3);
    }, f);
    await page.waitForTimeout(300);
    await ev(() => window.__mdd.interact());
    await page.waitForTimeout(900);
    if (!(await ev(() => window.__mdd.painel().on))) continue;
    const near = await ev(([i]) => {
      const c = window.__mdd.painel().cam();
      const sb = window.__lousa().cells(3)[4];
      const w = window.__mdd.worldToLocal(i, c[0], c[1], c[2]);
      return Math.hypot(w[0] - sb[0], w[2] - sb[2]) < 2.5;
    }, [i]);
    if (near) {
      for (const c of [0, 2, 4, 6, 8]) {
        const xy = await ev((c) => window.__mdd.painel().tela(c), c);
        await page.mouse.click(xy[0], xy[1]);
        await page.waitForTimeout(400);
        await page.waitForFunction(() => window.__mdd.state().dieState === 'hand' && !window.__mdd.cine().burn, null, { timeout: 30000 });
      }
      await page.waitForTimeout(1500);
      s1 = (await ev(() => window.__lousa())).s1;
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
  }
  check(s1, '(6) A Lousa: a lousa secreta do CINCO abre em painel e tocar 0, 2, 4, 6, 8 abre o nicho');
}

check(erros.length === 0, `sem erros na página${erros.length ? ': ' + erros.slice(0, 3).join(' | ') : ''}`);
await browser.close();
console.log(fail ? '\nFALHOU' : '\nOK');
process.exit(fail ? 1 : 0);
