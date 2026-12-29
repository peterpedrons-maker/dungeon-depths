import re
def ed(p,prs):
    s=open(p,encoding='utf-8').read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:90],s.count(a)); s=s.replace(a,b)
    open(p,'w',encoding='utf-8').write(s)
p='src/scene/viagemArte.ts'
L=open(p,encoding='utf-8').read().split('\n')
ini=next(i for i,l in enumerate(L) if l.startswith('export function criaArteViagem('))
fim=next(i for i,l in enumerate(L) if i>ini and l=='  return {' )
out=L[:ini]; n=0
corpo=L[ini:fim]
mat=next(i for i,l in enumerate(corpo) if 'OS MATERIAIS' in l); lote=next(i for i,l in enumerate(corpo) if 'O LOTE' in l)
secao=next(i for i,l in enumerate(corpo) if '1 · A CASA' in l)-1
for i,l in enumerate(corpo):
    ant=next((x for x in reversed(corpo[:i]) if x.strip()),'')
    if i>=secao and l.startswith('  // ') and not ant.startswith('  //') and ant.rstrip()[-1:] in ';}' or i>=secao and re.match(r'  (for \(|assa\()',l) and not ant.startswith('  //'):
        out.append('  yield;'); n+=1
    out.append(l)
    if mat<i<lote and re.match(r'  const \w+ = (reliefMat|rochaEstratos|rockTexture|tx\()',l) and l.endswith(';'):
        out.append('  yield;'); n+=1
out+=L[fim:]
s='\n'.join(out)
s=s.replace("export function criaArteViagem(o: { queda: number }): ViagemArte {","""// (DESIGN.md §341) monta-se AOS POUCOS: cada `yield` é um sítio onde se pode parar até ao quadro seguinte (engine/viagem.ts, enquanto ele ainda anda pela sala da cabine)
export function* fazArteViagem(o: { queda: number }): Generator<undefined | void, ViagemArte, unknown> {""")
s=s.rstrip('\n')+"""

// a mesma, de uma vez
export function criaArteViagem(o: { queda: number }): ViagemArte {
  const g = fazArteViagem(o);
  for (;;) {
    const r = g.next();
    if (r.done) return r.value;
  }
}
"""
open(p,'w',encoding='utf-8').write(s); print('yields',n)
ed('src/scene/engine/viagem.ts',[
("import { criaArteViagem, type ViagemArte } from '../viagemArte';","import { fazArteViagem, type ViagemArte } from '../viagemArte';\nimport { criaAquecedor, type Passo } from './preparo';"),
("  readonly scene: THREE.Scene;\n  readonly pos","  readonly scene: THREE.Scene;\n  readonly renderer: THREE.WebGLRenderer;\n  readonly camera: THREE.PerspectiveCamera;\n  readonly pos"),
("  readonly visita: (name: string) => void;\n","  readonly visita: (name: string) => void;\n  readonly quente: () => boolean; // a placa já preparou o mundo (só depois disto se prepara a cabine)\n  readonly sombras: () => number;\n"),
("  let dono: { r: Room;","""  // (DESIGN.md §341) A CABINE PREPARA-SE ANTES: montá-la e subi-la à placa de uma vez parava a imagem quase um segundo quando ele chegava perto. Faz-se em fatias pequenas desde que ele entra na sala dela
  let obra: { passos: Passo<void>; arte: ViagemArte | null; pronta: boolean; pressa: boolean; longe: number } | null = null;
  const aq = criaAquecedor({ renderer: cx.renderer, scene: cx.scene, camera: cx.camera, deSala: () => false, sombras: dep.sombras });
  const comecaObra = () => {
    aq.limpa();
    const o = { passos: null as unknown as Passo<void>, arte: null as ViagemArte | null, pronta: false, pressa: false, longe: 0 };
    o.passos = (function* (): Passo<void> {
      o.arte = yield* fazArteViagem({ queda: QUEDA });
      yield* aq.aquece(o.arte.grupo, () => o.pressa);
    })();
    obra = o;
  };
  // até `ms` de trabalho; true: está pronta
  const trabalha = (ms: number) => {
    const o = obra!;
    const t0 = performance.now();
    while (!o.pronta) {
      const r = o.passos.next();
      if (r.done) o.pronta = true;
      else if (r.value === 'espera' || performance.now() - t0 > ms) break;
    }
    return o.pronta;
  };
  const largaObra = () => {
    obra?.arte?.dispose();
    obra = null;
  };
  // a cabine pronta (com pressa: o que faltar faz-se já)
  const pega = (): ViagemArte => {
    if (!obra) comecaObra();
    const o = obra!;
    o.pressa = true;
    while (!trabalha(Infinity));
    while (aq.faltam() && aq.resto(o.arte!.grupo, () => true));
    o.arte!.grupo.traverse((x) => void (x.layers.mask ||= 1)); // (um programa ainda por montar: desenha-se na mesma)
    obra = null;
    return o.arte!;
  };
  const adianta = (dt: number) => {
    const r = cx.rooms[cx.curRoom];
    const quer = !!r && (!!r.viagem || !!r.cabines?.[0]?.pronta());
    if (!quer) {
      if (obra && (obra.longe += dt) > 30) largaObra();
      return;
    }
    if (!dep.quente()) return;
    if (!obra) comecaObra();
    obra!.longe = 0;
    if (!obra!.pronta) trabalha(3);
  };
  let dono: { r: Room;"""),
("  const estaciona = (i: number) => {","  const estaciona = (i: number, ja = false) => {"),
("    solta();\n    const pl = cx.places[i];\n    arte = criaArteViagem({ queda: QUEDA });","    if (!ja && !obra?.pronta) return false; // (ainda a preparar: aparece daqui a pouco)\n    solta();\n    const pl = cx.places[i];\n    arte = pega();"),
("!estaciona(de) || !arte)","!estaciona(de, true) || !arte)"),
("    centro.y = pl.pos.y + (r.viagem?.y ?? 0);\n    arte = criaArteViagem({ queda: QUEDA });","    centro.y = pl.pos.y + (r.viagem?.y ?? 0);\n    arte = pega();"),
("    if (!v && arte) {\n","    const aqui = cx.rooms[cx.curRoom];\n    if (!v && (!arte || onde !== aqui)) adianta(dt);\n    if (!v && arte && (onde === aqui || !aqui?.cabines?.[0]?.pronta())) {\n"),
("    if (!v && !arte) {\n","    if (!v) {\n"),
("  const estaciona = (i: number, ja","  let onde: Room | null = null; // a sala em que o poço está\n  const estaciona = (i: number, ja"),
("    arte.porta(1);\n    v = {","    onde = r;\n    arte.porta(1);\n    v = {"),
("    v.alinhou = true;","    onde = r;\n    v.alinhou = true;"),
("    dono = { r, c };\n    c.parada?.(true);\n    return true;","    dono = { r, c };\n    onde = r;\n    c.parada?.(true);\n    return true;"),
("&& Math.abs(cx.feetY - m.y) < 6) estaciona(cx.curRoom);","&& Math.abs(cx.feetY - m.y) < 6) estaciona(cx.curRoom, !dep.quente() || Math.hypot(cx.pos.x - m.x, cx.pos.z - m.z) < 5);"),
])
ed('src/scene/scene.ts',[("    visita: (n) => diary.visitRoom(n),\n  });\n  // ── OS FINAIS","    visita: (n) => diary.visitRoom(n),\n    quente: () => warmState === 'done',\n    sombras: () => cx.shadowCfg.n,\n  });\n  // ── OS FINAIS")])
