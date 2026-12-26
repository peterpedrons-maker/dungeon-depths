B='/home/user/dungeon-depths/apps/sentenca/src/scene/'
def ed(p,prs):
    s=open(B+p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b)
    open(B+p,'w').write(s)
ed('scribeMao.ts',[("applyAxisAngle(_b.set(-1, 0, 0), -q[0])","applyAxisAngle(_b.set(-1, 0, 0), q[0])"),
("    _q.setFromAxisAngle(_c.set(0, 0, 1), 0);\n","")])
s=open(B+'scribeRig.ts').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
def corta(a,b,novo):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+novo+s[j:]
r("import { doisOssos,","import { Dedos, FORMAS, poeMaos, Pulso, type Angulos, type Pede, type Toque } from './scribeMao';\nimport { doisOssos,")
# shader
r("uniform float uSome;\nfloat esBayer2","uniform float uSome;\nvarying float vEsMao;\nfloat esBayer2")
r("	diffuseColor.a = 1.0;\n`;","	diffuseColor.a = 1.0;\n	diffuseColor.rgb *= 1.0 + vEsMao; // (a mão: o tom de cada ponto, scribeMao.ts)\n`;")
r("smoothstep(0.52, 0.86, esF) * esCima * esLum;","smoothstep(0.52, 0.86, esF) * esCima * esLum * (abs(vEsMao) > 0.001 ? 0.25 : 1.0);")
r("attribute float _camada;\n#endif\nuniform float uMaoLivre;","attribute float _camada;\n#endif\nattribute float _mao;\nvarying float vEsMao;\nuniform float uMaoLivre;")
r("const VERT_CAMADA = `\n	{\n","const VERT_CAMADA = `\n	{\n		vEsMao = _mao;\n")
r("    .replace('#include <normal_fragment_maps>',","    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\\n\\ttotalEmissiveRadiance *= 1.0 + vEsMao;')\n    .replace('#include <normal_fragment_maps>',")
# MaoOsso
corta("interface MaoOsso {","// `wind`:","""// uma mão: os ossos, o pulso de gente e os dedos (scribeMao.ts)
interface MaoOsso {
  mao: THREE.Bone;
  cot: THREE.Bone;
  pulso: Pulso;
  dedos: Dedos;
  pede: Pede; // para onde a cena a quer virada, neste quadro
}

""")
corta("    const medeMao = (l: 'Left' | 'Right'): MaoOsso => {","    // os panos (o arquivo diz,","")
r("    // a roupa (scribePano.ts) e as duas molas que sobraram","""    // AS MÃOS: novas, na mesma malha (scribeMao.ts); daqui em diante `b.LeftHand` e `b.RightHand` são os pulsos delas
    const bracos = (corpoM as THREE.SkinnedMesh | null)?.userData.braco as Record<'L' | 'R', number[][]> | undefined;
    if (!corpoM || !bracos) return false;
    const [hE, hD] = poeMaos(corpoM, b, bracos);
    const fazMao = (l: 'Left' | 'Right', h: typeof hE): MaoOsso => ({ mao: h.pulso, cot: b[`${l}ForeArm`], pulso: new Pulso(h, b[`${l}Arm`], b[`${l}ForeArm`]), dedos: new Dedos(h, l === 'Left' ? 300 : 500), pede: { dedos: new THREE.Vector3(), palma: new THREE.Vector3(), peso: 0 } });
    const maos = { L: fazMao('Left', hE), R: fazMao('Right', hD) };
    // a roupa (scribePano.ts) e as duas molas que sobraram""")
