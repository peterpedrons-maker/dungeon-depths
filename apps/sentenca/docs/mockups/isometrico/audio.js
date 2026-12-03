// O SOM do mockup: só gravações reais, os CC0 que o jogo já usa (apps/sentenca/public/audio/sfx; créditos em public/audio/CREDITS.txt),
// lidos direto de lá (nada copiado). O mesmo código toca ao vivo (AudioContext, depois do 1º clique ou tecla) e grava o vídeo
// (OfflineAudioContext: a simulação de passo fixo corre inteira e cada som entra no tempo dela; o WAV sai pronto para o ffmpeg).
// Posição: cada fonte tem um lugar no mundo; o volume cai com a distância até o centro da câmera e o pan segue o lado da tela.
const BASE = '../../../public/audio/sfx/';
export const FILES = [
  'wind', 'gust', 'c2_trickle', 'fire', 'crackle', 'burnout',
  'chalk1', 'chalk2', 'erase', 'latch', 'bounce1', 'bounce2', 'bounce3', 'bounce4', 'put1', 'put2', 'roll', 'throw1', 'throw2',
  'step_stone_l', 'step_stone_r', 'plate1', 'plate2', 'locked', 'creak', 'rise', 'chain_run', 'weight_down', 'lift_stop', 'settle', 'gong',
  'step_water', 'drip',
];

// um sorteio com semente (o som do vídeo sai igual toda vez)
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Sound {
  constructor(ctx) {
    this.ctx = ctx;
    this.buf = {};
    this.loops = [];
    this.r = rng(77);
    this.L = { x: 0, y: 0, z: 0 }; // o ouvido (o centro da câmera)
    this.right = { x: Math.SQRT1_2, z: -Math.SQRT1_2 }; // o lado direito da tela no chão
    this.master = ctx.createGain();
    this.master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.25;
    this.master.connect(comp).connect(ctx.destination);
  }
  async load() {
    await Promise.all(
      FILES.map(async (n) => {
        const ab = await (await fetch(`${BASE}${n}.mp3`)).arrayBuffer();
        this.buf[n] = await this.ctx.decodeAudioData(ab);
      }),
    );
  }
  rand(a, b) {
    return a + (b - a) * this.r();
  }
  pick(a) {
    return a[Math.floor(this.r() * a.length)];
  }
  // o volume e o pan de uma fonte no mundo, vistos do ouvido
  spatial(p, ref = 5, panW = 9) {
    if (!p) return { g: 1, pan: 0 };
    const dx = p.x - this.L.x, dy = (p.y ?? 0) - this.L.y, dz = p.z - this.L.z;
    const d = Math.hypot(dx, dy * 0.6, dz);
    const g = 1 / (1 + (d / ref) ** 2);
    const pan = Math.max(-1, Math.min(1, (dx * this.right.x + dz * this.right.z) / panW)) * 0.75;
    return { g, pan };
  }
  // um som curto: name, quando (s no relógio do contexto), opções
  one(name, at, { vol = 1, rate = 1, pos = null, ref = 5, lp = 0, hp = 0, offset = 0, dur = 0, fadeOut = 0.05 } = {}) {
    const b = this.buf[name];
    if (!b) return;
    const { g, pan } = this.spatial(pos, ref);
    const v = vol * g;
    if (v < 0.004) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = b;
    src.playbackRate.value = rate;
    let node = src;
    if (lp) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lp;
      node = node.connect(f);
    }
    if (hp) {
      const f = ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = hp;
      node = node.connect(f);
    }
    const gn = ctx.createGain();
    const sp = ctx.createStereoPanner();
    sp.pan.value = pan;
    node.connect(gn).connect(sp).connect(this.master);
    const len = dur || (b.duration - offset) / rate;
    gn.gain.setValueAtTime(0, at);
    gn.gain.linearRampToValueAtTime(v, at + 0.006);
    gn.gain.setValueAtTime(v, at + Math.max(0.01, len - fadeOut));
    gn.gain.linearRampToValueAtTime(0, at + len);
    src.start(at, offset, len * rate + 0.01);
    return gn;
  }
  // um laço posicionado: `pos()` devolve onde a fonte está agora (ou null para tocar sem lugar), `vol()` o volume pedido agora
  loop(name, at, { vol = () => 1, pos = () => null, ref = 6, lp = 0, rate = 1, offset = 0 } = {}) {
    const b = this.buf[name];
    if (!b) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = b;
    src.loop = true;
    src.playbackRate.value = rate;
    let node = src;
    if (lp) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = lp;
      node = node.connect(f);
    }
    const gn = ctx.createGain();
    gn.gain.value = 0;
    const sp = ctx.createStereoPanner();
    node.connect(gn).connect(sp).connect(this.master);
    src.start(at, ((offset % b.duration) + b.duration) % b.duration);
    const l = { gn, sp, vol, pos, ref };
    this.loops.push(l);
    return l;
  }
  // a cada décimo de segundo: os laços acompanham o ouvido e o volume pedido
  update(at, L) {
    this.L = L;
    for (const l of this.loops) {
      const { g, pan } = this.spatial(l.pos(), l.ref);
      l.gn.gain.setTargetAtTime(l.vol() * g, at, 0.12);
      l.sp.pan.setTargetAtTime(pan, at, 0.12);
    }
  }
}

// AudioBuffer → WAV 16 bits (para o ffmpeg)
export function toWav(ab) {
  const ch = ab.numberOfChannels, n = ab.length, sr = ab.sampleRate;
  const out = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF');
  out.setUint32(4, 36 + n * ch * 2, true);
  w(8, 'WAVEfmt ');
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true);
  out.setUint16(22, ch, true);
  out.setUint32(24, sr, true);
  out.setUint32(28, sr * ch * 2, true);
  out.setUint16(32, ch * 2, true);
  out.setUint16(34, 16, true);
  w(36, 'data');
  out.setUint32(40, n * ch * 2, true);
  const data = [...Array(ch)].map((_, c) => ab.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++)
    for (let c = 0; c < ch; c++) {
      const s = Math.max(-1, Math.min(1, data[c][i]));
      out.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      o += 2;
    }
  return new Uint8Array(out.buffer);
}
