#!/usr/bin/env python3
"""A TRILHA DO TRAILER de «Sentença» (docs/TRAILER_ROTEIRO.md, seção «Áudio»): mistura e masterização.

1. As camadas do motor de som do jogo (música, efeitos, mecanismos do plano 9, ambiente, logo) são gravadas por tools/trailer_audio.mjs
   (o jogo em desenvolvimento, num OfflineAudioContext; leva ~25 min). Se já existem na pasta, são reaproveitadas (--gravar grava de novo).
2. Aqui entra a camada «pontos», feita direto dos arquivos de public/audio (o que pede um trecho exato de uma gravação, filtro ou inversão):
   as gotas e o rangido de longe, o ar subindo antes do impacto, o giz traço a traço, o pó caindo, o giz contando, o cinzel na estela e a
   onda invertida que traz a música de volta.
3. Cada camada ganha o seu volume e o seu envelope (os cortes da imagem cortam o som), tudo é somado e masterizado para o YouTube:
   -14 LUFS integrado, pico verdadeiro abaixo de -1 dBTP, estéreo, 48 kHz.

Saída: <pasta>/trailer_audio.wav (24 bits) e trailer_audio.m4a (AAC 256 kb/s).
    python3 tools/trailer_audio.py [--out PASTA] [--gravar]
Só gravações reais (CREDITS.txt): os efeitos CC0 do jogo e os instrumentos do FluidR3_GM. Nada sintetizado como fonte (a reverberação é
processamento, a mesma receita do jogo).
"""
import argparse
import json
import os
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
SFX = os.path.join(APP, 'public', 'audio', 'sfx')
INST = os.path.join(APP, 'public', 'audio', 'inst')
SR = 48000

ap = argparse.ArgumentParser()
ap.add_argument('--out', default=os.environ.get('TRAILER_AUDIO_OUT', os.path.join(HERE, 'trailer', 'out', 'audio')))
ap.add_argument('--gravar', action='store_true', help='grava de novo as camadas do motor (tools/trailer_audio.mjs)')
ap.add_argument('--conferir', action='store_true', help='mostra a força de cada camada, segundo a segundo (já misturada)')
args = ap.parse_args()
OUT = args.out
CAM = os.path.join(OUT, 'camadas')
os.makedirs(CAM, exist_ok=True)
STEMS = ['musica', 'efeitos', 'mec_a', 'mec_b', 'ambiente', 'logo']
if args.gravar or not all(os.path.exists(os.path.join(CAM, s + '.wav')) for s in STEMS):
    subprocess.run(['node', os.path.join(HERE, 'trailer_audio.mjs'), CAM], check=True, cwd=APP)
T = json.load(open(os.path.join(CAM, 'linha_do_tempo.json')))
N = int(round(T['len'] * SR))
rng = np.random.default_rng(20261212)


def read_wav(p):
    with wave.open(p) as w:
        assert w.getframerate() == SR and w.getnchannels() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    x = x.reshape(-1, 2).T
    out = np.zeros((2, N), np.float32)
    out[:, : min(N, x.shape[1])] = x[:, :N]
    return out


_cache = {}


def load(path):
    if path not in _cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        _cache[path] = np.frombuffer(raw, np.float32).copy()
    return _cache[path]


def lowpass(x, fc):
    # (2ª ordem, na frequência: só o módulo da resposta, sem defasar)
    X = np.fft.rfft(x, len(x) * 2)
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** 4)
    return np.fft.irfft(X)[: len(x)].astype(np.float32)


# ── a camada «pontos» ──
pts = np.zeros((2, N), np.float32)
send = np.zeros((2, N), np.float32)  # o que vai para a reverberação


def put(buf, t, vol=1.0, pan=0.0, verb=0.0, dest=None):
    dest = pts if dest is None else dest
    i = int(round(t * SR))
    if i >= N or i + len(buf) <= 0:
        return
    j0 = max(0, -i)
    seg = buf[j0: N - i] * vol
    gl, gr = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)  # (pan de potência constante)
    a = i + j0
    dest[0, a: a + len(seg)] += seg * gl * 1.414
    dest[1, a: a + len(seg)] += seg * gr * 1.414
    if verb:
        send[0, a: a + len(seg)] += seg * gl * verb
        send[1, a: a + len(seg)] += seg * gr * verb


