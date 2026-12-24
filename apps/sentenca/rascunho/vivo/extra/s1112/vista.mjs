const W={c:[3.7,11.5],w:4.6,h:4.3};
const ve=(e,p)=>{for(let i=0;i<=20;i++){const z=0.5*i/20;const k=(z-e[2])/(p[2]-e[2]);const x=e[0]+(p[0]-e[0])*k,y=e[1]+(p[1]-e[1])*k;if(Math.abs(x-W.c[0])>W.w/2||y<W.c[1]||y>W.c[1]+W.h)return false}return true};
const es=[];
for(let x=1.05;x<=9.35;x+=.25)for(let z=.85;z<=3.3;z+=.3)for(const y of [12.6,13.4])es.push([x,y,z]);
for(let x=-.1;x<=6.4;x+=.25)for(const z of [2.65,2.95,3.25]){const y=11+5.6*(6.4-x)/6.5;es.push([x,y+1.6,z],[x,y+2.4,z])}
for(let x=-1.3;x<=.5;x+=.3)for(const z of [.85,1.4,2])es.push([x,18.2,z],[x,19,z]);
for(const p of [[-11,-.45,-5],[-11,-.45,-6],[-11,-.45,-7],[-11,-.45,-8],[-10.8,-.45,-9],[-10.6,-.45,-9.5],[-9,-.45,-8],[-8,-.45,-9]])console.log(p.join(),es.filter(e=>ve(e,p)).length,"baixo",es.filter(e=>e[1]===12.6&&ve(e,p)).length);
