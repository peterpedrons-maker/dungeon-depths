import json,subprocess,re
G=json.load(open('faixa_g.json'))
def M(f): return [(float(a),float(b)) for a,b in re.findall(r't:\s*([\d.]+)\s.*?M:\s*(-?[\d.]+)',subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)]
for k,(s,ev) in G.items():
    m=M(f"../fx/so_{k.replace(' ','_')}.wav"); print(k,' '.join(f"{n} {max(b for t,b in m if t0+1.5<=t<t0+4):.1f}" for t0,n in ev))
