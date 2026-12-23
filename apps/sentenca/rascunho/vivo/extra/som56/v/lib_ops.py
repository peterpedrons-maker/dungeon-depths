import json
def le(f):
    L=json.load(open(f))['log']; amb=[[max(0,t),'ambient',{'fontes':None,'quarto':None,**a}] for t,a in L['amb']]
    return L,amb,[o for o in L['ops'] if o[1]!='esc?'],[o[0] for o in L['ops'] if o[1]=='esc?']
