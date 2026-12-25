#!/usr/bin/env python3
# corta a tomada da sala do Juiz (clips/F_tomada.mp4, juiz5.mjs) em F1, F2 e F3 com sobra, e escreve planos_F1/F2/F3.json (os sons de cada um, nos
# tempos do clipe, e as marcas: o branco, o escuro, o tremor, a revelação, cada símbolo talhado). TRAILER_OUT = a pasta da gravação.
import json, os, subprocess

OUT = os.environ['TRAILER_OUT'].rstrip('/') + '/'
FPS = 24
d = json.load(open(OUT + 'juiz5.json'))
T0 = d['tTremor']  # (o quadro do tremor, s da tomada)
tp = d['tempos']
sim = [round(s[0], 3) for s in d['snd'] if s[1] == 'glyph' and s[3] == 0]
marcas_tomada = {
    'branco_inteiro': d['tBranco'], 'escuro': d['tEscuro'], 'tremor': [T0, T0 + tp['tremor'][1]],
    'revela_contorno': T0 + tp['revela'], 'contorno_no_alto': T0 + tp['contornoNoAlto'], 'ecos': T0 + tp['ecos'],
    'luz_do_poco': [T0 + tp['luzDoPoco'][0], T0 + tp['luzDoPoco'][1]], 'assento_cheio': T0 + tp['assentoCheio'],
    'sopro': [T0 + tp['sopro'][0], T0 + tp['sopro'][1]], 'fala_losango': T0 + tp['fala'], 'linha': [T0 + tp['linha'][0], T0 + tp['linha'][1]],
    'simbolos': sim, 'apaga': T0 + tp['apaga'],
}
# (v6, DESIGN.md §211) o brilho do fim: começa, chega à última letra, assentou
if 'brilho' in tp:
    marcas_tomada['brilho'] = [T0 + x for x in tp['brilho']]
# os trechos da tomada (s): com ~0,5 s de sobra
CORTES = {'F1': (0.0, 5.8), 'F2': (4.6, 11.8), 'F3': (11.4, d['quadros'] / FPS)}
def shift(v, a):
    if isinstance(v, list):
        return [shift(x, a) for x in v]
    return round(v - a, 3)
for nome, (a, b) in CORTES.items():
    f0, f1 = round(a * FPS), round(b * FPS)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', OUT + 'clips/F_tomada.mp4', '-vf', f"select='between(n\\,{f0}\\,{f1 - 1})',setpts=N/{FPS}/TB",
                    '-frames:v', str(f1 - f0), '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-pix_fmt', 'yuv420p', '-r', str(FPS), OUT + f'clips/{nome}.mp4'], check=True)
    dur = (f1 - f0) / FPS
    marks = {k: shift(v, a) for k, v in marcas_tomada.items()}
    snd = [[round(s[0] - a, 4), s[1], s[2], s[3]] for s in d['snd'] if a - 3 <= s[0] <= b]
    json.dump({'plano': nome, 'quadros': f1 - f0, 'dur': dur, 'k': 1, 'marks': marks, 'tomada': [a, b], 'snd': snd}, open(OUT + f'planos_{nome}.json', 'w'))
    print('ok', nome, a, b, dur)
json.dump(marcas_tomada, open(OUT + 'juiz5_marcas.json', 'w'), indent=1)
