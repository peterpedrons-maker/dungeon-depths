#!/usr/bin/env python3
"""A TRILHA DO TRAILER de «Sentença», VERSÃO 5 (docs/TRAILER_ROTEIRO.md, «Versão 5»), casada com a imagem já montada (montar5.py).

O que o Pedro pediu (14/12; ele recusou a v1, com o começo «estranho» de gota, rangido e garrafa soprada, e a v3, «épica até demais»):
  1. a música é a do PRÓPRIO JOGO, a do capítulo 1, gravada pelo próprio motor (sem reescrever nada; aqui só se escolhe o trecho, o volume e
     onde ela entra e sai);
  2. 0:00–0:03 no preto, só o vento e as goteiras do Poço, baixinho; na queda do dado, o ar; o corte para o preto com o baque;
  3. a conversa do dado: o balão e o giz dos glifos;
  4. os mecanismos: a música por baixo e o som de verdade de cada evento, no quadro (nada de tímpano em cada corte);
  5. «Go deeper.» e a ponte: a música baixa e some, o vento frio da fenda;
  6. o fim: o corredor com o som da sala; do escuro em diante SEM música, só os passos; o tremor e então silêncio de verdade; na revelação
     um efeito discreto e cerimonial; o talhar de cada símbolo; no logo, o baque do dado uma vez;
  7. só gravações reais (os CC0 do jogo e o FluidR3_GM); −14 LUFS integrado, pico real ≤ −1 dBTP, estéreo, 48 kHz, a duração exata do vídeo.

Como se faz:
  · o motor de som do jogo grava cada CAMADA (trilha5.mjs, semente fixa): o som de cada plano refeito a partir do REGISTRO das chamadas que o
    jogo fez durante a gravação da imagem (planos_<plano>.json, juiz5.json, abertura5_normal.json: as mesmas funções, nos mesmos instantes),
    a música do capítulo 1 (uma frase de dois acordes, Lá menor e Fá, e a coda do jogo, com a harpa que desce) e as poucas camadas montadas
    aqui com as funções do motor (o Poço, a queda, o baque, o vento da fenda, o grave da revelação, o cinzel);
  · aqui: cada camada é posta no tempo do trailer pelo edl.json (cada plano no seu corte), com fades curtos nos cortes; volumes por trecho;
    os silêncios são zero digital; masterização com limitador de pico real.
Tirados do som dos planos: o giz do Escrivão do outro lado da fenda (C1/C2: ele não aparece, e o som dele não pode dar pista antes da hora,
HISTORIA.md E2/E3), o lápis do caderno (`uinew`, interface) e a Casa «respirando» por sorteio (rangidos e graves ao acaso).

    python3 tools/trailer/v5/trilha5.py --dir <pasta do trailer: edl.json, planos_*.json, juiz5.json, abertura5_normal.json,
                                        video_sem_som.mp4> [--out PASTA] [--gravar] [--conferir]
Sai <out>/trilha.wav (estéreo, 48 kHz, 24 bits), <out>/sentenca_trailer_v5.mp4 (o vídeo copiado, áudio AAC 256k) e <out>/trilha5.json
(as medidas). As camadas ficam em <out>/trilha5_camadas e só são gravadas de novo se o que elas tocam mudar (ou com --gravar).

VERSÃO 6 (--v6, pedido do Pedro, 14/12; vídeo video_sem_som_v6.mp4, edl_v6.json, 78,58 s):
    python3 tools/trailer/v5/trilha5.py --dir <pasta do v6> --ref <pasta da v5>/trilha5.json --v6 [--conferir]
  (a pasta da v5 precisa ter também o trilha5b.json: o ganho final parte do da v5b). Até o Juiz é a v5b (os mesmos cortes; o som dos
  planos regravados vem do registro novo, com os mesmos instantes). O fim: o coro segura o Lá maior até o brilho; o brilho que corre a frase
  (71,465 → 72,165) é a harpa subindo em Lá maior da esquerda para a direita, com a celesta baixinho e o eco, e o acorde grave da harpa com um
  sino tubular leve quando a luz chega à última letra; o coro abre (+1,5 dB, o mi no alto e as cordas) e assenta com o brilho (73,065); em
  73,583 (o 1º quadro preto) corte seco de tudo e o TUM (o baque do começo); a cauda dele no preto; no logo só um sopro grave (o ar do Poço do
  começo, e uma rajada lenta e abafada). Sai trilha_v6.wav, sentenca_trailer_v6.mp4 e trilha6.json (com a conferência do corte e do TUM).
"""
import argparse
import hashlib
import json
import os
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SR = 48000

ap = argparse.ArgumentParser()
ap.add_argument('--dir', default=os.environ.get('TRAILER_OUT'), help='a pasta da gravação do trailer (edl.json, planos_*.json...)')
ap.add_argument('--out', default=None, help='onde sai a trilha (padrão: a própria pasta)')
ap.add_argument('--gravar', action='store_true', help='grava de novo todas as camadas do motor do jogo')
ap.add_argument('--conferir', action='store_true', help='imprime o nível de cada trecho e os ataques de cada evento')
ap.add_argument('--v5b', action='store_true', help='o FIM da versão 5b (pedido do Pedro, 14/12): de 0:49,9 ao corte do logo, só um coro (vozes reais do '
                'FluidR3_GM) com cordas graves por baixo, os passos, o tremor e o cinzel na pedra; sai trilha_v5b.wav e sentenca_trailer_v5b.mp4')
ap.add_argument('--v6', action='store_true', help='a VERSÃO 6 (pedido do Pedro, 14/12): a mesma trilha da v5b até o Juiz (cortes iguais; os planos '
                'regravados seguem o registro novo), e o FIM novo: o coro segura até o brilho dourado correr a frase (harpa e celesta reais, o coro '
                'abre e assenta), o corte seco para o preto com o TUM (o baque do começo), 1 s de preto, e no logo só um sopro grave (o vento do '
                'Poço do começo). Lê edl_v6.json; sai trilha_v6.wav, sentenca_trailer_v6.mp4 e trilha6.json')
ap.add_argument('--ref', default=None, help='(v5b/v6) o trilha5.json da v5 aprovada (os ganhos da mistura); padrão: <out>/trilha5.json')
args = ap.parse_args()
if not args.dir:
    sys.exit('falta --dir (ou TRAILER_OUT)')
V6 = args.v6
V5B = args.v5b or V6  # (a v6 segue o fim da v5b: o coro, sem o `altarGlow` nem o sino)
D = args.dir.rstrip('/') + '/'
OUT = (args.out or args.dir).rstrip('/') + '/'
CAM = OUT + 'trilha5_camadas/'
os.makedirs(CAM, exist_ok=True)

E = json.load(open(D + ('edl_v6.json' if V6 else 'edl.json')))
FPS = E['qps']
N = E['quadros'] * SR // FPS  # (a duração exata do vídeo, em amostras: 1813 quadros = 3 626 000)
LEN = N / SR
tt = np.arange(N) / SR

# ───────────────────────────── a linha do tempo (tudo vem do edl.json) ─────────────────────────────
SEGS = [c for c in E['cortes']]
CLIPS = [(c['clipe'][:-4], c['trecho_do_clipe'][0], c['trecho_do_clipe'][1], c['inicio'], c['fim']) for c in SEGS if c['tipo'] == 'clipe']


def sync(som, plano=None):
    return [s['t'] for s in E['sincronia'] if s['som'] == som and (plano is None or s['plano'] == plano)]


def seg(clipe, k=0):
    """o k-ésimo corte do clipe: (a, b) no clipe, (t0, t1) no trailer"""
    return [c for c in CLIPS if c[0] == clipe][k]


