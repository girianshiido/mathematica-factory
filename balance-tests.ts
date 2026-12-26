import assert from 'node:assert/strict';
import {foundries,foundryIndex} from './src/foundries';
import {industrialOrders} from './src/industrial';
import {growthOrders} from './src/growth';
import {ProductionTest} from './src/production';
import {reserveQuotas,hasReserve} from './src/engineering';
import {legacyIndustry,balanceVersion} from './src/industrial-balance';
import {timingCurrent} from './src/timing';
import {foundryPlant} from './build-foundries';
import {growthPlant} from './build-growth';
import {testPlant} from './build-industrial';
import {makeBackup,parseBackup} from './src/backups';
import {revisionKey} from './src/revisions';
import {currentRecordOf} from './src/scoring';
import {costOf} from './src/plans';
import {type Mission,type Cell} from './src/game';

const missions=[...foundries.flat(),...industrialOrders,...growthOrders];
const test=(cells:Cell[],m:Mission,offset=0)=>{
  const t=new ProductionTest(cells,m,false,offset);while(!t.done)t.step();return t;
};
export function runBalanceTests(){
  let changed=0;
  for(const m of missions){
    const q=m.industrial!.quotas,r=reserveQuotas(m),old=legacyIndustry(m).industrial!.quotas;
    if(m.industrial!.balanceVersion)changed++;
    assert(q.every((n,i)=>n>=old[i]&&n<=60&&r[i]>=n&&r[i]<=60),m.name);
    assert(r.some((n,i)=>n>q[i]),m.name);
  }
  assert(changed>=50);
  for(const world of [...foundries,growthOrders])for(let i=1;i<world.length;i++)assert(world[i-1].industrial!.quotas.every((n,j)=>world[i].industrial!.quotas[j]>=n));
  const m=foundries[2][0],cells=foundryPlant(2,0).cells,old=test(cells,legacyIndustry(m)).record()!,fresh=test(cells,m).record()!;
  assert(!timingCurrent(old,m));assert(timingCurrent(fresh,m));assert.equal(fresh.balanceVersion,balanceVersion);
  const oldSave={cells,count:20,done:true,best:costOf(cells),plan:old.plan,production:old};
  assert.equal(currentRecordOf(oldSave,m),Infinity);
  const profile={name:'Prior demand',last:1,completed:1,active:foundryIndex(2,0),legacy:2,stars:3};
  const key=revisionKey(foundryIndex(2,0));
  const validate=(s:unknown)=>parseBackup(JSON.stringify(makeBackup(profile,[[key,JSON.stringify(s)]])));
  assert(validate(oldSave));
  const rec=structuredClone(old);
  rec.windows=rec.windows!.map(w=>w.map((n,i)=>Math.min(n,m.industrial!.previousQuotas![i])));
  rec.counts=rec.windows[0].map((_,i)=>rec.windows!.reduce((sum,w)=>sum+w[i],0));
  assert(validate({...oldSave,production:rec}));
  assert.throws(()=>validate({...oldSave,production:{...rec,balanceVersion}}));
  assert(validate({...oldSave,production:fresh}));
  console.log(changed+' updated industrial quotas, reserve targets, cumulative orders and previous-demand backup compatibility passed.');
}
export function verifyBalanceRange(start=0,end=61){
  for(let i=start;i<end;i++){
    const m=missions[i];
    const make=(r:boolean)=>i<40?foundryPlant(Math.floor(i/8),i%8,r):i<51?testPlant(i-40,r):growthPlant(i-51,r);
    const a=make(false),b=make(true),q=reserveQuotas(m),reserve={...m,industrial:{...m.industrial!,quotas:q}};
    const lows=(cells:Cell[],goal:Mission)=>{
      const min=q.map(()=>60);
      for(const offset of [0,180,360,540]){
        const t=test(cells,goal,offset);
        assert(t.qualified,goal.name+' at '+offset+' '+JSON.stringify(t.allWindows)+' quota '+goal.industrial!.quotas);
        for(const w of t.allWindows)for(let j=0;j<w.length;j++)min[j]=Math.min(min[j],w[j]);
      }
      return min;
    };
    assert(a.cost<=m.par,m.name+' '+a.cost+' > '+m.par);
    const al=lows(a.cells,m),bl=lows(b.cells,reserve);
    console.log(i,m.name,'base',a.cost,al.join('/'),'reserve',b.cost,bl.join('/'),'reserve direct',hasReserve(test(a.cells,m).record(),m));
  }
}
if(process.argv.includes('--balance')){runBalanceTests();verifyBalanceRange(Number(process.argv[3]??0),Number(process.argv[4]??61));}
