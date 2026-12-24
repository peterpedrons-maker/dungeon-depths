import { dCam, dCam0, dFx } from './livre.mjs';
const o=[];for(let x=.6;x<=3.5;x+=.1)for(let z=-13.5;z<=-8.6;z+=.1){const q=dCam([x,z]);const f=dFx([x,z]);if(f>.3)o.push([q,dCam0([x,z]),x,z,f])}
o.sort((a,b)=>b[0]-a[0]);for(const q of o.slice(0,8))console.log(q.map(v=>v.toFixed(2)).join(' '));
console.log('gato',dCam([1.92,-12.2]),dCam0([1.92,-12.2]),'cavalo',dCam([-2.45,-12.15]),'berco',dCam([-7.45,-9.25]));
