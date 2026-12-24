p='src/scene/rooms/contador.ts'
s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
r("const CAB = 1.62; // (a altura do meio da cabeça, no desenho)","const CAB = 1.7; // (a altura do meio da cabeça, no desenho; ela é o dobro da de sempre: a graça toda é o ZERO, e ele se lê da boca do tobogã)\nexport const CAB_CORTA = CAB;")
r("[[-0.2, CAB - 0.17], [0.01, CAB + 0.005], [0.25, CAB + 0.15]]","[[-0.3, CAB - 0.24], [0.01, CAB + 0.01], [0.36, CAB + 0.22]]")
r("const risco = (r: RStroke, t0: number, dur: number, t1: number, now: number, ox = 0, oy = 0) => {","const risco = (r: RStroke, t0: number, dur: number, t1: number, now: number, ox = 0, oy = 0, K = 1) => {")
r("""        if (p.dust && dt < 0.7) set(ox + p.x, oy + p.y + Math.round(dt * 13 + dt * dt * 64), DUST, 1 - dt * 0.6);
        continue;
      }
      const w = sm(0.05, 1.2, now - t0 - p.f * dur) * 0.5;""","""        if (p.dust && dt < 0.7) set(ox + p.x * K, oy + p.y * K + Math.round(dt * 13 + dt * dt * 64), DUST, 1 - dt * 0.6);
        continue;
      }
      const w = sm(0.05, 1.2, now - t0 - p.f * dur) * 0.4;""")
r("let [x, y] = [ox + p.x, oy + p.y];","let [x, y] = [ox + p.x * K, oy + p.y * K];")
r("const [cx, cy] = [Math.round(hx) - HEAD_OFF, Math.round(hy) - HEAD_OFF];\n      cabeca(3)","const [cx, cy] = [Math.round(hx) - HEAD_OFF * 2, Math.round(hy) - HEAD_OFF * 2];\n      cabeca(3)")
r("0.08, tc + 0.36, now, cx, cy));","0.08, tc + 0.36, now, cx, cy, 2));")
r("risco(r, tc + 0.42, 0.32, Infinity, now, cx, cy));","risco(r, tc + 0.42, 0.32, Infinity, now, cx, cy, 2));")
r("// o ANEL sozinho, numa placa de 0,4 m (na escala `esc`)","// o ANEL sozinho (do mesmo tamanho do da cabeça, na escala `esc`)")
r("new THREE.PlaneGeometry((N / PPM) * esc, (N / PPM) * esc)","new THREE.PlaneGeometry((2 * N * esc) / PPM, (2 * N * esc) / PPM)")
open(p,'w').write(s)
p='src/scene/rooms/c5abismoCena.ts'
s=open(p).read()
r("1.62 * GIZ","CAB_CORTA * GIZ")
r("import { anelDeGiz, linhaDeGiz","import { anelDeGiz, CAB_CORTA, linhaDeGiz")
r("const GIZ = 1.6;","const GIZ = 1.5;")
r("/ 0.5, 'YXZ')","/ 0.4, 'YXZ')")
open(p,'w').write(s)
