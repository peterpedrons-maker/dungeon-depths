R='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def edita(p,rs):
    s=open(p).read()
    for a,b in rs:
        assert s.count(a)==1,(s.count(a),a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edita(R+'abismoMuro.ts',[
("  return ss(-4.6, -3.6, a) * (1 - ss(3.2, 4.2, a))","  return ss(-3.7, -2.7, a) * (1 - ss(2.7, 3.7, a))"),
("const beira = Math.min(p.a0 - e0, e1 - p.a1) < 0.25 || j > 8;","const beira = Math.min(p.a0 - e0, e1 - p.a1) < 0.25 || j > 8; // (as da ponta afundam: a rocha as engoliu)"),
("d: (beira ? -0.02 : 0.07)","d: (beira ? -0.1 : 0.07)"),
("poe([t[i], t[j], m[j], m[i]], b.k * 0.34);","poe([t[i], t[j], m[j], m[i]], b.k * 0.42);"),
])
edita(R+'abismo.ts',[
("degrau(lF, 0.35 * sin(vAb.y * 1.7 + vAb.x + vAb.z * 1.3) * 0.5)","degrau(lF, 0.55 * (ruA(vAb.zy * 2.3 + vAb.x * 2.1) - 0.5) + 0.3 * (ruA(vAb.zy * 7.0 + vAb.x * 6.0) - 0.5))"),
])
edita(R+'rooms/c5abismoCena.ts',[
("      const passa = ui.diaryOpen() || ctx.paused() ? 0 : dt;","      const passa = ui.diaryOpen() || ctx.paused() ? 0 : dt * (import.meta.env.DEV ? (((globalThis as Record<string, unknown>).__cenaK as number) ?? 1) : 1); // (nos testes, a cena devagar)"),
])
s=open(R+'rooms/contador.ts').read()
i=s.index("export function makeContadorCorta"); h,t=s[:i],s[i:]
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:90]); t=t.replace(a,b)
r("  const corpo = figure({ ...STAND, headless: true }, 7).map((s, i) => raster(s, 700 + i, 0.08 + hash(7, i) * 0.12, toPxConta, QW, QH));\n","""  // dois desenhos: contando (a mão erguida com os TRÊS dedos dos três pontos, o corpo para o lado dela) e, depois do corte, sem o que contar (os braços caídos, abertos).
  // A mesma semente: o risco que não muda de lugar é o MESMO risco; os dos braços se desfazem em pó e se riscam de novo
  const riscos = (p: Pose) => figure({ ...p, headless: true }, 7).map((s, i) => raster(s, 700 + i, 0.08 + hash(7, i) * 0.12, toPxConta, QW, QH));
  const CONTA: Pose = { ...STAND, arm: [[0.42, 0.62], [1.05, 2.72]], leg: [[0.13, 0.05], [0.16, 0.02]], hand: 3 };
  const corpo = riscos(CONTA);
  const nada = riscos({ ...CONTA, arm: [[0.5, 0.95], [0.5, 0.95]], hand: undefined });
  const chave = (r: RStroke) => r.s.pts.map((p) => p.map((v) => v.toFixed(3)).join()).join('|');
  const [doConta, doNada] = [new Set(corpo.map(chave)), new Set(nada.map(chave))];
  const novos = nada.filter((r) => !doConta.has(chave(r)));
""")
r("      corpo.forEach((r, i) => risco(r, nasce + i * PASSO, 0.1, Infinity, now));\n","""      corpo.forEach((r, i) => risco(r, nasce + i * PASSO, 0.1, doNada.has(chave(r)) ? Infinity : tc + 0.62, now));
      if (now > tc) novos.forEach((r, i) => risco(r, tc + 0.95 + i * 0.05, 0.12, Infinity, now));
""")
open(R+'rooms/contador.ts','w').write(h+t)
