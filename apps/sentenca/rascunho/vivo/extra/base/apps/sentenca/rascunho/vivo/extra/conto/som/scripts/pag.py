import re,sys,html
for f in sys.argv[1:]:
    h=open(f,errors='ignore').read()
    t=re.search(r'<title>(.*?)</title>',h); lic=re.findall(r"license-name'?\"?>([^<]+)<",h)
    au=re.search(r'field-name-author-submitter.*?<a[^>]*>([^<]+)</a>',h,re.S)
    if not au: au=re.search(r'class="username"[^>]*>([^<]+)<',h)
    d=re.search(r'field-name-body.*?property="content:encoded">(.*?)</div>',h,re.S)
    fs=re.findall(r'href="(https://opengameart.org/sites/default/files/[^"]+)"[^>]*>([^<]*)<',h)
    fs=[(a,b) for a,b in fs if not re.search(r'\.(png|jpg|css|js|ico)',a)]
    print('##',f,'|',t and t[1],'|',lic,'|',au and au[1]); print('  ',re.sub('<[^>]+>',' ',html.unescape(d[1]))[:260].replace('\n',' ') if d else '')
    for a,b in dict(fs).items(): print('   ',a,b)
