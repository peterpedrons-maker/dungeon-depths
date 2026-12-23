exec(open('/tmp/claude-0/s/744101831698/scratchpad/s6arte/ed2.py').read().split("ed(A,[")[0])
ed(A,[("so6 = mix(1.0, 0.25,","so6 = mix(1.0, ${o.lisa ? '0.07' : '0.25'},"),("mix(0.72, 1.5, gasto6)","mix(0.74, 1.38, gasto6)")])
s=open(A).read(); s=s.replace("'#include <lights_fragment_end>\\n float so6","`#include <lights_fragment_end>\\n float so6").replace("reflectedLight.directDiffuse *= so6;'","reflectedLight.directDiffuse *= so6;`"); open(A,'w').write(s)
