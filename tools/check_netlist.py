import re,sys
txt=open(sys.argv[1]).read()
pins={}; comp=None
for line in txt.split('\n'):
    m=re.match(r'^(\w+) \(',line)
    if m: comp=m.group(1); continue
    m=re.match(r'^- (pin\d+)\(([^)]*)\): NETS\(([^)]*)\)',line)
    if m and comp: pins[(comp,m.group(1))]=(m.group(2),m.group(3))
def net(c,p): return pins[(c,p)][1]
errs=[]
def eq(c,p,n):
    got=net(c,p)
    if got!=n: errs.append(f"{c}.{p} = {got}, attendu {n}")
mapA={1:('U31','pin1'),2:('U31','pin2'),3:('U31','pin3'),4:('U31','pin4'),5:('U31','pin5'),6:('U31','pin6'),7:('U31','pin7'),8:('U31','pin8'),9:('U32','pin1'),10:('U32','pin2'),11:('U32','pin3')}
mapB={1:('U31','pin28'),2:('U31','pin27'),3:('U31','pin26'),4:('U31','pin25'),5:('U31','pin24'),6:('U31','pin23'),7:('U31','pin22'),8:('U31','pin21'),9:('U32','pin28'),10:('U32','pin27'),11:('U32','pin26')}
for n in range(1,12):
    a,b=2*n-1,2*n
    for k in (a,b):
        eq(f'U{k}','pin1','V5'); eq(f'U{k}','pin6','PHASE')
        assert net(f'U{k}','pin3')==net(f'R{k}','pin1')
    eq(f'R{a}','pin2',net(*mapA[n])); eq(f'R{b}','pin2',net(*mapB[n]))
    # diode A: cathode->opto T1, anode->FPn ; diode B: anode->opto T1, cathode->FPn
    dA={pins[(f'D{a}',p)][0].split(',')[0]:pins[(f'D{a}',p)][1] for p in ('pin1','pin2')}
    dB={pins[(f'D{b}',p)][0].split(',')[0]:pins[(f'D{b}',p)][1] for p in ('pin1','pin2')}
    if dA.get('anode')!=f'FP{n}' or dA.get('cathode')!=net(f'U{a}','pin4'): errs.append(f'D{a} {dA}')
    if dB.get('cathode')!=f'FP{n}' or dB.get('anode')!=net(f'U{b}','pin4'): errs.append(f'D{b} {dB}')
    eq('J3',f'pin{n}',f'FP{n}')
eq('J3','pin12','PHASE')
for u in ('U31','U32'):
    eq(u,'pin9','V3V3'); eq(u,'pin10','GND'); eq(u,'pin18','V3V3'); eq(u,'pin12','I2C_SCL'); eq(u,'pin13','I2C_SDA'); eq(u,'pin16','GND'); eq(u,'pin17','GND')
eq('U31','pin15','GND'); eq('U32','pin15','V3V3')
eq('U30','pin18','V5'); eq('U30','pin28','V3V3'); eq('U30','pin6','I2C_SCL'); eq('U30','pin4','I2C_SDA')
for p in ('pin1','pin17','pin31'): eq('U30',p,'GND')
eq('J1','pin1','GND'); eq('J1','pin2','V5')
# pas de court-circuit entre domaines
nets={}
for (c,p),(nm,n) in pins.items(): nets.setdefault(n,[]).append(f'{c}.{p}')
print('composants:',len({c for c,_ in pins}),'nets:',len(nets))
print('PHASE:',len(nets['PHASE']),'pins  V5:',len(nets['V5']),' GND:',len(nets['GND']),' V3V3:',len(nets['V3V3']))
print('ERREURS:' if errs else 'OK : netlist conforme', *errs, sep='\n')