def cut(name, off=0.0, dur=None, rate=1.0, lp=None, rev=False, fin=0.004, fout=0.02, inst=None):
    x = load(os.path.join(INST, inst, name + '.mp3') if inst else os.path.join(SFX, name + '.mp3'))
    a = int(off * SR)
    b = len(x) if dur is None else min(len(x), a + int(dur * rate * SR))
    x = x[a:b].copy()
    if rate != 1.0:  # (a altura muda como no jogo: a gravação mais lenta ou mais depressa)
        n = int(len(x) / rate)
        x = np.interp(np.arange(n) * rate, np.arange(len(x)), x).astype(np.float32)
    if lp:
        x = lowpass(x, lp)
    if rev:
        x = x[::-1].copy()
    fi, fo = max(1, int(fin * SR)), max(1, int(fout * SR))
    x[:fi] *= np.linspace(0, 1, fi)
    x[-fo:] *= np.linspace(1, 0, fo)
    return x


# 1 · preto: uma gota (com o eco da pedra) e, lá longe, pedra rangendo; outra gota, mais longe
put(cut('drip', 0.0, 0.55), T['drop'], 0.42, -0.2, 0.75)
put(cut('creak', 0, None, 0.78, lp=900), T['drop'] + 1.1, 0.28, 0.4, 1.0)
put(cut('drip', 1.2, 0.55, 0.94, lp=2600), T['drop'] + 2.35, 0.32, 0.35, 1.0)
# 2 · o poço: uma gota lá no fundo, debaixo do vento
put(cut('drip', 2.4, 0.55, 0.9, lp=2000), T['well'] + 4.3, 0.24, -0.4, 1.0)
# 3 · o ar subindo até o impacto (a rajada do jogo, ao contrário, cortada no pico: o corte seco cai nela)
riser = cut('gust', 1.3, None, 1.0, lp=3800, rev=True, fin=0.6, fout=0.01)
put(riser, T['hit'] - len(riser) / SR, 0.55, 0.0, 0.3)
# 12 · a fenda: uma gota bem longe
put(cut('drip', 0.6, 0.55, 0.86, lp=1800), T['rift'] + 3.2, 0.2, 0.5, 1.0)
# 13 · o giz escrevendo VOCÊ ? traço a traço; o pó caindo
c0 = T['chalk']
for d, nm, off, dur, pan in [(0.6, 'chalk1', 0.05, 0.5, -0.1), (1.25, 'chalk2', 0.1, 0.35, -0.05), (1.75, 'chalk1', 0.2, 0.4, 0.0),
                             (2.4, 'chalk2', 0.3, 0.32, 0.05), (3.1, 'chalk1', 0.0, 0.45, 0.1), (3.75, 'chalk2', 0.5, 0.08, 0.12)]:
    put(cut(nm, off, dur, 1.0, fin=0.012, fout=0.04), c0 + d, 0.6, pan, 0.25)
put(cut('gust', 0.4, 2.2, 0.95, lp=2200, fin=0.5, fout=0.8), c0 + 5.9, 0.28, 0.25, 0.6)  # (o sopro, com a garrafa soprada da camada de efeitos)
put(cut('settle', 0.0, None, 1.5, lp=4200), c0 + 7.6, 0.45, 0.1, 0.4)
put(cut('erase', 0.1, 0.9, 0.8, lp=3000, fin=0.2, fout=0.4), c0 + 7.7, 0.18, -0.1, 0.4)
# 14 · o giz contando, depressa (a cabeça de 4 para 5), e o Contador descendo da parede (o pé de giz, bem baixo)
k0 = T['counter']
for i, d in enumerate([0.3, 0.5, 0.7, 0.9, 1.1]):
    put(cut('chalk1' if i % 2 == 0 else 'chalk2', 0.1 + 0.08 * i, 0.11, 1.05, fin=0.006, fout=0.03), k0 + d, 0.85, -0.15 + 0.07 * i, 0.2)
put(cut('chalk2', 0.05, 0.35, 0.95, fin=0.01, fout=0.06), k0 + 1.45, 0.8, 0.15, 0.25)
for i, d in enumerate([2.6, 3.1, 3.6]):
    put(cut('step_stone_l' if i % 2 == 0 else 'step_stone_r', 0, None, 1.25, lp=1700), k0 + d, 0.2, 0.2, 0.3)
