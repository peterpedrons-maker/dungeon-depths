p='/home/user/dungeon-depths/apps/sentenca/src/scene/scribeRig.ts'
s=open(p).read()
a="    inversas.push(n.matrixWorld.clone().invert());"
assert s.count(a)==1
s=s.replace(a,"    inversas.push(n.matrixWorld.clone().invert().multiply(liga));")
a="  const eixo = new THREE.Vector3().crossVectors(D, E1).normalize();\n  const novo"
assert s.count(a)==1
s=s.replace(a,"  // (os pontos do arquivo não estão em metros: o que os leva à pose de ligação, pelo osso da mão)\n  const liga = mao.matrixWorld.clone().multiply(inversas[ossos.indexOf(mao)]);\n"+a)
open(p,'w').write(s)
