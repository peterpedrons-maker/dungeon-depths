#!/usr/bin/env python3
"""A TRILHA DO TRAILER de «Sentença», VERSÃO 4 (docs/TRAILER_ROTEIRO.md, «Versão 4 (13/12)»: o roteiro do Pedro, ~1:18).

O que o Pedro pediu: a MESMA música do jogo (a que o jogo toca de verdade), sem compor nada novo; os efeitos do próprio jogo na frente; no
escuro (a descida, o abismo, o Juiz) sem música nenhuma, só passos e silêncio; um efeito de revelação quando o Juiz surge.

Como se faz:
1. O motor de som do jogo grava (tools/trailer_audio_v4.mjs, o jogo em desenvolvimento num OfflineAudioContext, semente fixa):
   - «musica1»: a música do capítulo 1 como ela toca no jogo (a 1ª frase, duas voltas da progressão, Lá menor), sem nada mexido no arranjo;
   - «musica2»: a do capítulo 2 («O Contrapeso», music2.ts), idem;
   - «efeitos»: os efeitos que as salas chamam (arremesso, braseiro acendendo e o fogo, a lousa e o resolvido, a placa, o giz traço a traço,
     a frase acendendo com a escrita do jogo, a porta, os passos na escada, o brilho do nicho), nos tempos do sync.
   As camadas só são gravadas de novo se o que elas tocam mudar (ou com --gravar).
2. Aqui: os trechos da música são cortados e postos nos planos com fades (o arranjo não muda); o ambiente (o vento baixo e as goteiras do
   jogo), a queda e o impacto, o corredor que se desfaz, a luz que cresce, os passos no escuro, o tremor, a REVELAÇÃO do Juiz (o grave, o
   coro e os sinos tubulares, crescendo com as linhas de luz), o cinzel e o baque do logo saem dos arquivos do jogo e das notas do FluidR3_GM.
3. Os pretos cortam tudo (com a sala junto); o apagão, o silêncio depois do tremor e o corte final são zero digital.
4. Masterização: −16 LUFS integrado, pico real ≤ −1 dBTP, dinâmica grande.

    python3 tools/trailer_audio_v4.py --sync <sync_v4.json> [--out PASTA] [--cache PASTA_DAS_NOTAS] [--gravar] [--conferir]
Só GRAVAÇÕES REAIS (public/audio/CREDITS.txt): os efeitos CC0 do jogo e os instrumentos do FluidR3_GM; a reverberação é processamento.
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
import time
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.dirname(HERE)
SFX = os.path.join(APP, 'public', 'audio', 'sfx')
SR = 48000
SF_BASE = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM'
NOTE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

ap = argparse.ArgumentParser()
ap.add_argument('--out', default=os.path.join(HERE, 'trailer', 'out', 'audio_v4'))
ap.add_argument('--sync', default=None, help='sync_v4.json da montagem ({"nome": segundos}); os tempos dele mandam')
ap.add_argument('--cache', default=None, help='onde ficam as notas baixadas do FluidR3_GM (padrão: <out>/sf)')
ap.add_argument('--gravar', action='store_true', help='grava de novo as camadas do motor do jogo')
ap.add_argument('--conferir', action='store_true')
args = ap.parse_args()
OUT = args.out
CAM = os.path.join(OUT, 'camadas')
CACHE = args.cache or os.path.join(OUT, 'sf')
os.makedirs(CAM, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)
rng = np.random.default_rng(20261213)

# ───────────────────────────── A LINHA DO TEMPO (padrão: a tabela do roteiro; o sync manda) ─────────────────────────────
T = dict(
    len=78.0,
    fall=3.0,          # o dado caindo pelo poço
    impact=6.0,        # o impacto, corte seco para o preto
    text1=7.0,         # «You were sentenced…»
    hand=10.0,         # o dado na mão
    smile=12.85,        # o quase-sorriso
    brz=15.0,          # os três braseiros
    lousa=21.0,        # a lousa
    lousa_ok=24.2,     # dá certo
    plate=25.0,        # o Peso na placa
    plate_drop=25.4,   # o dado de Peso cai na placa
    plate_down=25.9,   # a placa afunda
    plate_move=26.6,   # a grade sobe
    plate_top=27.0,    # a grade chega lá em cima
    chalk=29.0,        # a frase com a palavra faltando; o giz
    phrase=32.6,       # a frase inteira acende
    phrase_end=33.4,
    door=35.0,         # a câmera vira para a porta
    door_up=35.6,      # a porta sobe
    door_top=37.3,     # o baque no alto
    black2=38.0,       # corte para o preto («Go deeper.»)
    descent=41.0,      # a descida, passos lentos
    niche=46.0,        # o nicho
    crack=46.1,        # a pedra do altar racha
    glow=46.5,         # o brilho do Peso (o ouro nas frestas)
    deep=49.0,         # os três lugares fundos
    corridor=55.0,     # o corredor que se desfaz
    light=60.0,        # a luz forte
    white=61.0,        # a tela toda branca
    blackout=62.0,     # o APAGÃO
    tremor=66.9,       # a tela treme
    silence=68.4,      # os passos param; silêncio total
    judge=69.0,        # a revelação do Juiz
    losango=72.2,      # o losango acende
    chisel=72.6,       # o losango talha a linha
    chisel_end=74.8,
    cut=75.0,          # corte seco
    logo=75.05,        # o baque grave no logo
    logo_out=77.55,    # o logo some
)
LISTS = dict(
    glyphs=[10.2, 11.4, 12.6],
    brz_cuts=[15.0, 17.0, 19.0],
    throws=[],          # (vazio: 0,3 s depois de cada corte)
    ignites=[],         # (vazio: 0,85 s depois de cada corte)
    cells=[21.8, 22.8],
    cell_fire=[21.3, 22.3],
    strokes=[29.8, 30.3, 30.8, 31.3, 31.8],
    stroke_ends=[],     # (vazio: 0,3 s cada)
    deep_cuts=[49.0, 51.0, 53.0],
    lines=[69.3, 70.6, 71.6],
    phrase_syms=[],     # (vazio: os símbolos espalhados entre o começo e o fim da frase acendendo)
    steps_dark=[],      # (vazio: um passo a cada 0,8 s entre o apagão e o tremor)
    steps_down=[],      # (vazio: um passo a cada 0,85 s na descida)
)
PHRASE_N = 4  # quantos símbolos a frase acesa tem (sem o sync)


def load_sync(path):
    S = json.load(open(path))
    print('sync:', path)
    for k, v in S.items():
        if k in T and isinstance(v, (int, float)):
            T[k] = float(v)
        elif k in LISTS and isinstance(v, list):
            LISTS[k] = [float(x) for x in v]
    if isinstance(S.get('phrase_n'), int):
        globals()['PHRASE_N'] = S['phrase_n']
    return S


def SYNC_MAP(S):
    """o sync_v4.json da montagem (tools/trailer/v2/montar4.sh) → os nomes daqui"""
    g = lambda k, d=None: float(S[k]) if k in S else d
    seq = lambda pre: [float(v) for k, v in sorted(S.items()) if k.startswith(pre)]
    out = {}
    for mine, theirs in [('len', 'fim'), ('fall', 'queda_corte_entra'), ('impact', 'queda_corte_seco_impacto'), ('text1', 'texto1_entra'),
                         ('hand', 'dado_corte'), ('smile', 'dado_quase_sorriso'), ('lousa', 'lousa_corte'), ('plate', 'placa_corte'),
                         ('plate_drop', 'placa_dado_cai'), ('plate_down', 'placa_afunda'), ('plate_move', 'placa_grade_sobe_inicio'),
                         ('plate_top', 'placa_grade_no_alto'), ('chalk', 'frase_corte'), ('phrase', 'frase_acende_inicio'),
                         ('phrase_end', 'frase_acende_fim'), ('door', 'camera_vira_para_porta'), ('door_up', 'porta_sobe_inicio'),
                         ('door_top', 'porta_no_alto_baque'), ('black2', 'corte_para_preto'), ('descent', 'descida_corte'),
                         ('niche', 'nicho_fade_entra'), ('crack', 'nicho_pedra_racha_brilho'), ('corridor', 'corredor_se_desfaz'),
                         ('light', 'luz_toma_a_tela_inicio'), ('white', 'tela_toda_branca'), ('blackout', 'tudo_apaga'),
                         ('tremor', 'tremor_inicio_passos_param'), ('silence', 'silencio_total'), ('judge', 'juiz_revelacao_inicio'),
                         ('losango', 'juiz_losango_acende'), ('chisel', 'juiz_talho_inicio'), ('chisel_end', 'juiz_talho_fim'),
                         ('cut', 'corte_seco'), ('logo', 'logo_baque'), ('logo_out', 'logo_some')]:
        if theirs in S:
            out[mine] = float(S[theirs])
    if 'crack' in out:
        out['glow'] = out['crack'] + 0.3  # (o ouro brilha nas frestas logo depois da pedra rachar)
    if 'lousa_ok' not in out and 'lousa_casa2_acende' in S:
        out['lousa_ok'] = float(S['lousa_casa2_acende']) + 0.6
    out['brz_cuts'] = [float(S[k]) for k in sorted(S) if k.startswith('braseiro') and k.endswith('_corte')]
    out['throws'] = [float(S[k]) for k in sorted(S) if k.startswith('braseiro') and k.endswith('_arremesso')]
    out['ignites'] = [float(S[k]) for k in sorted(S) if k.startswith('braseiro') and k.endswith('_acende')]
    out['cell_fire'] = [float(S[k]) for k in sorted(S) if k.startswith('lousa_casa') and k.endswith('_fogo')]
    out['cells'] = [float(S[k]) for k in sorted(S) if k.startswith('lousa_casa') and k.endswith('_acende')]
    out['strokes'] = [float(S[k]) for k in sorted(S) if k.startswith('giz_traco') and k.endswith('_inicio')]
    out['stroke_ends'] = [float(S[k]) for k in sorted(S) if k.startswith('giz_traco') and k.endswith('_fim')]
    out['glyphs'] = seq('dado_glifo')
    out['steps_down'] = seq('descida_passo')
    out['steps_dark'] = seq('escuro_passo')
    out['deep_cuts'] = [float(S[k]) for k in sorted(S) if k.startswith('fundo_')]
    # as etapas da linha de luz dourada (degraus, braços, estela); o sync antigo tinha linha1/linha2 numeradas
    novas = [float(S[k]) for k in ('juiz_linha_de_luz_degraus', 'juiz_linha_de_luz_bracos', 'juiz_linha_de_luz_estela') if k in S]
    out['lines'] = novas or [float(S[k]) for k in sorted(S) if k.startswith('juiz_linha_de_luz')]
    if 'juiz_catedra_inteira_visivel' in S and 'losango' not in out:
        out['losango'] = float(S['juiz_catedra_inteira_visivel'])
    out['phrase_syms'] = [float(S[k]) for k in sorted(S) if k.startswith('frase_acende_simbolo')]
    return {k: v for k, v in out.items() if v != []}
if args.sync and os.path.exists(args.sync):
    S0 = json.load(open(args.sync))
    if SYNC_MAP:
        S0 = SYNC_MAP(S0)
        p2 = os.path.join(OUT, 'sync_traduzido.json')
        json.dump(S0, open(p2, 'w'), indent=1)
        load_sync(p2)
    else:
        load_sync(args.sync)
L = LISTS
if not L['throws']:
    L['throws'] = [c + 0.3 for c in L['brz_cuts']]
if not L['ignites']:
    L['ignites'] = [c + 0.85 for c in L['brz_cuts']]
if not L['steps_down']:
    L['steps_down'] = list(np.arange(T['descent'] + 0.4, T['niche'] - 0.3, 0.85))
if not L['steps_dark']:
    L['steps_dark'] = list(np.arange(T['blackout'] + 0.7, T['tremor'] - 0.2, 0.8))
# (o apagão é silêncio absoluto por um instante: um passo que cairia junto com ele vem um pouco depois)
L['steps_dark'] = [max(t, T['blackout'] + 0.3) for t in L['steps_dark']]
N = int(round(T['len'] * SR))
tt = np.arange(N) / SR


# ───────────────────────────── as gravações ─────────────────────────────
def decode(path, ch=1):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', str(ch), '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).astype(np.float64)
    return x if ch == 1 else x.reshape(-1, ch).T.copy()


def is_mp3(p):
    if not os.path.exists(p):
        return False
    h = open(p, 'rb').read(3)
    return h == b'ID3' or (len(h) == 3 and h[0] == 0xFF and (h[1] & 0xE0) == 0xE0)


_c = {}
PERC = {'timpani', 'taiko_drum', 'reverse_cymbal', 'acoustic_grand_piano', 'celesta', 'orchestral_harp', 'tubular_bells'}


def smp(inst, m):
    """uma nota do FluidR3_GM na altura gravada (baixada uma vez), sem o silêncio do começo, normalizada"""
    if (inst, m) in _c:
        return _c[(inst, m)]
    nm = f'{NOTE[m % 12]}{m // 12 - 1}'
    p = os.path.join(CACHE, f'{inst}_{nm}.mp3')
    for tent in range(6):
        if is_mp3(p):
            break
        r = subprocess.run(['curl', '-s', '-m', '60', '-o', p + '.part', '-w', '%{http_code}', f'{SF_BASE}/{inst}-mp3/{nm}.mp3'], capture_output=True, text=True)
        if r.stdout.strip() == '200' and is_mp3(p + '.part'):
            os.replace(p + '.part', p)
        else:
            time.sleep(5 * (tent + 1))
    else:
        sys.exit(f'sem a nota {inst} {nm}')
    x = decode(p)
    i0 = int(np.argmax(np.abs(x) > 0.02 * np.abs(x).max()))
    x = x[max(0, i0 - 96):].copy()
    x[:96] *= np.linspace(0, 1, 96)
    if inst in PERC:
        x *= 0.5 / np.abs(x).max()
    else:
        x *= 0.1 / np.sqrt(np.mean(x[int(0.15 * SR): int(1.6 * SR)] ** 2))
    _c[(inst, m)] = x
    return x


def sfx(name):
    if ('sfx', name) not in _c:
        x = decode(os.path.join(SFX, name + '.mp3'))
        _c[('sfx', name)] = x * (0.5 / np.abs(x).max())
    return _c[('sfx', name)]


def resamp(x, rate):
    n = int(len(x) / rate)
    return np.interp(np.arange(n) * rate, np.arange(len(x)), x)


def lowpass(x, fc, order=2):
    X = np.fft.rfft(x, len(x) * 2)
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** (2 * order)))[: len(x)]


def highpass(x, fc, order=2):
    X = np.fft.rfft(x, len(x) * 2)
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)))[: len(x)]


def fades(x, fin=0.005, fout=0.03):
    x = x.copy()
    a, b = max(1, int(fin * SR)), max(1, int(fout * SR))
    x[:a] *= np.linspace(0, 1, min(a, len(x)))[: len(x[:a])]
    x[-b:] *= np.linspace(1, 0, min(b, len(x)))[-len(x[-b:]):]
    return x


def extend(x, L):
    n = int(L * SR)
    end = len(x) - int(0.06 * SR)
    if n <= end:
        return x[:n].copy()
    xf = int(0.45 * SR)
    out = x[:end].copy()
    k = 0
    while len(out) < n:
        ch = x[int([0.75, 1.05, 0.9, 1.2][k % 4] * SR): end]
        w = np.sin(np.linspace(0, np.pi / 2, xf))
        out[-xf:] = out[-xf:] * w[::-1] + ch[:xf] * w
        out = np.concatenate([out, ch[xf:]])
        k += 1
    return out[:n]


# ───────────────────────────── os canais (secos + o que vai para as duas salas) ─────────────────────────────
class Bus:
    def __init__(self):
        self.dry = np.zeros((2, N))
        self.hall = np.zeros((2, N))
        self.cave = np.zeros((2, N))


BUS = {k: Bus() for k in ['amb', 'impact', 'cold', 'fx', 'light', 'dark', 'judge', 'logo']}
HITS = []


def put(bus, t, x, vol=1.0, pan=0.0, hall=0.0, cave=0.0):
    i = int(round(t * SR))
    if i >= N or i + len(x) <= 0 or vol <= 0:
        return
    j0 = max(0, -i)
    seg = x[j0: N - i] * vol
    a = i + j0
    gl, gr = np.cos((pan + 1) * np.pi / 4) * 1.4142, np.sin((pan + 1) * np.pi / 4) * 1.4142
    B = BUS[bus]
    for c, g in ((0, gl), (1, gr)):
        B.dry[c, a: a + len(seg)] += seg * g
        B.hall[c, a: a + len(seg)] += seg * g * hall
        B.cave[c, a: a + len(seg)] += seg * g * cave


def note(bus, t, inst, m, vel, dur=None, a=0.004, r=0.4, pan=0.0, hall=0.3, cave=0.0, lp=None, swell=None):
    x = smp(inst, m)
    if dur is None:
        y = fades(x, 0.001, 0.03)
    else:
        y = extend(x, dur + r)
        n = len(y)
        e = np.ones(n)
        na = min(n, max(1, int(a * SR)))
        e[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2
        h = int(dur * SR)
        if h < n:
            e[h:] *= np.cos(np.linspace(0, np.pi / 2, n - h)) ** 2
        y = y * e
    if swell:
        y = y * np.linspace(swell[0], swell[1], len(y))
    if lp:
        y = lowpass(y, lp)
    put(bus, t, y, vel, pan, hall, cave)


# ───────────────────────────── 1. as camadas do motor do jogo ─────────────────────────────
def glyph_ops(t, i, n, pan=0.0):
    """a escrita que acende, como `Sfx.glyph(i, n)` do jogo (audio.ts): a celesta que sobe e a harpa por baixo; no último, a harpa assenta"""
    SCALE = [69, 72, 74, 76, 79, 81, 84, 86, 88]
    k = 0 if n <= 1 else i / (n - 1)
    m = SCALE[min(len(SCALE) - 1, round(k * min(len(SCALE) - 1, n + 1)))]
    ops = [[t, 'note', 'celesta', m, 0.13, {'fadeIn': 0.005, 'fadeOut': 0.7, 'verb': 0.55, 'echo': 0.18, 'pan': pan}],
           [t + 0.01, 'note', 'orchestral_harp', m - 12, 0.12, {'fadeIn': 0.004, 'fadeOut': 0.8, 'verb': 0.5, 'pan': pan}]]
    if i == n - 1:
        ops += [[t + 0.16 + j * 0.07, 'note', 'orchestral_harp', mm, 0.16, {'fadeIn': 0.004, 'fadeOut': 1.2, 'verb': 0.7, 'echo': 0.2, 'pan': pan * 0.5}]
                for j, mm in enumerate([57, 64, 69])]
    return ops


def efeitos_ops():
    r3 = lambda x: round(float(x), 3)
    ops = [[0, 'musicTest', {'restNow': 9999}], [0, 'ambient', {'calm': False, 'size': 0.6}]]
    # o dado fala: a escrita do balão (cada glifo, como a escrita do jogo)
    for i, t in enumerate(L['glyphs']):
        ops += glyph_ops(r3(t), i, len(L['glyphs']), -0.2 + 0.2 * i)
    # os três braseiros: o arremesso, a chama pegando (com o corpo grave) e o fogo aceso por perto até a lousa
    for t in L['throws']:
        ops.append([r3(t), 'play', 'throw', 0.8])
    for i, t in enumerate(L['ignites']):
        ops.append([r3(t), 'play', 'ignite', 0.8, 'braseiro'])
        ops.append([r3(t + 0.05), 'fire', 0.55, (-0.2, 0.15, 0.3)[i % 3]])
    ops.append([r3(T['lousa'] - 0.02), 'fire', 0])
    # a lousa: o dado de Fogo em cada casa (a chama pegando, sem o corpo grave), a casa acende (um passo certo); e o resolvido
    for t in L['cell_fire']:
        ops.append([r3(t), 'play', 'ignite', 0.55, 'casa'])
    for t in L['cells']:
        ops.append([r3(t), 'play', 'piece', 1])
    ops.append([r3(T['lousa_ok']), 'play', 'solved', 1])
    # o Peso na placa: o dado cai, a placa afunda; a grade sobe (a corrente corre na roldana) e trava lá em cima (como em A Placa, cap. 2)
    ops.append([r3(T['plate_drop']), 'play', 'land', 1])
    ops.append([r3(T['plate_down']), 'play', 'plateDown', 1])
    ops.append([r3(T['plate_move']), 'play', 'chainRun', 1])
    ops.append([r3(T['plate_move']), 'chain', 0.8, 0.1])
    ops.append([r3(T['plate_top'] - 0.05), 'chain', 0])
    ops.append([r3(T['plate_top']), 'sample', 'latch_shut', 0.7, 0.9, 0.35, 0.1])
    # o giz, traço a traço (no jogo, riscar chama o 'write' a cada pedacinho do traço; aqui, mais alto que no jogo: é o assunto do plano)
    ends = L['stroke_ends'] or [t + 0.3 for t in L['strokes']]
    for t, e in zip(L['strokes'], ends):
        k = 0
        while t + k * 0.045 < e - 0.02 or k == 0:
            ops.append([r3(t + k * 0.045), 'play', 'write', 6])
            k += 1
    # a frase inteira acende (a chama pegando na escrita e a escrita do jogo, símbolo a símbolo, da esquerda para a direita)
    ops.append([r3(T['phrase']), 'play', 'ignite', 0.5, 'tocha'])
    syms = L['phrase_syms'] or [T['phrase'] + 0.05 + i * (T['phrase_end'] - T['phrase'] - 0.05) / max(1, PHRASE_N - 1) for i in range(PHRASE_N)]
    n = len(syms)
    for i, t in enumerate(syms):
        ops += glyph_ops(r3(t), i, n, -0.5 + i / max(1, n - 1))
    # a porta de pedra sobe (a pedra e o violoncelo grave do jogo) e bate lá no alto
    ops.append([r3(T['door_up']), 'play', 'door', 1])
    ops.append([r3(T['door_top']), 'sample', 'doorclose1', 0.85, 0.85, 0.45, 0])
    # a descida: passos lentos na escada
    for t in L['steps_down']:
        ops.append([r3(t), 'steps', 'stair', 1, 0])
    # o nicho: o brilho em que o dado ganha a face (o som que o jogo toca ali)
    ops.append([r3(T['crack']), 'play', 'altarCrack', 1])
    ops.append([r3(T['glow']), 'play', 'altarGlow', 1])
    return ops


def layers():
    """o que o motor do jogo grava: as duas músicas e os efeitos"""
    return {
        'musica1': {'secs': 150, 'seed': 101, 'dry': True, 'ops': [[0, 'musicTest', {'rest': 2}], [0, 'ambient', {'calm': False, 'size': 0.6}], [0, 'scene', 'game', 0]]},
        'musica2': {'secs': 110, 'seed': 202, 'dry': True,
                    'ops': [[0, 'musicTest', {'rest': 2}], [0, 'ambient', {'calm': False, 'size': 0.6, 'chapter': 2}], [0, 'scene', 'game', 0]]},
        'efeitos': {'secs': T['len'], 'seed': 303, 'dry': True, 'ops': efeitos_ops()},
    }


def record():
    want = layers()
    todo = {}
    for k, v in want.items():
        h = hashlib.sha1(json.dumps(v, sort_keys=True).encode()).hexdigest()[:12]
        hp = os.path.join(CAM, k + '.hash')
        if args.gravar or not os.path.exists(os.path.join(CAM, k + '.wav')) or not os.path.exists(hp) or open(hp).read() != h:
            todo[k] = v
            v['_hash'] = h
    if todo:
        spec = os.path.join(CAM, 'gravar.json')
        json.dump({k: {kk: vv for kk, vv in v.items() if kk != '_hash'} for k, v in todo.items()}, open(spec, 'w'))
        subprocess.run(['node', os.path.join(HERE, 'trailer_audio_v4.mjs'), spec, CAM], check=True, cwd=APP)
        for k, v in todo.items():
            open(os.path.join(CAM, k + '.hash'), 'w').write(v['_hash'])
    out = {}
    for k in want:
        with wave.open(os.path.join(CAM, k + '.wav')) as w:
            x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
        out[k] = x.reshape(-1, 2).T.copy()
    return out


print('o motor do jogo grava (ou reaproveita) as camadas...')
LAY = record()


def excerpt(x, off, t0, t1, fin=1.0, fout=0.05):
    """um trecho da gravação (a partir de `off` s) posto em [t0, t1] do trailer, com fades"""
    y = np.zeros((2, N))
    a, b = int(round(t0 * SR)), int(round(t1 * SR))
    o = int(round(off * SR))
    seg = x[:, o: o + (b - a)]
    y[:, a: a + seg.shape[1]] = seg
    e = np.clip((tt - t0) / max(fin, 1e-3), 0, 1) * np.clip((t1 - tt) / max(fout, 1e-3), 0, 1)
    return y * e


# ───────────────────────────── 2. o que sai daqui (arquivos do jogo e notas do FluidR3_GM) ─────────────────────────────
# 0:00–0:03 · o preto: o vento baixo (a gravação do vento do jogo, abafada) e as goteiras com o eco da pedra
w = sfx('wind')
wseg = lowpass(w[int(2.0 * SR): int(2.0 * SR) + int((T['impact'] + 0.5) * SR)], 900)
wseg *= np.interp(np.arange(len(wseg)) / SR, [0, 0.8, T['fall'], T['impact']], [0, 1, 1, 0.6])
put('amb', 0.0, wseg, 0.16, 0.0, 0.2, 0.0)
for t, f, v, pan in [(0.55, 'drip', 0.26, -0.3), (1.65, 'drip2', 0.2, 0.35), (2.45, 'drip', 0.16, 0.1)]:
    put('amb', t, fades(sfx(f)[: int(0.55 * SR)], 0.002, 0.05), v, pan, 0.4, 0.8)
# a queda: um sopro discreto do ar caindo (o 'shaftFall' do jogo, a gravação mais lenta), crescendo até o impacto
sw = lowpass(resamp(sfx('sweep'), 0.75), 2500)
sw = sw[: int((T['impact'] - T['fall']) * SR)] if len(sw) > (T['impact'] - T['fall']) * SR else sw
sw = fades(sw, 0.6, 0.01) * np.linspace(0.4, 1.0, len(sw))
put('amb', T['impact'] - len(sw) / SR, sw, 0.22, 0.0, 0.3, 0.0)
# o IMPACTO: seco e forte (o baque do dado no poço do jogo: o 'land' grave e o tímpano; o tambor de tronco por baixo)
hi = T['impact']
HITS.append((hi, 'impacto'))
put('impact', hi, resamp(sfx('land'), 0.6), 1.0, 0.0, 0.05, 0.25)
put('impact', hi, lowpass(resamp(sfx('boom'), 0.7), 900), 0.55, 0.0, 0.0, 0.2)
note('impact', hi, 'timpani', 43, 0.45, hall=0.1, cave=0.2)
note('impact', hi, 'acoustic_grand_piano', 26, 0.3, hall=0.05, cave=0.2)

# 0:41–0:46 · a descida (sem música): o ar muda do quente para o frio. O fogo da sala de cima vai ficando para trás; o ar parado e as gotas
# do capítulo 2 chegam (as gravações do ambiente do jogo)
d0, d1 = T['descent'], T['niche']
cr = sfx('crackle')[int(0.6 * SR): int(0.6 * SR) + int((d1 - d0) * SR)]
put('cold', d0, fades(cr * np.interp(np.arange(len(cr)) / SR, [0, 0.4, 2.6, d1 - d0], [0, 1, 0, 0]), 0.01, 0.1), 0.22, 0.2, 0.2, 0.0)
air = sfx('c2_air')
ai = air[: int((T['deep'] - d0 + 0.5) * SR)]
put('cold', d0, fades(ai * np.interp(np.arange(len(ai)) / SR, [0, 1.5, 4.0, T['deep'] - d0], [0, 0.2, 1, 0.8]), 0.05, 0.6), 0.35, 0.0, 0.2, 0.0)
for t, f, v, pan in [(d0 + 3.1, 'drip2', 0.22, -0.35), (d0 + 4.4, 'drip', 0.18, 0.4), (d0 + 6.3, 'drip2', 0.16, 0.2)]:
    put('cold', t, fades(sfx(f)[: int(0.55 * SR)], 0.002, 0.05), v, pan, 0.4, 0.8)

# 0:55–1:00 · o corredor que se desfaz: a pedra se partindo, assentando e caindo; os glifos soltos (a escrita do jogo, de longe)
c0 = T['corridor']
D = T['light'] - c0
for d, f, v, rate, pan in [(0.1, 'settle', 0.45, 0.9, -0.3), (0.6, 'heavy_drag', 0.3, 0.8, 0.3), (1.3, 'stone_fall', 0.4, 0.9, -0.2),
                           (2.2, 'settle', 0.35, 1.05, 0.35), (2.9, 'step_rubble_l', 0.3, 1.1, -0.4), (3.3, 'stone_fall', 0.35, 1.0, 0.25),
                           (4.0, 'settle', 0.3, 1.2, -0.1)]:
    if d < D - 0.2:
        put('fx', c0 + d, fades(resamp(sfx(f), rate)), v, pan, 0.4, 0.4)
for i, d in enumerate([0.8, 1.7, 2.5, 3.4, 4.1]):
    if d < D - 0.3:
        m = [81, 76, 84, 79, 86][i]
        note('fx', c0 + d, 'celesta', m, 0.1, hall=0.7, pan=(-0.5, 0.4, -0.2, 0.5, 0.0)[i])

# 1:00–1:02 · a luz forte: um crescendo curto (o prato ao contrário, as cordas e o coro em ré abrindo, o rufo) que para no APAGÃO
l0, l1 = T['light'], T['blackout']
x = smp('reverse_cymbal', 60)
pk = int(np.argmax(np.abs(x)))
y = highpass(x[: pk + 1], 200)
y = fades(y, 0.3, 0.01)
put('light', l1 - len(y) / SR, y, 0.5, 0.0, 0.3, 0.0)
for k, m in enumerate([50, 57, 62, 69]):
    note('light', l0, 'string_ensemble_1', m, 0.12, dur=l1 - l0, a=1.2, r=0.01, pan=(k - 1.5) * 0.3, hall=0.5, swell=(0.3, 1.4))
for k, m in enumerate([57, 62, 66]):
    note('light', l0 + 0.3, 'choir_aahs', m, 0.08, dur=l1 - l0 - 0.3, a=1.0, r=0.01, pan=(1 - k) * 0.3, hall=0.6, swell=(0.3, 1.5))
t = l0 + 0.4
k = 0
while t < l1 - 0.03:
    u = (t - l0) / (l1 - l0)
    note('light', t, 'timpani', 38, 0.05 + 0.3 * u ** 1.5, dur=0.25, r=0.2, pan=(-0.1 if k % 2 else 0.1), hall=0.3)
    t += 0.066
    k += 1

# 1:02–1:07 · no escuro: só os passos ecoando, como sobre o abismo (a pedra do jogo numa sala enorme, sem música)
for i, t in enumerate(L['steps_dark']):
    f = 'step_stone_l' if i % 2 == 0 else 'step_stone_r'
    put('dark', t, fades(sfx(f), 0.001, 0.05), 0.22, (-0.12 if i % 2 == 0 else 0.12), 0.15, 1.1)
# o tremor: um rumor grave (o tambor de tronco bem lento e abafado, o tímpano em ppp e pedrisco), e então nada
r0 = T['tremor']
put('dark', r0, fades(lowpass(resamp(sfx('boom'), 0.45), 260), 0.15, 0.3), 0.9, 0.0, 0.0, 0.6)
t, k = r0 + 0.05, 0
while t < T['silence'] - 0.15:
    note('dark', t, 'timpani', 33, 0.08 + 0.05 * np.sin(np.pi * (t - r0) / (T['silence'] - r0)), dur=0.25, r=0.2, lp=300, hall=0.2, cave=0.3)
    t += 0.07
    k += 1
put('dark', r0 + 0.3, fades(resamp(sfx('settle'), 0.8)), 0.25, 0.2, 0.2, 0.5)

# 1:09–1:15 · a REVELAÇÃO do Juiz: grave e cerimonial, crescendo com as linhas de luz. O ré do contrabaixo e do violoncelo sobe do nada; cada
# linha de luz acrescenta uma voz do coro (ré, lá, ré) e uma nota grave da harpa; o losango acende com os sinos tubulares; o rufo baixo
# cresce até o corte; o cinzel talha a linha
j0, jc = T['judge'], T['cut']
note('judge', j0, 'contrabass', 26, 0.3, dur=jc - j0, a=2.5, r=0.01, hall=0.3, cave=0.4, swell=(0.5, 1.4))
note('judge', j0 + 0.2, 'cello', 38, 0.16, dur=jc - j0 - 0.2, a=2.5, r=0.01, hall=0.4, cave=0.3, swell=(0.5, 1.5))
for i, t in enumerate(L['lines']):
    HITS.append((t, f'linha de luz {i + 1}'))
    m = [50, 57, 62, 69][min(i, 3)]
    note('judge', t, 'choir_aahs', m, 0.07 + 0.01 * i, dur=jc - t, a=1.2, r=0.01, pan=(-0.3, 0.3, 0.0, 0.15)[min(i, 3)], hall=0.6, cave=0.4, swell=(0.6, 1.3))
    note('judge', t, 'orchestral_harp', 38 + [0, 7, 12, 19][min(i, 3)], 0.22, hall=0.5, cave=0.5, pan=(-0.3, 0.3, 0.0, 0.15)[min(i, 3)])
    note('judge', t, 'timpani', 38, 0.22 + 0.06 * i, hall=0.3, cave=0.5)
lz = T['losango']
HITS.append((lz, 'o losango'))
note('judge', lz, 'tubular_bells', 62, 0.28, hall=0.6, cave=0.6, pan=-0.1)
note('judge', lz + 0.02, 'tubular_bells', 69, 0.18, hall=0.6, cave=0.6, pan=0.15)
for k, m in enumerate([62, 69]):
    note('judge', lz, 'string_ensemble_1', m, 0.07, dur=jc - lz, a=1.0, r=0.01, pan=(k - 0.5) * 0.4, hall=0.6, swell=(0.6, 1.4))
t, k = lz + 0.4, 0
while t < jc - 0.02:
    u = (t - lz) / max(0.1, jc - lz)
    note('judge', t, 'timpani', 38, 0.04 + 0.22 * u ** 1.5, dur=0.25, r=0.2, pan=(-0.1 if k % 2 else 0.1), hall=0.3, cave=0.2)
    t += 0.068
    k += 1
# o cinzel: pedra em pedra, curto e agudo (um pedaço da queda de pedra do jogo, mais depressa), cada vez mais junto; a última no fim da linha
t, k = T['chisel'], 0
taps = []
while t < T['chisel_end'] - 0.1:
    taps.append(t)
    t += max(0.16, 0.3 - 0.012 * k)
    k += 1
taps.append(T['chisel_end'])
for i, t in enumerate(taps):
    y = fades(resamp(sfx('stone_fall')[int(1.0 * SR): int(1.13 * SR)], 1.65 + 0.06 * (i % 3)), 0.001, 0.03)
    put('judge', t, highpass(y, 400), 0.4 if i < len(taps) - 1 else 0.55, 0.12 * ((i % 3) - 1), 0.3, 0.2)

# 1:15 · o logo: um baque grave (o baque do dado, o tambor de tronco, o taiko grave e o tímpano), uma vez
lg = T['logo']
HITS.append((lg, 'logo'))
put('logo', lg, resamp(sfx('land'), 0.6), 0.7, 0.0, 0.2, 0.5)
put('logo', lg, lowpass(resamp(sfx('boom'), 0.7), 900), 0.7, 0.0, 0.1, 0.6)
note('logo', lg, 'taiko_drum', 30, 0.5, hall=0.2, cave=0.6)
note('logo', lg, 'timpani', 38, 0.5, hall=0.3, cave=0.5)


# ───────────────────────────── a reverberação (processamento) ─────────────────────────────
def make_ir(rt_lo, rt_mid, rt_hi, length, pre=0.012):
    n = int(length * SR)
    t = np.arange(n) / SR
    ir = np.zeros((2, n))
    for c in range(2):
        W = np.fft.rfft(rng.standard_normal(n))
        f = np.fft.rfftfreq(n, 1 / SR)
        out = np.zeros(n)
        for band, rt in ((W * (f < 300), rt_lo), (W * ((f >= 300) & (f < 3500)), rt_mid), (W * (f >= 3500), rt_hi)):
            out += np.fft.irfft(band, n) * np.exp(-6.91 * t / rt)
        out *= np.clip(t / 0.03, 0, 1)
        for d, g in [(0.011, 0.5), (0.019, 0.38), (0.027, 0.3), (0.041, 0.24), (0.053, 0.2), (0.071, 0.14)]:
            out[int((d + 0.002 * c + rng.uniform(0, 0.002)) * SR)] += g * (1 if rng.uniform() > 0.5 else -1) * 3
        out = np.concatenate([np.zeros(int(pre * SR)), out[: n - int(pre * SR)]])
        ir[c] = out / np.sqrt(np.sum(out ** 2))
    return ir


def convolve(x, ir):
    nz = np.nonzero(np.any(x != 0, axis=0))[0]
    y = np.zeros_like(x)
    if len(nz) == 0:
        return y
    a, b = nz[0], nz[-1] + 1
    Lr = ir.shape[1]
    M = 1 << int(np.ceil(np.log2(b - a + Lr)))
    for c in range(2):
        r = np.fft.irfft(np.fft.rfft(x[c, a:b], M) * np.fft.rfft(ir[c], M))
        e = min(N, b + Lr)
        y[c, a:e] = r[: e - a]
    return y


IR_HALL = make_ir(2.9, 2.5, 1.3, 3.6)
IR_CAVE = make_ir(6.0, 4.8, 2.0, 7.0, pre=0.03)  # (o abismo: a pedra enorme)


def gate(a, b, fin=0.004, fout=0.012):
    return np.clip((tt - a) / fin + 1, 0, 1) * np.clip(1 - (tt - b) / fout, 0, 1)


SUB = {k: B.dry + 0.5 * convolve(B.hall, IR_HALL) + 0.55 * convolve(B.cave, IR_CAVE) for k, B in BUS.items()}

# ───────────────────────────── a mistura ─────────────────────────────
b2 = T['black2']
# a música do capítulo 1, do dado na mão até o preto da porta (um trecho do meio da frase, já no volume cheio; mais baixa sob a fala do
# dado, cheia nos braseiros; abre espaço para a porta; corta no preto)
M1_OFF = 22.0
mus1 = excerpt(LAY['musica1'], M1_OFF, T['hand'] - 0.3, b2, fin=1.8, fout=0.04)
mus1 *= 10 ** (np.interp(tt, [0, T['brz'] - 0.6, T['brz'], T['door_up'] - 0.2, T['door_up'] + 0.3, b2], [-4, -4, 0, 0, -3, -3]) / 20)
# a do capítulo 2, bem baixa, nos três lugares fundos e no corredor; some na luz forte
M2_OFF = 10.0
mus2 = excerpt(LAY['musica2'], M2_OFF, T['deep'], T['blackout'], fin=1.2, fout=1.0)
mus2 *= 10 ** (np.interp(tt, [0, T['corridor'], T['light'], T['blackout']], [-9, -9, -11, -20]) / 20)
fx = LAY['efeitos'][:, :N]
if fx.shape[1] < N:
    fx = np.pad(fx, ((0, 0), (0, N - fx.shape[1])))
# (os efeitos do motor: na frente da música; nos pretos, cortados com a sala)
fx = fx * gate(T['hand'] - 0.5, b2 - 0.01, fout=0.04) + fx * gate(b2 + 0.5, T['deep'] - 0.01, fin=0.01, fout=0.4)

# (o equilíbrio entre os efeitos do motor: o resolvido da lousa, a porta e o nicho são fortes no jogo; aqui ficam um pouco abaixo, para a
# revelação do Juiz ser o maior momento)
fx = fx * 10 ** (np.interp(tt, [0, T['lousa_ok'] - 0.1, T['lousa_ok'], T['plate'] - 0.2, T['plate'], T['door_up'] - 0.1, T['door_up'],
                                T['black2'], T['niche'] - 0.1, T['niche'], T['deep']], [0, 0, -2.5, -2.5, 0, 0, -1.5, -1.5, 0, -4.5, -4.5]) / 20)
G = {'amb': 1.0, 'impact': 1.0, 'fx': 1.0, 'light': 1.0, 'dark': 1.0, 'judge': 1.0, 'logo': 1.0}
mix = np.zeros((2, N))
mix += mus1 * 1.0 + mus2 * 1.0 + fx * 0.9
mix += SUB['amb'] * gate(-1, T['impact'] - 0.004, fout=0.004)
mix += SUB['impact'] * np.where(tt < T['impact'], 0, np.interp(tt, [T['impact'], T['impact'] + 0.2, T['impact'] + 0.7, T['impact'] + 1.6], [1, 0.6, 0.12, 0]))
mix += SUB['cold'] * gate(T['black2'] + 0.5, T['deep'] + 0.6, fout=0.6)
mix += SUB['fx'] * gate(T['corridor'] - 0.1, T['blackout'] - 0.004, fout=0.004)
mix += SUB['light'] * gate(T['light'] - 0.1, T['blackout'] - 0.004, fout=0.004)
mix += SUB['dark'] * gate(T['blackout'] + 0.1, T['silence'] + 0.25, fout=0.25)
mix += 1.25 * SUB['judge'] * gate(T['judge'] - 0.01, T['cut'] - 0.006, fout=0.006)
mix += SUB['logo'] * gate(T['logo'] - 0.001, T['len'], fin=0.001) * np.interp(tt, [0, T['len'] - 0.8, T['len']], [1, 1, 0])
mix = np.stack([highpass(mix[c], 28, 4) for c in range(2)])

# o silêncio absoluto: o apagão (até o 1º passo), o silêncio depois do tremor, o corte final até o logo
ZERO = [(T['blackout'], T['blackout'] + 0.1), (T['silence'] + 0.5, T['judge']), (T['cut'], T['logo'])]


def zero(y):
    for a, b in ZERO:
        y[:, round(a * SR): round(b * SR)] = 0
    return y


mix = zero(mix)
if args.conferir:
    def db(x):
        return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    parts = {'música 1': mus1, 'música 2': mus2, 'efeitos do jogo': fx * 0.9, **{k: SUB[k] for k in SUB}}
    for k, x in parts.items():
        print(f'  {k:16s} ' + ' '.join(f'{i}:{db(x[:, i * SR:(i + 1) * SR]):.0f}' for i in range(0, int(T['len']), 2) if db(x[:, i * SR:(i + 2) * SR]) > -70))

# ───────────────────────────── masterização: −16 LUFS, pico real ≤ −1 dBTP ─────────────────────────────
raw = os.path.join(OUT, 'mix_v4.f32')
(mix.T / max(1.0, np.abs(mix).max() / 4)).astype('<f4').tofile(raw)


def measure(src):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *src, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = r[r.rfind('Summary:'):]
    return float(s.split('I:')[1].split('LUFS')[0]), float(s.split('Peak:')[1].split('dBFS')[0]), float(s.split('LRA:')[1].split('LU')[0])


def write24(path, y):
    q = np.clip(np.round(y.T * 8388607), -8388608, 8388607).astype('<i4').reshape(-1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(q.view(np.uint8).reshape(-1, 4)[:, :3].tobytes())


RAWIN = ['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', raw]
I0, TP0, _ = measure(RAWIN)
print(f'mistura: {I0:.1f} LUFS, pico real {TP0:.1f} dBTP')
wav = os.path.join(OUT, 'trailer_audio_v4.wav')
LUFS = -16.0
g = LUFS - I0
for _ in range(8):
    af = f'volume={g:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=1.5:release=80:level=disabled:latency=1,aresample={SR}'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *RAWIN, '-af', af, '-c:a', 'pcm_s24le', '-t', f"{T['len']:.3f}", wav], check=True)
    write24(wav, zero(decode(wav, 2)))
    I, TP, LRA = measure(['-i', wav])
    print(f'  ganho {g:+.2f} dB → {I:.2f} LUFS, {TP:.2f} dBTP, LRA {LRA:.1f} LU')
    if abs(I - LUFS) < 0.08:
        break
    g += LUFS - I
if args.conferir:  # quanto o limitador tirou (o pior de cada segundo)
    pre = np.fromfile(raw, '<f4').reshape(-1, 2).mean(1).astype(np.float64) * 10 ** (g / 20)
    post = decode(wav, 2).mean(0)[: len(pre)]
    w = int(0.01 * SR)
    k = len(post) // w
    gr = 20 * np.log10((np.sqrt(np.mean(post[: k * w].reshape(k, w) ** 2, 1)) + 1e-9) / (np.sqrt(np.mean(pre[: k * w].reshape(k, w) ** 2, 1)) + 1e-9))
    print('limitador (dB): ' + ' '.join(f'{i}:{gr[i * 100:(i + 1) * 100].min():.1f}' for i in range(int(T['len'])) if gr[i * 100:(i + 1) * 100].min() < -0.5))
os.remove(raw)
m4a = os.path.join(OUT, 'trailer_audio_v4.m4a')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'aac', '-b:a', '256k', '-ar', str(SR), m4a], check=True)
Im, TPm, _ = measure(['-i', m4a])
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav], capture_output=True, text=True).stdout)
print(f'pronto: {wav} ({dur:.3f} s) e {m4a} ({Im:.2f} LUFS, {TPm:.2f} dBTP)')
json.dump({'tempos': T, 'listas': {k: [round(float(x), 3) for x in v] for k, v in L.items()}, 'golpes': sorted(HITS)},
          open(os.path.join(OUT, 'trailer_audio_v4.json'), 'w'), indent=1, ensure_ascii=False)
if TP > -1.0 or TPm > -1.0:
    sys.exit('o pico real passou de -1 dBTP')
