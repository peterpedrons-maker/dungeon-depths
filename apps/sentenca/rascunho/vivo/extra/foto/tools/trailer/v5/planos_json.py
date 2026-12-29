#!/usr/bin/env python3
# junta os registros de cada plano (planos_<X>.json e abertura5_normal.json, em TRAILER_OUT) num clips/planos.json só: o arquivo, a duração, os
# instantes dos sons que importam (em s desde o começo do clipe) e o corte sugerido. Os sons vêm das chamadas que o jogo fez ao motor de som
# durante a gravação (lib5.soundLog), não de estimativa.
import json, os, subprocess, sys

OUT = os.environ.get('TRAILER_OUT', os.path.join(os.path.dirname(__file__), '..', 'out', 'v5')) + '/'
FPS = 24

TIRA = {'write', 'giz', 'uinew'}  # (os riscos do balão vão resumidos nas notas; o giz do Escrivão do outro lado da fenda e o aviso de símbolo novo não entram)
ROT = {  # o nome do som no jogo -> o que é, para o sonoplasta
    'throw': 'arremesso: o dado sai da mão', 'ignite': 'o fogo pega', 'catch': 'o dado volta para a mão', 'put': 'posicionar: o dado chega',
    'rest': 'o dado assenta', 'plateDown': 'a placa afunda', 'plateUp': 'a placa sobe', 'chainRun': 'a corrente corre', 'panMove': 'o prato começa a andar',
    'panStop': 'o prato para (a balança nivela)', 'ropeSnap': 'a corda arrebenta', 'stoneFall': 'a pedra cai', 'liftStart': 'a laje/cabine começa a subir',
    'liftStop': 'a laje/cabine para', 'weightUp': 'o contrapeso sobe', 'weightDown': 'o contrapeso desce', 'sino': 'o sino bate', 'door': 'a porta de pedra começa a subir (o som traz o arrasto e a trava no alto)',
    'slab': 'a laje da porta anda', 'face': 'troca de face na mão', 'piece': 'clique de mecanismo (tecla, trava)', 'solved': 'a Casa aceita (o resolvido)',
    'shaftFall': 'o sopro da queda pelo poço', 'uiblip': 'o balão do dado aparece', 'write': 'risco de escrita (glifo do balão)', 'echoBorn': 'o eco nasce',
    'echoGone': 'o eco se desfaz', 'glyph': 'a escrita acende, um símbolo', 'burnout': 'o giz/boato se desfaz em pó', 'error': 'erro', 'room': 'nome da sala',
}

def eventos(snd, t0=0.0, dur=None, rel=True):
    ev = []
    for s in snd:
        t, k, a = s[0], s[1], s[2]
        d = s[3] if len(s) > 3 else 0
        if d != 0:
            continue
        tt = t - t0
        if tt < -0.001 or (dur is not None and tt > dur + 0.001):
            continue
        if k == 'play':
            nome = a[0]
            if nome in TIRA:
                continue
            ev.append({'t': round(tt, 3), 'som': nome, 'o_que': ROT.get(nome, nome)})
        elif k == 'step':
            ev.append({'t': round(tt, 3), 'som': 'step:' + str(a[0]), 'o_que': 'passo (' + str(a[0]) + ')'})
        elif k == 'bounce' and a and a[0] > 1.5:
            ev.append({'t': round(tt, 3), 'som': 'bounce', 'o_que': 'o dado bate (força %.1f)' % a[0]})
        elif k in ('echoBorn', 'echoGone', 'glyph'):
            ev.append({'t': round(tt, 3), 'som': k, 'o_que': ROT.get(k, k)})
    # o giz riscando (o arranhado é um laço ligado quadro a quadro): o começo e o fim de cada traço
    sc = sorted(round(s[0] - t0, 3) for s in snd if s[1] == 'scratch' and s[2] and s[2][0] and (len(s) < 4 or s[3] == 0) and 0 <= s[0] - t0 <= (dur or 1e9))
    run = []
    for t in sc:
        if run and t - run[-1][-1] > 0.1:
            ev.append({'t': run[-1][0], 'som': 'giz', 'o_que': 'o giz risca a parede (até %.2f s)' % run[-1][-1]})
            run.append([t])
        elif run:
            run[-1].append(t)
        else:
            run.append([t])
    if run:
        ev.append({'t': run[-1][0], 'som': 'giz', 'o_que': 'o giz risca a parede (até %.2f s)' % run[-1][-1]})
    ev.sort(key=lambda e: e['t'])
    return ev

def dur_of(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode().strip())

NOTAS = json.load(open(os.path.join(os.path.dirname(__file__), 'notas5.json')))
planos = []
for nome in NOTAS:
    mp4 = OUT + 'clips/%s.mp4' % nome
    if not os.path.exists(mp4):
        continue
    p = {'plano': nome, 'arquivo': '%s.mp4' % nome, 'som_do_jogo': '%s.wav' % nome if os.path.exists(OUT + 'clips/%s.wav' % nome) else None,
         'duracao': round(dur_of(mp4), 3), 'qps': FPS, **NOTAS[nome]}
    j = OUT + 'planos_%s.json' % nome
    if os.path.exists(j):
        d = json.load(open(j))
        p['marcas'] = d.get('marks')
        p['eventos'] = eventos(d['snd'], 0, p['duracao'])
    planos.append(p)
# a abertura (A1, A2) num registro só
ab = OUT + 'abertura5_normal.json'
if os.path.exists(ab):
    d = json.load(open(ab))
    for p in planos:
        if p['plano'] == 'A1':
            p['marcas'] = d['marks'].get('A1')
            p['eventos'] = eventos(d['snd'], d['a1Start'], p['duracao'])
        if p['plano'] == 'A2':
            p['eventos'] = eventos(d['snd'], d['a2T0'], p['duracao'])
            # os glifos do balão: cada um é uma rajada de riscos (o som `write`); um intervalo maior que 0,18 s separa um do outro
            w = [round(x[0] - d['a2T0'], 3) for x in d['snd'] if x[1] == 'play' and x[2][0] == 'write' and 0 <= x[0] - d['a2T0'] <= p['duracao']]
            gr = []
            for t in w:
                if not gr or t - gr[-1][-1] > 0.18:
                    gr.append([t])
                else:
                    gr[-1].append(t)
            nomes = ['EU', 'CAIR', 'VOCÊ', 'AJUDAR', 'EU', '? (pergunta)']
            for k, g in enumerate(gr):
                p['eventos'].append({'t': g[0], 'som': 'glifo', 'o_que': 'o glifo %s começa a ser escrito no balão (riscos de giz até %.2f s)' % (nomes[k] if k < len(nomes) else k, g[-1])})
            p['eventos'].sort(key=lambda e: e['t'])
json.dump({'qps': FPS, 'resolucao': '1920x1080', 'sobra': 'cada clipe tem ~0,5 s de sobra antes e depois do trecho útil', 'planos': planos},
          open(OUT + 'clips/planos.json', 'w'), ensure_ascii=False, indent=1)
print('ok', len(planos), 'planos')
