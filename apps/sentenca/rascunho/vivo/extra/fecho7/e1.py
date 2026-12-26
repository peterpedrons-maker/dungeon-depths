import sys
R='/home/user/dungeon-depths/apps/sentenca/'
def ed(f,ps):
    s=open(R+f).read()
    for a,b in ps:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,'w').write(s)
if __name__=='__main__':
  ed('src/scene/rooms/contador.ts',[
("  bodyless?: boolean; // (só a cabeça: as trocas de número enquanto conta nos dedos)\n","  mao?: number; // (a 5ª história) a mão direita PEQUENA, de cinco risquinhos: 1 = aberta, 0 = fechada. Cabe em 3/4 do anel da cabeça\n  bodyless?: boolean; // (só a cabeça: as trocas de número enquanto conta nos dedos)\n"),
("    const wrists: P2[] = [];\n    ([-1, 1] as const)","    const wrists: P2[] = [];\n    const sobram: [P2, P2][] = []; // (os dois dedos a mais da mão pequena vão para o fim da lista: os outros riscos ficam na ordem dos gestos de sempre)\n    ([-1, 1] as const)"),
("      if (!(p.hand && i === 1)) {\n        const ang0","      if (p.mao !== undefined && i === 1) {\n        const ang0 = Math.atan2(sx * Math.sin(b), Math.cos(b));\n        ([[0.02, 0.066], [-0.62, 0.062], [0.62, 0.058], [-1.24, 0.046], [1.2, 0.044]] as const).forEach(([da, l], k) => {\n          const an = ang0 + da * (0.55 + 0.45 * p.mao!);\n          const g0 = 0.03;\n          const g1 = g0 + l * (0.12 + 0.88 * p.mao!);\n          const r2: [P2, P2] = [[wr[0] + Math.sin(an) * g0, wr[1] - Math.cos(an) * g0], [wr[0] + Math.sin(an) * g1, wr[1] - Math.cos(an) * g1]];\n          if (k < 3) add([r2[0], [j(r2[1][0], 0.001), j(r2[1][1], 0.001)]], 'arm', 'r', DRAW_S * 0.4, 0, true);\n          else sobram.push(r2);\n        });\n      } else if (!(p.hand && i === 1)) {\n        const ang0"),
("      add([[f1[0] + fx * 0.02, f1[1] - 0.003], [f1[0] + fx * 0.056, f1[1] - 0.004]], 'foot', 'r', DRAW_S * 0.4, 0, true);\n    });\n","      add([[f1[0] + fx * 0.02, f1[1] - 0.003], [f1[0] + fx * 0.056, f1[1] - 0.004]], 'foot', 'r', DRAW_S * 0.4, 0, true);\n    });\n    for (const r2 of sobram) add(r2, 'arm', 'r', DRAW_S * 0.4, 0, true);\n"),
("'feliz' | 'pula' | 'ponto';\nconst GESTOS","'feliz' | 'pula' | 'ponto' | 'abre' | 'fecha';\nconst GESTOS"),
("(a 4ª história: o dedo no ponto do desenho, à esquerda dele)\n","(a 4ª história: o dedo no ponto do desenho, à esquerda dele)\n  // (a 5ª: a mão aberta ao lado do banco que riscou, à direita dele; e a mesma mão, fechada)\n  abre: { ...STAND, arm: [[0.4, 0.2], [1.2, 2.3]], head: { dx: 0.02, tilt: 0.47 }, mao: 1 },\n  fecha: { ...STAND, arm: [[0.4, 0.2], [1.2, 2.3]], head: { dx: 0.02, tilt: 0.47 }, mao: 0 },\n"),
("    const muda = novo.map((r, i) => !igual(r, corpo[i].r));","    const muda = novo.map((r, i) => !corpo[i] || !igual(r, corpo[i].r)); // (só a mão pequena da 5ª história tem riscos a mais)"),
("    let k = 0;\n    corpo = novo.map((r, i) => {","    let k = 0;\n    for (const c of corpo.slice(novo.length)) indo.push({ ...c, t1: now, dis: modo === 'ja' ? 0.1 : 0.4 });\n    corpo = novo.map((r, i) => {"),
("      indo.push({ ...c, t1: modo === 'ja' ? now : t0, dis: modo === 'ja' ? 0.1 : 0.4 });","      if (c) indo.push({ ...c, t1: modo === 'ja' ? now : t0, dis: modo === 'ja' ? 0.1 : 0.4 });"),
])
  ed('src/scene/rooms/c4conta.ts',[
("  let espera = 0;\n  let pintou = -1;\n","  let fecha: [number, number] | null = null; // (a 5ª: quando a mão se fecha, e quando ele a baixa)\n  let espera = 0;\n  let pintou = -1;\n"),
("    update(dt: number) {\n      if (dt <= 0) return;\n      anda(dt);","    // (docs/cap6/historia5.md §4) a mão pequena, aberta, ao lado do banco que ele riscou; e fecha-a\n    mao(aberta: boolean) {\n      dedo = true;\n      if (!aberta) return void (fecha = [agora + 0.95, agora + 2.7]);\n      fecha = null;\n      C.numero([0], agora - 1); // (nenhum número)\n      C.gesto('abre', agora, 'ja');\n      agora += 0.6;\n      C.paint(agora);\n    },\n    update(dt: number) {\n      if (dt <= 0) return;\n      anda(dt);"),
("          agora += dt;\n          if (Math.floor(agora * 24) !== pintou && C.vivo(agora - 0.1)) {","          agora += dt;\n          if (fecha && agora >= fecha[0]) {\n            C.gesto('fecha', agora, 'ja');\n            fecha[0] = Infinity;\n          } else if (fecha && agora >= fecha[1]) {\n            C.gesto('calmo', agora);\n            fecha = null;\n          }\n          if (Math.floor(agora * 24) !== pintou && C.vivo(agora - 0.1)) {"),
("      dedo = false;\n      if (!ctx.here()","      if (fecha) C.gesto('calmo', agora);\n      fecha = null;\n      dedo = false;\n      if (!ctx.here()"),
("dedo: cena.dedo, vai:","dedo: cena.dedo, mao: cena.mao, vai:"),
("`__conta.dedo(true)` põe o dedo dele no ponto)","`__conta.dedo(true)` põe o dedo dele no ponto; `__conta.mao(true)` abre a mão da 5ª, e `mao(false)` fecha-a)"),
])
  ed('src/scene/rooms/c4historia.ts',[
("e os da roda dão um passo atrás antes de ir.\n","e os da roda dão um passo atrás antes de ir.\n//    Na 5ª (docs/cap6/historia5.md §4) ele está com a mão aberta ao lado do banco riscado no muro, e fecha-a; os que saem por ali dão a volta ao desenho,\n//    como a um banco de verdade.\n"),
("import { makeEco, type Eco, type EcoPose } from '../ecos';","import { ecoWalker, makeEco, type Eco, type EcoPose } from '../ecos';"),
("dedo?: (no: boolean) => void }) {","dedo?: (no: boolean) => void; mao?: (aberta: boolean) => void }) {"),
("    if (n === 4) recua();\n","    if (n === 4) recua();\n    if (n === 5) contorna();\n"),
("  const v = new THREE.Vector3();\n\n  const interactables","""  // ── o fecho da 5ª: ele fecha a mão; três da roda vão-se embora rente ao muro, para a direita, e desviam-se do banco riscado, um de cada vez ──
  const BANCO = 1.62; // (o meio do desenho, ao longo do muro, a partir dele: c4osqueficaram.ts)
  const voltas: { q: (typeof quem)[number]; em: number; rota: THREE.Vector2[]; L: number; anda: ReturnType<typeof ecoWalker> }[] = [];
  const contorna = () => {
    o.mao?.(false);
    quem.forEach((q) => (q.sai += 2.4));
    voltas.length = 0;
    // (cada ponto: ao longo do muro, e a distância dele)
    const passa: [number, number][] = [[-0.7, 1.15], [0.45, 0.72], [BANCO - 0.72, 0.66], [BANCO - 0.5, 1.02], [BANCO - 0.2, 1.24], [BANCO + 0.2, 1.24], [BANCO + 0.5, 1.02], [BANCO + 0.72, 0.66], [BANCO + 1.7, 0.62], [BANCO + 2.6, 0.7]];
    [2, 4, 6].forEach((i, k) => {
      const q = quem[i];
      const rota = [new THREE.Vector2(q.x, q.z), ...passa.map(([a, d]) => new THREE.Vector2(P.x - d, P.z + a))];
      const L = rota.reduce((s, p, j) => (j ? s + p.distanceTo(rota[j - 1]) : 0), 0);
      const em = 2.3 + k * 2.3;
      voltas.push({ q, em, rota, L, anda: ecoWalker({ step: 0.34 }) });
      q.sai = em + L / ANDA - SOME; // (apaga-se nos últimos passos, já do outro lado)
    });
  };
  const ANDA = 0.85; // m/s
  const daVolta = (dt: number) => {
    for (const s of voltas) {
      if (t < s.em || s.q.v >= 1) continue;
      let d = Math.min(s.L - 0.01, (t - s.em) * ANDA);
      let j = 1;
      while (j < s.rota.length - 1 && d > s.rota[j].distanceTo(s.rota[j - 1])) d -= s.rota[j].distanceTo(s.rota[j - 1]), j++;
      const [a, b] = [s.rota[j - 1], s.rota[j]];
      const p = s.q.fig.points;
      p.position.x = a.x + ((b.x - a.x) * d) / a.distanceTo(b);
      p.position.z = a.y + ((b.y - a.y) * d) / a.distanceTo(b);
      let g = Math.atan2(b.x - a.x, b.y - a.y) - p.rotation.y; // (vira-se aos poucos, para onde vai)
      g = Math.atan2(Math.sin(g), Math.cos(g));
      p.rotation.y += g * Math.min(1, dt * 7);
      s.anda.update(p.position.x, p.position.z, p.rotation.y, dt);
      s.q.fig.gesto([[0, s.anda.pose({ lean: 0.07, head: 0.12 })]], 1, true);
    }
  };
  const v = new THREE.Vector3();

  const interactables"""),
("        if (n === 4) o.dedo?.(true);\n","        if (n === 4) o.dedo?.(true);\n        if (n === 5) o.mao?.(true);\n"),
("        andaPassos();\n","        andaPassos();\n        daVolta(dt);\n"),
])
  ed('src/scene/muralHistorias.ts',[
("embaixo, ao alcance da mão dele, a parede com o\n// ponto no risco e a mesa com o dado parado.","embaixo, ao alcance da mão dele, a parede com o\n// ponto no risco e a mesa com o dado parado; na 5ª (cap. 6), do outro lado dele, um banco de três pés, vazio, com o pano dobrado em cima."),
])
  s=open(R+'src/scene/muralHistorias.ts').read()
  s+="""// o banco de três pés, com o pano dobrado em cima e uma ponta caída (os mesmos traços da parede que fecha o filme, ui/conto/tamanho7.ts)
export const MURAL5_W = 38;
export const MURAL5_H = 40;
export function muralBanco(): CItem[] {
  const D = (ps: number[][]): number[][] => ps.map(([x, y]) => [x - 41.4, y - 4.4]);
  return [
    { p: D([[43.6, 15.2], [52, 15], [67.6, 14.9]]), w: 3 }, // (o tampo; a ponta do pano tapa o resto)
    { p: D([[43.8, 16.4], [52, 16.3], [68.6, 16.2]]), w: 3 },
    { p: D([[48.6, 17.4], [46.9, 29], [44.6, 41.8]]), c: true, w: 3 },
    { p: D([[61.4, 17.2], [61.9, 24], [61.5, 34.4]]), c: true, w: 3 },
    { p: D([[74.0, 27.2], [74.6, 33], [75.9, 41.2]]), c: true, w: 3 },
    { p: D([[47.6, 13.6], [46.4, 11.9], [47.8, 10.2], [51.6, 9.2], [56.4, 7.4], [62, 7.9], [67.4, 7.2], [72.2, 9.2], [75.2, 12.2], [76.6, 16.6], [75.4, 21.2], [76.8, 25.6], [73.6, 24.6], [70.6, 26.2], [68.9, 21], [70, 17.4], [68.4, 14.2], [58, 13.6], [47.6, 13.6]]) },
    { p: D([[49, 11.8], [54, 11.5], [62, 10.3], [68.4, 11.2], [71.8, 14.4], [72.7, 18.4], [71.8, 23.6]]), c: true, w: 1 },
    { p: D([[57, 8.6], [62.6, 9], [70.4, 9.8], [74, 14.6], [74.2, 22.6]]), c: true, w: 1 },
  ];
}
"""
  open(R+'src/scene/muralHistorias.ts','w').write(s)
  ed('src/scene/rooms/c4osqueficaram.ts',[
("import { MURAL4_H, MURAL4_PONTO, MURAL4_W, MURAL_H, MURAL_W, muralBaldes, muralBoca,","import { MURAL4_H, MURAL4_PONTO, MURAL4_W, MURAL5_H, MURAL5_W, MURAL_H, MURAL_W, muralBaldes, muralBanco, muralBoca,"),
("ao alcance da mão: o ponto do desenho cai no dedo (contador.ts, o gesto `ponto`)\n","ao alcance da mão: o ponto do desenho cai no dedo (contador.ts, o gesto `ponto`);\n    // o da 5ª, do outro lado dele, ao lado da mão que se fecha (o gesto `abre`): o banco, à altura em que no filme a tela entra por entre as pernas dele\n"),
("    const L4 = 1.12;\n","    const L4 = 1.12;\n    const L5 = 1.12;\n    const BANCO: [number, number] = [1.62, 1.36]; // (o meio do banco: ao longo do muro, a partir dele, e a altura; c4historia.ts sabe onde é)\n"),
("(CAP6 ? ([1, 2, 3, 4] as const)","(CAP6 ? ([1, 2, 3, 4, 5] as const)"),
("n === 4 ? [MURAL4_W, MURAL4_H, L4] : [MURAL_W, MURAL_H, LM];","n === 4 ? [MURAL4_W, MURAL4_H, L4] : n === 5 ? [MURAL5_W, MURAL5_H, L5] : [MURAL_W, MURAL_H, LM];"),
(": n === 3 ? muralBaldes() : muralPergunta(), {",": n === 3 ? muralBaldes() : n === 4 ? muralPergunta() : muralBanco(), {"),
("tone: n === 4 ? 1 : 0.95","tone: n >= 4 ? 1 : 0.95"),
("      else m.position.set(X1 - 0.045, n === 3 ?","      else if (n === 5) m.position.set(X1 - 0.045, BANCO[1], cz + BANCO[0]);\n      else m.position.set(X1 - 0.045, n === 3 ?"),
("dedo: (no) => contagem.dedo(no) });","dedo: (no) => contagem.dedo(no), mao: (aberta) => contagem.mao(aberta) });"),
])
