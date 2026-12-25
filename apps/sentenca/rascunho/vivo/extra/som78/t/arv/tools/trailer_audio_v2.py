#!/usr/bin/env python3
"""A TRILHA DO TRAILER de «Sentença», VERSÃO 2 (docs/TRAILER_ROTEIRO.md, seções «Versão 2» e «Áudio»).

Trilha de trailer épica, escrita aqui nota a nota e tocada só com GRAVAÇÕES REAIS:
  - instrumentos do soundfont FluidR3_GM (Frank Wen, CC BY 3.0), as notas baixadas uma a uma do midi-js-soundfonts (gleitz), cada nota na
    sua altura gravada (nada é transposto): tímpanos, taiko, prato (o «reverse cymbal» do banco, desvirado é o prato de verdade), piano,
    contrabaixo, violoncelo, cordas, pizzicato, trompas, naipe de metais, trombone, tuba, trompete, coro, celesta, harpa;
  - efeitos CC0 que o jogo já usa (public/audio/sfx: o baque do dado, o tambor de tronco ao longe, a pedra, os mecanismos).
Nada sintetizado como fonte. A reverberação é processamento (uma resposta de sala feita de ruído que decai, como a do jogo).

A forma (os tempos padrão são os do roteiro; se existir o sync_v2.json da montagem, os tempos dele mandam):
  0:00 baque grave e rumor · 0:03 o Poço: o grave cresce até o IMPACTO (0:12), golpe seco e silêncio · 0:12 a frase leve (celesta, harpa) ·
  0:20 EXPLORAÇÃO: ostinato de cordas e piano, taikos, o tema (lá-ré-mi-FÁ-mi-ré, o do jogo) nas trompas · 0:42 «Learn it.»: golpe e respiro ·
  0:44 MECANISMOS: um golpe em cada corte, o tema em acordes de metais · 0:56 «Go deeper.»: quase silêncio, um grave · 0:58 MAIS FUNDO: o tema
  grande (metais graves, coro, cordas) · 1:14 CLÍMAX até o corte seco em 1:27,0 · 1:27,05 o baque do dado no logo, uma nota longa até 1:31.

    python3 tools/trailer_audio_v2.py [--out PASTA] [--sync sync_v2.json] [--cache PASTA_DAS_NOTAS] [--conferir]
Saída: <PASTA>/trailer_audio_v2.wav (24 bits, 48 kHz, estéreo) e trailer_audio_v2.m4a (AAC 256 kb/s); −14 LUFS integrado, pico real ≤ −1 dBTP.
Precisa de: python3 + numpy, ffmpeg, curl (as notas do FluidR3_GM vêm de raw.githubusercontent.com na 1ª vez e ficam no cache).
"""
import argparse
import json
import os
import subprocess
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
SFX = os.path.join(APP, 'public', 'audio', 'sfx')
SR = 48000
SF_BASE = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM'
NOTE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

ap = argparse.ArgumentParser()
ap.add_argument('--out', default=os.path.join(HERE, 'trailer', 'out', 'audio_v2'))
ap.add_argument('--sync', default=None, help='JSON {"nome": segundos} da montagem (os tempos dele mandam)')
ap.add_argument('--cache', default=None, help='onde ficam as notas baixadas do FluidR3_GM (padrão: <out>/sf)')
ap.add_argument('--conferir', action='store_true', help='mostra a força por segundo e a posição de cada golpe')
args = ap.parse_args()
OUT = args.out
CACHE = args.cache or os.path.join(OUT, 'sf')
os.makedirs(CACHE, exist_ok=True)
rng = np.random.default_rng(20261212)  # (a humanização, a reverberação: sempre a mesma faixa)

# ───────────────────────────── A LINHA DO TEMPO ─────────────────────────────
# os padrões são os da montagem de 12/12 (tools/trailer/v2: o sync_v2.json); com --sync, os tempos do arquivo mandam
T = dict(
    len=91.0,
    open=0.06,       # o baque no preto
    well=3.0,        # o Poço
    silhouette=4.0,  # a silhueta dele surge na borda
    arm=7.0,         # o braço e o dado
    fall=9.07,       # a queda, com a câmera
    fall_cut=8.867,  # o corte para a câmera da queda (medido na imagem de 12/12: o sync_v2.json não tem)
    floor_cut=11.367,  # o corte para o chão, antes do impacto (idem)
    impact=12.0,     # o impacto, corte seco para o preto (texto 1)
    hand=16.0,       # o dado na mão (o balão escreve)
    smile=18.85,     # o quase-sorriso
    explore=20.0,    # a exploração
    learn=42.0,      # «Learn it.»
    mech=44.0,       # os mecanismos
    deeper=56.0,     # «Go deeper.»
    deep=58.0,       # mais fundo
    climax=74.0,     # a casa se desfazendo
    chair=80.0,      # a cátedra
    chisel=82.5,     # o losango talha a linha
    chisel_end=86.91,
    cut=87.0,        # corte seco: silêncio absoluto
    logo=87.05,      # o baque do dado no logo
    logo_out=90.55,  # o logo some
)
CUTS = dict(
    explore=[20.0 + 2.2 * k for k in range(10)],
    mech=[44.0 + k for k in range(12)],
    deep=[58.0, 61.2, 64.4, 67.6, 70.8],
    climax=[74.0, 80.0],
)
GLYPHS = [16.2, 17.4, 18.6]
MECH_NAMES = ['porta', 'prato', 'corrente', 'ponte_levadica', 'grade', 'canaletas', 'frase_pega_fogo', 'glifo_de_perto', 'laje_sobe',
              'vento_fagulhas', 'brasa', 'linha_acesa']
MECH_EVENTS = {'prato_bate': 45.5, 'ponte_bate': 47.4, 'fogo_pega': 50.2}  # (o que acontece dentro do plano)

# o nome no sync_v2.json → o nome aqui
SYNC_KEYS = {'fim': 'len', 'poco_corte': 'well', 'poco_silhueta_surge': 'silhouette', 'poco_braco_e_dado': 'arm', 'poco_queda_camera': 'fall',
             'impacto_dado_corte_seco': 'impact', 'dado_corte': 'hand', 'dado_quase_sorriso': 'smile', 'texto2_entra': 'learn',
             'texto3_entra': 'deeper', 'climax_casa_se_desfaz': 'climax', 'catedra_corte': 'chair', 'catedra_cinzel_inicio': 'chisel',
             'catedra_cinzel_fim': 'chisel_end', 'corte_seco_1_27': 'cut', 'logo_baque': 'logo', 'logo_some': 'logo_out'}


def load_sync(path):
    S = {k: float(v) for k, v in json.load(open(path)).items() if isinstance(v, (int, float))}
    print('sync:', path)
    for k, v in S.items():
        if k in SYNC_KEYS:
            T[SYNC_KEYS[k]] = v
    ex = sorted(v for k, v in S.items() if k.startswith('exploracao_corte_'))
    if ex:
        CUTS['explore'], T['explore'] = ex, ex[0]
    fd = sorted(v for k, v in S.items() if k.startswith('fundo_'))
    if fd:
        CUTS['deep'], T['deep'] = fd, fd[0]
    # os mecanismos: mec_NN_<nome> é o corte; o que vem depois do nome do plano (mec_02_prato_bate) é um acontecimento dentro dele
    mec = {}
    for k, v in S.items():
        if k.startswith('mec_'):
            n = int(k.split('_')[1])
            mec.setdefault(n, []).append((v, '_'.join(k.split('_')[2:])))
    if mec:
        cuts, names = [], []
        MECH_EVENTS.clear()
        for n in sorted(mec):
            ev = sorted(mec[n])
            cuts.append(ev[0][0])
            names.append(ev[0][1])
            for v, nm in ev[1:]:
                MECH_EVENTS[nm] = v
        CUTS['mech'], MECH_NAMES[:], T['mech'] = cuts, names, cuts[0]
    gl = sorted(v for k, v in S.items() if k.startswith('dado_glifo'))
    if gl:
        GLYPHS[:] = gl
    CUTS['climax'] = [T['climax'], T['chair']]
    return S


SYNC = None
for cand in [args.sync, os.environ.get('TRAILER_SYNC')]:
    if cand and os.path.exists(cand):
        SYNC = load_sync(cand)
        break
N = int(round(T['len'] * SR))


# ───────────────────────────── AS GRAVAÇÕES ─────────────────────────────
def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def is_mp3(p):
    if not os.path.exists(p):
        return False
    h = open(p, 'rb').read(3)
    return h == b'ID3' or (len(h) == 3 and h[0] == 0xFF and (h[1] & 0xE0) == 0xE0)


PERC = {'timpani', 'taiko_drum', 'reverse_cymbal', 'acoustic_grand_piano', 'celesta', 'orchestral_harp', 'pizzicato_strings',
        'tubular_bells', 'glockenspiel'}
_smp = {}


