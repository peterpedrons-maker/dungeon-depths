import re,sys,html
for f in sys.argv[1:]:
    h=open(f,errors='ignore').read()
    ti=re.search(r'<title>(.*?)</title>',h,re.S); au=re.search(r"field-name-author-submitter.*?>([^<>]{2,60})</a>",h,re.S)
    lic=re.findall(r"class='license-name'>(.*?)<",h) or re.findall(r'license-name[^>]*>(.*?)<',h)
    body=re.search(r'field-name-body.*?property="content:encoded">(.*?)</div>',h,re.S)
    fs=re.findall(r'href="(https://opengameart.org/sites/default/files/[^"]+)"[^>]*>([^<]*)</a>([^<]*(?:<[^>]*>[^<]*){0,3})',h)
    print('##',f.split('/')[-1],'|',html.unescape(ti.group(1).strip()) if ti else '','|',au.group(1) if au else '','|',lic)
    if body: print('   ',html.unescape(re.sub(r'<[^>]+>',' ',body.group(1)))[:420].replace('\n',' '))
    seen=set()
    for u,n,x in fs:
        if u in seen or re.search(r'\.(png|jpg|gif)$',u): continue
        seen.add(u); print('    ->',u.split('/files/')[1],re.sub(r'<[^>]+>|\s+',' ',x)[:40])
