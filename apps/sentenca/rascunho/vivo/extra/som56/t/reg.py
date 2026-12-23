import json
m=json.load(open('../../s3/som/med.json')); d=json.load(open('../../s3/som/demo.json'))
R={k:m[k] for k in ('k_pino','k_foge','k_cacho5','k_pende','k_assenta','k_encosta','k_corrente','k_alavanca','k_pedra','k_tampa','j_tudo','a_porta')}
R['d1']=d['1']; R['d4']=d['4']
q=m['k_pino']['ops'][:2]
R['gesto']={'secs':9,'dry':True,'ops':q+[[.3,'entao','pousa',-.4,0],[.9,'entao','sai',-.4,0],[.9,'corre',1.2,-.4,.4],[2.1,'entao','para',.4,0],[2.6,'entao','nao',.4,0],[3.2,'entao','parte',.4,0],[3.2,'luz',1.5,.4,-.4],[4,'entao','passa',0,0],[4.7,'entao','chega',-.4,1],[5.5,'entao','apaga',0,0],[6.5,'play','cap5',1,'brasa',.4],[7,'play','cap5',1,'palavra',-.4],[7.2,'play','cap5',1,'portao',0]]}
R['beira']={'secs':8,'ops':q+[[.5,'play','lugar4',1,'c5gole',.2],[4.5,'play','cap5',.8,'dadoAgua',.1],[6,'play','door']]}
R['esc']={'secs':20,'ops':[[0,'vol',1,1,1],[0,'ambient',{'chapter':4,'size':.8}],[.5,'esc','mudo',15],[4,'play','voz',1,'longe'],[5,'play','lugar4',1,'escPasso',.2],[5.6,'play','lugar4',1,'escPasso',.2]]}
json.dump(R,open('reg.json','w'))
