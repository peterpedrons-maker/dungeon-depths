# O GUIA DO PEDRO: uma página só (HTML, sem internet) com o passo a passo da página da Steam e do Discord, cada arquivo ao lado do campo onde entra,
# caixas para marcar o que já fez e botões que copiam os textos. Chamado por pacote.py (entra no zip como COMECE_AQUI.html).
# Os passos vêm da documentação oficial lida em 29/12 (docs/STEAM.md, Fontes). O que ela não diz está marcado como «não confirmei».
import base64, html, io, re, subprocess
from PIL import Image

E = html.escape
CSS = '''
:root{--fundo:#16130f;--pedra:#221d17;--pedra2:#2d261e;--risco:#4a3f31;--osso:#ece0c8;--fraco:#b5a78d;--brasa:#f0913a;--verde:#7fbf8a}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:var(--fundo);color:var(--osso);font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:860px;margin:0 auto;padding:20px 16px 90px}
img.logo{display:block;width:min(100%,526px);image-rendering:pixelated;margin:22px 0 6px}
h1{font-size:25px;line-height:1.25;margin:8px 0 10px;text-wrap:balance}
h2{font-size:23px;line-height:1.25;margin:58px 0 8px;padding-top:18px;border-top:2px solid var(--risco);text-wrap:balance}
h3{font-size:18.5px;margin:30px 0 8px;color:var(--brasa)}
p{margin:8px 0 12px;max-width:68ch}a{color:var(--brasa)}b{color:#fff6e2}
nav{background:var(--pedra);border:1px solid var(--risco);padding:12px 16px;margin:18px 0}
nav a{display:block;padding:7px 0;text-decoration:none}nav a span{color:var(--fraco)}
label.p{display:flex;gap:12px;padding:11px 12px;margin:7px 0;background:var(--pedra);border:1px solid var(--risco);cursor:pointer}
label.p input{flex:none;width:21px;height:21px;margin:3px 0 0;accent-color:var(--verde)}
label.p.ok{opacity:.55}label.p.ok span{text-decoration:line-through;text-decoration-color:var(--verde)}
.nota{border:1px solid var(--risco);background:var(--pedra2);padding:12px 14px;margin:14px 0}.nota b:first-child{color:var(--brasa)}
.arqs{display:grid;grid-template-columns:repeat(auto-fill,minmax(236px,1fr));gap:12px;margin:14px 0}
.arq{background:var(--pedra);border:1px solid var(--risco);padding:10px;min-width:0}
.arq .m{height:128px;display:flex;align-items:center;justify-content:center;background:#0d0b09;margin-bottom:9px;overflow:hidden}
.arq .m img{max-width:100%;max-height:128px;display:block}
.arq .c{font-weight:650;color:#fff6e2}.arq .f{color:var(--fraco);font:13.5px/1.45 ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}
.arq .d{font-size:15px;line-height:1.45;margin-top:4px}
details{background:var(--pedra);border:1px solid var(--risco);margin:9px 0}
summary{cursor:pointer;padding:11px 14px;font-weight:600}
.tx{padding:0 14px 14px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#0d0b09;border:1px solid var(--risco);padding:12px;margin:0;max-height:340px;overflow:auto;font:14px/1.5 ui-monospace,Menlo,Consolas,monospace}
button{font:600 15px system-ui,sans-serif;background:var(--brasa);color:#1b1208;border:0;padding:10px 16px;margin:0 0 9px;cursor:pointer;min-height:44px}
button:focus-visible,a:focus-visible,summary:focus-visible,input:focus-visible{outline:3px solid #ffd9a8;outline-offset:2px}
.tab{overflow-x:auto;margin:12px 0}table{border-collapse:collapse;width:100%;font-size:15.5px}
th,td{text-align:left;vertical-align:top;padding:8px 10px;border:1px solid var(--risco)}th{background:var(--pedra2)}td:first-child{font-weight:600}
#conta{position:fixed;left:0;right:0;bottom:0;background:var(--pedra2);border-top:1px solid var(--risco);padding:9px 16px;text-align:center;font-size:15px}
code{font:14.5px ui-monospace,Menlo,Consolas,monospace;background:#0d0b09;padding:1px 5px;overflow-wrap:anywhere}
td code{white-space:nowrap}
'''
JS = '''
const cx=[...document.querySelectorAll('label.p input')],K='sentenca-guia';let S={};try{S=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const ve=()=>{let n=0;cx.forEach((c,i)=>{c.closest('label').classList.toggle('ok',c.checked);n+=c.checked});document.getElementById('conta').textContent=n+' de '+cx.length+' passos feitos'};
cx.forEach((c,i)=>{const k=c.closest('label').textContent.trim().slice(0,60);c.checked=!!S[k];c.onchange=()=>{S[k]=c.checked;try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}ve()}});ve();
document.querySelectorAll('button[data-c]').forEach(b=>b.onclick=async()=>{const p=b.parentNode.querySelector('pre'),t=p.textContent;let ok=false;
try{await navigator.clipboard.writeText(t);ok=true}catch(e){const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);try{ok=document.execCommand('copy')}catch(e){}}
const a=b.dataset.c;b.textContent=ok?'Copiado':'Selecionado: copie com Ctrl+C';setTimeout(()=>b.textContent=a,1800)});
'''


