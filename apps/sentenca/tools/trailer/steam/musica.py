#!/usr/bin/env python3
"""A MÚSICA DO TRAILER DA STEAM (docs/TRAILER_STEAM.md), escrita nota a nota com os instrumentos do jogo (public/audio/inst) e presa aos cortes:
96 batidas por minuto, todo plano dura um número inteiro de batidas (lista.py), e cada parte do trailer é uma parte da música.
  python3 tools/trailer/steam/musica.py <saida.wav>
Ré menor e o TEMA do jogo (lá, ré, mi, FÁ... mi, RÉ). Na abertura ele fica sem o fim; no nome do jogo, enfim, ele acaba."""
import subprocess, sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from lista import LISTA, BT, partes
import json
SR = 48000
INST = os.path.join(os.path.dirname(__file__), "../../../public/audio/inst")
MAN = json.load(open(f"{INST}/manifest.json"))
rng = np.random.default_rng(7)
_c = {}


def amostra(inst, m):
    base = min(MAN[inst], key=lambda k: abs(k - m))
    if (inst, base) not in _c:
        f = next(p for p in (f"{INST}/{inst}/{base}.{x}" for x in ("m4a", "mp3", "ogg", "wav", "webm")) if os.path.exists(p))
        b = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        _c[inst, base] = np.frombuffer(b, np.float32).astype(np.float64)
    x, r = _c[inst, base], 2 ** ((m - base) / 12)
    return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)


TOTAL = sum(p[2] for p in LISTA) * BT
N = int((TOTAL + 4) * SR)
seco, sala = np.zeros((2, N)), np.zeros((2, N))


