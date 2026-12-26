// (só em desenvolvimento) Grava o motor de som de verdade num OfflineAudioContext, mais rápido que o tempo real, para as FAIXAS DE
// DEMONSTRAÇÃO (DESIGN.md §79): a mesma classe Sfx, os mesmos arquivos e a mesma música composta na hora; o tempo anda em passos de ~11 ms
// (suspend/resume) e, a cada passo, o motor recebe um tick() como no jogo. Devolve um WAV estéreo em base64.
import type { ModoEscrivao } from './musicEscrivao';
import type { EntaoSom } from './audioCap5';
import type { NaoSom } from './audioCap6';
import { Sfx, type AmbientState, type MusicScene, type ProCena, type ProEvento, type SfxName, type StepKind } from './audio';

// [tempo (s), operação, ...argumentos]
export type RenderOp =
  | [number, 'scene', MusicScene, number?]
  | [number, 'leaveTitle', 'new' | 'go' | 'out']
  | [number, 'play', SfxName, number?, string?, number?] // (volume, key, pan)
  | [number, 'steps', StepKind, number, number] // tipo, quantos, intervalo (s)
  | [number, 'ambient', Partial<AmbientState>]
  | [number, 'fire', number, number?]
  | [number, 'musicTest', Parameters<Sfx['musicTest']>[0]]
  | [number, 'breath']
  // (o capítulo 2, docs/cap2/som.md) a corrente correndo e o elevador andando (nível 0..1, lado); a pedra arrastando por s segundos; o
  // próximo ferro/corrente lá longe agora
  | [number, 'chain', number, number?]
  | [number, 'lift', number]
  | [number, 'drag', number, number?]
  | [number, 'iron']
  // (DESIGN.md §180) a corrente de uma roda andando, a cada passo, por s segundos (como pesoRoda.ts chama `chainHold` a cada quadro)
  | [number, 'hold', number, number]
  // (§215) a água correndo por s segundos ('comporta' ou 'ralo'), de um lado
  | [number, 'agua', 'comporta' | 'ralo', number, number?]
  | [number, 'old', 'piece' | 'door' | 'error']
  // (o fim do capítulo 2, DESIGN.md §162) o 1º eco dos passos; a assinatura de uma face na troca
  | [number, 'echo', Parameters<Sfx['echoSteps']>[0]?]
  | [number, 'faceMark', 'fire' | 'weight' | 'echo' | 'base']
  // (o cap. 3, §200) o eco do dado nascendo e se desfazendo
  | [number, 'echoBorn']
  | [number, 'echoGone']
  // (o TRAILER, tools/trailer/) uma nota de um instrumento gravado, com envelope; um efeito gravado qualquer, pelo nome do arquivo
  // [t, 'sample', nome, volume, rate, reverberação, pan]
  | [number, 'note', string, number, number, { fadeIn?: number; hold?: number; fadeOut?: number; verb?: number; echo?: number; pan?: number }?]
  | [number, 'sample', string, number?, number?, number?, number?]
  // (§238) o prólogo em mural: um evento da tela e o estado do mural num quadro (gravados da tela de verdade: `__proLog`)
  | [number, 'pro', ProEvento, number?]
  | [number, 'proCena', ProCena]
  | [number, 'proFx', string] // (§261) um som de dentro do filme
  | [number, 'conto', 1 | 2 | 3 | 4 | 5, ProEvento, number?] // (docs/cap4/som.md) um evento do filme do Contador (os sons dele: 'proFx'; a parede: 'proCena')
  // os volumes da aba Áudio (geral, música, efeitos): para gravar só a música ou só os efeitos
  | [number, 'vol', number, number, number]
  // (§239) a viagem entre as metades: um evento do motor ('parte', 'grade', 'tranco', 'desce', 'para', 'segue', 'chega') e o caminho da cabine
  // (`s` de s0 a s1 em dur segundos, como engine/viagem.ts: a altura é a curva suave de s e a velocidade sai dela); fora do caminho, a cabine
  // fica parada onde parou, e o som recebe a altura dela a cada passo, como no jogo
  | [number, 'viagem', string]
  | [number, 'vgRota', number, number, number]
  // (docs/cap4/som.md) o gesto da Troca, com o lado de cada casa
  // (docs/som_escrivao.md) o Escrivão à vista por s segundos: a sala chama `escrivao(modo)` a cada passo, como no jogo
  | [number, 'esc', ModoEscrivao, number]
  | [number, 'volta', 'fileira' | 'abre', number?, number?] // (docs/cap6/som.md §17) a música do último altar do cap. 6: uma fileira (i de n), ou a fresta
  | [number, 'trilha', number, number] // (docs/cap4/som.md) o fogo correndo: nível e lado, até a próxima (0 = parou)
  | [number, 'troca', 'marca' | 'desfaz' | 'troca' | 'quica', number?, number?, boolean?]
  // (docs/cap5/som.md) um evento do Deslizar (lado, rastro); o dado correndo por s segundos, de um lado a outro; a luz correndo, idem
  | [number, 'entao', EntaoSom, number?, number?]
  | [number, 'corre' | 'luz', number, number, number]
  | [number, 'nao', NaoSom, number?, number?, boolean?] // (docs/cap6/som.md) o Atravessar: lado, volume, a coisa tem corpo
  | [number, 'final', 'conf' | 'nao' | 'denovo' | 'lancar', string, number?] // (docs/cap7/som.md)
  | [number, 'nua', number] // o dado da face NÃO batendo na rocha, a tantos m/s
  | [number, 'quique', number]; // o dado batendo, a tantos m/s (depois de um `cap5` 'dadoFundo': lá embaixo)

