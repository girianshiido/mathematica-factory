// Offline only: generate physical reference candidates without exposing
// solution locations, recipes or technology-specific objectives in the game.
import {type Wire,type Link,wire} from './wiring';
import {type Cell} from './src/game';
import {constantModes,dualModes,pipelineModes,processorProblem} from './src/processors';
import {compactGraph} from './compact';
export type TechVariant='constant'|'dual'|'pipeline'|'combined';
export function technologyRoots(roots:Wire[],d:number,tech?:TechVariant){
  if(!tech)return roots;
  const done=new Map<Wire,Wire>();
  const visit=(w:Wire):Wire=>{
    if(done.has(w))return done.get(w)!;
    const args=w.args.map(visit);
    let next:Wire={...w,args};
    if(tech==='constant'||tech==='combined'){
      const mode=constantModes.findIndex(m=>m.op===w.id);
      if(mode>=0&&w.args.length===2){
        for(const i of [1,0]){
          const r=w.args[i],candidate={id:'constant',mode,res:r.res,flip:i===0};
          // Fold only literal resources; preserve noncommutative operand order.
          if(r.id==='src'&&!processorProblem(candidate,d)){
            next={...candidate,args:[args[1-i]]};break;
          }
        }
      }
    }
    if((tech==='pipeline'||tech==='combined')&&next.id===w.id){
      const mode=pipelineModes.findIndex(m=>m.op===w.id&&m.domain<=d);
      if(mode>=0)next={...next,id:'pipeline',mode};
    }
    done.set(w,next);return next;
  };
  return roots.map(visit);
}
// Fuse two computations with the same physical input(s), then remove any
// now-redundant splitters. Every outlet is routed independently.
export function dualLayout(roots:Wire[],hubs:Cell[],d:number){
  return compactGraph(()=>{
    let edges:Link[]=[];let cells=wire(roots,hubs,true,false,edges);
    const incoming=(c:Cell)=>edges.filter(e=>e.dest===c).sort((a,b)=>(a.top?0:1)-(b.top?0:1));
    const outgoing=(c:Cell)=>edges.filter(e=>e.source===c);
    const origin=(edge:Link):Cell=>{
      let c=edge.source;
      while(c.id==='split'){const e=incoming(c)[0];if(!e)break;c=e.source;}
      return c;
    };
    for(let mode=0;mode<dualModes.length;mode++){
      const m=dualModes[mode];if(m.domain>d)continue;
      for(const a of cells.filter(c=>c.id===m.ops[0])){
        const inA=incoming(a);if(inA.length!==m.arity)continue;
        const b=cells.find(c=>c.id===m.ops[1]&&c!==a&&incoming(c).length===m.arity&&incoming(c).every((e,j)=>origin(e)===origin(inA[j])));
        if(!b)continue;
        a.id='dual';a.mode=mode;a.program=undefined;a.flip=false;
        if(m.arity===1){inA[0].top=false;inA[0].inlet=2;}
        for(const e of outgoing(b)){e.source=a;e.side=2;}
        edges=edges.filter(e=>e.dest!==b);
        cells=cells.filter(c=>c!==b);
      }
    }
    let change=true;
    while(change){
      change=false;
      for(const c of cells.filter(c=>c.id==='split')){
        const before=incoming(c)[0],after=outgoing(c);
        if(!before||after.length>1)continue;
        if(after.length===1){after[0].source=before.source;after[0].side=before.side;}
        edges=edges.filter(e=>e.dest!==c&&e.source!==c);
        cells=cells.filter(x=>x!==c);change=true;
      }
    }
    return {cells,edges};
  });
}
