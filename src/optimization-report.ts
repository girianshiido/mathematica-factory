import {calculateConstant,calculatePipeline} from './processors';
import {Factory,catalog,key,type Cell,type Mission,type Node} from './game';
import {op,source,str,eq,type V} from './math';
import {costOf} from './plans';
type Edge={from:string;to:string;port:number};
type Channel={n:Node;d:number;in:Edge[];out:Edge[]};
export type Repeated={value:V;cells:Cell[]};
const pure=new Set(['add','sub','mul','quo','mod','div','inv','sq','cube','conj','abs','arg','re','im','diff','comp','row','mat','trans','det','tr','exp','integrate','origin']);
const transport=new Set(['belt','cross','split','tunnelIn','tunnelOut','buffer','delay','distributor','overflow']);
const free=new Set(['belt','cross','hub','feed','tunnelIn','tunnelOut']);
export function analyzeOptimization(cells:Cell[],mission:Mission){
  const sim=new Factory(cells,mission,()=>{});
  const channels=new Map<string,Channel>();
  const channel=(n:Node,d:number)=>key(n.x,n.y)+(n.id==='cross'?':'+d:'');
  for(const n of sim.nodes.values())for(const d of n.id==='cross'?n.exits:[n.dir])channels.set(channel(n,d),{n,d,in:[],out:[]});
  for(const [from,ch] of channels){
    const n=ch.n;
    for(const d of n.id==='cross'?[ch.d]:n.exits){
      const t=sim.outlet(n,d),port=(d+2)%4;
      if(!t||t.id==='src'||t.id==='feed'||!t.inlets.includes(port)||t.id==='tunnelOut'&&sim.inletSource(t,port)!==n)continue;
      const to=channel(t,d),next=channels.get(to);if(!next)continue;
      const edge={from,to,port};ch.out.push(edge);next.in.push(edge);
    }
  }
  const connected=new Set<string>(),queue=[...channels].filter(([_,c])=>c.n.id==='hub').map(([k])=>k);
  // Traverse potential connections backward from all depots, preserving
  // separate crossing channels. A switch/control path counts as connected.
  for(let i=0;i<queue.length;i++){
    const k=queue[i];if(connected.has(k))continue;connected.add(k);
    for(const e of channels.get(k)!.in)if(!connected.has(e.from))queue.push(e.from);
  }
  const disconnected=cells.filter(c=>!free.has(c.id)&&!connected.has(key(c.x,c.y)));
  const constant=!mission.logistics&&!mission.task&&!mission.stream&&!mission.cycle&&!mission.lanes?.some(l=>l.stream||l.cycle);
  const repetitions:Repeated[]=[];
  if(constant){
    // Topological propagation of exact static values. Anything cyclic,
    // input-dependent, stateful or with unknown inputs is deliberately
    // left unclassified (never assume a transient value is a constant).
    const indegree=new Map([...channels].map(([k,c])=>[k,c.in.length]));
    const work=[...indegree].filter(([_,v])=>v===0).map(([k])=>k),values=new Map<string,V>();
    const groups=new Map<string,Repeated>();
    for(let i=0;i<work.length;i++){
      const k=work[i],c=channels.get(k)!,n=c.n;
      const args=c.in.slice().sort((a,b)=>n.inlets.indexOf(a.port)-n.inlets.indexOf(b.port)).map(e=>values.get(e.from));
      let v:V|undefined;
      try{
        if(n.id==='src')v=source(n.res!);
        else if(args.length&&args.every(a=>a)){
          if(transport.has(n.id)&&args.length===1)v=args[0];
          else if(['merger','priorityMerger'].includes(n.id)&&args.every(a=>eq(a!,args[0]!)))v=args[0];
          else if(n.id==='constant'&&args.length===1)v=calculateConstant(n,args[0]!);
          else if(n.id==='pipeline'&&(args.length===1||args.length===2))v=calculatePipeline(n,args[0]!,args[1]);
          else if(n.id==='program'&&args.length===1&&n.program?.length&&n.program.every(p=>pure.has(p)))v=n.program.reduce((x,p)=>op(p,x),args[0]!);
          else if(pure.has(n.id)&&args.length===catalog[n.id][2])v=op(n.id,args[0]!,args[1]);
        }
      }catch{}
      if(v){
        values.set(k,v);
        if(connected.has(k)&&(n.id==='src'||pure.has(n.id)||n.id==='program'||n.id==='constant'||n.id==='pipeline')){
          const h=v.k+':'+v.v.map(([a,b])=>a+'/'+b).join(',');
          const group=groups.get(h)??{value:v,cells:[]};group.cells.push(n);groups.set(h,group);
        }
      }
      for(const e of c.out){const d=indegree.get(e.to)!-1;indegree.set(e.to,d);if(d===0)work.push(e.to);}
    }
    repetitions.push(...[...groups.values()].filter(g=>g.cells.length>1).sort((a,b)=>b.cells.length-a.cells.length||str(a.value).localeCompare(str(b.value))));
  }
  return {machines:costOf(cells),sources:cells.filter(c=>c.id==='src').length,logistics:cells.filter(c=>!free.has(c.id)&&!pure.has(c.id)&&!['src','program','dual','constant','pipeline'].includes(c.id)).length,
    belts:cells.filter(c=>['belt','cross','tunnelIn','tunnelOut'].includes(c.id)).length,disconnected,repetitions,constant};
}
