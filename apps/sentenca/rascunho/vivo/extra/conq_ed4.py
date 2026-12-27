f='tools/conquistas_icones.mjs'; s=open(f).read()
def sub(a,b):
    global s
    assert a in s, a[:90]
    s=s.replace(a,b,1)
sub("três voltas apertadas, do ombro à saia, e o nó na frente","duas voltas apertadas na cintura e o nó na frente (o resto do sino fica à vista: é a silhueta dele que se lê)")
sub("[volta(3.4, 0.1), volta(-2, -0.1), volta(-7.4, 0.1)]","[volta(0.2, 0.07), volta(-3.2, -0.05)]")
sub("raio(h) + 1.9","raio(h) + 1.3")
sub("* 0.85 - 1.45;","* 0.85 - 1.2;")
sub("0, -2, 14.6), capsula([-1, -3, 15.4], [-2.4, -11.6, 17.8], 1.2), capsula([1.4, -3, 15.4], [3.2, -9.4, 17], 1.2)","0, -1.6, 13.4), capsula([-1, -3, 14], [-3, -11, 17], 1), capsula([1.4, -3, 14], [3.6, -9, 16.4], 1)")
sub("em(giraX(toro(2.9, 1.2), Math.PI / 2), 0, 13, 0), capsula([0, 16, 0], [0, 26, 0], 1.3)","em(giraX(toro(3, 1.2), Math.PI / 2), 0, 13.2, 0), capsula([0, 17, 0], [0, 28, 0], 1.3)")
open(f,'w').write(s)
