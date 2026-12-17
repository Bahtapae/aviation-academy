"""Number checks for the Section 6 videos: a number may show on screen only once the voice has said it.
usage: python3 scanwx.py            (scripts: chips, number labels, boards, report reveals)
       python3 scanwx.py --flat MP4...  (rendered files: stretches of 4 s or more with a nearly blank 3D view)
Known false hits: cue strings on boards ('@t6>...-0.3'), numbers spoken another way ("midnight Zulu", "15 Zulu" for 1500Z),
and flight levels said in feet (FL055 = "5,500 feet"). Read each hit; do not treat this as pass/fail."""
import os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TOK = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'wxtok.mjs')
if '--flat' in sys.argv:
    sys.argv = [sys.argv[0]] + [a for a in sys.argv[1:] if a != '--flat']
    import subprocess,sys,numpy as np
    # report stretches of near-blank picture (low detail) of 4 s or more, sampled at 2 fps on the 3D area
    for f in sys.argv[1:]:
        w,h=192,108
        raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'fps=2,scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True).stdout
        fr=np.frombuffer(raw,np.uint8).reshape(-1,h,w).astype(float)
        sd=[x[:70].std() for x in fr]   # top 65% (the 3D view; the report strip is below)
        runs=[];st=None
        for i,s in enumerate(sd+[99]):
            if s<9 and st is None: st=i
            if s>=9 and st is not None:
                if i-st>=8: runs.append((st/2,i/2,round(min(sd[st:i]),1)))
                st=None
        print(f.split('/')[-1], 'flat:', runs if runs else 'none')
    sys.exit(0)

print('== chips, number labels and boards')
import json,re,glob,sys
def said(t): return re.sub(r'\{([^|{}]*)\|([^{}]*)\}', r'\1 \2', t)
for f in sorted(glob.glob('0*/v*/video.json')):
    j=json.load(open(f))
    for i,sh in enumerate(j['shots']):
        txt=' '.join(said(l['text']) for l in sh['lines'])
        norm=txt.replace(',','')
        c=sh.get('cfg',{})
        strs=[]
        for ch in c.get('chip',[]) or []: strs.append(('chip',ch[2]))
        for n in c.get('num',[]) or []: strs.append(('num',n[2]))
        b=c.get('board') or (c if sh.get('demo')=='board' else None)
        if sh.get('demo')=='board':
            for it in c.get('items',[]):
                for k in ('h','b','num','t','title','sub'):
                    if isinstance(it.get(k),str): strs.append(('board.'+k,it[k]))
            for k in ('title','sub','h'):
                if isinstance(c.get(k),str): strs.append(('board.'+k,c[k]))
        for kind,s in strs:
            for d in re.findall(r'\d[\d,./]*',s):
                dd=d.replace(',','').rstrip('.')
                if dd not in norm and not (dd=='6' and 'ACS' in s):
                    print(f"{j['id']} shot{i+1} {kind}: {s!r} -> '{d}' not said")


print('== report reveals')
import json,glob,re,subprocess,sys
def said(t): return re.sub(r'\{([^|{}]*)\|([^{}]*)\}', r'\1 \2', t)
W={'zero':0,'one':1,'two':2,'three':3,'four':4,'five':5,'six':6,'seven':7,'eight':8,'nine':9,'ten':10,'half':'1/2','quarter':'1/4','calm':'00000','midnight':'0000'}
def nums(txt):
    t=txt.replace(',','').lower()
    out=set(re.findall(r'\d+(?:\.\d+)?',t))
    for w,v in W.items():
        if re.search(r'\b'+w+r'\b',t): out.add(str(v))
    # "17 53" -> 1753 ; "three two zero" -> 320
    toks=re.findall(r'\d+|\b(?:zero|one|two|three|four|five|six|seven|eight|nine)\b',t)
    dig=[str(W[x]) if x in W else x for x in toks]
    for i in range(len(dig)):
        for j in range(i+2,min(i+5,len(dig))+1): out.add(''.join(dig[i:j]))
    return out
def forms(v):
    f=[]
    for m in re.finditer(r'(?:FEW|SCT|BKN|OVC|VV)(\d{3})',v): f.append([str(int(m.group(1))*100),str(int(m.group(1)))])
    m=re.match(r'^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$',v)
    if m:
        if m.group(1)=='000' and m.group(2)=='00': return [['00000']]
        if m.group(1)!='VRB': f.append([str(int(m.group(1))),m.group(1)])
        f.append([str(int(m.group(2)))])
        if m.group(3): f.append([str(int(m.group(3)))])
        return f
    m=re.match(r'^(M?\d{2})/(M?\d{2})$',v)
    if m: return [[str(int(m.group(1).replace('M','')))],[str(int(m.group(2).replace('M','')))]]
    m=re.match(r'^P?(\d+)SM$',v)
    if m: return [[m.group(1)]]
    m=re.match(r'^M?(\d)/(\d)SM$',v)
    if m: return [[m.group(1)+'/'+m.group(2),'1/2' if v.endswith('1/2SM') else 'x']]
    m=re.match(r'^(\d{2})(\d{2})(\d{2})Z$',v)
    if m: return [[str(int(m.group(1)))],[m.group(2)+m.group(3),str(int(m.group(2)))]]
    m=re.match(r'^A(\d{4})$',v)
    if m: return [[m.group(1)[:2]+'.'+m.group(1)[2:],m.group(1)]]
    m=re.match(r'^FM(\d{2})(\d{2})(\d{2})$',v)
    if m: return [[str(int(m.group(2))),m.group(2)+m.group(3)]]
    if f: return f
    d=re.findall(r'\d+',v)
    return [[x,str(int(x))] for x in d]
reps=set(); data=[]
for f in sorted(glob.glob('0*/v*/video.json')):
    j=json.load(open(f)); cum=''
    for i,sh in enumerate(j['shots']):
        cum+=' '+' '.join(said(l['text']) for l in sh['lines'])
        c=sh.get('cfg',{}) or {}
        for r in c.get('reveal',[]) or []:
            rid=r[1].split('#')[0]; reps.add(rid); data.append((j['id'],i+1,r[1],cum))
tok={}
for rid in sorted(reps):
    out=subprocess.run(['node',TOK,rid],capture_output=True,text=True).stdout.strip()
    for part in out.split()[2:]:
        if '=' in part: k,v=part.split('=',1); tok[rid+'#'+k]=v
seen=set()
for vid,n,key,cum in data:
    rid,k=key.split('#',1)
    if k in ('type','station'): continue
    vals=[tok[key]] if key in tok else [tv for tk,tv in tok.items() if tk.startswith(key+'.')]
    if not vals: print(vid,n,key,'?? no token'); continue
    S=nums(cum)
    for v in vals:
        for alts in forms(v):
            if not any(a in S for a in alts):
                s=f'{vid} {key}={v} needs one of {alts}'
                if s not in seen: seen.add(s); print(f'{vid} shot{n} {key}={v} -> none of {alts} said so far')