TXT = [(c['inicio'], c['fim']) for c in SEGS if c['tipo'] == 'texto']
T = dict(
    a1=seg('A1')[3], a2=seg('A2')[3], learn=TXT[1][0], b1=seg('B1')[3], b10=seg('B10')[3], deeper=TXT[2][0], c1=seg('C1')[3],
    c2=seg('C2')[3], f1=seg('F1')[3], f2=seg('F2', 0)[3], f2b=seg('F2', 1)[3], f3=seg('F3')[3], logo=seg('logo')[3],
    fall=sync('shaftFall', 'A1')[0], impact=sync('baque', 'A1')[0], dark=sync('escuro', 'F2')[0], tremor=sync('houseSettle', 'F2')[0],
    reveal=sync('revela_contorno', 'F3')[0], ecos=sync('ecos', 'F3')[0], top=sync('contorno_no_alto', 'F3')[0],
    sopro=sync('sopro_1', 'F3')[0], sopro_end=sync('sopro_2', 'F3')[0], losango=sync('fala_losango', 'F3')[0],
    line=sync('linha_1', 'F3')[0], line_end=sync('linha_2', 'F3')[0], logo_hit=sync('logo_bate', 'logo')[0], door=sync('door', 'B10')[0],
    fim3=seg('F3')[4],  # (o fim da sala do Juiz na imagem: na v5 é o próprio corte para o logo; na v6, o corte para o preto)
)
if V6:
    # o fim da v6: a frase inteira, o brilho dourado (sai da 1ª letra, chega à última, assenta), o corte para o preto (o TUM, no 1º quadro
    # preto, no limite exato do quadro) e o logo
    T.update(frase=sync('fim_da_frase', 'F3')[0], br1=sync('brilho_1', 'F3')[0], br2=sync('brilho_2', 'F3')[0], br3=sync('brilho_3', 'F3')[0],
             tum=round(sync('tum', 'preto')[0] * FPS) / FPS, logo_in=sync('logo_entra', 'logo')[0], soon=sync('coming_soon', 'logo')[0])
    T['fim3'] = T['tum']  # (73,5833: o 1º quadro preto, 1766/24)
SYMS = sorted(t for s in E['sincronia'] if s['som'].startswith('simbolos_') for t in [s['t']])
SILENCE_TREMOR = T['f3'] - 0.27  # (o tremor sai até aqui; daí até a revelação, nada)
ZERO = [(SILENCE_TREMOR, T['reveal'] - 0.004), (T['logo'], T['logo_hit'] - 0.001), (LEN - 0.25, LEN)]  # os silêncios de verdade (zero digital)
if V6:
    ZERO = [(SILENCE_TREMOR, T['reveal'] - 0.004), (LEN - 0.25, LEN)]  # (o preto depois do corte não é zero: é a cauda do TUM)

# ───────────────────────────── 1. as camadas que o motor do jogo grava ─────────────────────────────
PRE = 3.0  # (s) o som dos planos começa antes do clipe: os laços (fogo, vento, corrente) já chegam soando
FORA = {'scene', 'leaveTitle', 'titleMusic', 'gameMusic', 'listMusic', 'musicTest', 'silence', 'prepare', 'unlock', 'init', 'suspend',
        'setMode', 'setVolumes', 'decode', 'debug', 'music'}
CALADA = [0, 'set', [{'nextBreath': 1e9, 'nextIron': 1e9}]]  # (a Casa não "respira" por sorteio, nem o ferro range lá longe)
QUIETO = [0, 'set', [{'nextBreath': 1e9, 'nextIron': 1e9, 'nextGust': 1e9, 'nextDrip': 1e9}]]  # (e sem rajada nem gota ao acaso)
TICK = 512 / SR


def r4(x):
    return round(float(x), 4)


def from_log(snd, drop=lambda s: False, t_min=-PRE, t_max=1e9, shift=PRE):
    """as chamadas que o JOGO fez ao motor (d = 0) durante a gravação da imagem, nos mesmos instantes"""
    return [CALADA] + [[r4(s[0] + shift), s[1], s[2]] for s in snd
                       if s[3] == 0 and s[1] not in FORA and t_min <= s[0] < t_max and not drop(s)]


def is_ui(s):
    return s[1] == 'play' and s[2] and s[2][0] in ('uinew', 'uiblip', 'uiflip', 'uiopen', 'uiclose')


def escrivao(s):
    # o giz dele riscando do outro lado da fenda, o risco voltando no pilar e a escrita dele (C1/C2): ele não está na imagem
    return s[1] == 'play' and s[2] and s[2][0] in ('giz', 'write')


POCO = {'wind': 0.46, 'size': 0.3, 'drip': 0, 'dripPan': -0.27, 'calm': False, 'paused': False}  # (o Poço, como no registro da abertura)