def smp(inst, m):
    """uma nota gravada do FluidR3_GM, na sua altura, sem o silêncio do começo; normalizada (sustentados pela força, percussão pelo pico)"""
    key = (inst, m)
    if key in _smp:
        return _smp[key]
    nm = f'{NOTE[m % 12]}{m // 12 - 1}'
    p = os.path.join(CACHE, f'{inst}_{nm}.mp3')
    for tent in range(6):  # (o servidor às vezes pede calma: 429; espera e tenta de novo)
        if is_mp3(p):
            break
        r = subprocess.run(['curl', '-s', '-m', '60', '-o', p + '.part', '-w', '%{http_code}', f'{SF_BASE}/{inst}-mp3/{nm}.mp3'], capture_output=True, text=True)
        if r.stdout.strip() == '200' and is_mp3(p + '.part'):
            os.replace(p + '.part', p)
        else:
            time.sleep(5 * (tent + 1))
    else:
        sys.exit(f'sem a nota {inst} {nm} ({r.stdout})')
    x = decode(p)
    i0 = int(np.argmax(np.abs(x) > 0.02 * np.abs(x).max()))
    x = x[max(0, i0 - int(0.002 * SR)):].copy()
    x[: int(0.002 * SR)] *= np.linspace(0, 1, int(0.002 * SR))
    if inst in PERC:
        x *= 0.5 / np.abs(x).max()
    else:
        a, b = int(0.15 * SR), int(1.6 * SR)
        x *= 0.1 / np.sqrt(np.mean(x[a:b] ** 2))
    _smp[key] = x
    return x


def sfx(name):
    key = ('sfx', name)
    if key not in _smp:
        x = decode(os.path.join(SFX, name + '.mp3'))
        _smp[key] = x * (0.5 / np.abs(x).max()) * 10 ** (SFX_DB.get(name, 0) / 20)
    return _smp[key]


def extend(x, L):
    """uma nota sustentada mais longa que a gravação (3,1 s): o miolo emendado nele mesmo, com cruzamentos longos de potência constante"""
    n = int(L * SR)
    end = len(x) - int(0.06 * SR)
    if n <= end:
        return x[:n].copy()
    xf = int(0.45 * SR)
    out = x[:end].copy()
    starts = [0.75, 1.05, 0.9, 1.2]
    k = 0
    while len(out) < n:
        s = int(starts[k % len(starts)] * SR)
        ch = x[s:end]
        w = np.sin(np.linspace(0, np.pi / 2, xf))
        out[-xf:] = out[-xf:] * w[::-1] + ch[:xf] * w
        out = np.concatenate([out, ch[xf:]])
        k += 1
    return out[:n]


def lowpass(x, fc, order=2):
    X = np.fft.rfft(x, len(x) * 2)
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR)
    X *= 1 / np.sqrt(1 + (f / fc) ** (2 * order))
    return np.fft.irfft(X)[: len(x)]


def highpass(x, fc, order=2):
    X = np.fft.rfft(x, len(x) * 2)
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR)
    X *= 1 / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order))
    return np.fft.irfft(X)[: len(x)]


# ───────────────────────────── OS CANAIS ─────────────────────────────
# cada canal tem o seu som seco e o que manda para as duas salas: «hall» (a música, ~2,6 s) e «cave» (os golpes, a pedra grande, ~5 s).
# Os cortes de imagem cortam o canal inteiro, com a reverberação junto (o golpe de 0:12, o corte de 1:27).
class Bus:
    def __init__(self, name):
        self.name = name
        self.dry = np.zeros((2, N))
        self.hall = np.zeros((2, N))
        self.cave = np.zeros((2, N))


BUS = {k: Bus(k) for k in ['pre', 'impact', 'main', 'deeper', 'sfx', 'logo']}
HITS = []  # (tempo, nome) de cada golpe, para conferir
GROUPS = {}  # (--conferir) o som seco de cada instrumento, para medir quem pesa em cada trecho
_inst = ['?']


def put(bus, t, x, vol=1.0, pan=0.0, hall=0.0, cave=0.0):
    i = int(round(t * SR))
    if i >= N or i + len(x) <= 0 or vol <= 0:
        return
    j0 = max(0, -i)
    seg = x[j0: N - i] * vol
    a = i + j0
    gl, gr = np.cos((pan + 1) * np.pi / 4) * 1.4142, np.sin((pan + 1) * np.pi / 4) * 1.4142
    B = BUS[bus]
    if args.conferir:
        k = 'sfx:' + bus if _inst[0] == '?' else _inst[0]
        GROUPS.setdefault(k, np.zeros(N, np.float32))[a: a + len(seg)] += seg.astype(np.float32)
    _inst[0] = '?'
    for c, g in ((0, gl), (1, gr)):
        B.dry[c, a: a + len(seg)] += seg * g
        if hall:
            B.hall[c, a: a + len(seg)] += seg * g * hall
        if cave:
            B.cave[c, a: a + len(seg)] += seg * g * cave


