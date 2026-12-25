import json;S=json.load(open('solos.json'));json.dump({k:S[k] for k in('contaSino','contaBraco_9','contaBraco_17','contaNada','contaCocho','contaCampo','c6campo')},open('sc.json','w'))
