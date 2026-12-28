import json,zlib,base64,glob
all={}
for f in sorted(glob.glob('/tmp/mf639-world-*.json')):
    all.update(json.load(open(f)))
assert len(all)==56
targets={}; proof={}; comp=sup=res=trade=area=old_area=0
for k,p in sorted(all.items(),key=lambda i:int(i[0])):
    t,o,r=p['targets'],p['old'],p['oldReserve']; c={}
    if t['compact']<o['compact']: c['compact']=t['compact']; comp+=1; area+=t['compact']; old_area+=o['compact']
    if t['sources']<o['sources']: c['sources']=t['sources']; sup+=1
    if t['reserve']!=r: c['reserve']=t['reserve']; res+=1
    if c: targets[k]=c
    tr=p['metrics']['compact']['sources']>t['sources'] and p['metrics']['supply']['compact']>t['compact'] and p['metrics']['compact']['compact']<=t['compact'] and p['metrics']['supply']['sources']<=t['sources']
    if tr: trade+=1
    roles=['nominal']+(['compact'] if 'compact' in c or tr else [])+(['supply'] if 'sources' in c or tr else [])+(['reserve'] if 'reserve' in c else [])
    layouts=[]; rolesmap={}
    for role in roles:
        l=p[role]
        if l not in layouts:layouts.append(l)
        rolesmap[role]=layouts.index(l)
    proof[k]={'plans':layouts,'roles':rolesmap,'tradeoff':tr}
print('targets',comp,sup,res,'tradeoffs',trade,'compact tiles',old_area,area)
open('src/foundry-distinction639.ts','w').write("""import type {Mission} from './game';
// Optional, independently commissioned engineering bounds. The player never
// receives the test-only witness layouts. No quota, score or research changes.
export type Distinction639={compact?:number;sources?:number;reserve?:number[]};
export const reference639:Readonly<Record<number,Distinction639>>="""+json.dumps(targets,separators=(',',':'))+""";
const cache=new WeakMap<Mission,Mission>(),targets=new WeakMap<Mission,Distinction639>(),prior=new WeakMap<Mission,Mission>();
export function calibrated639(i:number,m:Mission):Mission{
 const c=reference639[i];if(!c||!m.foundry||m.foundry.pilot)return m;
 let next=cache.get(m);
 if(!next){next={...m};cache.set(m,next);targets.set(next,c);prior.set(next,m);}
 return next;
}
export function calibration639(m:Mission){return targets.get(m);}
export function preDistinctionRegime(m:Mission){return prior.get(m)??m;}
""")
packed=base64.b64encode(zlib.compress(json.dumps(proof,separators=(',',':')).encode(),9)).decode()
open('distinction639-witnesses.ts','w').write("""// Test-only ordinary-machine layouts, independently replayed.
import {inflateSync} from 'node:zlib';
import type {pack} from './src/plans';
export type DistinctionRole='nominal'|'compact'|'supply'|'reserve';
type Proof={plans:ReturnType<typeof pack>[];roles:Partial<Record<DistinctionRole,number>>;tradeoff:boolean};
const packed=\n"""+' +\n'.join(repr(packed[i:i+10000]) for i in range(0,len(packed),10000))+""";
export const distinction639Witnesses:Record<number,Proof>=JSON.parse(inflateSync(Buffer.from(packed,'base64')).toString('utf8'));
""")