def mini(caminho, alt):
    if caminho.endswith('.mp4'):
        b = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', '2.4', '-i', caminho, '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True, check=True).stdout
        im = Image.open(io.BytesIO(b))
    else:
        im = Image.open(caminho)
    im = im.convert('RGBA'); im.thumbnail((460, 256), Image.LANCZOS)
    fundo = Image.new('RGB', im.size, '#0d0b09'); fundo.paste(im, mask=im.split()[3])
    o = io.BytesIO(); fundo.save(o, 'JPEG', quality=80)
    return f'<img alt="{E(alt)}" src="data:image/jpeg;base64,{base64.b64encode(o.getvalue()).decode()}">'


p = lambda s: f'<p>{s}</p>'
passo = lambda *xs: ''.join(f'<label class="p"><input type="checkbox"><span>{x}</span></label>' for x in xs)
nota = lambda t, s: f'<div class="nota"><b>{t}</b> {s}</div>'
arqs = lambda *xs: '<div class="arqs">' + ''.join(f'<div class="arq"><div class="m">{mini(o, c)}</div><div class="c">{c}</div><div class="f">{E(f)}</div><div class="d">{d}</div></div>' for c, f, d, o in xs) + '</div>'
copia = lambda t, s, aberto=False: f'<details{" open" if aberto else ""}><summary>{t}</summary><div class="tx"><button data-c="Copiar">Copiar</button><pre>{E(s)}</pre></div></details>'
tab = lambda cab, *ls: '<div class="tab"><table><tr>' + ''.join(f'<th>{c}</th>' for c in cab) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in l) + '</tr>' for l in ls) + '</table></div>'