r("    const braco = (corpoM as THREE.SkinnedMesh | null)?.userData.braco as Record<'L' | 'R', number[][]> | undefined;\n","")
r("    if (CLOTH && corpoM && braco) {\n      tecido = new Pano(corpoM, b, braco);","    if (CLOTH) {\n      tecido = new Pano(corpoM, b, bracos);")
# clips
r("    if (!andar || !olhar) return false;\n","    if (!andar || !olhar) return false;\n    // (as mãos do arquivo não mandam em nada: scribeMao.ts)\n    const semMao = (c: THREE.AnimationClip) => ((c.tracks = c.tracks.filter((tr) => !/Hand/.test(tr.name))), c);\n")
r("const walk = mixer.clipAction(loop.clip);","const walk = mixer.clipAction(semMao(loop.clip));")
r("mixer.clipAction(stillClip(andar, IDLE_T, 'de_pe'));","mixer.clipAction(semMao(stillClip(andar, IDLE_T, 'de_pe')));")
r("const look = mixer.clipAction(lookClip);","const look = mixer.clipAction(semMao(lookClip));")
r("b.RightArm, b.RightForeArm, b.RightHand, b.LeftHand].filter(Boolean);","b.RightArm, b.RightForeArm].filter(Boolean);")
corta("    // as mãos de pé (no andar e no debruçar","    rig = { root,","")
r("base: touched.map((x) => x.quaternion.clone()), restHand, cloth,","base: touched.map((x) => x.quaternion.clone()), cloth,")
r("    restHand: { L: THREE.Quaternion | null; R: THREE.Quaternion | null };\n","")
corta("  // para onde a mão aponta (`dedos`)","  const noMundo =","")
corta("    if (rig.restHand.L) b","    // a mão ESQUERDA: junto do corpo","")
r("    // a mão ESQUERDA: junto do corpo,","    const PE = rig.maos.L.pede;\n    const PD = rig.maos.R.pede;\n    PE.peso = PD.peso = 0;\n    // a mão ESQUERDA: junto do corpo,")
r("        viraMao(rig.maos.L, _v1, _v2.set(0, -1, 0), (pose.espalma ? 1 : 0.85) * w);","        PE.dedos.copy(_v1);\n        PE.palma.set(0, -1, 0);\n        PE.peso = w;")
corta("    // AS MÃOS: a palma para cima quando","    // a mão que cairia dentro da roupa","""    // AS MÃOS: para onde a cena as quer viradas. A palma para cima quando ele oferece ou segura o dado (`palma`; o `reach` sempre a mostra); `punho` = o que a cena disser. O pulso e os dedos
    // resolvem-se no fim, com o braço já no sítio dele (scribeMao.ts)
    const mostra = Math.min(1, Math.max(M.palma.x, 0.85 * M.reach.x)) * (1 - 0.6 * M.grip.x);
    if (mostra > 0.003) {
      // (os dedos seguem o antebraço, só que deitados; a palma um pouco virada para quem está na frente)
      _v1.setFromMatrixPosition(rig.maos.R.mao.matrixWorld).sub(_v2.setFromMatrixPosition(rig.maos.R.cot.matrixWorld)).normalize();
      _v1.y = _v1.y * 0.25 - 0.06;
      PD.dedos.copy(_v1).normalize();
      PD.palma.set(0, 1, 0).addScaledVector(PD.dedos, 0.12);
      PD.peso = mostra;
    }
    if (pose.punho) {
      giroMundo(group, _q4);
      PD.dedos.fromArray(pose.punho.dedos).applyQuaternion(_q4).normalize();
      PD.palma.fromArray(pose.punho.palma).applyQuaternion(_q4).normalize();
      PD.peso = Math.max(PD.peso, pose.punho.peso);
    }
""")
corta("        giroMundo(fim, _q2);\n        _v2.setFromMatrixPosition(fim.matrixWorld).addScaledVector(_v4, sc);","      }\n    // o dado: em cima da palma","""        _v2.setFromMatrixPosition(fim.matrixWorld).addScaledVector(_v4, sc);
        _v3.setFromMatrixPosition(low.matrixWorld).addScaledVector(_v4, 2 * sc);
        doisOssos(up, low, fim, _v2, _v3, 1);
""")
corta("    // o dado: em cima da palma (o meio","    hand.updateMatrixWorld(true);","""    // o pulso e os dedos: em repouso, a palma para a coxa, um pouco para trás, o polegar à frente
    {
      _v4.setFromMatrixPosition(b.Spine1.matrixWorld);
      const ja = chegou <= 1;
      const G2 = pose.maos;
      for (const l of ['L', 'R'] as const) {
        const H = rig.maos[l];
        const sem = l === 'L' ? 0 : 9;
        const nat: [number, number, number] = [0.12 + 0.05 * ruido(t * 0.21, 71 + sem) * quieto + 0.1 * wW * vaiPe * (l === 'L' ? 1 : -1), -0.04 + 0.03 * ruido(t * 0.17, 75 + sem) * quieto, -0.3 + 0.06 * ruido(t * 0.13, 77 + sem) * quieto];
        H.pulso.passo(dt, nat, H.pede.peso > 0.002 ? H.pede : null, { ja, direto: pose.direto, tronco: _v4, escala: sc });
        const gesto = l === 'L' ? G2?.E : G2?.D;
        const abre = l === 'R' ? M.open.x : 0;
        let A: Angulos;
        if (gesto) A = FORMAS[gesto.forma];
        else if (l === 'L') A = mistura(FORMAS.solta, FORMAS.pousada, M.rest.x);
        else A = mistura(mistura(mistura(FORMAS.solta, FORMAS.palma, mostra), FORMAS.giz, Math.max(M.grip.x, M.write.x)), FORMAS.larga, abre);
        H.dedos.passo(dt, t, A, { tocam: gesto?.toca, aberta: gesto?.toca && gesto.forma === 'pousada' ? FORMAS.larga : undefined, R: H.pulso.R, esc: sc, ja, vivo: gesto && gesto.forma !== 'solta' ? 0.35 : 1 });
      }
    }
    // o dado: em cima da palma (o meio entre o pulso e a base dos dedos, um pouco acima)
    _v1.setFromMatrixPosition(b.RightHand.matrixWorld).lerp(_v2.setFromMatrixPosition(rig.maos.R.dedos.h.dedos[1][0].matrixWorld), 0.72);
    hand.position.copy(group.worldToLocal(_v1));
    hand.position.y += 0.055;
""")
corta("// CADA DEDO POR SI (cap. 7, s3","// a sombra de contato (uma textura","""// duas formas da mão, uma a caminho da outra
const _mist: Angulos[] = [0, 1, 2, 3].map(() => ({ d: [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], p: [0, 0, 0, 0] }));
let _mi = 0;
function mistura(a: Angulos, b: Angulos, k: number) {
  if (k <= 0.001) return a;
  if (k >= 0.999) return b;
  const o = _mist[(_mi = (_mi + 1) % 4)];
  for (let i = 0; i < 4; i++) for (let c = 0; c < 4; c++) o.d[i][c] = a.d[i][c] + (b.d[i][c] - a.d[i][c]) * k;
  for (let c = 0; c < 4; c++) o.p[c] = a.p[c] + (b.p[c] - a.p[c]) * k;
  return o;
}

""")
corta("// o giro de uma mão com os dedos para","\x00" if False else "function baseMao","")
i=s.index("function baseMao"); s=s[:i].rstrip()+"\n"
r(", type Pede, type Toque }",", type Pede }")
open(B+'scribeRig.ts','w').write(s)
ed('scribe.ts',[("  cadaDedo?: number[];","  maos?: { D?: Gesto; E?: Gesto }; // o que cada mão faz com os dedos (scribeMao.ts); sem isto, sai do `grip`, do `open`, do `write`, do `palma` e do `rest`\n  cadaDedo?: number[];"),
("export interface ScribePose {","import type { Forma, Toque } from './scribeMao';\n\nexport interface Gesto {\n  forma: Forma;\n  toca?: Toque[]; // (no mundo) o que ela segura, ou em que pousa: os dedos fecham até lhe tocarem, e não passam\n}\nexport interface ScribePose {")])
