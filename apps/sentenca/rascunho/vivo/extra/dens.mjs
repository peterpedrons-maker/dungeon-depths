import { desenhar } from '/home/user/dungeon-depths/apps/sentenca/src/scene/gizPontos.js';
const S=.17,F=.288;
for (const g of [{p:[3,4,5],l:[[3,5]]},{p:[],l:[[3,5]]},{p:[4],l:[[3,5]]}]) {
 const pts=desenhar(g,S,F);
 console.log(pts.length, pts.map(([x,y])=>x.toFixed(3)+','+y.toFixed(3)).join(' '));
 console.log(pts.map(([x,y])=>pts.filter(([u,v])=>Math.hypot(u-x,v-y)<.036).length).join(' '));
}