# 15 · o preto: uma gota longe; e a onda que traz a música de volta (o golpe de 1:14 ao contrário: o tambor, o tímpano e a sala)
put(cut('drip', 1.8, 0.55, 0.92, lp=2200), T['black3'] + 0.8, 0.22, -0.3, 1.0)
hit = np.zeros(int(3.6 * SR), np.float32)
b1 = cut('boom', 0, None, 0.7)
hit[: len(b1)] += b1[: len(hit)] * 0.8
t1 = cut('39', 0, None, 2 ** (-1 / 12), inst='timpani')
hit[: len(t1)] += t1[: len(hit)] * 0.7
ir_len = int(2.4 * SR)
irm = (rng.uniform(-1, 1, ir_len) * (1 - np.arange(ir_len) / ir_len) ** 2.4).astype(np.float32)
wet = np.fft.irfft(np.fft.rfft(hit, 2 * len(hit) + ir_len) * np.fft.rfft(irm, 2 * len(hit) + ir_len))[: len(hit)]
sw = (hit * 0.3 + wet / np.max(np.abs(wet)) * 0.8)[::-1].copy()
sw *= np.linspace(0, 1, len(sw)) ** 1.5
sw[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
put(sw, T['back'] + 0.02 - len(sw) / SR, 0.5, 0.0, 0.0)  # (o golpe chega ~20 ms depois do quadro: a onda emenda nele)
# 17 · o losango talhando a linha na estela: o cinzel (pedra em pedra, curto, agudo), cada vez mais depressa, e o pó; a última batida é o fim
# da linha, no corte
t, k = T['chair'] + 2.5, 0
taps = []
while t < T['cut'] - 0.12:
    taps.append(t)
    t += max(0.17, 0.34 - 0.012 * k)
    k += 1
taps.append(T['cut'] - 0.09)
for i, t in enumerate(taps):
    last = i == len(taps) - 1
    put(cut('stone_fall', 1.0, 0.13, 1.65 + 0.06 * (i % 3), lp=7500, fout=0.05), t, 0.8, 0.12 * ((i % 3) - 1), 0.35)
    put(cut('put1', 0, None, 1.45 + 0.05 * (i % 2)), t + 0.004, 0.3, 0.0, 0.2)
    if i % 2 == 0 or last:
        put(cut('erase', 0.1 + 0.05 * (i % 6), 0.22, 1.25, lp=5000, fin=0.01, fout=0.12), t + 0.02, 0.16, 0.0, 0.2)

# a reverberação da camada (a mesma receita do jogo: ruído que decai, 3,2 s; só processamento)
L = int(3.2 * SR)
ir = (rng.uniform(-1, 1, (2, L)) * (1 - np.arange(L) / L) ** 2.4).astype(np.float32)
ir /= np.sqrt(np.sum(ir ** 2, axis=1, keepdims=True))  # (energia 1, como o ConvolverNode normalizado)
M = 1 << int(np.ceil(np.log2(N + L)))
for c in range(2):
    pts[c] += (np.fft.irfft(np.fft.rfft(send[c], M) * np.fft.rfft(ir[c], M))[:N] * 0.55).astype(np.float32)


# ── a mistura ──
def env(points):
    """envelope por pontos (tempo, ganho), linear entre eles"""
    ts, gs = zip(*points)
    return np.interp(np.arange(N) / SR, ts, gs).astype(np.float32)


def gate(wins, fo=0.06):
    """só soa dentro das janelas (início, fim); o fim sai em `fo` s"""
    e = np.zeros(N, np.float32)
    tt = np.arange(N) / SR
    for a, b in wins:
        e = np.maximum(e, np.clip((tt - a) / 0.004 + 1, 0, 1) * np.clip(1 - (tt - b) / fo, 0, 1))
    return e


cuts, cutT = T['cuts'], T['cut']
H = 0.015  # (um corte de imagem: o som sai em 15 ms, sem estalo)
lay = {k: read_wav(os.path.join(CAM, k + '.wav')) for k in STEMS}
lay['pontos'] = pts
GAIN = {'musica': 1.0, 'efeitos': 1.25, 'mec_a': 1.3, 'mec_b': 1.3, 'ambiente': 1.3, 'logo': 1.1, 'pontos': 1.0}
ENV = {
    # a música: some quando a fenda aparece; e o corte final
    # a música: entra baixa na parede (plano 6) e cresce até os cortes do 9; some quando a fenda aparece; volta forte; o acorde longo cresce
    # até o corte final
    'musica': env([(0, 0.5), (T['wall'], 0.5), (T['close'], 0.6), (T['black1'], 0.72), (cuts[0] - 0.05, 0.85), (cuts[0], 1), (T['rift'] - 0.3, 1),
                   (T['rift'] + 0.9, 0), (T['back'] - 0.5, 0), (T['back'] - 0.4, 1), (T['chair'], 0.95), (T['chair'] + 3, 1.2), (cutT, 1.75), (cutT + H, 0), (T['len'], 0)]),
    # os efeitos: os passos e o caderno são baixos no jogo (perto do ouvido); aqui sobem um pouco
    'efeitos': env([(0, 1), (T['walk'] - 0.1, 1), (T['walk'], 2.0), (T['burn'] - 0.3, 2.0), (T['burn'] - 0.2, 1), (T['book'] - 0.1, 1), (T['book'], 2.2),
                    (T['learn'], 2.2), (T['learn'] + 0.1, 1), (cutT, 1), (cutT + H, 0), (T['len'], 0)]),
    'mec_a': gate([(cuts[0] - 0.01, cuts[1]), (cuts[2], cuts[3]), (cuts[4], T['book'] + 0.25)], 0.08) * env([(0, 1), (T['book'], 1), (T['book'] + 0.6, 0.4), (T['len'], 0.4)]),
    'mec_b': gate([(cuts[1], cuts[2]), (cuts[3], cuts[4])], 0.08),
    # o ambiente: o poço até o corte seco do impacto; a tocha e o fogo até o preto do 1º texto; a fenda até o preto do 3º
    'ambiente': gate([(0, T['hit']), (T['walk'] - 0.5, T['black1']), (T['rift'] - 1.0, T['black3'] + 0.25)], H)
    * env([(0, 1.4), (T['hit'], 1.4), (T['hit'] + 0.1, 1.6), (T['close'] - 0.1, 1.6), (T['close'], 1.9), (T['black1'], 1.9), (T['black1'] + 0.1, 1),
           (T['black3'] - 0.2, 1), (T['black3'] + 0.25, 0), (T['len'], 0)]),
    'logo': env([(0, 0), (T['logo'] - 0.05, 0), (T['logo'] - 0.04, 1), (T['len'] - 0.8, 1), (T['len'], 0)]),
    'pontos': env([(0, 1), (cutT, 1), (cutT + H, 0), (T['len'], 0)]),
}
mix = np.zeros((2, N), np.float64)
for k, x in lay.items():
    mix += x * GAIN[k] * ENV[k]
mix *= env([(0, 1), (T['len'] - 0.3, 1), (T['len'], 0)])
for k, x in lay.items():  # (para conferir o equilíbrio)
    y = x * GAIN[k] * ENV[k]
    print(f'  {k:9s} pico {20 * np.log10(np.max(np.abs(y)) + 1e-9):6.1f} dBFS')
    if args.conferir:
        r = [20 * np.log10(np.sqrt(np.mean(y[:, i * SR: (i + 1) * SR] ** 2)) + 1e-9) for i in range(int(T['len']))]
        print('    ' + ' '.join(f'{i}:{v:.0f}' for i, v in enumerate(r) if v > -60))

if args.conferir:
    print('  mistura (pico por segundo): ' + ' '.join(f'{i}:{20 * np.log10(np.max(np.abs(mix[:, i * SR: (i + 1) * SR])) + 1e-9):.0f}' for i in range(int(T['len']))))

# ── a masterização: −14 LUFS integrado, pico verdadeiro < −1 dBTP ──
raw = os.path.join(OUT, 'mix.f32')
mix.T.astype('<f4').tofile(raw)


def measure(src_args):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *src_args, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = r[r.rfind('Summary:'):]
    I = float(s.split('I:')[1].split('LUFS')[0])
    TP = float(s.split('Peak:')[1].split('dBFS')[0])
    LRA = float(s.split('LRA:')[1].split('LU')[0])
    return I, TP, LRA


RAWIN = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw]
I0, TP0, _ = measure(RAWIN)
print(f'mistura: {I0:.1f} LUFS, pico verdadeiro {TP0:.1f} dBTP')
wav = os.path.join(OUT, 'trailer_audio.wav')
g = -14.0 - I0
for _ in range(6):
    # (o limitador trabalha a 192 kHz, para segurar também os picos entre as amostras)
    af = f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.8:attack=2:release=80:level=disabled,aresample={SR}'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *RAWIN, '-af', af, '-c:a', 'pcm_s24le', '-t', f"{T['len']:.3f}", wav], check=True)
    I, TP, LRA = measure(['-i', wav])
    print(f'  ganho {g:+.2f} dB → {I:.2f} LUFS, {TP:.2f} dBTP, LRA {LRA:.1f} LU')
    if abs(I + 14) < 0.1:
        break
    g += -14.0 - I
os.remove(raw)
m4a = os.path.join(OUT, 'trailer_audio.m4a')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '256k', '-ar', str(SR), m4a], check=True)
Im, TPm, _ = measure(['-i', m4a])
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
print(f'pronto: {wav} ({dur:.3f} s) e {m4a} ({Im:.2f} LUFS, {TPm:.2f} dBTP)')
if TP > -1.0 or TPm > -1.0:
    sys.exit('o pico verdadeiro passou de -1 dBTP')
