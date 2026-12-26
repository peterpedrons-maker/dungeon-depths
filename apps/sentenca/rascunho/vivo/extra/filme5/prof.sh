# prof.sh <pacote> <h:p>
d=prof_$(date +%s); mkdir $d; timeout 115 node --cpu-prof --cpu-prof-dir=$d mede6.mjs $1 960 540 $2
node -e '
const p=JSON.parse(require("fs").readFileSync(process.argv[1]+"/"+require("fs").readdirSync(process.argv[1])[0]));const s={};const by={};p.nodes.forEach(n=>by[n.id]=n);
const dt=p.timeDeltas;p.samples.forEach((id,i)=>{const n=by[id];const k=n.callFrame.functionName+":"+n.callFrame.lineNumber;s[k]=(s[k]||0)+dt[i]});
const tot=dt.reduce((a,b)=>a+b,0);const tt={};const par={};p.nodes.forEach(n=>(n.children||[]).forEach(c=>par[c]=n.id));p.samples.forEach((id,i)=>{const v=new Set();for(let x=id;x;x=par[x]){const n=by[x];const k=n.callFrame.functionName+":"+n.callFrame.lineNumber;if(!v.has(k)){v.add(k);tt[k]=(tt[k]||0)+dt[i]}}});
const f=(o)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,26).map(([k,v])=>(v/tot*100).toFixed(1).padStart(5)+" "+k).join("\n");console.log("SELF\n"+f(s)+"\nTOTAL\n"+f(tt))' $d
