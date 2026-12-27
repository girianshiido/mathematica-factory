import {writeFileSync} from 'node:fs';
import {activeMission} from './src/campaign5';
import {pilot6214} from './src/pilot6214';
import {pilot6214Witnesses} from './pilot6214-witnesses';
import {ProductionTest} from './src/production';
import {type Cell,type Mission,levels} from './src/game';
import {unpack,pack,costOf,type Tile} from './src/plans';
import {FlowDiagnostics} from './src/diagnostics';
const key=(c:Cell)=>c.x+','+c.y;
const math=(c:Cell)=>!['hub','belt','cross','src','split','merger','tunnelIn','tunnelOut'].includes(c.id);
const run=(c:Cell[],m:Mission,off=0)=>{const t=new ProductionTest(c,m,false,off);while(!t.done)t.step();return t.qualified;};
export type Extension={before:Tile[];after:Tile[];shared:number;added:number};
const result:Record<number,Extension>={};
for(const [i,m] of pilot6214){
 if(!m.foundry!.stage)continue;
 const old=activeMission(i-1,levels[i-1]),n=old.lanes!.length;
 if(n===m.lanes!.length)continue;
 for(const witness of [pilot6214Witnesses[i].base,pilot6214Witnesses[i].reserve]){
  const after=unpack(witness),t=new ProductionTest(after,m,true),diag=t.diagnostics!;
  const oldUp=new Set(Array.from({length:n},(_,j)=>Array.from(diag.upstream(j))).flat());
  const newUp=new Set(Array.from({length:m.lanes!.length-n},(_,j)=>Array.from(diag.upstream(n+j))).flat());
  const shared=after.filter(c=>math(c)&&oldUp.has(key(c))&&newUp.has(key(c))).length;
  if(!shared)continue;
  const before=after.filter(c=>oldUp.has(key(c)));
  if(before.filter(c=>c.id==='hub').length!==n||!run(before,old)||!run(before,old,37))continue;
  const delta=costOf(after)-costOf(before);
  const oldE=result[i];if(oldE&&oldE.added<=delta)continue;
  result[i]={before:pack(before),after:witness,shared,added:delta};
  console.log(i,m.name,'retain',before.length,'tiles; reused',shared,'mathematical machines;',delta,'new; predecessor cost',costOf(before),'par',old.par,'next',costOf(after));
 }
}
writeFileSync('/tmp/6214-extensions.json',JSON.stringify(result));
