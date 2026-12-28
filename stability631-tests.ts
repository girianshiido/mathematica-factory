import assert from 'node:assert/strict';
import {Factory,levels,labSlotIndex,type Cell,type Node} from './src/game';
import {activeMission,activeOrderKey} from './src/campaign5';
import {Certification,validationSuite} from './src/certification';
import {ProductionTest,commissionVersion} from './src/production';
import {weakestDiagnosticWindow} from './src/diagnostics';
import {customerScope} from './src/periodicity';
import {coreLoadWitnesses} from './load-trial-witnesses';
import {unpack} from './src/plans';
import {foundries} from './src/foundries';
import {makeBackup,parseBackup,serializeBackup} from './src/backups';

export function runStability631Tests(){
  const m=activeMission(labSlotIndex(40),levels[labSlotIndex(40)]);
  assert.equal(m.name,'Complement');
  function duplicate(n:number){
    const c:Cell[]=[];
    const put=(x:number,y:number,id:string,dir=0,res?:string,lane?:number)=>c.push({x,y,id,dir,res,lane});
    put(-1,0,'feed',0,undefined,0);put(0,0,'sub');put(0,-1,'mul',1);put(-1,-1,'src',0,'3');put(0,-2,'add',1);put(0,-3,'src',1,'3');put(-1,-2,'src',0,'2');
    put(1,0,'split');put(2,0,'belt');put(3,0,'merger');put(4,0,'hub',0,undefined,0);
    for(let y=1;y<=n;y++){put(1,y,'belt',y===n?0:1);put(3,y,'belt',3);}
    put(2,n,'belt');return c;
  }
  for(const length of [80,100,300])for(const cadence of [1,2,3]){
    const cert=new Certification(duplicate(length),m,cadence,5);
    while(!cert.complete&&!cert.issue)cert.step();
    assert(!cert.complete&&cert.issue?.reason.startsWith('Extra shipment'),JSON.stringify(cert.issue));
  }
  // An isolated counter never repeats, but cannot influence the depot.
  const floor=duplicate(80).filter(c=>c.y<=0&&!(c.x===1&&c.id==='split')&&!(c.x===3&&c.id==='merger'));
  floor.push({x:1,y:0,id:'belt',dir:0},{x:3,y:0,id:'belt',dir:0},{x:1000,y:0,id:'src',res:'1',dir:0},{x:1001,y:0,id:'counter',dir:0});
  const valid=new Certification(floor,m,3,5);while(!valid.complete&&!valid.issue)valid.step();assert(valid.complete,JSON.stringify(valid.issue));
  assert(customerScope(valid.factory).nodes.length<floor.length);
  const crossing=floor.filter(c=>c.x<1000).map(c=>c.x===2&&c.y===0?{...c,id:'cross'}:c);
  crossing.push({x:2,y:-1,id:'counter',dir:1},{x:2,y:-2,id:'src',dir:1,res:'1'},{x:2,y:1,id:'filter',dir:1,mode:0});
  const cf=new Factory(crossing,m,()=>{});
  const scope=customerScope(cf);assert.deepEqual([...scope.channels.get(cf.at(2,0)!)!],[0]);
  // All signed quadruplets, not merely the ternary boundary grid.
  const candidates=levels.filter(m=>m.task?.routing?.period===4&&m.task.domain?.length===11);
  assert(candidates.length);
  for(const level of candidates){
    const suite=validationSuite(level.task!,42),packets=new Set<string>();
    for(const rows of suite.scenarios)for(let i=0;i<rows.length;i+=4)packets.add(rows.slice(i,i+4).map(p=>p.join(',')).join(';'));
    assert.equal(packets.size,14641);
  }
  // Foundry VIII (integers): short-lived nominal quotas caused by a
  // tunnel layout whose merger phases drift relative to the test windows.
  const foundry=foundries[0][7],c=unpack(coreLoadWitnesses[31]);
  const f=new Factory(c,foundry,()=>{}),gone=new Set<Node>(),edits=new Map<Node,string>();
  for(const n of f.nodeList){
    if(gone.has(n)||edits.has(n)||n.id!=='belt'||n.inlets.length!==1||n.inlets[0]!==((n.dir+2)%4))continue;
    const a=[n];let cur=n;
    while(a.length<=12){const t=f.near(cur,n.dir);if(!t||t.id!=='belt'||t.dir!==n.dir||t.inlets.length!==1||gone.has(t)||edits.has(t))break;a.push(t);cur=t;}
    if(a.length>=3&&edits.size<760){edits.set(n,'tunnelIn');edits.set(cur,'tunnelOut');a.slice(1,-1).forEach(k=>gone.add(k));}
  }
  const cells=c.filter(t=>!gone.has(f.at(t.x,t.y)!)).map(t=>({...t,id:edits.get(f.at(t.x,t.y)!)??t.id}));
  const run=(revision:number,layout=cells,measure=false)=>{const t=new ProductionTest(layout,foundry,measure,0,false,true,revision);while(!t.done)t.step();return t;};
  const old=run(1),fresh=run(commissionVersion,cells,true);
  console.log('Foundry VIII regressions',c.length,cells.length,edits.size,old.qualified,fresh.qualified,old.windows.map(w=>w.slice(-3)),fresh.allWindows.map(w=>w.slice(-3)));
  assert(old.qualified&&!fresh.qualified,'The former short test accepted a later quota deficit');
  // The actual bad window is independently inspectable, not an average
  // of the healthy beginning and later transient shortfalls.
  const d=fresh.diagnostics!;
  assert.equal(d.windowCount,fresh.allWindows.length);
  for(const lane of [9,10,11]){
    const deliveries=fresh.allWindows.map(w=>w[lane]),worst=weakestDiagnosticWindow(deliveries,foundry.industrial!.quotas[lane]);
    const hub=fresh.factory.nodeList.find(n=>n.id==='hub'&&n.lane===lane)!;
    assert.equal(deliveries[0]>=foundry.industrial!.quotas[lane],true);
    assert(worst!==undefined,'This customer exhibits a late deficit');
    assert(worst>=3);assert.equal(d.windowAt(worst)!.metrics.get(hub.x+','+hub.y)!.sent,deliveries[worst]);
    assert.equal(d.windowAt(0)!.metrics.get(hub.x+','+hub.y)!.sent,deliveries[0]);
  }
  const rec=old.record()!;
  const save={cells,count:foundry.count,done:true,cleared:true,best:rec.plan.cost,plan:rec.plan,production:rec,commissionVersion:1};
  const profile={name:'Historical commissioning',last:1,completed:0,active:31,legacy:0,stars:0};
  assert(parseBackup(serializeBackup(makeBackup(profile,[[activeOrderKey(31),JSON.stringify(save)]]))));
  console.log('Late duplicate rejection, disconnected state, exhaustive quadruplets, industrial transient and historical backup passed.');
}
if(process.argv.includes('--stability631'))runStability631Tests();
