def sub(p, pares):
    s=open(p).read()
    for a,b in pares:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/scene/murais.ts',[("""// OS MURAIS DAS SALAS (DESIGN.md §229): os desenhos de parede dos capítulos 1 a 3, refeitos no traço do mural do Contador (`muralgiz.ts`): gente
// com pose (o boneco de ampulheta), o braseiro da Casa""","""// OS MURAIS DAS SALAS (DESIGN.md §229 e §324): os desenhos de parede dos capítulos 1 a 3, pintados por `muralgiz.ts`: a gente dos filmes do
// Contador (corpo inteiro, com roupa: `muralgente.ts`), o braseiro da Casa""")])
sub('src/scene/achados.ts',[("""O vulto é o MESMO dos murais do capítulo 1 (cabeça
// quadrada, corpo de traço, o sulco escuro com a cal por cima: respiro1, respiro2, a Escadaria), só que talhado numa TÁBUA da Casa, que se
// apoia na parede (a pedra dela aparece entre os traços), e não num painel chapado.""","""A gente é a MESMA dos murais do capítulo 1
// (`muralgente.ts`, DESIGN.md §324), só que talhada numa TÁBUA da Casa, que se apoia na parede, com o campo do desenho rebaixado na pedra
// (a pedra dela aparece entre as figuras), e não num painel chapado."""),
("refeitos no traço do mural do Contador (`muralgiz.ts`: o boneco de ampulheta com pose, o braseiro da Casa, a","refeitos com a gente de hoje (§324, `muralgente.ts`), o braseiro da Casa, a")])
sub('DIRECAO_DE_ARTE.md',[("- **gente com pose**: o boneco de ampulheta (dois triângulos, cabeça redonda, braços e pernas de dois riscos), nunca o palito de cabeça quadrada;",
"- **gente de verdade** (`DESIGN.md` §324, `src/scene/muralgente.ts`): a mesma dos filmes do Contador, corpo inteiro num bloco só, com roupa, cabelo\n  e rosto, em tons lisos (nunca o grão pontilhado, que na parede chuvisca) e com contorno; nunca mais o boneco de linha;")])