def jobs():
    J = {}
    # ── os planos B (os mecanismos) e C (a ponte): o som que o jogo fez, refeito
    for nm in ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'C1', 'C2']:
        p = json.load(open(D + f'planos_{nm}.json'))
        drop = (lambda s: is_ui(s) or escrivao(s)) if nm.startswith('C') else is_ui
        J['plano_' + nm] = {'secs': p['dur'] + PRE + 1.5, 'seed': 500 + len(J), 'music': False, 'dry': False, 'tick': 0,
                            'ops': from_log(p['snd'], drop, t_max=p['dur'] + 1.5)}
    # ── a sala do Juiz numa tomada só (juiz5.json): o corredor, o branco, o escuro, o tremor, a revelação e a linha talhada.
    #    «sala» com o ar da sala (o corredor); «seco» sem ele (no escuro, só os passos); «f3» sem o tremor (a cauda dele não pode passar
    #    para a revelação: ali é silêncio)
    jz = json.load(open(D + 'juiz5.json'))
    secs = jz['quadros'] / FPS + PRE + 1
    J['tomada_sala'] = {'secs': secs, 'seed': 701, 'music': False, 'dry': False, 'tick': 0, 'ops': from_log(jz['snd'])}
    J['tomada_seco'] = {'secs': secs, 'seed': 701, 'music': False, 'dry': True, 'tick': 0, 'ops': from_log(jz['snd'])}
    J['tomada_f3'] = {'secs': secs, 'seed': 701, 'music': False, 'dry': True, 'tick': 0,
                      'ops': from_log(jz['snd'], lambda s: s[1] == 'play' and s[2][0] == 'houseSettle')}
    # ── A MÚSICA DO JOGO (capítulo 1, audio.ts): uma frase de dois acordes (Lá menor, Fá) e a coda (o Lá menor que resolve, a harpa descendo).
    #    A semente escolhe a harpa, a celesta e a flauta da frase (as notas, os acordes e os instrumentos são os do jogo)
    J['musica'] = {'secs': 56, 'seed': MUSIC_SEED, 'music': True, 'dry': True, 'tick': TICK,
                   'ops': [QUIETO, [0, 'ambient', [{'wind': 0, 'size': 0.6, 'drip': 0, 'dripPan': 0, 'calm': False, 'paused': False}]],
                           [0, 'musicTest', [{'chords': 2, 'rest': 999}]], [0, 'scene', ['game', {'wait': 0}]]]}
    # ── O POÇO (0:00–0:15): o vento e o ar da sala da abertura, e as goteiras (as chamadas que o motor faz ali, com os mesmos valores do
    #    registro da abertura). A camada começa 4 s antes do trailer (o vento já chega soprando)
    P0 = 4.0
    amb = [QUIETO, [0, 'ambient', [POCO]]]
    near = lambda t, rate, off, v=0.205, pan=-0.27: [r4(t + P0), 'sample', ['drip', v, rate, 0, 0.7, pan, 0, off, 0.55]]
    far = lambda t, rate, off, pan, v=0.089: [r4(t + P0), 'sample', ['drip', v, rate, 0, 0.9, pan, 2200, off, 0.55, True]]
    gust = lambda t, rate, pan, v=0.125: [r4(t + P0), 'sample', ['gust', v, rate, 0, 0, pan, 1541]]
    amb += [gust(-1.2, 0.98, -0.2), near(0.80, 0.94, 0.6), far(2.15, 0.86, 1.8, 0.42),  # (o preto do começo)
            far(7.95, 0.83, 3.0, 0.3, 0.07),  # (uma gota lá longe, no preto do texto)
            gust(10.208, 1.054, -0.195), near(10.375, 0.948, 0.6, pan=-0.269),  # (o registro da abertura, no tempo do A2)
            far(12.708, 0.853, 0.6, 0.48), far(14.042, 0.89, 2.4, 0.389)]
    J['poco_amb'] = {'secs': 16.0 + P0, 'seed': 801, 'music': False, 'dry': False, 'tick': TICK, 'ops': amb}
    # o dado acorda e fala (A2): pousa, o balão abre, o giz escreve EU e CAIR (as chamadas do registro, no tempo do trailer)
    ab = json.load(open(D + 'abertura5_normal.json'))
    a2a, a2b = seg('A2')[1], seg('A2')[2]
    fx = [QUIETO, [0, 'ambient', [{**POCO, 'wind': 0}]]]
    for s in ab['snd']:
        if s[1] == 'play' and ab['a2T0'] + a2a <= s[0] < ab['a2T0'] + a2b:
            fx.append([r4(s[0] - ab['a2T0'] - a2a + T['a2'] + P0), 'play', s[2]])
    J['poco_fx'] = {'secs': 16.0 + P0, 'seed': 802, 'music': False, 'dry': True, 'tick': TICK, 'ops': fx}
    # a queda: o ar (o sopro do `shaftFall` do jogo, no instante em que o dado solta, e o vento do poço subindo enquanto ele cai)
    q = [QUIETO, [0, 'ambient', [{**POCO, 'wind': 0}]], [r4(T['fall'] + P0), 'sample', ['sweep', 0.3, 0.8, 0, 0.6, 0, 0, 0, 0, True]]]
    for k in range(70):
        t = T['a1'] - 0.3 + k * 0.05
        u = min(1, max(0, (t - (T['a1'] - 0.3)) / (T['impact'] - T['a1'] - 0.2)))
        q.append([r4(t + P0), 'ambient', [{**POCO, 'wind': round(0.25 + 0.75 * u, 3)}]])
    J['queda'] = {'secs': T['impact'] + 1.0 + P0, 'seed': 803, 'music': False, 'dry': True, 'tick': TICK, 'ops': q}
    # o BAQUE do dado no chão (o mesmo do jogo: a batida do dado na pedra, a pancada grave do `shaftFall` e o tímpano dele), em 1,0 s da camada;
    # serve no fim da queda e no logo
    J['baque'] = {'secs': 7.0, 'seed': 804, 'music': False, 'dry': True, 'tick': TICK,
                  'ops': [QUIETO, [0, 'ambient', [{**POCO, 'wind': 0}]],
                          [1.0, 'sample', ['bounce1', 1, 0.787, 0, 0.15]],
                          [1.0, 'sample', ['land', 1, 0.6, 0, 0.8, 0, 0, 0, 0, True]],
                          [1.0, 'fxNote', ['timpani', 43, 0.35, 0, 0.9]]]}
    # ── O VENTO FRIO DA FENDA («Go deeper.» e a ponte): o laço de vento do jogo como ele sopra perto de uma abertura grande (o quarto do
    #    capítulo 3), e duas rajadas: uma quando a fenda se abre, outra no meio da ponte
    F0 = T['deeper'] - 4.0
    fen = {'wind': 0.85, 'size': 1, 'drip': 0, 'dripPan': 0, 'calm': False, 'paused': False, 'chapter': 3, 'quarto': {'shaft': 0.6, 'shaftT': 0.3}}
    J['fenda'] = {'secs': T['f1'] - F0 + 2.0, 'seed': 805, 'music': False, 'dry': True, 'tick': TICK,
                  'ops': [QUIETO, [0, 'ambient', [fen]],
                          [r4(T['c1'] - 0.55 - F0), 'sample', ['gust', 0.26, 0.95, 0, 0.2, -0.45, 3850]],
                          [r4(T['c2'] - 0.9 - F0), 'sample', ['gust', 0.22, 1.06, 0, 0.2, 0.5, 3850]]]}
    # ── A REVELAÇÃO: um grave longo e baixo (o contrabaixo e o coro em lá, o tom do `altarGlow` que o jogo toca ali), nota sobre nota como os
    #    acordes da música do jogo; o sopro do assento (o ar, abafado); o losango acendendo (um sino tubular grave, uma vez); o cinzel em cada
    #    símbolo talhado (a pedra em cima de pedra, curta, e o giz arranhando, mais grave)
    R0 = T['reveal'] - 1.0
    dr = [QUIETO, [0, 'ambient', [{**POCO, 'wind': 0, 'size': 1}]]]
    t = T['reveal']
    while t < T['fim3'] + 0.5:
        dr.append([r4(t - R0), 'note', ['contrabass', 33, r4(t - R0), 0.5, {'fadeIn': 1.2, 'fadeOut': 1.4, 'verb': 0.8, 'toMusic': False}]])
        dr.append([r4(t + 0.35 - R0), 'note', ['choir_aahs', 45, r4(t + 0.35 - R0), 0.3, {'fadeIn': 1.3, 'fadeOut': 1.4, 'verb': 0.9, 'pan': -0.2, 'toMusic': False}]])
        dr.append([r4(t + 0.8 - R0), 'note', ['choir_aahs', 52, r4(t + 0.8 - R0), 0.22, {'fadeIn': 1.3, 'fadeOut': 1.4, 'verb': 0.9, 'pan': 0.2, 'toMusic': False}]])
        t += 2.6
    J['revela_grave'] = {'secs': T['fim3'] - R0 + 3, 'seed': 806, 'music': False, 'dry': True, 'tick': TICK, 'ops': dr}
    rf = [QUIETO, [0, 'ambient', [{**POCO, 'wind': 0, 'size': 1}]],
          [r4(T['sopro'] - R0), 'sample', ['gust', 0.11, 0.8, 0, 0.5, 0.1, 900]],
          [r4(T['losango'] - R0), 'note', ['tubular_bells', 57, r4(T['losango'] - R0), 0.1, {'fadeIn': 0.005, 'fadeOut': 3.5, 'verb': 0.9, 'toMusic': False}]]]
    for i, s in enumerate(SYMS):
        pan = -0.2 + 0.1 * i
        rf.append([r4(s - R0), 'sample', ['stone_fall', 0.42, 1.6 + 0.05 * (i % 2), 0, 0.45, pan, 0, 1.0, 0.12]])
        rf.append([r4(s + 0.03 - R0), 'sample', ['chalk1' if i % 2 == 0 else 'chalk2', 0.2 if i % 2 == 0 else 0.32, 0.72, 0, 0.35, pan, 2600, 0.3 if i % 2 == 0 else 0.05, 0.24]])
    J['revela_fx'] = {'secs': T['fim3'] - R0 + 3, 'seed': 807, 'music': False, 'dry': True, 'tick': TICK, 'ops': rf}
    # ── (v5b) O CORO do fim: as vozes reais (choir_aahs, voice_oohs) numa vogal aberta, nota sobre nota como os acordes da música do jogo
    #    (cada voz renovada a cada 1,9 s, as duas em revezamento: o som não pulsa), e o contrabaixo e as cordas graves por baixo. Os acordes:
    #    no corredor, Lá menor que se abre devagar até o branco; no escuro, só a quinta (lá, mi), um sussurro; na revelação, Ré menor →
    #    Si bemol → Fá → LÁ MAIOR no losango (a luz), segurado enquanto ele talha a frase. O volume é a mistura que faz (V['coro'])
    Q0 = T['f1'] - 1.0
    CH = [  # (início, fim, vozes do coro, graves: contrabaixo e cordas)
        (T['f1'], T['f1'] + 1.5, [45, 52], [33]),
        (T['f1'] + 1.5, T['f1'] + 2.7, [45, 52, 57], [33]),
        (T['f1'] + 2.7, T['f1'] + 3.7, [45, 52, 57, 60], [33, 45]),
        (T['f1'] + 3.7, T['dark'], [45, 52, 57, 60, 64], [33, 45]),
        (T['dark'], SILENCE_TREMOR, [45, 52], [33]),
        (T['reveal'], T['reveal'] + 1.5, [50, 57], [38]),
        (T['reveal'] + 1.5, T['top'] - 1.8, [50, 53, 57], [38, 50]),
        (T['top'] - 1.8, T['top'] + 1.2, [46, 50, 53, 58, 62], [34, 46]),
        (T['top'] + 1.2, T['losango'], [53, 57, 60, 65, 69], [29, 53]),
        (T['losango'], T['fim3'] + 0.2, [45, 52, 57, 61, 64, 69, 73], [33, 45, 52]),
    ]
    co = [QUIETO, [0, 'ambient', [{**POCO, 'wind': 0, 'size': 1}]]]
    nt = lambda t, inst, m, v, pan, fi: [r4(t - Q0), 'note', [inst, m, r4(t - Q0), v, {'fadeIn': fi, 'hold': 0.2, 'fadeOut': 1.4, 'verb': 0.85, 'pan': pan, 'toMusic': False}]]
    for a, b, vox, low in CH:
        for j, m in enumerate(vox):
            pan = (j - (len(vox) - 1) / 2) * 0.5 / max(1, (len(vox) - 1) / 2)
            v = 0.26 if m < 60 else 0.2
            for inst, d in (('choir_aahs', 0.0), ('voice_oohs', 0.95)):
                t = a - 0.6 + d + 0.13 * j
                while t < b - 0.3:
                    co.append(nt(t, inst, m, v * (1.0 if inst == 'choir_aahs' else 0.85), pan * (1 if d == 0 else -1), 1.0 if t > a else 0.6))
                    t += 1.9
        for k, m in enumerate(low):
            inst = 'contrabass' if k == 0 else 'string_ensemble_1'
            t = a - 0.5
            while t < b - 0.3:
                co.append(nt(t, inst, m, 0.34 if k == 0 else 0.16, 0.0 if k == 0 else (0.3 if k % 2 else -0.3), 1.0))
                t += 1.9
    if V6:
        # (v6) O CORO ABRE com o brilho: sobre o Lá maior que já soa desde o losango (o mesmo, segurado até o corte), entram a quinta de
        # cima nas vozes (mi 76, as duas vozes, uma de cada lado) e as cordas no alto (lá, dó#, mi), crescendo enquanto o brilho corre a
        # linha (71,465 → 72,165) e ficando até o corte; quem assenta é o volume (V['coro'])
        for j, (m, pan) in enumerate(((76, -0.35), (76, 0.35))):
            inst = 'choir_aahs' if j == 0 else 'voice_oohs'
            t = T['br1'] + 0.06 * j
            while t < T['fim3'] - 0.3:
                co.append([r4(t - Q0), 'note', [inst, m, r4(t - Q0), 0.17, {'fadeIn': 0.7 if t < T['br2'] else 1.0, 'hold': 0.2, 'fadeOut': 1.4,
                                                                             'verb': 0.9, 'pan': pan, 'toMusic': False}]])
                t += 1.9
        for k, m in enumerate((69, 73, 76)):
            t = T['br1'] + 0.05 * k
            while t < T['fim3'] - 0.3:
                co.append([r4(t - Q0), 'note', ['string_ensemble_1', m, r4(t - Q0), 0.1, {'fadeIn': 0.8 if t < T['br2'] else 1.0, 'hold': 0.2,
                                                                                         'fadeOut': 1.4, 'verb': 0.9, 'pan': (-0.4, 0.0, 0.4)[k], 'toMusic': False}]])
                t += 1.9
    J['coro'] = {'secs': T['fim3'] - Q0 + 3, 'seed': 901, 'music': False, 'dry': True, 'tick': TICK, 'ops': co}
    if V6:
        # (v6) O BRILHO que corre a frase (71,465 → 72,165, da esquerda para a direita, e assenta em 73,065): a harpa (FluidR3_GM) sobe em
        # Lá maior, uma nota por trecho da linha, andando no estéreo com a luz; a celesta, baixinho e com a entrada arredondada (nada de
        # «plim»), dobra as quatro notas de cima com o eco da Casa; quando a luz chega à última letra, a harpa grave rola o acorde (o
        # Lá maior do coro, embaixo) e um sino tubular, bem de leve, soa o lá: a frase aceita, enquanto o brilho assenta
        B0 = T['br1'] - 1.0
        br = [QUIETO, [0, 'ambient', [{**POCO, 'wind': 0, 'size': 1}]]]
        arp = [64, 69, 73, 76, 81, 85, 88]
        for k, m in enumerate(arp):
            t = T['br1'] + k * (T['br2'] - T['br1']) / (len(arp) - 1)
            pan = round(-0.6 + 1.2 * k / (len(arp) - 1), 3)
            br.append([r4(t - B0), 'note', ['orchestral_harp', m, r4(t - B0), round(0.2 + 0.015 * k, 3),
                                            {'fadeIn': 0.004, 'fadeOut': 1.6, 'verb': 0.9, 'echo': 0.12, 'pan': pan, 'toMusic': False}]])
            if k >= 3:
                br.append([r4(t + 0.015 - B0), 'note', ['celesta', m, r4(t + 0.015 - B0), 0.07,
                                                        {'fadeIn': 0.03, 'fadeOut': 1.8, 'verb': 1.0, 'echo': 0.25, 'pan': pan, 'toMusic': False}]])
        for k, m in enumerate([45, 52, 57, 61, 64]):
            t = T['br2'] + 0.05 * k
            br.append([r4(t - B0), 'note', ['orchestral_harp', m, r4(t - B0), 0.22, {'fadeIn': 0.004, 'fadeOut': 1.8, 'verb': 0.9,
                                                                                     'pan': round(-0.2 + 0.1 * k, 2), 'toMusic': False}]])
        br.append([r4(T['br2'] + 0.08 - B0), 'note', ['tubular_bells', 69, r4(T['br2'] + 0.08 - B0), 0.06,
                                                       {'fadeIn': 0.02, 'fadeOut': 2.5, 'verb': 1.0, 'echo': 0.15, 'toMusic': False}]])
        J['brilho'] = {'secs': T['fim3'] - B0 + 3, 'seed': 903, 'music': False, 'dry': True, 'tick': TICK, 'ops': br}
        # (v6) O SOPRO DO LOGO: o ar do Poço, o mesmo do preto do começo do trailer (o vento e o ar da sala, como no registro da abertura), e
        # uma rajada lenta e abafada (a gravação do vento, mais devagar e só os graves) que sobe com o logo e se vai; nada de golpe
        S0 = T['tum']
        J['sopro_logo'] = {'secs': LEN - S0 + 1.0, 'seed': 904, 'music': False, 'dry': False, 'tick': TICK,
                           'ops': [QUIETO, [0, 'ambient', [POCO]],
                                   [r4(T['logo_in'] - 0.3 - S0), 'sample', ['gust', 0.2, 0.62, 0, 0.5, 0.0, 650]]]}
    # o cinzel na pedra, sozinho (a pedra em cima de pedra, curta; nada tonal)
    J['cinzel_b'] = {'secs': T['fim3'] - Q0 + 3, 'seed': 902, 'music': False, 'dry': True, 'tick': TICK,
                     'ops': [QUIETO, [0, 'ambient', [{**POCO, 'wind': 0, 'size': 1}]]] +
                            [[r4(s - Q0), 'sample', ['stone_fall', 0.3, 1.6 + 0.05 * (i % 2), 0, 0.45, -0.2 + 0.1 * i, 0, 1.0, 0.12]] for i, s in enumerate(SYMS)]}
    return J, dict(P0=P0, F0=F0, R0=R0, Q0=Q0, B0=T['br1'] - 1.0 if V6 else 0, S0=T['tum'] if V6 else 0)


