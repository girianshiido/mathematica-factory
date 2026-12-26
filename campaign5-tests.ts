import assert from 'node:assert/strict';
import {campaign5,campaign5Key,campaign5Floor,pilotIndex,pilots} from './src/campaign5';
import {campaign5Pars} from './src/campaign5-pars';
import {witnesses as w0} from './campaign5-witnesses-0';
import {witnesses as w1} from './campaign5-witnesses-1';
import {witnesses as w2} from './campaign5-witnesses-2';
import {witnesses as w3} from './campaign5-witnesses-3';
import {witnesses as w4} from './campaign5-witnesses-4';
import {verifyMath} from './build-campaign5';
import {unpack,costOf} from './src/plans';
import {ProductionTest} from './src/production';
import {engineeringGoals,reserveQuotas} from './src/engineering';
import {constructionLimit} from './src/floor';
import {levels} from './src/game';
import {revised,revisionKey,revisionFloor} from './src/revisions';
import {campaignScores,regrade} from './src/scoring';
import {makeBackup,parseBackup} from './src/backups';
import {rating,orderKey,progressOf} from './src/contracts';
import {buy,balance,hintsFor} from './src/hints';

export function runCampaign5HintTests(){
 for(const [i,m] of campaign5){
  if(i>=160)continue;
  const key=campaign5Key(i),earlier={[revisionKey(i)]:1};
  const first=buy(6,earlier,key,1);assert(first,m.name);
  assert.equal(balance(6,first),4);assert(!buy(6,first,key,1));
  const both=buy(6,first,key,2);assert(both,m.name);
  assert.equal(both[key],3);assert.equal(both[revisionKey(i)],1);
  assert.equal(balance(6,both),2);assert(!buy(6,both,key,2));
  assert(!buy(2,earlier,key,2));
  const advanced=buy(5,{},key,2);assert(advanced,m.name);
  assert.equal(balance(5,advanced),3);
  assert.equal(buy(5,advanced,key,1)?.[key],3);
  for(const lane of m.lanes??[m]){
   const [basic,method]=hintsFor(lane);
   assert(basic&&method&&basic!==method&&!/undefined|NaN/.test(basic+method),m.name);
  }
 }
 assert(!buy(6,{},'v5-order-9999',1));
 assert(!buy(6,{},'v5-order-04',1));
 assert(!buy(6,{},'v5-order-0',1));
 console.log('Both hint tiers, independent purchases and all depot hints verified for 98 campaign 5.0 orders.');
}

