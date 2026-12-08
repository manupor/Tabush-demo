import json,re,html,unicodedata,sys
src=json.load(open('/tmp/pagesfull.json'))
order=['dermatologia-clinica','dermatologia-estetica','unidad-de-cancer-de-piel-2','cirugia-plastica','clinica-de-acne-y-rosacea','clinica-capilar','clinica-de-unas','contorno-corporal','depilacion-laser-de-alta-precision','skin-care']
d={p['slug']:p for p in src}
def txt(s): return re.sub(r'\s+',' ',re.sub('<[^>]+>',' ',html.unescape(s))).strip()
def norm(s): return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKD',s.lower()).encode('ascii','ignore').decode())
out=[]
for slug in order:
    c=d[slug]['content']['rendered']
    toks=[]
    for m in re.finditer(r'<(h[1-6])[^>]*>(.*?)</\1>|<p[^>]*>(.*?)</p>|<img[^>]*src="([^"]+)"|<li[^>]*>(.*?)</li>',c,re.S):
        if m.group(1): toks.append(('H'+m.group(1)[1],txt(m.group(2))))
        elif m.group(3) is not None: toks.append(('P',m.group(3)))
        elif m.group(4): toks.append(('IMG',html.unescape(m.group(4)).split('?')[0].replace('https://i0.wp.com/','https://')))
        elif m.group(5) is not None: toks.append(('LI',txt(m.group(5))))
    page={'slug':slug,'title':None,'intro':[],'items':[],'imgs':[],'raw':[]}
    cur=None;mode=None
    for k,v in toks:
        if k=='IMG': page['imgs'].append(v); 
        if k=='H1' and not page['title']: page['title']=v; continue
        if k=='H2':
            cur={'name':v,'problema':'','procedimiento':'','puede':[],'nopuede':[],'resultados':'','extra':[]}; page['items'].append(cur); mode=None; continue
        if k=='P':
            t=txt(v)
            if not t: continue
            if cur is None: page['intro'].append(t); continue
            sm=re.match(r'<(strong|b)[^>]*>(.*?)</\1>(.*)',v.strip(),re.S)
            lab=norm(txt(sm.group(2))) if sm else ''
            body=txt(sm.group(3)) if sm else t
            if 'problema' in lab or norm(t).startswith('queeselproblema'): cur['problema']=body or re.sub(r'^¿Qué es el problema a tratar\?','',t).strip()
            elif lab.startswith('procedimiento') or norm(t).startswith('procedimiento'): cur['procedimiento']=body if sm else re.sub(r'^Procedimiento','',t).strip()
            elif lab.startswith('resultado') or norm(t).startswith('resultado'): cur['resultados']=body if sm else re.sub(r'^Resultados?','',t).strip()
            elif 'nopuede' in norm(t): mode='nopuede'
            elif 'puede' in norm(t) and len(t)<40: mode='puede'
            else: cur['extra'].append(t)
        if k=='LI' and cur is not None and mode: cur[mode].append(v)
        if k in('H3','H4','H5','H6'): page['raw'].append((k,v))
    # match images to items
    pool=list(dict.fromkeys(page['imgs']))
    for it in page['items']:
        n=norm(it['name']); best=None;bs=0
        for u in pool:
            f=norm(u.rsplit('/',1)[1].rsplit('.',1)[0])
            s=len(set([n[i:i+4] for i in range(len(n)-3)])&set([f[i:i+4] for i in range(len(f)-3)]))
            if s>bs: bs,best=s,u
        it['img']=best if bs>=3 else None
    out.append(page)
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
for p in out:
    print('==',p['slug'],'|',p['title'],'| intro',len(p['intro']),'| items',len(p['items']),'| imgs',len(set(p['imgs'])),'| raw',p['raw'][:4])
    for it in p['items']: print('   ',it['name'][:50],'|',bool(it['problema']),bool(it['procedimiento']),len(it['puede']),len(it['nopuede']),bool(it['resultados']),len(it['extra']),'|',(it['img'] or 'NOIMG').rsplit('/',1)[-1])