def nota(t, inst, m, vol, dur=None, a=0.004, r=0.5, pan=0.0, verb=0.4):
    """t em segundos; dur em segundos (None: até a gravação acabar)"""
    if t < 0:
        return
    x = amostra(inst, m)
    if dur is not None:
        x = x[: int((dur + r) * SR)]
    n = len(x)
    e = np.ones(n)
    k = min(n, max(1, int(a * SR)))
    e[:k] = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    k = min(n, max(1, int(r * SR)))
    e[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    i = int(t * SR)
    x = (x * e * vol)[: max(0, N - i)]
    for c, g in ((0, np.cos((pan + 1) * np.pi / 4)), (1, np.sin((pan + 1) * np.pi / 4))):
        seco[c, i:i + len(x)] += x * g
        sala[c, i:i + len(x)] += x * g * verb


def longa(inst, m, t0, t1, vol, a=0.8, pan=0.0, verb=0.6):
    """as gravações têm ~3 s: uma nota longa é renovada a cada 2 s, cruzada"""
    t = t0
    while t < t1 - 0.3:
        fim = min(t + 2.9, t1 + 0.4)
        ea = a if t == t0 else 0.85
        nota(t, inst, m, vol, max(0.05, fim - t - 0.85), min(ea, (fim - t) * 0.5), 0.85, pan, verb)
        t += 2.05


def coro(inst, ms, t0, t1, vol, a=0.8):
    for i, m in enumerate(ms):
        longa(inst, m, t0 + i * 0.04, t1, vol, a, (i - (len(ms) - 1) / 2) * 0.45)


def tambor(t, v, m=38):
    nota(t, "timpani", m, v, r=1.2, verb=0.5)
    nota(t, "contrabass", 26 if m == 38 else m - 12, v * 0.8, 0.3, 0.004, 0.5, verb=0.3)


P = partes()  # {parte: (início, fim)} em segundos; e os inícios dos planos
b = BT
# ── Z · o dado acorda e fala: quase silêncio; só as duas primeiras notas do tema, uma vez para cada frase dele (o resto quem dá é a parede)
if "Z" in P:
    t0, t1 = P["Z"]
    longa("voice_oohs", 50, t0, t1, 0.035, 1.6)
    longa("contrabass", 38, t0 + 0.05, t1 + 0.4, 0.1, 1.8)
    for x, ms in zip(P["falas"], ((69,), (69, 74))):
        for i, m in enumerate(ms):
            nota(x + i * b, "orchestral_harp", m, 0.42, r=1.2, verb=0.9, pan=-0.15)
            nota(x + i * b, "celesta", m + 12, 0.07, r=1.2, verb=1, pan=0.2)
# ── A · a parede: o vazio, o grave, e o tema que não termina
t0, t1 = P["A"]
longa("contrabass", 38, t0 + 0.05, t1, 0.48, 1.4)
longa("voice_oohs", 50, t0 + 2 * b, t1, 0.16, 1.6)
for k, m in ((2, 69), (4, 74), (5, 76), (7, 77)):
    nota(t0 + k * b, "orchestral_harp", m, 0.5, r=1.2, verb=0.9, pan=-0.15)
x = P["texto"]  # a mensagem: um golpe baixo e o sino
tambor(x, 0.5)
nota(x, "tubular_bells", 62, 0.24, r=2, verb=1)
x = P["ainda"]  # «Ainda.»: a nota que sobe, e o rufo que empurra para as salas
nota(x, "orchestral_harp", 81, 0.5, r=1.2, verb=0.9)
nota(x, "celesta", 93, 0.16, r=1.2, verb=1)
nota(x, "tubular_bells", 69, 0.16, r=1.6, verb=1)
for k in range(8):
    nota(t1 - (8 - k) * b / 4, "timpani", 33, 0.05 + 0.04 * k, r=0.3)
# ── B · decifrar: relógio curioso no pizzicato e na marimba; cada anotação ganha uma nota da celesta
t0, t1 = P["B"]
nb = round((t1 - t0) / b)
BAIXO = [38, 38, 34, 34, 31, 31, 33, 33]
DESENHO = [62, 69, 65, 69, 62, 70, 65, 70, 62, 67, 58, 67, 61, 69, 64, 69]
for k in range(nb):
    c = min(1, 0.55 + k / nb * 0.6)
    if k % 2 == 0:
        nota(t0 + k * b, "pizzicato_strings", BAIXO[(k // 2) % 8], 0.75 * c, verb=0.35)
    for h in range(2):
        nota(t0 + (k + h / 2) * b, "marimba", DESENHO[(k * 2 + h) % 16], (0.32 if h == 0 else 0.2) * c, pan=0.35 if h else -0.3, verb=0.5)
    if k >= nb // 2:
        nota(t0 + (k + 0.5) * b, "pizzicato_strings", DESENHO[(k * 2 + 1) % 16] - 12, 0.34 * c, pan=0.2, verb=0.4)
coro("string_ensemble_1", [57, 62, 65], t0 + nb / 2 * b, t1, 0.13, 2.5)
# ── C e G · as salas, antes e depois do caderno: o ostinato das cordas, o tambor nos cortes, a harmonia sobe a cada quatro batidas
AC = [(38, [62, 65, 69]), (34, [62, 65, 70]), (41, [60, 65, 69]), (36, [60, 64, 67]), (31, [62, 67, 70]), (38, [62, 65, 69]), (34, [62, 65, 70]), (33, [61, 64, 69])]


def salas(q, forca, volta):
    t0, t1 = P[q]
    nb = round((t1 - t0) / b)
    for k in range(nb):
        g, ac = AC[(k // 4 + volta) % 8]
        f = forca + 0.35 * k / nb
        for h in range(4):  # semicolcheias no violoncelo
            m = [g + 12, g + 24, ac[0], g + 24][h] if k % 2 == 0 else [g + 12, ac[1] - 12, g + 24, ac[0]][h]
            m = m if m <= 66 else m - 12
            nota(t0 + (k + h / 4) * b, "cello", m, (0.42 if h == 0 else 0.27) * f, 0.09, 0.006, 0.12, pan=-0.3 + 0.12 * h, verb=0.3)
        if k % 4 == 0:
            longa("contrabass", g if g <= 40 else g - 12, t0 + k * b, min(t1, t0 + (k + 4) * b), 0.6 * f, 0.05)
            coro("string_ensemble_1", ac, t0 + k * b, min(t1, t0 + (k + 4) * b), 0.17 * f, 0.25)
        if k % 4 in (0, 3):
            nota(t0 + (k + (0.5 if k % 4 == 3 else 0)) * b, "timpani", 38 if k % 4 == 0 else 45, (0.42 if k % 4 == 0 else 0.22) * f, verb=0.4)
    for x in P["cortes"][q]:
        tambor(x, 0.42)
        nota(x, "tubular_bells", 74, 0.07, r=1.6, verb=0.9)
    # a trompa canta o tema por cima, na segunda metade
    m0 = t0 + (nb // 8) * 4 * b
    for k, m, d in ((0, 57, 2), (2, 62, 1), (3, 64, 1), (4, 65, 3), (7, 64, 1), (8, 62, 3)):
        if m0 + (k + d) * b <= t1 + 0.01:
            nota(m0 + k * b, "french_horn", m, 0.4, d * b - 0.2, 0.05, 0.4, 0.2, 0.7)


salas("C", 0.9, 0)
salas("G", 1.15, 4)
t0, t1 = P["G"]
for k in range(8):  # o rufo que abre o mundo
    nota(t1 - (8 - k) * b / 4, "timpani", 33, 0.08 + 0.05 * k, r=0.3)
# ── D · o mundo: o coro aberto, o tema inteiro nas cordas e na trompa
t0, t1 = P["D"]
nb = round((t1 - t0) / b)
tambor(t0, 0.75)
nota(t0, "tubular_bells", 62, 0.22, r=2.4, verb=1)
AD = [(38, [57, 62, 65, 69]), (34, [58, 62, 65, 70]), (41, [57, 60, 65, 69]), (36, [55, 60, 64, 67]), (31, [58, 62, 67, 70]), (33, [57, 61, 64, 69])]
for k in range(0, nb, 4):
    g, ac = AD[(k // 4) % 6]
    ate = t0 + min(nb, k + 4) * b
    longa("contrabass", g if g <= 40 else g - 12, t0 + k * b, ate, 0.8, 0.05)
    coro("choir_aahs", ac, t0 + k * b, ate, 0.3, 0.3)
    coro("string_ensemble_1", [m + 0 for m in ac[1:]], t0 + k * b, ate, 0.2, 0.3)
    if k:
        tambor(t0 + k * b, 0.5)
    for h in range(8):
        if k + h / 2 < nb:
            nota(t0 + (k + h / 2) * b, "orchestral_harp", (ac + [m + 12 for m in ac])[[0, 1, 2, 3, 4, 5, 6, 5][h]], 0.26, r=0.9, pan=-0.4 + h * 0.1, verb=0.7)
TEMA = ((0, 69, 2), (2, 74, 1), (3, 76, 1), (4, 77, 3), (7, 76, 1), (8, 74, 3), (11, 72, 1), (12, 70, 2), (14, 72, 1), (15, 70, 1), (16, 69, 3))
for k, m, d in TEMA:
    if k < nb:
        d = min(d, nb - k)
        nota(t0 + k * b, "string_ensemble_1", min(m, 74), 0.34, d * b - 0.15, 0.05, 0.4, -0.2, 0.8)
        nota(t0 + k * b, "french_horn", m - 12, 0.46, d * b - 0.15, 0.04, 0.4, 0.2, 0.8)
        nota(t0 + k * b, "glockenspiel", m + 12, 0.07, r=1, verb=0.9)
# ── E · o corredor que se desfaz em escrita: a mesma música do mundo, subindo sem parar até o branco
t0, t1 = P["E"]
nb = round((t1 - t0) / b)
AE = [(0, 34, [58, 62, 65, 70]), (3, 36, [60, 64, 67, 72]), (6, 33, [61, 64, 69, 73])]
for i, (k, g, ac) in enumerate(AE):
    ate = t0 + (AE[i + 1][0] if i + 1 < len(AE) else nb) * b
    v = (0.85, 1.05, 1.3)[i]
    tambor(t0 + k * b, 0.5 * v)
    longa("contrabass", g, t0 + k * b, ate, 0.8 * v, 0.05)
    coro("choir_aahs", ac, t0 + k * b, ate, 0.3 * v, 0.3)
    coro("string_ensemble_1", ac[1:], t0 + k * b, ate, 0.21 * v, 0.3)
    for h in range(int((ate - t0 - k * b) / b * 4 + 0.01)):  # a harpa corre, uma oitava mais alta a cada acorde
        nota(t0 + k * b + h * b / 4, "orchestral_harp", (ac + [m + 12 for m in ac])[h % 8] + (12 if i == 2 else 0), 0.2 * v, r=0.7, pan=-0.4 + (h % 8) * 0.11, verb=0.7)
for k, m, d in ((0, 70, 2), (2, 72, 1), (3, 72, 2), (5, 74, 1), (6, 76, nb - 6)):  # a trompa e as cordas sobem de grau em grau até a sensível
    if k < nb:
        nota(t0 + k * b, "string_ensemble_1", min(m, 74), 0.36, d * b - 0.1, 0.05, 0.4, -0.2, 0.8)
        nota(t0 + k * b, "french_horn", m - 12, 0.5, d * b - 0.1, 0.04, 0.4, 0.2, 0.8)
for k in range(24):  # o rufo
    nota(t1 - (24 - k) * b / 8, "timpani", 33, 0.05 + 0.017 * k, r=0.3)
# ── F · o branco e o nome: o golpe, e do som que sobra nasce o tema inteiro, uma nota para cada par de letras; ele acaba quando o fogo da cedilha acende
t0, t1 = P["F"]
tambor(t0, 0.95)
nota(t0, "tubular_bells", 62, 0.3, r=2.6, verb=1)
coro("choir_aahs", [50, 57, 62, 69], t0, t0 + 3.4 * b, 0.3, 0.05)
longa("contrabass", 34, t0, t0 + 4 * b, 0.6, 0.05)
coro("string_ensemble_1", [58, 62, 65], t0 + b, t0 + 4 * b, 0.15, 1.2)
longa("contrabass", 33, t0 + 4 * b, t0 + 6 * b, 0.6, 0.2)
coro("string_ensemble_1", [57, 61, 64], t0 + 4 * b, t0 + 6 * b, 0.17, 0.5)
for k, m, d in ((1, 69, 1), (2, 74, 1), (3, 76, 1), (4, 77, 1.5), (5.5, 76, 0.5)):
    nota(t0 + k * b, "orchestral_harp", m, 0.55, r=1.4, verb=0.9, pan=-0.15)
    nota(t0 + k * b, "celesta", m + 12, 0.11, r=1.2, verb=1, pan=0.2)
    nota(t0 + k * b, "french_horn", m - 12, 0.3, d * b - 0.1, 0.06, 0.4, 0.2, 0.8)
x = t0 + 6 * b  # RÉ
tambor(x, 0.8)
nota(x, "tubular_bells", 62, 0.3, r=2.8, verb=1)
nota(x, "orchestral_harp", 74, 0.55, r=1.8, verb=0.9)
nota(x, "celesta", 86, 0.15, r=1.8, verb=1)
coro("choir_aahs", [50, 57, 62, 65], x, x + 4.5 * b, 0.3, 0.12)
coro("string_ensemble_1", [57, 62, 65], x, x + 5 * b, 0.17, 0.12)
nota(x, "french_horn", 62, 0.38, 3.4 * b, 0.05, 1.4, 0.2, 0.8)
longa("contrabass", 38, x, x + 5 * b, 0.75, 0.05)

ir_n = int(2.6 * SR)
tt = np.arange(ir_n) / SR
ir = rng.standard_normal((2, ir_n)) * np.exp(-tt * 2.6) * (1 - np.exp(-tt * 90))
F_ = np.fft.rfftfreq(ir_n, 1 / SR)
ir = np.fft.irfft(np.fft.rfft(ir) / (1 + (180 / np.maximum(F_, 1)) ** 4) / (1 + (F_ / 5200) ** 4), ir_n)
ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
NF = 1 << int(np.ceil(np.log2(N + ir_n)))
mix = seco + 0.55 * np.fft.irfft(np.fft.rfft(sala, NF) * np.fft.rfft(ir, NF), NF)[:, :N]
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.95) * 0.95) * 0.89
n = int(TOTAL * SR)
out = mix[:, :n]
out[:, -int(2.8 * SR):] *= np.cos(np.linspace(0, np.pi / 2, int(2.8 * SR))) ** 2
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", sys.argv[1]], input=out.T.astype(np.float32).tobytes(), check=True)
print(f"{TOTAL:.1f} s", {k: (tuple(round(q, 1) for q in v) if isinstance(v, tuple) else v) for k, v in P.items() if k != "cortesC"})
