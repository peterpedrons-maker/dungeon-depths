# liga.py <raiz de sentenca> dois|tudo : liga os sons nas duas salas (dois = só as duas linhas de cada; tudo = o resto também)
import sys
R=sys.argv[1]+'/src/scene/rooms/'; modo=sys.argv[2]
A={'c6retrato.ts':[
 ("ambience: { size: 0.7 },","ambience: arDoRetrato(ctx, V(mx, 0, mz), y0, y1, { x: X1, z: SALA.mundo.saida.z }), // (docs/cap6/som.md)")],
 'c6corrente.ts':[
 ("passosDosEcos(ctx, corpos, SALA.laminas);","passosDosEcos(ctx, corpos, SALA.laminas, true);"),
 ("if (l !== 'sala' && ctx.here()) ctx.sfx('piece');","if (l !== 'sala' && ctx.here()) ctx.sfx('cap6', 'acham', corpos.find((c) => c.p.junto === l && !c.k)?.e.points.position);")]}
B={'c6retrato.ts':[
 ("import { arDoRetrato } from './c6som';","import { arDoRetrato, somDoElevador } from './c6som';"),
 ("      if (cabVai) ctx.sfx('door');\n",""),
 ("      ctx.milestone('cidade6');\n      ctx.sfx('door');","      ctx.milestone('cidade6');\n      ctx.sfx('cap6', 'elevAbre', V(px0 - 3, y1, mz));"),
 ("      cabArma = -1;\n      ctx.sfx('piece');\n","      cabArma = -1;\n"),
 ("  let cabVai: 0 | 1 | -1 = 0;\n","  let cabVai: 0 | 1 | -1 = 0;\n  const soaElev = somDoElevador(ctx, V(mx, 0, mz), y0, y1); // (docs/cap6/som.md)\n"),
 ("      elevador(dt);\n","      elevador(dt);\n      soaElev(dt, cabY, cabVai);\n")],
 'c6corrente.ts':[
 ("import { passosDosEcos } from './c6som';","import { arDaVisita, passosDosEcos } from './c6som';"),
 ("ambience: { size: 0.6 },","ambience: arDaVisita(ctx, SALA.laminas, { x: AV.senta[0], z: AV.senta[1] }, () => solved), // (docs/cap6/som.md)")]}
for f in A:
    s=open(R+f,encoding='utf8').read()
    if f=='c6retrato.ts' and 'arDoRetrato' not in s:
        k=s.index("\nimport "); i=s.rindex("from './c6kit';"); i=s.index('\n',i)+1
        s=s[:i]+"import { arDoRetrato } from './c6som';\n"+s[i:]
    for a,b in A[f]+(B[f] if modo=='tudo' else []):
        if b and b in s and a not in s: continue
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(R+f,'w',encoding='utf8').write(s); print(f,'ok')
