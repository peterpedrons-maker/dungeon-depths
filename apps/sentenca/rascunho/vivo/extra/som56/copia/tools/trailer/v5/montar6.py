#!/usr/bin/env python3
# A MONTAGEM DA VERSÃO 6 (só a imagem; DESIGN.md §211): a mesma ordem e os mesmos cortes da v5 (montar5.py), com os clipes regravados depois da
# correção do z-fighting, e o FINAL NOVO: o Juiz termina de talhar a frase inteira, a linha dá o BRILHO (o clarão que corre a linha e assenta, no
# próprio jogo), segura um instante, CORTE para o preto (o "tum"), 1 s de preto e o logo. Escreve TRAILER_OUT/video_sem_som_v6.mp4 e
# TRAILER_OUT/edl_v6.json. python3 montar6.py   (TRAILER_OUT = a pasta da gravação; os planos_F*.json saem do cortes_f.py com as marcas do brilho)
import json, os, subprocess, shutil

OUT = os.environ['TRAILER_OUT'].rstrip('/') + '/'
C = OUT + 'clips/'
SEG = OUT + 'seg6/'
SEGURA = 0.5  # s com a linha assentada antes do corte para o preto
PRETO_FIM = 1.0  # s de preto entre o corte e o logo
FPS = 24
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'public', 'fonts', 'mdd-pixel.otf')
ENC = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-an']
shutil.rmtree(SEG, ignore_errors=True)
os.makedirs(SEG)
PL = {p['plano']: p for p in json.load(open(C + 'planos.json'))['planos']}

segs = []  # o EDL
sync = []  # os pontos de sincronia
T = 0  # quadros do trailer
def fr(s):
    return int(round(s * FPS))
def add(path, n, info):
    global T
    segs.append({**info, 'arquivo_segmento': os.path.basename(path), 'inicio': round(T / FPS, 3), 'fim': round((T + n) / FPS, 3), 'quadros': n})
    T += n

def clip(nome, a, b, vf='', rotulo=''):
    """o trecho [a, b) do clipe (s do clipe), cortado no quadro"""
    f0, f1 = fr(a), fr(b)
    n = f1 - f0
    path = SEG + f'{len(segs):03d}_{nome}.mp4'
    filt = f"select='between(n\\,{f0}\\,{f1 - 1})',setpts=N/{FPS}/TB,scale=1920:1080" + (',' + vf if vf else '')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', C + nome + '.mp4', '-vf', filt, '-frames:v', str(n), *ENC, path], check=True)
    t0 = T / FPS
    add(path, n, {'tipo': 'clipe', 'clipe': nome + '.mp4', 'trecho_do_clipe': [round(f0 / FPS, 3), round(f1 / FPS, 3)], 'o_que': rotulo})
    # os sons do clipe que caem no trecho, em s do trailer
    for e in PL.get(nome, {}).get('eventos', []):
        if f0 / FPS - 1e-3 <= e['t'] < f1 / FPS:
            sync.append({'t': round(t0 + e['t'] - f0 / FPS, 3), 'plano': nome, 'som': e['som'], 'o_que': e['o_que']})
    return t0, f0 / FPS

def black(s, rotulo='preto'):
    n = fr(s)
    path = SEG + f'{len(segs):03d}_preto.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f'color=black:s=1920x1080:r={FPS}', '-frames:v', str(n), *ENC, path], check=True)
    add(path, n, {'tipo': 'preto', 'o_que': rotulo})

