#!/usr/bin/env python3
"""A TRILHA DO TRAILER de «Sentença», VERSÃO 3 (docs/TRAILER_ROTEIRO.md, seção «Áudio»).

Depois da v2 (tools/trailer_audio_v2.py, que continua reproduzível), o Pedro achou o som «épico até demais». A v3 é contida, no tom do jogo:
misteriosa, de pedra, um trailer de jogo de puzzle. Pulso discreto (pizzicato, piano, harpa), o tema do jogo (lá-ré-mi-FÁ-mi-ré) num
instrumento só, golpes leves nos cortes (tímpano baixo, o tambor de tronco ao longe, os sons reais dos mecanismos), o tema maior no fundo e
no clímax só com cordas e uma trompa; nada de coro forte, trombone, tuba, trompete ou prato de impacto. Tudo cresce até um auge moderado,
o corte seco em 1:27,000 e o baque do dado no logo.

O começo mudou com o vídeo: o baque grave no preto em 0:00, quase silêncio com um grave suave enquanto a mão pega o dado, uma nota de
celesta por glifo do balão, a harpa no quase-sorriso, e a frase leve no texto 1.

Só GRAVAÇÕES REAIS: as notas do FluidR3_GM (Frank Wen, CC BY 3.0; midi-js-soundfonts), cada uma na altura gravada, e os efeitos CC0 do
jogo (public/audio/sfx). A reverberação é processamento.

    python3 tools/trailer_audio_v3.py [--sync sync_v3.json] [--out PASTA] [--cache PASTA_DAS_NOTAS] [--conferir]
Saída: <PASTA>/trailer_audio_v3.wav (24 bits, 48 kHz, estéreo) e trailer_audio_v3.m4a; −16 LUFS integrado, pico real ≤ −1 dBTP.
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
ap.add_argument('--out', default=os.path.join(HERE, 'trailer', 'out', 'audio_v3'))
ap.add_argument('--sync', default=None, help='JSON {"nome": segundos} da montagem (os tempos dele mandam)')
ap.add_argument('--cache', default=None, help='onde ficam as notas baixadas do FluidR3_GM (padrão: <out>/sf)')
ap.add_argument('--conferir', action='store_true', help='mostra a força por segundo e a posição de cada golpe')
args = ap.parse_args()
OUT = args.out
CACHE = args.cache or os.path.join(OUT, 'sf')
os.makedirs(CACHE, exist_ok=True)
rng = np.random.default_rng(20261212)  # (a humanização, a reverberação: sempre a mesma faixa)

# ───────────────────────────── A LINHA DO TEMPO ─────────────────────────────
# os padrões são os de tools/trailer/v2/montar3.sh (13/12); o sync_v3.json (--sync) manda em tudo
T = dict(
    len=91.0,
    open=0.0,        # o baque grave no preto
    scene=4.0,       # o dado no chão (a imagem entra)
    pick=7.63,       # o dado sobe para a mão
    smile=12.85,     # o quase-sorriso do dado
    text1=15.0,      # texto 1
    text1_out=20.0,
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
    mech=[44.0 + 1.1 * k for k in range(9)] + [44.0 + 8.8 + 3.2 / 3 * k for k in range(1, 3)],  # (montar3.sh: 8 × 33 e 3 × 32 quadros)
    deep=[58.0, 61.2, 64.4, 67.6, 70.8],
)
GLYPHS = [10.2, 11.4, 12.6]
MECH_NAMES = ['porta', 'prato', 'corrente', 'ponte_levadica', 'grade', 'canaletas', 'frase_pega_fogo', 'glifo_de_perto', 'laje_sobe',
              'vento_fagulhas', 'brasa', 'linha_acesa']
MECH_EVENTS = {'prato_bate': 45.5, 'ponte_bate': 47.4, 'fogo_pega': 50.2}

# o nome no sync → o nome aqui
SYNC_KEYS = {'fim': 'len', 'preto_baque': 'open', 'preto_inicio': 'open', 'baque_inicio': 'open', 'dado_quase_sorriso': 'smile', 'texto1_entra': 'text1',
             'texto1_sai': 'text1_out', 'texto2_entra': 'learn', 'texto3_entra': 'deeper', 'climax_casa_se_desfaz': 'climax',
             'catedra_corte': 'chair', 'catedra_cinzel_inicio': 'chisel', 'catedra_cinzel_fim': 'chisel_end', 'corte_seco_1_27': 'cut',
             'logo_baque': 'logo', 'logo_some': 'logo_out'}
SCENE_KEYS = ['pegar_corte_entra', 'dado_chao', 'dado_no_chao', 'dado_corte', 'pega_corte', 'cena_dado']  # (o 1º que existir)
PICK_KEYS = ['pegar_mao_fecha_no_dado', 'dado_sobe_mao', 'dado_na_mao', 'mao_pega_dado', 'pega_dado', 'dado_pega', 'pegar_dado', 'mao_pega']  # (o 1º que existir)


def load_sync(path):
    S = {k: float(v) for k, v in json.load(open(path)).items() if isinstance(v, (int, float))}
    print('sync:', path)
    for k, v in S.items():
        if k in SYNC_KEYS:
            T[SYNC_KEYS[k]] = v
    for keys, nm in ((SCENE_KEYS, 'scene'), (PICK_KEYS, 'pick')):
        for k in keys:
            if k in S:
                T[nm] = S[k]
                break
    ex = sorted(v for k, v in S.items() if k.startswith('exploracao_'))
    if ex:
        CUTS['explore'], T['explore'] = ex, ex[0]
    fd = sorted(v for k, v in S.items() if k.startswith('fundo_'))
    if fd:
        CUTS['deep'], T['deep'] = fd, fd[0]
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


# ───────────────────────────── golpes leves ─────────────────────────────
def soft_hit(bus, t, size=1.0, root=38, tronco=0.7, taiko=0.0, piano=0.0, name=None, cave_k=1.0):
    """o golpe contido: tímpano baixo e o tambor de tronco ao longe (e, às vezes, um taiko seco ou o piano grave)"""
    if name:
        HITS.append((t, name))
    tim = root if 33 <= root <= 50 else (root + 12 if root < 33 else root - 12)
    note(bus, t, 'timpani', tim, 0.6 * size, hall=0.35, cave=0.35 * cave_k, r=0.4)
    if tronco:
        put(bus, t, lowpass(resamp(sfx('boom'), 0.75), 800), tronco * size, 0.0, 0.15, 0.45 * cave_k)
    if taiko:  # (seco: quase sem sala)
        note(bus, t, 'taiko_drum', 36, taiko * size, hall=0.08, cave=0.0)
    if piano:
        note(bus, t, 'acoustic_grand_piano', root - 12 if root - 12 >= 24 else root, piano * size, hall=0.3, cave=0.3 * cave_k)
        note(bus, t, 'acoustic_grand_piano', root, piano * 0.6 * size, hall=0.3, cave=0.2 * cave_k)


# ───────────────────────────── 1 · o começo: o baque, a mão pega o dado, o dado fala, o texto 1 ─────────────────────────────
def part_open():
    t0, pick, ex = T['open'], T['pick'], T['explore']
    b = 'main'
    # o baque grave no preto, com a cauda da sala de pedra (o piano grave, o tímpano, o tambor de tronco e um taiko grave, sem metais)
    HITS.append((t0, 'abertura'))
    note(b, t0, 'taiko_drum', 30, 0.75, hall=0.2, cave=0.7)
    note(b, t0, 'timpani', 38, 0.7, hall=0.3, cave=0.6)
    note(b, t0, 'acoustic_grand_piano', 26, 0.55, hall=0.3, cave=0.6)
    note(b, t0, 'acoustic_grand_piano', 38, 0.3, hall=0.3, cave=0.5)
    put(b, t0, lowpass(resamp(sfx('boom'), 0.7), 900), 0.9, 0.0, 0.1, 0.7)
    note(b, t0 + 0.02, 'contrabass', 26, 0.22, dur=2.4, a=0.3, r=1.6, hall=0.3, cave=0.4, lp=400)
    # o grave suave enquanto a mão pega o dado (o ré do contrabaixo e do violoncelo, abafados, e as cordas quase sem som)
    g0 = max(t0 + 1.5, T['scene'] - 0.4)
    g1 = T['text1'] + 0.3
    note(b, g0, 'contrabass', 38, 0.13, dur=g1 - g0, a=2.0, r=1.2, hall=0.4, lp=500)
    note(b, g0 + 0.6, 'cello', 50, 0.07, dur=g1 - g0 - 0.6, a=2.5, r=1.2, hall=0.5, lp=900)
    note(b, g0 + 1.5, 'string_ensemble_1', 57, 0.025, dur=g1 - g0 - 1.5, a=3.0, r=1.2, hall=0.7, pan=-0.25)
    # o dado sobe para a mão: só um toque grave e macio da harpa
    note(b, pick, 'orchestral_harp', 38, 0.12, hall=0.6, pan=-0.1)
    note(b, pick + 0.08, 'orchestral_harp', 50, 0.08, hall=0.6, pan=0.05)
    # o dado fala: cada glifo do balão, uma nota da celesta com a harpa embaixo (subindo, como a escrita do jogo); no quase-sorriso, a harpa
    # assenta em ré menor
    for i, t in enumerate(GLYPHS):
        m = [74, 76, 81, 84][min(i, 3)]
        note(b, t, 'celesta', m, 0.2, hall=0.6, pan=-0.2 + 0.2 * i)
        note(b, t + 0.01, 'orchestral_harp', m - 12, 0.13, hall=0.55, pan=-0.2 + 0.2 * i)
    for k, m in enumerate([50, 57, 62, 65, 69]):
        note(b, T['smile'] + 0.04 + k * 0.085, 'orchestral_harp', m, 0.15 - 0.01 * k, hall=0.65, pan=-0.3 + k * 0.13)
    # o texto 1: o começo do tema na celesta, devagar, com a harpa em ré menor e em si bemol, e o chão de cordas bem baixo
    s0 = T['text1'] + 0.7
    q = 0.6
    t1 = max(T['text1_out'], s0 + 3.5)
    note(b, T['text1'], 'contrabass', 38, 0.1, dur=ex - T['text1'] - 0.4, a=1.5, r=0.6, hall=0.4, lp=600)
    note(b, T['text1'] + 0.3, 'string_ensemble_1', 57, 0.03, dur=ex - T['text1'] - 0.8, a=2.0, r=0.6, hall=0.7, pan=-0.2)
    note(b, T['text1'] + 0.5, 'string_ensemble_1', 62, 0.025, dur=ex - T['text1'] - 1.0, a=2.0, r=0.6, hall=0.7, pan=0.2)
    for m, d in [(69, 0), (74, 1), (76, 2), (77, 3)]:
        note(b, s0 + d * q, 'celesta', m, 0.22, hall=0.6, pan=0.1)
    note(b, s0, 'orchestral_harp', 50, 0.22, hall=0.55, pan=-0.2)
    note(b, s0 + 0.12, 'orchestral_harp', 57, 0.19, hall=0.55, pan=-0.1)
    note(b, s0 + 0.24, 'orchestral_harp', 62, 0.17, hall=0.55)
    note(b, s0 + 3 * q, 'orchestral_harp', 46, 0.19, hall=0.55, pan=-0.2)
    note(b, s0 + 3 * q + 0.1, 'orchestral_harp', 58, 0.17, hall=0.55, pan=-0.15)
    if ex - t1 > 1.5:  # (se sobra tempo até a exploração: a resposta, mi-ré, e a harpa em lá)
        note(b, t1 + 0.1, 'celesta', 76, 0.17, hall=0.6, pan=0.15)
        note(b, t1 + 0.1 + q, 'celesta', 74, 0.17, hall=0.6, pan=0.15)
        note(b, t1 + 0.1, 'orchestral_harp', 45, 0.17, hall=0.55, pan=-0.2)
        note(b, t1 + 0.22, 'orchestral_harp', 57, 0.15, hall=0.55, pan=-0.1)
        note(b, t1 + 0.34, 'orchestral_harp', 61, 0.14, hall=0.55)
    # a chegada da exploração: o pizzicato entra de mansinho no último compasso
    q2 = (CUTS['explore'][1] - CUTS['explore'][0]) / 4 if len(CUTS['explore']) > 1 else 0.55
    for k in range(4):
        note(b, ex - q2 * 2 + k * q2 / 2, 'pizzicato_strings', 50, 0.08 + 0.03 * k, hall=0.35, pan=0.15 if k % 2 else -0.15)


# ───────────────────────────── o PULSO (pizzicato, contrabaixo curto, piano e harpa) ─────────────────────────────
def pulse(b, G, b0, b1, chord_at, vol=1.0, piano=0.0, cello=0.0, high=0.0, accents=(0, 3, 6), cycle=8):
    ACC = set(accents)
    for k in range(int(b0 * 2), int(b1 * 2)):
        beat = k / 2
        t = G.t(beat)
        e8 = G.beat_len(beat) / 2
        bass, voices, _ = CH[chord_at(beat)]
        acc = (k % cycle) in ACC
        v = (1.0 if acc else 0.6) * vol
        root2 = bass + 12 if bass + 12 <= 50 else bass
        note(b, hum(t, 0.003), 'pizzicato_strings', root2 + (7 if k % cycle == cycle - 2 else 0), 0.2 * v, hall=0.35, pan=-0.2 if k % 2 else 0.2)
        if acc:
            note(b, hum(t, 0.003), 'contrabass', bass, 0.13 * vol, dur=e8 * 1.2, a=0.008, r=0.15, hall=0.3, early=0.01)
        if cello:
            note(b, hum(t), 'cello', root2, 0.14 * v * cello, dur=e8 * 0.7, a=0.008, r=0.08, hall=0.3, early=0.012)
        if piano and acc:
            # o piano: uma nota do acorde por acento, subindo (ré, lá, ré... ), leve
            m = [root2 + 12, voices[1], voices[2]][(k // cycle + list(sorted(ACC)).index(k % cycle)) % 3]
            note(b, hum(t, 0.002), 'acoustic_grand_piano', m, 0.14 * piano, hall=0.45, pan=0.15)
        if high:
            pat = [voices[1] + 12, voices[2] + 12, voices[0] + 12, voices[2] + 12]
            note(b, hum(t), 'string_ensemble_1', pat[k % 4], 0.06 * v * high, dur=e8 * 0.7, a=0.01, r=0.12, hall=0.5,
                 pan=0.25 if k % 2 else -0.25, early=0.02)


def harp_arp(b, t, ch, vol=0.14, up=True, step=0.09):
    bass, voices, _ = CH[ch]
    ms = [bass + 12 if bass + 12 >= 45 else bass + 24] + voices + [voices[0] + 12]
    for k, m in enumerate(ms if up else ms[::-1]):
        note(b, t + k * step, 'orchestral_harp', m, vol * (1 - 0.06 * k), hall=0.6, pan=-0.3 + 0.15 * k)


def pads(b, t0, t1, ch, vol, a=0.3, r=0.6, octave=0, horn=0.0):
    bass, voices, _ = CH[ch]
    for k, m in enumerate(voices):
        note(b, t0, 'string_ensemble_1', m + octave, 0.1 * vol, dur=t1 - t0, a=a, r=r, hall=0.65, pan=(k - 1) * 0.35, early=0.03)
    if horn:
        note(b, t0, 'french_horn', voices[0] - 12 if voices[0] - 12 >= 45 else voices[0], 0.08 * horn, dur=t1 - t0, a=a, r=r, hall=0.65, pan=-0.2)
    note(b, t0, 'contrabass', bass, 0.12 * vol, dur=t1 - t0, a=0.08, r=r, hall=0.35)


def melody(b, G, notes, inst_vol, beat0=0.0, r=0.4):
    """notes: (midi, batida de início, batidas); inst_vol: [(instrumento, transposição, volume)]"""
    for m, s0, d in notes:
        t = G.t(beat0 + s0)
        dur = G.t(beat0 + s0 + d) - t - 0.04
        for inst, tr, v in inst_vol:
            a = 0.08 if inst == 'french_horn' else 0.12
            note(b, t, inst, m + tr, v, dur=dur, a=a, r=r, hall=0.65, early=0.03 if 'string' in inst or inst == 'cello' else 0.015)


THEME4 = [(57, 0, 2), (62, 2, 2), (64, 4, 4), (65, 8, 3), (64, 11, 1), (62, 12, 2), (61, 14, 2)]  # sobre Dm | C | Bb | A


# ───────────────────────────── 2 · a EXPLORAÇÃO ─────────────────────────────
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
    # o pulso: só o pizzicato e o contrabaixo no 1º acorde; o piano a partir do 2º; o violoncelo curto da metade em diante
    pulse(b, G, 0, span, chord_at, vol=0.9)
    pulse(b, G, span, 4 * span, chord_at, vol=0.95, piano=0.9)
    pulse(b, G, 4 * span, 8 * span, chord_at, vol=0.95, piano=0.9, cello=0.7)
    pulse(b, G, 8 * span, nb, chord_at, vol=1.05, piano=1.0, cello=0.9, high=0.6)
    for i, ch in enumerate(PROG):
        s0, e = G.t(round(i * span)), G.t(round((i + 1) * span))
        pads(b, s0, e + 0.05, ch, 0.36 + 0.03 * i, a=0.4, r=0.4)
        if i % 2 == 0 or i >= 8:
            harp_arp(b, s0 + 0.02, ch, 0.1 + 0.005 * i)
    # um golpe leve em cada corte (o tímpano e, a partir da metade, o tambor de tronco); o 1º com o piano grave
    for j, c in enumerate(cuts):
        if t0 - 0.05 <= c < t1 - 0.2:
            ch = chord_at(G.B[G.T.index(round(c, 4))] if round(c, 4) in G.T else 0)
            soft_hit(b, c, 0.45 + 0.03 * j, CH[ch][0] if CH[ch][0] >= 33 else CH[ch][0] + 12, tronco=(0.35 if j >= 4 or j == 0 else 0),
                     piano=(0.35 if j == 0 else 0), name=f'exploração {j + 1}')
    # o TEMA num instrumento só: o violoncelo, do 5º ao 8º acorde; e a subida (si bemol, ré, mi) na trompa suave, no 9º e 10º
    melody(b, G, THEME4, [('cello', 0, 0.3)], beat0=round(4 * span))
    melody(b, G, [(70, 0, 2), (74, 2, 2), (76, 4, 4)], [('french_horn', -12, 0.26)], beat0=round(8 * span))
    roll(b, G.t(nb - 3), t1 - 0.03, 45, 0.06, 0.3, step=0.07, hall=0.35, cave=0.15)
    return G


# ───────────────────────────── 3 · «Learn it.» ─────────────────────────────
def part_learn():
    t, m = T['learn'], T['mech']
    b = 'main'
    soft_hit(b, t, 1.0, 38, tronco=0.8, taiko=0.35, piano=0.5, name='«Learn it.»')
    for k, mm in enumerate([50, 57, 62, 65]):
        note(b, t, 'string_ensemble_1', mm, 0.1, dur=0.5, a=0.02, r=1.3, hall=0.9, pan=(k - 1.5) * 0.3)
    note(b, t + 0.9, 'celesta', 81, 0.12, hall=0.8, pan=0.3)
    # o respiro; e a volta, puxada por dois toques secos
    note(b, m - 0.3, 'taiko_drum', 45, 0.22, hall=0.1)
    note(b, m - 0.15, 'taiko_drum', 47, 0.28, hall=0.1)


# ───────────────────────────── 4 · os MECANISMOS ─────────────────────────────
MECH_SFX = {  # (os nomes do sync_v3.json; os da v2 também)
    'porta_de_pedra': [(0.0, 'door_open', 0.6, 1.0)],
    'porta': [(0.0, 'door_open', 0.6, 1.0)],
    'prato_da_balanca': [(0.0, 'pan_move', 0.55, 1.0), ('prato_bate', 'pan_stop', 0.7, 1.0)],
    'prato': [(0.0, 'pan_move', 0.55, 1.0), ('prato_bate', 'pan_stop', 0.7, 1.0)],
    'corrente_do_elevador': [(0.0, 'lift_start', 0.5, 1.0), (0.15, 'chain_run', 0.5, 1.05)],
    'corrente': [(0.0, 'chain_run', 0.55, 1.05)],
    'ponte_levadica': [(0.0, 'c2_chain_far', 0.45, 1.1), ('ponte_bate', 'weight_down', 0.65, 1.0), ('ponte_bate', 'bridge_lock', 0.55, 1.0)],
    'canaletas_de_fogo': [(0.0, 'ignite', 0.55, 1.0), (0.3, 'ignite_small', 0.45, 1.05)],
    'frase_pega_fogo_tribunal': [(0.0, 'face_fire', 0.4, 1.0), ('fogo_pega', 'ignite', 0.55, 1.0)],
    'lousa_de_lampioes': [(0.0, 'crackle', 0.25, 1.0), ('lampiao_acende', 'ignite_small', 0.55, 1.0)],
    'dado_no_braseiro': [(0.05, 'put1', 0.5, 0.95), (0.2, 'crackle', 0.35, 1.0)],
    'fagulhas_no_estandarte': [(0.0, 'ignite_cloth', 0.5, 1.0), (0.1, 'crackle', 0.3, 1.1)],
    'chama_curta_braseiro': [(0.0, 'crackle', 0.25, 1.05), ('braseiro_acende', 'ignite', 0.55, 1.0)],
    'cesto_na_roda': [(0.0, 'chain_run', 0.45, 1.1), (0.1, 'lift_run', 0.3, 1.0)],
    'grade': [(0.0, 'plate_rise', 0.6, 1.0)],
}


def part_mech():
    t0, t1 = T['mech'], T['deeper']
    cuts = [c for c in CUTS['mech'] if t0 - 0.05 <= c < t1 - 0.3]
    d = float(np.median(np.diff(cuts))) if len(cuts) > 1 else 1.0
    q = d / max(1, round(d / 0.5))
    G = Grid(t0, t1, cuts, q)
    # um acorde por corte; a nota de cima (o tema, depois subindo até o lá) na trompa suave, sozinha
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
    pulse(b, G, 0, G.n, chord_at, vol=1.0, piano=0.9, cello=0.8, high=0.5)
    for i, c in enumerate(cuts):
        ch, top = PLAN[i]
        nxt = cuts[i + 1] if i + 1 < len(cuts) else t1
        bass, voices, tim = CH[ch]
        u = i / max(1, len(cuts) - 1)
        soft_hit(b, c, 0.5 + 0.2 * u + (0.08 if i % 2 == 0 else 0), bass if bass >= 33 else bass + 12, tronco=0.4,
                 taiko=(0.25 if i % 2 == 0 else 0), cave_k=0.6, name=f'mecanismo {i + 1} ({MECH_NAMES[i] if i < len(MECH_NAMES) else "?"})')
        dd = nxt - c - 0.05
        note(b, c - 0.015, 'french_horn', top - 12, 0.2 + 0.1 * u, dur=dd, a=0.06, r=0.25, hall=0.6)
        pads(b, c, nxt, ch, 0.35 + 0.2 * u, a=0.08, r=0.25)
        # o som do mecanismo (o protagonista aqui)
        nm = MECH_NAMES[i] if i < len(MECH_NAMES) else ''
        for d0, f, v, rate in MECH_SFX.get(nm, []):
            ts = MECH_EVENTS.get(d0) if isinstance(d0, str) else c + d0
            if ts is None or ts >= nxt - 0.1:
                continue
            src = sfx(f)
            if f in ('crackle', 'fire'):  # (o fogo crepitando: cada plano pega um trecho diferente da gravação, nada se repete)
                src = src[int((0.83 * i) % 3.5 * SR):]
            y = resamp(src, rate)[: int((nxt - ts) * SR)].copy()
            y[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))
            y[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))
            put('sfx', ts, y, v, 0.0, 0.25, 0.1)
    roll(b, cuts[-1] + 0.2, t1 - 0.02, 45, 0.08, 0.35, step=0.065, hall=0.35, cave=0.15)
    return G


# ───────────────────────────── 5 · «Go deeper.» ─────────────────────────────
def part_deeper():
    t, d = T['deeper'], T['deep']
    b = 'deeper'  # (a música de antes é cortada em 0:56 com a sala junto)
    soft_hit(b, t, 0.7, 38, tronco=0.8, cave_k=1.4, name='«Go deeper.»')
    note(b, t + 0.02, 'contrabass', 26, 0.22, dur=d - t - 0.3, a=0.15, r=0.5, hall=0.3, cave=0.4, lp=500)
    note(b, t + 0.3, 'cello', 38, 0.08, dur=d - t - 0.6, a=0.6, r=0.5, hall=0.5, lp=800)


# ───────────────────────────── 6 · MAIS FUNDO ─────────────────────────────
def part_deep():
    t0, t1 = T['deep'], T['climax']
    cuts = CUTS['deep']
    d = float(np.median(np.diff(cuts))) if len(cuts) > 1 else 3.2
    G = Grid(t0, t1, cuts, d / max(1, round(d / 0.53)))
    # dois acordes por plano; o tema maior, uma nota por acorde, nas cordas (em oitavas) e numa trompa
    PROG = [('Dm', 57), ('Bb', 62), ('C', 64), ('Dm', 65), ('A', 64), ('Gm', 62), ('Bb', 65), ('C', 67), ('Dm', 69), ('A', 69)]
    span = G.n / len(PROG)

    def chord_at(beat):
        return PROG[min(len(PROG) - 1, int(beat / span + 1e-6))][0]

    b = 'main'
    pulse(b, G, 0, G.n, chord_at, vol=1.0, piano=0.9, cello=0.9, high=0.6, accents=(0, 3), cycle=6)
    for i, (ch, mel) in enumerate(PROG):
        s0, e = G.t(round(i * span)), G.t(round((i + 1) * span))
        u = i / (len(PROG) - 1)
        bass, voices, tim = CH[ch]
        pads(b, s0, e + 0.05, ch, 0.55 + 0.25 * u, a=0.12, r=0.35)
        dd = e - s0 - 0.05
        note(b, s0 - 0.03, 'string_ensemble_1', mel, 0.16 + 0.05 * u, dur=dd, a=0.1, r=0.4, hall=0.65, pan=-0.15)
        note(b, s0 - 0.03, 'string_ensemble_1', mel + 12, 0.1 + 0.05 * u, dur=dd, a=0.1, r=0.4, hall=0.65, pan=0.15)
        note(b, s0 - 0.015, 'french_horn', mel, 0.26 + 0.1 * u, dur=dd, a=0.08, r=0.35, hall=0.65)
        cut = any(abs(s0 - c) < 0.05 for c in cuts)
        if cut:
            soft_hit(b, s0, 0.6 + 0.2 * u, bass if bass >= 33 else bass + 12, tronco=0.5, taiko=0.3, piano=0.3, name=f'fundo {i + 1} ({ch}, corte)')
        else:
            harp_arp(b, s0, ch, 0.11)
    roll(b, G.t(G.n - 3), t1 - 0.02, 45, 0.08, 0.4, step=0.062, hall=0.35, cave=0.15)
    return G


# ───────────────────────────── 7 · o CLÍMAX, até o corte seco ─────────────────────────────
def part_climax():
    t0, t1 = T['climax'], T['cut']
    G = Grid(t0, t1, [T['chair']], 0.5)
    PROG = [('Dm', 4), ('C', 4), ('Bb', 4), ('A', 4), ('Dm', 2), ('Bb', 2), ('Gm', 2), ('A', 4)]
    tot = sum(d for _, d in PROG)
    sc = G.n / tot
    starts, acc = [], 0
    for ch, d in PROG:
        starts.append(acc * sc)
        acc += d

    def chord_at(beat):
        return PROG[max(k for k, s0 in enumerate(starts) if s0 <= beat + 1e-6)][0]

    b = 'main'
    # mais tenso que barulhento: o pulso com as cordas agudas em colcheias, o tema na trompa e nas cordas, o tímpano só nas trocas
    pulse(b, G, 0, G.n, chord_at, vol=1.05, piano=1.0, cello=1.0, high=1.0)
    for i, (ch, d) in enumerate(PROG):
        s0 = G.t(starts[i])
        e = G.t(starts[i + 1]) if i + 1 < len(PROG) else t1
        u = i / (len(PROG) - 1)
        bass, voices, tim = CH[ch]
        pads(b, s0, e + 0.05, ch, 0.75 + 0.3 * u, a=0.08, r=0.2, horn=0.6 + 0.3 * u)
        soft_hit(b, s0, 0.6 + 0.25 * u, bass if bass >= 33 else bass + 12, tronco=(0.5 if i in (0, 3) else 0.25), taiko=(0.3 if i in (0, 3, 7) else 0),
                 piano=(0.3 if i in (0, 3) else 0), name=f'clímax {i + 1} ({ch})')
        for k, m in enumerate(voices):  # (um coro bem baixo e escuro, só para a cor de pedra)
            note(b, s0, 'choir_aahs', m - 12 if m - 12 >= 48 else m, 0.03 + 0.02 * u, dur=e - s0, a=0.3, r=0.3, hall=0.8, pan=(k - 1) * 0.3)
    TH = [(69, 0, 2), (74, 2, 2), (76, 4, 4), (77, 8, 3), (76, 11, 1), (74, 12, 2), (73, 14, 2), (74, 16, 2), (77, 18, 2), (79, 20, 2), (81, 22, 4)]
    TH = [(m, s0 * sc, dd * sc) for m, s0, dd in TH]
    melody(b, G, TH, [('string_ensemble_1', 0, 0.17), ('french_horn', -12, 0.3), ('cello', -24, 0.18)])
    # o fim: o rufo do tímpano crescendo e o prato ao contrário (o único da trilha), tudo para no corte
    roll(b, G.t(G.n - 6), t1 - 0.01, 45, 0.08, 0.5, step=0.06, hall=0.35, cave=0.15)
    swell(b, t1, 0.22, m=55, rate=0.8)
    # a casa se desfazendo (a pedra se acomoda, arrasta e cai), por baixo
    put('sfx', t0 + 0.1, sfx('settle'), 0.4, -0.3, 0.3, 0.3)
    put('sfx', t0 + 0.6, resamp(sfx('heavy_drag'), 0.85), 0.35, 0.3, 0.3, 0.3)
    put('sfx', t0 + 2.4, resamp(sfx('stone_fall'), 0.9), 0.4, -0.2, 0.3, 0.3)
    put('sfx', t0 + 4.3, sfx('settle'), 0.35, 0.3, 0.3, 0.3)
    # o losango talhando a linha: o cinzel em colcheias, a última batida no fim da linha
    ts = [G.t(k / 2) for k in range(G.n * 2) if T['chisel'] - 0.01 <= G.t(k / 2) < T['chisel_end'] - 0.15] + [T['chisel_end']]
    for i, t in enumerate(ts):
        y = resamp(sfx('stone_fall')[int(1.0 * SR): int(1.13 * SR)], 1.65 + 0.06 * (i % 3)).copy()
        y[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
        put('sfx', t, highpass(y, 400), 0.5 if i < len(ts) - 1 else 0.7, 0.12 * ((i % 3) - 1), 0.3, 0.0)
    return G


# ───────────────────────────── 8 · o logo ─────────────────────────────
def part_logo():
    t = T['logo']
    b = 'logo'
    HITS.append((t, 'logo'))
    note(b, t, 'taiko_drum', 30, 0.7, hall=0.2, cave=0.6)
    note(b, t, 'timpani', 38, 0.7, hall=0.3, cave=0.5)
    put(b, t, lowpass(resamp(sfx('boom'), 0.7), 1000), 0.8, 0.0, 0.1, 0.6)
    put(b, t, resamp(sfx('land'), 0.6), 0.8, 0.0, 0.2, 0.5)
    note(b, t, 'acoustic_grand_piano', 26, 0.45, hall=0.3, cave=0.5)
    note(b, t, 'acoustic_grand_piano', 38, 0.3, hall=0.3, cave=0.4)
    L = T['logo_out'] - t
    note(b, t, 'contrabass', 26, 0.3, dur=L - 1.2, a=0.02, r=1.6, hall=0.4, cave=0.3)
    note(b, t, 'contrabass', 38, 0.18, dur=L - 1.2, a=0.05, r=1.6, hall=0.4, cave=0.3)
    note(b, t + 0.05, 'cello', 50, 0.1, dur=L - 1.3, a=0.5, r=1.6, hall=0.6)
    note(b, t + 0.6, 'celesta', 81, 0.1, hall=0.85, pan=0.2)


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
cutT = T['cut']
# os cortes: o que veio antes do impacto some com ele (a sala junto); o impacto é seco (cai em ~0,7 s, a sala bem baixa até ~2 s);
# tudo o que é música some no corte de 1:27 (silêncio absoluto até o logo)
SUB['main'] *= gate(-1, cutT - 0.006, fout=0.006) * (1 - gate(T['deeper'] + 0.06, T['deep'] - 0.08, fin=0.06, fout=0.03))
SUB['deeper'] *= gate(T['deeper'] - 0.01, cutT - 0.006, fout=0.006)
SUB['sfx'] *= gate(0, cutT - 0.006, fout=0.006)
SUB['logo'] *= gate(T['logo'] - 0.001, T['len'], fin=0.001) * np.interp(tt, [0, T['len'] - 0.6, T['len']], [1, 1, 0])
# a forma da força (dB): a exploração começa por baixo e cresce, o fundo fica um pouco abaixo dos mecanismos, o clímax é o mais forte
# a forma da força (dB): crescimento contido, o auge no clímax
DYN = [(0, 0), (T['explore'], 0.5), (T['learn'] - 1, 0), (T['mech'], 0), (T['deeper'], 0.3), (T['deep'], -0.5), (T['climax'] - 0.5, 0.3),
       (T['climax'], 0.5), (T['chair'], 1.0), (T['cut'], 2.0)]
SUB['main'] *= 10 ** (np.interp(tt, *zip(*DYN)) / 20)
GAIN = {'pre': 1.0, 'impact': 1.0, 'main': 1.0, 'deeper': 0.8, 'sfx': 0.9, 'logo': 1.0}
for k in SUB:
    mix += SUB[k] * GAIN[k]

# o subgrave abaixo de 30 Hz não soma nada que se ouça (só come a margem do limitador)
mix = np.stack([highpass(mix[c], 30, 4) for c in range(2)])

# o «quase silêncio» do respiro: nada de chiado no preto (o que ficar abaixo de −80 dB entre o corte e o logo é zero)
z = (tt >= cutT) & (tt < T['logo'])
mix[:, z] = 0.0

if args.conferir:
    SEC = [(0, T['text1']), (T['text1'], T['explore']), (T['explore'], T['learn']), (T['learn'], T['mech']),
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

# ───────────────────────────── masterização: −16 LUFS integrado, pico real ≤ −1 dBTP ─────────────────────────────
os.makedirs(OUT, exist_ok=True)
raw = os.path.join(OUT, 'mix_v3.f32')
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
wav = os.path.join(OUT, 'trailer_audio_v3.wav')
LUFS = -16.0  # (a v3 é mais baixa e mais dinâmica que a v2)
g = LUFS - I0
for _ in range(8):
    # um compressor de barramento leve (cola a orquestra) e o limitador a 192 kHz (segura também os picos entre amostras)
    af = (f'volume={g:.2f}dB,acompressor=threshold=-12dB:ratio=1.4:attack=40:release=400:makeup=1:knee=8,'
          f'aresample=192000,alimiter=limit=0.82:attack=1.5:release=60:level=disabled:latency=1,aresample={SR}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *RAWIN, '-af', af, '-c:a', 'pcm_s24le', '-t', f"{T['len']:.3f}", wav], check=True)
    # o silêncio absoluto do corte (o reamostrador e o limitador espalham uns microssegundos) e o começo sem nada antes do baque
    y = decode_st(wav)
    y[:, round(T['cut'] * SR): round(T['logo'] * SR)] = 0
    y[:, : int(0.001 * SR)] *= np.linspace(0, 1, int(0.001 * SR))
    write24(wav, y)
    I, TP, LRA = measure(['-i', wav])
    print(f'  ganho {g:+.2f} dB → {I:.2f} LUFS, {TP:.2f} dBTP, LRA {LRA:.1f} LU')
    if abs(I - LUFS) < 0.08:
        break
    g += LUFS - I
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
m4a = os.path.join(OUT, 'trailer_audio_v3.m4a')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '256k', '-ar', str(SR), m4a], check=True)
Im, TPm, _ = measure(['-i', m4a])
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
print(f'pronto: {wav} ({dur:.3f} s) e {m4a} ({Im:.2f} LUFS, {TPm:.2f} dBTP)')
json.dump({'tempos': T, 'cortes': CUTS, 'glifos': GLYPHS, 'golpes': sorted(HITS)}, open(os.path.join(OUT, 'trailer_audio_v3.json'), 'w'), indent=1,
          ensure_ascii=False)
if TP > -1.0 or TPm > -1.0:
    sys.exit('o pico real passou de -1 dBTP')