export function runCampaign5Tests(fixtures=false){
 runCampaign5HintTests();
 const witnesses={...w0,...w1,...w2,...w3,...w4};
 assert.equal([...campaign5.keys()].filter(i=>i<160).length,98);assert.equal(Object.keys(witnesses).length,98);
 let math=0,industrial=0;
 const certificates=new Map<number,ReturnType<ProductionTest['record']>>();
 for(const [i,m] of campaign5){
  if(i>=160)continue;
  const cells=unpack(witnesses[i]),g=campaign5Pars[i];
  assert.equal(m.par,g.machines);assert.equal(costOf(cells),g.machines);assert.equal(cells.length,g.compact);
  assert.equal(cells.filter(c=>c.id==='src').length,g.sources);
  assert(cells.length<=constructionLimit);assert.equal(new Set(cells.map(c=>c.x+','+c.y)).size,cells.length);
  assert.equal(campaign5Floor(m).length,m.lanes?.length??1);
  if(!m.foundry){assert.equal(verifyMath(m,cells),m.par);math++;continue;}
  assert.deepEqual(engineeringGoals(m),g);
  const t=new ProductionTest(cells,m);while(!t.done)t.step();
  assert(t.qualified,m.name+' '+m.industrial!.quotas);assert.equal(t.rejected,0);
  certificates.set(i,t.record());industrial++;
 }
 assert.equal(math,58);assert.equal(industrial,40);
 assert.equal(pilots.length,5);
 assert.equal(new Set(pilots.map(p=>JSON.stringify(p.map(m=>m.industrial!.quotas)))).size,5);
 for(const [d,world] of pilots.entries()){
  assert.equal(world.length,8);assert(world.some((m,j)=>j>0&&m.foundry!.previous===m.lanes!.length));
  for(const [j,m] of world.entries()){
   assert.equal(campaign5.get(pilotIndex(d,j)),m);
   const p=world[j-1],q=m.industrial!.quotas;assert(q.every(n=>[20,40,60].includes(n)));
   assert.equal(m.foundry!.previous,p?.lanes?.length??0);
   if(p){assert.deepEqual(m.lanes!.slice(0,p.lanes!.length).map(l=>l.goal),p.lanes!.map(l=>l.goal));
    assert(p.industrial!.quotas.every((n,k)=>q[k]>=n));
    assert(p.industrial!.quotas.some((n,k)=>q[k]>n)||q.length>p.industrial!.quotas.length);
   }
   assert(reserveQuotas(m).every((n,k)=>n>=q[k]&&n<=60));
  }
 }
 const i=4,m=campaign5.get(i)!,old=revised.get(i)!;
 assert(old);
 const a={cells:revisionFloor(old),count:0,done:false};
 const b={cells:unpack(witnesses[i]),count:m.count,done:true,best:m.par};
 const orig={cells:[{id:'hub',x:5,y:0,dir:0}],count:0,done:false};
 const key='mf:test:',data=new Map([[key+orderKey(i),JSON.stringify({...orig,best:levels[i].par})],[key+revisionKey(i),JSON.stringify(a)],[key+campaign5Key(i),JSON.stringify(b)]]);
 const scores=campaignScores({getItem:k=>data.get(k)??null},key);
 assert.equal(scores.grades[i],3);assert.equal(progressOf(scores.records).total,1);
 const p={name:'Historical test',last:0,completed:1,active:i,legacy:4,stars:3,activeEdition:'revision4' as const,campaign5:false};
 regrade(p,scores.records,scores.grades);assert.equal(p.stars,3);
 const pid=pilotIndex(0,1),pm=campaign5.get(pid)!,r=certificates.get(pid)!;
 const fresh={cells:unpack(witnesses[pid]),count:pm.count,done:true,best:pm.par,plan:r.plan,production:r,engineering:{compact:r,supply:r}};
 const entries:[[string,string],[string,string],[string,string],[string,string],[string,string]]=[
  [orderKey(i),JSON.stringify(orig)],[revisionKey(i),JSON.stringify(a)],[campaign5Key(i),JSON.stringify(b)],
  [campaign5Key(pid),JSON.stringify(fresh)],['hints',JSON.stringify({[revisionKey(i)]:1,[campaign5Key(i)]:2})]];
 const backup=parseBackup(JSON.stringify(makeBackup(p,entries)));
 assert.equal(backup.profile.activeEdition,'revision4');assert.equal(backup.entries.length,5);
 if(fixtures){
  const fs=require('node:fs');fs.writeFileSync('/tmp/mf50-ui-fixture.json',JSON.stringify({legacy:a,pilot:fresh,pilotName:pm.name,nextName:campaign5.get(pid+1)!.name,currentName:m.name,
   completed: Array.from({length:12},(_,i)=>[revised.has(i)?revisionKey(i):orderKey(i),JSON.stringify({cells:revisionFloor(revised.get(i)??levels[i]),count:0,done:true,best:(revised.get(i)??levels[i]).par})])}));
 }
 console.log('5.0: all 58 mathematical and 40 industrial physical references, quotas, editions, scores and backups passed.');
}
if(process.argv.includes('--campaign50'))runCampaign5Tests(process.argv.includes('--fixtures'));

if(process.argv.includes('--hints50'))runCampaign5HintTests();
