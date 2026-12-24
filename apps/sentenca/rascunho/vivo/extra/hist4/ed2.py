R='/home/user/dungeon-depths/apps/sentenca/'
def ed(f,subs):
    s=open(R+f,encoding='utf8').read()
    for a,b in subs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+f,'w',encoding='utf8').write(s)
ed('src/scene/rooms/c4historia.ts',[
("A 3ª (cap. 5) é chamada da beira do abismo, sem pensamento (rooms/c5beira.ts).\n","A 3ª (cap. 5) é chamada da beira do abismo, sem pensamento (rooms/c5beira.ts);\n//    a 4ª (cap. 6), do alto do elevador da cidade, também sem (rooms/c6retrato.ts).\n"),
("voltam a ter gente, e ele volta a contar a cidade.\n","voltam a ter gente, e ele volta a contar a cidade.\n//    Na 4ª (docs/cap6/historia4.md §4) ele ainda está com o dedo no ponto do desenho, e o tira; e os da roda dão um passo atrás antes de ir.\n"),
("let pensouSino = false;\n","let pensouSino = false;\nlet sinoFora = -1e9; // (ms) quando ele chamou de longe para a 4ª: as quatro badaladas levam 10 s, e a da cidade espera por elas\n"),
("    ctx.sfx('sino', `a${n}`, de, 0.55);\n    if (!pensouSino) {","    ctx.sfx('sino', `a${n}`, de, 0.55);\n    if (n === 4) return void (sinoFora = performance.now()); // (o caderno já sabe o que é: nenhum pensamento, roteiro §5)\n    if (!pensouSino) {"),
("longe: ((v: number) => void)[] }) {","longe: ((v: number) => void)[]; dedo?: (no: boolean) => void }) {"),
("  const quem: { fig: Eco; v: number; sai: number }[] = [];","  const quem: { fig: Eco; v: number; sai: number; base: EcoPose; x: number; z: number }[] = [];"),
("    quem.push({ fig, v: 1, sai: -1 });","    quem.push({ fig, v: 1, sai: -1, base, x, z });"),
("  const v = new THREE.Vector3();\n\n  const interactables","""  // ── o fecho da 4ª: ele tira o dedo, e cada um dá UM passo atrás, no seu tempo (os agachados só recuam o corpo), antes de ir embora ──
  const passos: { q: (typeof quem)[number]; em: number; deu: boolean }[] = [];
  const recua = () => {
    o.dedo?.(false);
    quem.forEach((q, i) => {
      q.sai += 2.2;
      passos.push({ q, em: 0.5 + ((i * 7) % 10) * 0.055, deu: false });
    });
  };
  const andaPassos = () => {
    for (const s of passos) {
      const u = (t - s.em) / 0.7;
      if (u < 0) continue;
      const { base: b, x, z, fig } = s.q;
      if (!s.deu) {
        s.deu = true;
        const L = 60; // (s) o laço do gesto: longo, para o passo ser um só
        const fica: EcoPose = { ...b, lean: (b.lean ?? 0) - (b.crouch ? 0.22 : 0.05) };
        fig.gesto(b.crouch ? [[0, b], [0.6 / L, fica], [0.9, fica]] : [[0, b], [0.3 / L, { ...fica, legL: [-0.42, 0.3], bob: -0.02 }], [0.5 / L, { ...fica, legR: [0.22, 0.12], bob: -0.01 }], [0.8 / L, fica], [0.9, fica]], L, true);
      }
      const r = 1 + (THREE.MathUtils.smoothstep(u, 0, 1) * (b.crouch ? 0.1 : 0.38)) / Math.hypot(x - P.x, z - P.z);
      fig.points.position.set(P.x + (x - P.x) * r, fig.points.position.y, P.z + (z - P.z) * r);
    }
  };
  const v = new THREE.Vector3();

  const interactables"""),
("          if (n !== 3) ctx.say([{ who: 'thought', text: CONTADOR_PENSA.reunidos }], { block: false }); // (na 3ª ele já sabe por que estão ali: docs/cap5/textos.md §5)","          if (n === 1 || n === 2) ctx.say([{ who: 'thought', text: CONTADOR_PENSA.reunidos }], { block: false }); // (na 3ª ele já sabe por que estão ali: docs/cap5/textos.md §5; na 4ª, também: docs/cap6/historia4.md §5)"),
("if (!badalou && !ctx.paused() && (t += dt) > 1.2) {","if (!badalou && !ctx.paused() && (t += dt) > 1.2 && (n !== 4 || performance.now() - sinoFora > 12000)) {"),
("(q.sai = 1.2 + i * 0.75 + ((i * 7) % 5) * 0.12));\n","(q.sai = 1.2 + i * 0.75 + ((i * 7) % 5) * 0.12));\n    if (n === 4) recua();\n"),
("      } else if (f === 'dispersa') {\n        t += dt;\n","      } else if (f === 'dispersa') {\n        t += dt;\n        andaPassos();\n"),
("        ctx.conto(n, dispersa);\n","        if (n === 4) o.dedo?.(true);\n        ctx.conto(n, dispersa);\n"),
])

