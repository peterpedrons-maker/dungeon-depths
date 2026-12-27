import re
p='/home/user/dungeon-depths/apps/sentenca/docs/CONQUISTAS.md'
s=open(p,encoding='utf-8').read()
R=[
("**Un Hueco**: Encuentra una gema.","**Un Agujero**: Encuentra una gema."),
("**Look Up**: Read the sky of a room.","**Look Up**: Read a room's sky."),
("**Loose Page**: Find a torn page.","**Loose Page**: Find a torn-out page."),
("**Cartógrafo**: Risque o mapa por conta própria.","**Cartógrafo**: Risque o mapa sem ninguém pedir."),
("**Mapmaker**: Draw on the map on your own.","**Mapmaker**: Draw on the map without being asked."),
("**Cartógrafo**: Dibuja en el mapa por tu cuenta.","**Cartógrafo**: Dibuja en el mapa sin que nadie te lo pida."),
("**I Knew It**: Answer one of the die's questions right.","**I Knew It**: Get one of the die's questions right."),
("**Fluent**: Answer all of the die's questions right.","**Fluent**: Get all of the die's questions right."),
("**Sem Sotaque**: Acerte todas, cada uma de primeira.","**Sem Sotaque**: Acerte de primeira todas as perguntas do dado."),
("**No Accent**: Get every one right, each on the first try.","**No Accent**: Get all of the die's questions right on the first try."),
("**Sin Acento**: Aciértalas todas, cada una a la primera.","**Sin Acento**: Acierta a la primera todas las preguntas del dado."),
("**Buena Charla**: Conversa con tiza con alguien.","**Buena Charla**: Conversa a tiza con alguien."),
("**Once Upon a Time**: Hear a story to the end.","**Once Upon a Time**: Hear a story through to the end."),
("**Faithful Audience**: Hear every story.","**Loyal Audience**: Hear every story."),
("**Stubborn**: Be refused 50 times.","**Stubborn**: Get refused 50 times."),
("**De Primeira**: Passe pela última sala de um capítulo sem nenhuma recusa.","**De Primeira**: Passe pela última sala de um capítulo sem errar."),
("**First Try**: Clear the last room of a chapter without a single refusal.","**First Try**: Clear the last room of a chapter without a mistake."),
("**A la Primera**: Supera la última sala de un capítulo sin ningún rechazo.","**A la Primera**: Supera la última sala de un capítulo sin equivocarte."),
("**Come Back Here!**: Lose the die down a bottomless hole.","**Come Back Here!**: Lose the die down a bottomless pit."),
("**Otra Vez**: Termina el juego.","**Una Vez Más**: Termina el juego."),
("**Del Otro Lado**: Termina el juego.","**Al Otro Lado**: Termina el juego."),
]
for a,b in R:
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
open(p,'w',encoding='utf-8').write(s)
rows=[l for l in s.split('\n') if re.match(r'\| S\d\d ',l)]
assert len(rows)==39
for i,l in enumerate(rows):
    c=[x.strip() for x in l.strip().strip('|').split('|')]
    assert len(c)==6 and c[0]=='S%02d'%(i+1),l
    for x in c[2:5]:
        assert re.fullmatch(r'\*\*[^*]+\*\*: [^*]+\.',x),x
print(sum('oculta' in l.split('|')[2] for l in rows),'ocultas;',max(len(x.split('**: ')[1]) for l in rows for x in l.split('|')[3:6]),'letras na mais longa')
for k in range(3): 
    t=[re.search(r'\*\*(.+?)\*\*',l.split('|')[3+k]).group(1) for l in rows]; assert len(set(t))==39
    print({l.split('|')[3+k].split('**: ')[1].strip() for l in rows[34:38]})
