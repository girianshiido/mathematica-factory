import {isCapacityPilot,preCapacityRegime} from './pilot-capacity637';
import {validMusicSave} from './music-rewards';
import {labEntry} from './lab-navigation';
import {pilot6214,pilot6214Key} from './pilot6214';
import {campaign6213,campaign6213Key} from './campaign6213';
import {foundationCampaign,foundationKey} from './foundations';
import {LoadTrial,loadTrialVersion,legacyLoadTrialVersion,supportsLoadTrial,supportsLegacyLoadTrial} from './load-trials';
import {lateFoundrySlots} from './late-foundries';
import {qualityCampaign} from './quality-contracts';
import {timingVersion,timingCurrent} from './timing';
import {validAchievementLedger,validMasteryEvidence} from './achievements';
import {processorProblem,isProcessor} from './processors';
import {floorProblem} from './logistics';
import { validResearchSave } from './research';
import {validEconomy,type RewardEconomy} from './economy';
import { growthId, growthSlot, growthOrders, growthMaxDepots, validGrowthStage, reviewSlot } from './growth';
import { validBlueprints } from './blueprints';
import { logistics6320Orders,logistics6320Key,logistics6212Orders,logistics6212Key,Factory, catalog, levels, lab628Orders,lab628Key,lab629Orders,lab629Key,lab6210Orders,lab6210Key, resources, filters, daily, classicDaily, type Mission } from './game';
import { orderKey } from './contracts';
import { revised, revisionKey } from './revisions';
import { campaign5, campaign5Key, activeMission } from './campaign5';
import { validDate, firstDay } from './daily';
import { constructionLimit } from './floor';
import { costOf, unpack, repriceWorkshop } from './plans';
import { validView } from './minimap';
import { controlIds, modeCount } from './control';
import { sampleTicks, benchmarkCadence, windowTicks, windowCount, ProductionTest, commissionVersion, knownCommissionVersion, stabilityWindowCount, extendedWindowCount, commissioningTopology } from './production';
import type { Cell } from './game';
export type ProfileData={
  name:string; last:number; completed:number; active:number; legacy:number; stars:number;
  economy?:RewardEconomy;campaignPath?:boolean;guidedTools?:boolean;guided?:boolean;lab64?:boolean;dailySlot?:string;starCredits?:number;scoreVersion?:number;activeClassic?:boolean;campaign5?:boolean;activeEdition?:'current'|'revision4'|'original';
};
export type Backup={
  format:'mathematica-factory-save'; schema:1; created:string; profile:ProfileData; entries:[string,string][];
};
const ordersBySlot=new Map(levels.map((m,i)=>[orderKey(i),m]));
for(const [i,m] of revised)ordersBySlot.set(revisionKey(i),m);
for(const [i,m] of campaign5)ordersBySlot.set(campaign5Key(i),m);
for(const [i,m] of foundationCampaign)ordersBySlot.set(foundationKey(i),m);
for(const [i,m] of lab628Orders)ordersBySlot.set(lab628Key(i),m);
for(const [i,m] of lab629Orders)ordersBySlot.set(lab629Key(i),m);
for(const [i,m] of lab6210Orders)ordersBySlot.set(lab6210Key(i),m);
for(const [i,m] of logistics6212Orders)ordersBySlot.set(logistics6212Key(i),m);
for(const [i,m] of logistics6320Orders)ordersBySlot.set(logistics6320Key(i),m);
for(const [i,m] of campaign6213)ordersBySlot.set(campaign6213Key(i),m);
for(const [i,m] of pilot6214)ordersBySlot.set(pilot6214Key(i),activeMission(i,m));
const orderSlots=new Set(ordersBySlot.keys());
const dateSlot=(s:string)=>/^(?:day|daily)\d{4}-\d{2}-\d{2}$/.test(s)&&validDate(s.slice(-10));
const reviewStage=(s:string)=>{const n=Number(s.slice(14));return validGrowthStage(n)&&s===reviewSlot(n)?n:undefined;};
const workshopSlot=(s:string)=>s===growthSlot||reviewStage(s)!==undefined||orderSlots.has(s)||/^map-[123]$/.test(s)||dateSlot(s)||(s.startsWith('build[')&&s.length<=1805);
const object=(a:unknown):a is Record<string,any>=>typeof a==='object'&&a!==null&&!Array.isArray(a);
const int=(n:unknown,min:number,max:number)=>Number.isSafeInteger(n)&&Number(n)>=min&&Number(n)<=max;
const numberField=(o:Record<string,any>,k:string,min:number,max:number)=>o[k]===undefined||int(o[k],min,max);
function validCells(cells:unknown):cells is Cell[]{
  if(!Array.isArray(cells)||!cells.length||cells.length>constructionLimit)return false;
  const keys=new Set<string>(),hubs=new Set<number>(),feeds=new Set<number>();
  for(const c of cells){
    if(!object(c)||!int(c.x,-1e9,1e9)||!int(c.y,-1e9,1e9)||typeof c.id!=='string'||
      !Object.hasOwn(catalog,c.id)||!int(c.dir,0,3)||!numberField(c,'lane',0,Math.max(31,growthMaxDepots-1))||!numberField(c,'mode',0,(modeCount(c.id)??filters.length)-1)||
      (c.flip!==undefined&&typeof c.flip!=='boolean'))return false;
    if((c.id==='src'||c.id==='register')&&c.res!==undefined&&!resources(6).includes(c.res)&&!/^[-+]?\d{1,9}$/.test(String(c.res)))return false;
    if(c.id==='src'&&typeof c.res!=='string')return false;
    if(processorProblem(c as Cell,6))return false;
    if(c.id==='feed'){
      if(!int(c.lane,0,31)||(c.res!=='S'+(c.lane+1)&&(c.lane>1||c.res!==(c.lane?'Y':'X')))||feeds.has(c.lane))return false;
      feeds.add(c.lane);
    }
    if(c.id==='hub'){const lane=c.lane??0;if(hubs.has(lane))return false;hubs.add(lane);}
    if(c.program!==undefined&&(!Array.isArray(c.program)||c.program.length>4||c.program.some((id:unknown)=>
      typeof id!=='string'||!Object.hasOwn(catalog,id)||catalog[id][2]!==1||['program','belt','split','lag','sum','filter','register','delta','hub',...controlIds].includes(id))))return false;
    const k=c.x+','+c.y;if(keys.has(k))return false;keys.add(k);
  }
  return hubs.size>0&&[...hubs].every(n=>n<hubs.size)&&[...feeds].every(n=>n<feeds.size);
}
function expectedTerminals(slot:string):{hubs:number;feeds:number}|undefined{
  let mission:Mission|undefined=ordersBySlot.get(slot);
  if(!mission&&dateSlot(slot)&&slot.slice(-10)>=firstDay){
    try{mission=slot.startsWith('day')?classicDaily(slot.slice(-10)):daily(slot.slice(-10));}catch{return;}
  }
  if(mission)return {hubs:mission.task?.outputs.length??mission.lanes?.length??1,feeds:mission.logistics?.sources.length??(mission.task?(mission.task.pair?2:1):0)};
  if(slot==='map-1'||slot.startsWith('build['))return {hubs:1,feeds:0};
}
function processorFloor(cells:Cell[],slot:string,mission?:Mission){
  const d=mission?.d??ordersBySlot.get(slot)?.d??6;
  return !cells.some(c=>(c.id==='multiplexer'&&dateSlot(slot))||(isProcessor(c.id)&&(dateSlot(slot)||!!processorProblem(c,d))));
}
function topology(cells:Cell[],expected?:{hubs:number;feeds:number}){
  return !expected||(cells.filter(c=>c.id==='hub').length===expected.hubs&&cells.filter(c=>c.id==='feed').length===expected.feeds);
}
function validProduction(r:unknown,slot:string,expected?:{hubs:number;feeds:number},mission?:Mission){
    if(!object(r)||!knownCommissionVersion(r.commissionVersion)||(r.timingVersion!==undefined&&r.timingVersion!==timingVersion)||(r.cadence!==undefined&&r.cadence!==benchmarkCadence)||!Array.isArray(r.counts)||r.counts.length!==(expected?.hubs??1)||r.counts.some((n:unknown)=>!int(n,1,sampleTicks))||
      !object(r.plan)||!int(r.plan.cost,0,constructionLimit)||!Array.isArray(r.plan.tiles)||!int(r.footprint,1,constructionLimit)||
      r.plan.tiles.length!==r.footprint||r.plan.tiles.some((a:unknown)=>!Array.isArray(a)||a.length<4||a.length>9))return false;
    const industry=(mission??ordersBySlot.get(slot))?.industrial;
    if(r.balanceVersion!==undefined&&r.balanceVersion!==industry?.balanceVersion)return false;
    if(mission&&isCapacityPilot(mission)&&(r.balanceVersion===undefined)!==(r.timingVersion===undefined))return false;
    const validQuotas=industry&&(r.balanceVersion===undefined?industry.previousQuotas??industry.quotas:industry.quotas);
    if(industry){
      if(r.cadence!==benchmarkCadence||!Array.isArray(r.windows)||r.windows.length!==windowCount||
        r.windows.some((w:unknown)=>!Array.isArray(w)||w.length!==industry.quotas.length||w.some((n,i)=>!int(n,validQuotas![i],windowTicks)))||
        r.counts.some((n:number,i:number)=>n!==r.windows.reduce((sum:number,w:number[])=>sum+w[i],0)))return false;
    }
    if(r.stabilityWindows!==undefined&&(!industry||r.commissionVersion===undefined||!Array.isArray(r.stabilityWindows)||
      !(r.stabilityWindows.length===stabilityWindowCount||r.commissionVersion===commissionVersion&&r.stabilityWindows.length===stabilityWindowCount+extendedWindowCount)||r.stabilityWindows.some((w:unknown)=>!Array.isArray(w)||w.length!==industry.quotas.length||w.some((n,i)=>!int(n,validQuotas![i],windowTicks)))))return false;
    const logistics=(mission??ordersBySlot.get(slot))?.logistics;
    if(logistics&&r.stabilityWindows!==undefined)return false;
    if(logistics){
      const o=r.freightOrigins;
      if(!Array.isArray(o)||o.length!==windowCount||o.some((w,j)=>!Array.isArray(w)||w.length!==logistics.customers.length||
        w.some((a,i)=>!Array.isArray(a)||a.length!==logistics.sources.length||a.some((n,k)=>!int(n,0,windowTicks)||(!logistics.customers[i].allowed.includes(k)&&n!==0))||
          a.reduce((s,n)=>s+n,0)!==(logistics.customers[i].product!==undefined?0:r.windows[j][i])||Object.entries(logistics.customers[i].minimum??{}).some(([k,n])=>a[+k]<n)))||
        r.windows.some((w:number[])=>w.reduce((a,b)=>a+b,0)<logistics.minTotal))return false;
    }
    try{
      const c=unpack(r.plan.tiles);if(!validCells(c)||!topology(c,expected)||!processorFloor(c,slot,mission)||costOf(c)!==r.plan.cost||(logistics&&floorProblem(logistics,c)))return false;
      const m=mission??ordersBySlot.get(slot);
      if(industry&&!logistics&&r.commissionVersion===commissionVersion&&!r.stabilityWindows)return false;
      if(industry&&!logistics&&r.commissionVersion===1&&m){
        const requires=commissioningTopology(new Factory(c,m,()=>{})).longTest;
        if(requires!==!!r.stabilityWindows)return false;
      }
      // The revised Lab adds identity, mathematical transformations, deadlines
      // and independently commissioned regimes. Re-run the archived plan, rather
      // than trusting numeric counts which cannot establish those constraints.
      if(m?.lanes?.some(l=>l.cycle)){
        const test=new ProductionTest(c,m,false,0,r.commissionVersion===undefined,true,r.commissionVersion??1);while(!test.done)test.step();
        const actual=test.record();
        if(!actual||JSON.stringify(actual.windows)!==JSON.stringify(r.windows)||JSON.stringify(actual.stabilityWindows)!==JSON.stringify(r.stabilityWindows))return false;
      }
      if(logistics?.revision){
        const m=mission??ordersBySlot.get(slot)!;
        const test=new ProductionTest(c,m,false,0,r.commissionVersion===undefined,true,r.commissionVersion??1);while(!test.done)test.step();
        const actual=test.record();
        if(!actual||JSON.stringify(actual.windows)!==JSON.stringify(r.windows)||JSON.stringify(actual.freightOrigins)!==JSON.stringify(r.freightOrigins)||
          JSON.stringify(actual.freightRegimes)!==JSON.stringify(r.freightRegimes))return false;
      }
    }catch{return false;}
  return true;
}
function validWorkshop(v:unknown,slot:string){
  if(!object(v)||!knownCommissionVersion(v.commissionVersion)||!validCells(v.cells)||!int(v.count??0,0,1e9)||
    (v.done!==undefined&&typeof v.done!=='boolean')||(v.cleared!==undefined&&typeof v.cleared!=='boolean')||
    !numberField(v,'best',0,constructionLimit)||!numberField(v,'finishedCost',0,constructionLimit)||!numberField(v,'seed',0,4294967295)||!numberField(v,'compactBest',1,constructionLimit)||
    (v.view!==undefined&&!validView(v.view))||
    (v.viewpoints!==undefined&&(!Array.isArray(v.viewpoints)||v.viewpoints.length>12||v.viewpoints.some((m:unknown)=>!object(m)||typeof m.name!=='string'||!m.name.trim()||m.name.length>24||!validView(m.view)))))return false;
  const growth=slot===growthSlot?v.growth:undefined;
  if(slot===growthSlot){
    if(!object(growth)||!validGrowthStage(growth.stage)||!Array.isArray(growth.records)||!Array.isArray(growth.archives)||
       growth.records.length<growth.stage||growth.records.length>growth.stage+1||growth.archives.length!==growth.records.length)return false;
    for(let i=0;i<growth.records.length;i++){
      const m=growthOrders[i],term={hubs:m.lanes!.length,feeds:0},archive=growth.archives[i];
      if(!validProduction(growth.records[i],slot,term,m)||!object(archive)||!validProduction(archive.production,slot,term,m)||
         !object(archive.engineering)||Object.keys(archive.engineering).some(k=>!['compact','supply'].includes(k))||
         !archive.engineering.compact||!archive.engineering.supply||
         !Object.values(archive.engineering).every(r=>validProduction(r,slot,term,m)))return false;
    }
    const current=growth.records[growth.stage];
    if((v.done||v.cleared||v.best>0||v.plan||v.production||v.engineering)&&!current)return false;
    if(current&&(!v.production||!v.plan||(timingCurrent(current,growthOrders[growth.stage])?v.best!==current.plan.cost:v.best!==undefined&&v.best!==current.plan.cost)))return false;
  }else if(v.growth!==undefined)return false;
  const review=reviewStage(slot);
  const m=slot===growthSlot?growthOrders[growth.stage]:review!==undefined?growthOrders[review]:ordersBySlot.get(slot);
  const expected=slot===growthSlot||review!==undefined?{hubs:m!.lanes!.length,feeds:0}:expectedTerminals(slot);
  if(!topology(v.cells,expected)||!processorFloor(v.cells,slot,m)||(m?.logistics&&floorProblem(m.logistics,v.cells)))return false;
  if(v.dailyAttempted!==undefined&&(!dateSlot(slot)||typeof v.dailyAttempted!=='boolean'))return false;
  if(v.probes!==undefined&&(!Array.isArray(v.probes)||v.probes.length>5||v.probes.some((a:unknown)=>
    !Array.isArray(a)||a.length<1||a.length>6||a.some(n=>!int(n,-1e9,1e9)))))return false;
  if(v.plan!==undefined){
    if(!object(v.plan)||!int(v.plan.cost,0,constructionLimit)||(v.plan.certified!==undefined&&typeof v.plan.certified!=='boolean')||(v.plan.validationVersion!==undefined&&(v.plan.validationVersion!==2||v.plan.certified!==true)))return false;
    if(v.plan.tiles!==undefined&&(!Array.isArray(v.plan.tiles)||v.plan.tiles.length>constructionLimit||v.plan.tiles.some((a:unknown)=>!Array.isArray(a)||a.length<4||a.length>9)))return false;
    try{const cells=v.plan.tiles?unpack(v.plan.tiles):v.cells;if(!validCells(cells)||!topology(cells,expected)||!processorFloor(cells,slot,m)||costOf(cells)!==v.plan.cost||(m?.logistics&&floorProblem(m.logistics,cells)))return false;}catch{return false;}
  }
  if(v.masteryEvidence!==undefined){
    const e=v.masteryEvidence;
    if(!m||!object(e)||!object(e.plan)||!int(e.plan.cost,0,constructionLimit)||!Array.isArray(e.plan.tiles)||
      e.plan.tiles.length>constructionLimit||e.plan.tiles.some((a:unknown)=>!Array.isArray(a)||a.length<4||a.length>9))return false;
    try{
      const c=unpack(e.plan.tiles);
      if(!validCells(c)||!topology(c,expected)||!processorFloor(c,slot,m)||!validMasteryEvidence(m,slot,{plan:{cost:e.plan.cost,tiles:e.plan.tiles,certified:e.plan.certified},cadence:e.cadence},true))return false;
    }catch{return false;}
  }
  if(m?.industrial&&(v.done||v.cleared||v.best>0)&&(!v.production||!v.plan))return false;
  if(v.production!==undefined&&!validProduction(v.production,slot,expected,m))return false;
  if(v.loadTrial!==undefined){
    const r=v.loadTrial,trialMission=m&&preCapacityRegime(m);
    if(!trialMission||!object(r)||!(r.version===loadTrialVersion&&supportsLoadTrial(trialMission)||r.version===legacyLoadTrialVersion&&supportsLegacyLoadTrial(trialMission))||!object(r.plan)||
      !int(r.plan.cost,0,constructionLimit)||!Array.isArray(r.plan.tiles)||r.plan.tiles.length>constructionLimit||
      r.plan.tiles.some((a:unknown)=>!Array.isArray(a)||a.length<4||a.length>9))return false;
    try{
      const cells=unpack(r.plan.tiles);
      if(!validCells(cells)||!topology(cells,expected)||!processorFloor(cells,slot,m)||costOf(cells)!==r.plan.cost)return false;
      const t=new LoadTrial(cells,trialMission,false,r.version);while(!t.done)t.step();const actual=t.record();
      if(!actual||JSON.stringify(actual.windows)!==JSON.stringify(r.windows))return false;
    }catch{return false;}
  }
  if(v.engineering!==undefined){
    if(!m?.industrial||!object(v.engineering)||Object.keys(v.engineering).some(k=>!['compact','supply'].includes(k)))return false;
    for(const r of Object.values(v.engineering))if(!validProduction(r,slot,expected,m))return false;
  }
  return true;
}
export function makeBackup(profile:ProfileData,entries:[string,string][]):Backup{
  const {name,last,completed,active,legacy,stars,guided,lab64,dailySlot,starCredits,scoreVersion,activeClassic,campaign5,activeEdition,campaignPath,guidedTools,economy}=profile;
  return {format:'mathematica-factory-save',schema:1,created:new Date().toISOString(),
    profile:{name,last,completed,active,legacy,stars,guided,lab64,dailySlot,starCredits,scoreVersion,activeClassic,campaign5,activeEdition,campaignPath,guidedTools,economy},entries};
}
export const backupLimit=64*1024*1024;
export function serializeBackup(backup:Backup){
  const text=JSON.stringify(backup);
  if(new TextEncoder().encode(text).byteLength>backupLimit)throw Error('This game exceeds the 64 MB backup limit. The saved game has not changed.');
  return text;
}
export function parseBackup(text:string):Backup{
  if(text.length>backupLimit||new TextEncoder().encode(text).byteLength>backupLimit)throw Error('Backup exceeds the 64 MB import limit.');
  const b=JSON.parse(text);
  if(!object(b)||b.format!=='mathematica-factory-save'||b.schema!==1||!object(b.profile)||!Array.isArray(b.entries)||b.entries.length>20000)throw Error('Not a supported Mathematical Factory backup.');
  const p=b.profile;
  if(typeof p.name!=='string'||!p.name.trim()||p.name.length>128||(!int(p.active,growthId,levels.length-1)||p.active===-3)||!int(p.legacy,0,6)||
    !int(p.stars,0,10000)||!numberField(p,'starCredits',0,10000)||(p.economy!==undefined&&!validEconomy(p.economy))||
    (p.guidedTools!==undefined&&typeof p.guidedTools!=='boolean')||(p.campaignPath!==undefined&&typeof p.campaignPath!=='boolean')||(p.campaign5!==undefined&&typeof p.campaign5!=='boolean')||(p.activeEdition!==undefined&&!['current','revision4','original'].includes(p.activeEdition))||
    (p.dailySlot!==undefined&&(typeof p.dailySlot!=='string'||!dateSlot(p.dailySlot))))throw Error('Invalid profile metadata.');
  const seen=new Set<string>();
  for(const row of b.entries){
    if(!Array.isArray(row)||row.length!==2||typeof row[0]!=='string'||typeof row[1]!=='string'||seen.has(row[0]))throw Error('Invalid or duplicate save entry.');
    const [key,raw]=row;seen.add(key);
    let value:any;
    try{value=JSON.parse(raw);}catch{throw Error('Unreadable entry: '+key.slice(0,40));}
    let valid=false;
    if(workshopSlot(key)){value=repriceWorkshop(value);valid=validWorkshop(value,key);if(valid)row[1]=JSON.stringify(value);}
    else if(key==='achievements'){
      // Exact former slots of the 5.9 objectives are retired, but an export made
      // before this update must still be importable. Their scores stay historical.
      if(object(value)){
        const oldSlots=new Set([...qualityCampaign.keys(),...lateFoundrySlots,...foundationCampaign.keys()].map(orderKey));
        value=Object.fromEntries(Object.entries(value).filter(([k,mask])=>!oldSlots.has(k)||!int(mask,1,63)));
      }
      valid=validAchievementLedger(value);if(valid)row[1]=JSON.stringify(value);
    }
    else if(key==='music')valid=validMusicSave(value);
    else if(key==='blueprints')valid=validBlueprints(value);
    else if(key==='labels'||key==='compactHUD'||key==='landscapeHUD')valid=typeof value==='boolean';
    else if(key==='graphics')valid=['auto','full','economy'].includes(value);
    else if(key==='minimap')valid=['auto','always','off','hidden'].includes(value);
    else if(key==='research')valid=validResearchSave(value);
    else if(key==='active')valid=int(value,growthId,levels.length-1);
    else if(key==='lastCampaign')valid=int(value,0,223);
    else if(key==='lastLab')valid=!!labEntry(value);
    else if(key==='hints')valid=object(value)&&Object.entries(value).every(([k,n])=>(orderSlots.has(k)||dateSlot(k)||(/^growth-phase-\d+$/.test(k)&&validGrowthStage(Number(k.slice(13)))))&&int(n,0,3));
    if(!valid)throw Error('Invalid save entry: '+key.slice(0,40));
  }
  for(const [key] of b.entries){
    const stage=reviewStage(key);
    if(stage!==undefined){
      const site=b.entries.find(([k]:[string,string])=>k===growthSlot);
      if(!site||JSON.parse(site[1]).growth?.stage<=stage||!JSON.parse(site[1]).growth?.records?.[stage])throw Error('Review has no matching Frontier checkpoint.');
    }
  }
  // Normalize only metadata. All validated workshop records are retained verbatim.
  return makeBackup({name:p.name.trim(),last:Date.now(),completed:int(p.completed,0,10000)?p.completed:0,
    active:p.active,legacy:p.legacy,stars:p.stars,starCredits:p.starCredits,economy:p.economy,campaignPath:p.campaignPath,guidedTools:p.guidedTools,guided:!!p.guided,lab64:!!p.lab64,dailySlot:p.dailySlot,activeClassic:typeof p.activeClassic==='boolean'?p.activeClassic:undefined,campaign5:p.campaign5,activeEdition:p.activeEdition},b.entries);
}
