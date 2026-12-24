const w=(ls)=>{let o=[];for(const p of ls){let l='';for(const x of p.split(' ')){if(x.length>16)console.log('LONGA',x);if(!l)l=x;else if((l+' '+x).length<=16)l+=' '+x;else{o.push(l);l=x}}o.push(l)}return o}
const t={cal:['Vi umas portas de longe. Já têm coisa escrita a giz.','Ainda nem cheguei lá.','Alguém passou antes de mim. Espero que tenha saído.'],
calen:["I saw some doors from a distance. There's chalk writing on them already.","I'm not even there yet.",'Someone went before me. I hope they got out.'],
pt:['Na parede, um símbolo e um desenho: a mesma pessoa pequena, grande, velha.','Acho que é vida.','A minha parou quando eu caí. Fome, sono, idade: nada.'],
en:['On the wall, a symbol and a drawing: one person small, grown, old.',"I think it's life.",'Mine stopped when I fell. Hunger, sleep, age: nothing.'],
es:['En la pared, un símbolo y un dibujo: la misma persona chica, grande, vieja.','Creo que es vida.','La mía se detuvo cuando caí. Hambre, sueño, edad: nada.']}
for(const k in t){const o=w(t[k]);console.log(k,o.length);console.log(o.join('\n'))}