MUSIC_SEED = 101  # (escolhida entre dez: corridas de harpa nos primeiros mecanismos, a harpa grave e quieta sob a frase que acende e o sino)
J, BASE = jobs()


def record(J):
    todo = {}
    for k, v in J.items():
        h = hashlib.sha1(json.dumps(v, sort_keys=True).encode()).hexdigest()[:12]
        hp = CAM + k + '.hash'
        if args.gravar or not os.path.exists(CAM + k + '.wav') or not os.path.exists(hp) or open(hp).read() != h:
            todo[k] = (v, h)
    if todo:
        spec = CAM + 'gravar.json'
        json.dump({k: v for k, (v, h) in todo.items()}, open(spec, 'w'))
        print('o motor do jogo grava', len(todo), 'camadas:', ' '.join(todo))
        subprocess.run(['node', os.path.join(HERE, 'trilha5.mjs'), spec, CAM], check=True, cwd=APP)
        for k, (v, h) in todo.items():
            open(CAM + k + '.hash', 'w').write(h)


def load(name):
    raw = open(CAM + name + '.wav', 'rb').read()
    i = raw.index(b'data') + 8
    return np.frombuffer(raw[i:], '<f4').astype(np.float64).reshape(-1, 2).T.copy()


record(J)
L = {k: load(k) for k in J}
NOTAS = {k: json.load(open(CAM + k + '.notas.json')) for k in J}


# ───────────────────────────── 2. a montagem no tempo do trailer ─────────────────────────────
def lowpass(x, fc, order=2):
    X = np.fft.rfft(x, axis=-1)
    f = np.fft.rfftfreq(x.shape[-1], 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** (2 * order)), x.shape[-1], axis=-1)


def highpass(x, fc, order=2):
    X = np.fft.rfft(x, axis=-1)
    f = np.fft.rfftfreq(x.shape[-1], 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (fc / np.maximum(f, 1e-3)) ** (2 * order)), x.shape[-1], axis=-1)


def env_db(points):
    """um envelope de volume no tempo do trailer: [(t, dB)], interpolado em dB (−90 = nada)"""
    ts, ds = zip(*points)
    g = 10 ** (np.interp(tt, ts, ds) / 20)
    g[tt < ts[0]] = 10 ** (ds[0] / 20)
    return g


