# O pacote da loja: junta num zip só, com nomes claros e na ordem do painel da Steam, tudo o que o Pedro sobe (menos os trailers, grandes demais).
# Uso: python3 tools/loja/pacote.py <arquivo.zip>        (rodar na pasta apps/sentenca; ao lado do zip sai também o guia, COMECE_AQUI.html)
import os, re, sys, zipfile
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guia import gera

le = lambda p: open(p, encoding='utf-8').read()
itens, pagina = [], le('loja/pagina.md')
põe = lambda destino, origem: itens.append((destino, open(origem, 'rb').read()))
txt = lambda destino, s: itens.append((destino, ('﻿' + s.strip() + '\n').replace('\n', '\r\n').encode('utf-8')))  # (abre certo no Bloco de Notas)

CAPAS = [  # nome no pacote, arquivo, onde vai, tamanho exigido
    ('1_topo', 'arte/topo.png', 'Header Capsule', (920, 430)),
    ('2_pequena', 'arte/pequena.png', 'Small Capsule', (462, 174)),
    ('3_principal_A_CAPA', 'arte/principal.png', 'Main Capsule', (1232, 706)),
    ('4_vertical', 'arte/vertical.png', 'Vertical Capsule', (748, 896)),
    ('5_fundo_da_pagina', 'arte/fundo_pagina.png', 'Page Background', (1438, 810)),
]
BIB = [
    ('1_capa', 'arte/biblioteca.png', 'Library Capsule', (600, 900)),
    ('2_cabecalho', 'arte/topo.png', 'Library Header', (920, 430)),
    ('3_fundo', 'arte/fundo_biblioteca.png', 'Library Hero', (3840, 1240)),
    ('4_logo', 'logo/sentenca_1315.png', 'Library Logo', (1315, 260)),
    ('5_icone_do_aplicativo', 'arte/icone_184.jpg', 'App Icon', (184, 184)),
    ('6_icone_de_atalho', 'arte/icone_512.png', 'Shortcut Icon', (512, 512)),
]
for pasta, lista in (('1_capas_da_loja', CAPAS), ('2_biblioteca', BIB)):
    for nome, arq, onde, tam in lista:
        assert Image.open('loja/' + arq).size == tam, arq
        f = nome + arq[arq.rfind('.'):]
        põe(f'{pasta}/{f}', 'loja/' + arq)

FOTOS = ['01_palpites', '02_fogo', '03_eco', '04_caderno', '05_cidade', '06_mobile', '07_giz', '08_abismo', '09_espelhos', '10_agua', '11_relogio', '12_parede']
LING = [('pt', 'portugues'), ('en', 'ingles'), ('es', 'espanhol')]
STEAM = [('_pt', '_brazilian'), ('_en', '_english'), ('_es', '_spanish'), ('_es', '_latam')]  # (o fim do nome que a Steam usa para cada idioma)
for f in FOTOS:
    vers = STEAM if f in ('01_palpites', '04_caderno') else [('', '')]
    for a, b in vers:
        assert Image.open(f'loja/capturas/{f}{a}.png').size == (1920, 1080)
        põe(f'3_imagens_do_jogo/{f}{b}.png', f'loja/capturas/{f}{a}.png')
total = {}
for g in ('1_parede', '2_palpites', '3_faces', '4_erro', '5_lugares'):
    for a, b in (STEAM if g in ('2_palpites', '4_erro') else [('', '')]):
        for pasta, orig in (('4_videos_do_texto', f'loja/videos/{g}{a}.mp4'), ('4_videos_do_texto/reserva_em_gif', f'loja/videos/gif/{g}{a}.gif')):
            t = os.path.getsize(orig)
            assert t < 5_000_000, (orig, t)  # (a Steam: cada um < 5 MB e a soma de um idioma < 15 MB)
            if b in ('', '_brazilian'): total[pasta] = total.get(pasta, 0) + t
            põe(f'{pasta}/{g}{b}{orig[-4:]}', orig)
assert all(t < 15_000_000 for t in total.values()), total
põe('7_discord/icone_do_servidor.png', 'loja/arte/icone_512.png')
põe('7_discord/imagem_das_regras.png', 'loja/arte/topo.png')

