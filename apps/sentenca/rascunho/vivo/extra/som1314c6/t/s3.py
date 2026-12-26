from lib import *
q=lambda a,**k:dict(a,quarto=dict(a['quarto'],**k))
for n in(4,7,11): solo(f'p13_{n}',q(a13,passos=n),[6,'steps','stone',4,.55],secs=11)
for n in(2.5,4): solo(f'p14_{n}',q(a14,passos=n),[6,'steps','stone',4,.55],secs=11)
solo('ar13',q(a13,windTone=.008),secs=26,dry=False);solo('ar13b',a13,secs=26,dry=False);solo('ar14',a14,secs=26,dry=False);solo('ar12',a12,secs=26,dry=False)
json.dump(S,open('s3.json','w'))