def put(dst, src, t_dst, s0, s1, fin=0.006, fout=0.05, gain=1.0):
    """o trecho [s0, s1) da camada (s da camada) posto em t_dst do trailer, entrando em `fin` (antes do corte) e saindo em `fout` (depois)"""
    a = int(round((t_dst - fin) * SR))
    i0 = int(round((s0 - fin) * SR))
    n = int(round((s1 - s0 + fin + fout) * SR))
    if i0 < 0:
        a -= i0
        n += i0
        i0 = 0
    n = min(n, src.shape[1] - i0, N - a)
    if n <= 0:
        return
    seg_ = src[:, i0: i0 + n].copy()
    e = np.ones(n)
    k = min(n, int(round(fin * SR)))
    if k > 0:
        e[:k] = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
    j = int(round((s1 - s0 + fin) * SR))
    if j < n:
        m = int(round(fout * SR))
        tail = np.zeros(n - j)
        c = min(n - j, m)
        if c > 0:
            tail[:c] = (np.cos(np.linspace(0, np.pi / 2, m)) ** 2)[:c]
        e[j:] = tail
    dst[:, a: a + n] += seg_ * e * gain


def mus_coda():
    return [x for x in NOTAS['musica'] if x[1] == 'scheduleCoda'][0][2][0]


BUS = {k: np.zeros((2, N)) for k in ['poco', 'falafx', 'queda', 'baque', 'musica', 'planos', 'fenda', 'sala', 'escuro', 'revela', 'grave', 'cinzel', 'coro', 'logo']
       + (['brilho', 'sopro'] if V6 else [])}

# 0:00–0:15 · o Poço (o vento e as goteiras), a queda (o ar) e o dado falando
P0 = BASE['P0']
put(BUS['poco'], L['poco_amb'], 0.0, P0, T['learn'] + P0, fin=0.0, fout=0.12)
put(BUS['falafx'], L['poco_fx'], T['a2'] - 0.3, T['a2'] - 0.3 + P0, T['learn'] + P0, fin=0.0, fout=0.3)
put(BUS['queda'], L['queda'], T['a1'] - 0.3, T['a1'] - 0.3 + P0, T['impact'] + P0, fin=0.3, fout=0.004)
# o ar que cresce até o baque: o mesmo sopro do jogo (`sweep`), de trás para frente e mais lento, termina no instante do baque
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(APP, 'public', 'audio', 'sfx', 'sweep.mp3'), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                     capture_output=True, check=True).stdout
swx = np.frombuffer(raw, np.float32).astype(np.float64)
swx = np.interp(np.arange(int(len(swx) / 0.55)) * 0.55, np.arange(len(swx)), swx)[::-1]  # (0,55 da velocidade, ao contrário)
swx = lowpass(swx[None, :], 3000)[0]
swx *= np.linspace(0.15, 1, len(swx)) ** 2 / np.abs(swx).max()
k = int(round(T['impact'] * SR))
BUS['queda'][:, k - len(swx): k] += 0.16 * swx
# o baque (o corte para o preto) e o baque do logo
put(BUS['baque'], L['baque'], T['impact'], 1.0, 6.5, fin=0.002, fout=0.3)
if not V6:
    put(BUS['logo'], L['baque'], T['logo_hit'], 1.0, 1.0 + LEN - T['logo_hit'], fin=0.001, fout=0.0)
else:
    # (v6) o TUM: o mesmo baque do começo (o dado na pedra, a pancada grave da queda e o tímpano), no 1º quadro preto, com a cauda solta
    # no preto; o logo não tem baque (um sopro grave, o ar do Poço, abaixo)
    put(BUS['logo'], L['baque'], T['tum'], 1.0, 1.0 + LEN - T['tum'], fin=0.0, fout=0.0)

# 0:15–0:50 · A MÚSICA DO JOGO: entra no «Learn it.», fica por baixo dos mecanismos; a coda (o Lá menor) começa quando a porta sobe e a harpa
# desce junto com o «Go deeper.»; ela some na ponte
MOFF = T['door'] - mus_coda()
put(BUS['musica'], L['musica'], T['learn'] - 0.1, T['learn'] - 0.1 - MOFF, T['f1'] - MOFF, fin=0.0, fout=0.0)

# 0:16–0:40 · os mecanismos, e a ponte: o som de cada plano no corte dele (o que sobra soa um instante depois do corte)
TAIL = {'B5': 0.12, 'B7': 0.3, 'B10': 0.6, 'C2': 0.35}
CLIPG = {'B1': -1, 'B2': -1, 'B3': -2, 'B4': -2, 'B5': -5, 'B6': -1, 'B7': -4, 'B8': -4, 'B9': -4, 'B10': -5}  # (dB: os golpes mais fortes do jogo (a pedra, o sino, a cabine, a porta) ficam do tamanho dos outros)
for nm, a, b, t0, t1 in CLIPS:
    if nm.startswith('B') or nm.startswith('C'):
        put(BUS['planos'], L['plano_' + nm], t0, a + PRE, b + PRE, fin=0.006, fout=TAIL.get(nm, 0.06), gain=10 ** (CLIPG.get(nm, 0) / 20))
# o vento frio da fenda
F0 = BASE['F0']
put(BUS['fenda'], L['fenda'], T['deeper'], T['deeper'] - F0, T['f1'] - F0, fin=0.0, fout=0.5)

# 0:50–1:11 · a sala do Juiz (a tomada, cortada como a imagem): o corredor com o ar da sala até o escuro; no escuro só os passos e o tremor
jz = json.load(open(D + 'planos_F1.json'))['tomada'][0], json.load(open(D + 'planos_F2.json'))['tomada'][0], json.load(open(D + 'planos_F3.json'))['tomada'][0]
f1 = seg('F1')
f2a, f2b, f3 = seg('F2', 0), seg('F2', 1), seg('F3')
put(BUS['sala'], L['tomada_sala'], f1[3], f1[1] + jz[0] + PRE, f1[2] + jz[0] + PRE, fin=0.006, fout=0.0)
put(BUS['sala'], L['tomada_sala'], f2a[3], f2a[1] + jz[1] + PRE, f2a[1] + jz[1] + PRE + (T['dark'] - f2a[3]), fin=0.0, fout=0.02)
# (o último passo antes de parar cai logo depois do corte do F2: o trecho segue 0,2 s e sai devagar)
put(BUS['escuro'], L['tomada_seco'], T['dark'] - 0.02, f2a[1] + jz[1] + PRE + (T['dark'] - 0.02 - f2a[3]), f2a[2] + jz[1] + PRE + 0.2, fin=0.02, fout=0.4)
put(BUS['escuro'], L['tomada_seco'], f2b[3], f2b[1] + jz[1] + PRE, f2b[2] + jz[1] + PRE, fin=0.02, fout=0.0)
R0 = BASE['R0']
if not V5B:
    put(BUS['revela'], L['tomada_f3'], f3[3], f3[1] + jz[2] + PRE, f3[2] + jz[2] + PRE, fin=0.0, fout=0.0)
    put(BUS['grave'], L['revela_grave'], T['reveal'] - 0.2, T['reveal'] - 0.2 - R0, T['fim3'] - R0, fin=0.0, fout=0.0)
    put(BUS['cinzel'], L['revela_fx'], T['reveal'] - 0.2, T['reveal'] - 0.2 - R0, T['fim3'] - R0, fin=0.0, fout=0.0)
else:
    # (v5b) sem o `altarGlow`, a escrita que acende, o sino e o sopro: o coro, e o cinzel na pedra
    Q0 = BASE['Q0']
    put(BUS['coro'], L['coro'], T['f1'] - 0.3, T['f1'] - 0.3 - Q0, T['fim3'] - Q0, fin=0.0, fout=0.0)
    put(BUS['cinzel'], L['cinzel_b'], T['reveal'], T['reveal'] - Q0, T['fim3'] - Q0, fin=0.0, fout=0.0)
if V6:
    B0, S0 = BASE['B0'], BASE['S0']
    put(BUS['brilho'], L['brilho'], T['br1'] - 0.5, T['br1'] - 0.5 - B0, T['fim3'] - B0, fin=0.0, fout=0.0)
    put(BUS['sopro'], L['sopro_logo'], T['tum'], 0.0, LEN - S0, fin=0.0, fout=0.0)