type Priv = {
  sample(name: string, vol?: number, rate?: number, delay?: number, verb?: number, pan?: number): void;
  note(inst: string, midi: number, t: number, vol: number, o?: object): unknown;
  fxNote(inst: string, midi: number, vol: number, delay?: number, verb?: number, echo?: number): void;
  nextBreath: number;
  nextIron: number;
  ac: BaseAudioContext;
};

// `dry` = sem o "ar" da sala (o laço de vento grave que fica sempre ligado): para gravar um efeito SOZINHO, limpo (pedido do Pedro)
export async function renderAudio(secs: number, ops: RenderOp[], sr = 48000, dry = false): Promise<string> {
  const oac = new OfflineAudioContext(2, Math.ceil(secs * sr), sr);
  const s = new Sfx();
  await s.init(oac, false);
  const p = s as unknown as Priv;
  if (dry) (s as unknown as { toneG: GainNode | null }).toneG = null; // (o ganho dele nasce em zero e ninguém mais o sobe)
  let amb: AmbientState = { wind: 0, size: 0.5, drip: 0, dripPan: 0, calm: true, paused: false };
  // os passos viram uma sequência de passos separados
  const list: RenderOp[] = [];
  for (const o of ops) {
    if (o[1] === 'steps') for (let i = 0; i < o[3]; i++) list.push([o[0] + i * o[4], 'steps', o[2], 1, 0]);
    else list.push(o);
  }
  list.sort((a, b) => a[0] - b[0]);
  let k = 0;
  let hold = { lv: 0, until: -1 };
  const aguas: { k: 'comporta' | 'ralo'; until: number; pan: number }[] = [];
  let esc: { modo: ModoEscrivao; until: number } | null = null;
  let tri = { v: 0, pan: 0 };
  let vg: { t0: number; s0: number; s1: number; dur: number } | null = null;
  let vgS = -1; // (-1 = sem viagem)
  const vgPasso = (t: number) => {
    if (vgS < 0) return;
    let vel = 0;
    if (vg && t >= vg.t0) {
      const u = Math.min(1, (t - vg.t0) / vg.dur);
      vgS = vg.s0 + (vg.s1 - vg.s0) * u;
      if (u < 1) vel = (6 * vgS * (1 - vgS) * ((vg.s1 - vg.s0) / vg.dur) * 11) / 1.5; // (a derivada da curva suave, como no motor: 11 s, 1,5 = o pico)
      else vg = null;
    }
    s.viagemCena(vgS * vgS * (3 - 2 * vgS), vel);
  };
  const anda = { corre: null as null | [number, number, number, number], luz: null as null | [number, number, number, number] };
  const run = (t: number) => {
    vgPasso(t);
    for (const q of ['corre', 'luz'] as const) {
      const a = anda[q];
      if (!a) continue;
      const u = (t - a[0]) / a[1];
      s[q === 'corre' ? 'entaoCorre' : 'entaoLuz'](u < 1 ? 1 : 0, a[2] + (a[3] - a[2]) * Math.min(1, u));
      if (u >= 1) anda[q] = null;
    }
    if (tri.v > 0) s.trilha(tri.v, tri.pan);
    if (t < hold.until) s.chainHold(hold.lv);
    for (const a of aguas) if (t < a.until) s.aguaHold(a.k, a.pan);
    while (k < list.length && list[k][0] <= t + 1e-6) {
      const o = list[k++];
      switch (o[1]) {
        case 'scene':
          s.scene(o[2], { wait: o[3] });
          break;
        case 'leaveTitle':
          s.leaveTitle(o[2]);
          break;
        case 'play':
          s.play(o[2], o[3] ?? 1, o[4], o[5] ?? 0);
          break;
        case 'steps':
          s.step(o[2]);
          break;
        case 'esc':
          esc = { modo: o[2], until: o[0] + o[3] };
          break;
        case 'final': // (os quatro finais: qual, a deixa, a força)
          s.final(o[2], o[3], o[4] ?? 1);
          break;
        case 'volta':
          s.musicaDoAltar(o[2], o[3], o[4]);
          break;
        case 'trilha':
          tri = { v: o[2], pan: o[3] };
          break;
        case 'troca':
          s.troca(o[2], o[3] ?? 0, o[4] ?? 0, o[5]);
          break;
        case 'entao':
          s.entao(o[2], o[3] ?? 0, o[4] ?? 0);
          break;
        case 'corre':
        case 'luz':
          anda[o[1]] = [o[0], o[2], o[3], o[4]];
          break;
        case 'nao':
          s.nao(o[2], o[3], o[4], o[5]);
          break;
        case 'nua':
          s.naoVoa();
          s.bounce(o[2]);
          break;
        case 'quique':
          s.bounce(o[2]);
          break;
        case 'ambient':
          amb = { ...amb, ...o[2] };
          break;
        case 'fire':
          s.fire(o[2], o[3] ?? 0);
          break;
        case 'musicTest':
          s.musicTest(o[2]);
          break;
        case 'breath':
          p.nextBreath = p.ac.currentTime;
          break;
        case 'chain':
          s.chain(o[2], o[3] ?? 0);
          break;
        case 'lift':
          s.lift(o[2]);
          break;
        case 'drag':
          s.drag(o[2], o[3] ?? 1);
          break;
        case 'echo':
          s.echoSteps(o[2] ?? {});
          break;
        case 'faceMark':
          s.faceMark(o[2]);
          break;
        case 'echoBorn':
          s.echoBorn();
          break;
        case 'echoGone':
          s.echoGone();
          break;
        case 'iron':
          p.nextIron = p.ac.currentTime;
          break;
        case 'agua':
          aguas.push({ k: o[2], until: o[0] + o[3], pan: o[4] ?? 0 });
          break;
        case 'hold':
          hold = { lv: o[2], until: o[0] + o[3] };
          s.chainHold(o[2]);
          break;
        case 'note':
          p.note(o[2], o[3], p.ac.currentTime, o[4], { toMusic: false, ...(o[5] ?? {}) });
          break;
        case 'sample':
          p.sample(o[2], o[3] ?? 1, o[4] ?? 1, 0, o[5] ?? 0.3, o[6] ?? 0);
          break;
        case 'pro':
          s.prologo(o[2], o[3] ?? 0);
          break;
        case 'conto':
          s.conto(o[2], o[3], o[4] ?? 0);
          break;
        case 'proFx':
          s.proFx(o[2]);
          break;
        case 'proCena':
          s.prologoCena(o[2]);
          break;
        case 'vol':
          s.setVolumes(o[2], o[3], o[4]);
          break;
        case 'viagem':
          if (o[2] === 'parte') vgS = 0;
          s.viagem(o[2]);
          break;
        case 'vgRota':
          vg = { t0: o[0], s0: o[2], s1: o[3], dur: o[4] };
          vgS = o[2];
          break;
        case 'old':
          // os sons de ANTES (para comparar na faixa), com os mesmos parâmetros que tinham
          if (o[2] === 'piece') {
            p.fxNote('celesta', 79, 0.45, 0, 0.7, 0.3);
            p.fxNote('celesta', 91, 0.4, 0.12, 0.7, 0.3);
            p.sample('bell', 0.25, 1.2, 0.05, 0.7);
          } else if (o[2] === 'door') {
            p.sample('door_open', 1, 0.95, 0, 0.35);
            p.fxNote('cello', 36, 0.42, 0.1, 0.8);
          } else p.sample('error', 0.8, 0.8);
          break;
      }
    }
    if (esc && t < esc.until) s.escrivao(esc.modo);
    s.ambient(amb);
  };
  const STEP = 512; // (múltiplo de 128 amostras: cada suspend cai num quantum; ~11 ms, para os golpes do trailer caírem no corte)
  const dt = STEP / sr;
  run(0);
  s.tick(0);
  const n = Math.floor((secs * sr) / STEP);
  for (let i = 1; i < n; i++) {
    const t = (i * STEP) / sr;
    void oac.suspend(t).then(() => {
      run(t);
      s.tick(dt);
      void oac.resume();
    });
  }
  const buf = await oac.startRendering();
  return wavB64(buf);
}

function wavB64(b: AudioBuffer) {
  const ch = b.numberOfChannels;
  const n = b.length;
  const out = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const w = (o: number, s: string) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF');
  out.setUint32(4, 36 + n * ch * 2, true);
  w(8, 'WAVEfmt ');
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true);
  out.setUint16(22, ch, true);
  out.setUint32(24, b.sampleRate, true);
  out.setUint32(28, b.sampleRate * ch * 2, true);
  out.setUint16(32, ch * 2, true);
  out.setUint16(34, 16, true);
  w(36, 'data');
  out.setUint32(40, n * ch * 2, true);
  const data = [...Array(ch)].map((_, c) => b.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++)
    for (let c = 0; c < ch; c++) {
      const v = Math.max(-1, Math.min(1, data[c][i]));
      out.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      o += 2;
    }
  // base64 em pedaços (uma string só estouraria a pilha)
  const bytes = new Uint8Array(out.buffer);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
