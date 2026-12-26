from ed import ed
ed('manto.ts',[("{ p: A.slice(5), c: true, e: E, t: 5 }, { p: B.slice(5), c: true, e: E, t: 5 }","{ p: A.slice(5), c: true, e: E, t: 1 }, { p: B.slice(5), c: true, e: E, t: 1 }")])
ed('tamanho2.ts',[("cotovelo: true,","cotovelo: t > 2.6,")])
ed('tamanho3.ts',[("cotovelo(oD, w, 17.5, 15.5, 1)","cotovelo(oD, w, 17.5, 15.5, -1)"),("cotovelo(oE, wE, 17.5, 15.5, -1)","cotovelo(oE, wE, 17.5, 15.5, 1)"),("type Forma, type Parte }","type Forma }")])
