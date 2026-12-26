globalThis.window ??= globalThis; globalThis.location ??= { search: '', href: 'http://x/', pathname: '/' }; globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.addEventListener ??= () => {};
const [pac, k, ...ts] = process.argv.slice(2); const M = await import(pac); const pl = M.F5.find((p) => p.nr === +k); const W = 960, H = 540, q = { bx: 0, by: 70, sc: 8, cheia: true };
const T = new Int8Array(W * H); const cpu = () => { const c = process.cpuUsage(); return (c.user + c.system) / 1000; };
for (const t of ts.map(Number)) for (let rep = 0; rep < 3; rep++) { const N = 8; let mc = 0; const ac = []; for (let z = 0; z < N; z++) { const tt = t + z / 12; const a = cpu(); const c = pl.f(tt, Math.floor(tt * 12 + 1e-6)); mc += cpu() - a; c.g.forEach((g, i) => { const b = cpu(); M.pintaVivo(T, W, H, { g: [g] }, q, 5); (ac[i] ??= { m: 0, d: `${g.i.length}i${g.pix ? '+pix' : ''}` }).m += cpu() - b; }); }
  if (rep === 2) console.log(t, 'cena', (mc / N).toFixed(1), '|', ac.map((a) => `${a.d}:${(a.m / N).toFixed(1)}`).join('  ')); }
