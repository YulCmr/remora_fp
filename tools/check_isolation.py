import json,math,re,sys
cj=json.load(open(sys.argv[1]))
src={x['source_component_id']:x['name'] for x in cj if x['type']=='source_component'}
comp={x['pcb_component_id']:src.get(x['source_component_id']) for x in cj if x['type']=='pcb_component'}
# net name per pcb_port via netlist (readable)
pins={}; c=None
for line in open(sys.argv[2]):
    m=re.match(r'^(\w+) \(',line)
    if m: c=m.group(1); continue
    m=re.match(r'^- (pin\d+)\(([^)]*)\): NETS\(([^)]*)\)',line)
    if m: pins[(c,m.group(1))]=m.group(3)
sp={x['source_port_id']:x for x in cj if x['type']=='source_port'}
pp={x['pcb_port_id']:(comp.get(x['pcb_component_id']),sp[x['source_port_id']]) for x in cj if x['type']=='pcb_port'}
def portnet(pid):
    c,s=pp[pid]; 
    for h in s.get('port_hints',[])+[s['name']]:
        if (c,h) in pins: return pins[(c,h)]
    return None
def is_hv(net):
    return net is not None and (net=='PHASE' or re.fullmatch(r'FP\d+',net) or re.fullmatch(r'U\d+_T1',net) or net.endswith('_T1'))
# objects: (kind, layerset, geometry, net)
objs=[]
for x in cj:
    if x['type']=='pcb_smtpad' and x.get('pcb_port_id'):
        n=portnet(x['pcb_port_id']); 
        objs.append(('pad',{x['layer']},('rect',x['x'],x['y'],x['width'],x['height']),n,comp.get(x['pcb_component_id'])))
    if x['type']=='pcb_plated_hole' and x.get('pcb_port_id'):
        n=portnet(x['pcb_port_id']); d=x.get('outer_diameter') or max(x.get('outer_width',0),x.get('outer_height',0))
        objs.append(('pad',{'top','bottom'},('circ',x['x'],x['y'],d/2),n,comp.get(x['pcb_component_id'])))
# trace nets: by connectivity of endpoints -> use pcb_port_ids if present else nearest pad
ports_pos={x['pcb_port_id']:(x['x'],x['y']) for x in cj if x['type']=='pcb_port'}
for x in cj:
    if x['type']!='pcb_trace': continue
    rt=x['route']; n=None
    for p in rt:
        for k in ('start_pcb_port_id','end_pcb_port_id'):
            if p.get(k): n=n or portnet(p[k])
    if n is None:
        # nearest port to first point
        p0=rt[0]; best=min(ports_pos,key=lambda k:(ports_pos[k][0]-p0['x'])**2+(ports_pos[k][1]-p0['y'])**2); n=portnet(best)
    for a,b in zip(rt,rt[1:]):
        if a.get('route_type')=='wire' and b.get('route_type')=='wire' and a.get('layer')==b.get('layer'):
            objs.append(('seg',{a['layer']},('seg',a['x'],a['y'],b['x'],b['y'],a.get('width',0.3)/2),n,x['pcb_trace_id']))
        pass
tnet={}
for o in objs:
    if o[0]=='seg': tnet[o[4]]=o[3]
for x in cj:
    if x['type']=='pcb_via':
        objs.append(('via',{'top','bottom'},('circ',x['x'],x['y'],x['outer_diameter']/2),tnet.get(x['pcb_trace_id']),'via'))
def pts(g):
    if g[0]=='seg':
        _,x1,y1,x2,y2,r=g; L=math.hypot(x2-x1,y2-y1); k=max(1,int(L/0.1))
        return [(x1+(x2-x1)*i/k,y1+(y2-y1)*i/k,r) for i in range(k+1)]
    if g[0]=='circ': return [(g[1],g[2],g[3])]
    _,x,y,w,h=g
    return [(x+dx,y+dy,0) for dx in [-w/2+i*w/6 for i in range(7)] for dy in [-h/2+j*h/6 for j in range(7)]]
hv=[o for o in objs if is_hv(o[3])]; lv=[o for o in objs if o[3] and not is_hv(o[3])]
best=(9,None)
hvp=[(o,p) for o in hv for p in pts(o[2])]
lvp=[(o,p) for o in lv for p in pts(o[2])]
import collections
grid=collections.defaultdict(list)
for o,p in lvp: grid[(int(p[0]//2),int(p[1]//2))].append((o,p))
res=[]
for o,p in hvp:
    gx,gy=int(p[0]//2),int(p[1]//2)
    for dx in range(-4,5):
        for dy in range(-4,5):
            for o2,q in grid[(gx+dx,gy+dy)]:
                if not (o[1]&o2[1]): continue
                d=math.hypot(p[0]-q[0],p[1]-q[1])-p[2]-q[2]
                res.append((d,o[3],o[4],o2[3],o2[4],round(p[0],2),round(p[1],2),sorted(o[1]&o2[1])))
res.sort()
seen=set(); out=[]
for r in res:
    key=(r[2],r[4])
    if key in seen: continue
    seen.add(key); out.append(r)
    if len(out)>=12: break
SEUIL=float(sys.argv[3]) if len(sys.argv)>3 else 5.0
print("Distances mini HV (230 V) <-> BT (même couche), approx :")
for r in out[:6]: print(f"  {r[0]:.2f} mm  {r[1]}[{r[2]}]  <->  {r[3]}[{r[4]}]  @({r[5]},{r[6]}) {r[7]}")
mini=out[0][0] if out else 99
if mini>=SEUIL: print(f"OK : isolement mini {mini:.2f} mm >= {SEUIL} mm")
else: print(f"ECHEC : isolement mini {mini:.2f} mm < {SEUIL} mm"); sys.exit(1)
