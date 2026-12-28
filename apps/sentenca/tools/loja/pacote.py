# O pacote da loja: junta num zip só, com nomes claros e na ordem do painel da Steam, tudo o que o Pedro sobe (menos os trailers, grandes demais).
# Uso: python3 tools/loja/pacote.py <arquivo.zip>        (rodar na pasta apps/sentenca)
import re, sys, zipfile
from PIL import Image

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
guia = {}
for pasta, lista in (('1_capas_da_loja', CAPAS), ('2_biblioteca', BIB)):
    for nome, arq, onde, tam in lista:
        assert Image.open('loja/' + arq).size == tam, arq
        f = nome + arq[arq.rfind('.'):]
        põe(f'{pasta}/{f}', 'loja/' + arq)
        guia.setdefault(pasta, []).append(f'   {f:32} {onde} ({tam[0]} x {tam[1]})')

FOTOS = ['01_palpites', '02_fogo', '03_eco', '04_caderno', '05_cidade', '06_mobile', '07_giz', '08_abismo', '09_espelhos', '10_agua', '11_relogio', '12_parede']
LING = [('pt', 'portugues'), ('en', 'ingles'), ('es', 'espanhol')]
for f in FOTOS:
    vers = [(f'_{a}', f'_{b}') for a, b in LING] if f in ('01_palpites', '04_caderno') else [('', '')]
    for a, b in vers:
        assert Image.open(f'loja/capturas/{f}{a}.png').size == (1920, 1080)
        põe(f'3_imagens_do_jogo/{f}{b}.png', f'loja/capturas/{f}{a}.png')
for g in ('1_parede', '2_palpites', '3_faces', '4_erro', '5_lugares'):
    for a, b in ([(f'_{a}', f'_{b}') for a, b in LING] if g == '2_palpites' else [('', '')]):
        põe(f'4_gifs_do_texto/{g}{b}.gif', f'loja/gifs/{g}{a}.gif')

# os textos: a descrição curta A, a longa e as etiquetas, um arquivo por idioma
curta = re.findall(r'\*\*(?:pt-BR|en|es)\*\*[^\n]*\n```text\n(.*?)\n```', pagina[pagina.index('### Opção A'):pagina.index('### Opção B')], re.S)
longa = re.findall(r'### (?:pt-BR|en|es)\n```text\n(.*?)\n```', pagina, re.S)
assert len(curta) == 3 and len(longa) == 3 and all(len(c) <= 300 for c in curta)
for (a, b), c, l in zip(LING, curta, longa):
    txt(f'5_textos/{b}.txt', f'DESCRIÇÃO CURTA (Short Description)\n\n{c}\n\n\n'
        f'SOBRE ESTE JOGO (About This Game)\nCada [img] é o lugar de um GIF da pasta 4: suba o GIF no painel e troque o nome pelo endereço que ele der.\n\n' + l.replace(f'_{a}.gif', f'_{b}.gif'))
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

txt('LEIA_PRIMEIRO.txt', f'''SENTENÇA: O QUE VAI PARA A PÁGINA DA STEAM

Está tudo na ordem do painel. O nome em inglês é o do campo onde o arquivo entra (o painel pode escrever um pouco diferente).

1_capas_da_loja
{chr(10).join(guia['1_capas_da_loja'])}

2_biblioteca
{chr(10).join(guia['2_biblioteca'])}

3_imagens_do_jogo      Screenshots
   São 12, na ordem do número. A 01 e a 04 têm uma versão por idioma: use só a do idioma certo.
   No painel, marque pelo menos 4 como próprias para todas as idades.

4_gifs_do_texto        entram no meio do texto "Sobre este jogo"
   São 5 por idioma. O 2_palpites tem uma versão por idioma.

5_textos
   portugues, ingles, espanhol    a descrição curta e a longa
   uso_de_IA                      a resposta aprovada sobre IA
   questionario                   o que marcar em cada pergunta
   etiquetas                      as Tags, na ordem

6_conquistas
   _lista tem o nome e a descrição de cada uma. Só entra depois, junto com o jogo instalável.

TRAILERS (à parte, por serem grandes)
   sentenca_trailer_1_portugues.mp4
   sentenca_trailer_2_ingles.mp4       este é o principal da página
   sentenca_trailer_3_espanhol.mp4

O QUE AINDA FALTA PARA ENVIAR A PÁGINA
   1. O seu cadastro na Steam e a taxa de US$ 100.
   2. Um e-mail de suporte só do jogo.
   3. Os requisitos mínimos (dependem do teste num computador de verdade).
''')
with zipfile.ZipFile(sys.argv[1], 'w', zipfile.ZIP_DEFLATED) as z:
    for d, b in sorted(itens): z.writestr('Sentenca_Steam/' + d, b)
print(len(itens), 'arquivos')
