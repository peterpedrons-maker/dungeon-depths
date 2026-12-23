import json,sys
u=json.load(open('usos.json'))
for n in map(int,sys.argv[1].split(',')):
    print('=====',n,'erro/saida:',repr(u[n][5][1][:int(sys.argv[3])]) if len(sys.argv)>3 else '')
    c=u[n][4].get('command',''); print(c if len(sys.argv)<3 or sys.argv[2]=='0' else c[:int(sys.argv[2])])
