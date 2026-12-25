import {writeFileSync} from 'node:fs';
import {Factory,sandbox,catalog,key,type Node} from './src/game';
import {optimizedWitnesses} from './optimization-witnesses';
import {unpack} from './src/plans';
const hints:Record<string,[string,string]>={};
for(const [id,tiles] of Object.entries(optimizedWitnesses)){
  const sim=new Factory(unpack(tiles),sandbox,()=>{});
  const names=new Map<string,string>(),sources:string[]=[],steps:string[]=[],lasts:string[]=[],uses=new Map<string,number>();
  const trace=(n:Node,out=n.dir):string=>{
    if(n.id==='cross'||n.id==='belt'||n.id==='split'){
      const d=n.id==='cross'?(out+2)%4:n.inlets[0];
      const p=sim.inletSource(n,d);if(!p)throw Error('Missing link '+id);return trace(p,(d+2)%4);
    }
    const k=key(n.x,n.y);
    const prev=names.get(k);if(prev){uses.set(prev,(uses.get(prev)??1)+1);return prev;}
    if(n.id==='src'){const name='S'+(sources.length+1);sources.push(name+' = '+n.res);names.set(k,name);return name;}
    const args=n.inlets.map(d=>{const p=sim.inletSource(n,d);if(!p)throw Error('Missing port '+id);return trace(p,(d+2)%4);});
    const label='T'+(steps.length+1),operation=n.id==='program'?'Program ['+n.program!.map(p=>catalog[p][0]).join(' → ')+']':catalog[n.id][0];
    steps.push(label+' = '+operation+'('+args.join(', ')+')');lasts.push(operation);names.set(k,label);return label;
  };
  const hubs=[...sim.nodes.values()].filter(n=>n.id==='hub').sort((a,b)=>(a.lane??0)-(b.lane??0));
  const exports=hubs.map((h,i)=>{const d=h.inlets[0];return 'D'+(i+1)+' ← '+trace(sim.inletSource(h,d)!,(d+2)%4);});
  const shared=[...uses].filter(([_,n])=>n>1).map(([v])=>v);
  const lead=shared.length&&hubs.length>1?'Look for a common intermediate stream across the shipments. Split it before the distinct finishing operations.':
    lasts.length?'For a compact construction, try finishing with '+lasts.at(-1)+'. Work backward from the target.':'The raw source itself can satisfy the condition.';
  const route='Sources: '+sources.join('; ')+'. '+(steps.length?steps.join('; ')+'. ':'')+'Deliver '+exports.join('; ')+'. '+(shared.length?'Use Splitters to supply each repeated named stream: '+shared.join(', ')+'.':'Use separate sources as named.');
  hints[id]=[lead,route];
}
writeFileSync('src/optimization-hints.ts','// Generated from the physical, certified reference circuits.\nexport const optimizedHints:Record<string,[string,string]>='+JSON.stringify(hints)+';\n');
console.log(Object.keys(hints).length+' optimized two-tier hints');