# ───────────────────────────── 3. os volumes por trecho ─────────────────────────────
GB = {'sala': -1.5, 'escuro': -1.5, 'cinzel': -4.0, 'coro': 0.0}
COROB = -3.0  # (dB) o volume do coro do fim (v5b)  # (v5b: os passos e o tremor mais baixos, o cinzel discreto)
G = {  # (dB) o equilíbrio entre as camadas
    'poco': -2.0, 'falafx': 9.0, 'queda': 3.0, 'baque': 0.0, 'musica': -2.0, 'planos': 0.0, 'fenda': -2.0, 'sala': 3.0, 'escuro': 3.0,
    'revela': -12.0, 'grave': -10.0, 'cinzel': 3.0, 'logo': 0.0,
}
BRILHO_DB, SOPRO_DB, TUM_DB = 4.0, -5.0, 0.0  # (v6) o brilho (harpa, celesta, sino), o sopro do logo, o TUM
V = {k: np.ones(N) for k in BUS}
# o Poço: baixinho no preto; o vento sobe um pouco na queda e cala depois do baque (o texto no quase silêncio); volta no A2
V['poco'] = env_db([(0, -60), (0.35, -6), (T['a1'], -6), (T['impact'] - 0.4, -3), (T['impact'], -3), (T['impact'] + 0.05, -14),
                    (T['a2'] - 1.2, -14), (T['a2'], -3), (T['learn'], -3)])
# a música: cresce no «Learn it.»; abre espaço para a porta (o som do jogo faz o mesmo); some na ponte
lr = T['learn']
V['musica'] = env_db([(lr - 0.1, -60), (lr + 0.25, -14), (lr + 0.9, -1.5), (T['b1'] + 0.5, 0), (T['door'] - 0.05, 0), (T['door'] + 0.1, -5),
                      (T['deeper'] - 0.3, -5), (T['deeper'] + 0.2, -1), (T['c1'], -2), (T['c2'], -5), (T['f1'] - 0.6, -60)])
V['fenda'] = env_db([(T['deeper'], -60), (T['deeper'] + 0.8, -24), (T['c1'] - 0.2, -2), (T['c1'] + 1.0, 0), (T['f1'] - 0.3, 0), (T['f1'] + 0.2, -60)])
# o grave da revelação: nasce do silêncio com a linha de luz, cresce com a luz do poço, e é cortado seco com a imagem
V['grave'] = env_db([(T['reveal'], -60), (T['reveal'] + 0.3, -30), (T['reveal'] + 2.6, -6), (T['ecos'], -4), (T['top'], -3),
                     (T['sopro'] + 1.0, 0), (T['losango'], 0), (T['line'], -3), (T['fim3'] - 0.006, -3), (T['fim3'], -90)])
# o dado falando: o giz dos glifos na frente; o pouso do dado (o `put`, forte no jogo) fica do tamanho dele
pu = sync('put', 'A2')[0]
V['falafx'] = env_db([(0, 0), (pu - 0.1, 0), (pu - 0.05, -22), (pu + 0.6, -22), (pu + 0.7, 0)])
V['escuro'] = env_db([(0, 0), (T['tremor'] - 0.05, 0), (T['tremor'], -3), (SILENCE_TREMOR - 0.33, -3), (SILENCE_TREMOR, -60)])
V['revela'] = env_db([(0, 0), (T['fim3'] - 0.006, 0), (T['fim3'], -90)])
V['cinzel'] = V['revela']
V['coro'] = env_db([(T['f1'] - 0.3, -60), (T['f1'] + 0.6, -25), (T['f1'] + 2.5, -19), (T['dark'] - 0.9, -10), (T['dark'] - 0.05, -9),
                    (T['dark'] + 0.25, -22), (SILENCE_TREMOR - 0.35, -23), (SILENCE_TREMOR, -60), (T['reveal'], -40), (T['reveal'] + 0.8, -15),
                    (T['top'] - 1.8, -9), (T['top'] + 1.2, -6), (T['losango'] - 0.3, -2), (T['losango'] + 0.4, 0), (T['fim3'] - 0.006, 0), (T['fim3'], -90)])
if V6:
    # (v6) o coro não corta antes da frase acabar: segura o Lá maior inteiro até o brilho; ABRE (+1,5 dB) enquanto o brilho corre a linha,
    # ASSENTA com ele (−0,5 dB em 73,065) e é cortado seco no quadro preto (4 ms, sem estalo)
    V['coro'] = env_db([(T['f1'] - 0.3, -60), (T['f1'] + 0.6, -25), (T['f1'] + 2.5, -19), (T['dark'] - 0.9, -10), (T['dark'] - 0.05, -9),
                        (T['dark'] + 0.25, -22), (SILENCE_TREMOR - 0.35, -23), (SILENCE_TREMOR, -60), (T['reveal'], -40), (T['reveal'] + 0.8, -15),
                        (T['top'] - 1.8, -9), (T['top'] + 1.2, -6), (T['losango'] - 0.3, -2), (T['losango'] + 0.4, 0), (T['br1'], 0),
                        (T['br2'], 1.5), (T['br3'], -0.5), (T['fim3'] - 0.004, -0.5), (T['fim3'], -90)])
    V['brilho'] = env_db([(0, 0), (T['fim3'] - 0.004, 0), (T['fim3'], -90)])
    # o sopro: nada no preto (só a cauda do TUM); sobe com o logo, some antes do «Coming soon» assentar e bem antes do fim
    V['sopro'] = env_db([(T['logo_in'] - 0.2, -90), (T['logo_in'] + 0.1, -30), (T['logo_in'] + 0.9, 0), (T['soon'] + 0.3, -3),
                         (LEN - 1.2, -40), (LEN - 0.6, -90)])
if V5B:
    G.update({'sala': GB['sala'], 'escuro': GB['escuro'], 'cinzel': GB['cinzel'], 'coro': GB['coro']})
else:
    G['coro'] = 0.0
V['logo'] = env_db([(0, 0), (LEN - 1.4, 0), (LEN - 0.25, -90)])
if V6:
    # o TUM no preto: a cauda dele (o tímpano) se vai sozinha; só é empurrada um pouco para baixo até o logo, para o preto ser quase silêncio
    V['logo'] = env_db([(0, 0), (T['tum'] + 0.4, 0), (T['logo_in'], -6), (T['logo_in'] + 1.5, -20), (LEN - 1.4, -40), (LEN - 0.25, -90)])
    G.update({'brilho': BRILHO_DB, 'sopro': SOPRO_DB, 'logo': TUM_DB})