# os textos: a descrição curta A, a longa e as etiquetas, um arquivo por idioma
curta = re.findall(r'\*\*(?:pt-BR|en|es)\*\*[^\n]*\n```text\n(.*?)\n```', pagina[pagina.index('### Opção A'):pagina.index('### Opção B')], re.S)
longa = re.findall(r'### (?:pt-BR|en|es)\n```text\n(.*?)\n```', pagina, re.S)
assert len(curta) == 3 and len(longa) == 3 and all(len(c) <= 300 for c in curta)
for (a, b), c, l in zip(LING, curta, longa):
    txt(f'5_textos/{b}.txt', f'DESCRIÇÃO CURTA (Short Description)\n\n{c}\n\n\n'
        f'SOBRE ESTE JOGO (About This Game)\nCada linha [ VÍDEO ... AQUI ] é o lugar de um vídeo da pasta 4: insira o vídeo ali e apague a linha.\n\n' + l)
steam = le('docs/STEAM.md')
ia = re.findall(r'^- \*\*(pt|en):\*\* «(.*?)»', steam, re.S | re.M)
assert len(ia) == 2
txt('5_textos/uso_de_IA.txt', 'O TEXTO SOBRE O USO DE IA (aprovado)\n\n' + '\n\n'.join(f'{a}:\n' + re.sub(r'\s*\n\s*', ' ', t) for a, t in ia))
q = le('loja/questionario.md')
perg = [[c.strip() for c in x.strip('|').split('|')] for x in re.findall(r'^\|.*\|$', q, re.M)[2:]]
limpa = lambda x: re.sub(r' \(`src[^)]*\)', '', x).replace('`docs/STEAM.md`, seção 4', 'uso_de_IA.txt').replace('**', '')
txt('5_textos/questionario.txt', 'O QUESTIONÁRIO DE CONTEÚDO: O QUE MARCAR\nAs perguntas podem vir com outras palavras; confirme cada uma na hora.\n\n'
    + '\n\n'.join(limpa(f'{a.upper()}: {b}' + (f'\n   ({c})' if c else '')) for a, b, c in perg) + '\n\n\n' + limpa(q[q.index('**Descrição do conteúdo'):]))
etiq = re.findall(r'^\d+\. (.+)$', pagina[pagina.index('## 4. Etiquetas'):], re.M)
txt('5_textos/etiquetas.txt', 'AS ETIQUETAS (Tags), nesta ordem\n\n' + '\n'.join(f'{i + 1}. {e}' for i, e in enumerate(etiq)))

# as conquistas: a tabela para copiar e os 78 ícones
C = re.findall(r"^  \{ id: '(S\d\d)', oculta: (true|false), nome: T\((.+?)\), texto: T\((.+?)\) \},", le('src/story/conquistasTexto.ts'), re.M)
assert len(C) == 39, len(C)
tr = lambda s: [x.replace("\\'", "'") for x in re.findall(r"'((?:\\.|[^'\\])*)'", s)]
linhas = []
for i, oc, n, t in C:
    n, t = tr(n), tr(t)
    assert len(n) == 3 and len(t) == 3, i
    linhas.append(f"{i}{'   (OCULTA: marcar Hidden)' if oc == 'true' else ''}\n" + '\n'.join(f'   {a}: {x}  |  {y}' for (a, _), x, y in zip(LING, n, t)) + f'\n   ícones: {i}.png (ganha) e {i}_apagada.png (ainda não)')
    for s in ('', '_apagada'):
        põe(f'6_conquistas/{i}{s}.png', f'loja/conquistas/{i}{s}.png')
txt('6_conquistas/_lista.txt', 'AS 39 CONQUISTAS (nome  |  descrição)\n\n' + '\n\n'.join(linhas))

semMd = lambda x: limpa(x).replace('`', '')
pagina_html = gera({'curta': dict(zip('pt en es'.split(), curta)), 'longa': dict(zip('pt en es'.split(), longa)), 'etiquetas': etiq,
                    'ia': {a: re.sub(r'\s*\n\s*', ' ', t) for a, t in ia}, 'perguntas': [tuple(semMd(x) for x in l) for l in perg],
                    'conteudo_en': re.search(r'\*\*en:\*\* «(.*?)»', q).group(1), 'discord': le('loja/discord.md')})
itens.append(('COMECE_AQUI.html', pagina_html.encode('utf-8')))
with open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'COMECE_AQUI.html'), 'w', encoding='utf-8') as f: f.write(pagina_html)
with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED) as z:
    for d, b in sorted(itens): z.writestr('Sentenca_Steam/' + d, b)
print(len(itens), 'arquivos;', ', '.join(f'{k}: {v / 1e6:.1f} MB por idioma' for k, v in total.items()))
