import assert from 'node:assert/strict';
import {catalog,resources,levels,type Cell,type Mission} from './src/game';
import {preCapacityMission as activeMission,activeOrderKey,retiredCampaignMission} from './src/campaign5';
import {pilot6214} from './src/pilot6214';
import {campaign6213} from './src/campaign6213';
import {reference632,calibration632} from './src/reference632';
import {pilot6214Pars} from './src/pilot6214-pars';
import {pilot6214Witnesses} from './pilot6214-witnesses';
import {ordinary632,compactManual632,supply632,compactDrops632} from './reference632-witnesses';
import {verifyMath} from './build-campaign5';
import {ProductionTest,type ProductionRecord} from './src/production';
import {costOf,unpack} from './src/plans';
import {rating,twoStar} from './src/contracts';
import {engineeringGoals,distinctions,hasReserve,sourceCount,archiveEngineering} from './src/engineering';
import {currentScores,campaignScores,regrade,goldenStar,scoreVersion} from './src/scoring';
import {commissioned} from './src/campaign-path';
import {technologyAllowed} from './src/research';
import {controlIds} from './src/control';
import {constructionLimit} from './src/floor';

const current=(i:number)=>activeMission(i,levels[i]);
const previous=(i:number)=>pilot6214.get(i)??campaign6213.get(i)??retiredCampaignMission(i,levels[i]);
function legal(c:Cell[],m:Mission){
  assert(c.length<=constructionLimit&&new Set(c.map(t=>t.x+','+t.y)).size===c.length);
  assert(c.every(t=>technologyAllowed(t.id,[],'standard')&&catalog[t.id][3]<=m.d&&
    (t.id!=='src'||resources(m.d).includes(t.res!))&&
    (!t.program||t.id==='program'&&t.program.length<=4&&t.program.every(k=>catalog[k][2]===1&&catalog[k][3]<=m.d&&!['program','belt','split','lag','sum','filter','register','delta','hub',...controlIds].includes(k)))));
}
function industrial(c:Cell[],m:Mission):ProductionRecord{
  legal(c,m);
  let result:ProductionRecord|undefined;
  for(const off of [0,37]){
    const t=new ProductionTest(c,m,false,off);while(!t.done)t.step();
    assert(t.qualified&&t.rejected===0,m.name+' offset '+off);
    result=t.record();assert(result);
  }
  return result!;
}
function compacted(i:number){
  const {variant,drops}=compactDrops632[i];let c=unpack(pilot6214Witnesses[i][variant]);
  for(const axis of ['x','y'] as const)for(const pos of drops[axis]){
    assert(c.filter(t=>t[axis]===pos).every(t=>t.id==='belt'&&t.dir%2===(axis==='x'?0:1)));
    c=c.filter(t=>t[axis]!==pos).map(t=>({...t,[axis]:t[axis]>pos?t[axis]-1:t[axis]}));
  }
  return c;
}
export function runReference632Tests(){
  let ordinary=0,compact=0,oldCost=0,newCost=0,oldTiles=0,newTiles=0;
  for(const [k,cal] of Object.entries(reference632)){
    const i=+k,m=current(i),old=previous(i);assert.equal(calibration632(m),cal);
    assert.equal(activeMission(i,levels[i]),m);assert.equal(m.goal,old.goal);assert.equal(m.test,old.test);assert.equal(m.industrial,old.industrial);
    if(cal.machines!==undefined){
      assert(m.par===cal.machines&&m.par<old.par);
      assert(twoStar(m)===Math.ceil(m.par*1.25));assert.equal(rating(m.par,m),3);
      assert.equal(goldenStar(m.par,m.par),false);assert.equal(goldenStar(m.par-1,m.par),true);
      oldCost+=old.par;newCost+=m.par;
    }else assert.equal(m.par,old.par);
    if(!m.industrial){
      const c=unpack(ordinary632[i]);legal(c,m);assert.equal(verifyMath(m,c),m.par);ordinary++;
    }else{
      const c=compactManual632[i]?unpack(compactManual632[i]):compacted(i),g=engineeringGoals(m);
      assert.equal(g.compact,c.length);assert(g.compact<pilot6214Pars[i].compact);
      const r=industrial(c,m);assert(distinctions({compact:r},undefined,m).compact);
      oldTiles+=pilot6214Pars[i].compact;newTiles+=c.length;compact++;
      if(cal.sources!==undefined){const supply=industrial(unpack(supply632[i]),m);assert.equal(sourceCount(supply),g.sources);assert(distinctions({supply},undefined,m).supply);}
      if(cal.machines!==undefined){const r=supply632[i]?industrial(unpack(supply632[i]),m):industrial(c,m);assert.equal(r.plan.cost,m.par);}
    }
    console.log('6.3.2 reference',i,m.name,old.par,'→',m.par,cal.compact!==undefined?'compact '+pilot6214Pars[i].compact+' → '+cal.compact:'');
  }
  // The five commissioning entries have a meaningful alternative objective:
  // their compact layout is not simultaneously a three-star AND low-source
  // layout. All distinctions remain obtainable separately, without research.
  for(const i of [16,48,80,112,144]){
    const m=current(i),g=engineeringGoals(m),c=industrial(unpack(compactManual632[i]),m),w=pilot6214Witnesses[i],
      base=industrial(unpack(w.base),m),reserve=industrial(unpack(w.reserve),m),s=supply632[i]?industrial(unpack(supply632[i]),m):[base,reserve].sort((a,b)=>sourceCount(a)-sourceCount(b))[0];
    assert(c.plan.cost>m.par||sourceCount(c)>g.sources,'One reference earns everything '+m.name);
    assert(s.footprint>g.compact,'Source-saving plan must represent a separate design '+m.name);
    assert(sourceCount(s)<=g.sources);assert(hasReserve(reserve,m));
    const a=archiveEngineering(archiveEngineering(undefined,c),s);
    assert.deepEqual(distinctions(a,reserve,m),{compact:true,supply:true,reserve:true});
    const machinePlan=i===16?c:i===48?s:i===112?c:base;
    assert.equal(rating(machinePlan.plan.cost,m),3);
  }
  // Old completed factories retain measured cost and certification; their
  // displayed stars use the current bound. Credits already earned never
  // disappear or pay twice, even if a record drops from three stars to one.
  const i=16,m=current(i),cells=unpack(pilot6214Witnesses[i].base),r=industrial(cells,m);
  const old={cells,count:m.count,done:true,cleared:true,best:r.plan.cost,finishedCost:r.plan.cost,production:r,plan:r.plan,commissionVersion:r.commissionVersion};
  const store={getItem:(key:string)=>key===activeOrderKey(i)?JSON.stringify(old):null};
  assert(commissioned(old,m));assert.equal(currentScores(store,'').records[i],Infinity);
  assert.equal(currentScores(store,'').grades[i],1);assert.equal(campaignScores(store,'').grades[i],1);
  const p={stars:31,starCredits:3,scoreVersion:49};
  const scores=campaignScores(store,'');regrade(p,scores.records,scores.grades);
  assert.equal(p.starCredits,3);assert.equal(p.stars,1);assert.equal(p.scoreVersion,scoreVersion);
  // A non-industrial record's grade also changes without changing the saved cost.
  const j=68,ordinaryStore={getItem:(key:string)=>key===activeOrderKey(j)?JSON.stringify({done:true,best:13}):null};
  assert.equal(currentScores(ordinaryStore,'').grades[j],1);assert.equal(campaignScores(ordinaryStore,'').grades[j],1);
  assert.equal(currentScores(ordinaryStore,'').records[j],13);
  assert.equal(ordinary,14);assert.equal(compact,36);
  console.log('6.3.2 totals:',ordinary,'ordinary,',compact,'industrial;',oldCost,'→',newCost,'machines;',oldTiles,'→',newTiles,'occupied tiles. Five independent distinction strategies and save regrading passed.');
}
if(process.argv.includes('--reference632'))runReference632Tests();
