import sys; sys.path.insert(0,'/tmp/claude-0/s/744101831698/scratchpad/filme5')
from ed import ed
ed('parede5.ts',[
("o: { ult?: number; pula?: [number, number, number][] } = {}","o: { ult?: number; quantas?: number[]; pula?: [number, number, number][] } = {}"),
("    while (x > x0) {\n","    for (let c = 0; o.quantas ? c < o.quantas[r] : x > x0; ) {\n"),
("      k--;\n    }","      k--;\n      c++;\n    }"),
("`pula` = lugares","`quantas` = as frases de cada linha (se não, até `x0`); `pula` = lugares"),
])
ed('tamanho2.ts',[("pagina(1, -12, [76, 78, 77, 60], [6, 11.7, 19, 24.7], HA)","pagina(1, -12, [50.8, 77, 76, 73.5], [6, 11.7, 19, 24.7], HA, { quantas: [4, 5, 6, 5], pula: [[1, 50.8, 62.4]] })")])