def gera(d):
    """d: curta{pt,en,es}, longa{…}, ia{pt,en}, etiquetas[], perguntas[(a,b,c)], conteudo_en, discord (o texto de loja/discord.md)."""
    bl = re.findall(r'\*\*`([\w-]+)`\*\*[^\n]*\n```text\n(.*?)\n```', d['discord'], re.S)
    assert [b[0] for b in bl] == ['regras-rules', 'novidades-news', 'ajuda-help', 'playtest'], bl
    disc = dict(bl)
    logo = base64.b64encode(open('loja/logo/sentenca_263.png', 'rb').read()).decode()
    L = 'loja/'
    s = [f'''<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SENTENÇA: a página da Steam e o Discord</title><style>{CSS}</style></head><body><main>
<img class="logo" alt="SENTENÇA" src="data:image/png;base64,{logo}">
<h1>A página da Steam e o Discord, passo a passo</h1>
<p>Marque cada passo quando fizer. Os arquivos são os do zip, com o mesmo nome de pasta. O painel da Steam é em inglês: o nome em <b>negrito</b> é o que aparece nele.</p>
<nav>
<a href="#p1">1. O cadastro na Steam <span>· comece por aqui, é o que demora</span></a>
<a href="#p2">2. Pagar a taxa e criar o jogo</a>
<a href="#p3">3. Montar a página <span>· onde entra cada imagem e vídeo</span></a>
<a href="#p4">4. O questionário</a>
<a href="#p5">5. Mandar para a revisão e publicar</a>
<a href="#p6">6. O Discord</a>
<a href="#p7">7. Depois da página <span>· playtest, demo, conquistas</span></a>
</nav>
''' + nota('Nunca me mande aqui:', 'senha, documento, dado do banco, código de verificação, nem o endereço secreto do canal de bugs. Nada disso é preciso para eu ajudar. Se travar numa tela, mande um print com essas partes cobertas.')]
    a = s.append

    a('<h2 id="p1">1. O cadastro na Steam</h2>' + p('Faça no computador. Tenha por perto: documento de identidade, CPF, os dados da sua conta no banco e o cartão.') + passo(
        'Entre em <a href="https://partner.steamgames.com/steamdirect">partner.steamgames.com/steamdirect</a> com a sua conta da Steam e comece o cadastro. Ligue antes o Steam Guard no celular, para proteger a conta.',
        'Aceite os dois contratos digitais (confidencialidade e distribuição).',
        'Em <b>Company Name</b>, ponha <b>o seu nome completo, igual ao do documento e ao da conta no banco</b>. Não ponha «Cinco Riscos» aqui: a Steam recusa apelido e nome fantasia.',
        'No tipo de empresa, escolha <b>Sole Proprietorship</b> (é a opção de pessoa física).',
        'Preencha os dados do banco. A conta tem de estar no seu nome. Ligue para o banco e peça: «os dados da minha conta para receber transferência internacional em dólar» (código SWIFT, número da conta ou IBAN, endereço do banco).',
        'Responda o questionário de impostos como pessoa que <b>não</b> mora nos Estados Unidos. O número de imposto do Brasil é o seu CPF.',
        'Mande a verificação de identidade que eles pedirem.') +
      nota('Quanto demora:', 'a conferência dos dados pode levar até 30 dias. A documentação da Steam não explica o caso do Brasil em detalhe; se uma pergunta de imposto deixar dúvida, vale perguntar a um contador antes de responder. «Cinco Riscos» entra depois, na página, como desenvolvedora.'))

    a('<h2 id="p2">2. Pagar a taxa e criar o jogo</h2>' + passo(
        'Pague a taxa de <b>US$ 100</b>. É por jogo, não é devolvida, e volta para você quando o jogo passar de US$ 1.000 em vendas. Pode vir com imposto e a cotação do cartão.',
        'Na página inicial do Steamworks, clique em <b>Create new app...</b>',
        'Nome: <code>SENTENÇA</code>. Tipo: <b>Game</b>.',
        'Copie o <b>número do jogo (AppID)</b> e mande para mim. Ele não é segredo: aparece no endereço da página. Com ele eu ligo as conquistas e o salvamento na nuvem.') +
      nota('Os prazos começam aqui:', 'a Steam exige pelo menos 21 dias entre a taxa e o lançamento, e pelo menos 2 semanas com a página no ar. Por isso vale fazer este passo cedo, mesmo sem data.'))

    a('<h2 id="p3">3. Montar a página</h2>' + p('Na página do seu jogo no Steamworks, clique em <b>Edit Store Page</b>. As abas ficam no alto. Os campos com asterisco são obrigatórios. Clique em <b>Save</b> no fim de cada aba. O botão <b>Preview changes in store</b> mostra como vai ficar, sem publicar nada.'))
    a('<h3>Aba Basic Info</h3>' + tab(('Campo', 'O que pôr'),
        ('Nome', '<code>SENTENÇA</code>, igual em todos os idiomas'), ('Developer', '<code>Cinco Riscos</code>'), ('Publisher', '<code>Cinco Riscos</code>'),
        ('Gênero', 'Adventure e Indie (se houver um campo principal, Adventure)'),
        ('Idiomas', 'English, Portuguese - Brazil, Spanish - Spain e Spanish - Latin America. Em cada um, marque <b>Interface</b> e <b>Subtitles</b>. Não marque Full Audio: o jogo não tem voz'),
        ('Jogadores', 'Single-player'), ('Controle', 'Suporte completo (Xbox e PlayStation). Dá para jogar inteiro só com ele'),
        ('Conquistas e nuvem', '<b>Ainda não marque.</b> Só depois que eu ligar as duas, com o número do jogo'),
        ('Requisitos do sistema', 'Windows 10 de 64 bits; 400 MB de espaço. <b>Processador, memória e placa eu preencho depois do seu teste no PC</b>'),
        ('Contato de suporte', 'um e-mail criado só para o jogo: ele fica público'),
        ('Discord', 'em <b>Expanded Social Media Links</b>, o link do convite (parte 6)')))
    a(copia('As etiquetas, nesta ordem (Steam Tag Wizard)', '\n'.join(d['etiquetas'])) + p('Procure uma por uma no <b>Steamworks Tag Wizard</b>. As cinco primeiras são as que mais contam. Se alguma não existir com esse nome, pule.'))
    a('<h3>Aba Description</h3>' + p('No alto de cada caixa há a escolha do idioma. Cole em português, inglês e espanhol. O espanhol é o mesmo texto para Espanha e América Latina.'))
    for k, n in (('pt', 'português'), ('en', 'inglês'), ('es', 'espanhol')):
        a(copia(f'Descrição curta em {n} (Short Description)', d['curta'][k]) + copia(f'Descrição longa em {n} (About This Game)', d['longa'][k]))
    a('<h3>Os vídeos no meio da descrição longa</h3>' + p('São os «gifs» que você vê nas páginas dos outros jogos. Estes estão em vídeo curto (MP4), que a Steam aceita no mesmo lugar e fica bem mais nítido. São cenas diferentes das do trailer.') + passo(
        'Na aba Description, desça até <b>Upload Custom Image</b> e suba os arquivos da pasta <code>4_videos_do_texto</code>.',
        'No texto, ache a linha <code>[ VÍDEO 1_parede AQUI ]</code>, ponha o cursor nela, insira o vídeo 1 e apague a linha. Repita com os outros quatro. (A documentação não mostra qual é o botão de inserir; se não achar, me mande um print.)',
        'O <code>2_palpites</code> e o <code>4_erro</code> têm uma versão por idioma: ponha em cada idioma o arquivo que termina com o nome dele.',
        'Repita nos outros idiomas. Os vídeos 1, 3 e 5 são os mesmos em todos.'))
    V = [('1_parede', '«Você ainda não sabe ler isto»'), ('2_palpites_brazilian', '«Anote, mesmo sem certeza»'), ('3_faces', '«Um dado, seis faces»'), ('4_erro_brazilian', '«Chutar sai caro»'), ('5_lugares', '«Mais fundo»')]
    a(arqs(*[(f'Embaixo do parágrafo {t}', f'4_videos_do_texto/{f}.mp4', 'Uma versão por idioma.' if f[0] in '24' else 'O mesmo em todos os idiomas.', f'loja/videos/{f.replace("_brazilian", "_pt")}.mp4') for f, t in V]))
    a(nota('Se o painel recusar um MP4:', 'use o arquivo de mesmo nome da pasta <code>4_videos_do_texto/reserva_em_gif</code>. É a mesma cena, menor.'))
    a('<h3>As capas da loja</h3>' + p('Elas têm uma aba própria para a arte da loja (acho que se chama <b>Graphical Assets</b>, mas a documentação não diz o nome). A Steam confere o tamanho: se um campo recusar o arquivo, é porque ele é de outro campo.'))
    a(arqs(('Header Capsule', '1_capas_da_loja/1_topo.png', '920 × 430. O topo da página.', L + 'arte/topo.png'),
           ('Small Capsule', '1_capas_da_loja/2_pequena.png', '462 × 174. A lista da busca.', L + 'arte/pequena.png'),
           ('Main Capsule', '1_capas_da_loja/3_principal_A_CAPA.png', '1232 × 706. O destaque na primeira página da loja.', L + 'arte/principal.png'),
           ('Vertical Capsule', '1_capas_da_loja/4_vertical.png', '748 × 896. As promoções.', L + 'arte/vertical.png'),
           ('Page Background', '1_capas_da_loja/5_fundo_da_pagina.png', '1438 × 810. Atrás da página. É opcional.', L + 'arte/fundo_pagina.png')))
    a('<h3>As imagens do jogo (Screenshots)</h3>' + passo(
        'Suba as 12 da pasta <code>3_imagens_do_jogo</code>, na ordem do número. Suba só a versão <code>_english</code> da 01 e da 04.',
        'Depois de subir, arraste a <code>01_palpites_brazilian</code> para cima da miniatura da 01 em inglês, e faça o mesmo com <code>_spanish</code> e <code>_latam</code>. A Steam passa a mostrar a certa para cada idioma. Repita com a 04.',
        'Marque pelo menos 4 como próprias para todas as idades (nenhuma tem nada pesado: pode marcar todas).'))
    a(arqs(('Screenshot 1', '3_imagens_do_jogo/01_palpites_english.png', 'Quatro versões.', L + 'capturas/01_palpites_en.png'), ('Screenshot 2', '3_imagens_do_jogo/02_fogo.png', 'Igual em todos.', L + 'capturas/02_fogo.png'),
           ('Screenshot 3', '3_imagens_do_jogo/03_eco.png', 'Igual em todos.', L + 'capturas/03_eco.png'), ('Screenshot 4', '3_imagens_do_jogo/04_caderno_english.png', 'Quatro versões.', L + 'capturas/04_caderno_en.png')) + p('Da 05 à 12, a mesma coisa: igual em todos os idiomas.'))
    a('<h3>Aba Trailers</h3>' + passo(
        'Suba o <code>sentenca_trailer_2_ingles.mp4</code>. Categoria: <b>Gameplay</b>. Ele é o vídeo principal (<b>base</b>).',
        'Em <b>Advanced Settings</b> desse trailer, acrescente a versão em português e a em espanhol, cada uma no seu idioma.',
        'Deixe só esse trailer na página, em primeiro lugar.') + nota('Os três trailers não estão no zip', 'porque são grandes (uns 124 MB cada). Eles vão à parte na conversa.'))
    a('<h3>A biblioteca da Steam</h3>' + p('É como o jogo aparece para quem já tem. Fica na parte de <b>Library Assets</b>.'))
    a(arqs(('Library Capsule', '2_biblioteca/1_capa.png', '600 × 900.', L + 'arte/biblioteca.png'), ('Library Header', '2_biblioteca/2_cabecalho.png', '920 × 430. A mesma imagem do topo.', L + 'arte/topo.png'),
           ('Library Hero', '2_biblioteca/3_fundo.png', '3840 × 1240. Sem nenhuma palavra, é assim mesmo.', L + 'arte/fundo_biblioteca.png'),
           ('Library Logo', '2_biblioteca/4_logo.png', 'Depois de subir, escolha a posição: embaixo, à esquerda.', L + 'logo/sentenca_1315.png'),
           ('App Icon', '2_biblioteca/5_icone_do_aplicativo.jpg', '184 × 184. Só aparece depois de publicado.', L + 'arte/icone_184.jpg'),
           ('Shortcut Icon', '2_biblioteca/6_icone_de_atalho.png', '512 × 512. O ícone na área de trabalho.', L + 'arte/icone_512.png')))

    a('<h2 id="p4">4. O questionário (Content Survey)</h2>' + p('Tem três partes: conteúdo geral, conteúdo adulto e uso de IA. As três são obrigatórias. As perguntas podem vir com outras palavras.') + tab(('Assunto', 'Marcar', 'Porquê'), *[(E(x), E(y), E(z)) for x, y, z in d['perguntas']]))
    a(copia('Uso de IA: o texto aprovado, em inglês (é este que vai)', d['ia']['en'], True) + copia('Uso de IA: o mesmo texto em português, para você conferir', d['ia']['pt']) + copia('Se ele pedir a descrição do conteúdo, em inglês', d['conteudo_en']))

    a('<h2 id="p5">5. Mandar para a revisão e publicar</h2>' + passo(
        'Na página do jogo no Steamworks, à direita, abra <b>Specified release date</b>. Ele sempre pede um dia exato, só para uso interno: ponha <b>20 de julho de 2027</b> (dá para mudar). Em como mostrar ao público, escolha <b>Coming Soon</b>, sem data.',
        'Confira a lista de tarefas à direita: tudo da página da loja tem de estar verde.',
        'Clique em <b>Mark As Ready For Review</b>. A resposta costuma vir em 1 a 5 dias. Se pedirem correção, me mande o texto deles.',
        'Aprovada, aparece um botão verde: <b>Post as Coming Soon</b>. É ele que põe a página no ar.',
        'Copie o endereço da página e mande para mim. Eu ligo o botão «Lista de desejos» da demo a ele.') +
      nota('O que ainda impede o envio:', 'os requisitos do computador. Eu preciso do resultado do teste num PC de verdade: abra <a href="https://peterpedrons-maker.github.io/dungeon-depths/sentenca/?bench=1">este link</a> no computador, espere uns 5 minutos e copie o resultado para mim. Tudo antes disso você já pode fazer.'))

    a('<h2 id="p6">6. O Discord</h2>' + p('Mais fácil no computador. Os nomes dos menus em português podem mudar um pouco.') + '<h3>Criar o servidor</h3>' + passo(
        'No Discord, clique no <b>+</b> no fim da coluna da esquerda → <b>Criar o meu</b> → <b>Para um clube ou comunidade</b>.',
        'Nome: <code>SENTENÇA</code>. Imagem: <code>7_discord/icone_do_servidor.png</code>.',
        'Na <b>sua conta</b>: Configurações → Minha conta → ative a <b>autenticação de dois fatores</b>.'))
    a(arqs(('A imagem do servidor', '7_discord/icone_do_servidor.png', 'Configurações do servidor → Visão geral.', L + 'arte/icone_512.png'), ('A imagem das regras', '7_discord/imagem_das_regras.png', 'Mande junto com o texto das regras.', L + 'arte/topo.png')))
    a('<h3>Criar os canais</h3>' + passo(
        'Crie os canais de texto <code>regras-rules</code> e <code>equipe</code>.',
        'Configurações do servidor → <b>Ativar comunidade</b>. Ele pede o canal de regras (<code>regras-rules</code>) e o de avisos (<code>equipe</code>). Isto libera os canais do tipo Fórum e Anúncios.',
        'Crie os outros da tabela, cada um na sua categoria.',
        'A categoria <b>EQUIPE</b> é privada: ligue <b>Categoria privada</b> ao criar e não adicione ninguém.') + tab(('Categoria', 'Canal', 'Tipo', 'Quem escreve'),
        ('INFORMAÇÕES', '<code>regras-rules</code>', 'Texto', 'Só você'), ('', '<code>novidades-news</code>', 'Anúncios', 'Só você'),
        ('CONVERSA', '<code>geral-br</code>', 'Texto', 'Todos'), ('', '<code>general-en</code>', 'Texto', 'Todos'), ('', '<code>fotos-e-videos</code>', 'Texto', 'Todos'),
        ('O JOGO', '<code>ajuda-help</code>', 'Fórum', 'Todos'), ('', '<code>teorias-spoilers</code>', 'Texto', 'Todos'), ('', '<code>ideias-feedback</code>', 'Fórum', 'Todos'),
        ('VOZ', 'Conversa', 'Voz', 'Todos'), ('', 'Jogando ao vivo', 'Voz', 'Todos'),
        ('EQUIPE', '<code>equipe</code>', 'Texto', 'Só você'), ('', '<code>bugs</code>', 'Texto', 'Só o jogo')) + passo(
        'Nos canais em que só você escreve: Editar canal → Permissões → <code>@everyone</code> → <b>Enviar mensagens</b> no ✗.') +
      '<h3>Cargos e proteção</h3>' + tab(('Cargo', 'Para quem', 'O que pode'), ('Cinco Riscos', 'Você', 'Administrador'), ('Moderação', 'Alguém de confiança, no futuro', 'Apagar mensagens, silenciar, expulsar'), ('Playtest', 'Quem testa', 'Só ver o canal do playtest'), ('Criador de conteúdo', 'Streamers e youtubers', 'Nada a mais; é um destaque')) + passo(
        'No cargo <code>@everyone</code>, desligue <b>Mencionar @everyone, @here e todos os cargos</b>.',
        'Configurações de segurança: nível de verificação <b>Médio</b>; filtro de mídia para <b>todos os membros</b>.',
        'AutoMod: ligue <b>conteúdo de spam</b>, <b>spam de menções</b> e <b>palavras ofensivas</b>.'))
    a('<h3>Os textos dos canais</h3>' + copia('regras-rules (mande com a imagem das regras)', disc['regras-rules']) + copia('novidades-news, a primeira mensagem (troque o link quando a página existir)', disc['novidades-news']) + copia('ajuda-help, as orientações do fórum', disc['ajuda-help']) + copia('playtest, só quando ele abrir', disc['playtest']))
    a('<h3>O canal que recebe os bugs</h3>' + passo(
        'Canal <code>bugs</code> → Editar canal → Integrações → Webhooks → <b>Novo webhook</b>. Nome: <code>Relatos do jogo</code>.',
        'Clique em <b>Copiar URL do webhook</b> e guarde só com você. <b>Não cole na nossa conversa.</b> Me diga só «o canal de bugs está pronto», e eu explico onde pôr.') +
      '<h3>O convite</h3>' + passo('Convidar pessoas → <b>Editar link de convite</b> → expirar: <b>Nunca</b>; usos: <b>Sem limite</b>. Esse link vai na página da Steam e no jogo.') +
      nota('Quando convidar:', 'monte o servidor já, mas chame o público só no dia em que a página da Steam for ao ar.'))

    a('<h2 id="p7">7. Depois da página</h2>' + tab(('O quê', 'Quando', 'Quem faz'),
        ('Playtest (até o capítulo 2)', 'com a página no ar e o canal de bugs pronto. No painel: <b>Associated Packages &amp; DLC</b> → criar um Playtest. Ele tem um número próprio', 'você cria e me manda o número; eu monto o arquivo'),
        ('Demo (só o capítulo 1)', 'depois do playtest e das correções', 'você cria; eu monto o arquivo'),
        ('Conquistas', 'com o número do jogo', 'eu preparo o arquivo; você sobe. A lista e os ícones estão em <code>6_conquistas</code>'),
        ('Preço e data de lançamento', 'não precisa agora', 'você decide'),
        ('Chaves para streamers', 'a partir de 3 semanas depois de criar o jogo', 'você pede no painel')))
    a('<h3>O que eu espero de você, nesta ordem</h3>' + passo('Começar o cadastro (parte 1).', 'Mandar o resultado do teste no PC (o link da parte 5).', 'Mandar o número do jogo (parte 2).', 'Avisar que o canal de bugs está pronto (parte 6).'))
    a(f'</main><div id="conta"></div><script>{JS}</script></body></html>')
    return '\n'.join(s)