def env_ar(n, a, hold, r):
    """ataque (s), sustentação até `hold` (s) e soltura (s), curvas de cosseno"""
    e = np.ones(n)
    na = max(1, int(a * SR))
    e[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2 if na < n else np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    h = int(hold * SR)
    if h < n:
        nr = n - h
        e[h:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2
    return e


# o equilíbrio dos naipes (dB): a percussão e os graves por baixo, os metais, as cordas e o coro por cima (o grave enche o pico e não a força)
INST_DB = {'taiko_drum': -11, 'timpani': -6.5, 'acoustic_grand_piano': -6, 'pizzicato_strings': -6, 'contrabass': -3, 'tuba': -1, 'cello': 1,
           'string_ensemble_1': 4, 'choir_aahs': 4, 'french_horn': 2, 'brass_section': 3, 'trumpet': 4, 'trombone': 1, 'celesta': 0,
           'orchestral_harp': 0, 'reverse_cymbal': 2}
SFX_DB = {'boom': -11, 'land': -3}


def note(bus, t, inst, m, vel=0.7, dur=None, a=0.004, r=0.35, pan=0.0, hall=0.3, cave=0.0, lp=None, swell=None, early=0.0):
    """uma nota. `dur` = None: a gravação inteira (percussão); senão a nota soa `dur` s e solta em `r` s.
    `swell` = (v0, v1): crescendo dentro da nota (multiplica o volume, linear). `early`: começa antes (o ataque lento das cordas)."""
    x = smp(inst, m)
    if dur is None:
        y = x.copy()
        y[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
        if a > 0.004:
            y *= env_ar(len(y), a, len(y) / SR, 0)
    else:
        L = dur + r
        y = extend(x, L)
        y *= env_ar(len(y), a, dur, r)
    if swell:
        y *= np.linspace(swell[0], swell[1], len(y))
    if lp:
        y = lowpass(y, lp)
    _inst[0] = inst
    put(bus, t - early, y, vel * 10 ** (INST_DB.get(inst, 0) / 20), pan, hall, cave)


def hum(t, s=0.004):
    return t + float(rng.uniform(-s, s))


# ───────────────────────────── A HARMONIA ─────────────────────────────
# Ré menor, o tom do jogo; o tema é o lá-ré-mi-FÁ-mi-ré da tela inicial e do capítulo 2
CH = {
    #      baixo  vozes (cordas/coro, ~lá3-fá4)  fundamental do tímpano
    'Dm': (38, [57, 62, 65], 38),
    'C': (36, [55, 60, 64], 36),
    'Bb': (34, [58, 62, 65], 34),
    'A': (33, [57, 61, 64], 33),
    'Gm': (31, [55, 58, 62], 43),
    'F': (41, [57, 60, 65], 41),
    'Eb': (39, [55, 58, 63], 39),
}


class Grid:
    """o compasso amarrado à imagem: cada corte cai numa batida (entre dois cortes, o número inteiro de batidas mais perto do andamento)"""

    def __init__(self, t0, t1, cuts, beat):
        pts = sorted({round(t0, 4), round(t1, 4), *[round(c, 4) for c in cuts if t0 + 0.2 < c < t1 - 0.2]})
        self.T, self.B = [pts[0]], [0]
        for a, b in zip(pts, pts[1:]):
            n = max(1, int(round((b - a) / beat)))
            self.T.append(b)
            self.B.append(self.B[-1] + n)
        self.n = self.B[-1]

    def t(self, b):
        return float(np.interp(b, self.B, self.T))

    def beat_len(self, b):
        return self.t(b + 1) - self.t(b) if b + 1 <= self.n else self.t(b) - self.t(b - 1)


# ───────────────────────────── PEÇAS DE PERCUSSÃO ─────────────────────────────
def boom_hit(bus, t, size=1.0, root=38, crash=False, brass=None, name='golpe', piano=True, cave_k=1.0, iron=0.0):
    """o golpe de trailer: taiko grave + tímpano + o tambor de tronco ao longe + o piano grave + (metais curtos) + (prato)"""
    HITS.append((t, name))
    k = cave_k
    note(bus, t, 'taiko_drum', 33, 0.95 * size, pan=-0.05, hall=0.25, cave=0.55 * k)
    note(bus, t + 0.004, 'taiko_drum', 40, 0.6 * size, pan=0.1, hall=0.2, cave=0.4 * k)
    note(bus, t, 'taiko_drum', 52, 0.4 * size, pan=-0.15, hall=0.3, cave=0.2 * k)  # (o tapa do taiko pequeno: o ataque que se ouve)
    if iron:  # (os mecanismos: o grampo de ferro do jogo, mais grave, junto do golpe)
        put(bus, t, resamp(sfx('bridge_lock'), 0.78), iron * size, 0.1, 0.35, 0.15)
    tim = root if 33 <= root <= 50 else (root + 12 if root < 33 else root - 12)
    note(bus, t, 'timpani', tim, 0.85 * size, hall=0.3, cave=0.5 * k, r=0.4)
    put(bus, t, lowpass(resamp(sfx('boom'), 0.72), 900), 0.9 * size, 0.0, 0.1, 0.5 * k)
    if piano:
        note(bus, t, 'acoustic_grand_piano', root - 12 if root - 12 >= 24 else root, 0.55 * size, hall=0.2, cave=0.4 * k)
        note(bus, t, 'acoustic_grand_piano', root, 0.35 * size, hall=0.2, cave=0.3 * k)
    if brass:
        for k, m in enumerate(brass):
            note(bus, t - 0.01, 'brass_section', m, 0.32 * size, dur=0.32, r=0.35, pan=(k - len(brass) / 2) * 0.12, hall=0.45, cave=0.2)
        note(bus, t - 0.01, 'trombone', brass[0] - 12 if brass[0] - 12 >= 34 else brass[0], 0.3 * size, dur=0.3, r=0.35, hall=0.4)
    if crash:
        cym(bus, t, 0.45 * size * crash)


def resamp(x, rate):
    """a gravação mais lenta (mais grave) ou mais depressa, como no jogo (playbackRate)"""
    n = int(len(x) / rate)
    return np.interp(np.arange(n) * rate, np.arange(len(x)), x)


def cym(bus, t, vol, m=60, pan=0.0):
    """o prato: o «reverse cymbal» do FluidR3_GM desvirado (é a gravação do prato de verdade), do pico em diante"""
    x = smp('reverse_cymbal', m)
    p = int(np.argmax(np.abs(x)))
    y = x[: p + 1][::-1].copy()
    y = highpass(y, 180)
    y[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
    put(bus, t, y, vol * 10 ** (INST_DB['reverse_cymbal'] / 20), pan, 0.35, 0.2)


def swell(bus, t_end, vol, m=60, pan=0.0, rate=1.0):
    """o prato ao contrário, crescendo até `t_end` e cortado no pico (o golpe seguinte cai em cima)"""
    x = smp('reverse_cymbal', m)
    p = int(np.argmax(np.abs(x)))
    y = x[: p + 1].copy()
    if rate != 1.0:
        y = resamp(y, rate)
    y = highpass(y, 200)
    y[-int(0.012 * SR):] *= np.linspace(1, 0, int(0.012 * SR))
    put(bus, t_end - len(y) / SR, y, vol * 10 ** (INST_DB['reverse_cymbal'] / 20), pan, 0.25, 0.0)


def roll(bus, t0, t1, m, v0, v1, step=0.068, inst='timpani', lp=None, hall=0.3, cave=0.2):
    """um rufo de verdade: golpes alternados na mesma pele, um a cada ~68 ms, com a força crescendo"""
    t, k = t0, 0
    while t < t1 - 0.01:
        u = (t - t0) / max(1e-3, t1 - t0)
        v = (v0 + (v1 - v0) * u ** 1.6) * (0.92 + 0.08 * (k % 2)) * float(rng.uniform(0.94, 1.04))
        note(bus, hum(t, 0.005), inst, m, v, dur=min(0.5, step * 4), r=0.25, pan=(-0.12 if k % 2 else 0.12), hall=hall, cave=cave, lp=lp)
        t += step
        k += 1


def taiko_fill(bus, t0, t1, v0, v1, n=None, mid=45):
    """taikos acelerando até t1 (os golpes da subida)"""
    ts = list(np.linspace(t0, t1, n + 1))[:-1] if n else []
    for i, t in enumerate(ts):
        u = i / max(1, len(ts) - 1)
        note(bus, t, 'taiko_drum', mid if i % 2 else mid - 5, v0 + (v1 - v0) * u, pan=(0.25 if i % 2 else -0.25), hall=0.2, cave=0.3)


# ───────────────────────────── 1 · 0:00–0:12 · o preto, o Poço, o impacto ─────────────────────────────
def part_open():
    t0, well, sil, arm, fall, hit = T['open'], T['well'], T['silhouette'], T['arm'], T['fall'], T['impact']
    # o baque no preto (com a cauda da sala grande) e o rumor fundo que fica: o ré mais grave do contrabaixo e da tuba, abafados, e o
    # tímpano em ppp (um rufo bem baixo, sem ataque)
    boom_hit('pre', t0, 0.85, 38, name='abertura', piano=True)
    note('pre', t0 + 0.02, 'contrabass', 26, 0.5, dur=hit - t0 - 0.02, a=1.8, r=0.05, hall=0.2, cave=0.3, lp=420, swell=(0.6, 1.2))
    note('pre', t0 + 0.4, 'tuba', 26, 0.3, dur=hit - t0 - 0.4, a=2.5, r=0.05, hall=0.2, cave=0.2, lp=380, swell=(0.5, 1.3))
    roll('pre', t0 + 0.6, well + 0.6, 38, 0.07, 0.05, step=0.075, lp=260, hall=0.2, cave=0.4)
    # o Poço: o ré sustentado (violoncelo, contrabaixo, cordas) crescendo; a silhueta: a trompa no lá; o braço e o dado: o coro, o trombone,
    # e a trompa sobe ao si bemol (a sexta menor, que aperta); a queda: o rufo, os taikos acelerando e o prato ao contrário até o impacto
    D = hit - well
    note('pre', well, 'cello', 38, 0.3, dur=D, a=1.6, r=0.02, hall=0.35, swell=(0.6, 1.4))
    note('pre', well, 'contrabass', 38, 0.28, dur=D, a=1.4, r=0.02, hall=0.3, swell=(0.6, 1.3))
    note('pre', well + 0.5, 'string_ensemble_1', 50, 0.15, dur=hit - well - 0.5, a=2.0, r=0.02, hall=0.5, pan=-0.2, swell=(0.5, 1.5), early=0.04)
    note('pre', well + 0.5, 'string_ensemble_1', 57, 0.12, dur=arm - well - 0.5, a=2.4, r=0.7, hall=0.5, pan=0.2, swell=(0.5, 1.2), early=0.04)
    # (o lá sai quando o si bemol entra: ré e si bemol, a sexta menor, aperta sem soar desafinado)
    note('pre', sil, 'french_horn', 57, 0.15, dur=arm - sil - 0.05, a=1.2, r=0.25, hall=0.6, pan=-0.15, swell=(0.7, 1.1))
    note('pre', sil + 0.3, 'string_ensemble_1', 62, 0.09, dur=hit - sil - 0.3, a=2.0, r=0.02, hall=0.55, pan=0.3, swell=(0.5, 1.8), early=0.04)
    note('pre', arm, 'french_horn', 58, 0.17, dur=hit - arm, a=0.35, r=0.02, hall=0.6, pan=-0.15, swell=(0.9, 1.3))
    note('pre', arm, 'trombone', 38, 0.11, dur=hit - arm, a=1.5, r=0.02, hall=0.45, swell=(0.5, 1.7))
    note('pre', arm + 0.2, 'choir_aahs', 50, 0.07, dur=hit - arm - 0.2, a=1.6, r=0.02, hall=0.7, pan=0.25, swell=(0.5, 1.5))
    note('pre', arm + 0.4, 'choir_aahs', 62, 0.05, dur=hit - arm - 0.4, a=1.8, r=0.02, hall=0.7, pan=-0.25, swell=(0.5, 1.6))
    note('pre', T['fall_cut'], 'string_ensemble_1', 70, 0.06, dur=hit - T['fall_cut'], a=1.4, r=0.02, hall=0.6, pan=-0.3, swell=(0.4, 1.8), early=0.04)
    # o coração: taiko grave, cada vez mais perto; da queda em diante, acelerando até o impacto
    fc, floor = T['fall_cut'], T['floor_cut']
    beats = [well, well + 2.2, sil + 2.0, arm, arm + 1.1]
    t, d = fc, 0.8
    while t < hit - 0.12:
        beats.append(t)
        t, d = t + d, d * 0.8
    for i, t in enumerate(beats):
        if abs(t - floor) > 0.08:
            note('pre', t, 'taiko_drum', 33, 0.33 + 0.4 * i / len(beats), hall=0.2, cave=0.4)
    HITS.append((fc, 'a queda (corte)'))
    note('pre', fc, 'timpani', 38, 0.45, hall=0.3, cave=0.3)
    HITS.append((floor, 'o chão (corte)'))
    note('pre', floor, 'timpani', 38, 0.55, hall=0.3, cave=0.2)
    note('pre', floor, 'taiko_drum', 40, 0.6, hall=0.2, cave=0.3)
    roll('pre', fc + 0.2, hit - 0.03, 38, 0.05, 0.42, step=0.066, hall=0.3, cave=0.2)
    swell('pre', hit, 0.42, m=55, rate=0.8)
    swell('pre', hit, 0.3, m=64, pan=0.2)
    # o IMPACTO: o golpe forte e seco (o dado bate no chão) e corte para o preto
    b = 'impact'
    HITS.append((hit, 'impacto'))
    note(b, hit, 'taiko_drum', 30, 1.0, hall=0.05, cave=0.25)
    note(b, hit, 'taiko_drum', 38, 0.7, hall=0.05, cave=0.2)
    note(b, hit, 'timpani', 38, 0.9, hall=0.1, cave=0.2)
    note(b, hit, 'acoustic_grand_piano', 26, 0.7, hall=0.1, cave=0.2)
    note(b, hit, 'acoustic_grand_piano', 38, 0.45, hall=0.1, cave=0.15)
    put(b, hit, lowpass(resamp(sfx('boom'), 0.7), 1000), 1.0, 0, 0.05, 0.3)
    put(b, hit, resamp(sfx('land'), 0.7), 0.9, 0, 0.05, 0.2)
    for k, m in enumerate([50, 57, 62, 65]):
        note(b, hit - 0.008, 'brass_section', m, 0.36, dur=0.16, r=0.18, pan=(k - 1.5) * 0.15, hall=0.15)
    note(b, hit - 0.008, 'trombone', 38, 0.4, dur=0.16, r=0.2, hall=0.15)
    note(b, hit - 0.008, 'tuba', 26, 0.35, dur=0.18, r=0.25, hall=0.1)
    cym(b, hit, 0.4, m=57)


# ───────────────────────────── 2 · 0:12–0:20 · o texto e o dado na mão ─────────────────────────────
def part_hand():
    hit, hand, ex = T['impact'], T['hand'], T['explore']
    b = 'main'
    # o chão, quase nada: o ré grave e as cordas bem baixas, para o preto não ficar morto
    note(b, hit + 0.9, 'contrabass', 38, 0.12, dur=ex - hit - 1.2, a=2.0, r=0.4, hall=0.4, lp=600)
    note(b, hit + 1.4, 'string_ensemble_1', 57, 0.035, dur=ex - hit - 1.8, a=2.5, r=0.4, hall=0.7, pan=-0.2)
    note(b, hit + 1.6, 'string_ensemble_1', 62, 0.03, dur=ex - hit - 2.0, a=2.5, r=0.4, hall=0.7, pan=0.2)
    # a frase, enquanto o texto está na tela: o começo do tema na celesta, com a harpa em ré menor e em si bemol embaixo
    s0 = hit + 1.15
    q = 0.55
    for m, d in [(69, 0), (74, 1), (76, 2), (77, 3)]:
        note(b, s0 + d * q, 'celesta', m, 0.26, hall=0.55, pan=0.1)
    note(b, s0, 'orchestral_harp', 50, 0.28, hall=0.5, pan=-0.2)
    note(b, s0 + 0.12, 'orchestral_harp', 57, 0.24, hall=0.5, pan=-0.1)
    note(b, s0 + 0.24, 'orchestral_harp', 62, 0.22, hall=0.5)
    note(b, s0 + 3 * q, 'orchestral_harp', 46, 0.24, hall=0.5, pan=-0.2)
    note(b, s0 + 3 * q + 0.1, 'orchestral_harp', 58, 0.22, hall=0.5, pan=-0.15)
    # o dado: o balão escreve (cada glifo, uma nota da celesta com a harpa, subindo, como a escrita do jogo); no quase-sorriso, a harpa assenta
    for i, t in enumerate(GLYPHS):
        m = [74, 76, 81, 84][min(i, 3)]
        note(b, t, 'celesta', m, 0.22, hall=0.55, pan=-0.2 + 0.2 * i)
        note(b, t + 0.01, 'orchestral_harp', m - 12, 0.16, hall=0.5, pan=-0.2 + 0.2 * i)
    for k, m in enumerate([57, 62, 65, 69]):
        note(b, T['smile'] + 0.05 + k * 0.08, 'orchestral_harp', m, 0.16, hall=0.6, pan=-0.2 + k * 0.13)
    # a chegada da exploração: o pizzicato entra no último compasso, e o prato ao contrário puxa o 1º golpe
    q2 = (CUTS['explore'][1] - CUTS['explore'][0]) / 4 if len(CUTS['explore']) > 1 else 0.55
    for k in range(4):
        t = ex - q2 * 2 + k * q2 / 2
        note(b, t, 'pizzicato_strings', 50, 0.12 + 0.05 * k, hall=0.3, pan=0.15 if k % 2 else -0.15)
    swell(b, ex, 0.3, m=60)
    note(b, ex - q2 / 2, 'taiko_drum', 45, 0.3, hall=0.2, cave=0.2)
    note(b, ex - q2 / 4, 'taiko_drum', 45, 0.4, hall=0.2, cave=0.2)


# ───────────────────────────── o OSTINATO (as cordas graves, o pizzicato e o piano, em colcheias, 3+3+2) ─────────────────────────────
def ostinato(b, G, b0, b1, chord_at, vol=1.0, piano=True, high=False, upper=None, accents=(0, 3, 6), cycle=8):
    ACC = set(accents)
    for k in range(int(b0 * 2), int(b1 * 2)):
        beat = k / 2
        t = G.t(beat)
        e8 = G.beat_len(beat) / 2
        ch = chord_at(beat)
        bass, voices, _ = CH[ch]
        acc = (k % cycle) in ACC
        v = (1.0 if acc else 0.68) * vol
        root2 = bass + 12 if bass + 12 <= 50 else bass
        note(b, hum(t), 'cello', root2, 0.26 * v, dur=e8 * 0.8, a=0.006, r=0.09, hall=0.25, early=0.012)
        note(b, hum(t), 'contrabass', bass, 0.24 * v, dur=e8 * 0.85, a=0.006, r=0.1, hall=0.2, early=0.01)
        note(b, hum(t), 'pizzicato_strings', root2 + (7 if k % cycle == cycle - 2 else 0), 0.3 * v, hall=0.3, pan=-0.2 if k % 2 else 0.2)
        if piano and acc:
            note(b, hum(t, 0.002), 'acoustic_grand_piano', root2, 0.2 * vol, hall=0.25, pan=-0.1)
            note(b, hum(t, 0.002), 'acoustic_grand_piano', root2 - 12, 0.16 * vol, hall=0.25, pan=-0.1)
        if high:
            # as cordas agudas em colcheias (lá-ré-fá ... a nota de cima do acorde sobe e desce)
            pat = [voices[1] + 12, voices[2] + 12, voices[0] + 12, voices[2] + 12]
            note(b, hum(t), 'string_ensemble_1', pat[k % 4] if upper is None else upper(k, voices), 0.09 * v * high, dur=e8 * 0.75, a=0.008, r=0.12,
                 hall=0.45, pan=0.25 if k % 2 else -0.25, early=0.02)


def pads(b, t0, t1, ch, vol, choir=0.0, a=0.3, r=0.6, octave=0, brass=0.0):
    bass, voices, _ = CH[ch]
    for k, m in enumerate(voices):
        note(b, t0, 'string_ensemble_1', m + octave, 0.1 * vol, dur=t1 - t0, a=a, r=r, hall=0.6, pan=(k - 1) * 0.35, early=0.03)
        if choir:
            note(b, t0, 'choir_aahs', m, 0.1 * choir, dur=t1 - t0, a=a + 0.1, r=r, hall=0.75, pan=(1 - k) * 0.35, early=0.04)
        if brass:
            note(b, t0, 'french_horn', m - 12 if m - 12 >= 45 else m, 0.1 * brass, dur=t1 - t0, a=a, r=r, hall=0.6, pan=(k - 1) * 0.25, early=0.02)
    note(b, t0, 'contrabass', bass, 0.16 * vol, dur=t1 - t0, a=0.05, r=r, hall=0.3)


def melody(b, G, notes, inst_vol, beat0=0.0, r=0.35):
    """notes: (midi, batida de início, batidas); inst_vol: [(instrumento, transposição, volume)]"""
    for m, s, d in notes:
        t = G.t(beat0 + s)
        dur = G.t(beat0 + s + d) - t - 0.04
        for inst, tr, v in inst_vol:
            a = 0.06 if inst in ('french_horn', 'trombone', 'tuba', 'brass_section', 'trumpet') else 0.1
            note(b, t, inst, m + tr, v, dur=dur, a=a, r=r, hall=0.6, pan=0.0, early=0.03 if 'string' in inst or 'choir' in inst else 0.015)


THEME4 = [(57, 0, 2), (62, 2, 2), (64, 4, 4), (65, 8, 3), (64, 11, 1), (62, 12, 2), (61, 14, 2)]  # sobre Dm | C | Bb | A


# ───────────────────────────── 3 · 0:20–0:42 · a EXPLORAÇÃO ─────────────────────────────
def part_explore():
    t0, t1 = T['explore'], T['learn']
    cuts = CUTS['explore']
    q = (t1 - t0) / 40 if len(cuts) < 2 else float(np.median(np.diff(cuts))) / 4
    G = Grid(t0, t1, cuts, q)
    nb = G.n
    PROG = ['Dm', 'C', 'Bb', 'A', 'Dm', 'C', 'Bb', 'A', 'Gm', 'A']
    span = nb / len(PROG)

    def chord_at(beat):
        return PROG[min(len(PROG) - 1, int(beat / span + 1e-6))]

    b = 'main'
    # o ostinato, crescendo: só as cordas graves no 1º acorde; o piano a partir do 2º; as cordas agudas da metade em diante
    ostinato(b, G, 0, span, chord_at, vol=0.75, piano=False)
    ostinato(b, G, span, 4 * span, chord_at, vol=0.85, piano=True)
    ostinato(b, G, 4 * span, 8 * span, chord_at, vol=1.0, piano=True, high=0.8)
    ostinato(b, G, 8 * span, nb, chord_at, vol=1.1, piano=True, high=1.1)
    for i, ch in enumerate(PROG):
        s, e = G.t(round(i * span)), G.t(round((i + 1) * span))
        pads(b, s, e + 0.05, ch, 0.45 + 0.06 * i, choir=(0.0 if i < 4 else 0.5 + 0.08 * (i - 4)), a=0.25, r=0.3, brass=(0.0 if i < 8 else 0.8))
    # a percussão: taiko grave no 1 e no 3, o médio no «e» do 2 e do 4; mais forte a cada compasso; um golpe em cada corte
    for k in range(nb):
        t = G.t(k)
        i = int(k / span)
        lvl = 0.35 + 0.05 * i
        if k % 4 in (0, 2):
            note(b, hum(t, 0.002), 'taiko_drum', 33, lvl * (1.0 if k % 4 == 0 else 0.75), hall=0.2, cave=0.35)
        if i >= 1 and k % 4 in (1, 3):
            note(b, hum(G.t(k + 0.5), 0.003), 'taiko_drum', 45, lvl * 0.55, hall=0.2, cave=0.2, pan=0.2)
        if i >= 4 and k % 4 == 3:
            note(b, hum(G.t(k + 0.75), 0.003), 'taiko_drum', 47, lvl * 0.45, hall=0.2, cave=0.2, pan=-0.2)
        if i >= 6:
            note(b, hum(G.t(k + 0.5), 0.003), 'taiko_drum', 50, lvl * 0.3, hall=0.2, pan=0.3)
    for j, c in enumerate(cuts):
        if t0 + 0.2 <= c < t1 - 0.2:  # (o 1º corte é o golpe de entrada, logo abaixo)
            ch = chord_at(G.B[G.T.index(round(c, 4))] if round(c, 4) in G.T else 0)
            tim = CH[ch][2]
            HITS.append((c, f'exploração {j + 1}'))
            note(b, c, 'timpani', tim if tim <= 50 else tim - 12, 0.42 + 0.03 * j, hall=0.3, cave=0.3)
            note(b, c, 'taiko_drum', 31, 0.4 + 0.03 * j, hall=0.2, cave=0.35)
    boom_hit(b, t0, 0.75, 38, crash=0.6, name='exploração (entrada)', piano=True)
    # o TEMA: nas trompas (e no violoncelo) do 5º ao 8º acorde; e uma oitava acima, nas cordas, junto
    melody(b, G, THEME4, [('french_horn', 0, 0.42), ('cello', -12, 0.16), ('string_ensemble_1', 12, 0.09)], beat0=round(4 * span))
    # o 9º e o 10º: a subida (o tema começa de novo no alto e para no mi), o rufo e o prato até «Learn it.»
    up = [(70, 0, 2), (74, 2, 2), (76, 4, 4)]  # (si bemol e ré sobre sol menor; mi sobre lá)
    melody(b, G, up, [('french_horn', 0, 0.5), ('trumpet', 0, 0.13), ('string_ensemble_1', 0, 0.12), ('trombone', -12, 0.22)], beat0=round(8 * span))
    roll(b, G.t(nb - 4), t1 - 0.02, 45, 0.15, 0.6, step=0.062)
    swell(b, t1, 0.5, m=60)
    swell(b, t1, 0.35, m=55, rate=0.85, pan=-0.2)
    taiko_fill(b, G.t(nb - 1), t1, 0.4, 0.75, n=4)
    return G


# ───────────────────────────── 4 · 0:42–0:44 · «Learn it.» ─────────────────────────────
def part_learn():
    t, m = T['learn'], T['mech']
    b = 'main'
    boom_hit(b, t, 1.0, 38, crash=1.0, brass=[50, 57, 62, 65], name='«Learn it.»')
    note(b, t, 'contrabass', 26, 0.3, dur=1.0, a=0.01, r=1.0, hall=0.5, cave=0.5)
    for k, mm in enumerate([50, 57, 62, 65]):
        note(b, t, 'choir_aahs', mm, 0.09, dur=0.6, a=0.02, r=1.2, hall=0.9, pan=(k - 1.5) * 0.3)
    # o respiro; e a volta, puxada pelo prato ao contrário e dois taikos
    swell(b, m, 0.32, m=62, rate=1.1)
    note(b, m - 0.28, 'taiko_drum', 45, 0.35, hall=0.2)
    note(b, m - 0.14, 'taiko_drum', 47, 0.45, hall=0.2)


# ───────────────────────────── 5 · 0:44–0:56 · os MECANISMOS ─────────────────────────────
# o som de cada mecanismo (do jogo), por baixo da música: (atraso no plano ou nome do acontecimento, arquivo, volume, velocidade)
MECH_SFX = {
    'porta': [(0.0, 'door_open', 0.5, 1.0)],
    'prato': [(0.0, 'pan_move', 0.45, 1.0), ('prato_bate', 'pan_stop', 0.6, 1.0)],
    'corrente': [(0.0, 'chain_run', 0.45, 1.05)],
    'ponte_levadica': [(0.0, 'c2_chain_far', 0.35, 1.1), ('ponte_bate', 'weight_down', 0.55, 1.0), ('ponte_bate', 'bridge_lock', 0.45, 1.0)],
    'grade': [(0.0, 'plate_rise', 0.5, 1.0)],
    'canaletas': [(0.0, 'ignite', 0.45, 1.0), (0.3, 'ignite_small', 0.35, 1.05)],
    'frase_pega_fogo': [(0.0, 'face_fire', 0.35, 1.0), ('fogo_pega', 'ignite', 0.45, 1.0)],
    'glifo_de_perto': [(0.0, 'crackle', 0.35, 1.0)],
    'laje_sobe': [(0.0, 'rise', 0.45, 1.1)],
    'vento_fagulhas': [(0.0, 'crackle', 0.3, 1.1)],
    'brasa': [(0.0, 'fire', 0.3, 1.0)],
    'linha_acesa': [(0.0, 'ignite_small', 0.4, 1.0), (0.12, 'face_fire', 0.3, 1.05)],
}


def part_mech():
    t0, t1 = T['mech'], T['deeper']
    cuts = [c for c in CUTS['mech'] if t0 - 0.05 <= c < t1 - 0.3]
    d = float(np.median(np.diff(cuts))) if len(cuts) > 1 else 1.0
    q = d / max(1, round(d / 0.5))  # (cortes de 1 s: duas batidas de 0,5 s)
    G = Grid(t0, t1, cuts, q)
    # cada corte, um acorde e um golpe; as notas de cima cantam o tema (lá-ré-mi-FÁ-mi-ré) e depois sobem até o lá agudo, o ápice do meio
    PLAN = [('Dm', 69), ('Bb', 74), ('C', 76), ('Dm', 77), ('A', 76), ('Gm', 74),
            ('Bb', 74), ('C', 76), ('Dm', 77), ('Bb', 77), ('Gm', 79), ('A', 81)]
    while len(PLAN) < len(cuts):
        PLAN.insert(-2, PLAN[-4])
    PLAN = PLAN[: len(cuts) - 3] + PLAN[-3:] if len(cuts) < len(PLAN) else PLAN
    seg_b = [G.B[G.T.index(round(c, 4))] if round(c, 4) in G.T else 0 for c in cuts] + [G.n]

    def chord_at(beat):
        for i in range(len(cuts)):
            if beat < seg_b[i + 1] - 1e-6:
                return PLAN[i][0]
        return PLAN[len(cuts) - 1][0]

    b = 'main'
    ostinato(b, G, 0, G.n, chord_at, vol=1.1, piano=True, high=1.1)
    for i, c in enumerate(cuts):
        ch, top = PLAN[i]
        nxt = cuts[i + 1] if i + 1 < len(cuts) else t1
        bass, voices, tim = CH[ch]
        u = i / max(1, len(cuts) - 1)
        strong = i % 2 == 0
        boom_hit(b, c, (0.72 if strong else 0.6) + 0.25 * u, bass if bass >= 33 else bass + 12,
                 crash=(0.8 if i in (0, len(cuts) - 1) else (0.4 if strong else 0.15)), brass=[bass + 12] + voices, cave_k=0.45, iron=0.4,
                 name=f'mecanismo {i + 1} ({MECH_NAMES[i] if i < len(MECH_NAMES) else "?"})')
        # o tema: a nota de cima nas trompas, no trompete e nas cordas, até o próximo corte; o acorde nas cordas, no coro e nas trompas
        dd = nxt - c - 0.05
        note(b, c - 0.015, 'french_horn', top - 12, 0.36 + 0.12 * u, dur=dd, a=0.03, r=0.22, hall=0.55)
        note(b, c - 0.015, 'trumpet', top, 0.06 + 0.1 * u, dur=dd, a=0.03, r=0.22, hall=0.55, pan=0.1)
        note(b, c - 0.03, 'string_ensemble_1', top, 0.14 + 0.06 * u, dur=dd, a=0.04, r=0.25, hall=0.6, pan=-0.1)
        pads(b, c, nxt, ch, 0.55 + 0.35 * u, choir=0.5 + 0.6 * u, a=0.04, r=0.22, brass=0.5 + 0.5 * u)
        # entre os golpes, o taiko médio na batida fraca (e, na 2ª metade, a colcheia antes do próximo corte)
        lb = G.beat_len(seg_b[i + 1] - 1)
        note(b, nxt - lb, 'taiko_drum', 45, 0.3 + 0.15 * u, hall=0.2, cave=0.15, pan=0.2)
        if u > 0.45:
            note(b, nxt - lb / 2, 'taiko_drum', 47, 0.3 + 0.2 * u, hall=0.2, cave=0.15, pan=-0.2)
        # o som do mecanismo
        nm = MECH_NAMES[i] if i < len(MECH_NAMES) else ''
        for d0, f, v, rate in MECH_SFX.get(nm, []):
            ts = MECH_EVENTS.get(d0) if isinstance(d0, str) else c + d0
            if ts is None or ts >= nxt - 0.1:
                continue
            y = resamp(sfx(f), rate)[: int((nxt - ts) * SR)].copy()
            y[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
            put('sfx', ts, y, v, 0.0, 0.25, 0.1)
    # o último corte: o rufo e o prato até «Go deeper.», onde tudo cai
    roll(b, cuts[-1] + 0.1, t1 - 0.02, 45, 0.2, 0.6, step=0.058)
    swell(b, t1, 0.4, m=60)
    taiko_fill(b, t1 - 0.5, t1, 0.45, 0.7, n=4)
    return G


# ───────────────────────────── 6 · 0:56–0:58 · «Go deeper.» ─────────────────────────────
def part_deeper():
    t, d = T['deeper'], T['deep']
    b = 'deeper'  # (um canal à parte: a música de antes é cortada em 0:56 com a sala junto)
    HITS.append((t, '«Go deeper.»'))
    # quase silêncio: um grave só (o tímpano, o contrabaixo e a tuba no ré mais fundo, o tambor de tronco ao longe), na sala grande
    note(b, t, 'timpani', 38, 0.4, hall=0.2, cave=0.6)
    put(b, t, lowpass(resamp(sfx('boom'), 0.6), 500), 0.8, 0.0, 0.0, 0.7)
    note(b, t + 0.02, 'contrabass', 26, 0.3, dur=d - t - 0.35, a=0.12, r=0.5, hall=0.3, cave=0.4, lp=500)
    note(b, t + 0.02, 'tuba', 26, 0.22, dur=d - t - 0.35, a=0.2, r=0.5, hall=0.3, cave=0.3, lp=450)
    swell(b, d, 0.26, m=55, rate=0.9)
    note(b, d - 0.22, 'taiko_drum', 40, 0.3, hall=0.2, cave=0.2)
    note(b, d - 0.11, 'taiko_drum', 43, 0.4, hall=0.2, cave=0.2)


# ───────────────────────────── 7 · 0:58–1:14 · MAIS FUNDO ─────────────────────────────
def part_deep():
    t0, t1 = T['deep'], T['climax']
    cuts = CUTS['deep']
    d = float(np.median(np.diff(cuts))) if len(cuts) > 1 else 3.2
    G = Grid(t0, t1, cuts, d / max(1, round(d / 0.53)))  # (cortes de 3,2 s: seis batidas; o compasso vira ternário, mais largo)
    # dois acordes por plano; o tema GRANDE, uma nota por acorde: lá-ré-mi-FÁ-mi-ré e depois fá-sol-lá, o lá que a cátedra pega
    PROG = [('Dm', 57), ('Bb', 62), ('C', 64), ('Dm', 65), ('A', 64), ('Gm', 62), ('Bb', 65), ('C', 67), ('Dm', 69), ('A', 69)]
    span = G.n / len(PROG)

    def chord_at(beat):
        return PROG[min(len(PROG) - 1, int(beat / span + 1e-6))][0]

    b = 'main'
    ostinato(b, G, 0, G.n, chord_at, vol=1.1, piano=True, high=0.9, accents=(0, 3), cycle=6)
    for i, (ch, mel) in enumerate(PROG):
        s, e = G.t(round(i * span)), G.t(round((i + 1) * span))
        u = i / (len(PROG) - 1)
        bass, voices, tim = CH[ch]
        pads(b, s, e + 0.05, ch, 0.7 + 0.3 * u, choir=0.9 + 0.5 * u, a=0.08, r=0.3, brass=0.8 + 0.3 * u)
        dd = e - s - 0.05
        note(b, s - 0.015, 'french_horn', mel, 0.46 + 0.12 * u, dur=dd, a=0.05, r=0.3, hall=0.6, pan=-0.1)
        note(b, s - 0.015, 'french_horn', mel - 12 if mel - 12 >= 45 else mel, 0.26, dur=dd, a=0.05, r=0.3, hall=0.6, pan=0.1)
        note(b, s - 0.015, 'trombone', mel - 12, 0.3 + 0.1 * u, dur=dd, a=0.05, r=0.3, hall=0.5)
        note(b, s - 0.015, 'tuba', bass if bass >= 26 else bass + 12, 0.26 + 0.08 * u, dur=dd, a=0.05, r=0.3, hall=0.4)
        note(b, s - 0.04, 'choir_aahs', mel, 0.18 + 0.08 * u, dur=dd, a=0.1, r=0.4, hall=0.8, pan=0.15)
        note(b, s - 0.03, 'string_ensemble_1', mel + 12, 0.12 + 0.07 * u, dur=dd, a=0.08, r=0.35, hall=0.6, pan=-0.2)
        if u > 0.4:
            note(b, s - 0.015, 'trumpet', mel + 12, 0.05 + 0.07 * u, dur=dd, a=0.06, r=0.3, hall=0.6, pan=0.2)
        cut = any(abs(s - c) < 0.05 for c in cuts)
        boom_hit(b, s, (0.85 if cut else 0.6) + 0.2 * u, bass if bass >= 33 else bass + 12, crash=(0.7 if cut else 0), cave_k=0.7,
                 name=f'fundo {i + 1} ({ch}{", corte" if cut else ""})', piano=cut)
    # o ternário: taiko grave no 1 e no 4 (o 1 já é o golpe), médio no 3 e no 6; semicolcheias agudas da metade em diante
    for k in range(G.n):
        t = G.t(k)
        u = k / G.n
        if k % 3 == 0 and k % 6 != 0:
            note(b, hum(t, 0.003), 'taiko_drum', 36, 0.42 + 0.2 * u, hall=0.2, cave=0.3, pan=0.1)
        if k % 3 == 2:
            note(b, hum(t, 0.003), 'taiko_drum', 45, 0.25 + 0.15 * u, hall=0.2, pan=-0.2)
        if u > 0.5:
            note(b, hum(G.t(k + 0.5), 0.003), 'taiko_drum', 50, 0.12 + 0.2 * u, hall=0.2, pan=0.25)
    roll(b, G.t(G.n - 3), t1 - 0.02, 45, 0.2, 0.65, step=0.058)
    swell(b, t1, 0.45, m=60)
    swell(b, t1, 0.3, m=55, rate=0.85, pan=0.2)
    taiko_fill(b, G.t(G.n - 1), t1, 0.4, 0.75, n=6)
    return G


# ───────────────────────────── 8 · 1:14–1:27 · o CLÍMAX, até o corte seco ─────────────────────────────
def part_climax():
    t0, t1 = T['climax'], T['cut']
    G = Grid(t0, t1, [T['chair']], 0.5)
    PROG = [('Dm', 4), ('C', 4), ('Bb', 4), ('A', 4), ('Dm', 2), ('Bb', 2), ('Gm', 2), ('A', 4)]  # (o baixo que desce: ré, dó, si bemol, lá)
    tot = sum(d for _, d in PROG)
    sc = G.n / tot
    starts, acc = [], 0
    for ch, d in PROG:
        starts.append(acc * sc)
        acc += d

    def chord_at(beat):
        return PROG[max(k for k, s0 in enumerate(starts) if s0 <= beat + 1e-6)][0]

    b = 'main'
    ostinato(b, G, 0, G.n, chord_at, vol=1.2, piano=True, high=1.3)
    for i, (ch, d) in enumerate(PROG):
        s = G.t(starts[i])
        e = G.t(starts[i + 1]) if i + 1 < len(PROG) else t1
        u = i / (len(PROG) - 1)
        bass, voices, tim = CH[ch]
        pads(b, s, e + 0.05, ch, 1.0 + 0.4 * u, choir=1.3 + 0.5 * u, a=0.05, r=0.15, brass=1.1 + 0.4 * u)
        pads(b, s, e + 0.05, ch, 0.5 + 0.35 * u, a=0.06, r=0.15, octave=12)
        boom_hit(b, s, 0.9 + 0.2 * u, bass if bass >= 33 else bass + 12, crash=(1.0 if i in (0, 3, 4) else 0.4), brass=[bass + 12] + voices,
                 cave_k=0.6, name=f'clímax {i + 1} ({ch})')
    # o tema no alto (cordas, trompete) e embaixo (trompas, trombones, coro); no fim sobe até o lá e segura até o corte
    TH = [(69, 0, 2), (74, 2, 2), (76, 4, 4), (77, 8, 3), (76, 11, 1), (74, 12, 2), (73, 14, 2), (74, 16, 2), (77, 18, 2), (79, 20, 2), (81, 22, 4)]
    TH = [(m, s0 * sc, dd * sc) for m, s0, dd in TH]
    melody(b, G, TH, [('string_ensemble_1', 0, 0.2), ('trumpet', 0, 0.16), ('french_horn', -12, 0.48), ('trombone', -24, 0.28),
                      ('choir_aahs', -12, 0.18)])
    for k in range(G.n):
        t = G.t(k)
        u = k / G.n
        note(b, hum(t, 0.002), 'taiko_drum', 33 if k % 2 == 0 else 38, 0.5 + 0.25 * u, hall=0.2, cave=0.3)
        note(b, hum(G.t(k + 0.5), 0.003), 'taiko_drum', 45, 0.28 + 0.2 * u, hall=0.2, pan=0.2)
        if u > 0.3:
            note(b, hum(G.t(k + 0.25), 0.003), 'taiko_drum', 50, 0.14 + 0.2 * u, hall=0.2, pan=-0.25)
            note(b, hum(G.t(k + 0.75), 0.003), 'taiko_drum', 50, 0.14 + 0.2 * u, hall=0.2, pan=0.25)
    # o fim: o rufo dos tímpanos e os pratos crescendo; os taikos em semicolcheias; tudo para no corte
    roll(b, G.t(G.n - 8), t1 - 0.01, 45, 0.15, 0.8, step=0.055)
    roll(b, G.t(G.n - 4), t1 - 0.01, 38, 0.15, 0.65, step=0.061)
    taiko_fill(b, G.t(G.n - 2), t1, 0.4, 0.9, n=16)
    swell(b, t1, 0.55, m=60)
    swell(b, t1, 0.4, m=55, rate=0.8, pan=-0.25)
    swell(b, t1, 0.32, m=64, pan=0.25)
    # a casa se desfazendo (a pedra se acomoda, arrasta e cai), por baixo
    put('sfx', t0 + 0.1, sfx('settle'), 0.35, -0.3, 0.3, 0.3)
    put('sfx', t0 + 0.6, resamp(sfx('heavy_drag'), 0.85), 0.3, 0.3, 0.3, 0.3)
    put('sfx', t0 + 2.4, resamp(sfx('stone_fall'), 0.9), 0.35, -0.2, 0.3, 0.3)
    put('sfx', t0 + 4.3, sfx('settle'), 0.3, 0.3, 0.3, 0.3)
    # o losango talhando a linha: o cinzel (pedra em pedra, curto e agudo) em colcheias, a última batida no fim da linha
    ts = [G.t(k / 2) for k in range(G.n * 2) if T['chisel'] - 0.01 <= G.t(k / 2) < T['chisel_end'] - 0.15] + [T['chisel_end']]
    for i, t in enumerate(ts):
        y = resamp(sfx('stone_fall')[int(1.0 * SR): int(1.13 * SR)], 1.65 + 0.06 * (i % 3)).copy()
        y[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
        put('sfx', t, highpass(y, 400), 0.5 if i < len(ts) - 1 else 0.7, 0.12 * ((i % 3) - 1), 0.3, 0.0)
    return G


# ───────────────────────────── 9 · 1:27,05 · o logo ─────────────────────────────
def part_logo():
    t, end = T['logo'], T['len']
    b = 'logo'
    HITS.append((t, 'logo'))
    note(b, t, 'taiko_drum', 30, 0.95, hall=0.2, cave=0.6)
    note(b, t, 'timpani', 38, 0.8, hall=0.3, cave=0.5)
    put(b, t, lowpass(resamp(sfx('boom'), 0.7), 1000), 0.9, 0.0, 0.1, 0.6)
    put(b, t, resamp(sfx('land'), 0.6), 0.8, 0.0, 0.2, 0.5)
    note(b, t, 'acoustic_grand_piano', 26, 0.55, hall=0.3, cave=0.5)
    note(b, t, 'acoustic_grand_piano', 38, 0.35, hall=0.3, cave=0.4)
    # a nota longa e baixa: o ré (contrabaixo, violoncelo, a trompa grave e o coro, de longe), até o logo sumir
    L = T['logo_out'] - t
    note(b, t, 'contrabass', 26, 0.35, dur=L - 1.2, a=0.02, r=1.6, hall=0.4, cave=0.3)
    note(b, t, 'contrabass', 38, 0.22, dur=L - 1.2, a=0.05, r=1.6, hall=0.4, cave=0.3)
    note(b, t + 0.05, 'cello', 50, 0.12, dur=L - 1.3, a=0.4, r=1.6, hall=0.6)
    note(b, t + 0.1, 'french_horn', 50, 0.14, dur=L - 1.4, a=0.6, r=1.6, hall=0.7, pan=-0.1)
    note(b, t + 0.3, 'choir_aahs', 50, 0.05, dur=L - 1.6, a=1.0, r=1.6, hall=0.9, pan=0.15)


# ───────────────────────────── a reverberação (processamento: ruído que decai, como a do jogo) ─────────────────────────────
def make_ir(rt_lo, rt_mid, rt_hi, length, pre=0.012, er=True):
    n = int(length * SR)
    t = np.arange(n) / SR
    ir = np.zeros((2, n))
    for c in range(2):
        w = rng.standard_normal(n)
        W = np.fft.rfft(w)
        f = np.fft.rfftfreq(n, 1 / SR)
        lo = W * (f < 300)
        mid = W * ((f >= 300) & (f < 3500))
        hi = W * (f >= 3500)
        out = np.zeros(n)
        for band, rt in ((lo, rt_lo), (mid, rt_mid), (hi, rt_hi)):
            out += np.fft.irfft(band, n) * np.exp(-6.91 * t / rt)
        out *= np.clip(t / 0.03, 0, 1)  # (a cauda cresce nos primeiros 30 ms)
        if er:  # as primeiras reflexões da pedra
            for d, g in [(0.011, 0.5), (0.019, 0.38), (0.027, 0.3), (0.041, 0.24), (0.053, 0.2), (0.071, 0.14)]:
                k = int((d + 0.003 * c * (1 if c else -1) + rng.uniform(0, 0.002)) * SR)
                out[k] += g * (1 if rng.uniform() > 0.5 else -1) * 3
        ip = int(pre * SR)
        out = np.concatenate([np.zeros(ip), out[: n - ip]])
        ir[c] = out / np.sqrt(np.sum(out ** 2))
    return ir


def convolve(x, ir):
    nz = np.nonzero(np.any(x != 0, axis=0))[0]
    y = np.zeros_like(x)
    if len(nz) == 0:
        return y
    a, b = nz[0], nz[-1] + 1
    L = ir.shape[1]
    M = 1 << int(np.ceil(np.log2(b - a + L)))
    for c in range(2):
        r = np.fft.irfft(np.fft.rfft(x[c, a:b], M) * np.fft.rfft(ir[c], M))
        e = min(N, a + (b - a) + L)
        y[c, a:e] = r[: e - a]
    return y


# ───────────────────────────── montar ─────────────────────────────
print('notas e golpes...')
part_open()
part_hand()
GE = part_explore()
part_learn()
GM = part_mech()
part_deeper()
GD = part_deep()
GC = part_climax()
part_logo()

print('salas...')
IR_HALL = make_ir(2.9, 2.5, 1.3, 3.6)
IR_CAVE = make_ir(5.2, 4.2, 1.8, 6.0, pre=0.025)
tt = np.arange(N) / SR


def gate(a, b, fin=0.004, fout=0.012):
    """1 entre a e b (entra em `fin`, sai em `fout`), 0 fora"""
    return np.clip((tt - a) / fin + 1, 0, 1) * np.clip(1 - (tt - b) / fout, 0, 1)


mix = np.zeros((2, N))
SUB = {}
for k, B in BUS.items():
    y = B.dry + 0.5 * convolve(B.hall, IR_HALL) + 0.55 * convolve(B.cave, IR_CAVE)
    SUB[k] = y
cutT, hitT = T['cut'], T['impact']
# os cortes: o que veio antes do impacto some com ele (a sala junto); o impacto é seco (cai em ~0,7 s, a sala bem baixa até ~2 s);
# tudo o que é música some no corte de 1:27 (silêncio absoluto até o logo)
SUB['pre'] *= gate(-1, hitT - 0.004, fout=0.004)
SUB['impact'] *= np.where(tt < hitT, 0, np.interp(tt, [hitT, hitT + 0.25, hitT + 0.8, hitT + 2.2], [1, 0.55, 0.12, 0]))
SUB['main'] *= gate(hitT + 0.3, cutT - 0.006, fin=0.3, fout=0.006) * (1 - gate(T['deeper'] + 0.06, T['deep'] - 0.08, fin=0.06, fout=0.03))
SUB['deeper'] *= gate(T['deeper'] - 0.01, cutT - 0.006, fout=0.006)
SUB['sfx'] *= gate(0, cutT - 0.006, fout=0.006)
SUB['logo'] *= gate(T['logo'] - 0.001, T['len'], fin=0.001) * np.interp(tt, [0, T['len'] - 0.6, T['len']], [1, 1, 0])
# a forma da força (dB): a exploração começa por baixo e cresce, o fundo fica um pouco abaixo dos mecanismos, o clímax é o mais forte
DYN = [(0, 0), (T['explore'], 0.5), (T['learn'] - 1, 0), (T['mech'], -0.5), (T['deeper'], -0.3), (T['deep'], -1.2), (T['climax'] - 0.5, -0.5),
       (T['climax'], 0.0), (T['chair'], 0.4), (T['cut'], 1.2)]
SUB['main'] *= 10 ** (np.interp(tt, *zip(*DYN)) / 20)
GAIN = {'pre': 0.85, 'impact': 1.0, 'main': 1.0, 'deeper': 0.7, 'sfx': 0.8, 'logo': 1.05}
for k in SUB:
    mix += SUB[k] * GAIN[k]

# o subgrave abaixo de 30 Hz não soma nada que se ouça (só come a margem do limitador)
mix = np.stack([highpass(mix[c], 30, 4) for c in range(2)])

# o «quase silêncio» do respiro: nada de chiado no preto (o que ficar abaixo de −80 dB entre o corte e o logo é zero)
z = (tt >= cutT) & (tt < T['logo'])
mix[:, z] = 0.0

if args.conferir:
    SEC = [(0, T['well']), (T['well'], T['impact']), (T['impact'], T['explore']), (T['explore'], T['learn']), (T['learn'], T['mech']),
           (T['mech'], T['deeper']), (T['deeper'], T['deep']), (T['deep'], T['climax']), (T['climax'], T['cut']), (T['cut'], T['len'])]
    print('força seca por instrumento e trecho (dB RMS; entre parênteses, a parte abaixo de 120 Hz):')
    print(' ' * 22 + ''.join(f'{a:>6.0f}-{b:<5.0f}' for a, b in SEC))
    for k in sorted(GROUPS):
        g = GROUPS[k].astype(np.float64)
        lo = lowpass(g, 120, 4)
        row = ''
        for a, b in SEC:
            i, j = int(a * SR), int(b * SR)
            r = 10 * np.log10(np.mean(g[i:j] ** 2) + 1e-12)
            rl = 10 * np.log10(np.mean(lo[i:j] ** 2) + 1e-12)
            row += f'{r:6.0f}({rl:4.0f})' if r > -70 else ' ' * 12
        print(f'{k:22s}{row}')

    def db(x):
        return 20 * np.log10(np.max(np.abs(x)) + 1e-12)
    print('pico por segundo: ' + ' '.join(f'{i}:{db(mix[:, i * SR:(i + 1) * SR]):.0f}' for i in range(int(T['len']))))

# ───────────────────────────── masterização: −14 LUFS integrado, pico real ≤ −1 dBTP ─────────────────────────────
os.makedirs(OUT, exist_ok=True)
raw = os.path.join(OUT, 'mix_v2.f32')
(mix.T / max(1.0, np.abs(mix).max() / 4)).astype('<f4').tofile(raw)  # (em ponto flutuante: nada corta aqui)


def measure(src):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *src, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = r[r.rfind('Summary:'):]
    return float(s.split('I:')[1].split('LUFS')[0]), float(s.split('Peak:')[1].split('dBFS')[0]), float(s.split('LRA:')[1].split('LU')[0])


def decode_st(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.astype(np.float64).copy()


def write24(path, y):
    q = np.clip(np.round(y.T * 8388607), -8388608, 8388607).astype('<i4').reshape(-1)
    b = q.view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(b)


RAWIN = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw]
I0, TP0, _ = measure(RAWIN)
print(f'mistura: {I0:.1f} LUFS, pico real {TP0:.1f} dBTP')
wav = os.path.join(OUT, 'trailer_audio_v2.wav')
g = -14.0 - I0
for _ in range(8):
    # um compressor de barramento leve (cola a orquestra) e o limitador a 192 kHz (segura também os picos entre amostras)
    af = (f'volume={g:.2f}dB,acompressor=threshold=-14dB:ratio=2:attack=25:release=250:makeup=1:knee=6,'
          f'aresample=192000,alimiter=limit=0.82:attack=1.5:release=60:level=disabled:latency=1,aresample={SR}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *RAWIN, '-af', af, '-c:a', 'pcm_s24le', '-t', f"{T['len']:.3f}", wav], check=True)
    # o silêncio absoluto do corte (o reamostrador e o limitador espalham uns microssegundos) e o começo sem nada antes do baque
    y = decode_st(wav)
    y[:, round(T['cut'] * SR): round(T['logo'] * SR)] = 0
    y[:, : int(0.03 * SR)] *= np.linspace(0, 1, int(0.03 * SR))
    write24(wav, y)
    I, TP, LRA = measure(['-i', wav])
    print(f'  ganho {g:+.2f} dB → {I:.2f} LUFS, {TP:.2f} dBTP, LRA {LRA:.1f} LU')
    if abs(I + 14) < 0.08:
        break
    g += -14.0 - I
if args.conferir:  # quanto o compressor e o limitador tiraram, por trecho (a mistura antes × a saída)
    pre = np.fromfile(raw, '<f4').reshape(-1, 2).mean(1).astype(np.float64) * 10 ** (g / 20)
    post = decode_st(wav).mean(0)[: len(pre)]
    w = int(0.05 * SR)
    k = len(post) // w
    rp = np.sqrt(np.mean(pre[: k * w].reshape(k, w) ** 2, 1)) + 1e-9
    ro = np.sqrt(np.mean(post[: k * w].reshape(k, w) ** 2, 1)) + 1e-9
    gr = 20 * np.log10(ro / rp)
    print('redução (dB, o pior de cada segundo): ' + ' '.join(f'{i}:{gr[i * 20:(i + 1) * 20].min():.1f}' for i in range(int(T['len']))
                                                       if rp[i * 20:(i + 1) * 20].max() > 1e-4))
if not os.environ.get('TRAILER_KEEP_RAW'):
    os.remove(raw)
m4a = os.path.join(OUT, 'trailer_audio_v2.m4a')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '256k', '-ar', str(SR), m4a], check=True)
Im, TPm, _ = measure(['-i', m4a])
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
print(f'pronto: {wav} ({dur:.3f} s) e {m4a} ({Im:.2f} LUFS, {TPm:.2f} dBTP)')
json.dump({'tempos': T, 'cortes': CUTS, 'glifos': GLYPHS, 'golpes': sorted(HITS)}, open(os.path.join(OUT, 'trailer_audio_v2.json'), 'w'), indent=1,
          ensure_ascii=False)
if TP > -1.0 or TPm > -1.0:
    sys.exit('o pico real passou de -1 dBTP')
