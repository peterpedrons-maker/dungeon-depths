from ed import ed
ed('manto.ts',[("export const bloco = (ps: Parte[], h: number, e = 0.0105): VItem[] => corpoSo(ps, e * h, e * h * 0.9, true, 0.0045 * h);","export const bloco = (ps: Parte[], h: number, e = 0.0105, fio = 0.0045): VItem[] => corpoSo(ps, e * h, e * h * 0.9, true, fio * h);")])
ed('tamanho.ts',[("mix(b[0], a[0], 0.14) - 0.2","mix(b[0], a[0], 0.36)"),("mix(b[1], a[1], 0.14) + 0.5, u), -1]","mix(b[1], a[1], 0.36) + 0.35, u), LADO]"),
("tE, H4, bal)] : [])], H4)]","tE, H4, bal)] : [])], H4, 0.0105, t > 4.4 ? 0.0115 : 0.0045)]")])
