// O SOM: a música de cada lugar, o ambiente por baixo e os efeitos. Tudo se carrega aos poucos, e só toca depois do primeiro toque na tela (os navegadores exigem).
const CHAVE = 'vila-do-forno-som'; const ajuste = { musica: 0.7, efeitos: 0.8, mudo: false }; try { Object.assign(ajuste, JSON.parse(localStorage.getItem(CHAVE) ?? '{}')); } catch { /* sem memória */ }
let ctx = null, gM = null, gE = null, gA = null, sons = null, mapa = null, voltas = null, quer = null, querA = null, toca_ = null, amb = null, baixo = 1, conta = 0, medidor = null;
const guardados = new Map(), onde = {}, ultimo = {}, lista = []; // guardados: as faixas já decodificadas (só as últimas ficam)
const puxa = async (u) => { const r = await fetch('som/' + u); if (!r.ok) throw new Error('faltou ' + u); return r; };
const faixa = (n) => { if (!guardados.has(n)) { const p = puxa(n + '.mp3').then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => { guardados.delete(n); return null; }); guardados.set(n, p); if (guardados.size > 7) for (const k of guardados.keys()) if (k !== n && k !== toca_?.n && k !== amb?.n) { guardados.delete(k); break; } } else { const p = guardados.get(n); guardados.delete(n); guardados.set(n, p); } return guardados.get(n); };
const rampa = (g, v, s) => { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + s); };
const volumes = (s = 0.15) => { if (!ctx) return; const m = ajuste.mudo ? 0 : 1; rampa(gM, m * ajuste.musica * 0.62 * baixo, s); rampa(gE, m * ajuste.efeitos, s); rampa(gA, m * ajuste.efeitos * 0.8 * (0.4 + 0.6 * baixo), s); };
const liga = () => {
  if (ctx) { if (ctx.state === 'suspended' && !document.hidden) void ctx.resume(); return; }
  const AC = window.AudioContext ?? window.webkitAudioContext; if (!AC) return; ctx = new AC(); [gM, gE, gA] = [0, 0, 0].map(() => { const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination); return g; }); volumes(0.4);
  void Promise.all([puxa('sons.json').then((r) => r.json()), puxa('musicas.json').then((r) => r.json()), puxa('sons.mp3').then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b))]).then(([a, b, c]) => { mapa = a; voltas = b; sons = c; void troca(); void trocaA(); }).catch(() => 0);
};
for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, liga, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (ctx) void (document.hidden ? ctx.suspend() : ctx.resume()); });
// uma faixa que dá a volta: começa de onde parou, se for a música de um lugar
const roda = async (n, saida, s) => {
  const b = await faixa(n), v = voltas[n.replace(/^m_/, '')] ?? voltas[n]; if (!b) return null; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = b; f.connect(g); g.connect(saida); g.gain.value = 0; if (v) { f.loop = true; [f.loopStart, f.loopEnd] = v; }
  const de = v ? Math.min(v[1] - 0.1, onde[n] ?? v[0]) : 0; f.start(0, de); rampa(g, 1, s); return { n, f, g, v, de, t0: ctx.currentTime };
};
const para = (x, s) => { if (!x) return; if (x.v) { const l = x.v[1] - x.v[0]; onde[x.n] = x.v[0] + ((x.de - x.v[0] + ctx.currentTime - x.t0) % l); } rampa(x.g, 0, s); x.f.stop(ctx.currentTime + s + 0.05); };
const troca = async (s = 0.9) => { if (!sons || (toca_?.n ?? null) === quer) return; const eu = ++conta; para(toca_, s); toca_ = null; if (!quer) return; const x = await roda(quer, gM, s); if (eu !== conta) { if (x) para(x, 0.05); return; } toca_ = x; };
let contaA = 0; const trocaA = async () => { if (!sons || (amb?.n ?? null) === querA) return; const eu = ++contaA; para(amb, 1.4); amb = null; if (!querA) return; const x = await roda(querA, gA, 1.4); if (eu !== contaA) { if (x) para(x, 0.05); return; } amb = x; };
export const som = {
  ajuste,
  muda(k, v) { ajuste[k] = v; try { localStorage.setItem(CHAVE, JSON.stringify(ajuste)); } catch { /* sem memória */ } volumes(); },
  // a música do lugar; de: começa do começo (a luta), e não de onde parou
  musica(n, { s = 0.9, doComeco = false } = {}) { quer = n && 'm_' + n; if (doComeco && quer) delete onde[quer]; if (ctx) void troca(s); },
  ambiente(n) { querA = n && 'a_' + n; if (ctx) void trocaA(); },
  prepara(...ns) { if (ctx && sons) for (const n of ns) void faixa('m_' + n); },
  // uma vinheta: a música abaixa, ela toca, a música volta. Devolve quantos segundos dura
  async vinheta(n, v = 1) { if (!ctx || !sons) return; const b = await faixa('m_' + n); if (!b) return; const f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = b; g.gain.value = v; f.connect(g); g.connect(gM); lista.push(n); if (lista.length > 40) lista.shift(); if (toca_) { const x = toca_; rampa(x.g, 0.12, 0.2); f.onended = () => { if (toca_ === x) rampa(x.g, 1, 1.2); }; } f.start(); },
  // um efeito: v força, r velocidade (e altura), p lado (-1 a 1), t espera em segundos
  toca(n, { v = 1, r = 1, p = 0, t = 0 } = {}) {
    if (!sons || !mapa?.[n] || ajuste.mudo || document.hidden) return; const a = ctx.currentTime; if (a - (ultimo[n] ?? -9) < 0.045) return; ultimo[n] = a; lista.push(n); if (lista.length > 40) lista.shift();
    const [de, d] = mapa[n], f = ctx.createBufferSource(), g = ctx.createGain(); f.buffer = sons; f.playbackRate.value = r; g.gain.value = v; f.connect(g); if (p && ctx.createStereoPanner) { const q = ctx.createStereoPanner(); q.pan.value = Math.max(-0.7, Math.min(0.7, p)); g.connect(q); q.connect(gE); } else g.connect(gE); f.start(a + t, Math.max(0, de - 0.01), d + 0.07);
  },
  // para os testes: a força do que está saindo agora, somando música, efeitos e ambiente
  mede() { if (!ctx) return 0; medidor ??= (() => { const m = ctx.createAnalyser(); m.fftSize = 8192; for (const g of [gM, gE, gA]) g.connect(m); return m; })(); const d = new Float32Array(medidor.fftSize); medidor.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((a, b) => a + b * b, 0) / d.length); },
  get estado() { return { ligado: ctx?.state ?? null, pronto: !!sons, musica: toca_?.n ?? null, ambiente: amb?.n ?? null, ultimos: [...lista] }; },
};