ed('src/scene/rooms/c4conta.ts',[
("  const it = laco();\n","  const it = laco();\n  let dedo = false; // (a 4ª história acabou de ser contada: a cena do dedo no ponto ainda se pinta, com ele calado)\n"),
("    update(dt: number) {\n      if (dt <= 0) return;\n      anda(dt);\n      if (o.calado?.()) return; // (há uma história para contar: c4historia.ts)\n","""    // (docs/cap6/historia4.md §4) o dedo no ponto do desenho que ele acabou de deixar; e o tira
    dedo(no: boolean) {
      dedo = !no;
      if (!no) return C.gesto('calmo', agora + 0.7);
      C.gesto('ponto', agora, 'ja');
      agora += 0.6;
      C.paint(agora);
    },
    update(dt: number) {
      if (dt <= 0) return;
      anda(dt);
      if (o.calado?.()) {
        // (há uma história para contar: c4historia.ts)
        if (dedo) {
          agora += dt;
          if (Math.floor(agora * 24) !== pintou && C.vivo(agora - 0.1)) {
            pintou = Math.floor(agora * 24);
            C.paint(agora);
          }
        }
        return;
      }
      dedo = false;
"""),
])
ed('src/scene/rooms/contador.ts',[
("'feliz' | 'pula';\nconst GESTOS","'feliz' | 'pula' | 'ponto';\nconst GESTOS"),
("head: { dx: -0.05, dy: 0.02, tilt: 0.5 } },\n};\nconst QX0","head: { dx: -0.05, dy: 0.02, tilt: 0.5 } },\n  ponto: { ...STAND, lean: 0.05, arm: [[0.9, 1.2], [0.34, 0.12]], head: { dx: -0.12, dy: -0.03, tilt: 0.47 } }, // (a 4ª história: o dedo no ponto do desenho, à esquerda dele)\n};\nconst QX0"),
])
ed('src/scene/muralHistorias.ts',[
("Casa partida e a fila que volta com os baldes cheios.","Casa partida e a fila que volta com os baldes cheios; na 4ª (cap. 6), embaixo, ao alcance da mão dele, a parede com o\n// ponto no risco e a mesa com o dado parado."),
])
s=open(R+'src/scene/muralHistorias.ts',encoding='utf8').read()
s+="""// a parede, com o risco e o ponto já nele, e a mesa com o dado em cima (o que ficou do filme, ui/conto/perguntar*.ts). Menor que os outros (o vão ao
// lado dele é estreito) e de poucos traços, para se ler de longe do mesmo jeito
export const MURAL4_W = 42;
export const MURAL4_H = 28;
export const MURAL4_PONTO: P = [21, 7.6]; // (onde ele põe o dedo)
export function muralPergunta(): CItem[] {
  const [px, py] = MURAL4_PONTO;
  const [cx, gy, l, h, q] = [21, 24.6, 5, 5.6, 2]; // (o dado: o pé da quina da frente, a meia largura, a altura e quanto se vê do topo)
  return [
    { p: [[2, 15.4], [2, 1.6], [40, 1.6], [40, 15.4]] }, // (a parede)
    { p: [[2, 15.4], [14.4, 15.4]] },
    { p: [[27.6, 15.4], [40, 15.4]] },
    { p: [[px - 6.4, py], [px + 6.4, py]], w: 3 },
    { dot: [px - 6.8, py, 1.5] },
    { dot: [px + 6.8, py, 1.5] },
    { dot: [px, py, 2.5] },
    { p: [[14.6, 18.6], [9, 18.6], [3.4, 26.8], [38.6, 26.8], [33, 18.6], [27.4, 18.6]] }, // (a mesa)
    { p: [[cx - l, gy - q - h], [cx - l, gy - q], [cx, gy], [cx + l, gy - q], [cx + l, gy - q - h], [cx, gy - h], [cx - l, gy - q - h], [cx, gy - h - 2 * q], [cx + l, gy - q - h]] },
    { p: [[cx, gy - h], [cx, gy]] },
    { dot: [cx, gy - h - q, 0.95] },
    { dot: [cx - 3.5, gy - 5.6, 0.7] },
    { dot: [cx - 1.5, gy - 2.6, 0.7] },
    ...[0.24, 0.5, 0.76].map((k): CItem => ({ dot: [cx + l * k, gy - q * k - h * (1 - k), 0.7] })),
  ];
}
"""
open(R+'src/scene/muralHistorias.ts','w',encoding='utf8').write(s)
ed('src/scene/rooms/c4osqueficaram.ts',[
("import { MURAL_H, MURAL_W, muralBaldes, muralBoca, muralCidade } from","import { MURAL4_H, MURAL4_PONTO, MURAL4_W, MURAL_H, MURAL_W, muralBaldes, muralBoca, muralCidade, muralPergunta } from"),
("o da 3ª (cap. 5), fora da moldura, à esquerda\n","o da 3ª (cap. 5), fora da moldura, à esquerda;\n    // o da 4ª (cap. 6), menor, à esquerda dele, ao alcance da mão: o ponto do desenho cai no dedo (contador.ts, o gesto `ponto`)\n"),
("    const riscos = ([1, 2, 3] as const).map((n) => {\n      const tex = muralTexture(n === 1 ? muralCidade() : n === 2 ? muralBoca() : muralBaldes(), { w: MURAL_W, h: MURAL_H, ppu","    const DEDO: [number, number] = [-1.07, 1.4]; // (o ponto: ao longo do muro, a partir dele, e a altura)\n    const L4 = 1.12;\n    const riscos = ([1, 2, 3, 4] as const).map((n) => {\n      const [w, h, larg] = n === 4 ? [MURAL4_W, MURAL4_H, L4] : [MURAL_W, MURAL_H, LM];\n      const tex = muralTexture(n === 1 ? muralCidade() : n === 2 ? muralBoca() : n === 3 ? muralBaldes() : muralPergunta(), { w, h, ppu"),
("new THREE.PlaneGeometry(LM, (LM * MURAL_H) / MURAL_W)","new THREE.PlaneGeometry(larg, (larg * h) / w)"),
("      m.position.set(X1 - 0.045, n === 3 ? 2.3 : 2.98, cz + (n === 3 ? -2.75 : n === 1 ? -0.82 : 0.82));\n","      if (n === 4) m.position.set(X1 - 0.045, DEDO[1] + (MURAL4_PONTO[1] / MURAL4_H - 0.5) * ((L4 * h) / w), cz + DEDO[0] + (0.5 - MURAL4_PONTO[0] / MURAL4_W) * L4);\n      else m.position.set(X1 - 0.045, n === 3 ? 2.3 : 2.98, cz + (n === 3 ? -2.75 : n === 1 ? -0.82 : 0.82));\n"),
("1115PLACE","") if False else ("ctx.flag(CONTO_FLAG[(i + 1) as 1 | 2 | 3])","ctx.flag(CONTO_FLAG[(i + 1) as 1 | 2 | 3 | 4])"),
("longe: descem });\n    return { ...contaMoradores({ ctx, contador, p: V(X1, cy, cz), ecos, calado: historia.calado }), historia, riscos };","longe: descem, dedo: (no) => contagem.dedo(no) });\n    const contagem = contaMoradores({ ctx, contador, p: V(X1, cy, cz), ecos, calado: historia.calado });\n    return { ...contagem, historia, riscos };"),
])
ed('src/scene/rooms/c6retrato.ts',[
("(o marco `cidade6`, que é também o gancho do sino da 4ª história do Contador: ainda nada o lê).","(o marco `cidade6`, que é também o que chama a 4ª história do Contador: no alto, o sino da praça toca quatro vezes, c4historia.ts)."),
("import { caixa, comeca6, lamina,","import { sinoChama } from './c4historia';\nimport { caixa, comeca6, lamina,"),
("  poeCab();\n  const naBocaDoAlto","  poeCab();\n  const sino4 = sinoChama(ctx, 4, V(px0 - 14, y1 + 2, mz), 0.8, true); // (docs/cap6/historia4.md: de longe, do lado da cidade; uma vez por visita ao jogo, até ele a ouvir)\n  const naBocaDoAlto"),
("      pensa();\n    },\n    reset","      pensa();\n      if (naBocaDoAlto() && ctx.player.pos.x > px0 - 3) sino4(dt);\n    },\n    reset"),
])
