import json,spec
FL={'studio','part'}
o={}
for i,(h,fn,k,*r) in spec.V.items():
    bg=k.get('bg') if fn in FL else None
    if fn=='studio' and not bg: bg='#1668B8'
    if fn=='part' and not bg: bg='#1668B8'
    o[i]=dict(h=h,bg=bg,fade=fn=='part',dark=bool(k.get('sky_') in('night','storm')),t=k.get('tx'),map=fn=='desk' and k.get('sheet',True))
json.dump(o,open('/root/bl/hooks.json','w'))
