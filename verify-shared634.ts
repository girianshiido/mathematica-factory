/** Finalize only physical, no-research reference layouts. Test fixtures never
 * enter the shipped bundle; the game receives only achieved score bounds. */
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {foundries,foundryIndex} from './src/foundries';
import {lateFoundries} from './src/late-foundries';
import {engineeringGoals} from './src/engineering';
import {costOf,pack,unpack,type Tile} from './src/plans';
import {ProductionTest} from './src/production';
import {mathematicalEquipment} from './src/diagnostics';
import {type Cell,type Mission,levels} from './src/game';
import {retiredCampaignMission} from './src/campaign5';
import {technologyAllowed} from './src/research';
import assert from 'node:assert/strict';
type Proof={machines:number;compact:number;sources:number;independent:number;sharedMath:number;groups:number[][];tiles:Tile[];isolated:Tile[];extension?:{before:Tile[];shared:number;added:number;separateNew:number}};
const data:Record<number,Proof>={};
for(const d of [0,1,2,3,4,5,6])for(const path of ['/tmp/mf634-world-'+d+'.json','/tmp/mf634-deep-world-'+d+'.json']){
 if(!existsSync(path))continue;
 for(const [k,v] of Object.entries(JSON.parse(readFileSync(path,'utf8'))) as [string,Proof][])if(!data[+k]||v.machines<data[+k].machines)data[+k]=v;
}
const verified:Record<number,Proof>=existsSync('/tmp/mf634-verified.json')?JSON.parse(readFileSync('/tmp/mf634-verified.json','utf8')):{};
const old=Object.fromEntries([...foundries,...lateFoundries].flatMap((world,d)=>world.map((m,s)=>[foundryIndex(d,s),m]))) as Record<number,Mission>;
const key=(c:Cell)=>c.x+','+c.y;
const run=(c:Cell[],m:Mission,off=0,flow=false)=>{const t=new ProductionTest(c,m,flow,off);while(!t.done)t.step();return t;};
const reference:Record<number,{machines:number;compact?:number;sources?:number}>={4:{machines:10}};
for(const [k,p] of Object.entries(data)){
 const i=+k,m=old[i],g=engineeringGoals(m),after=unpack(p.tiles),independent=unpack(p.isolated);
 const prior=verified[i];
 if(prior&&JSON.stringify(prior.tiles)===JSON.stringify(p.tiles)&&JSON.stringify(prior.isolated)===JSON.stringify(p.isolated)){
  data[i]=prior;reference[i]={machines:p.machines,...(p.compact<g.compact?{compact:p.compact}:{}),...(p.sources<g.sources?{sources:p.sources}:{})};continue;
 }
 const a=run(after,m,0,true),b=run(independent,m,0,true);
 if(!a.qualified||!b.qualified||!run(after,m,37).qualified||!run(independent,m,37).qualified)throw Error('Failed proof '+i);
 const reuse=a.diagnostics!.sharedProduction(),separate=b.diagnostics!.sharedProduction();
 assert.equal(separate.processors,0);assert.equal(separate.sources,0);
 if(!reuse.processors||p.machines>=m.par||p.machines>=p.independent){delete data[i];continue;}
 assert.equal(costOf(after),p.machines);assert.equal(costOf(independent),p.independent);
 assert(after.every(c=>technologyAllowed(c.id,[],'standard'))&&independent.every(c=>technologyAllowed(c.id,[],'standard')));
 p.sharedMath=reuse.processors;
 reference[i]={machines:p.machines,...(p.compact<g.compact?{compact:p.compact}:{}),...(p.sources<g.sources?{sources:p.sources}:{})};
 if(m.foundry!.stage){
  const previous=old[i-1],n=previous.lanes!.length;
  const oldUp=new Set(Array.from({length:n},(_,j)=>Array.from(a.diagnostics!.upstream(j))).flat());
  const before=after.filter(c=>oldUp.has(key(c)));
  const shared=[...a.diagnostics!.observedConsumers()].filter(([c,lanes])=>mathematicalEquipment.has(c.id)&&[...lanes].some(l=>l<n)&&[...lanes].some(l=>l>=n)).length;
  const newUp=new Set(Array.from({length:m.lanes!.length-n},(_,j)=>Array.from(b.diagnostics!.upstream(n+j))).flat());
  const separateNew=costOf(independent.filter(c=>newUp.has(key(c))));
  const added=costOf(after)-costOf(before);
  if(shared&&before.filter(c=>c.id==='hub').length===n&&added<separateNew&&run(before,previous).qualified&&run(before,previous,37).qualified){
   p.extension={before:pack(before),shared,added,separateNew};
   console.log('EXTENSION',i,'unchanged tiles',before.length,'shared',shared,'added',added,'separate new',separateNew);
  }
 }
 console.log('VALID',i,'old',m.par,'new',p.machines,'independent',p.independent,'measured processors',p.sharedMath);
}
writeFileSync('/tmp/mf634-calibration.json',JSON.stringify(reference));
writeFileSync('/tmp/mf634-verified.json',JSON.stringify(data));
console.log('Verified',Object.keys(data).length,'foundry phases, old',Object.keys(data).reduce((s,k)=>s+old[+k].par,0),'new',Object.values(data).reduce((s,p)=>s+p.machines,0),'independent',Object.values(data).reduce((s,p)=>s+p.independent,0),'extensions',Object.values(data).filter(p=>p.extension).length);
