// folga dos dedos ao giz, e a melhor correção pequena
const D=[[.646,.041,[.045,.028,.022],[.0132,.0121,.011,.0092]],[.654,.0135,[.05,.032,.024],[.0137,.0124,.0113,.0095]],[.649,-.014,[.046,.03,.023],[.013,.0118,.0107,.009]]];
const n=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)};
const F={giz:{d:[[55,36,6,1],[69,32,15,2],[78,64,30,-3]],em:[.113,.071,.041],b:n([.248,.915,-.319]),r:.0100},grosso:{d:[[50,28,12,1],[55,62,20,3],[72,70,32,-3]],em:[.1183,.0702,.0411],b:n([.321,.894,-.314]),r:.0155}};
const G=Math.PI/180;
const dist=(f,p)=>{const w=p.map((x,i)=>x-f.em[i]);let u=w[0]*f.b[0]+w[1]*f.b[1]+w[2]*f.b[2];u=Math.max(-.05,Math.min(.03,u));return Math.hypot(...w.map((x,i)=>x-f.b[i]*u))-f.r};
const mede=(f,i,q)=>{const [A,g0,l,r]=D[i];let a=A-.535,e=-.003,g=g0,t=0;const o=[];const cs=Math.cos(q[3]*G),ss=Math.sin(q[3]*G);for(let j=0;j<3;j++){t+=q[j]*G;for(const u of j?[.5,1]:[.6,1]){const p=[a+Math.cos(t)*cs*l[j]*u,e+Math.sin(t)*l[j]*u,g+Math.cos(t)*ss*l[j]*u];o.push(+((dist(f,p)-(r[j]+(r[j+1]-r[j])*u))*1000).toFixed(1))}a+=Math.cos(t)*cs*l[j];e+=Math.sin(t)*l[j];g+=Math.cos(t)*ss*l[j]}return o};
for(const [k,f] of Object.entries(F))for(let i=0;i<3;i++){const q=f.d[i];console.log(k,i,q,mede(f,i,q));if(i<2){let m=1e9,b;for(let x=-14;x<=14;x++)for(let y=-20;y<=20;y+=2)for(let z=-12;z<=24;z+=2){const c=[q[0]+x,q[1]+y,q[2]+z,q[3]];if(c[1]<4||c[2]<2)continue;const d=mede(f,i,c),mi=Math.min(...d);const s=1.5*Math.abs(mi+0.4)+.05*(Math.abs(x)+Math.abs(y)*.5+Math.abs(z)*.5)+Math.max(0,d[5]+0.4)*1.5;if(s<m){m=s;b=c}}console.log('   ->',b,mede(f,i,b))}}
