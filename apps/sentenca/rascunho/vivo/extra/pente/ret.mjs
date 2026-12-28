import fs from 'node:fs';
const B=fs.readFileSync(process.argv[2]); const at=(k)=>{ const i=B.indexOf(k); return i<0?-1:i+k.length; };
const meta=JSON.parse(B.subarray(at('"meta":'), B.indexOf('"node_count"')).toString().replace(/,\s*$/,''));
const nums=(k,n)=>{ let i=at(k); const a=new Float64Array(n); let j=0,v=0,has=false; for(;;i++){ const c=B[i]; if(c>=48&&c<=57){ v=v*10+c-48; has=true; } else { if(has){ a[j++]=v; v=0; has=false; } if(c===93) break; } } return a.subarray(0,j); };
const nc=+/"node_count":(\d+)/.exec(B.subarray(0,5000).toString())[1], ec=+/"edge_count":(\d+)/.exec(B.subarray(0,5000).toString())[1];
const nf=meta.node_fields.length, ef=meta.edge_fields.length, N=nums('"nodes":[',nc*nf), E=nums('"edges":[',ec*ef);
const si=B.lastIndexOf('"strings":['); const S=JSON.parse(B.subarray(si+10,B.lastIndexOf(']')+1).toString());
const NF=Object.fromEntries(meta.node_fields.map((f,i)=>[f,i])), EF=Object.fromEntries(meta.edge_fields.map((f,i)=>[f,i])); const NT=meta.node_types[0], ET=meta.edge_types[0];
const first=new Uint32Array(nc+1); for(let i=0,e=0;i<nc;i++){ first[i]=e; e+=N[i*nf+NF.edge_count]; first[i+1]=e; }
const par=new Int32Array(nc).fill(-1), pe=new Int32Array(nc).fill(-1); const q=new Uint32Array(nc); let h=0,t=0; q[t++]=0; par[0]=0;
while(h<t){ const u=q[h++]; for(let e=first[u];e<first[u+1];e++){ const ty=ET[E[e*ef+EF.type]]; if(ty==='weak') continue; const nm=E[e*ef+EF.name_or_index]; if(ty==='internal'&&/weak|WeakMap|ephemeron/i.test(S[nm]??'')) continue; const v=E[e*ef+EF.to_node]/nf; if(par[v]<0){ par[v]=u; pe[v]=e; q[t++]=v; } } }
const nome=(u)=>S[N[u*nf+NF.name]].slice(0,50)+(NT[N[u*nf]]==='closure'?'()':''); const en=(e)=>{ const ty=ET[E[e*ef]]; const n=E[e*ef+EF.name_or_index]; return ty==='element'||ty==='hidden'?`[${n}]`:S[n]; };
const alvo=S.indexOf('__velha'); for(let u=0;u<nc;u++) for(let e=first[u];e<first[u+1];e++) if(ET[E[e*ef]]==='property'&&E[e*ef+1]===alvo){ const val=nome(E[e*ef+EF.to_node]/nf); const path=[]; let x=u; while(x!==0&&path.length<40){ path.push(`${en(pe[x])}→${nome(x)}`); x=par[x]; } console.log('\n##',val,par[u]<0?'(solta)':'','\n   '+path.reverse().join('\n   ')); }