# ───────────────────────────── 4. masterização: −14 LUFS integrado, pico real ≤ −1 dBTP ─────────────────────────────
# A música fica num canal e os efeitos (e o ambiente) no outro. Os golpes dos efeitos (o dado batendo, o fogo pegando, a pedra) têm ataques muito
# mais altos que o corpo; para chegar a −14 LUFS sem o limitador do master abaixar a MÚSICA a cada golpe, eles são tratados no canal dos
# efeitos: um limitador (2 ms de antecipação) só para o corpo que passaria 3 dB do teto, e um arredondamento suave só da ponta dos ataques
# (o 1º milissegundo de um clique), com o teto em −2 dBFS depois do ganho final. O limitador de pico real do master fica para o que sobra
# (≤ ~2 dB, em poucos ataques).
LUFS = -14.0
FX_TETO = -2.0  # (dBFS, depois do ganho final)
NIV = {}  # (para conferir: o nível de cada camada, em dB RMS, a cada 0,1 s)
fxs = np.zeros((2, N))
mus = np.zeros((2, N))
cor = np.zeros((2, N))
for k, B in BUS.items():
    if k == 'fenda':
        B = highpass(B, 160, 2)  # (o vento frio: sem o ronco grave)
    x = B * V[k] * 10 ** (G[k] / 20)
    if k == 'musica':
        mus += x
    elif k in ('coro', 'brilho'):  # (o coro e o brilho: o canal dos instrumentos do fim)
        cor += x
    else:
        fxs += x
    if args.conferir:
        m = x.mean(0)
        h = SR // 10
        NIV[k] = (10 * np.log10((m[: N // h * h].reshape(-1, h) ** 2).mean(1) + 1e-12)).round(1)
fxs = highpass(fxs, 28, 4)
cor = highpass(cor, 28, 4)
mus = highpass(mus, 28, 4)


def zero(y):
    for a, b in ZERO:
        y[:, int(round(a * SR)): int(round(b * SR))] = 0
    y[:, :1] = 0
    return y


def measure(src):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *src, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = r[r.rfind('Summary:'):]
    return float(s.split('I:')[1].split('LUFS')[0]), float(s.split('Peak:')[1].split('dBFS')[0]), float(s.split('LRA:')[1].split('LU')[0])


def measure_arr(x):
    p = OUT + 'trilha5_tmp.f32'
    x.T.astype('<f4').tofile(p)
    r = measure(['-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', p])
    os.remove(p)
    return r


def peak_limit(x, c, look=0.002, rel=0.08):
    """limitador de picos simples (blocos de 1 ms, antecipação de `look` s, volta em `rel` s): nada passa de `c` (a não ser entre amostras)"""
    h = SR // 1000
    n = x.shape[1]
    k = -(-n // h)
    pk = np.pad(np.abs(x).max(0), (0, k * h - n)).reshape(k, h).max(1)
    la = int(look * SR / h) + 1
    pkl = pk.copy()
    for j in range(1, la + 1):
        pkl[:-j] = np.maximum(pkl[:-j], pk[j:])
    gt = np.minimum(1.0, c / np.maximum(pkl, 1e-12))
    a = np.exp(-h / (rel * SR))
    g_ = np.empty(k)
    cur = 1.0
    for i in range(k):
        t = gt[i]
        cur = t if t < cur else t + (cur - t) * a
        g_[i] = cur
    g_ = np.minimum(g_, np.concatenate([[1.0], g_[:-1]]))  # (o bloco de antes também segura)
    gs = np.repeat(g_, h)[:n]
    # (sem degrau: o ganho desce em rampa no bloco anterior; a média adiante nunca deixa passar mais do que o degrau)
    cs = np.cumsum(np.concatenate([[0.0], gs]))
    ma = np.concatenate([(cs[h:] - cs[:-h]) / h, np.full(h - 1, gs[-1])])
    return x * np.minimum(gs, ma), g_


def soft_clip(x, c, knee_db=4.0):
    """arredonda só a ponta dos ataques (o primeiro milissegundo de um clique): abaixo de `c` − `knee_db` nada muda; acima, a curva
    encosta em `c` (o corpo do som, mais longo, já veio no tamanho certo do limitador)"""
    t = c * 10 ** (-knee_db / 20)
    a = np.abs(x)
    over = a > t
    y = x.copy()
    y[over] = np.sign(x[over]) * (t + (c - t) * np.tanh((a[over] - t) / (c - t)))
    return y, int(over.sum())


fxs = zero(fxs)
mus = zero(mus)
cor = zero(cor)
rawp = OUT + 'trilha5_mix.f32'
wav = OUT + ('trilha_v6.wav' if V6 else 'trilha_v5b.wav' if args.v5b else 'trilha.wav')


def decode2(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64).reshape(-1, 2).T.copy()


def write24(path, y):
    q = np.clip(np.round(y.T * 8388607), -8388608, 8388607).astype('<i4').reshape(-1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(q.view(np.uint8).reshape(-1, 4)[:, :3].tobytes())


def limit_fx(fx, g):
    c = 10 ** ((FX_TETO - g) / 20)
    fl, fg = peak_limit(fx, c * 10 ** (3 / 20), rel=0.05)  # (o corpo dos golpes: só o que passa 3 dB do teto)
    fl, nc = soft_clip(fl, c)  # (a ponta dos ataques)
    return fl, fg, nc


def master(mix, g):
    """o ganho final e o limitador de pico real (4× a taxa), o fim chegando a zero, os silêncios; devolve as medidas e o resultado"""
    mix.T.astype('<f4').tofile(rawp)
    af = f'volume={g:.3f}dB,aresample=192000,alimiter=limit={0.78 if V5B else 0.81}:attack=1:release=60:level=disabled:latency=1,aresample={SR}'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', rawp, '-af', af, '-c:a', 'pcm_s24le', wav], check=True)
    y = decode2(wav)[:, :N]
    if y.shape[1] < N:
        y = np.pad(y, ((0, 0), (0, N - y.shape[1])))
    y *= env_db([(0, 0), (LEN - 0.012, 0), (LEN, -90)])  # (o último quadro chega a zero)
    write24(wav, zero(y))
    return (*measure(['-i', wav]), y)


I0, TP0, _ = measure_arr(fxs + mus + cor)
if not V5B:
    g = LUFS - I0
    for _ in range(3):
        fxl, FXG, NCLIP = limit_fx(fxs + cor, g)
        I1, _, _ = measure_arr(fxl + mus)
        g = LUFS - I1
    G_LIM = g
    mix = zero(fxl + mus)
    print(f'mistura: {I0:.1f} LUFS, pico real {TP0:.1f} dBTP; os golpes dos efeitos aparados (até {20 * np.log10(FXG.min()):.1f} dB; '
          f'{NCLIP} amostras arredondadas) → {I1:.1f} LUFS')
    for _ in range(10):
        I, TP, LRA, y = master(mix, g)
        print(f'  ganho {g:+.2f} dB → {I:.2f} LUFS, {TP:.2f} dBTP, LRA {LRA:.1f} LU')
        if abs(I - LUFS) < 0.05:
            break
        g += LUFS - I
else:
    # (v5b) tudo antes de 0:49,9 é a MESMA mistura da versão 5 aprovada (os mesmos volumes e o mesmo tratamento dos golpes, com o ganho do
    # limitador dos efeitos guardado no trilha5.json da v5). O coro da revelação, mais alto, soma loudness: para o todo dar −14 LUFS, o ganho
    # final desce um pouco, por igual (a diferença para a v5 vai no relatório)
    v5 = json.load(open(args.ref or OUT + 'trilha5.json'))
    G_LIM, g = v5['ganho_limitador'], v5['ganho']
    if V6:
        g = json.load(open(os.path.join(os.path.dirname(args.ref or OUT + 'trilha5.json'), 'trilha5b.json')))['ganho']  # (parte do ganho da v5b)
    fxl, FXG, NCLIP = limit_fx(fxs, G_LIM)
    cl, _, _ = limit_fx(cor * 10 ** (COROB / 20), G_LIM)  # (o coro passa pelo mesmo teto, sozinho: ele só soa depois de 0:49,9)
    G['coro'] += COROB
    mix = zero(fxl + cl + mus)
    for _ in range(10):
        I, TP, LRA, y = master(mix, g)
        print(f'  ganho {g:+.2f} dB ({g - v5["ganho"]:+.2f} dB em relação à v5) → {I:.2f} LUFS, {TP:.2f} dBTP, LRA {LRA:.1f} LU')
        if abs(I - LUFS) < 0.05:
            break
        g += LUFS - I
os.remove(rawp)
if TP > -1.0:
    sys.exit('o pico real passou de −1 dBTP')  # (o do AAC é conferido abaixo)

# ───────────────────────────── 5. o vídeo com o som ─────────────────────────────
mp4 = OUT + ('sentenca_trailer_v6.mp4' if V6 else 'sentenca_trailer_v5b.mp4' if args.v5b else 'sentenca_trailer_v5.mp4')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', D + E['video'], '-i', wav, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac',
                '-b:a', '256k', '-ar', str(SR), '-movflags', '+faststart', mp4], check=True)
Im, TPm, _ = measure(['-i', mp4])
durs = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration', '-of', 'csv=p=0', mp4], capture_output=True, text=True).stdout.split()
print(f'pronto: {wav} ({N / SR:.4f} s, {N} amostras) e {mp4} (áudio AAC: {Im:.2f} LUFS, {TPm:.2f} dBTP; {durs})')

# ───────────────────────────── 6. conferir: o nível de cada trecho, os silêncios, o ataque de cada evento ─────────────────────────────
y = decode2(wav)
REP = {'ganho': round(g, 4), 'ganho_limitador': round(G_LIM, 4), 'coro_db': round(G['coro'], 2), 'lufs': I, 'dbtp': TP, 'lra': LRA, 'aac_lufs': Im, 'aac_dbtp': TPm, 'amostras': int(y.shape[1]), 'segundos': y.shape[1] / SR,
       'musica_semente': MUSIC_SEED, 'musica_desloc': round(MOFF, 4), 'trechos': {}, 'silencios': {}, 'eventos': {}}


def lufs_win(a, b):
    """o nível (LUFS, sem portão) de um trecho do resultado"""
    seg_ = y[:, int(a * SR): int(b * SR)]
    if seg_.shape[1] < 1000:
        return None
    from_ = OUT + 'trilha5_tmp.f32'
    seg_.T.astype('<f4').tofile(from_)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', from_, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    os.remove(from_)
    ms = [float(l.split('M:')[1].split()[0]) for l in r.splitlines() if ' M:' in l and 't:' in l]
    s = r[r.rfind('Summary:'):]
    pk = float(s.split('Peak:')[1].split('dBFS')[0])
    # (a média de energia dos valores momentâneos, sem portão: um preto quase mudo aparece como ele é)
    ms = [m for m in ms if m > -120]
    lv = 10 * np.log10(np.mean(10 ** (np.array(ms) / 10))) if ms else -120
    return round(lv, 1), round(max(ms) if ms else -120, 1), round(pk, 1)


TRECHOS = [('preto (vento e goteiras)', 0, T['a1']), ('a queda (o ar)', T['a1'], T['impact']), ('o baque', T['impact'], T['impact'] + 0.6),
           ('texto 1', T['impact'] + 0.6, T['a2']), ('o dado fala (A2)', T['a2'], T['learn']), ('«Learn it.» (a música entra)', T['learn'], T['b1']),
           ('mecanismos', T['b1'], T['deeper']), ('«Go deeper.»', T['deeper'], T['c1']), ('a ponte (C1/C2)', T['c1'], T['f1']),
           ('o corredor (F1)', T['f1'], T['dark']), ('o escuro: passos', T['dark'], T['tremor']), ('o tremor', T['tremor'], SILENCE_TREMOR),
           ('silêncio', SILENCE_TREMOR, T['reveal']), ('a revelação', T['reveal'], T['line']), ('a linha talhada', T['line'], T['logo']),
           ('corte seco', T['logo'], T['logo_hit']), ('o logo', T['logo_hit'], LEN)]
if V6:
    TRECHOS = TRECHOS[:-3] + [('a linha talhada', T['line'], T['frase']), ('a frase inteira', T['frase'], T['br1']),
                              ('o brilho corre a linha', T['br1'], T['br2']), ('o brilho assenta', T['br2'], T['tum']), ('o TUM', T['tum'], T['tum'] + 0.6),
                              ('o preto (a cauda)', T['tum'] + 0.6, T['logo_in']), ('o logo (o sopro)', T['logo_in'], T['soon']),
                              ('«Coming soon»', T['soon'], LEN)]
for nome, a, b in TRECHOS:
    REP['trechos'][nome] = [round(a, 3), round(b, 3), *(lufs_win(a, b) or [None])]
for a, b in ZERO:
    s_ = y[:, int(round(a * SR)): int(round(b * SR))]
    REP['silencios'][f'{a:.3f}–{b:.3f}'] = 'zero digital' if not np.any(s_) else f'máx {20 * np.log10(np.abs(s_).max()):.1f} dBFS'


def onset(t):
    """onde o som do evento começa de fato: o 1º bloco de 2 ms, de 50 ms antes a 150 ms depois do ponto do edl, que sobe 6 dB acima do
    que soava logo antes (a mediana de 200 a 50 ms antes)"""
    h = SR // 500
    a = int((t - 0.2) * SR)
    m = np.abs(y[:, a: a + int(0.35 * SR)]).max(0)
    k = len(m) // h
    lv = 20 * np.log10(m[: k * h].reshape(k, h).max(1) + 1e-9)
    base = max(-70.0, float(np.median(lv[: int(0.15 * 500)])))  # (o silêncio digital conta como −70 dBFS)
    for j in range(int(0.15 * 500), k):
        if lv[j] > base + 6:
            return round(a / SR + j * h / SR, 3), round(float(lv[j] - base), 1)
    return None, 0.0


EV = [('o baque', T['impact']), ('o dado pousa (A2)', sync('put', 'A2')[0]), ('B1 o fogo pega', sync('ignite', 'B1')[0]),
      ('B2 o fogo pega no canto', sync('ignite', 'B2')[0]), ('B3 a placa', sync('plateDown', 'B3')[0]), ('B4 o prato para', sync('panStop', 'B4')[0]),
      ('B5 a corda', sync('ropeSnap', 'B5')[0]), ('B5 a pedra cai', sync('stoneFall', 'B5')[0]), ('B6 o giz', sync('giz', 'B6')[0]),
      ('B6 a frase acende', sync('glyph', 'B6')[0]), ('B7 o sino', sync('sino', 'B7')[0]), ('B8 a tecla', sync('piece', 'B8')[0]),
      ('B9 o eco', sync('echoBorn', 'B9')[0]), ('B10 a porta', T['door']), ('C1 passo', sync('step:stone', 'C1')[0]),
      ('o tremor', T['tremor']), ('a revelação (altarGlow)', sync('altarGlow', 'F3')[0])] + \
     [(f'símbolo {i + 1}', s) for i, s in enumerate(SYMS)] + ([('o brilho: 1ª nota da harpa', T['br1']), ('o brilho chega ao fim (o acorde)', T['br2'])] if V6 else
                                                              [('o baque do logo', T['logo_hit'])])
for nome, t in EV:
    o, d = onset(t)
    REP['eventos'][nome] = {'edl': round(t, 3), 'ataque': o, 'dif_ms': None if o is None else round((o - t) * 1000), 'subida_db': d}
if V6:
    # o corte e o TUM: o coro cortado (o que soa nos 4 ms antes do quadro preto), o ataque do TUM (o 1º bloco de 1 ms acima de −30 dBFS a
    # partir do corte) e em que QUADRO ele cai; o pico dele; o preto (a cauda) e o fim
    def dbmax(a, b):
        s_ = y[:, int(round(a * SR)): int(round(b * SR))]
        return round(20 * np.log10(np.abs(s_).max() + 1e-12), 1)
    i0 = int(round(T['tum'] * SR))
    blk = np.abs(y[:, i0: i0 + SR // 2]).max(0)
    h = SR // 1000
    lv = 20 * np.log10(blk[: len(blk) // h * h].reshape(-1, h).max(1) + 1e-12)
    j = int(np.argmax(lv > -30))
    at = T['tum'] + j / 1000
    TUMCHK = {'quadro_preto': int(round(T['tum'] * FPS)), 'corte_s': round(T['tum'], 4), 'coro_antes_do_corte_dbfs': dbmax(T['tum'] - 0.1, T['tum'] - 0.004),
              'ataque_s': round(at, 4), 'ataque_quadro': int(at * FPS), 'ataque_ms_depois_do_corte': j, 'pico_tum_dbfs': dbmax(T['tum'], T['tum'] + 0.4),
              'preto_cauda_max_dbfs (de +0,6 s ao logo)': dbmax(T['tum'] + 0.6, T['logo_in']), 'no_logo_dbfs': dbmax(T['logo_in'], T['logo_in'] + 0.1),
              'sopro_max_dbfs': dbmax(T['logo_in'], LEN - 0.25)}
    REP['tum'] = TUMCHK
    print('o corte e o TUM:', TUMCHK)
json.dump(REP, open(OUT + ('trilha6.json' if V6 else 'trilha5b.json' if args.v5b else 'trilha5.json'), 'w'), ensure_ascii=False, indent=1)
if args.conferir:
    # quanto o limitador tirou (o pior de cada 10 ms, onde passa de 1 dB)
    pre = (mix * 10 ** (g / 20)).mean(0)
    post = y.mean(0)[: len(pre)]
    w = SR // 100
    k = len(post) // w
    rp = np.sqrt((pre[: k * w].reshape(k, w) ** 2).mean(1)) + 1e-9
    rq = np.sqrt((post[: k * w].reshape(k, w) ** 2).mean(1)) + 1e-9
    gr = 20 * np.log10(rq / rp)
    bad = [(i / 100, round(gr[i], 1)) for i in range(k) if gr[i] < -1 and rp[i] > 1e-3]
    print('limitador do master (s, dB) onde tirou mais de 1 dB:', bad[:40], '... total', len(bad), 'janelas de 10 ms')
    fxdb = 20 * np.log10(FXG)
    picos = []
    i = 0
    while i < len(fxdb):
        if fxdb[i] < -1:
            j = i
            while j < len(fxdb) and fxdb[j] < -0.2:
                j += 1
            picos.append((round(i / 1000, 2), round(float(fxdb[i:j].min()), 1), j - i))
            i = j
        else:
            i += 1
    print('ataques aparados nos efeitos (s, dB, ms):', picos)
    np.savez(OUT + 'trilha5_niveis.npz', **NIV, ganho=g)
    print('camadas por trecho (dB RMS antes da masterização; o ganho dela é %+.1f dB):' % g)
    for nome, a, b in TRECHOS:
        i, j = int(a * 10), max(int(a * 10) + 1, int(b * 10))
        row = {k: 10 * np.log10(np.mean(10 ** (v[i:j] / 10))) for k, v in NIV.items()}
        print(f'  {nome:32s} ' + ' '.join(f'{k}:{v:.0f}' for k, v in sorted(row.items(), key=lambda kv: -kv[1]) if v > -70))
    print('trechos (LUFS médio, máx momentâneo, pico dBFS):')
    for k, v in REP['trechos'].items():
        print(f'  {v[0]:7.3f}–{v[1]:7.3f}  {k:32s} {v[2:]}')
    print('silêncios:', REP['silencios'])
    print('eventos (edl → ataque medido):')
    for k, v in REP['eventos'].items():
        print(f"  {k:26s} {v['edl']:8.3f} → {v['ataque']} ({v['dif_ms']} ms, +{v['subida_db']} dB)")
