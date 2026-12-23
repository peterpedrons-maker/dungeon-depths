const wrap=(s,n)=>{const o=[];let l='';for(const w of s.split(' ')){if((l?l+' '+w:w).length>n){o.push(l);l=w}else l=l?l+' '+w:w}if(l)o.push(l);return o};
const F={
A:[["Vi umas portas de longe. Já têm coisa escrita a giz.","I saw some doors from a distance. There's chalk writing on them already.","Vi unas puertas de lejos. Ya tienen algo escrito con tiza."],
["Ainda nem cheguei lá.","I'm not even there yet.","Todavía no llegué."],
["Alguém passou antes de mim. Espero que tenha saído.","Someone went before me. I hope they got out.","Alguien pasó antes que yo. Ojalá haya salido."]],
nota:[["escrevi.","wrote.","escribí."],["Na parede lisa não lembrei a palavra. Pus o risquinho com os dois pontos em cima.","At the smooth wall I forgot the word. I drew the little line with two dots on top.","En la pared lisa olvidé la palabra. Puse la rayita con dos puntos arriba."],["A Casa aceitou. A mão escreve sozinha. Perco uma letra por","The House took it. My hand writes alone. I lose a letter a","La Casa la aceptó. La mano escribe sola. Pierdo una letra por"]]};
for(const k in F)for(const i of[0,1,2]){const L=F[k].flatMap(p=>['',...wrap(p[i],16)]).slice(1);console.log(k,i,L.length,JSON.stringify(L))}