def card(s, linhas, size, fade=0.4, rotulo=''):
    """texto branco na fonte do jogo, sobre o preto, entrando e saindo em fade"""
    n = fr(s)
    d = n / FPS
    a = f"alpha='max(0,min(1,min(t/{fade},({d}-t)/{fade})))'"
    gap = int(size * 0.42)
    vf = []
    if len(linhas) == 2:
        vf.append(f"drawtext=fontfile={FONT}:text='{linhas[0]}':fontsize={size}:fontcolor=white:x=(w-text_w)/2:y=h/2-text_h-{gap // 2}:{a}")
        vf.append(f"drawtext=fontfile={FONT}:text='{linhas[1]}':fontsize={size}:fontcolor=white:x=(w-text_w)/2:y=h/2+{gap // 2}:{a}")
    else:
        vf.append(f"drawtext=fontfile={FONT}:text='{linhas[0]}':fontsize={size}:fontcolor=white:x=(w-text_w)/2:y=(h-text_h)/2:{a}")
    path = SEG + f'{len(segs):03d}_texto.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'lavfi', '-i', f'color=black:s=1920x1080:r={FPS}', '-vf', ','.join(vf), '-frames:v', str(n), *ENC, path], check=True)
    t0 = T / FPS
    add(path, n, {'tipo': 'texto', 'texto': ' '.join(linhas), 'o_que': rotulo})
    sync.append({'t': round(t0, 3), 'plano': 'texto', 'som': 'texto_entra', 'o_que': 'o texto «%s» começa a entrar (fade de %.1f s)' % (' '.join(linhas), fade)})
    sync.append({'t': round(t0 + d - fade, 3), 'plano': 'texto', 'som': 'texto_sai', 'o_que': 'o texto começa a sair; preto inteiro em %.3f s' % (t0 + d)})

# ══ A ABERTURA ══
black(3.0, '0:00–0:03 preto')
t0, a = clip('A1', 0.30, 3.50, rotulo='a queda pelo poço; corte seco para o preto um instante antes do baque')
sync.append({'t': round(t0 + 3.583 - a, 3), 'plano': 'A1', 'som': 'baque', 'o_que': 'o baque do dado no chão (no jogo); a imagem já cortou para o preto em %.3f s' % (T / FPS)})
card(9.0 - T / FPS, ['You were sentenced', 'in a language you cannot read.'], 84, 0.45, 'o texto 1, até 0:09')
# ══ A CONVERSA ══
# (A2: uma aproximação lenta, 1,0 → 1,35, no dado e no balão: no quadro inteiro do jogo eles ficam pequenos no chão)
clip('A2', 1.0, 7.0, vf="zoompan=z='1+0.35*on/143':x='iw/2-(iw/zoom/2)':y='ih*0.5-(ih/zoom/2)':d=1:s=1920x1080:fps=24", rotulo='o dado acorda no chão do Poço e fala; o balão EU CAIR fica (aproximação lenta 1,0→1,35 na montagem)')
card(1.0, ['Learn it.'], 120, 0.18, 'o texto 2')
# ══ OS MECANISMOS (0:16–0:40): cada corte no instante mais vivo ══
B = [('B1', 0.40, 2.60, 'o dado no braseiro: o fogo pega'),
     ('B2', 1.95, 4.05, 'o fogo corre pela canaleta e acende o canto'),
     ('B3', 0.40, 2.70, 'o dado pelo postigo: a placa afunda, a grade sobe com a corrente'),
     ('B4', 0.40, 2.60, 'o dado no prato: os pratos andam e nivelam'),
     ('B5', 2.60, 4.80, 'a corda arrebenta: as pedras despencam, a laje sobe'),
     ('B6', 0.45, 2.45, 'o giz escreve um glifo na casa da frase'),
     ('B6', 5.95, 7.95, 'a frase acende, símbolo a símbolo'),
     ('B7', 0.40, 2.70, 'o sino bate: o anel do som, a lanterna acende'),
     ('B8', 0.50, 3.35, 'a roda gira, a cabine desce pelo poço'),
     ('B9', 2.45, 4.65, 'recolher com o DE NOVO: o eco de luz fica na placa'),
     ('B10', 0.30, 1.95, 'a porta de pedra sobe e trava lá em cima')]
for nome, a, b, r in B:
    clip(nome, a, b, rotulo=r)
