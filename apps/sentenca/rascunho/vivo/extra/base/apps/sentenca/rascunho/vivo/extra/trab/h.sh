cd /home/user/dungeon-depths/apps/sentenca
O=/tmp/claude-0/s/744101831698/scratchpad/trab/o.txt
NONDE=999999 ONDE="$2" node tools/verify_escrivao_pano.mjs --cena=$1 --fps=60 | grep "^t " > $O
python3 - <<P
import re,collections
T=collections.Counter();P=collections.Counter();mx={}
for l in open('$O'):
    a=l.split(); t=float(a[1]);d=float(a[2])
    n=[float(x) for x in re.findall(r'-?\d+\.\d+',l.split('mm',1)[1])]
    T[round(t)]+=1
    k=(round((n[0]+n[3])/2,1),round((n[1]+n[4])/2,1),round((n[2]+n[5])/2,1));P[k]+=1;mx[k]=max(mx.get(k,0),d)
print('t',sorted(T.items()));print('xyz',[(k,c,mx[k]) for k,c in P.most_common(16)])
P