# ══ A DESCIDA ══
card(2.0, ['Go deeper.'], 120, 0.35, 'o texto 3')
clip('C1', 0.90, 5.70, vf='eq=gamma=1.3:contrast=1.06', rotulo='a ponte: a fenda inteira se abre ao norte (gama 1,3)')
clip('C2', 1.80, 5.00, rotulo='atravessando a ponte, a coluna de luz do poço ao lado')
# ══ O FIM: a sala do Juiz ══
FM = {k: json.load(open(OUT + f'planos_{k}.json')) for k in ('F1', 'F2', 'F3')}
def marcas(nome, t0, a, b):
    for k, v in FM[nome]['marks'].items():
        vs = v if isinstance(v, list) else [v]
        for j, x in enumerate(vs):
            if a - 1e-3 <= x < b:
                rot = {'branco_inteiro': 'tudo branco', 'escuro': 'DE REPENTE O ESCURO (corte para o preto do jogo)', 'tremor': 'o tremor começa' if j == 0 else 'o tremor acaba',
                       'revela_contorno': 'a REVELAÇÃO: a linha de luz sai do chão e acende o contorno da cátedra', 'contorno_no_alto': 'a luz chega ao alto da cátedra',
                       'ecos': 'os ecos aparecem, de cabeça baixa', 'luz_do_poco': 'a luz do poço começa a chegar' if j == 0 else 'a luz do poço assentou',
                       'assento_cheio': 'o assento cheio de marfim', 'sopro': 'o sopro (o assento esvazia, o pó)' if j == 0 else 'fim do sopro',
                       'fala_losango': 'ELE FALA: o losango acende', 'linha': 'a linha começa a ser talhada' if j == 0 else 'a linha termina',
                       'simbolos': 'símbolo talhado %d de %d' % (j + 1, len(vs)), 'apaga': 'a linha apaga',
                       'brilho': ['o BRILHO: o clarão dourado sai da 1ª letra e corre a linha', 'o brilho chega à última letra', 'o brilho assentou (a linha fica acesa, mais forte)'][min(j, 2)]}.get(k, k)
                sync.append({'t': round(t0 + x - a, 3), 'plano': nome, 'som': k + (('_%d' % (j + 1)) if isinstance(v, list) else ''), 'o_que': rot})
t0, a = clip('F1', 0.80, 5.30, rotulo='o corredor que se desfaz em glifos até o branco'); marcas('F1', t0, a, 5.30)
t0, a = clip('F2', 0.70, 2.40, rotulo='o branco e o escuro: só o dado na mão'); marcas('F2', t0, a, 2.40)
t0, a = clip('F2', 3.95, 5.75, rotulo='(corte dentro do escuro) o tremor: o jogador para'); marcas('F2', t0, a, 5.75)
# o fim da frase, o brilho e o corte saem das marcas do F3 (s do clipe)
F3M = FM['F3']['marks']
f3_fim = F3M['brilho'][2] + SEGURA
t0, a = clip('F3', 0.60, f3_fim, rotulo='a revelação inteira, até a linha talhada terminar, o brilho correr a linha e assentar; segura %.1f s' % SEGURA); marcas('F3', t0, a, f3_fim)
sync.append({'t': round(t0 + F3M['linha'][1] - a, 3), 'plano': 'F3', 'som': 'fim_da_frase', 'o_que': 'o último símbolo talhado: a frase está inteira'})
sync.append({'t': round(T / FPS, 3), 'plano': 'preto', 'som': 'tum', 'o_que': 'CORTE SECO PARA O PRETO (o "tum")'})
black(PRETO_FIM, 'o preto depois do corte (%.1f s)' % PRETO_FIM)
sync.append({'t': round(T / FPS, 3), 'plano': 'logo', 'som': 'logo_entra', 'o_que': 'o logo aparece'})
clip('logo', 0.0, 4.0, rotulo='o logo SENTENÇA; «Coming soon» entra em 1,25 s; o logo se apaga no fim (3,55–4,0 s)')
sync.append({'t': round(T / FPS - 4.0 + 0.05, 3), 'plano': 'logo', 'som': 'logo_bate', 'o_que': 'o logo bate no lugar (o baque)'})
sync.append({'t': round(T / FPS - 4.0 + 1.25, 3), 'plano': 'logo', 'som': 'coming_soon', 'o_que': '«Coming soon» começa a entrar'})

# ══ JUNTA ══
lst = SEG + 'lista.txt'
with open(lst, 'w') as f:
    for s in segs:
        f.write(f"file '{SEG}{s['arquivo_segmento']}'\n")
final = OUT + 'video_sem_som_v6.mp4'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', str(FPS), '-movflags', '+faststart', '-an', final], check=True)
sync.sort(key=lambda e: e['t'])
json.dump({'video': 'video_sem_som_v6.mp4', 'qps': FPS, 'resolucao': '1920x1080', 'duracao': round(T / FPS, 3), 'quadros': T,
           'cortes': segs, 'sincronia': sync}, open(OUT + 'edl_v6.json', 'w'), ensure_ascii=False, indent=1)
print('ok', round(T / FPS, 3), 's,', len(segs), 'cortes,', len(sync), 'pontos de sincronia')
